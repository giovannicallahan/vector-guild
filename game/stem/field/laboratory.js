/* Six field studies. The renderer reads model values in the same units
   as the learner's evidence table. These functions have no side effects. */
(function(w){
 'use strict';
 const lessons=w.FieldLessons=w.FieldLessons||{};
 const idx=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<n?x:0;
 const caseNo=i=>Number.isSafeInteger(i)&&i>0?1+(i-1)%99:0;
 const round=x=>Number(x.toFixed(4));
 const control=(id,label,options,range=false)=>({id,label,options:options.map(String),initial:0,...(range?{type:'range'}:{})});
 const visit=(label,values)=>({label,values});
 const number=(ask,n,unit,why,clue,numericTolerance=.001)=>({ask,number:n,unit,why,clue,numericTolerance});
 function choose(i,ask,right,b,c,why,clue){
   const options=i%2?[c,b]:[b,c],answer=(i+Math.floor(i/4)+ask.length)%3;
   options.splice(answer,0,right);
   return {ask,options,answer,why,clue};
 }
 const task=(scene,...questions)=>({scene,questions});
 const panel=(model,ready,note,task,rows,labels=[],series=[],unit='',bounds,pointsOnly=true)=>
   ({model,ready,note,task,rows,labels,series,unit,night:.55,pointsOnly,...(bounds?{bounds}:{})});
 function add(m){
   lessons[m.id]={...m,transfer:i=>m.transfer(caseNo(i)),advanced:i=>m.advanced(caseNo(i))};
 }
 const steering=(i,direction)=>choose(i,'Which way should the mirror move?',direction,
   direction==='Clockwise'?'Counterclockwise':'Clockwise','No turn is needed',
   'The reflected direction follows the mirror’s turn when the incoming ray stays fixed.',
   'Compare the current beam with the receiver. Which way must the reflected ray move?');
 add({
   id:'M02',city:'U02-P04-C01-T01',subject:'Physics',title:'The beam overshoots',
   goal:'Steer a reflected beam by turning the mirror’s normal.',
   prediction:choose(1,'The receiver is 12° clockwise from the beam. How far would you turn the mirror clockwise?',
     '6°','3°','12°','The reflected ray turns twice as far as the mirror.','Watch the line perpendicular to the mirror.'),
   reason:choose(0,'Which line links both ray angles?','The mirror normal','The edge of the screen','The receiver’s center line',
     'Both angles are measured from the normal.','Look for the line at right angles to the mirror.'),
   controls:[control('turn','Clockwise mirror turn (°)',Array.from({length:13},(_,i)=>i),true)],
   trials:[visit('Try a 12° mirror turn and inspect the beam.',{turn:12}),visit('Steer the beam exactly onto the receiver.',{turn:6})],
   experiment(v){
     const turn=idx(v?.turn,13),beam=2*turn,target=12,error=target-beam;
     return panel({turn,beam,target},error===0,
       'The incoming ray stays fixed in one plane. The normal rotates with a flat mirror. Both rays make equal angles to that normal.',
       error?'Compare the beam turn with the mirror turn. Aim at 12°.':'The beam is centered. Compare both turns.',
       [['Normal turn',turn+'°'],['Beam turn',beam+'°'],['Position',error===0?'On target':Math.abs(error)+'° '+(error>0?'short':'past')]],
       ['Normal','Beam','Target'],[{name:'Clockwise change',data:[turn,beam,target]}],'°',[0,24]);
   },
   guide:[number('How far did the beam turn when the mirror turned 12°?',24,'°','The normal turned 12°. The reflected direction turned 24°.',
       'Compare the two angle markers at the overshoot.'),
     choose(1,'Why does a smaller mirror turn work?','The ray moves twice as far in angle as the normal.','The source moved toward the receiver.','The mirror changes the light speed.',
       'The normal turns and the reflected ray changes by the same additional angle relative to it.','The incident direction stays fixed.')],
   transfer(i){
     const gap=8+i/2,clockwise=!!(i%2);
     return task('Return to the original beam. A new receiver is '+gap+'° '+(clockwise?'clockwise':'counterclockwise')+' from it. The source stays fixed.',
       number('What is the smallest mirror turn?',gap/2,'°','A turn of '+gap/2+'° steers the ray by '+gap+'°.','Compare the angular change of the normal with that of the ray.'),
       steering(i,clockwise?'Clockwise':'Counterclockwise'),
       choose(i,'Which assumption makes this two-to-one rule apply here?','Only the mirror rotates in the plane.','The source rotates with the mirror.','The screen must move too.',
         'Changing the incident direction would add a second effect.','Identify the fixed ray.'));
   },
   advanced(i){
     const turn=6+i%10,delta=1+Math.floor(i/10),target=2*turn+(i%2?delta:-delta);
     return task('A fixed source illuminates a flat mirror. The mirror has already turned '+turn+'° clockwise. The target lies '+target+'° clockwise from the original reflected beam.',
       number('How much additional mirror rotation is needed?',delta/2,'°',
         'The present beam is at '+2*turn+'°. Halve the remaining angular gap of '+delta+'°.','Compare the target with the current reflected direction.'),
       steering(i,target>2*turn?'Clockwise':'Counterclockwise'));
   }
 });

 add({
   id:'M03',city:'U03-P01-C05-T02',subject:'Chemistry',title:'The missing blue',
   goal:'Distinguish a change in dissolved amount from a change in concentration.',
   prediction:choose(2,'Half the uniform blue solution leaves. Pure water restores the volume. What fraction of the original concentration remains?',
     'One half','All of it','One quarter','Half the original dye remains in the original volume.','Track what returns with the water.'),
   reason:choose(0,'Which comparison would test that prediction?','Dye in equal volumes before and after','Tank width alone','Water level alone',
     'Concentration compares dissolved amount with solution volume.','Use equally sized samples.'),
   controls:[control('stage','Display tank',['Full','Half removed','Refilled']),control('liquid','Refill with',['Pure water','Removed solution'])],
   trials:[visit('Watch half of the well-mixed solution leave.',{stage:1}),
     visit('Refill with pure water.',{stage:2,liquid:0}),visit('Compare returning the removed solution.',{stage:2,liquid:1})],
   experiment(v){
     const stage=idx(v?.stage,3),liquid=idx(v?.liquid,2),volume=stage===1?50:100;
     const markers=stage===0||stage===2&&liquid===1?10:5,fraction=10*markers/volume;
     return panel({stage,liquid,volume,markers,fraction},stage===2,
       'In this virtual tank each marker stands for the same dissolved amount. Mixing is uniform and volumes add. The refill control affects the last stage.',
       stage===2?'Switch the refill liquid. Compare equal final volumes.':'Compare the share of dye removed with the share of volume removed.',
       [['Solution',volume+' mL'],['Dye in tank',markers+' markers'],['Dye per 10 mL',String(10*markers/volume)],['Relative concentration',100*fraction+'%']],
       ['Full','Half left','Refilled'],[{name:'Original concentration remaining',data:[100,100,100*fraction].slice(0,stage+1)}],'%',[0,100]);
   },
   guide:[number('Immediately after half the mixture leaves, what percentage of its original concentration remains?',100,'%',
       'Five markers in 50 mL and ten in 100 mL have the same ratio.','Check dye and volume together.'),
     choose(2,'Why does the pure-water refill differ from returning the mixture?','Pure water restores volume without replacing the removed dye.',
       'Every refill brings all ten markers back.','Removing a sample destroys its dissolved dye.',
       'Returning the removed mixture restores both amount and volume.','Inspect the markers entering the tank.')],
   transfer(i){
     const before=100+i*2,water=i%3===0?0:before*(i%3===1 ? .5 : 1),after=before+water;
     return task('A virtual sieve traps all visible flecks from '+before+' mL of uniform blue solution. All dissolved dye passes through. The sieve removes negligible volume.'+
       (water?' Then '+water+' mL of pure water is mixed into the collected solution.':' Nothing else enters the tank.'),
       number('What percentage of the original dissolved concentration remains? Round to two decimals if needed.',100*before/after,'%',
         'The same dissolved amount now occupies '+after+' mL. Compare the original volume with this final volume.','Track dissolved dye separately from visible debris.',.00501),
       choose(i,'Which evidence matters for the dissolved concentration?','The dissolved amount recovered and final volume.',
         'The number of visible flecks trapped.','The color of the sieve itself.',
         'A visible particle count cannot measure the dye dissolved in the liquid.','Which material contributes to the concentration reading?'));
   },
   advanced(i){
     const volume=100+4*i,a=[.25,.5,.75][i%3],b=[.5,.25,.75][Math.floor(i/3)%3];
     return task('A '+volume+' mL display tank is well mixed. Replace '+volume*a+' mL with pure water, mix thoroughly, then replace '+volume*b+' mL the same way. Each refill restores the original volume.',
       number('What percentage of the original concentration remains?',100*(1-a)*(1-b),'%',
         'Keep '+100*(1-a)+'% of the first dye amount and then '+100*(1-b)+'% of the remaining dye.','Apply the second removal to the diluted mixture.'),
       choose(i,'Why does adding the removed volume percentages give the wrong loss?','The second sample contains less dye per mL.',
         'The tank doubles in size after each refill.','The second sample contains only pure water.',
         'Mixing distributes the remaining dye across the full volume before the second sample.','Think about what a small second sample contains.'));
   }
 });

 const zoom=[100,50,200];
 add({
   id:'M04',city:'U04-P01-C01-T01',subject:'Biology',title:'The giant in the archive',
   goal:'Use a scale bar to compare physical cell widths across differently enlarged images.',
   prediction:choose(0,'The cell outlines look equally wide. A’s 10 µm bar looks twice as long as B’s. Which cell is physically wider?',
     'Cell B','Cell A','Equal widths','More of B’s own scale bars fit across its outline.','Compare each cell with the bar in its own image.'),
   reason:choose(1,'What should stay together when resizing a photograph?','The image and its scale bar','The two cells without their bars','A’s cell and B’s bar',
     'A scale bar describes lengths in its own image.','Preserve each photograph’s calibration.'),
   controls:[control('scaleA','Image A (%)',zoom),control('scaleB','Image B (%)',zoom)],
   trials:[visit('Fit the 10 µm bars by shrinking A to 50% while B stays at 100%.',{scaleA:1,scaleB:0}),
     visit('Now enlarge B to 200% while A stays at 100%.',{scaleA:0,scaleB:2})],
   experiment(v){
     const cellA=zoom[idx(v?.scaleA,3)],cellB=zoom[idx(v?.scaleB,3)],barA=cellA/2,barB=cellB/4;
     return panel({barA,barB,cellA,cellB},barA===barB,
       'Each bar represents 10 µm. The zoom changes its printed length together with its cell. Display distances below are relative units.',
       barA===barB?'Now the bars match. Compare the cell outlines.':'Adjust each photograph until its bar matches the other.',
       [['Image A',cellA+' across · bar '+barA],['Image B',cellB+' across · bar '+barB],['Bars aligned',barA===barB?'Yes':'No']],
       ['A','B'],[{name:'Cell',data:[cellA,cellB]},{name:'10 µm bar',data:[barA,barB]}],'display units',[0,200]);
   },
   guide:[number('What is the physical width of cell B?',40,'µm','Four of B’s 10 µm bars span its width.','Divide B’s display width by its own bar length first.'),
     choose(1,'Does resizing the two images change the physical width ratio?','No. Each cell and its own bar scale together.',
       'Yes. A larger display makes a larger specimen.','Yes. Equal display widths imply equal physical widths.',
       'A spans two bars and B spans four at every zoom setting.','Check how many bars fit before and after zooming.')],
   transfer(i){
     const bar=12+i,pixels=bar*(2+i%4),known=!!(i%2);
     return task('A calibrated reference image has a 10 µm bar spanning '+bar+' pixels. A third image shows a cell '+pixels+' pixels across.'+
       (known?' A verified record confirms exactly the same pixel scale and no resizing.':' The third image has no scale bar or magnification record.'),
       number(known?'How wide is this cell?':'How many reference-bar lengths span that width on screen?',known?10*pixels/bar:pixels/bar,known?'µm':'display bars',
         'The screen ratio is '+pixels/bar+'. '+(known?'A shared calibration converts each bar to 10 µm.':'This ratio compares display sizes only.'),
         'Check whether the calibration applies to both images.'),
       choose(i,'Can the third cell’s physical width be established?',
         known?'Yes. Both images have the same verified pixel scale.':'No. The third image needs a known scale.',
         known?'No. Matching calibrated scales are insufficient.':'Yes. All images use the reference scale.',
         'Yes. Pixel count alone gives micrometers.',
         'A reliable length per pixel is essential for a physical measurement.','Find the evidence linking pixels to micrometers.'));
   },
   advanced(i){
     const bar=10+i%10,span=20+i,scale=5+i%4;
     return task('A '+scale+' µm bar measures '+bar+' pixels. A cell spans '+span+' pixels. Each reported length could independently be one pixel too small or too large.',
       number('What is the largest compatible cell width? Round to two decimals if needed.',scale*(span+1)/(bar-1),'µm',
         'Use '+(span+1)+' pixels for the cell and '+(bar-1)+' pixels for the scale bar.','Maximize the numerator and minimize the denominator.',.00501),
       choose(i,'Why does a shorter bar in pixels raise the upper bound?','Each pixel then represents a longer physical distance.',
         'Each pixel then represents a shorter distance.','The bar’s physical length also changes.',
         'Divide the fixed physical bar length by its possible pixel length.','Keep the printed micrometer label constant.'));
   }
 });

 const pores=['Closed','Partly open','Wide open'],carbon=[0,4,5],water=[1,3,6];
 function feasible(w,c,cap,need){
   return w.map((x,k)=>x<=cap&&c[k]>=need?k:-1).filter(x=>x>=0);
 }
 add({
   id:'M05',city:'U05-P02-C05-T01',subject:'Botany',title:'The thirsty greenhouse',
   goal:'Balance carbon uptake and water loss with two simultaneous constraints.',
   prediction:choose(0,'The leaf can lose at most 4 water units and must take up at least 3 carbon units. Which opening might work?',
     'Partly open','Closed','Wide open','Only one supplied record meets both conditions.','Look for a balance between the two targets.'),
   reason:choose(2,'What would you track when comparing openings?','Both carbon uptake and water loss','Water alone','Carbon alone',
     'Stomata allow carbon dioxide to enter and water vapor to escape.','Which gases move through the pores?'),
   controls:[control('pore','Stomatal opening',pores)],
   trials:[0,2,1].map(k=>visit('Read both measurements with the pore '+pores[k].toLowerCase()+'.',{pore:k})),
   experiment(v){
     const pore=idx(v?.pore,3),w=water[pore],c=carbon[pore],meets=w<=4&&c>=3;
     return panel({pore,water:w,carbon:c,meets},meets,
       'One simulated interval. Opening stomata allows carbon dioxide in and water vapor out. Some water can still escape when the pores close. The two scales use separate model units.',
       meets?'Both conditions hold. Compare against the other settings.':w>4?'Check the water budget.':'Check carbon uptake.',
       [['Opening',pores[pore]],['Water lost',w+' units · maximum 4'],['Carbon taken up',c+' units · minimum 3'],['Meets both',meets?'Yes':'No']]);
   },
   guide:[choose(1,'Why does closing every pore fail the greenhouse target?','The leaf takes up too little carbon.',
     'It loses the most water.','Closed pores take in too much carbon.',
     'Low water loss is useful only if carbon uptake also reaches the minimum.','Read the second gauge.'),
     number('How many water units remain in the budget with the pore partly open?',1,'water units',
       'The leaf spends 3 of the 4 available units.','Subtract water loss from the maximum.')],
   transfer(i){
     const w=[2+i%3,5+i%5,8+i%7],c=[0,4,5],cap=i===0?4:3+i%11,need=3+Math.floor(i/5)%3;
     const fit=feasible(w,c,cap,need);
     return task('In a drier interval, closed, partly open and wide pores lose ['+w.join(', ')+'] water units and take up ['+c.join(', ')+'] carbon units, respectively. Lose at most '+cap+' and take up at least '+need+'.',
       number('How many openings meet both targets?',fit.length,'settings','Check both limits for each row. '+(fit.length?'Feasible settings include '+pores[fit[0]].toLowerCase()+'.':'No setting survives both tests.'),
         'A value exactly on either boundary meets that condition.'),
       choose(i,'Which rule protects both goals?','Keep a row only if both limits hold together.',
         'Pick the lowest water use regardless of carbon.','Choose the most carbon even if water loss exceeds the cap.',
         'Combining the best measurements from different rows would invent an unavailable setting.','Treat each opening as a linked pair of observations.'));
   },
   advanced(i){
     const hours=3+i,a=1+i%2,b=4+i%4,w=a*hours+b,c=4*hours+5,limit=w-i%3;
     return task('For '+hours+' intervals a partly open leaf loses '+a+' water units and gains 4 carbon units per interval. In one extra wide-open interval it loses '+b+' and gains 5. The total water budget is '+limit+' units.',
       number('How much carbon is gained across the whole sequence?',c,'carbon units','Include the extra wide-open interval.','Count intervals separately for each setting.'),
       choose(i,'Does the sequence respect the total water budget?',w<=limit?'Yes, it fits exactly.':'No, it exceeds the budget.',
         w<=limit?'No, it exceeds the budget.':'Yes, it fits exactly.','The carbon total decides the water budget.',
         'The water total is '+w+' against a limit of '+limit+'.','Sum the water column independently of the carbon column.'));
   }
 });

 const policies=[0,4,10];
 add({
   id:'M07',city:'U07-P02-C02-T02',subject:'Artificial Intelligence',title:'The near-perfect sky scanner',
   goal:'Decide whether a classifier catches a rare event within a review budget.',
   prediction:choose(1,'A labeled set has one comet among 100 images. Can a less accurate scanner catch it with at most five reviews?',
     'Yes','No','Only with 100 reviews','The cost of a false alarm and a missed comet can differ.','Consider the result of declaring every sky empty.'),
   reason:choose(0,'What should the observatory compare?','Comets found and false alarms','Only correct empty skies','The name of the model',
     'A limited review budget must cover real and false alerts.','Check what reaches the human reviewer.'),
   controls:[control('policy','Threshold on the same labeled set',['No alerts','Four alerts','Ten alerts'])],
   trials:[0,2,1].map(policy=>visit('Inspect the scanner with '+policies[policy]+' alerts.',{policy})),
   experiment(v){
     const policy=idx(v?.policy,3),total=100,alerts=policies[policy],hits=alerts?1:0,falseAlarms=alerts-hits,misses=1-hits;
     const accuracy=100*(total-falseAlarms-misses)/total;
     return panel({policy,total,alerts,hits,falseAlarms,misses,accuracy},hits===1&&alerts<=5,
       'These thresholds use the same 100 labeled images. A single comet cannot establish detection performance in future surveys. Each alert costs one review.',
       alerts>5?'Check the five-review budget.':hits?'Compare accuracy with the no-alert policy.':'Count how many actual comets reach the reviewer.',
       [['Reviews',alerts+' of 5 allowed'],['Comet found',hits+' of 1'],['Missed',String(misses)],['False alarms',String(falseAlarms)],
         ['Accuracy',accuracy+'%'],['True share of alerts',alerts?100*hits/alerts+'%':'Undefined without alerts']]);
   },
   guide:[number('With four reviews and one real comet, how many alerts are false?',3,'images','Three of four reviews find empty sky.','Subtract the real detection.'),
     choose(2,'Why prefer the four-alert policy despite its lower accuracy?','It finds the comet within budget.',
       'It classifies every image correctly.','It eliminates every false alarm.',
       'The 99% baseline misses the only comet. A 97% result catches it and uses four reviews.','Check the purpose of the survey.')],
   transfer(i){
     const hits=1+i%3,falseA=1+Math.floor(i/3)%3,first=hits+falseA,second=first+2,budget=i%2?second:second-1;
     const alerts=budget>=second?second:first,found=budget>=second?hits+1:hits;
     return task('A fresh labeled set has '+(100+i)+' skies. Threshold A flags '+first+' and catches '+hits+(hits===1?' comet':' comets')+'. B flags '+second+' and catches '+(hits+1)+'. You may review at most '+budget+' alerts. Maximize detections within budget.',
       choose(i,'Which threshold should the team use?',alerts===first?'A':'B',alerts===first?'B':'A','Neither fits',
         'First exclude policies above the review limit. Then compare catches.','Count every alert against the review budget.'),
       number('How many comets does that policy catch?',found,'comets','Use the labeled detections for the chosen threshold.','A flagged image can still show empty sky.'),
       number('How many false alarms does it send?',alerts-found,'alerts','Subtract genuine comets from all alerts sent.','Count only alerts with no comet.'),
       choose(i,'Why can a false alarm cost the team a discovery?',
         'It uses a review slot that might be needed for a real comet.',
         'Every false alarm proves all genuine comets were missed.',
         'False alarms increase the available review budget.',
         'Every alert costs time. A policy must find true objects without exceeding review capacity.','Trace the route from alert to human review.'));
   },
   advanced(i){
     const n=4+i,found=1+i%3,alerts=found+3+i%7;
     return task('A held-out survey has '+n+' actual comets. The scanner sends '+alerts+' alerts and catches '+found+' of those comets. Round percentages to two decimals if needed.',
       number('What is recall?',100*found/n,'%','Recall uses all actual comets as the denominator.','Of the real comets, what share was caught?',.00501),
       number('What is precision?',100*found/alerts,'%','Precision uses all alerts as the denominator.','Of the alerts, what share was genuine?',.00501),
       choose(i,'What should happen after tuning a threshold on these labels?','Retest on a separate labeled set.',
         'Claim the tuned result applies to every sky.','Remove false alarms from the evaluation file.',
         'Using these outcomes to choose a threshold makes the sample part of tuning. A fresh evaluation checks generalization.','Choose data that did not influence the decision.'));
   }
 });

 const delays=['Long','Short','Simultaneous'];
 add({
   id:'M08',city:'U08-P02-C04-T03',subject:'Neuroscience',title:'The second signal',
   goal:'Explain how overlap in time can bring two excitatory inputs to threshold.',
   prediction:choose(2,'A rise of 3 remains when a second input adds 4. Threshold is 7. What will the model do?',
     'Reach threshold and fire','Stay below threshold','Ignore the second input',
     'A peak equal to threshold is sufficient in this model.','Compare the peak with the boundary.'),
   reason:choose(1,'Which part of the first response matters at the second input?','The amount still present','Its full initial size regardless of delay','Only the first input’s name',
     'Overlapping responses can add before the earlier one fades.','Compare what remains after each delay.'),
   controls:[control('delay','Delay between inputs',delays)],
   trials:delays.map((name,delay)=>visit('Inspect the '+name.toLowerCase()+' setting.',{delay})),
   experiment(v){
     const delay=idx(v?.delay,3),residual=[1,3,4][delay],pulse=4,threshold=7,peak=residual+pulse,fired=peak>=threshold;
     return panel({delay,residual,pulse,threshold,peak,fired},fired,
       'Two excitatory inputs each add four model units. The first rise fades with delay. This simplified model fires at or above threshold and stops at that decision.',
       fired?'Compare the first response that remains with the long-delay case.':'Shorten the delay without changing the input strength.',
       [['Remaining rise',String(residual)],['Second input','4'],['Combined peak',String(peak)],['Threshold','7'],['Decision',fired?'Fires':'No spike']],
       ['Residual','Pulse','Peak'],[{name:'Rise',data:[residual,pulse,peak]}],'model units',[0,8]);
   },
   guide:[number('How high is the combined response at the short delay?',7,'model units','Three units remain. Four more bring the rise to seven.','Use the remaining rise instead of the original peak.'),
     choose(1,'Why can a shorter delay change firing?','More of the first response remains.','The second input gets stronger.','The threshold drops automatically.',
       'This is temporal summation. The timing changes the overlap.','Which setting changes while input sizes stay fixed?')],
   transfer(i){
     const pulse=4+i/4,limit=2*pulse+[1,0,-1][i%3],possible=2*pulse>=limit;
     return task('Each of two equal inputs adds '+pulse+' model units. Threshold is '+limit+'. Only the delay can change. Responses add and the first can only fade. Reaching threshold is enough.',
       number('What is the largest possible combined rise?',2*pulse,'model units','Coincident inputs retain both full contributions.','Use the shortest possible delay.'),
       choose(i,'Can timing alone reach threshold?',possible?'Yes, overlap can suffice.':'No, even full overlap falls short.',
         possible?'No, even full overlap falls short.':'Yes, overlap can suffice.','Only after both responses have faded.',
         'Compare twice the input size with the fixed threshold.','Test the maximum before considering smaller peaks.'));
   },
   advanced(i){
     const remaining=3+i/4,second=5+i%3,inhibit=1+i%2,peak=remaining+second-inhibit,goal=peak+i%3-1;
     return task('At the decision instant a rise of '+remaining+' remains. Another input adds '+second+' units and inhibition subtracts '+inhibit+'. The model fires at '+goal+' or above.',
       number('What is the net rise at that instant?',peak,'model units','Combine excitatory rises first, then subtract inhibition.','Check which input opposes the others.'),
       choose(i,'What does this model predict at the decision instant?',peak>=goal?'A spike':'No spike',peak>=goal?'No spike':'A spike','The threshold changes',
         'Compare the net rise with '+goal+'. Equality is sufficient.','Check the boundary after including inhibition.'));
   }
 });
})(typeof window==='undefined'?globalThis:window);
