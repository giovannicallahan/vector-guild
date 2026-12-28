'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/projects.js');
const missions=['01','02','03'].map(n=>PlanetLessons['U03-P'+n+'-PROJECT']);
const [vials,stereo,cubic]=missions;
const key=q=>q.options?q.options[q.answer]:q.number;
const nums=s=>Array.from(s.matchAll(/\d+(?:\.\d+)?/g),m=>+m[0]);
const choices=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<eps,a+' vs '+b);

function project(m,solve){
  let n=0;
  for(const stage of ['transfer','advanced'])for(let i=0;i<180;i++){
    const p=m[stage](i);
    assert.equal(p.questions.length,6);
    for(const q of p.questions)if(q.options)assert.equal(new Set(q.options).size,3);
    solve(p.scene,p.questions.map(key),stage==='advanced');n++;
  }
  assert.equal(n,360);
}
test('Tracer balances, reversed ordering and inclusive hard error bounds',()=>{
 const cases=choices(vials);
 assert.equal(cases.length,24);
 for(const v of cases){
   const {model:m,rows}=vials.experiment(v);
   const [,added,drawn]=vials.controls.map(c=>+c.options[v[c.id]]);
   const finalVolume=100+added-drawn,taken=10*drawn/(v.order?100:100+added);
   close(m.mid.volume,v.order?100-drawn:100+added);close(m.mid.mass,v.order?10-taken:10);
   close(m.removed,taken);close(m.last.mass+taken,10);close(m.last.volume,finalVolume);
   if(finalVolume)close(m.last.level*finalVolume/1000,m.last.mass);
   else assert.equal(rows[3][1],'No liquid');
 }
 const outcomes=new Set();
 project(vials,(s,q,rev)=>{
   const [m,v,w,d,vf,y,e]=nums(s),a=m*vf/(v+w),b=m*(v-d)/v;
   close(v+w-d,vf);close(q[2],rev?m-b:a);
   assert.match(q[0],/dye mass left/);assert.match(q[1],/fraction of current volume/);
   assert.match(q[3],/within or on/);assert.match(q[4],/volume changes.*initial dye.*final reading/);
   const mask=Number(y-e<=a&&a<=y+e)+2*Number(y-e<=b&&b<=y+e);
   assert.equal(q[5],['Neither order.','Only A.','Only B.','Both orders.'][mask]);
   outcomes.add(mask);
 });
 assert.equal(outcomes.size,4);
});
const candidates=['Butan-1-ol','Butan-2-ol','Ethoxyethane'];
test('Oxygen-bound proton count, connectivity, elution order and enantiomer ambiguity',()=>{
 const cases=choices(stereo);
 assert.equal(cases.length,27);
 for(const v of cases){
   const {model:m,rows}=stereo.experiment(v);
   const fraction=parseFloat(stereo.controls[1].options[v.mix]);
   close(m.r,fraction);
   const observed=nums(rows[4][1]);
   if(v.method){
     close(observed[0]+observed[1],100);
     close(observed[v.method===1?0:1],fraction);
   }else assert.deepEqual(observed,[100]);
   assert.equal(nums(rows[2][1])[0],[2,1,4][v.isomer]);
   assert.equal(rows[1][1].startsWith('Broad'),v.isomer!==2);
 }
 const types=new Set();
 project(stereo,(s,q,rev)=>{
   const [area,per,first,second]=nums(s.split('integral')[1]);
   const h=area/per;
   const candidate=({1:'Butan-2-ol',2:'Butan-1-ol',4:'Ethoxyethane'})[h];
   assert(candidate);assert.equal(s.includes('Broad O–H'),h!==4);
   assert.equal(q[0],'The molecular formula');assert.equal(q[1],candidate);
   assert.match(q[3],/enantiomers/);assert.match(q[4],/standard/);
   if(h!==1){close(q[2],h);assert.match(q[5],/no stereogenic/);types.add(candidate);return;}
   if(!rev){close(q[2],h);assert.match(q[5],/unknown/);types.add('achiral');return;}
   const possible=s.includes('R standard')?[first]:s.includes('S standard')?[second]:[first,second];
   const ratios=[...new Set(possible.map(area=>100*area/(first+second)))];
   close(q[2],100*first/(first+second));
   if(ratios.length===2){assert.match(q[5],/Two ratios|cannot assign|unknown/i);types.add('unassigned');return;}
   const R=ratios[0];
   assert.doesNotMatch(q[5],/%/);
   assert.equal(q[5],R===50?'The two forms have equal shares.':R>50?'R accounts for the larger area.':'R accounts for the smaller area.');
   types.add(R===50?'equal':R>50?'R majority':'S majority');
 });
 assert.equal(types.size,7);
});
// Compute phase sums over translation vectors in half-cell coordinates.
function scattering(cell,hkl){
 const sites=cell?[[0,0,0],[1,1,0],[1,0,1],[0,1,1]]:[[0,0,0],[1,1,1]];
 const phases=sites.map(r=>Math.PI*r.reduce((s,x,j)=>s+x*hkl[j],0));
 return Math.hypot(phases.reduce((s,x)=>s+Math.cos(x),0),phases.reduce((s,x)=>s+Math.sin(x),0))>1e-7;
}
function spin(d,high){
 // Occupy lower three orbitals before upper two at low spin.
 // At high spin occupy all five before pairing the first three.
 const levels=[0,0,0,0,0],sequence=high?[0,1,2,3,4,0,1]:[0,1,2,0,1,2,3];
 sequence.slice(0,d).forEach(j=>levels[j]++);
 const unpaired=levels.filter(x=>x===1).length,S=unpaired/2;
 return {n:unpaired,moment:4*S*(S+1)};
}
test('Independent centering phase sums and spin-only moments from explicit orbital occupation',()=>{
 const cases=choices(cubic);
 assert.equal(cases.length,56);
 for(const v of cases){
   const {model:m}=cubic.experiment(v),moment=spin(v.spin<2?6:7,v.spin%2);
   assert.equal(m.ok,scattering(v.cell,nums(cubic.controls[1].options[v.spot])));
   close(m.n,moment.n);close(m.sum,moment.moment);
 }
 project(cubic,(s,q,rev)=>{
   const [h,k,l,d,higher,lower,total,bg]=nums(s),I=scattering(0,[h,k,l]),F=scattering(1,[h,k,l]);
   assert(I||F);assert.equal(q[0],I&&F?'Both I and F':I?'I · body-centered':'F · face-centered');
   const low=spin(d,false),high=spin(d,true);
   close(higher,high.n);close(lower,low.n);
   const matches=[low,high].filter(x=>x.moment+bg===total);
   assert.equal(matches.length,1);
   const highSelected=matches[0]===high;
   assert.equal(q[1],highSelected?'High spin':'Low spin');
   close(q[2],rev?(highSelected?low:high).n:matches[0].moment);
   assert.match(q[3],/Orbital contributions/);
   assert(scattering(1,nums(q[4]))&&!scattering(0,nums(q[4])));
   assert.equal(q[5].includes('unresolved'),I&&F);
 });
});
test('All three journals admit guided completion, transfer, subsequent defense and replay',()=>{
  let raw=null;
  const fake={getItem:()=>raw,setItem:(_,value)=>{raw=value}};
  const db=R.open(fake,PlanetLessons);
  assert.equal(missions.length,3);
  for(const m of missions){
    const act=e=>assert(db.act(m,e),m.id+' '+JSON.stringify(e));
    const check=()=>act({type:'check',answers:R.task(m,db.page(m)).questions.map(q=>q.options?q.answer:String(q.number))});
    act({type:'predict',idea:1,reason:0,confidence:1});
    for(const trial of m.trials){
      for(const [id,value] of Object.entries(trial.values))if(db.page(m).values[id]!==value)act({type:'set',id,value});
      act({type:'pin'});
    }
    assert(R.ready(m,db.page(m)),m.id);
    act({type:'guide'});check();act({type:'next'});check();act({type:'practice'});check();
    assert.equal(db.page(m).recalls,1);
  }
  const reload=R.open(fake,PlanetLessons);
  assert(!reload.locked());
  for(const m of missions)assert.deepEqual(reload.page(m),db.page(m));
});
