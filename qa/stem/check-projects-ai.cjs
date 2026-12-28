/* Independent expectations for the AI project reports. */
'use strict';
const A=require('node:assert/strict'),R=require('../../game/stem/field/records');
require('../../game/stem/worlds/projects');
const numbers=s=>(s.match(/\d+/g)||[]).map(Number);
let checks=0,controls=0,frames=0,cases=0;

function planning(a,c,b,d,h,k){
 const todo=[[0,a+h],[1,b+k]];
 while(true){
   todo.sort(([u,s],[v,t])=>s-t||(v>=2)-(u>=2)||u-v);
   const [action,t]=todo.shift();
   if(action>=2)return {cost:t,pops:4-todo.filter(([kind])=>kind<2).length};
   todo.push([action+2,action?b+d:a+c]);
 }
}
const avg=v=>v.reduce((a,b)=>a+b,0)/v.length;
const row=(x,y)=>x.map((n,j)=>Math.abs(n-y[j]));
const ppm=s=>s.split(', ').map(Number);
const snapshots=[[[10,13,8,11],[10,16,9,7],[7,12,12,11]],[[8,10,10,13],[8,13,11,9],[5,9,14,13]]];
for(let j=1;j<=6;j++){
 const p=PlanetLessons['U07-P'+String(j).padStart(2,'0')+'-PROJECT'];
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
       const [a,c,b,d,h,k]=numbers(s),goal=Math.min(a+c,b+d);
       const {cost}=planning(a,c,b,d,h,k);
       check(0,goal);check(1,b+k);check(2,cost);check(3,cost-goal);
       check(4,planning(a,c,b,d,0,0).pops);check(5,k>d?'Only B':'Neither');
     }
     if(j===2){
       const [n,r,fp,fn,fp2,fn2,w,t]=numbers(s),x=fp+fn*w,y=fp2+fn2*w;
       check(0,r-fn);check(1,n-r-fp2);check(2,x);check(3,y);
       check(4,x<=t&&x<=y?'Simple rule':y<=t?'Glare tree':'Reject both');check(5,/^Give both/);
     }
     if(j===3){
       const k=+s.match(/Target is (\d+)/)[1],start=+s.match(/Start at (\d+)/)[1];
       const [,x,y]=s.match(/125 are ([\d.]+) and ([\d.]+)\. Subtract/).map(Number);
       const price=+s.match(/Subtract rate (\d+)/)[1];
       const g=4*(y-x),w=start-price*g;
       A.equal(g,(start-k)/2);
       check(0,2);check(1,(start-k)/2);check(2,g);check(3,w);check(4,w>=k/2?4:2);
       check(5,w>=k/2?'More correct':'Fewer correct');
     }
     if(j===4){
       const [r,a,b]=[...s.matchAll(/\[([\d, ]+)\]/g)].map(v=>ppm(v[1]));
       const x=row(a,r),y=row(b,r),m=Math.max(...y);
       check(0,x.filter(Boolean).length);check(1,avg(x));check(2,Math.max(...x));
       check(3,y.filter(n=>n>2).length);check(4,m);check(5,m>2?/^At least/:/^All four/);
     }
     if(j===5){
       const [n,has,found,other,lucky,removed]=numbers(s);
       A.equal(n,has+other);check(0,has-found);check(1,n-(has-found));check(2,other);
       check(3,lucky);check(4,adv?found-removed:has);check(5,/^Report supported/);
     }
     if(j===6){
       const [n,k,r,g]=numbers(s),points=r*g,success=n-k;
       const scores=Array.from({length:n},(_,t)=>Math.max(t<k?0:8,points));
       check(0,success);check(1,points);check(2,8*success);check(3,points>8?0:success);
       check(4,scores.reduce((a,b)=>a+b));check(5,points>8?/^The fixed/:/^Both/);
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
     const charge=[1,4,8][v.scan],h=[0,4,4][v.rule],k=[0,1,9][v.rule];
     const r=planning(1,5,3,charge,h,k);
     A.equal(r.cost,m.cost);A.equal(r.pops,m.pops);A.equal(m.optimal,Math.min(6,3+charge));
     if(v.rule<2)A.equal(m.optimal,m.cost);
   }
   if(j===2){
     const [fp,fn]=[[[1,1],[0,0]],[[0,0],[1,3]]][v.station][v.tree];
     A.deepEqual([m.fp,m.fn,m.cost],[fp,fn,fp+fn*[1,2,4][v.penalty]]);
   }
   if(j===3){
     const initial=[0,-1,2][v.init],x=1+(initial-1)*(1-[.5,1,2][v.eta])**v.updates;
     A.equal(m.w,x);A.equal(m.g,(initial-1)/2);A.equal(m.check,m.g);
     A.equal(m.loss,(x-1)**2/4);A.equal(m.correct,x>=.5?4:2);
   }
   if(j===4){
     const orig=v.scene?[8,9,11,13]:[10,12,9,11];
     const smooth=[[[11,13,7,11],[11,13,8,10],[10,12,9,11]],[[8,9,10,14],[8,9,11,13],[7,8,12,14]]];
     const values=(v.filter?smooth:snapshots)[v.scene][v.light];
     A.deepEqual(m.measured,values);A.equal(m.mean,avg(row(orig,values)));
     A.equal(m.worst,Math.max(...row(orig,values)));
   }
   if(j===5){
     const record=[1,3,4,-1,2][v.target],ok=record>0&&record!==v.hidden;
     const first=ok?record:v.hidden===1?2:1;
     A.equal(m.supported,ok);A.equal(m.row.j+1,first);
     A.equal(m.answer,ok||!v.strict?['Mars','Mars','Jupiter','Neptune'][first-1]:'Abstain');
   }
   if(j===6){
     const blocks=[2,4,1][v.seed],direct=6-blocks;
     const n=v.trained&&v.price>=3?0:direct;
     A.equal(m.done,n);
     A.equal(m.score,n*8+(v.trained?(6-n)*3*v.price:0));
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
