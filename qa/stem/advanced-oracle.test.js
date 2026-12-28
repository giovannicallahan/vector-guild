/* Independent key review for 10–14. This script deliberately loads only
   the question declarations. No scoring, lab or math modules are involved. */
'use strict';
const assert=require('node:assert/strict');
require('../../game/stem/statistics/lessons.js');
require('../../game/stem/statistics/advanced.js');
const catalog=globalThis.StatLessons.catalog;
const mean=xs=>xs.reduce((a,b)=>a+b)/xs.length;
const sampleCov=(x,y)=>x.reduce((s,v,i)=>s+(v-mean(x))*(y[i]-mean(y)),0)/(x.length-1);
const estimateBeta=(a,b,k,n)=>(a+k)/(a+b+n);
const mcSe=(p,n)=>Math.sqrt(p*(1-p)/n);
const close=(x,y,tol=1e-10)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<tol,x+' differs from '+y);

// Enumerate all choices of three distinct stations in six. The assignment,
// not the JavaScript permutation kernel, supplies the reference probability.
const gaps=[];
for(let a=1;a<5;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<=6;c++){
  const left=a+b+c,right=21-left;
  gaps.push((left-right)/3);
}
assert.equal(gaps.length,20);
assert.deepEqual(gaps.filter(v=>Math.abs(v)>=3).sort((a,b)=>a-b),[-3,3]);
const x=[1,2,3,4],y=[1,3,2,4],r=sampleCov(x,y)/Math.sqrt(sampleCov(x,x)*sampleCov(y,y));
close(1+r,1.8);close(1-r,.2); // two standardized channels
close(sampleCov([-1,0,1],[1,0,1]),0);
close(sampleCov(x,y.map(v=>1000*v)),1000*sampleCov(x,y));
const groupMean=[2,4,8,10],raw=[2,4,15,6,15,8];
const expected={
  'linear.0':1+2*4,'multiple.0':(10+3*3+4)-(10+3*2+4),'residuals.2':14-10,
  'interaction.0':4-2,'logistic.0':(3/1)/(1/3),'capital10.0':mean([7,8].map(t=>Math.abs(18-(3+2*t)))),
  'matrix.0':4*1+2*(-1),'matrixcov.0':sampleCov(x,y),'pca.0':100*(1+r)/2,
  'factor.0':1-.8**2,'capital11.0':100*(1.8+1)/(1.8+1+.2),
  'prior.1':estimateBeta(2,8,0,0),'posterior.0':estimateBeta(2,2,3,4),'credible.0':100*(1-.8)/2,
  'prediction.0':6*(1/4-1/5), // integral of p² times 6p(1-p)
  'capital12.1':Math.min(estimateBeta(2,6,30,40),estimateBeta(6,2,30,40)),
  'permutation.0':gaps.filter(v=>Math.abs(v)>=3).length/gaps.length,'permutation.2':(1+0)/(1+999),
  'mcerror.0':mcSe(.5,400),'mcmc.2':Math.min(1,1.6),'capital13.0':mcSe(.2,100),
  'hierarchy.0':mean([2,6,10]),'mixed.0':3/(3+1),'pooling.0':(10/1+15/4)/(1/1+1/4),
  'comparison.0':2*(1-.4),'missing.0':mean(raw),'robustness.1':[2,3,4,5,6,7,8][3],
  'capital14.0':Math.sqrt(sampleCov(groupMean,groupMean)/groupMean.length)
};
let count=0;
for(const lesson of Object.values(catalog))lesson.cases.forEach((q,i)=>{
  if(!q.numeric)return;
  const key=lesson.id+'.'+i;
  assert(Object.hasOwn(expected,key),'missing derivation '+key);
  close(q.numeric.answer,expected[key]);
  assert(q.numeric.tolerance>=0&&q.numeric.tolerance<=.05,key);
  assert(q.numeric.tolerance<Math.abs(expected[key])/10,key+' accepts zero or a materially different scale');
  count++;
});
assert.equal(count,Object.keys(expected).length);

