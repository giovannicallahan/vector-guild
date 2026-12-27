/* CC-01 proof: the headless Genesis core. Run: node qa/genesis-core.test.js
   Position, heading and distance checks use the small vector helpers below, not the core's own.
   Set GENESIS_KIT=/path/to/Genesis-52-Team to also compare all 51,894 kit mesh vertices. */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const G = require('../game/genesis/core');
const R = 480, TAU = 2 * Math.PI, CIRC = TAU * R;

let passed = 0, failed = 0;
function test(name, fn) {
  try { const info = fn(); passed++; console.log('ok    ' + name + (info ? '\n        ' + info : '')); }
  catch (e) { failed++; console.log('FAIL  ' + name + '\n        ' + (e.stack || e).toString().split('\n').slice(0, 4).join('\n        ')); }
}
// Independent helpers.
const D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const L = a => Math.hypot(a[0], a[1], a[2]);
const ang = (a, b) => Math.atan2(L(X(a, b)), D(a, b));
const deg = r => r * 180 / Math.PI, f = (x, d = 4) => x.toFixed(d);
const plain = o => JSON.stringify(o);
function finite(o, where) {
  if (typeof o === 'number') assert.ok(Number.isFinite(o), 'non-finite value at ' + where);
  else if (o && typeof o === 'object') for (const k of Object.keys(o)) finite(o[k], where + '.' + k);
}
function finiteArray(a) { for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) return false; return true; }
function rng(a) { return () => { a = (a * 48271) % 2147483647; return a / 2147483647; }; }
const flat = G.createWorld({ flat: true }), pelara = G.createWorld();

/* Drive production step() around the great circle through start along dir. The driver only decides when to let go
   of the key, from its own angle in the route plane. Throws unless 11 checkpoints are passed in order. */
function circuit(world, route, o) {
  o = o || {};
  const start = route.n.slice(), dir = route.h.slice(), pole = X(start, dir), input = o.input || { forward: 1, run: true };
  const next = o.dt || (() => 1 / 60);
  let s = G.createState(world, { n: start, h: dir });
  const r = { steps: 0, contact: 0, offRoute: 0, wraps: 0, checkpoints: [], minH: Infinity, maxH: -Infinity, latMin: 90, latMax: -90, path: 0, reload: 0, angle: 0 };
  let last = 0, pos = G.feet(world, s), lon = G.latLon(s.n).lon;
  const limit = o.maxSteps || 60000;
  while (r.angle < TAU && r.steps < limit) {
    if (o.before) s = o.before(s, r) || s;
    G.step(world, s, input, next());
    r.steps++;
    const a = Math.atan2(D(s.n, dir), D(s.n, start)); let da = a - last;
    if (da < -Math.PI) da += TAU; else if (da > Math.PI) da -= TAU;
    last = a; r.angle += o.reverse ? -da : da;
    while (r.checkpoints.length < 11 && r.angle >= TAU * (r.checkpoints.length + 1) / 12) {
      const k = r.checkpoints.length + 1, t = (o.reverse ? -1 : 1) * TAU * k / 12;
      const want = [0, 1, 2].map(i => start[i] * Math.cos(t) + dir[i] * Math.sin(t));
      assert.ok(ang(s.n, want) * R < 1, 'checkpoint ' + k + ' missed by ' + ang(s.n, want) * R + ' m');
      r.checkpoints.push(k);
    }
    const p = G.feet(world, s), h = world.height(s.n), ground = R + Math.max(h, 0);
    r.contact = Math.max(r.contact, Math.abs(L(p) - ground));
    r.offRoute = Math.max(r.offRoute, Math.abs(Math.asin(D(s.n, pole))) * R);
    r.path += Math.hypot(p[0] - pos[0], p[1] - pos[1], p[2] - pos[2]); pos = p;
    assert.ok(Math.abs(L(s.n) - 1) < 1e-12 && Math.abs(L(s.h) - 1) < 1e-12 && Math.abs(D(s.n, s.h)) < 1e-12, 'frame lost');
    assert.equal(s.mode, h < 0 ? 'skim' : 'walk');
    const at = G.latLon(s.n); if (Math.abs(at.lon - lon) > 180) r.wraps++; lon = at.lon;
    r.minH = Math.min(r.minH, h); r.maxH = Math.max(r.maxH, h); r.latMin = Math.min(r.latMin, at.lat); r.latMax = Math.max(r.latMax, at.lat);
  }
  finite(s, 'state');
  r.closure = ang(s.n, start) * R; r.heading = deg(ang(s.h, dir)); r.state = s;
  return r;
}
function assertCircuit(r) {
  assert.equal(r.checkpoints.length, 11, 'only ' + r.checkpoints.length + ' of 11 checkpoints');
  assert.ok(r.closure < 1, 'closure ' + r.closure); assert.ok(r.heading < 1, 'heading ' + r.heading);
  assert.ok(Math.abs(r.state.nominalDistance - CIRC) < 1, 'nominal ' + r.state.nominalDistance);
  assert.ok(r.contact < 1e-6 && r.offRoute < 1e-6, 'contact ' + r.contact + ', off route ' + r.offRoute);
  assert.equal(r.state.recoveries, 0); assert.equal(r.state.droppedTime, 0);
  assert.ok(!r.state.log.some(e => e.type === 'recovery' || e.type === 'liftoff'));
}
const line = r => 'nominal ' + f(r.state.nominalDistance, 3) + ' m, path ' + f(r.state.pathDistance, 3) + ' m, closure ' + f(r.closure) + ' m, heading ' + r.heading.toExponential(1) +
  ' deg, contact ' + r.contact.toExponential(1) + ' m, ' + r.steps + ' steps, ' + f(r.state.time, 1) + ' s, water entries/exits ' + r.state.waterEntries + '/' + r.state.waterExits + ', recoveries ' + r.state.recoveries;
