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
})(globalThis);
