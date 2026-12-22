/* Home view logic: which realms are ready, the start/continue button, card status text, soft-lock wording,
   and a few source checks (one renderer, capped pixel ratio, fallbacks, dialog and Back handling).
   Loads game/shell/home.js without a window (the page part returns early) and game/realms/registry.js in a vm.
   Run: node qa/home.test.js (VERBOSE=1 lists each group). */
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const game = path.resolve(__dirname, '../game');

const H = require(game + '/shell/home.js');
for (const name of ['solvedCount', 'progressText', 'enterHref', 'partInfo', 'softLock', 'hasProgress', 'cardModel', 'isReady', 'splitRealms', 'moreTitle', 'shortLine', 'nodeProgress', 'cardStatus', 'continueTarget']) assert.equal(typeof H[name], 'function', name + ' is exported');

const homeSrc = fs.readFileSync(game + '/shell/home.js', 'utf8');
const homeCss = fs.readFileSync(game + '/shell/home.css', 'utf8');
const win = {};
vm.runInNewContext(fs.readFileSync(game + '/realms/registry.js', 'utf8'), { window: win });
/* The registry as the three 2.5 packs left it: a part added later by tools/new-pack.js shows as 'coming' here, so
   the checks below keep pinning down found, la and calc1 however many packs are ready (qa/pack-list.js). Every
   ready part of the real registry is checked in qa/new-pack.test.js. */
assert.ok(Array.isArray(win.VG_REALMS) && win.VG_REALMS.length > 0, 'registry loads');
const REALMS = require('./pack-list.js').baseRegistry(); /* plain data, so deepEqual sees plain arrays */
assert.ok(Array.isArray(REALMS) && REALMS.length > 0, 'registry loads');
const node = id => REALMS.find(r => r.node === id);
const saveWith = slices => id => slices[id] || null;
const ids = n => Array.from({ length: n }, (_, i) => 'q' + String(i + 1).padStart(2, '0'));
const model = (id, slices) => H.cardModel(node(id), REALMS, saveWith(slices || {}));
/* How many missions each ready part has: whatever the registry says today. Nothing below writes a count. */
const count = id => { for (const r of REALMS) for (const p of r.parts) if (p.id === id) return p.missions; throw new Error('no part ' + id); };
const FOUND = count('found'), LA = count('la'), CALC1 = count('calc1');
assert.ok(FOUND > 12 && LA > 30 && CALC1 > 12, 'every ready part has missions');
let checks = 0;
const check = (fn, label) => { fn(); checks++; if (process.env.VERBOSE) console.log('ok -', label); };

check(() => {
  const index = {found: [['q01','First','Crane',[]], ['q02','Second','Shuttle',['q01']], ['q03','Third','Water',['q01']]]};
  const target = {id:'found'}, slice = {solved:['q01']};
  assert.equal(H.nextLesson(index,target,slice)[2], 'Shuttle');
  const inProgress = {...target, inProgress:true};
  assert.equal(H.nextLesson(index,inProgress,slice,{realm:'found',mission:'q03'})[2], 'Water');
  assert.equal(H.nextLesson(index,inProgress,{solved:[]},{realm:'found',mission:'q03'})[2], 'Crane');
  assert.equal(H.nextLesson(index,inProgress,slice,{realm:'found',mission:'q01b'}), null);
  assert.equal(H.nextLesson(index,{...target,finished:true},slice), null);
  assert.equal(H.nextLesson(null,target,slice), null);
}, 'recommendation names an available lesson and respects resumed practice and locked previews');

check(() => {
  const s = H.splitRealms(REALMS);
  assert.deepEqual(s.ready.map(r => r.node), ['found', 'alg', 'calc'], 'realms with a ready part, in registry order');
  assert.equal(s.ready.length + s.coming.length, REALMS.length, 'every realm is in exactly one group');
  assert.ok(s.coming.every(r => !H.isReady(r)));
  assert.equal(H.moreTitle(s.coming.length), 'More realms on the way (9)');
  assert.equal(H.isReady({ parts: [{ status: 'ready' }] }), false, 'a ready part needs a pack id');
  assert.equal(H.isReady({}), false);
  assert.equal(H.isReady(null), false);
  assert.deepEqual(H.splitRealms(null), { ready: [], coming: [] });
}, 'ready and coming realms');

