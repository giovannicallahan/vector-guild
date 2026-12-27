/* Genesis look: the dock scene. States across the beat, light timing, sight lines, words, art and clean-up. Node only: nothing
   is drawn. The real art is used from game/genesis/art when it is there, or from GENESIS_DOCK_ART=<folder>; without either the
   art checks are reported as skipped and the rest runs on plain shapes. Usage: node qa/genesis-look-dock.test.js */
'use strict';
const path = require('node:path'), fs = require('node:fs'), crypto = require('node:crypto'), assert = require('node:assert/strict');
const game = path.join(__dirname, '../game/genesis'); let n = 0, skipped = 0;
const ok = (name, f) => { if (f() === 'skip') { skipped++; console.log('SKIP ' + name); } else { n++; console.log('ok   ' + name); } };
const warn = console.warn; console.warn = () => {}; global.window = globalThis; global.self = globalThis;
const T = require(path.join(game, '../shell/vendor/three.min.js')); console.warn = warn;
const core = require(path.join(game, 'core')), Art = require(path.join(game, 'host/art.js')), Mx = require(path.join(game, 'expedition/machine.js')), Dock = require(path.join(game, 'look/dock.js'));
const world = core.createWorld(), SHIP = { n: core.fromLatLon(15.39, 5.02) }; SHIP.h = core.tangent(SHIP.n, [0, 1, 0]);
const HASH = { TelescopeFar: '7fca8ed465d6ece0607372f58f91622724d02d27b3eec842ff747df1b840de72', Beacon: '298eb7c9a688f09ba0d5cd6b6a318e05cb96bbf1ea956162d0efa1fb40805065', Tender: '817c3ea2f64bfe4691312fab185dfa1b0ad96ecdc353d235f6fcdef3514ae705' };
const folder = [process.env.GENESIS_DOCK_ART, path.join(game, 'art')].filter(Boolean).find(d => Object.keys(HASH).every(k => fs.existsSync(path.join(d, k + '.js'))));
const make = more => Dock.create(Object.assign({ THREE: T, core, world, art: { build: (t, k, e) => { e.push('art ' + k + ': not loaded'); return null; } }, errors: [] }, more));
const placed = more => { const d = make(more); assert.equal(d.place(SHIP.n, SHIP.h, 360), true); return d; };

/* The beat played by the real expedition code, from a state put at its door. */
function beat(order) {
  let s = Mx.create({ seed: 7 }); s.beat = 'dock'; const out = [['before', s]];
  const act = a => { const r = Mx.act(s, a); assert.equal(r.ok, true, JSON.stringify(a) + ' ' + r.reason); s = r.state; return r; };
  act({ op: 'cross' }); out.push(['crossed', s]);
  const said = {}; order.forEach(lamp => { said[lamp] = act({ op: 'dock.focus', lamp }).sees; out.push([lamp, s]); });
  said.pear = act({ op: 'dock.inspect' }).sees; out.push(['inspected', s]); return { steps: out, said };
}
const A = beat(['beacon', 'service']), B = beat(['service', 'beacon']);
const pick = d => { const s = d.info().state; return [s.stage, s.beacon, s.service, s.tender, s.focus].join(' '); };

