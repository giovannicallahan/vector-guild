/* CPU cost of the Genesis core and session, in Node. Node on a desktop is NOT a phone: read the ratios and byte counts.
     node qa/genesis-bench-core.js [--quick] [--out=FILE.json]
   Needs no packages and stays under 30 s. Writes docs/genesis/perf/core-bench-<date>.json.
   Bytes are heap (plus typed array) growth with a collection just before, so they are estimates. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), v8 = require('node:v8'), vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const G = require('../game/genesis/core'), Session = require('../game/genesis/host/session.js');
let F = null; try { F = require('../game/genesis/core/fast.js'); } catch (e) { console.log('fast.js not loaded: ' + e.message); }
let gc = global.gc;
if (!gc) { try { v8.setFlagsFromString('--expose-gc'); gc = vm.runInNewContext('gc'); } catch (e) { gc = () => {}; } }

const quick = process.argv.includes('--quick'), started = Date.now();
const now = () => Number(process.hrtime.bigint()) / 1e6; // ms
const median = a => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };
const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const round = x => x === null || x === undefined ? x : Math.abs(x) >= 100 ? Math.round(x) : Math.round(x * 1000) / 1000;
const rows = [], json = { label: 'Node timings on a desktop; not phone timings', node: process.version, cpu: os.cpus()[0].model, date: new Date().toISOString() };
function row(name, value, unit, spread) { rows.push([name, round(value), unit, spread ? round(spread[0]) + ' .. ' + round(spread[1]) : '']); json[name] = { value: round(value), unit, min: spread && round(spread[0]), max: spread && round(spread[1]) }; }
/* Time per call: warm up, then `reps` blocks of `calls`. */
function time(name, unit, calls, fn, reps = quick ? 3 : 7) {
  const scale = unit.startsWith('ns') ? 1e6 : unit.startsWith('us') ? 1e3 : 1;
  for (let i = 0; i < Math.min(calls, 2000); i++) fn(i);
  const t = [];
  for (let r = 0; r < reps; r++) { const a = now(); for (let i = 0; i < calls; i++) fn(i); t.push((now() - a) * scale / calls); }
  row(name, median(t), unit, [Math.min(...t), Math.max(...t)]);
  return median(t);
}
const used = () => { const m = process.memoryUsage(); return m.heapUsed + m.arrayBuffers; };
function bytes(name, unit, per, fn, reps = 9) {
  const t = [];
  for (let r = 0; r < reps; r++) { gc(); const a = used(); fn(r); const d = used() - a; if (d >= 0) t.push(d / per); }
  if (t.length) row(name, median(t), unit, [Math.min(...t), Math.max(...t)]);
}

const world = G.createWorld(), fast = F ? F.wrapWorld(world) : null;
if (F && fast === world) console.log('WARNING: fast.js fell back to world.js (terrain differs)');
let seed = 4242; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647;
const dirs = Array.from({ length: 4096 }, () => G.unit([rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]));
const variants = [['', world]].concat(fast ? [['fast ', fast]] : []);
let sink = 0;

