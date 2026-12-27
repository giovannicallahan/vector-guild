/* Helper A2: independent edge tests of approach, camera and occupancy in the CC-04 build. Drives the real core, session
   and view (with a stand-in renderer, no pixels). Run: node qa/genesis-edge-flight.test.js [--strict]
   check(): must pass, a failure exits 1. known(): asserts the wanted behaviour of a defect found in this audit; a failure
   is listed under KNOWN-DEFECT and exits 0, or 1 with --strict. measure(): a number, no verdict. */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), root = path.resolve(__dirname, '..');
const G = require(path.join(root, 'game/genesis/core')), Session = require(path.join(root, 'game/genesis/host/session.js')), Checkpoint = require(path.join(root, 'game/genesis/host/checkpoint.js'));
const T = Object.assign({}, require(path.join(root, 'game/shell/vendor/three.min.js')));
require(path.join(root, 'game/genesis/host/view.js')); const View = globalThis.GenesisHost.View;
const w = G.createWorld(), R = 480, DEG = Math.PI / 180, DT = 1 / 60, F = G.FLIGHT, strict = process.argv.includes('--strict');
const D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], L = a => Math.hypot(...a);
const ang = (a, b) => Math.atan2(L(X(a, b)), D(a, b)), gap = (a, b) => L(a.map((v, i) => v - b[i])), f = (x, d = 2) => x.toFixed(d);
const north = n => G.tangent(n, [0, 1, 0]), aim = (n, b) => G.turnHeading(n, north(n), b * DEG);
const rng = a => () => (a = a * 48271 % 2147483647) / 2147483647, anywhere = q => { const z = 2 * q() - 1, t = 2 * Math.PI * q(), c = Math.sqrt(1 - z * z); return [c * Math.cos(t), z, c * Math.sin(t)]; };
const B = G.fromLatLon(15.390625, 5.015625), BH = aim(B, 260), NP = [0, 1, 0], SP = [0, -1, 0];

let passed = 0; const failures = [], defects = [], fixed = [];
function check(name, fn) { try { const i = fn(); passed++; console.log('ok    ' + name + (i ? '\n        ' + i : '')); } catch (e) { failures.push(name); console.log('FAIL  ' + name + '\n        ' + String(e.message).split('\n')[0]); } }
function known(id, severity, name, fn) { try { const i = fn(); fixed.push(id); console.log('fixed ' + id + ' ' + name + (i ? '\n        ' + i : '')); } catch (e) { if (!(e instanceof assert.AssertionError)) { failures.push(id + ' ' + name); console.log('FAIL  ' + id + ' threw: ' + e.message); return; } defects.push([id, severity, name, String(e.message).split('\n')[0]]); } }
function measure(name, fn) { console.log('info  ' + name + '\n        ' + fn()); }

/* ---- a session opened at any place, through a normal checkpoint ---- */
const disk = () => { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => void m.set(k, String(v)), removeItem: k => void m.delete(k) }; };
const ID = { planetId: 'pelara', seed: 847291, generatorVersion: 'pelara-r01' };
function open(storage, obstacles) { const log = [], s = Session.create({ core: G, storage, obstacles, onEvent: (n, d) => log.push([n, d]) }), r = s.start(); assert.equal(r.ok, true, 'start: ' + r.reason); s.log = log; s.storage = storage; s.resumed = r.resumed; return s; }
function at(n, h, o) {
  const st = G.createState(w, { n, h, altitude: o.altitude || 0 }); st.time = o.time || 0;
  const storage = disk(), c = Checkpoint.create({ storage, world: ID, tab: 'a2' }), pose = { n: st.n, h: st.h };
  const r = c.save({ v: 1, ...ID, n: st.n, h: st.h, mode: st.mode, safeSpawn: pose, ship: o.ship || { ...pose, state: o.altitude ? 'orbit' : 'landed' }, station: null, markers: [], mission: {}, scene: o.scene, t: st.time, core: G.serialize(st) });
  assert.equal(r.ok, true, r.reason); return open(storage, o.obstacles);
}
const sc = s => s.scenes.scene(), run = (s, sec, dt = DT) => { for (let i = 0; i < Math.round(sec / dt); i++) s.tick(dt); };
const until = (s, done, limit = 120, each) => { for (let i = 0; !done(); i++) { assert.ok(i * DT < limit, 'timed out in ' + sc(s)); s.tick(DT); if (each) each(); } };
const reopen = s => { s.destroy(); return open(s.storage); };
const cleared = s => G.clearance(w, s.state());
/* A made-up planet surface: height(n) from local x (right of heading), z (behind) metres around [0,0,1] facing north. */
const N0 = [0, 0, 1], H0 = [0, 1, 0], fake = g => { const height = n => g(Math.atan2(n[0], n[2]) * R, -Math.asin(n[1]) * R); return { radius: R, seaLevel: 0, height, surface: n => Math.max(0, height(n)) }; };

