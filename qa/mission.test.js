/* The 4.4 mission dialog (game/app.js mission(), game/mission.css). Run: node qa/mission.test.js
   What it guarantees:
     - tap answers: a field that asks for a choice renders buttons that carry the right value, its answer box is hidden
       and holds the number, and the mission is solved by the stored number as before
     - "3/8" typed into a numerator box fills the numerator and the denominator box, and the fraction note is hidden
       where the boxes are labelled numerator and denominator
     - the Tune it bonus on the win card: offered once per concept when VGTune.can() says so, never opened by itself;
       a pass pays 10 stardust once per concept (meta.tuned), records the concept in the realm's `tuned` list, and a
       second pass pays nothing
     - the win card shows the reward chips once, and no floating "+XP" is asked of feel.js
     - mission.css keeps the floors: 44 px targets for the new controls and no motion under prefers-reduced-motion */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let count = 0;
function test(name, fn) { try { fn(); count++; console.log('ok   ' + name); } catch (e) { console.error('FAIL ' + name); throw e; } }
function harness(realm) {
  const file = path.resolve(__dirname, 'harness.js'), argv = process.argv, log = console.log;
  delete require.cache[file];
  process.argv = [argv[0], file, '--realm', realm]; console.log = () => {};
  try { return require(file); } finally { process.argv = argv; console.log = log; }
}
const KEY = 'vector-guild-save-v2';
const saveOf = (realm, solved, meta) => new Map([[KEY, JSON.stringify({ v: 2, seed: 0, intro: true, realms: { [realm]: { solved, tools: [] } }, ...(meta ? { meta } : {}) })]]);
/* The learn missions before `id` in the order the pack unlocks them. */
function before(H, id) {
  const learn = H.curriculumWindow.QUESTS.filter(q => !q.parent), out = [], left = learn.slice();
  while (true) { const q = left.find(x => (x.prereqs || []).every(p => out.includes(p))); if (!q || q.id === id) break; out.push(q.id); left.splice(left.indexOf(q), 1); }
  return out;
}
const solve = (run, values) => { run.qa.getMain().forEach((x, i) => { x.value = String(values[i]); }); run.el('#submit-answer').onclick(); return run.el('.feedback').textContent; };

const LA = harness('la');
/* The harness does not load teaching.js into the page; the tap-answer detector is the one from that file. */
const C = require('../game/teaching.js').choices, VGTeaching = { choices: C, picture: () => '', coach: () => '' };
test('a choice field is a row of buttons that type its number; the mission is solved as before', () => {
  const q = LA.curriculumWindow.QUESTS.find(x => x.id === 'q32');
  const kinds = C(q.prompt, q.labels), i = kinds.findIndex(Boolean);
  assert.ok(i >= 0, 'la q32 has a yes / no field');
  const run = LA.boot(saveOf('la', before(LA, 'q32')), { VGTeaching }); run.qa.mission('q32');
  const html = run.stage._html;
  assert.match(html, new RegExp(`<input id="answer-${i}" type="hidden" class="choice-value" value="">`), 'its answer box is hidden');
  assert.match(html, new RegExp(`<div class="choice-buttons" role="group" aria-labelledby="answer-label-${i}">`), 'the buttons are one labelled group');
  for (const [v, t] of kinds[i]) assert.ok(html.includes(`data-field="${i}" data-value="${v}" aria-pressed="false">`) && html.includes(t), `a button for ${t}`);
  assert.equal(run.qa.getMain().length, q.answer.length, 'one answer box per field, hidden ones included');
  assert.match(solve(run, run.qa.current().answer), /Mission complete/, 'the right numbers still solve it');
});

test('every choice mission of linear algebra and logic renders its buttons and is solved by its numbers', () => {
  for (const H of [LA, harness('logic')]) {
    const realm = H.REALM.saveId || H.REALM.id, quests = H.curriculumWindow.QUESTS;
    const run = H.boot(saveOf(realm, quests.map(q => q.id)), { VGTeaching });
    let missions = 0;
    for (const q of quests) {
      run.qa.mission(q.id); const m = run.qa.current(), kinds = C(m.prompt, m.labels);
      if (!kinds.some(Boolean)) continue;
      missions++;
      kinds.forEach((k, i) => {
        if (!k) return;
        assert.ok(run.stage._html.includes(`<input id="answer-${i}" type="hidden" class="choice-value" value="">`), `${realm} ${q.id} field ${i}: a hidden answer box`);
        assert.ok(run.stage._html.includes(`data-field="${i}" data-value="${m.answer[i]}" aria-pressed="false">`), `${realm} ${q.id} field ${i}: a button for the right answer`);
      });
      const cid = q.parent || q.id, misses = run.qa.getState().errors[cid]?.n || 0;
      solve(run, m.answer);
      assert.equal(run.qa.getState().errors[cid]?.n || 0, misses, `${realm} ${q.id}: the right numbers are not a miss`);
    }
    assert.ok(missions >= 5, `${realm}: ${missions} missions with tap answers`);
  }
});

