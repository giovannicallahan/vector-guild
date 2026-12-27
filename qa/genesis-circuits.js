/* CC-04 proof run: the whole planet on foot and by ship, through the real host session (scenes, input map, checkpoints)
   and the headless core. No recovery, teleport or edited state: the driver only presses the controls a player has.
     1  leave the landed ship at site B, once round the equator, back to the ramp; once over both poles, back to the ramp
     2  half way round each circuit: save, throw the session away, open a new one from storage alone, carry on
     3  board, take off, climb to orbit, fly part of the planet, refuse water and a steep slope with a go-around each,
        land at site F on the far side, walk, board, fly back and land at B, walk
   Usage: node qa/genesis-circuits.js            writes docs/genesis/evidence/cc04-circuits.json and .log
          node qa/genesis-circuits.js --dry      runs the same checks and writes nothing
   Distances, angles and the checkpoint test use the helpers below, not the core's own. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), crypto = require('node:crypto');
const root = path.resolve(__dirname, '..'), core = require(path.join(root, 'game/genesis/core')), Session = require(path.join(root, 'game/genesis/host/session.js'));
const R = 480, DT = 1 / 60, SAMPLE = 120, TAU = 2 * Math.PI, DEG = Math.PI / 180, dry = process.argv.includes('--dry'), started = process.hrtime.bigint();
const D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], L = a => Math.hypot(a[0], a[1], a[2]);
const ang = (a, b) => Math.atan2(L(X(a, b)), D(a, b)), unit = a => { const l = L(a); return a.map(x => x / l); }, f = (x, d = 2) => x.toFixed(d);
const flatten = (v, n) => unit(v.map((x, i) => x - n[i] * D(v, n))); // tangent part
const site = (lat, lon) => [Math.sin(lon * DEG) * Math.cos(lat * DEG), Math.sin(lat * DEG), Math.cos(lon * DEG) * Math.cos(lat * DEG)];
const SITE = { B: site(15.390625, 5.015625), F: site(13.453125, -152.6640625) }, BEARING = { B: 260, F: 97 };
const lines = [], say = t => { lines.push(t); console.log(t); };

const disk = () => { const m = new Map(); return { map: m, getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => void m.set(k, String(v)), removeItem: k => void m.delete(k) }; };
const storage = disk(), samples = [], events = []; let s, steps = 0, leg = '', heapPeak = 0, rssPeak = 0, restarts = 0;
const total = { ground: 0, fly: 0, maxGround: 0, maxFly: 0, maxRise: 0, maxContact: 0, recoveries: 0, path: 0, simulated: 0 };
const open = () => { s = Session.create({ core, storage, onEvent: (n, d) => events.push([n, d]) }); const r = s.start(); assert.equal(r.ok, true); return r; };
const scene = () => s.scenes.scene(), n = () => s.state().n, h = () => s.state().h;

/* The same terrain streamer the 3D view uses, fed with the traveller's eye, to hold its memory limit over the whole run. */
const cap = 6 * 1024 * 1024, live = new Set(), streamer = core.createStreamer(core.createWorld(), { maxBytes: cap, onLoad: p => live.add(p.key), onEvict: p => assert.ok(live.delete(p.key)) });
function sample(extra) {
  const p = s.place(), st = s.state();
  samples.push(Object.assign({ step: steps, leg, lat: +p.lat.toFixed(5), lon: +p.lon.toFixed(5), altitude: +p.altitude.toFixed(2), elevation: +p.elevation.toFixed(2), ground: +p.height.toFixed(2), mode: st.mode, scene: scene(), path: +st.pathDistance.toFixed(1) }, extra));
}
function tick() {
  const before = core.feet(s.world, s.state()), e0 = s.place().elevation, on = scene();
  s.tick(DT); steps++; total.simulated += DT;
  const st = s.state(), after = core.feet(s.world, st);
  assert.ok(after.every(Number.isFinite) && Math.abs(L(st.n) - 1) < 1e-9 && Math.abs(D(st.n, st.h)) < 1e-9, 'broken state at step ' + steps); assert.equal(st.recoveries, 0);
  if (on === 'surface') { const d = L(after.map((v, i) => v - before[i])); total.maxGround = Math.max(total.maxGround, d); total.ground++; assert.notEqual(st.mode, 'fly', 'flew on a walk');
    total.maxContact = Math.max(total.maxContact, Math.abs(L(after) - R - Math.max(0, s.world.height(st.n)))); }
  else if (scene() !== 'bridge' || on !== 'bridge') { const d = L(after.map((v, i) => v - before[i])); total.maxFly = Math.max(total.maxFly, d); total.fly++; const rise = Math.abs(s.place().elevation - e0); total.maxRise = Math.max(total.maxRise, rise); assert.ok(rise < 1.6, 'height jumped ' + rise + ' m'); }
  if (steps % 6 === 0) { streamer.update(core.eye(s.world, st), 1.5 + Math.min(3, st.altitude / 100)); streamer.pump(2); assert.ok(streamer.info().bytes <= cap, 'streaming limit passed'); }
  if (steps % SAMPLE === 0) { sample(); const m = process.memoryUsage(); heapPeak = Math.max(heapPeak, m.heapUsed); rssPeak = Math.max(rssPeak, m.rss); }
}
const run = seconds => { for (let i = 0; i < Math.round(seconds / DT); i++) tick(); };
const until = (done, limit, what) => { for (let i = 0; !done(); i++) { assert.ok(i * DT < limit, 'not done in ' + limit + ' s: ' + what); tick(); } };

