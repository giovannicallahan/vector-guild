/* CC-06: The First Expedition played through the host session on the real core, without a browser. The host supplies the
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

test('a new expedition starts aboard the Kestrel in space with a valid mission, and the planet is closed until a site is chosen', () => {
  const d = disk(), s = open(d); assert.equal(s.scenes.scene(), 'bridge'); assert.equal(s.ship().state, 'orbit'); assert.ok(s.place().elevation > 320, 'in orbit: ' + s.place().elevation);
  assert.equal(Machine.restore(JSON.parse(JSON.stringify(s.mission()))).ok, true); assert.deepEqual(s.objective().step, 'breaker');
  assert.equal(s.go('surface').ok, false); assert.equal(s.go('orbit').ok, true); const r = s.go('descent'); assert.equal(r.ok, false); assert.match(r.reason, /landing site/); assert.equal(s.go('dock').ok, false);
  assert.equal(d.puts > 0, true, 'travel was saved');
});
test('two expeditions get different mission seeds unless one is given', () => {
  const a = Session.create({ core, storage: disk(), expedition: X }), b = Session.create({ core, storage: disk(), expedition: X }); a.start(); b.start(); assert.notEqual(a.mission().seed, b.mission().seed); assert.ok(Number.isInteger(a.mission().seed));
});
for (const [site, module] of [['basin', 'observatory'], ['basin', 'greenhouse'], ['ridge', 'observatory'], ['ridge', 'greenhouse']]) {
  test('the whole story through the host: ' + site + ' with the ' + module + ', reopened from storage along the way', () => {
    const d = disk(); let s = open(d); aboard(s); s = reopen(s, d);
    ok(s, 'site.choose', { site }); ok(s, 'beat.complete'); assert.equal(s.mission().beat, 'landing');
    touchDown(s); assert.ok(s.mission().flags.landing, 'the touchdown was reported by the host'); assert.equal(s.mission().flags.landings, 1); assert.ok(s.mission().flags.grants.includes('station-kit'));
    s = reopen(s, d); assert.equal(s.mission().flags.landings, 1, 'a reopened parked ship is not a second landing'); ok(s, 'beat.complete');
    no(s, 'shelter.deploy', {}, 'not-yet'); assert.equal(s.go('surface').ok, true);
    if (site === 'basin') { run(s, 1.2); assert.equal(s.mission().flags.arrived, 'travelled', 'the ramp at B is inside the 15 m survey circle'); }
    else { run(s, 1.2); assert.equal(s.mission().flags.arrived, null, 'the ridge is far from this landing'); const far = s.route(); assert.ok(far.station > 15); place(s, Machine.STATIONS.ridge.n); run(s, 1.2); assert.equal(s.mission().flags.arrived, 'travelled'); }
    s = habitat(s, module, d); signal(s, module); assert.equal(s.mission().beat, 'dock');
    /* fly up and cross: the dock opens only now, and entering it is the crossing */
    place(s, core.behindShip(s.world, s.ship(), 8.2).n); { const b = s.go('bridge'); assert.equal(b.ok, true, b.reason); } assert.equal(s.go('ascent').ok, true); s.climb(); until(s, () => s.scenes.scene() === 'orbit', 120, 'climb to orbit');
    assert.equal(s.go('dock').ok, true); assert.equal(s.mission().flags.crossed, true); ok(s, 'dock.focus', { lamp: 'beacon' }); ok(s, 'dock.focus', { lamp: 'service' }); ok(s, 'dock.inspect'); ok(s, 'beat.complete');
    s = reopen(s, d); assert.equal(s.scenes.scene(), 'dock');
    /* home: not in the air, only on foot at the station after a landing */
    assert.equal(s.go('orbit').ok, true); run(s, 1); assert.equal(s.mission().flags.home, false);
    touchDown(s); assert.equal(s.go('surface').ok, true); place(s, atStation(s)); run(s, 1.2);
    assert.equal(s.mission().flags.home, true); assert.equal(s.mission().flags.careerExplorer, true); assert.equal(s.mission().flags.grants.filter(g => g === 'explorer').length, 1); ok(s, 'beat.complete'); assert.equal(s.mission().beat, 'open');
    assert.deepEqual(s.mission().branch, { site, module }); s = reopen(s, d); assert.equal(s.mission().beat, 'open');
  });
}
test('an expedition saved by the traversal preview (empty mission) starts the story where it stands; a damaged mission is refused untouched', () => {
  const d = disk(), plain = Session.create({ core, storage: d }); plain.start(); plain.go('surface'); plain.save('pause'); const at = plain.state().n.slice();
  const s = open(d); assert.equal(s.mission().beat, 'kestrel'); assert.ok(core.angle(s.state().n, at) < 1e-9); assert.equal(s.scenes.scene(), 'surface');
  const d2 = disk(), a = open(d2); ok(a, 'breaker.on'); a.save('pause'); for (const [k, v] of d2.map) if (/"mission"/.test(v)) d2.map.set(k, v); const raw = JSON.stringify([...d2.map]);
  const Checkpoint = require(game + '/host/checkpoint.js'), got = Checkpoint.unwrap(a.export()); assert.equal(got.ok, true);
  const rec = JSON.parse(JSON.stringify(got.record)); rec.mission.beat = 'nowhere'; const r = a.import(Checkpoint.wrap(rec));
  assert.equal(r.ok, false); assert.equal(r.code, 'mission-refused'); assert.equal(JSON.stringify([...d2.map]), raw, 'a refused import changes nothing');
  /* the same record put straight into storage is refused on opening, and left as it was */
  const d3 = disk(new Map(d2.map)); for (const [k, v] of d3.map) d3.map.set(k, v.split('\\"beat\\":\\"kestrel\\"').join('\\"beat\\":\\"nowhere\\"').split('"beat":"kestrel"').join('"beat":"nowhere"'));
  const before = JSON.stringify([...d3.map]), t = Session.create({ core, storage: d3, expedition: X }), out = t.start(); assert.equal(out.ok, false); assert.equal(JSON.stringify([...d3.map]), before);
});
test('free exploration lifts the travel limit, is saved, and leaves the story where it was', () => {
  const d = disk(); let s = open(d); s.go('orbit'); assert.equal(s.go('descent').ok, false); s.freeFlight(true); assert.equal(s.go('descent').ok, true); const m = JSON.stringify(s.mission());
  s.pause('t'); s.save('pause'); const t = open(d); assert.equal(t.isFreeFlight(), true); assert.equal(JSON.stringify(t.mission()), m); assert.equal(t.go('dock').ok, false, 'the dock still waits for contact');
});

