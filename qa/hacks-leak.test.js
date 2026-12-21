/* The mission harness intentionally leaves the optional method and coaching files out.
   Load the real files together here so a collapsed method panel cannot hide a regression.
   Run: node qa/hacks-leak.test.js */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function harness() {
  const file = require.resolve('./harness.js'), argv=process.argv, log=console.log;
  process.argv=[argv[0],file,'--realm','found'];
  delete require.cache[file];
  console.log=()=>{};
  try {return require(file)}
  finally {process.argv=argv;console.log=log}
}
const H=harness(), page={};
for(const name of ['methods/found','methods','teaching','mathtext']) {
  const file=path.join(__dirname,'../game',name+'.js');
  vm.runInNewContext(fs.readFileSync(file,'utf8'),{window:page},{filename:file});
}
const learn=H.quests.filter(q=>!q.parent);
const challenges=H.quests.filter(q=>q.kind==='challenge');
assert.equal(learn.length,40);
assert.equal(challenges.length,40);
function play(seed) {
  const data={v:2,seed,intro:true,realms:{found:{solved:learn.map(q=>q.id),tools:[]}}};
  return H.boot(new Map([['vector-guild-save-v2',JSON.stringify(data)]]),page);
}
const forbid=/For your numbers|class="mc-method\b|data-method-id=|data-tk-(?:hack|practice)=|class="tk-(?:dial|prompt|picture|question)\b/i;
const covered=new Set();
let prompts=0;
for (const seed of [0,777,10101]) {
  const game=play(seed);
  for(const q of challenges) {
    game.qa.mission(q.id);
    const live=game.qa.current();
    assert.equal(live.id,q.id);
    assert.match(game.dc.innerHTML,/Choose your method/);
    assert.match(game.stage.innerHTML,/id="submit-answer"/);
    assert.match(game.stage.innerHTML,/id="help-btn"/);
    const before=game.dc.innerHTML+game.stage.innerHTML;
    assert.doesNotMatch(before,forbid,q.id+' must hide both worked and live methods before Help');
    // Positive control. The isolated panel really would offer these mission-specific tips.
    const routes=page.VGTeaching.shortcuts('found',live);
    if(routes.length) {
      covered.add(live.id);
      assert.match(page.VGMethods.panel('found',live),/For your numbers/);
      for (const [heading,tip] of routes) {
        assert.ok(!before.includes(heading)&&!before.includes(tip),q.id+' disclosed a shortcut');
      }
    }
    prompts++;
    game.closeDialog();
  }
}
for(const id of ['q01d','q03d','q11d'])assert.ok(covered.has(id),id+' live route was not exercised');

// Check fresh drills with both a miss and a correct answer. General examples
// should appear only after an answer was submitted, with no live route.
const game=play(777);
let drills=0;
for(const q of learn) {
  game.qa.review(q.id);
  assert.ok(game.dc.innerHTML.includes('REVIEW DRILL'));
  assert.doesNotMatch(game.dc.innerHTML,forbid,q.id+' named a Quick Method before the check');
  const input=game.el('#review-answer'), check=game.el('#review-check'), feedback=game.el('#review-feedback');
  feedback._html='';
  input.value='';
  check.onclick();
  assert.equal(feedback._html,'',q.id+' showed a method after a blank check');
  input.value=String(game.qa.variant().target+(drills%2?0:1000000));
  check.onclick();
  assert.match(feedback.textContent,drills%2?/^Correct\./:/^Not quite:/);
  assert.ok(feedback._html.includes(page.VGMethods.panel('found',{id:q.id})),q.id+' missing method after submission');
  assert.doesNotMatch(feedback._html,/For your numbers/);
  drills++;
  game.closeDialog();
}
// Optional study material is still available on the ordinary mission.
game.qa.mission('q03');
assert.match(game.stage.innerHTML,/For your numbers/);
console.log(`ok   ${prompts} blind Foundations prompts, ${covered.size} live shortcut paths and ${drills} review drills checked for early hints`);