check(() => {
  assert.equal(H.cardStatus(model('found')), 'Start here');
  assert.equal(H.cardStatus(model('alg')), 'Explore');
  assert.equal(H.cardStatus(model('calc')), 'Explore');
  assert.equal(H.cardStatus(model('stat')), 'Not built yet');
  assert.equal(H.cardStatus(model('found', { found: { solved: ids(1) } })), '1 mission solved');
  assert.equal(H.cardStatus(model('found', { found: { solved: ids(12) } })), '12 missions solved');
  assert.equal(H.cardStatus(model('found', { found: { solved: ids(FOUND) } })), 'Complete');
  assert.equal(H.nodeProgress(model('found', { found: { solved: ids(FOUND + 9) } })).text, FOUND + ' / ' + FOUND + ' solved · complete', 'details show no more than the registry count');
  /* Progress anywhere removes "Start here" from Foundations, as on the star map. */
  assert.equal(H.cardStatus(model('found', { la: { solved: ids(3) } })), 'Explore');
  assert.deepEqual(H.nodeProgress(model('alg', { la: { solved: ids(5) } })), { solved: 5, total: LA, text: '5 / ' + LA + ' solved' });
  /* A registry with other counts gives other text: the count is read, not known. */
  const other = [{ node: 'x', name: 'X', needs: [], parts: [{ id: 'px', name: 'X', status: 'ready', missions: 500 }] }];
  assert.equal(H.nodeProgress(H.cardModel(other[0], other, saveWith({ px: { solved: ids(7) } }))).text, '7 / 500 solved');
  /* Only ready parts count: Algebra's unbuilt part adds nothing. */
  assert.equal(H.nodeProgress(model('calc')).total, CALC1, 'Calculus 1 only: Calculus 2 and 3 are not built');
  assert.equal(H.nodeProgress(model('stat')).total, 0);
}, 'card status text');

check(() => {
  const t = H.continueTarget(REALMS, saveWith({}));
  assert.equal(t.kind, 'start');
  assert.equal(t.label, 'Start first mission');
  assert.equal(t.href, 'realm.html?realm=found&resume=1');
  const a = H.continueTarget(REALMS, saveWith({ found: { solved: ids(12) } }));
  assert.equal(a.label, 'Continue in Foundations');
  assert.equal(a.solved, 12);
  /* Older saves without a bookmark choose the most solved among unfinished parts. */
  const b = H.continueTarget(REALMS, saveWith({ found: { solved: ids(12) }, la: { solved: ids(30) } }));
  assert.equal(b.label, 'Continue in Linear algebra');
  assert.equal(b.href, 'realm.html?realm=la&resume=1');
  assert.equal(b.node, 'alg');
  /* A tie keeps registry order. */
  assert.equal(H.continueTarget(REALMS, saveWith({ found: { solved: ids(5) }, la: { solved: ids(5) } })).id, 'found');
  /* A finished part is never the target while another is unfinished. */
  assert.equal(H.continueTarget(REALMS, saveWith({ found: { solved: ids(FOUND) }, la: { solved: ids(2) } })).id, 'la');
  assert.equal(H.continueTarget(REALMS, saveWith({ found: { solved: ids(FOUND) } })).label, 'Continue in Linear algebra', 'next unfinished part');
  /* Everything finished: still a button, on the part with most solved (registry order breaks a tie). */
  assert.equal(H.continueTarget(REALMS, saveWith({ found: { solved: ids(FOUND) }, la: { solved: ids(LA) } })).id, 'calc1', 'Calculus 1 is the part left');
  assert.equal(H.continueTarget(REALMS, saveWith({ found: { solved: ids(FOUND) }, la: { solved: ids(LA) }, calc1: { solved: ids(CALC1) } })).id, FOUND >= LA ? 'found' : 'la');
  /* Practice is optional: with every learn mission solved (practice untouched) Foundations is done for this button,
     as it is for the Algebra card's soft lock, however few Linear algebra missions are solved. */
  {
    const LEARN = REALMS.find(r => r.node === 'found').parts.find(p => p.id === 'found').learn;
    assert.ok(LEARN > 0 && LEARN < FOUND, 'Foundations has learn missions and practice on top');
    for (const n of [0, 1, 30]) {
      const slices = { found: { solved: ids(LEARN) }, la: { solved: ids(n) } };
      const t = H.continueTarget(REALMS, saveWith(slices));
      assert.equal(t.id, 'la', LEARN + ' learned and ' + n + ' linear algebra solved');
      assert.equal(t.label, 'Continue in Linear algebra');
      assert.equal(model('alg', slices).lock.locked, false, 'the card agrees: prerequisite met');
    }
    /* One practice mission on top changes nothing. */
    assert.equal(H.continueTarget(REALMS, saveWith({ found: { solved: ids(LEARN).concat(['q01b']) }, la: { solved: ids(1) } })).id, 'la');
    /* One learn mission short: Foundations is still being learned, and has more solved. */
    assert.equal(H.continueTarget(REALMS, saveWith({ found: { solved: ids(LEARN - 1) }, la: { solved: ids(1) } })).id, 'found');
    /* Nothing left to learn anywhere: the part with practice left, not the fully finished one. */
    const p = H.continueTarget(REALMS, saveWith({ found: { solved: ids(LEARN) }, la: { solved: ids(LA) }, calc1: { solved: ids(CALC1) } }));
    assert.equal(p.id, 'found', 'practice left');
    assert.equal(p.kind, 'continue');
  }
  /* XP without a solved mission counts as started. */
  assert.equal(H.continueTarget(REALMS, saveWith({ la: { solved: [], xp: 10 } })).label, 'Continue in Linear algebra');
  /* Nothing playable, or a store that throws. */
  assert.equal(H.continueTarget([node('stat')], saveWith({})), null);
  assert.equal(H.continueTarget([], saveWith({})), null);
  assert.equal(H.continueTarget(REALMS, id => { throw new Error('storage ' + id); }).id, 'found');
  /* With no realm that builds on nothing, the first ready part is the start. */
  assert.equal(H.continueTarget([node('alg')], saveWith({})).id, 'la');
}, 'start / continue button');