/* ---- terrain ---- */
for (const [p, w] of variants) {
  time(p + 'world.height', 'ns/call', 40000, i => { sink += w.height(dirs[i & 4095]); });
  time(p + 'world.normal', 'ns/call', 6000, i => { sink += w.normal(dirs[i & 4095])[0]; });
  bytes(p + 'world.height alloc', 'B/call', 4000, () => { for (let i = 0; i < 4000; i++) sink += w.height(dirs[i]); }, 5);
}
/* ---- patches: the levels the view draws (roots 1 to maxLevel 7) ---- */
const idAt = (level, k) => { const S = 1 << level; return { face: k % 6, level, i: (k * 7) % S, j: (k * 3) % S }; };
for (const level of [1, 4, 7]) {
  time('generatePatch L' + level, 'ms/patch', 12, k => { sink += G.generatePatch(world, idAt(level, k), 16).maxError; });
  if (F) time('fast generatePatch L' + level, 'ms/patch', 12, k => { sink += F.generatePatch(fast, idAt(level, k), 16).maxError; });
}
if (F) {
  // Four children of a cached parent, as the streamer loads them.
  const t = [], cache = F.createPatchCache(64);
  for (let r = 0; r < (quick ? 4 : 8); r++) {
    cache.clear(); const q = idAt(5, r + 1); F.generatePatch(fast, q, 16, { cache });
    const a = now(); for (let k = 0; k < 4; k++) F.generatePatch(fast, { face: q.face, level: 6, i: 2 * q.i + (k & 1), j: 2 * q.j + (k >> 1) }, 16, { cache }); t.push((now() - a) / 4);
  }
  row('fast+cache generatePatch child of cached parent', median(t), 'ms/patch', [Math.min(...t), Math.max(...t)]);
}
bytes('generatePatch alloc', 'B/patch', 1, r => { sink += G.generatePatch(world, idAt(6, r), 16).maxError; });
if (F) bytes('fast generatePatch alloc', 'B/patch', 1, r => { sink += F.generatePatch(fast, idAt(6, r), 16).maxError; });
row('generatePatch height() evaluations', 289 * 8 + 256, 'calls/patch (289 vertices x 8, 256 midpoints)');

/* ---- streamer sessions, one update and all pending work per 60 fps frame, as if generation were synchronous ---- */
const site = (lat, lon) => G.fromLatLon(lat, lon), aim = (n, b) => G.turnHeading(n, G.tangent(n, [0, 1, 0]), b * G.DEG);
const B = site(15.390625, 5.015625);
function path_(kind, seconds) {
  const eyes = [], s = G.createState(world, { n: B, h: aim(B, 260), altitude: kind === 'walk' ? 0 : kind === 'descent' ? 340 : 330, mode: kind === 'walk' ? 'walk' : 'fly' });
  for (let f = 0; f < seconds * 60; f++) {
    if (kind === 'walk') G.step(world, s, { forward: 1, run: true, turn: f % 600 < 60 ? 1 : 0 }, 1 / 60);
    else G.pilot(world, s, kind === 'descent' ? { forward: 1, goal: { clearance: 2 } } : { forward: 1, run: true }, 1 / 60);
    eyes.push([G.eye(world, s), 1.5 + G.clamp(s.altitude / 100, 0, 3)]);
  }
  return eyes;
}
const sessions = [['walk (13 m/s)', path_('walk', quick ? 8 : 15)], ['descent (340 m down, forward)', path_('descent', quick ? 12 : 25)], ['orbit (full speed)', path_('orbit', quick ? 6 : 12)]];
function streamerRun(name, eyes, make, w, pumpFrame) {
  const seen = new Set(), count = { generated: 0, again: 0 }, frames = [], updates = [], gen = [];
  const st = make(w, { onLoad: p => { count.generated++; if (seen.has(p.key)) count.again++; seen.add(p.key); } });
  st.update(eyes[0][0], eyes[0][1]); st.pump(1e9); count.generated = 0; count.again = 0;
  for (const [eye, split] of eyes) {
    const a = now(); st.update(eye, split); const b = now(); const n = pumpFrame(st); const c = now();
    updates.push(b - a); frames.push(c - a); if (n) gen.push((c - b) / n);
  }
  const info = st.info();
  return { name, frames: eyes.length, patchesPerSecond: round(count.generated / (eyes.length / 60)), regenerated: count.again, generated: count.generated, regeneratedShare: round(count.generated ? count.again / count.generated : 0),
    updateMsMedian: round(median(updates)), updateMsP99: round(pct(updates, .99)), frameMsP99: round(pct(frames, .99)), frameMsWorst: round(Math.max(...frames)), totalMs: round(frames.reduce((x, y) => x + y, 0)), pendingAtEnd: info.pending };
}
json.streamer = [];
for (const [name, eyes] of sessions) {
  json.streamer.push(streamerRun(name + ' | original, synchronous', eyes, G.createStreamer, world, s => s.pump(1e9)));
  if (F) json.streamer.push(streamerRun(name + ' | fast, synchronous', eyes, F.createStreamer, fast, s => s.pump(1e9)));
  // view.js today: whole patches until 4 ms are used up. fast: the same 4 ms, cut inside a patch.
  json.streamer.push(streamerRun(name + ' | original, view.js 4 ms loop', eyes, G.createStreamer, world, s => { const end = now() + 4; let n = 0; while (now() < end && s.pump(1)) n++; return n; }));
  if (F) json.streamer.push(streamerRun(name + ' | fast, pumpFor(4)', eyes, F.createStreamer, fast, s => s.pumpFor(4)));
}
/* The streamer's own work and garbage when nothing is missing. */
for (const [p, make, w] of [['', G.createStreamer, world]].concat(F ? [['fast ', F.createStreamer, fast]] : [])) {
  const st = make(w), eye = G.eye(world, G.createState(world, { n: B }));
  st.update(eye, 1.5); st.pump(1e9);
  time(p + 'streamer.update, nothing to load', 'us/frame', 300, () => st.update(eye, 1.5));
  bytes(p + 'streamer.update alloc', 'B/frame', 20, () => { for (let i = 0; i < 20; i++) st.update(eye, 1.5); });
  json[p + 'streamer state'] = st.info();
}

