/* Independent numerical reasoning from visible records, plus host grading.
   All simulated learners live in memory. */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/field/laboratory.js');
const L=globalThis.FieldLessons;
const ids={M02:'U02-P04-C01-T01',M03:'U03-P01-C05-T02',M04:'U04-P01-C01-T01',
 M05:'U05-P02-C05-T01',M07:'U07-P02-C02-T02',M08:'U08-P02-C04-T03'};
const numbers=s=>(s.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
const answer=q=>q.options?q.answer:String(q.number);
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-9,x+' vs '+y);
const label=(q,pattern)=>assert.match(q.options[q.answer],pattern);
function check(q){
 assert.ok(q.ask&&q.clue&&q.why);
 assert.equal(R.grade(q,answer(q)),true);
 if(q.options){
   assert.equal(new Set(q.options).size,3);
   q.options.forEach((_,i)=>assert.equal(R.grade(q,i),i===q.answer));
 }else{
   assert.ok(q.unit&&Number.isFinite(q.number)&&q.number>=0);
   assert.equal(R.grade(q,String(q.number+1)),false);
   assert.equal(R.grade(q,q.number.toFixed(q.ask.includes('two decimal')?2:3)),true);
 }
}
function examples(id,phase,verify){
 const scenes=new Set();let previous;
 for(let i=0;i<100;i++){
   const t=L[id][phase](i),q=t.questions;
   assert.deepEqual(t,L[id][phase](i));
   assert.ok(q.some(x=>x.unit)&&q.some(x=>x.options));
   q.forEach(check);scenes.add(t.scene);
   const vector=q.map(answer);assert.notDeepEqual(vector,previous);previous=vector;
   verify(t.scene,q,i);
 }
 assert.equal(scenes.size,100);
}
function* states(controls){
 const [c,...tail]=controls;if(!c){yield {};return}
 for(const row of states(tail))for(let i=0;i<c.options.length;i++)yield {[c.id]:i,...row};
}
test('six city bindings, all 37 control combinations and guided-to-independent progression',()=>{
 let count=0;
 for(const [id,city] of Object.entries(ids)){
   const m=L[id];assert.equal(m.city,city);assert.equal(m.id,id);
   [m.prediction,m.reason,...m.guide].forEach(check);
   for(const v of states(m.controls)){
     count++;const e=m.experiment(Object.freeze(v));
     assert.deepEqual(e,m.experiment(v));
     assert.ok(e.note&&e.task&&e.rows.length&&e.model&&e.night>=0&&e.night<=1);
     assert.ok(e.rows.every(r=>r.length===2&&r.every(a=>typeof a==='string')));
     for(const line of e.series){
       assert.ok(e.labels.length>=line.data.length);
       assert.ok(line.data.every(x=>Number.isFinite(x)&&e.bounds[0]<=x&&x<=e.bounds[1]));
     }
   }
   assert.deepEqual(m.experiment(),m.experiment(Object.fromEntries(m.controls.map(c=>[c.id,-5]))));
   let s=R.initial(m),at=10;
   const act=(type,data={})=>{
     const next=R.reduce(m,s,{type,...data,at:at++});assert.notEqual(next,s,id+' '+type);s=next;
   };
   act('predict',{idea:1,reason:1,confidence:1});assert.equal(R.ready(m,s),false);
   for(const t of m.trials)for(const [id,value] of Object.entries(t.values))if(s.values[id]!==value)act('set',{id,value});
   assert.equal(R.ready(m,s),true);act('guide');
   const solve=()=>act('check',{answers:R.task(m,s).questions.map(answer)});
   solve();assert.equal(s.mastered,false);act('next');
   const q=R.task(m,s).questions,wrong=q.map(answer);
   wrong[0]=q[0].options?(wrong[0]+1)%3:String(q[0].number+1);
   act('check',{answers:wrong});solve();assert.equal(s.mastered,false);act('next');
   assert.equal(s.round,1);solve();assert.equal(s.mastered,true);
   act('practice');assert.equal(s.phase,'advanced');solve();assert.equal(s.recalls,1);
 }
 assert.equal(count,37);
});
test('M02 independently reflects a ray about a rotated unit normal and solves signed corrections',()=>{
 const rad=Math.PI/180;
 function angle(turn){
   // The incoming unit ray points down. Reflect using v − 2(v · n)n.
   const nx=Math.sin(turn*rad),ny=Math.cos(turn*rad);
   return Math.atan2(2*ny*nx,2*ny*ny-1)/rad;
 }
 for(let turn=0;turn<=12;turn++){
   const e=L.M02.experiment({turn});near(e.model.beam,angle(turn));assert.equal(e.ready,turn===6);
 }
 examples('M02','transfer',(s,[rotation,direction,assumption],i)=>{
   const [target]=numbers(s);near(angle(rotation.number),target);
   label(direction,s.includes('counterclockwise')?/^Counterclockwise$/:/^Clockwise$/);
   label(assumption,/Only the mirror/);
   if(!i)assert.equal(rotation.number,4);
 });
 examples('M02','advanced',(s,[rotation,direction])=>{
   const [current,target]=numbers(s);
   const sign=angle(current)>target?-1:1;
   label(direction,sign<0?/^Counterclockwise$/:/^Clockwise$/);
   near(angle(current+sign*rotation.number),target);
 });
});
test('M03 conserves dissolved content in the tank and after repeated sampled refills',()=>{
 for(const args of states(L.M03.controls)){
   const e=L.M03.experiment(args),m=e.model;
   const removed=args.stage===0||args.stage===2&&args.liquid===1?0:5;
   assert.equal(m.markers+removed,10);
   assert.equal(m.volume,args.stage===1?50:100);
   near(m.fraction,m.markers/m.volume/(10/100));
   assert.equal(e.ready,args.stage===2);assert.equal(e.series[0].data.length,args.stage+1);
 }
 examples('M03','transfer',(s,[relative,evidence],i)=>{
   const [start,water=0]=numbers(s);
   // A concentration of one arbitrary unit per mL gives start units total.
   near(relative.number/100*(start+water),start);
   label(evidence,/dissolved amount.*volume/i);
   if(!i)assert.equal(relative.number,100);
 });
 examples('M03','advanced',(s,[relative,reason])=>{
   const [tank,a,b]=numbers(s);
   let dye=tank;dye-=a*dye/tank;dye-=b*dye/tank;
   near(relative.number/100*tank,dye);label(reason,/less dye per mL/);
 });
});
test('M04 image resizing preserves physical size and upper limits match all endpoint combinations',()=>{
 for(const args of states(L.M04.controls)){
   const e=L.M04.experiment(args),m=e.model;
   near(10*m.cellA/m.barA,20);near(10*m.cellB/m.barB,40);
   assert.equal(e.ready,m.barA===m.barB);
 }
 examples('M04','transfer',(s,[length,evidence])=>{
   const [bar,display,cell]=numbers(s),known=s.includes('verified');
   near(length.number,cell/display*(known?bar:1));
   assert.equal(length.unit,known?'µm':'display bars');
   label(evidence,known?/^Yes.*verified/:/^No.*known scale/);
 });
 examples('M04','advanced',(s,[bound,reason])=>{
   const [microns,pixels,cell]=numbers(s),choices=[];
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)choices.push((cell+a)*microns/(pixels+b));
   near(bound.number,Math.max(...choices));label(reason,/longer physical distance/);
 });
});
test('M05 requires a single joint solution and keeps resource accounts independent',()=>{
 const baseline=[0,1,2].map(pore=>L.M05.experiment({pore}).model);
 assert.deepEqual(baseline.map(m=>[m.water,m.carbon,m.meets]),[[1,0,false],[3,4,true],[6,5,false]]);
 const counts=new Set();
 examples('M05','transfer',(s,[n,rule],i)=>{
   const [a,b,c,d,e,f,water,carbon]=numbers(s);
   const valid=[[a,d],[b,e],[c,f]].filter(x=>x[0]<=water).filter(x=>x[1]>=carbon);
   counts.add(valid.length);assert.equal(n.number,valid.length);
   label(rule,/both limits hold/);
   if(!i)assert.equal(valid.length,0);
 });
 assert.equal(counts.size,3);
 examples('M05','advanced',(s,[carbon,meets])=>{
   const [times,a,b,c,d,limit]=numbers(s);
   let totalW=c,totalC=d;for(let k=0;k<times;k++){totalW+=a;totalC+=b}
   assert.equal(carbon.number,totalC);label(meets,totalW===limit?/^Yes/:/^No/);
 });
});
test('M07 reconstructs confusion counts, enforces capacity, and distinguishes recall from precision',()=>{
 for(const policy of [0,1,2]){
   const e=L.M07.experiment({policy}),m=e.model;
   assert.equal(m.hits+m.misses,1);assert.equal(m.alerts,m.hits+m.falseAlarms);
   const tn=99-m.falseAlarms;
   near(m.accuracy,(tn+m.hits)/m.total*100);assert.equal(e.ready,policy===1);
   assert.equal(m.accuracy,[99,97,91][policy]);
   if(!policy)assert.match(e.rows.at(-1)[1],/Undefined/);
 }
 examples('M07','transfer',(s,[policy,hits,alarms,why],i)=>{
   const [n,a,ac,b,bc,budget]=numbers(s);
   assert.ok(a<=n&&b<=n);
   const best=[['A',a,ac],['B',b,bc]].filter(t=>t[1]<=budget).sort((x,y)=>y[2]-x[2])[0];
   assert.equal(policy.options[policy.answer],best[0]);assert.equal(hits.number,best[2]);assert.equal(hits.number+alarms.number,best[1]);
   label(why,/review slot/);
   if(!i){assert.equal(budget,3);assert.equal(hits.number,1);assert.equal(alarms.number,1)}
 });
 examples('M07','advanced',(s,[recall,precision,why])=>{
   const [actual,flagged,found]=numbers(s),fn=actual-found,fp=flagged-found;
   near(recall.number*(found+fn),100*found);near(precision.number*(found+fp),100*found);
   label(why,/separate labeled set/);
 });
});
test('M08 timing affects overlap while the threshold includes equality',()=>{
 for(const delay of [0,1,2]){
   const m=L.M08.experiment({delay}).model;
   assert.equal(m.peak,[5,7,8][delay]);assert.equal(m.pulse,4);assert.equal(m.threshold,7);
   assert.equal(m.fired,delay!==0);
 }
 examples('M08','transfer',(s,[max,reason],i)=>{
   const [pulse,threshold]=numbers(s);
   assert.ok(pulse<threshold);near(max.number,pulse+pulse);
   label(reason,max.number>=threshold?/^Yes/:/^No/);
   if(!i){assert.equal(max.number,8);assert.equal(threshold,9)}
 });
 examples('M08','advanced',(s,[rise,decision])=>{
   const [a,b,c,threshold]=numbers(s);near(rise.number+c,a+b);
   label(decision,a+b>=threshold+c?/^A spike$/:/^No spike$/);
 });
});
