/* Feedback that names the likely slip (game/slips.js, shown by game/app.js after a wrong check).
   Run: node qa/slips.test.js
   What it guarantees:
     - each slip in the brief is named when it fits: opposite sign, double or half, ten or a hundred times too big or
       too small, two answers swapped, the right number for a different box, rounded too early or to too few places,
       one too many or too few (whole numbers), a fraction turned upside down
     - a right field is right, by the mission's own tolerance; a wanted 0 never gets a sign or size slip
     - when nothing fits, the line is the kinder general one, never "Try this one again"
     - no sentence contains a digit, so none can give the answer away
     - for every mission of every pack, the authored answer is all right, and each slip made from it is named
       (or, where two slips give the same number, a slip is still named), with no per-mission data
     - the opening Foundations lessons and docking trials use field-specific prompts, including on fresh rolls
     - app.js shows the sentence next to each wrong field and in the feedback line, through the page stand-in of
       qa/harness.js, and keeps the old wording on a page without slips.js */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const game = path.resolve(__dirname, '../game');
const S = require('../game/slips.js');

let count = 0;
function test(name, fn) { try { fn(); count++; console.log('ok   ' + name); } catch (e) { console.error('FAIL ' + name); throw e; } }
const kinds = (typed, wanted, tol) => S.check(typed, wanted, tol).map(r => r.ok ? 'ok' : r.kind);

test('each slip is named when it fits', () => {
  assert.deepEqual(kinds([-7], [7]), ['sign']);
  assert.deepEqual(kinds([2.5], [-2.5]), ['sign']);
  assert.deepEqual(kinds([24], [12]), ['double']);
  assert.deepEqual(kinds([6], [12]), ['half']);
  assert.deepEqual(kinds([120], [12]), ['scale10']);
  assert.deepEqual(kinds([1.2], [12]), ['scale10']);
  assert.deepEqual(kinds([1200], [12]), ['scale100']);
  assert.deepEqual(kinds([0.35], [35]), ['scale100']);
  assert.deepEqual(kinds([4, 3], [3, 4]), ['swap', 'swap']);
  assert.deepEqual(kinds([5, 5], [2, 5]), ['box', 'ok']);
  assert.deepEqual(kinds([3.1], [3.14159], 0.001), ['round']);
  assert.deepEqual(kinds([3.14], [3.14159], 0.001), ['round']);
  assert.deepEqual(kinds([0.33], [1 / 3], 0.001), ['round']);
  assert.deepEqual(kinds([13], [12]), ['off1']);
  assert.deepEqual(kinds([11], [12]), ['off1']);
  assert.deepEqual(kinds([4], [0.25]), ['flip']);
  assert.deepEqual(kinds([1.5], [2 / 3]), ['flip']);
});

test('the sentences are plain, name the slip, and contain no digit', () => {
  const all = [S.GENERAL, ...Object.values(S.TEXT)];
  for (const t of all) {
    assert.ok(!/\d/.test(t), 'no digit: ' + t);
    assert.ok(t.length < 120 && /^[A-Z]/.test(t) && /\.$/.test(t), 'one or two short sentences: ' + t);
    assert.ok(!/try this one again/i.test(t), 'kinder than the old line');
  }
  assert.match(S.check([-7], [7])[0].text, /sign/);
  assert.match(S.check([24], [12])[0].text, /counted twice or only half done/);
  assert.equal(S.check([6], [12])[0].text, S.check([24], [12])[0].text, 'too big and too small read the same');
  assert.equal(S.check([1.2], [12])[0].text, S.TEXT.point);
  assert.equal(S.check([0.35], [35])[0].text, S.TEXT.point);
  assert.doesNotMatch(S.check([0.12], [12])[0].text, /percent/i, 'scale alone cannot identify percentages');
  assert.match(S.check([4, 3], [3, 4])[0].text, /which box/);
  assert.match(S.check([5, 5], [2, 5])[0].text, /which box/);
  assert.match(S.check([3.1], [3.14159], 0.001)[0].text, /rounding/);
  assert.match(S.check([13], [12])[0].text, /count/);
  assert.match(S.check([4], [0.25])[0].text, /which way up the fraction goes/);
});

