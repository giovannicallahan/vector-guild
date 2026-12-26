/* Tests for the five-minute run (game/run.js): the mix, the once-a-day stardust, the end screen, the card driven
   through a small stand-in for the DOM with the real Foundations and Calculus 1 packs, and the wiring.
   Plain Node, no dependencies. Usage: node qa/run.test.js. The date is always injected (VG_DAILY_NOW). */
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const game = path.resolve(__dirname, '../game');
const read = f => fs.readFileSync(path.join(game, f), 'utf8');
const V2 = 'vector-guild-save-v2';
const plain = o => JSON.parse(JSON.stringify(o));
const packsWindow = {}; vm.runInNewContext(read('realms/packs.js'), { window: packsWindow });
const PACKS = packsWindow.VG_PACKS, SHARED = packsWindow.VG_REALM_SHARED;
let count = 0;
function test(name, fn) { try { fn(); count++; console.log('ok   ' + name); } catch (e) { console.error('FAIL ' + name); throw e; } }
function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const slice = solved => ({ solved, xp: 0, points: 0, tools: [], clean: [], revealed: [], landmarks: [], contracts: [], reviews: {}, errors: {}, rolls: {} });
const ids = n => Array.from({ length: n }, (_, i) => 'q' + String(i + 1).padStart(2, '0'));
const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h);

function logicOnly() { const window = {}; vm.runInNewContext(read('daily.js'), { window, Math }); vm.runInNewContext(read('run.js'), { window, Math, JSON }); return window; }
const entry = (realm, id) => ({ realm, id, key: realm + ':' + id, title: id, topic: '', stale: 10, misses: 0 });

test('the mix: five problems from five concepts or more, three otherwise, and realms take turns', () => {
  const w = logicOnly(), L = w.VGRun.logic;
  assert.equal(L.size(0), 3); assert.equal(L.size(2), 3); assert.equal(L.size(4), 4); assert.equal(L.size(5), 5); assert.equal(L.size(40), 5);
  const many = [...ids(8).map(id => entry('found', id)), ...ids(3).map(id => entry('calc1', id)), entry('la', 'q01')];
  for (let s = 1; s < 60; s++) {
    const got = L.choose(many, mulberry(s));
    assert.equal(got.length, 5); assert.equal(new Set(got.map(e => e.key)).size, 5, 'no concept twice');
    assert.equal(new Set(got.slice(0, 3).map(e => e.realm)).size, 3, 'the first three come from three realms');
  }
  const two = L.choose([entry('found', 'q01'), entry('found', 'q02')], mulberry(1));
  assert.equal(two.length, 3); assert.deepEqual(plain(two.map(e => e.id)).sort().slice(0, 2).length, 2);
  assert.equal(L.choose([], mulberry(1)).length, 0); assert.equal(L.choose(null, Math.random).length, 0);
});

test('stardust once per day for the first finished run; runs are unlimited and counted; a clock set back pays nothing', () => {
  const L = logicOnly().VGRun.logic, day = 20780;
  assert.equal(L.RULES.dust, 10);
  let r = L.settle({ dust: 5, earned: 50 }, day);
  assert.deepEqual(plain(r.events), [{ type: 'run', day, dust: 10 }]); assert.equal(r.meta.dust, 15); assert.equal(r.meta.earned, 60); assert.deepEqual(plain(r.meta.run), { paid: day, runs: 1 });
  r = L.settle(r.meta, day); assert.deepEqual(plain(r.events), []); assert.equal(r.meta.dust, 15); assert.equal(r.meta.run.runs, 2);
  r = L.settle(r.meta, day - 3); assert.deepEqual(plain(r.events), [], 'an earlier day'); assert.equal(r.meta.run.paid, day);
  r = L.settle(r.meta, day + 1); assert.equal(r.events.length, 1); assert.equal(r.meta.dust, 25);
  const input = { dust: 1, run: { paid: 'x', runs: -2, later: true } }, out = L.settle(input, day);
  assert.deepEqual(plain(out.meta.run), { paid: day, runs: 1, later: true }, 'damage is mended; unknown fields are kept'); assert.equal(input.dust, 1, 'the input is not changed');
  assert.deepEqual(plain(L.status(undefined, day, 2)), { locked: true, need: 1, bonus: true, runs: 0, best: null });
  assert.equal(L.status({ paid: day, runs: 3 }, day, 9).bonus, false); assert.equal(L.status({ paid: day, runs: 3 }, day + 1, 9).bonus, true);
});

