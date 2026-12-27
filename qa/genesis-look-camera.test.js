/* The look camera and label modules against the real core, and against the real host/view.js run with a stand-in
   renderer. Usage: node qa/genesis-look-camera.test.js */
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..'), game = path.join(root, 'game/genesis');
const core = require(game + '/core/index.js'), Session = require(game + '/host/session.js'), Landmarks = (() => { const g = {}; vm.runInNewContext(fs.readFileSync(game + '/host/landmarks.js', 'utf8'), { globalThis: g }); return JSON.parse(JSON.stringify(g.GenesisHost.Landmarks)); })();
const Camera = require(game + '/look/camera.js'), Labels = require(game + '/look/labels.js'), route = require('./look/camera/route.js');
const world = core.createWorld({ planetId: 'pelara', seed: 847291, generatorVersion: 'pelara-r01', radius: 480 }), R = world.radius;
let count = 0;
const test = (name, fn) => { fn(); count++; console.log('ok   ' + name); };
const sub = (a, b) => a.map((x, i) => x - b[i]), dist = (a, b) => Math.hypot(...sub(a, b));
const angle = core.angle, DT = 1 / 60;
const cam = () => Camera.create({ core, world });

/* ---- the real view.js, with Three for the maths and a renderer that only records the camera ---- */
function realView() {
  const THREE = require(path.join(root, 'game/shell/vendor/three.min.js'));
  let seen = null;
  const T = Object.assign({}, THREE, { WebGLRenderer: function () { return { render: (s, c) => { seen = c; }, setPixelRatio() {}, setSize() {}, dispose() {}, info: { memory: {}, render: {} } }; } });
  const ctx = { font: '', fillRect() {}, fillText() {}, measureText: () => ({ width: 100 }) };
  const doc = { createElement: () => ({ getContext: () => ctx }) };
  const box = { GenesisHost: {} }; vm.runInNewContext(fs.readFileSync(game + '/host/view.js', 'utf8'), { globalThis: box, Math, Object, Float32Array, Uint8Array });
  const flat = Object.assign({}, core, { createStreamer: undefined });
  return function (s) {
    const view = box.GenesisHost.View.create({ THREE: T, core: flat, world, canvas: { getContext: () => ({}), clientWidth: 390, clientHeight: 844 }, window: { document: doc, performance, devicePixelRatio: 1 }, art: { build: () => null } });
    view.render(Object.assign({ markers: [], landing: null, reducedMotion: false, time: 0 }, s));
    const q = seen.quaternion, v = (x, y, z) => new THREE.Vector3(x, y, z).applyQuaternion(q).toArray(), out = { eye: seen.position.toArray(), forward: v(0, 0, -1), up: v(0, 1, 0), fov: seen.fov };
    view.dispose(); return out;
  };
}
const B = core.fromLatLon(15.390625, 5.015625);
function at(n, altitude, speed) {
  const s = core.createState(world, { n, h: core.turnHeading(n, core.tangent(n, [0, 1, 0]), -100 * core.DEG), altitude });
  if (speed) s.vel = core.mul(s.h, speed);
  return s;
}
const shipOf = (s, state) => ({ n: s.n.slice(), h: s.h.slice(), state });

test('resting poses equal view.js for every scene, landed and flying, at several places, heights and looks', () => {
  const view = realView(), places = [B, core.fromLatLon(84, 30), core.fromLatLon(-23, 179.99), core.fromLatLon(18, 6)];
  const cases = [['surface', 'landed', 0], ['surface', 'landed', 3], ['bridge', 'landed', 0], ['bridge', 'orbit', 300], ['ascent', 'orbit', 25], ['orbit', 'orbit', 360], ['descent', 'orbit', 40], ['descent', 'orbit', 200], ['dock', 'docked', 330]];
  let n = 0, worst = 0;
  for (const p of places) for (const [scene, ship, alt] of cases) for (const pitch of [0, .6, -.9]) for (const speed of scene === 'descent' ? [0, 8] : [0]) {
    if (ship === 'landed' && !core.landingCheck(world, p, at(p, 0).h).ok && world.height(p) < 1) continue; /* a ship is never landed on the sea bed */
    const state = at(p, alt, speed), input = { state, scene, ship: shipOf(state, ship), pitch };
    const a = cam().pose(input), b = view(input);
    worst = Math.max(worst, dist(a.eye, b.eye), angle(a.forward, b.forward), angle(a.up, b.up)); assert.equal(a.fov, b.fov); n++;
  }
  assert.ok(worst < 1e-6, 'worst difference ' + worst);
  console.log('     ' + n + ' poses, worst difference ' + worst.toExponential(1) + ' (m or rad)');
});

