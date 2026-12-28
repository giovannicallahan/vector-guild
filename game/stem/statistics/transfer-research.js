/* Research, modeling and computation. Each response combines a decision
   with the design fact or measurement that justifies it. */

(function(w){
 'use strict';
 const {scenario,measure}=w.StatTransfers;
 Object.assign(w.StatNewCases,{
 matrix:t=>{
   const n=t+5,k=t%3,x=n+k-1;
   return measure('Apply the row [1, −1] to the column ['+x+', '+n+']ᵀ.',
     'What sign will the score have?',['Negative','Zero','Positive'],
     ['The second coordinate is larger.','The two products cancel.','The first coordinate is larger.'],k,x-n,'Row times column','points');
 },
 matrixcov:t=>{
   const n=t+8,k=t%3,c=k-1;
   return measure('The covariance matrix has rows ['+n+', '+c+'] and ['+c+', '+(n+1)+'].',
     'How do the centered channels vary together?',['Negative covariance','Zero covariance','Positive covariance'],
     ['The cross term is below zero.','The off-diagonal term vanishes.','The cross term is above zero.'],k,n,'Variance of channel one','squared units');
 },
 scaling:scenario('Which preparation fits the scientific goal?',[
   ['@ sensors use unrelated scales. The goal is equal initial variance for all varying channels.','Center and divide each channel by its SD.','Changing units alone should not change its influence.'],
   ['@ sensors share units. A real difference in physical variance should determine which directions dominate.','Center and retain the physical scale.','Standardizing would erase the variance differences of interest.'],
   ['One channel is constant in all @ measurements. The plan calls for unit variance.','Set that channel aside before standardizing.','Its sample SD is zero.']
 ]),
 pca:t=>{
   const n=t+6,k=t%3,v=[2*n,3*n,5*n][k];
   return measure('A centered cloud has two covariance eigenvalues '+v+' and '+n+'. The target is at least 75% of the variance.',
     'How does the first axis compare with the target?',['Below','Exactly enough','Above'],
     ['The leading eigenvalue is less than triple the second.','The eigenvalues have a three to one ratio.','The leading eigenvalue exceeds triple the second.'],k,v/(v+n),'Variance fraction retained','fraction',.001);
 },
 factor:t=>{
   const k=t%3,b=[.4,.7,.9][k];
   return measure('In dataset '+(6+t)+', a standardized sensor has loading '+b+' on a single unit-variance factor. Its residual is independent.',
     'How much of the sensor variance is shared?',['Under a quarter','Between a quarter and a half','Over a half'],
     ['The square of the loading is below 0.25.','The squared loading is just under 0.5.','The squared loading exceeds 0.5.'],k,b*b,'Communality','fraction',.001);
 },
 manova:scenario('Choose a defensible interpretation or method.',[
   ['@ independent units per group provide two correlated continuous responses. Test equality of the group mean vectors under standard assumptions.','Consider MANOVA.','The target is a joint difference in several means.'],
   ['MANOVA on @ instruments rejects the joint null. No follow-ups have been done.','A difference in at least one mean vector is supported.','A joint rejection does not establish every individual difference.'],
   ['Each of @ participants provides three paired response vectors. The analyst proposes treating all rows as independent.','Model the within-person dependence.','Subject baselines can recur in different rows.']
 ]),
 capital11:t=>{
   const n=t+6,k=t%3,m=[5,7,9][k];
   return measure('Eigenvalues of the covariance matrix are '+[6*n,3*n,n].join(', ')+'. Retain at least '+m*10+'% using the fewest components.',
     'Where does the second axis put cumulative retention relative to the target?',['At least 30 points above','20 points above','Exactly on target'],
     ['Nine tenths exceeds one half by 40 points.','Nine tenths exceeds seven tenths by 20 points.','The first two account for nine tenths, matching the 90% target exactly.'],k,k?2:1,'Minimum components','axes');
 },
 prior:t=>{
   const n=t+4,k=t%3,b=n+1-k;
   return measure('Before the first observation, a rate has a Beta('+n+', '+b+') distribution.',
     'How does the prior mean compare with 0.5?',['Below','Equal','Above'],
     ['The second shape is larger.','The shapes match.','The first shape is larger.'],k,n/(n+b),'Prior mean','probability',.001);
 },
 likelihood:t=>{
   const n=t+7,k=t%3,x=n+k-1;
   return measure('There were '+x+' successes in '+(2*n)+' independent Bernoulli trials. Compare p = 2/3 with p = 1/3.',
     'Which candidate has greater likelihood?',['One third','Neither','Two thirds'],
     ['Failures outnumber successes.','Swapping the two probabilities leaves the product unchanged.','Successes outnumber failures.'],k,[.25,1,4][k],'Likelihood at 2/3 divided by likelihood at 1/3','ratio');
 },
 posterior:t=>{
   const n=t+6,k=t%3,a=n+k-1;
   return measure('Begin with Beta(2, 2). In a binomial sample observe '+a+' successes and '+n+' failures.',
     'Which way does the posterior mean move?',['Down','No change','Up'],
     ['Failures add more weight.','Both shapes increase by the same amount.','Successes add more weight.'],k,(2+a)/(4+n+a),'Posterior mean','probability',.001);
 },
 credible:t=>{
   const n=t+11,k=t%3,l=[.22,.42,.65][k],h=l+.14;
   return measure('Study '+n+' reports a central equal-tailed 90% interval for a continuous posterior ['+l.toFixed(2)+', '+h.toFixed(2)+'] for a rate under its declared model.',
     'Where does the interval lie relative to 0.5?',['Entirely below','Spans it','Entirely above'],
     ['The upper quantile is below 0.5.','The two quantiles bracket 0.5.','The lower quantile exceeds 0.5.'],k,.05,'Posterior mass above the upper quantile','fraction',.001);
 },
 prediction:t=>{
   const n=6+t,k=t%3,a=k+1;
   return measure('A shared event probability now has posterior Beta('+a+', 2). Forecast successes in '+4*n+' further conditionally independent trials.',
     'Where is the expected count relative to half the trials?',['Below','At half','Above'],
     ['The posterior mean rate is less than a half.','Both posterior shapes equal two.','The first posterior shape exceeds the second.'],k,4*n*a/(a+2),'Predictive mean','successes',.001);
 },
 sensitivity:t=>{
   const n=t+5,k=t%3,x=[n-1,n,n+1][k];
   return measure('Observe '+x+' successes in '+2*n+' trials. Compare posterior means starting at Beta(1, 1) and Beta(6, 6).',
     'What does the stronger symmetric prior do to the mean?',['Raises it','Leaves it at 0.5','Lowers it'],
     ['It pulls a lower estimate toward the center.','Both data and priors are balanced.','The observed proportion is above the shared prior mean.'],k,(6+x)/(12+2*n),'Mean with stronger prior','probability',.001);
 },
 capital12:t=>{
   const n=t+6,k=t%3,x=[n-3,n,n+3][k];
   return measure('A release needs a posterior mean strictly above 0.5 under both Beta(4, 1) and Beta(1, 4). Data contain '+x+' successes in '+2*n+' trials.',
     'Which priors clear the release threshold?',['Neither','First only','Both'],
     ['Even the optimistic update falls short.','Only the optimistic update exceeds half.','The pessimistic update also exceeds half.'],k,(1+x)/(2*n+5),'Lower posterior mean','probability',.001);
 },
 units:scenario('What should be drawn with replacement?',[
   ['@ independent people have a before and after record. Estimate the average paired difference.','Whole pairs','Both visits belong to one sampling unit.'],
   ['@ independent stations each give a dependent series. Inference concerns a population of stations.','Whole station series','Within-station fluctuations need to stay together.'],
   ['@ independent devices each contribute exactly one measurement from the same distribution.','Single rows','Each row is a complete independent unit.']
 ]),
 bootstrap:t=>{
   const n=5+t,k=t%3,m=[n,n-1,n][k];
   return measure('Start from '+n+' independent readings. A proposed resample draws '+m+' values '+(k===2?'without':'with')+' replacement.',
     'Does this follow the ordinary n-out-of-n nonparametric bootstrap?',['Yes','Wrong resample size','Wrong replacement rule'],
     ['Both size and replacement agree.','One draw is missing.','Permuting all observations fixes the sample mean.'],k,n,'Required draws per ordinary resample','draws');
 },
 permutation:scenario('How should the null reference be constructed?',[
   ['Randomize @ independent matched pairs by one fair coin per pair. Test a sharp null.','Exchange labels within each pair.','Assignments were constrained inside pairs.'],
   ['Allocate exactly @ of ~ independent units uniformly to one group under complete randomization. Test a sharp null.','Freely permute labels across all units with fixed group sizes.','The design fixes the two group counts.'],
   ['For @ years a single sensor has a persistent trend. There was no random assignment. A colleague shuffles every timestamp freely.','Question unrestricted exchangeability.','Time structure can make the order informative under the null.']
 ]),
 mcerror:t=>{
   const n=10+t,k=t%3,r=k+2;
   return measure('With independent draws of fixed variance, increase simulation size from '+n*n+' to '+n*n*r*r+'.',
     'What is the new Monte Carlo standard error as a fraction of the previous one?',['One half','One third','One quarter'],
     ['Four times the draws double the square root.','Nine times the draws triple the square root.','Sixteen times the draws quadruple the square root.'],k,1/r,'New divided by previous error scale','ratio',.001);
 },
 mcmc:t=>{
   const n=t+3,k=t%3,u=(n+.5)/(n+2),v=[n/(n+2),(n+1)/(n+2),1.4][k];
   return measure('With a symmetric proposal and no ties the proposed-to-current target density ratio is '+v.toFixed(6)+'. Draw U = '+u.toFixed(6)+'.',
     'What happens on this Metropolis step?',['Repeat the current state.','Accept this proposal with a ratio below one.','Accept with certainty.'],
     ['The uniform draw exceeds the acceptance probability.','The draw is below the ratio and the ratio is below one.','The ratio is above one and the probability is capped.'],k,Math.min(1,v),'Acceptance probability','probability',.0001);
 },
 convergence:scenario('What is the strongest defensible claim?',[
   ['Four chains from dispersed starts of @ thousand draws each stay near different modes.','Investigate poor mixing.','Dispersed starts have not explored the same regions.'],
   ['Four chains of @ thousand draws overlap, but neighboring states remain very similar and effective sample size is low.','Quantify Monte Carlo error and improve efficiency.','Many stored states need not mean many independent draws.'],
   ['Four dispersed chains of @ thousand draws show stable traces and strong bulk and tail diagnostics.','The diagnostics are reassuring, with limits.','No finite set of checks proves all regions have been explored.']
 ]),
 capital13:scenario('What should the reproducibility audit flag?',[
   ['@ simulations share a seed but use different pseudorandom generator algorithms.','Record the generator and version.','A seed alone does not define the stream.'],
   ['@ chains begin at the same state and reuse exactly the same stream.','Use independent streams and dispersed starts.','Perfect agreement can come from duplicate simulations.'],
   ['A study multiplies simulation draws by @ and claims its observational sample is now larger.','Separate numerical precision from study uncertainty.','More computation supplies no additional participants.']
 ])
 });
})(globalThis);

