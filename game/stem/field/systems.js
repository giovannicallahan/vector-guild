/* Three separate problems about design, data and delivery. Each step is
   reconstructible from the recorded controls, including the receiver queue. */
(function(w){
 'use strict';
 const lessons=w.FieldLessons=w.FieldLessons||{};
 const index=(i,n)=>Number.isSafeInteger(i)&&i>=0&&i<n?i:0;
 const control=(id,label,options,type='select')=>({id,label,options,initial:0,type});
 const trial=(label,values)=>({label,values});
 const number=(ask,number,unit,why,clue)=>({ask,number,unit,numericTolerance:.00001,why,clue});
 function choose(i,ask,key,b,c,why,clue){
   const answer=(ask.length+i*5)%3,options=i%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const caseOf=(scene,...questions)=>({scene,questions});
 const gear=[12,24,36],rpm=n=>+(480/n).toFixed(2);
 const names=['12 teeth','24 teeth','36 teeth'];
 const variant=i=>Number.isSafeInteger(i)&&i>0?1+(i-1)%99:0;
 lessons.M10={
   id:'M10',city:'U10-P01-C04-T01',title:'The lift that stalled',subject:'Engineering',
   goal:'Make a gearbox lift a crate without missing the speed target.',
   prediction:choose(0,'A 12-tooth driver supplies 1 N·m at 40 rpm. Which ideal driven gear can supply at least 2 N·m at 18 rpm or faster?',names[1],names[0],names[2],
     'The middle gear doubles available torque and halves the speed.','Compare both limits.'),
   reason:choose(1,'What happens as you add teeth to the driven gear?','More torque is available, but the drum turns slower.','The drum gains both torque and speed.','The motor turns faster to make up the difference.',
     'Each motor turn moves twelve teeth. A bigger output wheel takes more input turns to go around.','Follow one full turn of the motor.'),
   controls:[control('load','Drum load',['Empty','Crate · needs 2 N·m']),control('gear','Driven gear',names)],
   trials:gear.map((n,i)=>trial('Try the crate with '+n+' teeth. Check the 18 rpm limit.',{load:1,gear:i})),
   experiment(v){
     const teeth=gear[index(v?.gear,3)],ratio=teeth/12,loaded=v?.load===1;
     const stall=loaded&&ratio<2,speed=stall?0:40/ratio;
     const state=!loaded?'Empty run':stall?'Stalled':speed<18?'Too slow':'Meets both targets';
     return {ready:loaded,model:{teeth,ratio,loaded,stall,speed,state},rows:[
       ['Motor rating','1 N·m at 40 rpm'],['Available at rated input',ratio+' N·m'],
       ['Drum while lifting',stall?'Stalled':!loaded?'Unloaded':rpm(teeth)+' rpm'],
       ['Without load',rpm(teeth)+' rpm'],['Speed needed','18 rpm'],['Outcome',state]],
       note:'Rated steady operation, ideal gears. Torque is a turning effect. Divide driven teeth by 12, multiply input torque by that ratio and divide input speed by it. Insufficient torque stops this model. The real motor curve and starting friction are outside it.',
       task:'Load the crate and compare both targets.'};
   },
   guide:[
     number('At the ideal 24-tooth setting, how fast does the loaded drum turn?',20,'rpm','One drum turn takes two input turns.','Start with 40 revolutions a minute.'),
     choose(0,'Why reject 36 teeth?','The crate moves, but below 18 rpm.','It supplies less than 2 N·m.','It stalls because the gear is larger.',
       'The drum can deliver 3 N·m at about 13.3 rpm.','Separate lifting ability from lifting speed.')
   ],
   transfer(k){
     const i=variant(k),eff=i?80+i%20:90,speed=i?37+i:40,need=i?18+i%6:18;
     const works=speed>=3*need;
     return caseOf(`The 12-tooth driver still supplies 1 N·m, now at ${speed} rpm. Only ${eff}% of the ideal torque reaches the drum. Choose among 12, 24 and 36 teeth. The speed ratios stay fixed. You need at least 2 N·m and ${need} rpm.`,
       number('How much torque can the 24-tooth gear supply?',eff/50,'N·m','Multiply the ideal 2 N·m by '+eff+'/100.','Write the percentage as a decimal first.'),
       choose(i,'Which design meets both conditions?',works?'36 teeth':'None of the three',works?'None of the three':'36 teeth','12 or 24 teeth',
         `Both smaller gears lack torque. With 36 teeth the drum can supply ${3*eff/100} N·m at about ${+(speed/3).toFixed(2)} rpm.`,'Check torque first, then test the speed of every survivor.'));
   },
   advanced(k){
     const i=variant(k),input=40+i,rate=80+i%17,min=Math.ceil(2400/rate),max=Math.floor(input*12/18);
     return caseOf(`Design a new driven gear using any positive whole tooth count. The driver has 12 teeth and supplies 1 N·m at ${input} rpm. Efficiency is ${rate}%. The targets are at least 2 N·m and at least 18 rpm.`,
       number('What is the fewest teeth that meet the torque requirement alone?',min,'teeth','The torque limit gives a lower bound. Round 2400 ÷ '+rate+' up to the next whole tooth if needed.','Solve (teeth ÷ 12) × efficiency ≥ 2.'),
       number('What is the most teeth the speed limit allows?',max,'teeth','Round the speed bound down so the drum stays fast enough.','Solve input rpm × 12 ÷ teeth ≥ 18.'),
       choose(i,'Can a single whole-tooth gear satisfy both bounds?',min<=max?'Yes, the bounds overlap.':'No, the minimum exceeds the maximum.',min<=max?'No, the minimum exceeds the maximum.':'Yes, the bounds overlap.','A fractional tooth is required.',
         `Allowed tooth counts must be at least ${min} and at most ${max}.`,'Equality is allowed.'));
   }
 };
 // One complete record per observation. Time is the report time in UTC.
 const observations=[[18,4],[24,16],[30,8],[24,12],[18,4],[30,8],[24,16],[30,8],[24,16],[30,8],[30,8],[30,8]]
   .map(([x,y],i)=>({id:'R'+String(i+1).padStart(2,'0'),time:String(7+i).padStart(2,'0')+':00',x,y}));
 const sites=[[24,12],[18,4],[24,16],[30,8]].map(([x,y],i)=>({x,y,key:'ABCD'[i],records:observations.filter(o=>o.x===x&&o.y===y)}));
 const pair=o=>o.x+' °C · '+o.y+' mm';
 lessons.M12={
   id:'M12',city:'U12-P02-C04-T03',title:'The disappearing storms',subject:'Data Science',
   goal:'Reconcile twelve storm reports with four marks on a weather plot.',
   prediction:choose(1,'Can four plotted positions show all twelve reports?','Yes, several reports can share a position.','No, exactly eight reports were lost.','Only if all twelve are duplicates.',
     'A plotted point can cover another point exactly.','Trace one pair of coordinates.'),
   reason:choose(2,'What would settle the question?','Match report IDs to each rounded pair.','Use a brighter dot color.','Zoom until the reports move apart.',
     'A unique observation ID survives even when two pairs of measurements match.','Look for a way to count the source rows.'),
   controls:[control('view','Plot view',['Flat','Magnify','Separate by depth','Count labels']),
     control('site','Inspect position',sites.map(s=>s.key+' · '+pair(s)))],
   trials:[trial('Magnify the plot. Do the marks separate?',{view:1}),
     trial('Separate by depth and inspect position D.',{view:2,site:3}),
     trial('Switch to count labels and compare with the table.',{view:3})],
   experiment(v){
     const view=index(v?.view,4),site=index(v?.site,4),selected=sites[site];
     return {ready:view===3,model:{site,sites,view},rows:[
       ['Temperature / rain',pair(selected)],['IDs at '+selected.key,selected.records.map(o=>o.id).join(', ')],
       ...(view===3?sites.map(s=>['Position '+s.key,s.records.length+' reports']):[]),
       ...observations.map(o=>[o.id+' · '+o.time+' UTC',pair(o)])],
       note:'Each row is a separate simulated hourly report. The graph uses rounded values. Depth is a temporary stacking aid, never a third measurement. The table keeps the original report order.',
       task:'Turn on count labels to compare all four groups.'};
   },
   guide:[number('How many reports lie at 30 °C and 8 mm?',6,'reports','Six distinct IDs map to D.','Read the matching rows or count the stack.'),
     choose(1,'Why does magnification leave four positions?','Equal coordinates stay equal under the same zoom.','The four marks are four separate storms.','Zoom removes duplicate reports.',
       'We changed the display scale. The measured pairs stayed fixed.','What changed in the source table?')],
   transfer(k){
     const i=variant(k),base=41+i*3,n=3+i%3,ids=Array.from({length:n},(_,j)=>'E'+(base+j));
     const repeated=ids[i%n],rows=[ids[0],...ids.slice(1),repeated,...(i%2?[ids[1]]:[])];
     return caseOf(`All these uploads have identical rounded values. Each event has one unique ID. The station verified that repeated IDs are identical reuploads. In order, the IDs are ${rows.join(', ')}.`,
       number('How many distinct events should the analysis include?',n,'events','Count each verified event ID once.','Cross off only subsequent copies of IDs you have seen.'),
       choose(i,'What should happen to the source rows?','Keep a raw copy and count each verified ID once.','Keep one event for that plotted position.','Count every upload as a separate event.',
         'Identity comes from the verified IDs. A shared measurement pair alone cannot establish duplication.','Which evidence distinguishes an upload from an event?'));
   },
   advanced(k){
     const i=variant(k),n=3+i%5,a=4+i,b=a+n+1;
     return caseOf(`One rounded position represents ${n} independent reports with ${a} mm of rain each. A second position represents one report with ${b} mm. Every report should have equal weight.`,
       number('What is mean rainfall per report?',a+1,'mm',`Weight each mark by its count. The sum is ${n*a+b} mm across ${n+1} reports.`,'Expand the two marks into their individual observations.'),
       choose(i,'What goes wrong if each visible mark gets half the weight?','The single wetter report has too much influence.','The repeated lower readings dominate more.','The average cannot change.',
         'Equal weighting of groups is different from equal weighting of reports when counts differ.','How much weight does one report receive in each method?'));
   }
 };

 // Numbered application messages on a simulated unreliable link. The
 // ordered receiver emits a contiguous prefix and holds the rest.
 const words=['RAIN','AFTER','SUNRISE'];
 function receive(ids,ordered){
   let next=1;
   const seen=new Set(),delivery=[];
   for(const id of ids){
     if(seen.has(id))continue;
     seen.add(id);
     if(!ordered)delivery.push(id);
     while(seen.has(next)){
       if(ordered)delivery.push(next);
       next++;
     }
   }
   return {delivery,next,holding:ordered?[...seen].filter(i=>i>=next).sort((a,b)=>a-b):[]};
 }
 lessons.M15={
   id:'M15',city:'U15-P02-C04-T01',title:'The scrambled forecast',subject:'Applied Technology',
   goal:'Deliver the forecast in order when the middle part falls behind.',
   prediction:choose(0,'An ordered receiver has part 1 and then part 3. What should it do with part 3?','Hold it until part 2 arrives.','Display it immediately.','Discard it as a duplicate.',
     'The receiver can store a later part without showing it yet.','Which part belongs on screen next?'),
   reason:choose(1,'What determines the intended word order?','The assigned sequence numbers','How long each route takes','The number of letters per word',
     'Sequence labels travel with the words, even over a slower route.','Look at the sender.'),
   controls:[control('policy','Delivery',['Show on arrival','Buffer until in order']),
     control('step','Received so far',['None','1','1 → 3','1 → 3 → 2'],'range')],
   trials:[trial('Show on arrival. Stop after parts 1 and 3.',{policy:0,step:2}),
     trial('Let part 2 arrive last. Read the whole display.',{policy:0,step:3}),
     trial('Rewind to 1 → 3 and switch on buffering.',{policy:1,step:2}),
     trial('Keep buffering and receive the last part.',{policy:1,step:3})],
   experiment(v){
     const step=index(v?.step,4),ordered=v?.policy===1,ids=[1,3,2].slice(0,step);
     const {delivery,holding,next}=receive(ids,ordered),screen=delivery.map(j=>words[j-1]).join(' ');
     const state=step<3?'Incomplete':screen===words.join(' ')?'In order':'Scrambled';
     return {ready:ordered&&step===3,model:{step,ordered,ids,delivery,holding,next,screen,words,state},
       rows:[['Arrival order',ids.join(' → ')||'None'],['Screen',screen||'Blank'],['Holding',holding.join(', ')||'Empty'],
             ['First missing',next<=3?String(next):'None'],['Status',state]],
       note:'A fictional application sends one numbered word at a time. Buffering keeps later words in memory and waits for the next number. This demonstrates ordering. TCP itself numbers bytes, and real recovery timers vary.',
       task:'Select buffering and step through all three arrivals.'};
   },
   guide:[number('Right after 1 and 3 arrive, what number must an ordered receiver wait for?',2,'part','The next part after 1 must be 2.','Go back to the last contiguous part.'),
     choose(1,'What is the cost of holding part 3?','It reaches the reader later.','It changes the order on the wire.','It prevents part 2 from arriving.',
       'Ordering trades immediate display for a wait when there is a gap.','Compare the two screens at the second arrival.')],
   transfer(k){
     const i=variant(k),gap=2+i%4,at=3*i,delay=4+i%7;
     return caseOf(`The receiver first notices missing part ${gap} at second ${at}. All earlier parts and part ${gap+1} have arrived. The missing part never comes. The app requests a replacement exactly ${delay} seconds after noticing a gap.`,
       number('At what second is the first replacement request due?',at+delay,'s','The timer starts when the receiver observes the gap.','Add the waiting interval to the detection time.'),
       choose(i,'What should the reader see while recovery is pending?',`Show only through part ${gap-1}, label it incomplete and hold ${gap+1}.`,`Display ${gap+1} next and label the message complete.`,'Invent a replacement to meet the deadline.',
         'A timeout requests help. It supplies no evidence about the missing words.','A replacement request does not close the gap.'));
   },
   advanced(k){
     const i=variant(k),base=1+i,ids=[base,base+3,base+2,base+2];
     return caseOf(`This ordered stream has delivered everything below ${base}. The next arrivals are ${ids.join(', ')}. Repeats with the same number are exact duplicates. Part ${base+1} finally arrives.`,
       number('How many distinct parts were waiting just before that last arrival?',2,'parts','Two distinct later numbers were buffered. A duplicate adds no new data.','Ignore numbers already delivered and collapse exact repeats.'),
       number('Which number will the receiver want after it drains the buffer?',base+4,'part',`Delivery now runs without a gap through part ${base+3}.`,'Write out the consecutive numbers now available.'),
       choose(i,'What happens if an already delivered copy arrives again?','Ignore it for delivery.','Append it again.','Send it back to the front of the buffer.',
         'The receiver tracks which positions have already been delivered.','Is the number below the next expected position?'));
   }
 };
})(typeof window==='undefined'?globalThis:window);
