/* Genesis look: the field station. Node only, no pixels. Real core, real Three.js, the kit's own art files.
   Observatory and Greenhouse are not in the first-playable kit: when game/genesis/art has no file for them, plain named
   groups stand in here. GENESIS_MODULE_ART=<folder> loads them from elsewhere. Usage: node qa/genesis-look-station.test.js */
const path = require('node:path'), fs = require('node:fs'), crypto = require('node:crypto'), assert = require('node:assert/strict');
const game = path.join(__dirname, '../game'), art = path.join(game, 'genesis/art'); let n = 0; const ok = (name, f) => { f(); n++; console.log('ok   ' + name); };
const warn = console.warn; console.warn = () => {}; global.window = globalThis; global.self = globalThis;
const T = require(path.join(game, 'shell/vendor/three.min.js')); console.warn = warn;
const HASH = { Packed: '4e345dc2c52dc4f6b46fb8b9b8f5240486c71f4009bda95bd34c3fa0a0c3a864', Nursery: '23d48912d0c830d7b47a977d136720dcbe9a661fca7461f0923549d334b356cf', NurseryFar: '350db7495f598e5bb19cbc131246a18948066b369d3aeff48d661bceb8c99072', Bench: '4cad8680b9af1d7cf75605eac92890a47bd030113b0597e53e2036ea4e1bf5ea', Specimen: '5a4c7e7d83e176e5dd5b14d0cea6e454ee4b9c1bd10516f408c9c7cb7fa179bf' };
Object.keys(HASH).forEach(k => require(path.join(art, k + '.js')));
const real = ['Observatory', 'Greenhouse'].filter(k => { const f = [process.env.GENESIS_MODULE_ART, art].filter(Boolean).map(d => path.join(d, k + '.js')).find(p => fs.existsSync(p)); if (f) require(f); return !!f; });
const Art = require(path.join(game, 'genesis/host/art.js')), Sites = require(path.join(game, 'genesis/host/sites.js')), core = require(path.join(game, 'genesis/core')), X = require(path.join(game, 'genesis/expedition'));
const Station = require(path.join(game, 'genesis/look/station.js')), world = core.createWorld(), { Machine, Habitat } = X;
let live = 0;
const Kit = { build(t, key, errors) {
  if (/^(Observatory|Greenhouse)$/.test(key) && !real.includes(key)) { const g = new T.Group(); ['_outerF', '_outerA'].forEach(s => { const c = new T.Group(); c.name = key + s; g.add(c); }); const c = new T.Group(); c.name = 'isolatedSensor'; c.visible = false; g.add(c); live++; return { object: g, named: q => g.getObjectByName(q), dispose() { live--; } }; }
  const b = Art.build(t, key, errors); if (!b) return b; live++; const d = b.dispose; b.dispose = () => { live--; d(); }; return b; } };
const make = more => Station.create({ THREE: T, core, world, art: Kit, sites: Sites, errors: [], habitat: Habitat, ...more });
const mission = (site, flags = {}, module = null, more = {}) => { const m = Machine.create({ seed: 847291 }); m.branch.site = site; m.branch.module = module; Object.assign(m.flags, flags); Object.assign(m.sims.bay, more); return m; };
const F = Station.FRAMES, dir = (f, x, z) => { let a = x, b = z, q; for (let i = 0; i < 8; i++) { q = core.unit(core.add(f.deck, core.add(core.mul(f.x, a), core.mul(f.z, b)))); const d = core.mad(core.mul(q, 480 + world.height(q)), f.deck, -1); a += x - core.dot(d, f.x); b += z - core.dot(d, f.z); } return q; };
const visible = (s, name) => { const x = s.object.getObjectByName(name); for (let p = x; p; p = p.parent) if (!p.visible) return false; return !!x; };
const near = (a, b, e, what) => assert.ok(Math.abs(a - b) <= e, (what || '') + ' ' + a + ' is not ' + b);

