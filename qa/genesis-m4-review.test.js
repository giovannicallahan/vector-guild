/* M4: independent review of the Genesis story integration (host/session.js, story.js, panel.js, launch.js).
   sound() checks must pass. defect() checks state the wanted behaviour and are expected to fail until it is fixed: they
   are listed under KNOWN-DEFECT. Usage: node qa/genesis-m4-review.test.js [--strict]   (--strict: any defect exits 1)
   The panel runs on a very small stand-in for the DOM, so layout, real focus and screen readers are not covered. */
const path = require('node:path'), fs = require('node:fs'), assert = require('node:assert/strict');
const game = path.join(__dirname, '../game/genesis'), Session = require(game + '/host/session.js'), core = require(game + '/core'), X = require(game + '/expedition'), Story = require(game + '/host/story.js');
require(game + '/host/panel.js'); const Panel = globalThis.GenesisHost.Panel;
const { Machine, Cases, Ranks } = X, STRICT = process.argv.includes('--strict');
let passed = 0; const broken = [], known = [], fixed = [];
function sound(name, fn) { try { fn(); passed++; console.log('ok           ' + name); } catch (e) { broken.push(name); console.log('FAIL         ' + name + '\n             ' + String(e.message).split('\n')[0]); } }
function defect(id, name, fn) { try { fn(); fixed.push(id); console.log('NOT SEEN     ' + id + ' ' + name); } catch (e) { known.push(id); console.log('KNOWN-DEFECT ' + id + ' ' + name + '\n             ' + String(e.message).split('\n')[0]); } }

/* ---- helpers ---- */
const DT = 1 / 30, SEED = 847291;
function disk(map = new Map()) { return { map, getItem: k => map.has(k) ? map.get(k) : null, setItem(k, v) { if (this.deny) throw new Error('full'); map.set(k, String(v)); }, removeItem: k => { map.delete(k); } }; }
function open(d, more) { const ev = [], s = Session.create({ core, storage: d || disk(), expedition: X, missionSeed: SEED, onEvent: (n, x) => ev.push([n, x]), ...more }), r = s.start(); assert.equal(r.ok, true, r.reason); s.events = ev; return s; }
const run = (s, sec) => { for (let i = 0; i < Math.round(sec / DT); i++) s.tick(DT); };
const until = (s, done, limit, what) => { for (let i = 0; !done(); i++) { assert.ok(i * DT < limit, 'setup: not done in ' + limit + ' s: ' + what); s.tick(DT); } };
const place = (s, n) => { const st = s.state(); st.n = core.unit(n); st.h = core.tangent(st.n, st.h); st.mode = 'walk'; st.vel = [0, 0, 0]; };
const c = (answer, ...evidence) => ({ answer, evidence });
const PIN = Machine.STATIONS.basin.n;
const SOLVE = topic => m => { m = must(m, { op: 'case.open', topic, story: true }); return finish(m); };
function must(m, a) { const r = Machine.act(m, a); assert.equal(r.ok, true, 'setup: ' + a.op + ': ' + r.reason); return r.state; }
function finish(m) { const w = Cases.TOPICS[m.ranks.active.topic].solve(Ranks._case(m.ranks, m.seed)); w.runs.forEach(setup => { m = must(m, { op: 'case.run', setup }); }); w.observed.forEach(id => { m = must(m, { op: 'case.observe', id, record: true }); }); return must(m, { op: 'case.submit', answer: w.answer }); }
/* The whole story as Machine operations. path(stop) returns the state just before the first operation called `stop`. */
const SCRIPT = [
  { op: 'breaker.on' }, { op: 'power.apply', on: ['radio', 'droneBay'] }, { op: 'beat.complete', as: 'to-rescue' }, { op: 'rescue.fire', u: [2, 0] }, { op: 'rescue.fire', u: [2.5, 1], as: 'plane' }, { op: 'recorder.clip' }, { op: 'beat.complete', as: 'to-transit' },
  { op: 'kite.recall' }, { op: 'power.apply', on: ['radio', 'telescope'], as: 'telescope' }, { op: 'sky.observe', record: 'ship' }, { op: 'sky.observe', record: 'vale' }, { op: 'sky.observe', record: 'dropout' }, { op: 'sky.silhouette', k: .1 },
  { op: 'sky.explain', claims: { gap: c('sensor fault', 'dropout', 'vale'), dips: c('something crosses the star', 'ship', 'vale'), 'half-radius': c('a quarter of the missing light', 'silhouette') } },
  { op: 'sky.fit', which: 'first', k: .2 }, { op: 'sky.fit', which: 'second', k: .3, as: 'second' }, { op: 'sky.claim', claim: 'candidate' }, { op: 'recon.pass' }, { op: 'beat.complete', as: 'to-survey' },
  { op: 'site.choose', site: 'basin' }, { op: 'beat.complete', as: 'to-landing' }, { op: 'landing.report', n: PIN.slice(), safe: true }, { op: 'beat.complete', as: 'to-habitat' }, { op: 'station.skip' }, { op: 'shelter.deploy' }, { op: 'hose.set', connected: true },
  { op: 'sample.take', which: 'clear', wet: true }, { op: 'sample.take', which: 'cloudy', wet: true, as: 'cloudy' }, { as: 'observer', fn: SOLVE('observer') }, { as: 'technician', fn: SOLVE('technician') }, { as: 'investigator', fn: SOLVE('investigator') },
  { op: 'air.observe', span: 'day' }, { op: 'air.observe', span: 'night' }, { op: 'air.observe', span: 'full' }, { op: 'air.observe', span: 'scale' }, { op: 'air.explain', claims: { respires: c('day and night', 'night', 'full'), viable: c('a full day and night', 'full'), crew: c('no', 'scale') } },
  { op: 'bay.set', key: 'water', value: 'treated' }, { op: 'bay.run' }, { op: 'bay.inspect' }, { op: 'module.choose', module: 'greenhouse' }, { op: 'beat.complete', as: 'to-signal' },
  { op: 'signal.isolate', method: 'reference' }, { op: 'signal.archive' }, { op: 'signal.reply', slot: 4 }, { op: 'signal.test', pattern: [1, 0, 1, 1] }, { op: 'arrival.check' }, { op: 'beat.complete', as: 'to-dock' },
  { op: 'cross' }, { op: 'dock.focus', lamp: 'beacon' }, { op: 'dock.focus', lamp: 'service' }, { op: 'dock.inspect' }, { op: 'beat.complete', as: 'to-return' }, { op: 'home' }, { op: 'beat.complete', as: 'to-open' }];