test('honest rewards (4.4): a run pays only with 3 of 5 right; a clean run keeps the best time', () => {
  const L = logicOnly().VGRun.logic, day = 20780;
  assert.equal(L.needRight(5), 3); assert.equal(L.needRight(4), 3); assert.equal(L.needRight(3), 2);
  let r = L.settle({ dust: 0, earned: 0 }, day, { right: 2, total: 5, ms: 60000 });
  assert.deepEqual(plain(r.events), [], 'two of five pays nothing'); assert.equal(r.meta.dust, 0); assert.equal(r.short, true); assert.equal(r.meta.run.paid, null, 'the day\'s bonus is still to be had');
  assert.equal(r.meta.run.runs, 1, 'the run still counts'); assert.equal(r.best, null, 'not clean, so no best time');
  r = L.settle(r.meta, day, { right: 3, total: 5, ms: 61000 }); assert.equal(r.events.length, 1); assert.equal(r.meta.dust, 10); assert.equal(r.short, false);
  /* Clean runs: the first one is a new best; a slower one is not; a faster one is. */
  r = L.settle(r.meta, day, { right: 5, total: 5, ms: 90500 }); assert.deepEqual(plain(r.best), { ms: 90500, n: 5, isNew: true, prev: null }); assert.deepEqual(plain(r.meta.runBest), { ms: 90500, n: 5 });
  assert.equal(r.events.length, 0, 'today\'s stardust was already paid'); assert.equal(r.short, false);
  r = L.settle(r.meta, day, { right: 5, total: 5, ms: 95000 }); assert.equal(r.best.isNew, false); assert.equal(r.best.ms, 90500); assert.deepEqual(plain(r.meta.runBest), { ms: 90500, n: 5 });
  r = L.settle(r.meta, day, { right: 3, total: 3, ms: 20000 }); assert.equal(r.best.isNew, false, 'a shorter clean run does not beat a five-problem best');
  r = L.settle(r.meta, day, { right: 5, total: 5, ms: 80000 }); assert.equal(r.best.isNew, true); assert.deepEqual(plain(r.best.prev), { ms: 90500, n: 5 });
  assert.equal(L.status({}, day, 9, r.meta.runBest).best.ms, 80000); assert.equal(L.status({}, day, 9, { ms: -1, n: 5 }).best, null, 'a damaged best is ignored');
  assert.equal(L.clock(0), '0:00'); assert.equal(L.clock(61999), '1:01'); assert.equal(L.clock(3723000), '1:02:03');
  assert.equal(L.spoken(102000), '1 minute 42 seconds'); assert.equal(L.spoken(1000), '1 second'); assert.equal(L.spoken(120000), '2 minutes');
});

test('the end screen: how many right, and each missed concept once', () => {
  const L = logicOnly().VGRun.logic;
  const s = L.summary([{ ok: true, key: 'a' }, { ok: false, key: 'b', title: 'B' }, { ok: false, key: 'b', title: 'B' }, { ok: true, key: 'c' }, { ok: false, key: 'd', title: 'D' }]);
  assert.equal(s.right, 2); assert.equal(s.total, 5); assert.deepEqual(plain(s.revisit.map(x => x.key)), ['b', 'd']);
  assert.equal(L.endLine(s), '2 of 5 right. Good work.'); assert.equal(L.endLine(L.summary([{ ok: true }, { ok: true }, { ok: true }])), 'All 3 right. A clean run.');
  assert.doesNotMatch(L.endLine(L.summary([{ ok: false, key: 'x' }, { ok: false, key: 'y' }, { ok: false, key: 'z' }])), /fail|wrong|bad/i);
  assert.equal(L.endLine(L.summary(null)), '');
});