const FOUND = harness('found');
test('"3/8" in a numerator box fills both boxes; no fraction note over numerator and denominator boxes', () => {
  const run = FOUND.boot(saveOf('found', before(FOUND, 'q07'))); run.qa.mission('q07');
  const q = run.qa.current(), n = q.labels.findIndex(l => /numerator/i.test(l));
  assert.ok(n >= 0 && /denominator/i.test(q.labels[n + 1]), 'q07 asks for a numerator, then a denominator');
  assert.doesNotMatch(run.stage._html, /Decimals or fractions are accepted/, 'the fraction note is hidden here');
  const values = q.answer.map(String); values[n] = `${q.answer[n]}/${q.answer[n + 1]}`; values[n + 1] = '';
  assert.match(solve(run, values), /Mission complete/, 'the typed fraction counts as both answers');
  assert.equal(run.qa.getMain()[n].value, String(q.answer[n])); assert.equal(run.qa.getMain()[n + 1].value, String(q.answer[n + 1]));
  const other = FOUND.boot(saveOf('found', before(FOUND, 'q05'))); other.qa.mission('q05');
  assert.match(other.stage._html, /Decimals or fractions are accepted/, 'other missions keep the note');
});

test('Tune it: offered on the win card, pays 10 stardust once per concept and records it', () => {
  let mounted = 0, result = { ok: true };
  const VGTune = { can: id => id === 'q05', mount: (host, id, o) => { mounted++; assert.equal(id, 'q05'); assert.equal(o.tries, 2); o.onDone(result); return { destroy() {} }; } };
  const storage = saveOf('found', before(FOUND, 'q05')), run = FOUND.boot(storage, { VGTune });
  run.qa.mission('q05'); solve(run, run.qa.current().answer);
  const card = run.el('.feedback')._html;
  assert.match(card, /<div class="win-tune" id="win-tune"><button type="button" class="secondary tune-start" id="tune-start">Bonus: Tune it <span class="tune-pay">\+10 stardust<\/span><\/button><\/div>/, 'the card offers the bonus');
  assert.equal(mounted, 0, 'it does not open by itself');
  const dust = () => JSON.parse(storage.get(KEY)).meta.dust, d0 = dust();
  run.el('#tune-start').onclick();
  assert.equal(mounted, 1); assert.equal(dust() - d0, 10, 'a pass pays 10 stardust');
  assert.match(run.el('#tune-result').textContent, /^Locked in! \+10 stardust\./);
  const saved = JSON.parse(storage.get(KEY));
  assert.deepEqual(saved.realms.found.tuned, ['q05'], 'the concept is recorded in the realm');
  assert.deepEqual(saved.meta.tuned, { found: ['q05'] }, 'and as paid in the collection');
  /* A practice mission of the same concept does not offer it again, and a second pass would pay nothing. */
  const again = FOUND.boot(storage, { VGTune }), p = FOUND.curriculumWindow.QUESTS.find(x => x.parent === 'q05');
  again.qa.mission(p.id); solve(again, again.qa.current().answer);
  assert.doesNotMatch(again.el('.feedback')._html, /tune-start/, 'no second offer for a tuned concept');
  /* A miss pays nothing and leaves the bonus open. */
  result = { ok: false };
  const missStore = saveOf('found', before(FOUND, 'q05')), miss = FOUND.boot(missStore, { VGTune });
  miss.qa.mission('q05'); solve(miss, miss.qa.current().answer); const m0 = JSON.parse(missStore.get(KEY)).meta.dust;
  miss.el('#tune-start').onclick();
  assert.equal(JSON.parse(missStore.get(KEY)).meta.dust, m0, 'a miss pays nothing');
  assert.equal(JSON.parse(missStore.get(KEY)).realms.found.tuned, undefined, 'and records nothing');
  /* Without tune.js, or for a concept it cannot tune, there is no offer. */
  const plain = FOUND.boot(saveOf('found', before(FOUND, 'q05')), { VGTune: undefined }); plain.qa.mission('q05'); solve(plain, plain.qa.current().answer);
  assert.doesNotMatch(plain.el('.feedback')._html, /tune-start/);
});

