/* Evidence, order and comparison. The examples are fictional.
   Grounding for the model assumptions and review:
   https://www.nps.gov/articles/geologic-principles-cross-cutting-relationships.htm
   https://search.bwh.harvard.edu/new/pubs/TripleConjunctionNordfangWolfeAPP2014.pdf
   https://www.itl.nist.gov/div898/handbook/pri/section3/pri332.htm
   https://web.pdx.edu/~newsomj/uvclass/ho_counterbalancing.pdf */
(function(w){
 'use strict';
 const registry=w.FieldLessons=w.FieldLessons||{};
 const index=(n,size)=>Number.isInteger(n)&&n>=0&&n<size?n:0;
 const bank=i=>Number.isSafeInteger(i)&&i>0?1+(i-1)%99:0;
 const ctrl=(id,label,options)=>({id,label,options,initial:0});
 const visit=(label,values)=>({label,values});
 const num=(ask,n,unit,why,clue)=>({ask,number:n,unit,numericTolerance:.001,why,clue});
 function choice(i,ask,right,b,c,why,clue){
   const answer=(i+Math.floor(i/3)+ask.length)%3,options=i%2?[c,b]:[b,c];
   options.splice(answer,0,right);return {ask,options,answer,why,clue};
 }
 const exercise=(scene,...questions)=>({scene,questions});
 const mean=a=>a.reduce((sum,x)=>sum+x,0)/a.length;
 function register(m){
   registry[m.id]={...m,transfer:n=>m.transfer(bank(n)),advanced:n=>m.advanced(bank(n))};
 }

 // Interpret the displacement visible here. No age or earlier motion on
 // the same fault is inferred from the illustrated slip.
 const views=['Present','Restore slip','Remove intrusion','Before tilting'];
 const rocks=['sandstone','siltstone','shale','limestone','conglomerate'];
 const faults=['Cedar','Mesa','Owl','Juniper','Willow','Birch','Slate','Copper','West','Aspen'];
 const sites=['Canyon','Cliff','Quarry','Valley','Point','Ridge','Cut','Gate','Bluff','Creek'];
 function site(i){return faults[Math.floor(i/10)]+' '+sites[i%10]}
 register({
   id:'M11',city:'U11-P01-C03-T02',title:'The crack beneath the ridge',subject:'Earth Science',
   goal:'Read the order of geological events from an intrusion and the slip that displaced it.',
   prediction:choice(0,'A dark band cuts the beds and a fault offsets that band. Which came last?',
     'The slip that moved the band','Deposition of the beds','The intrusion',
     'The displaced band was present when this slip occurred.','Trace matching edges across the break.'),
   reason:choice(1,'What evidence would you check?','Which feature cuts or displaces another','The darkest color','The highest point in the frame',
     'The feature being displaced has to exist first.','Find a boundary that continues on the opposite wall.'),
   controls:[ctrl('stage','Canyon reconstruction',views.slice()),ctrl('order','Oldest to youngest',
     ['Choose','Layers → intrusion → slip','Intrusion → layers → slip','Layers → slip → intrusion'])],
   trials:[visit('Restore the offset and match the band edges.',{stage:1}),visit('Remove the intrusion. Trace the sedimentary beds.',{stage:2}),
     visit('Inspect the beds before tilting.',{stage:3}),visit('Return to the present. Choose the order supported by the contacts.',{stage:0,order:1})],
   experiment(v){
     const stage=index(v?.stage,4),order=index(v?.order,4);
     return {model:{stage,order},ready:order===1,night:.18,unit:'',series:[],labels:[],
       note:'Work backward through one idealized exposure. Use the slip that moved this band. Other episodes of fault motion could have occurred.',
       rows:[['View',views[stage]],['Sedimentary beds',stage===3?'Horizontal':'Tilted'],
         ['Intrusion',stage>1?'Absent':stage?'Continuous across the beds':'Offset at the fault'],
         ['Displacement',stage?'Undone':'Matching edges are separated']],
       task:order===1?'Explain which boundary each younger event cuts.':
         order===2?'Could the intrusion cut through beds that had yet to form?':'Compare the position of the two pieces of the dark band.'};
   },
   guide:[choice(0,'Why must these beds predate the intrusion?','The intrusion crosses their existing boundaries.',
       'They are paler than the band.','They are farther from the viewer.',
       'The new rock occupies a path through the older beds.','Look at what the band cuts.'),
     choice(2,'What does the restored offset establish?','The observed slip followed the intrusion.',
       'The fault has only moved once.','The slip occurred a known number of years ago.',
       'Restoring the two pieces joins an older band. The reconstruction shows relative order.','Choose an inference supported without a clock.')],
   transfer(i){
     const host=rocks[i%5],cover=rocks[(i+2)%5],position=[4,2,3][i%3];
     const contact=[
       'A dark intrusion cuts the host. A slip offsets the intrusion. The upper bed seals the break and is unbroken.',
       'The upper bed rests on the host. A dark intrusion cuts both beds. A slip offsets the intrusion.',
       'A dark intrusion cuts the host. The upper bed was laid across its eroded top. A slip offsets both the intrusion and the upper bed.'
     ][i%3];
     const right=['It covers the break without being displaced.','It is cut by the intrusion above the host.','It covers the intrusion and is displaced by the slip.'][i%3];
     return exercise('At '+site(i)+', an upright section has a '+host+' host and an upper '+cover+' bed. '+contact+
       ' Rank only host deposition, upper bed deposition, intrusion and this slip.',
       num('Where does deposition of the upper bed rank? Use 1 for oldest and 4 for youngest.',position,'position',
         'The upper bed is event '+position+' in the order established by these contacts.','Place the upper bed relative to the intrusion, then to the slip.'),
       choice(i,'Which observation supports that placement?',right,
         'The upper bed must be youngest because it is high.','The upper bed and intrusion have the same age because they touch.',
         'Crossing and sealing contacts constrain the sequence. Height alone cannot place a later intrusion or slip.',
         'Identify what crosses the upper bed and what it covers.'));
   },
   advanced(i){
     const relation=i%3;
     const note=['The fault and band do not meet in the exposure.','The slip offsets the band.','The intact band fills a crack across the already displaced beds and seals the fault.'][relation];
     return exercise('At '+site(i)+', a fault slip displaced a '+rocks[i%5]+' bed. An intrusion also cuts that bed. '+note+' Consider only these three events, with no ties.',
       num('How many different event orders fit the evidence?',relation===0?2:1,'orders',
         relation===0?'The bed formed first. Either later event could precede the other.':'The bed formed first. The contact fixes the order of the two younger events.',
         'After placing the bed first, try both orders for the remaining events.'),
       choice(i,'Which conclusion is warranted by these observations?',['The two younger events cannot be ordered here.','This slip followed the intrusion.','The intrusion followed this slip.'][relation],
         relation===1?'The intrusion came after this slip.':'This slip came after the intrusion.',
         'The bed formed after both events.',
         'A common host gives each event a lower bound in the sequence. A direct contact can add another constraint.',
         'Check whether the two younger features meet and which one interrupts the other.'));
   }
 });

 // No response time, clicks or participant data are collected. Both modes
 // use the same records. Changing layout moves the target without changing
 // the task or the supplied group medians.
 const searches=['Stripes only','Striped circle'];
 const medians=[[520,540],[620,860]];
 function display(search,n,layout){
   const target=((n===8?3:11)+5*search+3*layout)%n;
   const items=Array.from({length:n},(_,i)=>{
     const offset=(i-target+n)%n;
     if(!offset)return {shape:'circle',striped:true};
     const triangle=offset%2===1;
     return {shape:triangle?'triangle':'circle',striped:!!search&&triangle&&offset%4===1};
   });
   return {target,items};
 }
 register({
   id:'M13',city:'U13-P02-C03-T03',title:'Find the striped circle',subject:'Cognitive Science',
   goal:'Compare how the number of distractors affects a one-feature search and a combined search.',
   prediction:choice(1,'When more objects appear, which search might slow more?',
     'Stripes plus circle shape','Stripes alone','Both equally',
     'The supplied medians rise more when both features matter. Other displays can differ.','What else can share stripes with the target?'),
   reason:choice(0,'What would make a striped triangle a distractor?','It shares one feature with the target.','It contains both target features.','It has no visible pattern.',
     'When several shapes have stripes, shape also matters.','Compare the target with a striped triangle.'),
   controls:[ctrl('search','Search rule',searches.slice()),ctrl('size','Objects',['8','24']),ctrl('layout','Layout',['A','B']),
     ctrl('mode','Untimed view',['Inspect diagram','Read records'])],
   trials:[visit('Check stripes alone with eight objects.',{search:0,size:0}),visit('Compare stripes alone with 24 objects.',{search:0,size:1}),
     visit('Now check the striped circle with eight objects.',{search:1,size:0}),visit('Check the striped circle with 24 objects.',{search:1,size:1})],
   experiment(v){
     const search=index(v?.search,2),k=index(v?.size,2),size=[8,24][k],layout=index(v?.layout,2),mode=index(v?.mode,2);
     const {items,target}=display(search,size,layout);
     const stripes=items.flatMap((x,j)=>x.striped?[j+1]:[]);
     const rows=[['Task',searches[search]],['Objects',String(size)],['Group median',medians[search][k]+' ms'],['Group accuracy','95%']];
     if(mode){
       rows.push(['Stripes alone · 8 / 24','520 ms / 540 ms'],['Stripes and shape · 8 / 24','620 ms / 860 ms'],
         ['Striped positions',stripes.join(', ')],['Circle among stripes','Position '+(target+1)]);
     }else{
       rows.push(['Read left to right','Positions start at 1'],['Striped circles',String(target+1)],
         ['Striped triangles',stripes.filter(j=>j!==target+1).join(', ')||'None']);
     }
     return {model:{search,size,layout,mode,target,items},ready:true,night:.25,rows,labels:['8 items','24 items'],
       series:medians.map((a,i)=>({name:searches[i],data:a.slice()})),unit:'ms',bounds:[500,900],
       note:'Take your time. Both views use the same fictional group medians at 95% accuracy. Your speed is never recorded.',
       task:'Compare the increase in each median. A different layout can change real search performance.'};
   },
   guide:[num('By how much does the combined-search median rise between 8 and 24 objects?',240,'ms',
       'The combined search changes from 620 to 860 ms. Stripes alone change from 520 to 540 ms.','Compare both sizes within the same search.'),
     choice(1,'Why can stripes alone no longer identify the target?','Some triangles share the stripes.','All circles have stripes.','The target disappears in larger sets.',
       'The target must have both the required pattern and the required shape.','Find a distractor with one matching feature.')],
   transfer(i){
     const names=['a hollow square','a dotted disk','a striped star','a solid triangle'],target=names[i%4];
     const others=['filled squares','plain disks','plain stars','outline triangles'][i%4];
     const mixed=['hollow disks and filled squares','dotted squares and plain disks','striped triangles and plain stars','solid disks and outline triangles'][i%4];
     const first=410+i,last=first+10+5*(i%8);
     return exercise('Design a new display for '+target+'. A pilot of the single-feature version has medians of '+first+' and '+last+' ms for 8 and 24 objects at equal accuracy.',
       choice(i,'Which distractors make the target unique by its surface pattern alone?',others,mixed,'Copies of the target',
         'Keeping the shape constant leaves the target’s surface treatment as the distinguishing feature.','The target pattern must occur exactly once.'),
       num('What was the pilot’s increase in median search time?',last-first,'ms','Subtract the small-set median from the large-set median.','Compare the times in the same order as the set sizes.'),
       choice(i,'How could you test whether the combined search is more sensitive to set size?',
         'Compare both changes with matched layouts and check accuracy.',
         'Compare a small easy display with a large combined display only.','Measure a single trial and assume all participants respond alike.',
         'Change set size within each task and compare the changes. Check whether errors also shifted.','Both tasks need both set sizes.'));
   },
   advanced(i){
     const a=480+i,b=a+30+i%6*10,c=550+i,d=c+(i%2?20:100),acc=i%3===0?83:95;
     return exercise('At 8 then 24 items the fictional medians are '+a+' and '+b+' ms for stripes alone, '+c+' and '+d+' ms for stripes plus shape. Accuracy is 95% except the larger combined set at '+acc+'%.',
       num('How far apart are the two increases? Give an absolute difference.',Math.abs((b-a)-(d-c)),'ms',
         'The two changes are '+(b-a)+' and '+(d-c)+' ms. Compare their magnitudes.','First subtract within each task.'),
       choice(i,'Which interpretation fits these records?',acc<95?'The accuracy drop complicates a speed-only comparison.':'Recorded accuracy is matched. These medians describe this sample.',
         acc<95?'Accuracy was identical across all four settings.':'Every person must show the same timing pattern.',
         'The times establish how all future layouts will behave.',
         'Speed and accuracy both matter. Aggregate medians do not establish every individual’s experience.',
         'Compare the four accuracy values before interpreting timing.'));
   }
 });

 // Same four fictional participants in every condition. A participant's
 // second response within a matched block gains 20 ms from practice.
 const orderNames=['Blue first','Amber first','Counterbalanced'];
 function pairs(distance,order){
   return [340,355,365,380].map((base,i)=>{
     const firstBlue=order===0||order===2&&(i+distance)%2===0;
     const common=base+80*distance;
     return {observer:i+1,firstBlue,blue:common-[8,12,8,12][i]-(firstBlue?0:20),amber:common-(firstBlue?20:0)};
   });
 }
 register({
   id:'M14',city:'U14-P02-C01-T03',title:'The shortcut to a faster score',subject:'Scientific Research',
   goal:'Separate a color comparison from reach distance, participant differences and practice.',
   prediction:choice(1,'The blue button is closer and faster. Could the shorter reach help explain the result?',
     'Yes','No','Only if everyone responds at the same speed',
     'The first comparison changes two factors at once.','Trace the path from the starting mark.'),
   reason:choice(2,'Which evidence would isolate the color comparison?','Both colors at the same distance for each person','More trials of near blue against far amber','Blue for one group and amber for another, at different distances',
     'Within-person matched comparisons hold both reach distance and participant constant.','Change one feature at a time.'),
   controls:[ctrl('color','Inspect button',['Blue','Amber']),ctrl('distance','Reach',['Near','Far']),ctrl('order','Trial sequence',orderNames.slice())],
   trials:[visit('Check blue at the near mark with blue first.',{color:0,distance:0,order:0}),
     visit('Reverse the order at the same near mark.',{color:0,distance:0,order:1}),
     visit('Balance order. Inspect blue at the near mark.',{color:0,distance:0,order:2}),
     visit('Inspect amber at the same near mark.',{color:1,distance:0,order:2}),
     visit('Keep order balanced and check amber at the far mark.',{color:1,distance:1,order:2}),
     visit('Inspect blue at the same far mark.',{color:0,distance:1,order:2})],
   experiment(v){
     const color=index(v?.color,2),distance=index(v?.distance,2),order=index(v?.order,3),paired=pairs(distance,order);
     const blue=mean(paired.map(x=>x.blue)),amber=mean(paired.map(x=>x.amber)),selected=color?amber:blue;
     return {model:{color,distance,order,mean:selected,blue,amber,paired},ready:order===2,night:.45,
       note:'Four fictional observers each see both colors at each distance. In these records the second response in each pair is faster from practice. Balanced order splits the first position evenly.',
       task:'Compare blue and amber within each person, then compare their means at the same reach.',
       rows:[['Selected mean',selected+' ms'],['Mean by color','Blue '+blue+' ms · Amber '+amber+' ms'],
         ...paired.map(p=>['Observer '+p.observer+' · '+(p.firstBlue?'blue':'amber')+' first','Blue '+p.blue+' ms · Amber '+p.amber+' ms'])],
       labels:paired.map(p=>'P'+p.observer),series:[{name:'Blue',data:paired.map(p=>p.blue)},{name:'Amber',data:paired.map(p=>p.amber)}],
       unit:'ms',bounds:[300,480],pointsOnly:true};
   },
   guide:[num('With balanced order at the near mark, how many milliseconds lower is the mean blue time?',10,'ms',
       'The matched means are 340 ms for blue and 350 ms for amber. At the far mark both rise by 80 ms.',
       'Compare the two means at one reach with half the observers starting on each color.'),
     choice(1,'Why keep each person’s two observations paired?','Each person serves as their own comparison.','It doubles the number of independent people.',
       'It removes the need to control distance.',
       'Pairing accounts for each observer’s typical speed. Distance and order still need control.','The two readings share a participant.')],
   transfer(i){
     const first=360+i,second=first-10-i%17,blueLast=i%2===0;
     return exercise('At one reach, every participant sees '+(blueLast?'amber before blue':'blue before amber')+'. The group means are '+first+' ms first and '+second+' ms second. The second trial follows practice.',
       num('What is the observed time saving for the second position?',first-second,'ms','Subtract the second mean from the first. This gap combines order and color.','Use the positions in the sequence.'),
       choice(i,'What else could explain the apparent advantage of '+(blueLast?'blue':'amber')+'?',
         'Practice improves the second response.','The reach differed between the two trials.','The means prove that only color matters.',
         'Every person saw the same color second. Its observed advantage can include practice.','Which condition occurred later for everyone?'),
       choice(i,'Which redesign separates the two influences?',
         'Keep reach fixed and balance which color appears first.','Always present the faster color second.','Give the second color a shorter reach.',
         'Both colors must appear in each order position at the same distance.','Give each color the same opportunity to benefit from practice.'));
   },
   advanced(i){
     const center=10+i%12,practice=2+Math.floor(i/12),first=center-practice,second=center+practice;
     return exercise('Two equally sized groups use the same reach. Each observer contributes an amber-minus-blue paired time difference. Blue-first pairs average '+first+' ms and amber-first pairs average '+second+' ms.',
       num('What is the balanced mean difference?',center,'ms','Equal group sizes give the order groups equal weight.','Average the two paired-difference means.'),
       choice(i,'What does the contrast between order groups suggest?',
         'The measured difference can depend on trial order.','One color must be faster for every observer.',
         'Each button press counts as an independent person.',
         'Report both order groups. Balance can offset an additive practice benefit but cannot rule out carryover.',
         'Compare the paired differences before pooling them.'));
   }
 });
})(typeof window==='undefined'?globalThis:window);