/* ---- a whole flight ---- */
function fly(options, visit) {
  const c = cam(), r = route(Object.assign({ Session, core, dt: DT }, options));
  let prev = null;
  for (let f = r.next(); f; f = r.next()) {
    const pose = c.pose(f.input), feet = core.feet(world, f.input.state);
    visit({ name: f.name, input: f.input, pose, prev, feet, camera: c });
    prev = { pose, feet: feet.slice(), scene: f.input.scene };
  }
  return { camera: c, route: r };
}
const turnOf = (a, b) => Math.max(angle(a.forward, b.forward), angle(a.up, b.up));
const eyeOwn = (v) => dist(sub(v.pose.eye, v.prev.pose.eye), sub(v.feet, v.prev.feet)); /* the eye's move beyond the traveller's */

test('take-off, orbit, descent, landing, walking: no frame turns over 0.1 rad or moves the eye 0.25 m beyond the ship, except declared cuts', () => {
  let maxTurn = 0, maxEye = 0, frames = 0, names = {}; const cuts = [], scenes = new Set();
  fly({}, v => {
    frames++; scenes.add(v.input.scene);
    assert.ok(Math.hypot(...v.pose.eye) >= R + world.surface(core.unit(v.pose.eye)) + .3 - 1e-9, 'eye floor at ' + v.name);
    assert.ok(Math.abs(Math.hypot(...v.pose.forward) - 1) < 1e-9 && Math.abs(core.dot(v.pose.forward, v.pose.up)) < 1e-9);
    if (v.pose.cut) { cuts.push(v.pose.cut + ':' + v.input.scene); return; }
    const t = turnOf(v.pose, v.prev.pose), e = eyeOwn(v);
    if (t > maxTurn) { maxTurn = t; names.turn = v.name; } if (e > maxEye) { maxEye = e; names.eye = v.name; }
  });
  assert.deepEqual(cuts, ['first:bridge', 'door:surface', 'door:bridge', 'door:surface']);
  for (const s of ['bridge', 'surface', 'ascent', 'orbit', 'descent']) assert.ok(scenes.has(s), 'visited ' + s);
  assert.ok(maxTurn <= .1, 'turn ' + maxTurn + ' at ' + names.turn); assert.ok(maxEye <= .25, 'eye ' + maxEye + ' at ' + names.eye);
  console.log('     ' + frames + ' frames at 60/s. Largest turn ' + (maxTurn / core.DEG).toFixed(2) + '° (' + names.turn + '), largest own eye move ' + maxEye.toFixed(3) + ' m (' + names.eye + ')');
});

test('orbit to bridge after looking up 1 rad (the A2-4 case): no 57° jump, spread out and finished within 2 s', () => {
  let worst = 0, left = null, start = null;
  fly({}, v => {
    if (v.name === 'bridge in flight') {
      if (start === null) start = v.prev.pose.forward.slice();
      worst = Math.max(worst, turnOf(v.pose, v.prev.pose)); left = v.camera.pending().pitch;
    }
  });
  assert.ok(worst < .06, 'largest step ' + worst); assert.ok(left < .002, 'left over ' + left);
  console.log('     largest step ' + (worst / core.DEG).toFixed(2) + '°');
});

test('long frames (100 ms): the correction still changes by at most 0.06 rad and 0.25 m a frame', () => {
  const c = cam(), s = at(B, 300), ship = shipOf(s, 'orbit');
  let a = c.pose({ state: s, scene: 'orbit', ship, pitch: 1.4, dt: .1 }), worst = 0;
  for (let i = 0; i < 40; i++) { const b = c.pose({ state: s, scene: 'bridge', ship, pitch: 0, dt: .1 }); worst = Math.max(worst, turnOf(a, b)); a = b; }
  assert.ok(worst <= Camera.LIMITS.turnPerFrame + 1e-9, String(worst)); assert.equal(c.pending().pitch, 0);
});