/* ---- the driver: turn buttons, and Forward with or without Run ---- */
const turnTo = dir => { const t = flatten(dir, n()), a = Math.atan2(D(t, X(h(), n())), D(t, h())); if (Math.abs(a) > 1e-12) { s.input.turnStep(a < 0 ? -1 : 1, Math.abs(a)); tick(); } };
const toward = m => m.map((v, i) => v - n()[i] * D(m, n()));
const rest = () => { s.input.release(); run(1.5); }; // let go and come to rest
/* Presses Forward for a short time. A step is timed, so it does not depend on the frame rate. */
const press = (seconds, fast) => { s.input.pulse('moveForward', seconds); if (fast) s.input.pulse('run', seconds); };
function walkTo(m, limit = 400) {
  const far = () => ang(n(), m) * R;
  for (let k = 0; far() > .05 && k < 60; k++) { turnTo(toward(m)); const d = far(), fast = d > 30, t = fast ? Math.min(5, (d - 15) / 16) : d / (s.state().mode === 'skim' ? 7 : 4.7); press(t, fast); run(t); if (!fast) rest(); assert.ok(k < limit); }
  rest(); assert.ok(far() < .5, 'walked to within ' + far() + ' m');
}
/* Once round the great circle through here along the present heading. Checkpoints every 30 degrees must come in order. */
function lap(name, wantSeam) {
  const start = n().slice(), dir = h().slice(), side = X(start, dir), st0 = s.state(), entries = st0.waterEntries, exits = st0.waterExits, path0 = st0.pathDistance, step0 = steps;
  const r = { name, checkpoints: [], wraps: 0, north: -1, south: 1, off: 0, restart: null }; let angle = 0, last = 0, lon = s.place().lon, held = false;
  leg = name; sample();
  while (angle < TAU) {
    const left = (TAU - angle) * R; if (left > 20) { if (!held) { press(1, true); held = 60; } } else if (!held) { press(Math.min(1, Math.max(DT, left / 7)), false); held = 60; }
    tick(); held = held ? held - 1 : 0;
    const a = Math.atan2(D(n(), dir), D(n(), start)); let da = a - last; if (da < -Math.PI) da += TAU; else if (da > Math.PI) da -= TAU; last = a; angle += da;
    r.off = Math.max(r.off, Math.abs(Math.asin(D(n(), side))) * R); r.north = Math.max(r.north, n()[1]); r.south = Math.min(r.south, n()[1]);
    const at = s.place().lon; if (Math.abs(at - lon) > 180) { r.wraps++; sample({ mark: 'longitude seam' }); } lon = at;
    while (r.checkpoints.length < 11 && angle >= TAU * (r.checkpoints.length + 1) / 12) {
      const k = r.checkpoints.length + 1, want = start.map((v, i) => v * Math.cos(k * TAU / 12) + dir[i] * Math.sin(k * TAU / 12)), miss = ang(n(), want) * R; assert.ok(miss < 1, 'checkpoint ' + k + ' missed by ' + miss + ' m');
      r.checkpoints.push({ k, miss: +miss.toFixed(3), step: steps }); sample({ mark: k === 6 ? 'antipode' : 'checkpoint ' + k });
      if (k === 6) r.restart = coldRestart();
    }
    assert.ok(steps - step0 < 60000, 'lap took too long'); assert.equal(scene(), 'surface');
  }
  s.input.release(); const past = ang(n(), start) * R; r.headingOnCrossing = ang(h(), dir) / DEG; run(1.5);
  /* The walker's heading is compared at the start point itself, by carrying it back along the shortest way. */
  const back = () => { const m = flatten(toward(start).some(v => Math.abs(v) > 1e-12) ? toward(start) : h(), n()), a = ang(n(), start), k = D(h(), m); return h().map((v, i) => v + m[i] * k * (Math.cos(a) - 1) - n()[i] * k * Math.sin(a)); };
  r.closure = ang(n(), start) * R; r.heading = ang(flatten(back(), start), dir) / DEG; r.crossing = past; r.path = s.state().pathDistance - path0; r.steps = steps - step0; r.waterEntries = s.state().waterEntries - entries; r.waterExits = s.state().waterExits - exits;
  assert.equal(r.checkpoints.length, 11); assert.ok(r.closure < 1, 'closure ' + r.closure); assert.ok(r.heading < 1, 'heading ' + r.heading); assert.ok(r.off < 1, 'off the circle ' + r.off); assert.ok(r.path > TAU * R - 5);
  if (wantSeam) assert.ok(r.wraps >= 1, 'never crossed the longitude seam'); else assert.ok(r.north > .99999 && r.south < -.99999, 'missed a pole');
  sample({ mark: 'lap closed' }); return r;
}
/* Save as the Pause button does, drop every object, and open again from the stored text alone. */
function coldRestart() {
  s.act('pause'); const pose = JSON.stringify([n(), h(), s.state().altitude]), path0 = s.state().pathDistance; s.destroy(); s = null;
  const r = open(); assert.equal(r.resumed, true); assert.equal(scene(), 'surface'); assert.equal(JSON.stringify([n(), h(), s.state().altitude]), pose, 'reopened somewhere else'); assert.equal(s.state().pathDistance, path0); run(1); assert.equal(JSON.stringify([n(), h(), s.state().altitude]), pose, 'drifted after reopening'); restarts++;
  sample({ mark: 'cold restart' }); return { step: steps, exact: true };
}
function fromRamp(name, prepare, wantSeam) {
  const start = n().slice(), dir = h().slice(); leg = name + ': to the start of the circle'; prepare(); const r = lap(name, wantSeam); leg = name + ': back to the ramp'; walkTo(start); turnTo(dir); run(.5);
  r.rampClosure = ang(n(), start) * R; r.rampHeading = ang(flatten(h(), start), dir) / DEG; assert.ok(r.rampClosure < 1 && r.rampHeading < 1); assert.ok(s.place().toRamp < 5, 'back within boarding reach'); sample({ mark: 'back at the ramp' });
  say(`${name}: ${r.checkpoints.length} ordered checkpoints (antipode missed by ${f(r.checkpoints[5].miss, 3)} m), path ${f(r.path, 1)} m, ${r.steps} steps, water entries/exits ${r.waterEntries}/${r.waterExits}, longitude seam crossed ${r.wraps} time(s), latitude ${f(Math.asin(r.south) / DEG, 3)} to ${f(Math.asin(r.north) / DEG, 3)}, off the circle at most ${f(r.off, 4)} m`);
  say(`  closed ${f(r.closure, 3)} m from the start of the circle, heading ${f(r.heading, 4)} deg; walked back to ${f(r.rampClosure, 3)} m from the first step and turned to within ${f(r.rampHeading, 4)} deg; restart at step ${r.restart.step} exact`);
  return r;
}

