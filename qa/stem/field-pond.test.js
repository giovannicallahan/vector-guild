/* Node only. Derive expected values from the visible observations, without
   calling a production grader, experiment helper, or authoring key. */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=require.resolve('../../game/stem/field/pond.js');
require(source);
const {M19,M21}=globalThis.FieldLessons;
const times=['18:00','21:00','00:00','03:00','06:00'];
const values=text=>(text.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
const sorted=x=>x.slice().sort((a,b)=>a-b);
const span=x=>sorted(x).at(-1)-sorted(x)[0];
const total=x=>x.reduce((s,v)=>s+v,0);
const answer=q=>q.options[q.answer];
const close=(x,y)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<1e-9,x+' differs from '+y);
function structural(q){
 for(const s of ['ask','why','clue'])assert.ok(typeof q[s]==='string'&&q[s].trim().length>6);
 if(q.options){
   assert.equal(q.options.length,3);
   assert.equal(new Set(q.options).size,q.options.length);
   assert.ok(Number.isInteger(q.answer)&&q.options[q.answer]);
   assert.equal(q.number,undefined);
 }else{
   assert.ok(q.unit&&Number.isFinite(q.number)&&q.number>=0);
   assert.equal(q.numericTolerance,.001);
   assert.equal(q.answer,undefined);
 }
}
test('city, registry, hypothesis, guide and control contracts',()=>{
 const scope={window:{FieldLessons:{M00:true}}};
 vm.runInNewContext(fs.readFileSync(source,'utf8'),scope);
 assert.deepEqual(Object.keys(scope.window.FieldLessons),['M00','M19','M21']);
 assert.equal(scope.window.FieldLessons.M00,true);
 for(const [lesson,id,city,subject] of [[M19,'M19','U04-P01-C04-T03','Biology'],[M21,'M21','U01-P01-C03-T01','Statistics']]){
   assert.deepEqual([lesson.id,lesson.city,lesson.subject],[id,city,subject]);
   assert.ok(lesson.title&&lesson.goal);
   for(const question of [lesson.prediction,lesson.reason,...lesson.guide])structural(question);
   const ids=lesson.controls.map(c=>c.id);
   assert.deepEqual(ids,lesson===M19?['time','start','loss']:['minA','maxA','minB','maxB']);
   for(const c of lesson.controls){
     assert.equal(c.initial,0);assert.ok(c.label&&c.options.every(v=>typeof v==='string'&&v.length>0));
     assert.equal(c.options.length,new Set(c.options).size);
   }
   const visible=[lesson.title,lesson.goal,...[lesson.prediction,lesson.reason].flatMap(q=>[q.ask,...q.options])].join(' ');
   if(lesson===M19)assert.doesNotMatch(visible,/\b[124567]\b|rover|intervals/);
   else assert.doesNotMatch(visible,/rover|range (of|is) [24]|wider|°C/);
 }
 assert.equal(answer(M19.prediction),'Lower');
 assert.match(answer(M19.reason),/continues without light/);
 assert.equal(answer(M21.prediction),'Pond A');
 assert.match(answer(M21.reason),/highest and lowest/);
 assert.deepEqual(M19.guide.slice(0,2).map(q=>q.number),[4,2]);
 assert.match(answer(M19.guide[2]),/Less oxygen/);
 assert.deepEqual([answer(M21.guide[0]),M21.guide[1].number,answer(M21.guide[2])],['Pond A',2,'The original range']);
});
test('80 probe configurations reveal only elapsed samples and work in both directions',()=>{
 const [time,first,rate]=M19.controls;
 assert.deepEqual(time.options,times);
 assert.deepEqual(first.options.map(Number),[8,6,9,10]);
 assert.deepEqual(rate.options.map(Number),[1,.5,.75,1.25]);
 for(let start=0;start<4;start++)for(let loss=0;loss<4;loss++)for(let time=4;time>=0;time--){
   const s=Number(first.options[start]),d=Number(rate.options[loss]),expected=[s];
   for(let j=0;j<time;j++)expected.push(expected.at(-1)-d);
   const args=Object.freeze({time,start,loss}),out=M19.experiment(args);
   assert.deepEqual(out.series,[{name:'Probe',data:expected}]);
   assert.deepEqual(out.labels,times);
   assert.ok(out.night>=0&&out.night<=1&&out.task.length>10);
   assert.equal(out.ready,time===4);assert.equal(out.unit,'mg/L');
   assert.match(out.note,/respiration/i);assert.match(out.note,/mixing and exchange/);
   assert.deepEqual(out.rows.slice(0,time+1),expected.map((n,i)=>[times[i],n+' mg/L']));
   assert.deepEqual(out.rows.slice(-2),[['Elapsed',time*3+' h'],['Net loss so far',s-expected.at(-1)+' mg/L']]);
   assert.ok(expected.every(n=>n>0));
   out.labels.pop();out.series[0].data[0]=-1;
   assert.equal(M19.experiment(args).series[0].data[0],s);
 }
 assert.deepEqual(M19.experiment(),M19.experiment({time:Infinity,start:-1,loss:2.5}));
 assert.deepEqual(M19.experiment({time:0}).series[0].data,[8]);
 assert.deepEqual(M19.experiment({time:4}).series[0].data,[8,7,6,5,4]);
 assert.deepEqual(M19.experiment({time:4,start:1}).series[0].data,[6,5,4,3,2]);
 assert.deepEqual(M19.experiment({time:4,loss:1}).series[0].data,[8,7.5,7,6.5,6]);
});
test('two pond series share time and units, all 4,096 bracket combinations have a unique solution',()=>{
 const a=[8,7,6,5,4],b=[7,6.5,6,5.5,5],initial=M21.experiment();
 assert.equal(total(a)/a.length,6);assert.equal(total(b)/b.length,6);
 assert.deepEqual(initial.series,[{name:'A',data:a},{name:'B',data:b}]);
 assert.deepEqual(initial.labels,times);assert.equal(initial.unit,'mg/L');
 assert.deepEqual(initial.marks,{minA:null,maxA:null,minB:null,maxB:null});
 assert.deepEqual(initial.rows.at(-1),['Five-reading means','A 6 mg/L · B 6 mg/L']);
 assert.ok(initial.rows.every(([label])=>!label.includes('span')));
 const choices=['Select',...sorted([...new Set([...a,...b])]).map(String)];
 for(const c of M21.controls)assert.deepEqual(c.options,choices);
 let solved=0;
 for(let i=0;i<4096;i++){
   const v={},marks={};
   M21.controls.forEach(({id,options},j)=>{
     const k=(i>>(3*j))&7;
     v[id]=k;marks[id]=k?Number(options[k]):null;
   });
   const state=M21.experiment(v);
   assert.deepEqual(state.marks,marks);
   const right=marks.minA===4&&marks.maxA===8&&marks.minB===5&&marks.maxB===7;
   assert.equal(state.ready,right);
   assert.ok(state.task.length>10);
   if(right){
     solved++;assert.deepEqual(state.rows.slice(-2),[['Your span · A','4 mg/L'],['Your span · B','2 mg/L']]);
   }
 }
 assert.equal(solved,1);
 assert.match(M21.experiment({minA:7,maxA:1}).task,/reversed/);
 assert.match(M21.experiment({minA:3,maxA:7}).task,/own record/);
 assert.match(M21.experiment({minA:2,maxA:7}).task,/below/);
 assert.match(M21.experiment({minA:1,maxA:6}).task,/above/);
 assert.deepEqual(M21.experiment({minA:NaN,maxA:'7',minB:9,maxB:1.2}),initial);
});
function visit(lesson,stage,check){
 const unique=new Set();let prior;
 for(let i=0;i<100;i++){
   const x=lesson[stage](i),q=x.questions;
   assert.deepEqual(lesson[stage](i),x);
   assert.ok(q.some(a=>a.options)&&q.some(a=>a.number!==undefined));
   q.forEach(structural);
   unique.add(x.scene);
   const vector=q.map(a=>a.options?a.answer:a.number);
   assert.notDeepEqual(vector,prior,'same key as the previous case at '+i);prior=vector;
   check(x.scene,q,i);
 }
 assert.equal(unique.size,100);
 assert.deepEqual(lesson[stage](-1),lesson[stage](0));
 assert.deepEqual(lesson[stage](100),lesson[stage](1));
}
test('100 biology transfers solved from hours, start, loss and recorded endpoints',()=>{
 visit(M19,'transfer',(scene,[gaps,reading,reason],i)=>{
   const [hours,a,b,c]=values(scene),interval=scene.includes('Every ')?b:c;
   let elapsed=0,n=0;
   for(;elapsed<hours;elapsed+=interval)n++;
   assert.equal(elapsed,hours);assert.equal(gaps.number,n);assert.equal(gaps.unit,'intervals');
   assert.equal(reading.unit,'mg/L');
   if(scene.includes('Every ')){
     let level=a;for(let j=0;j<n;j++)level-=c;
     close(reading.number,level);
     assert.match(answer(reason),/rate of respiration/);
   }else if(scene.includes('falls steadily')){
     close(reading.number*n+b,a);
     assert.match(answer(reason),/exceed photosynthetic/);
   }else{
     let first=a;for(let j=0;j<n;j++)first+=b;
     close(reading.number,first);
     assert.match(answer(reason),/daytime photosynthesis/);
   }
   const explained=[...reading.why.matchAll(/(\d+(?:\.\d+)?) mg\/L/g)];
   assert.ok(explained.length>1,'Include both the evidence and its result');
   close(Number(explained.at(-1)[1]),reading.number);
   if(!i)assert.deepEqual([hours,a,b,c,gaps.number,reading.number],[12,7,3,.5,4,5]);
 });
});
test('100 biological coverage checks distinguish calibration, dynamics and evidence',()=>{
 visit(M19,'advanced',(scene,[correct,gap,scope])=>{
   const readings=values(scene.split('mg/L')[0]);
   assert.equal(readings.length,4);
   for(let i=1;i<4;i++)close(readings[i-1]-readings[i],readings[0]-readings[1]);
   const bias=Number(scene.match(/reads ([\d.]+) mg\/L/)[1]);
   close(correct.number+(scene.includes('too high')?bias:-bias),readings.at(-1));
   assert.match(answer(gap),gap.ask.startsWith('Can')?/requires an assumption/:gap.ask.includes('extending')?/same net loss/:/same net decrease/);
   assert.match(answer(scope),scope.ask.startsWith('Which')?/same site and depth/:/many oxygen/);
 });
});
test('100 new logs with equal arithmetic means include counterexamples and varied comparisons',()=>{
 const outcomes=new Set();
 visit(M21,'transfer',(scene,[left,right,larger,reason],i)=>{
   const [a,b]=[...scene.matchAll(/\[([^\]]+)\]/g)].map(m=>values(m[1]));
   assert.equal(a.length,5);assert.equal(b.length,5);assert.equal(total(a),total(b));
   assert.equal(total(a)/5,Number(scene.match(/Both means are (\d+)/)[1]));
   if(!i){assert.deepEqual(a,[1,5,4,2,3]);assert.deepEqual(b,[3,2,4,3,3]);assert.equal(left.unit,'°C')}
   assert.equal(left.unit,right.unit);assert.ok(scene.includes('in '+left.unit+' '));
   close(left.number,span(a));close(right.number,span(b));
   const big=span(a)>span(b)?'Log A':span(a)<span(b)?'Log B':'The ranges match';
   assert.equal(answer(larger),big);outcomes.add(big);
   if(reason.ask.startsWith('Which')){
     const valid=reason.options.filter(o=>span(values(o))===span(a)&&total(values(o))===total(a));
     assert.deepEqual(valid,[answer(reason)]);
     assert.notDeepEqual(values(valid[0]),a);
   }else assert.match(answer(reason),/Reordering/);
 });
 assert.equal(outcomes.size,3);
});
test('100 range audits cover missing lows, missing highs and points inside the observed span',()=>{
 const positions=new Set();
 visit(M21,'advanced',(scene,[fixed,added,coverage])=>{
   const x=values(scene.split('mg/L')[0]),bias=Number(scene.match(/is ([\d.]+) mg\/L too high/)[1]);
   const actual=x.map(v=>v-bias),dawn=values(added.ask)[0];
   close(fixed.number,span(actual));close(added.number,span([...actual,dawn-bias])-span(actual));
   positions.add(dawn<sorted(x)[0]?'below':dawn>sorted(x).at(-1)?'above':'inside');
   assert.match(answer(coverage),coverage.ask.startsWith('How')?/same hours at the same depth/:/missed an extreme/);
 });
 assert.equal(positions.size,3);
});