/* ---- 1 poles and seam ---- */
check('poles: every heading in 1 degree steps gives a finite, repeatable answer (both poles are sea, so feet-wet)', () => {
  for (const n of [NP, SP]) for (let b = 0; b < 360; b++) { const h = G.turnHeading(n, [0, 0, 1], b * DEG), r = G.landingCheck(w, n, h); assert.equal(r.reason, 'feet-wet'); assert.ok(r.details.footHeights.every(Number.isFinite)); assert.ok(Math.abs(D(h, n)) < 1e-12); }
  for (const h of [undefined, [0, 1, 0], [0, -1, 0]]) assert.equal(G.landingCheck(w, NP, h).reason, 'feet-wet', 'radial heading'); return '720 headings; ground N ' + f(w.height(NP)) + ' m, S ' + f(w.height(SP)) + ' m';
});
check('poles on a dry smooth ball: every heading lands, and the ship frame is sound', () => {
  const dry = { radius: R, seaLevel: 0, height: () => 5, surface: () => 5 };
  for (const n of [NP, SP]) for (let b = 0; b < 360; b++) { const h = G.turnHeading(n, [0, 0, 1], b * DEG); const r = G.landingCheck(dry, n, h); assert.ok(r.ok, r.reason); const q = G.shipFrame(dry, n, h, 0, true); assert.ok(ang(q.up, n) < 1e-9 && ang(q.forward, h) < 1e-9); }
});
check('poles through the session: a descent is refused, offers a spot, that spot is landed on', () => {
  const out = []; for (const n of [NP, SP]) { const s = at(n, [0, 0, 1], { altitude: 30, scene: 'descent' }); run(s, .5); assert.equal(s.land().ok, false); const v = s.landing(); assert.equal(v.reason, 'feet-wet'); assert.ok(v.near && v.near.n, 'no near spot'); assert.ok(Number.isFinite(v.near.bearing) && Number.isFinite(v.near.turn));
    const t = at(v.near.n, v.near.h, { altitude: 30, scene: 'descent' }); run(t, .5); assert.equal(t.land().ok, true); until(t, () => sc(t) === 'bridge'); out.push(f(v.near.distance, 1) + ' m away, touchdown ' + f(t.ship().touchdown.vertical) + ' m/s'); } return out.join('; ');
});
check('seam at 180 degrees: the answer is continuous across it for every heading, and matches from both sides', () => {
  let n = 0, ok = 0; for (let la = -85; la <= 85; la += 1) for (let b = 0; b < 360; b += 15) { const c = [-1e-9, 0, 1e-9].map(e => { const p = G.fromLatLon(la, 180 + e); return G.landingCheck(w, p, aim(p, b)); }); assert.ok(c.every(r => r.reason === c[0].reason), 'differs at ' + la + ' / ' + b); n++; ok += c[1].ok; }
  assert.ok(ok > 0); return n + ' lat/heading pairs, ' + ok + ' of them land';
});
check('seam through the session: all passing headings (5 degrees) at 23 S 180 touch down', () => {
  const p = G.fromLatLon(-23, 180); let k = 0; for (let b = 0; b < 360; b += 5) { const h = aim(p, b); if (!G.landingCheck(w, p, h).ok) continue; const s = at(p, h, { altitude: 6, scene: 'descent' }); s.tick(DT); assert.equal(s.land().ok, true); until(s, () => sc(s) !== 'descent'); assert.equal(sc(s), 'bridge', 'refused at ' + b); k++; } assert.ok(k > 20); return k + ' landings';
});

/* ---- 2 speed limits and bad time steps ---- */
check('speed limits: 1.5 and 0.5 m/s pass, just over fail with the right reason, NaN and Infinity fail', () => {
  const t = (vertical, lateral) => G.landingCheck(w, B, BH, { vertical, lateral }).reason;
  assert.equal(t(1.5, .5), null); assert.equal(t(1.5 + 1e-9, 0), 'vertical-speed'); assert.equal(t(-1.5 - 1e-9, 0), 'vertical-speed'); assert.equal(t(1.499, .5 + 1e-9), 'lateral-speed'); assert.equal(t(2, 2), 'vertical-speed');
  for (const x of [NaN, Infinity, -Infinity]) { assert.equal(t(x, 0), 'vertical-speed'); assert.equal(t(0, x), 'lateral-speed'); }
});
check('touchdown stays under 1.5 m/s from any allowed height, at any frame rate, with Descend held before Land', () => {
  let hi = 0, lo = 9; for (const alt of [2.1, 3, 5, 10, 20, 40, 79]) for (const dt of [1 / 240, 1 / 60, 1 / 15, .25]) for (const sink of [0, 1]) { const s = at(B, BH, { altitude: alt + (sink ? 6 : 0), scene: 'descent' }); s.tick(dt); if (sink) { s.input.pulse('fall', .5); run(s, .5, dt); } const r = s.land(); if (!r.ok) { assert.ok(cleared(s) > F.landFrom, r.reason); continue; }
    for (let i = 0; sc(s) === 'descent' && i < 1e5; i++) s.tick(dt); assert.equal(sc(s), 'bridge', 'refused from ' + alt + ' at dt ' + dt); const v = s.ship().touchdown.vertical; hi = Math.max(hi, v); lo = Math.min(lo, v); } assert.ok(hi <= 1.5); return 'touchdown ' + f(lo, 3) + ' to ' + f(hi, 3) + ' m/s';
});
check('NaN, negative, zero and huge frame times during a landing do no harm', () => {
  const s = at(B, BH, { altitude: 5, scene: 'descent' }); s.tick(DT); s.land(); const a = s.state().altitude; for (const dt of [NaN, -5, 0, undefined, 'x']) s.tick(dt); assert.equal(s.state().altitude, a); s.tick(1e9); assert.ok(a - s.state().altitude < 1); for (let i = 0; i < 100 && sc(s) === 'descent'; i++) s.tick(Infinity); assert.equal(sc(s), 'bridge'); assert.ok(s.ship().touchdown.vertical <= 1.5);
});
check('sideways speed: Land is refused above 0.5 m/s, and pressing it just under still arrives slow', () => {
  const s = at(B, BH, { altitude: 5, scene: 'descent' }); s.state().vel = G.mul(BH, .501); assert.equal(s.land().ok, false); assert.equal(s.landing().reason, 'lateral-speed'); s.state().vel = G.mul(BH, .499); assert.equal(s.land().ok, true); until(s, () => sc(s) !== 'descent'); assert.equal(sc(s), 'bridge'); assert.ok(s.ship().touchdown.lateral < .01); return 'drift after pressing ' + f(ang(s.state().n, B) * R, 3) + ' m';
});

