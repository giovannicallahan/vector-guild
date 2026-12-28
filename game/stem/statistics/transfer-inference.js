/* Each retry presents a different field record. Choice and explanation order
   is randomized by the view. The case and its key are deterministic on replay. */
(function(w){
 'use strict';
 // Each row couples a new observation with its justified inference.
 function scenario(ask,rows){
   return t=>{
     const k=t%rows.length,number=t+6;
     const text=value=>value.replaceAll('@',String(number)).replaceAll('~',String(number*2));
     const order=[rows[k],...rows.filter((_,j)=>k!==j)];
     return w.StatLessons.q(text(rows[k][0]),text(ask),...[1,2].map(i=>order.map(r=>text(r[i])).join('|')),
       {reports:order.map(row=>text(row[0]))});
   };
 }
 function measure(scene,ask,claims,reasons,k,value,label,unit,tolerance=0){
   const first=items=>[items[k],...items.filter((_,i)=>i!==k)].join('|');
   return w.StatLessons.q(scene,ask,first(claims),first(reasons),{numeric:{answer:value,label,unit,tolerance}});
 }
 w.StatTransfers={scenario,measure};
})(globalThis);

(function(w){
 'use strict';
 const {scenario,measure}=w.StatTransfers;
 Object.assign(w.StatNewCases,{
 events:t=>{
   const m=4+t,k=t%3;
   return measure('Roll a fair die labeled 1 through 6. Log '+m+' asks for '+['even scores','scores strictly greater than 4','scores at most 1'][k]+'.',
     'Which scores belong to this event?',['2, 4 and 6','5 and 6','1 alone'],
     ['Every second label is divisible by two.','The boundary itself is excluded.','Only the smallest label qualifies.'],k,[3,2,1][k],'Favorable outcomes','labels');
 },
 complement:t=>{
   const n=t+6,k=t%3;
   return measure('A panel has '+n+' lamps. Success means '+['at least one lights up','every lamp lights up','at least two light up'][k]+'.',
     'What exactly counts as failure?',['None light up.','One or more stay dark.','At most one lights up.'],
     ['Even one light would suffice.','Success allows no dark lamps.','Zero and one both miss the minimum.'],k,[0,n-1,1][k],'Most lights possible on failure','lamps');
 },
 addition:t=>{
   const n=t+5,k=t%3,both=[0,2,n][k];
   return measure('Among '+(4*n)+' samples, '+n+' fluoresce, '+(n+2)+' reflect UV and '+both+' do both.',
     'How do the two sets relate?',['Disjoint','Partial overlap','All fluorescent samples reflect UV'],
     ['The intersection is empty.','The intersection contains some but not all fluorescent samples.','The intersection exhausts the fluorescent set.'],k,2*n+2-both,'Either or both','samples');
 },
 conditional:t=>{
   const n=t+5,k=t%3,shared=n-2;
   return measure('Of '+(4*n)+' observations '+(2*n)+' were at night, '+(n+1)+' had fog and '+shared+' had both. Estimate '+['fog given night','night given fog','the joint share of foggy nights'][k]+'.',
     'Which denominator is appropriate?',['All nighttime observations','All foggy observations','All observations'],
     ['Night is the given condition.','Fog is the given condition.','Neither group is given as a condition.'],k,shared/[2*n,n+1,4*n][k],'Observed proportion','fraction',.001);
 },
 independence:t=>{
   const n=t+6,k=t%3,x=n+k-1;
   return measure('A finite archive contains '+(4*n)+' days. Exactly half have wind and half rain. Both occur on '+x+' days. Pick a day uniformly.',
     'How does knowing it rained change the chance of wind?',['Lower','Unchanged','Higher'],
     ['Fewer than half the rainy days have wind.','The conditional and marginal rates agree.','More than half the rainy days have wind.'],k,x/(2*n),'Wind given rain','fraction',.001);
 },
 counting:t=>{
   const n=4+t,k=t%3;
   return measure('Choose from '+n+' observers for '+['two identical badges, one per person','captain and relief, different people','two labeled shifts, repeats allowed'][k]+'.',
     'Which rule counts the assignments?',['Unordered pair','Ordered pair without repetition','Ordered pair with repetition'],
     ['Swapping recipients changes nothing.','The two roles differ and cannot share a holder.','Each shift has the full choice of people.'],k,[n*(n-1)/2,n*(n-1),n*n][k],'Possible assignments','assignments');
 },
 bayes:t=>{
   const n=t+7,k=t%3,fp=[2*n,n,Math.floor(n/2)][k];
   return measure('Of '+(20*n)+' frames, '+(n+2)+' have a transient. A detector flags '+n+' true transients and '+fp+' frames without one.',
     'Among flags, is a transient more likely than a false alarm?',['Less likely','Equally likely','More likely'],
     ['False positives dominate the flag pool.','The two branches contribute equally.','True positives dominate the flag pool.'],k,n/(n+fp),'Transient given a flag','fraction',.001);
 },
 capital05:t=>{
   const n=t+8,k=t%3,extra=[1,2,4][k];
   return measure('A new warning rule retains '+(2*n)+' real alerts and '+(extra*n)+' false ones. The old rule had equal numbers of each.',
     'How did the share of genuine alerts change?',['Increased','Unchanged','Decreased'],
     ['True alerts now outnumber false ones.','The ratio remains one to one.','False alerts now outnumber true ones.'],k,2/(2+extra),'New positive predictive value','fraction',.001);
 },
 random:scenario('How should a single trial be encoded?',[
   ['On each of @ mornings record whether the shutter opened.','An indicator taking only 0 and 1','There are two possible states.'],
   ['For each of @ arrays with six shutters count the open shutters.','A count that can exceed one','Each open shutter contributes one unit.'],
   ['For each of @ arrays measure exact time to opening.','A continuous duration','In principle a time can lie between adjacent whole seconds.']
 ]),
 expectation:t=>{
   const n=t+7,k=t%3,cost=[2,3,4][k];
   return measure('One of '+n+' equally likely tickets returns '+(3*n)+' credits. The others return zero. A ticket costs '+cost+' credits.',
     'Classify the long-run net return per ticket.',['Positive','Zero','Negative'],
     ['The probability-weighted payout exceeds the cost.','The cost equals the average payout.','Even the average payout cannot cover the fee.'],k,3-cost,'Expected net return','credits');
 },
 binomial:scenario('Which model check matters for the event count?',[
   ['In @ independent trials each response is binary with probability 0.4 throughout.','A binomial count is justified.','There is a fixed trial count and a common success chance.'],
   ['The @ independent detectors have distinct known success probabilities.','Use a model with unequal chances.','One shared probability does not describe the trials.'],
   ['Stop testing after @ successful transmissions.','Model waiting time in trials.','The number of attempts is random and the success count is fixed.']
 ]),
 poisson:t=>{
   const n=6+t,k=t%3,r=[.5,1,2][k];
   return measure('A homogeneous Poisson process averages '+n+' events an hour. Observe it for '+[30,60,120][k]+' minutes.',
     'Relative to an hour, how does the count variance change?',['Halves','Stays the same','Doubles'],
     ['Exposure is halved.','The interval covers exactly one hour.','Two independent hour counts add.'],k,n*r,'Expected count','events');
 },
 normal:t=>{
   const n=t+20,d=2+t%4,k=t%3;
   return measure('A normal error model has mean '+n+' and SD '+d+' microns. Report errors '+['below '+(n-d),'above '+(n+d),'between '+(n-d)+' and '+(n+d)][k]+' microns.',
     'Which area is required?',['Left tail beyond one SD','Right tail beyond one SD','Center within one SD'],
     ['The upper cutoff is below the mean.','The lower cutoff is above the mean.','The cutoffs straddle the mean.'],k,[-1,1,-1][k],'First named cutoff as (cutoff − mean) / SD','SD');
 },
 simulation:scenario('What is the best diagnosis?',[
   ['Two runs on identical software use the same generator, seed and @ trials, yet every output differs.','Audit additional randomness and inputs.','An exact deterministic replay should reproduce its draws.'],
   ['Repeating a simulation of @ independent trials with fresh seeds gives slightly different estimates.','Estimate Monte Carlo variability.','Different draws need not give the same estimate.'],
   ['A program resets its generator to one seed inside each of @ iterations.','Move initialization outside the loop.','Resetting can repeat the first draw in every iteration.']
 ]),
 sampling:scenario('What distribution would a histogram of the saved numbers describe?',[
   ['For each of @ independent groups, save one sample mean.','Sampling distribution of the mean','Each entry is an average of one group.'],
   ['Pool all individual readings from @ groups, saving no summaries.','Distribution of individual readings','The recorded units are observations.'],
   ['For each of @ groups save the largest reading.','Sampling distribution of the maximum','One extreme value represents each group.']
 ]),
 clt:scenario('What can the central limit theorem support here?',[
   ['Each of @ studies averages many independent identically distributed skewed readings with finite variance.','An approximately normal sampling distribution of means','Averages can become nearly normal while individual readings stay skewed.'],
   ['Each of @ studies copies one random skewed reading into every sample row.','No averaging benefit from the copies','The copies are perfectly dependent.'],
   ['Each of @ studies samples independent values from a standard Cauchy law.','The usual finite-variance theorem does not apply.','That distribution has no finite variance.']
 ]),
 capital06:scenario('What forecast would you defend?',[
   ['@ independently tested links each fail with probability 0.35. Forecast the number failing.','Use an exact binomial model.','The number of opportunities is fixed.'],
   ['Independent arrivals occur at constant rate in continuous time. Forecast their count in @ hours. Assume individual arrivals occur singly.','Use a homogeneous Poisson model.','The event count has exposure time and no fixed cap.'],
   ['All @ links share an intermittent power supply that can disable the entire array at once.','Model the common failure mechanism.','The links can fail together.']
 ]),
 parameters:scenario('What quantity is described?',[
   ['An astronomer asks for the true mean delay of all @ receivers in orbit.','A finite population parameter','The target includes every receiver.'],
   ['An astronomer computes the mean delay of @ receivers randomly drawn from a much larger fleet.','A sample statistic','The value comes only from the observed subset.'],
   ['For a random sample of @ receivers, the astronomer asks how the sample mean would vary across repeated draws.','A sampling distribution','The target is the behavior of the estimator across samples.']
 ]),
 estbias:t=>{
   const n=t+12,k=t%3,d=k-1;
   return measure('The true distance is '+n+' m. Over all possible samples the expected estimate is '+(n+d)+' m.',
     'Classify estimator bias.',['Downward','Unbiased','Upward'],
     ['The expected estimate falls short.','The expectation equals the target.','The expectation exceeds the target.'],k,d,'Signed bias','m');
 },
 se:t=>{
   const n=t+4,k=t%3,m=[2,3,4][k];
   return measure('With independent readings and a fixed population SD of '+n+' s, use '+m*m+' observations instead of one.',
     'How does the standard error of the mean change?',['Halves','Falls to one third','Falls to one quarter'],
     ['The square root of the sample size is two.','The square root of the sample size is three.','The square root of the sample size is four.'],k,n/m,'New standard error','s',.001);
 },
 intervals:t=>{
   const n=t+3,k=t%3,x=[-2*n,0,2*n][k];
   return measure('A two-sided confidence interval for a mean change is ['+(x-n)+', '+(x+n)+'] ms.',
     'Which changes lie inside this interval?',['Only negative','Both signs','Only positive'],
     ['The upper endpoint is below zero.','The interval extends across zero.','The lower endpoint exceeds zero.'],k,n,'Half-width','ms');
 },
 coverage:t=>{
   const m=t+5,k=t%3,a=[90,95,98][k];
   return measure('A known fixed target lies inside '+a*m+' of '+100*m+' simulated intervals, each labeled 95%.',
     'Compare observed coverage to nominal.',['Lower','Equal','Higher'],
     ['More than 5% miss.','Exactly 5% miss.','Fewer than 5% miss.'],k,a,'Observed coverage','%');
 },
 precision:t=>{
   const m=3+t,k=t%3,r=k+2;
   return measure('At n = '+m+' independent readings a fixed-confidence z interval with known SD has margin M. Aim for M/'+r+'.',
     'How should the sample size change?',['Multiply by four.','Multiply by nine.','Multiply by sixteen.'],
     ['Halving the margin squares the factor two.','The target requires squaring a factor of three.','One quarter of the margin requires four times the square root of n.'],k,m*r*r,'Required sample size','readings');
 },
 capital07:scenario('What needs attention first?',[
   ['Each of @ studies reports a narrow interval from a sensor known to read 6 ms high.','Calibrate the instrument.','A systematic shift survives a larger sample.'],
   ['Each study treats @ replicate readings on one station as independent stations.','Account for clustering.','Repeated readings share station effects.'],
   ['Each of @ reports draws an independent random sample under the exact normal model with known variance and a prespecified 95% z procedure.','Allow for occasional misses.','Correct long-run coverage need not be 100%.']
 ])
 });
})(globalThis);

