/* CC-06: the field station's rules in the real host session (deploy guard, step back, assisted travel, solid case).
   Helpers are the story test's own. Usage: node qa/genesis-station-host.test.js
   -- copied header: The First Expedition played through the host session on the real core, without a browser. The host supplies the
   truths (touchdown, arrival on foot, water underfoot, the dock, home); answers come from the worked solutions that the
   CC-05 evidence tests check independently. Usage: node qa/genesis-story.test.js */
const path = require('node:path'), assert = require('node:assert/strict');
const game = path.join(__dirname, '../game/genesis'), Session = require(game + '/host/session.js'), core = require(game + '/core'), X = require(game + '/expedition');
const { Machine, Cases, Ranks } = X, brief = require('./fixtures/genesis-expedition/brief.json');
let count = 0; const test = (name, fn) => { fn(); count++; console.log('ok   ' + name); };
function disk(map = new Map()) { const s = { map, puts: 0, getItem: k => map.has(k) ? map.get(k) : null, removeItem: k => { map.delete(k); }, setItem(k, v) { s.puts++; map.set(k, String(v)); } }; return s; }
const DT = 1 / 60, claim = (answer, ...evidence) => ({ answer, evidence });
function open(d, more) { const ev = [], s = Session.create({ core, storage: d, expedition: X, missionSeed: 847291, onEvent: (n, x) => ev.push([n, x]), ...more }); const r = s.start(); assert.equal(r.ok, true, r.reason); s.events = ev; return s; }
const run = (s, sec) => { for (let i = 0; i < Math.round(sec / DT); i++) s.tick(DT); };
const until = (s, done, limit, what) => { for (let i = 0; !done(); i++) { assert.ok(i * DT < limit, 'not done in ' + limit + ' s: ' + what); s.tick(DT); } };
const ok = (s, op, more) => { const r = s.missionAct({ op, ...more }); assert.equal(r.ok, true, op + ' refused: ' + r.reason); return r; };
const no = (s, op, more, code) => { const r = s.missionAct({ op, ...more }); assert.equal(r.ok, false, op); if (code) assert.equal(r.code, code, r.reason); return r; };
const solve = (s, topic) => { ok(s, 'case.open', { topic, story: true }); const m = s.mission(), w = Cases.TOPICS[topic].solve(Ranks._case(m.ranks, m.seed)); w.runs.forEach(setup => ok(s, 'case.run', { setup })); w.observed.forEach(id => ok(s, 'case.observe', { id })); return ok(s, 'case.submit', { answer: w.answer }); };
const place = (s, n) => { const st = s.state(); st.n = core.unit(n); st.h = core.tangent(st.n, st.h); st.mode = s.world.height(st.n) < s.world.seaLevel ? 'skim' : 'walk'; if (st.vel) st.vel = [0, 0, 0]; };
function aboard(s) {
  ok(s, 'breaker.on'); ok(s, 'power.apply', { on: ['telescope'] }); ok(s, 'power.apply', { on: ['droneBay', 'radio'] }); ok(s, 'stripe.choose', { stripe: 'teal' }); ok(s, 'beat.complete');
  ok(s, 'rescue.fire', { u: [1.5, 0] }); ok(s, 'rescue.fire', { u: [2, 0] }); ok(s, 'rescue.fire', { u: [1.5, 0.5] }); ok(s, 'rescue.fire', { u: brief.rescue.velocity }); ok(s, 'recorder.clip'); ok(s, 'beat.complete');
  ok(s, 'kite.recall'); ok(s, 'power.apply', { on: ['radio', 'telescope'] }); for (const record of ['dropout', 'ship', 'vale']) ok(s, 'sky.observe', { record }); ok(s, 'sky.silhouette', { k: 0.1 });
  ok(s, 'sky.explain', { claims: { gap: claim('sensor fault', 'dropout', 'vale'), dips: claim('something crosses the star', 'ship', 'vale'), 'half-radius': claim('a quarter of the missing light', 'silhouette') } });
  ok(s, 'sky.fit', { which: 'first', k: 0.2 }); ok(s, 'sky.fit', { which: 'second', k: 0.3 }); ok(s, 'sky.claim', { claim: s.mission().seed % 2 ? 'candidate' : 'need-more' }); ok(s, 'recon.pass'); ok(s, 'planet.name', { name: 'Pelara' }); ok(s, 'beat.complete');
}
/* A spot on foot inside the station circle. At the old B260 landing the survey pin is under the hull, so stand behind the ramp. */
const atStation = s => { const pin = Machine.STATIONS[s.mission().branch.site].n; return core.insideShip(s.world, s.ship(), pin) || core.angle(pin, s.ship().n) * 480 < 12 ? core.behindShip(s.world, s.ship(), 9).n : pin; };
function touchDown(s) {
  if (s.scenes.scene() === 'bridge') assert.equal(s.go('orbit').ok, true); assert.equal(s.go('descent').ok, true); until(s, () => !s.goal(), 90, 'descent');
  let k = 0; until(s, () => { const c = s.landing(); if (c && c.reason === 'height' && k++ % 30 === 0) s.input.pulse('fall', .5); return !c || c.reason !== 'height'; }, 120, 'coming down');
  const c = s.landing(); assert.ok(c && c.ok, c && c.text); assert.equal(s.land().ok, true); until(s, () => s.scenes.scene() === 'bridge', 60, 'touchdown');
}
function habitat(s, module, d, more) {
  ok(s, 'shelter.deploy'); place(s, Machine.COAST.n); assert.ok(s.world.height(s.state().n) < 0, 'the coast pickup is in the water');
  assert.equal(s.sample('clear').ok, true); assert.equal(s.sample('cloudy').ok, true); place(s, atStation(s));
  ok(s, 'bay.set', { key: 'water', value: 'filtered' }); ok(s, 'bay.run'); solve(s, 'observer'); solve(s, 'technician'); solve(s, 'investigator');
  s = reopen(s, d, more);
  ok(s, 'bay.set', { key: 'water', value: 'treated' }); ok(s, 'bay.run'); ok(s, 'hose.set', { connected: true }); for (const span of ['day', 'night', 'full', 'scale']) ok(s, 'air.observe', { span });
  ok(s, 'air.explain', { claims: { respires: claim('day and night', 'night', 'full'), viable: claim('a full day and night', 'full'), crew: claim('no', 'scale') } }); ok(s, 'bay.run'); ok(s, 'bay.inspect'); ok(s, 'module.choose', { module }); ok(s, 'beat.complete');
  return s;
}
function signal(s, module) { ok(s, 'signal.isolate', { method: module === 'observatory' ? 'direction' : 'reference' }); ok(s, 'signal.archive'); ok(s, 'signal.reply', { slot: brief.signal.replySlot }); ok(s, 'signal.test', { pattern: [1, 0, 1, 1] }); ok(s, 'arrival.check'); ok(s, 'beat.complete'); }
/* Close this session and open the stored expedition again: nothing may be lost or repeated. */
function reopen(s, d, more) { const before = JSON.stringify(s.mission()), at = s.state().n.slice(), scene = s.scenes.scene(); s.pause('test'); assert.ok(s.save('pause').ok); const t = open(d, more); assert.equal(t.start && JSON.stringify(t.mission()), before); assert.equal(t.scenes.scene(), scene); assert.ok(core.angle(t.state().n, at) * 480 < 1e-6, 'moved ' + core.angle(t.state().n, at) * 480 + ' m on reopening in ' + scene + ', mode ' + t.state().mode); t.resume(); return t; }


