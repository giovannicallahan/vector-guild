/* Problem first, lesson on request (game/try-first.js, wired in game/app.js; reworked in 4.4).
   Run: node qa/try-first.test.js
   What it guarantees:
     - every open mission starts on its problem: the answer boxes are there at once, and the lesson is one closed
       "Need the idea first? Read the lesson" panel directly above the problem card; there is no start choice
     - "Show the lesson first next time" (a switch inside the panel) is remembered in meta.tryFirst: from then on the
       panel is open when a mission opens, on every realm's page; unticking it goes back to problem first
     - a save without a choice (or from before 4.4 with 'try') opens problem first; a 2.8 'learn' choice keeps the lesson open
     - after a miss with the panel closed, the lesson opens beside the problem, once, with one plain sentence; with the
       panel already open nothing is added; the first-try star and the full reward are unchanged
     - practice missions have the panel ("Need a reminder?") but no switch; a locked mission shows the lesson and no answers */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const TF = require('../game/try-first.js');

let count = 0;
function test(name, fn) { try { fn(); count++; console.log('ok   ' + name); } catch (e) { console.error('FAIL ' + name); throw e; } }
function harness(realm) {
  const file = path.resolve(__dirname, 'harness.js'), argv = process.argv, log = console.log;
  delete require.cache[file];
  process.argv = [argv[0], file, '--realm', realm]; console.log = () => {};
  try { return require(file); } finally { process.argv = argv; console.log = log; }
}
const H = harness('found');
const first = H.quests.find(q => !q.parent && !(q.prereqs || []).length);
const page = (storage = new Map()) => H.boot(storage, { VGTryFirst: TF });
const wrong = p => { p.qa.getMain().forEach(x => x.value = '987654'); p.el('#submit-answer').onclick(); return p.el('.feedback').textContent; };
const panel = html => (html.match(/<details class="lesson-review"( open)?><summary>([^<]*)<\/summary>/) || []);

