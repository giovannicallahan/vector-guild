'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/projects.js');
const projects=[5,6,7].map(i=>PlanetLessons['U01-P0'+i+'-PROJECT']);
const numbers=s=>[...s.matchAll(/\d+(?:\.\d+)?/g)].map(m=>+m[0]);
const key=q=>q.options?q.options[q.answer]:q.number;
const close=(x,y,tol=1e-8)=>assert(Math.abs(x-y)<=tol,String(x)+' vs '+y);
const signal=(t,cycles,duration,base,amp)=>base+amp*Math.cos((t/duration)*cycles*2*Math.PI);
function sums(g,n){
  let lo=0,hi=0;
  for(let i=1;i<=n;i++){
    lo+=g*(i-1)*16/n**2;
    hi+=g*i*16/n**2;
  }
  const integral=4*(g*2);
  assert(lo<integral&&integral<hi);
  return {lo,hi,integral};
}
// Build separate row and column factors, then compare each reconstructed pixel.
function image(n,features,retained){
  const vec=(i,w)=>Array.from({length:n},(_,k)=>Number(i<=k&&k<i+w));
  const layers=features.map(([offset,width,brightness])=>{
    const u=vec(offset,width),v=u.map(x=>x*brightness);
    return u.flatMap(x=>v.map(y=>x*y));
  });
  const source=layers.reduce((a,b)=>a.map((v,j)=>v+b[j]));
  const copy=retained.map(j=>layers[j]).reduce((a,b)=>a.map((v,j)=>v+b[j]));
  return source.reduce((s,x,j)=>s+(x-copy[j])**2,0);
}
test('Every workshop setting supports the quantities on screen',()=>{
 let count=0;
 for(const [i,m] of projects.entries()){
   const all=m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,n)=>({...v,[c.id]:n}))),[{}]);
   for(const v of all){
     const data=m.experiment(v),r=data.rows.map(p=>p[1]);
     const svg=m.draw({mode:'experiment',values:v,data,time:16,motion:false});
     assert.doesNotMatch(svg,/undefined|NaN|Infinity/);
     if(i===0){
       const amp=+m.controls[2].options[v.amp],t=v.delay/2,dt=parseFloat(m.controls[1].options[v.step]);
       const slow=x=>signal(x,1,4,5,amp),fast=x=>signal(x,5,4,5,amp);
       close(parseFloat(r[0]),slow(t),.000501);close(parseFloat(r[1]),fast(t),.000501);
       assert.equal(r[2]==='Yes',Number.isInteger(t/dt));
       const equal=Array.from({length:1+4/dt},(_,j)=>j*dt).every(x=>Math.abs(slow(x)-fast(x))<1e-8);
       assert.equal(r[3]==='Yes',equal);
     }else if(i===1){
       const {x,y}=v,g=11+6*x+4*y-x*x-y*y,n=+m.controls[2].options[v.slices];
       const {lo,hi,integral}=sums(g,n);
       assert.deepEqual(r.map(x=>parseFloat(x)),[g,4*g,4/n,lo,integral,hi,hi-lo]);
     }else{
       const n=parseInt(m.controls[2].options[v.size]),k=v.rank+1,low=+m.controls[1].options[v.faint];
       const err=image(n,[[0,2,9],[3,2,6],[6,2,low]],Array.from({length:k},(_,j)=>j));
       const raw=n*n,used=2*n*k;
       assert.deepEqual(r.slice(0,5).map(x=>parseFloat(x)),[raw,k,used,raw-used,err]);
       close(Number(r[5]),Math.sqrt(err),.000501);
     }
     count++;
   }
 }
 assert.equal(count,135+144+27);
});
test('Every criterion is present and independently recomputed in 600 field reports',()=>{
 for(const [j,m] of projects.entries())for(const stage of ['transfer','advanced'])for(let i=0;i<100;i++){
   const {scene,questions}=m[stage](i),keys=questions.map(key);
   assert.equal(keys.length,6);
   questions.forEach((q,index)=>{
     assert(q.ask.startsWith(m.rubric[index]+' · '));
     assert(q.why&&q.clue);
     if(q.options)assert.equal(new Set(q.options).size,3);
     assert(R.grade(q,q.options?q.answer:String(q.number)));
   });
   if(j===0){
     const [period,slow,fast,step,peak,trough]=numbers(scene),a=(peak-trough)/2,b=peak-a;
     const same=t=>Math.abs(signal(t,slow,period,b,a)-signal(t,fast,period,b,a))<1e-7;
     assert.equal(keys[0],'Midline and amplitude');
     assert.deepEqual(keys.slice(1,3),[b,a]);
     const values=[];
     for(let t=0;t<=period;t+=step){assert(same(t));values.push(signal(t,slow,period,b,a))}
     close(Math.max(...values),peak);close(Math.min(...values),trough);
     const t=numbers(questions[3].ask)[0];
     assert.equal(keys[3].includes('same value'),same(t));
     assert.equal(keys[4],(fast-slow)*step/period);
     assert(!same(numbers(keys[5])[0]));
   }else if(j===1){
     const [lo,hi,max,cx,cy,start,end,n]=numbers(scene);
     assert.deepEqual([start,end],[0,4]);
     // A strictly concave quadratic on a box achieves its maximum at the
     // stationary point or a face-restricted stationary point or corner.
     const points=[];
     for(const x of [lo,hi,cx])for(const y of [lo,hi,cy]){
       if(Math.min(x,y)<lo||Math.max(x,y)>hi)continue;
       points.push({x,y,g:max-(x-cx)**2-(y-cy)**2});
     }
     const {x,y,g}=points.sort((a,b)=>b.g-a.g)[0],v=sums(g,n);
     assert.deepEqual(keys.slice(0,4),[x,y,v.integral,v.hi-v.lo]);
     assert.match(keys[4],/same positive step/);
     assert.equal(keys[5].includes('unreachable'),x!==cx||y!==cy);
   }else{
     const [n,width,solo,side,height,faint]=numbers(scene);
     assert.equal(n,width);assert.equal(side,height);
     const layers=[[0,1,solo],[n-side,side,faint]];
     const soloLoss=image(n,layers,[0]),blockLoss=image(n,layers,[1]);
     assert.notEqual(soloLoss,blockLoss);
     assert.match(keys[0],/squared values lost/);
     assert.deepEqual(keys.slice(1,4),[n+width,soloLoss<blockLoss?solo:faint,Math.min(soloLoss,blockLoss)]);
     assert.match(keys[4],/pixel by pixel/);
     assert.match(keys[5],/encoding overhead/);
   }
 }
});
test('Three project journals pass guidance, aided retry, independent transfer and critique',()=>{
 const raw={value:null,getItem(){return this.value},setItem(_,s){this.value=s}};
 const db=R.open(raw,PlanetLessons);
 const expected=[[4,'At each such time their phases differ by whole turns.'],[160,'The strips approximate the same fixed rate function.'],[40,36]];
 for(const [i,m] of projects.entries()){
   assert.deepEqual(m.guide.map(key),expected[i]);
   const send=e=>assert(db.act(m,e),m.id+JSON.stringify(e));
   const check=()=>send({type:'check',answers:R.task(m,db.page(m)).questions.map(q=>q.options?q.answer:String(q.number))});
   send({type:'predict',idea:0,reason:1,confidence:2});
   for(const t of m.trials)for(const [id,value] of Object.entries(t.values))if(db.page(m).values[id]!==value)send({type:'set',id,value});
   assert(R.ready(m,db.page(m)));send({type:'guide'});check();send({type:'next'});
   send({type:'hint'});check();assert(!db.page(m).mastered);send({type:'next'});check();
   assert(db.page(m).mastered);send({type:'practice'});check();
   assert.equal(db.page(m).recalls,1);
 }
 const bytes=raw.value,after=R.open(raw,PlanetLessons);
 assert.equal(raw.value,bytes);assert(!after.locked());
 for(const m of projects)assert.deepEqual(after.page(m),db.page(m));
});