(function(w){
 'use strict';
 const {scenario,measure}=w.StatTransfers;
 Object.assign(w.StatNewCases,{
 hypotheses:scenario('Which alternative should the protocol specify for the mean change Δ?',[
   ['An increase of any size matters. The protocol defines change as new minus old over @ stations.','Δ > 0','Only a positive change addresses the objective.'],
   ['Either direction matters for the @ stations. The reference change is zero.','Δ ≠ 0','Both departures matter.'],
   ['The @ stations must reduce delays. The protocol uses new minus old.','Δ < 0','Shorter delays give a negative change.']
 ]),
 randomization:scenario('Under a sharp null, which reassignment respects the original design?',[
   ['@ pairs each got one control and one treatment by independent fair coin flips.','Swap labels within pairs.','Each pair always has one of each label.'],
   ['Select @ out of ~ stations uniformly for treatment without restrictions.','Shuffle labels across stations with fixed totals.','Every subset of the assigned size was possible.'],
   ['Randomize @ entire classrooms to programs. Students share a classroom label.','Reassign whole classrooms under the original rule.','Classrooms received the treatment as units.']
 ]),
 pvalues:t=>{
   const n=100*(t+5),k=t%3,extreme=(t+5)*[2,5,12][k];
   return measure('In an exact finite randomization distribution, '+extreme+' of '+n+' equally likely allocations are at least as extreme as observed under the null.',
     'Where is the exact tail probability relative to 0.05?',['Below','Equal','Above'],
     ['Fewer than five in a hundred allocations qualify.','One in twenty allocations qualifies.','More than five in a hundred qualify.'],k,extreme/n,'Exact p-value','probability',.0001);
 },
 effects:t=>{
   const n=t+6,k=t%3,a=[1,n-2,n+1][k],b=a+4;
   return measure('A positive gain of '+n+' ms is the minimum useful effect. Its confidence interval is ['+a+', '+b+'] ms.',
     'How does the interval compare with that target?',['All smaller','Spans the target','All larger'],
     ['The upper bound falls short.','Both useful and smaller improvements fit.','Even the lower bound exceeds it.'],k,a-n,'Lower bound minus target','ms');
 },
 errors:scenario('How should the decision be classified?',[
   ['A test on @ samples rejects a true null hypothesis.','Type I error','A false positive occurred.'],
   ['A specified nonzero difference is real, but the test on @ samples does not reject zero.','Type II error','A real departure was missed.'],
   ['A test on @ samples rejects a false null.','Correct detection','The declared departure exists.']
 ]),
 power:scenario('At the same actual nonzero effect, how should power change for a two-sided normal z test?',[
   ['Raise the independent sample size from @ to ~ while holding variance and α fixed.','Increase','A smaller standard error separates signal from noise.'],
   ['Keep @ readings and the variance fixed. Reduce α from 0.05 to 0.01.','Decrease','Stronger evidence is now required.'],
   ['Convert all @ data values, the target and known SD from seconds to milliseconds. Keep α fixed.','Stay the same','The standardized distance is unchanged.']
 ]),
 multiplicity:t=>{
   const n=5+t,k=t%3,m=[n,2*n,1][k];
   return measure('A plan protects one family at 0.05 with equal Bonferroni allocation. It contains '+['all '+n+' primary endpoints','both primary contrasts on each of '+n+' endpoints','one primary contrast, with '+n+' plots explicitly descriptive'][k]+'.',
     'Which divisor belongs to this family?',['Number of endpoints','Twice the number of endpoints','One'],
     ['One test is planned per endpoint.','Each endpoint contributes two tests.','Only one claim is confirmatory.'],k,.05/m,'Threshold per test','probability',.00000001);
 },
 capital08:scenario('What is the first repair to the claim?',[
   ['The smallest of @ unadjusted p-values is reported as the only planned test.','Disclose the whole search and adjust.','Selection gave several chances to find a small value.'],
   ['A team testing @ sites writes that p = .02 proves the null has a 2% chance.','Explain the tail probability under the null.','The analysis conditions on the hypothesis.'],
   ['An underpowered test at @ sites gives p = .18. The report declares equivalence.','Specify equivalence bounds and examine precision.','Non-rejection can coexist with material differences.']
 ]),
 independent:t=>{
   const n=10+t,k=t%3,a=n+2*k-2;
   return measure('Independent groups with different variances have means A = '+a+' and B = '+n+' s. Mira plans a Welch comparison.',
     'What is the direction of the observed contrast A − B?',['Negative','Zero','Positive'],
     ['A is faster on average.','The sample means match despite unequal spreads.','A is slower on average.'],k,a-n,'Difference of means','s');
 },
 paired:t=>{
   const n=t+6,k=t%3,d=k-1;
   return measure('On '+n+' machines measured twice, '+(n-1)+' changes are '+d+' ms each and the final change is '+(2*d)+' ms.',
     'Which way does the average paired change point?',['Down','Neither','Up'],
     ['The matched differences are negative.','All matched differences are zero.','The matched differences are positive.'],k,d*(n+1)/n,'Mean change','ms',.001);
 },
 categorical:t=>{
   const n=5+t,k=t%3;
   return measure('A 2 × 2 table has '+4*n+' observations. The first row and first column each total '+2*n+'. Their shared cell contains '+(n+k-1)+'.',
     'Compare the cell with its expected count under independence.',['Below','Equal','Above'],
     ['Its observed share is under one quarter.','Its share is the product of the two marginal shares.','It has more than a quarter of the observations.'],k,n,'Expected count','records');
 },
 anova:scenario('Which conclusion or action fits this omnibus analysis?',[
   ['A valid one-way ANOVA across @ groups rejects equal means.','At least one population mean differs.','The joint null requires all means to match.'],
   ['A valid one-way ANOVA across @ groups fails to reject equality.','Insufficient evidence of a mean difference','The test has not established equivalence.'],
   ['After omnibus rejection in @ groups the team asks how to locate pairwise differences. Recommend a next step.','Use multiplicity-aware comparisons.','The omnibus result does not identify the differing pairs.']
 ]),
 factorial:t=>{
   const n=t+4,k=t%3,d=(k-1)*2;
   return measure('The estimated effect of filter B versus A is '+n+' ms in dry air and '+(n+d)+' ms in humid air.',
     'How does humidity modify this estimated contrast?',['Weakens it','Leaves it unchanged','Strengthens it'],
     ['The second contrast is smaller.','Both simple effects are equal.','The second contrast is larger.'],k,d,'Humid minus dry contrast','ms');
 },
 repeated:scenario('Which dependence structure must the model respect?',[
   ['Each of @ independently recruited people completes three different timed tasks.','Repeated observations within people only, with no shared clusters','Each person contributes several outcomes.'],
   ['Three groups each contain @ independently recruited, distinct people measured once.','Independent groups','No person or cluster is shared.'],
   ['In @ schools, many pupils each finish three tasks.','Repeated observations within pupils, nested in schools','Pupils and their schools can both contribute shared variation.']
 ]),
 alternatives:scenario('Choose the most defensible repair.',[
   ['Two independent approximately normal groups of @ and ~ observers have very unequal variances. Compare means.','Use a Welch test.','Each group can contribute its own variance estimate.'],
   ['A single dubious entry dominates the mean for @ sensors. Its raw source is available.','Verify it and report sensitivity.','Evidence about its validity matters before exclusion.'],
   ['@ operators rate two interfaces on an ordinal scale. Only the direction of non-tied changes matters.','Consider a paired sign test.','Direction is preserved without assuming equal gaps between categories.']
 ]),
 capital09:scenario('What design fact should guide the interaction analysis?',[
   ['@ independent operators each try all four combinations of two binary factors.','Compute one difference of differences per operator.','Both factors vary within each operator.'],
   ['A switch is randomly assigned at the level of @ whole crews. Every operator in each crew tries both light levels.','Compare light contrasts across assigned crews.','The switch was randomized at crew level.'],
   ['@ independent operators per combination each see only one of four randomized conditions.','Fit a between-operator factorial model.','No operator supplies a within-person contrast.']
 ]),
 linear:t=>{
   const k=t%3,b=k-1,n=t+8;
   return measure('Across 1–8 minutes, the fitted response is '+n+' + ('+b+') × minutes.',
     'What happens to the fitted mean as time increases?',['Falls','Holds steady','Rises'],
     ['The fitted slope is negative.','The fitted slope vanishes.','The fitted slope is positive.'],k,n+5*b,'Fitted mean at five minutes','units');
 },
 multiple:t=>{
   const k=t%3,b=k-1,n=t+6;
   return measure('The fitted score is '+n+' + 3x + ('+b+')y. Hold x fixed and increase y by two units.',
     'What happens to the fitted score?',['Decreases','No change','Increases'],
     ['The partial y slope is negative.','The y coefficient equals zero.','The partial y slope is positive.'],k,2*b,'Fitted change','points');
 },
 residuals:scenario('What should be investigated first?',[
   ['Residuals from @ runs spread out like a fan as fitted values rise.','Changing variance','The size of typical errors depends on the fitted level.'],
   ['At @ distinct settings, residual means trace a U shape.','Missing curvature','The errors vary systematically with the predictor.'],
   ['Residuals from @ consecutive timestamps come in long runs of the same sign.','Serial dependence','Neighboring errors tend to move together.']
 ]),
 adjustment:scenario('Which interpretation of the coefficient is defensible?',[
   ['Across @ sites a pooled slope is positive, but the slope within every site is negative.','Investigate a grouping reversal.','Between-site differences can dominate the pooled result.'],
   ['For @ sites an assigned intervention changes practice time, which then affects performance. Practice time enters the regression.','The adjusted association can omit part of the total effect.','Practice time is on the proposed causal pathway.'],
   ['In @ sites exposure never varies within site. The model includes an indicator for every site.','A separate exposure slope cannot be identified.','Site indicators already encode all exposure variation.']
 ]),
 interaction:t=>{
   const k=t%3,b=k-1,n=t+5;
   return measure('Model the mean by '+n+' + 3x + 2z + ('+b+')xz, with z = 0 or 1.',
     'Compared with z = 0, how does z = 1 change the slope on x?',['Lowers it','Leaves it alone','Raises it'],
     ['The product coefficient is negative.','The product coefficient is zero.','The product coefficient is positive.'],k,3+b,'Slope when z = 1','units per x');
 },
 logistic:t=>{
   const n=t+5,k=t%3,a=n+k-1;
   return measure('A binary model gives success odds '+a+' to '+n+' for the next transmission.',
     'Compare the fitted probability with one half.',['Below','Equal','Above'],
     ['Success odds are less than one.','Success and failure have equal odds.','Success odds exceed one.'],k,a/(a+n),'Success probability','fraction',.001);
 },
 validation:scenario('Which holdout best represents the planned use?',[
   ['A network trains on @ stations and must predict at new stations.','Hold out whole stations.','Splitting rows can leak a station baseline.'],
   ['Using @ months of past observations, forecast the next month.','Train earlier and test later.','The forecast cannot depend on future outcomes.'],
   ['The team repeatedly tuned features on a validation set of @ records and now wants a final performance estimate.','Reserve a new untouched test set.','Selection has already adapted to the validation data.']
 ]),
 capital10:t=>{
   const k=t%3,n=t+9,a=k+1;
   return measure('Two held-out observations are '+n+' and '+(n+4)+'. Model A predicts '+(n+a)+' and '+(n+4-a)+'. Model B misses each by 2 units.',
     'Which forecast has the smaller mean absolute error?',['A','Tie','B'],
     ['Both of A’s errors are smaller in magnitude.','The absolute misses match despite their signs.','A misses both by more than two.'],k,a,'MAE of A','units');
 }
 });
})(globalThis);
