/* CC-05 evidence, cases and ranks. A separate solver answers every case from what a player can see. Random, brute-force,
   repeating and answer-replaying policies are run against the same rules. Usage: node qa/genesis-expedition-evidence.test.js [--draws=N] */
'use strict';
const assert = require('node:assert/strict'), G = require('../game/genesis/expedition'), plants = require('./genesis-reference/science-plants.js');
const { Cases, Ranks, Evidence, Base, Season, Water, Machine } = G, T = Cases.TOPICS, DRAWS = Number((process.argv.find(a => a.startsWith('--draws=')) || '--draws=10000').slice(8));
let count = 0; const test = (name, fn) => { const say = fn(); count++; console.log('ok   ' + name + (say ? ': ' + say : '')); };
const claim = (answer, ...evidence) => ({ answer, evidence });

/* Solves a case from its public view and its readings. `look(id)` returns a reading, `go(setup)` runs a setup. */
const SOLVE = {
  observer(view, look) {
    const claims = {}, ec = {}; for (const s of ['X', 'Y']) { claims[s + '.grit'] = claim(/grains drifting/.test(look(s + '.magnifier').appearance) ? 'yes' : 'no', s + '.magnifier'); ec[s] = look(s + '.meter'); claims[s + '.dissolved'] = claim(ec[s].value > view.clearBelow ? 'yes' : 'no', s + '.meter'); }
    const { X, Y } = ec; claims.saltier = claim(X.value - X.uncertainty > Y.value + Y.uncertainty ? 'X' : Y.value - Y.uncertainty > X.value + X.uncertainty ? 'Y' : 'cannot-tell', 'X.meter', 'Y.meter'); claims['which-salt'] = claim('cannot-tell', 'X.meter'); return { claims };
  },
  technician(view, look, go) {
    const grit0 = look('before.magnifier').appearance, ec0 = look('before.meter').value, gritty = /many/.test(grit0), salty = ec0 > view.limits.conductivity, steps = gritty ? ['filter'] : []; if (salty) steps.push('desalinate'); go({ steps, tempC: 25 });
    const g = look('after.magnifier').appearance, e = look('after.meter').value, ev = [...(gritty ? ['before.magnifier', 'after.magnifier'] : []), ...(salty ? ['before.meter', 'after.meter'] : [])], ok = (!gritty || !/many/.test(g)) && (!salty || e <= view.limits.conductivity); if (salty) look('concentrate.meter');
    return { claims: { worked: claim(ok ? 'yes' : 'no', ...ev), 'filter-took': gritty ? claim('grit', 'before.magnifier', 'after.magnifier') : claim('not-used', 'before.magnifier'), 'salt-is': salty ? claim('in the concentrate', 'concentrate.meter') : claim('still in the water', 'after.meter') } };
  },
  investigator(view, look, go) {
    const seen = Object.fromEntries(view.available.map(i => [i, look(i).category])), fits = c => view.available.every(i => view.signs[c][i] === seen[i]), left = view.causes.filter(fits), against = {};
    for (const c of view.causes) if (!left.includes(c)) against[c] = view.available.find(i => view.signs[c][i] !== seen[i]);
    if (left.length > 1) return { candidates: left, against, next: view.missing.find(i => view.signs[left[0]][i] !== view.signs[left[1]][i]) };
    go({ change: { 'low light': 'uncover-light', 'excess salts': 'flush-salt', 'poor root aeration': 'open-drain', 'open return line': 'reconnect-return' }[left[0]], control: true }); return { candidates: left, against };
  },
  researcher(view, look, go) {
    const odd = view.claims.confound.find(k => { const v = look('check.' + k).values; return v.A !== v.B; }), v = look('check.' + odd).values, more = v.A > v.B ? 'A' : 'B', p = look('power').values; go({ equal: view.matchable.includes(odd) ? [odd] : [], swap: !view.matchable.includes(odd) });
    const r = look('last-run'), d = r.values.A - r.values.B; return { claims: { better: claim(Math.abs(d) > 2 * r.uncertainty ? (d > 0 ? 'A' : 'B') : 'cannot-tell', 'last-run'), confound: claim(odd, 'check.' + odd), favoured: claim(odd === 'draft' ? (more === 'A' ? 'B' : 'A') : more, 'check.' + odd), power: claim(p.A > p.B ? 'A' : 'B', 'power') } };
  },
  steward(view, look, go) {
    const good = { growth: 1, water: 1, battery: 1, salt: -1 }, start = look('stores').values, plans = []; for (const lampHours of view.lampHours) for (const drip of view.drip) for (const shade of view.shade) plans.push({ lampHours, drip, shade });
    const runs = plans.map(p => [p, go(p, true)]), ok = runs.filter(r => r[1].stable), size = { growth: 0.5, water: 0.1, battery: 5, salt: 0.2 };
    for (const [p, a] of ok) for (const [q, b] of runs) { const d = k => (a.indicators[k] - b.indicators[k]) * good[k], gain = Object.keys(good).find(k => d(k) > size[k]), loss = Object.keys(good).find(k => d(k) < -size[k]); if (!gain || !loss) continue;
      go(q); go(p); for (const k of Object.keys(good)) look('trace.' + k); return { compare: 0, claims: { tightest: claim(a.indicators.water / start.water < a.indicators.battery / start.battery ? 'water' : 'battery', 'trace.water', 'trace.battery'), gained: claim(gain, 'trace.' + gain), gave: claim(loss, 'trace.' + loss) } }; }
    return null;
  },
  signal(view, look) {
    const kind = k => { const d = look(k + '.direction').appearance, r = look(k + '.reference').appearance; return /turns/.test(d) ? claim('local', k + '.direction') : /fixed/.test(d) ? claim('distant', k + '.direction') : claim('cannot-tell', k + '.direction', k + '.reference'); };
    look('reply'); return { claims: { P: kind('P'), Q: kind('Q'), slot: claim(String(look('archive').values.marks.indexOf('in') + 1), 'archive'), 'reply-shows': claim('a terminal works', 'reply') } };
  }
};
function attempt(topic, c) {
  const a = { observed: [], runs: [] }, answer = SOLVE[topic](T[topic].view(c), id => { const r = T[topic].observe(c, id, a.runs); assert.ok(r.ok, id + ' ' + r.reason); if (!a.observed.includes(id)) a.observed.push(id); return r.reading; }, (s, dry) => { const r = T[topic].run(c, s); assert.ok(r.ok, r.reason); if (!dry) a.runs.push(s); return r; });
  return { a, answer };
}
for (const topic of Object.keys(T)) test('generator ' + topic, () => {
  const keys = {}; let open = 0; for (let i = 0; i < DRAWS; i++) {
    const avoid = i % 3 ? null : T[topic].create(i).key, c = T[topic].create(i, avoid), { a, answer } = attempt(topic, c); if (avoid) assert.notEqual(c.key, avoid); assert.ok(answer);
    const v = T[topic].judge(c, a, answer); assert.equal(v.verdict, 'correct', topic + ' ' + i + ' ' + JSON.stringify([v, answer])); if (v.open || /cannot-tell/.test(c.key)) open++; keys[c.key] = 1; assert.ok(!('key' in T[topic].view(c)));
    if (i < 1000) { const s = T[topic].solve(c); assert.equal(T[topic].judge(c, s, s.answer).verdict, 'correct'); assert.deepEqual(T[topic].create(i, avoid), c); }
  } return `${DRAWS} draws solved from the visible readings, ${Object.keys(keys).length} distinct answers, ${open} where "cannot tell" is right`;
});
test('diagnosis: readings match the CC-03 signs, instrument sets agree, only the matching change fixes the cause', () => {
  const bare = Object.fromEntries(Object.entries(Cases.SIGNS).map(([k, { appearance, ...v }]) => [k, v])); assert.deepEqual(bare, plants.SIGNS); assert.equal(plants.separating(bare).length, 5);
  const fixes = {}; for (let i = 0; i < Math.min(DRAWS, 2000); i++) { const c = T.investigator.create(i); assert.deepEqual(c.readings, Cases.SIGNS[c.cause]); for (const change of Object.keys(Cases.CHANGES)) { const r = T.investigator.run(c, { change, control: true }); assert.ok(r.ok); assert.ok(!r.unchanged.recovered, 'the unchanged tray must not recover'); if (r.fixed) (fixes[c.cause] = fixes[c.cause] || new Set()).add(change); if (change === 'refill-only' && c.cause === 'open return line') assert.ok(r.relieved && !r.fixed); } }
  assert.deepEqual(Object.fromEntries(Object.entries(fixes).map(([k, v]) => [k, [...v]])), { 'low light': ['uncover-light'], 'excess salts': ['flush-salt'], 'poor root aeration': ['open-drain'], 'open return line': ['reconnect-return'] }, 'order of causes aside');
});
test('diagnosis: every sufficient instrument set and any order is accepted; too few readings gets "more evidence", not a miss', () => {
  const all = Object.keys(plants.SIGNS['low light']); let ok = 0, more = 0; for (let i = 0; i < 400; i++) { const c = T.investigator.create(i); if (c.open) continue;
    for (let m = 1; m < 32; m++) { const use = all.filter((_, j) => m >> j & 1).sort(() => i % 2 ? -1 : 1), left = c.causes.filter(x => use.every(k => c.signs[x][k] === c.readings[k])), against = {}; for (const x of c.causes) if (!left.includes(x)) against[x] = use.find(k => c.signs[x][k] !== c.readings[k]);
      const v = T.investigator.judge(c, { observed: use, runs: T.investigator.solve(c).runs }, { candidates: left, against }); assert.equal(v.verdict, left.length === 1 ? 'correct' : 'more-evidence'); left.length === 1 ? ok++ : more++; } }
  for (const set of plants.separating()) assert.ok(set.length >= 2); return `${ok} sufficient sets accepted, ${more} insufficient sets asked for more`;
});
test('diagnosis: wrong exclusions, unread evidence, missing control and trial-and-error are told apart', () => {
  let c, i = 0; do c = T.investigator.create(i++); while (c.open || c.cause !== 'open return line'); const s = T.investigator.solve(c), j = (a, b) => T.investigator.judge(c, { ...s, ...a }, { ...s.answer, ...b });
  assert.equal(j({}, { against: { ...s.answer.against, 'excess salts': 'conductivity' } }).code, 'does-not-exclude'); assert.equal(j({ observed: ['moisture'] }, { against: { 'low light': 'moisture', 'excess salts': 'moisture', 'poor root aeration': 'rootAir' } }).code, 'not-observed');
  assert.equal(j({ runs: [] }, {}).code, 'not-verified'); assert.equal(j({ runs: [{ change: 'reconnect-return', control: false }] }, {}).code, 'no-control'); assert.equal(j({ runs: [{ change: 'refill-only', control: true }] }, {}).code, 'not-fixed'); assert.equal(j({ runs: ['more-water', 'open-drain', 'reconnect-return'].map(change => ({ change, control: true })) }, {}).credit, false);
  assert.equal(j({}, { candidates: ['low light', 'open return line'], against: { 'excess salts': 'moisture', 'poor root aeration': 'moisture' } }).code, 'overlooked');
});
test('technician: other valid routes pass, a warm second reading and a wrong order do not', () => {
  let i = 0, c; do c = T.technician.create(i++); while (c.goal !== 'clear-grit'); const seen = ['before.magnifier', 'before.meter', 'after.magnifier', 'after.meter', 'concentrate.meter'], long = [{ steps: ['stand', 'filter', 'desalinate'], tempC: 25 }];
  assert.equal(T.technician.judge(c, { observed: seen, runs: long }, { claims: { worked: claim('yes', 'before.magnifier', 'after.magnifier'), 'filter-took': claim('grit', 'before.magnifier', 'after.magnifier'), 'salt-is': claim('in the concentrate', 'concentrate.meter') } }).verdict, 'correct');
  assert.equal(T.technician.run(c, { steps: ['desalinate'], tempC: 25 }).code, 'grit-blocks-membrane'); do c = T.technician.create(i++); while (c.goal !== 'lower-salt'); const s = T.technician.solve(c); s.runs[0].tempC = 35; assert.equal(T.technician.judge(c, s, s.answer).code, 'temperature-mismatch');
  for (let n = 0; n < 500; n++) { const d = T.technician.create(n), r = T.technician.run(d, { steps: d.goal === 'lower-salt' ? ['desalinate'] : ['filter', 'desalinate'], tempC: 25 }); for (const k in r.balance) assert.ok(Math.abs(r.balance[k]) < 1e-9 * 600); const f = T.technician.run(d, { steps: ['filter'], tempC: 25 }); assert.equal(f.product.salt, d.sample.salt); }
});
test('researcher: matching or trading places are both fair, an unfair trial is refused, more matching is harmless', () => {
  let fair = 0; for (let i = 0; i < 500; i++) { const c = T.researcher.create(i), s = T.researcher.solve(c); for (const setup of [{ equal: [], swap: true }, { equal: ['light', 'startWater', 'leafCount'], swap: true }, ...(c.confound === 'draft' ? [] : [{ equal: [c.confound], swap: false }, { equal: ['light', 'startWater', 'leafCount'], swap: false }])]) { const v = T.researcher.judge(c, { observed: s.observed, runs: [setup] }, s.answer); assert.equal(v.verdict, 'correct', JSON.stringify([i, setup, v])); fair++; } assert.equal(T.researcher.judge(c, { observed: s.observed, runs: [{ equal: [], swap: false }] }, s.answer).code, 'unfair'); } return fair + ' fair setups';
});
test('claims: citing everything, citing the wrong reading and guessing all fail; incomplete answers are not attempts', () => {
  const c = T.observer.create(3), s = T.observer.solve(c), j = f => { const x = Base.clone(s); f(x.answer.claims, x); return T.observer.judge(c, x, x.answer); };
  assert.equal(j(x => { x['X.dissolved'].evidence = T.observer.instruments(c); }).code, 'beside-the-point'); assert.equal(j(x => { x['X.dissolved'].evidence = ['X.magnifier']; }).code, 'not-enough'); assert.equal(j(x => { x['which-salt'].answer = 'table salt'; }).code, 'wrong-answer'); assert.equal(j(x => { delete x.saltier; }).code, 'incomplete'); assert.equal(j((x, a) => { a.observed = []; }).code, 'not-observed'); assert.equal(T.observer.observe(c, 'constructor.eye').ok, false);
});