/* ---- 3 no safe spot ---- */
check('no safe spot: says so, offers no button turn, refuses, and can go around', () => {
  const n = G.fromLatLon(-10.380645841360092, 9.460321515798569); assert.equal(G.nearestSafe(w, n, 120), null); const s = at(n, north(n), { altitude: 20, scene: 'descent' }); run(s, .5); const v = s.landing(); assert.equal(v.near.n, null); assert.equal(v.near.text, 'No safe spot within 120 m.'); assert.equal(s.face(), false); assert.equal(s.land().ok, false); assert.equal(s.around().ok, true); until(s, () => !s.goal()); assert.ok(cleared(s) > 39);
});
check('A2-3 (fixed): "No safe spot within 120 m" is withdrawn once the ship has flown to where there is one', () => {
  const n = G.fromLatLon(-10.380645841360092, 9.460321515798569); let bad = null;
  for (let b = 0; b < 360 && !bad; b += 30) { const s = at(n, aim(n, b), { altitude: 20, scene: 'descent' }); run(s, .5); s.input.pulse('moveForward', 25); for (let i = 0; i < 24 * 60 && !bad && sc(s) === 'descent'; i++) { s.tick(DT); const v = s.landing(); if (i % 15 === 0 && v && v.near && v.near.n === null) { const k = G.nearestSafe(w, s.state().n, 120, s.state().h); if (k && k.distance < 60) bad = { b, away: ang(n, s.state().n) * R, real: k.distance }; } } }
  assert.ok(!bad, bad && 'heading ' + bad.b + ': ' + f(bad.away, 0) + ' m on, still "No safe spot within 120 m" with one ' + f(bad.real, 0) + ' m away');
});

/* ---- 4 go-around, hold and climb at the last moment ---- */
check('go-around at 0.1 m, and in the very frame of touchdown, climbs away without a landing', () => {
  for (const dt of [DT, .25]) for (const h of [.1, .02, .001]) { const s = at(B, BH, { altitude: 4, scene: 'descent' }); s.tick(DT); s.land(); until(s, () => s.state().altitude < 4 && s.state().altitude <= 1); s.state().altitude = h; s.act('around'); assert.equal(sc(s), 'ascent'); s.tick(dt); assert.equal(sc(s), 'ascent'); assert.equal(s.state().mode, 'fly'); until(s, () => !s.goal()); assert.ok(cleared(s) > 39); assert.equal(s.ship().state, 'orbit'); }
  const s = at(B, BH, { altitude: 4, scene: 'descent' }); s.tick(DT); s.land(); until(s, () => sc(s) !== 'descent'); assert.equal(s.around().ok, false, 'one frame late: already down'); assert.equal(sc(s), 'bridge');
});
check('A2-2 (fixed): Climb or Hold pressed in the last centimetres stops the landing, as the message says', () => {
  const bad = []; for (const what of ['rise', 'hold', 'moveForward']) for (const h of [.2, .1, .05, .03, .01]) { const s = at(B, BH, { altitude: 4, scene: 'descent' }); s.tick(DT); s.land(); until(s, () => s.state().altitude <= .25); s.state().altitude = h; if (what === 'hold') s.act('hold'); else s.input.pulse(what, 1); run(s, 1); if (sc(s) === 'bridge') bad.push(what + ' at ' + h + ' m'); }
  assert.equal(bad.length, 0, 'landed anyway: ' + bad.join(', '));
});

