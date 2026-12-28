'use strict';
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/calculus.js');
const modules=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U01-P06-')&&!m.id.endsWith('PROJECT'));
assert.equal(modules.length,24);
const extract=s=>s.replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g).map(Number);
const transfer={
  1:([a,,b])=>[Math.abs(b-a),a===b?new RegExp('Fill the center with '+a+'\\.'): /jump requires/],
  2:([k,b,t])=>{
    const f=x=>k*x**3+b;
    // Centered Richardson extrapolation is exact on this cubic.
    const D=h=>(f(t+h)-f(t-h))/(2*h);
    return [(4*D(.5)-D(1))/3,D(1)];
  },
  3:([k,b,x,y])=>{
    const f=a=>a**3-k*a+b;
    const candidates=[x,y,-Math.sqrt(k/3),Math.sqrt(k/3)].filter(v=>v>=x&&v<=y);
    const max=Math.max(...candidates.map(f));
    return [max,candidates.filter(v=>f(v)===max).length>1?/ties an interior/:/Only the right/];
  },
  4:([root,start,end])=>{
    const p=t=>(t-root)**2;
    let path=0;
    for(let i=start;i<end;i++)path+=Math.abs(p(i+1)-p(i));
    return [p(end)-p(start),path];
  },
  5:([a,b,c,e1,e2,e3,limit])=>{
    const bounds=[e1,e2,e3],i=bounds.findIndex(e=>e<=limit);
    assert.ok(i>0&&bounds[i-1]>limit);
    return [[a,b,c][i],/lacks certification/];
  },
  6:([x0,x1,y0,y1,k,a,b])=>{
    const corners=[x0,x1].flatMap(x=>[y0,y1].map(y=>k+a*x+b*y));
    const mean=corners.reduce((s,v)=>s+v)/4,r=Math.hypot(a,b);
    return [mean*(x1-x0)*(y1-y0),new RegExp(a+'/'+r+', '+b+'/'+r)];
  }
};
const advanced={
  1:([x,a,y,b])=>[(b*x-a*y)/(x-y),/affine form/],
  2:([k,b,t],q)=>{
    const limit=extract(q[1].ask).at(-1);
    const f=x=>k*x**3+b*x,D=h=>(f(t+h)-f(t-h))/(2*h);
    const exact=(4*D(.5)-D(1))/3,error=D(1)-exact;
    return [exact,Math.sqrt(limit/error)];
  },
  3:([lo,hi,k,peak])=>{
    assert.ok(lo<peak&&peak<hi);
    return [k,/supremum remains/];
  },
  4:([k,u,v])=>{
    // Simpson's rule is exact on each quadratic segment, so this integrates
    // absolute velocity without using the provided primitive.
    const f=t=>Math.abs(k*(t-u)*(t-v));
    const segment=(a,b)=>(b-a)*(f(a)+4*f((a+b)/2)+f(b))/6;
    return [2,segment(0,u)+segment(u,v)+segment(v,4)];
  },
  5:([limit,noise,a,b,c,e1,e2,e3])=>[limit-noise,[a,b,c][[e1,e2,e3].findIndex(e=>e+noise<=limit)]],
  6:([b,k])=>{
    const f=(x,y)=>b+x*x+k*y;
    const mid=2*f(1,.5);
    const exact=(f(0,.5)+4*f(1,.5)+f(2,.5))/3;
    assert.ok(exact>mid);
    return [mid,/underestimates.*gradient varies/];
  }
};
function assess(m,phase,round){
  const {scene,questions}=m[phase](round),nums=extract(scene);
  const answers=(phase==='transfer'?transfer:advanced)[Number(m.id[10])](nums,questions);
  assert.equal(answers.length,questions.length);
  return questions.map((q,i)=>{
    const x=answers[i];
    const value=typeof x==='number'?String(+x.toFixed(7)):q.options.findIndex(value=>x.test(value));
    assert.equal(R.grade(q,value),true,scene+' / '+q.ask+' / '+x);
    assert.equal(R.grade(q,typeof x==='number'?String(x+1):(value+1)%q.options.length),false);
    return value;
  });
}
let checked=0;
for(const m of modules.filter(m=>m.id.endsWith('CAP'))){
  for(const phase of ['transfer','advanced'])for(let i=0;i<100;i++)checked+=assess(m,phase,i).length;
}
assert.equal(checked,2400);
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
console.log('Verified',checked,'generated answer keys from 1200 Calculus capital cases and restored',modules.length,'journals.');