const EQ = { n: [0, 0, 1], h: [1, 0, 0] }, PO = { n: [0, 0, 1], h: [0, 1, 0] };

// ---- coordinates and heights
test('axes, lat/lon and eye height follow the contract', () => {
  const near = (a, b) => assert.ok(ang(a, b) < 1e-12);
  near(G.fromLatLon(0, 0), [0, 0, 1]); near(G.fromLatLon(0, 90), [1, 0, 0]);
  assert.deepEqual(G.fromLatLon(90, 77), [0, 1, 0]); assert.deepEqual(G.fromLatLon(-90, 0), [0, -1, 0]);
  for (let la = -80; la <= 80; la += 20) for (let lo = -170; lo <= 170; lo += 20) {
    const p = G.latLon(G.fromLatLon(la, lo)); assert.ok(Math.abs(p.lat - la) < 1e-9 && Math.abs(p.lon - lo) < 1e-9);
  }
  assert.ok(Math.abs(L(G.eye(flat, G.createState(flat, EQ))) - R - 1.62) < 1e-9);
  const s = G.createState(flat, { n: [0, 0, 1], h: [0, 1, 0] }); G.step(flat, s, { yaw: Math.PI / 2 }, 0); near(s.h, [1, 0, 0]);
  const q = G.createState(flat, { n: [0, 0, 1], h: [0, 1, 0] }); G.step(flat, q, { strafe: 1 }, 1); assert.ok(q.n[0] > 0, 'strafe right goes east');
});
// [face, i, j, height] at kit mesh vertices (92 cells per face), captured from the unmodified kit.
const KIT = [[0,46,46,-0.10441069114580159],[1,10,70,16.478797404775264],[2,46,46,-0.08094060645987611],[3,46,46,-0.029631567186356733],[4,46,46,-0.17565000485518567],[4,60,64,33.82376361895763],[4,20,80,-0.11944185270374419],[5,46,46,9.545165310888365],[5,3,17,25.211639286188472],[0,92,92,-0.22289487387780582],[1,0,45,13.330958185646864],[2,88,7,1.0992734817897372],[3,30,61,-0.2400000000000091],[5,75,75,-0.2400000000000091]];
const kitDir = (fa, i, j) => { const d = [], a = fa >> 1; d[a] = fa % 2 ? -1 : 1; d[(a + 1) % 3] = (2 * i - 92) / 92; d[(a + 2) % 3] = (2 * j - 92) / 92; const l = Math.hypot(...d); return d.map(x => x / l); };
// The kit mesh draws sea floor h as max(-0.24, 0.022 h); land is drawn as is.
const shown = h => h > 0 ? h : Math.max(-.24, h * .022);
test('pelara-r01 heights equal the kit at captured mesh vertices', () => {
  let m = 0; for (const [a, i, j, h] of KIT) m = Math.max(m, Math.abs(shown(pelara.height(kitDir(a, i, j))) - h));
  assert.ok(m < 1e-9, 'max ' + m); return KIT.length + ' vertices, max difference ' + m.toExponential(1) + ' m';
});
const kit = process.env.GENESIS_KIT;
if (kit) test('kit comparison: all vertices, 14 anchors, random directions', () => {
  const K = require(path.join(kit, 'genesis/world.js')), mesh = K.mesh();
  let v = 0; for (let a = 0; a < 6; a++) for (let j = 0; j <= 92; j++) for (let i = 0; i <= 92; i++)
    v = Math.max(v, Math.abs(R + shown(pelara.height(kitDir(a, i, j))) - mesh.radii[a * 8649 + j * 93 + i]));
  assert.ok(v < 1e-9, 'vertex difference ' + v);
  const A = JSON.parse(fs.readFileSync(path.join(kit, 'deliveries/CX-01/r01/anchors.json'))).markers;
  let am = 0, ak = ''; for (const k of Object.keys(A)) { const d = Math.abs(shown(pelara.height(A[k].unit)) - (mesh.radius(A[k].unit) - R)); if (d > am) { am = d; ak = k; } }
  const q = rng(77); let rm = 0, sq = 0, floor = 0;
  for (let i = 0; i < 50000; i++) { const z = 2 * q() - 1, t = TAU * q(), c = Math.sqrt(1 - z * z), n = [c * Math.cos(t), z, c * Math.sin(t)], d = shown(pelara.height(n)) - (mesh.radius(n) - R); rm = Math.max(rm, Math.abs(d)); sq += d * d; floor = Math.min(floor, pelara.height(n)); }
  return 'vertices ' + v.toExponential(1) + ' m; between vertices the kit interpolates flat triangles: anchors max ' + f(am, 3) + ' m (' + ak + '), random max ' + f(rm, 3) + ' m, rms ' + f(Math.sqrt(sq / 50000), 3) + ' m; analytic sea floor to ' + f(floor, 1) + ' m';
}); else console.log('skip  full kit comparison (GENESIS_KIT not set)');
test('seed is deterministic, a new seed differs, decoration never disturbs terrain', () => {
  const a = G.createWorld(), b = G.createWorld({ seed: 847292 }), n = G.fromLatLon(21.75, 14);
  const d1 = plain(a.decorations(4, 5, 9, 20)); a.decorations(0, 5, 1, 1); a.height(n);
  assert.equal(plain(a.decorations(4, 5, 9, 20)), d1); assert.equal(plain(pelara.decorations(4, 5, 9, 20)), d1);
  assert.equal(a.height(n), pelara.height(n)); assert.notEqual(b.height(n), pelara.height(n));
  assert.throws(() => G.createWorld({ generatorVersion: 'other' }));
});

