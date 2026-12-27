/* The story's travel limit and the fall key agree (CX-07 finding 3): before a landing site is chosen nothing takes the
   ship below orbit, free exploration still does, and a save already left low in orbit is brought back up.
   Usage: node qa/genesis-travel-guard.test.js */
const path = require('node:path'), assert = require('node:assert/strict');
const game = path.join(__dirname, '../game/genesis'), Session = require(game + '/host/session.js'), Input = require(game + '/host/input.js'), core = require(game + '/core'), X = require(game + '/expedition');
const { Machine } = X, DT = 1 / 60, EXIT = core.FLIGHT.orbitExit, WHY = /choose a landing site first/;
let count = 0;
const test = (name, fn) => { fn(); count++; console.log('ok   ' + name); };
const disk = (map = new Map()) => ({ map, getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => { map.set(k, String(v)); }, removeItem: k => { map.delete(k); } });
function open(storage, more) {
  const events = [], s = Session.create({ core, storage: storage || disk(), expedition: X, missionSeed: 847291, onEvent: (n, d) => events.push([n, d]), ...more });
  s.begun = s.start(); assert.equal(s.begun.ok, true, s.begun.reason); s.events = events; return s;
}
const refusals = s => s.events.filter(([n, d]) => n === 'action' && d.result && !d.result.ok && WHY.test(d.result.reason)).length;
/* Runs for some seconds and returns the lowest elevation on the way. */
function run(s, sec, dt = DT) { let low = Infinity; for (let i = 0; i < Math.round(sec / dt); i++) { s.tick(dt); low = Math.min(low, s.place().elevation); } return low; }
function until(s, done, limit, what) { for (let i = 0; !done(); i++) { assert.ok(i * DT < limit, 'not done in ' + limit + ' s: ' + what); s.tick(DT); } }
const orbit = (storage, more) => { const s = open(storage, more); assert.equal(s.go('orbit').ok, true); return s; };
const atLanding = s => { s.mission().beat = 'landing'; s.mission().branch.site = 'basin'; }; /* the guard reads the beat only */
function target(extra) { const on = {}; return Object.assign({ addEventListener: (n, f) => (on[n] = on[n] || []).push(f), removeEventListener() {}, fire: (n, e) => (on[n] || []).forEach(f => f(Object.assign({ preventDefault() {} }, e))) }, extra); }
function device(win) { const w = target({ innerWidth: 400, matchMedia: () => ({ matches: false }), ...win }); return { win: w, input: Input.create({ window: w, document: target({ hidden: false }), surface: target({ getBoundingClientRect: () => ({ left: 0, width: 400 }), setPointerCapture() {} }) }) }; }
/* A real save, put low in orbit the way the old fall key left it. */
function lowSave(more) {
  const d = disk(), s = orbit(d); if (more) more(s); s.state().altitude = 5; s.act('pin'); assert.equal(s.save('test').ok, true);
  assert.equal(s.scenes.scene(), 'orbit'); assert.ok(s.place().altitude < 6); return d;
}