check(() => {
  const recent = { realm: 'la', mission: 'q01' };
  const empty = H.continueTarget(REALMS, saveWith({}), recent);
  assert.equal(empty.kind, 'continue', 'opening a mission is enough to resume');
  assert.equal(empty.inProgress, true);
  assert.equal(empty.href, 'realm.html?realm=la&resume=1');
  const mixed = saveWith({ found: { solved: ids(3) }, la: { solved: ids(1) } });
  const solved = H.continueTarget(REALMS, mixed, recent);
  assert.equal(solved.id, 'la', 'recent Linear algebra wins against three Foundations solves');
  assert.equal(solved.inProgress, false, 'the last mission was completed, so continue with a new one');
  assert.equal(H.continueTarget(REALMS, mixed, { realm: 'la', mission: 'q01b' }).inProgress, true, 'practice also resumes');
  const done = saveWith({ found: { solved: ids(3) }, la: { solved: ids(node('alg').parts[0].learn) } });
  assert.equal(H.continueTarget(REALMS, done, recent).id, 'found', 'all lessons done, next open realm');
  assert.equal(H.continueTarget(REALMS, done, { realm: 'la', mission: 'q01b' }).id, 'la', 'honour unfinished practice');
  for (const invalid of [null, {}, { realm: 'la', mission: null }, { realm: 'la', mission: 'q99' },
    { realm: 'la', mission: 'q01&extra=bad' }, { realm: 'abstract', mission: 'q01' }, { realm: 'la#', mission: 'q01' }]) {
    assert.equal(H.continueTarget(REALMS, mixed, invalid).id, 'found', 'unknown, unready or malformed bookmark ignored');
  }
  assert.equal(model('alg').parts[0].href, 'realm.html?realm=la', 'the regular card still opens the campaign');
}, 'most recent realm and mission');

