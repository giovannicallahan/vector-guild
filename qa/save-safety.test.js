/* Save safety on a partial load (Codex 3, 4.4; game/app.js normalize, park, sliceOf, save).
   Run: node qa/save-safety.test.js
   What it guarantees:
     - when one of the realm's scripts did not load (simulated by taking missions out of the list the page sees), a
       save after a new solve keeps every stored solve, star and review: missions after the gap still count when the
       stored save lists the missing prerequisite as solved, and anything the page cannot place is written back unchanged
     - when realm.html reports a failed script (window.VG_LOAD_FAILED), the page writes nothing at all
     - a save that fails shows a banner instead of an alert per save */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

let count = 0;
function test(name, fn) { try { fn(); count++; console.log('ok   ' + name); } catch (e) { console.error('FAIL ' + name); throw e; } }
function harness(realm) {
  const file = path.resolve(__dirname, 'harness.js'), argv = process.argv, log = console.log;
  delete require.cache[file];
  process.argv = [argv[0], file, '--realm', realm]; console.log = () => {};
  try { return require(file); } finally { process.argv = argv; console.log = log; }
}
const H = harness('found'), KEY = 'vector-guild-save-v2';
const QUESTS = H.curriculumWindow.QUESTS, learn = QUESTS.filter(q => !q.parent);
/* A save that has learned the first n learn missions (in the chain order the pack unlocks them), with stars and reviews. */
function saved(n) {
  const solved = [], left = learn.slice();
  while (solved.length < n) { const q = left.find(x => (x.prereqs || []).every(id => solved.includes(id))); solved.push(q.id); left.splice(left.indexOf(q), 1); }
  const reviews = Object.fromEntries(solved.map((id, i) => [id, { n: 1 + (i % 3), last: 1700000000000 + i }]));
  return { ids: solved, storage: new Map([[KEY, JSON.stringify({ v: 2, seed: 0, intro: true, realms: { found: { solved, clean: solved.slice(0, 5), xp: 0, points: 0, tools: [], reviews } } })]]) };
}
const slice = storage => JSON.parse(storage.get(KEY)).realms.found;
/* Runs fn with the missions in `gone` (and their practice missions) missing from the page, as when the script that
   defines them did not load: chapters.js then leaves them out of the chapter lists too. */
function without(gone, fn) {
  const chapters = H.curriculumWindow.CHAPTERS, kept = QUESTS.slice(), keptCh = chapters.map(c => ({ ids: c.ids.slice(), practice: (c.practice || []).slice() }));
  const out = new Set(gone); for (const q of QUESTS) if (out.has(q.parent)) out.add(q.id);
  for (let i = QUESTS.length - 1; i >= 0; i--) if (out.has(QUESTS[i].id)) QUESTS.splice(i, 1);
  chapters.forEach(c => { c.ids = c.ids.filter(id => !out.has(id)); c.practice = (c.practice || []).filter(id => !out.has(id)); });
  try { return fn(); } finally { QUESTS.length = 0; QUESTS.push(...kept); chapters.forEach((c, i) => { c.ids = keptCh[i].ids; c.practice = keptCh[i].practice; }); }
}
function solveNext(p) {
  const id = p.qa.next(); assert.ok(id, 'there is a mission to solve'); p.qa.mission(id);
  p.qa.getMain().forEach((x, i) => x.value = String(p.qa.current().answer[i])); p.el('#submit-answer').onclick();
  assert.match(p.el('.feedback').textContent, /Mission complete/); return id;
}

test('a missing mission script deletes nothing: a save after a new solve keeps every stored solve, star and review', () => {
  const { ids, storage } = saved(14), before = slice(storage);
  const gone = [ids[2], ids[3]]; // two lessons early in the chain: every later lesson depends on them
  const newly = without(gone, () => {
    const p = H.boot(storage);
    const st = p.qa.getState();
    assert.equal(st.solved.length, ids.length - gone.length, 'lessons after the gap still count, because the save lists the gap as solved');
    return solveNext(p);
  });
  const after = slice(storage);
  for (const id of ids) assert.ok(after.solved.includes(id), `${id} is still stored`);
  assert.ok(after.solved.includes(newly), 'and the new solve is stored');
  for (const id of before.clean) assert.ok(after.clean.includes(id), `the star of ${id} is kept`);
  for (const id of ids) assert.deepEqual(after.reviews[id], before.reviews[id], `the review record of ${id} is kept`);
  const full = H.boot(storage);
  assert.equal(full.qa.getState().solved.length, ids.length + 1, 'with every script loaded again, all of it counts');
});

test('a stored solve whose prerequisite the page cannot place is parked and written back, not dropped', () => {
  const { ids, storage } = saved(8);
  /* A stored solve whose prerequisite is not in the save and not on the page: normalize cannot count it, park keeps it. */
  const s = JSON.parse(storage.get(KEY)), orphan = learn.find(q => !ids.includes(q.id) && (q.prereqs || []).some(p => !ids.includes(p)));
  s.realms.found.solved.push(orphan.id); storage.set(KEY, JSON.stringify(s));
  without([orphan.prereqs.find(p => !ids.includes(p))], () => {
    const p = H.boot(storage);
    assert.ok(!p.qa.getState().solved.includes(orphan.id), 'the page does not count it');
    solveNext(p);
  });
  assert.ok(slice(storage).solved.includes(orphan.id), 'but storage keeps it');
});

test('when realm.html reports a script that failed to load, the page writes nothing', () => {
  const { storage } = saved(6), text = storage.get(KEY);
  const p = H.boot(storage, { VG_LOAD_FAILED: ['realms/found/missions-b.js'] });
  solveNext(p);
  assert.equal(storage.get(KEY), text, 'the stored save is exactly as it was');
  const empty = new Map(); H.boot(empty, { VG_LOAD_FAILED: ['realms/found/pack.js'] });
  assert.ok(!empty.has(KEY) || !JSON.parse(empty.get(KEY)).realms?.found, 'a first visit on a broken load writes no realm slice');
});

test('a failing save shows one banner, not an alert per save; the Tune it list survives a round trip', () => {
  const app = fs.readFileSync(path.resolve(__dirname, '../game/app.js'), 'utf8');
  assert.doesNotMatch(app, /\balert\(/, 'no alert() anywhere in app.js');
  assert.match(app, /Part of this realm did not load, so progress is paused\. Reload to try again\./);
  assert.match(app, /if\(!ok\)banner\('save'\)/);
  const { storage } = saved(4), s = JSON.parse(storage.get(KEY)); s.realms.found.tuned = [s.realms.found.solved[0], 'q9999'];
  storage.set(KEY, JSON.stringify(s));
  const p = H.boot(storage);
  assert.deepEqual(Array.from(p.qa.getState().tuned), [s.realms.found.solved[0]], 'a known concept counts');
  solveNext(p);
  assert.deepEqual(slice(storage).tuned.slice().sort(), [s.realms.found.solved[0], 'q9999'].sort(), 'an unknown one is written back unchanged');
  const plain = saved(3); const q = H.boot(plain.storage); solveNext(q);
  assert.equal(slice(plain.storage).tuned, undefined, 'a save that never tuned gets no new field');
});

console.log(`save-safety: ${count} checks passed`);
