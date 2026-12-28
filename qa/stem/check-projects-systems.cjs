/* Independent answers for the last four Computing institutes.
   Run with node qa/stem/check-projects-systems.cjs. */
'use strict';
const A=require('node:assert/strict'),R=require('../../game/stem/field/records');
require('../../game/stem/worlds/projects');
const numbers=s=>(s.match(/\d+/g)||[]).map(Number);
let checks=0,controls=0,frames=0,cases=0;
// Direct position recurrence eliminates all velocities after the first step.
function solve(e,n){
 const h=Math.PI/n;
 let ax=1-e,ay=0,x=ax-h*h/(2*ax*ax),y=h*Math.sqrt((1+e)/(1-e));
 for(let k=1;k<n;k++){
   const f=2-h*h/Math.pow(x*x+y*y,1.5);
   [ax,ay,x,y]=[x,y,x*f-ax,y*f-ay];
 }
 return {x,y,miss:Math.hypot(x+1+e,y)};
}
const scans={47:[1,3],23:[2,3],11:[3,3],65:[4,2],18:[5,2],39:[6,1],80:[7,3],26:[7,3]};
// All admissible paths, including empty, for the printed times. D and E conflict.
const paths=['','A','B','C','D','E','AC','AD','AE','BD','BE','CE','ACE'];
const score=(v,n=5)=>{
 const ok=paths.filter(s=>Array.from(s).every(c=>'ABCDE'.indexOf(c)<n));
 const sum=s=>Array.from(s).reduce((a,c)=>a+v['ABCDE'.indexOf(c)],0);
 return {max:Math.max(...ok.map(sum)),size:ok.length,sum,ok};
};
for(let j=7;j<=10;j++){
 const p=PlanetLessons['U06-P'+String(j).padStart(2,'0')+'-PROJECT'];
 for(const phase of ['transfer','advanced']){
   const scenes=new Set(),keys=new Set();let before='';
   const adv=phase==='advanced';
   for(let i=0;i<256;i++){
     const {scene,questions:q}=p[phase](i),s=scene;
     A.ok(!scenes.has(s),s);scenes.add(s);A.equal(q.length,6);
     const values=[];
     function check(id,answer){
       const item=q[id];
       if(typeof answer==='number'){
         A.equal(R.grade(item,String(answer)),true,s+' '+item.ask+' expected '+answer);
         A.equal(R.grade(item,String(answer+1)),false);
         A.equal(R.grade(item,''),null);values.push(answer);
       }else{
         const accepted=item.options.filter(t=>typeof answer==='string'?answer===t:answer.test(t));
         A.equal(accepted.length,1,s+' '+item.ask+' expected '+answer);
         for(const [k,t] of item.options.entries())A.equal(R.grade(item,k),t===accepted[0],s+' '+item.ask);
         values.push(accepted[0]);
       }
       checks++;
     }
     if(j===7){
       const [sites,idle,e,w]=numbers(s),lost=s.includes('observed sites only')?idle:0;
       const obs=Array.from({length:sites-idle},(_,k)=>k>1?1:k===1?w:e).reduce((a,n)=>a+n);
       const missing=s.includes('Lose the East'),dangling=missing?e:0;
       const wrong=dangling+(s.includes('Exchange two')?2:s.includes('Point one')?1:0);
       check(0,obs);check(1,lost+Number(missing));check(2,dangling);check(3,wrong);check(4,obs-wrong);
       check(5,wrong?/^Hold for a log/:lost?/^Hold for a site/:/^Accept this/);
     }
     if(j===8){
       const [n,key,f,last]=numbers(s.split('First batch')[1]);
       const [x,y]=scans[key],a=n*x+scans[last][0],d=y*n+f+scans[last][1];
       check(0,x);check(1,y);check(2,n*x);check(3,n*y+f);check(4,d);
       check(5,a===d?'Equal cost':a<d?'Arrival order':'Sorted index');
     }
     if(j===9){
       const a=numbers(s.split('that order are ')[1]),price=a.pop(),first=a[0]+a[2]+a[4];
       check(0,first);check(1,score(a,3).max);check(2,score(a,4).max);check(3,score(a).max-first);
       a[s.includes('only D')?3:4]=price;check(4,score(a).max);check(5,/^Every valid schedule/);
     }
     if(j===10){
       const [ec,,,n,d,,,lo,hi,tol,limit]=numbers(s);
       A.equal(d,n*2);
       A.equal(Math.round(solve(ec/100,n).miss*1e5),lo);
       A.equal(Math.round(solve(ec/100,d).miss*1e5),hi);cases+=2;
       check(0,ec+100);check(1,d+1);check(2,lo-hi);
       check(3,lo<=tol&&n<limit?/coarse/:hi<=tol&&d<limit?/fine/:/^Neither/);
       check(4,adv?d+n+2:d-n);check(5,/^This comparison/);
     }
     const key=JSON.stringify(values);A.notEqual(key,before);keys.add(key);before=key;
   }
   A.ok(keys.size>=60);
 }
 const make=(v,k)=>{
   if(k<p.controls.length){
     const c=p.controls[k];c.options.forEach((_,n)=>make({...v,[c.id]:n},k+1));return;
   }
   const data=p.experiment(v),m=data.model;
   if(j===7){
     const fault=v.repair?0:v.damage;
     A.equal(m.broken,fault===1?2:0);
     A.equal(m.exact,[3,1,2,1,3][fault]);
     A.equal(m.complete,!!v.keep&&[0,4].includes(fault));
     A.deepEqual(m.copied.map(r=>r.id),fault===4?[2,1,0]:[0,1,2]);
   }
   if(j===8){
     const [x,y]=scans[[47,80,39,26][v.target]],n=[1,2,4,8,16][v.batches];
     A.deepEqual([m.a,m.b],[n*x,n*y+v.setup*7]);
   }
   if(j===9){
     const scores=[3,[2,5,9,13][v.long],4,[1,5,10][v.late],3];
     const c=score(scores,1+v.stop);
     A.ok(c.ok.includes(m.path));A.equal(c.max,m.sum);A.equal(c.max,m.best);
     A.equal(c.size,m.valid);A.equal(c.sum(m.path),m.sum);
     A.equal(m.greedy,[3,3,7,7,10][v.stop]);
   }
   if(j===10){
     const n=8*Math.pow(2,v.level),e=[0,.2,.4,.5][v.shape],q=solve(e,n);
     A.ok(Math.abs(m.x-q.x)<1e-11&&Math.abs(m.y-q.y)<1e-11);
     A.ok(Math.abs(q.miss-m.error)<1e-11);
     A.equal(m.cost,n+1);cases++;
   }
   A.ok(data.ready);
   A.doesNotMatch(p.draw({mode:'experiment',values:v,data,time:16,motion:true}),/undefined|NaN|Infinity/);controls++;
 };
 make({},0);
 for(let t=0;t<=16;t+=.25){
   A.doesNotMatch(p.draw({mode:'intro',values:{},time:t,motion:true}),/undefined|NaN|Infinity/);frames++;
 }
}
console.log('PASS',checks,'research answers,',controls,'settings,',frames,'frames and',cases,'independent orbits');
