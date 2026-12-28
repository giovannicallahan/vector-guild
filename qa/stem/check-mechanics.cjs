'use strict';
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/mechanics.js');
const modules=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U02-P01-')&&!m.id.endsWith('PROJECT'));
assert.equal(modules.length,24);
const numbers=s=>s.replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g).map(Number);
const rounded=n=>Math.round(100*n)/100;
function answers(country,scene,review){
  const [a,b,c,d,e,f]=numbers(scene);
  switch(country){
    case 1:{
      const v1=(b-a)/c,v2=(e-b)/f,distance=Math.abs(v1*c)+Math.abs(v2*f);
      assert.ok(distance/(c+d+f)>distance/(c+2*d+f));
      return [distance,review?v2:e-a,/Average speed over the trip/];
    }
    case 2:{
      const down=a*b*c,norm=a*b*d,friction=review?down-a*e:e*norm;
      return [+friction.toFixed(6),+(review?friction/norm:(down-friction)/a).toFixed(6),/normal force changes/];
    }
    case 3:{
      const momentum=a*(b+c),second=momentum/a-d;
      const loss=a/2*((b-d)*(b+d)+(c-second)*(c+second));
      const kind=loss===0?/^Elastic$/:d===second?/^Perfectly inelastic$/:/^Partially inelastic$/;
      return [second,loss,review?e===second?/^Yes, the total momentum/:/^No, momentum/:kind];
    }
    case 4:{
      const radius=b*c/d,I=a+b*c*c+d*radius*radius;
      return [radius,I,review?e/I:/angular speed stays constant/];
    }
    case 5:{
      const rate=(Math.log(a)-Math.log(c))/d;
      return [rounded(rate),Math.round(Math.exp(rate*d/b)),/oscillatory factors agree/];
    }
    case 6:{
      // Forward norm-squared growth is exactly (1+h²) per step for m=k=1.
      // For kick-first use the position recurrence and recover velocity by difference.
      const forward=c*c*(1+d*d)**e/f;
      let previous=c,x=c;
      for(let n=0;n<e;n++)[previous,x]=[x,(2-d*d)*x-previous];
      const kick=(x*x+((x-previous)/d)**2)/f;
      return [rounded(forward),rounded(kick),/Energy error stays limited/];
    }
  }
}
function assess(m,phase,round){
  const {scene,questions}=m[phase](round);
  const expected=answers(Number(m.id[10]),scene,phase==='advanced');
  assert.equal(expected.length,questions.length);
  return questions.map((q,i)=>{
    const x=expected[i];
    const value=typeof x==='number'?String(x):q.options.findIndex(v=>x.test(v));
    assert.equal(R.grade(q,value),true,scene+' / '+q.ask+' / '+x);
    assert.equal(R.grade(q,typeof x==='number'?String(x+1):(value+1)%q.options.length),false);
    return value;
  });
}
let checked=0;
for(const m of modules.filter(m=>m.id.endsWith('CAP'))){
  for(const phase of ['transfer','advanced'])for(let i=0;i<100;i++)checked+=assess(m,phase,i).length;
}
assert.ok(checked===3600);
const journal=R.open(null,globalThis.PlanetLessons);
for(const m of modules){
  const current=()=>journal.page(m);
  const act=(type,props)=>assert.ok(journal.act(m,{type,...props}),m.id+' '+type);
  const answer=()=>{
    const {phase,round}=current(),{questions}=R.task(m,current());
    const answers=m.id.endsWith('CAP')&&phase!=='guide'?assess(m,phase,current().caseIndex??round):questions.map(q=>q.options?q.answer:String(q.number));
    act('check',{answers});
  };
  act('predict',{idea:0,reason:0,confidence:1});
  for(const trial of m.trials){
    for(const [id,value] of Object.entries(trial.values))if(current().values[id]!==value)act('set',{id,value});
  }
  assert.ok(R.ready(m,current()),m.id);
  act('guide');answer();act('next');
  act('hint');answer();
  assert.equal(current().mastered,false);
  act('next');answer();
  assert.ok(current().mastered);
  act('practice');answer();
  assert.equal(current().recalls,1);
}
const copy=R.open(null,globalThis.PlanetLessons);
assert.ok(copy.restore(journal.export()));
for(const m of modules)assert.deepEqual(copy.page(m),journal.page(m));
console.log('Verified',checked,'generated answer keys from 1200 Mechanics capital cases and restored',modules.length,'journals.');