test('a size slip is worded for the question: digits for whole numbers, a percentage only where there is one (2.12)', () => {
  /* The first mission: the hundreds digit of 6424 stands for 400, and 4 was typed. */
  const first = S.check([6424, 4], [6424, 400], 0.01, 'Enter how many rivets the hundreds digit of your total stands for.');
  assert.deepEqual(first.map(r => r.ok), [true, false]);
  assert.equal(first[1].text, S.TEXT.place); assert.doesNotMatch(first[1].text, /decimal|percent/);
  assert.equal(S.check([120], [12])[0].text, S.TEXT.place);
  assert.equal(S.check([3500], [35], 0.01, 'What percentage of the packs is left?')[0].text, S.TEXT.percent);
  assert.equal(S.check([0.35], [35], 0.01, 'Give the share as a % of the whole.')[0].text, S.TEXT.percent);
  assert.equal(S.check([0.5], [5], 0.01, 'What percent is left?')[0].text, S.TEXT.point, 'ten times is not a percentage slip');
});

test('no sentence says how the typed number relates to the answer, so none gives the answer away', () => {
  const all = [S.GENERAL, ...Object.values(S.TEXT)];
  for (const t of all) {
    assert.ok(/^(Check|Not this one yet)/.test(t), 'names the kind of check: ' + t);
    assert.doesNotMatch(t, /\b(is|looks|are) (twice|half|ten|a hundred)\b|times too|upside down|opposite|swapped|one away|size is right|sign is not|fits a different|what it should be/i, t);
  }
});

test('right is right, a wanted 0 has no sign or size slip, and nothing fits gives the general line', () => {
  assert.deepEqual(kinds([12.004], [12]), ['ok']);
  assert.deepEqual(kinds([12.004], [12], 0.001), ['round']);
  assert.deepEqual(kinds([3, 4], [3, 4]), ['ok', 'ok']);
  assert.deepEqual(kinds([0], [12]), ['general']);
  assert.deepEqual(kinds([5], [0]), ['general']);
  assert.deepEqual(kinds([-0.004], [0]), ['ok']);
  assert.deepEqual(kinds([57], [12]), ['general']);
  assert.equal(S.check([57], [12])[0].text, S.GENERAL);
  assert.deepEqual(kinds([NaN], [12]), ['general'], 'a field that is not a number gets the general line, never a throw');
  assert.equal(S.summary(S.check([3, 4], [3, 4])), '');
  assert.equal(S.summary(S.check([57], [12])), '', 'no named slip, no summary');
  assert.equal(S.summary(S.check([3, 8], [3, 4])), S.TEXT.double, 'the summary names the slip of the first wrong field that has one');
});

/* Every mission of every pack, with its authored numbers. */
const packsWindow = {}; vm.runInNewContext(fs.readFileSync(path.join(game, 'realms/packs.js'), 'utf8'), { window: packsWindow });
function missions(id) {
  const w = { VG_SEED: 0 };
  for (const f of packsWindow.VG_PACKS[id].scripts) { if (f === 'handson.js') continue; try { vm.runInNewContext(fs.readFileSync(path.join(game, f), 'utf8'), { window: w, Math }); } catch (e) { /* a page-only module; the missions are already loaded */ } }
  return w.QUESTS || [];
}
test('every mission of every pack: the answer is right, and each slip made from it is named', () => {
  let n = 0, named = 0, tried = 0;
  for (const id of Object.keys(packsWindow.VG_PACKS)) {
    for (const q of missions(id)) {
      const t = q.answer.map(Number), tol = q.tolerance ?? 0.01;
      assert.ok(S.check(t, t, tol).every(r => r.ok), id + ' ' + q.id + ': the answer itself is right');
      n++;
      for (const f of [x => -x, x => 2 * x, x => x / 2, x => 10 * x, x => x / 10, x => 100 * x]) {
        const typed = t.map((x, i) => i === 0 ? f(x) : x), r = S.check(typed, t, tol)[0];
        if (r.ok) continue; // the slip gives the same number (a 0)
        tried++; if (r.kind !== 'general') named++;
        assert.ok(typeof r.text === 'string' && r.text && !/\d/.test(r.text), id + ' ' + q.id);
      }
      if (t.length >= 2 && Math.abs(t[0] - t[1]) > 2 * tol) assert.deepEqual(kinds([t[1], t[0], ...t.slice(2)], t, tol).slice(0, 2), ['swap', 'swap'], id + ' ' + q.id + ': swapped boxes');
    }
  }
  assert.ok(n > 1800, 'all packs were read: ' + n + ' missions');
  assert.ok(named / tried > 0.97, `a slip made from the answer is named almost always (${named} of ${tried})`);
});