check(() => {
  /* Mount the real home view with a small stand-in for an offline WebView. Let the actual daily and run
     modules decide when their cards unlock so the first-session objective and the cards stay in step. */
  function element() {
    const el = { children: [], className: '', attrs: {}, style: { setProperty() {} }, addEventListener() {},
      setAttribute(k, v) { this.attrs[k] = String(v); }, appendChild(child) { this.children.push(child); },
      querySelector(selector) { return this.children.find(c => selector === '[data-state="locked"]' && c.attrs['data-state'] === 'locked'); },
      set textContent(text) { this.text = text; this.children = []; }, get textContent() { return this.text; } };
    el.classList = { add(c) { el.className += ' ' + c; }, toggle(c, on) { if (on) this.add(c); } };
    return el;
  }
  const storage = new Map(), host = element();
  const ctx = { document: { createElement: element, createTextNode: element, addEventListener() {} },
    addEventListener() {}, VG_SEED: 1, VG_DAILY_NOW: () => new Date(2026, 10, 26),
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) } };
  ctx.window = ctx;
  for (const file of ['save-store.js', 'collection/core.js', 'daily.js', 'run.js', 'rivet.js', 'shell/home.js']) {
    vm.runInNewContext(fs.readFileSync(game + '/' + file, 'utf8'), ctx);
  }
  function find(cls, el = host) {
    if (el.className.split(' ').includes(cls)) return el;
    return el.children.map(c => find(cls, c)).find(Boolean);
  }
  ctx.VGHome.mount(host, { three: null, realms: REALMS });
  assert.equal(find('vgh-cta').href, 'realm.html?realm=found&resume=1');
  assert.equal(find('vgh-campaign').href, 'realm.html?realm=found');
  assert.equal(find('vgh-cta').textContent, 'Play');
  assert.equal(find('vgh-cta').attrs['aria-label'], 'Play. Start first mission');
  assert.equal(find('vgh-deck-art').children.length, 1, 'the deck shows the realm shape');
  assert.equal(find('vgh-deck-combo').hidden, true, 'no combo chip without a combo');
  /* One Practice card (4.4) instead of separate daily, run and revisit tiles; hidden until practice unlocks. */
  const practice = () => find('vgh-practice');
  assert.equal(practice().hidden, true, 'no Practice card before three solves');
  assert.equal(find('vgh-daily').hidden, true, 'the daily review draws nothing at rest');
  assert.equal(find('vgh-run').hidden, true, 'nor does the run');
  ctx.VGSave.putRealm('found', { solved: ids(2), tools: [] });
  ctx.VGSave.putMeta({ resume: { realm: 'la', mission: 'q01' } });
  ctx.VGHome.refresh();
  assert.equal(find('vgh-cta').href, 'realm.html?realm=la&resume=1');
  assert.match(find('vgh-cta-note').textContent, /1 more mission to unlock practice/);
  ctx.VGSave.putRealm('la', { solved: ids(1), tools: [] });
  ctx.VGHome.refresh();
  assert.equal(practice().hidden, false, 'the Practice card shows after three solves');
  assert.equal(find('is-daily').textContent, 'Daily review · 3'); assert.equal(find('is-daily').hidden, false);
  assert.equal(find('is-run').textContent, 'Quick run · 3', 'three solved concepts make a three-problem run (five from five concepts)'); assert.equal(find('is-run').hidden, false);
  assert.match(find('vgh-practice-note').textContent, /get 2 of 3 right for 10 stardust today/);
  assert.match(find('vgh-practice-line').textContent, /3 problems with fresh numbers, 5 stardust for each right answer/);
  assert.equal(find('vgh-cta-note').textContent, '1 mission solved in Linear algebra');
  ctx.VGSave.putMeta({ resume: { realm: 'la', mission: 'q01' }, combo: { n: 4, best: 4, day: 1, paid: 0 } });
  ctx.VGHome.refresh();
  assert.equal(find('vgh-deck-combo').textContent, '×4 combo');
  assert.equal(find('vgh-campaign').href, 'realm.html?realm=la');
  for(const file of ['voyages/applied.js','voyages.js'])vm.runInNewContext(fs.readFileSync(game+'/'+file,'utf8'),ctx);
  ctx.VGSave.putRealm('data',{solved:['v1','v4'],tools:[]});
  ctx.VGSave.putMeta({resume:{realm:'data',mission:'v4'}});
  ctx.VGHome.refresh();
  assert.equal(find('vgh-cta').href,'voyage.html?realm=data&mission=v2','skip an already-solved resume after restore');
  ctx.VGSave.putMeta({resume:{realm:'data',mission:'v17'}});
  ctx.VGHome.refresh();
  assert.equal(find('vgh-cta').href,'voyage.html?realm=data&mission=v17','respect late stages with gaps');
}, 'first mission and unlocked activities across realms');

