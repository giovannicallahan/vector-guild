/* Independent expectations for the Earth Science project reports. */
'use strict';
const A=require('node:assert/strict'),R=require('../../game/stem/field/records');
require('../../game/stem/worlds/projects');
const numbers=s=>(s.match(/\d+/g)||[]).map(Number);
let checks=0,controls=0,frames=0,cases=0;
function interval(first,last,t){
 const all=[];
 for(let a=-t;a<=t;a++)for(let b=-t;b<=t;b++)all.push(first+a-(last+b));
 return [Math.min(...all),Math.max(...all)];
}
const verify=(forecast,actual)=>forecast.reduce((total,n,k)=>total+(n/4-actual[k]/4)**2/4,0);
const numbersIn=t=>t.match(/-?\d+/g).map(Number);
for(let j=1;j<=4;j++){
 const p=PlanetLessons['U11-P'+String(j).padStart(2,'0')+'-PROJECT'];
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
     const data=numbersIn(s);
     if(j===1){
       const [x,y,m,n,z]=data,[l,r]=interval(x,y,z),[a,b]=interval(m,n,z);
       check(0,x);check(1,m-n);check(2,l);check(3,b);
       check(4,l>b?'West longer':r<a?'East longer':'Order unresolved');check(5,/Erosion or nondeposition/);
     }
     if(j===2){
       const obs=data.slice(0,4),a=data.slice(4,8),b=data.slice(8,12),f=Array(4).fill(data[12]);
       const x=verify(a,obs),y=verify(b,obs);
       check(0,a[0]);check(1,(a[0]-obs[0])**2);check(2,64*x);
       const alt=obs.slice();alt[0]=alt[0]?0:4;
       check(3,verify(a,alt)*64);check(4,verify(f,obs)*64);check(5,x===y?'Equal error':x<y?'System A':'System B');
     }
     if(j===3){
       const [u,l,n]=data,c=[u,...Array(n).fill(l)].reduce((a,b)=>a+b);
       check(0,u);check(1,c-u);check(2,c);check(3,c+l);check(4,2);
       check(5,c>0?'Neither alone fits':c===0?'Redistribution fits':'Net cooling fits');
     }
     if(j===4){
       const [r,a,t]=data,u=(r-10)*t+a,v=(r-11)*t+5;
       check(0,7);check(1,r-10);check(2,u);check(3,v);check(4,u<v?'Meadow':u>v?'Storage':'Equal score');check(5,'Only Meadow');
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
     A.deepEqual(m.ranges,[interval(46,20,v.uncertainty+1),interval([40,43,34][v.region],[22,16,23][v.region],v.uncertainty+1)]);
   }
   if(j===2){
     const y=[[4,0,4,0],[0,4,4,4],[0,0,0,4]][v.season];
     A.deepEqual(m.obs,y);A.equal(verify(m.row,y),Number(data.rows[3][1]));
     A.equal(m.nums[2],64*verify(Array(4).fill(v.normal+1),y));
     A.deepEqual(m.nums.slice(0,2),[[7,10],[15,4],[7,0+1+1+9]][v.season]);
   }
   if(j===3){
     const h=[[-2,0,2],[-4,-5,-6],[1,4,7]][v.station][v.depth];
     A.equal(h,m.heat);A.equal(data.rows[3][1],v.show?String(h):'Unknown');
   }
   if(j===4){
     const remainders=[[2,5],[2,1],[6,5]][v.storm];
     A.deepEqual(m.runoff,remainders);
     A.deepEqual(m.allowed,[true,Boolean(v.budget)]);
     A.deepEqual(m.score,remainders.map((r,i)=>r*(v.priority+1)+(i?2:5)));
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
