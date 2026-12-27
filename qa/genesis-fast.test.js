/* game/genesis/core/fast.js against the code it copies, compared bit for bit. Run: node qa/genesis-fast.test.js */
'use strict';
const assert = require('node:assert/strict');
const G = require('../game/genesis/core'), F = require('../game/genesis/core/fast.js');
const world = G.createWorld(), fast = F.wrapWorld(world);
let count = 0, failed = 0;
function test(name, fn) {
  const a = Date.now();
  try { const info = fn(); count++; console.log('ok   ' + name + (info ? ' (' + info + ')' : '') + ' ' + (Date.now() - a) + ' ms'); }
  catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + String(e.stack || e).split('\n').slice(0, 6).join('\n     ')); }
}
const rng = a => () => (a = a * 48271 % 2147483647) / 2147483647;
const dirs = (seed, k) => { const r = rng(seed); return Array.from({ length: k }, () => G.unit([r() * 2 - 1, r() * 2 - 1, r() * 2 - 1])); };
const aim = (n, b) => G.turnHeading(n, G.tangent(n, [0, 1, 0]), b * G.DEG);
/* Same numbers to the bit; strict deep equality tells -0 from 0 and NaN equals NaN. */
const same = (a, b, what) => assert.deepStrictEqual(a, b, what);
const sameBytes = (a, b, what) => assert.ok(a.constructor === b.constructor && Buffer.from(a.buffer, a.byteOffset, a.byteLength).equals(Buffer.from(b.buffer, b.byteOffset, b.byteLength)), what);
const samePatch = (a, b) => {
  assert.deepEqual(Object.keys(b), Object.keys(a));
  for (const k of Object.keys(a)) if (ArrayBuffer.isView(a[k])) sameBytes(a[k], b[k], a.key + ' ' + k); else same(b[k], a[k], a.key + ' ' + k);
};

test('wrapWorld: in use, not fallen back', () => { assert.notEqual(fast, world); assert.ok(fast.fast); assert.equal(F.wrapWorld(fast), fast); });
test('wrapWorld: flat world and a different terrain are handed back unchanged', () => {
  const flat = G.createWorld({ flat: true }); assert.equal(F.wrapWorld(flat), flat);
  const other = Object.assign({}, world, { height: n => world.height(n) + 1e-9 }); assert.equal(F.wrapWorld(other), other);
});
test('height, surface and isWater: 100,000 directions, two seeds, plus axes and face edges', () => {
  const edges = []; for (let f = 0; f < 6; f++) for (let k = 0; k <= 64; k++) edges.push(G.cubeDir(f, 1, k / 32 - 1), G.cubeDir(f, k / 32 - 1, -1));
  const list = dirs(11, 100000).concat(edges, [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]);
  for (const n of list) assert.ok(Object.is(fast.height(n), world.height(n)) && Object.is(fast.surface(n), world.surface(n)) && fast.isWater(n) === world.isWater(n), 'at ' + n);
  const w2 = G.createWorld({ seed: 12345 }), f2 = F.wrapWorld(w2); assert.ok(f2.fast);
  for (const n of dirs(12, 5000)) assert.ok(Object.is(f2.height(n), w2.height(n)));
  return list.length + 5000 + ' points';
});
test('normal, slope and position: 12,000 directions', () => {
  for (const n of dirs(13, 12000)) { same(fast.normal(n), world.normal(n)); assert.ok(Object.is(fast.slope(n), world.slope(n))); same(fast.position(n), world.position(n)); }
  same(fast.decorations(2, 4, 3, 5, 20), world.decorations(2, 4, 3, 5, 20));
});
const ids = k => { const r = rng(21); return Array.from({ length: k }, (_, q) => { const level = q % 8, S = 1 << level; return { face: q % 6, level, i: Math.floor(r() * S), j: Math.floor(r() * S) }; }); };
test('generatePatch: every array and field, fast and plain world, several sizes', () => {
  const list = ids(120);
  for (const id of list) samePatch(G.generatePatch(world, id, 16), F.generatePatch(fast, id, 16));
  for (const id of list.slice(0, 12)) samePatch(G.generatePatch(world, id, 16), F.generatePatch(world, id, 16));
  for (const s of [2, 8, 32]) for (const id of list.slice(0, 6)) samePatch(G.generatePatch(world, id, s), F.generatePatch(fast, id, s));
  const flat = G.createWorld({ flat: true }); for (const id of list.slice(0, 6)) samePatch(G.generatePatch(flat, id, 16), F.generatePatch(flat, id, 16));
  return list.length + 30 + ' patches';
});
test('patch cache: parents, neighbours and children reused, still identical', () => {
  const cache = F.createPatchCache(64), list = [];
  for (let f = 0; f < 6; f++) {
    const base = { face: f, level: 4, i: f === 0 ? 0 : 5, j: f === 1 ? 15 : 7 };
    list.push(base); for (let k = 0; k < 4; k++) list.push({ face: f, level: 5, i: 2 * base.i + (k & 1), j: 2 * base.j + (k >> 1) });
    list.push({ face: f, level: 4, i: base.i + 1, j: base.j }, { face: f, level: 4, i: base.i, j: base.j > 0 ? base.j - 1 : 1 }, { face: f, level: 3, i: base.i >> 1, j: base.j >> 1 });
  }
  for (const id of list) samePatch(G.generatePatch(world, id, 16), F.generatePatch(fast, id, 16, { cache }));
  F.generatePatch(fast, list[0], 8, { cache }); samePatch(G.generatePatch(world, list[0], 16), F.generatePatch(fast, list[0], 16, { cache })); // another size is never mixed in
  assert.ok(cache.stats.reused > 2000, 'reused ' + cache.stats.reused); assert.ok(cache.size() <= 64);
  return cache.stats.reused + ' vertices reused, ' + cache.stats.computed + ' computed';
});
test('createPatchJob: a row per call gives the same patch', () => {
  const cache = F.createPatchCache(8);
  for (const id of ids(16)) {
    let t = 0, p = null, calls = 0; const job = F.createPatchJob(fast, id, 16, { cache });
    while (!p) { p = job.step(0, () => t++); calls++; assert.ok(calls < 100); }
    assert.equal(calls, 33, 'one of 17 vertex rows or 16 error rows each'); assert.equal(job.step(), p); samePatch(G.generatePatch(world, id, 16), p);
  }
});