global.window = global; require(game + '/host/sites.js'); require(game + '/look/station.js');
const Sites = globalThis.GenesisHost.Sites, Station = globalThis.GenesisLook.station;
function wire(s) { const errors = [], st = Station.create({ core, world: s.world, sites: Sites, errors, habitat: X.Habitat }); s.setDeployGuard((n, ship) => st.canDeploy(n, ship)); s.setBuildGuard((m, n, ship) => st.canBuild(m, n, ship)); const sync = () => { if (st.setMission(s.mission())) s.setWalls(st.obstacles()); }; sync(); return { st, sync, errors }; }
function toSite(site) { const d = disk(), s = open(d); aboard(s); ok(s, 'site.choose', { site }); ok(s, 'beat.complete'); touchDown(s); ok(s, 'beat.complete'); const w = wire(s); assert.equal(s.go('surface').ok, true); return { s, d, ...w }; }

for (const site of ['basin', 'ridge']) test(site + ': the shelter is refused in front of or behind the case, a step back is offered, and then it unfolds', () => {
  const { s, st, sync } = toSite(site);
  const parked = st.canDeploy(null, s.ship()); assert.notEqual(parked.code, 'ship', 'the story landing leaves the station ground free: ' + parked.reason);
  place(s, Machine.STATIONS[site].n); run(s, 1.2); assert.equal(s.mission().flags.arrived, 'travelled'); sync();
  const latch = st.approach(); place(s, latch.n); const c = s.deployCheck(); assert.equal(c.ok, false); assert.equal(c.code, 'step-back'); assert.match(c.reason, /\d\.\d m more/); assert.doesNotMatch(c.reason, / 0\.0 m/);
  const before = JSON.stringify(s.mission()), r = s.missionAct({ op: 'shelter.deploy' }); assert.equal(r.ok, false); assert.equal(r.code, 'step-back'); assert.equal(JSON.stringify(s.mission()), before, 'a refusal changes nothing');
  const at = s.state().n.slice(), b = s.stepBack(); assert.equal(b.ok, true, b.reason); const moved = core.angle(at, s.state().n) * (480 + s.world.height(at)); assert.ok(moved > 2.2 && moved < 2.35, 'stepped ' + moved.toFixed(2) + ' m');
  assert.equal(s.deployCheck().ok, true); assert.equal(s.stepBack().ok, false, 'nothing to do when already clear');
  assert.ok(core.dot(s.state().h, core.tangent(s.state().n, core.mad(latch.n, s.state().n, -1))) > 0, 'facing the case');
  ok(s, 'shelter.deploy'); sync(); assert.equal(st.info().state, 'nursery'); assert.equal(s.deployCheck().code, 'built');
});