/* ---- 5 occupancy ---- */
const walkOut = () => { const s = open(disk()); assert.equal(s.go('surface').ok, true); return s; };
check('outside: take-off, climb, land, go-around and orbit are all refused and the ship stays put', () => {
  const s = walkOut(), ship = JSON.stringify(s.ship()); for (const to of ['ascent', 'orbit', 'descent', 'dock']) assert.equal(s.go(to).ok, false, to); for (const k of ['climb', 'land', 'around', 'hold']) assert.equal(s[k]().ok, false, k); s.input.pulse('rise', 1); run(s, 1.5); assert.equal(s.state().mode, 'walk'); assert.equal(s.state().altitude, 0); assert.equal(sc(s), 'surface'); assert.equal(JSON.stringify(s.ship()), ship);
});
check('boarding: allowed to 5 m from the ramp apron, refused just beyond, in all directions', () => {
  const s = walkOut(), apron = G.behindShip(w, s.ship(), G.KESTREL.stripEnd); for (let b = 0; b < 360; b += 20) for (const [d, ok] of [[4.99, true], [5.01, false]]) { const p = G.arc(apron.n, G.turnHeading(apron.n, apron.h, b * DEG), d / R); s.state().n = p; s.state().h = north(p); const r = s.scenes.can('bridge'); assert.equal(r.ok, ok, d + ' m at ' + b); if (!ok) assert.match(r.reason, /ramp is 5 m away/); }
});
check('boarding from the far side of the planet or beyond a ridge is refused with the distance', () => {
  const s = walkOut(); s.state().n = G.mul(s.ship().n, -1); assert.match(s.go('bridge').reason, /ramp is 15\d\d m away/); s.state().n = G.arc(s.ship().n, s.ship().h, 40 / R); assert.equal(s.go('bridge').ok, false);
});
check('A2 measured (fixed): nobody boards from more than 1.5 m above or below the ramp edge, 400 random landings', () => {
  const q = rng(31); let k = 0, refused = 0, worst = 0; const s = walkOut(); while (k < 400) { const p = G.nearestSafe(w, anywhere(q), 120); if (!p) continue; k++; Object.assign(s.ship(), { n: p.n, h: p.h }); const a = G.behindShip(w, p, 8), h0 = w.surface(a.n); for (let b = 0; b < 360; b += 30) for (const d of [1, 3, 4.9]) { const n = G.arc(a.n, G.turnHeading(a.n, a.h, b * DEG), d / R), up = Math.abs(w.surface(n) - h0); s.state().n = n; s.state().h = north(n); const r = s.scenes.can('bridge'); assert.equal(r.ok, up <= 1.5); if (r.ok) worst = Math.max(worst, up); else { refused++; assert.match(r.reason, /m (above|below) you/); } } const e = G.behindShip(w, p, 8.35).n; assert.ok(Math.abs(w.surface(e) - h0) < 1.5, 'the exit itself'); } assert.ok(refused); return refused + ' places on a bank refused, highest step allowed ' + f(worst) + ' m';
});
check('a full trip out and back boards at the ship pose, then takes off', () => {
  const s = walkOut(), ship = JSON.stringify([s.ship().n, s.ship().h]); s.input.pulse('moveForward', .5); run(s, 1); assert.equal(s.go('bridge').ok, true); assert.equal(JSON.stringify([s.state().n, s.state().h]), ship); assert.equal(s.go('ascent').ok, true); run(s, 3); assert.ok(s.state().altitude > 2);
});
check('A2-6 (fixed): a walker cannot pass through the parked ship', () => {
  const s = walkOut(); s.state().h = G.mul(s.state().h, -1); let inside = 0, low = 9; const q = G.shipFrame(w, s.ship().n, s.ship().h, 0, true); s.input.pulse('moveForward', 4);
  for (let i = 0; i < 240; i++) { const a = G.eye(w, s.state()); s.tick(DT); const e = G.eye(w, s.state()), v = e.map((x, k) => x - q.origin[k]), p = [D(v, q.right), D(v, q.up), -D(v, q.forward)]; if (Math.abs(p[0]) < 3 && p[1] > -.24 && p[1] < 3.16 && Math.abs(p[2]) < 5) { inside += gap(a, e); low = Math.min(low, p[1]); } }
  assert.equal(inside, 0, 'walked ' + f(inside, 1) + ' m with the eye inside the deck hull (about 6 x 10 m, belly about 0.42 m above the foot plane, eye 1.70 m), lowest ' + f(low) + ' m above the deck');
});
check('way out: 1500 random accepted landings put the player on dry ground at 8.35 m', () => {
  const q = rng(77); let k = 0, wet = 0, steep = 0, low = 99; while (k < 1500) { const n = anywhere(q), e = w.height(n); if (e < .1 || e > 12) continue; const h = aim(n, 360 * q()); if (!G.landingCheck(w, n, h).ok) continue; k++; const o = G.behindShip(w, { n, h }, 8.35), g = w.height(o.n); low = Math.min(low, g); if (g < 0) wet++; steep = Math.max(steep, w.slope(o.n) / DEG); } assert.equal(wet, 0); return 'lowest exit ' + f(low) + ' m above the sea, steepest ' + f(steep, 0) + ' degrees';
});

