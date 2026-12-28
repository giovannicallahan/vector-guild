/* Read the displayed evidence, independently derive the number and decision,
   then compare with the stored answer and full scoring path. No use of the
   template counter or game statistics functions to derive expected values. */
'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const {A,P,C}=require('./statistics-load.cjs');
const ids=P.skills().filter(id=>+P.country(id).id>=5);
const numbers=s=>Array.from(s.replaceAll('−','-').matchAll(/-?\d+(?:\.\d+)?/g),m=>Number(m[0]));
const sign=(d,labels)=>labels[Math.abs(d)<1e-11?1:d<0?0:2];
const order=(d,labels='Below|Equal|Above')=>sign(d,labels.split('|'));
const compare=(d)=>order(d,'Lower|Equal|Higher');
const half=(a,b)=>(b-a)/2;
const fraction=(a,b)=>a/(a+b);
const average=(a,b)=>(a+b)/2;
const beta=(a,b,y,n)=>(a+y)/(a+b+n);
const claims={
 events:([first,last],text)=>{
   const faces=Array.from({length:last-first+1},(_,i)=>first+i);
   const subset=faces.filter(n=>text.includes('even')?n%2===0:text.includes('greater')?n>4:n<=1);
   return [subset.length,subset.length===1?'1 alone':subset.length===2?'5 and 6':'2, 4 and 6'];
 },
 complement:([n],text)=>{
   const minimum=text.includes('every')?n:text.includes('two')?2:1;
   return [minimum-1,minimum===n?'One or more stay dark.':minimum===2?'At most one lights up.':'None light up.'];
 },
 addition:([total,a,b,both])=>{
   assert.ok(both<=Math.min(a,b)&&a+b-both<=total);
   return [a+b-both,both===0?'Disjoint':both===a?'All fluorescent samples reflect UV':'Partial overlap'];
 },
 conditional:([all,night,fog,both],text)=>{
   if(text.includes('fog given night'))return [both/night,'All nighttime observations'];
   if(text.includes('night given fog'))return [both/fog,'All foggy observations'];
   return [both/all,'All observations'];
 },
 independence:([all,both])=>{
   const p=both/(all/2);
   return [p,order(p-.5,'Lower|Unchanged|Higher')];
 },
 counting:([n],text)=>{
   if(text.includes('identical'))return [(n*n-n)/2,'Unordered pair'];
   if(text.includes('repeats allowed'))return [n**2,'Ordered pair with repetition'];
   return [n**2-n,'Ordered pair without repetition'];
 },
 bayes:([all,positive,trueFlag,falseFlag])=>{
   assert.ok(trueFlag<=positive&&falseFlag<=all-positive);
   return [fraction(trueFlag,falseFlag),order(trueFlag-falseFlag,'Less likely|Equally likely|More likely')];
 },
 capital05:([trueFlag,falseFlag])=>[fraction(trueFlag,falseFlag),order(trueFlag-falseFlag,'Decreased|Unchanged|Increased')],
 expectation:([count,prize,cost])=>{
   const gain=(prize-cost+(count-1)*(-cost))/count;
   return [gain,order(gain,'Negative|Zero|Positive')];
 },
 poisson:([rate,minutes])=>[minutes*rate/60,order(minutes-60,'Halves|Stays the same|Doubles')],
 normal:([mean,sd,cutoff,end])=>[(cutoff-mean)/sd,end!==undefined?'Center within one SD':cutoff<mean?'Left tail beyond one SD':'Right tail beyond one SD'],
 estbias:([trueValue,expected])=>[expected-trueValue,order(expected-trueValue,'Downward|Unbiased|Upward')],
 se:([sd,n])=>[Math.sqrt(sd**2/n),({4:'Halves',9:'Falls to one third',16:'Falls to one quarter'})[n]],
 intervals:([a,b])=>[half(a,b),a>0?'Only positive':b<0?'Only negative':'Both signs'],
 coverage:([hits,total,level])=>[100*hits/total,compare(100*hits-level*total)],
 precision:([n,divisor])=>[n*divisor**2,({2:'Multiply by four.',3:'Multiply by nine.',4:'Multiply by sixteen.'})[divisor]],
 pvalues:([tail,count])=>[tail/count,order(tail/count-.05)],
 effects:([target,a,b])=>[a-target,b<target?'All smaller':a>target?'All larger':'Spans the target'],
 multiplicity:([alpha,n],text)=>{
   if(text.includes('both primary'))return [alpha/(2*n),'Twice the number of endpoints'];
   if(text.includes('descriptive'))return [alpha,'One'];
   return [alpha/n,'Number of endpoints'];
 },
 independent:([a,b])=>[a-b,order(a-b,'Negative|Zero|Positive')],
 paired:([n,k,a,b])=>{
   assert.equal(n,k+1);
   return [(k*a+b)/n,order(k*a+b,'Down|Neither|Up')];
 },
 categorical:([r,c,total,sum,cell])=>{
   assert.equal(r,2);assert.equal(c,2);
   return [sum*sum/total,order(cell-sum*sum/total)];
 },
 factorial:([dry,wet])=>[wet-dry,order(wet-dry,'Weakens it|Leaves it unchanged|Strengthens it')],
 linear:([lo,hi,a,b])=>{assert.ok(lo<=5&&hi>=5);return [a+5*b,order(b,'Falls|Holds steady|Rises')]},
 multiple:([a,b,c])=>{
   const model=(x,y)=>a+b*x+c*y,delta=model(7,6)-model(7,4);
   return [delta,order(delta,'Decreases|No change|Increases')];
 },
 interaction:([a,b,c,d])=>{
   const model=(x,z)=>a+b*x+c*z+d*x*z;
   const slope=z=>model(1,z)-model(0,z);
   return [slope(1),order(slope(1)-slope(0),'Lowers it|Leaves it alone|Raises it')];
 },
 logistic:([wins,losses])=>[1/(1+losses/wins),order(wins-losses)],
 capital10:([x,y,a,b,gap])=>{
   const mae=average(Math.abs(x-a),Math.abs(y-b));
   return [mae,order(mae-gap,'A|Tie|B')];
 },
 matrix:([a,b,x,y])=>[a*x+b*y,order(a*x+b*y,'Negative|Zero|Positive')],
 matrixcov:([xx,xy,yx,yy])=>{
   assert.ok(xy===yx&&xx*yy>=xy**2);
   return [xx,order(xy,'Negative covariance|Zero covariance|Positive covariance')];
 },
 pca:([a,b,target])=>{
   const retained=Math.max(a,b)/(a+b);
   return [retained,order(100*retained-target,'Below|Exactly enough|Above')];
 },
 factor:([,loading])=>{
   const shared=loading**2;
   return [shared,shared<.25?'Under a quarter':shared>.5?'Over a half':'Between a quarter and a half'];
 },
 capital11:([a,b,c,target])=>{
   const total=a+b+c;
   const count=1+[a,a+b].filter(x=>x*100<total*target).length;
   const points=(a+b)*100/total-target;
   return [count,points===0?'Exactly on target':points===20?'20 points above':points>=30?'At least 30 points above':'Unclassified'];
 },
 prior:([a,b])=>[fraction(a,b),order(a-b)],
 likelihood:([wins,n,a,b,c,d])=>{
   const p=a/b,q=c/d;
   const likelihoodRatio=(p/q)**wins*((1-p)/(1-q))**(n-wins);
   // Compute by log differences if individual factors under/overflow.
   const ratio=Number.isFinite(likelihoodRatio)?likelihoodRatio:Math.exp(wins*Math.log(p/q)+(n-wins)*Math.log((1-p)/(1-q)));
   return [ratio,order(ratio-1,'One third|Neither|Two thirds')];
 },
 posterior:([a,b,success,failure])=>{
   const updated=beta(a,b,success,success+failure);
   return [updated,order(updated-fraction(a,b),'Down|No change|Up')];
 },
 credible:([,level,low,high])=>[(100-level)/200,high<.5?'Entirely below':low>.5?'Entirely above':'Spans it'],
 prediction:([a,b,n])=>[n*fraction(a,b),order(a-b,'Below|At half|Above')],
 sensitivity:([wins,n,a,b,c,d])=>{
   const weak=beta(a,b,wins,n),strong=beta(c,d,wins,n);
   return [strong,order(strong-weak,'Lowers it|Leaves it at 0.5|Raises it')];
 },
 capital12:([target,a,b,c,d,wins,n])=>{
   const first=beta(a,b,wins,n),second=beta(c,d,wins,n);
   return [Math.min(first,second),first>target?(second>target?'Both':'First only'):'Neither'];
 },
 bootstrap:([n,draws],text)=>[n,n!==draws?'Wrong resample size':text.includes('without')?'Wrong replacement rule':'Yes'],
 mcerror:([before,after])=>[Math.sqrt(before/after),({4:'One half',9:'One third',16:'One quarter'})[after/before]],
 mcmc:([ratio,u])=>{
   const p=Math.min(1,ratio);
   return [p,u>=p?'Repeat the current state.':p===1?'Accept with certainty.':/^Accept.*(?:below|under|less than) (?:one|1)/i];
 },
 hierarchy:([a,b,n,m])=>{
   const weighted=(n*a+m*b)/(n+m);
   return [weighted,compare(weighted-average(a,b))];
 },
 pooling:([n,local,network])=>{
   const pooled=network+(local-network)*n/(n+2);
   return [pooled,order(pooled-local,'Down|No change|Up')];
 },
 comparison:([a,b])=>[a-b,order(a-b,'A|Tie|B')],
 missing:([n,m,wins])=>[(n/2+wins)/(m+n),compare(wins/m-.5)],
 robustness:([full,reduced])=>[full-reduced,order(reduced,'Reverses|Vanishes|Persists')],
 quality:([target,rows])=>[rows-2,order(rows-2-target,'One short|Matches|One extra')],
 interpretation:([a,b])=>[half(a,b),b<0?'The interval favors faster responses.':a>0?'The interval favors slower responses.':'The interval allows either direction.'],
};

