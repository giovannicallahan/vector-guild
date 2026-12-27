/* Genesis expedition: field notebook. Plain JSON, never edited in place: every call returns a new notebook.
   An entry records one reading with its source, site, time, temperature, instrument, calibration, value, unit,
   uncertainty and appearance. A reading that could not be taken has value null and a reason. It is never zero.
   A paired trial keeps A when B does not match, and a new trial never replaces an earlier one. */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./base.js'));
  else root.GenesisExpedition.Notebook = factory(root.GenesisExpedition.Base);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (B) {
'use strict';
var MAX_ENTRIES = 120, MAX_TRIALS = 40, MAX_TEXT = 160;
var FIELDS = ['source', 'site', 't', 'tempC', 'instrument', 'calibration', 'quantity', 'value', 'unit', 'uncertainty', 'appearance', 'treatment', 'missing', 'n'];

function create() { return { next: 1, entries: [], pinned: null, trials: [] }; }
function text(x, need) { return (x === null && !need) || (typeof x === 'string' && x.length > 0 && x.length <= MAX_TEXT); }
/* What is wrong with an entry's fields, or null. */
function badEntry(e) {
  if (!B.isObject(e)) return 'entry';
  for (var k in e) if (k !== 'id' && FIELDS.indexOf(k) < 0) return k;
  if (!text(e.source, true)) return 'source'; if (!text(e.site, true)) return 'site'; if (!text(e.instrument, true)) return 'instrument'; if (!text(e.calibration, true)) return 'calibration'; if (!text(e.quantity, true)) return 'quantity';
  if (!Number.isFinite(e.t) || e.t < 0) return 't';
  if (e.tempC !== null && !Number.isFinite(e.tempC)) return 'tempC';
  if (!text(e.unit)) return 'unit'; if (!text(e.appearance)) return 'appearance'; if (!text(e.treatment)) return 'treatment'; if (!text(e.missing)) return 'missing';
  if (e.n !== null && !B.unitVector(e.n)) return 'n';
  if (e.value === null) return e.uncertainty !== null ? 'uncertainty' : e.missing === null && e.appearance === null ? 'missing' : null;
  if (!Number.isFinite(e.value)) return 'value';
  if (e.missing !== null) return 'missing'; if (e.unit === null) return 'unit';
  return Number.isFinite(e.uncertainty) && e.uncertainty >= 0 ? null : 'uncertainty';
}
function find(book, id) { return book.entries.filter(function (e) { return e.id === id; })[0] || null; }
/* Record a reading. Fields left out are null. A numeric reading needs a unit and an uncertainty. */
function add(book, fields) {
  if (!B.isObject(fields)) return B.fail('invalid', 'There is nothing to record.');
  var e = {}; FIELDS.forEach(function (k) { e[k] = fields[k] === undefined ? null : B.clone(fields[k]); });
  for (var k in fields) if (FIELDS.indexOf(k) < 0) return B.fail('invalid', 'The notebook has no field called ' + k + '.');
  if (typeof fields.value === 'number' && !Number.isFinite(fields.value)) return B.fail('invalid', 'That reading is not a number. Record it as missing with a reason.');
  var wrong = badEntry(e);
  if (wrong === 'missing' && e.value === null) return B.fail('missing-reason', 'Say why there is no reading. A blank is not a zero.');
  if (wrong) return B.fail('invalid', 'The reading needs a usable ' + wrong + '.', { field: wrong });
  if (book.entries.length >= MAX_ENTRIES) return B.fail('notebook-full', 'The notebook is full. Remove an entry you no longer need.');
  var next = B.clone(book); e = Object.assign({ id: 'e' + book.next }, e); next.next++; next.entries.push(e);
  return B.done({ book: next, entry: B.clone(e) });
}
/* Why two entries cannot be compared, or null. Between two sources the source may differ; nothing else may. */
function mismatch(a, b, between) {
  if (a.id === b.id) return B.fail('same-entry', 'Choose a second reading.');
  if (a.quantity !== b.quantity) return B.fail('different-quantity', 'These readings measure different things.');
  if (a.unit !== b.unit) return B.fail('different-unit', 'These readings use different units.');
  if (!between && a.source !== b.source) return B.fail('different-source', 'B came from a different source than A. A is still pinned. Take another sample from ' + a.source + '.');
  if (a.calibration !== b.calibration) return B.fail('different-calibration', 'The meter was calibrated differently for B. A is still pinned. Take B again with the same calibration.');
  if (a.tempC !== b.tempC) return B.fail('different-temperature', 'The samples were at different temperatures. A is still pinned. Bring B to ' + a.tempC + ' °C and read it again.');
  return null;
}
/* A missing value has no difference: the answer is "no reading", not a number. */
function compare(a, b, o) {
  var between = !!(o && o.between), no = mismatch(a, b, between); if (no) return no;
  if (a.missing !== null || b.missing !== null) return B.done({ kind: 'missing', resolved: false, difference: null, combined: null, text: 'One reading is missing, so there is no difference to report.' });
  if (a.value === null || b.value === null) return B.done({ kind: 'appearance', resolved: a.appearance !== b.appearance, difference: null, combined: null, text: a.appearance === b.appearance ? 'They look the same.' : 'A: ' + a.appearance + '. B: ' + b.appearance + '.' });
  var c = B.compareReadings(a.value, a.uncertainty, b.value, b.uncertainty);
  return B.done({ kind: 'value', resolved: c.resolved, difference: c.difference, combined: c.combined, larger: c.larger, text: c.resolved ? 'The ranges do not overlap. ' + (c.larger === 'b' ? 'B is higher.' : 'A is higher.') : 'The ranges overlap. This pair cannot show a change.' });
}
function pin(book, id) {
  if (!find(book, id)) return B.fail('unknown-entry', 'That entry is not in the notebook.');
  var next = B.clone(book); next.pinned = id; return B.done({ book: next });
}
/* Pair the pinned A with B. On a mismatch the notebook is unchanged, so A stays pinned. */
function pair(book, id, prediction) {
  var a = book.pinned && find(book, book.pinned), b = find(book, id);
  if (!a) return B.fail('no-pin', 'Pin reading A first.'); if (!b) return B.fail('unknown-entry', 'That entry is not in the notebook.');
  if (prediction !== undefined && prediction !== null && !text(prediction, true)) return B.fail('invalid', 'The prediction is empty or too long.');
  var c = compare(a, b); if (!c.ok) return Object.assign(c, { keptA: a.id });
  if (book.trials.length >= MAX_TRIALS) return B.fail('notebook-full', 'The trial list is full. Remove a trial you no longer need.');
  var next = B.clone(book), trial = { id: 't' + next.next++, a: a.id, b: b.id, prediction: prediction === undefined ? null : prediction, conclusion: null };
  next.trials.push(trial); return B.done({ book: next, trial: B.clone(trial), comparison: c });
}
/* A conclusion is written once per trial. A second thought is a new trial, so the first stays readable. */
function conclude(book, trialId, o) {
  var t = book.trials.filter(function (x) { return x.id === trialId; })[0]; if (!t) return B.fail('unknown-trial', 'That trial is not in the notebook.');
  if (t.conclusion) return B.fail('already-concluded', 'This trial has a conclusion. Compare again to add a new one.');
  if (!B.isObject(o) || !text(o.inference, true)) return B.fail('invalid', 'Write or choose what you infer.');
  if (o.next !== undefined && o.next !== null && !text(o.next, true)) return B.fail('invalid', 'The next test is empty or too long.');
  if (!Array.isArray(o.evidence) || !o.evidence.length || o.evidence.length > 6 || B.unique(o.evidence).length !== o.evidence.length || o.evidence.some(function (e) { return !find(book, e); })) return B.fail('invalid', 'Link one to six notebook entries as evidence.');
  var next = B.clone(book); next.trials.filter(function (x) { return x.id === trialId; })[0].conclusion = { inference: o.inference, evidence: o.evidence.slice(), next: o.next || null, guided: !!o.guided };
  return B.done({ book: next });
}
/* Removal is always the player's choice, and never breaks a trial. */
function remove(book, id) {
  var next = B.clone(book);
  if (book.trials.some(function (t) { return t.id === id; })) { next.trials = next.trials.filter(function (t) { return t.id !== id; }); return B.done({ book: next }); }
  if (!find(book, id)) return B.fail('unknown-entry', 'That entry is not in the notebook.');
  if (book.trials.some(function (t) { return t.a === id || t.b === id || (t.conclusion && t.conclusion.evidence.indexOf(id) >= 0); })) return B.fail('in-use', 'A trial uses this entry. Remove the trial first.');
  next.entries = next.entries.filter(function (e) { return e.id !== id; }); if (next.pinned === id) next.pinned = null; return B.done({ book: next });
}
/* Entries by site in order of first visit, then by time. */
function list(book) {
  var sites = B.unique(book.entries.map(function (e) { return e.site; }));
  return sites.map(function (s) { return { site: s, entries: book.entries.filter(function (e) { return e.site === s; }).sort(function (a, b) { return a.t - b.t || Number(a.id.slice(1)) - Number(b.id.slice(1)); }).map(B.clone) }; });
}
/* Reopen a trial with its entries and a fresh comparison. */
function open(book, id) {
  var t = book.trials.filter(function (x) { return x.id === id; })[0]; if (!t) return B.fail('unknown-trial', 'That trial is not in the notebook.');
  var a = find(book, t.a), b = find(book, t.b); return B.done({ trial: B.clone(t), a: B.clone(a), b: B.clone(b), comparison: compare(a, b) });
}
/* The first problem in stored data, or null. */
function problem(book) {
  if (!B.isObject(book) || !B.sameSet(Object.keys(book), ['next', 'entries', 'pinned', 'trials'])) return 'notebook';
  if (!Number.isSafeInteger(book.next) || book.next < 1 || !Array.isArray(book.entries) || book.entries.length > MAX_ENTRIES || !Array.isArray(book.trials) || book.trials.length > MAX_TRIALS) return 'notebook size';
  var ids = {}, i, e, t;
  function fresh(id, letter) { var n = typeof id === 'string' && id[0] === letter && /^[1-9]\d*$/.test(id.slice(1)) ? Number(id.slice(1)) : 0; if (!n || n >= book.next || ids[n]) return false; ids[n] = true; return true; }
  for (i = 0; i < book.entries.length; i++) { e = book.entries[i]; if (!B.isObject(e) || !fresh(e.id, 'e') || !B.sameSet(Object.keys(e), ['id'].concat(FIELDS)) || badEntry(e)) return 'notebook entry ' + (i + 1); }
  for (i = 0; i < book.trials.length; i++) {
    t = book.trials[i]; if (!B.isObject(t) || !fresh(t.id, 't') || !B.sameSet(Object.keys(t), ['id', 'a', 'b', 'prediction', 'conclusion']) || !text(t.prediction)) return 'notebook trial ' + (i + 1);
    var a = find(book, t.a), b = find(book, t.b); if (!a || !b || mismatch(a, b)) return 'notebook trial ' + (i + 1);
    var c = t.conclusion; if (c !== null && (!B.isObject(c) || !B.sameSet(Object.keys(c), ['inference', 'evidence', 'next', 'guided']) || !text(c.inference, true) || !text(c.next) || typeof c.guided !== 'boolean' || !Array.isArray(c.evidence) || !c.evidence.length || c.evidence.length > 6 || c.evidence.some(function (x) { return !find(book, x); }))) return 'notebook conclusion ' + (i + 1);
  }
  return book.pinned === null || find(book, book.pinned) ? null : 'notebook pin';
}
return { MAX_ENTRIES: MAX_ENTRIES, MAX_TRIALS: MAX_TRIALS, FIELDS: FIELDS, create: create, add: add, find: find, compare: compare, pin: pin, pair: pair, conclude: conclude, remove: remove, list: list, open: open, problem: problem };
});