/* The page: app.js through the stand-in of qa/harness.js, with slips.js on the page window. */
function harness(realm) {
  const file = path.resolve(__dirname, 'harness.js'), argv = process.argv, log = console.log;
  delete require.cache[file];
  process.argv = [argv[0], file, '--realm', realm]; console.log = () => {};
  try { return require(file); } finally { process.argv = argv; console.log = log; }
}
const H = harness('found');
const feedback = (q, typed, realm = 'found') => S.check(typed, q.answer, q.tolerance, q, realm);

test('the hundreds digit and its value have distinct guidance on every rivet draw', () => {
  for (let roll = 0; roll < 100; roll++) {
    const q = H.curriculumWindow.Gen.instance(H.byId.q01, 123, roll);
    const [total, hundreds] = q.answer;
    assert.ok(feedback(q, [total, hundreds + .005]).every(r => r.ok), 'mission tolerance still applies');
    const digit = feedback(q, [total, hundreds / 100]), tens = feedback(q, [total, hundreds / 10]);
    assert.deepEqual(digit[0], { ok: true });
    assert.match(S.summary(digit), /boxes.*hundred rivets/);
    assert.match(S.summary(tens), /row.*ten/);
    assert.doesNotMatch(S.summary(digit) + S.summary(tens), /decimal|percent|\d/i);
    assert.equal(feedback(q, [hundreds, total])[1].kind, 'swap');
    assert.equal(feedback(q, [total, hundreds / 100], 'calc1')[1].kind, 'scale100', 'same ID in a different pack');
  }
  assert.match(feedback(H.byId.q01, [357, 500])[0].text, /empty place.*zero/);
  assert.match(feedback(H.byId.q01b, [7053, 5])[1].text, /packets.*ten seeds/);
  assert.match(feedback(H.byId.q01c, [5000, 0, 8])[0].text, /bundles/);
  assert.match(feedback(H.byId.q01d, [3346, 3])[1].text, /thousand tiles/);
});

test('the first two chapters address the active calculation without quoting answers', () => {
  const q = id => H.curriculumWindow.Gen.instance(H.byId[id], 0, 0);
  for (let i = 1; i <= 12; i++) {
    const lesson = q('q' + String(i).padStart(2, '0'));
    const miss = feedback(lesson, lesson.answer.map(() => 987654));
    for (const r of miss) {
      assert.equal(r.kind, 'concept', lesson.id);
      assert.doesNotMatch(r.text, /\d/);
      assert.ok(r.text.length < 120);
    }
  }
  assert.match(feedback(q('q02'), [632, 632])[1].text, /after landing/);
  assert.match(feedback(q('q02'), [632, 830])[1].text, /sign/);
  assert.match(feedback(q('q03'), [25, 504])[0].text, /Multiply shelves/);
  assert.match(feedback(q('q04'), [22, 6])[1].text, /fill another box/);
  assert.match(feedback(q('q08'), [18, 24])[0].text, /right value.*lowest terms/);
  assert.match(feedback(q('q09'), [5, 6, 6, 12])[2].text, /right value.*lowest terms/);
  assert.doesNotMatch(feedback(q('q09'), [5, 6, 0, 0])[2].text, /right value/);
  assert.match(feedback(q('q11'), [14000, 260])[0].text, /percent/);
});