check(() => {
  const alg = model('alg');
  assert.equal(alg.lock.locked, true);
  assert.equal(alg.lock.sentence, 'Algebra builds on Foundations.');
  assert.equal(alg.lock.goName, 'Foundations');
  assert.equal(alg.lock.goHref, 'realm.html?realm=found');
  assert.equal(alg.enterLabel, 'Explore');
  assert.deepEqual(alg.parts.map(p => [p.name, p.ready, p.text]), [['Linear algebra', true, '0 / ' + LA + ' solved'], ['Abstract algebra', false, 'Not built yet']]);
  assert.equal(alg.parts[0].href, 'realm.html?realm=la');
  assert.equal(alg.parts[1].href, null);
  const open = model('alg', { found: { solved: ids(FOUND) } });
  assert.equal(open.lock.locked, false);
  assert.equal(open.enterLabel, 'Enter realm');
  assert.equal(model('found').lock.locked, false);
  /* A realm with nothing built carries no soft-lock sentence. */
  assert.equal(model('diff').lock.locked, false);
}, 'soft lock and parts in the details panel');

check(() => {
  /* home.js copies these from shell.js: both must give the same card model for every realm and save. */
  const L = require(game + '/shell/shell.js');
  const saves = [{}, { found: { solved: ids(12), xp: 100 } }, { found: { solved: ids(FOUND) } }, { found: { solved: ids(FOUND) }, la: { solved: ids(LA) } }, { la: { solved: ['a', 'a', 7] } }];
  for (const s of saves) for (const r of REALMS) assert.deepEqual(H.cardModel(r, REALMS, saveWith(s)), L.cardModel(r, REALMS, saveWith(s)), r.node);
  assert.equal(H.progressText(3, 0), L.progressText(3, 0));
  assert.equal(H.enterHref('a b&c'), L.enterHref('a b&c'));
}, 'same card model as the star map');

check(() => {
  for (const r of REALMS) {
    const s = H.shortLine(r);
    assert.ok(s.length > 0 && s.length <= 44, r.node + ' has a short line: ' + s);
    assert.ok(!/[.:]$/.test(s), 'no trailing punctuation: ' + s);
  }
  assert.equal(H.shortLine({ node: 'x', short: 'Own line', learn: 'Ignored.' }), 'Own line');
  assert.equal(H.shortLine({ node: 'x', learn: 'Sets and maps: the rest.' }), 'Sets and maps');
  assert.ok(H.shortLine({ node: 'x', learn: 'A very long opening clause that keeps going well past what fits on a small card' }).length <= 44);
  assert.equal(H.shortLine({ node: 'constructor' }), '', 'odd ids do not reach Object.prototype');
}, 'short card lines');