// Conceptual oracles map the decisive design fact to its appropriate action.
// Each predicate has to match the prompt even when the record number changes.
const concepts={
 random:[[/whether/,/indicator/],[/count/,/exceed one/],[/exact time/,/continuous/]],
 binomial:[[/throughout/,/binomial/],[/distinct known/,/unequal/],[/Stop testing/,/waiting/]],
 simulation:[[/same generator/,/Audit additional/],[/fresh seeds/,/Monte Carlo/],[/resets/,/outside/]],
 sampling:[[/sample mean/,/of the mean/],[/no summaries/,/individual/],[/largest/,/maximum/]],
 clt:[[/finite variance/,/normal sampling/],[/copies/,/No averaging/],[/Cauchy/,/does not apply/]],
 capital06:[[/0\.35/,/binomial/],[/constant rate/,/Poisson/],[/share.*supply/,/common failure/]],
 parameters:[[/true mean/,/parameter/],[/randomly drawn/,/statistic/],[/repeated draws/,/sampling distribution/]],
 capital07:[[/known to read/,/Calibrate/],[/one station/,/clustering/],[/prespecified/,/occasional/]],
 hypotheses:[[/increase/,/> 0/],[/Either direction/,/≠ 0/],[/reduce delays/,/< 0/]],
 randomization:[[/pairs/,/within pairs/],[/uniformly/,/across stations/],[/classrooms/,/whole classrooms/]],
 errors:[[/rejects a true/,/Type I error/],[/does not reject/,/Type II/],[/rejects a false/,/Correct/]],
 power:[[/sample size/,/^Increase/],[/Reduce α/,/^Decrease/],[/milliseconds/,/same/]],
 capital08:[[/smallest/,/Disclose/],[/2% chance/,/tail probability/],[/equivalence/,/bounds/]],
 anova:[[/rejects equal/,/at least one/i],[/fails to reject/,/insufficient/i],[/every pair|pairwise/,/multiplicity/i]],
 repeated:[[/independently recruited people/,/within people only/],[/distinct people/,/Independent/],[/schools/,/nested in schools/]],
 alternatives:[[/unequal variances/,/Welch/],[/dubious/,/Verify/],[/ordinal/,/sign test/]],
 capital09:[[/all four combinations/,/difference of differences/],[/whole crews/,/across assigned crews/],[/only one of four/,/between-operator/]],
 residuals:[[/fan/,/variance/],[/U shape/,/curvature/],[/consecutive/,/Serial/]],
 adjustment:[[/pooled slope/,/reversal/],[/practice time/,/total effect/],[/never varies/,/cannot be identified/]],
 validation:[[/new stations/,/whole stations/],[/next month/,/earlier/],[/tuned/,/untouched/]],
 scaling:[[/unrelated scales/,/divide/],[/physical variance/,/retain/],[/constant/,/aside/]],
 manova:[[/Test equality/,/MANOVA/],[/rejects/,/at least one/],[/paired/,/dependence/]],
 units:[[/before and after/,/pairs/],[/series/,/station series/],[/one measurement/,/Single rows/]],
 permutation:[[/matched pairs/,/within each pair/],[/complete randomization/,/across all units/],[/trend/,/exchangeability/]],
 convergence:[[/different modes/,/mixing/],[/sample size is low/,/Monte Carlo/],[/stable traces/,/limits/]],
 capital13:[[/different.*algorithms/,/generator and version/],[/same stream/,/independent streams/],[/observational/,/study uncertainty/]],
 mixed:[[/differ in baseline/,/intercept/],[/how quickly/,/slope/],[/remain correlated/,/correlation/]],
 predictive:[[/zero count/,/zeros/],[/maximum/,/tail/],[/streaks/,/Serial/]],
 capital14:[[/fewer trials/,/operator-weighted/],[/only at the end/,/period effects/],[/timeouts/,/unobserved times/]],
 question:[[/No measure/,/outcome/],[/No reference/,/comparison/],[/nobody says/,/population/]],
 plan:[[/before opening/,/prespecified/],[/largest/,/after inspection/],[/timestamp/,/amendment/]],
 study:[[/low-load/,/order/],[/split equally/,/balanced/],[/experienced/,/Experience/]],
 reproducible:[[/reruns/,/reproduction/],[/different seed/,/synthetic replication/],[/volunteers/,/empirical/]],
 visualization:[[/individuals/,/slope/],[/uncertainty/,/interval/],[/fractions/,/denominators/]],
 critique:[[/exceptional/,/omitting/],[/follows practice/,/counterbalance/],[/accuracy/,/correctness/]],
 capital15:[[/four task cells/,/repeated/],[/one correct/,/binary/],[/timeout/,/omissions/]]
};