/* ---- flight, by the travel buttons ---- */
const flights = [];
function board() { assert.equal(s.go('bridge').ok, true, 'boarding'); sample({ mark: 'aboard' }); }
function toOrbit(name) {
  leg = name; const t0 = steps, climb = []; assert.equal(s.go('ascent').ok, true); assert.equal(s.climb().ok, true); let last = -1e9;
  until(() => { const e = s.place().elevation; if (e - last >= 20) { climb.push(+e.toFixed(1)); last = e; } return scene() === 'orbit' && !s.goal(); }, 60, 'climb'); climb.push(+s.place().elevation.toFixed(1)); sample({ mark: 'orbit' });
  for (let i = 1; i < climb.length; i++) assert.ok(climb[i] >= climb[i - 1] - .5, 'the climb went back down'); flights.push({ name, seconds: +((steps - t0) * DT).toFixed(1), elevations: climb });
}
/* Holds Forward and steers with the turn buttons until this close to the place. */
function flyTo(m, within) { until(() => { const d = ang(n(), m) * R; if (d <= within) return true; if (steps % 30 === 0) { const t = flatten(toward(m), n()), a = Math.atan2(D(t, X(h(), n())), D(t, h())); if (Math.abs(a) > 1e-9) s.input.turnStep(a < 0 ? -1 : 1, Math.abs(a)); s.input.pulse('moveForward', Math.min(.5, Math.max(DT, d / 120))); } return false; }, 300, 'flight'); s.input.release(); run(2.5); }
function settle(m) { for (let k = 0; ang(n(), m) * R > .03 && k < 80; k++) { turnTo(toward(m)); const clear = core.clearance(s.world, s.state()), speed = Math.min(120, 5 + .4 * Math.max(0, clear)); s.input.pulse('moveForward', Math.min(2, ang(n(), m) * R / speed * .9)); run(2.8); } assert.ok(ang(n(), m) * R < .1, 'over the spot by ' + ang(n(), m) * R); }
function descend(m) { s.go('descent'); until(() => !s.goal(), 60, 'descent'); settle(m); }
const heading = (m, b) => { const north = flatten([0, 1, 0], m), right = X(north, m); return north.map((v, i) => v * Math.cos(b * DEG) + right[i] * Math.sin(b * DEG)); };
function refused(m, id) {
  descend(m); until(() => { if (steps % 30 === 0) s.input.pulse('fall', .5); return core.clearance(s.world, s.state()) < 8; }, 60, 'coming in low'); run(.5); const r = s.land(); assert.equal(r.ok, false); assert.equal(s.landing().reason, id); const low = s.place().elevation; sample({ mark: 'refused: ' + id }); const near = s.landing().near || s.landing().hint;
  assert.equal(s.around().ok, true); until(() => !s.goal(), 30, 'go-around'); assert.ok(scene() === 'ascent' && core.clearance(s.world, s.state()) > 39); sample({ mark: 'gone around' });
  say(`refused over ${f(core.latLon(m).lat)}, ${f(core.latLon(m).lon)}: "${r.reason}" (${id}). ${near ? near.text : ''} Went around from ${f(low, 1)} m to ${f(s.place().elevation, 1)} m`); return { reason: id, text: r.reason, offered: near && near.text };
}
function landAt(id) {
  leg = 'land at ' + id; const m = SITE[id]; descend(m); turnTo(heading(m, BEARING[id])); run(.5); until(() => { const c = s.landing(); if (c && c.reason === 'height' && steps % 30 === 0) s.input.pulse('fall', .5); return !c || c.reason !== 'height'; }, 60, 'coming down'); const c = s.landing(); assert.ok(c && c.ok, id + ': ' + (c && c.text)); assert.equal(s.land().ok, true); sample({ mark: 'land pressed' }); until(() => scene() !== 'descent', 60, 'touchdown'); assert.equal(scene(), 'bridge');
  const ship = s.ship(), t = ship.touchdown, r = core.landingCheck(s.world, ship.n, ship.h, t); assert.ok(r.ok); const off = ang(ship.n, m) * R; sample({ mark: 'landed' }); assert.equal(s.go('surface').ok, true); assert.ok(s.place().toRamp < 1); sample({ mark: 'outside' });
  say(`landed at ${id}: ${f(off, 3)} m from the fixture, touchdown ${f(t.vertical)} m/s down, ${f(t.lateral, 4)} m/s sideways, tilt ${f(r.details.tilt / DEG)} deg, hull clearance ${f(r.details.hullClear, 3)} m`); return { site: id, offset: off, vertical: t.vertical, lateral: t.lateral, tilt: r.details.tilt / DEG, hullClear: r.details.hullClear };
}
function stroll() { leg = 'walk by the ship'; const at = n().slice(); s.input.pulse('moveForward', 3); run(4.5); const d = ang(n(), at) * R; assert.ok(d > 8, 'walked ' + d); assert.equal(s.go('bridge').ok, false, 'too far to board'); walkTo(at); return d; }