check(() => {
  /* The Practice card at rest (4.4): one line for the day, two buttons, a note for the run. */
  const daily = (st, extra) => ({ status: Object.assign({ state: 'ready', streak: 0, best: 0, progress: 0, need: 0 }, st), per: 5, problems: 3, ...extra });
  const run = (st, extra) => ({ status: Object.assign({ locked: false, need: 0, bonus: true, best: null }, st), dust: 10, max: 5, ...extra });
  let v = H.practiceView(daily({ state: 'locked', need: 2 }), run({ locked: true, need: 2 }), 0);
  assert.equal(v.show, false); assert.equal(v.locked, true); assert.equal(v.need, 2);
  assert.equal(H.practiceView(daily({ state: 'locked', need: 2 }), run({ locked: true, need: 2 }), 3).show, true, 'topics to revisit show the card even before practice opens');
  v = H.practiceView(daily({}), run({}), 0);
  assert.deepEqual([v.show, v.dailyShown, v.dailyLabel, v.runShown, v.runLabel], [true, true, 'Daily review · 3', true, 'Quick run · 5']);
  assert.match(v.line, /5 stardust for each right answer/); assert.match(v.note, /get 3 of 5 right for 10 stardust today/);
  assert.equal(v.streak, '');
  v = H.practiceView(daily({ progress: 1, streak: 4, best: 9 }), run({ bonus: false, best: { ms: 102000, n: 5 } }), 2);
  assert.equal(v.dailyLabel, 'Daily review · 2 left'); assert.equal(v.line, 'Today’s review: 1 of 3 done.'); assert.equal(v.streak, 'Review streak 4 · best 9');
  assert.equal(v.dailyName, 'Continue daily review, 2 left'); assert.equal(v.runName, 'Quick run, 5 problems', 'spoken names without the middle dot');
  assert.equal(H.practiceView(daily({}), run({}), 0).dailyName, 'Daily review, 3 problems');
  assert.match(v.note, /Runs are unlimited\. Best clean run 1:42\./);
  v = H.practiceView(daily({ state: 'done', streak: 5, best: 5 }), run({}), 0);
  assert.equal(v.dailyShown, false, 'no review button once today is done'); assert.match(v.line, /done/); assert.equal(v.runShown, true);
  assert.equal(H.practiceView(daily({ state: 'clock' }), run({}), 0).dailyShown, false);
  assert.equal(H.practiceView(null, null, 0).show, false); assert.equal(H.practiceView(null, run({}), 0).runShown, true, 'each part works alone');
  /* The backup reminder line: only when due, with the age of the last backup. */
  const day = 86400000, now = Date.UTC(2026, 11, 19);
  assert.equal(H.backupLine({ due: false, last: 0, solvesSince: 3 }, now), '');
  assert.equal(H.backupLine({ due: true, last: 0, solvesSince: 20 }, now), 'Back up your progress · last backup: never');
  assert.equal(H.backupLine({ due: true, last: now - 12 * day, solvesSince: 20 }, now), 'Back up your progress · last backup: 12 days ago');
  assert.equal(H.backupLine(null, now), '');
  assert.equal(H.clockText(61000), '1:01');
  /* The old separate tiles are gone from the page. */
  assert.doesNotMatch(homeSrc, /vgh-tiles/); assert.match(homeSrc, /embedded:true,onIdle:function\(\)\{practiceIdle\('daily'\)\}/); assert.match(homeSrc, /embedded:true,onIdle:function\(\)\{practiceIdle\('run'\)\}/);
  assert.match(homeSrc, /S\.review=root\.VGReviewHome\.mount\(revisit,extras\)/, 'the topics to revisit sit inside the Practice card');
  assert.match(homeCss, /\.vgh-pbtn\{[^}]*min-height:58px/);
}, 'one Practice card and the backup reminder');

check(() => {
  /* A new player sees one Play button: free play and quick methods wait for three solved missions. */
  assert.equal(H.showDetours(0), false); assert.equal(H.showDetours(2), false); assert.equal(H.showDetours(3), true);
  assert.match(homeSrc, /S\.detours=\[stations,methods\]/);
  assert.match(homeSrc, /S\.detours\.forEach\(function\(d\)\{d\.hidden=!showDetours\(all\)\}\)/);
  /* The hero names the next lesson in words, never by id ("Q19"). */
  assert.equal(H.lessonLine('q19', 'Coordinates in the plane'), 'Lesson 19 · Coordinates in the plane');
  assert.equal(H.lessonLine('q05', ''), 'Lesson 5');
  assert.equal(H.lessonLine('q05b', 'Ratios'), 'Ratios');
  assert.doesNotMatch(homeSrc, /next\[0\]\.toUpperCase\(\)/);
}, 'a calm first screen: detours after 3 solves, lessons named in words');

check(() => {
  /* tech-9 on the home page: while the collection overlay is open, no frame draws or asks for another. */
  let pending = null, renders = 0, open = true;
  const root = { requestAnimationFrame(fn) { pending = fn; return 1; }, cancelAnimationFrame() { pending = null; },
    VGCollectionUI: { isOpen: () => open } };
  const icon = { el: { getBoundingClientRect: () => ({ width: 100, height: 100, top: 10, bottom: 110, left: 8, right: 108 }) },
    holder: { rotation: { set() {} } }, spin: 0 };
  const S = { root: { clientWidth: 360, clientHeight: 800, classList: { toggle() {} },
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 360, bottom: 800 }) }, icons: [icon], drawn: false,
    renderer: { setPixelRatio() {}, setSize() {}, setScissorTest() {}, setViewport() {}, setScissor() {}, clear() {}, render() { renders++; } } };
  const ctx = { root, S, document: { hidden: false } };
  vm.runInNewContext(homeSrc.slice(homeSrc.indexOf('function draw(dt)'), homeSrc.indexOf('/* ---------- Mount')), ctx);
  ctx.frame(100);
  assert.equal(renders, 0, 'nothing drawn under the collection'); assert.equal(pending, null, 'no next frame asked for'); assert.equal(S.paused, true);
  open = false; ctx.requestDraw(); assert.ok(pending); pending(200);
  assert.equal(renders, 1, 'drawing resumes once it closes'); assert.equal(S.paused, false);
  assert.match(homeSrc, /on\(document,'close',resume,true\)/);
}, 'home 3D icons pause under the collection overlay');

