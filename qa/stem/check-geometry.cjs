'use strict';
// Independent checks for Geometry. The capital answers come from the learner's
// scene, without consulting the author's constants, model or generation seed.
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/geometry.js');
const modules=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U01-P04-'));
assert.equal(modules.length,24);
const surface=([x,y,z])=>2*(x*y+y*z+z*x);
const byCountry={
  1([a,angle,b,cm],s,back){
    assert.equal(angle,90);
    const left=s.includes('left')!==back;
    return [(a+b)*cm*.01,left?/^Left$/:/^Right$/,/^No, the path bends/];
  },
  2([w,h,a,b],s,back){
    if(back){
      const depth=b/2-w-h;
      return [depth,(w*h-a)/depth,/^No, the corner/];
    }
    // Trace each edge of the remaining shape. The central notch has two
    // inward edges. A corner cut replaces equal horizontal and vertical runs.
    const perimeter=w+h+(w-a)+a+(s.includes('corner')?(h-b)+b:h+b+b);
    return [(w-a)*h+a*(h-b),perimeter,/^No, placement/];
  },
  3(values,s,back){
    if(back){
      const [d,budget,seam]=values;
      let h=0;
      while(surface([d,d,h+1])+seam<=budget)h++;
      return [h,d*d*h,/next integer height/];
    }
    const A=values.slice(0,3),B=values.slice(3,6),[target,budget]=values.slice(6);
    for(const box of [A,B])assert.equal(box.reduce((x,y)=>x*y),target);
    assert.ok(surface(B)>budget);
    return [surface(B),surface(A)<=budget?/^Only A$/:/^Neither$/,/exceed the sheet budget/];
  },
  4([base,r],s,back){
    const height2=r*r-(base/2)**2,shapes=Number(height2>0);
    return [back?shapes:height2>0?2:height2===0?1:0,shapes,/specified side/];
  },
  5([angle,d,c,a,b,k],s,back){
    assert.equal(angle,90);
    const width=d*b/a,reported=k*b;
    assert.equal(width**2+d**2,c**2);
    return [width,back?width-reported:reported,d/a===k?/constructions agree/:/multiplier conflicts/];
  },
  6([west,east,latitude,sum],s,back){
    const gap=360-Math.abs(east-(360-west)),excess=Math.min(gap,360-gap);
    const valid=latitude<90?/have yet to meet/:sum===180+excess?/^Yes, the routes meet/:/reported incorrectly/;
    return back?[90-latitude,180+excess-sum,valid,/Euclidean parallel/]:
      [2*latitude+excess,excess,/North Pole/,/Euclidean parallel/];
  }
};
function assess(m,phase,round){
  const {scene,questions}=m[phase](round),nums=scene.match(/\d+(?:\.\d+)?/g).map(Number);
  const answers=byCountry[Number(m.id[10])](nums,scene,phase==='advanced');
  assert.equal(answers.length,questions.length);
  return questions.map((q,i)=>{
    const x=answers[i];
    const value=typeof x==='number'?String(+x.toFixed(6)):q.options.findIndex(value=>x.test(value));
    assert.equal(R.grade(q,value),true,scene+' / '+q.ask+' / '+x);
    assert.equal(R.grade(q,typeof x==='number'?String(x+.1):(value+1)%q.options.length),false);
    return value;
  });
}
let checked=0;
for(const m of modules.filter(m=>m.id.endsWith('CAP'))){
  for(const phase of ['transfer','advanced'])for(let i=0;i<100;i++)checked+=assess(m,phase,i).length;
}
assert.ok(checked>3000);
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
console.log('Verified',checked,'generated answer keys from 1200 Geometry capital cases and restored',modules.length,'journals.');
