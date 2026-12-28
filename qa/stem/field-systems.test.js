/* Verify scenarios with separately enumerated feasible gears, distinct
   event groups and ordered prefixes. Never infer mastery from UI text. */
'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
require('../../game/stem/field/systems.js');
require('../../game/genesis/experiments/field-systems.js');
const R=require('../../game/stem/field/records.js');
const {M10,M12,M15}=FieldLessons;
const answer=q=>q.options?q.options[q.answer]:q.number;
const domain=n=>Array.from({length:n},(_,i)=>i);
test('loaded drum either stalls or conserves shaft power',()=>{
  const expected=['Stalled','Meets both targets','Too slow'];
  for(const gear of domain(3)){
    const run=M10.experiment({gear,load:1}).model;
    assert.equal(run.state,expected[gear]);
    assert.equal(run.speed*run.ratio,gear===0?0:40);
    assert.equal(M10.experiment({gear,load:0}).model.speed*run.teeth,480);
  }
  assert.equal(answer(M10.transfer(0).questions[0]),1.8);
  assert.equal(answer(M10.transfer(0).questions[1]),'None of the three');
  for(const k of domain(100)){
    const [t,option]=M10.transfer(k).questions;
    const [driver,Nm,speed,percent,a,b,c,min,limit]=M10.transfer(k).scene.match(/\d+/g).map(Number);
    const valid=[a,b,c].filter(n=>n*Nm*percent>=min*100*driver&&speed*driver>=limit*n);
    assert.equal(answer(t),b*Nm*percent/(100*driver));
    assert.equal(answer(option),valid.length?valid[0]+' teeth':'None of the three');
    const advanced=M10.advanced(k),[d,p,r,e,l,h]=advanced.scene.match(/\d+/g).map(Number);
    const candidates=domain(151).slice(1),bounds=[candidates.find(n=>n*e*p>=100*l*d),candidates.filter(n=>n*h<=d*r).at(-1)];
    assert.deepEqual(advanced.questions.slice(0,2).map(answer),bounds);
    assert.equal(answer(advanced.questions[2]).startsWith('Yes'),bounds[0]<=bounds[1]);
  }
});
test('all 12 time-tagged reports survive depth, zoom and aggregation',()=>{
  for(const view of domain(4))for(const site of domain(4)){
    const info=M12.experiment({view,site}),positions=info.model.sites,rows=positions.flatMap(p=>p.records);
    assert.equal(new Set(rows.map(r=>r.id)).size,12);assert.equal(new Set(rows.map(r=>r.time)).size,12);
    assert.equal(rows.length,12);assert.deepEqual(positions.map(s=>s.records.length),[1,2,3,6]);
    for(const p of positions)for(const r of p.records)assert.deepEqual([r.x,r.y],[p.x,p.y]);
    assert.equal(info.ready,view===3);
  }
  for(const i of domain(100)){
    const t=M12.transfer(i),a=M12.advanced(i);
    assert.equal(answer(t.questions[0]),new Set(t.scene.match(/E\d+/g)).size);
    const [n,x,y]=a.scene.match(/\d+/g).map(Number);
    assert.equal(answer(a.questions[0]),(n*x+y)/(n+1));
  }
});
test('only a contiguous prefix is delivered while waiting for the gap',()=>{
  for(const step of domain(4)){
    const a=M15.experiment({step,policy:0}).model,b=M15.experiment({step,policy:1}).model;
    assert.deepEqual(a.delivery,[1,3,2].slice(0,step));
    assert.deepEqual(b.delivery,[[],[1],[1],[1,2,3]][step]);
    assert.equal(b.next,[1,2,2,4][step]);
    assert.deepEqual(b.holding,step===2?[3]:[]);
  }
  for(const i of domain(100)){
    const a=M15.transfer(i),b=M15.advanced(i),[miss,now,following,delay]=a.scene.match(/\d+/g).map(Number);
    assert.equal(following,miss+1);assert.equal(answer(a.questions[0]),now+delay);
    const [first,...ids]=b.scene.match(/\d+/g).map(Number),last=ids.pop(),seen=new Set(ids);
    assert.equal(answer(b.questions[0]),seen.size-1);seen.add(last);
    let x=first;while(seen.has(x))x++;
    assert.equal(answer(b.questions[1]),x);
  }
});
test('the learner has to act, then transfer, and cannot replay an assisted answer for a star',()=>{
  for(const m of [M10,M12,M15]){
    let s=R.initial(m),at=10;
    const act=e=>{s=R.reduce(m,s,{...e,at:at++})};
    act({type:'predict',idea:0,reason:0,confidence:1});
    act({type:'guide'});assert.equal(s.phase,'experiment');
    for(const t of m.trials)for(const [id,value] of Object.entries(t.values))act({type:'set',id,value});
    const pass=()=>act({type:'check',answers:R.task(m,s).questions.map(q=>q.options?q.answer:String(q.number))});
    act({type:'guide'});pass();act({type:'next'});act({type:'hint'});pass();assert.equal(s.mastered,false);
    act({type:'next'});assert.equal(s.round,1);pass();assert.equal(s.phase,'done');assert.equal(s.mastered,true);
    act({type:'practice'});pass();assert.equal(s.recalls,1);
  }
});
test('every virtual frame has finite deterministic geometry',()=>{
  for(const id of ['M12','M15'])for(let f=0;f<=384;f++){
    const params={time:f/24,mode:'intro'},html=FieldIllustrations.draw(id,params);
    assert.doesNotMatch(html,/NaN|Infinity|undefined|<script/i);
    assert.equal(html,FieldIllustrations.draw(id,params));
  }
});
