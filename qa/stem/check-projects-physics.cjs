'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/projects.js');
const missions=['01','02','03'].map(n=>PlanetLessons['U02-P'+n+'-PROJECT']);
const [sled,room,coil]=missions;
const key=q=>q.options?q.options[q.answer]:q.number;
const nums=s=>Array.from(s.matchAll(/\d+(?:\.\d+)?/g),m=>+m[0]);
const choices=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<eps,a+' vs '+b);
const ends=(x,r)=>[x-r,x+r];
const overlap=([lo,hi],[a,b])=>Math.min(b,hi)+1e-10>=Math.max(a,lo);
const middle=([a,b])=>(a+b)/2;
const radius=([a,b])=>(b-a)/2;
function project(m,solve){
  let n=0;
  for(const stage of ['transfer','advanced'])for(let i=0;i<180;i++){
    const p=m[stage](i);
    assert.equal(p.questions.length,6);
    for(const q of p.questions)if(q.options)assert.equal(new Set(q.options).size,3);
    solve(nums(p.scene),p.questions.map(key),stage==='advanced');
    n++;
  }
  assert.equal(n,360);
}
test('Sled transfer and defense from propagation of both calibration endpoints',()=>{
  const cases=choices(sled);
  assert.equal(cases.length,48);
  for(const v of cases){
    const [reading,error,observed]=sled.controls.map(c=>Number(c.options[v[c.id]]));
    const {model:m}=sled.experiment(v);
    const coefficients=ends(reading,error).map(a=>(.6-a/10)/.8).reverse();
    close(m.mu,middle(coefficients));
    const validation=coefficients.map(mu=>10*(.8-.6*mu)).reverse();
    close(m.estimate,middle(validation));close(m.tol,radius(validation));
    assert.equal(m.ok,overlap(validation,ends(observed,.04)));
  }
  project(sled,([ax,bx,x,rx,ay,by,y,ry],q,defense)=>{
    const mu=ends(x,rx).map(z=>(ax-z)/bx).reverse();
    const predicted=mu.map(z=>ay-z*by).reverse();
    const observed=ends(y,ry);
    assert.match(q[0],/Fit only the first run/i);
    assert.match(q[1],/reversing their order/i);
    close(q[2],middle(defense?predicted:mu));
    close(parseFloat(q[3]),radius(predicted)+radius(observed));
    assert.match(q[4],/surfaces.*raw readings.*bounds/);
    assert.equal(q[5].includes('ranges overlap'),overlap(observed,predicted));
  });
});
test('Refrigerator COP from reversible reservoir entropy balance then first-law rejection',()=>{
  // Qh/Th=Qc/Tc and Qh=Qc+W. For fixed Qc the actual power is ideal power divided by COP fraction.
  const cases=choices(room);
  assert.equal(cases.length,24);
  const minimum=(Q,cold,hot)=>hot*(Q/cold)-Q;
  for(const v of cases){
    const {model:m}=room.experiment(v),Q=+room.controls[0].options[v.load],hot=+room.controls[1].options[v.outside];
    const ideal=minimum(Q,270,hot),P=ideal/(v.cycle?[.7,.6,.45,.35][v.load]:.5);
    close(m.power,P);close(m.reject,Q+P);close(m.max,Q/ideal);close(m.cop,Q/P);
    assert(m.reject/hot>Q/270);
  }
  project(room,([cold,hot,Q,a,standby,b],q,defense)=>{
    assert.equal(standby,70);
    const ideal=minimum(Q,cold,hot),A=100*ideal/a,B=100*ideal/b;
    assert.match(q[0],/Same heat removed.*temperatures/);
    const terms=nums(q[1]);
    close(terms[0]/terms[1],Q/ideal);
    close(q[2],defense?Q+B:A);
    close(parseFloat(q[3]),100-b);
    assert.match(q[4],/temperatures.*cooling rate.*work rate/);
    assert(q[5].startsWith(A<B?'A draws less':'B draws less'));
  });
});
test('Coil response from complex voltage divider and independent bounds at two frequencies',()=>{
  // The one-pole transfer is 1/(1+i f/fc). Use its real and imaginary components.
  function response(f,fc){
    const z=f/fc,x=1/(1+z*z),y=-z*x;
    return {amplitude:Math.sqrt(x*x+y*y),lag:-Math.atan2(y,x)*180/Math.PI};
  }
  const cases=choices(coil);
  assert.equal(cases.length,36);
  for(const v of cases){
    const {model:m,rows}=coil.experiment(v),f=+coil.controls[0].options[v.freq],K=+coil.controls[1].options[v.gain];
    const {amplitude,lag}=response(f,v.readout?12:Infinity);
    close(m.source,f*K);close(m.peak,f*K*amplitude);close(parseFloat(rows[4][1]),lag,.000501);
  }
  project(coil,([p,lo,s,hi,L,e,H,t],q,defense)=>{
    const fc=lo/Math.sqrt((100/p)**2-1);
    const A=response(lo,fc).amplitude,B=response(hi,fc).amplitude;
    close(B,s/100);
    const K=ends(L,e).map(x=>x/(lo*A));
    const prediction=K.map(k=>k*hi*B),observed=ends(H,t);
    assert.match(q[0],/geometry.*amplitude fixed/);
    assert.match(q[1],/Divide/);assert.deepEqual(nums(q[1]),[p/100,lo]);
    close(q[2],middle(defense?prediction:K));
    close(parseFloat(q[3]),radius(prediction)+radius(observed));
    assert.match(q[4],/Sweep known signals/);
    assert.equal(q[5].includes('ranges overlap'),overlap(observed,prediction));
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
