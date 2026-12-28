/* Prompt-first solution checks for the early practicals and research audit.
   The canonical numeric keys are never read to form the expected solution.
   All four controls also exercise incomplete work, feedback and repair. */
'use strict';
const assert = require('node:assert/strict');
require('../../game/stem/statistics/practice-foundations.js');
require('../../game/stem/statistics/practical.js');
const {get,update,score}=StatConstruction;
const options=(actual,expected)=>expected.map(name=>{
  const selected=actual.flatMap((text,i)=>name.test(text)?[i]:[]);
  assert.equal(selected.length,1,name);
  return selected[0];
});
const named=(...answers)=>t=>options(t.items,answers);
const classes=(...answers)=>t=>options(t.options,answers);
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const prefix=a=>a.map((_,i)=>a.slice(0,i+1).reduce((s,x)=>s+x));
const corrected=[3,3,4,6,39].map(v=>v===39?9:v).sort((a,b)=>a-b);
const mode=a=>[...new Set(a)].sort((x,y)=>a.filter(z=>z===y).length-a.filter(z=>z===x).length)[0];
const quartile=p=>{
  const x=[1,2,4,6,18],i=p*(x.length-1),left=Math.floor(i);
  return x[left]+(i-left)*(x[Math.ceil(i)]-x[left]);
};
const wait=[2,5,8],first={X:5,Y:9,Z:2},second={Z:8,X:4,Y:9};
const response={LL:400,HL:440,LH:430,HH:500};
const low=response.HL-response.LL,high=response.HH-response.LH;
const expected={
  scales:[
    [classes(/^Nominal$/, /^Ordinal$/, /^Ratio$/),/digits|categor/i],
    [named(/Double the distance/, /gold finisher/),/zero.*rank/i]],
  capital01:[
    [named(/Name the population/,/Check the registry/,/Draw a random sample/,/Collect responses/,/Report coverage/),/step|population/i],
    [classes(/^Undercoverage$/, /^Nonresponse$/, /^Recording error$/),/frame.*answer/i]],
  cumulative:[
    [()=>prefix([2,1,5,2]),/frequency.*sample size/i,'requests'],
    [named(/Faint, normal, bright/, /Delays in seconds/),/order/i]],
  capital02:[
    [classes(/^Separated bars$/, /^Histogram$/, /^Row table$/),/categories.*intervals/i],
    [()=>[mean(corrected),corrected[2],mode(corrected)],/ordered center.*most frequent/i,'s']],
  quartiles:[
    [named(/Lower whisker/,/First quartile/,/^Median$/, /Third quartile/,/Upper whisker/),/middle half/i],
    [()=>[quartile(.25),quartile(.75),quartile(.75)-quartile(.25)],/second and fourth/i,'ms']],
  capital03:[
    [()=>wait.map(v=>v-mean(wait)),/subtract.*mean/i,'ms'],
    [classes(/^6$/, /^5$/, /^Undefined$/),/degree of freedom/i]],
  pairs:[
    [()=>Object.keys(first).map(k=>second[k]-first[k]),/ID.*join/i,'s'],
    [named(/Sort intact/,/verified unique IDs/),/same unit/i]],
  capital04:[
    [named(/Prior skill/, /Motivated students/),/common cause/i],
    [classes(/Pearson/,/Spearman/,/Scatterplot/),/plot.*shape/i]],
  quality:[
    [classes(/Keep one exact copy/, /Quarantine/, /Flag missing/),/duplication.*conflict/i],
    [named(/Freeze/,/Create a working copy/, /Check keys/,/Run the analysis/,/Release the report/),/raw records/i]],
  capital15:[
    [()=>[low,high,high-low],/signed cognitive/i,'ms'],
    [named(/Generator version/,/Eligibility rules/,/Model specification/),/provenance.*transformations/i]]
};
const reviewed=new Set();
let trials=0;
for(const [id,questions] of Object.entries(expected)){
  for(const [i,[solve,explanation,unit]] of questions.entries()){
    const old={i,edition:1};
    assert.equal(get(id,old),null);
    assert.equal(score(id,old),'correct','old attempts keep their original requirements');
    const fresh={i,edition:2};
    const task=get(id,fresh),key=solve(task);
    assert.deepEqual(task.key,key,task.title);
    assert.match(task.feedback,explanation,task.title);
    if(unit)assert.equal(task.unit,unit,task.title);
    assert.equal(score(id,fresh),'partial',task.title);
    const enter=(r,index,value)=>update(id,r,{type:'craft',index,value});
    const build=(values,start=fresh)=>values.reduce((r,v,i)=>{
      if(task.kind==='order'||task.kind==='multi')return enter(r,v);
      return enter(r,i,task.kind==='table'?String(v).replace('-','−'):v);
    },start);
    const work=build(key);
    assert.equal(score(id,work),'correct',task.title);
    assert.ok(!fresh.work);
    assert.strictEqual(enter(work,-1,0),work);
    assert.strictEqual(enter(work,task.items.length,0),work);
    let wrong;
    if(task.kind==='table'){
      wrong=enter(work,0,String(key[0]+1));
      assert.equal(score(id,enter(work,0,' ')),'partial');
      assert.equal(score(id,enter(work,0,'Infinity')),'partial');
    }else if(task.kind==='order'){
      const contrast=key.slice();
      [contrast[0],contrast[1]]=[contrast[1],contrast[0]];
      wrong=build(contrast);
      assert.equal(score(id,enter(work,key.at(-1))),'partial');
    }else if(task.kind==='multi'){
      wrong=enter(work,key[0]);
      assert.equal(score(id,build([...key].reverse())),'correct','set order does not matter');
    }else{
      wrong=enter(work,0,(key[0]+1)%task.options.length);
      assert.equal(score(id,enter(fresh,task.items.length-1,key.at(-1))),'partial');
      assert.strictEqual(enter(work,0,task.options.length),work);
    }
    assert.equal(score(id,wrong),'construction',task.title);
    const rejected={...wrong,wrong:'construction'};
    let corrected;
    if(task.kind==='order'){
      let empty=rejected;
      for(const k of wrong.work)empty=enter(empty,k);
      corrected=build(key,empty);
    }else if(task.kind==='multi')corrected=enter(rejected,key[0]);
    else corrected=enter(rejected,0,task.kind==='table'?String(key[0]):key[0]);
    assert.equal(corrected.wrong,null);
    assert.equal(score(id,corrected),'correct',task.title);
    assert.equal(score(id,wrong),'construction','preserve former attempt');
    reviewed.add(task.kind);trials++;
  }
}
assert.deepEqual(new Set(Object.keys(StatPractical)),new Set(Object.keys(expected)));
assert.deepEqual(reviewed,new Set(['classify','order','table','multi']));
assert.equal(trials,20);
console.log('ok',trials,'independent practical keys and feedback, all four interaction types and repairs');
