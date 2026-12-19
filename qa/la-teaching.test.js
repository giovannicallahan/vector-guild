/* Linear algebra teaching depth (review finding depth-1): every learn mission explains its idea properly.
   Run: node qa/la-teaching.test.js            all 68 learn missions
        node qa/la-teaching.test.js --from q35 only q35 onwards
   For each learn mission: an intuition of 600 to 1000 characters that is not just the one-line lesson, 3 to 5 steps,
   a worked example with at least 2 steps whose numbers differ from the mission's and from each of its practice
   missions' prompts, and 2 to 4 pitfalls. Plain node:assert, no page. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const game = path.join(__dirname, '..', 'game');
const window = {}, packs = {};
vm.runInNewContext(fs.readFileSync(path.join(game, 'realms/packs.js'), 'utf8'), { window: packs });
for (const f of packs.VG_PACKS.la.scripts) if (!/handson|lab3d|graph-lab|concept-lab|docking|contracts|board/.test(f)) vm.runInNewContext(fs.readFileSync(path.join(game, f), 'utf8'), { window, Math, console });
const fromAt = process.argv.indexOf('--from'), from = fromAt >= 0 ? Number(process.argv[fromAt + 1].slice(1)) : 1;
const nums = text => [...String(text).replaceAll('−', '-').matchAll(/[-+]?\d+(?:\.\d+)?/g)].map(m => m[0]).join(',');
const learn = window.QUESTS.filter(q => !q.parent && Number(q.id.slice(1)) >= from);
let checked = 0;
for (const q of learn) {
  const t = q.teaching, where = `la ${q.id} (${q.topic})`;
  assert.ok(t, where + ': has a teaching block');
  assert.deepEqual(Object.keys(t).sort(), ['example', 'intuition', 'pitfalls', 'steps'], where + ': teaching keys');
  assert.ok(t.intuition.length >= 600 && t.intuition.length <= 1000, `${where}: intuition is ${t.intuition.length} characters (600 to 1000)`);
  assert.notEqual(t.intuition, q.lesson, where + ': the intuition is more than the one-line lesson');
  assert.ok(t.steps.length >= 3 && t.steps.length <= 5, where + ': 3 to 5 steps');
  assert.ok(t.pitfalls.length >= 2 && t.pitfalls.length <= 4, where + ': 2 to 4 pitfalls');
  assert.ok(t.example.prompt && t.example.steps.length >= 2 && t.example.answer, where + ': a complete worked example');
  for (const m of window.QUESTS.filter(x => x.id === q.id || x.parent === q.id))
    assert.notEqual(nums(t.example.prompt), nums(m.prompt), `${where}: the worked example does not reuse the numbers of ${m.id}`);
  for (const s of [t.intuition, ...t.steps, t.example.prompt, ...t.example.steps, t.example.answer, ...t.pitfalls]) {
    assert.ok(!/\s{2}|\s$|^\s/.test(s), where + ': tidy spacing');
    assert.ok(!/(?<![A-Za-z–-])-(?=[\d(])/.test(s), where + ': minus signs are U+2212');
  }
  checked++;
}
assert.ok(checked >= (from === 1 ? 68 : 1), 'every learn mission in range was checked');
console.log(`PASS: linear algebra teaching depth, ${checked} learn missions${from > 1 ? ' from q' + String(from).padStart(2, '0') : ''}`);
