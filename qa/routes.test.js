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
  assert.match(page.dc._html, /Need the idea first\? Read the lesson/, "a resumed mission opens with its lesson panel");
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

// The lesson, question and next mission each start at the top. Receiving
// credit stays at the answer, even if the rewards extend far below it.
{
  const p = open('mission=q01'), dialog = p.el('#dialog');
  // Closing the lesson brings the problem heading to the top of the dialog.
  let shown = 0;
  const heading = p.el('#objective-heading');
  if (heading) heading.scrollIntoView = () => { shown++; dialog.scrollTop = 0; };
  dialog.scrollTop = 480;
  p.el('#ready').onclick();
  assert.equal(shown, 1, 'closing the lesson scrolls to the problem');
  assert.equal(dialog.scrollTop, 0);
  dialog.scrollTop = 238;
  p.qa.getMain().forEach((input,i) => { input.value = String(p.qa.current().answer[i]); });
  p.el('#submit-answer').onclick();
  assert.ok(p.qa.getState().xp > 0);
  assert.equal(dialog.scrollTop, 238);
  dialog.scrollTop = 1240;
  p.el('#next-mission').onclick();
  assert.equal(p.qa.current().id, 'q02');
  assert.equal(dialog.scrollTop, 0);
}

// On Android a key can move under a finger during focus. The browser then
// sends click to the common ancestor of the two targets, the dialog itself.
{
  const page = open('mission=q01'), dialog = page.el('#dialog');
  page.el('#ready').onclick();
  let closes = 0;
  dialog.close = () => { closes++; };
  dialog.getBoundingClientRect = () => ({ left: 10, top: 10, right: 390, bottom: 600 });
  const [total, hundreds] = page.qa.getMain();
  total.value = '9614';
  const inside = { target: dialog, clientX: 360, clientY: 380, pointerId: 1 };
  const outside = { ...inside, clientX: 4 };
  const tap = (start, end, click) => {
    dialog.fire('pointerdown', start);
    dialog.fire('pointerup', end);
    dialog.fire('click', click);
  };
  tap({ ...inside, target: hundreds }, { ...inside, target: page.el('#vg-signkey') }, inside);
  assert.equal(closes, 0, 'switching from Total rivets to Hundreds keeps Q01 open');
  assert.equal(page.qa.getMain()[0].value, '9614');
  tap(inside, inside, inside);
  tap({ ...inside, target: hundreds }, outside, outside);
  tap(outside, inside, inside);
  dialog.fire('pointerdown', outside);
  dialog.fire('pointercancel', outside);
  dialog.fire('click', outside);
  assert.equal(closes, 0, 'inside taps, drags and canceled touches keep the mission open');
  tap(outside, outside, outside);
  assert.equal(closes, 1, 'intentional backdrop dismissal works');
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
assert.match(pass.dc._html, /REVIEW DRILL · Adding and subtracting/);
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

// A fresh replay or a notebook drill gets one combo decision. Rechecking
// the same prompt must never earn another hit or erase the first result.
{
  const events = [];
  const VGFeel = {hit:()=>events.push('hit'),miss:()=>events.push('miss'),hold:()=>events.push('hold')};
  const visit = query => H.boot(new Map(storage), {location:{search:'?realm=found&'+query}, VGFeel});
  for (const success of [true,false]) {
    const replay = visit('mission=q01');
    replay.el('#ready').onclick();
    for (const right of [success, !success, true]) {
      replay.qa.getMain().forEach((el,i)=>{el.value=String(replay.qa.current().answer[i]+(right?0:100000));});
      replay.el('#submit-answer').onclick();
    }
    assert.equal(replay.qa.getState().xp,xp);
    assert.deepEqual(events.splice(0), [success?'hit':'miss']);
    const review = visit('review=q01');
    const target = review.qa.variant().target;
    check(review,target+(success?0:100000));
    check(review,target+(success?100000:0));
    assert.deepEqual(events.splice(0), [success?'hit':'miss']);
  }
  console.log('ok   Standalone review and replay combos settle once, with no mission XP');
}