(function(w){
 'use strict';
 const {scenario,measure}=w.StatTransfers;
 Object.assign(w.StatNewCases,{
 hierarchy:t=>{
   const n=t+4,k=t%3,a=n+k-1;
   return measure('Two schools have means 20 and 40 across all '+a+' and '+n+' students respectively. Compare an equally weighted school average to the average student score.',
     'Relative to the school average, the student average is…',['Higher','Equal','Lower'],
     ['More students attend the higher-scoring school.','The schools have equal enrollment.','More students attend the lower-scoring school.'],k,(20*a+40*n)/(a+n),'Student average','points',.001);
 },
 mixed:scenario('Which model term directly addresses the pattern?',[
   ['@ stations differ in baseline delay but appear to have the same time slope.','A station random intercept','A common shift affects every visit to a station.'],
   ['@ stations differ in how quickly delays change over time, even after accounting for baseline.','A station random slope for time','Time effects vary across the stations.'],
   ['After baseline and slopes are modeled at @ stations, residuals remain correlated across neighboring visits.','A residual correlation structure','Within-station ordering still carries information.']
 ]),
 pooling:t=>{
   const n=t+5,k=t%3,x=20+(k-1)*6;
   return measure('A partial-pooling estimate uses '+n+' parts local mean '+x+' and two parts network mean 20.',
     'Relative to the raw local value, how does the estimate move?',['Up','No change','Down'],
     ['The network level is higher.','Both levels match.','The network level is lower.'],k,(n*x+40)/(n+2),'Pooled estimate','units',.001);
 },
 comparison:t=>{
   const n=t+8,k=t%3,x=n+k-1;
   return measure('Two models were evaluated on the same held-out sites. Their mean losses are '+x+' for A and '+n+' for B. Lower is better.',
     'Which achieved lower observed test loss?',['A','Tie','B'],
     ['A has the smaller average error.','The held-out means match.','B has the smaller average error.'],k,x-n,'A minus B','loss units');
 },
 missing:t=>{
   const n=2*(t+6),k=t%3,m=n/2,d=[0,m/2,m][k];
   return measure('There are '+n+' recorded outcomes, half successes, and '+(2*m)+' missing. Assume '+(2*d)+' successes among those missing.',
     'How does this scenario compare with the complete-record rate?',['Lower','Equal','Higher'],
     ['The missing group has fewer successes proportionally.','Both groups have equal success fractions.','Successes are more frequent in the missing group.'],k,(n/2+2*d)/(n+2*m),'Combined success fraction','fraction',.001);
 },
 predictive:scenario('Which model feature should be checked first?',[
   ['Across @ sites the observed zero count exceeds all but 1% of replicated zero counts.','Frequency of zeros','The fitted model seldom reproduces as many zero outcomes.'],
   ['In @ sites the mean looks typical, but the observed maximum far exceeds almost all simulated maxima.','Upper-tail fit','A typical center can hide unusually large extremes.'],
   ['Over @ weeks the data have much longer streaks than the replicated series, with similar overall totals.','Serial dependence','A good aggregate fit can miss time ordering.']
 ]),
 robustness:t=>{
   const n=t+3,k=t%3,d=[-2,0,2][k];
   return measure('A disputed reading raises the reported positive mean change to '+n+' units. Omitting it gives '+d+' units.',
     'What happens to the positive direction without that reading?',['Reverses','Vanishes','Persists'],
     ['The remaining estimate is negative.','The remaining estimate is exactly zero.','Both estimates exceed zero.'],k,n-d,'Original minus reduced estimate','units');
 },
 capital14:scenario('Choose the most relevant sensitivity check.',[
   ['@ operators repeat tasks. Slower workers submit fewer trials and the target gives each worker equal weight.','Compare operator-weighted and trial-weighted summaries.','Pooling all trials weights prolific operators more.'],
   ['@ operators experience the hardest condition only at the end.','Examine period effects and redesign the ordering.','Condition and fatigue cannot be separated cleanly.'],
   ['@ operators have missing timings after timeouts. The analysis discards timeouts.','Vary assumptions about unobserved times.','The missingness mechanism may select slower trials.']
 ]),
 question:scenario('Which element is missing from the research question?',[
   ['Among @ registered operators, does display B versus A improve performance? No measure is named.','A measurable outcome','Performance could mean speed or accuracy.'],
   ['By how many milliseconds is display B faster for @ registered operators? No reference display is named.','A comparison condition','A change needs a specified reference.'],
   ['Does B reduce mean delay versus A? A sample size of @ is set, but nobody says whom the study should represent.','A target population','A sample size is not a definition of eligibility.']
 ]),
 plan:scenario('How should this decision be documented?',[
   ['The team records its primary contrast before opening any of the @ data files.','A prespecified analysis','The decision precedes access to outcomes.'],
   ['The team inspects @ effects and declares only the largest to be its original prediction.','A result selected after inspection','Outcome-driven selection changes the interpretation.'],
   ['After signing the plan a timestamp bug is found in @ records. A correction is possible.','A documented amendment and sensitivity check','Preserve the original rule and disclose why it changed.']
 ]),
 study:scenario('What does this assignment permit?',[
   ['All @ operators perform the low-load task first and high-load task last.','Load can be confounded with order.','The same sequence applies to everyone.'],
   ['The ~ operators are randomly split equally across AB and BA sequences.','First-position exposure is balanced.','Each condition appears first equally often.'],
   ['@ experienced operators receive A and @ new operators receive B with no overlap.','Experience can be confounded with condition.','No experience group contains both conditions.']
 ]),
 quality:t=>{
   const n=t+15,k=t%3,r=n+k-1;
   return measure('A log should have '+n+' unique trials. It has '+(r+2)+' rows including exactly two redundant copies. Remove the copies.',
     'How does the distinct count compare with the plan?',['One short','Matches','One extra'],
     ['The unique count falls below the plan.','Every excess row was a duplicate.','An additional distinct trial remains.'],k,r,'Unique trials','trials');
 },
 reproducible:scenario('What does this check establish?',[
   ['A colleague reruns the exact archived script and inputs for @ sessions and obtains the same table.','Computational reproduction','The data and procedure were held fixed.'],
   ['A colleague generates @ new synthetic sessions with a different seed under the same design.','A synthetic replication','New draws can vary while the model stays fixed.'],
   ['A colleague recruits @ new volunteers using the documented protocol.','A new empirical replication','The observations come from additional people.']
 ]),
 visualization:scenario('Which graphic best matches the question?',[
   ['For @ operators show which individuals improved between two displays.','A paired slope plot','Each line preserves the same operator across settings.'],
   ['For @ operators show uncertainty in an estimated interaction relative to zero.','A contrast estimate with an interval and zero line','The comparison and its uncertainty share one scale.'],
   ['For @ operators compare fractions correct across conditions with unequal denominators.','Proportions with their denominators','Raw correct counts confound accuracy with trial count.']
 ]),
 interpretation:t=>{
   const n=t+10,k=t%3,half=t+2,a=[-n-2*half,-half,n][k],b=a+2*half;
   return measure('For revised minus original latency the confidence interval is ['+a+', '+b+'] ms. Accuracy was not measured.',
     'Which statement stays within the evidence?',['The interval favors faster responses.','The interval allows either direction.','The interval favors slower responses.'],
     ['Every included change reduces time.','The interval spans zero.','Every included change increases time.'],k,half,'Half-width','ms');
 },
 critique:scenario('Which check directly addresses this rival explanation?',[
   ['An apparent benefit might reflect one exceptional operator among @ people.','Repeat the estimate omitting each operator in turn.','This reveals dependence on a single participant.'],
   ['The revised condition always follows practice for all @ operators.','Randomize or counterbalance the sequence in a replication.','The existing design ties practice to the new condition.'],
   ['Several of @ operators may have traded accuracy for speed.','Examine participant-level correctness alongside latency.','Response time alone cannot establish accuracy.']
 ]),
 capital15:scenario('Which change is essential to a defensible report?',[
   ['@ participants supplied all four task cells. The time analysis treats the four cells as unrelated groups.','Preserve the repeated-measures design.','The same people supply all four means.'],
   ['@ participants supplied one correct or incorrect response each. The analysis treats the outcome as a response time in ms.','Model the binary response.','Correctness and elapsed time have different scales.'],
   ['An analysis of @ participants quietly dropped every timeout. No counts are shown.','Report omissions and evaluate sensitivity.','Missing times may depend on task difficulty.']
 ])
 });
})(globalThis);