/* ---- landing ---- */
const fixtures = [['R', site(13.8125 + 0, 15.6953125), 93], ['B', B, 260], ['F', site(13.453125, -152.6640625), 97]];
fixtures[0][1] = site(15.6953125, 13.8125);
let steep = null; for (let i = 0; i < dirs.length && !steep; i++) if (world.height(dirs[i]) > 8 && G.landingCheck(world, dirs[i], aim(dirs[i], 0)).reason === 'tilt') steep = dirs[i];
if (steep) fixtures.push(['steep', steep, 0]);
for (const [id, n, b] of fixtures) for (const [p, w] of variants) {
  const h = aim(n, b), verdict = G.landingCheck(w, n, h);
  time(p + 'landingCheck ' + id + ' (' + (verdict.reason || 'ok') + ')', 'us/call', 60, () => { sink += G.landingCheck(w, n, h).ok ? 1 : 0; });
  time(p + 'headingHint ' + id, 'ms/call', 2, () => { sink += G.headingHint(w, n, h) ? 1 : 0; }, 3);
  time(p + 'nearestSafe ' + id, 'ms/call', 1, () => { sink += G.nearestSafe(w, n, 120, h) ? 1 : 0; }, 3);
}
bytes('landingCheck alloc (B fixture)', 'B/call', 20, () => { for (let i = 0; i < 20; i++) sink += G.landingCheck(world, B, aim(B, 260)).ok ? 1 : 0; }, 5);
{
  /* What session.survey() does in one frame at a spot that fails: headingHint, then nearestSafe when no heading fits. */
  const spots = [], want = quick ? 12 : 40; let worst = null;
  for (let i = 0; i < dirs.length && spots.length < want; i++) if (world.height(dirs[i]) > 1 && !G.landingCheck(world, dirs[i], aim(dirs[i], 0)).ok) spots.push(dirs[i]);
  const all = [];
  for (const n of spots) { const h = aim(n, 0), a = now(); if (!G.headingHint(world, n, h)) G.nearestSafe(world, n, 120, h); const t = now() - a; all.push(t); if (!worst || t > worst.t) worst = { n, t }; }
  row('survey search at ' + spots.length + ' failing spots, median', median(all), 'ms (one frame today)');
  row('survey search at ' + spots.length + ' failing spots, worst', worst.t, 'ms (one frame today)');
  if (F) {
    const h = aim(worst.n, 0), slices = [];
    const run = s => { let r; do { const a = now(); r = s.step(4); slices.push(now() - a); } while (!r.done); return r.result; };
    if (!run(F.createHeadingSearch(fast, worst.n, h))) run(F.createSafeSearch(fast, worst.n, 120, h));
    row('fast sliced search at the worst spot, longest slice (4 ms asked)', Math.max(...slices), 'ms');
    row('fast sliced search at the worst spot, slices', slices.length, 'frames');
  }
}

