/* CC-04 proof: assisted flight, the ship's frame and the moon, on the headless core. Run: node qa/genesis-flight.test.js */
'use strict';
const assert = require('node:assert/strict'), G = require('../game/genesis/core');
const w = G.createWorld(), flat = G.createWorld({ flat: true }), R = 480, DEG = Math.PI / 180, F = G.FLIGHT;
const D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], L = a => Math.hypot(...a), ang = (a, b) => Math.atan2(L(X(a, b)), D(a, b));
const f = (x, d = 2) => x.toFixed(d), rng = a => () => (a = a * 48271 % 2147483647) / 2147483647, aim = (n, b) => G.turnHeading(n, G.tangent(n, [0, 1, 0]), b * DEG);
let count = 0; const test = (name, fn) => { const info = fn(); count++; console.log('ok   ' + name + (info ? '\n       ' + info : '')); };
const air = (world, n, altitude, h) => G.createState(world, { n, h, altitude });
/* Flies until done(), checking that the ship never jumps. */
function fly(world, s, control, done, limit = 200, dt = 1 / 60) {
  let t = 0, last = G.feet(world, s); const o = { t: 0, step: 0, rise: 0 };
  while (!done()) { assert.ok(t < limit, 'not done in ' + limit + ' s'); const e = G.elevation(world, s); G.pilot(world, s, typeof control === 'function' ? control(t) : control, dt); t += dt;
    const p = G.feet(world, s); o.step = Math.max(o.step, L(p.map((v, i) => v - last[i]))); o.rise = Math.max(o.rise, Math.abs(G.elevation(world, s) - e)); last = p; assert.ok(p.every(Number.isFinite)); }
  o.t = t; return o;
}
const B = G.fromLatLon(15.390625, 5.015625), FN = G.fromLatLon(13.453125, -152.6640625);

