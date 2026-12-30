/* Every equation a learner is shown in the voyages and the realms must be true, and the working must reach the answer.
   Run: node --test qa/displayed-equations.test.js

   The texts come from the real generators over many draws: a voyage's prompt, worked solution, worked example and tip;
   a realm mission's prompt, hints, solution, guided steps and explanations as Gen.instance returns them (the strings
   the page hands to its typesetter), its lesson and worked example, the review drill and the glossary.
   qa/equation-reader.js works out both sides of every = and ≈. A relation it cannot read is counted under a reason and
   printed; the floors below stop that count from growing quietly. The pictures and tables beside a question are not
   read, and neither are inequalities. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { check, figures } = require('./equation-reader.js');
const { ids } = require('./pack-list.js');
const voyages = require('./voyage-packs.js');
const game = path.resolve(__dirname, '../game');
const VOYAGE_DRAWS = 24, REALM_DRAWS = 8;

const scripts = new Map();
function load(files, window) {
  const context = vm.createContext({ window, Math, console });
  for (const file of files) {
    if (!scripts.has(file)) scripts.set(file, new vm.Script(fs.readFileSync(path.join(game, file), 'utf8'), { filename: file }));
    scripts.get(file).runInContext(context);
  }
  return window;
}

/* Shown on purpose although the two sides differ. How often they are met is in the printed count. */
const ON_PURPOSE = [
  { where: /^logic q34[bcd]?\b/, shown: /^−?\d+ = \d+$/, why: 'a false proof whose faulty step the learner has to find' },
  { where: /^calc1 q26\b/, shown: /^√\d+ ≈ \d+ [+−] [\d.]+$/, why: 'the tangent-line estimate that the mission teaches' }
];

const SUBS = '₀₁₂₃₄₅₆₇₈₉';
/* What the notation means where a pack uses it in its own way. */
function options(pack, id, text) {
  if (pack === 'number' && /^(q3[1-3]|glossary)/.test(id)) return { legendre: true };
  if (pack === 'abstract') return { mods: [...text.matchAll(/mod (\d+)|Z([₀-₉]+)/g)].map(m => Number(m[1] || [...m[2]].map(c => SUBS.indexOf(c)).join(''))) };
  return {};
}

/* The decimal places a question asks for, which its working may round to with a plain =. */
const asked = text => { const m = /to (\d) decimal place/.exec(text); return m ? { places: Number(m[1]) } : {}; };

function reader() {
  const seen = new Set(), count = {}, wrong = [];
  const bump = key => { count[key] = (count[key] || 0) + 1; };
  function read(where, text, opts) {
    if (typeof text !== 'string' || !/[=≈]/.test(text)) return;
    const key = where + '\n' + text;
    if (seen.has(key)) return;
    seen.add(key);
    for (const r of check(text, opts)) {
      if (r.status !== 'wrong') { bump(r.status === 'skipped' ? 'not read: ' + r.why : r.status); continue; }
      if (ON_PURPOSE.some(e => e.where.test(where) && e.shown.test(r.shown))) bump('on purpose'); else wrong.push(`${where}: "${r.shown}" (${r.left} against ${r.right})\n      in: ${text.slice(0, 400)}`);
    }
  }
  return { read, count, wrong };
}
const NAMES = {
  ok: 'both sides agree', rounded: 'agree to the last place shown, written with =', inputs: 'agree once the rounding of the figures shown is allowed for', mod: 'agree in the clock arithmetic the text names', 'on purpose': 'false on purpose',
  'not read: name': 'only a name on one side (x = 5): nothing to work out', 'not read: letters': 'algebra with letters', 'not read: words only': 'words beside the sign', 'not read: words inside': 'words inside the expression',
  'not read: operation in words': 'an operation given in words', 'not read: inside brackets': 'a relation inside brackets, as in P(X = 2)', 'not read: symbol': 'a symbol outside the notation (∗, ∫, … in a sum)', 'not read: incomplete': 'an expression that is cut off or unusual', 'not read: list': 'a list beside a number', 'not read: no value': 'too large or undefined'
};
const CHECKED = ['ok', 'rounded', 'inputs', 'mod'];
function report(t, title, count) {
  const checked = CHECKED.reduce((s, k) => s + (count[k] || 0), 0), all = Object.entries(count).filter(([k]) => NAMES[k]).reduce((s, [, n]) => s + n, 0);
  t.diagnostic(`${title}: ${checked} of ${all} relations worked out`);
  for (const [k, n] of Object.entries(count).sort((a, b) => b[1] - a[1])) t.diagnostic(`  ${String(n).padStart(7)}  ${NAMES[k] || k}`);
  return { checked, all, unread: all - checked - (count['not read: name'] || 0) - (count['not read: letters'] || 0) - (count['on purpose'] || 0) };
}
const fail = (wrong, what) => assert.equal(wrong.length, 0, `${wrong.length} ${what}:\n  - ${wrong.slice(0, 25).join('\n  - ')}`);
const reaches = (text, answer) => figures(text).some(f => Math.abs(f.v - answer) <= f.err + 1e-9 * Math.max(1, Math.abs(answer)) || Math.abs(f.abs - answer) <= f.err + 1e-9);