function walkOver(n0, heading, seconds) {
  const c = cam(), s = core.createState(world, { n: n0, h: heading }), ship = shipOf(s, 'orbit');
  let prev = null, worst = 0, eye = 0, last = null;
  const poseNow = () => c.pose({ state: s, scene: 'descent', ship, pitch: 0, dt: DT });
  for (let i = 0; i < seconds / DT; i++) {
    core.pilot(world, s, { forward: 1 }, DT);
    const p = poseNow();
    if (prev && !p.cut) { worst = Math.max(worst, turnOf(p, prev)); eye = Math.max(eye, dist(sub(p.eye, prev.eye), sub(core.feet(world, s), last))); }
    prev = p; last = core.feet(world, s);
  }
  return { worst, eye, n: s.n };
}
test('over both poles and across 180°: heading and up stay continuous, on foot and in the air', () => {
  for (const [lat, lon, h, name] of [[89, 0, [0, 0, -1], 'north'], [-89, 0, [0, 0, -1], 'south'], [20, 179.9, [-1, 0, 0], 'seam'], [20, -179.9, [1, 0, 0], 'seam back']]) {
    const n = core.fromLatLon(lat, lon), heading = core.tangent(n, h);
    const c = cam(), s = core.createState(world, { n, h: heading }); let prev = null, worst = 0; const before = core.latLon(s.n);
    for (let i = 0; i < 600; i++) {
      core.step(world, s, { forward: 1 }, DT);
      const p = c.pose({ state: s, scene: 'surface', ship: null, pitch: -.2, dt: DT });
      if (prev) { assert.equal(p.cut, null); worst = Math.max(worst, turnOf(p, prev)); assert.ok(core.dot(p.up, prev.up) > .99, 'no flip at ' + name); }
      prev = p;
    }
    const after = core.latLon(s.n);
    if (name === 'north' || name === 'south') assert.ok(Math.abs(after.lon - before.lon) > 170, 'passed the pole: ' + after.lon);
    else assert.ok(Math.abs(after.lon - before.lon) > 180, 'crossed the seam: ' + after.lon);
    assert.ok(worst < .03, name + ' ' + worst);
    const air = walkOver(n, heading, 8); assert.ok(air.worst < .1 && air.eye < .25, name + ' in the air ' + air.worst + ' ' + air.eye);
  }
});

test('steep ground: the eye stays 0.3 m over terrain and the slope drop stays within 6 cm, none with reduced motion', () => {
  let steep = null, best = 0;
  for (let lat = -60; lat <= 60; lat += 3) for (let lon = -180; lon < 180; lon += 3) { const n = core.fromLatLon(lat, lon), a = world.slope(n); if (world.height(n) > 3 && a > best) { best = a; steep = n; } }
  for (const reducedMotion of [false, true]) {
    let most = 0;
    for (let k = 0; k < 8; k++) {
      const c = cam(), s = core.createState(world, { n: steep, h: core.turnHeading(steep, core.tangent(steep, [0, 1, 0]), k * Math.PI / 4) });
      for (let i = 0; i < 180; i++) {
        core.step(world, s, { forward: 1 }, DT);
        const p = c.pose({ state: s, scene: 'surface', ship: null, pitch: 0, dt: DT, reducedMotion });
        assert.ok(Math.hypot(...p.eye) >= R + world.surface(core.unit(p.eye)) + .3 - 1e-9);
        most = Math.max(most, dist(p.eye, core.eye(world, s)));
      }
      s.vel = [0, 0, 0];
      let p; for (let i = 0; i < 180; i++) p = c.pose({ state: s, scene: 'surface', ship: null, pitch: 0, dt: DT, reducedMotion });
      assert.ok(dist(p.eye, core.eye(world, s)) === 0, 'standing still is the resting pose');
    }
    if (reducedMotion) assert.equal(most, 0); else assert.ok(most > .02 && most <= .06 + 1e-9, 'lean ' + most);
  }
  console.log('     steepest sampled slope ' + (best / core.DEG).toFixed(0) + '°');
});