ok('the copied art is the kit export, byte for byte', () => { for (const k in HASH) assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(art, k + '.js'))).digest('hex'), HASH[k], k); });
ok('frames are right-handed and unit; the poses of the case share their centre', () => {
  for (const k in F) { const f = F[k], c = core.cross(f.x, f.up); near(core.dot(c, f.z), 1, 1e-9, k); near(core.len(f.x), 1, 1e-9); near(core.angle(core.unit(f.deck), core.unit(Sites.packed.find(p => p.id === f.id).origin)) * 480, 0, .001, k); } });
ok('mission null, an empty mission and no chosen site show both cases, as today', () => {
  const s = make(); assert.deepEqual(s.info().shown, ['Packed:R', 'Packed:B']); for (const m of [{}, mission(null)]) { s.setMission(m); assert.equal(s.info().state, 'open'); assert.equal(s.info().shown.length, 2); }
  assert.deepEqual(s.obstacles().map(q => q.id), ['case:B', 'case:R']); assert.equal(s.lookAt(), null); s.dispose(); });
for (const site of ['ridge', 'basin']) for (const module of ['observatory', 'greenhouse']) ok('state table: ' + site + ' + ' + module, () => {
  const s = make(), id = F[site].id, other = module === 'observatory' ? 'greenhouse' : 'observatory', Name = q => q[0].toUpperCase() + q.slice(1), leaf = { shelter: true, hose: true, leaf: true }, bay = { connected: true, ran: true, water: 'treated', drain: 'open', lampHours: 8 };
  const checked = { checked: { site, water: 'treated', drain: 'open', connected: true, lampHours: 8 } };
  s.setMission(mission(site)); assert.deepEqual(s.info().shown, ['Packed:' + id]); assert.equal(s.info().state, 'packed'); assert.deepEqual(s.obstacles().map(q => q.id), ['case:' + id]); assert.equal(s.lookAt().id, 'latch');
  s.setMission(mission(site, { shelter: true })); assert.deepEqual(s.info().shown, ['Nursery:' + id, 'Bench']); assert.equal(s.lookAt().id, 'focus_return'); assert.equal(s.obstacles().length, 8);
  assert.ok(visible(s, 'returnLoose') && !visible(s, 'returnConnected') && !visible(s, 'plant_L') && !visible(s, 'tankLevel') && !visible(s, 'relayLive') && !visible(s, 'replySlot'));
  assert.equal(visible(s, 'RidgeBaffle'), site === 'ridge'); assert.equal(visible(s, 'BasinBaffle'), site === 'basin');
  s.setMission(mission(site, { shelter: true, hose: true }, null, { connected: true })); assert.ok(!visible(s, 'returnLoose') && visible(s, 'returnConnected')); assert.equal(s.lookAt().id, 'focus_trays');
  s.setMission(mission(site, leaf, null, { ...bay, ...checked })); assert.deepEqual(s.info().shown, ['Nursery:' + id, 'Bench', 'Specimen:leaf', 'Specimen:leaf']); assert.ok(visible(s, 'tankLevel'));
  const m = mission(site, leaf, module, { ...bay, ...checked }); s.setMission(m); assert.deepEqual(s.info().shown.slice(-1), [Name(module) + ':' + id]); assert.equal(s.info().state, 'expanded'); assert.equal(s.obstacles().length, 10); assert.equal(s.lookAt().id, module === 'observatory' ? 'focus_spectrum' : 'focus_control');
  assert.ok(!s.info().shown.some(q => q.startsWith(Name(other)))); assert.equal(visible(s, 'isolatedSensor'), false, 'the probe stays plugged in until it is isolated'); m.flags.isolated = true; s.setMission(m); assert.equal(visible(s, 'isolatedSensor'), module === 'greenhouse'); m.flags.isolated = false;
  m.flags.grants = ['second-module']; s.setMission(m); assert.equal(s.info().modules.length, 2); assert.equal(s.obstacles().length, 12);
  assert.ok(!s.info().shown.some(q => /^Packed/.test(q))); assert.ok(!s.info().errors.length, s.info().errors.join('; ')); s.dispose(); });
ok('the same mission again does nothing; a restored earlier mission goes back', () => {
  const s = make(), m = mission('basin', { shelter: true }); assert.equal(s.setMission(m), true); assert.equal(s.setMission(JSON.parse(JSON.stringify(m))), false); s.setMission(mission('ridge')); assert.deepEqual(s.info().shown, ['Packed:R']); s.setMission(null); assert.equal(s.info().shown.length, 2); s.dispose(); });