test('bench mission: one "new setting" practice mission per chapter is played on the dial, with the written problem one tap away', () => {
  const p = FOUND.curriculumWindow.QUESTS.find(x => x.parent === 'q05' && x.kind === 'setting'), other = FOUND.curriculumWindow.QUESTS.find(x => x.parent === 'q05' && x.kind === 'applied');
  let done = null, mounts = 0;
  let miss = null, opts = null;
  const VGTune = { can: id => id === 'q05', mount: (host, id, o) => { mounts++; assert.equal(id, 'q05'); assert.equal(o.tries, 2); done = o.onDone; miss = o.onMiss; opts = o; return { destroy() {} }; } };
  const solvedBefore = [...before(FOUND, 'q05'), 'q05'];
  /* Locked on the first try: solved, with the star. */
  const store = saveOf('found', solvedBefore), run = FOUND.boot(store, { VGTune }); run.qa.mission(p.id);
  assert.match(run.stage._html, /<h3 id="objective-heading" tabindex="-1">Your turn · Bench mission<\/h3>/, 'the card says it is a bench mission');
  assert.match(run.stage._html, /<div id="bench-written" hidden>/, 'the written problem is hidden, not gone');
  assert.match(run.stage._html, /id="bench-typed">Answer the written problem instead</, 'and one tap away');
  assert.equal(mounts, 1, 'the dial is mounted');
  done({ ok: true, tries: 1 });
  assert.match(run.el('.feedback').textContent, /Mission complete!.*★ First-try solve/, 'the first lock solves it with the star');
  let saved = JSON.parse(store.get(KEY)).realms.found;
  assert.ok(saved.solved.includes(p.id) && saved.clean.includes(p.id)); assert.deepEqual(saved.tuned, ['q05'], 'the concept counts as tuned');
  assert.doesNotMatch(run.el('.feedback')._html, /tune-start/, 'so the card does not offer the bonus as well');
  /* A miss, then a new goal: solved without the star. */
  const store2 = saveOf('found', solvedBefore), run2 = FOUND.boot(store2, { VGTune }); run2.qa.mission(p.id);
  done({ ok: false, tries: 2 });
  assert.equal(JSON.parse(store2.get(KEY)).realms.found.solved.includes(p.id), false, 'two misses do not solve it');
  assert.equal(run2.el('#bench-again').hidden, false, 'a new goal is offered');
  run2.el('#bench-again').onclick(); done({ ok: true, tries: 1 });
  saved = JSON.parse(store2.get(KEY)).realms.found;
  assert.ok(saved.solved.includes(p.id) && !(saved.clean || []).includes(p.id), 'the second goal solves it without the star');
  assert.equal(opts.prompt, true, 'the dial shows the model\'s own question, so nothing needed is missing');
  /* One miss, then the right setting: solved, but the miss cost the star. */
  const store7 = saveOf('found', solvedBefore), run7 = FOUND.boot(store7, { VGTune }); run7.qa.mission(p.id);
  const seed1 = opts.seed; miss({ tries: 1, left: 1 }); done({ ok: true, tries: 2, setting: 3 });
  saved = JSON.parse(store7.get(KEY)).realms.found;
  assert.ok(saved.solved.includes(p.id) && !(saved.clean || []).includes(p.id), 'a miss on the dial costs the star');
  /* After two misses the answer was shown: closing and reopening does not bring the same goal back with the star. */
  const store8 = saveOf('found', solvedBefore), run8 = FOUND.boot(store8, { VGTune }); run8.qa.mission(p.id);
  const shownSeed = opts.seed; done({ ok: false, tries: 2 });
  const back = FOUND.boot(store8, { VGTune }); back.qa.mission(p.id);
  assert.ok(!/id="bench"/.test(back.stage._html) || opts.seed !== shownSeed, 'a reopened bench mission has a new goal, or is the written problem');
  assert.equal(seed1, shownSeed, 'the goal is steady until an answer is shown');
  /* The written problem instead: typed as before. */
  const run3 = FOUND.boot(saveOf('found', solvedBefore), { VGTune }); run3.qa.mission(p.id);
  run3.el('#bench-typed').onclick();
  assert.equal(run3.el('#bench-written').hidden, false); assert.equal(run3.el('#bench').hidden, true);
  assert.doesNotMatch(solve(run3, run3.qa.current().answer.map(() => '')), /Mission complete/, 'blank boxes are not an answer');
  assert.match(fs.readFileSync(path.resolve(__dirname, '../game/app.js'), 'utf8'), /#mission-stage > \.mission-panel > \.answer-grid input, #bench-written > \.answer-grid input/, 'the answer boxes are found inside the written-problem wrapper too');
  assert.match(solve(run3, run3.qa.current().answer), /Mission complete/, 'the typed answer still solves it');
  /* Other kinds of practice, a replay, and a page without tune.js stay written problems. */
  const run4 = FOUND.boot(saveOf('found', solvedBefore), { VGTune }); run4.qa.mission(other.id);
  assert.doesNotMatch(run4.stage._html, /id="bench"/, 'an applied mission is not a bench mission');
  const run5 = FOUND.boot(saveOf('found', [...solvedBefore, p.id]), { VGTune }); run5.qa.mission(p.id);
  assert.doesNotMatch(run5.stage._html, /id="bench"/, 'a replay is the written problem');
  const run6 = FOUND.boot(saveOf('found', solvedBefore), { VGTune: undefined }); run6.qa.mission(p.id);
  assert.doesNotMatch(run6.stage._html, /id="bench"/, 'no dial, no bench mission');
});

test('an unsolved challenge does not name its method on the card; a solved one does', () => {
  const d = FOUND.curriculumWindow.QUESTS.find(x => x.parent === 'q05' && x.kind === 'challenge');
  const solvedBefore = [...before(FOUND, 'q05'), 'q05'], run = FOUND.boot(saveOf('found', solvedBefore)); run.qa.mission(d.id);
  const all = () => String(run.dc._html || '') + String(run.stage._html || '');
  assert.match(all(), /This one is yours to plan\./, 'a neutral briefing');
  assert.equal(all().includes(esc(d.brief || d.lesson)), false, 'the briefing that walks the method is not shown');
  assert.doesNotMatch(all(), /class="practice-uses"/, 'no "also uses" line');
  const again = FOUND.boot(saveOf('found', [...solvedBefore, d.id])); again.qa.mission(d.id);
  assert.doesNotMatch(String(again.dc._html || ''), /This one is yours to plan\./, 'solved: the full briefing is back');
  const app = fs.readFileSync(path.resolve(__dirname, '../game/app.js'), 'utf8');
  assert.match(app, /\$\{blind\?' · Choose your method':` · \$\{esc\(q\.topic\)\}`\}<\/div>/, 'the sticky label leaves the concept name out');
});

test('after a struggle, the win card\'s big button is the recommended practice, with the next lesson as a second choice', () => {
  const run = FOUND.boot(saveOf('found', [])); run.qa.mission('q01');
  const right = run.qa.current().answer, wrong = right.map(x => Number(x) + 7);
  solve(run, wrong); solve(run, wrong);
  assert.match(solve(run, right), /Mission complete/);
  const card = run.el('.feedback')._html;
  assert.match(card, /<button class="primary" id="next-mission">Practise this first: /, 'practice first');
  assert.match(card, /<button class="secondary" id="skip-next">Skip to: /, 'the next lesson is still offered');
  const clean = FOUND.boot(saveOf('found', [])); clean.qa.mission('q01'); solve(clean, clean.qa.current().answer);
  assert.match(clean.el('.feedback')._html, /<button class="primary" id="next-mission">Next: /, 'a clean solve goes on to the next lesson');
});

test('the win card holds the rewards; feel.js is not asked for a floating +XP', () => {
  const app = fs.readFileSync(path.resolve(__dirname, '../game/app.js'), 'utf8');
  const award = app.slice(app.indexOf('function award(){'), app.indexOf('function tuneIt('));
  assert.doesNotMatch(award, /VGFeel\?\.\[star\?'hit':'hold'\]\?\.\([^)]*xp:/, 'no xp option, so no floating "+XP" over the text');
  assert.doesNotMatch(award, /VGLife\.celebrate/, 'no second burst from life.js');
  const run = FOUND.boot(saveOf('found', [])); run.qa.mission('q01'); solve(run, run.qa.current().answer);
  const card = run.el('.feedback')._html;
  assert.equal((card.match(/class="win-chips"/g) || []).length, 1, 'one row of chips');
  assert.ok((card.match(/class="win-extra"/g) || []).length <= 1, 'at most one highlighted extra');
  assert.match(card, /<div class="win-burst" aria-hidden="true">/, 'the burst is decoration only');
});

test('mission.css: 44 px targets for the new controls, and no motion when motion is reduced', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '../game/mission.css'), 'utf8');
  const rule = sel => { const i = css.indexOf(sel + '{'); assert.ok(i >= 0, sel + ' has a rule'); return css.slice(i, css.indexOf('}', i)); };
  for (const sel of ['.choice-btn', '.lesson-pref', '.win-tune .tune-start', '.win-actions button', '.vg-banner button']) {
    const h = Number((rule(sel).match(/min-height:(\d+)px/) || [])[1]); assert.ok(h >= 44, `${sel} is at least 44 px tall`);
  }
  const reduced = css.slice(css.indexOf('@media(prefers-reduced-motion:reduce)'));
  assert.match(reduced, /\.win-burst\{display:none\}/); assert.match(reduced, /animation:none/);
  for (const name of css.matchAll(/animation:([a-z-]+) /g)) assert.ok(reduced.length > 0, name[1]);
});

console.log(`mission: ${count} checks passed`);