/* ---- the same story using only what the mission panel offers: every step must have a button path ---- */
const Story = require(game + '/host/story.js');
function panel(s) {
  const ui = {}, P = { ui, said: '' };
  const ctx = () => ({ mission: s.mission(), Machine, ui, scene: s.scenes.scene(), route: s.route(), wet: s.world.height(s.state().n) < s.world.seaLevel, free: s.isFreeFlight() });
  const controls = () => Story.view(ctx()).sections.flatMap(x => x.controls);
  const find = (kind, re) => { const c = controls().find(c => c.kind === kind && re.test(c.label)); assert.ok(c, 'no ' + kind + ' ' + re + ' at ' + JSON.stringify(Story.view(ctx()).step) + ': ' + controls().map(c => c.label).join(' | ')); return c; };
  const done = (a, r) => { P.said = Story.feedback(a, r); assert.ok(P.said.length > 3 && !/undefined|\[object/.test(P.said), 'feedback: ' + P.said); return r; };
  P.view = () => Story.view(ctx());
  P.do = re => { const c = find('do', re), r = c.host === 'sample' ? s.sample(c.which) : c.host === 'free' ? { ok: true, free: s.freeFlight(c.on) } : s.missionAct(c.action); assert.equal(r.ok, true, c.label + ': ' + r.reason); return done(c.action, r); };
  P.refused = re => { const c = find('do', re), r = c.host === 'sample' ? s.sample(c.which) : s.missionAct(c.action); assert.equal(r.ok, false, c.label); return done(c.action, r); };
  P.pick = (key, value) => { const c = controls().find(c => (c.kind === 'pick' || c.kind === 'step') && c.key === key); assert.ok(c, 'no choice ' + key + ': ' + controls().map(c => c.key || c.label).join(' | '));
    if (c.kind === 'pick') [].concat(value).forEach(v => assert.ok(c.options.some(o => o.value === v), key + ' has no option ' + v + ': ' + c.options.map(o => o.value).join())); else assert.ok(value >= c.min && value <= c.max && Math.abs(value / c.step - Math.round(value / c.step)) < 1e-9, key + ' cannot be ' + value);
    ui[key] = value; };
  P.send = re => { const c = find('send', re), a = c.build(ui); assert.ok(!a.error, c.label + ': ' + a.error); const r = s.missionAct(a); assert.equal(r.ok, true, c.label + ': ' + r.reason); return done(a, r); };
  P.claims = (prefix, claims) => { for (const k in claims) { P.pick(prefix + '.a.' + k, claims[k].answer); P.pick(prefix + '.e.' + k, claims[k].evidence); } };
  P.solve = () => { const m = s.mission(), topic = m.ranks.active.topic, w = Cases.TOPICS[topic].solve(Ranks._case(m.ranks, m.seed));
    w.runs.forEach(setup => { if (topic === 'researcher') { P.pick('case.equal', setup.equal); P.pick('case.swap', setup.swap); P.send(/Run the comparison/); assert.match(P.said, /tray A \d+ ± 15 mL, tray B \d+ ± 15 mL/); }
      else if (topic === 'steward') { P.pick('case.lamp', setup.lampHours); P.pick('case.drip', setup.drip); P.pick('case.shade', setup.shade); P.send(/Run the plan/); assert.match(P.said, /lamp \d+ h, drip \w+, shade (on|off): (stable|not stable)/i); }
      else if (topic === 'technician') { P.pick('case.steps', setup.steps); P.pick('case.temp', setup.tempC); P.send(/Run the treatment/); } else { P.pick('case.change', setup.change); P.pick('case.control', setup.control); P.send(/Run three days/); } });
    w.observed.forEach(id => { if (!s.mission().ranks.active.observed.includes(id)) P.do(new RegExp('^' + Story.readLabel(id).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')); });
    if (w.answer.compare !== undefined) P.pick('case.compare', w.answer.compare);
    if (w.answer.claims) P.claims('case', w.answer.claims); else { P.pick('case.cand', w.answer.candidates); for (const k in w.answer.against) P.pick('case.against.' + k, w.answer.against[k]); P.pick('case.next', w.answer.next === undefined || w.answer.next === null ? 'none' : w.answer.next); }
    const r = P.send(/^Submit$/); assert.ok(r.resolved, 'case not resolved: ' + P.said); return r; };
  return P;
}
for (const [site, module] of [['basin', 'greenhouse'], ['ridge', 'observatory']]) {
  test('the story by the mission panel’s buttons alone: ' + site + ' with the ' + module, () => {
    const d = disk(), s = open(d), P = panel(s), claim2 = (a, ...e) => ({ answer: a, evidence: e });
    assert.equal(P.view().title, 'Wake the Kestrel'); P.do(/Close the breaker/); P.pick('power', ['radio', 'droneBay', 'telescope']); { const a = P.view().sections[0].controls.find(c => c.kind === 'send').build(P.ui), r = s.missionAct(a); assert.equal(r.ok, false); assert.match(Story.feedback(a, r), /900 W/); }
    P.pick('power', ['radio', 'droneBay']); P.send(/Set the switches/); P.do(/^Teal$/); P.do(/Go on/);
    P.pick('ux', 1.5); P.send(/Send Kite/); assert.match(P.said, /Kite/); P.pick('ux', 2); P.send(/Send Kite/); P.pick('ux', brief.rescue.velocity[0]); P.pick('uy', brief.rescue.velocity[1]); P.send(/Send Kite/); assert.match(P.said, /Vale is aboard/); P.do(/Clip/); P.do(/Go on/);
    P.do(/Recall Kite/); P.pick('power', ['radio', 'telescope']); P.send(/Set the switches/); for (const x of [/ship telescope/, /vale/i, /gap/]) P.do(x);
    P.pick('sil', 0.1); P.send(/Cross the star/); assert.match(P.said, /1 % of the starlight/); P.claims('sky', { gap: claim2('sensor fault', 'dropout', 'vale'), dips: claim2('something crosses the star', 'ship', 'vale'), 'half-radius': claim2('a quarter of the missing light', 'silhouette') }); P.send(/Explain/);
    P.pick('fit', 0.2); P.send(/Compare/); P.pick('fit', 0.3); P.send(/Compare/); P.do(/A confirmed planet/); assert.match(P.said, /eclipse/); P.do(s.mission().seed % 2 ? /candidate/ : /another observation/); P.do(/close pass/); P.do(/Go on/);
    P.do(site === 'ridge' ? /ridge/ : /basin/); P.do(/Go on/); assert.equal(P.view().step, 'land'); touchDown(s); P.do(/Go on/); assert.equal(s.go('surface').ok, true); run(s, 1.2);
    if (site === 'ridge') { assert.match(P.view().sections[0].note, /ridge site is \d+ m from here/); P.do(/assisted travel/); }
    P.do(/Deploy the shelter/); P.do(/Connect the loose hose/); P.refused(/clear sample/); assert.match(P.said, /no water/i); place(s, Machine.COAST.n); P.do(/clear sample/); P.do(/cloudy sample/); place(s, atStation(s));
    P.do(/Compare the two samples/); assert.equal(P.view().text, 'An investigation is open.'); P.solve(); P.do(/Treat the water/); P.solve(); P.do(/holding the plant back/); P.solve();
    for (const x of [/by day/, /by night/, /over day and night/, /crew supply gauge/]) P.do(x); P.claims('air', { respires: claim2('day and night', 'night', 'full'), viable: claim2('a full day and night', 'full'), crew: claim2('no', 'scale') }); P.send(/Explain/);
    P.do(/Water: treated/); P.do(/Run two days and nights/); P.do(/^Inspect$/); P.do(module === 'observatory' ? /observatory/ : /greenhouse/); P.do(/Go on/);
    P.do(/Turn it up/); assert.match(P.said, /louder/); P.do(module === 'observatory' ? /direction/ : /isolated sensor/); P.do(/archived/); P.do(/Slot 2/); assert.match(P.said, /still calling/); P.do(/Slot 4/); P.pick('pattern', [0, 2, 3]); P.send(/^Send$/); P.do(/safe-arrival/); P.do(/Go on/);
    assert.equal(P.view().step, 'cross'); place(s, core.behindShip(s.world, s.ship(), 8.2).n); assert.equal(s.go('bridge').ok, true); s.go('ascent'); s.climb(); until(s, () => s.scenes.scene() === 'orbit', 120, 'climb'); assert.equal(s.go('dock').ok, true);
    P.do(/first lamp/); P.do(/second lamp/); P.do(/Inspect the service craft/); P.do(/Go on/); assert.equal(P.view().step, 'home'); s.go('orbit'); touchDown(s); s.go('surface'); place(s, atStation(s)); run(s, 1.2); P.do(/Go on/);
    assert.equal(P.view().beat, 'open'); assert.equal(s.mission().flags.careerExplorer, true); assert.deepEqual(s.mission().branch, { site, module }); /* the follow-up that earns the other module: offered, solvable and granted from the panel alone */
    P.do(/fresh signal case/); const got = P.solve(); assert.ok(got.resolved); assert.ok(s.mission().flags.grants.includes('second-module'), 'the second module is earned by the signal follow-up'); assert.deepEqual(s.mission().flags.followups, ['signal']);
    /* ranks 4 and 5 from the panel alone (CX review r01): two unaided cases each, the plan kept as the blueprint, all of it still there after reopening */
    for (const topic of ['researcher', 'steward']) for (let k = 0; k < 2; k++) {
      P.do(new RegExp('fresh ' + topic + ' case')); const texts = () => P.view().sections.flatMap(x => x.controls).filter(c => c.kind === 'text').map(c => c.text).join(' | ');
      if (topic === 'steward') { const b = P.view().sections.find(x => x.heading === 'Your conclusion').controls.find(c => c.kind === 'send').build({}); assert.ok(b.error, 'nothing can be submitted before any answer'); }
      const r = P.solve(); assert.ok(r.resolved, topic + ' ' + k); assert.doesNotMatch(P.said, /undefined|object Object|NaN/);
    }
    assert.ok(s.mission().ranks.earned.includes('researcher') && s.mission().ranks.earned.includes('steward'), 'earned: ' + s.mission().ranks.earned); assert.ok(s.mission().flags.blueprint, 'the steward plan is kept');
    const t = reopen(s, d), Q = panel(t); assert.deepEqual(t.mission().ranks.earned, s.mission().ranks.earned); assert.deepEqual(t.mission().flags.blueprint, s.mission().flags.blueprint);
    assert.match(Q.view().sections[0].note, /Saved plan: lamp \d+ h, drip \w+, shade (on|off)/); assert.match(Q.view().sections[0].note, /Steward/);
    Q.do(/fresh observer case/); assert.equal(Q.view().text, 'An investigation is open.');
  });
}
test('a ship already parked in free flight counts as the landing when the story asks for one (M9)', () => {
  const d = disk(), s = open(d); s.freeFlight(true); touchDown(s); assert.equal(s.mission().flags.landing, null, 'before the landing beat a touchdown is not the story landing');
  s.freeFlight(false); aboard(s); ok(s, 'site.choose', { site: 'basin' }); ok(s, 'beat.complete'); assert.equal(s.mission().beat, 'landing');
  assert.ok(s.mission().flags.landing, 'the parked pose was reported'); assert.equal(s.mission().flags.landings, 1); assert.ok(s.mission().flags.grants.includes('station-kit'));
});
console.log('PASS: ' + count + ' genesis story tests.');