test('pause and reload: the reopened pose is the resting pose; reset() does the same', () => {
  const store = new Map(), storage = { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  for (const stopAt of ['stand', 'ascent', 'orbit', 'slow: look down', 'landed']) {
    store.clear();
    const c = cam(), r = route({ Session, core, dt: DT, session: { storage } });
    let f, pose, seen = false;
    while ((f = r.next())) { if (seen && f.name !== stopAt) break; pose = c.pose(f.input); if (f.name === stopAt) { seen = true; if (stopAt === 'ascent') break; } }
    const s = r.session; s.pause('player'); assert.equal(s.save('pause').ok !== false, true);
    const same = { state: s.state(), scene: s.scenes.scene(), ship: s.ship(), pitch: 0 };
    for (let i = 0; i < 400; i++) pose = c.pose(Object.assign({ dt: DT }, same)); /* paused: the camera finishes its move */
    const again = Session.create({ core, storage }); assert.equal(again.start().ok, true);
    const fresh = cam().pose({ state: again.state(), scene: again.scenes.scene(), ship: again.ship(), pitch: 0, dt: 0 });
    assert.ok(dist(fresh.eye, pose.eye) < 1e-6 && turnOf(fresh, pose) < 1e-6, stopAt + ': ' + dist(fresh.eye, pose.eye) + ' m ' + turnOf(fresh, pose));
    c.reset(); const after = c.pose(Object.assign({ dt: DT }, same)); assert.ok(dist(after.eye, pose.eye) < 1e-6 && turnOf(after, pose) < 1e-6 && after.cut === 'first');
    again.destroy(); s.destroy();
  }
});

test('reduced motion: a scene or landing change is a declared cut to the resting pose, with nothing left to ease', () => {
  const cuts = [];
  fly({ reducedMotion: true }, v => {
    if (v.pose.cut) cuts.push(v.pose.cut);
    const p = v.camera.pending(); assert.equal(p.eye + p.turn + p.pitch + p.lean, 0);
  });
  assert.ok(cuts.filter(c => c === 'reduced-motion').length >= 5, cuts.join());
});

test('a restore or recovery elsewhere is a cut, not a sweep through the ground', () => {
  const c = cam(), s = at(B, 0), far = at(core.fromLatLon(18, 6), 0);
  c.pose({ state: s, scene: 'surface', ship: null, pitch: 0, dt: DT });
  assert.equal(c.pose({ state: far, scene: 'surface', ship: null, pitch: 0, dt: DT }).cut, 'teleport');
});

/* ---- labels ---- */
const labels = () => Labels.create({ core, world });
const on = (n, up) => core.mul(n, R + Math.max(0, world.height(n)) + up);
/* Brute force every 5 cm: the most the ground stands over the sight line (negative: clearance). */
function overlapOf(eye, target) {
  const d = sub(target, eye), L = Math.hypot(...d), u = d.map(x => x / L); let worst = -1e9;
  for (let t = .5; t <= L - .5; t += .05) { const p = core.mad(eye, u, t), r = core.len(p); worst = Math.max(worst, R + world.surface(core.unit(p)) - r); }
  return worst;
}
const mark = id => Landmarks.find(a => a.id === id);
const eyeAtLanding = () => { const s = core.createState(world, { n: B, h: [0, 1, 0] }); const h = core.turnHeading(B, s.h, -100 * core.DEG), out = core.behindShip(world, { n: B, h }, core.KESTREL.exit[2]); return { eye: core.mul(out.n, R + world.surface(out.n) + 1.62), ship: { n: B, h, state: 'landed' }, out }; };

test('from the first landing site every landmark label agrees with a 5 cm brute-force march', () => {
  const L = labels(), { eye } = eyeAtLanding(), table = [];
  for (const a of Landmarks) {
    const anchor = on(a.n, 1.5), v = L.visible(eye, anchor, { near: null, far: null }), o = overlapOf(eye, anchor);
    if (o > .35) assert.equal(v.reason, 'ground', a.name + ' ' + o); else if (o < .05) assert.equal(v.reason, null, a.name + ' ' + o);
    table.push(a.name + ' ' + Math.round(v.distance) + ' m: ' + (v.shown ? 'seen' : 'hidden') + ' (' + o.toFixed(2) + ')');
  }
  console.log('     ' + table.join('; '));
});

test('400 random sight lines: the march agrees with brute force wherever the ground is over 0.35 m above or 5 cm below the line', () => {
  const L = labels(), random = core.stream(1, 'labels'); let checked = 0, grazing = 0, hidden = 0, wrong = [];
  for (let i = 0; i < 400; i++) {
    const n = core.fromLatLon(random() * 140 - 70, random() * 360 - 180), h = core.turnHeading(n, core.tangent(n, [0, 1, 0]), random() * 7);
    const m = core.arc(n, h, (5 + random() * 100) / R), eye = on(n, 1.62), target = on(m, .2 + random() * 3);
    const o = overlapOf(eye, target), is = L.groundBetween(eye, target, .2);
    if (o > .05 && o < .35) { grazing++; continue; }
    checked++; hidden += o > .35; if (is !== o > .35) wrong.push(o);
  }
  assert.ok(checked > 300 && hidden > 30, checked + ' ' + hidden);
  assert.equal(wrong.length, 0, 'wrong: ' + wrong.join());
  console.log('     ' + checked + ' checked (' + hidden + ' hidden), ' + grazing + ' grazing left to the hysteresis band');
});

test('the parked ship hides a pin behind it, seen through the stern, and not one beside it or seen from inside', () => {
  const L = labels(), { ship, eye } = eyeAtLanding(), f = core.shipFrame(world, ship.n, ship.h, 0, true);
  const ground = (x, z) => { const n = core.unit(f.at([x, 0, z])); return on(n, .4); };
  assert.equal(L.visible(eye, ground(0, -14), { ship }).reason, 'ship', 'ahead of the nose, through the empty hatch');
  assert.equal(L.visible(f.at([0, 1.6, 12]), ground(.3, -13), { ship }).reason, 'ship');
  assert.equal(L.shipBetween(f.at([0, 1.5, 12]), f.at([0, -1.5, 2]), ship), true, 'under the lowered ramp');
  assert.equal(L.shipBetween(f.at([4, 1.5, 6]), f.at([2, -.6, 6]), ship), false, 'the ground beside the ramp');
  assert.equal(L.shipBetween(eye, ground(14, 8), ship), false, 'beside');
  assert.equal(L.shipBetween(f.at([0, 1.6, -3]), ground(0, -14), ship), false, 'from the seat');
  assert.equal(L.shipBetween(eye, ground(0, -14), { ...ship, state: 'orbit' }), false, 'gone');
});

const camAt = (eye, target, extra) => { const forward = core.unit(sub(target, eye)), up = core.tangent(forward, core.unit(eye)); return { eye, forward, up, fov: 66, width: 390, height: 844, dt: DT, ...extra }; };
const itemsFor = () => Landmarks.map(a => ({ id: a.id, text: a.name, anchor: on(a.n, 1.5), width: 90, height: 24 }));

test('no flicker: 1 cm of eye jitter for 600 frames changes no label, at 200 places on the edge of hiding', () => {
  const random = core.stream(2, 'jitter'); let places = 0, flips = 0, tries = 0;
  while (places < 200 && tries++ < 40000) {
    const n = core.fromLatLon(random() * 60 - 10, random() * 60 - 25), m = core.arc(n, core.turnHeading(n, core.tangent(n, [0, 1, 0]), random() * 7), (8 + random() * 60) / R);
    const eye = on(n, 1.62), target = on(m, 1.5), L0 = labels();
    if (L0.groundBetween(eye, target, .02) === L0.groundBetween(eye, target, .25)) continue; /* keep only grazing lines */
    places++;
    const L = labels(); let was = null, changes = 0;
    for (let i = 0; i < 600; i++) {
      const e = eye.map(x => x + (random() - .5) * .02);
      const r = L.layout([{ id: 'x', anchor: target, tracked: true }], camAt(e, target))[0];
      if (was !== null && r.shown !== was) changes++; was = r.shown;
    }
    flips = Math.max(flips, changes);
  }
  assert.ok(places > 50, String(places)); assert.ok(flips <= 1, 'most changes at one place: ' + flips);
  console.log('     ' + places + ' grazing places, most changes at any: ' + flips);
});

test('budget: at most 6 sight lines a frame, the tracked one every frame, and all are answered within a few frames', () => {
  const L = labels(), eye = on(B, 1.62), list = [];
  for (let i = 0; i < 30; i++) list.push({ id: 'p' + i, text: 'Pin ' + i, anchor: on(core.arc(B, core.turnHeading(B, core.tangent(B, [0, 1, 0]), (i - 15) * .02), (10 + i) / R), 1), tracked: i === 29 });
  const view = camAt(eye, list[15].anchor); let out;
  for (let f = 0; f < 12; f++) { out = L.layout(list, view); assert.ok(L.stats().marched <= 6, String(L.stats().marched)); }
  assert.ok(!out.some(r => r.reason === 'pending'), out.map(r => r.reason).join());
});

test('hidden by ground: no label, an edge marker only for the tracked pin, and words for both', () => {
  const L = labels(), { eye } = eyeAtLanding(), far = itemsFor().filter(i => overlapOf(eye, i.anchor) > .5 && dist(eye, i.anchor) < 2 * R)[0];
  assert.ok(far, 'something is hidden from the landing site');
  const view = camAt(eye, far.anchor);
  const plain = L.layout([{ ...far, far: null }], view)[0]; assert.equal(plain.reason, 'ground'); assert.equal(plain.alpha, 0); assert.equal(plain.edge, null);
  L.reset(); const r = L.layout([{ ...far, tracked: true }], view)[0]; assert.equal(r.shown, false); assert.ok(r.edge);
  assert.ok(r.edge.x >= 0 && r.edge.x <= 390 && r.edge.y >= 0 && r.edge.y <= 844);
  assert.match(L.describe([r])[0], new RegExp('^' + far.text + ', \\d+ m, hidden by ground, to the (left|right|top|bottom)\\.$'));
});

test('crowded labels are kept 4 px apart or left out, and the choice does not change from frame to frame', () => {
  const L = labels(), eye = on(B, 1.62), target = on(core.arc(B, core.tangent(B, [1, 0, 0]), 12 / R), 3);
  const list = [0, 1, 2, 3, 4].map(i => ({ id: 'q' + i, anchor: target.map((x, k) => x + (k === 1 ? i * .05 : 0)), width: 100, height: 24 }));
  let a, b; for (let f = 0; f < 30; f++) { b = a; a = L.layout(list, camAt(eye, target)); }
  const shown = a.filter(r => r.shown); assert.ok(shown.length >= 1 && shown.length < 5);
  for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) assert.ok(Math.abs(shown[i].x - shown[j].x) >= 104 || Math.abs(shown[i].y + shown[i].dy - shown[j].y - shown[j].dy) >= 28);
  assert.deepEqual(a.map(r => [r.shown, r.dy]), b.map(r => [r.shown, r.dy]));
});