/* ---------- the card, with the real Foundations pack ---------- */
function node(tag) {
  const n = { tagName: String(tag).toUpperCase(), children: [], parentNode: null, attrs: {}, listeners: {}, className: '', hidden: false, value: '', disabled: false, _text: '',
    classList: { add(c) { if (!n.className.split(' ').includes(c)) n.className = (n.className + ' ' + c).trim(); } },
    setAttribute(k, v) { n.attrs[k] = String(v); }, getAttribute(k) { return k in n.attrs ? n.attrs[k] : null; },
    appendChild(c) { if (c.parentNode) c.parentNode.children.splice(c.parentNode.children.indexOf(c), 1); c.parentNode = n; n.children.push(c); return c; },
    insertBefore(c, ref) { c.parentNode = n; const i = ref ? n.children.indexOf(ref) : -1; if (i < 0) n.children.push(c); else n.children.splice(i, 0, c); return c; },
    contains(c) { for (let x = c; x; x = x.parentNode) if (x === n) return true; return false; },
    addEventListener(type, fn) { (n.listeners[type] = n.listeners[type] || []).push(fn); },
    click() { if (!n.disabled) (n.listeners.click || []).forEach(fn => fn({ preventDefault() {} })); }, focus() { n.focused = true; } };
  Object.defineProperty(n, 'textContent', { get() { return n._text + n.children.map(c => c.textContent).join(''); }, set(v) { n.children.forEach(c => { c.parentNode = null; }); n.children = []; n._text = String(v); } });
  return n;
}
const all = (n, t, out = []) => { if (t(n)) out.push(n); n.children.forEach(c => all(c, t, out)); return out; };
const byClass = (n, cls) => all(n, x => x.className.split(' ').includes(cls));
const btn = (host, text) => byClass(host, 'vgd-btn').find(b => b.textContent === text);
function pageWith(storage, clock, extra = {}) {
  const ls = { getItem: k => storage.has(k) ? storage.get(k) : null, setItem: (k, v) => storage.set(k, String(v)), removeItem: k => storage.delete(k) };
  const toasts = [], body = node('body');
  const document = { createElement: node, createTextNode: t => { const n = node('#text'); n._text = String(t); return n; }, getElementById: () => null, addEventListener() {}, hidden: false, body };
  const window = { localStorage: ls, VG_SEED: 1, VG_FIGURES: [], VG_PACK_ID: 'found', VG_DAILY_NOW: clock, addEventListener() {}, VGCollectionUI: { toast: t => { toasts.push(t); return true; } }, ...extra };
  const ctx = { window, document, Math, JSON, setTimeout };
  vm.runInNewContext(read('save-store.js'), ctx);
  for (const file of [...SHARED.before, ...PACKS.found.scripts, ...SHARED.after]) { if (file === 'collection/ui.js' || file === 'handson.js') continue; vm.runInNewContext(read(file), ctx); }
  vm.runInNewContext(read('run.js'), ctx);
  const out = { window, R: window.VGRun, C: window.VGCollection, S: window.VGSave, V: window.Variants, toasts, host: node('div'), last: null };
  const make = window.Variants.make; window.Variants.make = id => { const v = make(id); out.last = v; return v; };
  return out;
}

