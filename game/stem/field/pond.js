/* Two views of one simulated pond record. No clock, network or save access.
   The host records both hypotheses before showing controls or explanations. */
(function(w){
 'use strict';
 const registry=w.FieldLessons=w.FieldLessons||{};
 const clocks=['18:00','21:00','00:00','03:00','06:00'];
 const starts=[8,6,9,10],losses=[1,.5,.75,1.25],unit='mg/L';
 const limits=[null,4,5,5.5,6,6.5,7,8];
 const index=(k,n)=>Number.isSafeInteger(k)&&k>=0&&k<n?k:0;
 const generation=i=>Number.isSafeInteger(i)&&i>0?1+(i-1)%99:0;
 const show=x=>x+' '+unit;
 const mean=x=>x.reduce((s,v)=>s+v,0)/x.length;
 const width=x=>Math.max(...x)-Math.min(...x);
 const control=(id,label,options)=>({id,label,options,initial:0});
 const number=(ask,n,unit,why,clue)=>({ask,number:n,numericTolerance:.001,unit,why,clue});
 const choice=(ask,options,answer,why,clue)=>({ask,options,answer,why,clue});
 function decide(i,ask,right,others,why,clue){
   const options=others.slice(),j=(7*i+Math.floor(i/4)+ask.length)%(options.length+1);
   if(i%2)options.reverse();
   options.splice(j,0,right);
   return choice(ask,options,j,why,clue);
 }
 const trace=(start,loss,t)=>Array.from({length:t+1},(_,k)=>start-k*loss);
 function oxygen(v){
   const t=index(v?.time,5),first=starts[index(v?.start,starts.length)],loss=losses[index(v?.loss,losses.length)];
   const data=trace(first,loss,t);
   // Only return observations that the learner has reached, even to tables
   // and accessible summaries. The empty future clock labels stay visible.
   const ready=t===4;
   let task='Step the pond clock to dawn. Count the gaps between readings.';
   if(ready){
     if(first===8&&loss===1)task='Keep the loss fixed. Try a sunset reading of 6 mg/L.';
     else if(first===6&&loss===1)task='Return to 8 mg/L. Now try a loss of 0.5 mg/L every three hours.';
     else if(first===8&&loss===.5)task='Compare this trace to the original. Which change made the line less steep?';
     else task='For a fair comparison, change just the start or just the loss from the original run.';
   }
   const rows=data.map((x,k)=>[clocks[k],show(x)]);
   rows.push(['Elapsed',3*t+' h'],['Net loss so far',show(first-data[t])]);
   return {labels:clocks.slice(),series:[{name:'Probe',data}],rows,night:[.12,.8,1,.85,.35][t],unit,ready,task,
     note:'A fixed probe tracks dissolved oxygen. Aerobic respiration uses oxygen day and night. In the dark, photosynthesis adds none. This simulation holds the loss constant and leaves out mixing and exchange with air.'};
 }
 function compare(v){
   const a=trace(8,1,4),b=trace(7,.5,4),marks={};
   const rows=clocks.map((t,k)=>[t,'A '+show(a[k])+' · B '+show(b[k])]);
   rows.push(['Five-reading means','A '+show(mean(a))+' · B '+show(mean(b))]);
   let task='';
   for(const [name,values] of [['A',a],['B',b]]){
     const low=marks['min'+name]=limits[index(v?.['min'+name],limits.length)];
     const high=marks['max'+name]=limits[index(v?.['max'+name],limits.length)];
     if(low!==null&&high!==null&&high>=low)rows.push(['Your span · '+name,show(high-low)]);
     if(task)continue;
     if(low===null||high===null)task='Set both ends of the bracket for pond '+name+'. Look through all five readings.';
     else if(low>high)task='The ends for pond '+name+' are reversed. Put its lower reading first.';
     else if(!values.includes(low)||!values.includes(high))task='Use only readings from pond '+name+'. Check each mark against its own record.';
     else if(low>Math.min(...values))task='A reading from pond '+name+' sits below your bracket. Find the smallest value.';
     else if(high<Math.max(...values))task='A reading from pond '+name+' sits above your bracket. Find the largest value.';
   }
   return {labels:clocks.slice(),series:[{name:'A',data:a},{name:'B',data:b}],rows,marks,unit,night:.35,
     ready:!task,task:task||'Compare the two spans. What would still be true if the timestamps went missing?',
     note:'Both probes use the same scale. Add the five readings and divide by five for each mean. To measure the range, subtract the lowest observation from the highest.'};
 }

 function nightTransfer(k){
   const i=generation(k),step=[3,2,2,3][i%4],n=i===0?4:3+(2*i+Math.floor(i/5))%3;
   const start=i===0?7:6+(i*5%19)/4,loss=i===0 ? .5 : (1+Math.floor(i/19)+i%3)/8;
   const end=start-n*loss,hours=n*step,kind=i%3;
   const facts=[
     'At dusk the probe reads '+show(start)+'. Every '+step+' hours it loses '+show(loss)+'.',
     'At dusk the probe reads '+show(start)+'. After dark it falls steadily to '+show(end)+'. Readings are '+step+' hours apart.',
     'The dusk entry is smudged. The last reading is '+show(end)+'. The pond lost '+show(loss)+' every '+step+' hours.'
   ];
   const last=kind===0?number('What is the last reading?',end,unit,
     'Subtract '+n+' losses of '+show(loss)+' from '+show(start)+' to get '+show(end)+'.','Apply the loss once for each gap in the record.'):
     kind===1?number('How much oxygen is lost in each interval?',loss,unit,
       'The probe fell by '+show(start-end)+' across '+n+' equal gaps, or '+show(loss)+' per gap.','Divide the total decrease by the number of gaps.'):
     number('What was the dusk reading?',start,unit,
       'Add back '+n+' losses of '+show(loss)+' to the last reading to get '+show(start)+'.','Work backward from the last measurement.');
   const cause=[
     ['What could change the net loss in another real pond?','A different total rate of respiration.',
       ['Changing the clock display to minutes.','Recording the same measurements twice.'],
       'Fish, plants and microbes use oxygen. Their combined activity can vary. A real pond can also exchange oxygen with the air.',
       'Which change could affect oxygen use in the water?'],
     ['Daylight returns. Why might the probe still fall?','Oxygen use may exceed photosynthetic production.',
       ['Plants cannot release oxygen in daylight.','Respiration begins only when sunlight returns.'],
       'Production can resume while respiration continues. The net change depends on both rates.',
       'Consider the two processes at the same time.'],
     ['What could lower the dusk reading without forcing a steeper overnight loss?','Less daytime photosynthesis under cloud cover.',
       ['A faster clock on the graph alone.','A higher overnight respiration rate applied after dusk.'],
       'Reduced light can change the starting amount. A cloudy day alone gives no fixed value for the overnight rate.',
       'Which process could change the reading before night begins?']
   ][kind];
   return {scene:'A second pond is dark for '+hours+' hours. '+facts[kind]+' Assume a constant net loss throughout.',
     questions:[number('How many intervals pass?',n,'intervals',
       hours+' hours divided by '+step+' hours gives '+n+' intervals.','Count the gaps. The first reading marks time zero.'),
       last,decide(i,...cause)]};
 }
 function nightReview(k){
   const i=generation(k),a=7+(i*3%13)/4,d=(1+i%4)/4,offset=(2+Math.floor(i/13))/8;
   const sign=i%2===0?1:-1,last=a-3*d,observed=[a,a-d,a-2*d,last];
   const direction=sign>0?'high':'low';
   const scene='The fixed probe shows '+observed.join(', ')+' mg/L at 18:00, 21:00, 00:00 and 03:00. It reads '+show(offset)+' too '+direction+' all night. The 06:00 record is missing. Actual rates may vary.';
   const gaps=[
     ['Can the night team report an exact 06:00 value?',
       'No. Continuing the line requires an assumption.',
       ['Yes. A fixed calibration error fixes the rate.','Yes. The first three declines guarantee a fourth.'],
       'The missing interval may have different oxygen use or mixing. An extrapolation is a prediction.',
       'Which part of the night went unobserved?'],
     ['What would justify extending this line as a model to 06:00?',
       'Assume the same net loss per hour until dawn.',
       ['Assume the missing value was zero.','Correct the offset on the existing samples.'],
       'Calibration fixes a measurement error. Extending a line also needs an assumption about the next interval.',
       'What must stay the same for a straight line to continue?'],
     ['What can the probe establish about the period before 03:00?',
       'Each observed interval shows the same net decrease.',
       ['Every organism used oxygen at the same rate.','Oxygen fell without interruption between readings.'],
       'Each pair of neighboring readings shows the net change. Shorter fluctuations and individual organisms remain unseen.',
       'Compare the measured changes with what might happen between samples.']
   ];
   return {scene,questions:[
     number('Correct the final available reading.',last-sign*offset,unit,
       'The 03:00 value is '+show(last)+'. '+(sign>0?'Subtract ':'Add ')+show(offset)+' to correct it.',
       'Start with the last recorded time. Is the probe reading high or low?'),
     decide(i,...gaps[i%3]),
     i%2?decide(i,'Which observation would test whether this pattern is typical?',
       'Repeat the full night at the same site and depth on many dates.',
       ['Copy tonight’s trace into several new rows.','Read more decimal places from the dusk sample.'],
       'Independent nights can reveal changing conditions. A single site still limits the scope of any claim.',
       'What would add evidence from other nights?'):
       decide(i,'Can we assign the whole decline to the fish?',
       'No. The probe combines many oxygen sources and uses.',
       ['Yes. Plants only use oxygen during the day.','Yes. Correcting the probe separates species.'],
       'Plants and microbes can also respire. Exchange with air and movement of water can affect a real reading.',
       'A fixed sensor reports concentration. What else can affect it?')
   ]};
 }
 function roverTransfer(k){
   const i=generation(k),center=i===0?3:8+i%23,x=i===0?1:1+(i%3),y=i===0?1:1+(Math.floor(i/3)%7);
   const units=['°C','cm','m/s','mm'][i%4];
   const location=['A rover compares two temperature logs','Two gauges track water depth','Two towers measure wind speed','Two sensors track spring extension'][i%4];
   const left=[center-2*x,center+2*x,center+x,center-x,center],right=[center,center-y,center+y,center,center];
   const a=i%2?right:left,b=i%2?left:right;
   const comparison=width(a)===width(b)?'The ranges match':width(a)>width(b)?'Log A':'Log B';
   const options=['Log A','Log B','The ranges match'];
   const alt=a.slice().reverse(),record=x=>'['+x.join(', ')+']';
   const shifted=alt.map(x=>x+1),wider=alt.map(x=>x===Math.max(...a)?x+1:x);
   return {scene:location+'. Readings in '+units+' follow time order. A ['+a.join(', ')+']. B ['+b.join(', ')+']. Both means are '+center+' '+units+'.',
     questions:[
       number('What is the observed range for A?',width(a),units,
         'Use '+Math.max(...a)+' minus '+Math.min(...a)+'.','Scan every entry. The maximum can be in the middle.'),
       number('What is the observed range for B?',width(b),units,
         'Use '+Math.max(...b)+' minus '+Math.min(...b)+'.','Subtract the smallest value in B from the largest in B.'),
       choice('Which log has the larger range?',options,options.indexOf(comparison),
         'The two spans are '+width(a)+' and '+width(b)+' '+units+'. Equal averages alone cannot tell us their widths.',
         'Compare the two widths in the same unit.'),
       i%2?decide(i,'Which different sequence proves that A’s mean and range cannot tell us its order?',
         record(alt),[record(shifted),record(wider)],
         'Reversing A preserves every reading. Shifting all readings changes the mean. Raising the maximum also changes the range.',
         'Look for the same values in a different order.'):
         decide(i,'Could you reconstruct either original sequence from just its mean and range?',
         'No. Reordering either log preserves both summaries.',
         ['Yes. The mean fixes the middle observation.','Yes. The range identifies the first and last times.'],
         'For example, A in reverse order is ['+alt.join(', ')+']. The sum, count and extremes stay the same.',
         'Move the highest reading to another time. What happens to the sum or the extremes?')
     ]};
 }
 function rangeReview(k){
   const i=generation(k),high=7+(i*5%11)/4,step=(1+i%3)/4,low=high-4*step;
   const data=[high,high-2*step,high-step,low],extra=[low-step,high+step,high-step][i%3];
   const offset=(1+Math.floor(i/11)%4)/4;
   const spread=width(data),difference=width([...data,extra])-spread;
   return {scene:'A pond log shows '+data.join(', ')+' mg/L at 18:00, 21:00, 00:00 and 03:00. The dawn sample is missing. Every reading from this sensor is '+show(offset)+' too high.',
     questions:[
       number('What is the range of the four observations after correcting the sensor?',spread,unit,
         'Subtracting '+show(offset)+' from both extremes leaves their difference unchanged.',
         'Apply the same correction to the maximum and minimum.'),
       number('Suppose the same sensor recorded '+show(extra)+' at dawn. How much would including it increase the range?',difference,unit,
         'The span changes from '+show(spread)+' to '+show(spread+difference)+'. Only an observation outside the old limits can widen it.',
         'Check whether dawn adds a new extreme. Report only the increase.'),
       i%2?decide(i,'A second night was sampled only at dusk and midnight. What can a smaller range mean?',
         'Its shorter record might have missed an extreme.',
         ['The pond was definitely more stable all night.','The calibration offset must be smaller.'],
         'Two snapshots can miss a peak or dip that a denser schedule would capture.',
         'Which hours have no observation on the second night?'):
       decide(i,'How should the team compare observed ranges across nights?',
         'Sample the same hours at the same depth on repeated nights.',
         ['Compare complete logs with dusk-only readings.','Treat every missing dawn value as zero.'],
         'Different sampling schedules can miss different extremes. Even a complete schedule may miss events between readings.',
         'When could one schedule miss an extreme that another captures?')
     ]};
 }
 registry.M19={
   id:'M19',city:'U04-P01-C04-T03',title:'Before sunrise',subject:'Biology',
   goal:'Explain how light and respiration affect a pond’s dissolved oxygen.',
   prediction:choice('At sunset the probe reads 8 mg/L. Where do you expect it to be at dawn?',['Higher','About the same','Lower'],2,
     'The model spends oxygen in the dark while light-driven production stops.','Follow the two oxygen flows.'),
   reason:choice('Which idea would you test first?',['Oxygen use stops at night.','Oxygen use continues without light.','The clock controls oxygen use.'],1,
     'Cells can keep using oxygen to release energy from food in darkness.','Think about fish and plants after sunset.'),
   controls:[control('time','Probe time',clocks.slice()),control('start','At sunset (mg/L)',starts.map(String)),
     control('loss','Net loss per 3 h (mg/L)',losses.map(String))],
   experiment:oxygen,
   guide:[
     number('Starting at 8 mg/L and losing 1 mg/L every three hours, what does the probe show at dawn?',4,unit,
       'Five readings span four intervals. Four losses of 1 mg/L leave 4 mg/L.','Trace the line from 18:00 to 06:00.'),
     number('Start at 6 mg/L with the same loss. What is the dawn reading?',2,unit,
       'The line starts 2 mg/L lower. Each step still loses 1 mg/L.','Keep the slope fixed and move the starting point.'),
     choice('From 8 mg/L, halving the loss leaves more oxygen at dawn. What changed?',
       ['The probe sampled fewer intervals.','Less oxygen was lost in each interval.','All respiration stopped.'],1,
       'The two trials last twelve hours. Halving the net loss gives a shallower decline.','Compare adjacent readings on the same clock.')
   ],transfer:nightTransfer,advanced:nightReview
 };
 registry.M21={
   id:'M21',city:'U01-P01-C03-T01',title:'Same average, different dawn',subject:'Statistics',
   goal:'Use the extremes to compare two records with the same average.',
   prediction:choice('A [8, 7, 6, 5, 4] and B [7, 6.5, 6, 5.5, 5] are in mg/L. Which has the larger range?',
     ['Pond A','Pond B','Same range'],0,'A covers a wider interval between its extremes.','Compare both ends of the records.'),
   reason:choice('What would you compare first?',['The two averages','The number of samples','The highest and lowest values'],2,
     'Range measures the distance between the extremes.','Think of how wide a bracket needs to be.'),
   controls:['minA','maxA','minB','maxB'].map(id=>control(id,'Pond '+id.at(-1)+' · '+(id.startsWith('min')?'lowest':'highest')+' (mg/L)',
     limits.map(x=>x===null?'Select':String(x)))),
   experiment:compare,
   guide:[
     choice('Which bracket spans more dissolved oxygen?',['Pond A','Pond B','Same span'],0,
       'The readings in A extend farther above and below the shared mean.','Check the upper and lower marks of each bracket.'),
     number('By how much do the two ranges differ?',2,unit,
       'A spans 8 − 4 = 4 mg/L. B spans 7 − 5 = 2 mg/L. The difference is 2 mg/L.','Subtract the smaller span from the larger one.'),
     choice('The times are lost. A now reads [6, 4, 8, 5, 7]. What can you still report?',
       ['The original trend','The original range','The time of the minimum'],1,
       'The extremes are intact. The time order is unknown.','Which feature survives shuffling?')
   ],transfer:roverTransfer,advanced:rangeReview
 };
})(typeof window==='undefined'?globalThis:window);
