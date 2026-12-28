/* Run with node qa/stem/answer-disclosure.test.js.
   Review the canonical options before display shuffling. Lab results, source
   data and feedback after a correct submission are intentionally out of scope. */
'use strict';
const assert = require('node:assert/strict');
const { C } = require('./statistics-load.cjs');

const small = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const tens = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
function cardinal(n) {
  if (n < 20) return small[n];
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + small[n % 10] : '');
  return small[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + cardinal(n % 100) : '');
}

// Match complete signed tokens, keeping a fraction together so its denominator
// cannot accidentally look like a separate answer. PC1 and 25th are labels.
const numeral = /(?<![\p{L}\p{N}_.+\-])([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(?:\s*\/\s*(\d+))?(?:\s*(%|percent\b))?(?![\p{L}\p{N}_]|\.\d)/giu;
const proportions = new Set(['probability', 'fraction', 'proportion']);

function disclosures(key, numeric, text) {
  const { answer, unit, tolerance = 0 } = numeric;
  const close = x => Math.abs(x - answer) <= tolerance + 1e-10;
  const hits = [];
  const line = text.toLowerCase().replace(/−/g, '-').replace(/(?<=\d),(?=\d{3}\b)/g, '');
  for (const [token, raw, denominator, percent] of line.matchAll(numeral)) {
    let value = Number(raw) / Number(denominator || 1);
    if (percent && unit !== '%') {
      if (!proportions.has(unit)) continue;
      value /= 100;
    }
    if (denominator && !percent && unit === '%') value *= 100;
    if (close(value)) hits.push(token);
  }

  // Compare spelled-out cardinals with the signed answer. A ratio of SDs is
  // a distinct quantity from an absolute SD in ms, even if both are three.
  let words = line.replace(/(?<=[a-z])-(?=[a-z])/g, ' ').replace(/\bhundred and /g, 'hundred ');
  if (key === 'sigma.0' && unit === 'ms') words = words.replace(/\bthree times as large\b/g, '');
  if (Number.isInteger(answer) && Math.abs(answer) < 1000) {
    const magnitude = cardinal(Math.abs(answer));
    const sign = answer < 0 ? '(?:minus |negative )' : '(?<!minus |negative )';
    if (new RegExp('\\b' + sign + magnitude + '\\b').test(words)) hits.push(String(answer) + ' in words');
  }
  if (unit === 'probability' && answer === 1 && /\b(certainty|certain|always accept|accept every)\b/.test(words)) {
    hits.push('certain acceptance');
  }
  if (close(2 / 3) && /\btwo thirds\b/.test(words)) hits.push('two thirds');
  return hits;
}

// These former choices must still trip the detector after a wording revision.
// The keys are zero-based, as in the saved attempts.
const former = {
  'relative.0': 'South has 40% and North has 30%.',
  'deviations.0': 'The mean is 6 ms, so 4 − 6 = −2 ms.',
  'zscores.0': 'The standardized distances are two and one.',
  'capital03.0': 'Both means are 5 ms, but the sample SDs are 1 and 3 ms.',
  'capital03.2': 'Their population SDs are 2 and 1 ms, respectively.',
  'capital05.0': 'Only 9 of 108 rings indicate storms, above the original 1%.',
  'normal.0': 'Right of two SD above center',
  'paired.0': 'Eight within-operator differences',
  'capital10.0': 'The absolute gaps for 17 and 19 are both one.',
  'capital12.1': 'Even the lower posterior mean is 32/48.',
  'mcmc.2': 'Accept the move with certainty.'
};
for (const [key, phrase] of Object.entries(former)) {
  const [id, index] = key.split('.');
  assert.ok(disclosures(key, C[id].cases[index].numeric, phrase).length, 'Missed previous disclosure ' + key);
}
const sample = (answer, unit, phrase) => disclosures('probe', {answer, unit}, phrase);
assert.deepEqual(sample(1, 'ms', 'PC1, 11 trials, 1.8 ms, −1 ms, 1% and 1/2.'), []);
assert.deepEqual(sample(-2, 'ms', 'Two readings are 2 ms apart.'), []);
assert.deepEqual(sample(3, 'ms', '3rd of 13. The clock reads 0.3 s.'), []);
assert.ok(sample(108, 'periods', 'One hundred and eight periods.').length);
assert.ok(sample(-2, 'ms', 'Negative two milliseconds.').length);
assert.ok(sample(2/3, 'probability', 'Two-thirds.').length);
assert.ok(sample(0.2, 'proportion', '20 percent.').length);
assert.ok(sample(0.005, 'probability', '5e-3.').length);

let cases = 0, numeric = 0;
const leaks = [];
for (const [id, lesson] of Object.entries(C)) {
  lesson.cases.forEach((q, index) => {
    cases++;
    if (!q.numeric) return;
    numeric++;
    const key = id + '.' + index;
    for (const field of ['choices', 'reasons']) {
      const found = disclosures(key, q.numeric, q[field][0]);
      if (found.length) leaks.push(key + ' ' + field + '[0] gives ' + found.join(', '));
    }
  });
}
assert.equal(cases, 360, 'Check the full 105-city and 15-capital catalog');
assert.equal(numeric, 106, 'Check every authored constructed response');
assert.deepEqual(leaks, [], 'Correct options reveal a numeric answer before checking\n' + leaks.join('\n'));
console.log('Answer disclosures checked across ' + cases + ' cases including ' + numeric + ' numeric responses.');
