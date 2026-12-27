/* CC-07 r02: after a reload the open Investigator case still shows its last trial (review CC-07-r01, second finding).
   The real panel, story and figures on real host sessions. Each reload goes through the stored checkpoint slots or the export
   file into a new session and a new page. The DOM here has no layout: scrolling is checked in genesis-feedback.test.js, real
   fonts and screen readers in the browser checks. Usage: node qa/genesis-case-outcome.test.js */
'use strict';
const path = require('node:path'), assert = require('node:assert/strict');
const game = path.join(__dirname, '../game/genesis'), X = require(game + '/expedition'), core = require(game + '/core'), Session = require(game + '/host/session.js'), Checkpoint = require(game + '/host/checkpoint.js'), Story = require(game + '/host/story.js');
require(game + '/host/figures.js'); require(game + '/host/panel.js'); globalThis.GenesisExpedition = X;
const { Panel } = globalThis.GenesisHost, { Machine, Cases, Ranks } = X, CHANGES = Cases.CHANGES;
let count = 0; const test = (name, fn) => { fn(); count++; console.log('ok   ' + name); };

/* ---- a small DOM; every non-empty write to the status line is kept ---- */
function dom() {
  const ids = {}, doc = { writes: [], activeElement: null };
  class El {
    constructor(t) { this.tagName = t.toUpperCase(); this.children = []; this.dataset = {}; this.attrs = {}; this.on = {}; this.parentNode = null; this._t = ''; this.hidden = false; this.className = ''; }
    set textContent(v) { this._t = String(v); this.children.forEach(x => { x.parentNode = null; }); this.children = []; if (this.id === 'gx-mission-said' && v !== '') doc.writes.push(String(v)); }
    get textContent() { return [this._t, ...this.children.filter(x => !x.hidden).map(x => x.textContent)].filter(Boolean).join('\n'); }
    set innerHTML(v) { this.svg = v; } get firstChild() { return this.children[0] || null; } get lastChild() { return this.children[this.children.length - 1] || null; }
    get nextSibling() { const c = this.parentNode.children; return c[c.indexOf(this) + 1] || null; }
    setAttribute(k, v) { this.attrs[k] = String(v); } hasAttribute(k) { return k in this.attrs; } removeAttribute(k) { delete this.attrs[k]; } addEventListener(n, f) { this.on[n] = f; }
    appendChild(e) { return this.insertBefore(e, null); }
    insertBefore(e, at) { if (e.parentNode) e.parentNode.removeChild(e); this.children.splice(at ? this.children.indexOf(at) : this.children.length, 0, e); e.parentNode = this; return e; }
    removeChild(e) { this.children.splice(this.children.indexOf(e), 1); e.parentNode = null; return e; }
    contains(e) { for (; e; e = e.parentNode) if (e === this) return true; return false; }
    all() { return this.children.flatMap(x => [x, ...x.all()]); }
    querySelector(q) { return this.all().find(e => q[0] === '.' ? e.className.split(' ').includes(q.slice(1)) : e.tagName === q.toUpperCase()) || null; }
    focus() { doc.activeElement = this; }
  }
  const box = ids['gx-mission'] = new El('details'), put = (into, tag, id) => { const e = ids[id] = new El(tag); e.id = id; into.appendChild(e); };
  box.open = true; const head = new El('summary'); box.appendChild(head); put(head, 'span', 'gx-mission-title'); ['text', 'said'].forEach(x => put(box, 'p', 'gx-mission-' + x)); put(box, 'div', 'gx-mission-body');
  doc.createElement = t => new El(t); doc.getElementById = id => ids[id] || null; doc.box = box; return doc;
}
const disk = () => { const map = new Map(); return { getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => { map.set(k, String(v)); }, removeItem: k => { map.delete(k); } }; };
function open(storage) { const s = Session.create({ core, storage, expedition: X, missionSeed: 847291 }), r = s.start(); assert.equal(r.ok, true, r.reason); return s; }
function page(storage) {
  const s = open(storage), doc = dom(), errors = [], panel = Panel.create({ document: doc, session: s, Story, Machine, errors }); panel.render(true);
  const P = { s, doc, storage, errors, all: () => doc.box.all(), text: () => doc.box.textContent, json: () => JSON.stringify(s.mission()), find: id => P.all().find(e => e.id === id) || null,
    trial: () => { const e = P.find('gx-mission-trial'); return e ? e.textContent : null; },
    note: () => /Tried so far: .*/.exec(P.text())[0],
    press: (label, key) => { const b = P.all().find(e => e.tagName === 'BUTTON' && e.textContent === label && (!key || e.dataset.mid.startsWith(key))); assert.ok(b, 'no button ' + label); doc.writes.length = 0; b.on.click(); return P; },
    run: (change, control) => P.press(CHANGES[change], 'case.change').press(control ? 'Yes' : 'No', 'case.control').press('Run three days') };
  return P;
}
/* The page is closed and opened again from the two stored slots. */
function reload(P) { const before = P.json(); P.s.pause('test'); const w = P.s.save('pause'); assert.ok(w.ok, w.reason); const Q = page(P.storage); assert.equal(Q.json(), before, 'the mission changed on reload'); quiet(Q); return Q; }
/* The export file is opened on another device. */
function carry(P) { const before = P.json(), file = JSON.parse(JSON.stringify(P.s.export())), d = disk(), r = open(d).import(file); assert.equal(r.ok, true, r.reason); const Q = page(d); assert.equal(Q.json(), before, 'the mission changed in the export'); quiet(Q); return Q; }
function quiet(Q) { assert.deepEqual(Q.doc.writes, [], 'something was announced on load'); assert.equal(Q.find('gx-mission-said').textContent, ''); assert.deepEqual(Q.errors, []); }

