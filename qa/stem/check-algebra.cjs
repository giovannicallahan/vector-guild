'use strict';
// Independent checks. Parse the six capital prompts as displayed. No access to
// the original generators’ helper functions, disk storage or browser state.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/algebra.js');
const skills=Object.values(PlanetLessons).filter(m=>m.id.startsWith('U01-P03-'));
const rows=skills.filter(m=>m.id.endsWith('-CAP'));
const num=s=>[...s.matchAll(/\d+(?:\.\d+)?/g)].map(m=>+m[0]);
const key=q=>q.options?q.options[q.answer]:q.number;
function verify(country,{scene,questions},advanced){
 const [a,b,c,d,e,f,g,h]=num(scene),[x,y]=questions.map(key);
 switch(country){
 case 1:
   if(advanced){
     // The seal should fail at x=0, but exactly one nonnegative whole order should pass.
     assert.notEqual(a*b,d);
     const matches=[];
     for(let j=0;j<200;j++)if(a*(j+b)===c*j+d)matches.push(j);
     assert.deepEqual(matches,[x]);
     assert.match(y,/zero.*constant/i);
   }else{
     assert.equal(x,`${a}(x + ${b}) + ${c}`);
     assert.equal(y,Array.from({length:a},()=>b).reduce((s,v)=>s+v,c));
   }
   break;
 case 2:{
   // Enumerate viable bills rather than rounding a real-valued optimum.
   const hits=[];
   let next=a;
   while(advanced?next<d:next<=c){if(!advanced||next>=c)hits.push(next);next+=b}
   if(advanced)assert.deepEqual([x,y],[hits.length,next-hits.at(-1)]);
   else{
     assert.equal(x,hits.at(-1));
     assert.match(y,/start.*step|fee.*scan|add.*scan/i);
   }
   break;
 }
 case 3:
   if(advanced){
     // u=t−a. Both predictions must interpolate both measurements.
     const slope=(e-d)/(c-b);
     assert.equal(x+slope*b,d);assert.equal(x+slope*c,e);
     assert.equal(y+slope*(a+b),d);
   }else{
     const slope=(f-d)/(c-a);
     for(const [time,height] of [[a,d],[b,e],[c,f]])assert.equal(y+slope*time,height);
     assert.deepEqual(num(x),[slope,y]);
   }
   break;
 case 4:
   if(advanced){
     assert.equal(x/a,c);assert.equal(b*c,d);
     assert.notEqual(d+1,b*c);assert.match(y,/^No solution/);
   }else{
     const determinant=d-a*c;
     assert.equal(x,d/c);
     assert.equal(y,determinant?'One.':b*c===e?'Infinitely many.':'None.');
   }
   break;
 case 5:{
   const multiplier=(e/d)**(1/(b-a));
   assert.equal(f,d*multiplier**(c-a));
   assert.equal(y,d*multiplier**(g-a));
   assert(y>0);assert.equal(y*y,h);
   if(advanced)assert.equal(x,multiplier);
   else assert.equal(x,`Multiply by ${multiplier}.`);
   break;
 }
 case 6:
   if(advanced){
     // First image is [0,ab]. Second image is (offset, infinity).
     assert.equal(x,a*b);
     assert(c>0);assert.equal(d,b);
     assert.match(y,/^a =|equal|match/i);
   }else{
     const [cost]=num(questions[0].ask);
     const t1=cost/a,t2=e+(cost-c)/d;
     assert.equal(x,Number(t1>=0&&t1<=b)+Number(t2>b));
     assert.equal(/^Yes/.test(y),c>=a*b);
   }
   break;
 default:throw Error('Unexpected country '+country);
 }
}
test('Six Algebra capitals, 100 fresh and 100 advanced cases apiece',()=>{
 assert.equal(rows.length,6);
 for(const m of rows)for(const stage of ['transfer','advanced'])for(let i=0;i<100;i++){
   const task=m[stage](i);
   try{verify(+m.id.match(/-C0(\d)-/)[1],task,stage==='advanced')}
   catch(e){e.message=m.id+' '+stage+' '+i+' '+task.scene+'\n'+e.message;throw e}
 }
});
test('Replay all 24 Algebra journals after assisted and independent cases',()=>{
 assert.equal(skills.length,24);
 let bytes=null;
 const storage={getItem:()=>bytes,setItem:(_,txt)=>{bytes=txt}};
 const db=R.open(storage,PlanetLessons);
 for(const m of skills){
   const act=e=>assert(db.act(m,e),m.id+' '+JSON.stringify(e));
   const check=()=>act({type:'check',answers:R.task(m,db.page(m)).questions.map(q=>q.options?q.answer:String(q.number))});
   act({type:'predict',idea:0,reason:0,confidence:0});
   for(const {values} of m.trials)for(const [id,value] of Object.entries(values))if(db.page(m).values[id]!==value)act({type:'set',id,value});
   assert(R.ready(m,db.page(m)));
   act({type:'guide'});check();act({type:'next'});
   for(const phase of ['transfer','advanced']){
     if(phase==='advanced')act({type:'practice'});
     assert.equal(db.page(m).phase,phase);
     const first=R.task(m,db.page(m)).scene;
     act({type:'hint'});check();
     assert.equal(db.page(m).phase,phase);
     act({type:'next'});
     assert.notEqual(first,R.task(m,db.page(m)).scene);
     check();
     assert.equal(db.page(m).phase,'done');
   }
   assert.equal(db.page(m).recalls,1);
 }
 const original=bytes,reload=R.open(storage,PlanetLessons);
 assert(!reload.locked());
 assert.equal(original,bytes);
 for(const m of skills)assert.deepEqual(reload.page(m),db.page(m));
});