/* The eye goes round: down from orbit, along the ground, and up over another face. */
function eyePath(k) {
  const out = [];
  for (let f = 0; f < k; f++) {
    const u = f / k, n = G.fromLatLon(15 + 40 * Math.sin(u * 6), 5 + 300 * u), alt = u < .3 ? 340 * (1 - u / .3) + 2 : u < .7 ? 2 : 2 + 1100 * (u - .7);
    out.push([G.mul(n, world.radius + world.surface(n) + alt), 1.5 + G.clamp(alt / 100, 0, 3)]);
  }
  return out;
}
const counters = i => { const o = Object.assign({}, i); return o; };
for (const [label, more] of [['default', {}], ['with cache', { cache: true }], ['tight memory, level 5', { maxBytes: 3 * 1024 * 1024, maxLevel: 5 }]]) {
  test('createStreamer, ' + label + ': same loads, evictions and drawn patches, frame by frame', () => {
    const logA = [], logB = [], make = (create, w, log, x) => create(w, Object.assign({ onLoad: p => log.push('+' + p.key), onEvict: p => log.push('-' + p.key) }, more, x));
    const a = make(G.createStreamer, world, logA, { cache: undefined }), b = make(F.createStreamer, fast, logB, {}), r = rng(31);
    const path = eyePath(label === 'default' ? 700 : 250);
    path.forEach(([eye, split], f) => {
      a.update(eye, split); b.update(eye, split);
      const k = r() < .1 ? 40 : Math.floor(r() * 3); assert.equal(b.pump(k), a.pump(k));
      same(b.visible().map(p => p.key), a.visible().map(p => p.key), 'frame ' + f);
      same(counters(b.info()), counters(a.info()), 'frame ' + f);
      if (f % 97 === 0) a.visible().forEach((p, i) => samePatch(p, b.visible()[i]));
    });
    same(logB, logA);
    return a.info().generated + ' loaded, ' + a.info().evicted + ' evicted';
  });
}
test('createStreamer: pumpFor spreads the work and ends with the same patches', () => {
  let t = 0; const a = G.createStreamer(world), b = F.createStreamer(fast, { now: () => (t += .25) }), eye = eyePath(10)[5];
  a.update(eye[0], eye[1]); a.pump(1e9); b.update(eye[0], eye[1]);
  let frames = 0, partial = 0;
  while (b.info().pending && frames < 20000) { b.update(eye[0], eye[1]); b.pumpFor(1); partial += b.busy() ? 1 : 0; frames++; }
  assert.ok(partial > 0); same(b.visible().map(p => p.key), a.visible().map(p => p.key)); b.visible().forEach((p, i) => samePatch(a.visible()[i], p));
  assert.equal(b.info().generated, a.info().generated); assert.equal(b.info().bytes, a.info().bytes);
  // A job whose patch is no longer wanted is dropped, and clear() forgets it.
  b.update(eyePath(10)[0][0], 1.5); b.pumpFor(0); b.update(eyePath(10)[9][0], 1.5); b.pumpFor(1e9); b.clear(); assert.equal(b.info().loaded, 0); assert.equal(b.busy(), false);
  return frames + ' frames';
});