test('story: 12 s of the fall key stays in orbit, above the limit, and is refused once', () => {
  for (const dt of [DT, 1 / 30, .25]) {
    const s = orbit(); assert.equal(s.go('descent').ok, false); const before = refusals(s); assert.equal(before, 1);
    s.input.pulse('fall', 12); const low = run(s, 12, dt);
    assert.ok(low >= EXIT, 'lowest ' + low + ' at dt ' + dt); assert.equal(s.scenes.scene(), 'orbit'); assert.equal(refusals(s) - before, 1);
    run(s, 2, dt); assert.ok(s.place().elevation >= EXIT);
    s.input.pulse('fall', 1); run(s, 1, dt); assert.equal(refusals(s) - before, 2, 'a new press is answered again');
    const h = s.place().elevation; run(s, .5, dt); s.input.pulse('rise', 1); run(s, 1, dt); assert.ok(s.place().elevation > h + 5, 'climbing still works');
  }
});
test('story: falling while moving at full speed right round the planet stays above the limit', () => {
  const s = orbit(); s.input.pulse('fall', 60); s.input.pulse('moveForward', 60); s.input.pulse('run', 60);
  const low = run(s, 60); assert.ok(low >= EXIT, 'lowest ' + low); assert.equal(s.scenes.scene(), 'orbit'); assert.equal(refusals(s), 1);
});
test('the F key, a remapped fall key and gamepad button 4 meet the same limit', () => {
  const buttons = Array.from({ length: 16 }, () => ({ pressed: false })), g = { mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons };
  const ways = { F: [device(), p => p.win.fire('keydown', { code: 'KeyF' })], remapped: [device(), p => { assert.equal(p.input.rebind('fall', 'KeyZ').ok, true); p.win.fire('keydown', { code: 'KeyZ' }); }], pad: [device({ navigator: { getGamepads: () => [g] } }), () => { buttons[4].pressed = true; }] };
  for (const name of Object.keys(ways)) {
    const [p, press] = ways[name], s = orbit(null, { input: p.input }), h = s.place().elevation; press(p); const low = run(s, 12);
    assert.ok(low < h - 30, name + ' did reach the ship: ' + low); assert.ok(low >= EXIT, name + ' ' + low); assert.equal(s.scenes.scene(), 'orbit'); assert.equal(refusals(s), 1, name);
  }
});
test('free exploration: the fall key goes down and the scene says Descent', () => {
  const s = orbit(); s.freeFlight(true); s.input.pulse('fall', 12); run(s, 12);
  assert.equal(s.scenes.scene(), 'descent'); assert.ok(s.place().altitude < 10); assert.equal(refusals(s), 0);
});
test('exploration switched off in the air: the descent may go on, go around or climb out, but no new one starts', () => {
  const d = disk(), s = orbit(d); s.freeFlight(true); assert.equal(s.go('descent').ok, true); until(s, () => !s.goal(), 90, 'approach'); s.freeFlight(false);
  const h = s.place().altitude; s.input.pulse('fall', 1); run(s, 1); assert.equal(s.scenes.scene(), 'descent'); assert.ok(s.place().altitude < h - 5, 'still steers down'); assert.equal(refusals(s), 0);
  s.save('test'); const again = open(d); assert.equal(again.scenes.scene(), 'descent', 'a descent in progress reopens as it was'); assert.equal(again.begun.raised, false); assert.ok(Math.abs(again.place().altitude - s.place().altitude) < .01);
  assert.equal(s.around().ok, true); assert.equal(s.scenes.scene(), 'ascent'); until(s, () => !s.goal(), 60, 'go around');
  assert.equal(s.go('descent').ok, false); const at = s.place().elevation, n = refusals(s); s.input.pulse('fall', 5); const low = run(s, 5);
  assert.equal(s.scenes.scene(), 'ascent'); assert.ok(low > at - 1, 'holds its height'); assert.equal(refusals(s) - n, 1);
  assert.equal(s.climb().ok, true); until(s, () => s.scenes.scene() === 'orbit' && !s.goal(), 90, 'climb to orbit'); assert.ok(s.place().elevation > 350);
});
test('exploration switched off in the air: the landing can be finished', () => {
  const s = orbit(); s.freeFlight(true); s.go('descent'); until(s, () => !s.goal(), 90, 'approach'); s.freeFlight(false);
  until(s, () => s.landing() && s.landing().ok, 20, 'a landing check'); assert.equal(s.land().ok, true); until(s, () => s.scenes.scene() === 'bridge', 60, 'touchdown'); assert.equal(s.ship().state, 'landed');
  assert.equal(s.go('ascent').ok, true); assert.equal(s.climb().ok, true); until(s, () => s.scenes.scene() === 'orbit', 90, 'back to orbit');
});
test('a save left low in orbit reopens in orbit height over the same place, with everything else kept', () => {
  const d = lowSave(), text = JSON.stringify([...d.map]), s = open(d); assert.equal(s.begun.resumed, true); assert.equal(s.begun.raised, true);
  assert.equal(JSON.stringify([...d.map]), text, 'opening alone writes nothing');
  assert.equal(s.scenes.scene(), 'orbit'); assert.ok(Math.abs(s.place().elevation - 360) < .01); assert.equal(s.markers().length, 1); assert.ok(core.angle(s.markers()[0].n, s.state().n) < 1e-6);
  assert.ok(run(s, 3) > 350); s.input.pulse('fall', 12); assert.ok(run(s, 12) >= EXIT); s.save('test'); const t = open(d); assert.equal(t.begun.raised, false); assert.ok(t.place().elevation >= EXIT);
});
test('the same save made from the bridge is raised too; with the way down open it becomes a descent', () => {
  const d = disk(); let s = orbit(d); s.state().altitude = 5; assert.equal(s.go('bridge').ok, true); s.save('test'); s = open(d); assert.equal(s.scenes.scene(), 'bridge'); assert.ok(s.place().elevation > 350); assert.equal(s.go('orbit').ok, true);
  s = open(lowSave(x => x.freeFlight(true))); assert.equal(s.begun.raised, false); run(s, .1); assert.equal(s.scenes.scene(), 'descent');
});
test('a ship found low in orbit during play climbs back by itself', () => {
  const s = orbit(); s.state().altitude = 20; run(s, 40); assert.equal(s.scenes.scene(), 'orbit'); assert.ok(s.place().elevation > 350);
});
test('with a site chosen: Start descent, the fall key, Go around, falling again and Climb work as before', () => {
  const s = orbit(); atLanding(s); s.input.pulse('fall', 5); run(s, 5); assert.equal(s.scenes.scene(), 'descent'); assert.ok(s.place().elevation < EXIT);
  assert.equal(s.around().ok, true); assert.equal(s.scenes.scene(), 'ascent'); run(s, 1); s.input.pulse('fall', .5); run(s, .5); assert.equal(s.scenes.scene(), 'descent', 'fall turns an ascent into a descent');
  assert.equal(s.climb().ok, true); until(s, () => s.scenes.scene() === 'orbit' && !s.goal(), 90, 'climb'); assert.equal(s.go('descent').ok, true); until(s, () => !s.goal(), 90, 'approach');
  until(s, () => s.landing() && s.landing().ok, 20, 'a landing check'); assert.equal(s.land().ok, true); until(s, () => s.scenes.scene() === 'bridge', 60, 'touchdown'); assert.equal(s.ship().state, 'landed'); assert.equal(refusals(s), 0);
});
console.log('PASS: ' + count + ' travel guard checks');
