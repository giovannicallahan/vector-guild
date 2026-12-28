/* The simulator is the subject under test. The checks below use only the
   visible question data, independent control mappings and the public grader. */
'use strict';
const A=require('node:assert/strict'),R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/projects.js');
const missions=[4,5,6].map(k=>PlanetLessons['U03-P0'+k+'-PROJECT']);
const numbers=t=>Array.from(t.matchAll(/[-+]?\d+(?:\.\d+)?/g),m=>Number(m[0]));
const close=(a,b)=>A.ok(Math.abs(a-b)<1e-7,a+' vs '+b);
const tally=(x,y)=>x===0&&y===0?/^Both stores stay/:x===0?/^Only material/:y===0?/^Only stored energy/:/^Both stores change/;
let reports=0,settings=0,frames=0;
for(const [j,m] of missions.entries()){
 const samples=new Set();
 for(const kind of ['transfer','advanced']){
   const end=new Set();
   for(let i=0;i<256;i++){
     const {scene,questions:q}=m[kind](i),adv=kind==='advanced',v=numbers(scene);
     A.equal(q.length,6);A.ok(!samples.has(scene),scene);samples.add(scene);
     const check=(n,expect)=>{
       const row=q[n];
       if(expect instanceof RegExp){
         A.equal(row.options.filter(x=>expect.test(x)).length,1,row.ask);
         const choice=row.options.findIndex(x=>expect.test(x));
         A.equal(R.grade(row,choice),true,scene+' '+row.ask);
       }else{
         A.equal(R.grade(row,String(expect)),true,scene+' '+row.ask+' '+expect);
         A.equal(R.grade(row,String(expect+1)),false);
       }
     };
     if(j===0){
       const [a,b,c,d,e,f,r,s,t,u,w,k,cap]=v;
       A.equal(s-r,t-s);A.equal(cap,3);
       const diff=[d-a,e-b,f-c];
       const variance=(u*u+w*w)/k;
       check(0,/^Pair each/);check(1,/^Add independent variances/);
       check(2,Math.sqrt(variance)/(adv?2:1));
       check(3,new Set(diff).size===1?/^A constant/:/^A change/);
       check(4,/^Masked identifiers/);
       check(5,diff.some(x=>x< -cap||x>cap)?/^Fail/:/^Pass/);
     }else if(j===1){
       const [lo,hi,g,observed,error]=v;
       const ideal=(lo+hi)/2,active=.5*g*lo+.5*g*hi;
       const yes=x=>x>=observed-error&&x<=observed+error;
       check(0,/^At the interior/);check(1,/^Weight each/);
       check(2,adv?observed-ideal:active);
       check(3,active>ideal?/^Above/:/^Below/);check(4,/^Independent pressures/);
       check(5,yes(active)?yes(ideal)?/^Both\./:/^Activity model only/:yes(ideal)?/^Ideal only/:/^Neither\./);
     }else{
       const [a,b,c,d,work,heat]=v;
       const mass=a-b,energy=c-(d+work+heat);
       check(0,/^Which inventories/);check(1,/^Subtract all/);check(2,adv?energy:mass);
       check(3,/^A temporary/);check(4,/^Use the same/);check(5,tally(mass,energy));
     }
     end.add(q[5].options[q[5].answer]);reports++;
   }
   A.equal(end.size,j===0?2:4);
 }
 const combinations=m.controls.reduce((u,c)=>u.flatMap(ok=>c.options.map((s,i)=>({...ok,[c.id]:i}))),[{}]);
 for(const options of combinations){
   const data=m.experiment(options),z=data.model;
   if(j===0){
     const {a,b,runs}=options;
     const diff=[20,40,60,80,100].map(t=>(b===2?Math.min(t,74):b===1?t*6/5:t+6)-(t+a*3));
     A.deepEqual(z.gap,diff);
     close(z.bias,diff.reduce((s,v)=>s+v)/diff.length);close(z.u,5/(2**runs));
   }else if(j===1){
     const {liquid,interaction,context}=options;
     const x=liquid*.1,r=[1,1.25,.8][interaction];
     const partial=(xx,pressure)=>pressure*xx*r**(4*(1-xx)**2);
     const pa=partial(x,60),pb=partial(1-x,100);
     close(z.P,pa+pb);close(z.vap,pa/(pa+pb));
     close(z.mid,80*r);close(z.ideal,100-40*x);
     A.equal(z.pass,Math.abs(80*r-[80,100,64,90][context])<=[3,3,3,11][context]);
   }else{
     const {flow,energy,heat}=options;
     close(z.matter,2*(flow-1));close(z.stored,4*(energy-heat));
     A.match(m.art(z,3,1,true),new RegExp(tally(z.matter,z.stored).source.slice(1)));
   }
   A.ok(data.ready);
   const d=m.draw({mode:'experiment',time:16,values:options,data,motion:true});
   A.doesNotMatch(d,/NaN|Infinity|undefined/);
   settings++;
 }
 for(let t=0;t<=16;t+=.25){
   const frame=m.draw({mode:'intro',time:t,values:{},motion:true});
   A.doesNotMatch(frame,/NaN|Infinity|undefined/);frames++;
 }
}
console.log('PASS',reports,'reports and defenses,',settings,'settings and',frames,'schematic frames');