test('docking distinguishes a wrong signed component from a repeated zero and acknowledges a hit', () => {
  const w = {};
  vm.runInNewContext(fs.readFileSync(path.join(game, 'docking.js'), 'utf8'), { window: w });
  const q = { id: 'q01', answer: [-2, -8, 0] }, candidate = [-2, 0, 0];
  const tip = S.summary(feedback(q, candidate, 'la'));
  assert.match(tip, /Y components/);
  assert.doesNotMatch(tip, /box|X|\d/);
  const trial = values => w.Docking.guidance(q.id, w.Docking.evaluate(q.id, values, q.answer));
  assert.match(trial(candidate), /Y needs a smaller signed impulse/);
  assert.match(trial(q.answer), /shuttle to the dock/);
  assert.doesNotMatch(trial(q.answer), /again|revise|retry/);
  assert.match(S.summary(feedback({ id: 'q07', answer: [2, 3] }, [-2, 3], 'la')), /original Y/);
  assert.match(S.summary(feedback({ id: 'q48', answer: [2, 1, 1] }, [2, 1, 0], 'la')), /last coordinate/);
});

test('the page shows the slip beside the field and in the feedback line, and keeps the old line without slips.js', () => {
  const q = H.byId.q13; // a lesson using the numeric fallback
  assert.ok(q, 'a learn mission');
  const open = p => p.qa.setState({ solved: H.quests.map(x => x.id).filter(id => id !== q.id) });
  const p = H.boot(new Map(), { VGSlips: S }); open(p);
  p.qa.mission(q.id); p.el('#ready').onclick();
  p.qa.getMain().forEach((x, i) => x.value = String(i ? q.answer[i] : -Number(q.answer[0]))); p.el('#submit-answer').onclick();
  assert.equal(p.el('#answer-status-0').textContent, S.TEXT.sign, 'the field says what slipped');
  assert.ok(p.el('.feedback').textContent.startsWith((q.answer.length > 1 ? 'Good start. ' : 'Not yet. ') + S.TEXT.sign), 'and so does the feedback line, which praises only when a field is right');
  p.qa.getMain()[0].value = '0'; p.el('#submit-answer').onclick();
  assert.equal(p.el('#answer-status-0').textContent, S.GENERAL, 'nothing fits: the kinder general line');
  assert.match(p.el('.feedback').textContent, /break it down together/, 'the second miss still offers the guided steps');
  const old = H.boot(); open(old);
  old.qa.mission(q.id); old.el('#ready').onclick();
  old.qa.getMain().forEach((x, i) => x.value = String(i ? q.answer[i] : -Number(q.answer[0]))); old.el('#submit-answer').onclick();
  assert.equal(old.el('#answer-status-0').textContent, 'Try this one again', 'a page without slips.js keeps the old line');
});

test('the real answer check explains a digit error before offering more general help', () => {
  const p = H.boot(new Map(), { VGSlips: S });
  p.qa.setState({ seed: 123 });
  p.qa.mission('q01'); p.el('#ready').onclick();
  const q = p.qa.current(), [total, hundreds] = q.answer;
  const [count, value] = p.qa.getMain();
  count.value = String(total); value.value = String(hundreds / 100);
  p.el('#submit-answer').onclick();
  const message = p.el('.feedback').textContent;
  assert.match(message, /hundred rivets/);
  assert.ok(message.includes(p.el('#answer-status-1').textContent));
  assert.ok(!message.includes(q.hints[0]), 'no extra advice about writing the total, which was right');
  assert.doesNotMatch(message, /decimal|percent/i);
  assert.equal(p.qa.getState().xp, 0);
  value.value = String(hundreds); p.el('#submit-answer').onclick();
  assert.equal(p.qa.getState().xp, q.xp);
  assert.ok(!p.qa.getState().clean.includes(q.id));
});

test('realm.html loads slips.js before the pack', () => {
  const html = fs.readFileSync(path.join(game, 'realm.html'), 'utf8');
  assert.ok(html.includes('<script src="slips.js"></script>') && html.indexOf('src="slips.js"') < html.indexOf('shared.before'));
});

console.log(`slips: ${count} checks passed`);
