/* Home links through the real Foundations page, notebook and save. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const catalog = require('../tools/build-catalog.js');
const argv = process.argv, log = console.log;
let H;
try {
  process.argv = [argv[0], require.resolve('./harness.js'), '--realm', 'found'];
  console.log = () => {};
  H = require('./harness.js');
} finally { console.log = log; process.argv = argv; }

assert.ok(fs.readFileSync(catalog.out, 'utf8') === catalog.build(),
  'The offline mission catalog is stale. Run node tools/build-catalog.js');
const open = (query, storage = new Map()) =>
  H.boot(storage, { location: { search: '?realm=found&' + query } });

for (const query of ['mission=q02', 'review=q02']) {
  const page = open(query);
  assert.equal(page.qa.current()?.id, 'q02');
  assert.match(page.dc._html, /01 \/ LEARN/);
  assert.match(page.dc._html, /locked-note/);
  assert.doesNotMatch(page.dc._html, /id="(?:ready|submit-answer|review-check)"/);
  assert.equal(page.store.meta().resume, undefined, 'a preview must not create a bookmark');
  assert.equal(page.qa.getState().xp, 0);
}
for (const query of ['mission=q999', 'mission=q01b', 'mission=__proto__', 'review=q01x', 'review=q999']) {
  const page = open(query);
  assert.equal(page.dc._html, '', query + ' should leave the campaign open');
  assert.equal(page.store.meta().resume, undefined);
}
for (const query of ['mission=q01', 'review=q01']) {
  const page = open(query);
  assert.equal(page.qa.current()?.id, 'q01', 'an unsolved review opens the lesson');
  assert.match(page.dc._html, /id="ready"/);
  assert.doesNotMatch(page.dc._html, /review-check/);
  assert.equal(page.store.meta().resume.mission, 'q01');
  assert.equal(open('mission=q02', page.storage).store.meta().resume.mission, 'q01',
    'a locked preview keeps an existing bookmark');
}

// Q01 is due first. A link to Q02 must still practice Q02 and update only its entry.
const found = {
  solved: ['q01', 'q02'], tools: [],
  reviews: { q01: { n: 1, last: 123456 } },
  errors: { q02: { n: 1, last: 123456, pit: {} } }
};
const storage = new Map([['vector-guild-save-v2', JSON.stringify({
  v: 2, seed: 777, intro: true, realms: { found }
})]]);
const campaign = open('', storage);
const xp = campaign.qa.getState().xp;
assert.ok(xp > 0);
assert.equal(campaign.qa.pickReview().id, 'q01');
assert.ok(campaign.qa.show('guide').includes('nb-entry is-open'));
function check(page, value) {
  page.el('#review-answer').value = String(value);
  page.el('#review-check').onclick();
  assert.equal(page.qa.getState().xp, xp, 'drills award no mission XP');
}
const pass = open('review=q02', storage);
assert.match(pass.dc._html, /REVIEW DRILL \/ Q02/);
check(pass, pass.qa.variant().target);
check(pass, pass.qa.variant().target);
const after = open('', storage);
const state = after.qa.getState();
assert.equal(state.reviews.q02.n, 1, 'a repeated submit counts once');
assert.equal(state.reviews.q01.last, found.reviews.q01.last);
assert.equal(state.errors.q02.n, 1, 'closing the entry keeps the history');
assert.ok(after.qa.show('guide').includes('nb-entry is-closed'));

const miss = open('review=q02', storage);
check(miss, miss.qa.variant().target + 100000);
const reload = open('', storage);
assert.equal(reload.qa.getState().reviews.q02.n, 0);
assert.equal(reload.qa.getState().errors.q02.n, 2);
assert.ok(reload.qa.show('guide').includes('nb-entry is-open'));
assert.equal(reload.qa.getState().xp, xp);
console.log('ok   Offline catalog, mission links, locked previews, review links, notebook and XP');