/* ---- 6 pause, save, restore in each scene ---- */
const HILL = G.fromLatLon(33, 60);
for (const [name, make] of [
  ['bridge', () => at(B, BH, { scene: 'bridge', time: 100 })], ['ascent', () => { const s = at(B, BH, { scene: 'bridge', time: 100 }); s.go('ascent'); run(s, 2.3); return s; }],
  ['orbit', () => { const s = at(HILL, aim(HILL, 40), { scene: 'orbit', altitude: 360, time: 100 }); s.input.pulse('moveForward', 3); run(s, 2.7); return s; }],
  ['descent', () => { const s = at(HILL, aim(HILL, 40), { scene: 'orbit', altitude: 360, time: 100 }); s.go('descent'); run(s, 4.1); return s; }],
  ['surface', () => { const s = at(B, BH, { scene: 'bridge', time: 100 }); s.go('surface'); s.input.pulse('moveForward', 3); run(s, 2.2); return s; }]
]) check('pause, save, reopen in ' + name + ': pose, height, ship and moon identical, and still so after Resume', () => {
  let s = make(); assert.equal(sc(s), name); s.act('pause'); const snap = x => JSON.stringify([x.state().n, x.state().h, x.state().altitude, x.state().mode, x.ship(), sc(x)]), a = snap(s), t = s.state().time, moon = JSON.stringify(s.moon()); run(s, 1); assert.equal(snap(s), a, 'moved in pause'); s = reopen(s); assert.equal(snap(s), a); assert.equal(s.state().time, t, 'moon clock'); assert.equal(JSON.stringify(s.moon()), moon);
  const low = s.state().altitude; run(s, 3); assert.ok(Math.abs(s.state().altitude - low) < 1e-6 && gap(s.state().n, JSON.parse(a)[0]) < 1e-9, 'drifted after reopening by ' + (s.state().altitude - low)); return 'altitude ' + f(low) + ' m, moon ' + f(s.moon().elevation, 1) + ' degrees';
});
check('A2-1 (fixed): the moon keeps its place through pause and reload when the player has stood or hovered still', () => {
  const out = []; for (const where of ['surface', 'orbit']) { let s = where === 'surface' ? walkOut() : at(HILL, north(HILL), { scene: 'orbit', altitude: 360 }); s.input.pulse('moveForward', 1); run(s, 6); s.save('x'); run(s, 60); s.act('pause'); const t = s.state().time, e = s.moon().elevation; s = reopen(s); if (Math.abs(s.state().time - t) > .1) out.push(where + ': clock ' + f(t, 1) + ' -> ' + f(s.state().time, 1) + ' s, moon ' + f(e, 1) + ' -> ' + f(s.moon().elevation, 1) + ' degrees'); }
  assert.equal(out.length, 0, out.join('; '));
});
check('paused at 0.1 m in a landing and reopened: the same pose opens, then the ship rises to hover, never lands by itself', () => {
  let s = at(B, BH, { altitude: 4, scene: 'descent' }); s.tick(DT); s.land(); until(s, () => s.state().altitude < .1); s.act('pause'); const a = s.state().altitude; s = reopen(s); assert.equal(s.state().altitude, a); run(s, 4); assert.equal(sc(s), 'descent'); assert.ok(cleared(s) > 1.9); return 'opened at ' + f(a, 3) + ' m, rose to ' + f(s.state().altitude) + ' m';
});

/* ---- 7 reasons in order ---- */
check('reason order on made-up ground: each cause is named only after all earlier ones are gone', () => {
  const ob = [{ n: N0, radius: 1, id: 'x' }], fast = { vertical: 9, lateral: 9 }, t = (g, o, m) => G.landingCheck(fake(g), N0, H0, m, o).reason;
  const bump = (x, z, r, h) => (a, b) => Math.hypot(a - x, b - z) < r ? h : 0, foot = bump(2.55, 3.7, .4, 1.3), ramp = bump(0, 7.5, .6, .8), belly = bump(0, 0, 1, .6), tilt = (x, z) => z * .3;
  const all = (...g) => (x, z) => 5 + g.reduce((s, q) => s + q(x, z), 0);
  assert.equal(t((x, z) => all(tilt, foot, ramp, belly)(x, z) - 20, ob, fast), 'feet-wet'); assert.equal(t(all(tilt, foot, ramp, belly), ob, fast), 'tilt'); assert.equal(t(all(foot, ramp, belly), ob, fast), 'rock'); assert.equal(t(all(ramp, belly), ob, fast), 'ramp'); assert.equal(t(all(belly), ob, fast), 'hull'); assert.equal(t(all(), ob, fast), 'obstacle'); assert.equal(t(all(), [], fast), 'vertical-speed'); assert.equal(t(all(), [], { lateral: 9 }), 'lateral-speed'); assert.equal(t(all(), [], {}), null);
});
check('ramp causes: wet, high, low, blocked', () => {
  const t = g => G.landingCheck(fake(g), N0, H0).details.rampIssue; assert.equal(t((x, z) => z > 6.6 ? .05 : .3), 'wet'); assert.equal(t((x, z) => z > 7 ? 5.4 : 5), 'high'); assert.equal(t((x, z) => z > 7 ? 4.3 : 5), 'low'); assert.equal(t((x, z) => z > 5.3 && z < 6.7 ? 5.5 : 5), 'blocked');
});
check('descent straight down over water, and over 50 degree slopes, names water and tilt', () => {
  const s = at(G.fromLatLon(-12, 8), H0, { altitude: 90, scene: 'orbit' }); s.go('descent'); until(s, () => !s.goal()); assert.equal(s.land().ok, false); assert.equal(s.landing().reason, 'feet-wet'); assert.match(s.landing().text, /water/);
  const q = rng(8), why = {}; let k = 0; while (k < 40) { const n = anywhere(q), a = w.slope(n) / DEG; if (a < 48 || a > 52 || w.height(n) < 10) continue; k++; const t = at(n, aim(n, q() * 360), { altitude: 20, scene: 'descent' }); run(t, .3); assert.equal(t.land().ok, false); assert.ok(/tilt|rock/.test(t.landing().reason), t.landing().reason + ' at ' + f(a, 0)); why[t.landing().reason] = (why[t.landing().reason] || 0) + 1; } return '40 slopes: ' + JSON.stringify(why);
});