function walk(seed, each, stop) { let m = Machine.create({ seed }); for (const st of SCRIPT) { if (stop && (st.as === stop || (!st.as && st.op === stop))) return m; each && each(m); if (st.fn) m = st.fn(m); else { const a = Object.assign({}, st); delete a.as; m = must(m, a); } } each && each(m); assert.ok(!stop, 'setup: no step ' + stop); return m; }
const upto = (stop, seed = SEED) => walk(seed, null, stop), ended = (seed = SEED) => walk(seed);
const ctx = (m, ui, more) => ({ mission: m, Machine, ui: ui || {}, scene: 'surface', route: Machine.route(m, PIN), wet: false, free: false, ...more });
const controls = (m, ui, more) => Story.view(ctx(m, ui, more)).sections.flatMap(x => x.controls);

/* ---- a small DOM ---- */
function dom() {
  const doc = { activeElement: null, writes: {}, built: 0 };
  class El { constructor(t) { this.tagName = t.toUpperCase(); this.children = []; this.dataset = {}; this.attrs = {}; this.on = {}; this.parent = null; this._t = ''; this.hidden = false; doc.built++; }
    set textContent(v) { this._t = String(v); if (this.contains(doc.activeElement) && doc.activeElement !== this) doc.activeElement = doc.body; this.children.forEach(x => { x.parent = null; }); this.children = []; if (this.id && v !== '') (doc.writes[this.id] = doc.writes[this.id] || []).push(String(v)); }
    get textContent() { return this._t + this.children.map(x => x.textContent).join(' '); }
    setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
    addEventListener(n, f) { this.on[n] = f; } appendChild(e) { e.parent = this; this.children.push(e); return e; }
    contains(e) { for (; e; e = e.parent) if (e === this) return true; return false; } get isConnected() { return doc.body.contains(this); }
    all() { return this.children.flatMap(x => [x, ...x.all()]); }
    querySelector(q) { const m = /^\[data-mid="(.*)"\]$/.exec(q); return this.all().find(e => m ? e.dataset.mid === m[1].replace(/\\(.)/g, '$1') : e.tagName === q.toUpperCase()) || null; }
    focus() { doc.activeElement = this; } click() { if (this.isConnected) this.on.click(); } }
  doc.createElement = t => new El(t); doc.body = new El('body'); const ids = {};
  ['gx-mission', 'gx-mission-title', 'gx-mission-text', 'gx-mission-said', 'gx-mission-body'].forEach(id => { const e = ids[id] = new El('div'); e.id = id; doc.body.appendChild(e); }); doc.getElementById = id => ids[id] || null; doc.activeElement = doc.body; return doc;
}
/* A page: a real panel over a real session, or over a stand-in session holding a prepared mission. */
function page(m) {
  const doc = dom(), said = []; let mission = m, at = PIN.slice(), wet = false;
  const session = { hasStory: () => true, state: () => ({ n: at }), mission: () => mission, scenes: { scene: () => 'surface' }, route: () => Machine.route(mission, at), world: { height: () => wet ? -1 : 1, seaLevel: 0 }, isFreeFlight: () => false,
    missionAct: a => { const r = Machine.act(mission, a); if (r.ok) mission = r.state; return r; }, sample: which => session.missionAct({ op: 'sample.take', which, wet }), freeFlight: () => {} };
  const panel = Panel.create({ document: doc, session, Story, Machine, say: t => said.push(t) }), body = doc.getElementById('gx-mission-body'); panel.render(true);
  const P = { doc, panel, body, said, session, mission: () => mission, move: n => { at = core.unit(n); }, wet: v => { wet = v; }, status: () => doc.getElementById('gx-mission-said').textContent,
    buttons: () => body.all().filter(e => e.tagName === 'BUTTON'), button: re => { const b = P.buttons().find(x => re.test(x.textContent)); assert.ok(b, 'no button ' + re + ' in: ' + P.buttons().map(x => x.textContent).join(' | ')); return b; },
    group: label => { const g = body.all().find(e => e.attrs['aria-label'] === label && e.attrs.role === 'group'); assert.ok(g, 'no group ' + label); return g; }, option: (label, text) => P.group(label).children.find(e => e.tagName === 'BUTTON' && e.textContent === text), pressed: () => P.buttons().filter(b => b.attrs['aria-pressed'] === 'true').map(b => b.parent.attrs['aria-label'] + ' = ' + b.textContent) };
  return P;
}