test('the card: locked under three solves, then five problems, one try each, an end screen, and 10 stardust once a day', () => {
  const storage = new Map([[V2, JSON.stringify({ v: 2, seed: 1, intro: true, realms: { found: slice(ids(2)) } })]]);
  let nowIs = at(2026, 11, 26, 9);
  let p = pageWith(storage, () => nowIs); p.R.mount(p.host, { heading: 'h2' });
  assert.equal(byClass(p.host, 'vgr')[0].attrs['data-state'], 'locked'); assert.match(p.host.textContent, /Solve 1 more mission to open it\./); assert.equal(byClass(p.host, 'vgd-btn').length, 0);
  storage.set(V2, JSON.stringify({ v: 2, seed: 1, intro: true, realms: { found: slice(ids(8)) } }));
  p = pageWith(storage, () => nowIs); p.R.mount(p.host, { heading: 'h2' }); p.C.settle();
  const dust0 = p.C.dust();
  assert.match(p.host.textContent, /Quick run/); assert.match(p.host.textContent, /Get 3 of 5 right in your first good run today for 10 stardust\./); assert.match(p.host.textContent, /there is no time limit/);
  const made = []; const realMake = p.V.make; p.V.make = id => { const v = realMake(id); made.push(v); return v; };
  btn(p.host, 'Start a run').click();
  for (let i = 0; i < 5; i++) {
    assert.match(p.host.textContent, new RegExp('Problem ' + (i + 1) + ' of 5 · Foundations'));
    const input = byClass(p.host, 'vgd-input')[0], label = byClass(p.host, 'vgd-label')[0], fb = byClass(p.host, 'vgd-feedback')[0];
    assert.equal(label.htmlFor, input.id); assert.equal(fb.attrs['aria-live'], 'polite'); assert.equal(input.id, 'vgr-answer', 'its own ids, not the daily card\'s');
    if (i === 0) { btn(p.host, 'Check').click(); assert.equal(fb.textContent, 'Enter a number first.'); }
    if (i === 1) { input.value = String(made[i].target + 1000); btn(p.host, 'Check').click(); assert.match(fb.textContent, /^Not this time: /); }
    else if (i === 3) { btn(p.host, 'Show me').click(); assert.equal(fb.attrs['data-ok'], 'no'); }
    else { input.value = String(made[i].target); btn(p.host, 'Check').click(); assert.match(fb.textContent, /^Correct\. /); }
    assert.equal(byClass(p.host, 'vgd-btn').filter(b => !b.hidden && b.textContent === 'Check').length, 0, 'one try');
    btn(p.host, i === 4 ? 'See how it went' : 'Next problem').click();
  }
  assert.equal(made.length, 5); assert.equal(new Set(made.map(v => v.id)).size, 5, 'five different concepts');
  assert.match(p.host.textContent, /3 of 5 right\. Good work\. Time: \d+ seconds?\./); assert.match(p.host.textContent, /\+10 stardust for today’s first good run\./);
  assert.equal(byClass(p.host, 'vgr-best').length, 0, 'not a clean run, so no best time');
  assert.equal(byClass(p.host, 'vgr-list')[0].children.length, 2, 'two to revisit');
  assert.equal(p.C.dust(), dust0 + 10); assert.equal(p.S.meta().run.runs, 1); assert.deepEqual(plain(p.toasts), ['+10 stardust · quick run']);
  assert.ok(p.S.meta().played.includes(p.window.VGDaily.today()), 'a run counts as a day played');
  assert.equal(p.S.meta().daily, undefined, 'the daily review is untouched');
  /* Another run the same day: no more stardust, and the card says so kindly. */
  btn(p.host, 'Another run').click();
  for (let i = 0; i < 5; i++) { btn(p.host, 'Show me').click(); btn(p.host, i === 4 ? 'See how it went' : 'Next problem').click(); }
  assert.doesNotMatch(p.host.textContent, /\+10 stardust/); assert.equal(p.C.dust(), dust0 + 10); assert.equal(p.S.meta().run.runs, 2);
  btn(p.host, 'Done').click(); assert.match(p.host.textContent, /Today’s run stardust is already yours\. Runs are unlimited/);
  /* The next day pays again. */
  nowIs = at(2026, 11, 27, 9); p.R.refresh(); assert.match(p.host.textContent, /Get 3 of 5 right in your first good run today for 10 stardust\./);
  /* A clean run: the time is staged as a new best, and kept. Then a run with too few right does not pay. */
  btn(p.host, 'Start a run').click(); answerAll(p);
  assert.match(p.host.textContent, /All 5 right\. A clean run\./); assert.equal(byClass(p.host, 'vgr-best').length, 1);
  assert.equal(byClass(p.host, 'vgr-pick').length, 0, 'a clean run has nothing to rematch');
  assert.ok(byClass(p.host, 'vgr-best')[0].className.includes('is-new')); assert.match(p.host.textContent, /New best! Your first clean run\./);
  assert.equal(p.S.meta().runBest.n, 5); assert.ok(p.S.meta().runBest.ms > 0);
  nowIs = at(2026, 11, 28, 9); const d1 = p.C.dust(); btn(p.host, 'Another run').click();
  for (let i = 0; i < 5; i++) { btn(p.host, 'Show me').click(); btn(p.host, i === 4 ? 'See how it went' : 'Next problem').click(); }
  assert.equal(p.C.dust(), d1, 'none right: no stardust'); assert.match(p.host.textContent, /Get 3 of 5 right to earn today’s 10 stardust\. Try another run\./);
  btn(p.host, 'Done').click(); assert.match(p.host.textContent, /Best clean run: \d+:\d\d\./);
});
/* Answers every problem of the run on screen with the right value. */
function answerAll(p) {
  for (let i = 0; i < 6 && btn(p.host, 'Check'); i++) {
    byClass(p.host, 'vgd-input')[0].value = String(p.last.target); btn(p.host, 'Check').click();
    (btn(p.host, 'Next problem') || btn(p.host, 'See how it went')).click();
  }
}