// Independent implications behind conceptual keys. The sign reversal has
// two explanations unless the warm-night effect or distribution is supplied.
for(const [effect,p0,p1] of [[4,.25,.75],[-4,.75,.25]]){
  close(-1+effect*(p1-p0),1);
}
const lik=p=>4*p**3*(1-p);
assert(lik(.75)>lik(.5)&&lik(.5)>lik(.25));
const varianceBeta=(a,b)=>(a*b)/((a+b)**2*(a+b+1));
assert(varianceBeta(10,10)<varianceBeta(1,1));
assert(estimateBeta(1,1,3,4)>.5&&estimateBeta(2,8,3,4)<.5);
const delta=n=>Math.abs(estimateBeta(1,1,3*n,4*n)-estimateBeta(2,8,3*n,4*n));
assert(delta(100)<delta(1));
assert(estimateBeta(2,6,3,4)<.60&&estimateBeta(6,2,3,4)>.60);
assert(estimateBeta(2,6,30,40)>.60&&estimateBeta(6,2,30,40)>.60);
assert(1.8/3<.85&&2.8/3>.85);
// For integer Beta shapes, the upper mass at x equals a binomial CDF
// for a+b-1 trials through a-1. Sum in log space to avoid underflow.
function upperBeta(a,b,x){
  let l=(a+b-1)*Math.log1p(-x),v=Math.exp(l);
  for(let k=1;k<a;k++){
    l+=Math.log((a+b-k)/k)+Math.log(x)-Math.log1p(-x);
    v+=Math.exp(l);
  }
  return v;
}
close(upperBeta(84,16,.8),.861281354,1e-8);
close(upperBeta(840,160,.8),.9994589768,1e-8);
assert(upperBeta(84,16,.8)<.95&&upperBeta(840,160,.8)>.95);