check(() => {
  /* Exercise the frame loop against a narrow viewport and a counting renderer. */
  let pending = null, clears = 0, renders = 0, top = 800;
  const root = { requestAnimationFrame(fn) { assert.equal(pending, null); pending = fn; return 1; },
    cancelAnimationFrame() { pending = null; } };
  const icon = { el: { getBoundingClientRect: () => ({ width: 100, height: 100, top, bottom: top + 100, left: 8, right: 108 }) },
    holder: { rotation: { set() {} } }, spin: 0 };
  const S = { root: { clientWidth: 360, clientHeight: 800, classList: { toggle() {} },
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 360, bottom: 800 }) }, icons: [icon], drawn: false,
    renderer: { setPixelRatio() {}, setSize() {}, setScissorTest() {}, setViewport() {}, setScissor() {},
      clear() { clears++; }, render() { renders++; } } };
  const ctx = { root, S, document: { hidden: false } };
  vm.runInNewContext(homeSrc.slice(homeSrc.indexOf('function draw(dt)'), homeSrc.indexOf('/* ---------- Mount')), ctx);
  function tick(time) { const run = pending; pending = null; run(time); }
  ctx.requestDraw(); tick(1);
  assert.equal(clears, 0, 'offscreen icons never clear the canvas');
  assert.equal(pending, null, 'offscreen icons do not keep a frame loop alive');
  top = 730; ctx.requestDraw(); tick(10);
  assert.equal(renders, 1, 'scroll wakes the first partly visible icon');
  tick(26); assert.equal(renders, 1, 'idle rotation is throttled');
  tick(43); assert.equal(renders, 2);
  top = -100; ctx.requestDraw(); tick(59);
  assert.equal(S.drawn, false, 'hide stale pixels as the last icon leaves');
  assert.equal(clears, 2); assert.equal(pending, null);
  top = 300; S.reduced = true; const angle = icon.spin;
  ctx.requestDraw(); tick(80);
  assert.equal(renders, 3); assert.equal(icon.spin, angle); assert.equal(pending, null);
  S.reduced = false; S.open = 'found'; ctx.requestDraw(); tick(100);
  assert.equal(pending, null, 'details sheet pauses animation');
  S.open = null; ctx.requestDraw(); tick(120);
  assert.ok(pending, 'closing the sheet resumes animation');
  ctx.document.hidden = true; ctx.stop(); ctx.requestDraw();
  assert.equal(pending, null, 'hidden page stays idle');
}, 'WebGL animation sleeps and wakes with icon visibility');

