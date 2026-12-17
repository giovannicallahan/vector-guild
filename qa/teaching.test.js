/* Real pack experiments, diagrams, generated questions and answer-free advice.
   Run node qa/teaching.test.js. No browser, storage, or downloaded dependencies. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
function run(w, file) {
  const source=fs.readFileSync(path.join(__dirname,'../game',file),'utf8');
  vm.runInNewContext(source,{window:w,Math},{filename:file});
}
const config = {};
run(config,'realms/packs.js');
run(config,'shell/catalog.js');
function pack(id) {
  const w={VG_SEED:0};
  for (const f of config.VG_PACKS[id].scripts) {
    if (/^(curriculum|extra-quests|gen-[\w-]+|experiment-[\w-]+|variants|concept-lab)\.js$/.test(f) ||
        /\/(pack|missions-\w+|practice-\d+|gen-\w+|experiments-\w+|variants-\w+)\.js$/.test(f)) run(w,f);
  }
  for (const f of ['pictures.js',`pictures/${id}.js`,`methods/${id}.js`,'methods.js','teaching.js']) run(w,f);
  return w;
}

// Keep the same control nodes during a click, just as the delegated listener does.
function example(T,html) {
  const data=Object.fromEntries(Array.from(html.matchAll(/data-(realm|position|settings|concept)="([^"]+)"/g),m=>[m[1],m[2]]));
  const stage={}, button={expanded:'false',getAttribute(){return this.expanded},setAttribute(k,v){
    assert.equal(k,'aria-expanded');
    this.expanded=v;
  }};
  const host={dataset:data,querySelector:s=>s==='.mc-example-stage'?stage:button};
  return {button,click(action) {
    T.handle({target:{closest:()=>({dataset:{illustration:action},closest:()=>host})}});
    assert.doesNotMatch(stage.innerHTML,/Infinity|NaN|undefined|\[object Object\]/);
    return stage.innerHTML;
  }};
}

let count=0, diagrams=0, found;
for (const [realm,lessons] of Object.entries(config.VG_CATALOG)) {
  const w=pack(realm), T=w.VGTeaching;
  if (realm==='found') found=w;
  for (const [id] of lessons) {
    const q=w.QUESTS.find(q=>q.id===id), where=realm+'/'+id;
    const page=T.picture(realm,q);
    assert.match(page,/Separate example/,where);
    assert.match(page,/aria-live="polite"/,where);
    assert.doesNotMatch(page,/Type the total|: enter k|mc-example-result|<input|\bNaN\b|\bundefined\b|\bInfinity\b/,where);
    const ex=example(T,page);
    const setup=s=>s.match(/mc-example-setup">(.+?)<\/div>/)[1];
    const changed=ex.click('change');
    assert.notEqual(setup(page),setup(changed),where);
    assert.doesNotMatch(changed,/mc-example-result/);
    const revealed=ex.click('reveal');
    assert.equal(ex.button.expanded,'true');
    assert.match(revealed,/mc-example-result/,where);
    assert.equal(setup(changed),setup(revealed));
    assert.match(revealed,/<svg /,where);
    if (w.VGPics.has(realm,id)) {
      diagrams++;
      const svg=s=>s.match(/<svg [\s\S]+?<\/svg>/)[0].replace(/vg[pv]\d+/g,'');
      assert.notEqual(svg(page),svg(changed),where);
      assert.notEqual(svg(changed),svg(revealed),where);
    }
    assert.doesNotMatch(ex.click('reveal'),/mc-example-result/);
    ex.click('reveal');
    assert.doesNotMatch(ex.click('change'),/mc-example-result/);
    assert.equal(ex.button.expanded,'false');
    assert.equal(ex.button.textContent,'Show answer');
    count++;
  }
  for (const q of w.QUESTS) {
    for (const seed of [0,1,7,42,2026]) {
      const drawn=w.Gen.instance(q,seed,0);
      const tips=T.shortcuts(realm,drawn);
      if (realm==='found' && !q.parent) assert.ok(tips.length,realm+'/'+q.id+' at '+seed);
      for (const [heading,text] of tips) {
        assert.ok(heading && text);
        assert.doesNotMatch(heading+text,/undefined|NaN|Infinity|\[object Object\]/,realm+'/'+q.id);
      }
    }
  }
}
assert.equal(count,788);
assert.equal(diagrams,701);
const T=found.VGTeaching;
const cards=found.VGMethods;
const shipment=found.QUESTS.find(q=>q.id==='q03');
const params={m:21,k:9,r:5};
const q={...shipment,...found.MISSION_GEN.q03.build(params),params,generated:true};
const before=JSON.stringify(q);
assert.deepEqual(Array.from(q.answer),[189,945]);
const card=cards.panel('found',q);
assert.match(card,/21 × 10 − 21/);
assert.match(card,/10 and halve/);
assert.match(card,/21 × \(9 × 5\)/);
assert.doesNotMatch(card,/189|945/);
assert.doesNotMatch(cards.panel('found',{...q,params:{m:17,k:4,r:3}}),/21 × 10/);
assert.match(cards.panel('found',{...q,params:{m:17,k:4,r:3}}),/double 17 twice/);
assert.doesNotMatch(cards.panel('found',{id:'q03'}),/For your numbers/);
assert.equal(T.shortcuts('found',{id:'q03',params:{k:9}}).length,0);
assert.equal(T.shortcuts('graph',q).length,0);
assert.equal(T.picture('found',{id:'q999'}),'');
assert.match(T.picture('found',{id:'q03b',parent:'q03'}),/data-concept="q03"/);
assert.match(cards.panel('found',{id:'q11',params:{C:600,p:75}}),/quarter/);
assert.match(cards.panel('found',{id:'q02',params:{a:251,b:298,c:123}}),/251 \+ 300\. Then subtract 2/);
assert.match(cards.panel('found',{id:'q02b',parent:'q02',params:{a:500,b:298,c:123}}),/500 − 300\. Then add 2/);
const miss={checks:[false,false],wrong:1,error:{n:1}};
const repeat={...miss,wrong:2,error:{n:2}};
assert.equal(T.coach('found',q,miss),'');
assert.match(T.coach('found',q,repeat),/9 rows of 21/);
assert.match(T.coach('found',q,{...miss,error:{n:3}}),/9 rows of 21/);
assert.equal(T.coach('found',q,{...miss,error:{n:3},review:{n:1}}),'');
assert.match(T.coach('found',q,{...repeat,checks:[true,false]}),/5 identical groups/);
assert.notEqual(T.coach('found',q,repeat),T.coach('found',q,{...repeat,wrong:3,error:{n:3}}));
assert.doesNotMatch(T.coach('found',q,repeat),/189|945/);
assert.match(T.coach('graph',{id:'q15'},{...repeat,slips:[{kind:'sign'}]}),/side of zero/);
assert.equal(T.coach('found',q,{...repeat,checks:[true,true]}),'');
assert.equal(JSON.stringify(q),before,'teaching leaves the graded shipment untouched');
console.log('PASS',count,'interactive lessons with',diagrams,'concept drawings, generated methods and repeat-miss coaching');