// Manually selected semantic markers capture the claim and justification
// that follow from the study design or calculation. A distractor matching
// the same marker fails, as does placing the answer in a different slot.
let statements=0;
const reviewed=new Set();
function review(id,...markers){
  assert.equal(markers.length,catalog[id].cases.length*2,id);
  assert(!reviewed.has(id));reviewed.add(id);
  catalog[id].cases.forEach((c,i)=>{
    for(const [j,part] of ['choices','reasons'].entries()){
      const cue=markers[2*i+j],values=c[part];
      const hits=values.flatMap((value,k)=>cue.test(value)?[k]:[]);
      assert.deepEqual(hits,[0],id+'.'+i+' '+part+' '+String(cue)+' in '+values.join(' / '));
      statements++;
    }
  });
}
review('linear',/mean signal/i,/fitted response/i,/outside calibration/i,/outside the observed/i,/depends heavily/i,/far along/i);
review('multiple',/booster fixed/i,/conditions on booster/i,/keep one unit/i,/60 times/i,/common run lengths/i,/within-time/i);
review('residuals',/curved/i,/U-shaped/i,/constant error variance/i,/scatter widens/i,/above/i,/minus fitted is positive/i);
review('adjustment',/more often on warm/i,/warmth raises/i,/mediated/i,/downstream/i,/remaining bias/i,/common cause/i);
review('interaction',/extra slope/i,/slope B minus/i,/intercept offset/i,/stays constant/i,/at relevant times/i,/reference time/i);
review('logistic',/odds divided/i,/successes to failures/i,/two thirds/i,/three trials/i,/separation/i,/likelihood improves/i);
review('validation',/receipt-based/i,/unavailable/i,/single fold/i,/cross the split/i,/inside each training/i,/influenced/i);
review('capital10',/signal units/i,/absolute errors on the held-out readings/i,/evaluate on later/i,/morning reading/i,/drift/i,/changed after/i);
review('matrix',/A minus B/i,/subtracts B/i,/reverse the weights/i,/original multiplier/i,/lacks a matching/i,/vector length/i);
review('matrixcov',/positive sample/i,/swapping/i,/multiplied by 1,000/i,/multiplied by 1,000/i,/deterministic/i,/cancel/i);
review('scaling',/common units/i,/quadratically/i,/zero spread/i,/standard deviation is zero/i,/covariance PCA/i,/discard/i);
review('pca',/main direction/i,/eigenvalue/i,/orientation reversed/i,/line through/i,/unique physical/i,/rotation/i);
review('factor',/indicator-specific/i,/squared loading/i,/zero fit/i,/three loading/i,/distinct indicator/i,/positive-uniqueness/i);
review('manova',/MANOVA/i,/paired vector/i,/joint difference/i,/omnibus/i,/singular/i,/no independent direction/i);
review('capital11',/two components/i,/2\.8 out of 3/i,/held-out/i,/low-variance/i,/inside each training/i,/held-out distribution/i);
review('prior',/10,10/,/concentrations differ/i,/below/i,/smaller than/i,/twice/i,/both sides/i);
review('likelihood',/0\.75/,/three quarters/i,/different rate/i,/count stays fixed/i,/rate of one/i,/increases throughout/i);
review('posterior',/5,3/,/three successes/i,/stays Beta/i,/no successes/i,/6 of 8/i,/disjoint/i);
review('credible',/equally in two/i,/splits/i,/posterior mass/i,/conditional on/i,/sensitivity/i,/depend on/i);
review('prediction',/higher chance/i,/includes uncertainty/i,/tie/i,/posterior mean/i,/over counts/i,/trial variation/i);
review('sensitivity',/straddle/i,/5\/14/i,/more counts/i,/smaller share/i,/representativeness/i,/selective sampling/i);
review('capital12',/withhold/i,/5\/12/i,/both qualify/i,/lower posterior mean clears/i,/upper-tail/i,/distributed/i);
review('units',/four station/i,/four stations/i,/paired differences/i,/belong together/i,/station means equally/i,/same total weight/i);
review('bootstrap',/with replacement/i,/omissions/i,/bootstrap means/i,/recomputed/i,/omitted sites/i,/never collected/i);
review('permutation',/both extreme/i,/magnitude/i,/within pairs/i,/inside each pair/i,/positive p/i,/numerator and denominator/i);
review('mcerror',/halves/i,/square root/i,/simulation variability/i,/streams/i,/assess downtime/i,/wrong target/i);
review('mcmc',/slow movement/i,/autocorrelation/i,/previous state/i,/remaining in place/i,/equal proposal density/i,/proposal terms cancel/i);
review('convergence',/withhold/i,/between-chain/i,/folded/i,/absolute distances/i,/dispersed/i,/missed the same/i);
review('capital13',/hit count/i,/starting state/i,/effective sample/i,/serial dependence/i,/predefine/i,/suppresses/i);
review('hierarchy',/site means/i,/contributes once/i,/gains influence/i,/each visit/i,/four schools/i,/school level/i);
review('mixed',/common site/i,/covariance/i,/boundary/i,/nonnegative/i,/specific time slope/i,/changes with time/i);
review('pooling',/noisy observation/i,/0\.2/,/larger site/i,/sampling variance/i,/overall mean/i,/weight vanishes/i);
review('comparison',/simpler/i,/penalty increases/i,/comparable responses/i,/likelihood basis/i,/investigate/i,/inadequate/i);
review('missing',/replacement assumption/i,/scenario/i,/missing not at random/i,/actual missing/i,/given shift/i,/observed shift/i);
review('robustness',/document the correction/i,/independent source/i,/^the median/i,/position four/i,/sensitivity/i,/genuine observation/i);
review('predictive',/insufficient/i,/unusual/i,/depends on sample/i,/more opportunities/i,/time slopes/i,/temporal order/i);
review('capital14',/independent observer means/i,/sampling units/i,/informative dropout/i,/outcome-dependent/i,/specific slopes/i,/rates of improvement/i);
assert.equal(reviewed.size,Object.keys(catalog).length);
console.log('ok',reviewed.size,'lessons,',statements/2,'cases,',statements,'semantic key checks,',count,'numerical derivations');
