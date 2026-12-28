/* Independent expectations for the Neuroscience project reports. */
'use strict';
const A=require('node:assert/strict'),R=require('../../game/stem/field/records');
require('../../game/stem/worlds/projects');
const numbers=s=>(s.match(/\d+/g)||[]).map(Number);
let checks=0,controls=0,frames=0,cases=0;

function replay(list,mark,adaptive,instant=false){
 const seen=[],event=[],cut=[];let start=0;
 for(let j=0;j<list.length;j++){
   const since=instant?list[j]:list.slice(start,j+1).reduce((a,b)=>a+b);
   const limit=mark+(adaptive&&event.at(-1)===1?2:0);
   seen.push(since);cut.push(limit);event.push(Number(since>=limit));
   if(since>=limit)start=j+1;
 }
 return {seen,event,cut,rest:list.slice(start).reduce((a,b)=>a+b,0)};
}
const diff=(xs,ys)=>xs.reduce((sum,n,j)=>sum+Math.abs(n-ys[j]),0);
const flat=[5,5,5,5],tuned=[[4,5,6,5],[3,5,7,5],[2,5,8,5]];
const verdict=(v,t)=>v>=20&&t>=5?'Spatial pattern':Math.abs(t)<5&&Math.abs(v)<20?'No clear effect':'Mixed pattern';
const collection=[[2,4,8,7],[3,6,6,6],[6,4,5,3]];
for(let j=1;j<=4;j++){
 const p=PlanetLessons['U08-P'+String(j).padStart(2,'0')+'-PROJECT'];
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
     if(j===1){
       const [n,t,other,a,b,w]=numbers(s);
       const cell=n=>Math.trunc(n/w);
       check(0,n);check(1,s.includes('left visual')?'Right':'Left');check(2,n+t-other);
       check(3,cell(a));check(4,cell(b));check(5,cell(a)===cell(b)?/^One unresolved/:/^Separate/);
     }
     if(j===2){
       const v=numbers(s),a=v.slice(0,6),h=v[6],b=replay(a,h,adv);
       const instant=a.map(x=>Number(x>=h));
       check(0,a[0]+a[1]);check(1,1+b.event.indexOf(1));check(2,b.event.filter(Boolean).length);
       check(3,diff(b.event,instant));check(4,b.rest);check(5,/^Agreement/);
     }
     if(j===3){
       const [a,b,c,d,motor]=numbers(s);
       check(0,b-a);check(1,b-motor);check(2,b-a-motor);check(3,c-d);
       check(4,verdict(b-a-motor,c-d));check(5,/^Replicate/);
     }
     if(j===4){
       const [r,b,p]=[...s.matchAll(/\[([\d, ]+)\]/g)].map(v=>numbers(v[1]));
       const first=diff(flat,r)-diff(p,r),last=diff(flat,b)-diff(p,b);
       check(0,p[2]);check(1,diff(flat,r));check(2,diff(p,r));check(3,last);
       check(4,Math.abs(first-last));check(5,first+last<0?'Flat':first+last===0?'Equal error':'Tuned');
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
   if(j===1){
     const eyeTable=[['Nasal',1],['Temporal',1],['Temporal',0],['Nasal',0]];
     A.deepEqual([m.retina,m.side],eyeTable[v.field*2+v.eye]);
     A.equal(data.rows[3][1],v.branch?'SC':'LGN → cortex');
     A.equal(data.rows[4][1],v.scale?'One shared cell':'Two sites');
   }
   if(j===2){
     const a=replay(m.input,4+v.level,v.method===2,v.method===0);
     A.deepEqual([m.signal,m.cutoffs,m.events],[a.seen,a.cut,a.event]);
     A.deepEqual(m.target,replay(m.input,4,true).event);
   }
   if(j===3){
     const ms=[44,32,-1,36][v.data],pts=[13,0,-2,-13][v.data];
     A.equal(m.gap,ms+(v.balance?0:32));A.equal(m.acc,pts);
     A.equal(data.rows.at(-1)[1],v.read!==2?'Show both':!v.balance?'Confounded':verdict(ms,pts));
   }
   if(j===4){
     const a=v.display?tuned[v.amplitude]:flat;
     A.deepEqual(m.predicted,a);A.equal(m.total,diff(a,collection[v.block]));
     A.deepEqual(m.all,collection.map(r=>diff(flat,r)-diff(tuned[v.amplitude],r)));
   }
   A.ok(data.ready);
   A.doesNotMatch(p.draw({mode:'experiment',values:v,data,time:16,motion:true}),/undefined|NaN|Infinity/);controls++;
 };
 make({},0);
 for(let t=0;t<=16;t+=.25){
   A.doesNotMatch(p.draw({mode:'intro',values:{},time:t,motion:true}),/undefined|NaN|Infinity/);frames++;
 }
}
console.log('PASS',checks,'research answers,',controls,'settings,',frames,'frames');