test('a learn mission opens on its problem, with the lesson closed above it and no start choice', () => {
  const p = page();
  assert.equal(TF.get(p.store), 'try', 'a save that never chose means problem first');
  p.qa.mission(first.id);
  const html = p.stage._html, [, open, summary] = panel(html);
  assert.equal(p.qa.getMain().length, first.answer.length, 'the answer boxes are there at once');
  assert.equal(open, undefined, 'the lesson panel is closed'); assert.equal(summary, 'Need the idea first? Read the lesson');
  assert.ok(html.indexOf('class="lesson-review"') < html.indexOf('class="mission-panel problem-card"'), 'directly above the problem card');
  assert.doesNotMatch(html, /start-choice|How do you want to start|I'm ready to try|id="learn-first"/);
  assert.match(html, /<label class="lesson-pref"><input type="checkbox" id="lesson-pref"> Show the lesson first next time<\/label>/);
  assert.match(html, /id="ready">Go to the problem <span aria-hidden="true">↓<\/span><\/button>/, 'the panel ends with a way back to the problem');
  assert.equal(p.store.meta().tryFirst, undefined, 'only looking stores nothing');
});

test('"Show the lesson first next time" is remembered: the panel then opens on arrival, on every realm', () => {
  const storage = new Map(), p = page(storage);
  p.qa.mission(first.id);
  const box = p.el('#lesson-pref'); assert.equal(typeof box.onchange, 'function');
  box.checked = true; box.onchange();
  assert.equal(p.store.meta().tryFirst, 'learn');
  const again = page(storage); again.qa.mission(first.id);
  assert.equal(panel(again.stage._html)[1], ' open', 'the lesson is open when the mission opens');
  assert.match(again.stage._html, /id="lesson-pref" checked>/);
  assert.equal(again.qa.getMain().length, first.answer.length, 'and the problem is still right below it');
  const other = harness('calc1').boot(storage, { VGTryFirst: TF }); other.qa.mission(other.qa.next());
  assert.equal(panel(other.stage._html)[1], ' open', 'the choice holds on every realm');
  const off = again.el('#lesson-pref'); off.checked = false; off.onchange();
  assert.equal(again.store.meta().tryFirst, 'try');
  const back = page(storage); back.qa.mission(first.id); assert.equal(panel(back.stage._html)[1], undefined);
});

test('a miss with the lesson closed opens it beside the problem, once; with it open, nothing is added', () => {
  const p = page(); p.qa.mission(first.id);
  const lesson = p.el('dialog-content .lesson-review'); lesson.open = false;
  const said = wrong(p);
  assert.match(said, /^(Good start|Not yet)\./); assert.ok(said.includes(TF.MISS), 'the miss says the lesson is open');
  assert.equal(lesson.open, true, 'the lesson is opened');
  assert.ok(!wrong(p).includes(TF.MISS), 'said once: the lesson is already open');
  const storage = new Map(), q = page(storage); TF.set(q.store, 'learn');
  q.qa.mission(first.id); const open = q.el('dialog-content .lesson-review'); open.open = false;
  assert.ok(!wrong(q).includes(TF.MISS), 'a player who reads first gets no extra sentence'); assert.equal(open.open, false);
});

test('starting on the problem keeps the first-try star and the full reward', () => {
  const p = page(); p.qa.mission(first.id);
  p.qa.getMain().forEach((x, i) => x.value = String(first.answer[i])); p.el('#submit-answer').onclick();
  assert.match(p.el('.feedback').textContent, /Mission complete!.*★ First-try solve/);
  assert.equal(p.qa.getState().xp, first.xp);
});

test('practice missions have the panel but no switch; a locked mission shows the lesson and no answers', () => {
  const p = page(new Map([['vector-guild-save-v2', JSON.stringify({ v: 2, seed: 0, intro: true, realms: { found: { solved: [first.id], xp: 0, points: 0, tools: [] } } })]]));
  const pr = H.quests.find(q => q.parent === first.id);
  p.qa.mission(pr.id);
  assert.equal(panel(p.stage._html)[2], 'Need a reminder? Read the lesson'); assert.doesNotMatch(p.stage._html, /lesson-pref/);
  assert.ok(p.qa.getMain().length > 0);
  assert.match(p.dc._html, new RegExp(`data-mission="${pr.id}">Practice · (Setting|Applied|Challenge) · `));
  const locked = H.quests.find(q => !q.parent && (q.prereqs || []).length && !q.prereqs.every(id => id === first.id));
  p.qa.mission(locked.id);
  assert.equal(panel(p.stage._html)[1], ' open', 'a locked lesson can be read'); assert.match(p.stage._html, /Locked\. Complete /);
  assert.equal(p.qa.getMain().length, 0); assert.doesNotMatch(p.stage._html, /id="ready"/);
  const old = H.boot(); old.qa.mission(first.id); assert.equal(old.qa.getMain().length, first.answer.length, 'a page without try-first.js opens on the problem too');
  assert.doesNotMatch(old.stage._html, /lesson-pref/);
});

test('the stored choice is checked, kept in a backup, and a save without one means problem first', () => {
  const p = page();
  assert.equal(TF.set(p.store, 'sideways'), false); assert.equal(TF.get(p.store), 'try');
  assert.equal(TF.set(p.store, 'learn'), true);
  const backup = p.store.exportAll(); assert.equal(backup.meta.tryFirst, 'learn');
  const q = page(); assert.equal(q.store.importAny(JSON.parse(JSON.stringify(backup))).ok, true); assert.equal(TF.get(q.store), 'learn');
  const bad = page(new Map([['vector-guild-save-v2', JSON.stringify({ v: 2, seed: 1, intro: true, realms: {}, meta: { tryFirst: 7 } })]]));
  assert.equal(TF.get(bad.store), 'try');
  assert.equal(TF.get(null), 'try'); assert.equal(TF.set(null, 'learn'), false);
  assert.equal(TF.html, undefined, 'the old start choice is gone');
});

test('realm.html loads try-first.js and engage.css; the side-by-side lesson is in engage.css', () => {
  const game = path.resolve(__dirname, '../game'), html = fs.readFileSync(path.join(game, 'realm.html'), 'utf8'), css = fs.readFileSync(path.join(game, 'engage.css'), 'utf8');
  assert.ok(html.includes('<script src="try-first.js"></script>') && html.indexOf('src="try-first.js"') < html.indexOf('shared.before'));
  assert.ok(html.includes('href="engage.css"'));
  assert.match(css, /@media\(min-width:1000px\)\{[^]*#mission-stage\.try-beside\{display:grid/);
});

console.log(`try-first: ${count} checks passed`);
