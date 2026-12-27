/* Genesis expedition: the five local ranks and the per-topic record behind them.

   A case is unaided until the player asks for help or submits a wrong conclusion. Then it can still be finished, and
   counts as guided recovery. A rank needs `need` unaided cases in a row on that topic, and no two cases in a row share
   an answer. `need` starts at 2 and becomes 3 after three wrong conclusions. After three wrong conclusions without a success
   Mira shows a worked example of another case before the next fresh one. Time, clicks, repeated readings, access
   settings and order of actions are never recorded or judged. */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./base.js'), require('./cases.js'));
  else root.GenesisExpedition.Ranks = factory(root.GenesisExpedition.Base, root.GenesisExpedition.Cases);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (B, C) {
'use strict';
var RANKS = [
  { id: 'observer', name: 'Observer', next: 'Compare two clean-looking samples with the magnifier and the meter.', gives: 'Inspect samples anywhere in the habitat.' },
  { id: 'technician', name: 'Technician', next: 'Separate grit from salt, then check the result.', gives: 'Route water through the treatment bench.' },
  { id: 'investigator', name: 'Investigator', next: 'Find what is holding a plant back, and rule out the other causes.', gives: 'Run day and night previews.' },
  { id: 'researcher', name: 'Researcher', next: 'Compare two condenser panels on matched trays.', gives: 'Pin trials and replay other designs.' },
  { id: 'steward', name: 'Steward', next: 'Keep a second habitat stable through dry and cloudy days, and explain a trade-off.', gives: 'Save the plan to the ship\'s blueprint shelf.' }];
var TOPIC_IDS = Object.keys(C.TOPICS), MAX_RUNS = 12, NEED = 2, NEED_AFTER_MISSES = 3, MISS_LIMIT = 3, MAX_COUNT = 1e6;
var EMPTY = { opened: 0, unaided: 0, guided: 0, wrong: 0, wrongRun: 0, streak: 0, need: NEED, lastKey: null, slip: null };

function create() { var t = {}; TOPIC_IDS.forEach(function (id) { t[id] = Object.assign({}, EMPTY); }); return { earned: [], topics: t, active: null }; }
function caseSeed(seed, topic, n) { return Math.floor(B.stream(seed, 'case-seed/' + topic + '/' + n).next() * 4294967296); }
function build(seed, a) { return C.TOPICS[a.topic].create(caseSeed(seed, a.topic, a.n), a.avoid, a.story); }
function rankOf(topic) { return C.TOPICS[topic].rank; }
/* Ranks 1 to 3 can be tried at any time. Ranks 4 and 5 open after the crossing. */
function locked(topic, crossed) { return rankOf(topic) !== null && rankOf(topic) > 3 && !crossed ? B.fail('after-crossing', 'This opens after your first crossing.') : null; }

function open(ranks, seed, topic, o) {
  if (!B.has(C.TOPICS, topic)) return B.fail('invalid', 'There is no investigation called ' + String(topic) + '.');
  var shut = locked(topic, o.crossed); if (shut) return shut;
  var t = ranks.topics[topic];
  if (ranks.active) return ranks.active.topic === topic && ranks.active.story === !!o.story ? B.done({ ranks: ranks, already: true }) : B.fail('case-open', 'Finish or set aside the open case first.');
  if (!o.story && t.wrongRun >= MISS_LIMIT) return B.fail('see-example', 'Look at a worked example of another case first, then try a fresh one.');
  var next = B.clone(ranks); next.topics[topic].opened++;
  next.active = { topic: topic, n: t.opened, story: !!o.story, avoid: t.lastKey, help: 0, misses: 0, observed: [], runs: [], tried: [] }; return B.done({ ranks: next });
}
function need(ranks) { return ranks.active ? null : B.fail('no-case', 'Open a case first.'); }
/* Setting a case aside loses no rank. It ends the row, so cases cannot be dealt again until an easy one comes. */
function close(ranks) { var no = need(ranks); if (no) return no; var next = B.clone(ranks), t = next.topics[ranks.active.topic]; t.streak = 0; next.active = null; return B.done({ ranks: next }); }
function observe(ranks, seed, id) {
  var no = need(ranks); if (no) return no; var a = ranks.active, r = C.TOPICS[a.topic].observe(build(seed, a), id, a.runs); if (!r.ok) return r;
  if (a.observed.indexOf(id) >= 0) return B.done({ ranks: ranks, reading: r.reading, already: true });
  var next = B.clone(ranks); next.active.observed.push(id); return B.done({ ranks: next, reading: r.reading });
}
function run(ranks, seed, setup) {
  var no = need(ranks); if (no) return no; var a = ranks.active; if (!B.plain(setup)) return B.fail('invalid', 'That setup is not usable.');
  if (a.runs.length >= MAX_RUNS) return B.fail('bench-full', 'Clear the bench to try more setups.');
  var r = C.TOPICS[a.topic].run(build(seed, a), setup); if (!r.ok) return r;
  /* Readings of an earlier run no longer describe the bench, so they are taken again. */
  var next = B.clone(ranks); next.active.runs.push(B.clone(setup)); next.active.tried = B.unique(a.tried.concat(interventions(a.topic, [setup]))); next.active.observed = next.active.observed.filter(function (id) { return !/^(after|aliquot|concentrate|trace)\.|^last-run$/.test(id); });
  return B.done({ ranks: next, result: r });
}
/* The distinct interventions in a list of runs, for topics whose credit depends on them. Never longer than the topic's own list. */
function interventions(topic, runs) { var T = C.TOPICS[topic]; return T.intervention ? B.unique(runs.map(function (r) { return T.intervention(r); })) : []; }
/* Clears the bench display only. `tried` stays, so clearing never changes credit. It starts empty again with a fresh case. */
function clearRuns(ranks) { var no = need(ranks); if (no) return no; var next = B.clone(ranks); next.active.runs = next.active.runs.slice(-1); return B.done({ ranks: next }); }
/* 1 notice, 2 suggest an instrument, 3 a worked example of another case. Any of them makes this case guided. */
function help(ranks, seed, level) {
  if ([1, 2, 3].indexOf(level) < 0) return B.fail('invalid', 'Help has levels 1 to 3.');
  var no = need(ranks); if (no) return no; var next = B.clone(ranks), a = next.active, T = C.TOPICS[a.topic], c = build(seed, a); a.help = Math.max(a.help, level);
  if (level === 3) return B.done({ ranks: next, example: example(seed, a.topic, next.topics[a.topic]) });
  var left = T.instruments(c, a.runs).filter(function (i) { return a.observed.indexOf(i) < 0; });
  return B.done({ ranks: next, hint: level === 1 ? 'The question is about ' + T.concept + '. What do your readings show so far?' : left.length ? 'You have not looked at everything yet. Try ' + left[0].replace('.', ' ') + '.' : 'You have every reading. Match each answer to the one reading that shows it.' });
}
function example(seed, topic, record) {
  record.wrongRun = 0; var T = C.TOPICS[topic], c = T.create(caseSeed(seed, 'example/' + topic, record.wrong), null, false), s = T.solve(c);
  return { topic: topic, concept: T.concept, view: T.view(c), readings: s.observed.map(function (i) { return T.observe(c, i, s.runs).reading; }), runs: s.runs, answer: s.answer };
}
/* The example on its own. It does not touch an open case of another topic, and later fresh cases stay unaided. */
function demo(ranks, seed, topic) {
  if (!B.has(C.TOPICS, topic)) return B.fail('invalid', 'There is no investigation called ' + String(topic) + '.');
  if (ranks.active && ranks.active.topic === topic) return help(ranks, seed, 3);
  var next = B.clone(ranks); return B.done({ example: example(seed, topic, next.topics[topic]), ranks: next });
}
function submit(ranks, seed, answer) {
  var no = need(ranks); if (no) return no; var a = ranks.active, T = C.TOPICS[a.topic], c = build(seed, a), v = T.judge(c, { observed: a.observed, runs: a.runs, tried: a.tried }, answer);
  if (!v.ok || v.verdict === 'more-evidence') return Object.assign({}, v, { ranks: ranks });
  var next = B.clone(ranks), t = next.topics[a.topic];
  if (v.verdict === 'incorrect') {
    next.active.misses++; t.wrong = Math.min(MAX_COUNT, t.wrong + 1); t.wrongRun = Math.min(MAX_COUNT, t.wrongRun + 1); t.streak = 0; t.slip = v.code || null; if (t.wrong >= MISS_LIMIT) t.need = NEED_AFTER_MISSES;
    return Object.assign({}, v, { ranks: next });
  }
  var alone = !a.help && !a.misses && v.credit !== false, rank = rankOf(a.topic), earned = false;
  t.lastKey = c.key; t.wrongRun = 0; next.active = null;
  if (alone) { t.unaided++; t.streak++; } else { t.guided++; t.streak = 0; }
  if (alone && rank !== null && t.streak >= t.need && next.earned.indexOf(a.topic) < 0) { next.earned.push(a.topic); earned = true; }
  return Object.assign({}, v, { ranks: next, unaided: alone, earned: earned ? a.topic : null, resolved: a.topic, story: a.story, remaining: rank === null || next.earned.indexOf(a.topic) >= 0 ? 0 : t.need - t.streak });
}
/* The shown rank is the highest with every rank below it earned. Later ones stay earned and appear when the gap closes. */
function current(ranks) { var k = 0; while (k < RANKS.length && ranks.earned.indexOf(RANKS[k].id) >= 0) k++; return { rank: k, name: k ? RANKS[k - 1].name : null, next: k < RANKS.length ? B.clone(RANKS[k]) : null, earned: ranks.earned.slice() }; }
/* Clears the coaching notes. Earned ranks, and the row needed for a rank, are kept. */
function resetCoaching(ranks) { var next = B.clone(ranks); TOPIC_IDS.forEach(function (id) { var t = next.topics[id]; t.guided = 0; t.unaided = 0; t.slip = null; }); return B.done({ ranks: next }); }

function count(x) { return Number.isSafeInteger(x) && x >= 0 && x <= MAX_COUNT * 10; }
function problem(ranks, seed, crossed) {
  if (!B.isObject(ranks) || !B.sameSet(Object.keys(ranks), ['earned', 'topics', 'active'])) return 'ranks';
  if (!Array.isArray(ranks.earned) || B.unique(ranks.earned).length !== ranks.earned.length || ranks.earned.some(function (x) { return !B.has(C.TOPICS, x) || rankOf(x) === null || locked(x, crossed); })) return 'earned ranks';
  if (!B.isObject(ranks.topics) || !B.sameSet(Object.keys(ranks.topics), TOPIC_IDS)) return 'topics';
  for (var i = 0; i < TOPIC_IDS.length; i++) {
    var id = TOPIC_IDS[i], t = ranks.topics[id]; if (!B.isObject(t) || !B.sameSet(Object.keys(t), Object.keys(EMPTY))) return 'topic ' + id;
    if (!['opened', 'unaided', 'guided', 'wrong', 'wrongRun', 'streak'].every(function (k) { return count(t[k]); }) || [NEED, NEED_AFTER_MISSES].indexOf(t.need) < 0 || t.streak > t.opened || t.unaided + t.guided > t.opened || t.wrongRun > t.wrong) return 'topic ' + id;
    if ((t.lastKey !== null && (typeof t.lastKey !== 'string' || t.lastKey.length > 80)) || (t.slip !== null && (typeof t.slip !== 'string' || t.slip.length > 40)) || (t.need === NEED && t.wrong >= MISS_LIMIT) || (t.need === NEED_AFTER_MISSES && t.wrong < MISS_LIMIT)) return 'topic ' + id;
    if (ranks.earned.indexOf(id) >= 0 && t.opened < NEED) return 'topic ' + id;
  }
  var a = ranks.active; if (a === null) return null;
  if (!B.isObject(a) || !B.sameSet(Object.keys(a), ['topic', 'n', 'story', 'avoid', 'help', 'misses', 'observed', 'runs', 'tried']) || !B.has(C.TOPICS, a.topic) || locked(a.topic, crossed)) return 'open case';
  if (a.n !== ranks.topics[a.topic].opened - 1 || a.n < 0 || typeof a.story !== 'boolean' || a.avoid !== ranks.topics[a.topic].lastKey || [0, 1, 2, 3].indexOf(a.help) < 0 || !count(a.misses)) return 'open case';
  if (!Array.isArray(a.observed) || !Array.isArray(a.runs) || a.runs.length > MAX_RUNS || B.unique(a.observed).length !== a.observed.length) return 'open case';
  var T = C.TOPICS[a.topic], c = build(seed, a);
  if (!a.runs.every(function (r) { return T.run(c, r).ok; }) || !a.observed.every(function (o) { return T.observe(c, o, a.runs).ok; })) return 'open case readings';
  /* Every visible change is on the list, and the list is empty until something has been run. */
  if (!Array.isArray(a.tried) || B.unique(a.tried).length !== a.tried.length || a.tried.some(function (x) { return (T.interventions || []).indexOf(x) < 0; }) || interventions(a.topic, a.runs).some(function (x) { return a.tried.indexOf(x) < 0; }) || (!a.runs.length && a.tried.length)) return 'open case changes';
  return null;
}
/* What the player may see of the open case. */
function view(ranks, seed) { var a = ranks.active; if (!a) return null; var T = C.TOPICS[a.topic], c = build(seed, a); return { topic: a.topic, story: a.story, guided: a.help > 0 || a.misses > 0, view: T.view(c), instruments: T.instruments(c, a.runs), readings: a.observed.map(function (o) { return T.observe(c, o, a.runs).reading; }), runs: a.runs.map(function (r) { return { setup: B.clone(r), result: T.run(c, r) }; }), tried: a.tried.slice() }; }

return { RANKS: RANKS, TOPIC_IDS: TOPIC_IDS, NEED: NEED, MAX_RUNS: MAX_RUNS, create: create, open: open, close: close, observe: observe, run: run, clearRuns: clearRuns, help: help, demo: demo, submit: submit, current: current, resetCoaching: resetCoaching, problem: problem, interventions: interventions, view: view, _case: function (ranks, seed) { return ranks.active ? build(seed, ranks.active) : null; } };
});
