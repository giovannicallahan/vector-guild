/* Exercise the real pack loader, offline catalog, cards and worked steps. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const game = file => fs.readFileSync(path.join(__dirname,'../game',file),'utf8');
const loader = game('realm.html').split('<script>')[1].split('</script>')[0];
const ctx = vm.createContext({window:{},URLSearchParams});
const run = file => vm.runInContext(game(file),ctx,{filename:file});
run('realms/packs.js');
run('shell/catalog.js');
run('methods.js');
const {VG_CATALOG:catalog,VGMethods:m} = ctx.window;
let count = 0;
for (const [realm,lessons] of Object.entries(catalog)) {
  ctx.location = {search:'?realm='+realm};
  const writes = [];
  ctx.document = {write:html=>writes.push(html)};
  vm.runInContext(loader,ctx);
  const file = 'methods/'+realm+'.js';
  /* The loader may add an onerror handler that records a file that failed to load (window.VG_LOAD_FAILED). */
  assert.deepEqual(writes.filter(v=>v.startsWith('<script')).map(v=>v.replace(/ onerror="[^"]*"/,'')),['<script src="'+file+'"></script>']);
  run(file);
  const records = ctx.window.VG_METHODS[realm];
  assert.deepEqual(Object.keys(records).sort(),Array.from(lessons,q=>q[0]).sort());
  for (const [id] of lessons) {
    const record = records[id], card = m.panel(realm,{id});
    assert.equal(record.length,3);
    assert.ok(record.every(x=>typeof x==='string' && x.trim().length>0),realm+'/'+id);
    assert.match(card,/Quick method/);
    assert.doesNotMatch(card,/<script|<input/);
    assert.equal(card,m.panel(realm,{id:id+'b',parent:id}));
    assert.equal(card.includes('data-method-id'),realm==='found' && ['q11','q31'].includes(id));
    count++;
  }
}
assert.equal(count,788);
/* Foundations: an early quick method uses only notation taught by then (onramp-3). Powers arrive in q30 and square
   roots in q31; q06 teaches negatives, including the sign rules, so q06 and q14 may use them, q05 may not. */
{
  const found = ctx.window.VG_METHODS.found;
  for (let k = 1; k <= 29; k++) {
    const id = 'q'+String(k).padStart(2,'0'), text = found[id].join(' ');
    assert.doesNotMatch(text,/[²³⁰¹⁴⁵⁶⁷⁸⁹]|\bpowers?\b|√/,id+' uses powers or roots before they are taught');
    if (k < 6) assert.doesNotMatch(text,/−\d|\(−/,id+' uses negative numbers before q06');
  }
  assert.match(found.q06.join(' '),/− \(−\d\) = \d \+ \d/,'q06 shows subtracting a negative as adding its opposite');
}
assert.equal(m.panel('found',{id:'q999'}),'');
assert.match(m.panel('found',{id:'q31'},true),/class="mc-method" open/);
assert.equal(m.rootSteps(7).answer,'√7 ≈ 2.6458');
assert.equal(m.rootSteps(10).answer,'√10 ≈ 3.1623');
assert.equal(m.rootSteps(49).answer,'√49 = 7');
for (const n of m.roots) {
  const {estimate,steps} = m.rootSteps(n);
  if (Number.isInteger(Math.sqrt(n))) continue;
  assert.ok(Math.abs(estimate-Math.sqrt(n))<0.000001);
  const [a,b] = steps.at(-1)[1].split('²').slice(0,2).map(s=>Number(s.split('<').at(-1)));
  assert.ok(a*a<n && b*b>n);
}
for (const [p,n,,steps] of m.percents) {
  assert.equal(Number(steps.at(-1)[1].split('=').at(-1)), p*n/100);
}
for (const [id,items] of [['q31',m.roots],['q11',m.percents]]) {
  const frame={}, next={}, back={};
  const host = {dataset:{methodId:id},querySelectorAll:()=>[],
    querySelector:selector=>selector.includes('frame')?frame:selector.includes('-1')?back:next};
  const click = dataset=>m.handle({target:{closest:()=>({dataset,closest:()=>host})}});
  items.forEach((_,i)=>{
    click({example:String(i)});
    const {steps,answer} = m.model(id,i);
    assert.equal(back.disabled,true);
    for(let j=1;j<steps.length;j++) {
      assert.ok(!frame.innerHTML.includes('mc-method-answer'));
      click({move:'1'});
    }
    assert.ok(frame.innerHTML.includes(answer));
    assert.equal(next.textContent,'Start over');
    if(steps.length>1) {
      click({move:'-1'});
      assert.ok(!frame.innerHTML.includes('mc-method-answer'));
      click({move:'1'});
    }
    click({move:'1'});
    assert.equal(back.disabled,true);
  });
}
console.log('PASS 788 methods in 19 packs and 10 interactive examples');
