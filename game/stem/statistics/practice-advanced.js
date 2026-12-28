/* Each pair has a rehearsal and a new, independent field assignment.
   All numbers are synthetic. Tasks own their data, never the live lab state. */
(function(w){
 'use strict';
 const task=(kind,title,prompt,items,key,feedback,extras={})=>({kind,title,prompt,items,key,feedback,...extras});
 const order=(...args)=>task('order',...args);
 const multi=(...args)=>task('multi',...args);
 const classify=(title,prompt,items,options,key,feedback)=>task('classify',title,prompt,items,key,feedback,{options});
 const table=(title,prompt,items,key,unit,feedback)=>task('table',title,prompt,items,key,feedback,{unit,tolerance:0.001});
 Object.assign(w.StatPractical||(w.StatPractical={}),{
  validation:[
   classify('Seal the forecast inputs',
    'File a noon cloud forecast at 06:00 UTC. Tag each same-day field by when it reaches the station.',
    ['05:30 image received at 05:40','05:00 report received at 06:10','Noon observation received at 12:01','Sunrise schedule received at 00:00'],
    ['Available','Too late'],[0,1,1,0],
    'Use the time the station actually receives the field. A delay can disqualify an early reading.'),
   order('Repair a future test',
    'Train on April to predict May. Put the dependent steps in order. Keep May outcomes sealed until scoring.',
    ['Freeze predictions from the fitted model for May.','Score those predictions against May outcomes.','Reserve May and mark April as training.','Fit the model to the scaled April rows.','Learn scaling on the training set and apply it to both months.'],
    [2,4,3,0,1],
    'Split before learning any transformation. Fit only on transformed training records and score the frozen forecast once.')
  ],
  capital10:[
   table('Build an error report',
    'A frozen model predicts 12, 18 and 19 mm of rain. Later gauges record 11, 20 and 25 mm in that order. File the absolute gaps and their mean.',
    ['First gap','Second gap','Third gap','Held-out MAE'],[1,2,6,3],'mm',
    'Pair each forecast with the gauge from the same day. Take the size of each miss before averaging.'),
   multi('Issue a forecast certificate',
    'Tests stayed sealed until scoring. Select every model with a later test period, inputs available by noon and MAE at most 2 mm. Morning readings arrive at 09:00.',
    ['Later test, morning readings, 2 mm','Later test, evening totals, 0.2 mm','Random day split, morning readings, 1 mm','Later test, morning readings, 2.1 mm','Later test, morning readings, 1.8 mm'],
    [0,4],
    'Check the deadline, time split and error ceiling separately. A low error cannot rescue a model that uses future information.')
  ],
  pca:[
   classify('Place readings on an axis',
    'Centered sensor pairs project onto PC1 with weights (0.6, 0.8). Sort the four records by the sign of the score 0.6x + 0.8y.',
    ['(3, 4)','(4, −3)','(1, −2)','(−1, 2)'],
    ['Negative','Zero','Positive'],[2,1,0,2],
    'Keep the signs on the coordinates. A pair perpendicular to the axis projects to zero.'),
   multi('Reconcile two PCA exports',
    'The second program negates only the PC1 weights and all PC1 scores. The eigenvalues are distinct. Select every output that must stay the same.',
    ['PC1 variance share','Sign of every nonzero PC1 score','Reconstruction from score × weights','Distance between any two PC1 scores','Sign of every nonzero PC1 weight'],
    [0,2,3],
    'A reflected coordinate changes orientation. Two sign reversals cancel in the reconstructed vector, and distances are unchanged.')
  ],
  capital11:[
   classify('Allocate sensor bandwidth',
    'Transmit the fewest leading axes that retain at least 80% of training variance. The three shares for each array are in descending order.',
    ['North · 70%, 20%, 10%','Mesa · 85%, 12%, 3%','Bay · 42%, 32%, 26%','Ridge · 49%, 31%, 20%'],
    ['One axis','Two axes','Three axes'],[1,0,2,1],
    'Add consecutive shares from the left. Stop as soon as the total reaches the target, including equality.'),
   multi('Clear a fault detector',
    'Select every frozen sensor package retaining at least 90% of training variance AND detecting at least 18 of 20 previously unseen faults.',
    ['Ash · 99%, 15 detected','Cove · 91%, 19 detected','Dune · 89%, 20 detected','Gale · 90%, 18 detected','Pine · 87%, 17 detected'],
    [1,3],
    'Check fault detection separately from variance retained. A discarded direction can carry the fault signal.')
  ],
  posterior:[
   classify('Build the evidence log',
    'Update a Beta(a,b) model for first-contact success. Count only the first transmission of each survey probe. Exclude bench tests.',
    ['Probe 4 first attempt failed','Probe 4 retry connected','Bench test connected','Probe 9 first attempt connected'],
    ['Add 1 to a','Add 1 to b','Exclude'],[1,2,2,0],
    'Apply the eligibility rule first. A successful retry cannot turn an earlier failure into a first-contact success.'),
   table('Pass the update forward',
    'Independent trials share one rate. Start with Beta(2,3). Batch A has 3 hits in 4 trials. Batch B adds 1 hit in 4 trials. Fill both posterior shapes after each batch.',
    ['a after A','b after A','a after A and B','b after A and B'],[5,4,6,7],'shape units',
    'Carry the first posterior into the next batch. Add hits to a and misses to b without adding the prior again.')
  ],
  capital12:[
   classify('Audit the release threshold',
    'For each detector, two prior histories give the listed posterior probabilities that sensitivity exceeds 0.8. Each history passes at probability ≥ 0.95. Count the passes.',
    ['Alpha · 0.97 and 0.96','Beta · 0.99 and 0.90','Gamma · 0.72 and 0.91','Delta · 0.95 and 0.98'],
    ['Neither','One','Both'],[2,1,0,2],
    'The entries are already tail probabilities. Compare each to the required confidence in exceeding the performance target.'),
   multi('Certify relay lots',
    'Each lot has independent trials at one rate. Analyze it separately with Beta(2,2) and Beta(1,3). Select every lot whose posterior mean reaches 0.60 under both priors.',
    ['Lot F · 4 hits in 5','Lot J · 5 hits in 6','Lot K · 6 hits in 8','Lot R · 8 hits in 10','Lot V · 12 hits in 18'],
    [1,3],
    'For each history divide the updated hit shape by the sum of both updated shapes. The lower of the two means decides eligibility.')
  ],
  mcmc:[
   order('Program one transition',
    'Order one symmetric Metropolis step. The current state has positive target density. The uniform draw is supplied.',
    ['Compare the draw with that probability to decide the move.','Generate a candidate from the current state.','Cap that ratio at 1 for the acceptance probability.','Append the selected state, even on rejection.','Divide candidate density by current density.'],
    [1,4,2,0,3],
    'The proposed state determines the ratio. Use the capped probability for the decision. Every step supplies a retained state.'),
   table('Recover a chain trace',
    'States 1, 2, 3 have target weights 2, 6, 3. Start at 2. Propose either other state equally. Accept if u is below min(1, proposed weight ÷ current weight). Record the retained state after each step.',
    ['Propose 3 · u = 0.60','Propose 1 · u = 0.20','Propose 3 · u = 0.70','Propose 2 · u = 0.99'],
    [2,1,3,2],'state ID',
    'After a rejection, keep the previous state in the trace and use its weight for the next comparison.')
  ],
  capital13:[
   classify('Label the replication runs',
    'Original run uses generator G1, stream A, 400 Bernoulli trials and p = 0.2. Stream B is independent. Unlisted settings are unchanged. Classify each rerun.',
    ['G1, stream A reset to the start','G1, stream B from its start','Stream A reset, p = 0.3','Stream B, 800 trials'],
    ['Exact replay','Independent repeat','Changed design'],[0,1,2,2],
    'A replay restarts the identical random stream. An independent repeat keeps the design but changes the stream.'),
   table('Budget the simulation error',
    'A simulator averages independent Bernoulli draws at p = 0.5. Report the theoretical standard error of the simulated percentage at each run length, in percentage points.',
    ['100 draws','400 draws','2,500 draws'],[5,2.5,1],'percentage points',
    'Use 100 × √(p(1 − p) ÷ n). Four times as many independent draws halves this standard error.')
  ],
  missing:[
   classify('Audit dropped timings',
    'Assign the most specific missingness description. Shift is recorded for everyone. Delay is the outcome.',
    ['A fair coin independent of all data erases a timing.','Loss varies by shift only. Within shift, delay has no effect.','Even within a shift, long delays cause more losses.'],
    ['MCAR','MAR, varies by shift','MNAR'],[0,1,2],
    'Distinguish random loss, selection explained by observed shift, and additional dependence on the missing delay.'),
   table('Test a delay claim',
    'Five scheduled delays are 3 s, 4 s, 5 s and two blanks. For each scenario fill both blanks with the stated value. Enter the mean of all five delays.',
    ['Both gaps at 3 s','Both gaps at 8 s','Both gaps at 14 s'],[3.6,5.6,8],'s',
    'Keep every scheduled delay in the denominator. Each result depends on an assumption about the two unseen delays.')
  ],
  capital14:[
   table('Give observers equal weight',
    'Complete the timing report. A recorded 2 and 4 s. B recorded 6 s. C recorded 8, 9 and 10 s. Give each observer equal weight in the final estimate.',
    ['A mean','B mean','C mean','Mean of observer means'],[3,6,9,6],'s',
    'Average within each observer first. Pooling all visits would give C three times the weight of B.'),
   classify('Repair the timing model',
    'Route each distinct finding to the analysis that directly addresses it. Several visits belong to each observer.',
    ['Observers differ in baseline time but have parallel trends.','Observers improve at different rates over visits.','Loss still depends on unseen slow times after adjustment.'],
    ['Explore random time slopes','Investigate informative dropout','Allow random intercepts'],[2,0,1],
    'Separate variation in starting level from variation in change. Modeling within-person correlation alone does not explain selective dropout.')
  ]
 });

 // Held-out applications use simulated observations and independent designs.
 Object.assign(w.StatPracticalRetry||(w.StatPracticalRetry={}),{
  validation(t,{draw,classify}){
   const cut=15+t%30,early=draw(2,10),late=draw(1,12);
   const time=m=>'08:'+String(m).padStart(2,'0');
   return classify('Check availability at issue time',
    'Issue a 09:00 fog prediction at '+time(cut)+' today. Use only readings already delivered by then, including arrivals exactly at the deadline. Label the actual outcome separately.',
    ['The outcome itself','Available input','Too late for this forecast'],
    [['09:00 fog observation for today',0],['Dawn temperature received at '+time(cut),1],
     ['Wind at '+time(cut-early)+' received at '+time(cut+late),2],['Yesterday’s fog report received at '+time(cut-early),1]],
    'Compare delivery time with issue time. An earlier measurement can arrive too late. The future event being predicted belongs in the evaluation.');
  },
  capital10(t,{draw,order,shuffle}){
   const base=1+t%6;
   const rows=shuffle(['Fjord','Mesa','Gulf','Pier']).map((site,i)=>{
     const sum=3*base+3*i,a=draw(1,sum-1),b=draw(1,sum-a);
     return [site+' · '+[-a,b,sum-a-b].join(', ')+' mm',(t%2?-1:1)*sum/3];
   });
   return order('Rank frozen forecasts',
    'Each model reports three signed rainfall errors on the same held-out days. Rank the models by mean absolute error from '+(t%2?'largest to smallest.':'smallest to largest.'),
    rows,'Take the magnitude of every error before averaging within each model. Equal sample sizes make the sums directly comparable.');
  },
  pca(t,{draw,table}){
   const x=1+t%13,y=draw(1,8),sign=t%2?1:-1,score=(3*x+sign*4*y)/5;
   return table('Reconstruct one centered point',
    'The centered pair is ('+x+', '+y+'). A unit loading for PC1 is (0.6, '+(sign*.8)+'). Keep only PC1. Use this orientation and leave the reconstruction centered.',
    'sensor units',[['Signed PC1 score',score],['Reconstructed x',score*.6],['Reconstructed y',score*sign*.8]],
    'Take the dot product to get a signed coordinate. Multiply that scalar by each loading to return to the two original axes.');
  },
  capital11(t,{draw,table}){
   const a=50+t%21,b=draw(21,24),c=100-a-b,unit=draw(2,6);
   return table('Read a variance spectrum',
    'A centered sensor array has three eigenvalues, '+[a*unit,b*unit,c*unit].sort((x,y)=>y-x).join(', ')+'. Keep the first two principal components. Express each variance share as a percentage.',
    '%',[['PC1 share',a],['Cumulative share retained',a+Math.max(b,c)],['Share lost',Math.min(b,c)]],
    'Each eigenvalue is a component variance. Divide by their total and keep the two largest. Retention alone cannot certify fault detection.');
  },
  posterior(t,{draw,table}){
   const a=draw(1,4),b=draw(2,6),s=3+t%13,f=draw(2,10);
   return table('Recover the update log',
    'A fixed but unknown hit rate has prior Beta('+a+', '+b+') and posterior Beta('+(a+s)+', '+(b+f)+') after independent trials. Reconstruct the data and predict one more trial.',
    'counts, then probability from 0 to 1',[['Hits',s],['Misses',f],['Probability the next trial hits',(a+s)/(a+b+s+f)]],
    'Each hit increases the first shape and each miss increases the second. Use the posterior mean to predict one Bernoulli outcome.');
  },
  capital12(t,{draw,multi,shuffle}){
   const n=10+t%20,prior=draw(3,5),a=t%4<2?1:prior,b=t%4<2?prior:1;
   const k=Math.ceil((n+Math.max(0,b-a))/2);
   const names=shuffle(['Ash','Reed','Hill','Lake','Dune']);
   const row=(unit,h)=>[unit+' · '+h+' hits',2*(h+1)>=n+2&&2*(h+a)>=n+a+b];
   return multi('Stress-test a relay decision',
    'Each relay has '+n+' independent trials at its own fixed rate. Update Beta(1, 1) and Beta('+a+', '+b+') separately. Choose relays whose posterior mean reaches 0.5 under both priors.',
    [k,k+2,k+(t%2?1:-1),k-2,k-3].map((h,i)=>row(names[i],h)),
    'For each prior add hits and misses to its two shapes. Compare both posterior means with the threshold, including equality.');
  },
  mcmc(t,{draw,multi,shuffle}){
   const w=10*(2+t%9),[a,b,c]=shuffle([2,3,4,5,6,7,8]);
   const names=shuffle(['Iris','Dune','Vega','Oak','Pier']);
   const row=(name,v,u)=>[name+' · proposed weight '+v+', u = '+u.toFixed(2),u<Math.min(1,v/w)];
   return multi('Audit proposed moves',
    'Separate symmetric Metropolis trials each start at weight '+w+'. Select the accepted proposals. Move only if the uniform draw is strictly below the capped ratio. Each row restarts at the same state.',
    [row(names[0],w+draw(1,7),.98),row(names[1],w*a/10+1,a/10),row(names[2],w*b/10+(t%2?1:-1),b/10),
      row(names[3],w*c/10,c/10),row(names[4],draw(1,8),.90)],
    'Divide proposed weight by current weight. Cap at one. A draw equal to the acceptance probability fails this strict comparison.');
  },
  capital13(t,{draw,order,shuffle}){
   const base=1+t%9,roots=shuffle([3,4,5,6,7,8]);
   return order('Compare simulation uncertainty',
    'Each stationary chain reports its marginal SD and effective sample size for estimating mean delay. Rank Monte Carlo standard errors from '+(t%2?'largest to smallest.':'smallest to largest.'),
    shuffle([base,base+1,base+3,base+5]).map((se,i)=>{
      const n=roots[i]**2;
      return ['Chain '+(i+1)+' · '+(n+draw(15,120))+' draws, ESS '+n+', SD '+se*roots[i]+' ms',t%2?-se:se];
    }),
    'Divide the marginal SD by the square root of the effective sample size. Raw draw counts can exaggerate precision when draws are correlated.');
  },
  missing(t,{draw,table}){
   const a=3+t%9,gap=draw(1,6),target=a+gap,missing=draw(2,4),n=missing+3;
   return table('Find the tipping point',
    'An archive has '+n+' scheduled delays. Three measured values are '+(a-2)+', '+a+' and '+(a+2)+' s. To test a target mean of '+target+' s, vary the assumed mean of the missing delays.',
    's',[['Mean of observed delays',a],['Overall mean if missing delays average '+(target+1)+' s',(3*a+missing*(target+1))/n],
      ['Missing mean needed to reach the target exactly',(n*target-3*a)/missing]],
    'Keep every scheduled observation in the overall denominator. Work back from the target total to the sum that the missing rows must supply.');
  },
  capital14(t,{draw,table}){
   const a=2+t%9,b=(a-2+draw(1,8))%9+2,x=draw(30,43),y=2*(47+t%13)-x;
   return table('Separate observer and visit estimates',
    'One observer has '+a+' visits averaging '+x+' s. A second has '+b+' visits averaging '+y+' s. Estimate a typical observer and a typical visit separately.',
    's',[['Equal-observer mean',(x+y)/2],['Pooled visit mean',(x*a+y*b)/(a+b)],['Pooled minus equal-observer mean',(x*a+y*b)/(a+b)-(x+y)/2]],
    'A visit-weighted mean gives each observer weight proportional to their number of visits. Equal observer weights answer a different question.');
  }
 });
})(globalThis);