test('landingCheck on the wrapped world: 12,000 seeded poses, verdict, reason and every detail', () => {
  const r = rng(41), seen = {}, rocks = [{ id: 'r', n: G.fromLatLon(15.3906, 5.0157), radius: 3 }];
  const B = G.fromLatLon(15.390625, 5.015625);
  dirs(42, 12000).forEach((d, i) => {
    const n = i % 5 === 0 ? G.unit([B[0] + (r() - .5) * .2, B[1] + (r() - .5) * .2, B[2] + (r() - .5) * .2]) : d, h = aim(n, r() * 360);
    const motion = i % 7 === 0 ? { vertical: r() * 3, lateral: r() } : undefined, list = i % 5 === 0 ? rocks : undefined;
    const a = G.landingCheck(world, n, h, motion, list), b = G.landingCheck(fast, n, h, motion, list);
    same(b, a, 'pose ' + i); seen[a.reason || 'ok'] = (seen[a.reason || 'ok'] || 0) + 1;
  });
  return Object.entries(seen).map(([k, v]) => k + ' ' + v).join(', ');
});
test('headingSearch and safeSearch: same answers as headingHint and nearestSafe, in slices', () => {
  const spots = [G.fromLatLon(15.6953125, 13.8125), G.fromLatLon(15.390625, 5.015625), G.fromLatLon(13.453125, -152.6640625)].concat(dirs(51, 60).filter(n => world.height(n) > 1).slice(0, 14));
  const finish = (s, budget) => { let t = 0, r, k = 0; do { r = s.step(budget, () => t++); k++; } while (!r.done); return [r.result, k]; };
  let hints = 0, found = 0, slices = 0;
  spots.forEach((n, i) => {
    const h = aim(n, i * 47), want = G.headingHint(world, n, h), [got, k] = finish(F.createHeadingSearch(fast, n, h), 0);
    same(got, want, 'hint ' + i); slices += k; hints += want ? 1 : 0;
    if (i < 8) { const near = G.nearestSafe(world, n, 45, h); same(finish(F.createSafeSearch(fast, n, 45, h), 3)[0], near, 'safe ' + i); found += near ? 1 : 0; }
  });
  const bad = [{ n: [0, 0, 2], radius: 1 }];
  assert.equal(finish(F.createSafeSearch(fast, spots[0], 30, aim(spots[0], 0), bad))[0], null); assert.equal(finish(F.createHeadingSearch(fast, spots[0], aim(spots[0], 0), bad))[0], null);
  const rocks = [{ id: 'r', n: spots[1], radius: 6 }]; same(finish(F.createSafeSearch(fast, spots[1], 45, aim(spots[1], 0), rocks))[0], G.nearestSafe(world, spots[1], 45, aim(spots[1], 0), rocks));
  return spots.length + ' spots, ' + hints + ' with a heading, ' + slices + ' hint slices';
});
test('motion and flight on the wrapped world: 3,000 frames of walking and flying, same state', () => {
  const B = G.fromLatLon(15.390625, 5.015625), r = rng(61);
  const run = w => {
    const s = G.createState(w, { n: B, h: aim(B, 260) }), k = rng(62);
    for (let i = 0; i < 1500; i++) G.step(w, s, { forward: 1, turn: k() - .5, run: i % 300 > 150 }, 1 / 60);
    for (let i = 0; i < 1500; i++) G.pilot(w, s, { forward: 1, turn: (k() - .5) * .3, lift: i < 300 ? 1 : 0, goal: i > 900 ? { clearance: 3 } : null, run: i % 500 > 250 }, 1 / 60);
    return [s, G.moonBehind(w, s.n, s.time, 1.62), G.shipFrame(w, s.n, s.h, 3, true).origin];
  };
  r(); same(run(fast), run(world));
});

console.log(count + ' passed, ' + failed + ' failed');
process.exitCode = failed ? 1 : 0;