test('the reader works out the notation, and refuses what it cannot read', () => {
  const status = (text, opts) => check(text, opts).map(r => r.status === 'skipped' ? r.why : r.status).join(', ');
  for (const [text, want, opts] of [
    ['(22 − 8) ÷ 2 = 7.', 'ok'], ['(22 − 8) ÷ 2 − 8 = 7.', 'wrong'], ['Add both. 2 + 3 × 4 = 14, then stop.', 'ok'], ['2 + 3 × 4 = 20', 'wrong'],
    ['3² + 4² = 9 + 16 = 25', 'ok, ok'], ['3² + 4² = 9 + 15 = 25', 'wrong, wrong'], ['−3² = −9', 'ok'], ['(−3)² = 9', 'ok'], ['2^(−1) = 0.5', 'ok'], ['√(9 + 16) = 5', 'ok'], ['√16 + 9 = 5', 'wrong'],
    ['1,200 × 3 = 3,600', 'ok'], ['8% of 50 = 4', 'ok'], ['9 ÷ 20 = 45%', 'ok'], ['100 × 9 ÷ 20 = 45%', 'ok'], ['9 ÷ 20 = 46%', 'wrong'], ['5/7 × 4/6 = 20/42 = 10/21', 'ok, ok'],
    ['2 ÷ 3 ≈ 0.67', 'ok'], ['2 ÷ 3 ≈ 0.66', 'wrong'], ['2 ÷ 3 = 0.67', 'rounded'], ['2 ÷ 3 = 0.66', 'wrong'], ['2 ÷ 3 = 0.66…', 'ok'], ['π × 5² ≈ 78.54', 'ok'], ['1.3459 + 0.2231 ≈ 1.5691', 'inputs'], ['27 ÷ 2 = 14', 'wrong'],
    ['0.34 km = 340 m', 'ok'], ['0.34 km = 34 m', 'wrong'], ['1.6 × 10⁻¹⁹ × 2 = 3.2 × 10⁻¹⁹ C', 'ok'], ['36 km/h = 36 ÷ 3.6 = 10 m/s', 'ok, ok'], ['3 crates × 2 bottles per crate = 6', 'words only'],
    ['(1, 2) + (3, −1) = (4, 1)', 'ok'], ['(1, 2) + (3, −1) = (4, 2)', 'wrong'], ['38 ÷ 5 = 7 remainder 3', 'ok'], ['38 ÷ 5 = 7 remainder 2', 'wrong'], ['Round 21 ÷ 2 down = 10', 'ok'], ['4! = 24', 'ok'], ['arctan 1 ≈ 0.785', 'ok'], ['log₂ 8 = 3', 'ok'],
    ['33⁵⁸ mod 100 = 9', 'ok'], ['(3/11) = 1', 'ok', { legendre: true }], ['(2/11) = 1', 'wrong', { legendre: true }], ['5 + 4 = 2', 'mod', { mods: [7] }],
    ['x = 5', 'name'], ['2x + 3 = 9', 'letters'], ['x + 3 = 9', 'letters'], ['8 ∗ 4 = 9', 'symbol'], ['twice 3 + 4 = 14', 'operation in words'], ['The tag = 18', 'words only']
  ]) assert.equal(status(text, opts), want, text);
});