test('the card: a run finished in another tab first is not paid twice', () => {
  const storage = new Map([[V2, JSON.stringify({ v: 2, seed: 1, intro: true, realms: { found: slice(ids(5)) } })]]), clock = () => at(2026, 11, 26, 9);
  const a = pageWith(storage, clock), b = pageWith(storage, clock); a.C.settle(); const d0 = a.C.dust();
  const day = a.window.VGDaily.today();
  assert.equal(a.R._finish(day).length, 1); assert.equal(b.R._finish(day).length, 0); assert.equal(b.C.dust(), d0 + 10);
});

/* Plays a whole run with "Show me" on every problem. */
function playRun(p) { (btn(p.host, 'Start a run') || btn(p.host, 'Another run')).click(); for (let i = 0; byClass(p.host, 'vgd-btn').some(b => b.textContent === 'Show me' && !b.hidden); i++) { btn(p.host, 'Show me').click(); (btn(p.host, 'Next problem') || btn(p.host, 'See how it went')).click(); } }

test('rematch: missed and shown skills get new problems, worked feedback and a path back to the original result', () => {
  const storage = new Map([[V2, JSON.stringify({ v: 2, seed: 1, intro: true, realms: { found: slice(ids(5)) } })]]);
  let timers = 0, idle = 0, writes = 0;
  const p = pageWith(storage, () => at(2026, 11, 26), {
    setInterval() { return ++timers; }, clearInterval() { timers--; }
  });
  const host = p.host, first = c => byClass(host, c)[0], click = t => btn(host, t).click();
  const feel = [], problems = [];
  p.window.VGFeel = { hit: () => feel.push('hit'), miss: () => feel.push('miss'), hold: () => feel.push('hold') };
  p.R.mount(host, { embedded: true, onIdle() { idle++; } });
  p.C.settle(); p.R.start();
  assert.equal(timers, 1);
  for (let i = 0; i < 5; i++) {
    problems.push(p.last);
    if (i === 1) click('Show me');
    else { first('vgd-input').value = String(p.last.target + (i === 0 ? 1000 : 0)); click('Check'); }
    click(i === 4 ? 'See how it went' : 'Next problem');
  }
  assert.equal(timers, 0);
  const saved = [...storage], original = first('vgr'), picks = byClass(host, 'vgr-pick');
  p.window.localStorage.setItem = () => { writes++; };
  assert.equal(picks.length, 2); assert.match(host.textContent, /3 of 5 right.*\+10 stardust.*0 of 2 solved/);
  picks[1].click();
  assert.equal(first('vgr').attrs['data-state'], 'rematch'); assert.equal(p.R.busy(), true);
  assert.equal(p.last.id, problems[1].id);
  assert.notDeepEqual([p.last.prompt, p.last.setup], [problems[1].prompt, problems[1].setup]);
  assert.equal(first('vgr-clock'), undefined); assert.equal(first('vgr-review'), undefined);
  assert.ok(!host.textContent.includes(p.last.formula), 'no worked answer in advance');
  const shown = p.last;
  p.R.refresh(); p.R.start(); assert.equal(p.last, shown, 'an active rematch survives refresh and start');
  const input = first('vgd-input');
  assert.equal(input.attrs['aria-describedby'], first('vgd-feedback').id);
  input.value = '1/0'; click('Check'); assert.equal(first('vgd-feedback').textContent, 'Enter a number first.');
  input.value = '-111111'; click('Check'); click('Show me');
  assert.match(first('vgd-feedback').textContent, /^Not this time/);
  assert.ok(first('vgd-feedback').textContent.includes(shown.formula));
  assert.equal(first('vgr-review').href, 'realm.html?realm=found&review=' + shown.id);
  assert.equal(first('vgr-count').textContent, '0 of 2 solved');
  const retry = btn(host, 'Try new numbers'); retry.click();
  const different = p.last; retry.click(); assert.equal(p.last, different, 'stale presses cannot advance');
  assert.equal(different.id, shown.id); assert.notDeepEqual([different.prompt, different.setup], [shown.prompt, shown.setup]);
  click('Show me'); assert.equal(first('vgr-count').textContent, '0 of 2 solved');
  click('Try new numbers');
  const fresh = first('vgd-input'); fresh.value = (p.last.target * 2) + '/2';
  fresh.listeners.keydown[0]({ key: 'Enter', preventDefault() {} });
  assert.equal(first('vgr-count').textContent, '1 of 2 solved');
  assert.ok(first('vgd-feedback').textContent.includes(p.last.formula));
  click('Next rematch'); assert.equal(p.last.id, problems[0].id);
  first('vgd-input').value = String(p.last.target); click('Check');
  assert.equal(first('vgr-count').textContent, '2 of 2 solved'); assert.equal(btn(host, 'Next rematch'), undefined);
  click('Run results');
  assert.equal(first('vgr'), original); assert.equal(p.R.busy(), false);
  assert.match(host.textContent, /3 of 5 right.*\+10 stardust.*2 of 2 solved/);
  assert.equal(byClass(host, 'is-solved').length, 2); assert.ok(picks[0].focused);
  picks[0].click(); first('vgd-input').value = String(p.last.target); click('Check');
  assert.equal(first('vgr-count').textContent, '2 of 2 solved', 'replays do not double-count a skill');
  click('Run results'); picks[1].click(); click('Run results'); click('Done');
  assert.equal(idle, 2); assert.equal(host.hidden, true); assert.equal(timers, 0);
  assert.equal(writes, 0); assert.deepEqual([...storage], saved);
  assert.deepEqual(feel, ['miss', 'miss', 'hit', 'hit', 'hit'], 'only scored run problems touch the combo');
  assert.deepEqual(p.toasts, ['+10 stardust · quick run'], 'the reward appears only once');
});

