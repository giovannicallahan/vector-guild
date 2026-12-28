'use strict';
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/differential-equations.js');
const modules=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U01-P08-')&&!m.id.endsWith('PROJECT'));
assert.equal(modules.length,24);
const numbers=s=>s.replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g).map(Number);
function answers(country,scene,review,questions){
  const [a,b,c,d,e,f]=numbers(scene);
  switch(country){
    case 1:{
      if(review){
        const [z]=numbers(questions[0].ask),linear=x=>a-x,alt=x=>b-x+x*(x-c);
        assert.equal(linear(d),alt(d));assert.equal(linear(e),alt(e));
        return [alt(z)-linear(z),/extra term vanishes/];
      }
      const slope=(f-d)/(c-a);
      assert.equal(d+(b-a)*slope,e);
      assert.ok(slope<0);
      return [-slope,/decays toward/];
    }
    case 2:{
      if(review){
        const rate=Math.log((b-a)/(c-a))/d;
        return [Math.log(2)/rate,Math.log((b-a)/2)/rate];
      }
      const [elapsed]=numbers(questions[0].ask);
      return [b+(a-b)*Math.exp(-elapsed*Math.log(2)/c),/below the unchanged/];
    }
    case 3:{
      // At the undamped natural frequency a common force balances c ω X.
      return review?[b/a,/stiffness and inertia/]:[a*c/b,/different force/];
    }
    case 4:{
      if(review){
        const [num,den]=numbers(questions[0].ask);
        return [Math.round((num/den)**(-3)),/decreases toward zero/];
      }
      return [Math.abs(b),a<0?/spiral inward/:/spiral outward/];
    }
    case 5:{
      const magnitude=[],positive=[];
      for(let h=1;h<3*a;h++){
        const next=1-h/a;
        if(Math.abs(next)<1)magnitude.push(h);
        if(next>0&&next<1)positive.push(h);
      }
      return review?[Math.max(...magnitude),positive.length]:[Math.max(...positive),/collapses to zero/];
    }
    case 6:{
      // Compare exact logistic with unrestricted exponential for a given factor.
      const error=(K,n,factor)=>{
        const exact=K/(1+(K/n-1)/factor);
        return 100*(factor*n-exact)/exact;
      };
      if(review){
        let n=1;
        while(error(c,n+1,a)<=10+1e-10)n++;
        return [n,/must decrease/];
      }
      const e=error(a,b,2**3);
      return [Math.round(e),e<=10?/within tolerance/:/horizon must/];
    }
  }
}
function assess(m,phase,round){
  const {scene,questions}=m[phase](round);
  const expected=answers(Number(m.id[10]),scene,phase==='advanced',questions);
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
assert.ok(checked===2400);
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
console.log('Verified',checked,'generated answer keys from 1200 Differential Equations capital cases and restored',modules.length,'journals.');
