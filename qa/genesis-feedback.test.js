/* CC-07: what the player sees and hears after pressing a button in the mission panel (CX-07 findings 4 and 7).
   The real panel, story and figures over the real Machine, on a small DOM that stacks its boxes from top to bottom, so
   scrolling inside a 390 x 844 panel can be checked. Real fonts, wrapping, focus rings and screen readers are for the
   browser checks. Usage: node qa/genesis-feedback.test.js */
'use strict';
const path = require('node:path'), fs = require('node:fs'), assert = require('node:assert/strict');
const game = path.join(__dirname, '../game/genesis'), X = require(game + '/expedition'), Story = require(game + '/host/story.js');
require(game + '/host/figures.js'); require(game + '/host/panel.js'); globalThis.GenesisExpedition = X;
const { Panel } = globalThis.GenesisHost, { Machine, Cases, Ranks } = X;
let count = 0; const test = (name, fn) => { fn(); count++; console.log('ok   ' + name); };

/* ---- a small DOM with a top-to-bottom layout ---- */
const PANEL = 242, HEAD = 48, LINE = 24, WIDE = 42; /* a 390 x 844 panel: 42vh - 112 px, about 42 letters a line */
function dom(height) {
  const doc = { activeElement: null, writes: [], raf: [] }, ids = {};
  class El {
    constructor(t) { this.tagName = t.toUpperCase(); this.children = []; this.dataset = {}; this.attrs = {}; this.on = {}; this.parentNode = null; this._t = ''; this.hidden = false; this.className = ''; this._top = 0; this.clientTop = 0; }
    set textContent(v) { if (this.contains(doc.activeElement) && doc.activeElement !== this) doc.activeElement = doc.body; this._t = String(v); this.children.forEach(x => { x.parentNode = null; }); this.children = []; if (this.id === 'gx-mission-said' && v !== '') doc.writes.push(String(v)); }
    get textContent() { return this._t + this.children.map(x => x.textContent).join(' '); }
    set innerHTML(v) { this.svg = v; } get firstChild() { return this.children[0] || null; } get lastChild() { return this.children[this.children.length - 1] || null; }
    get nextSibling() { const c = this.parentNode.children; return c[c.indexOf(this) + 1] || null; }
    setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; } hasAttribute(k) { return k in this.attrs; } removeAttribute(k) { delete this.attrs[k]; }
    addEventListener(n, f) { this.on[n] = f; }
    appendChild(e) { return this.insertBefore(e, null); }
    insertBefore(e, at) { if (e === at) return e; if (e.parentNode) e.parentNode.removeChild(e, true); const i = at ? this.children.indexOf(at) : this.children.length; assert.ok(i >= 0, 'insertBefore: not a child'); this.children.splice(i, 0, e); e.parentNode = this; return e; }
    removeChild(e, moving) { if (!moving && e.contains(doc.activeElement)) doc.activeElement = doc.body; this.children.splice(this.children.indexOf(e), 1); e.parentNode = null; return e; }
    contains(e) { for (; e; e = e.parentNode) if (e === this) return true; return false; } get isConnected() { return doc.body.contains(this); }
    all() { return this.children.flatMap(x => [x, ...x.all()]); }
    querySelector(q) { return this.all().find(e => q[0] === '.' ? e.className.split(' ').includes(q.slice(1)) : e.tagName === q.toUpperCase()) || null; }
    focus() { doc.activeElement = this; if (box.contains(this) && box.on.focusin) box.on.focusin(); }
    click() { assert.ok(this.isConnected && !this.hidden, 'a press on something that is not there'); this.focus(); this.on.click(); frames(); }
    tall() { if (this.hidden) return 0; if (this.svg) return 200; if (this.tagName === 'SUMMARY') return HEAD; if (this.children.length) return this.children.reduce((s, c) => s + c.tall(), 0); return this._t ? Math.ceil(this._t.length / WIDE) * LINE + (this.tagName === 'BUTTON' ? 24 : 12) : 0; }
    get scrollTop() { return this._top; } set scrollTop(v) { this._top = Math.max(0, Math.min(v, Math.max(0, this.children.reduce((s, c) => s + c.tall(), 0) - this.clientHeight))); }
    get clientHeight() { return height || PANEL; }
    getBoundingClientRect() {
      if (this === box) return { top: 0, bottom: this.clientHeight, height: this.clientHeight }; if (this.tagName === 'SUMMARY') { const t = box.hasAttribute('data-fold-head') ? -box.scrollTop : 0; return { top: t, bottom: t + HEAD, height: HEAD }; }
      let y = -box.scrollTop; for (let e = this; e !== box; e = e.parentNode) for (const c of e.parentNode.children) { if (c === e) break; y += c.tall(); }
      return { top: y, bottom: y + this.tall(), height: this.tall() };
    }
  }
  const box = new El('details'), frames = () => { while (doc.raf.length) doc.raf.shift()(); }; doc.frames = frames;
  doc.createElement = t => new El(t); doc.body = new El('body'); doc.defaultView = { requestAnimationFrame: f => doc.raf.push(f), addEventListener() {} };
  const put = (parent, tag, id) => { const e = ids[id] = new El(tag); e.id = id; parent.appendChild(e); return e; };
  box.id = 'gx-mission'; ids['gx-mission'] = box; box.open = true; doc.body.appendChild(box); const head = new El('summary'); box.appendChild(head); put(head, 'span', 'gx-mission-title');
  put(box, 'p', 'gx-mission-text'); put(box, 'p', 'gx-mission-said'); put(box, 'div', 'gx-mission-body');
  doc.getElementById = id => ids[id] || null; doc.activeElement = doc.body; doc.box = box; return doc;
}
function page(m, height) {
  const doc = dom(height), errors = []; let mission = m, panel = null; const n = Machine.STATIONS.basin.n;
  const session = { hasStory: () => true, state: () => ({ n }), mission: () => mission, scenes: { scene: () => 'surface' }, route: () => Machine.route(mission, n), world: { height: () => 1, seaLevel: 0 }, isFreeFlight: () => false, freeFlight() {},
    /* As launch.js does: the page redraws the panel as soon as the mission changes, before the reply is written. */
    missionAct: a => { const r = Machine.act(mission, a); if (r.ok) { mission = r.state; panel.render(); } return r; }, sample: which => session.missionAct({ op: 'sample.take', which, wet: true }) };
  panel = Panel.create({ document: doc, session, Story, Machine, errors }); panel.render(true); doc.frames();
  const P = { doc, panel, box: doc.box, errors, mission: () => mission, id: i => doc.getElementById(i), said: () => doc.getElementById('gx-mission-said').textContent,
    buttons: () => doc.getElementById('gx-mission-body').all().filter(e => e.tagName === 'BUTTON'), button: re => { const b = P.buttons().find(x => re.test(x.attrs['aria-label'] || x.textContent)); assert.ok(b, 'no button ' + re + ': ' + P.buttons().map(x => x.textContent).join(' | ')); return b; },
    line: () => doc.box.all().find(e => e.id === 'gx-mission-outcome') || null, back: () => doc.box.all().find(e => e.id === 'gx-mission-back'),
    /* Scrolls as a thumb does, until the button is in the middle, and presses it. */
    press: re => { const b = P.button(re), r = b.getBoundingClientRect(); P.box.scrollTop += r.top - (HEAD + P.box.clientHeight - r.height) / 2; doc.writes.length = 0; P.pressed = b.dataset.mid; b.click(); return P; },
    more: (label, times) => { for (let i = 0; i < times; i++) P.press(new RegExp('^' + label + ', more$')); },
    seen: e => { const r = e.getBoundingClientRect(), top = P.box.hasAttribute('data-fold-head') ? 0 : HEAD; return Math.max(0, Math.min(r.bottom, P.box.clientHeight) - Math.max(r.top, top)) / Math.max(1, r.height); } };
  return P;
}
const must = (m, ...as) => as.reduce((s, a) => { const r = Machine.act(s, a); assert.equal(r.ok, true, 'setup ' + a.op + ': ' + r.reason); return r.state; }, m);
const c = (answer, ...evidence) => ({ answer, evidence });
const powered = () => must(Machine.create({ seed: 847291 }), { op: 'breaker.on' });
const rescue = () => must(powered(), { op: 'power.apply', on: ['radio', 'droneBay'] }, { op: 'beat.complete' });
const records = () => must(rescue(), { op: 'rescue.fire', u: [2, 0] }, { op: 'rescue.fire', u: [2.5, 1] }, { op: 'recorder.clip' }, { op: 'beat.complete' }, { op: 'kite.recall' }, { op: 'power.apply', on: ['radio', 'telescope'] });
const solve = (m, topic) => { m = must(m, { op: 'case.open', topic, story: true }); const w = Cases.TOPICS[topic].solve(Ranks._case(m.ranks, m.seed)); return must(m, ...w.runs.map(setup => ({ op: 'case.run', setup })), ...w.observed.map(id => ({ op: 'case.observe', id, record: true })), { op: 'case.submit', answer: w.answer }); };
const bay = () => { let m = must(records(), ...['ship', 'vale', 'dropout'].map(record => ({ op: 'sky.observe', record })), { op: 'sky.silhouette', k: .1 }, { op: 'sky.explain', claims: { gap: c('sensor fault', 'dropout', 'vale'), dips: c('something crosses the star', 'ship', 'vale'), 'half-radius': c('a quarter of the missing light', 'silhouette') } },
  { op: 'sky.fit', which: 'first', k: .2 }, { op: 'sky.fit', which: 'second', k: .3 }, { op: 'sky.claim', claim: 'candidate' }, { op: 'recon.pass' }, { op: 'beat.complete' }, { op: 'site.choose', site: 'basin' }, { op: 'beat.complete' }, { op: 'landing.report', n: Machine.STATIONS.basin.n.slice(), safe: true }, { op: 'beat.complete' }, { op: 'station.skip' }, { op: 'shelter.deploy' }, { op: 'hose.set', connected: true }, { op: 'sample.take', which: 'clear', wet: true }, { op: 'sample.take', which: 'cloudy', wet: true });
  for (const t of ['observer', 'technician', 'investigator']) m = solve(m, t);
  return must(m, ...['day', 'night', 'full', 'scale'].map(span => ({ op: 'air.observe', span })), { op: 'air.explain', claims: { respires: c('day and night', 'night', 'full'), viable: c('a full day and night', 'full'), crew: c('no', 'scale') } }); };

