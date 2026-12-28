/* Independent oracle for the balanced research exercise. Only the generator
   supplies data for the distribution. The app's own summaries are spot checks.
   Run with node qa/stem/seed-distribution.test.js. */
'use strict';
const assert=require('node:assert/strict');
const S=require('../../game/genesis/experiments/statistics-study.js');
const people=12,trials=8,target=20,t975=2.200985160091639; // R qt(.975, 11)
const variance=60**2/12+4*(90**2/6+1/12)/trials;
const meanVar=variance/people,rmsSE=Math.sqrt(meanVar);
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const sampleVar=a=>{const u=mean(a);return a.reduce((s,x)=>s+(x-u)**2,0)/(a.length-1)};
function near(x,y,tol,what){assert.ok(Number.isFinite(x)&&Math.abs(x-y)<=tol,what+' = '+x+' expected '+y+' ± '+tol)}
function measure(seed,compare=false){
  const raw=S.generate(seed,'balanced'),sums=new Map();
  assert.equal(raw.length,people*4*trials);
  // Independent of study.audit, contrasts, array order, and trial order.
  for(const r of raw){
    if(r.missing||!Number.isInteger(r.ms)||r.ms<150||r.ms>2000)assert.fail('Bad balanced row');
    if(!sums.has(r.person))sums.set(r.person,{totals:[0,0,0,0],counts:[0,0,0,0]});
    const p=sums.get(r.person),i=2*r.cog+r.phys;
    p.totals[i]+=r.ms;p.counts[i]++;
  }
  assert.equal(sums.size,people);
  const d=Array.from(sums.values(),p=>{
    if(!p.counts.every(x=>x===trials))assert.fail('Unbalanced design');
    const [ll,lh,hl,hh]=p.totals;
    return (ll+hh-lh-hl)/trials;
  });
  const estimate=mean(d),s2=sampleVar(d),se=Math.sqrt(s2/people);
  const lower=estimate-t975*se,upper=estimate+t975*se;
  if(compare){
    const a=S.analyze(S.audit(raw));
    for(const key of ['estimate','se','lower','upper']){
      const value={estimate,se,lower,upper}[key];
      near(a.interaction[key],value,2e-8,seed+' paired '+key);
      near(a.effects[2][key],value,2e-8,seed+' ANOVA '+key);
    }
    assert.deepEqual(a.interaction.differences,d);
  }
  return {seed,estimate,s2,se,lower,upper};
}
function seeds(){
  // One Park–Miller selection per 83-integer block, with a buffer on
  // both sides. Even neighbors differ by at least 41 initial states.
  let state=6173;
  const candidates=Array.from({length:12000},(_,i)=>{
    state=(48271*state)%2147483647;
    return 1020+83*i+Math.floor(43*state/2147483647);
  });
  const pool=new Set(candidates.concat([321,503,719]));
  // The generator state advances 5 person draws, 31 shuffle draws and
  // 3 draws per trial. Drop upstream starts before studying any outcomes.
  const draws=people*(5+31+3*4*trials);
  function next(s){return (Math.imul(1664525,s)+1013904223)>>>0}
  const reserved=new Set();
  for(let s of [321,503,719])for(let j=0;j<draws;j++)reserved.add(s=next(s));
  const keep=candidates.filter(seed=>{
    if(reserved.has(seed))return false;
    let s=seed;
    for(let j=0;j<draws;j++)if(pool.has(s=next(s)))return false;
    return true;
  });
  assert.ok(keep.length>=10000&&keep.at(-1)<=999999);
  assert.ok(keep.every((s,i)=>s>=1000&&(!i||s-keep[i-1]>=41)));
  return keep;
}
const ex=measure(321,true);
near(ex.estimate,31.260416666666668,1e-10,'321 interaction');
near(ex.lower,24,.005,'321 low');near(ex.upper,38.52,.005,'321 high');
const runs=seeds().map((s,i)=>measure(s,i%100===0));
const values=k=>runs.map(r=>r[k]);
const count=f=>runs.filter(f).length;
const point=mean(values('estimate')),spread=sampleVar(values('estimate'));
const avgVar=mean(values('s2')),avgSE=mean(values('se')),rms=Math.sqrt(avgVar/people);
const hits=count(r=>r.lower<=target&&target<=r.upper),coverage=hits/runs.length;
// Broad deterministic regression bands. These are not probability claims
// about independence of related deterministic congruential streams.
near(point,target,.45,'interaction mean');
near(avgVar,variance,25,'mean participant contrast variance');
near(spread,meanVar,5,'sampling variance');
near(rms,rmsSE,.13,'RMS estimated SE');
near(coverage,.95,.012,'central t coverage');
const eligible=r=>Math.abs(r.se-rmsSE)<.45;
const first=runs.filter(r=>eligible(r)&&Math.abs(r.estimate-target)<1&&r.lower>0&&r.upper<40).slice(0,3);
const second=runs.filter(r=>eligible(r)&&Math.abs(r.estimate-13)<1&&r.lower<0&&r.upper>0).slice(0,3);
assert.equal(first.length,3);assert.equal(second.length,3);
const choices=first.concat(second).map(r=>{
  measure(r.seed,true);
  for(const design of S.datasets){
    const audit=S.audit(S.generate(r.seed,design));
    assert.ok(S.binary(audit),'No stable logistic fit for '+r.seed);
    assert.equal(audit.balanced.length,design==='incomplete'?8:12);
    assert.equal(audit.complete.length,design==='incomplete'?10:12);
  }
  return r;
});
console.log(JSON.stringify({n:runs.length,ideal:{target,variance,meanVar,rmsSE},
  observed:{point,avgVar,spread,avgSE,rms,hits,coverage},
  counts:{highAs321:count(r=>r.estimate>=ex.estimate),narrowAs321:count(r=>r.se<=ex.se),
    both:count(r=>r.estimate>=ex.estimate&&r.se<=ex.se)},
  current:[ex,measure(719,true),measure(503,true)],choices},null,2));
