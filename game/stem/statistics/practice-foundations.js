/* Construct a result, compare alternatives or repair a workflow before the defense. */
(function(w){
 'use strict';
 const task=(kind,title,prompt,items,key,feedback,opts={})=>({kind,title,prompt,items,key,feedback,...opts});
 const order=(...x)=>task('order',...x);
 const table=(title,prompt,rows,numbers,unit,feedback)=>task('table',title,prompt,rows,numbers,feedback,{unit,tolerance:.001});
 const classify=(title,prompt,items,options,key,feedback)=>task('classify',title,prompt,items,key,feedback,{options});
 const multi=(...x)=>task('multi',...x);
 Object.assign(w.StatPractical||(w.StatPractical={}),{
  scales:[
   classify('Label the archive','Select the strongest level supported by each measurement.',['Elevator code','Finishing place','Elapsed seconds'],['Nominal','Ordinal','Ratio'],[0,1,2],'A category may have digits. Decide whether ratios of two readings are meaningful.'),
   multi('Plan valid comparisons','Choose every statement that respects the scale.',['Double the distance means twice as far.','40 °C means twice as hot as 20 °C.','The gold finisher ranked above silver.','Route 88 is longer than Route 8.'],[0,2],'Look for a meaningful zero before comparing ratios. Rank gives an order, not a size of gap.')
  ],
  capital01:[
   order('Rebuild the frame','Place each step of the registered-observer survey in order, from defining the target to publishing.',['Draw a random sample from the checked list.','Name the population of registered observers.','Report coverage and nonresponse with the estimate.','Check the registry against that definition.','Collect responses and follow up.'],[1,3,0,4,2],'Each step needs the product of the previous one. Who must have a chance of being drawn?'),
   classify('Audit an independent survey','Identify the main problem in each file.',['Night crew absent from the list','A sampled worker declines','An interviewer records 42 as 24'],['Recording error','Nonresponse','Undercoverage'],[2,1,0],'Distinguish a missing frame entry from a missing answer on a sampled entry.')
  ],
  cumulative:[
   table('Build cumulative counts','For delays of 1, 2, 3 and 4 s the frequencies are 2, 1, 5 and 2. Complete the running total.',['At most 1 s','At most 2 s','At most 3 s','At most 4 s'],[2,3,8,10],'requests','Add each new frequency once. The last cumulative count equals the sample size.'),
   multi('Decide where totals help','Which labels have a meaningful order for cumulative frequencies?',['Faint, normal, bright','Telescope names A, B, C','Delays in seconds','Unordered crew IDs'],[0,2],'The phrase “at or below” needs an ordering of the underlying observations.')
  ],
  capital02:[
   classify('Assemble a dashboard','Match each display to its purpose.',['Compare named telescope counts','Show the shape of 200 exposure lengths','Read the exact time for one request'],['Row table','Histogram','Separated bars'],[2,1,0],'Think about categories, adjacent intervals and whether aggregation hides a needed value.'),
   table('Correct the archive','Raw delays are 3, 3, 4, 6 and 39 seconds. The final record is corrected to 9 seconds. Compute the new summaries.',['Mean','Median','Mode'],[5,4,3],'s','Replace the incorrect value. Use the total, ordered center and most frequent reading separately.')
  ],
  quartiles:[
   order('Label a box plot','Order the marks from left to right on a horizontal plot with distinct quartiles, both whiskers visible and no outliers.',['Upper whisker tip','Median','First quartile','Lower whisker tip','Third quartile'],[3,2,1,4,0],'The central box spans the middle half. The median splits that box.'),
   table('Reconstruct the box','Use Type 7 for the ordered waits 1, 2, 4, 6, 18 ms. The ends of the box are observed points here.',['Q1','Q3','IQR'],[2,6,4],'ms','For five sorted observations use the second and fourth values as the edges.')
  ],
  capital03:[
   table('Reconstruct sensor B','For the three readings 2, 5 and 8 ms, enter each signed deviation from the mean. The sum should be zero.',['Reading 2','Reading 5','Reading 8'],[-3,0,3],'ms','Subtract the mean from each observation, preserving signs.'),
   classify('Choose a denominator','Choose the divisor for a population variance or the usual unbiased sample variance.',['Every unit of a population of six','A sample of six used to estimate variance','A lone observation used to estimate variance'],['6','5','Undefined'],[0,1,2],'Estimating the mean consumes one degree of freedom in sample variance.')
  ],
  pairs:[
   table('Match without sorting values','First pass X 5, Y 9, Z 2. Second pass Z 8, X 4, Y 9. Compute second minus first by ID.',['X','Y','Z'],[-1,0,6],'s','Use the ID to join the files before subtracting.'),
   multi('Protect paired observations','Choose every change that preserves the pairs.',['Sort intact rows by time.','Sort the two measurement columns separately.','Join on verified unique IDs.','Remove one blank cell and slide that column up.'],[0,2],'For each pair, verify that both readings still describe the same unit.')
  ],
  capital04:[
   multi('Challenge causality','Training time and score are positively associated in a voluntary study. Which rival mechanisms could create this pattern without a training effect?',['Prior skill drives both variables.','Motivated students train more and prepare separately.','A positive slope guarantees training helps.','A large sample removes all confounding.'],[0,1],'Seek a common cause of training and score. Sample size alone does not block that path.'),
   classify('Match association measures','Choose the best tool for the stated purpose.',['Strength of a straight-line association','Monotone relationship of tied ranks','Reveal a U shape near zero correlation'],['Scatterplot','Pearson r','Spearman ρ'],[1,2,0],'Pick a plot to inspect shape and match a statistic to the kind of trend.')
  ],
  quality:[
   classify('Triage a trial log','Choose the first repair.',['Same ID, trial and measurements twice','Same ID and trial with contradictory times','No answer for trial 4'],['Flag missing','Keep one exact copy','Quarantine and investigate'],[1,2,0],'Repeated keys may represent either exact duplication or a conflict.'),
   order('Preserve the audit trail','Order the workflow from intake to release.',['Run the analysis on the validated copy.','Freeze the original file.','Release the report with transformation log.','Create a working copy from the frozen file.','Check keys and record exclusions on that copy.'],[1,3,4,0,2],'Raw records must be available to a second analyst after every step.')
  ],
  capital15:[
   table('Verify a paired contrast','A pilot records LL 400, HL 440, LH 430 and HH 500 ms. Compute cognitive costs, then high minus low.',['At low physical demand','At high physical demand','Difference of differences'],[40,70,30],'ms','Use the same signed cognitive contrast at both levels of physical demand.'),
   multi('Choose the replication bundle','Select every item needed to independently reproduce and interpret this simulated study.',['Generator version and seed','Eligibility rules and cell definitions','Model specification and analysis code','Personal addresses of participants','Only a screenshot of a significant result'],[0,1,2],'A second analyst needs data provenance, transformations and methods. Avoid identifying records.')
  ]
 });
})(globalThis);