test('take off, orbit height, descent and touchdown are one continuous height', () => {
  const s = G.createState(w, { n: B, h: aim(B, 260) }), out = [];
  for (const [name, c, done] of [['take off', { goal: { clearance: F.takeoff } }, () => G.clearance(w, s) > F.takeoff - 1], ['climb', { goal: { elevation: 360 } }, () => G.elevation(w, s) > 359], ['descend', { goal: { clearance: F.approach } }, () => G.clearance(w, s) < F.approach + 1], ['land', { land: true }, () => s.mode !== 'fly']]) { const r = fly(w, s, c, done); assert.ok(r.rise < 1.01, name + ' moved ' + r.rise + ' m in one step'); out.push(name + ' ' + f(r.t, 1) + ' s, largest step ' + f(r.step, 3) + ' m'); }
  assert.ok(s.impactSpeed > .5 && s.impactSpeed <= 1.5); assert.ok(ang(s.n, B) * R < 1e-6, 'straight down'); return out.join('; ') + '; touchdown ' + f(s.impactSpeed) + ' m/s';
});
test('released controls hold the height above the mean sphere, over hills and sea, at any frame rate', () => {
  for (const dt of [1 / 120, 1 / 60, 1 / 20, .25]) { const s = air(w, B, 100, aim(B, 90)); fly(w, s, { forward: 1 }, () => s.nominalDistance > 300, 200, dt); for (let i = 0; i < 6 / dt; i++) G.pilot(w, s, {}, dt); const e = G.elevation(w, s), n = s.n.slice(); for (let i = 0; i < 30 / dt; i++) G.pilot(w, s, {}, dt); assert.ok(Math.abs(G.elevation(w, s) - e) < 1e-3 && ang(n, s.n) * R < .01); }
});
test('an orbit of the planet is practical, passes both poles and closes with its heading', () => {
  const s = air(w, [0, 0, 1], 360, [0, 1, 0]); let last = 0, a = 0, lo = 9, hi = -9; const r = fly(w, s, { forward: 1 }, () => { const q = Math.atan2(s.n[1], s.n[2]); let d = q - last; if (d < -Math.PI) d += 2 * Math.PI; last = q; a += d; lo = Math.min(lo, s.n[1]); hi = Math.max(hi, s.n[1]); return a >= 2 * Math.PI; }, 90);
  assert.ok(hi > .99999 && lo < -.99999); const miss = ang(s.n, [0, 0, 1]); assert.ok(miss * R < 2 && Math.abs(ang(s.h, [0, 1, 0]) - miss) < 1e-9); assert.equal(s.recoveries, 0); return 'one lap in ' + f(r.t, 1) + ' s at ' + f(G.elevation(w, s), 0) + ' m';
});
test('frame rate hardly changes a flight', () => {
  const run = dt => { const s = air(w, B, 60, aim(B, 200)); for (let i = 0; i < Math.round(40 / dt); i++) { const t = i * dt + 1e-9; G.pilot(w, s, { forward: 1, turn: t < 20 ? .2 : 0, lift: t < 10 ? 1 : t < 25 ? -.5 : 0 }, dt); } return s; }, a = run(1 / 60); let worst = 0;
  for (const dt of [1 / 120, 1 / 30, 1 / 20]) { const b = run(dt); worst = Math.max(worst, L(G.feet(w, a).map((v, i) => v - G.feet(w, b)[i]))); } assert.ok(worst < 3, 'apart ' + worst); return 'at most ' + f(worst) + ' m apart after ' + f(a.nominalDistance, 0) + ' m';
});
test('low, fast flight with Descend held never touches the ground or the sea', () => {
  let low = 99, metres = 0; for (const seed of [5, 77, 901]) { const q = rng(seed), s = air(w, G.fromLatLon(20, 14), 5); let c = {}; for (let i = 0; i < 60 * 300; i++) { if (i % 90 === 0) c = { forward: 1, turn: q() * 2 - 1, run: q() < .5, lift: q() < .6 ? -1 : 0 }; G.pilot(w, s, c, 1 / 60); assert.equal(s.mode, 'fly'); low = Math.min(low, G.clearance(w, s)); } metres += s.nominalDistance; }
  assert.ok(low > .5, 'clearance ' + low); return '900 s and ' + f(metres / 1000, 1) + ' km, lowest clearance under the wings ' + f(low) + ' m';
});
test('climb stops at the ceiling, and bad input stays finite', () => {
  const s = air(w, B, 700); for (let i = 0; i < 3600; i++) G.pilot(w, s, { lift: 1 }, 1 / 60); assert.ok(G.elevation(w, s) <= F.ceiling + .1 && G.elevation(w, s) > F.ceiling - 2);
  for (const c of [null, { forward: NaN, lift: 'x', yaw: NaN }, { goal: {} }, { goal: { clearance: NaN } }, { lift: 1e9, turn: Infinity }]) for (const dt of [NaN, -1, 0, 1 / 60, 9]) G.pilot(w, s, c, dt); assert.ok(L(G.feet(w, s)) > R && Number.isFinite(s.climb));
});
test('save in mid-flight and continue bit for bit', () => {
  const c = i => ({ forward: 1, turn: i % 200 < 60 ? .4 : 0, lift: i < 300 ? 1 : 0 }), a = air(w, B, 30); let b = null; for (let i = 0; i < 1500; i++) { if (i === 700) b = G.restore(G.createWorld(), JSON.parse(JSON.stringify(G.serialize(a)))); G.pilot(w, a, c(i), 1 / 60); if (b) G.pilot(w, b, c(i), 1 / 60); } assert.equal(JSON.stringify(a), JSON.stringify(b));
});
test('from orbit to a landing at the fixtures and at 40 safe spots found by search on both hemispheres', () => {
  const spots = [['B', B, aim(B, 260)], ['F', FN, aim(FN, 97)]], q = rng(12); let north = 0, south = 0, far = 0;
  for (const [id, lat, lon, b] of [['R', 15.6953125, 13.8125, 93], ['Unmarked', -1.0078125, -73.8828125, 108]]) { const n = G.fromLatLon(lat, lon), s = G.nearestSafe(w, n, 120, aim(n, b)); assert.ok(s); spots.push([id + ' (' + (s.distance ? f(s.distance, 0) + ' m away' : 'turned ' + f(ang(aim(n, b), s.h) / DEG, 0) + ' deg') + ')', s.n, s.h]); }
  while (spots.length < 44) { const z = 2 * q() - 1, t = 2 * Math.PI * q(), c = Math.sqrt(1 - z * z), s = G.nearestSafe(w, [c * Math.cos(t), z, c * Math.sin(t)], 120); if (s) { spots.push(['', s.n, s.h]); if (s.n[1] > 0) north++; else south++; if (ang(s.n, B) > Math.PI / 2) far++; } }
  let hard = 0; for (const [id, n, h] of spots) { const s = air(w, n, 360, h); fly(w, s, { goal: { clearance: F.approach } }, () => G.clearance(w, s) < F.approach + 1); fly(w, s, { land: true }, () => s.mode !== 'fly'); hard = Math.max(hard, s.impactSpeed); const r = G.landingCheck(w, s.n, s.h, { vertical: s.impactSpeed, lateral: L(s.vel) }); assert.ok(r.ok, id + ' ' + r.reason);
    const out = G.behindShip(w, s, G.KESTREL.exit[2]); assert.ok(w.height(out.n) > 0, 'dry exit'); fly(w, s, { goal: { clearance: F.takeoff } }, () => G.clearance(w, s) > F.takeoff - 1); }
  assert.ok(north > 5 && south > 5 && far > 5); return spots.slice(0, 4).map(s => s[0]).join(', ') + ' and 40 searched (' + north + ' north, ' + south + ' south, ' + far + ' beyond the horizon circle of B); hardest touchdown ' + f(hard) + ' m/s';
});
test('ship frame: right-handed, on its feet when landed, seat and exit where the art puts them', () => {
  for (const landed of [true, false]) { const q = G.shipFrame(w, B, aim(B, 260), 0, landed); assert.ok(Math.abs(D(q.up, q.forward)) < 1e-12 && Math.abs(D(q.up, q.right)) < 1e-12 && ang(X(q.forward, q.up), q.right) < 1e-9);
    if (landed) for (const p of G.KESTREL.feet) { const m = q.at(p); assert.ok(Math.abs(L(m) - R - w.height(G.unit(m))) < .05, 'a sole is ' + (L(m) - R - w.height(G.unit(m))) + ' m off the ground'); } }
  const out = G.behindShip(w, { n: B, h: aim(B, 260) }, 8.35); assert.ok(Math.abs(ang(out.n, B) * (R + w.surface(B)) - 8.35) < 1e-6); assert.ok(ang(out.h, G.tangent(out.n, G.mul(aim(B, 260), -1))) < 1e-9, 'facing away');
});
test('moon: CX-04 position at time 0, circular, same face to Pelara, seen from B and from F', () => {
  assert.ok(ang(G.moonAt(0).n, [-0.3488878454, 0.4995439605, -0.7929269215]) < 1e-9); const normal = X(G.moonAt(0).n, G.moonAt(60).n);
  for (let t = 0; t < 1000; t += 7) { const m = G.moonAt(t); assert.ok(Math.abs(L(m.position) - 2260) < 1e-9 && ang(m.facing, m.n) > Math.PI - 1e-9 && Math.abs(D(m.n, normal)) < 1e-9); } assert.ok(ang(G.moonAt(480).n, G.moonAt(0).n) < 1e-9); assert.deepEqual(G.moonAt(123), G.moonAt(123));
  return [['B', B], ['F', FN]].map(([k, n]) => k + ' ' + [0, 60, 120, 180, 240, 300, 360, 420].map(t => t + ' s ' + f(G.moonElevation(w, n, t) / DEG, 1)).join(', ')).join('\n       ') + ' (degrees above the horizontal)';
});
test('moon: hidden by the planet and by hills, seen above them and from high up', () => {
  assert.equal(G.moonHidden(w, B, 180, 1.62), false, 'overhead'); assert.equal(G.moonHidden(w, B, 400, 1.62), true, 'under the planet'); assert.equal(G.moonHidden(flat, B, 60, 1.62), true, 'just below level on a smooth ball'); assert.equal(G.moonHidden(flat, B, 60, 360), false, 'the same moment from orbit height');
  let hills = 0, clear = 0; for (let t = 60; t < 120; t++) { const e = G.moonElevation(w, B, t); if (e <= .02) continue; if (G.moonHidden(w, B, t, 1.62)) { hills++; assert.equal(G.moonHidden(flat, B, t, 1.62), false); } else clear++; } assert.ok(hills > 0 && clear > 0); return 'rising over B it is above level but behind hills for ' + hills + ' s';
});
console.log('PASS: ' + count + ' genesis flight tests.');