ok('plants follow the bay: a failing run is not drawn as a healthy leaf', () => {
  const s = make(), bay = { connected: true, ran: true, water: 'filtered', drain: 'open', lampHours: 0 }, r = Habitat.preview({ site: 'basin', water: 'filtered', drain: 'open', connected: true, lampHours: 0 });
  s.setMission(mission('basin', { shelter: true, hose: true }, null, bay)); assert.ok(s.info().shown.includes('Specimen:' + (r.appearance === 'wilted' ? 'wilt' : /^pale/.test(r.appearance) ? 'pale' : 'shoot')), r.appearance + ' ' + s.info().shown); assert.ok(!s.info().shown.includes('Specimen:leaf')); s.dispose(); });
ok('step back: 3.87 m no, 3.88 m and 5 m yes, on both sites', () => {
  const s = make({ THREE: null }); for (const k in F) { s.setMission(mission(k)); const at = z => s.canDeploy(dir(F[k], 0, z));
    assert.equal(at(3.87).ok, false); assert.equal(at(3.87).code, 'step-back'); assert.equal(at(3.88).ok, true); assert.equal(at(5).ok, true); assert.equal(at(1.73).code, 'step-back'); assert.equal(s.canDeploy(s.approach().n).ok, false); } });
ok('step back off the axis: beside, on the footprint, behind, and wide in front', () => {
  const s = make({ THREE: null }); for (const k in F) { s.setMission(mission(k)); const at = (x, z) => s.canDeploy(dir(F[k], x, z));
    assert.equal(at(3, 3.87).ok, false); assert.equal(at(3, 3.88).ok, true); assert.equal(at(-6, 4).ok, true); assert.equal(at(3, 0).code, 'footprint'); assert.equal(at(-4.8, -1).code, 'footprint'); assert.equal(at(0, -5).code, 'behind'); assert.equal(at(7, 1).code, 'behind');
    assert.equal(s.canDeploy(core.mul(F[k].up, -1)).code, 'far'); assert.equal(s.canDeploy([NaN, 0, 0]).code, 'invalid'); assert.equal(s.canDeploy(Machine.STATIONS[k].n).ok, k === 'ridge'); } });
ok('standAt always passes, faces the case, is dry and outside every circle with a body to spare', () => {
  const s = make({ THREE: null }); for (const k in F) { s.setMission(mission(k)); const a = s.canDeploy(Machine.STATIONS[k].n).standAt; assert.equal(s.canDeploy(a.n).ok, true); assert.ok(core.dot(a.h, F[k].z) < -.99); assert.ok(world.height(a.n) > 1);
    for (const z of [3.88, 4]) for (const q of s.obstacles('landing')) assert.ok(core.angle(dir(F[k], 0, z), q.n) * (480 + world.height(q.n)) > q.radius + .36, k + ' ' + q.id); } });
ok('standing places agree with the CX stage points to 2 mm', () => {
  const s = make({ THREE: null }), foot = { basin: [[21.58453103, 129.48427548, 468.29994576], [23.42850572, 128.29181825, 467.91289957]], ridge: [[99.20419643, 141.80498111, 479.40062155], [97.43718669, 140.7728055, 480.06003062]] };
  for (const k in F) { s.setMission(mission(k)); assert.equal(s.canDeploy(core.unit(foot[k][0])).ok, true); near(core.angle(core.unit(foot[k][0]), dir(F[k], 0, 3.88)) * 480, 0, .002); near(core.angle(core.unit(foot[k][1]), s.approach().n) * 480, 0, .002); } });
