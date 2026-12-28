/* Independent expectations for the Astronomy project reports. */
'use strict';
const A=require('node:assert/strict'),R=require('../../game/stem/field/records');
require('../../game/stem/worlds/projects');
const numbers=s=>(s.match(/\d+/g)||[]).map(Number);
let checks=0,controls=0,frames=0,cases=0;
function offsets(n,m,d,e,c){
 const a=[],b=[];
 for(const k of [0,d])for(const j of [0,e])for(const shift of [-c,c]){
   a.push(n+shift-k-j);b.push(m+shift+k+j);
 }
 return [a,b].map(r=>[Math.min(...r),Math.max(...r)]);
}
const indices=(l,r,w)=>Array.from({length:60},(_,n)=>n).filter(n=>Math.abs(4*n-l)<=4*w&&Math.abs(n-r)<=w);
const choose=(a,b,key)=>a===b?key[2]:a<b?key[0]:key[1];
for(let j=1;j<=4;j++){
 const p=PlanetLessons['U09-P'+String(j).padStart(2,'0')+'-PROJECT'];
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
       const [a,b,,k]=numbers(s);
       check(0,a+b);check(1,k);check(2,a*k);check(3,2*k*a-k*a);check(4,a*k/(k/2));
       check(5,choose(2*b,a*k,['Small planets','Large planets','Same estimate']));
     }
     if(j===2){
       const [a,b,d,e,c]=numbers(s),[[l,h],[u,v]]=offsets(a,b,d,e,c);
       check(0,a-b);check(1,d+e);check(2,l);check(3,v);check(4,h-u);
       check(5,l>v?'A older':u>h?'B older':'Strict order is unresolved');
     }
     if(j===3){
       const [inner,y,x,z,obs,mult]=numbers(s);
       const a=Math.abs(inner/4-y)+Math.abs(x-obs)*mult,b=Math.abs(inner-y)+Math.abs(z-obs)*mult;
       check(0,inner);check(1,inner/4);check(2,Math.abs(inner-y));check(3,Math.abs(x-obs));check(4,b);
       check(5,choose(a,b,['Compact','Extended','Equal loss']));
     }
     if(j===4){
       const [l,r,w]=numbers(s),n=indices(l+(s.includes('decreases')?-8:8),r,w).length;
       check(0,r);check(1,l/4);check(2,indices(l,r,w).length);check(3,Math.abs(l/4-r));check(4,n);
       check(5,n===0?'No common scale':n===1?'One common scale':'Several common scales');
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
     const actual=[[80,40],[60,60],[40,80]][v.epoch],expected=[...actual];
     if(v.survey===2)expected[0]=null;
     const observed=[actual[0]*[.1,.2,0][v.survey],actual[1]/2];
     A.deepEqual(m.estimate,expected);A.deepEqual(m.seen,observed);A.deepEqual(m.shown,v.view?expected:observed);
   }
   if(j===2){
     const ages=offsets(...[[26,16],[18,19],[32,15]][v.field],v.distance,v.dust,v.mix);
     A.deepEqual(m.bands,ages);
     const [[al,ah],[bl,bh]]=ages;
     A.equal(data.rows[3][1],al>bh?'A older':bl>ah?'B older':'Unresolved');
   }
   if(j===3){
     const d=[[0,12],[12,0],[6,6]][v.curve],f=[[0,84],[84,0],[42,42]][v.aperture];
     A.deepEqual(m.local,d);A.deepEqual(m.outer,f);A.deepEqual(m.loss,d.map((n,k)=>n+v.weight*f[k]));
   }
   if(j===4){
     const hits=indices([48,56,64,72,80][v.cal],[12,16,20][v.set],1+v.pad);
     A.equal(m.total,hits.length);A.equal(data.rows[2][1],hits.length?hits[0]+' to '+hits.at(-1):'None');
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
