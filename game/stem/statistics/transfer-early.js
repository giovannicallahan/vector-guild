/* Additional decisions after support. The stimulus and key are derived together.
   t is the index within the new bank. Rotation on screen is handled by ui.js. */
(function(w){
 'use strict';
 const {q}=w.StatLessons;
 function test(scene,ask,claims,evidence,value,label,unit,tolerance=0){
   return q(scene,ask,claims.join('|'),evidence.join('|'),value==null?{}:
     {numeric:{answer:value,label,unit,tolerance}});
 }
 // Indexes are zero based. A correct alternative comes first in the stored form.
 const put=(a,j)=>[a[j],...a.filter((_,i)=>i!==j)];
 function decide(scene,ask,answers,reasons,j,...number){
   return test(scene,ask,put(answers,j),put(reasons,j),...number);
 }
 const code=t=>['Kite','Falcon','Heron','Finch','Swift','Kestrel'][t%6];
 function frequencies(t){
   const labels=['J','K','L'],lead=Math.floor(t/3)%3,m=2+(t%4),delta=2+Math.floor(t/3)%2;
   const counts=[m,m,m];counts[lead]+=delta;counts[(lead+1)%3]--;
   const pool=counts.flatMap((n,k)=>Array(n).fill(labels[k]));
   // A reproducible card layout, with a missing label on alternate runs.
   if(t%2)pool.push('?');
   let v=t+91;
   for(let i=pool.length-1;i>0;i--){
     v=(Math.imul(v,1664525)+1013904223)>>>0;
     const j=v%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];
   }
   const n=counts.reduce((a,b)=>a+b,0),k=(lead+2)%3,j=t%3,late=delta+j-1,total=n+late;
   return {...decide('The '+code(t)+' archive receives '+late+' more '+labels[k]+' '+(late===1?'request':'requests')+' after the displayed batch. Keep cards without labels out of the chart.',
     'Tally the visible batch. What happens to the lead after the late requests?',
     [labels[lead]+' stays ahead.',labels[lead]+' and '+labels[k]+' tie.',labels[k]+' wins outright.'],
     ['The late batch falls one short of the original gap.','The late batch exactly fills the gap.','The late batch exceeds the original gap by one.'],j,total,'Final labeled total','cards'),
     labels,records:pool.join('')};
 }
 Object.assign(w.StatNewCases||(w.StatNewCases={}),{
 cases:t=>{
   const n=t+4,r=2+t%5,j=t%2;
   return decide(n+' stations each run '+r+' scans. The archive keeps '+(j?'one summary row per station.':'one row per scan.'),
     'What does a row represent?',['A scan','A station','A column'],
     ['Repeated scans stay separate.','The scans are grouped before recording.','Fields are separate cases.'],j,j?n:n*r,'Number of rows','rows');
 },
 variables:t=>{
   const j=t%3;
   return decide('A '+code(t)+' record stores '+['dock code '+(t+102),'a count of '+(t+3)+' calls','a duration of '+(t+5)+'.7 seconds'][j]+'.',
     'How should that field be modeled?',['A category','A discrete count','A continuous measurement'],
     ['The digits identify a place.','Events arrive in whole units.','Finer resolution can distinguish intermediate values.'],j);
 },
 scales:t=>decide('The crew reports '+['place '+(t+2)+' in a race','a temperature of '+(t+5)+' °C','an elapsed time of '+(t+4)+' s'][t%3]+'.',
   'What is the strongest supported scale?',['Ordinal','Interval','Ratio'],
   ['The positions have order but gaps need not be alike.','Equal steps have meaning but the zero is conventional.','Zero marks the absence of elapsed duration.'],t%3),
 population:t=>{
   const m=t+6,n=5*m,j=t%2;
   return decide('A simple random draw selects '+m+' of '+n+' instruments. The question concerns '+(j?'the entire fleet.':'only that inspected set.'),
     'What is the target group?',['The inspected instruments','The fleet','The inspectors'],
     ['The scope is restricted to the draw.','The question extends to units outside the draw.','People collecting values must be the target.'],j,j?n:m,'Target size','instruments');
 },
 bias:t=>decide('The survey aims to describe all '+(t+5)*10+' observers. '+['Only listed day staff can receive the survey.','All are invited. Most day staff accept but almost all night staff decline.','All respond. The question describes a device as flawless before asking for opinions.'][t%3],
   'Name the main threat.',['Undercoverage','Nonresponse','Leading wording'],
   ['The contact list excludes eligible people.','Missing replies differ systematically by shift.','The prompt itself invites agreement.'],t%3),
 design:t=>decide('For '+(t+20)+' sensors, '+['a coin assigns one of two shields.','technicians choose a shield based on past failures.','every unit runs the old shield first and the new one second.'][t%3],
   'Which statement best fits?',['Randomized comparison','Risk-based observational comparison','Fixed-order comparison'],
   ['An independent chance mechanism assigns the shield.','Risk can drive both choice and failure.','Period effects may be mistaken for changes in shielding.'],t%3),
 ethics:t=>decide('A release of '+(20+t)+' observing logs contains '+['unnecessary home coordinates.','one unique combination of role and location despite removing names.','a secondary use outside the agreed purpose.'][t%3],
   'What should the team do first?',['Remove the unnecessary location field.','Review identifying combinations.','Pause and check permission for the new use.'],
   ['Minimize collection to what the question needs.','Rare combinations can identify someone indirectly.','The original scope does not cover the new use.'],t%3),
 capital01:t=>{
   const n=t+13,j=t%3;
   return decide('A station with '+n*3+' registered observers '+['draws '+n+' names at random from a complete roster and all reply.','asks the first '+n+' volunteers on one shift.','draws '+n+' at random but only the busiest observers respond.'][j],
     'Which claim can Mira defend?',['A roster estimate with sampling uncertainty','A description of volunteers only','A risk of selective response'],
     ['Selection chances were equal and all selected observers replied.','The open call favors those available.','Reply depends on workload.'],j);
 },
 tallies:t=>{
   const g=2+t%6,r=1+t%4,n=5*g+r,k=1+t%3;
   return decide('Log '+(t+1)+' has '+g+' bundles of five and '+r+(r===1?' single stroke.':' single strokes.')+' A clerk reported '+(n+(k-2))+' events.',
     'How should the report change?',['Increase it.','Keep it.','Decrease it.'],
     ['The report missed a mark.','The tally and report agree.','The report added an extra mark.'],k-1,n,'Audited count','events');
 },
 frequency:frequencies,
 relative:t=>{
   const n=5+t,j=t%3,g=[n+1,n,n-1][j];
   return decide('A logs '+n+' signals in '+(n*4)+' minutes of one-per-minute checks. B logs '+g+' in '+(n*4)+' such checks.',
     'Which signal proportion is larger?',['B','Neither','A'],
     ['B records more hits under equal exposure.','The numerators and denominators match.','A has more hits over the same number of checks.'],j,g/(n*4),'Proportion for B','fraction',.001);
 },
 cumulative:t=>{
   const a=2+t,b=t%6+1,c=6+t,j=t%2;
   return decide('Signal counts at delays of 1, 2 and 3 seconds are '+[a,b,c].join(', ')+'. Report delays '+(j?'strictly under':'at most')+' 2 seconds.',
     'Which values enter the total?',['1 s and 2 s','Only 1 s','Only 2 s'],
     ['The boundary is included.','The boundary is excluded.','Only a single category matters for any cumulative count.'],j,j?a:a+b,'Cumulative total','signals');
 },
 bars:t=>{
   const j=t%3;
   return decide('The archive compares '+(3+t)+' sites. The proposed bar chart '+['starts the length scale at the smallest positive count.','uses equal-width bars from zero on a shared scale.','compares raw alarms as risks despite very different run times.'][j],
     'Which decision is justified?',['Restore the zero baseline.','Keep the encoding for counts.','Adjust for exposure first.'],
     ['Bar lengths would exaggerate relative differences.','Lengths are proportional to the counts.','Longer monitoring gives more chances for alarms.'],j);
 },
 histogram:t=>{
   const a=2+t,d=2+t%4,x=a+(t%3)*d;
   return decide('Two bins are ['+a+', '+(a+d)+') and ['+(a+d)+', '+(a+2*d)+']. The three readings are '+[a,x,a+2*d].join(', ')+'.',
     'Where does the middle listed observation go?',['First bin','Second bin','Neither'],
     ['It is below the internal boundary.',t%3===2?'The final bin includes the right endpoint.':'The internal boundary starts the second bin.','All edge values are excluded.'],t%3?1:0,t%3?1:2,'First-bin frequency','readings');
 },
 shape:t=>decide('The '+code(t)+' counts from left to right in equal-width bins are '+[[t+15,9,6,3,1],[1,3,6,9,t+15],[2,5,t+12,5,2]][t%3].join(', ')+'.',
   'Which shape describes these bins?',['Right tail','Left tail','Symmetric'],
   ['Counts thin out toward larger values.','Counts thin out toward smaller values.','Counts match at equal offsets from the center.'],t%3),
 mean:t=>{
   const n=4+t,j=t%3,d=[n,-n,0][j];
   return decide(n+' times average '+(n+9)+' seconds. An audit changes their sum by '+d+' seconds without changing the count.',
     'How does the mean shift?',['Up','Down','No change'],['The correction adds to the sum.','The correction lowers the sum.','Neither total nor size changed.'],j,n+9+d/n,'Revised mean','s');
 },
 median:t=>{
   const n=8+t,j=t%2;
   return decide('Ordered lengths in cm are '+(j?[1,n,n+4,n+18]:[1,n-2,n,n+4,n+18]).join(', ')+'.',
     'How do you locate the median?',['Use the central observation.','Average the central pair.','Take the midpoint of the extremes.'],
     ['There is an odd number of observations.','There is an even number of observations.','The endpoints determine rank in the middle.'],j,n+2*j,'Median','cm');
 },
 mode:t=>{
   const n=4+t,j=t%3;return decide('Three filters A, B and C are used '+[n,n+j-1,n-2].join(', ')+' times respectively.',
     'Which filters are modal?', ['A only','A and B','B only'],
     ['A alone has the greatest count.','Two categories share the top frequency.','B alone has the greatest count.'],j,Math.max(n,n+j-1),'Modal frequency','uses');
 },
 capital02:t=>{
   const n=10+t,j=t%2;
   return decide('Report '+(j?'the total time divided by the number of visits':'a typical visit resistant to a single delay')+' for visits lasting '+[1,n,n+2,n+3,8*n].join(', ')+' minutes.',
     'Which summary fits that goal?',['Median','Mean','Range'],['A long delay has limited influence on the middle rank.','Every minute contributes to the total.','The extremes alone summarize typical time.'],j,j?(11*n+6)/5:n+2,'Summary','min',.001);
 },
 range:t=>{
   const b=10+t,j=t%3,r=[b+2,6,1][j];
   return decide('The times 3, 6 and '+b+' s gain an observation of '+r+' s.', 'Which endpoint changes?',
     ['The maximum','Neither','The minimum'],['The new time exceeds every previous time.','The new time lies inside the old range.','The new time lies below all earlier times.'],j,Math.max(b,r)-Math.min(3,r),'New range','s');
 },
 quartiles:t=>{
   const n=6+t,d=2+t%5,j=t%2,x=n+(j?7:4)*d;
   return decide('Use Type 7 quartiles on these five waits in minutes. '+[n,n+d,n+2*d,n+3*d,x].join(', ')+'.',
     'Which statement is correct?',['The maximum is inside the fences.','The maximum is beyond the upper fence.','Both endpoints are outliers.'],
     ['The largest value is at or below Q3 plus 1.5 IQR.','The largest value exceeds Q3 plus 1.5 IQR.','Whiskers always exclude both outer observations.'],j,2*d,'Interquartile range','min');
 },
 deviations:t=>{
   const n=t+6,j=t%3,d=1+t%5;
   return decide('The ordered signals are '+[n-d,n,n+d].join(', ')+' ms. Inspect position '+(j+1)+'.',
     'Where is that time relative to the mean?',['Below','At the center','Above'],
     ['Its signed deviation is negative.','Its signed deviation is zero.','Its signed deviation is positive.'],j,(j-1)*d,'Signed deviation','ms');
 },
 variance:t=>{
   const n=t+7,d=t%5+1,j=t%2;
   return decide('Treat '+[n-d,n,n+d].join(', ')+' mm as '+(j?'a random sample estimating population variance.':'the complete population.'),
     'Which divisor applies?',['N','n − 1','Square root of n'],['The data exhaust the population.','The mean is estimated from this sample.','Variance is the standard error.'],j,2*d*d/(3-j),'Variance','mm²',.001);
 },
 sigma:t=>{
   const n=t+8,d=t%6+1,j=t%2;return decide('A sample of three readings is '+[n-d,n,n+d].join(', ')+' seconds. Convert the sample SD to '+(j?'minutes.':'milliseconds.'),
     'How should the spread change numerically?',['It increases.','It decreases.','It stays fixed.'],
     ['A finer unit represents each distance with a larger number.','A coarser unit represents each distance with a smaller number.','Changing units changes only the mean.'],j,j?d/60:d*1000,'Sample SD',j?'min':'ms',.0005);
 },
 zscores:t=>{
   const d=2+t%4,n=30+t,j=t%3,z=[-2,0,2][j];
   return decide('A delay of '+(n+z*d)+' s is standardized using a reference mean of '+n+' s and SD '+d+' s.',
     'Where does the reading fall?',['Below reference','At reference','Above reference'],
     ['Its difference from the reference is negative.','The reading equals the reference.','Its difference from the reference is positive.'],j,z,'Standard score','SD');
 },
 capital03:t=>{
   const n=t+10,d=t%4+2,j=t%3,e=d+1-j;
   return decide('Compare sample repeatability in ms. A gives '+[n-d,n,n+d].join(', ')+'. B gives '+[n-e,n,n+e].join(', ')+'.',
     'Select the more consistent sample.',['A','Tie','B'],['A lies closer to the common center.','The observed spreads agree.','B lies closer to the common center.'],j,e,'Sample SD for B','ms');
 },
 pairs:t=>decide('Each site recorded '+(5+t)+' hourly temperature and humidity pairs. In the exported files, '+['the site and timestamp match in every row.','the columns were sorted separately and identifiers lost.','only site averages survive.'][t%3],
   'Can you study within-site hourly association?',['Use the aligned records.','Recover the original pairing first.','Only a between-site comparison is available.'],
   ['The two readings identify the same event.','Independent sorting destroys the matching.','Averages lose within-site fluctuations.'],t%3),
 scatter:t=>{
   const d=t+1,j=t%3;
   return decide('Plot the ordered pairs (1, '+(d+[0,4,0][j])+'), (2, '+(d+[2,2,4][j])+'), (3, '+(d+[4,0,0][j])+').',
     'How does the response behave?',['It rises steadily.','It falls steadily.','It peaks in the middle.'],['Both changes are positive.','Both changes are negative.','The direction reverses.'],j);
 },
 covariance:t=>{
   const d=t%5+1,n=10+t,j=t%3;
   return decide('The x values are 1, 2 and 3 m. The paired y values in s are '+[[n-d,n,n+d],[n+d,n,n-d],[n,n+d,n]][j].join(', ')+'.',
     'What is the sample covariance sign?',['Positive','Negative','Zero'],['The centered products sum to a positive value.','The centered products sum to a negative value.','The two outer terms cancel.'],j,[d,-d,0][j],'Sample covariance','m·s');
 },
 pearson:t=>{
   const d=t%4+1,n=t+10,j=t%3;
   return decide('At x = 1, 2, 3 a sensor records '+[[n,n+d,n+2*d],[n+2*d,n+d,n],[n,n+d,n]][j].join(', ')+'.',
     'What does Pearson correlation detect?',['Positive line','Negative line','No linear trend'],['The same positive increment repeats.','The same negative increment repeats.','The centered products cancel despite curvature.'],j,[1,-1,0][j],'Pearson r','correlation');
 },
 spearman:t=>{
   const j=t%3,n=t+5;
   return decide('Three increasing doses give responses '+[[n,n+1,n+8],[n+8,n+1,n],[n+1,n,n+8]][j].join(', ')+'.',
     'Compare the response ranks with dose ranks.',['Same ordering','Reversed ordering','One inversion'],
     ['The ordering increases throughout.','The ordering decreases throughout.','Only the first two positions swap.'],j,[1,-1,.5][j],'Spearman correlation','correlation');
 },
 confounding:t=>decide('In '+(t+12)+' districts, rainfall '+['affects both shade use and water sales.','changes after cloud seeding and influences reservoir levels.','has no link to the studied exposure or outcome.'][t%3],
   'What role does rainfall play in this story?',['Potential confounder','Possible mediator','Neither role is supported.'],
   ['It is a common cause.','It may carry part of the effect of seeding.','The proposed links are absent.'],t%3),
 nonlinear:t=>{
   const n=t+2,j=t%2;
   return decide('For offsets −2, −1, 0, 1 and 2, outputs are '+(j?[n,n+1,n+2,n+3,n+4]:[n+4,n+1,n,n+1,n+4]).join(', ')+'.',
     'What form captures this pattern?',['Quadratic','Straight line','Constant'],['Differences change by a constant nonzero step.','The increments are constant.','Every output is identical.'],j);
 },
 capital04:t=>decide('Among '+(t+20)+' plots '+['irrigation is randomly assigned with complete follow-up and no interference.','growers choose irrigation and wetter soil influences choice and yield.','the irrigation and harvest files are paired by row after unrelated sorting.'][t%3],
   'What can the study support?',['An experimental effect estimate for these plots','A potentially confounded association','No trustworthy paired association yet'],
   ['Assignment breaks systematic links to baseline plot traits in expectation.','A common cause influences exposure and outcome.','The recorded links may match unrelated plots.'],t%3)
 });
})(globalThis);