check(() => {
  /* One renderer and one canvas; scissor rectangles per icon; pixel ratio capped at 2. */
  assert.equal((homeSrc.match(/new T\.WebGLRenderer\(/g) || []).length, 1, 'one WebGL renderer');
  assert.match(homeSrc, /setScissorTest\(true\)/);
  assert.match(homeSrc, /r\.setViewport\(x,y,b\.width,b\.height\);r\.setScissor\(x,y,b\.width,b\.height\)/);
  assert.match(homeSrc, /Math\.min\(root\.devicePixelRatio\|\|1,2\)/);
  /* Paused when hidden, still under reduced motion, SVG glyphs when the context is lost. */
  assert.match(homeSrc, /'visibilitychange',function\(\)\{if\(document\.hidden\)stop\(\);else requestDraw\(\)\}/);
  assert.match(homeSrc, /if\(!S\.reduced\)ic\.spin\+=/);
  assert.match(homeSrc, /'webglcontextlost',function\(e\)\{e\.preventDefault\(\);S\.lost=true;S\.root\.classList\.remove\('vgh-3d'\)/);
  assert.match(homeCss, /\.vgh-3d \.vgh-icon \.vgh-glyph\{visibility:hidden\}/);
  /* Every registry realm has its own 3D shape and its own flat glyph. */
  for (const r of REALMS) {
    assert.match(homeSrc, new RegExp('\\n   ' + r.node + ':function\\(c\\)'), '3D shape for ' + r.node);
    assert.match(homeSrc, new RegExp('\\n ' + r.node + ":'<"), 'glyph for ' + r.node);
  }
  /* No modules, no network. */
  assert.doesNotMatch(homeSrc, /\bimport\s|\bexport\s|fetch\(|XMLHttpRequest/);
}, 'icon rendering source checks');

check(() => {
  assert.match(homeSrc, /setAttribute\('role','dialog'\)/);
  assert.match(homeSrc, /setAttribute\('aria-modal','true'\)/);
  assert.match(homeSrc, /function back\(\)\{if\(!S\|\|!S\.open\)return false;closePanel\(\);return true\}/);
  assert.match(homeSrc, /e\.key!=='Escape'/);
  assert.match(homeSrc, /S\.lastCard\.focus\(/, 'focus returns to the card');
  assert.match(homeSrc, /el\('details','vgh-more'\)/, 'unbuilt realms sit in a real drop-down');
  assert.match(homeSrc, /isOpen:function\(\)\{return !!\(S&&\(S\.open\|\|S\.sky\?\.isOpen\(\)\)\)\}/, 'the shell can ask whether the panel is open');
  /* Sizes: two realm tiles a row on a phone, a 12px gap or more and an icon of 90px or more; cards at least 150px tall; summary at least 44px. */
  assert.match(homeCss, /\.vgh-grid\{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\);gap:16px\}/);
  const phone = homeCss.match(/@media\(max-width:559px\)\{([\s\S]*?)\n\}/);
  assert.ok(phone, 'phone rules');
  assert.ok(+phone[1].match(/\.vgh-pick \.vgh-grid\{[^}]*gap:(\d+)px/)[1] >= 12, 'gap between realm tiles');
  assert.ok(+phone[1].match(/\.vgh-pick \.vgh-card\{[^}]*min-height:(\d+)px/)[1] >= 160, 'tile height');
  assert.ok(+phone[1].match(/\.vgh-pick \.vgh-icon\{[^}]*width:(\d+)px/)[1] >= 90, 'icon size');
  /* The deck: one Play button that still names the realm to a screen reader, and the same realm colours as feel.css. */
  assert.match(homeSrc, /S\.cta\.setAttribute\('aria-label','Play\. '\+t\.label\)/);
  const feelCss = fs.readFileSync(path.join(path.dirname(require.resolve('../game/shell/home.js')), '../feel.css'), 'utf8');
  for (const r of REALMS) {
    const hex = homeSrc.match(new RegExp('REALM_HEX=\\{[^}]*\\b' + r.node + ":'(#[0-9a-f]{6})'"));
    assert.ok(hex, 'home colour for ' + r.node); assert.ok(feelCss.includes('html[data-node=' + r.node + ']{--realm:' + hex[1] + '}'), 'same colour on both pages: ' + r.node);
  }
  /* Icons in the closed drop-down are not drawn, whatever their rectangle says. */
  assert.match(homeSrc, /if\(ic\.more&&!ic\.more\.open\)return;/);
  const minH = +homeCss.match(/\.vgh-card\{[^}]*min-height:(\d+)px/)[1];
  assert.ok(minH >= 150, 'card min-height ' + minH);
  assert.ok(+homeCss.match(/\.vgh-more>summary\{[^}]*min-height:(\d+)px/)[1] >= 44);
  /* No text under 12px, and no thick one-sided accent border on a card. */
  for (const m of homeCss.matchAll(/font(?:-size)?:[^;}]*?(\d+(?:\.\d+)?)px/g)) assert.ok(+m[1] >= 12, 'font size ' + m[0]);
  assert.doesNotMatch(homeCss, /\.vgh-card[^{]*\{[^}]*border-(top|left|right|bottom):\s*[2-9]/);
  /* Motion stops under reduced motion. */
  assert.match(homeCss, /@media\(prefers-reduced-motion:reduce\)\{\s*\.vgh:before,\.vgh:after,\.vgh \.vgh-cta,\.vgh \.vg-bar span,\.vgh-sheet\{animation:none\}/);
}, 'panel, Back and sizing source checks');

console.log('home logic: ' + checks + ' checks passed');