ok('no walker outside may deploy; a ship parked on the ground plan blocks; before a site and after deploy it says so', () => {
  const s = make({ THREE: null }); assert.equal(s.canDeploy(null).code, 'no-site'); s.setMission(mission('ridge')); assert.equal(s.canDeploy(null).ok, true);
  const f = F.ridge; let hit = 0; for (let d = 0; d < 360; d += 5) for (const z of [-9, 0, 9]) { const q = dir(f, 0, z), h = core.turnHeading(q, core.tangent(q, [0, 1, 0]), d * core.DEG); if (core.landingCheck(world, q, h).ok) { hit++; assert.equal(s.canDeploy(null, { n: q, h, state: 'landed' }).code, 'ship'); assert.equal(s.canDeploy(null, { n: q, h, state: 'orbit' }).ok, true); assert.equal(core.landingCheck(world, q, h, null, s.obstacles('landing')).reason, 'obstacle'); } }
  assert.ok(hit > 0, 'no landing pose tried'); s.setMission(mission('ridge', { shelter: true })); assert.equal(s.canDeploy(null).code, 'built'); });
ok('the known landings near both sites stay open with every circle in place', () => {
  const s = make({ THREE: null }); for (const [k, lat, lon, head] of [['basin', 15.390625, 5.015625, 260], ['basin', 13.26497117, 3.32232649, 185], ['ridge', 15.6953125, 13.8125, 93]]) { s.setMission(mission(k)); const q = core.fromLatLon(lat, lon), h = core.turnHeading(q, core.tangent(q, [0, 1, 0]), head * core.DEG), r = core.landingCheck(world, q, h, null, s.obstacles('landing')); assert.ok(r.ok, k + ' ' + head + ' ' + r.reason); assert.equal(s.canDeploy(null, { n: q, h, state: 'landed' }).ok, true); } });
ok('circles are sound and cover their ground plan; each is under 1.5 m', () => {
  const s = make({ THREE: null }); for (const k in F) { s.setMission(mission(k)); const list = s.obstacles('landing'); assert.equal(list.length, 12); assert.equal(new Set(list.map(q => q.id)).size, 12);
    list.forEach(q => { near(Math.hypot(...q.n), 1, 1e-9); assert.ok(q.radius > 0 && q.radius < 1.5); });
    for (const p of Object.values(Station.PLAN)) for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) { const d = dir(F[k], p[0] + (p[1] - p[0]) * i / 10, p[2] + (p[3] - p[2]) * j / 10); assert.ok(list.some(q => core.angle(d, q.n) * (480 + world.height(d)) <= q.radius + .01), k); }
    assert.equal(s.obstacles()[0].radius, 1.04); s.obstacles()[0].n[0] = 9; assert.ok(Math.abs(s.obstacles()[0].n[0]) < 1, 'a copy'); } });
ok('ground: every post, the deck, the ramp and the case meet world.height', () => {
  const s = make({ THREE: null }), g = s.info().ground; for (const k in F) { const q = g[k]; assert.ok(q.ok, q.why); q.posts.forEach((l, i) => near(l, F[k].posts[i][2], .02, k + ' post ' + i)); near(q.toe, F[k].toe, .02); assert.ok(q.deckClear > .2, 'deck ' + q.deckClear); assert.ok(q.toeGap[0] > -.03 && q.toeGap[1] < .03, 'toe ' + q.toeGap); assert.ok(q.caseGap[0] > 0 && q.caseGap[1] < .007, 'case ' + q.caseGap); }
  if (process.env.SHOW) console.log(JSON.stringify(g, null, 1)); });
ok('the drawn feet, ramp edge and focus points are where the numbers say', () => {
  const s = make(), v = new T.Vector3(); for (const k in F) for (const module of ['observatory', 'greenhouse']) { s.setMission(mission(k, { shelter: true, hose: true, leaf: true }, module, { connected: true })); s.object.updateMatrixWorld(true);
    for (const [name, down] of [['jack_LF', .5], ['jack_LA', .5], ['jack_RF', .5], ['jack_RA', .5]].concat(module === 'observatory' ? [['Observatory_outerF', .5], ['Observatory_outerA', .5]] : [['Greenhouse_outerF', .5], ['Greenhouse_outerA', .5]])) { v.set(0, -down, 0).applyMatrix4(s.object.getObjectByName(name).matrixWorld); if (/outer/.test(name) && !real.length) continue; const r = v.length(), h = world.height(core.unit(v.toArray())); near(r - 480 - h, 0, .004, k + ' ' + name); }
    v.set(0, -.4, 1.6).applyMatrix4(s.object.getObjectByName('ramp').matrixWorld); near(v.length() - 480 - world.height(core.unit(v.toArray())), 0, .004, 'ramp');
    s.setMission(mission(k, { shelter: true })); s.object.updateMatrixWorld(true); v.setFromMatrixPosition(s.object.getObjectByName('focus_return').matrixWorld); near(v.distanceTo(new T.Vector3(...s.lookAt().point)), 0, .002, 'focus'); }
  const aim = { basin: [24.51880128, 127.7704562, 468.26714867], ridge: [96.50880217, 140.32727746, 480.82850686] }; for (const k in F) { s.setMission(mission(k)); near(core.len(core.mad(s.lookAt().point, aim[k], -1)), 0, .001, 'latch'); } s.dispose(); });
