/* Home → mission → home, through the real realm page, save and collection code. */
'use strict';
const assert = require('node:assert/strict');
const TF = require('../game/try-first.js');
const rivet = require('../game/rivet.js');
const log = console.log;
const argv = process.argv;
let H;
try {
  process.argv = [argv[0], require.resolve('./harness.js'), '--realm', 'found'];
  console.log = () => {};
  H = require('./harness.js');
} finally { console.log = log; process.argv = argv; }

const boot = (storage = new Map(), search = '?realm=found&resume=1') =>
  H.boot(storage, { VGTryFirst: TF, VGRivet: rivet, location: { search } });
const storage = new Map();
const p = boot(storage);
assert.equal(p.qa.current()?.id, 'q01');
assert.match(p.stage._html, /class="mc-shipment"/, 'the crane mission opens on its shipment');
assert.equal(p.qa.getMain().length, 2);
assert.equal(p.store.meta().resume.mission, 'q01');
assert.equal(p.store.meta().tryFirst, undefined, 'starting the crane leaves the teaching preference alone');
assert.equal(boot(storage, '?realm=found').qa.current()?.id, undefined, 'campaign link never opens a dialog');
p.qa.getMain().forEach((box, i) => { box.value = String(p.qa.current().answer[i]); });
p.el('#submit-answer').onclick();
assert.equal(p.qa.getState().xp, 100);
const again = boot(storage);
assert.equal(again.qa.current()?.id, again.qa.next());
assert.notEqual(again.qa.current()?.id, 'q01', 'a completed shipment advances to a new mission');
assert.equal(again.qa.getState().xp, 100);
again.qa.mission('q01b');
assert.equal(boot(storage).qa.current()?.id, 'q01b', 'continue can reopen practice even when a learn mission is next');
const before = Array.from(storage);
const lab = boot(storage, '?realm=found&lab=rivets');
assert.match(lab.el('#content').innerHTML, /mc-demo/);
assert.equal(lab.qa.current()?.id, undefined);
assert.deepEqual(Array.from(storage), before, 'the free-play link keeps progress and the bookmark intact');

const fresh = new Map(), store = H.boot.storeOver(fresh);
const put = (realm, mission) => store.putMeta({ ...store.meta(), resume: { realm, mission } });
put('found', 'q01&x=1');
assert.equal(store.meta().resume, undefined);
for (const [realm, id] of [['found', 'q40'], ['found', 'q999'], ['la', 'q03']]) {
  put(realm, id);
  const open = boot(fresh);
  assert.equal(open.qa.current()?.id, 'q01', 'a locked, missing or foreign bookmark cannot bypass prerequisites');
  open.qa.mission('q40');
  assert.equal(open.store.meta().resume.mission, 'q01', 'previewing a locked lesson keeps the previous target');
}
TF.set(store, 'learn');
assert.match(boot(fresh).stage._html, /<details class="lesson-review" open>/, 'an explicit learn-first choice opens the lesson panel on arrival');
TF.set(store, 'try');
assert.match(boot(fresh).stage._html, /class="mc-shipment"/);
assert.doesNotMatch(boot(fresh).stage._html, /<details class="lesson-review" open>/, 'try-first: the lesson waits closed');
put('found', 'q01');
store.reset('found');
assert.equal(store.meta().resume, undefined);
put('found', 'q01');
assert.ok(store.importAny({ solved: [], tools: [] }).ok);
assert.equal(store.meta().resume.realm, 'found');
put('la', 'q02');
assert.ok(store.importAny({ solved: [], tools: [] }).ok);
assert.equal(store.meta().resume, undefined);
put('found', 'q01');
assert.ok(store.importAny({ v: 2, seed: 0, realms: {} }).ok);
assert.equal(store.meta().resume, undefined, 'pre-collection backups do not inherit bookmarks');
assert.equal(store.meta().tryFirst, 'try');
assert.ok(store.importAny({ v: 2, seed: 0, realms: { found: { solved: H.quests.map(q => q.id), tools: [] } } }).ok);
assert.equal(boot(fresh).qa.current()?.id, undefined, 'a completed realm can still show its campaign');
console.log('ok   Start, continue, crane, free play, lessons, locked missions, resets and older backups');