test('rematch: a solved voyage uses the exact missed stage without changing practice rolls, clean solves or run rewards', () => {
  const storage = new Map([[V2, JSON.stringify({ v: 2, seed: 1, intro: true, realms: { kitchen: slice(['v1', 'v2', 'v3']) } })]]);
  const p = pageWith(storage, () => at(2026, 11, 26)), ctx = { window: p.window };
  for (const file of ['gen-core.js', 'voyages/frontier.js', 'voyages.js']) vm.runInNewContext(read(file), ctx);
  const V = p.window.MCVoyage, draw = V.draw, made = [];
  V.draw = (id, n, ...args) => { const q = draw(id, n, ...args); made.push({ n, q }); return q; };
  p.R.mount(p.host); playRun(p);
  assert.equal(made.length, 3); assert.equal(p.S.meta().run.paid, null);
  const saved = [...storage], picked = made[1];
  byClass(p.host, 'vgr-pick')[1].click();
  const rematch = made.at(-1);
  assert.equal(rematch.n, picked.n); assert.notEqual(rematch.q.prompt, picked.q.prompt); assert.notEqual(rematch.q.answer, picked.q.answer);
  assert.ok(p.host.textContent.includes(rematch.q.prompt)); assert.ok(!p.host.textContent.includes(rematch.q.solution));
  byClass(p.host, 'vgd-input')[0].value = String(rematch.q.answer).replace('.', ','); btn(p.host, 'Check').click();
  assert.ok(p.host.textContent.includes(rematch.q.solution));
  assert.equal(byClass(p.host, 'vgr-review')[0].href, 'voyage.html?realm=kitchen&mission=v' + (picked.n + 1));
  btn(p.host, 'Run results').click();
  assert.equal(byClass(p.host, 'is-solved').length, 1);
  assert.deepEqual([...storage], saved);
});