ok('far off the nursery becomes one mesh with its real posts; back near everything returns', () => {
  const s = make(), up = F.basin.up, eye = d => core.mad(F.basin.deck, up, d), all = ['platform', 'jack_LF', 'ramp', 'returnLoose', 'FirstLeaf']; s.setMission(mission('basin', { shelter: true })); s.update(eye(20), 844, 66); assert.equal(s.info().far, false);
  s.update(eye(60), 844, 66); assert.equal(s.info().far, true); assert.ok(visible(s, 'distantSilhouette') && visible(s, 'jack_LF') && visible(s, 'ramp') && !visible(s, 'platform') && !visible(s, 'FirstLeaf')); s.update(eye(30), 844, 66); assert.equal(s.info().far, true, 'held between the limits');
  s.setMission(mission('basin', { shelter: true, hose: true }, null, { connected: true })); s.update(eye(60), 844, 66); s.update(eye(10), 844, 66); assert.equal(s.info().far, false); assert.ok(all.filter(q => q !== 'returnLoose').every(q => visible(s, q)) && visible(s, 'returnConnected') && !visible(s, 'returnLoose') && !visible(s, 'weatherStorm') && !visible(s, 'distantSilhouette')); s.dispose(); });
ok('missing art is left out with a reason, and the rules still answer', () => {
  const errors = [], s = make({ errors, art: { build: (t, k, e) => /Nursery|Observatory/.test(k) ? Art.build(t, 'Missing' + k, e) : Kit.build(t, k, e) } }); s.setMission(mission('ridge', { shelter: true, leaf: true }, 'observatory')); assert.deepEqual(s.info().shown, []); assert.equal(s.obstacles().length, 10); assert.equal(errors.length, 2, errors.join('; ')); s.dispose();
  const e2 = [], t = Station.create({ core, world, errors: e2 }); t.setMission(mission('basin')); assert.equal(t.object, null); assert.equal(t.canDeploy(dir(F.basin, 0, 5)).ok, true); assert.ok(e2.length >= 1); assert.equal(t.lookAt(), null); t.dispose();
  const e3 = [], u = make({ errors: e3, art: { build() { throw new Error('broken'); } } }); u.setMission(mission('basin', { shelter: true })); assert.ok(e3.some(q => /broken/.test(q))); u.dispose(); });
ok('ground that does not fit is reported and the station is not drawn there', () => {
  const errors = [], flat = core.createWorld({ flat: true }), s = make({ errors, world: flat }); s.setMission(mission('basin', { shelter: true })); assert.deepEqual(s.info().shown, []); assert.ok(errors.some(q => /basin/.test(q)), errors.join()); s.dispose(); });
ok('dispose frees every part once, detaches, and stays quiet afterwards', () => {
  const scene = new T.Scene(), start = live, s = make(); scene.add(s.object); s.setMission(mission('basin', { shelter: true, leaf: true }, 'greenhouse')); assert.ok(live > start); s.dispose(); s.dispose(); assert.equal(live, start); assert.equal(live, 0, 'every earlier test freed its parts'); assert.equal(scene.children.length, 0);
  assert.equal(s.setMission(mission('ridge')), false); assert.deepEqual(s.obstacles(), []); assert.equal(s.lookAt(), null); assert.equal(s.canDeploy(null).ok, false); s.update([0, 0, 500], 800, 66); assert.equal(s.info().disposed, true); });
console.log('PASS: ' + n + ' genesis station tests. Module art: ' + (real.length ? real.join(', ') : 'stand-ins (no file in game/genesis/art)') + '.');
