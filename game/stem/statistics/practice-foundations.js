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

 // Later independent work. The numbers below belong only to the field task.
 Object.assign(w.StatPracticalRetry||(w.StatPracticalRetry={}),{
  scales(t,{draw,classify}){
   const n=draw(12,85),site=['rally','laboratory','harbor','flight school'][t%4];
   const rows=[
    ['Vehicle ID '+n,'Finishing position '+draw(2,9),n+' °C',n+' km traveled'],
    ['Specimen label '+n,'Class grade from poor to excellent',n+' °F',n+' g of material'],
    ['Pier number '+n,'Storm severity from mild to extreme','Calendar year '+(1990+n),n+' minutes at sea'],
    ['Call sign Q'+n,'Pilot rank from novice to expert',n+' °C',n+' litres of fuel']
   ][t%4];
   return classify('Read the measurement scale','Classify the '+site+' records. Choose the strongest scale supported by each field.',
    ['Nominal','Ordinal','Interval','Ratio'],rows.map((x,i)=>[x,i]),
    'An identifier names a case. Ranks order it. Equal units support differences. Ratios also require a meaningful zero.');
  },
  capital01(t,{draw,classify}){
   const first=100+draw(0,39),end=first+30+t%17,gap=first+draw(1,9),refused=first+draw(10,17),heard=first+draw(18,26);
   return classify('Trace the survey records',
    'Survey every badge from '+first+' to '+end+', inclusive. Only badge '+gap+' is absent from the register. All other eligible badges were invited and replied except '+refused+', who declined.',
    ['Undercoverage','Nonresponse','Respondent','Outside target'],
    [[gap,0],[refused,1],[heard,2],[end+draw(1,6),3]].map(([n,v])=>['Badge '+n,v]),
    'Check eligibility first, then whether the register included that badge. A refusal follows an invitation.');
  },
  cumulative(t,{draw,table}){
   const a=draw(2,9),b=2+t%8,c=draw(1,6),d=draw(2,8),step=draw(2,6);
   return table('Recover the disjoint bins',
    'At '+[1,2,3,4].map(i=>i*step).join(', ')+' s, the cumulative counts at or below each time are '+[a,a+b,a+b+c,a+b+c+d].join(', ')+'. Fill the missing bins.',
    'events', [b,c,d].map((v,i)=>['Over '+(i+1)*step+' through '+(i+2)*step+' s',v]),
    'Subtract the running count at the lower boundary. Every event at that boundary is already counted.',0);
  },
  capital02(t,{draw,table}){
   const a=2+t%11,b=a+draw(2,6),c=b+draw(1,5),d=c+draw(1,8),e=d+draw(1,11);
   return table('Combine two logbooks',
    'One station logged '+[a,b,e].join(', ')+' s. Another logged '+[a,c,d].join(', ')+' s. Every reading is a different event. Summarize all six.',
    's',[['Mode',a],['Median',(b+c)/2],['Mean',(2*a+b+c+d+e)/6]],
    'Pool the events before ordering them. For an even count, average the two central readings. Keep repeated measurements.');
  },
  quartiles(t,{draw,table,shuffle}){
   const b=3+t%12,c=b+draw(1,3),d=c+draw(2,8),e=d+draw(1,5);
   const waits=shuffle([b-2,b,c,d,e,e+draw(2,15)]),q1=b+(c-b)/4,q3=d+3*(e-d)/4;
   return table('Interpolate the box edges',
    'Sort the waits '+waits.join(', ')+' ms. Use Type 7 with one-based position 1 + (n − 1)p. Interpolate between neighboring ranks.',
    'ms',[['Q1',q1],['Q3',q3],['Interquartile range',q3-q1]],
    'At each fractional rank start at its lower neighbor and move the fractional distance toward the next. Subtract Q1 from Q3.');
  },
  capital03(t,{draw,table,shuffle}){
   const m=draw(30,95),a=2+t%8,b=a+draw(2,8),sum=2*(a*a+b*b);
   return table('Check two variance reports',
    'The four waits are '+shuffle([m-b,m-a,m+a,m+b]).join(', ')+' s. Treat them first as a population, then as an independent sample with an estimated mean.',
    's²',[['Sum of squared deviations',sum],['Population variance',sum/4],['Unbiased sample variance',sum/3]],
    'Center each wait and square before summing. For the sample estimate allow one degree of freedom for fitting its mean.');
  },
  pairs(t,{draw,order,shuffle}){
   const start=draw(12,30),ids=shuffle(['Echo','Lynx','Reef','Cove']);
   const rows=[-1-t%4,0,draw(1,4),draw(5,10)].map((delta,i)=>[ids[i],draw(start,start+12),delta]);
   return order('Rejoin the timing files',
    'Before in seconds · '+shuffle(rows).map(([id,v])=>id+' '+v).join(', ')+'. Order these after-readings by signed change, from largest decrease to largest increase.',
    rows.map(([id,v,d])=>[id+' · after '+(v+d)+' s',d]),
    'Match by station before subtracting. Compute after minus before, then order the signed changes, keeping decreases negative.');
  },
  capital04(t,{draw,table}){
   const a=draw(10,25),b=draw(45,65),x=(t%2?1:-1)*draw(1,7),y=draw(1,8);
   return table('Separate site and mode',
    'Success rates for old and new modes at site P are '+a+'% and '+(a+x)+'%. At Q they are '+b+'% and '+(b+y)+'%. Compare new minus old, giving sites equal weight.',
    'percentage points',[['Gap at P',x],['Gap at Q',y],['Gap after equal weighting',(x+y)/2]],
    'Compare within each site first, then average the two signed gaps. An observational comparison cannot establish causality.');
  },
  quality(t,{draw,classify}){
   const id=draw(3,40),trial=1+t%8,delay=draw(115,370);
   const row=(k,value)=>'Trial '+k+' · '+value+' ms';
   return classify('Check a trial key',
    'One observer has one verified record for trial '+trial+' at '+delay+' ms. Audit each incoming row independently. A different trial number is a new key. A dash denotes missing time.',
    ['Exact duplicate','Conflicting duplicate','New complete trial','New incomplete trial'],
    [[row(trial,delay),0],[row(trial,delay+draw(1,15)),1],[row(trial+id,delay),2],[row(trial+1,'—'),3]],
    'First compare trial numbers. Only a matching key can be a duplicate. Check the recorded value before discarding anything.');
  },
  capital15(t,{draw,table}){
   const raw=[0,1].map((_,i)=>{
     const m=draw(390,525),p=draw(18,60),c=draw(13,48),d=i?draw(-19,19):(t%2?-1:1)*draw(3,23);
     return {v:[m,m+c,m+p,m+p+c+d],d};
   });
   return table('Reconstruct a within-person effect',
    'Times in ms follow LL, HL, LH, HH, with cognitive load first. P logged '+raw[0].v.join(', ')+'. Q logged '+raw[1].v.join(', ')+'. Compute cognitive cost (high minus low cognitive load) at each physical load. Subtract the low physical load cost from the high physical load cost.',
    'ms',[['P · difference of costs',raw[0].d],['Q · difference of costs',raw[1].d],['Equal-person mean',(raw[0].d+raw[1].d)/2]],
    'For each person subtract the low-load cognitive cost from the high-load cost. Keep both differences signed, then average.');
  }
 });
})(globalThis);