const c = (answer, ...evidence) => ({ answer, evidence }), must = (m, ...as) => as.reduce((s, a) => { const r = Machine.act(s, a); assert.equal(r.ok, true, 'setup ' + a.op + ': ' + r.reason); return r.state; }, m);
const solve = (m, topic) => { m = must(m, { op: 'case.open', topic, story: true }); const w = Cases.TOPICS[topic].solve(Ranks._case(m.ranks, m.seed)); return must(m, ...w.runs.map(setup => ({ op: 'case.run', setup })), ...w.observed.map(id => ({ op: 'case.observe', id })), { op: 'case.submit', answer: w.answer }); };
function diagnose(site) {
  let m = must(Machine.create({ seed: 847291 }), { op: 'breaker.on' }, { op: 'power.apply', on: ['radio', 'droneBay'] }, { op: 'beat.complete' }, { op: 'rescue.fire', u: [2, 0] }, { op: 'rescue.fire', u: [2.5, 1] }, { op: 'recorder.clip' }, { op: 'beat.complete' }, { op: 'kite.recall' }, { op: 'power.apply', on: ['radio', 'telescope'] },
    ...['ship', 'vale', 'dropout'].map(record => ({ op: 'sky.observe', record })), { op: 'sky.silhouette', k: .1 }, { op: 'sky.explain', claims: { gap: c('sensor fault', 'dropout', 'vale'), dips: c('something crosses the star', 'ship', 'vale'), 'half-radius': c('a quarter of the missing light', 'silhouette') } },
    { op: 'sky.fit', which: 'first', k: .2 }, { op: 'sky.fit', which: 'second', k: .3 }, { op: 'sky.claim', claim: 'candidate' }, { op: 'recon.pass' }, { op: 'beat.complete' }, { op: 'site.choose', site }, { op: 'beat.complete' }, { op: 'landing.report', n: Machine.STATIONS[site].n.slice(), safe: true }, { op: 'beat.complete' }, { op: 'station.skip' }, { op: 'shelter.deploy' }, { op: 'hose.set', connected: true }, { op: 'sample.take', which: 'clear', wet: true }, { op: 'sample.take', which: 'cloudy', wet: true });
  m = solve(solve(m, 'observer'), 'technician'); assert.equal(Machine.objective(m).step, 'diagnose'); return m;
}
/* The mission is put into an expedition the way an exported file is opened, so what runs is a real session. */
function at(mission) { const d = disk(), s = open(d), rec = Checkpoint.unwrap(s.export()).record; rec.mission = JSON.parse(JSON.stringify(mission)); const r = s.import(Checkpoint.wrap(rec)); assert.equal(r.ok, true, r.reason); return page(d); }
const RAW = new RegExp('\\b(' + Object.keys(CHANGES).filter(k => k !== 'none').join('|') + ')\\b');
function saw(P, change, control) {
  const v = Machine.caseView(P.s.mission()), r = v.runs[v.runs.length - 1].result, t = P.trial(); assert.ok(t, 'no last trial on the page');
  const tray = (name, x) => name + ' tray is ' + x.appearance + ', leaf firmness ' + x.turgor + ' %. ' + (x.recovered ? 'It recovered.' : 'It has not recovered.');
  assert.ok(t.includes('Change: ' + CHANGES[change] + '. Time: three days.'), t); assert.ok(t.includes(tray('The changed', r.changed)), t);
  assert.ok(t.includes(control ? tray('The unchanged', r.unchanged) : 'No unchanged tray was kept'), t); assert.ok(t.includes(r.feedback), t);
  assert.ok(P.note().includes(CHANGES[change]), P.note()); assert.doesNotMatch(P.text(), RAW); assert.doesNotMatch(P.text(), /undefined|NaN|null|\[object/);
  P.all().filter(e => P.find('gx-mission-trial').contains(e)).concat(P.find('gx-mission-trial')).forEach(e => { assert.equal(e.attrs.role, undefined); assert.equal(e.attrs['aria-live'], undefined); }); return r;
}
function both(P, change, control) {
  const r = saw(P, change, control), t = P.trial(); for (const Q of [reload(P), carry(P)]) { saw(Q, change, control); assert.equal(Q.trial(), t, 'the trial reads differently after a reload'); assert.equal(Q.note(), P.note()); assert.equal(Q.find('gx-mission-outcome'), null, 'the copy beside the button belongs to a press'); }
  return r;
}

const FIX = { 'excess salts': 'flush-salt', 'poor root aeration': 'open-drain', 'open return line': 'reconnect-return' };
for (const site of ['ridge', 'basin']) {
  const start = () => at(diagnose(site)).press('Find what is holding the plant back'), fixOf = P => FIX[Ranks._case(P.s.mission().ranks, P.s.mission().seed).cause];
  test(site + ': a fresh case with no trial shows none, before and after a reload', () => { const P = start(); for (const Q of [P, reload(P), carry(P)]) { assert.equal(Q.trial(), null); assert.equal(Q.note(), 'Tried so far: none.'); } });
  test(site + ': a successful trial, said once, is still on the page after a reload and in the export', () => {
    const P = start(), fix = fixOf(P); P.run(fix, true); assert.equal(P.doc.writes.length, 1, 'said once'); const r = both(P, fix, true); assert.equal(r.fixed, true); assert.equal(P.doc.writes[0], r.feedback); assert.match(P.trial(), /The unchanged tray is .*has not recovered/);
  });
  test(site + ': a failed trial stays on the page too', () => { const P = start().run('more-water', true); assert.equal(P.doc.writes.length, 1); assert.equal(both(P, 'more-water', true).fixed, false); });
  test(site + ': a trial with no unchanged tray says so', () => { const P = start(), fix = fixOf(P); P.run(fix, false); assert.equal(both(P, fix, false).unchanged, null); });
  test(site + ': of several trials the last is shown in full and the earlier ones in a line; a new trial after a reload is said once', () => {
    const P = start(), fix = fixOf(P); P.run('more-water', true).run('none', false); both(P, 'none', false); assert.match(P.trial(), /Earlier trial 1: Double the drip\. The changed tray did not recover\./); assert.equal(P.note(), 'Tried so far: Double the drip; Change nothing.');
    const Q = reload(P).run(fix, true); assert.equal(Q.doc.writes.length, 1); both(Q, fix, true); assert.match(Q.trial(), /Earlier trial 2: Change nothing\./);
    /* The bench keeps its last trial when it is cleared, and that is the one a conclusion is judged by. */
    Q.press('Clear the bench display'); both(Q, fix, true); assert.doesNotMatch(Q.trial(), /Earlier/);
  });
  test(site + ': a case set aside takes its trial away, and the same step opened again starts empty', () => {
    const P = start().run('refill-only', true).press('Set this case aside'); for (const Q of [P, reload(P), carry(P)]) { assert.equal(Q.trial(), null); assert.doesNotMatch(Q.text(), /Tried so far/); }
    const Q = reload(P).press('Find what is holding the plant back'); assert.equal(Q.trial(), null); assert.equal(Q.note(), 'Tried so far: none.');
  });
  test(site + ': a free-flight case keeps its trial; an instrument the case lacks is not given away by the trial', () => {
    const P = at(must(diagnose(site), { op: 'case.open', topic: 'investigator' })); P.run('refill-only', true); both(P, 'refill-only', true); assert.doesNotMatch(P.trial(), /salt|moisture|µS|litre|\bL\b/i);
  });
}
console.log('PASS: ' + count + ' genesis case outcome tests.');