/* The outcome is in sight beside the pressed button, the keyboard is still on it, and it was said once. */
function beside(P, re) {
  const line = P.line(), at = P.doc.activeElement; assert.ok(line && !line.hidden, 'no outcome beside the button'); assert.match(line.textContent, re);
  assert.equal(at.dataset.mid, P.pressed, 'the keyboard moved to ' + at.textContent); assert.ok(at.isConnected); assert.equal(at.nextSibling, line, 'the outcome is not next to the button');
  assert.equal(P.seen(at), 1, 'the pressed button is out of sight'); assert.equal(P.seen(line.firstChild), 1, 'the outcome is out of sight'); once(P); return line;
}
function once(P) { assert.deepEqual(P.doc.writes, [P.said()], 'said once'); assert.deepEqual(P.errors, []); const l = P.line(); if (l) l.all().concat(l).forEach(e => { assert.equal(e.attrs.role, undefined); assert.equal(e.attrs['aria-live'], undefined); }); }

test('overload, 900 W of 600 W: the refusal is beside the switches; See the result and Back to the controls go there and back', () => {
  const P = page(powered()); P.press(/^Drone bay/); P.press(/^Radio/); P.press(/^Telescope/); P.press(/Set the switches/);
  beside(P, /900 W and 600 W is available. It is 300 W too much/); assert.ok(P.seen(P.id('gx-mission-said')) < 1, 'this case is the scrolled one');
  P.button(/See the result/).click(); assert.equal(P.doc.activeElement, P.back()); assert.equal(P.seen(P.back()), 1); assert.ok(P.seen(P.box.querySelector('.gx-m-figure')) > .3, 'the chart is not in sight');
  assert.equal(P.doc.writes.length, 1, 'looking at the result does not say it again');
  P.back().click(); assert.equal(P.doc.activeElement.dataset.mid, P.pressed); assert.equal(P.seen(P.doc.activeElement), 1); assert.equal(P.back().hidden, true); assert.equal(P.seen(P.line().firstChild), 1);
});
test('a missed rescue: the miss stays beside Send Kite while the next try is set, and the retry replaces it', () => {
  const P = page(rescue()); P.press(/Send Kite/); beside(P, /8\.00 m away at 4 s/); assert.match(P.id('gx-mission-body').textContent, /Last try: 0, 0 m\/s/);
  P.more('Along', 1); assert.deepEqual(P.doc.writes, ['Along 0.5 m/s']); assert.equal(P.doc.activeElement.attrs['aria-label'], 'Along, more'); assert.match(P.line().textContent, /8\.00 m away/);
  P.button(/See the result/).click(); assert.match(P.said(), /8\.00 m away/, 'the full result is back in its place'); P.back().click();
  P.press(/Send Kite/); beside(P, /6\.00 m away|old position/); assert.equal(P.box.all().filter(e => e.id === 'gx-mission-outcome').length, 1);
});
test('contact: the button is gone, so the outcome is with the next one, in sight and said once', () => {
  const P = page(must(rescue(), { op: 'rescue.fire', u: [2, 0] })); P.more('Along', 5); P.more('Across', 2); P.press(/Send Kite/);
  const line = P.line(), at = P.doc.activeElement; assert.match(line.textContent, /Contact at 4 s/); assert.match(at.textContent, /recorder/); assert.equal(line.nextSibling, at); assert.equal(P.seen(at), 1); assert.equal(P.seen(line.firstChild), 1); once(P);
});
test('a grow-bay trial: a short verdict beside Run, all readings one press away', () => {
  const P = page(must(bay(), { op: 'bay.set', key: 'water', value: 'cloudy' })); P.press(/Run two days and nights/); const line = beside(P, /^(Not yet\. Not ok: |The bay holds)/);
  assert.ok(line.firstChild.textContent.length < P.said().length); assert.match(P.said(), /mmol/); P.button(/See the result/).click(); assert.ok(P.seen(P.id('gx-mission-said')) > .5); P.back().click();
  P.press(/^Water: treated/); beside(P, /^Done\.$/); P.press(/Run two days and nights/); beside(P, /^(Not yet\.|The bay holds)/);
});
test('a button that changes its name keeps the keyboard in its place', () => {
  const P = page(bay()); P.press(/^Disconnect the hose/); assert.match(P.doc.activeElement.textContent, /^Connect the hose/); assert.equal(P.seen(P.doc.activeElement), 1); once(P);
});
test('an unfinished choice is answered beside the button and said once', () => {
  const P = page(must(records(), ...['ship', 'vale', 'dropout'].map(record => ({ op: 'sky.observe', record })))); P.press(/^Explain$/); const line = beside(P, /Answer “.*” first/); assert.equal(line.children.length, 1, 'there is no result to see');
});
test('the records step names all three, counts them, and keeps the unit', () => {
  const P = page(records()); const text = () => P.id('gx-mission-text').textContent, body = () => P.id('gx-mission-body').textContent;
  assert.match(text(), /three records: the ship telescope, Vale’s recorder and the gap record/); assert.match(body(), /0 of 3 read/);
  P.press(/ship telescope record/); beside(P, /4 % ± 0\.2 percentage points\. 1 of 3 read/); P.press(/Vale’s recorder/); beside(P, /4 % ± 0\.2 percentage points\. 2 of 3 read\. Still to read: the gap record/);
  assert.match(body(), /dimming star: 2 of 3 read/); assert.match(P.said(), /4 % ± 0\.2 percentage points.*2 of 3 read/); assert.match(text(), /gap record/);
  P.press(/gap record/); assert.match(P.said(), /gap.*sensor dropped out.*All 3 records are read/i); once(P); assert.equal(Machine.objective(P.mission()).step, 'explain-dips');
});
test('the folded opening invites the player to the breaker, and only there', () => {
  const P = page(Machine.create({ seed: 1 })), i = P.box.querySelector('.gx-m-invite'); assert.equal(i.hidden, false); assert.match(i.textContent, /Open Mission to find the breaker/); assert.equal(i.parentNode.tagName, 'SUMMARY');
  assert.ok(P.button(/Explore freely/)); P.press(/Close the breaker/); assert.equal(i.hidden, true); assert.equal(i.textContent, '');
  assert.match(fs.readFileSync(game + '/host/feedback.css', 'utf8'), /\[open\] \.gx-m-invite \{ display: none/);
});
test('with room for everything the outcome is not shown twice; in a very low panel it is still beside the button', () => {
  const P = page(powered(), 2000); P.press(/Set the switches/); assert.ok(P.line() === null || P.line().hidden); assert.equal(P.seen(P.id('gx-mission-said')), 1); once(P);
  const Q = page(rescue(), 160); Q.press(/Send Kite/); beside(Q, /8\.00 m/);
});
test('a brief outcome is never longer than the full one, never empty, and scrolling never animates', () => {
  let m = Machine.create({ seed: 5 }); for (const a of [{ op: 'breaker.on' }, { op: 'power.apply', on: ['radio', 'droneBay', 'telescope'] }, { op: 'beat.complete' }, { op: 'nothing' }]) { const r = Machine.act(m, a), after = r.ok ? r.state : m, b = Story.brief(a, r, after); assert.ok(b && b.length <= Story.feedback(a, r, after).length, a.op + ': ' + b); if (r.ok) m = r.state; }
  assert.doesNotMatch(fs.readFileSync(game + '/host/panel.js', 'utf8'), /smooth|scrollIntoView/);
});
console.log('PASS: ' + count + ' genesis feedback tests.');