/* ================= sound ================= */
sound('every step of every beat has its own panel section, and every offered operation has a shape the Machine accepts', () => {
  const seen = new Set(), all = new Set(); Machine.BEATS.forEach(b => { const s = Machine.create({ seed: 1 }); s.beat = b; Machine.missing(s).forEach(x => all.add(x.step)); });
  walk(SEED, m => { const v = Story.view(ctx(m)); if (v.step) { seen.add(v.step); assert.ok(v.sections.some(x => x.note || x.controls.length), v.step); }
    v.sections.flatMap(x => x.controls).filter(x => x.kind === 'do' && x.action).forEach(x => { const r = Machine.act(m, x.action); assert.ok(r.ok || !['invalid', 'unknown-op'].includes(r.code), x.label + ': ' + r.reason); }); });
  const cases = fs.readFileSync(game + '/host/story.js', 'utf8'); [...all].forEach(x => assert.ok(cases.includes("case '" + x + "'"), 'no case for ' + x)); assert.ok(seen.size >= all.size - 1, 'walked ' + seen.size + ' of ' + all.size);
});
const outputs = [];
sound('feedback for every operation, good and bad input, at every point of the story: no undefined, [object, NaN or null', () => {
  const values = { on: [[], ['radio'], ['telescope'], ['radio', 'droneBay', 'telescope'], 'x'], stripe: ['teal', 'red'], u: [[0, 0], [2, 0], [2.5, 1], [3, 3], [1.5, .5], 'x'], record: ['ship', 'vale', 'dropout', 'x', true], k: [.05, .2, .3, 2], claims: [{}, SCRIPT.find(x => x.op === 'sky.explain').claims, SCRIPT.find(x => x.op === 'air.explain').claims], which: ['first', 'second', 'clear', 'cloudy'], claim: ['candidate', 'need-more', 'confirmed'], name: ['Haven', ''], site: ['ridge', 'basin'], n: [PIN], safe: [true, false], connected: [true, false], wet: [true, false], key: ['water', 'drain', 'lampHours'], value: ['cloudy', 'filtered', 'treated', 'open', 'closed', 0, 12], span: ['day', 'night', 'full', 'scale'], module: ['observatory', 'greenhouse'], method: ['direction', 'reference', 'louder'], slot: [1, 4, 9], pattern: [[0, 0, 0, 0], [1, 1, 1, 0], [1, 0, 1, 0]], lamp: ['beacon', 'service'], topic: Ranks.TOPIC_IDS, story: [true, false], level: [1, 2, 3], answer: [{}, { claims: {} }], setup: [{ steps: ['filter'], tempC: 25 }, { steps: ['filter', 'desalinate'], tempC: 35 }, { change: 'flush-salt', control: true }, { change: 'none', control: false }, {}], id: ['X.eye', 'X.meter', 'before.meter', 'after.meter', 'light', 'appearance', 'x'], entry: [{}], prediction: ['x'], trial: ['x'], conclusion: ['x'] };
  const states = []; walk(SEED, m => states.push(m)); ['observer', 'technician', 'investigator'].forEach(t => { const m = must(ended(), { op: 'case.open', topic: t }); states.push(m); if (t === 'technician') states.push(must(m, { op: 'case.run', setup: { steps: ['filter'], tempC: 25 } })); });
  const fields = {}; Machine.act && Machine.available(states[0]).forEach(x => { fields[x.op] = x.fields; });
  const bad = new Set(); states.forEach((m, i) => { for (const op in fields) { let list = [{ op }]; fields[op].forEach(f => { list = list.flatMap(a => (values[f] || [1]).map(v => Object.assign({}, a, { [f]: v }))); }); if (i % 4 && list.length > 40) list = list.filter((_, j) => j % 5 === 0);
    list.forEach(a => { let r; try { r = Machine.act(m, a); } catch (e) { bad.add('THROWS ' + op + ': ' + e.message); return; } const t = Story.feedback(a, r); outputs.push([op, t, r.ok]); if (!t || /undefined|\[object|NaN|null/.test(t)) bad.add(op + ': ' + t); }); } });
  assert.deepEqual([...bad], []); assert.ok(outputs.length > 5000, 'only ' + outputs.length);
});
sound('no "main" or pressed style marks an answer before the player chooses', () => {
  walk(SEED, m => controls(m).filter(x => /sky\.claim|signal\.|module\.choose|site\.choose/.test(x.action && x.action.op || '')).forEach(x => assert.ok(!x.pressed && (!x.main || x.action.op === 'signal.archive'), x.label)));
  ['observer', 'technician', 'investigator'].forEach(t => { const P = page(must(ended(), { op: 'case.open', topic: t })); assert.deepEqual(P.pressed(), [], 'nothing preselected in a first ' + t + ' case'); });
});
sound('two unaided cases give the rank, a hint makes the case guided, clearing the investigator bench does not change credit', () => {
  let m = ended(7); m = finish(must(m, { op: 'case.open', topic: 'observer' })); assert.deepEqual(m.ranks.earned.includes('observer'), true, 'story case plus one fresh case');
  let g = must(ended(7), { op: 'case.open', topic: 'observer' }); g = must(g, { op: 'case.help', level: 1 }); assert.equal(Machine.caseView(g).guided, true); g = finish(g); assert.equal(g.ranks.earned.includes('observer'), false);
  const three = clear => { let s = must(ended(7), { op: 'case.open', topic: 'investigator' }); for (const change of ['more-water', 'refill-only', 'none']) s = must(s, { op: 'case.run', setup: { change, control: true } }); if (clear) s = must(s, { op: 'case.clearRuns' }); s = finish(s); return s.ranks.topics.investigator.unaided; }; assert.equal(three(true), three(false));
});
sound('a refused save keeps the mission in memory and the next save stores it; reload mid-case keeps the case; free flight is saved', () => {
  const d = disk(), s = open(d); s.missionAct({ op: 'breaker.on' }); d.deny = true; s.missionAct({ op: 'power.apply', on: ['radio', 'droneBay'] }); assert.ok(s.events.some(([n]) => n === 'save-failed')); assert.equal(s.mission().flags.rescuePower, true); d.deny = false; assert.equal(s.save('pause').ok, true); s.missionAct({ op: 'case.open', topic: 'observer' }); s.missionAct({ op: 'case.observe', id: 'X.eye', record: true }); s.freeFlight(true);
  const t = open(d); assert.equal(JSON.stringify(t.mission()), JSON.stringify(s.mission())); assert.equal(t.isFreeFlight(), true); assert.equal(t.mission().ranks.active.observed.length, 1);
});
sound('a second tab: the losing tab stops writing, and taking over keeps its own mission whole', () => {
  const d = disk(), a = open(d); a.missionAct({ op: 'breaker.on' }); const b = open(d); b.missionAct({ op: 'stripe.choose', stripe: 'rose' }); a.missionAct({ op: 'stripe.choose', stripe: 'teal' }); assert.ok(a.events.some(([n]) => n === 'conflict')); assert.equal(open(d).mission().flags.stripe, 'rose'); assert.equal(a.takeOver().ok, true); assert.equal(open(d).mission().flags.stripe, 'teal');
});
sound('arrival and home are not reported in the air; reopening a parked ship is not a landing', () => {
  const d = disk(), s = open(d); s.go('orbit'); run(s, 1); assert.equal(s.events.filter(([n, x]) => n === 'mission' && /arrive|home/.test(x.action && x.action.op)).length, 0); assert.equal(s.mission().flags.landings, 0);
});
sound('focus stays on the same button through a redraw, an unchanged panel is not rebuilt, and text goes in as text', () => {
  const P = page(upto('recorder.clip')); P.button(/Clip/).focus(); const n = P.doc.built; P.panel.render(); P.panel.render(true); assert.equal(P.doc.built, n);
  const Q = page(upto('rescue.fire')); const more = Q.buttons().find(b => b.attrs['aria-label'] === 'Along, more'); more.focus(); more.click(); assert.equal(Q.doc.activeElement.attrs['aria-label'], 'Along, more'); assert.ok(Q.doc.activeElement.isConnected);
  assert.ok(!/innerHTML|insertAdjacentHTML|outerHTML|document\.write/.test(['panel', 'story', 'launch'].map(f => fs.readFileSync(game + '/host/' + f + '.js', 'utf8')).join('').replace('fg.innerHTML = fig.svg', '')), 'HTML from text');
  if (fs.existsSync(game + '/host/figures.js')) { const F = require(game + '/host/figures.js'), evil = '<img src=x onerror="1">', fig = F.forStep({ mission: { ranks: { active: {} } }, Machine: { caseView: () => ({ readings: [{ id: 'a', label: evil, source: evil, value: 1, unit: evil, uncertainty: 0 }] }) }, Expedition: X }); assert.ok(fig && !fig.svg.includes('<img'), 'a figure must escape its text'); delete globalThis.GenesisHost.Figures; }
});
sound('no syntax or built-ins newer than WebView 80 allows in this project', () => {
  for (const dir of ['host', 'expedition']) for (const f of fs.readdirSync(game + '/' + dir).filter(x => /\.js$/.test(x))) { const t = fs.readFileSync(game + '/' + dir + '/' + f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''); assert.ok(!/\w\?\.[a-zA-Z_(\[]|\?\?|\.flatMap\(|fromEntries|replaceAll|\.at\(|structuredClone|replaceChildren|=>/.test(t), dir + '/' + f); }
});
sound('M2 fixed: in orbit the descend key respects the travel limit, or the scene follows the ship', () => {
  const s = open(); s.go('orbit'); assert.equal(s.go('descent').ok, false); s.input.pulse('fall', 60); run(s, 60); assert.ok(s.scenes.scene() !== 'orbit' || s.place().elevation >= 250, 'scene orbit at ' + s.place().altitude.toFixed(1) + ' m above the ground, before a site is chosen');
});
sound('M2b fixed: the travel limit holds after free flight is switched off in the air', () => {
  const s = open(); s.go('orbit'); s.freeFlight(true); s.go('descent'); s.freeFlight(false); s.go('ascent'); assert.equal(s.go('descent').ok, false, 'ascent>descent has no guard: descending at beat ' + s.mission().beat + ' with free flight off');
});

/* ================= defects: each states what should be true ================= */
/* --- High --- */
defect('H1', 'evidence choices can be told apart: sample X and Y, before and after', () => {
  let m = must(upto('observer'), { op: 'case.open', topic: 'observer', story: true }); for (const id of ['X.meter', 'Y.meter']) m = must(m, { op: 'case.observe', id });
  const labels = controls(m).find(x => x.key === 'case.e.saltier').options.map(x => x.label); assert.equal(new Set(labels).size, labels.length, 'evidence buttons for X.meter and Y.meter read: ' + labels.join(' | '));
});
defect('H1b', 'technician: the text of the reading before and after treatment says which is which', () => {
  let m = must(upto('technician'), { op: 'case.open', topic: 'technician', story: true }); m = must(m, { op: 'case.run', setup: { steps: ['filter'], tempC: 25 } }); for (const id of ['before.meter', 'after.meter']) m = must(m, { op: 'case.observe', id });
  const t = controls(m).filter(x => x.kind === 'text').map(x => x.text.replace(/[\d.]+ µS.*/, '')); assert.notEqual(t[0], t[1], 'both readings read: "' + t[0] + '…"');
});
defect('H2', 'the panel shows the limits and signs that the answers are judged by', () => {
  const text = (stop, topic) => JSON.stringify(Story.view(ctx(must(upto(stop), { op: 'case.open', topic, story: true })))), missing = [];
  if (!/150/.test(text('observer', 'observer'))) missing.push('observer: clearBelow 150 µS/cm'); if (!/1000|1,000/.test(text('technician', 'technician'))) missing.push('technician: limits 10 mg/L and 1000 µS/cm'); if (!/pale|wilted|falling/.test(text('investigator', 'investigator'))) missing.push('investigator: signs of each cause and normal ranges'); assert.deepEqual(missing, [], 'in caseView().view and never shown: ' + missing.join('; '));
});
function threeWrong(m, topic) { m = must(m, { op: 'case.open', topic }); m = must(m, { op: 'case.observe', id: 'X.meter' }); const spec = Machine.caseView(m).view.claims, claims = {}; for (const k in spec) claims[k] = c(k === 'which-salt' ? 'table salt' : spec[k][0], 'X.meter'); for (let i = 0; i < 3; i++) m = must(m, { op: 'case.submit', answer: { claims } }); return must(m, { op: 'case.setAside' }); }
defect('H3', 'after three wrong conclusions and "Set this case aside" the panel offers the worked example that unlocks the topic', () => {
  const m = threeWrong(ended(), 'observer'), again = controls(m).find(x => /fresh observer/.test(x.label)), r = Machine.act(m, again.action); assert.equal(r.code, 'see-example'); assert.ok(controls(m).some(x => x.action && x.action.op === 'case.example'), 'the button answers "' + r.reason + '" and no control sends case.example; offered: ' + controls(m).map(x => x.label).join(' | '));
});
defect('H4', 'a fresh case starts with nothing chosen', () => {
  const P = page(ended()); P.button(/fresh observer/).click(); P.button(/^Read: Sample X, meter/).click(); P.option('Sample X has grit', 'yes').click(); P.button(/Set this case aside/).click(); P.button(/fresh observer/).click(); assert.deepEqual(P.pressed(), [], 'already pressed in the new case: ' + P.pressed().join(', '));
});
defect('H4b', 'a choice left over from an earlier case that is not on the screen is not submitted and cannot cost credit', () => {
  for (let seed = 1; seed < 400; seed++) {
    let m = ended(seed); m = must(m, { op: 'case.open', topic: 'investigator' }); const first = Cases.TOPICS.investigator.solve(Ranks._case(m.ranks, m.seed)); if (!first.answer.next) continue; m = finish(m); m = must(m, { op: 'case.open', topic: 'investigator' }); const w = Cases.TOPICS.investigator.solve(Ranks._case(m.ranks, m.seed)); if (!w.answer.next || !w.observed.includes(first.answer.next)) continue;
    w.observed.forEach(id => { m = must(m, { op: 'case.observe', id }); }); const ui = { 'case.cand': w.answer.candidates, 'case.next': first.answer.next }; for (const k in w.answer.against) ui['case.against.' + k] = w.answer.against[k];
    const list = controls(m, ui), pick = list.find(x => x.key === 'case.next'), a = list.find(x => x.kind === 'send' && x.label === 'Submit').build(ui); assert.ok(!pick.options.some(x => x.value === ui['case.next'])); if (a.error) return; const r = Machine.act(m, a);
    assert.notEqual(r.verdict, 'incorrect', 'seed ' + seed + ': hidden "' + ui['case.next'] + '" was sent, verdict ' + r.verdict + ', guided ' + Machine.caseView(r.state).guided); return;
  } assert.fail('setup: no seed');
});
/* --- Medium --- */
defect('M1', '"Show a worked example" shows the example', () => {
  const m = must(ended(), { op: 'case.open', topic: 'observer' }), a = { op: 'case.help', level: 3 }, r = Machine.act(m, a); assert.ok(r.example.readings.length); const t = Story.feedback(a, r) + JSON.stringify(Story.view(ctx(r.state))); assert.ok(/magnifier/i.test(Story.feedback(a, r)) || /example/i.test(JSON.stringify(Story.view(ctx(r.state)).sections.slice(0, -1))), 'the case becomes guided and the player reads only: ' + Story.feedback(a, r));
});
defect('M3', 'a treatment bench that is full can be cleared from the panel', () => {
  let m = must(ended(), { op: 'case.open', topic: 'technician' }); for (let i = 0; i < Ranks.MAX_RUNS; i++) m = must(m, { op: 'case.run', setup: { steps: ['stand'], tempC: 25 } }); const r = Machine.act(m, { op: 'case.run', setup: { steps: ['filter'], tempC: 25 } }); assert.equal(r.code, 'bench-full'); assert.ok(controls(m).some(x => x.action && x.action.op === 'case.clearRuns'), '"' + r.reason + '" and no control clears it');
});
defect('M4', 'evidence no longer on the screen after a second treatment is not sent', () => {
  const P = page(must(upto('technician'), { op: 'case.open', topic: 'technician', story: true })), treat = () => P.button(/Run the treatment/).click(); P.option('Steps, in this order', 'Filter').click(); P.option('Meter temperature', '25 °C').click(); treat(); P.button(/^Read: Before treatment, meter/).click(); P.button(/^Read: After treatment, meter/).click();
  const cite = (n, text) => { const g = P.body.all().filter(e => e.attrs['aria-label'] === 'Evidence for that')[n]; const b = g.children.filter(e => e.tagName === 'BUTTON'); (text === undefined ? b[b.length - 1] : b[text]).click(); }; cite(0); treat(); cite(1, 0); cite(2, 0); const g = P.body.all().find(e => e.attrs['aria-label'] === 'Evidence for that'); assert.ok(!g.children.some(e => e.attrs['aria-pressed'] === 'true'), 'setup: first question shows no evidence'); let sent = null; const real = P.session.missionAct; P.session.missionAct = a => { sent = a; return real(a); };
  P.option('Did the treatment meet the goal?', 'no').click(); P.option('The filter took out', 'nothing').click(); P.option('The salt is now', 'gone').click(); P.button(/^Submit$/).click(); assert.ok(!sent || !JSON.stringify(sent).includes('after.meter'), 'nothing is selected on screen and the form still counts it: ' + P.status());
});
defect('M5', 'the follow-up cases and later ranks promised by the story have a button', () => {
  const m = ended(), topics = controls(m).filter(x => x.action && x.action.op === 'case.open').map(x => x.action.topic), able = Ranks.TOPIC_IDS.filter(t => Machine.act(m, { op: 'case.open', topic: t }).ok); assert.deepEqual(able.filter(t => !topics.includes(t)), [], 'open in the Machine and not offered, so the second module cannot be earned: ' + able.filter(t => !topics.includes(t)).join(', '));
});
defect('M6', 'after Recall Kite the power switches show what is really on', () => {
  const P = page(upto('kite.recall')); P.button(/Recall Kite/).click(); const drone = P.option('Switch on (600 W in all)', 'Drone bay, 300 W'); assert.equal(drone.attrs['aria-pressed'] === 'true', P.mission().power.on.includes('droneBay'), 'the drone bay is off and its switch is shown on; adding the telescope then asks for 900 W');
});
defect('M7', 'a button is not replaced while it is being pressed (distance text changes as the ship drifts)', () => {
  const P = page(upto('station.skip')); P.move(Machine.STATIONS.ridge.n); P.panel.render(); const b = P.button(/assisted travel/); b.focus(); P.move(Machine.COAST.n); P.panel.render(); assert.ok(b.isConnected, 'the button under the finger was removed by the 500 ms redraw, so the browser sends no click');
});
defect('M8', '"Use assisted travel" brings the player to the site or says that it did not', () => {
  const P = page(upto('station.skip')); P.move(Machine.STATIONS.ridge.n); P.button(/assisted travel/).click(); assert.notEqual(P.status(), 'Done.', 'the status is "Done." and the player is still ' + Math.round(P.session.route().station) + ' m away');
});
defect('M9', 'a landing made in free flight counts, or the story asks again only when nothing is parked', () => {
  const s = open(); s.freeFlight(true); s.go('orbit'); assert.equal(s.go('descent').ok, true); until(s, () => !s.goal(), 90, 'descent'); let k = 0; until(s, () => { const l = s.landing(); if (l && l.reason === 'height' && k++ % 15 === 0) s.input.pulse('fall', .5); return !l || l.reason !== 'height'; }, 120, 'coming down'); assert.equal(s.land().ok, true, 'setup: ' + (s.landing() || {}).text); until(s, () => s.scenes.scene() === 'bridge', 60, 'touchdown');
  for (const st of SCRIPT) { if (st.op === 'landing.report') break; const a = Object.assign({}, st); delete a.as; assert.equal(s.missionAct(a).ok, true, 'setup ' + a.op); } s.go('surface'); run(s, 2); assert.equal(s.mission().beat, 'landing'); assert.ok(s.mission().flags.landing, 'parked on a checked spot, step "' + s.objective().step + '": the player must take off and land again');
});
defect('M10', 'every status sentence is announced once', () => {
  const P = page(upto('breaker.on')); P.button(/breaker/).click(); assert.equal((P.doc.writes['gx-mission-said'] || []).length + P.said.length, 1, 'written to two live regions: gx-mission-said (role=status) and, through o.say, gx-say (aria-live)');
});
defect('M11', 'the investigator bench shows both trays and the right length', () => {
  let m = must(upto('investigator'), { op: 'case.open', topic: 'investigator', story: true }); const a = { op: 'case.run', setup: { change: 'none', control: true } }, r = Machine.act(m, a), all = Story.feedback(a, r) + JSON.stringify(Story.view(ctx(r.state))); assert.equal(r.result.hours, 72); assert.ok(/unchanged tray (is|was|looks|:)/i.test(all) && !/two days/i.test(all), 'button "Run two days", result ' + r.result.hours + ' h; the unchanged tray is simulated and never shown');
});
defect('M12', 'a story case can be opened after a fresh case of the same topic (no panel path today)', () => {
  let m = upto('technician'), hit = null; for (let i = 0; i < 12 && !hit; i++) { m = must(m, { op: 'case.open', topic: 'technician' }); m = finish(m); if (m.ranks.topics.technician.lastKey === 'both') hit = m; } assert.ok(hit, 'setup'); const r = Machine.act(hit, { op: 'case.open', topic: 'technician', story: true }); assert.equal(r.ok, true); try { Machine.caseView(r.state); } catch (e) { assert.fail('case.open answers ok, then caseView, every case operation and restore throw: ' + e.message); }
});
/* --- Low --- */
defect('L1', 'the dock refusal is true once contact is made and the light is on', () => {
  const s = open(); s.go('orbit'); for (const st of SCRIPT) { if (st.as === 'to-dock') break; if (st.fn) { const topic = st.as; s.missionAct({ op: 'case.open', topic, story: true }); const m = s.mission(), w = Cases.TOPICS[topic].solve(Ranks._case(m.ranks, m.seed)); w.runs.forEach(setup => s.missionAct({ op: 'case.run', setup })); w.observed.forEach(id => s.missionAct({ op: 'case.observe', id })); s.missionAct({ op: 'case.submit', answer: w.answer }); } else { const a = Object.assign({}, st); delete a.as; const r = s.missionAct(a); assert.ok(r.ok, 'setup ' + a.op + ' ' + r.reason); } }
  assert.equal(s.mission().flags.safeArrival, true); const r = s.go('dock'); assert.ok(r.ok || !/until the relay has answered/.test(r.reason), r.reason);
});
defect('L2', 'the reading of the star keeps its unit', () => { const m = upto('sky.observe'), a = { op: 'sky.observe', record: 'ship' }; const t = Story.feedback(a, Machine.act(m, a)); assert.match(t, /4 ?%/, t); });
defect('L3', 'the sample key takes a sample', () => { const s = open(); s.act('sample'); assert.ok(s.events.some(([n, x]) => n === 'mission' && x.action.op === 'sample.take'), 'T only emits an action, and launch.js answers "This tool is not in the preview yet."'); });

const done = outputs.filter(x => x[1] === 'Done.').map(x => x[0]); console.log('\nfeedback samples: ' + outputs.length + '; accepted operations answered only by "Done.": ' + [...new Set(done)].join(', '));
console.log((broken.length ? 'FAIL: ' : 'PASS: ') + passed + ' sound checks, ' + broken.length + ' broken. KNOWN-DEFECT ' + known.length + ': ' + known.join(' ') + (fixed.length ? '. Not seen: ' + fixed.join(' ') : ''));
process.exit(broken.length || (STRICT && known.length) ? 1 : 0);
