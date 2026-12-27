/* CC-07: sample bottles and bench treatment at the station, and a second module that waits for clear ground.
   Node only; real core, real Three.js, the kit's own art. Usage: node qa/genesis-station-samples.test.js */
const path = require('node:path'), assert = require('node:assert/strict');
const game = path.join(__dirname, '../game'), art = path.join(game, 'genesis/art'); let n = 0; const ok = (name, f) => { f(); n++; console.log('ok   ' + name); };
const warn = console.warn; console.warn = () => {}; global.window = globalThis; global.self = globalThis;
const T = require(path.join(game, 'shell/vendor/three.min.js')); console.warn = warn;
['Packed', 'Nursery', 'NurseryFar', 'Bench', 'Specimen', 'Observatory', 'Greenhouse'].forEach(k => require(path.join(art, k + '.js')));
const Art = require(path.join(game, 'genesis/host/art.js')), Sites = require(path.join(game, 'genesis/host/sites.js')), core = require(path.join(game, 'genesis/core')), X = require(path.join(game, 'genesis/expedition'));
const Station = require(path.join(game, 'genesis/look/station.js')), world = core.createWorld(), F = Station.FRAMES;
const make = () => Station.create({ THREE: T, core, world, art: Art, sites: Sites, errors: [], habitat: X.Habitat });
const mission = (site, flags = {}, module = null) => { const m = X.Machine.create({ seed: 847291 }); m.branch.site = site; m.branch.module = module; Object.assign(m.flags, flags); return m; };
const visible = (s, name) => { const x = s.object.getObjectByName(name); for (let p = x; p; p = p.parent) if (!p.visible) return false; return !!x; };
const marks = s => ['clear', 'cloudy', 'treated'].filter(k => visible(s, 'sample:' + k));
const dir = (f, x, z) => core.unit(core.add(f.deck, core.add(core.mul(f.x, x), core.mul(f.z, z))));

for (const site of ['ridge', 'basin']) ok(site + ': bottles and the treatment tag are drawn and described for none, one, both, treated', () => {
  const s = make();
  const steps = [[[], [], [], /no sample bottles yet\.$/], [['cloudy'], [], ['cloudy'], /^On the bench: the cloudy bottle\.$/],
    [['cloudy', 'clear'], [], ['clear', 'cloudy'], /the clear bottle and the cloudy bottle\. Clear does not mean safe\.$/],
    [['cloudy', 'clear'], ['technician'], ['clear', 'cloudy', 'treated'], /Treated separately from collecting: the bench treatment is done/]];
  for (const [samples, story, drawn, words] of steps) {
    const m = mission(site, { shelter: true, samples, story }); s.setMission(m); assert.deepEqual(marks(s), drawn); assert.match(s.describeSamples(m), words); assert.doesNotMatch(s.describeSamples(m), /\bis safe\b|safe to/i);
  }
  assert.deepEqual(s.info().errors, []); s.setMission(mission(site, { shelter: true })); assert.deepEqual(marks(s), [], 'an earlier mission takes them away'); s.dispose();
});
ok('before the shelter is up the words say what is carried', () => {
  assert.equal(Station.describeSamples(null), 'The sample bench is not set up yet.');
  assert.match(Station.describeSamples(mission('basin', { samples: ['cloudy'] })), /You are carrying the cloudy bottle\./);
});

for (const [site, first] of [['ridge', 'observatory'], ['basin', 'greenhouse']]) {
  const other = first === 'observatory' ? 'greenhouse' : 'observatory', x = other === 'greenhouse' ? 3.5 : -3.5;
  const one = () => mission(site, { shelter: true }, first), two = () => mission(site, { shelter: true, grants: ['second-module'] }, first);
  ok(site + ': the awarded ' + other + ' waits while someone stands on its ground, then stays', () => {
    const s = make(), on = dir(F[site], x, 0), off = dir(F[site], 0, 6); s.setMission(one()); s.canBuild(null, on, null);
    s.setMission(two()); assert.deepEqual(s.info().modules, [first]); assert.equal(s.obstacles().length, 10); assert.match(s.waiting(), new RegExp('The ' + other + ' is waiting\\. Step off'));
    const c = s.canBuild(other, on, null); assert.equal(c.code, 'stand-clear'); assert.ok(c.standAt); assert.equal(s.setMission(two()), false, 'still standing there');
    s.canBuild(null, off, null); assert.equal(s.setMission(two()), true); assert.deepEqual(s.info().modules, [first, other]); assert.equal(s.waiting(), null); assert.equal(s.obstacles().length, 12);
    s.canBuild(null, on, null); s.setMission(two()); assert.equal(s.info().modules.length, 2, 'once placed it is not taken down'); s.dispose();
  });
}
/* Real host session: the award arrives while the ship or the walker is on the ground it needs. */
const Session = require(path.join(game, 'genesis/host/session.js'));
ok('the host session reports the walker and the ship, so the wait follows real movement', () => {
  const map = new Map(), storage = { getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => { map.set(k, String(v)); }, removeItem: k => { map.delete(k); } };
  const s = Session.create({ core, storage, expedition: X, missionSeed: 847291 }); assert.equal(s.start().ok, true);
  const seen = []; s.setBuildGuard((m, at, ship) => { seen.push([m, at, ship]); return { ok: true }; }); s.tick(1 / 60); s.missionAct({ op: 'breaker.on' });
  assert.ok(seen.length >= 1); assert.equal(seen[0][0], null); assert.ok(seen[0][2], 'the ship is reported');
});
ok('the ship parked on its ground holds the second module; moving it releases', () => {
  /* The landing rule's terrain checks pass first, so ask it where a ship on this ground counts. */
  let found = null;
  for (const site of ['ridge', 'basin']) for (const [first, other, x] of [['observatory', 'greenhouse', 3.5], ['greenhouse', 'observatory', -3.5]]) {
    if (found) continue; const s = make(); s.setMission(mission(site, { shelter: true }, first));
    for (let dx = -12; dx <= 12 && !found; dx++) for (let dz = -12; dz <= 12 && !found; dz++) for (let turn = 0; turn < 8 && !found; turn++) {
      const at = dir(F[site], x + dx, dz), a = core.tangent(at, F[site].z), b = core.cross(at, a), q = turn * Math.PI / 4;
      const ship = { state: 'landed', n: at, h: core.tangent(at, core.add(core.mul(a, Math.cos(q)), core.mul(b, Math.sin(q)))) };
      if (s.canBuild(other, null, ship).code === 'ship') found = { s, site, first, other, ship };
    }
    if (!found) s.dispose();
  }
  assert.ok(found, 'no frame where the parked ship counts'); const { s, site, first, other, ship } = found, two = mission(site, { shelter: true, grants: ['second-module'] }, first);
  s.canBuild(null, null, ship); s.setMission(two); assert.deepEqual(s.info().modules, [first]); assert.match(s.waiting(), /Move the ship off its ground/);
  s.canBuild(null, null, { state: 'orbit', n: ship.n, h: ship.h }); s.setMission(two); assert.deepEqual(s.info().modules, [first, other]); s.dispose();
});
console.log('PASS: ' + n + ' station sample and second-module tests.');