// ---- circuits
for (const [wn, w] of [['flat', flat], ['seeded', pelara]]) for (const [rn, route] of [['equatorial', EQ], ['polar', PO]]) {
  test(wn + ' ' + rn + ' circuit', () => {
    const r = circuit(w, route); assertCircuit(r);
    if (rn === 'equatorial') assert.ok(r.wraps >= 1, 'longitude never wrapped'); else assert.ok(r.latMax > 89.9 && r.latMin < -89.9, 'poles missed');
    if (wn === 'flat') assert.ok(Math.abs(r.state.pathDistance - r.state.nominalDistance) < 0.01);
    else { assert.ok(r.state.waterEntries > 0 && r.state.waterExits > 0 && r.maxH > 5, 'no water or relief on route'); assert.ok(r.state.pathDistance > CIRC); }
    assert.ok(Math.abs(r.path - r.state.pathDistance) < 0.01, 'path meter disagrees with positions');
    return line(r) + (wn === 'seeded' ? ', height ' + f(r.minH, 2) + ' to ' + f(r.maxH, 2) + ' m' : '');
  });
}
test('seeded circuits in reverse (walking backward) and on an inclined route', () => {
  const back = circuit(pelara, EQ, { input: { forward: -1, run: true }, reverse: true }); assertCircuit(back);
  const south = circuit(pelara, PO, { input: { forward: -1, run: true }, reverse: true }); assertCircuit(south);
  const k = Math.SQRT1_2, inc = circuit(pelara, { n: [0, 0, 1], h: [k, k, 0] }); assertCircuit(inc);
  return ['east-west ' + line(back), 'polar ' + line(south), 'inclined ' + line(inc)].join('\n        ');
});
test('sideways circuit keeps the heading', () => { const r = circuit(pelara, { n: [0, 0, 1], h: [1, 0, 0] }, { input: { strafe: 1, run: true }, maxSteps: 1 }); assert.equal(r.checkpoints.length, 0);
  let s = G.createState(pelara, PO), a = 0, p = s.n; while (a < TAU) { G.step(pelara, s, { strafe: 1, run: true }, 1 / 60); a += ang(p, s.n); p = s.n; }
  assert.ok(ang(s.n, PO.n) * R < 1 && deg(ang(s.h, PO.h)) < 1); return 'closure ' + f(ang(s.n, PO.n) * R) + ' m, heading ' + f(deg(ang(s.h, PO.h)), 6) + ' deg';
});
test('guard: a run that does not travel, or turns back, fails', () => {
  assert.throws(() => assertCircuit(circuit(flat, EQ, { input: {}, maxSteps: 2000 })), /checkpoints/);
  let k = 0;
  assert.throws(() => assertCircuit(circuit(flat, EQ, { before: () => { k++; }, maxSteps: 6000, input: { get forward() { return k < 3000 ? 1 : -1; }, run: true } })), /checkpoints/);
  // Teleporting straight to the finish is caught by the route, not by the closing distance.
  assert.throws(() => assertCircuit(circuit(flat, EQ, { maxSteps: 50, before: (s, r) => { if (r.steps === 25) s.n = EQ.n.slice(); } })), /checkpoints/);
});
test('starts and turns exactly on both poles', () => {
  for (const y of [1, -1]) for (const w of [flat, pelara]) {
    const s = G.createState(w, { n: [0, y, 0], h: [1, 0, 0] }); finite(s, 'pole');
    G.step(w, s, { yaw: Math.PI / 2 }, 0); assert.ok(ang(s.h, [0, 0, y]) < 1e-12);
    for (let i = 0; i < 600; i++) G.step(w, s, { forward: 1 }, 1 / 60);
    for (let i = 0; i < 30; i++) G.step(w, s, {}, 1 / 60);
    assert.ok(ang(s.n, [0, y, 0]) * R > 20); finite(s, 'pole');
    assert.doesNotThrow(() => G.createState(w, { n: [0, y, 0] }));
  }
  // Land exactly on the pole mid-route: quarter circle in whole steps, then carry on.
  let n = [0, 0, 1], h = [0, 1, 0]; h = G.transport(h, n, h, Math.PI / 2); n = G.arc(n, [0, 1, 0], Math.PI / 2);
  assert.ok(ang(n, [0, 1, 0]) < 1e-15 && ang(h, [0, 0, -1]) < 1e-15);
});

