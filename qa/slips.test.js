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

/* 4.4: categorical fields, the first wrong field, and the Foundations pitfalls from q13 on. */
const ARITH = new Set(['sign', 'off1', 'flip', 'scale10', 'scale100', 'double', 'half', 'round', 'swap', 'box']);
/* The whole Foundations pack in its own window (Gen, QUESTS and the generators), without the page stand-in. */
function packWindow(id) {
  const w = { VG_SEED: 0 };
  for (const f of packsWindow.VG_PACKS[id].scripts) { if (f === 'handson.js') continue; try { vm.runInNewContext(fs.readFileSync(path.join(game, f), 'utf8'), { window: w, Math }); } catch (e) { /* a page-only module */ } }
  return w;
}
const FW = packWindow('found'), FB = Object.fromEntries(FW.QUESTS.map(q => [q.id, q]));
const foundTip = (q, typed) => Array.isArray(q) ? S.check(q, typed.answer, typed.tolerance, typed, 'found') : S.check(typed, q.answer, q.tolerance, q, 'found');
test('choice numbers and 1/0 answers never get arithmetic slip text, in every realm (Antigravity 3)', () => {
  let fields = 0;
  const kindsSeen = new Set();
  for (const id of Object.keys(packsWindow.VG_PACKS)) {
    for (const q of missions(id)) {
      const t = q.answer.map(Number), tol = q.tolerance ?? 0.01;
      q.labels.forEach((label, i) => {
        const cat = S.categorical(q, i);
        /* Every label that spells out a 1/0 code or numbered options is found. */
        if (/\(1 or 0\)|\(1 yes, 0 no\)|\(1\) or|\(1 = |\(\d, \d,? or \d\)|^number of the|^choice/.test(label)) assert.ok(cat, `${id} ${q.id} "${label}" is categorical`);
        if (!cat) return;
        fields++; kindsSeen.add(cat);
        assert.ok(Number.isInteger(t[i]) && t[i] >= 0 && (cat === 'choice' || t[i] <= 1), `${id} ${q.id} "${label}" holds a code`);
        for (const typed of [t[i] + 1, t[i] - 1, 2 * t[i] + 2, 1 - t[i], t[i] === 0 ? 1 : 0, ...t.filter((_, j) => j !== i)]) {
          if (Math.abs(typed - t[i]) <= tol) continue;
          const r = S.check(t.map((x, j) => j === i ? typed : x), t, tol, q, id)[i];
          assert.ok(!r.ok && !ARITH.has(r.kind) && r.kind === cat, `${id} ${q.id} field ${i} typed ${typed}: ${r.kind}`);
          assert.doesNotMatch(r.text, /counted|twice|half|round|sign|decimal|digit|which box/i, `${id} ${q.id}: ${r.text}`);
        }
      });
    }
  }
  assert.ok(fields > 250, 'categorical fields found across the packs: ' + fields);
  assert.deepEqual([...kindsSeen].sort(), ['choice', 'yesno']);
  /* The two cases Antigravity quoted. */
  const logic = missions('logic'), real = missions('real');
  const q25 = logic.find(q => q.id === 'q25'), r01 = real.find(q => q.id === 'q01');
  const i25 = q25.labels.indexOf('choice'), wrong25 = q25.answer.map(Number); wrong25[i25] = 2 * q25.answer[i25];
  const tip25 = S.check(wrong25, q25.answer, q25.tolerance, q25, 'logic')[i25];
  assert.equal(tip25.kind, 'choice'); assert.doesNotMatch(tip25.text, /twice/);
  const i01 = r01.labels.findIndex(l => /\(1 or 0\)/.test(l)), wrong01 = r01.answer.map(Number); wrong01[i01] = 1 - r01.answer[i01];
  const tip01 = S.check(wrong01, r01.answer, r01.tolerance, r01, 'real')[i01];
  assert.equal(tip01.kind, 'yesno'); assert.doesNotMatch(tip01.text, /count/);
  /* Without the code in its label, a field is yes/no when the prompt says "1 if <label> ... 0". */
  assert.equal(S.categorical({ labels: ['determinant', 'positive definite'], answer: [5, 1], prompt: 'Enter the determinant, and 1 if positive definite or 0 otherwise.' }, 1), 'yesno');
  assert.equal(S.categorical({ labels: ['determinant', 'positive definite'], answer: [5, 1], prompt: 'Enter the determinant, and 1 if positive definite or 0 otherwise.' }, 0), '');
  assert.equal(S.categorical({ labels: ['ways to pick a part'], answer: [21] }, 0), '', 'a count is arithmetic');
  assert.equal(S.categorical({ labels: ['valid (1) or not (0)'], answer: [7] }, 0), '', 'a code field must hold a code');
  for (const t of [S.TEXT.yesno, S.TEXT.choice]) assert.ok(!/\d/.test(t) && /^Check/.test(t));
});

test('the feedback line speaks about the first wrong field, by its label, with its guided-step question (Codex 5)', () => {
  const calc1 = missions('calc1'), base = calc1.find(q => q.id === 'q05');
  const w = packWindow('calc1');
  let quoted = 0;
  for (let roll = 0; roll < 20; roll++) {
    const q = roll ? w.Gen.instance(w.QUESTS.find(x => x.id === 'q05'), 7, roll) : base;
    const typed = [q.answer[0], q.answer[1] + 37], results = S.check(typed, q.answer, q.tolerance, q, 'calc1'), line = S.summary(results);
    assert.ok(results[0].ok && !results[1].ok);
    assert.ok(!line.includes(q.hints[0]), 'not the factoring hint for the right first field');
    const step = q.guidance.find(g => (g.labels || []).includes(q.labels[1]));
    if (results[1].ask) {
      quoted++;
      assert.equal(line, 'For “' + q.labels[1] + '”: Start with this question: ' + step.prompt);
    } else {
      /* The question would show the wanted answer (x − 1 when the limit is 1), so it is held back. */
      assert.ok(step.prompt.match(/\d+/g).map(Number).includes(Math.abs(q.answer[1])), roll + ': held back only when it shows the answer');
      assert.equal(line, 'For “' + q.labels[1] + '”: ' + S.GENERAL, 'still about the wrong field, never the hint for the right one');
    }
  }
  assert.ok(quoted >= 15, 'most rolls quote the question: ' + quoted);
  /* A guided question that would show a still-wrong field's answer is not quoted. */
  const lift = FW.Gen.instance(FB.q06b, 0, 0), both = foundTip([0, 0].map((_, i) => lift.answer[i] + 40), lift);
  assert.equal(both[0].ask, lift.guidance[0].prompt, 'the first wrong field starts at the step that leads to it');
  assert.ok(!both[1].ask && both[1].text === S.GENERAL, 'the restaurant question shows the car floor, which is still wrong');
  assert.ok(S.summary(both).startsWith('For “' + lift.labels[0] + '”: Start with this question: '), 'the line is about the first wrong field');
  const second = foundTip([lift.answer[0], lift.answer[1] + 40], lift);
  assert.equal(second[1].ask, lift.guidance[2].prompt, 'once the car floor is right, its question can be quoted');
  /* A single field is not named: it is the only one. */
  assert.ok(!S.summary(S.check([1], [5], 0.01, { labels: ['total'], answer: [5], guidance: [{ prompt: 'Add the parts. What is the total?', answer: [5], labels: ['total'] }] })).startsWith('For'));
});

test('Foundations q06 and q13–q40 name the lesson’s pitfall from the number it gives (onramp-5)', () => {
  const q = id => FW.Gen.instance(FB[id], 0, 0);
  const tip = (id, typed, field) => { const m = q(id), r = foundTip(m, typed)[field]; assert.equal(r.kind, 'concept', `${id} ${JSON.stringify(typed)}: ${r.kind} ${r.text}`); assert.doesNotMatch(r.text, /\d/); return r.text; };
  /* The review's cases. */
  assert.match(tip('q15', [7, 2], 1), /everything inside the brackets/);
  assert.match(tip('q20', [6, 8, 14], 2), /route along the grid/);
  assert.match(tip('q30', [9, 512, 5], 2), /power of a power/);
  assert.notEqual(tip('q06', [-19, -10], 0), tip('q06', [5, 10], 1), 'moving the wrong way and dropping the minus sign read differently');
  assert.match(tip('q06', [5, 10], 1), /minus sign/);
  assert.match(tip('q06', [5, 20], 1), /moving left/);
  /* One pitfall per lesson, with the canonical numbers (see the lesson's pitfalls in missions-b/c/d.js). */
  const cases = [
    ['q13', [24, 15], 0, /drum/], ['q13', [7, 15], 0, /loads too/], ['q14', [560, 48], 0, /Multiply before/], ['q14', [120 - 85, 48], 0, /next to a letter/],
    ['q15', [15, 8], 0, /not cans/], ['q16', [29, 12], 0, /adding/], ['q16', [1 / 12, 12].reverse(), 1, /other way round/],
    ['q17', [37, 11], 0, /top-up/], ['q17', [33, 33], 1, /Divide by the number of cans/], ['q18', [126, 10], 1, /One more can/], ['q18', [274, 9], 0, /empty sled/],
    ['q19', [3, 5, 4, 2], 0, /West and south/], ['q20', [6, 8, 100], 2, /times itself/], ['q21', [-24, 4, -4 / 24], 2, /rise divided by run/],
    ['q22', [7, 150, 66], 0, /sign/], ['q22', [-7, 150, -7 * 162], 2, /Multiply the hours/], ['q23', [3, 5 - 18], 1, /same point/],
    ['q24', [-4, -3, 1], 0, /directions apart/], ['q24', [-2, -3 + 12, 1], 1, /taking that much away/], ['q24', [-2, 1, 1], 1, /Each position/], ['q25', [5, 30], 1, /whole rule/], ['q25', [5, 5], 1, /That is the hour/],
    ['q26', [49 / 7, 7], 1, /grain sacks/], ['q27', [10, 4], 0, /extra filter packs/], ['q28', [8, 9, 5], 0, /extra ration boxes/],
    ['q29', [24, 17, 69], 2, /counts their shared number twice/], ['q29', [24, 24, 52], 1, /down a column/], ['q30', [20, 512, 6], 0, /adds the exponents/],
    ['q30', [9, 18, 6], 1, /not a multiplier/], ['q31', [72, 6, 2], 0, /not half/], ['q31', [12, 36, 2], 1, /not the square itself/], ['q31', [12, 3, 8], 1, /still holds a perfect square/],
    ['q32', [2, 11, 19], 0, /counts as one/], ['q32', [3, 3, 19], 1, /two x strips/], ['q32', [3, 11, 12], 2, /multiplied, not added/],
    ['q33', [2, 10], 0, /do not add/], ['q34', [-2, 6, 4, -4], 0, /not minus/], ['q34', [2, 6, 8, -4], 2, /halfway/], ['q34', [2, 6, 4, 4], 3, /height/],
    ['q35', [3, 10, 2], 2, /opposite/], ['q35', [3, 10, -3], 2, /original bottom/], ['q36', [21, 12, 42], 0, /starting length/], ['q36', [33, 0, 42], 1, /not zero/],
    ['q36', [33, 12, 10], 2, /lengths, not minutes/], ['q37', [42, 78], 0, /minus the shift/], ['q37', [32, 78], 0, /input, not the output/], ['q37', [26, 26], 1, /motor steps/],
    ['q38', [20, 5, 13 - 20], 2, /reverse order/], ['q39', [36, 4], 0, /once per stage/], ['q39', [13, 4], 0, /does not add/], ['q39', [108, 27], 1, /growth needed/],
    ['q40', [0.6, 0.6, 8], 0, /Opposite/], ['q40', [0.8, 0.6, 6], 2, /Height goes with sine/], ['q40', [4 / 3, 0.6, 8], 0, /longest side/]
  ];
  for (const [id, typed, field, pattern] of cases) assert.match(tip(id, typed, field), pattern, id);
  const covered = new Set(cases.map(c => c[0]));
  for (let k = 13; k <= 40; k++) assert.ok(covered.has('q' + k), 'q' + k + ' has a pitfall tip');
  /* Fresh rolls: the tips follow the numbers, and the right answer never triggers one. */
  for (let roll = 1; roll <= 60; roll++) {
    const r = id => FW.Gen.instance(FB[id], 99, roll);
    const m15 = r('q15'), m20 = r('q20'), m30 = r('q30');
    assert.equal(foundTip(m15, [m15.answer[0], m15.params.s])[1].kind, 'concept');
    assert.match(foundTip(m20, [m20.answer[0], m20.answer[1], m20.answer[0] + m20.answer[1]])[2].text, /route along the grid/);
    assert.match(foundTip(m30, [m30.answer[0], m30.answer[1], m30.params.p + m30.answer[2] / m30.params.p])[2].text, /power of a power/);
    for (let k = 13; k <= 40; k++) { const m = r('q' + k); assert.ok(foundTip(m, m.answer).every(x => x.ok), m.id + ' right is right'); }
  }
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
/* The problem may open with its answer boxes already on screen; the old "I'm ready" step is pressed only when it is there. */
const ready = p => { const b = p.el('#ready'); if (b && typeof b.onclick === 'function') b.onclick(); };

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
  p.qa.mission(q.id); ready(p);
  p.qa.getMain().forEach((x, i) => x.value = String(i ? q.answer[i] : -Number(q.answer[0]))); p.el('#submit-answer').onclick();
  assert.equal(p.el('#answer-status-0').textContent, S.TEXT.sign, 'the field says what slipped');
  assert.ok(p.el('.feedback').textContent.startsWith('Good start. For “' + q.labels[0] + '”: ' + S.TEXT.sign), 'and so does the feedback line, which names the field and praises only when a field is right');
  p.qa.getMain()[0].value = '0'; p.el('#submit-answer').onclick();
  assert.equal(p.el('#answer-status-0').textContent, 'Start with this question: ' + q.guidance[0].prompt, 'nothing fits: the guided-step question for that field');
  assert.match(p.el('.feedback').textContent, /break it down together/, 'the second miss still offers the guided steps');
  const old = H.boot(); open(old);
  old.qa.mission(q.id); ready(old);
  old.qa.getMain().forEach((x, i) => x.value = String(i ? q.answer[i] : -Number(q.answer[0]))); old.el('#submit-answer').onclick();
  assert.equal(old.el('#answer-status-0').textContent, 'Try this one again', 'a page without slips.js keeps the old line');
});

test('the real answer check explains a digit error before offering more general help', () => {
  const p = H.boot(new Map(), { VGSlips: S });
  p.qa.setState({ seed: 123 });
  p.qa.mission('q01'); ready(p);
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