test('rematch: repeated skills get one row and a stuck or missing generator never reveals a duplicate', () => {
  const storage = new Map([[V2, JSON.stringify({ v: 2, seed: 1, intro: true, realms: { found: slice(['q01', 'q01a', 'q01b']) } })]]);
  const p = pageWith(storage, () => at(2026, 11, 26)), host = p.host;
  p.R.mount(host); playRun(p);
  assert.equal(byClass(host, 'vgr-pick').length, 1);
  let attempts = 0;
  const last = p.last, saved = [...storage];
  p.V.make = () => { attempts++; return last; };
  byClass(host, 'vgr-pick')[0].click();
  assert.ok(attempts > 0 && attempts <= 16); assert.match(host.textContent, /different problem is unavailable/);
  assert.equal(byClass(host, 'vgd-input').length, 0); assert.ok(!host.textContent.includes(last.formula));
  assert.equal(byClass(host, 'vgr-review')[0].href, 'realm.html?realm=found&review=q01');
  btn(host, 'Run results').click();
  p.V.make = () => { throw new Error('missing model'); };
  byClass(host, 'vgr-pick')[0].click();
  assert.match(host.textContent, /unavailable/); btn(host, 'Run results').click();
  p.V.make = () => ({ ...last, setup: last.setup + ' New scenario.' });
  byClass(host, 'vgr-pick')[0].click();
  assert.match(host.textContent, /New scenario\./, 'a genuinely different question can have an invariant answer');
  btn(host, 'Run results').click(); assert.deepEqual([...storage], saved);
});

test('a run finished after midnight is settled on the day it finishes, for the bonus and the day played', () => {
  const storage = new Map([[V2, JSON.stringify({ v: 2, seed: 1, intro: true, realms: { found: slice(ids(8)) } })]]);
  let nowIs = at(2026, 11, 23, 23); nowIs.setMinutes(59);
  const p = pageWith(storage, () => nowIs); p.R.mount(p.host, { heading: 'h2' }); p.C.settle();
  const mon = p.window.VGDaily.today(), d0 = p.C.dust();
  btn(p.host, 'Start a run').click();
  nowIs = at(2026, 11, 24, 0); nowIs.setMinutes(1);
  answerAll(p);
  const tue = mon + 1, m = p.S.meta();
  assert.equal(m.run.paid, tue, 'the bonus is Tuesday\'s'); assert.ok(m.played.includes(tue) && !m.played.includes(mon), 'Tuesday is the day played');
  assert.equal(p.C.dust(), d0 + 10);
  btn(p.host, 'Another run').click(); answerAll(p); assert.equal(p.C.dust(), d0 + 10, 'a second run on Tuesday pays nothing more'); assert.equal(p.S.meta().run.runs, 2);
});