/* ---- progress rules ---- */
const SEED = 847291, W = { crossed: true };
function step(r, next) { assert.ok(next.ok, next.reason); return next.ranks; }
function openFresh(r, topic, seed = SEED) { let o = Ranks.open(r, seed, topic, W); if (o.code === 'see-example') o = Ranks.open(step(r, Ranks.demo(r, seed, topic)), seed, topic, W); return step(r, o); }
function play(r, topic, seed = SEED) { const c = Ranks._case(r, seed), { a, answer } = attempt(topic, c); for (const s of a.runs) r = step(r, Ranks.run(r, seed, s)); for (const o of a.observed) r = step(r, Ranks.observe(r, seed, o)); return Ranks.submit(r, seed, answer); }
test('each rank is earned by two unaided cases in a row with different answers; the shown rank rises in order', () => {
  let r = Ranks.create(); assert.equal(Ranks.current(r).next.id, 'observer'); assert.equal(Ranks.open(r, SEED, 'steward', { crossed: false }).code, 'after-crossing');
  Ranks.RANKS.forEach((k, i) => { let v = play(openFresh(r, k.id), k.id); assert.ok(v.unaided && !v.earned && v.remaining === 1); const key = v.ranks.topics[k.id].lastKey; v = play(openFresh(v.ranks, k.id), k.id); assert.equal(v.earned, k.id); assert.notEqual(v.ranks.topics[k.id].lastKey, key); r = v.ranks; assert.equal(Ranks.current(r).rank, i + 1); assert.equal(Ranks.problem(r, SEED, true), null); }); assert.equal(Ranks.current(r).next, null);
  const late = play(openFresh(play(openFresh(Ranks.create(), 'investigator'), 'investigator').ranks, 'investigator'), 'investigator'); assert.equal(late.earned, 'investigator'); assert.equal(Ranks.current(late.ranks).rank, 0, 'an entry challenge counts, and the shown rank waits for the lower ones');
});
test('guided recovery is recorded apart from independent success, and a fresh case follows it', () => {
  let r = openFresh(Ranks.create(), 'investigator'); r = step(r, Ranks.help(r, SEED, 2)); let v = play(r, 'investigator'); assert.equal(v.unaided, false); assert.deepEqual([v.ranks.topics.investigator.guided, v.ranks.topics.investigator.unaided, v.ranks.earned.length], [1, 0, 0]);
  v = play(openFresh(v.ranks, 'investigator'), 'investigator'); assert.ok(v.unaided); v = play(openFresh(v.ranks, 'investigator'), 'investigator'); assert.equal(v.earned, 'investigator');
  let e = Ranks.help(openFresh(Ranks.create(), 'observer'), SEED, 3); assert.equal(e.example.topic, 'observer'); assert.ok(e.example.readings.length && e.example.answer.claims); const reset = Ranks.resetCoaching(v.ranks).ranks; assert.deepEqual([reset.earned, reset.topics.investigator.guided], [['investigator'], 0]);
});

