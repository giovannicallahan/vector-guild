/* Read the fictional observations as a learner would. Check outcomes
   independently of the mission constructors. No real participant data. */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/field/evidence.js');
const {M11,M13,M14}=globalThis.FieldLessons;
const numbers=x=>x.match(/\d+(?:\.\d+)?/g).map(Number);
const correct=q=>q.options?q.answer:String(q.number);
const match=(q,pattern)=>assert.match(q.options[q.answer],pattern);
function all(m,phase,check){
 const seen=new Set();let last;
 for(let i=0;i<100;i++){
   const {scene,questions:q}=m[phase](i);seen.add(scene);
   assert.deepEqual(m[phase](i),{scene,questions:q});
   assert.notDeepEqual(q.map(correct),last);last=q.map(correct);
   assert.ok(q.some(a=>a.unit)&&q.some(a=>a.options));
   for(const a of q){
     assert.ok(a.ask&&a.clue&&a.why);
     assert.equal(R.grade(a,correct(a)),true);
     if(a.options){
       assert.equal(new Set(a.options).size,3);
       a.options.forEach((_,k)=>assert.equal(R.grade(a,k),k===a.answer));
     }else assert.equal(R.grade(a,String(a.number+1)),false);
   }
   check(scene,q,i);
 }
 assert.equal(seen.size,100);
}
test('all three studies require experiment visits and unassisted application',()=>{
 for(const [m,city] of [[M11,'U11-P01-C03-T02'],[M13,'U13-P02-C03-T03'],[M14,'U14-P02-C01-T03']]){
   assert.equal(m.city,city);
   let s=R.initial(m),at=30;
   const send=(type,data={})=>{
     const next=R.reduce(m,s,{type,...data,at:at++});assert.notEqual(s,next,m.id+' '+type);s=next;
   };
   send('predict',{idea:0,reason:0,confidence:1});assert.ok(!R.ready(m,s));
   if(m===M13)send('set',{id:'mode',value:1});
   for(const t of m.trials)for(const [id,value] of Object.entries(t.values))if(s.values[id]!==value)send('set',{id,value});
   assert.ok(R.ready(m,s));send('guide');
   const solve=()=>send('check',{answers:R.task(m,s).questions.map(correct)});
   solve();send('next');send('hint');solve();assert.ok(!s.mastered);
   send('next');solve();assert.ok(s.mastered);send('practice');solve();assert.equal(s.recalls,1);
 }
});
test('M11 undoes displacement before removing the intrusion, uses only relative dates',()=>{
 const order=['Offset','Continuous','Absent','Absent'];
 for(let stage=0;stage<4;stage++)for(let i=0;i<4;i++){
   const e=M11.experiment({stage,order:i});
   assert.ok(e.rows[2][1].startsWith(order[stage]));assert.equal(e.ready,i===1);
   assert.equal(e.rows[1][1],stage===3?'Horizontal':'Tilted');
 }
 all(M11,'transfer',(s,[rank,why],i)=>{
   const possibilities=[
     ['host','upper','intrusion','slip'],['host','intrusion','upper','slip'],['host','intrusion','slip','upper']
   ];
   const fits=possibilities.filter(row=>{
     const above=row.indexOf('upper');
     if(s.includes('seals'))return above>row.indexOf('slip');
     if(s.includes('cuts both beds'))return above<row.indexOf('intrusion');
     assert.ok(s.includes('offsets both'));return above>row.indexOf('intrusion')&&above<row.indexOf('slip');
   });
   assert.equal(fits.length,1);assert.equal(rank.number,1+fits[0].indexOf('upper'));
   match(why,[null,null,/cut by the intrusion/,/covers the intrusion/,/covers the break/][rank.number]);
   if(!i)assert.equal(rank.number,4);
 });
 all(M11,'advanced',(s,[n,claim])=>{
   const gap=s.includes('do not meet');
   assert.equal(n.number,gap?2:1);
   match(claim,gap?/cannot be ordered/:s.includes('offsets the band')?/slip followed/:/intrusion followed/);
 });
});
test('M13 one target, balanced display sizes, identical untimed evidence and accuracy checks',()=>{
 for(let search=0;search<2;search++)for(let size=0;size<2;size++){
   const positions=new Set();
   for(let layout=0;layout<2;layout++){
     const v={search,size,layout},e=M13.experiment(v),other=M13.experiment({...v,mode:1}),m=e.model;
     assert.equal(m.items.length,size?24:8);assert.equal(m.size,m.items.length);
     assert.deepEqual(m.items,other.model.items);assert.deepEqual(e.series,other.series);
     const target=m.items.flatMap((p,k)=>p.shape==='circle'&&p.striped?[k]:[]);
     assert.deepEqual(target,[m.target]);positions.add(m.target);
     assert.equal(m.items.some(x=>x.shape==='triangle'&&x.striped),!!search);
     assert.ok(m.items.some(x=>x.shape==='circle'&&!x.striped));
     assert.deepEqual(e.series.map(x=>x.data),[[520,540],[620,860]]);
     assert.equal(e.rows[3][1],'95%');
   }
   assert.equal(positions.size,2);
 }
 all(M13,'transfer',(s,[design,increase,comparison])=>{
   const [a,b]=numbers(s);
   assert.equal(increase.number,b-a);
   match(design,s.includes('hollow square')?/^filled squares$/:s.includes('dotted disk')?/^plain disks$/:s.includes('striped star')?/^plain stars$/:/^outline triangles$/);
   match(comparison,/matched layouts and check accuracy/);
 });
 all(M13,'advanced',(s,[gap,decision])=>{
   const [small,large,a,b,c,d,ac,ad]=numbers(s);assert.deepEqual([small,large],[8,24]);
   assert.equal(gap.number,Math.abs((d-b)-(c-a)));match(decision,ac===ad?/accuracy is matched/:/accuracy drop/);
 });
});
test('M14 holds participant and reach fixed, counterbalances trial order, and keeps paired differences',()=>{
 for(const color of [0,1])for(const distance of [0,1])for(const order of [0,1,2]){
   const e=M14.experiment({color,distance,order}),m=e.model;
   assert.equal(new Set(m.paired.map(p=>p.observer)).size,4);
   assert.equal(m.paired.filter(p=>p.firstBlue).length,[4,0,2][order]);
   const dif=m.paired.reduce((sum,p)=>sum+p.amber-p.blue,0)/4;
   assert.equal(dif,[-10,30,10][order]);assert.equal(dif,m.amber-m.blue);
   assert.equal(m.mean,color?m.amber:m.blue);
   assert.equal(m.mean,m.paired.reduce((sum,p)=>sum+(color?p.amber:p.blue),0)/4);
   if(e.ready)assert.equal(m.mean,340+80*distance+10*color);
   assert.equal(e.ready,order===2);
 }
 all(M14,'transfer',(s,[gap,why,design])=>{
   const [a,b]=numbers(s);assert.equal(gap.number,a-b);
   match(why,/Practice improves/);match(design,/Keep reach fixed and balance/);
   assert.equal(why.ask.includes('blue'),s.includes('amber before blue'));
 });
 all(M14,'advanced',(s,[mean,scope])=>{
   const [a,b]=numbers(s);assert.equal(mean.number-a,b-mean.number);
   match(scope,/depend on trial order/);
 });
});