test('the run settles inside the save lock the daily review takes, and keeps a daily reward written before it', () => {
  const storage = new Map([[V2, JSON.stringify({ v: 2, seed: 1, intro: true, realms: { found: slice(ids(8)) } })]]), clock = () => at(2026, 11, 26, 9);
  const queue = [], names = [];
  const locks = { request(name, cb) { names.push(name); return new Promise(res => queue.push(() => res(cb()))); } };
  const a = pageWith(storage, clock, { navigator: { locks }, setTimeout: () => 0 }), b = pageWith(storage, clock);
  a.R.mount(a.host, { heading: 'h2' }); a.C.settle(); const d0 = a.C.dust(), day = a.window.VGDaily.today();
  btn(a.host, 'Start a run').click();
  answerAll(a);
  assert.deepEqual(names, ['mathcosmos-save']); assert.equal(a.S.meta().run, undefined, 'nothing is read or written before the lock is held');
  assert.doesNotMatch(a.host.textContent, /\+10 stardust/, 'and the reward is not shown yet');
  /* Another tab finishes its daily review while this one waits for the lock. */
  assert.equal(b.C.onDailyDone(day).length >= 1, true);
  queue.shift()();
  const m = a.S.meta();
  assert.equal(m.daily.day, day, 'the daily review stays paid'); assert.equal(m.run.paid, day, 'and the run is paid too');
  assert.equal(a.C.dust(), d0 + 15 + 10); assert.match(a.host.textContent, /\+10 stardust for today’s first good run\./);
  const src = read('collection/core.js'); assert.match(src, /function finishDaily\(day, done(, opts)?\) \{\s*withLock\(/, 'the daily review uses the same lock');
});

test('after a run is saved, the daily card on the same page shows today in its week row, also when no bonus is paid', () => {
  const storage = new Map([[V2, JSON.stringify({ v: 2, seed: 1, intro: true, realms: { found: slice(ids(8)) } })]]);
  const p = pageWith(storage, () => at(2026, 11, 26, 9)); p.C.settle();
  const dailyHost = node('div'); p.window.VGDaily.mount(dailyHost, { scope: 'home', heading: 'h2' }); p.R.mount(p.host, { heading: 'h2' });
  assert.match(dailyHost.textContent, /Days played this week: 0 of 7/);
  /* Today's run bonus is already paid (in another tab, say), so this run pays nothing. */
  const m = p.S.meta(); m.run = { paid: p.window.VGDaily.today(), runs: 1 }; p.S.putMeta(m);
  playRun(p);
  assert.doesNotMatch(p.host.textContent, /\+10 stardust/); assert.match(dailyHost.textContent, /Days played this week: 1 of 7/);
});

test('wiring: the home page loads run.js after daily.js and mounts it in the Practice card; the realm pages do not', () => {
  const index = read('index.html'), home = read('shell/home.js'), scripts = [...index.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  assert.ok(scripts.indexOf('run.js') > scripts.indexOf('daily.js') && scripts.indexOf('run.js') < scripts.indexOf('shell/home.js'));
  assert.match(home, /root\.VGRun\.mount\(S\.run,\{heading:'h2',embedded:true,/); assert.match(home, /root\.VGRun\.refresh\(\)/);
  assert.ok(!SHARED.after.includes('run.js'));
  assert.ok(read('sw.js').includes("'run.js'") || read('sw.js').includes('"run.js"'), 'run.js is in the precache');
  assert.match(read('daily.js'), /API\.lib = sandbox;/);
  const w = {}; vm.runInNewContext(read('run.js'), { window: w, Math, JSON }); w.VGRun.mount(null); w.VGRun.refresh();
});

console.log('PASS: ' + count + ' quick run tests.');
