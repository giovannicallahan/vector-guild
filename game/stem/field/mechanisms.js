/* Local models for connected field studies. A question index always replays
   the same evidence. Neither experiments nor checks write to the journal. */
(function(w){
 'use strict';
 const all=w.FieldLessons=w.FieldLessons||{};
 const idx=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<n?x:0;
 const count=n=>Array.from({length:n},(_,j)=>j);
 const round=(x,d=3)=>Number(x.toFixed(d));
 const generation=k=>Number.isSafeInteger(k)&&k>0?1+(k-1)%99:0;
 const control=(id,label,options,range=false)=>({id,label,options:options.map(String),initial:0,...(range?{type:'range'}:{})});
 const trial=(label,values)=>({label,values});
 const num=(ask,number,unit,why,clue,numericTolerance=.001)=>({ask,number,unit,why,clue,numericTolerance});
 function pick(i,ask,answer,b,c,why,clue){
   const j=(ask.length+i*5+2*Math.floor(i/5))%3,options=i%2?[c,b]:[b,c];
   options.splice(j,0,answer);
   return {ask,options,answer:j,why,clue};
 }
 const record=(scene,...questions)=>({scene,questions});
 const panel=(note,rows,task,ready,model,labels=[],series=[],unit='',bounds,pointsOnly=false)=>
   ({note,rows,task,ready,model,labels,series,unit,night:.7,...(bounds?{bounds}:{}),...(pointsOnly?{pointsOnly}:{})});
 function lesson(m){
   all[m.id]={...m,transfer:k=>m.transfer(generation(k)),advanced:k=>m.advanced(generation(k))};
 }

 // Shared capacity. The west survey sender is one of the active senders.
 const capacities=[120,150,90],rate=x=>x+' Mb/s';
 function sharedLink(i){
   const n=i===0?3:2+i%4,each=i===0?50:12+2*i;
   return {n,each,c:n*each};
 }
 function sensorLink(i){
   const n=2+i%4,slow=3+i%13,others=22+i;
   return {n,slow,others,c:slow+others*(n-1)};
 }
 lesson({
   id:'M20',city:'U15-P02-C02-T03',title:'Two identical links',subject:'Applied Technology',
   goal:'Separate link capacity from the rate a single sender receives.',
   prediction:pick(0,'East and West have equal files left. A weather feed joins West for the rest of its upload. With equal sharing, which survey finishes first?',
     'East','West','Both together','East keeps the whole link. West shares with the weather feed.','Trace which files use each link.'),
   reason:pick(1,'What would you check to test that prediction?',
     'Which senders compete on each link','How many dishes face the sky','The link labels alone',
     'Independent links can carry different loads.','Find the section carrying more than one stream.'),
   controls:[control('senders','Active senders on West',[1,2,3,4]),control('capacity','Each link (Mb/s)',capacities)],
   trials:[trial('Compare the two 120 Mb/s links with one sender each.',{capacity:0,senders:0}),
     trial('Keep 120 Mb/s and add the weather feed on West.',{capacity:0,senders:1})],
   experiment(v){
     const senders=1+idx(v?.senders,4),capacity=capacities[idx(v?.capacity,3)],west=capacity/senders;
     return panel('Independent links. Each active sender has enough data to use its share. The model divides capacity equally with no overhead.',
       [['West survey',rate(west)],['East survey',rate(capacity)],['Other West traffic',rate(capacity-west)],['West total',rate(capacity)]],
       senders>1?'Compare the two survey rates while the links carry different loads.':'Add a sender on West and leave both link settings alone.',
       senders>1,{senders,capacity,west,east:capacity},['West survey','East survey'],[{name:'Rate per survey',data:[west,capacity]}],'Mb/s',[0,150],true);
   },
   guide:[num('Each link carries 120 Mb/s. Two senders share West. What rate does its survey receive?',60,'Mb/s',
       'Two equal shares of 120 give 60 Mb/s each.','Count the survey as one of the senders.'),
     pick(1,'Why does the east survey finish sooner with equal work left?','East sends more survey bits each second.',
       'West loses half its total capacity.','The weather feed uses both links.',
       'East sends its survey at 120 Mb/s. West still carries 120 Mb/s in total.','Compare survey traffic separately from total traffic.')],
   // Show the case separately from the learner’s previous two-link experiment.
   // Each division represents a sender at the start, before anyone finishes.
   caseDiagram(index){
     const {n,c}=sharedLink(generation(index)),w=300/n;
     return '<strong>One link · '+rate(c)+'</strong>'+
       '<svg width="100%" viewBox="0 0 300 24" role="img" aria-label="Initial capacity in '+n+' equal shares">'+
       count(n).map(i=>'<rect x="'+(i*w+2)+'" y="4" width="'+(w-4)+'" height="16" rx="4" fill="#83e7dd"/>').join('')+
       '</svg><div>'+n+' senders at the start. One finishes.</div>';
   },
   reviewDiagram(index){
     const {n,c,slow}=sensorLink(generation(index));
     return '<strong>One link · '+rate(c)+'</strong><div>'+n+' senders in total, including a sensor using '+rate(slow)+'.</div>';
   },
   transfer(i){
     const {n,each,c}=sharedLink(i);
     const left=n-1,after=c/left;
     const calculation=c+' ÷ '+left+(Number.isInteger(after)?' = ':' ≈ ')+rate(round(after))+'.';
     const sharing=left===1?'The remaining sender uses the full capacity.':'The remaining senders share the full capacity equally.';
     const question=left===1?'What is the remaining sender’s new rate?':'What is each remaining sender’s new rate? Round to three decimals if needed.';
     return record(n+' active senders share '+rate(c)+' equally. One finishes. '+sharing+' Ignore overhead.',
       {...num('What is each sender’s initial rate?',each,'Mb/s',
         'At first, '+c+' ÷ '+n+' = '+rate(each)+' per sender.','Start with all active senders.'),
         retry:'Divide '+rate(c)+' equally among all '+n+' senders before anyone finishes.'},
       {...num(question,after,'Mb/s',
         (left===1?'One sender remains. ':left+' senders remain. ')+calculation,'Change the denominator while keeping the link label fixed.'),
         retry:'Start with '+n+' senders. One finishes. Divide '+rate(c)+' by the number left.'},
       {...pick(i,'What changed when one sender finished?',left===1?'The same capacity now serves one sender.':'The same capacity is split fewer ways.',
         'The link gained a second channel.','The total capacity fell by one share.',
         'The link kept its '+rate(c)+' capacity. '+(left===1?'The last sender’s rate rose.':'Each remaining sender’s rate rose.'),
         'Compare the capacity of the link with the rate per sender.'),
         retry:'One sender finished. Did the '+rate(c)+' link change, or did the number of senders change?'});
   },
   advanced(i){
     const {n,slow,others,c}=sensorLink(i);
     return record('A '+rate(c)+' link has '+n+' senders in total. One of them is a sensor that needs only '+rate(slow)+'. It gets all it needs. '+
       (n===2?'The only other sender uses the rest.':'The other senders share the rest equally and use all of it.')+' Ignore overhead.',
       num(n===2?'What rate does the other sender get?':'What rate does each other sender get?',others,'Mb/s',
         n===2?'Subtract the sensor’s rate. All remaining capacity goes to one sender.':'Subtract the sensor’s rate, then divide the rest among '+(n-1)+' senders.',
         'The sensor cannot fill an equal share.'),
       pick(i,'Why does equal division across all senders fail here?','One sender has too little data to use its share.',
         'Each sender has a separate link.','The link has less capacity after a sender joins.',
         'Offered traffic can limit throughput. Priority policies can also change allocation.','Compare the sensor’s demand with an equal allocation.'));
   }
 });

 // An observation album. Dates describe only the fictional specimen shown.
 const album=[
   ['Day 1','Branch L7','Attached','No roots visible in the frame'],
   ['Day 32','Branch L7','Attached','Roots visible on the tagged stem'],
   ['Day 60','Branch L7','Separated','Roots visible on the same tag record'],
   ['Later photo','Unmarked tree','Unknown','Fruit visible, date missing']
 ];
 lesson({
   id:'M16',city:'U05-P04-C05-T01',title:'Roots before the cut',subject:'Botany',
   goal:'Use identity and dates to decide what an orchard album documents.',
   prediction:pick(1,'Which event can the tagged album place in time?','Roots visible before separation','First fruit after separation','Neither event',
     'The tagged branch appears with roots while still attached. The fruit photograph lacks an identity.','Look for a tag, a date and a visible junction.'),
   reason:pick(0,'Which evidence would you trust to match photos?','A dated tag and the same branch junction','Similar leaf color','Adjacent frames in an edit',
     'The tag links observations across dates.','Could two nearby trees look alike?'),
   controls:[control('record','Album entry',album.map(r=>r[0])),control('tag','Identity in this image',['None','Branch L7','Unmarked tree']),
     control('conclusion','Supported finding',['Choose','Roots before separation','Fruit date known'])],
   trials:[trial('Identify the attached branch with roots on day 32.',{record:1,tag:1}),
     trial('Identify the separated specimen on day 60.',{record:2,tag:1}),
     trial('Check the identity in the later photo and select the supported finding.',{record:3,tag:2,conclusion:1})],
   experiment(v){
     const record=idx(v?.record,4),tag=idx(v?.tag,3),conclusion=idx(v?.conclusion,3);
     const [date,identity,state,observation]=album[record],matched=tag===(record===3?2:1);
     return panel('One fictional album. Visible roots tell us they were present by that date. An edit can skip days or switch plants.',
       [['Photo',date],['Tag',identity],['Junction',state],['Observation',observation]],
       !matched?'Match the identity to this image. An unmarked tree needs its own label.':
         conclusion===2?'Find a dated fruit photo bearing the original tag. Is there one?':'Compare the tagged records before choosing a finding.',
       matched&&conclusion===1,{record,tag,conclusion,date,identity,state,observation});
   },
   guide:[pick(0,'Which image supports air layering?','Day 32, with roots and an attached stem','Day 60 by itself','The unmarked fruit photo',
     'Air layering involves roots developing on a stem still connected to the parent.','Inspect the stem junction as well as the roots.'),
     pick(1,'What is missing from a claim about time to first fruit?','A dated history of the same tagged plant','A larger fruit image','A longer video transition',
       'The album cannot connect the fruit to L7 or establish the date of first fruit.','Check the identity and time of the event.')],
   transfer(i){
     const start=1+i,last=start+31+i%9,attached=i%2===1;
     return record('Another album tracks one tagged stem. Day '+start+' shows '+(attached?'a rootless stem attached to its parent':'a newly detached, rootless cutting')+
       '. Day '+last+' shows roots on that stem'+(attached?' while still attached. It separates later.':' after separation.'),
       pick(i,'Which event came first on this stem?',attached?'Root development':'Separation from the parent',
         attached?'Separation from the parent':'Root development','Both occurred together',
         attached?'Visible roots while connected put root development first.':'The stem was rootless at separation. The roots appeared afterward.',
         'Check the connection to the parent when roots were first documented.'),
       num('How many days separate the two observations?',last-start,'days','Subtract the first date from the second. The photos only bound the timing.','Count elapsed days, excluding the start day.'),
       pick(i,'What can the photos tell us about the first root?','It appeared sometime between these checks, by the second date.',
         'It first grew on the exact day of the second photo.','It grew at the same age as every other stem.',
         'The observations leave the intervening days unseen.','A first recorded sighting can be later than the event.'));
   },
   advanced(i){
     const first=20+i,last=first+2+i%11,known=i%2===1;
     const id='R'+(10+i);
     return record('A nursery record follows '+id+'. Day '+first+' confirms no fruit has formed yet. A fruit is visible on day '+last+' in a photo '+(known?'with the same verified label.':'without a readable label. Other similar trees are nearby.'),
       num('How many days lie between the checks, regardless of identity?',last-first,'days',
         'The observation gap is '+(last-first)+' days. Dating an event also requires a verified identity.','Subtract the early date from the later one.'),
       pick(i,'Can these records bound when the first fruit appeared on '+id+'?',
         known?'Yes, after the first check and by the second.':'No, the later tree could be different.',
         known?'No, the two tags disagree.':'Yes, both trees look alike.','Yes, exactly on the second date.',
         known?'The identity is verified but the interval was unobserved.':'A later date alone cannot link two trees.',
         'Check whether both observations refer to one plant.'),
       pick(i,'What would narrow the uncertainty directly?','More frequent dated observations with a verified plant ID.',
         'More frames of the same undated tree.','Using a different tree as a time stamp.',
         'More observations of one verified subject can narrow a time window.','Preserve both identity and timing.'));
   }
 });

 // Optical energy units are invented for this comparison. The wavelength,
 // source, alignment and detector remain fixed across every trial.
 const monitors=['Entry','After relay','Sensor'];
 lesson({
   id:'M17',city:'U02-P04-C02-T02',title:'Where did the image go?',subject:'Physics',
   goal:'Locate lost extreme ultraviolet light with three measurements on the same path.',
   prediction:pick(1,'In vacuum, which relay do you expect to deliver detectable EUV?','Purpose-built EUV mirrors','The existing glass lens','Both equally',
     'The old lens absorbs EUV. Special multilayer mirrors reflect part of it.','Inspect the signal immediately beyond each relay.'),
   reason:pick(2,'Which comparison isolates the optics?','Same source and vacuum, different relay','New source and new medium','Change the detector and relay together',
     'A controlled comparison changes one property.','Keep the wavelength and everything outside the relay fixed.'),
   controls:[control('path','Optical path',['Existing lens','EUV mirrors']),control('medium','Final path',['Vacuum','Air']),control('monitor','Monitor',monitors)],
   trials:[trial('Check the old lens in vacuum just after the relay.',{path:0,medium:0,monitor:1}),
     trial('Switch only the relay to EUV mirrors.',{path:1,medium:0,monitor:1}),
     trial('Read the sensor with mirrors in vacuum.',{path:1,medium:0,monitor:2}),
     trial('Keep the mirrors. Put air in the final path and read the sensor.',{path:1,medium:1,monitor:2})],
   experiment(v){
     const path=idx(v?.path,2),medium=idx(v?.medium,2),monitor=idx(v?.monitor,3),after=path?50:1;
     const levels=[100,after,after*(medium ? .04 : 1)],threshold=10,detected=levels[2]>=threshold;
     return panel('Violet marks invisible EUV in false color. Source and wavelength stay fixed. Model signal units are illustrative. The sensor registers at 10 units or more.',
       [['Monitor',monitors[monitor]],['Signal here',levels[monitor]+' units'],['Detector threshold','10 units'],['At sensor',detected?'Detected':'Below threshold']],
       monitor===2?'Compare the final reading against the monitor behind the relay.':'Follow the light to the next monitor.',
       monitor===2,{path,medium,monitor,levels:levels.slice(),threshold,detected},monitors.slice(),[{name:'EUV signal',data:levels}],'model units',[0,100]);
   },
   guide:[pick(0,'Where did the lens trial first lose most of its signal?','Across the relay','Before the source','At the sensor alone',
       'The entry monitor reads 100 and the monitor after the lens reads 1.','Find the first large difference between neighboring monitors.'),
     pick(2,'What changes when air enters the final path?','Air absorbs EUV after the mirrors.','The mirrors stop receiving light.','The sensor threshold changes.',
       'The relay reading stays at 50. Downstream air reduces the signal before it reaches the detector.','Which monitor still reads the same?')],
   transfer(i){
     const level=50+i,keep=[4,25,10,5][i%4],threshold=10+i%5,reading=level*keep/100;
     return record('A second EUV relay uses multilayer mirrors. Its exit monitor reads '+level+' model units. The final air path passes '+keep+'% of that signal. The sensor registers at '+threshold+' units or more.',
       num('How much reaches the sensor?',reading,'model units','Multiply the exit reading by '+keep+' / 100.','Use the fraction transmitted.'),
       pick(i,'What will the sensor report?',reading>=threshold?'Detected':'Below threshold',reading>=threshold?'Below threshold':'Detected','The source must be off',
         'Compare '+round(reading)+' with the detector limit of '+threshold+'. A weak signal can exist below that limit.','At the threshold counts as detected.'),
       pick(i,'Which comparison tests absorption by air?','Keep the relay and source fixed. Evacuate the final path.',
         'Change the source and relay together.','Increase the threshold without changing the air.',
         'The final path is the only changed part. The entry and relay monitors check that assumption.','Change one property downstream of the exit monitor.'));
   },
   advanced(i){
     const stages=['the resist has just received the light pattern','development has opened windows in the resist','etching has transferred the pattern to the layer underneath'];
     const step=i%3,names=['Exposure','Development','Pattern transfer'],power=15+i,second=power-3-i%7;
     return record('A teaching model shows two sensor readings of '+power+' and '+second+' units. Detection requires at least '+(i%2?power:second)+' units. In a separate wafer view, '+stages[step]+'.',
       num('How many readings register a signal?',i%2?1:2,'readings','A reading at the limit counts. Compare each reading with that limit.','Include the boundary.'),
       pick(i,'Which stage does the wafer view document?',names[step],names[(step+1)%3],names[(step+2)%3],
         'Exposure changes the light-sensitive coating. Development opens selected regions. Etching transfers the pattern into another layer.',
         'Which material has changed, and are openings visible?'),
       pick(i,'Can the detector reading alone prove that the printed lines are separate?','No. Inspect the spatial pattern on the wafer.',
         'Yes. Any signal above threshold resolves every feature.','Yes. A vacuum guarantees perfect resolution.',
         'The sensor here measures total signal. A resolved pattern requires spatial information.','Imagine two different images with equal total light.'));
   }
 });

 // Tooth numbers increase in the order that output teeth reach the mesh.
 // Negative angular velocity indicates opposite rotation of external gears.
 const gears=[36,37,39,35];
 function orbitSize(d,n){
   let tooth=0,k=0;
   do{tooth=(tooth+d)%n;k++}while(tooth!==0);
   return k;
 }
 lesson({
   id:'M18',city:'U10-P01-C04-T01',title:'The repeating mark',subject:'Engineering',
   goal:'Trace one driver tooth and find an output that meets both contact and speed requirements.',
   prediction:pick(2,'The marked tooth on an 18-tooth driver meets partner 1, then 19 on a 36-tooth output. Who is next?',
     'Partner 1','Partner 20','Partner 36','A full input turn advances 18 output positions. Two such moves cover 36.','Wrap the count back to 1 after 36.'),
   reason:pick(1,'What determines when the mark returns?','How the step size fits the output tooth count','The paint color','Only whether the output count is odd',
     'A shared factor can create a short cycle, even on an odd gear.','Compare the step with one full trip around the output.'),
   controls:[control('gear','Output teeth',gears),control('turn','Complete driver turns',count(40),true)],
   trials:[trial('Make two turns with 36 output teeth.',{gear:0,turn:2}),trial('Complete a cycle with 37 teeth.',{gear:1,turn:37}),
     trial('Test 39 teeth at turn 13.',{gear:2,turn:13}),trial('Complete a cycle with 35 teeth.',{gear:3,turn:35})],
   experiment(v){
     const n=gears[idx(v?.gear,4)],d=18,turn=idx(v?.turn,40),ticks=count(turn+1),contacts=ticks.map(t=>1+t*d%n);
     const partner=contacts.at(-1),visited=new Set(contacts).size,cycle=orbitSize(d,n),speed=d/n;
     return panel('Ideal external gears with the same tooth spacing. Sample one marked tooth after every complete driver turn. Count the initial contact. Contact coverage alone cannot predict wear.',
       [['Partner now',String(partner)],['Distinct partners',visited+' of '+n],['First return',turn>=cycle?cycle+' turns':'Not seen yet'],
         ['Output speed',round(100*speed,2)+'% of input, opposite direction'],['Center distance',(d+n)/2+' module units']],
       turn>=cycle?'Compare coverage with the speed requirement. Try another gear.':'Advance until partner 1 returns.',
       turn>=cycle,{driver:d,output:n,turn,partner,visited,speed,center:(d+n)/2,outputTurns:-turn*speed},
       ticks.map(String),[{name:'Output contact',data:contacts}],'tooth ID',[0,39],true);
   },
   guide:[num('How many partners does the 18-tooth driver reach on the 39-tooth output?',13,'partners',
       'The step and the output share a factor of 3. The mark returns after 39 ÷ 3 turns.','Watch the distinct count at the first return.'),
     pick(1,'What do 35 and 39 teeth show together?','Sharing a factor can prevent full coverage.','Any odd count guarantees full coverage.','Only prime counts allow full coverage.',
       'Divide the output count by the greatest common divisor of both counts. It is 1 for 18 and 35, but 3 for 18 and 39. Only 35 reaches every tooth here.',
       'Look for a common divisor with the driver.')],
   transfer(i){
     const d=18+i%29,m=i%2?3:2,delta=i%4<2?1:-1,n=m*d+delta,speed=100*d/n;
     const options=i?[m*d,(m-1)*d+delta,n,(m+1)*d]:gears.slice();
     const baseline=i?Math.floor(speed):48,ceiling=i?Math.ceil(speed):50;
     const shift=i%options.length,ordered=options.slice(shift).concat(options.slice(0,shift));
     return record('A '+d+'-tooth driver needs full contact coverage and output speed from '+baseline+'% to '+ceiling+'% of input, inclusive. Available outputs have '+ordered.join(', ')+' teeth. Use ideal gears.',
       num('Which output meets both constraints?',n,'teeth','The '+n+'-tooth gear shares no factor above one with '+d+'. Its speed is '+round(speed,3)+'%.','Test coverage and speed separately for each option.'),
       num('What is its speed magnitude as a percentage of input? Round to two decimals.',speed,'%','Multiply '+d+' / '+n+' by 100.','Compare the driver tooth count with the output count.',.00501),
       pick(i,'Why is the best speed match alone insufficient?','Shared factors can limit which teeth meet.','All slow gears have full coverage.','Only a prime output can work.',
         'For D driver teeth and N output teeth, the number of partners is N divided by the greatest common divisor of D and N.','Check what happens when the step divides the output count.'));
   },
   advanced(i){
     const d=17+i%17,n=34+i,m=1+i%3,partners=orbitSize(d,n);
     return record('Two external gears have '+d+' and '+n+' teeth. The first drives the second. Each pitch diameter equals its tooth count times a common module of '+m+' mm.',
       num('How many output partners can one input tooth meet?',partners,'partners','The first repeat occurs after '+partners+' complete turns.','Advance by the driver count and wrap around the output.'),
       num('What center distance keeps the pitch circles tangent?',m*(d+n)/2,'mm','Add both pitch radii. Each is half its pitch diameter.','Use radii when locating shaft centers.'),
       pick(i,'What still cannot be concluded from this contact count?','How fast a real tooth will wear','The number of distinct partners','Whether the same partner returns',
         'Load, materials and lubrication also affect wear.','The model records contacts and geometry only.'));
   }
 });
 // Uniform stellar disk with radius 1. For partial overlap, add the
 // circular segments bounded by the common chord. Never divide by d=0.
 function obscured(r,d){
   if(d>=1+r)return 0;
   if(d<=1-r)return r*r;
   const u=(d*d+1-r*r)/(2*d),z=(d-u)/r;
   const segment=x=>Math.acos(x)-x*Math.sqrt(Math.max(0,1-x*x));
   return (segment(u)+r*r*segment(z))/Math.PI;
 }
 const stages=['Approach','Closest','Departure'];
 const transitPaths=['Miss','Grazing','Centered'],offsets=[1.2,1,0];
 lesson({
   id:'M09',city:'U09-P01-C06-T01',title:'The invisible orbit',subject:'Astronomy',
   goal:'Test when an orbit produces a visible dip from a particular direction.',
   prediction:pick(1,'A planet just grazes the star. How will its deepest dip compare with a central crossing?',
     'Shallower','Equal','Deeper','Only part of the silhouette covers the bright disk.','Compare the overlapping areas.'),
   reason:pick(0,'What feature of the view would you measure?','How much of the star the planet covers','The number of labels','The size of the plot window',
     'At uniform brightness, blocked area sets the dip.','Look along the observer’s line of sight.'),
   controls:[control('sight','Projected path',transitPaths),control('phase','Position',stages)],
   trials:[trial('At the closest point, try a path that misses.',{sight:0,phase:1}),
     trial('Check the centered crossing at the same position.',{sight:2,phase:1}),
     trial('Try a grazing pass at the closest point.',{sight:1,phase:1})],
   experiment(v){
     const sight=idx(v?.sight,3),phase=idx(v?.phase,3),y=offsets[sight],r=.1,x=[-1.25,0,1.25];
     const blocked=x.map(a=>100*obscured(r,Math.hypot(a,y))),flux=blocked.map(d=>100-d);
     // At the closest point x is zero, so each offset is the center separation.
     const minima=offsets.map(d=>round(100-100*obscured(r,d),4));
     const compare=['A miss blocks no light. Compare Grazing with Centered.',
       'A graze covers less of the star, so the dip is shallower.',
       'The full disk blocks light. A graze blocks less.'];
     return panel('A dark planet spans one tenth of a uniformly bright star’s diameter. Only the projected path changes. The three positions are snapshots.',
       [['Projected path',transitPaths[sight]],['Position',stages[phase]],['Light remaining',round(flux[phase],4)+'%'],['Light blocked',round(blocked[phase],4)+'%']],
       phase===1?compare[sight]:'Move to Closest to see the minimum light on this path.',
       phase===1,{sight,phase,x:x[phase],y,r,blocked:blocked[phase],minima},stages.slice(),[{name:'Light remaining',data:flux}],'%',[99,100]);
   },
   guide:[num('What percentage of light is blocked at the center?',1,'%',
       'A diameter ratio of one tenth gives an area ratio of one hundredth.','Compare the centered light reading with 100%.'),
     pick(1,'The same planet gives no dip from another direction. Why?','Its silhouette misses the star.','Its diameter must have changed.','It stopped orbiting.',
       'An orbit can project entirely outside the stellar disk.','Change only the sightline.')],
   transfer(i){
     const duration=24+4*i,hours=duration*[1,2,3][i%3]/4;
     return record('An observatory watches continuously for '+hours+' hours of a candidate’s '+duration+'-hour orbit. It sees no dip. A full crossing would be detectable if observed.',
       num('How much of one orbital period did the team cover?',100*hours/duration,'%',
         'Compare observing time with the full orbital period and multiply by 100.','The denominator is one complete orbit.'),
       pick(i,'Which pair of explanations is still possible?','A path that misses, or a crossing outside the observing window.',
         'The planet must be absent, or the star must be dark.','All crossings are invisible, or every orbit must cross.',
         'Geometry and timing are separate requirements. A short observation tests only part of the orbit.','Consider both position and observing time.'),
       pick(i,'How could the team test the missed-time explanation?','Observe continuously through an entire predicted orbit.',
         'Replay the same data more slowly.','Crop the same file to half its length.',
         'A longer window tests additional phases. Further orbital evidence can distinguish other explanations.','Find evidence from the missing hours.'));
   },
   advanced(i){
     const radius=100+i,r=5+i%8,d=radius+[0,r+1,-r-1][i%3];
     const full=d+r<=radius,miss=d>=radius+r;
     const states=['A partial crossing','A miss','A fully overlapping disk'];
     const right=miss?1:full?2:0;
     return record('Projected radii are '+radius+' for the star and '+r+' for a dark planet. Their closest center separation is '+d+' in the same units. The star is uniformly bright.',
       num('At what separation do the disks just touch externally?',radius+r,'length units',
         'At external contact the two radii fit end to end.','Draw the line between centers.'),
       pick(i,'What happens at closest approach?',states[right],states[(right+1)%3],states[(right+2)%3],
         'Compare '+d+' to the radius difference '+(radius-r)+' and sum '+(radius+r)+'. Partial overlap lies between.',
         'Check both outside contact and complete containment.'));
   }
 });
 const sizes=[.1,.2,.3,.4];
 lesson({
   id:'M01',city:'U01-P04-C02-T03',title:'Twice the width',subject:'Mathematics',
   goal:'Connect a circular silhouette’s diameter to the fraction of starlight it blocks.',
   prediction:pick(0,'An opaque planet doubles in diameter while wholly in front of the star. What happens to blocked light?',
     'It quadruples.','It doubles.','It stays the same.','A circle grows in two dimensions.','Trace both the width and height.'),
   reason:pick(1,'Which measurement sets the dip for a uniform star?','Covered area','Circumference alone','Orbital direction',
     'Equal patches of the star emit equal amounts of light.','Count covered patches.'),
   controls:[control('diameter','Planet diameter in star diameters',sizes),control('pin','Compare',['First disk','Overlay both'])],
   trials:[trial('Use the first disk at 0.1.',{diameter:0,pin:0}),trial('Overlay the 0.2 disk and the original.',{diameter:1,pin:1})],
   experiment(v){
     const diameter=sizes[idx(v?.diameter,4)],pin=idx(v?.pin,2),blocked=round(100*obscured(diameter,0));
     return panel('Both silhouettes are centered on a uniformly bright star. Each disk is opaque. The first blocked 1% of the light.',
       [['Diameter compared with first',round(diameter/.1)+'×'],['Blocked light',blocked+'%'],['Light remaining',(100-blocked)+'%']],
       pin?'Compare width and covered area.':'Double the diameter and overlay the outlines.',
       !!pin&&diameter>.1,{diameter,pin,blocked},['First','Selected'],[{name:'Blocked light',data:[1,blocked]}],'%',[0,16],true);
   },
   guide:[num('At 0.2 of the star’s diameter, what percentage of light is blocked?',4,'%',
     'The same scale applies to both radii. Squaring 0.2 gives 0.04 of the star’s area.','Find the part missing from the full 100%.'),
     pick(1,'Why does twice the width cover four times the area?','Radius doubles and area uses radius squared.',
       'Only the diameter matters linearly.','Each patch becomes twice as bright.',
       'In πr², replacing r with 2r multiplies area by four.','Compare two copies of each dimension.')],
   transfer(i){
     const d=8*(i+1),ratio=[.5,.75,.25][i%3],next=d*ratio;
     return record('A clear circular telescope aperture narrows from '+d+' mm to '+next+' mm in diameter. Assume uniform illumination.',
       num('What fraction of the original collecting area remains? Use a decimal.',ratio*ratio,'fraction',
         'The new diameter is '+ratio+' of the old. Square that ratio to compare areas.','Use a ratio between zero and one. Apply it to both dimensions.'),
       pick(i,'What lets the star model predict this change?','Both comparisons use the area of a circle.',
         'Light always changes in proportion to diameter.','A narrower aperture increases collecting area.',
         'Uniform light makes each unit of clear area equally important here.','Compare the shapes of the two openings.'));
   },
   advanced(i){
     const d=10*(i+1),ratio=[.1,.2,.3,.4,.5][i%5],inner=Math.round(d*ratio);
     return record('An opaque central mask '+inner+' mm across covers part of a clear circular aperture '+d+' mm across. Both numbers are diameters. The light is uniform.',
       num('What percentage of the original area stays clear?',round(100*(1-ratio*ratio)),'%',
         'Subtract the mask’s percentage of area from 100%.','Square the inner-to-outer diameter ratio first.'),
       pick(i,'Which construction represents the clear region?','Subtract the smaller disk’s area from the larger one.',
         'Draw a new disk using the difference of diameters.','Subtract one circumference from the other.',
         'The opening is a ring. Subtracting diameters before squaring would describe another shape.','Identify which patches remain open.'));
   }
 });

 // The second transit study supplies the 96% light level. These discrete
 // samples are a programming exercise, not a fit to a physical orbit.
 const readings=[100,96,96,100,96,100,96,96,96,100],limits=[98,96,100];
 function trace(a,limit,prior=false){
   const lows=[],starts=[];
   for(const [i,v] of a.entries()){
     const dim=v<limit;
     if(dim)lows.push(i+1);
     if(dim&&!prior)starts.push(i+1);
     prior=dim;
   }
   return {lows,starts,prior};
 }
 function packet(i){
   const limit=96+i%4;
   const middle=count(7).map(j=>(i>>j)&1?limit-(j%3+1):j%2?limit:100);
   return {limit,middle};
 }
 lesson({
   id:'M06',city:'U06-P01-C02-T03',title:'Six readings, two crossings',subject:'Computer Science',
   goal:'Trace a Python loop that distinguishes low readings from the starts of low runs.',
   prediction:pick(0,'For [100, 96, 96, 100, 96, 100, 96, 96, 96, 100], which positions begin dips below 98%? Start numbering at one.',
     '2, 5 and 7','2, 3, 5, 7, 8 and 9','3, 5 and 9','Only the first low reading in each group begins a run.','Compare neighbors.'),
   reason:pick(0,'What does the loop need to remember?','Whether the previous reading was dim','Only the first reading','Only the total number of samples',
     'A new run starts when a dim reading follows a non-dim reading.','Which observation distinguishes a new dip from a continuing one?'),
   controls:[control('step','Samples processed',count(11),true),control('threshold','Dim below (%)',limits),
     control('rule','Count',['Every dim sample','Starts only'])],
   trials:[trial('Process all 10 readings. Count each sample below 98%.',{step:10,threshold:0,rule:0}),
     trial('Keep all 10 readings and switch to starts only at 98%.',{step:10,threshold:0,rule:1})],
   experiment(v){
     const step=idx(v?.step,11),threshold=limits[idx(v?.threshold,3)],rule=idx(v?.rule,2);
     const samples=readings.slice(0,step),{lows,starts,prior}=trace(samples,threshold);
     const matches=rule?starts:lows;
     return panel('Python trace. Start with was_dim = False. For each reading set dim = reading < '+threshold+'. Count a start if dim and not was_dim. Then set was_dim = dim. A dip alone cannot identify its cause.',
       [['Current reading',step?readings[step-1]+'%':'Waiting'],['was_dim after step',prior?'True':'False'],
         ['Counted positions',matches.join(', ')||'None'],['Counter',String(matches.length)]],
       step===10?'Change the counting rule. What happens when a reading equals the threshold?':'Advance one step. Compare this flag with the one before it.',
       step===10&&rule===1,{step,threshold,rule,prior,starts,lows,readings:readings.slice()},count(10).map(n=>String(n+1)),[{name:'Light',data:samples}],'%',[96,100]);
   },
   guide:[num('With all ten readings and a 98% threshold, how many runs begin?',3,'runs',
     'Starts occur at positions 2, 5 and 7. Six individual readings are below 98%.','Ignore the second and later low readings in a row.'),
     pick(1,'What happens to 96% if the rule is strictly below 96%?','It is outside the dim group.','It starts a dip.','It ends the loop.',
       'The < operator excludes equality.','Compare < with ≤.')],
   transfer(i){
     const {limit,middle}=packet(i),threshold=i?limit:98;
     const a=i?[threshold-1,...middle,100,threshold-2]:[96,96,100,96,98,96,96,100];
     const visible=trace(a,threshold).starts.length;
     return record('A file opens on a dim sample. The previous sample is unknown. Light readings in percent are ['+a.join(', ')+']. Dim means below '+threshold+'%.',
       num('How many visible dim runs include the initial partial run?',visible,'runs','Count the first group and each later start.','Treat the beginning as one visible group.'),
       num('How many bright-to-dim transitions are actually observed?',visible-1,'transitions',
         'The first low has no observed predecessor. Count later starts only.','Require two adjacent measurements in the file.'),
       pick(i,'Why keep the first group separate?','Its starting transition may predate the file.',
         'A low value in the first position is impossible.','Only the final sample can start a dip.',
         'An unknown previous state leaves the first onset uncertain.','Distinguish the start of recording from the start of an event.'));
   },
   advanced(i){
     const {limit,middle}=packet(i),a=[100,...middle.slice(0,3),limit-2],b=[i%2?limit:limit-1,...middle.slice(3),100];
     const full=trace([...a,...b],limit).starts.length,separate=trace(a,limit).starts.length+trace(b,limit).starts.length;
     return record('Two consecutive blocks have no gap. Light percentages are ['+a.join(', ')+'] then ['+b.join(', ')+']. Start bright and count new runs strictly below '+limit+'%.',
       num('How many runs does one continuous loop count?',full,'runs','Keep the final flag of block one when processing block two.','Read the two lists as one sequence.'),
       num('How many would two loops count if each started bright?',separate,'runs','A reset counts the first low of a new block even if a run continues.','Check the boundary values.'),
       pick(i,'Which update preserves the result when splitting any log?','Pass the last dim flag to the next block.',
         'Assume that every block begins bright.','Drop the first sample of every new block.',
         'One Boolean carries the state needed at a boundary. Neither a reset nor deletion is generally safe.','What does the test use from the previous reading?'));
   }
 });
})(typeof window==='undefined'?globalThis:window);