test('the packed case is solid: walking at it stops at 1.04 m, and walking away from inside is allowed', () => {
  const { s, st, sync } = toSite('ridge'); place(s, Machine.STATIONS.ridge.n); run(s, 1.2); sync();
  const c = st.obstacles()[0]; assert.equal(c.radius, 1.04); const start = st.canDeploy(null).standAt; place(s, start.n); s.state().h = start.h.slice();
  assert.equal(s.input.pulse('moveForward', 8), true); run(s, 8);
  const d = core.angle(s.state().n, c.n) * (480 + s.world.height(c.n)); assert.ok(d >= 1.03 && d < 1.1, 'stopped ' + d.toFixed(2) + ' m from the case');
});

test('assisted travel on foot takes the walker to the clear spot in front of the case; aboard it moves nobody', () => {
  const { s, st, sync } = toSite('ridge'); run(s, 1.2); assert.equal(s.mission().flags.arrived, null);
  const far = core.angle(s.state().n, st.canDeploy(null).standAt.n) * 480; assert.ok(far > 15);
  ok(s, 'station.skip'); sync(); assert.equal(s.mission().flags.arrived, 'skipped'); assert.ok(core.angle(s.state().n, st.canDeploy(null).standAt.n) * 480 < .01); assert.equal(s.deployCheck().ok, true); ok(s, 'shelter.deploy');
  const t = toSite('ridge'); assert.equal(t.s.go('bridge').ok, true); const at = t.s.state().n.slice(); ok(t.s, 'station.skip'); assert.ok(core.angle(at, t.s.state().n) < 1e-9); ok(t.s, 'shelter.deploy');
});