// ---- frame rate, saves, robustness
test('variable 4 to 50 ms frames agree with fixed frames', () => {
  const plan = []; const q = rng(5); for (let i = 0; i < 120; i++) plan.push({ forward: q() < .85 ? 1 : 0, strafe: q() < .2 ? 1 : 0, turn: q() < .3 ? q() * 2 - 1 : 0, run: q() < .5 });
  const run = (w, next) => { const s = G.createState(w, EQ); for (const input of plan) { let left = 1; while (left > 1e-9) { const dt = Math.min(left, next()); G.step(w, s, input, dt); left -= dt; } } return s; };
  const out = []; for (const [name, w, tol] of [['flat', flat, .05], ['seeded', pelara, 1]]) {
    const a = run(w, () => 1 / 60); let worst = 0, wh = 0;
    for (let k = 1; k <= 5; k++) { const v = rng(100 + k), b = run(w, () => .004 + .046 * v()); worst = Math.max(worst, ang(a.n, b.n) * R); wh = Math.max(wh, deg(ang(a.h, b.h))); assert.ok(Math.abs(a.time - b.time) < 1e-6); }
    assert.ok(worst < tol && wh < .5, name + ' differs by ' + worst + ' m, ' + wh + ' deg'); out.push(name + ' max ' + f(worst) + ' m, ' + f(wh) + ' deg after ' + f(a.nominalDistance, 0) + ' m');
  }
  const v = rng(9), c = circuit(pelara, PO, { dt: () => .004 + .046 * v() }); assertCircuit(c);
  return out.join('; ') + '\n        polar with variable frames: ' + line(c);
});
test('save and restore mid-route continues bit for bit', () => {
  let a = G.createState(pelara, PO), b = null;
  const input = i => ({ forward: 1, run: true, turn: i % 700 < 40 ? .5 : 0 });
  for (let i = 0; i < 8000; i++) {
    G.step(pelara, a, input(i), 1 / 60);
    if (i % 2000 === 999) b = G.restore(G.createWorld(), JSON.parse(JSON.stringify(G.serialize(i > 1000 ? b : a))));
    else if (b) G.step(pelara, b, input(i), 1 / 60);
    if (b && i % 2000 === 999 && i > 1000) G.step(pelara, b, input(i), 1 / 60);
  }
  assert.equal(plain(a), plain(b));
  const data = G.serialize(a);
  assert.throws(() => G.restore(flat, data), /another world/); assert.throws(() => G.restore(G.createWorld({ seed: 1 }), data), /seed/);
  for (const bad of [null, {}, { version: 9, state: {} }, { version: 1, state: {} }, (() => { const d = JSON.parse(plain(data)); d.state.n = [1, 1, 1]; return d; })(), (() => { const d = JSON.parse(plain(data)); d.state.altitude = null; return d; })()]) assert.throws(() => G.restore(pelara, bad));
  const c = circuit(pelara, EQ, { before: (s, r) => r.steps % 500 === 499 ? G.restore(pelara, plain(G.serialize(s))) : s }); assertCircuit(c);
});
test('bad input and long frames stay finite', () => {
  const s = G.createState(pelara, EQ);
  for (const i of [null, { forward: NaN, turn: Infinity }, { forward: 1e9, strafe: -1e9, yaw: NaN }, { lift: 'x' }]) for (const dt of [NaN, -1, 0, 1 / 60, Infinity, .5]) G.step(pelara, s, i, dt);
  finite(s, 'state'); const t = s.droppedTime; G.step(pelara, s, {}, 5); assert.ok(Math.abs(s.droppedTime - t - 4) < 1e-9);
  assert.throws(() => G.createState(pelara, { n: [0, 0, 0] }));
});
test('steep ground slows travel but never stops it', () => {
  let worst = Infinity, steep = 0; const q = rng(3);
  for (let k = 0; k < 30000 && steep < 300; k++) {
    const z = 2 * q() - 1, t = TAU * q(), c = Math.sqrt(1 - z * z), n = [c * Math.cos(t), z, c * Math.sin(t)];
    if (pelara.slope(n) < 50 * Math.PI / 180) continue; steep++;
    const g = pelara.normal(n), down = [0, 1, 2].map(i => g[i] - n[i] * D(g, n)), s = G.createState(pelara, { n, h: down.map(x => -x) }), d0 = s.nominalDistance;
    for (let i = 0; i < 60; i++) G.step(pelara, s, { forward: 1 }, 1 / 60);
    worst = Math.min(worst, s.nominalDistance - d0); finite(s, 'steep');
  }
  assert.ok(steep === 300 && worst > .3, steep + ' sites, slowest ' + worst); return steep + ' uphill sites over 50 degrees, slowest walking progress ' + f(worst, 2) + ' m in 1 s';
});
test('recovery is explicit, counted and logged', () => {
  const s = G.createState(pelara, { n: G.fromLatLon(14.75, 5) }); for (let i = 0; i < 600; i++) G.step(pelara, s, { forward: 1 }, 1 / 60);
  assert.equal(s.recoveries, 0); G.step(pelara, s, { recover: true }, 0); assert.equal(s.recoveries, 1); assert.ok(s.log.some(e => e.type === 'recovery')); assert.equal(s.mode, 'walk');
});

// ---- flight
test('radial gravity: drop time, circular orbit, energy and hover', () => {
  const g = 9.8, s = G.createState(flat, { n: G.unit([1, 2, 3]), altitude: 20 }); let t = 0; while (s.mode === 'fly' && t < 10) { G.step(flat, s, {}, 1 / 240); t += 1 / 240; }
  // Fall time under inverse-square gravity, integrated independently with r = r0 - 20 u^2 to remove the endpoint singularity.
  let ideal = 0; for (let i = 0; i < 20000; i++) { const u = (i + .5) / 20000, r0 = R + 20, r = r0 - 20 * u * u; ideal += 40 * u / Math.sqrt(2 * g * R * R * (1 / r - 1 / r0)) / 20000; }
  assert.ok(Math.abs(t - ideal) < 2 / 240, t + ' vs ' + ideal); assert.equal(s.mode, 'walk'); assert.ok(Math.abs(s.impactSpeed - Math.sqrt(2 * g * R * (1 - R / (R + 20)))) < .1);
  const o = G.createState(flat, { n: [0, 0, 1], h: [0, 1, 0], altitude: 120 }), r = 600, v = Math.sqrt(g * R * R / r); o.vel = [0, v, 0];
  let lo = 1e9, hi = 0; const T = TAU * r / v; for (let i = 0; i < Math.round(T * 60); i++) { G.step(flat, o, {}, 1 / 60); lo = Math.min(lo, o.altitude); hi = Math.max(hi, o.altitude); }
  assert.ok(lo > 119.9 && hi < 120.1); // The run stops at the whole step nearest one period, so position and heading must be off by the same small angle, in plane.
  const miss = ang(o.n, [0, 0, 1]); assert.ok(miss * r < 1.5, 'miss ' + miss * r); assert.ok(Math.abs(ang(o.h, [0, 1, 0]) - miss) < 1e-9 && Math.abs(o.h[0]) < 1e-9 && Math.abs(o.n[0]) < 1e-9, 'heading left the orbit plane');
  const e = L(o.vel) ** 2 / 2 + o.climb ** 2 / 2 - g * R * R / (r + o.altitude - 120), e0 = v * v / 2 - g * R * R / r; assert.ok(Math.abs((e - e0) / e0) < 1e-4);
  const u = G.createState(pelara, { n: G.fromLatLon(14.75, 5) }); for (let i = 0; i < 300; i++) G.step(pelara, u, { lift: 1 }, 1 / 60); const top = u.altitude; for (let i = 0; i < 120; i++) G.step(pelara, u, { hover: true }, 1 / 60);
  assert.ok(top > 80 && u.mode === 'fly' && Math.abs(u.climb) < .2); for (let i = 0; i < 1200 && u.mode === 'fly'; i++) G.step(pelara, u, { lift: -.3 }, 1 / 60);
  assert.equal(u.mode, 'walk'); assert.equal(u.altitude, 0); assert.ok(u.impactSpeed < 7); finite(u, 'fly');
  return '20 m drop ' + f(t, 3) + ' s (inverse-square integral ' + f(ideal, 3) + '), circular orbit altitude ' + f(lo, 3) + ' to ' + f(hi, 3) + ' m over ' + f(T, 1) + ' s, assisted touchdown ' + f(u.impactSpeed, 2) + ' m/s';
});