/* ---- 8 obstacles ---- */
const local = (n, h, x, z) => { const r = X(h, n), d = Math.hypot(x, z); return d ? G.arc(n, G.unit(G.add(G.mul(r, x), G.mul(h, -z))), d / (R + w.surface(n))) : n; };
check('obstacles: under a foot, a wing, the belly and on the way out are caught; just clear ones are not', () => {
  const t = (x, z, r) => { const c = G.landingCheck(w, B, BH, null, [{ n: local(B, BH, x, z), radius: r, id: 'o' }]); return c.ok ? null : c.reason + ':' + c.details.obstacle.part; };
  for (const [x, z] of [[2.55, -3.7], [-2.55, 3.7], [8.4, 4], [-8.4, 4], [5, 0], [0, 0], [0, -6.6]]) assert.equal(t(x, z, .1), 'obstacle:hull', x + ',' + z); assert.equal(t(0, 8.35, .1), 'obstacle:exit'); assert.equal(t(1.3, 7, .3), 'obstacle:exit'); assert.equal(t(0, 9.1, .3), 'obstacle:exit');
  for (const [x, z, r] of [[0, 9.2, .3], [1.5, 7, .3], [9, 4, .3], [8, -2, .3], [0, -7.1, .3]]) assert.equal(t(x, z, r), null, 'clear at ' + x + ',' + z);
});
check('obstacles in the session: exit words, go-around if one appears during the sink, hints and near spots avoid them', () => {
  const s = at(B, BH, { altitude: 5, scene: 'descent' }), o = [{ n: local(B, BH, 0, 8.3), radius: .4, id: 'ice' }]; s.setObstacles(o); assert.equal(s.land().reason, 'Something stands in the way out.'); s.setObstacles([]); assert.equal(s.land().ok, true); s.setObstacles(o); until(s, () => sc(s) !== 'descent'); assert.equal(sc(s), 'ascent'); const near = G.nearestSafe(w, B, 120, BH, o); assert.ok(near && G.landingCheck(w, near.n, near.h, null, o).ok);
});
check('A2-5 (fixed): an obstacle with a bad radius or direction blocks, as landing.js says', () => {
  const bad = []; for (const [k, o] of [['radius NaN', { n: B, radius: NaN }], ['radius missing', { n: B }], ['radius -1', { n: B, radius: -1 }], ['n NaN', { n: [NaN, 0, 0], radius: 1 }], ['n missing', { radius: 1 }]]) { let r; try { r = G.landingCheck(w, B, BH, null, [o]).reason; } catch (e) { r = 'throws ' + e.constructor.name; } if (r !== 'obstacle') bad.push(k + ': ' + (r || 'passes')); } assert.equal(bad.length, 0, bad.join('; '));
});