/* ---- motion, moon ---- */
for (const [p, w] of variants) {
  let s = G.createState(w, { n: B, h: aim(B, 260) });
  time(p + 'step walking', 'us/tick', 3000, () => G.step(w, s, { forward: 1, turn: .1 }, 1 / 60));
  s = G.createState(w, { n: B, h: aim(B, 260), altitude: 60, mode: 'fly' });
  time(p + 'pilot flying', 'us/tick', 600, () => G.pilot(w, s, { forward: 1 }, 1 / 60));
  time(p + 'moonHidden', 'us/call', 300, i => { sink += G.moonHidden(w, dirs[i & 4095], i, 1.62) ? 1 : 0; });
}

/* ---- session.tick with a fake window and storage, as in qa/genesis-host.test.js ---- */
function target(extra) { const on = {}; return Object.assign({ addEventListener: (n, f) => (on[n] = on[n] || []).push(f), removeEventListener() {} }, extra); }
function disk() { const map = new Map(); return { getItem: k => map.has(k) ? map.get(k) : null, removeItem: k => map.delete(k), setItem: (k, v) => map.set(k, String(v)) }; }
function ticks(label, more, prepare, core = G) {
  const window = target({ innerWidth: 400, matchMedia: () => ({ matches: false }) }), s = Session.create({ core, storage: disk(), window, document: target({ hidden: false }), surface: target({ getBoundingClientRect: () => ({ left: 0, width: 400 }), setPointerCapture() {} }), ...more });
  s.start(); prepare(s);
  const total = quick ? 2000 : 10000, batch = 20, t = [], b = [];
  for (let i = 0; i < total; i += batch) {
    if (i % 1000 === 0) gc();
    const m = used(), a = now(); for (let k = 0; k < batch; k++) { s.input.pulse('moveForward', 1 / 60); s.tick(1 / 60); } const d = used() - m;
    t.push((now() - a) / batch); if (d >= 0) b.push(d / batch);
  }
  row('session.tick ' + label + ' median', median(t) * 1000, 'us/tick');
  row('session.tick ' + label + ' p99 of 20-tick batches', pct(t, .99) * 1000, 'us/tick');
  row('session.tick ' + label + ' alloc', median(b), 'B/tick (median, ' + total + ' ticks)');
  s.destroy();
}
ticks('walking', {}, s => s.go('surface'));
ticks('flying low', {}, s => { s.go('surface'); s.go('bridge'); s.go('ascent'); });
if (F) {
  const wrapped = Object.assign({}, G, { createWorld: o => F.wrapWorld(G.createWorld(o)) });
  ticks('walking, fast world', {}, s => s.go('surface'), wrapped);
  ticks('flying low, fast world', {}, s => { s.go('surface'); s.go('bridge'); s.go('ascent'); }, wrapped);
}

json.sink = sink > -Infinity; json.seconds = round((Date.now() - started) / 1000);
const out = (process.argv.find(a => a.startsWith('--out=')) || '').slice(6) || path.join(root, 'docs/genesis/perf/core-bench-' + new Date().toISOString().slice(0, 10) + '.json');
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(json, null, 1) + '\n');
console.log('Node ' + process.version + ', ' + json.cpu + '. Desktop Node, not a phone.\n');
for (const r of rows) console.log(r[0].padEnd(58) + String(r[1]).padStart(10) + '  ' + r[2] + (r[3] ? '  [' + r[3] + ']' : ''));
console.log('\nstreamer sessions'); for (const s of json.streamer) console.log(JSON.stringify(s));
console.log('\n' + out + '  (' + json.seconds + ' s)');
