'use strict';
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/linear-algebra.js');
const modules=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U01-P07-')&&!m.id.endsWith('PROJECT'));
assert.equal(modules.length,24);
const numbers=s=>s.replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g).map(Number);
const sum=a=>a.reduce((x,y)=>x+y,0);
const dot=(a,b)=>sum(a.map((x,i)=>x*b[i]));
function answers(country,scene,review){
  const n=numbers(scene);
  switch(country){
    case 1:{
      const [x,y,u,v]=n,h=u-x,k=v-y,dotProduct=dot([x,y],[h,k]);
      const adjustment=-x*h/y-k;
      assert.equal(dot([x,y],[h,k+adjustment]),0);
      return [h,review?adjustment:dotProduct,dotProduct?/^No$/:/^Yes$/];
    }
    case 2:{
      const [x,y,u,v,q,r,a,b]=n;
      assert.equal(x*r-y*q,0);
      assert.ok(x*v-y*u&&q*v-r*u);
      const basis=/spans it and is independent/;
      if(review)return [2,b/v,a/q,basis];
      const rank=scene.includes('north engine')?1:2;
      return [rank,rank>1||b===0?/^Yes$/:/^No$/,/multiple of the east/,basis];
    }
    case 3:{
      const [k,u,v,value]=n,z=review?value-v:value;
      const matches=option=>{
        const p=numbers(option);
        if(p.length!==6)return false;
        const [a,b,c,dx,dy,dz]=p;
        return a+k*c===u&&b-c===v&&dx+k*dz===0&&dy===dz&&dz!==0;
      };
      return [u-k*z,review?z:v+z,{test:matches}];
    }
    case 4:{
      const [a,x,y]=n;
      const H=([u,v])=>[u+a*v,v],R=([u,v])=>[-v,u];
      const first=R(H([x,y])),second=H(R([x,y]));
      assert.notDeepEqual(first,second);
      return [first[0],second[0],review?/preserve area/:/^The maps differ/];
    }
    case 5:{
      const x=[n[0],n[2],n[4]],y=[n[1],n[3],n[5]];
      // Solve the two normal equations with no centering assumption.
      const b=(3*dot(x,y)-sum(x)*sum(y))/(3*dot(x,x)-sum(x)**2);
      const a=(sum(y)-sum(x)*b)/3;
      const residuals=y.map((v,i)=>v-a-b*x[i]);
      assert.equal(sum(residuals),0);
      assert.equal(dot(x,residuals),0);
      const altered=residuals.map((v,i)=>v-x[i]);
      return [b,a,review?dot(x,altered):dot(residuals,residuals),/orthogonal to both/];
    }
    case 6:{
      const [h,w,...values]=n,bound=values.pop(),size=h+w+1;
      const candidates=Array.from({length:values.length+1},(_,r)=>{
        const omitted=values.slice(r);
        return {r,slots:r*size,loss:dot(omitted,omitted)};
      });
      const point=review?candidates.find(c=>c.loss<=bound):candidates.filter(c=>c.slots<=bound).at(-1);
      return [point.r,review?point.slots:point.loss,review?/verify which features/:/Sum of squared/];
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
console.log('Verified',checked,'generated answer keys from 1200 Linear Algebra capital cases and restored',modules.length,'journals.');