/* ---- 9 camera, from the real view with a stand-in renderer ---- */
let shot = null; T.WebGLRenderer = function () { this.info = { memory: {}, render: {} }; this.setPixelRatio = this.setSize = this.dispose = () => {}; this.render = (scene, camera) => { shot = { at: camera.position.toArray(), look: camera.quaternion.clone(), up: new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion).toArray() }; }; };
function eyeOf(s, o = {}) {
  let clock = 0, ms = 0, pitch = 0; const seenScene = { v: sc(s) }, ctx = { measureText: () => ({ width: 10 }), fillRect() {}, fillText() {} }, win = { performance: { now: () => (ms += 10) }, document: { createElement: () => ({ getContext: () => ctx }) } };
  const view = View.create({ THREE: T, core: G, world: w, canvas: { getContext: () => ({}), clientWidth: 800, clientHeight: 500 }, window: win }); let last = null;
  return { max: 0, turn: 0, where: '', setPitch(p) { pitch = p; }, draw(dt = DT) { clock += dt; if (sc(s) !== seenScene.v) { seenScene.v = sc(s); if (/surface|bridge/.test(sc(s))) pitch = 0; /* launch.js does this on every such change */ }
    view.render({ state: s.state(), pitch, scene: sc(s), ship: s.ship(), markers: [], landing: s.landing(), reducedMotion: !!o.reduced, time: clock }); if (last) { const d = gap(last.at, shot.at), a = last.look.angleTo(shot.look) / DEG; if (d > this.max) { this.max = d; this.where = sc(s) + ' at ' + f(s.state().altitude, 1) + ' m'; } this.turn = Math.max(this.turn, a); } last = shot; assert.ok(shot.at.every(Number.isFinite)); return shot; } };
}
function trip(o) {
  const s = open(disk()), c = eyeOf(s, o), out = {}; const leg = (name, act, sec) => { c.max = c.turn = 0; act(); for (let i = 0; i < sec * 60; i++) { s.tick(DT); c.draw(); } out[name] = { move: c.max, turn: c.turn, scene: sc(s) }; };
  leg('still', () => {}, .5); leg('walk outside', () => s.go('surface'), 1.5); leg('board', () => s.go('bridge'), 1.5); leg('take off', () => s.go('ascent'), 3); leg('climb to orbit', () => s.climb(), 25); leg('bridge in orbit', () => s.go('bridge'), 1); leg('back to orbit', () => s.go('orbit'), 1); leg('dock', () => s.go('dock'), 1); leg('undock', () => s.go('orbit'), 1); leg('descent', () => s.go('descent'), 25); leg('land', () => { s.setObstacles([]); assert.equal(s.land().ok, true); }, 25); assert.equal(sc(s), 'bridge'); return out;
}
check('camera: every change is continuous, under 1 m and 8 degrees a frame, except the cuts through the hatch', () => {
  const r = trip({}); for (const k in r) if (/^(walk outside|board)$/.test(k)) assert.ok(r[k].move > 5, k + ' is one cut'); else assert.ok(r[k].move < 1 && r[k].turn < 8, k + ' ' + f(r[k].move) + ' m, ' + f(r[k].turn, 1) + ' deg'); return Object.entries(r).map(([k, v]) => k + ' ' + f(v.move) + ' m/' + f(v.turn, 1) + '°').join(', ');
});
measure('camera with reduced motion: cuts instead of glides', () => { const r = trip({ reduced: true }); return Object.entries(r).filter(([, v]) => v.move > .1 || v.turn > 1).map(([k, v]) => k + ' ' + f(v.move) + ' m/' + f(v.turn, 1) + '°').join(', '); });
check('A2-4 (fixed): Back to the bridge in orbit does not snap the view when the player had looked up', () => {
  const s = at(B, BH, { altitude: 360, scene: 'orbit' }), c = eyeOf(s); c.setPitch(1); for (let i = 0; i < 5; i++) { s.tick(DT); c.draw(); } c.turn = 0; s.go('bridge'); s.tick(DT); c.draw(); assert.ok(c.turn < 8, 'the view turns ' + f(c.turn, 0) + ' degrees in one frame');
});
check('camera over both poles and the seam in flight: smooth, upright', () => {
  const out = []; for (const [k, n, h, alt] of [['N low', G.fromLatLon(88.5, 20), [0, 1, 0], 20], ['S low', G.fromLatLon(-88.5, 20), [0, -1, 0], 20], ['N orbit', G.fromLatLon(80, 20), [0, 1, 0], 360], ['S orbit', G.fromLatLon(-80, 20), [0, -1, 0], 360], ['seam', G.fromLatLon(-20, 179), [-1, 0, 0], 60]]) { const s = at(n, h, { altitude: alt, scene: alt > 300 ? 'orbit' : 'descent' }), c = eyeOf(s); s.input.pulse('moveForward', 6); for (let i = 0; i < 360; i++) { s.tick(DT); c.draw(); assert.ok(D(shot.up, s.state().n) > 0, 'upside down'); } assert.ok(c.max < 3.8 && c.turn < 1.5, k + ' ' + c.max + ' m ' + c.turn + ' deg'); out.push(k + ' ' + f(c.max) + ' m/' + f(c.turn) + '°'); } return 'largest frame: ' + out.join(', ');
});
measure('camera in fast low flight over hills (the resting look angle follows height above ground)', () => { const q = rng(6), s = at(HILL, aim(HILL, 10), { altitude: 6, scene: 'descent' }), c = eyeOf(s); for (let i = 0; i < 3600; i++) { if (i % 60 === 0) { s.input.pulse('moveForward', 1); s.input.pulse('run', 1); if (q() < .6) s.input.pulse('fall', 1); } s.tick(DT); c.draw(); } return 'largest frame ' + f(c.max) + ' m (' + c.where + '), ' + f(c.turn) + ' degrees'; });

/* ---- 10 orbit ---- */
check('orbit by the session, once over both poles and once round the equator: height held, scene steady, closes', () => {
  const out = []; for (const h of [[0, 1, 0], [1, 0, 0]]) { const s = at(N0, h, { altitude: 360, scene: 'orbit' }), axis = X(N0, h); let a = 0, last = N0, off = 0, lo = 1e9, hi = 0, pole = 0; for (let i = 0; a < 2 * Math.PI; i++) { assert.ok(i < 6000); if (i % 30 === 0) s.input.pulse('moveForward', .5); s.tick(DT); const n = s.state().n; a += ang(last, n); last = n; off = Math.max(off, Math.abs(D(n, axis)) * R); const e = s.place().elevation; lo = Math.min(lo, e); hi = Math.max(hi, e); pole = Math.max(pole, Math.abs(n[1])); assert.equal(sc(s), 'orbit'); assert.ok(Object.values(s.place()).every(v => typeof v !== 'number' || Number.isFinite(v))); }
    assert.ok(hi - lo < .1 && off < .001 && ang(last, N0) * R < 3); assert.ok(h[1] ? pole > .99999 : pole < 1e-6); assert.equal(s.state().recoveries, 0); out.push('height ' + f(lo) + ' to ' + f(hi) + ' m, off the circle ' + off.toExponential(1) + ' m'); } return out.join('; ');
});

