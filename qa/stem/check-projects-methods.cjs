/* Derive answers from displayed project briefs, without access to the private
   factories. The dish oracle enumerates all subsets. The root check uses
   bracket lengths and a tangent construction on the two term polynomial. */
'use strict';
const assert=require('node:assert/strict');
require('../../game/stem/worlds/projects.js');
const [swing,dish,limit,solver]=['08','09','10','11'].map(k=>PlanetLessons['U01-P'+k+'-PROJECT']);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} and ${b} differ`);
function optimal(jobs){
 let count=0,priority=0;
 for(let mask=1;mask<2**jobs.length;mask++){
   const list=jobs.filter((v,i)=>mask>>i&1).sort((a,b)=>a.a-b.a);
   if(list.some((r,i)=>i&&r.a<list[i-1].b))continue;
   count=Math.max(count,list.length);
   priority=Math.max(priority,list.reduce((s,x)=>s+x.w,0));
 }
 return {count,priority};
}
const cases=[
 [swing,(scene,check,k,adv)=>{
   const [,init,mid,h,validation,t,n]=scene.match(/readings are (\d+) mm at zero and (\d+) mm at (\d+) s\. Reserve (\d+) mm at (\d+) s.+at (\d+) step/).map(Number);
   const rate=-Math.log(mid/init)/h,obs=validation-init*Math.exp(-rate*t);
   assert.equal(k(0),'Fit k = ln(2) / '+h+' per second');
   close(+k(1),1-.693*h/(h*n));close(k(2),obs);
   check(3,adv?/independent measurements/:/Euler versus/);
   check(4,/Double the number/);check(5,/size and sign/);assert.ok(!k(5).includes('mm'));
 }],
 [dish,(scene,check,k,adv)=>{
   const p=Number(scene.match(/G earns (\d+)/)[1]);
   const jobs=[...scene.matchAll(/([A-G]) \[(\d+), (\d+)\)/g)].map(([,id,a,b])=>({id,a:+a,b:+b,w:id==='G'?p:1}));
   assert.equal(jobs.length,7);
   const {count,priority}=optimal(jobs);
   check(0,/at least/);check(1,adv?/Compare G/:/Take A/);
   if(!adv)assert.equal(+k(1).match(/\d+/)[0],Math.min(...jobs.map(x=>x.b)));
   assert.equal(k(2),adv?priority:count);
   check(3,adv?/decrease the score/:/ends no later/);check(4,/O\(n log n\)/);
   check(5,adv?p>count?/Reserve G/:/short group/:/instant handoff/);
 }],
 [limit,(scene,check,k,adv)=>{
   const a=+scene.match(/(\d+)\/n/)[1],eps=+scene.match(/ε = (\d+)/)[1];
   let n=1;while(a/n>=eps)n++;
   check(0,/every|any ε/);check(1,/≤/);assert.equal(k(2),n);
   check(3,scene.includes(' + n.')?/without an upper bound/:/subsequences/);
   check(4,/preceding index fails/);assert.doesNotMatch(k(4),/\d/);check(5,adv?/shrinking error/:/increases and is bounded/);
 }],
 [solver,(scene,check,k,adv)=>{
   const end=+scene.match(/\[0, (\d+)\]/)[1],y=+scene.match(/y = (\d+)/)[1],tests=+scene.match(/uses (\d+) midpoint/)[1];
   const brighter=+scene.match(/brighter reference x = (\d+)/)[1];assert.ok(brighter<=end);assert.equal(brighter,10*Math.sqrt(y));
   let span=end;for(let i=0;i<tests;i++)span/=2;
   check(0,/distance/);
   const calls=k(1).match(/\d+/g).map(Number);
   assert.deepEqual(calls,[2+tests,Math.floor((2+tests)/2)]);
   close(k(2),span/2);assert.equal(+k(3).match(/1\/(\d+)/)[1],2*Math.sqrt(y));
   check(4,adv?/Zero derivative/:/Starts/);const goal=+scene.match(/Target absolute error ≤ ([\d.]+)\./)[1];assert.notEqual(goal,k(2));check(5,goal>=span/2?/certifies the target/:/insufficient/);
 }]
];
let experiments=0;
for(const [m,prove] of cases){
 const scenes=new Set();
 for(const adv of [false,true])for(let i=0;i<250;i++){
   const {scene,questions:q}=m[adv?'advanced':'transfer'](i);
   const k=j=>q[j].options?q[j].options[q[j].answer]:q[j].number;
   assert.equal(q.length,6);assert.ok(!scenes.has(scene));scenes.add(scene);
   for(const a of q)if(a.options)assert.equal(new Set(a.options).size,3);
   prove(scene,(n,r)=>assert.match(k(n),r,scene+' '+k(n)),k,adv);
 }
 const visit=(j,v)=>{
   const c=m.controls[j];
   if(c){c.options.forEach((_,i)=>visit(j+1,{...v,[c.id]:i}));return}
   const data=m.experiment(v),z=data.model;experiments++;
   assert.doesNotMatch(m.draw({mode:'experiment',data,values:v}),/NaN|undefined|Infinity/);
   if(m===swing){
     close(z.exact,24*2**(-4/z.h));let x=24;
     for(let k=0;k<z.n*2;k++)x+=(-Math.LN2*x/z.h)*(2/z.n);
     close(z.est,x);assert.equal(data.ready,z.h===2);
   }else if(m===dish){
     const {count,priority}=optimal(z.jobs);
     assert.equal(z.best,count);assert.equal(priority,Math.max(count,z.points));
     const subset=optimal(z.plan);
     assert.equal(subset.count,z.plan.length);
     if(v.policy===0)assert.equal(subset.count,count);
   }else if(m===limit){
     const ok=z.rule<2&&z.N*z.eps>6;assert.equal(z.ok,ok);
     for(let k=z.N;k<=18;k++)if(ok)assert.ok(Math.abs(z.points[k-1])<z.eps);
   }else{
     close(z.root**2,z.y);assert.ok(z.a<=z.root&&z.root<=z.b);
     assert.equal(z.B.length,2*z.m-1);assert.ok(z.b-z.a<=2**(-2*z.m+2));
     let x=1;
     if(z.zero)assert.deepEqual(z.N,[0]);
     else for(let k=1;k<=z.m;k++){x-=(x*x-z.y)/(2*x);close(z.N[k],x)}
   }
 };
 visit(0,{});
}
assert.equal(experiments,339);
console.log('PASS',experiments,'settings, 2,000 distinct reports and defenses, 12,000 rubric answers');