/* ---- cost, printed, not asserted ---- */
{
  const L = labels(), { eye, ship } = eyeAtLanding(), random = core.stream(3, 'cost');
  for (const n of [6, 16, 30]) {
    const list = [], north = core.tangent(B, [0, 1, 0]); for (let i = 0; i < n; i++) list.push({ id: 'c' + i, anchor: on(core.arc(B, core.turnHeading(B, north, (random() - .5) * .4), (8 + random() * 75) / R), 1.5) });
    for (const budget of [6, 99]) {
      const M = Labels.create({ core, world, options: { budget } }), view = camAt(eye, on(core.arc(B, north, 40 / R), 1.5), { ship, width: 1280, height: 900 });
      for (let i = 0; i < 300; i++) M.layout(list, view);
      const t = performance.now(); for (let i = 0; i < 2000; i++) M.layout(list, view);
      console.log('     layout ' + n + ' labels in view, budget ' + budget + ': ' + ((performance.now() - t) / 2).toFixed(0) + ' µs a frame, ' + M.stats().marched + ' marched');
    }
  }
  const c = cam(), s = at(B, 0), ship2 = shipOf(s, 'landed');
  for (let i = 0; i < 500; i++) c.pose({ state: s, scene: 'bridge', ship: ship2, pitch: 0, dt: DT });
  const t = performance.now(); for (let i = 0; i < 2000; i++) c.pose({ state: s, scene: 'bridge', ship: ship2, pitch: 0, dt: DT });
  console.log('     camera pose, landed bridge: ' + ((performance.now() - t) / 2).toFixed(1) + ' µs a frame');
}
console.log('PASS: ' + count + ' genesis look camera tests.');
