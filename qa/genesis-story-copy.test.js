/* Wording checks over everything genesis-story-copy.js collects. Usage: node qa/genesis-story-copy.test.js [--strict] [--list]
   Hard checks must pass. Known problems print under KNOWN-DEFECT with their count; a count above the recorded one fails.
   --strict fails on any known defect. --list prints every offending string. */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const { collect } = require('./genesis-story-copy.js');
const strict = process.argv.includes('--strict'), list = process.argv.includes('--list');
const { strings, wrong } = collect();
const shown = strings.filter(s => s.reachable), all = shown.map(s => s.text);
let failed = 0, known = 0;
const hard = (name, fn) => { try { fn(); console.log('ok   ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + e.message.split('\n').slice(0, 8).join('\n  ')); } };
function check(name, baseline, offenders) {
  const n = offenders.length;
  if (!n) return console.log('ok   ' + name);
  known += n; if (n > baseline) failed++;
  console.log((n > baseline ? 'FAIL ' : 'KNOWN-DEFECT ') + name + ': ' + n + ' (recorded ' + baseline + ')');
  offenders.slice(0, list ? n : 4).forEach(t => console.log('       ' + t));
}
const match = re => all.filter(t => re.test(t));
const sentences = t => t.split(/(?<=[.?!])\s+|;\s+/);

hard('the collection is not empty', () => assert.ok(shown.length > 700 && wrong.length > 300, shown.length + ' / ' + wrong.length));
hard('no undefined, NaN, [object, null or float noise', () => assert.deepEqual(match(/undefined|\bNaN\b|\[object|\bnull\b|\d\.\d{6,}/), []));
hard('no typing is ever asked for', () => {
  assert.deepEqual(match(/\b(type|typing|enter a|write|spell|keyboard in)\b/i).filter(t => !/^W and S move/.test(t)), []);
  const html = fs.readFileSync(path.join(__dirname, '../game/genesis/index.html'), 'utf8');
  assert.doesNotMatch(html, /<textarea|<input(?![^>]*type="file")/);
});
hard('the reply question and both probe channels are in force', () => {
  assert.ok(all.includes('Where does the reply go?'));
  assert.ok(all.some(t => /wired probe and isolated probe.*switch off the receiver/.test(t)));
  assert.deepEqual(match(/Even the spare probe|[Hh]alf the radius means half/), []);
});

check('raw keys, ids and code words shown', 39, match(/\b(rootAir|startWater|leafCount|confound|favoured|reply-shows|cannot-tell|not-used|desalinate|aliquot|first-run|last-run)\b|New: telescope compare|Rank earned: [a-z]|^(filter|stand)$|Read (X|Y|before|after|concentrate|check|trace|P|Q) · |Try (X|Y|before|after) |^(conductivity|moisture|light|reservoir|appearance)$|^Read (conductivity|appearance|moisture|light|reservoir)$/));
check('sentences over 25 words', 0, [].concat(...all.map(sentences)).filter(s => s.split(/\s+/).filter(Boolean).length > 25));
check('numbers without their unit', 10, match(/\(± [\d.]+\)|(telescope|recorder): \d+,|of the star$/));
check('a release written as a negative uptake', 1, match(/-\d+ µmol CO₂ taken up/));
check('broken capitals and fragments', 7, match(/vale’s recorder|^(a|an) [a-z].*\.$|about (clear is|a particle filter|one symptom|a comparison|protecting|a reply)/));
/* 4 since CC-07: the evidence group is now named by its question, so the half-radius line appears a second time. */
check('CX-05 wording not yet in force (samples X and Y; half-radius as a question)', 4, match(/Take the (clear|cloudy) sample|A planet half as wide would block$/));
check('the answer given after a wrong try or by hint level 1', 2,
  match(/The question is about (clear is not the same as salt-free|a particle filter leaves dissolved salt)/));
hard('wrong-try feedback never quotes the right option', () => {
  /* Options that are ordinary words in a hint (yes, no, A, numbers) are not counted. */
  const leaks = wrong.filter(w => typeof w.right === 'string' && w.right.length > 5 && /[a-z] [a-z]/.test(w.right) && w.text.toLowerCase().includes(w.right.toLowerCase()) && !/sensor fault/.test(w.right) && !/reading is just what/.test(w.text));
  assert.deepEqual([...new Set(leaks.map(w => w.right + ' <- ' + w.text))], []);
});

const DOES = /\b(Close|Go|Read|Recall|Take|Choose|Pick|Link|Answer|Set|Try|Collect|Treat|Deploy|Fill|Look|Finish|Follow|Bring|Walk|Fit|Say|Fly|Run|Make|Place|Compare|Separate|Slow|Turn|Climb|Land|Use|Open|Export|Update|Give|Connect|Inspect|Focus|Cross|Check|Clear|Hold|Keep|Remove|Start|Name|Find|Move|Mark|Reconnect)\b|\bfirst\b/;
check('refusals that do not say what to do next', 13, shown.filter(s => s.kinds.includes('refusal') && !DOES.test(s.text)).map(s => s.op + ': ' + s.text));

const NAMES = { 'the bay': ['grow bay', '\\bbay\\b', 'nursery', 'habitat'], 'the drone': ['\\bKite\\b', '\\bdrone\\b'], 'Vale’s device': ['recorder', '\\brecord\\b'],
  'the reference': ['isolated probe', 'isolated sensor', 'isolated reference sensor', 'isolated one', 'spare'], 'the arrival light': ['safe-arrival signal', 'safe-arrival mark', 'safe-arrival light', 'safe arrival lit'],
  'station': ['field station', 'station site', 'Dock with the station', 'Telescope outpost', 'the outpost'] };
console.log('\nOne thing, one name (strings using each word):');
for (const thing in NAMES) console.log('  ' + thing + ': ' + NAMES[thing].map(w => w.replace(/\\b/g, '') + ' ' + match(new RegExp(w, 'i')).length).filter(x => !/ 0$/.test(x)).join(', '));
console.log('\n' + shown.length + ' reachable strings, ' + wrong.length + ' wrong tries; ' + known + ' known defects, ' + failed + ' failures.');
process.exit(failed || (strict && known) ? 1 : 0);