say('Genesis CC-04 proof run. pelara, seed 847291, pelara-r01, R 480 m, fixed 1/60 s, node ' + process.version);
assert.equal(open().resumed, false); assert.equal(s.go('surface').ok, true); leg = 'start'; sample({ mark: 'out of the ship at B' });
const equator = fromRamp('Equatorial circuit', () => { const m = n(); walkTo(unit([m[0], 0, m[2]])); turnTo([n()[2], 0, -n()[0]]); }, true);
const polar = fromRamp('Polar circuit', () => turnTo([0, 1, 0]), false);
assert.ok(!events.some(([k, d]) => k === 'scene' && !['bridge', 'surface', 'boot'].includes(d.to)), 'a flight scene during the circuits');
const groundSteps = total.ground;

leg = 'boarding'; board(); toOrbit('B to orbit'); say(`climb from B: ${flights[0].seconds} s, elevations ${flights[0].elevations.join(', ')} m`);
let wet, steep; for (let lon = -180; lon < 180 && !(wet && steep); lon += 1) { const c = site(-20, lon), y = s.world.height(c); if (!wet && y < -8) wet = c; if (!steep && y > 3 && s.world.slope(c) > .6) steep = c; }
leg = 'orbit'; const orbitFrom = n().slice(), lap0 = s.state().nominalDistance; flyTo(wet, 60); const orbitArc = (s.state().nominalDistance - lap0) / R / DEG; assert.equal(scene(), 'orbit'); say(`orbit: ${f(orbitArc, 0)} deg of arc at ${f(s.place().elevation, 0)} m, moon ${f(s.moon().elevation, 0)} deg above the horizontal`);
leg = 'refused approaches'; const rejected = [refused(wet, 'feet-wet')]; s.climb(); until(() => scene() === 'orbit' && !s.goal(), 60, 'climb'); flyTo(steep, 60); rejected.push(refused(steep, 'tilt'));
leg = 'to F'; s.climb(); until(() => scene() === 'orbit' && !s.goal(), 60, 'climb'); flyTo(SITE.F, 40); const landings = [landAt('F')]; stroll(); board();
toOrbit('F to orbit'); leg = 'to B'; flyTo(SITE.B, 40); landings.push(landAt('B')); stroll(); s.act('pause');
{ const pose = JSON.stringify([n(), h(), s.ship()]); s.destroy(); assert.equal(open().resumed, true); assert.equal(JSON.stringify([n(), h(), s.ship()]), pose); restarts++; }
total.recoveries = s.state().recoveries; total.path = s.state().pathDistance; assert.equal(total.recoveries, 0); assert.equal(s.state().droppedTime, 0); assert.ok(ang(SITE.F, SITE.B) > Math.PI / 2);
assert.ok(total.maxGround < 16.1 * 3 * DT, 'ground step ' + total.maxGround); assert.ok(total.maxFly < 3.6, 'flight step ' + total.maxFly);
const info = streamer.info(), seconds = Number(process.hrtime.bigint() - started) / 1e9, hash = crypto.createHash('sha256'); for (const x of fs.readdirSync(path.join(root, 'game/genesis/core')).sort()) hash.update(fs.readFileSync(path.join(root, 'game/genesis/core', x)));
const mem = { heapPeakMB: +(heapPeak / 1048576).toFixed(1), rssPeakMB: +(rssPeak / 1048576).toFixed(1), patchPeakBytes: info.peakBytes, patchCapBytes: cap, generated: info.generated, evicted: info.evicted };
say(`steps ${steps} (${groundSteps} on the two circuits), ${f(total.simulated / 60, 1)} simulated minutes, ${f(total.path / 1000, 2)} km travelled, recoveries ${total.recoveries}, cold restarts ${restarts}`);
say(`largest step on the ground ${f(total.maxGround, 3)} m, in flight ${f(total.maxFly, 3)} m, largest height change in one step ${f(total.maxRise, 3)} m, contact error ${total.maxContact.toExponential(1)} m`);
say(`patch data peak ${f(info.peakBytes / 1048576)} of ${f(cap / 1048576)} MiB, ${info.generated} generated, ${info.evicted} evicted; Node heap peak ${mem.heapPeakMB} MB, RSS peak ${mem.rssPeakMB} MB (sampled every 2 simulated s); wall time ${f(seconds, 1)} s`);
say('PASS: all checks held');
if (!dry) {
  const out = path.join(root, 'docs/genesis/evidence'); fs.mkdirSync(out, { recursive: true });
  const head = { task: 'CC-04', planet: 'pelara', seed: 847291, generatorVersion: 'pelara-r01', radius: R, contract: core.CONTRACT, coreSha256: hash.digest('hex'), node: process.version, dt: DT, sampleEverySteps: SAMPLE, wallSeconds: +seconds.toFixed(1), circuits: [equator, polar], flights, orbitArcDegrees: orbitArc, rejected, landings, totals: total, circuitSteps: groundSteps, steps, coldRestarts: restarts, memory: mem };
  fs.writeFileSync(path.join(out, 'cc04-circuits.json'), JSON.stringify(head, null, 1).slice(0, -2) + ',\n "samples": [\n' + samples.map(x => '  ' + JSON.stringify(x)).join(',\n') + '\n ]\n}\n'); fs.writeFileSync(path.join(out, 'cc04-circuits.log'), lines.join('\n') + '\n');
}