/* ---- clearing the bench never changes credit (CC-05 r01 review) ---- */
/* Plays two fresh Investigator cases through the state machine. `plan(fix, others)` lists what is done at the bench: a change, or CLEAR, SAVE. */
const CLEAR = 'clear', SAVE = 'save';
function reload(s) { const r = Machine.restore(JSON.parse(JSON.stringify(Machine.serialize(s)))); assert.ok(r.ok, r.problem); assert.deepEqual(r.state, s); return r.state; }
function bench(seed, plan, until) {
  let s = Machine.create({ seed }); const out = [], go = (op, more) => { const r = Machine.act(s, { op, ...more }); assert.ok(r.ok, op + ' ' + r.reason); s = r.state; return r; };
  for (let i = 0; i < 2; i++) {
    go('case.open', { topic: 'investigator' }); assert.deepEqual(s.ranks.active.tried, [], 'a fresh case starts with no changes'); const { observed, runs, answer } = T.investigator.solve(Ranks._case(s.ranks, seed)); if (!runs.length) return null;
    const fix = runs[0].change; for (const id of observed) go('case.observe', { id });
    for (const x of plan(fix, ['more-water', 'refill-only', 'none', 'open-drain'].filter(k => k !== fix))) x === CLEAR ? go('case.clearRuns') : x === SAVE ? s = reload(s) : go('case.run', { setup: { change: x, control: true } });
    if (until) return s; const v = go('case.submit', { answer }); assert.equal(v.verdict, 'correct'); out.push(v.unaided);
  } return { unaided: out, earned: s.ranks.earned, guided: s.ranks.topics.investigator.guided };
}
/* Seed 1 is the reviewer's. The others are the first with two cases that can be settled. */
const SEEDS = [1, ...Array.from({ length: 60 }, (_, i) => i + 2).filter(k => bench(k, f => [f])).slice(0, 7)];
const ALONE = { unaided: [true, true], earned: ['investigator'], guided: 0 }, HELPED = { unaided: [false, false], earned: [], guided: 2 };
const credit = (plan, want, what) => SEEDS.forEach(seed => assert.deepEqual(bench(seed, plan), want, what + ', seed ' + seed));
test('bench: three distinct changes are guided and one or two are unaided, cleared or not, saved or not', () => {
  for (const tail of [[], [CLEAR], [SAVE], [CLEAR, SAVE], [SAVE, CLEAR], [CLEAR, SAVE, CLEAR, SAVE]]) { credit(f => [f, ...tail], ALONE, 'one change ' + tail); credit((f, o) => [o[0], f, ...tail], ALONE, 'two changes ' + tail); credit((f, o) => [o[0], o[1], f, ...tail], HELPED, 'three changes ' + tail); } return SEEDS.length + ' seeds, 6 endings each';
});
test('bench: clearing partway through, after every change or before the last one hides nothing', () => {
  credit((f, o) => [o[0], CLEAR, o[1], f], HELPED, 'after the first'); credit((f, o) => [o[0], o[1], CLEAR, f], HELPED, 'before the last'); credit((f, o) => [o[0], CLEAR, SAVE, o[1], CLEAR, SAVE, f, CLEAR, SAVE], HELPED, 'after each'); credit((f, o) => [f, CLEAR, o[0], CLEAR, o[1], CLEAR, f, CLEAR], HELPED, 'the right change first and last'); credit((f, o) => [o[0], CLEAR, SAVE, f, CLEAR, SAVE], ALONE, 'two, cleared after each');
});
test('bench: identical runs count once, however often they are repeated or cleared, and the list stays bounded', () => {
  credit(f => [f, f, f, f, CLEAR, f, f, SAVE, f], ALONE, 'one change repeated'); credit((f, o) => [o[0], o[0], f, f, CLEAR, o[0], f, CLEAR, o[0], f], ALONE, 'two changes repeated'); credit((f, o) => [o[0], o[1], o[1], CLEAR, f, f, f, CLEAR], HELPED, 'three changes repeated');
  const all = Object.keys(Cases.CHANGES), s = bench(1, f => [].concat(...Array(20).fill([...all, CLEAR])), true); assert.equal(s.ranks.active.runs.length, 1); assert.deepEqual(s.ranks.active.tried.slice().sort(), all.slice().sort()); assert.deepEqual(Machine.caseView(s).tried, s.ranks.active.tried);
});
test('stored bench: version 1 records are brought forward, and a list that does not fit the runs is refused', () => {
  const v1 = s => { const x = JSON.parse(JSON.stringify(s)); x.v = 1; if (x.ranks.active) delete x.ranks.active.tried; return x; }, s = bench(1, (f, o) => [o[0], o[1], f], true);
  let r = Machine.restore(v1(s)); assert.ok(r.ok && r.migratedFrom === 1); assert.deepEqual(r.state, s); r = Machine.act(r.state, { op: 'case.clearRuns' }); r = Machine.act(reload(r.state), { op: 'case.submit', answer: T.investigator.solve(Ranks._case(s.ranks, 1)).answer }); assert.ok(r.ok && r.unaided === false, 'still guided when cleared after the move');
  const cleared = bench(1, (f, o) => [o[0], o[1], f, CLEAR], true); assert.deepEqual(Machine.restore(v1(cleared)).state.ranks.active.tried, [cleared.ranks.active.runs[0].change], 'version 1 never stored changes it had cleared');
  const idle = Machine.create({ seed: 1 }); assert.deepEqual(Machine.restore(v1(idle)).state, idle); for (const topic of ['observer', 'technician']) { const o = Machine.act(idle, { op: 'case.open', topic }).state; assert.deepEqual(Machine.restore(v1(o)).state, o); }
  for (const runs of [null, 'x', [null], [{ change: 'magic', control: true }], [{}]]) { const x = v1(s); x.ranks.active.runs = runs; assert.equal(Machine.restore(x).code, 'damaged'); } for (const active of [undefined, 1, {}, { topic: 'x' }]) { const x = v1(s); x.ranks.active = active === undefined ? null : active; assert.equal(Machine.restore(x).ok, active === undefined); } assert.equal(Machine.restore({ v: 1 }).code, 'damaged');
  const t = s.ranks.active.tried; for (const tried of [undefined, null, [], t.slice(1), [...t, t[0]], [...t, 'magic'], [...t, 1]]) { const x = JSON.parse(JSON.stringify(s)); if (tried === undefined) delete x.ranks.active.tried; else x.ranks.active.tried = tried; assert.equal(Machine.restore(x).code, 'damaged', JSON.stringify(tried)); }
  const x = JSON.parse(JSON.stringify(s)); x.ranks.active.runs = []; assert.equal(Machine.restore(x).code, 'damaged', 'changes without a run');
});

