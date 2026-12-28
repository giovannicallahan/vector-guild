/* Verification against independently reconstructed intervals, projections
   and alternate hypotheses. Does not import any production solver. */
'use strict';
const assert=require('node:assert/strict');
require('../../game/stem/worlds/projects.js');
const [pair,clock,fringe]=[4,5,6].map(i=>PlanetLessons['U02-P0'+i+'-PROJECT']);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} vs ${b}`);
const num=(s,rx)=>Number(s.match(rx)[1]);
function range(upper,lower,b){
  const pairs=[];
  for(const a of [upper+b,Math.max(0,upper-b)])for(const c of [lower+b,Math.max(0,lower-b)]){
    if(a>=c&&a+c>0)pairs.push((a-c)/(a+c));
  }
  if(upper-b<=lower+b)pairs.push(0);
  return [Math.min(...pairs),Math.max(...pairs)];
}
let counter=0,reports=0;
for(const m of [pair,clock,fringe]){
 const cases=new Set();
 for(const stage of ['transfer','advanced'])for(let i=0;i<250;i++){
   const {scene,questions:q}=m[stage](i),adv=stage==='advanced';
   assert.ok(!cases.has(scene),scene);cases.add(scene);
   assert.equal(q.length,6);
   const k=n=>q[n].options?q[n].options[q[n].answer]:q[n].number;
   const match=(j,regex)=>assert.match(k(j),regex,scene+' '+k(j));
   for(const a of q)if(a.options)assert.equal(new Set(a.options).size,3);
   if(m===pair){
     const sep=num(scene,/separation ([\d.]+) arcsec/),signal=num(scene,/signal = (\d+)/);
     const choices=scene.match(/diameter from ([\d.]+), ([\d.]+), ([\d.]+) mm/).slice(1).map(Number);
     const noise=Array.from(scene.matchAll(/noise (\d+)/g),a=>+a[1]);
     const blur=Array.from(scene.matchAll(/seeing ([\d.]+)/g),a=>+a[1]);
     const viable=(d,j)=>d*sep>=126-1e-9&&blur[j]<=sep&&signal*d*d>=5*noise[j]*choices[1]**2;
     const pick=Math.min(...choices.filter(d=>viable(d,0)));
     assert.ok(isFinite(pick));
     match(0,/Minimize/);match(1,/four times/);
     near(k(2),adv?signal*pick*pick/(noise[1]*choices[1]**2):pick);
     match(3,/independently/);match(4,/sampling/);
     match(5,viable(pick,1)?/passes/:blur[1]>sep?/Seeing blocks/:/Noise blocks/);
   }else if(m===clock){
     const q=num(scene,/Radius ([\d.]+) R/),dt=num(scene,/Over (\d+) s/);
     const grav=num(scene,/gain of ([\d.]+) μs/),loss=num(scene,/penalty of ([\d.]+) μs/);
     const obs=num(scene,/ground = ([-\d.]+) ±/),bound=num(scene,/± ([\d.]+) μs/);
     const predicted=dt*7e-10*1e6*(q-1.5)/q;
     near(grav-loss,predicted);near(loss,3.5*dt/1e4/q);
     match(0,/delay removed/);match(1,/gain minus/);
     near(k(2),adv?obs-predicted:predicted);
     const steady=Math.abs(obs)<=bound,rate=Math.abs(obs-predicted)<=bound;
     assert.ok(steady||rate);
     match(3,steady&&rate?/Both predictions/:steady?/Only universal/:/Only the combined/);
     match(4,/calibration/);match(5,steady&&rate?/indistinguishable/:steady?/favors zero/:adv?/separately/:/in this run/);
   }else{
     const [M,l,b]=scene.match(/Counts (\d+) and (\d+).+±(\d+)/).slice(1).map(Number);
     const [lo,hi]=range(M,l,b);
     match(0,/Exposure/);match(1,/amplitudes/);
     near(k(2),adv?hi:1-2*l/(M+l));
     match(3,/together/);match(4,/full phase sweep/);
     const a=lo===0,both=lo<=.6&&hi>=.6;
     match(5,a&&both?/Both remain/:a?/Only the flat/:both?/Only the 0.6/:/Neither/);
   }
   reports++;
 }
 const each=(j,v)=>{
   const c=m.controls[j];if(c){c.options.forEach((o,i)=>each(j+1,{...v,[c.id]:i}));return}
   const data=m.experiment(v),p=data.model;
   const svg=m.draw({mode:'experiment',data,values:v});
   assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
   if(m===pair){
     const resolution=1.22*500e-9*206265*1000/p.D;
     near(p.r,126/p.D);
     assert.ok(Math.abs(resolution/p.r-1)<.002);
     assert.equal(p.pass,resolution<=1.2&&p.seeing<=1.2&&p.counts>=5*p.sigma);
   }else if(m===clock){
     const a=(p.q-1.5)/p.q*p.t*.0007;
     near(p.net,a);
     near(p.result,[0,-.00035*p.t/p.q,.0007*p.t*(p.q-1)/p.q,a][v.model]);
   }else{
     const [lo,hi]=range(p.M,p.m,p.b);
     near(p.lo,lo);near(p.hi,hi);near(p.count,p.m+(p.M-p.m)*Math.cos(p.theta/2)**2);
   }
   counter++;
 };
 each(0,{});
 for(let time=0;time<=16;time+=.25)assert.doesNotMatch(m.draw({time,motion:true}),/NaN|undefined|Infinity/);
}
console.log('PASS',reports,'observatory reports and defenses,',counter,'settings and 195 film frames');