/* CX station-cases-11: both found by Codex with public host inputs. */
const local = (s, site, x, z) => { const f = Station.FRAMES[site]; return core.unit(core.mad(core.mad(f.deck, f.x, x), f.z, z)); };
function toModuleStep(site) {
  const t = toSite(site), { s, sync } = t; ok(s, 'station.skip'); sync(); ok(s, 'shelter.deploy'); sync(); const home = s.state().n.slice();
  place(s, Machine.COAST.n); assert.equal(s.sample('clear').ok, true); assert.equal(s.sample('cloudy').ok, true); place(s, home);
  ok(s, 'bay.set', { key: 'water', value: 'filtered' }); ok(s, 'bay.run'); solve(s, 'observer'); solve(s, 'technician'); solve(s, 'investigator');
  ok(s, 'bay.set', { key: 'water', value: 'treated' }); ok(s, 'bay.run'); ok(s, 'hose.set', { connected: true }); for (const span of ['day', 'night', 'full', 'scale']) ok(s, 'air.observe', { span });
  ok(s, 'air.explain', { claims: { respires: claim('day and night', 'night', 'full'), viable: claim('a full day and night', 'full'), crew: claim('no', 'scale') } }); ok(s, 'bay.run'); ok(s, 'bay.inspect'); sync(); return t;
}
const insideAny = (s, st) => st.obstacles().filter(c => core.angle(s.state().n, c.n) * (480 + s.world.height(c.n)) < c.radius - .02).length;
for (const [site, module, x] of [['ridge', 'greenhouse', 3.5], ['basin', 'observatory', -3.5]]) test(site + ': a module does not unfold around someone standing on its ground; a step clear is offered', () => {
  const { s, st, sync } = toModuleStep(site), other = module === 'greenhouse' ? 'observatory' : 'greenhouse';
  place(s, local(s, site, x, 0)); const c = s.buildCheck(module); assert.equal(c.ok, false); assert.equal(c.code, 'stand-clear'); assert.match(c.reason, new RegExp('where the ' + module + ' unfolds')); assert.equal(s.buildCheck(other).ok, true); assert.equal(s.buildCheck().code, 'stand-clear');
  const before = JSON.stringify(s.mission()); no(s, 'module.choose', { module }, 'stand-clear'); assert.equal(JSON.stringify(s.mission()), before, 'a refusal changes nothing');
  assert.equal(s.stepBack(true).ok, true); assert.equal(s.buildCheck().ok, true); assert.equal(s.stepBack(true).ok, false, 'nothing to do when clear');
  ok(s, 'module.choose', { module }); sync(); assert.deepEqual(st.info().modules, [module]); assert.equal(insideAny(s, st), 0, 'nobody is inside the new module');
  assert.equal(s.buildCheck(module).ok, true, 'a built module asks for nothing');
});
test('the module rule leaves the story landing alone and ignores names it does not know', () => {
  /* A ship counts as parked on the ground only where the landing rule's terrain checks pass first, as for any landed ship. */
  const { s, st } = toModuleStep('ridge'), at = local(s, 'ridge', 3.5, 0);
  assert.equal(st.canBuild('greenhouse', null, s.ship()).ok, true); assert.equal(st.canBuild('nonsense', at).ok, true); assert.equal(st.canBuild('greenhouse', at).code, 'stand-clear');
});
test('Track ship and Forward lead round the built station instead of into its corner', () => {
  const { s, st, sync } = toModuleStep('ridge'); ok(s, 'module.choose', { module: 'greenhouse' }); sync();
  place(s, local(s, 'ridge', 2.475, 1.839)); const g0 = s.guide(); assert.equal(g0.detour, true); assert.match(g0.text, /round the station: /);
  let tries = 0; for (; tries < 25 && !s.canBoard(); tries++) { assert.equal(s.track().ok, true); run(s, 1.5); s.input.pulse('moveForward', 2.5); run(s, 2.6); }
  assert.ok(s.canBoard(), 'not at the ramp after ' + tries + ' tries: ' + s.guide().text); assert.ok(tries < 25);
  const open = toSite('ridge'); assert.equal(open.s.guide().detour, false, 'no detour where nothing stands in the way');
});
test('the way to the clear spot is given in metres and a turn', () => {
  const { s, st, sync } = toSite('basin'); place(s, Machine.STATIONS.basin.n); run(s, 1.2); sync();
  const c = s.deployCheck(), w = s.wayTo(c.standAt.n); assert.match(w.text, /^\d+ m, (straight ahead|turn (left|right) \d+°)$/); assert.ok(w.distance > 3 && w.distance < 60, w.text);
  assert.equal(s.wayTo(null), null); s.pause('test'); assert.match(s.wayTo(c.standAt.n).text, /m, /, 'still readable in Pause');
});
console.log('PASS: ' + count + ' station host tests.');