// ---- landing (contract v0.3)
const north = n => G.tangent(n, [0, 1, 0]), aim = (n, deg) => G.turnHeading(n, north(n), deg * Math.PI / 180);
test('landingCheck: limits, order and purity', () => {
  const n = G.fromLatLon(40, 70), h = north(n), up = G.createWorld({ flat: true });
  // Synthetic ground: height as a function of ship-local right (x) and back (z), meters, on ground about 5 m up.
  const land = fn => Object.assign({}, up, { height: d => { const k = (R + 5) / D(d, n), p = d.map(v => v * k); return fn(D(p, X(h, n)), -D(p, h)); }, surface(d) { return Math.max(this.height(d), 0); } });
  const sample = (fn, m) => G.landingCheck(land(fn), n, h, m), T10 = Math.tan(10 * Math.PI / 180), T = Math.tan(Math.PI / 60);
  const is = (reason, fn, m) => assert.equal(sample(fn, m).reason, reason, fn + ' ' + plain(m));
  assert.deepEqual([sample(() => 5).ok, sample(() => 5).reason], [true, null]); assert.deepEqual(G.LANDING_REASONS, ['feet-wet', 'tilt', 'rock', 'ramp', 'hull', 'obstacle', 'vertical-speed', 'lateral-speed']);
  is('feet-wet', () => .05); is('feet-wet', (x, z) => x > 2 && z > 3 ? .09 : 5);
  is('tilt', (x, z) => 9 + z * T10 * 1.05); is('tilt', (x, z) => 9 + x * T10 * 1.05); is(null, (x, z) => 9 + z * T10 * .95); is(null, (x, z) => 9 + x * T10 * .95);
  const lean = sample((x, z) => 5 + x * T); assert.ok(lean.ok && Math.abs(deg(lean.details.tilt) - 3) < .05, deg(lean.details.tilt) + ' deg');
  const warp = k => (x, z) => 5 + (Math.abs(Math.abs(x) - 2.55) < .3 && Math.abs(Math.abs(z) - 3.7) < .1 ? Math.sign(x * z) * k : 0); // no tilt, uneven feet only
  is('rock', warp(.31)); is(null, warp(.29)); assert.ok(Math.abs(sample(warp(.29)).details.rock - .29) < .01);
  // Ramp edge: 0.35 m above to 0.60 m below, any part of its width, dry strip to 8 m, and nothing standing under it.
  for (const [v, ok] of [[.34, true], [.36, false], [-.59, true], [-.61, false]]) { const c = sample((x, z) => 5 + (v + .037) * Math.max(0, Math.min(1, (z - 5) / 2.5))); /* the round planet drops 0.037 m from the feet to the ramp edge */ assert.equal(c.ok, ok, 'ramp edge ' + v); if (!ok) assert.deepEqual([c.reason, c.details.rampIssue], ['ramp', v > 0 ? 'high' : 'low']); }
  assert.equal(sample((x, z) => z > 7 && x > 1 ? 5.4 : 5).details.rampIssue, 'high'); assert.equal(sample((x, z) => z > 7.8 && x < -1 ? .05 : .3).details.rampIssue, 'wet');
  assert.equal(sample((x, z) => z > 5.8 && z < 6.2 ? 5.4 : 5).details.rampIssue, 'blocked'); is(null, (x, z) => z > 5.8 && z < 6.2 && Math.abs(x) > 1.6 ? 5.2 : 5);
  // Hull: belly 0.42 m over the foot plane, pods higher, wings higher still, 0.05 m to spare, and nothing past the outline.
  const hump = (cx, cz, k) => (x, z) => 5 + (Math.hypot(x - cx, z - cz) < 1 ? k : 0);
  is('hull', hump(0, 0, .39)); is(null, hump(0, 0, .33)); is('hull', hump(0, -6.5, .39)); is(null, hump(-4.8, 1, .86)); is('hull', hump(-4.8, 1, 1.01)); is(null, hump(8, 4, 2.76)); is('hull', hump(8, 4, 3.16)); is(null, (x, z) => z < -8 || Math.abs(x) > 10 ? 9 : 5);
  is('ramp', (x, z) => (Math.hypot(x, z) < 1 ? 5.5 : z > 7 ? 6 : 5)); // ramp is named before hull
  is('vertical-speed', () => 5, { vertical: -1.6, lateral: 3 }); is('lateral-speed', () => 5, { vertical: 1.5, lateral: .51 }); is(null, () => 5, { vertical: -1.5, lateral: .5 }); is('vertical-speed', () => 5, { vertical: NaN });
  is('hull', hump(0, 0, .5), { vertical: 9 }); is('feet-wet', (x, z) => .05 + z, { vertical: 9 }); // first failure wins
  const a = [plain(n), plain(h)]; assert.equal(plain(G.landingCheck(pelara, n, h)), plain(G.landingCheck(pelara, n, h))); assert.deepEqual([plain(n), plain(h)], a);
  assert.equal(G.landingCheck(pelara, [0, 1, 0], [1, 0, 0]).reason, 'feet-wet');
});
test('the preview has words for every landing reason', () => { const t = require('fs').readFileSync(require('path').join(__dirname, '../game/genesis/preview/preview.js'), 'utf8').match(/const REASONS = \{(.*?)\};/)[1]; for (const r of G.LANDING_REASONS) assert.ok(new RegExp('(^|[ \'])' + r + '\'?: \'').test(t), r); });
test('obstacles: feet, hull, pods, wings and the way out are kept clear, and guidance goes round them', () => {
  const n = G.fromLatLon(40, 70), h = north(n), at = (x, z) => G.arc(n, G.unit([0, 1, 2].map(i => X(h, n)[i] * x - h[i] * z)), Math.hypot(x, z) / (R + 5) || 0), dry = Object.assign({}, flat, { height: () => 5, surface: () => 5 });
  const put = (x, z) => x || z ? at(x, z) : n, d = (x, z, radius, m) => G.landingCheck(dry, n, h, m, [{ id: 'far', n: put(60, 0), radius: 5 }, { id: 'rock', n: put(x, z), radius }]);
  const exit = d(0, 8.35, .3); assert.deepEqual([exit.ok, exit.reason, exit.details.obstacle], [false, 'obstacle', { id: 'rock', part: 'exit' }]);
  for (const [x, z] of [[2.55, -3.7], [-2.55, 3.7], [0, -6.5], [5, 0], [-8.5, 3], [0, 0]]) { const r = d(x, z, .2); assert.equal(r.reason, 'obstacle', x + ',' + z); assert.equal(r.details.obstacle.part, 'hull'); }
  for (const [x, z] of [[0, 9.6], [2, 7.5], [0, -7.2], [5, -5], [-8.5, -1], [9.2, 3]]) assert.ok(d(x, z, .3).ok, x + ',' + z); assert.equal(d(2, 7.5, 1).reason, 'obstacle', 'its radius reaches the strip');
  assert.equal(d(0, 8, .3, { vertical: 9 }).reason, 'obstacle'); assert.equal(d(0, 0, NaN).reason, 'obstacle', 'a broken entry blocks');
  const F = G.fromLatLon(13.453125, -152.6640625), H = aim(F, 97), back = G.behindShip(pelara, { n: F, h: H }, 8.35).n, rocks = [{ id: 'boulder', n: back, radius: .8 }], was = plain(rocks);
  assert.equal(G.landingCheck(pelara, F, H).ok, true); assert.deepEqual(G.landingCheck(pelara, F, H, null, rocks).details.obstacle, { id: 'boulder', part: 'exit' });
  const hint = G.headingHint(pelara, F, H, rocks); assert.ok(hint && hint.turn && G.landingCheck(pelara, F, hint.heading, null, rocks).ok);
  const big = [{ id: 'grove', n: F, radius: 12 }], s = G.nearestSafe(pelara, F, 120, H, big); assert.equal(G.headingHint(pelara, F, H, big), null); assert.ok(s && s.distance > 12 && G.landingCheck(pelara, s.n, s.h, null, big).ok); assert.equal(plain(rocks), was);
  return 'boulder at the ramp exit of F: turn ' + f(deg(hint.turn), 0) + ' deg fits; a 12 m grove on F: nearest spot ' + f(s.distance, 0) + ' m';
});
// [name, lon, lat, forward bearing, expected first reason], for the raised v0.3 stance: feet 0.66 m under the deck.
const SITES = [['R', 13.8125, 15.6953125, 93, null], ['B', 5.015625, 15.390625, 260, null], ['F', -152.6640625, 13.453125, 97, null], ['F 142', -152.6640625, 13.453125, 142, 'ramp'], ['F 157', -152.6640625, 13.453125, 157, 'ramp'], ['Unmarked', -73.8828125, -1.0078125, 108, null]];
test('landingCheck at the CX fixtures', () => SITES.map(([id, lo, la, b, want]) => {
  const n = G.fromLatLon(la, lo), h = aim(n, b), c = G.landingCheck(pelara, n, h), d = c.details, g = (x, k = 2) => x === null ? 'not reached' : f(x, k) + ' m'; assert.equal(c.reason, want, id); let good = 0;
  for (let k = 0; k < 360; k += 5) if (G.landingCheck(pelara, n, aim(n, k)).ok) good++;
  const hint = G.headingHint(pelara, n, h), near = G.nearestSafe(pelara, n, 120, h);
  return id + ' at ' + b + ' deg: ' + (c.ok ? 'OK' : 'NO (' + c.reason + (d.rampIssue ? ', ' + d.rampIssue : '') + ')') + ', tilt ' + f(deg(d.tilt), 2) + ' deg, rock ' + f(d.rock, 3) + ' m, ramp edge ' + g(d.rampLow) + ' to ' + g(d.rampHigh, 3) + ', hull ' + g(d.hullClear, 3) + '; ' + good + ' of 72 headings; ' + (hint ? 'turn ' + f(deg(hint.turn), 0) + ' deg' : 'no heading, nearest ' + (near ? f(near.distance, 1) + ' m' : 'none'));
}).join('\n        '));
test('headingHint gives the middle of a range that passes, and its margin is true', () => {
  const q = rng(47); let k = 0, wide = 0, tight = 0; while (k < 250) { const z = 2 * q() - 1, t = TAU * q(), c = Math.sqrt(1 - z * z), n = [c * Math.cos(t), z, c * Math.sin(t)]; if (pelara.height(n) < .1) continue; const hint = G.headingHint(pelara, n, aim(n, 360 * q())); if (!hint) continue; k++; const m = Math.round(deg(hint.margin)); assert.ok(m >= 0 && m <= 180); if (m >= 3) wide++; if (!m) tight++; for (let d = -m; d <= m; d++) assert.ok(G.landingCheck(pelara, n, G.turnHeading(n, hint.heading, d * Math.PI / 180)).ok, d + ' of ' + m); }
  const all = Object.assign({}, flat, { height: () => 5, surface: () => 5 }); assert.deepEqual(plain(G.headingHint(all, G.fromLatLon(1, 2), aim(G.fromLatLon(1, 2), 9)).turn), plain(0)); return k + ' hints: ' + wide + ' with 3 deg or more to spare, ' + tight + ' with under 1';
});
test('headingHint and nearestSafe only offer spots that pass, and move nothing', () => {
  const q = rng(41); let spots = 0, hints = 0, worse = 0; const dist = [];
  while (spots < 120) { const z = 2 * q() - 1, t = TAU * q(), c = Math.sqrt(1 - z * z), n = [c * Math.cos(t), z, c * Math.sin(t)], h = aim(n, 360 * q()), was = plain([n, h]); spots++;
    const hint = G.headingHint(pelara, n, h); if (hint) { hints++; assert.ok(G.landingCheck(pelara, n, hint.heading).ok); assert.ok(ang(G.turnHeading(n, h, hint.turn), hint.heading) < 1e-9); }
    const s = G.nearestSafe(pelara, n, 120, h); assert.equal(plain([n, h]), was); if (!s) { worse++; continue; }
    assert.ok(G.landingCheck(pelara, s.n, s.h).ok); assert.ok(Math.abs(ang(n, s.n) * R - s.distance) < 1e-6 && s.distance <= 120); dist.push(s.distance); if (hint) assert.equal(s.distance, 0);
    if (s.distance) { const go = G.arc(n, G.turnHeading(n, h, s.turn), s.distance / R), by = G.arc(n, aim(n, s.bearing), s.distance / R); assert.ok(ang(go, s.n) * R < 1e-3 && ang(by, s.n) * R < 1e-3, 'turn and bearing both lead there'); } }
  dist.sort((a, b) => a - b); return spots + ' random points, sea included: ' + hints + ' with a heading that fits, nearest spot median ' + f(dist[dist.length >> 1], 0) + ' m, 90 % within ' + f(dist[Math.floor(dist.length * .9)], 0) + ' m, none within 120 m at ' + worse;
});
test('how much of the land passes (reported)', () => {
  const q = rng(1), count = {}; let land = 0, any = 0, tried = 0;
  while (land < 20000) { const z = 2 * q() - 1, t = TAU * q(), c = Math.sqrt(1 - z * z), n = [c * Math.cos(t), z, c * Math.sin(t)], b = 360 * q(); if (pelara.height(n) <= 0) continue; land++; const r = G.landingCheck(pelara, n, aim(n, b)).reason || 'ok'; count[r] = (count[r] || 0) + 1; if (land % 7 === 0) { tried++; if (G.headingHint(pelara, n, aim(n, b))) any++; } }
  assert.ok(count.ok > 0); return 'random land spot and heading: ' + f(100 * count.ok / land, 1) + ' % pass; any heading: ' + f(100 * any / tried, 1) + ' % of ' + tried + ' spots; first reasons ' + plain(count);
});