/* ---- 11 moon ---- */
check('moon readout: elevation and turn match plain geometry, in 3000 places, times, headings and heights', () => {
  const q = rng(19), s = at(B, BH, { altitude: 50, scene: 'orbit' }); let worst = 0; for (let i = 0; i < 3000; i++) { const st = s.state(); st.n = anywhere(q); st.h = aim(st.n, 360 * q()); st.altitude = q() < .3 ? 0 : 900 * q(); st.time = 2000 * q(); const m = s.moon(), p = G.moonAt(st.time).position, v = p.map((x, k) => x - st.n[k] * (R + w.surface(st.n) + st.altitude)), up = 90 - ang(v, st.n) / DEG, side = Math.atan2(D(v, X(st.h, st.n)), D(v, st.h)) / DEG; const d = Math.abs(((side - m.turn + 540) % 360) - 180); worst = Math.max(worst, Math.abs(up - m.elevation), Math.abs(up) > 89 ? 0 : d); } assert.ok(worst < 1e-6, 'off by ' + worst); return 'largest difference ' + worst.toExponential(1) + ' degrees';
});
check('moon hidden: agrees with a fine 0.5 m march along the sight line in 400 cases', () => {
  const q = rng(23); let differ = 0; for (let i = 0; i < 400; i++) { const n = anywhere(q), t = 480 * q(), a = 1.7 + (q() < .5 ? 0 : 500 * q()), eye = G.mul(n, R + w.surface(n) + a), dir = G.unit(G.add(G.moonAt(t).position, G.mul(eye, -1))); let hit = false; for (let d = .5; d < 2000 && !hit; d += .5) { const p = G.mad(eye, dir, d), r = L(p); if (r > R + 90) { if (D(p, dir) > 0) break; d += Math.max(0, r - R - 91); continue; } hit = r < R + w.surface(G.unit(p)); } if (hit !== G.moonHidden(w, n, t, a)) differ++; } assert.ok(differ <= 4, differ + ' differ'); return differ + ' of 400 differ';
});

check('A2-7 (fixed): "below the horizon" is said only when the smooth horizon hides the moon, not a hill', () => {
  /* The words are taken from the facts() line of launch.js, run as it stands there. */
  const line = require('node:fs').readFileSync(path.join(root, 'game/genesis/host/launch.js'), 'utf8').split('\n').find(l => /var m = session\.moon\(\)/.test(l)), say = new Function('session', "var text = '';" + line + 'return text;');
  const q = rng(61), flat = G.createWorld({ flat: true }), s = walkOut(); let below = 0, wrong = 0, eg = ''; for (let i = 0; i < 20000; i++) { const st = s.state(), n = anywhere(q); if (w.height(n) < 0) continue; st.n = n; st.h = north(n); st.time = 480 * q(); const t = say(s); if (!/below the horizon/.test(t)) continue; below++; if (!G.moonHidden(flat, n, st.time, w.surface(n) + w.eyeHeight)) { wrong++; if (!eg) { const p = G.latLon(n); eg = f(p.lat, 3) + ', ' + f(p.lon, 3) + ' at ' + f(st.time, 1) + ' s' + t; } } }
  assert.equal(wrong, 0, wrong + ' of ' + below + ' "below the horizon" readings on foot are really a hill in the way, e.g. ' + eg);
});

/* ---- 12 hints ---- */
check('every heading hint and nearest spot, once followed exactly, passes (3000 random places)', () => {
  const q = rng(41); let hints = 0, near = 0; for (let i = 0; i < 3000; i++) { const n = anywhere(q); if (w.height(n) < .1) continue; const h = aim(n, 360 * q()), t = G.headingHint(w, n, h); if (t) { hints++; const g = G.turnHeading(n, h, t.turn); assert.ok(G.landingCheck(w, n, t.heading).ok && G.landingCheck(w, n, g).ok); } else if (near < 150) { const s = G.nearestSafe(w, n, 120, h); if (s) { near++; assert.ok(G.landingCheck(w, s.n, s.h).ok); assert.ok(Math.abs(ang(G.arc(n, G.turnHeading(n, h, s.turn), s.distance / R), s.n) * R) < 1e-6); } } } return hints + ' hints, ' + near + ' spots';
});
check('the Turn button in the session ends on a heading that lands (120 random places)', () => {
  const q = rng(43); let k = 0, bad = 0; while (k < 120) { const n = anywhere(q), h = aim(n, 360 * q()); if (w.height(n) < .1 || G.landingCheck(w, n, h).ok || !G.headingHint(w, n, h)) continue; k++; const s = at(n, h, { altitude: 25, scene: 'descent' }); run(s, .5); assert.ok(s.landing().hint); assert.equal(s.face(), true); run(s, 2.5); if (!s.land().ok) { bad++; continue; } until(s, () => sc(s) !== 'descent'); if (sc(s) !== 'bridge') bad++; } assert.equal(bad, 0, bad + ' of 120 failed after turning'); return '120 turned and landed';
});
measure('how exact a hinted heading must be', () => { const q = rng(47); let k = 0; const miss = [1, 2, 3].map(() => 0); while (k < 500) { const n = anywhere(q), h = aim(n, 360 * q()), t = w.height(n) > .1 && G.headingHint(w, n, h); if (!t || !t.turn) continue; k++; [1, 2, 3].forEach((e, i) => { if (![e, -e].every(d => G.landingCheck(w, n, G.turnHeading(n, t.heading, d * DEG)).ok)) miss[i]++; }); } return 'of 500 hints, a heading 1, 2 or 3 degrees off (either side) no longer fits in ' + miss.map(m => f(m / 5, 0) + ' %').join(', '); });

console.log('\nKNOWN-DEFECT (' + defects.length + ')'); for (const [id, sev, name, msg] of defects) console.log('  ' + id + ' [' + sev + '] wanted: ' + name + '\n      observed: ' + msg);
if (fixed.length) console.log('Now passing, move to check(): ' + fixed.join(', '));
console.log('\n' + (passed + fixed.length) + ' passed, ' + failures.length + ' unexpected failures, ' + defects.length + ' known defects' + (strict ? ' (strict)' : ''));
process.exit(failures.length || (strict && defects.length) ? 1 : 0);