/* ---- policies that do not understand the science ---- */
/* Answers drawn from the shapes a screen can offer. `keen` takes every reading and always makes complete, well-formed answers. */
function guess(topic, r, rank, keen) {
  const c = Ranks._case(rank, SEED), view = T[topic].view(c), setups = { technician: () => ({ steps: rnd.shuffle(['filter', 'desalinate', 'stand']).slice(0, r.int(1, 3)), tempC: r.pick([25, 35]) }), investigator: () => ({ change: r.pick(Object.keys(Cases.CHANGES)), control: keen || r.chance(0.5) }), researcher: () => ({ equal: ['light', 'startWater', 'leafCount'].filter(() => keen || r.chance(0.5)), swap: keen || r.chance(0.5) }), steward: () => ({ lampHours: r.pick(Season.LAMP), drip: r.pick(Object.keys(Season.DRIP)), shade: r.chance(0.5) }) }, rnd = r;
  let k = rank; if (setups[topic]) for (let i = 0; i < (topic === 'steward' ? 4 : topic === 'investigator' ? 2 : 1); i++) { const x = Ranks.run(k, SEED, setups[topic]()); if (x.ok) k = x.ranks; }
  const ids = T[topic].instruments(c, k.active.runs); for (const id of keen ? ids : r.shuffle(ids).slice(0, r.int(1, ids.length))) { const x = Ranks.observe(k, SEED, id); if (x.ok) k = x.ranks; }
  const seen = k.active.observed; if (!seen.length) return { k };
  if (topic === 'investigator') { const n = keen ? 1 : r.int(1, 2), candidates = r.shuffle(view.causes).slice(0, n), against = {}; for (const x of view.causes) if (!candidates.includes(x)) against[x] = r.pick(seen); return { k, answer: { candidates, against, next: view.missing.length ? r.pick(view.missing) : null } }; }
  const claims = {}; for (const [id, list] of Object.entries(view.claims)) claims[id] = { answer: r.pick(list), evidence: r.shuffle(seen).slice(0, r.int(1, Math.min(keen ? 2 : 3, seen.length))) }; return { k, answer: { claims, compare: topic === 'steward' ? r.int(0, Math.max(0, k.active.runs.length - 2)) : undefined } };
}
const ROUNDS = 5000;
for (const keen of [false, true]) test(keen ? 'brute force: takes every reading, always submits complete answers, never earns a rank' : 'random clicking never earns a rank', () => {
  const out = {}; for (const topic of Object.keys(T)) { const r = Base.stream(77, 'policy/' + topic + keen); let rank = Ranks.create(), alone = 0; for (let i = 0; i < ROUNDS; i++) { rank = openFresh(rank, topic); const g = guess(topic, r, rank, keen); rank = g.k; if (g.answer) { const v = Ranks.submit(rank, SEED, g.answer); if (v.ranks) rank = v.ranks; if (v.unaided) alone++; } if (rank.active) rank = step(rank, Ranks.close(rank)); } assert.deepEqual(rank.earned, [], topic); out[topic] = alone; }
  return `${ROUNDS} cases per topic, lucky single passes ${JSON.stringify(out)}, ranks earned 0`;
});
test('brute force on one case can finish it, and is never credited as independent', () => {
  let rank = openFresh(Ranks.create(), 'investigator'); const c = Ranks._case(rank, SEED), s = T.investigator.solve(c); for (const x of s.runs) rank = step(rank, Ranks.run(rank, SEED, x)); for (const o of s.observed) rank = step(rank, Ranks.observe(rank, SEED, o));
  let tries = 0, v; search: for (const cause of c.causes) for (const a of c.available) for (const b of c.available) for (const d of c.available) { const rest = c.causes.filter(x => x !== cause); v = Ranks.submit(rank, SEED, { candidates: [cause], against: { [rest[0]]: a, [rest[1]]: b, [rest[2]]: d } }); tries++; if (v.ranks) rank = v.ranks; if (v.resolved) break search; }
  if (!v.resolved) { v = Ranks.submit(rank, SEED, s.answer); } assert.ok(v.resolved && !v.unaided && tries > 1); assert.deepEqual(v.ranks.earned, []); assert.equal(v.ranks.topics.investigator.need, 3); return tries + ' submissions';
});
test('replaying a memorised answer never earns a rank', () => {
  for (const topic of Object.keys(T)) for (let seed = 1; seed <= 40; seed++) { let rank = openFresh(Ranks.create(), topic, seed); const c = Ranks._case(rank, seed), { a, answer } = attempt(topic, c); let v = play(rank, topic, seed); assert.ok(v.unaided); rank = v.ranks;
    for (let i = 0; i < 20; i++) { rank = openFresh(rank, topic, seed); for (const s of a.runs) { const x = Ranks.run(rank, seed, s); if (x.ok) rank = x.ranks; } for (const o of a.observed) { const x = Ranks.observe(rank, seed, o); if (x.ok) rank = x.ranks; } const x = Ranks.submit(rank, seed, answer); if (x.ranks) rank = x.ranks; if (rank.active) rank = step(rank, Ranks.close(rank)); } assert.deepEqual(rank.earned, [], topic + ' ' + seed); }
  return Object.keys(T).length * 40 + ' starts, 20 replays each';
});
test('repeated readings, repeated opening and repeated help change nothing', () => {
  let r = openFresh(Ranks.create(), 'observer'), first = JSON.stringify(step(r, Ranks.observe(r, SEED, 'X.eye'))); r = JSON.parse(first); for (let i = 0; i < 50; i++) { const x = Ranks.observe(r, SEED, 'X.eye'); assert.ok(x.already); r = x.ranks; r = step(r, Ranks.open(r, SEED, 'observer', W)); } assert.equal(JSON.stringify(r), first); const text = JSON.stringify(r); assert.ok(!/time|clicks|speed|elapsed/i.test(text), 'nothing about pace is stored');
});
test('after three wrong conclusions an example is due and the row needed is three', () => {
  let r = Ranks.create(); for (let i = 0; i < 3; i++) { r = step(r, Ranks.open(r, SEED, 'signal', W)); const c = Ranks._case(r, SEED), s = T.signal.solve(c); for (const o of s.observed) r = step(r, Ranks.observe(r, SEED, o)); s.answer.claims.P.answer = 'local'; s.answer.claims.Q.answer = 'local'; const v = Ranks.submit(r, SEED, s.answer); assert.equal(v.verdict, 'incorrect'); r = step(r, Ranks.close(v.ranks)); }
  assert.equal(Ranks.open(r, SEED, 'signal', W).code, 'see-example'); assert.equal(r.topics.signal.need, 3); const d = Ranks.demo(r, SEED, 'signal'); assert.equal(Ranks.open(d.ranks, SEED, 'signal', W).ok, true);
});
console.log(`${count} evidence tests passed`);
module.exports = { attempt };