// ---- patches
const S = 16, edge = { w: k => k * 17, e: k => k * 17 + 16, s: k => k, n: k => 272 + k };
const at = (a, i) => a[3 * i] + ',' + a[3 * i + 1] + ',' + a[3 * i + 2];
test('patches do not depend on generation order', () => {
  const ids = []; for (let i = 0; i < 40; i++) ids.push({ face: i % 6, level: 1 + i % 6, i: i % 2, j: (i >> 1) % 2 });
  const run = list => new Map(list.map(q => { const p = G.generatePatch(pelara, q, S); return [p.key, p]; })), a = run(ids), b = run(ids.slice().reverse());
  for (const [k, p] of a) for (const m of ['positions', 'normals', 'heights', 'indices']) { assert.deepEqual(b.get(k)[m], p[m]); assert.ok(finiteArray(p[m])); }
});
test('neighbors share identical edge vertices and normals, across faces too', () => {
  let shared = 0; for (const level of [1, 3]) {
    const seen = new Map(), N = 1 << level;
    for (let fa = 0; fa < 6; fa++) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const p = G.generatePatch(pelara, { face: fa, level, i, j }, S);
      for (const side of 'wesn') for (let k = 0; k <= S; k++) {
        const v = edge[side](k), key = at(p.positions, v), nrm = at(p.normals, v), id = [0, 1, 2].map(q => Math.round(p.positions[3 * v + q] * 50)).join('/');
        const old = seen.get(id); if (old && old.p !== p.key) { assert.equal(key, old.key); assert.equal(nrm, old.nrm); shared++; } else if (!old) seen.set(id, { key, nrm, p: p.key });
      }
    }
    // A closed cube-sphere grid has exactly this many distinct edge samples.
    assert.equal(seen.size, 6 * N * N * 2 * (S - 1) + 6 * N * N + 2, 'open seam at level ' + level);
  }
  return shared + ' shared samples, all bit-identical';
});
test('triangles face outward and skirts cover every gap between detail levels', () => {
  for (let fa = 0; fa < 6; fa++) { const p = G.generatePatch(pelara, { face: fa, level: 3, i: 3, j: 5 }, S), v = i => [p.positions[3 * i], p.positions[3 * i + 1], p.positions[3 * i + 2]];
    for (let t = 0; t < S * S * 6; t += 3) { const [a, b, c] = [0, 1, 2].map(k => v(p.indices[t + k])); assert.ok(D(X([0, 1, 2].map(i => b[i] - a[i]), [0, 1, 2].map(i => c[i] - a[i])), a) > 0); } }
  let worst = 0, used = 0; const q = rng(21);
  for (let t = 0; t < 400; t++) { const level = 1 + Math.floor(q() * 6), N = 1 << level, id = { face: Math.floor(q() * 6), level, i: Math.floor(q() * N), j: Math.floor(q() * N) };
    const big = G.generatePatch(pelara, id, S), small = [0, 1].map(k => G.generatePatch(pelara, { face: id.face, level: level + 1, i: 2 * id.i + k, j: 2 * id.j }, S));
    for (let k = 0; k < S; k++) { const a = big.positions.subarray(3 * k, 3 * k + 3), b = big.positions.subarray(3 * k + 3, 3 * k + 6), c = small[k >> 3], m = 3 * ((2 * k + 1) % 16), mid = c.positions.subarray(m, m + 3);
      const gap = Math.abs(L(mid) - L([0, 1, 2].map(i => (a[i] + b[i]) / 2))); worst = Math.max(worst, gap); used = Math.max(used, gap / Math.min(big.skirtDepth, c.skirtDepth)); } }
  assert.ok(used < 1, 'gap uses ' + used + ' of the skirt'); return 'largest edge gap ' + f(worst, 2) + ' m, at most ' + f(100 * used, 0) + '% of skirt depth';
});
test('streaming under a memory cap: eviction, cancellation, full cover, fallback', () => {
  const live = new Set(); let ev = 0;
  const cap = 2.5 * 1024 * 1024, st = G.createStreamer(pelara, { maxBytes: cap, onLoad: p => { assert.ok(!live.has(p.key)); live.add(p.key); }, onEvict: p => { assert.ok(live.delete(p.key)); ev++; } });
  // The drawn set must tile the sphere exactly once.
  const covered = () => { let a = 0; for (const p of st.visible()) { assert.ok(p && live.has(p.key)); a += 1 / (1 << 2 * p.level); } assert.ok(Math.abs(a - 6) < 1e-12, 'cover ' + a); };
  const s = G.createState(pelara, EQ); covered(); let under = 0, gapMax = 0, fine = 0;
  for (let i = 0; i < 14500; i++) { G.step(pelara, s, { forward: 1, run: true }, 1 / 60);
    if (i % 6 === 0) { st.update(G.eye(pelara, s)); st.pump(i > 6000 && i < 7000 ? 0 : 2); const n = st.info(); assert.ok(n.bytes <= cap); if (i % 300 === 0) covered(); } }
  const n = st.info(); assert.ok(n.evicted > 100 && ev === n.evicted && n.cancelled > 0 && n.peakBytes <= cap && live.size === n.loaded);
  // Generation order and camera history leave no trace in the data.
  for (const p of st.visible()) if (p.level > 5) assert.deepEqual(p.positions, G.generatePatch(pelara, p, S).positions);
  // Starved streamer: nothing finer than the globe ever loads, and motion is unchanged.
  const none = G.createStreamer(pelara), a = G.createState(pelara, EQ), b = G.createState(pelara, EQ);
  for (let i = 0; i < 1200; i++) { G.step(pelara, a, { forward: 1 }, 1 / 60); none.update(G.eye(pelara, a)); none.pump(0); G.step(pelara, b, { forward: 1 }, 1 / 60); }
  assert.equal(plain(a), plain(b)); assert.equal(none.info().generated, 24); assert.equal(none.visible().length > 0, true);
  st.clear(); assert.equal(live.size, 0); assert.equal(st.info().bytes, 0);
  assert.throws(() => G.createStreamer(pelara, { maxBytes: 1000 }));
  return 'peak ' + f(n.peakBytes / 1048576, 2) + ' of ' + f(cap / 1048576, 2) + ' MiB, generated ' + n.generated + ', evicted ' + n.evicted + ', cancelled ' + n.cancelled + ', deferred ' + n.deferred;
});
test('collision against drawn mesh underfoot (visual gap, not contact)', () => {
  // Intersect the player's radial line with the finest patch and compare with the analytic surface.
  const N = 128, cache = new Map(), out = [];
  const inv = w => { let s = w; for (let k = 0; k < 40; k++) s -= (s * (.75 + .25 * s * s) - w) / (.75 + .75 * s * s); return s; };
  for (const [name, route] of [['equatorial', EQ], ['polar', PO]]) { let m = 0, sum = 0, c = 0;
    for (let k = 0; k < 12000; k++) { const t = TAU * (k + .37) / 12000, n = [0, 1, 2].map(i => route.n[i] * Math.cos(t) + route.h[i] * Math.sin(t));
      let a = 0; for (let i = 1; i < 3; i++) if (Math.abs(n[i]) > Math.abs(n[a])) a = i; const fa = 2 * a + (n[a] < 0 ? 1 : 0), d = Math.abs(n[a]);
      const u = (inv(n[(a + 1) % 3] / d) + 1) / 2 * N * S, v = (inv(n[(a + 2) % 3] / d) + 1) / 2 * N * S, x = Math.min(N * S - 1, Math.floor(u)), y = Math.min(N * S - 1, Math.floor(v)), id = { face: fa, level: 7, i: Math.floor(x / S), j: Math.floor(y / S) }, key = plain(id);
      if (!cache.has(key)) cache.set(key, G.generatePatch(pelara, id, S)); const p = cache.get(key), q = (y % S) * 17 + x % S, V = i => Array.from(p.positions.subarray(3 * i, 3 * i + 3));
      let best = null; for (const tri of [[q, q + 1, q + 17], [q + 1, q + 18, q + 17]]) { const [A, B, C] = tri.map(V), nn = X(B.map((z, i) => z - A[i]), C.map((z, i) => z - A[i])), r = D(nn, A) / D(nn, n), P = n.map(z => z * r);
        const ins = Math.min(...[[A, B], [B, C], [C, A]].map(([s, e]) => D(X(e.map((z, i) => z - s[i]), P.map((z, i) => z - s[i])), nn) / D(nn, nn))); if (!best || ins > best.ins) best = { ins, r }; }
      assert.ok(best.ins > -1e-3); const e = Math.abs(best.r - R - pelara.height(n)); m = Math.max(m, e); sum += e; c++; }
    assert.ok(m < .25); out.push(name + ' max ' + f(m, 3) + ' m, mean ' + f(sum / c, 4) + ' m'); }
  return out.join('; ');
});
console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
