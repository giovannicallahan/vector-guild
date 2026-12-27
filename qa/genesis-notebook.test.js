/* CC-06: the read-only field notebook view. Usage: node qa/genesis-notebook.test.js */
const path = require('node:path'), assert = require('node:assert/strict');
const game = path.join(__dirname, '../game/genesis'), X = require(game + '/expedition'), Notebook = require(game + '/host/notebook.js'), M = X.Machine;
let count = 0; const test = (name, fn) => { fn(); count++; console.log('ok   ' + name); };
function played() { let m = M.create({ seed: 847291 }); const act = (op, more) => { const r = M.act(m, Object.assign({ op, t: 10, n: [0, 0, 1] }, more)); assert.equal(r.ok, true, op + ': ' + r.reason); m = r.state; };
  act('breaker.on'); act('power.apply', { on: ['telescope'] }); act('power.apply', { on: ['droneBay', 'radio'] }); act('stripe.choose', { stripe: 'teal' }); act('beat.complete');
  for (const u of [[1.5, 0], [2, 0], [1.5, .5], [2.5, 1]]) act('rescue.fire', { u }); act('recorder.clip'); act('beat.complete'); act('kite.recall'); act('power.apply', { on: ['radio', 'telescope'] }); for (const record of ['dropout', 'ship', 'vale']) act('sky.observe', { record }); return m; }
test('an empty or missing notebook says so and lists nothing', () => {
  for (const m of [null, {}, M.create({ seed: 1 })]) { const r = Notebook.read(m); assert.equal(r.count, 0); assert.deepEqual(r.items, []); assert.match(r.empty, /Nothing is written down yet/); }
});
test('each reading is shown with its instrument, number, unit and uncertainty; a reading not taken gives its reason, never zero', () => {
  const m = played(), before = JSON.stringify(m), r = Notebook.read(m); assert.equal(r.count, 3); assert.equal(r.empty, ''); assert.equal(JSON.stringify(m), before, 'reading changes nothing');
  assert.match(r.items[0].title, /^Dip of the dimming star by ship telescope$/); assert.match(r.items[0].detail, /^Not taken: the ship sensor dropped out\./); assert.doesNotMatch(r.items[0].detail, /\b0\b/);
  assert.match(r.items[1].detail, /^4 % of starlight ± 0\.2\. Seen: one dip, then the same dip again/); assert.match(r.items[2].title, /Vale's recorder/);
  for (const it of r.items) assert.doesNotMatch(it.title + it.detail, /undefined|null|\[object/);
});
test('the list is written as text into the dialog, so a save file can never add markup', () => {
  const made = [], el = () => { const e = { children: [], textContent: '', appendChild(c) { e.children.push(c); } }; made.push(e); return e; }, list = el(), note = el();
  const doc = { getElementById: id => id === 'gx-notebook-list' ? list : id === 'gx-notebook-note' ? note : null, createElement: el }, m = played(); m.notebook.entries[1].appearance = '<img src=x onerror=alert(1)>';
  Notebook.fill(doc, m); assert.equal(list.children.length, 3); assert.equal(note.textContent, '3 readings.'); assert.match(list.children[1].children[1].textContent, /<img src=x/); assert.ok(!('innerHTML' in list.children[1].children[1]));
});
test('a concluded trial is written in words, whatever shape the record has', () => {
  const m = played(); m.notebook.trials = [{ id: 't1', a: 'e1', b: 'e2', prediction: 'the same dip', conclusion: { inference: 'the dip repeats', evidence: ['e1', 'e2'], next: 'watch a third pass', guided: true } }, { id: 't2', a: 'e1', b: 'e3', prediction: null, conclusion: null }, { id: 't3', conclusion: 'old words' }, { id: 't4', conclusion: 7 }];
  const r = Notebook.read(m), t = r.items.slice(3).map(x => x.detail); assert.equal(t[0], 'Trial 1: predicted the same dip. Concluded: the dip repeats. From: e1, e2. Next: watch a third pass. With guidance.'); assert.equal(t[1], 'Trial 2: No conclusion yet.'); assert.match(t[2], /Concluded: old words\.$/);
  for (const x of r.items) assert.doesNotMatch(x.title + x.detail, /object Object|undefined/);
});
console.log('PASS: ' + count + ' notebook tests.');
