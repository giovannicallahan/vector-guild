/* Additional fieldwork for Statistics 05–09. First investigation, then
   independent transfer. The Old Faithful benchmark is documented in
   docs/stem/inference.md. The remaining design records are synthetic. */
(function(w){
 'use strict';
 Object.assign(w.StatPractical ||= {},{
  counting:[
   {
    kind:'classify',title:'Assign the observatory crews',
    prompt:'Five crews are available. Choose the counting rule for each assignment. A crew can take two jobs only where stated.',
    items:['Two equal seats on a panel','A lead and a separate navigator','Day and night duty, one crew may do both','A two-crew team with no ranks'],
    options:['Ordered, no reuse','Unordered, no reuse','Ordered, reuse allowed'],
    key:[1,0,2,1],
    feedback:'Swap the two names. If the assignment changes, order matters. Then check whether one crew can fill both slots.'
   },{
    kind:'order',title:'Reserve the right number of codes',
    prompt:'A station has five distinct probes. Rank these booking systems from fewest to most possible bookings.',
    items:['Two timed slots, repeats allowed','Two probes together, no roles','One probe for the whole day','Two timed slots, different probes'],
    key:[2,1,3,0],
    feedback:'Count choices left for the second slot. For a team without roles, each pair appears twice in the ordered list.'
   }
  ],
  capital05:[
   {
    kind:'table',title:'Complete the storm-bell tree',
    prompt:'In 1,000 periods, 40 have storms. The bell rings in 90% of storm periods and 5% of calm periods. Fill the four leaves.',
    items:['Storm with ring','Storm without ring','Calm with ring','Calm without ring'],
    unit:'periods',tolerance:0,key:[36,4,48,912],
    feedback:'Split by weather before applying each ring rate. The four leaves must account for all 1,000 periods.'
   },{
    kind:'multi',title:'Edit a relay warning bulletin',
    prompt:'Of 100 relays, 12 faulty and 18 sound units trigger alarms. Another 8 faulty and 62 sound units stay quiet. Select every accurate statement.',
    items:['Before hearing an alarm, the fault rate is 20%.','60% of alarms signal faults.','40% of alarms signal faults.','The alarm catches 60% of faults.','Only 18% of sound relays trigger alarms.'],
    key:[0,2,3],
    feedback:'Label three denominators separately. Count all relays, all faulty relays and all alarms. The false-positive rate uses just the sound relays.'
   }
  ],
  binomial:[
   {
    kind:'multi',title:'Choose logs for the hit counter',
    prompt:'Select every protocol that fits a binomial count with fixed trials, a common success chance and independent outcomes.',
    items:['Count heads in 20 independent fair tosses.','Count tries until the first hit.','Draw 8 of 12 cards without replacement from 6 red and 6 blue. Count red.','Count 12 independent sensors that fire, each with chance 0.3.','Count failures of 12 lamps controlled by a single failing switch.'],
    key:[0,3],
    feedback:'A fixed number of rows is only one condition. Look for a changing chance, a shared failure or a stopping rule.'
   },{
    kind:'order',title:'Arrange the forecast bars',
    prompt:'Three independent probes each detect a flash with chance ⅓. Arrange the detection counts from most likely to least likely.',
    items:['Three detections','Zero detections','Two detections','One detection'],
    key:[3,1,2,0],
    feedback:'Count the different orders for a given number of hits. A particular miss is twice as likely as a hit.'
   }
  ],
  capital06:[
   {
    kind:'classify',title:'Route forecasts to the right model',
    prompt:'Assign a model to each observation. Use “rethink” if the stated mechanism breaks the simple models.',
    items:['Hits in 40 independent tries with the same chance','Single arrivals per hour at a steady rate with independent counts in disjoint windows','Continuous calibration errors with a symmetric bell shape','Alarm counts in bursts whenever a common relay fails'],
    options:['Normal','Binomial','Poisson','Rethink the model'],
    key:[1,2,0,3],
    feedback:'Look for a fixed number of opportunities, a clock with independent arrivals, or a continuous bell shape. A shared trigger can make arrivals cluster.'
   },{
    kind:'table',title:'Check the edge of a bell curve',
    prompt:'In 200 batches of 10 links, 164 batches lose no links. Of 200 simulated normal draws, 150 fall below 0.5, including 12 below −0.5. Report shares out of 200.',
    items:['Observed batches with zero losses','Simulated draws below −0.5, outside all count bins','Simulated draws in the zero bin, −0.5 to below 0.5'],
    unit:'%',tolerance:0,key:[82,6,69],
    feedback:'The zero bin has two boundaries. Remove impossible values below its lower edge before computing the bin share. Each draw represents half a percentage point.'
   }
  ],
  coverage:[
   {
    kind:'classify',title:'Flag intervals around the geyser',
    prompt:'Use 70.90 minutes, the rounded mean of 272 archived Old Faithful waits, as the fixed benchmark. Classify these practice intervals. Endpoints count.',
    items:['68.1 to 72.4 min','71.3 to 75.0 min','66.0 to 70.8 min','70.90 to 73.0 min'],
    options:['Entirely below','Includes benchmark','Entirely above'],
    key:[1,2,0,1],
    feedback:'Keep the benchmark fixed. A band covers it when its lower endpoint is at most the benchmark and its upper endpoint is at least the benchmark.'
   },{
    kind:'order',title:'Compare batches of confidence intervals',
    prompt:'Each station counts how many intervals contain a known target. Order the batches from lowest to highest observed coverage rate.',
    items:['North · 94 captures in 100 studies','East · 17 in 20','West · 191 in 200','South · 46 in 50'],
    key:[1,3,0,2],
    feedback:'The batches are different sizes. Convert captures to shares before comparing. A small batch can fluctuate considerably.'
   }
  ],
  capital07:[
   {
    kind:'table',title:'Run the interval quality check',
    prompt:'The institute tests nominal 95% intervals on a known 50 mm gauge. Each batch has 200 intervals. Enter the coverage percentage for each batch.',
    items:['Calibrated, 11 intervals miss','Offset sensor, 48 intervals miss','Recalibrated, 8 intervals miss'],
    unit:'%',tolerance:0,key:[94.5,76,96],
    feedback:'Count intervals containing the target. Each miss removes half a percentage point from full coverage. A single batch need not achieve exactly 95%.'
   },{
    kind:'multi',title:'Sign off on a precision study',
    prompt:'A sensor has a fixed +2 mm bias. Its independent normal readings have stable spread. The target is the physical mean. Select every defensible revision.',
    items:['Fix the offset and repeat the coverage check.','Label one interval as having a 95% chance of containing the fixed mean.','Show repeated coverage against the physical target.','Keep the bias and rely on narrower intervals to cure it.','Compare widths separately from coverage rates.'],
    key:[0,2,4],
    feedback:'An interval can narrow around the wrong value. Coverage tracks a procedure across repeated samples from a specified model.'
   }
  ],
  multiplicity:[
   {
    kind:'multi',title:'Mark follow-up signals',
    prompt:'Four tests form one planned family. Apply Bonferroni at family level 0.05. Select every raw p-value that passes.',
    items:['Dust · 0.013','Light · 0.008','Wind · 0.040','Heat · 0.012'],
    key:[1,3],
    feedback:'Divide the family level by the number of planned tests. Compare all four raw values to that same cutoff.'
   },{
    kind:'order',title:'Sort adjusted evidence',
    prompt:'Each team submits one signal from its own planned family. Order signals from smallest to largest Bonferroni-adjusted p-value.',
    items:['Echo · raw 0.004, 8 tests','Flare · raw 0.015, 2 tests','Haze · raw 0.002, 20 tests','Pulse · raw 0.010, 1 test'],
    key:[3,1,0,2],
    feedback:'Multiply each raw p-value by its own family size, capping at one. A small raw value can come from a very large search.'
   }
  ],
  capital08:[
   {
    kind:'multi',title:'Repair a research headline',
    prompt:'Only the best of 4 outcomes is shown. Raw p = 0.018. The 95% marginal interval for time saved is 0.1 to 1.9 s. The useful minimum is 3 s. Select every justified edit.',
    items:['Claim the useful minimum was met.','Disclose all four outcomes.','Report Bonferroni p = 0.072.','Say there is a 1.8% chance of no effect.','Flag that the entire displayed interval is below the goal.'],
    key:[1,2,4],
    feedback:'Account for the whole search, then compare the interval with the practical goal. A marginal interval ignores selection.'
   },{
    kind:'classify',title:'Rebuild the confirmation plan',
    prompt:'The next study will use new participants. Match each design repair to the problem it addresses most directly.',
    items:['Randomly assign volunteers to layouts.','Plan enough independent users to detect a 3 s saving.','Prespecify the family of endpoints and use Holm.','Set one analysis date before seeing results.'],
    options:['Low power','Selection of a favorable stopping time','Multiple comparisons','Confounded assignment'],
    key:[3,0,2,1],
    feedback:'Separate who gets which layout, how many people are needed, how many outcomes are tested and when the study ends.'
   }
  ],
  paired:[
   {
    kind:'table',title:'Build a paired estimate',
    prompt:'For 9 operators with independent paired changes, time saved averages 5 ms. The SD of paired changes is 6 ms. Use a t multiplier of 2.31 for a 95% mean interval.',
    items:['Standard error','Margin of error','Lower endpoint','Upper endpoint'],
    unit:'ms',tolerance:.01,key:[2,4.62,.38,9.62],
    feedback:'Use the SD of paired changes and the number of pairs. The margin equals the standard error times the t multiplier. Center both endpoints on the average saving.'
   },{
    kind:'order',title:'Prioritize the most precise paired estimates',
    prompt:'Each study reports independent pairs and the SD of within-pair changes. Rank the SEs of the mean changes from smallest to largest.',
    items:['A · 36 pairs, SD 9 ms','B · 25 pairs, SD 15 ms','C · 9 pairs, SD 3 ms','D · 16 pairs, SD 8 ms'],
    key:[2,0,3,1],
    feedback:'Divide the SD of changes by the square root of the number of complete pairs. Using the total number of readings would double-count each pair.'
   }
  ],
  capital09:[
   {
    kind:'table',title:'Build the interaction contrast',
    prompt:'A new display raises mean points from 10 to 13 under dim light and from 14 to 23 under bright light. Compute gains and compare them on the additive scale.',
    items:['Dim gain','Bright gain','Bright gain minus dim gain'],
    unit:'points',tolerance:0,key:[3,9,6],
    feedback:'Start with new minus old inside each lighting condition. Compare those two changes. A baseline gap is a different contrast.'
   },{
    kind:'classify',title:'Choose a trial analysis',
    prompt:'Each trial crosses two displays with two lighting conditions. Match the design to a way of assessing interaction uncertainty. Assume suitable normal errors and common variances.',
    items:['Each independent operator tries all four combinations in random order.','One device per cell, with no outside noise estimate.','Eight different randomly assigned devices per cell, each used once.'],
    options:['Independent-cell two-factor model','One contrast per operator','Replicate before testing'],
    key:[1,2,0],
    feedback:'Trace the independent unit across conditions. Repeated observations belong together. A full cell-means model with one device per cell leaves no residual degrees of freedom.'
   }
  ]
 });
})(globalThis);