ok('state table: each step of the beat, in either order', () => {
  const d = placed(), run = q => q.steps.map(x => { d.setMission(x[1]); return pick(d); });
  assert.deepEqual(run(A), ['away soft soft hidden ', 'arrived soft soft hidden ', 'one clear soft hidden beacon', 'both clear clear revealed service', 'inspected clear clear inspected paint']);
  assert.deepEqual(run(B), ['away soft soft hidden ', 'arrived soft soft hidden ', 'one soft clear revealed service', 'both clear clear revealed beacon', 'inspected clear clear inspected paint']);
});
ok('a lamp asked for again takes the focus; a lamp not yet focused, or damaged flags, cannot invent progress', () => {
  const d = placed(); d.setMission(A.steps[3][1], 'beacon'); assert.equal(d.info().state.focus, 'beacon');
  d.setMission(A.steps[2][1], 'service'); assert.equal(d.info().state.focus, 'beacon'); assert.equal(d.info().state.service, 'soft');
  [null, undefined, {}, { flags: null }, { flags: { lamps: 'service', pear: true } }, { flags: { crossed: true, lamps: ['x'], pear: true } }, { flags: { crossed: false, lamps: ['service'], pear: true } }].forEach(m => { d.setMission(m); assert.equal(d.info().state.tender, 'hidden'); assert.equal(d.info().state.focus, null); });
});
ok('what is drawn follows the state: craft, marks and focus brackets', () => {
  const d = placed(), on = k => d.object.getObjectByName('dock_' + k).visible, look = () => ['tender', 'mark_beacon', 'mark_service', 'focus_beacon', 'focus_service', 'focus_paint'].map(on).map(Number).join('');
  const seen = A.steps.map(x => { d.setMission(x[1]); return look(); }); assert.deepEqual(seen, ['000000', '000000', '010100', '111010', '111001']);
});
ok('blinking: periods of 2.4 s and 4.8 s, never two flashes within a second, three marks then an empty slot', () => {
  const starts = lamp => { const out = []; let was = Dock.glow(lamp, 'clear', 0, false) > .5; for (let i = 1; i <= 48000; i++) { const on = Dock.glow(lamp, 'clear', i / 1000, false) > .5; if (on && !was) out.push(i / 1000); was = on; } return out; };
  const gaps = a => a.slice(1).map((x, i) => Math.round((x - a[i]) * 100) / 100), b = starts('beacon'), s = starts('service');
  assert.equal(b.length, 20); assert.ok(gaps(b).every(g => g === 2.4)); assert.equal(s.length, 30); assert.deepEqual(gaps(s).slice(0, 6), [1.2, 1.2, 2.4, 1.2, 1.2, 2.4]);
  assert.ok(Dock.TIMING.beacon >= 1 && Dock.TIMING.slot >= 1); const all = b.concat(s).sort((x, y) => x - y); all.forEach((t, i) => assert.ok(all.filter(u => u >= t && u < t + 1).length <= 3, 'both lamps together at ' + t));
  for (let i = 0; i < 4800; i++) ['beacon', 'service'].forEach(k => { const g = Dock.glow(k, 'clear', i / 1000, false); assert.ok(g >= .1 && g <= 1); });
  [NaN, undefined, -3, 1e9].forEach(t => assert.ok(Number.isFinite(Dock.glow('service', 'clear', t, false))));
});
ok('a light that has not been focused does not blink', () => { for (let t = 0; t < 10; t += .1) ['beacon', 'service'].forEach(k => assert.equal(Dock.glow(k, 'soft', t, false), Dock.glow(k, 'soft', 0, false))); });
ok('reduced motion: steady, and the lights still differ by shape and by words', () => {
  const d = placed(); d.setMission(A.steps[3][1]); const got = new Set();
  for (let t = 0; t < 12; t += .05) { d.update({ time: t, reducedMotion: true }); got.add(JSON.stringify(d.info().light)); } assert.deepEqual([...got], ['{"beacon":1,"service":1}']);
  const shape = k => { const m = d.object.getObjectByName('dock_mark_' + k); let c = 0; m.traverse(x => { if (x.isMesh) c++; }); return c; }; assert.equal(shape('beacon'), 1); assert.equal(shape('service'), 7);
  assert.match(d.describe(), /one ring/); assert.match(d.describe(), /three bars and an open slot/); assert.doesNotMatch(d.describe(), /repeats|sends/);
  d.update({ time: 0, reducedMotion: false }); assert.match(d.describe(), /three marks, then leaves an empty slot/);
});
ok('describe: plain words for every state, matching what the expedition says it sees', () => {
  const d = placed(), texts = []; A.steps.concat(B.steps).forEach(x => { d.setMission(x[1]); [true, false].forEach(r => { d.update({ time: 1, reducedMotion: r }); const t = d.describe(); texts.push(t); assert.doesNotMatch(t, /undefined|null|NaN|\[object/); assert.match(t, /^The Telescope outpost .*\.$/); }); });
  d.setMission(A.steps[1][1]); assert.doesNotMatch(d.describe(), /beacon|craft|pear/, 'the names wait for the focus'); d.setMission(A.steps[3][1]); assert.doesNotMatch(d.describe(), /pear/, 'the mark waits for the inspection');
  assert.ok(d.describe().includes(A.said.beacon) && d.describe().includes(A.said.service)); d.setMission(A.steps[4][1]); assert.ok(d.describe().includes('painted pear on its hull')); assert.equal(A.said.pear, 'a painted pear on the hull');
  d.setMission(null); assert.ok(d.describe().length > 40);
});
ok('both lamps and the whole craft are in view at 1280x800 and 390x844, through the windscreen, for every turn of the pier', () => {
  const d = placed(); [[0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, -1, 0]].forEach(s => { d.place(SHIP.n, SHIP.h, 360, s); const v = d.visibleFromPilot(); assert.equal(v.ok, true); assert.equal(v.throughGlass, true); assert.equal(v.views.length, 2);
    v.views.forEach(q => { assert.ok(q.beacon && q.service && q.tender && q.margin > .1, q.width + ' margin ' + q.margin); assert.ok(q.points.beacon.y > 0 && q.points.service.y > 0 && q.points.paint.y > 0, 'above the controls'); assert.ok(q.points.beacon.x < 0 && q.points.service.x > 0); });
    assert.ok(v.separation > 10); assert.ok(v.clearance.ship > 10, 'ship ' + v.clearance.ship); assert.ok(v.clearance.ground > 250, 'ground ' + v.clearance.ground); });
});
ok('the check agrees with a real Three.js camera, and says no for the present resting view of the host', () => {
  const d = placed(), v = d.visibleFromPilot().views[1], f = core.shipFrame(world, SHIP.n, SHIP.h, 360, false), c = new T.PerspectiveCamera(66, 390 / 844, 1, 6000), V = a => new T.Vector3(...a);
  const look = V(f.forward).multiplyScalar(Math.cos(Dock.PITCH)).addScaledVector(V(f.up), Math.sin(Dock.PITCH)), up = new T.Vector3().crossVectors(V(f.right), look);
  c.position.copy(V(d.worldAt(Dock.EYE))); c.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(f.right), up, look.clone().negate())); c.updateMatrixWorld(true); d.object.updateMatrixWorld(true);
  ['beacon', 'service'].forEach(k => { const p = V(d.worldAt(d.info().lamps[k])).project(c); assert.ok(Math.abs(p.x - v.points[k].x) < 1e-6 && Math.abs(p.y - v.points[k].y) < 1e-6 && p.z < 1);
    const halo = d.object.getObjectByName('dock_halo_' + k).getWorldPosition(new T.Vector3()).project(c); assert.ok(Math.abs(halo.x - p.x) < 1e-4 && Math.abs(halo.y - p.y) < 1e-4, 'the light is drawn on its lamp'); });
  const resting = -1.25 * Math.acos(480 / 840); assert.equal(d.visibleFromPilot({ pitch: resting }).ok, false); assert.ok(Math.abs(resting + d.pitchOffset(360) - Dock.PITCH) < 1e-12);
});
ok('placement holds over the planet, at the poles and at the heights an orbit allows; bad input is refused in words', () => {
  const errors = [], d = make({ errors }), before = errors.length; assert.equal(d.object.visible, false);
  [[0, 1, 0], [0, -1, 0], [1, 0, 0], SHIP.n].forEach(p => [280, 360, 900].forEach(a => { assert.equal(d.place(p, core.tangent(p, [.3, .2, 1]), a), true); assert.equal(d.visibleFromPilot().ok, true); assert.ok(d.visibleFromPilot().clearance.ground > 200); d.object.matrix.elements.forEach(x => assert.ok(Number.isFinite(x))); }));
  assert.equal(d.object.visible, true); assert.equal(errors.length, before); [[null, SHIP.h, 360], [SHIP.n, [0, 0, 0], 360], [SHIP.n, SHIP.h, NaN]].forEach(a => assert.equal(d.place(...a), false)); assert.equal(errors.length, before + 3);
});
ok('the pier turns its open side toward the sun, by 20 degrees at most', () => {
  const f = core.shipFrame(world, SHIP.n, SHIP.h, 360, false), d = make(), at = (r, b) => core.unit(core.add(core.mul(f.right, r), core.mul(f.forward, -b)));
  const turn = s => { d.place(SHIP.n, SHIP.h, 360, s); return d.info(); }; assert.equal(turn(at(0, 1)).turn, 0); assert.equal(turn(at(1, .2)).turn, 20); assert.equal(turn(at(-1, .2)).turn, -20); assert.ok(turn(at(-1, .2)).sun.front > .5 && d.info().sun.side === 'left'); assert.ok(turn(at(0, -1)).sun.front < 0, 'a sun behind the outpost is reported, not hidden');
});
ok('missing art: plain shapes and a reason for each file; no THREE or a broken one: words only, no throw', () => {
  const errors = [], d = placed({ errors }); assert.equal(errors.length, 3); assert.deepEqual(d.info().parts, { pier: 'plain', beacon: 'plain', tender: 'plain' }); assert.ok(d.info().meshes > 5);
  [undefined, {}, { Group: function () { throw new Error('stub'); } }].forEach(t => { const e = [], q = Dock.create({ THREE: t, core, world, errors: e }); assert.equal(q.object, null); assert.ok(e.length >= 1); assert.equal(q.place(SHIP.n, SHIP.h, 360), true); q.setMission(A.steps[4][1]); q.update({ time: 2 }); assert.match(q.describe(), /pear/); assert.equal(q.visibleFromPilot().ok, true); q.info(); q.dispose(); q.dispose(); });
});
ok('dispose frees every geometry and material once, leaves the scene, and later calls do nothing', () => {
  const live = new Set(), d = placed(), scene = new T.Scene(); scene.add(d.object); let freed = 0;
  d.object.traverse(m => { if (m.isMesh) [m.geometry].concat(m.material).forEach(x => { if (!live.has(x)) { live.add(x); x.addEventListener('dispose', () => freed++); } }); });
  assert.ok(live.size > 10); d.dispose(); assert.equal(freed, live.size); assert.equal(scene.children.length, 0); d.dispose(); assert.equal(freed, live.size); d.setMission(A.steps[2][1]); d.update({ time: 1 }); assert.equal(d.place(SHIP.n, SHIP.h, 360), false); assert.equal(d.info().disposed, true); assert.equal(d.info().meshes, 0);
});
ok('art files: byte for byte, mounted whole, inside the documented extents, lamps where the anchors are', () => {
  if (!folder) return 'skip';
  Object.keys(HASH).forEach(k => { const f = path.join(folder, k + '.js'); assert.equal(crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'), HASH[k], k); require(f); });
  const errors = [], d = placed({ art: Art, errors }); d.setMission(A.steps[4][1]); assert.deepEqual(errors, []); assert.deepEqual(d.info().parts, { pier: 'art', beacon: 'art', tender: 'art' });
  d.object.matrix.identity(); d.object.updateMatrixWorld(true); const L = d.info().lamps, eye = new T.Vector3(...Dock.EYE);
  [['pier', 'TelescopeFar'], ['beacon', 'Beacon'], ['tender', 'Tender']].forEach(([part, key]) => { const b = new T.Box3().setFromObject(Art.build(T, key).object), w = Dock.BOX[part]; for (let i = 0; i < 3; i++) { assert.ok(b.min.getComponent(i) >= w[0][i] && b.min.getComponent(i) - w[0][i] < .02, part); assert.ok(b.max.getComponent(i) <= w[1][i] && w[1][i] - b.max.getComponent(i) < .02, part); } });
  [['BeaconLamp', L.beacon], ['TenderLamp', L.service]].forEach(([name, p]) => assert.ok(d.object.getObjectByName(name).getWorldPosition(new T.Vector3()).distanceTo(new T.Vector3(...p)) < 1e-3, name));
  /* Nothing of the outpost stands between the pilot and either lamp or the paint. */
  const parts = ['pier', 'beacon', 'tender'].map(k => d.object.getObjectByName('dock_' + k)); [L.beacon, L.service, d.object.getObjectByName('Paint').getWorldPosition(new T.Vector3()).toArray()].forEach(p => { const v = new T.Vector3(...p).sub(eye), far = v.length(), hit = new T.Raycaster(eye, v.normalize()).intersectObjects(parts, true)[0]; assert.ok(!hit || hit.distance > far - .15, 'blocked at ' + (hit && hit.distance) + ' of ' + far); });
  const i = d.info(); assert.ok(i.triangles < 7000 && i.meshes < 40, i.triangles + ' ' + i.meshes); console.log('     art: ' + i.meshes + ' meshes, ' + Math.round(i.triangles) + ' triangles drawn when all is shown'); d.dispose();
});
console.log('PASS: ' + n + ' genesis dock tests' + (skipped ? ', ' + skipped + ' SKIPPED (dock art not found; see docs/genesis/look/dock.md)' : '') + '.');