test('voyages: every displayed equation holds and the working ends at the answer', t => {
  const w = load(['gen-core.js', ...voyages.scripts, 'voyages.js'], {});
  assert.equal(Object.keys(w.MCVoyages).length, voyages.planets, 'every voyage is loaded');
  const r = reader(), store = { seed: () => 12345 };
  let tasks = 0;
  for (const [id, route] of Object.entries(w.MCVoyages)) route.lessons.forEach((lesson, i) => {
    r.read(`${id} lesson ${i + 1} tip`, lesson.tip);
    r.read(`${id} lesson ${i + 1} givens`, lesson.givens);
    for (let stage = 0; stage < 3; stage++) for (let roll = 0; roll < VOYAGE_DRAWS; roll++) {
      const task = w.MCVoyage.draw(id, i * 3 + stage, roll, store), where = `${id} lesson ${i + 1} question ${stage + 1}`;
      tasks++;
      r.read(where + ' prompt', task.prompt);
      r.read(where + ' solution', task.solution);
      r.read(where + ' example', lesson.exampleFor?.(task) ?? lesson.example);
      const last = figures(task.solution).pop();
      if (!last || Math.abs(last.v - Number(String(task.answer).replace('−', '-'))) > last.err + 1e-9) r.wrong.push(`${where}: the working ends at ${last?.v}, the answer is ${task.answer}\n      in: ${task.solution}`);
    }
  });
  const { checked, unread, all } = report(t, `voyages, ${tasks} questions`, r.count);
  fail(r.wrong, 'displayed equations are wrong');
  assert.ok(checked >= 52000, `only ${checked} equations were worked out: the reader or the draws have lost coverage`);
  assert.ok(unread <= .04 * all, `${unread} of ${all} relations could not be read`);
});

test('realms: every displayed equation holds and each guided step reaches its answer', t => {
  const r = reader(), perPack = [];
  let steps = 0, reached = 0, missions = 0;
  for (const pack of ids()) {
    const w = load(load(['realms/packs.js'], {}).VG_PACKS[pack].scripts.filter(f => f !== 'handson.js'), {});
    const before = CHECKED.reduce((s, k) => s + (r.count[k] || 0), 0);
    for (const q of w.QUESTS) {
      const say = (part, text, more) => r.read(`${pack} ${q.id} ${part}`, text, { ...options(pack, q.id, String(text)), ...more });
      missions++;
      say('lesson', q.lesson); say('brief', q.brief);
      const lesson = q.teaching;
      if (lesson) { // the pitfalls quote mistakes, so they are not equations to believe
        say('lesson', lesson.intuition); lesson.steps?.forEach(s => say('lesson step', s));
        if (lesson.example) [lesson.example.prompt, ...lesson.example.steps, lesson.example.answer].forEach(s => say('worked example', s));
      }
      for (let roll = 0; roll <= REALM_DRAWS; roll++) {
        const m = w.Gen.instance(q, roll ? 12345 : 0, roll); // roll 0 of seed 0 is the authored mission
        say('prompt', m.prompt); m.hints.forEach(h => say('hint', h)); say('solution', m.solution, asked(m.prompt));
        for (const g of m.guidance) {
          say('guided step', g.prompt); say('explanation', g.explanation, asked(g.prompt + ' ' + m.prompt));
          steps++;
          if (g.answer.every(a => reaches(g.explanation, a))) reached++;
        }
      }
      if (w.Variants?.has(q.id)) for (let k = 0; k < REALM_DRAWS; k++) {
        const v = w.Variants.make(q.id, () => k / REALM_DRAWS);
        if (v) for (const part of ['setup', 'prompt', 'formula']) say('review drill', v[part]);
      }
    }
    for (const [term, g] of Object.entries(w.VG_GLOSSARY?.[pack] || {})) for (const part of ['means', 'example']) r.read(`${pack} glossary "${term}"`, g[part], options(pack, 'glossary', String(g[part])));
    perPack.push([pack, CHECKED.reduce((s, k) => s + (r.count[k] || 0), 0) - before]);
  }
  const { checked, unread, all } = report(t, `realms, ${missions} missions`, r.count);
  t.diagnostic('  worked out per pack: ' + perPack.map(p => p.join(' ')).join(', '));
  t.diagnostic(`  ${reached} of ${steps} guided steps show their answer in the explanation`);
  fail(r.wrong, 'displayed equations are wrong');
  assert.ok(checked >= 178000, `only ${checked} equations were worked out: the reader or the draws have lost coverage`);
  assert.ok(unread <= .06 * all, `${unread} of ${all} relations could not be read`);
  for (const [pack, n] of perPack) assert.ok(n >= 5000, `only ${n} equations were worked out in ${pack}`);
  assert.ok(reached >= .94 * steps, `only ${reached} of ${steps} guided steps show their answer`);
});