function inspect(id,q){
 const text=q.scene,where=id+' · '+text;
 assert.ok(q.ask&&text&&!/[@~]|undefined|NaN/.test(text),where);
 for(const list of [q.choices,q.reasons]){
   assert.equal(new Set(list).size,3,where);
   assert.ok(list.every(t=>t.trim().length&&!/[@~]|undefined|NaN/.test(t)),where);
 }
 if(q.numeric){
   const [value,expected]=claims[id](numbers(text),text);
   assert.ok(Number.isFinite(value),where);
   assert.ok(q.numeric.unit&&q.numeric.label,where);
   // Only the proposal ratio is printed as a rounded decimal.
   const epsilon=id==='mcmc'?5.01e-7:1e-9;
   assert.ok(Math.abs(q.numeric.answer-value)<=epsilon,where+' got '+q.numeric.answer+' expected '+value);
   const match=t=>expected instanceof RegExp?expected.test(t):t===expected;
   assert.deepEqual(q.choices.filter(match),[q.choices[0]],where+' expects '+expected+' vs '+q.choices[0]);
   const pick={claim:0,evidence:0,number:String(value)};
   assert.equal(P.check(q,pick),'correct',where);
   assert.equal(P.check(q,{...pick,number:String(value+.1)}),'number',where);
   if(q.numeric.tolerance){
     const precision=Math.max(0,Math.ceil(-Math.log10(2*q.numeric.tolerance)-1e-10));
     assert.equal(P.check(q,{...pick,number:value.toFixed(precision)}),'correct',where+' at advertised precision');
   }
 }else{
   const matches=concepts[id].filter(([predicate])=>predicate.test(text));
   assert.equal(matches.length,1,where);
   assert.deepEqual(q.choices.filter(t=>matches[0][1].test(t)),[q.choices[0]],where);
   assert.equal(P.check(q,{claim:0,evidence:0}),'correct',where);
 }
 const answer={claim:0,evidence:0,number:String(q.numeric?.answer??'')};
 assert.equal(P.check(q,{...answer,evidence:1}),'evidence',where);
 assert.equal(P.check(q,{...answer,claim:2}),'claim',where);
}
test('all numeric and conceptual transfer templates have independent checks',()=>{
 assert.equal(ids.length,86);
 assert.deepEqual(Object.keys(claims).sort(),ids.filter(id=>StatNewCases[id](0).numeric).sort());
 assert.deepEqual(Object.keys(concepts).sort(),ids.filter(id=>!StatNewCases[id](0).numeric).sort());
 assert.equal(A.countries.filter(c=>+c.id>=5).length,11);
});
for(const c of A.countries.filter(c=>+c.id>=5)){
 test(c.id+' · '+c.name+' across 24 generated and six replay configurations per unit',()=>{
   for(const id of ids.filter(id=>P.country(id).id===c.id)){
     for(let t=0;t<24;t++)inspect(id,StatNewCases[id](t));
     for(let t=0;t<6;t++){
       const i=C[id].cases.length+t;
       const now=P.config(id,i,2,3);
       assert.equal(now.transfer,true);
       assert.deepEqual(P.config(id,i,2,3),now);
       assert.ok(!P.config(id,i,2,2).transfer);
       if(now.reverse){
         // Recover each original decision independently from its field report.
         assert.equal(now.choices.length,3);
         const matches=now.choices.map(scene=>{
           const choices=concepts[id].filter(([predicate])=>predicate.test(scene));
           assert.equal(choices.length,1,scene);
           return choices[0][1].test(now.scene.split('“').at(-1).split('”')[0]);
         });
         assert.deepEqual(matches,[true,false,false],id);
         assert.equal(P.check(now,{claim:0,evidence:0}),'correct');
         assert.equal(P.check(now,{claim:1,evidence:0}),'claim');
       }else inspect(id,now);
     }
   }
 });
}
