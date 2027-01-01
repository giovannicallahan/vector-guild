/* Opening questions are ungraded. Keep their revision on the prediction
   event so a past learner's words and the independent case keys never move.
   A prompt must address a different decision from its scored transfer. */
(function(w){
 'use strict';
 const opening={
  'U01-P07':{reason:['A map doubles its drawing scale. What should happen to a 3 m move?','It still covers 3 m.','The trip becomes 6 m.','The direction reverses.','A drawing can stretch while the displacement in meters stays fixed.']},
  'U02-P01':{reason:['The cart covers the same track in half the time. How does its mean speed change?','It doubles.','It halves.','It stays the same.','Each second now covers twice as much of the same track.']},
  'U02-P04':{reason:['A ray strikes a flat mirror straight on. Where will it go?','Back along its incoming path.','Along the mirror surface.','Through the mirror without turning.','The mirror reverses the motion perpendicular to its surface. Here there is no sideways motion.']},
  'U03-P02':{reason:['Two carbon atoms share a double bond. How many pairs of electrons do they share in that bond?','Two pairs.','One pair.','Four pairs.','A double bond represents two shared pairs of electrons. A single bond represents one.']},
  'U03-P05':{reason:['In a classical ideal gas, double the mass of each molecule but keep the same speed. How does each molecule’s kinetic energy change?','It doubles.','It halves.','It stays fixed.','At fixed speed, kinetic energy is proportional to mass. At thermal equilibrium, heavier molecules have a lower root mean square speed.']},
  'U04-P05':{reason:['Walk around to face the subject’s back. Where does a mark on the left shoulder appear now?','On your left.','On your right.','On the spine.','From behind, the two of you face the same way. The mark stays attached to the shoulder as you move.']},
  'U05-P02':{reason:['The leaf takes in 2 units an hour. Which change would stop its store from shrinking?','Reduce losses to 2 units an hour.','Raise losses to 3 units an hour.','Cut intake to 1 while losses stay at 3.','A steady store needs inflow to match outflow. If it loses more than it takes in, the supply shrinks.']},
  'U05-P05':{reason:['Both probes read 19 °C together in the shade. Only the open site later reads 24 °C. Which result would strengthen the comparison?','The difference persists after swapping probes.','The difference follows one probe to either site.','Both probes stop recording.','Swapping instruments tests whether a reading follows the site or a particular sensor.']},
  'U06-P02':{reason:['Start with int n = 4 and run n++ once. Which number prints if you print n afterward?','5','4','4.5','The increment adds one to the stored integer before the later print statement.']},
  'U06-P05':{
    prediction:['Make x with c(2L, TRUE). What is the second entry of x?','The number 1.','The text “TRUE”.','The number 2.','The integer literal 2L makes TRUE become the integer 1 in this vector.'],
    reason:['Switch TRUE to FALSE in that expression. What changes?','The second entry becomes zero.','The first entry disappears.','The vector gains an element.','Converting FALSE to an integer gives zero. The vector still has two positions.']},
  'U06-P08':{reason:['A reader moves from index 0 to index 2. How many records lie strictly between the two positions?','One.','Two.','None.','Index 1 lies between indices 0 and 2. Count only the intervening records.']},
  'U07-P01':{reason:['The map shows a stop at the right door. Which extra observation establishes delivery?','The recipient has the parcel.','The courier stopped for a minute.','The road behind the courier is empty.','Arrival alone leaves open whether the handoff happened. Checking who holds the parcel resolves it.']},
  'U07-P04':{reason:['In a four-column image, a pixel at column 3 is at the right edge. Can it move one column right in the same row?','No, the next column would be outside the image.','Yes, column 4 is the last one.','Yes, that move keeps the column number unchanged.','Starting at zero gives columns 0, 1, 2 and 3. There is no fourth index after 3 in this row.']},
  'U08-P01':{prediction:['Follow a route from the brain down the spinal cord into an arm nerve. How many times does it cross from the central to the peripheral system?','Once.','Twice.','Never.','The spinal cord lies inside the central nervous system. The limb nerve is already part of the peripheral pathway.']},
  'U08-P03':{reason:['Add 2 units of background signal to both readings. What happens to their difference?','It stays the same.','It grows by 2.','It shrinks to zero.','The subtraction removes the shared offset. The difference between 10 and 7 is the same as between 8 and 5.']},
  'U10-P03':{reason:['Ten responses come from one street. What would improve coverage of a second street?','Recruit residents from the second street.','Ask each original respondent twice.','Make the first street’s responses count twice.','Additional weight or repeat interviews cannot supply an observation from a missing street.']},
  'U10-P05':{prediction:['A carriage stays aligned as it glides straight along a rail. Which measurement tracks its movement?','Distance from a marked stop.','Angle turned about the rail.','Number of wheels.','One position along the rail describes the carriage. Its orientation and wheel count can both stay fixed.']},
  'U11-P01':{reason:['A pale streak wipes off a test surface with no groove beneath. Does it establish a scratch?','No, look for a lasting groove.','Yes, any streak is enough.','Yes, if the streak is lighter.','Loose material can leave a streak. Wipe it away and check for damage to the surface.']},
  'U11-P03':{reason:['The echo arrives in the same time in two waters. Sound travels faster in the second. What does that mean for the second depth?','It is greater.','It is smaller.','It must be identical.','At a higher speed the sound covers a longer path in the same time. With vertical paths that means a deeper reflector.']},
  'U12-P04':{reason:['Two teams use “mass” and “Mass” for the same measurement. The importer is case-sensitive. What would merging the names prevent?','Counting the measurement under two labels.','Deleting the first record.','Converting kilograms to seconds.','A case-sensitive importer treats these spellings separately. Agree on the meaning before combining names.']},
  'U13-P01':{reason:['Two patches look different on screen. What test checks whether the files themselves differ at the center?','Read both center pixels from the files.','Turn up one screen’s brightness.','Ask another viewer which looks darker.','A pixel reader checks the files directly. Screen settings and viewers introduce other influences.']},
  'U13-P04':{reason:['A plan fits the budget but exceeds a firm time limit by one minute. Which change could make it feasible?','Save that minute without increasing cost.','Add one more minute.','Increase only its reward.','Meeting one limit leaves the other in force. Saving the missing minute brings the plan back within both.']},
  'U13-P05':{prediction:['An empty circle has code 0. A filled circle has code 1. Which feature changed?','Fill alone.','Shape alone.','Both shape and fill.','Both tokens are circles. Comparing them isolates what filling the symbol does in this codebook.']}
 };
 const practice={
  'U05-P04':['A fern drawing marks one cluster with a circle. A magnifier shows the same cluster. How many distinct clusters have you seen?','One.','Two.','None.','Magnification changes what you can see inside the cluster. The frond still has one marked cluster.','Find the outline that links the two views.'],
  'U06-P04':['Evaluate 11 / 4 in C++ with two positive int operands. What is the result before assignment?','2','2.75','3','Integer division discards the fractional part here. Two groups of four fit, with three left over.','Count complete groups of four in eleven.'],
  'U06-P07':['A sensor sends three readings. Its serial number stays fixed. How many new rows go in a log with one row per reading?','Three.','One.','None.','Each measurement adds a row even when the sensor identifier repeats.','Check what triggers a new row.'],
  'U07-P02':['A forecast is issued at noon. A report arrives at 12:10. Which version can use that report?','A new forecast at 12:15.','The original noon forecast.','A forecast issued at 11:45.','The report reaches the forecaster after noon and before 12:15. Using it earlier would leak future information.','Compare each issue time with the report’s arrival.'],
  'U07-P05':['A report contains the word “ring” on each of two lines. Count the whole report as one document. How many documents contain “ring”?','One.','Two.','Zero.','Each occurrence belongs to the same report. A document count records that report only once.','Mark the beginning and end of the report.'],
  'U08-P02':['A neuron has one cell body and a branching axon with three endings. How many separate neurons are shown?','One.','Three.','Four.','All three endings belong to branches of the same axon. Trace them back to a single cell body.','Follow the branches back to their origin.'],
  'U09-P01':['A planet rotates once every 8 hours. How far does it turn in 2 hours at constant speed?','A quarter turn.','A half turn.','Two turns.','Two of the eight hours is one quarter of a full cycle.','Compare elapsed time with the time for one turn.'],
  'U09-P02':['A telescope moves twice as far from an unobscured point source. Its luminosity is fixed. How much flux does the telescope receive?','One quarter as much.','Half as much.','Twice as much.','At twice the distance the same light spreads across four times the area.','How does the area of a sphere depend on its radius?'],
  'U10-P02':['A meter reads A minus B. Both points are at 5 V relative to the same reference. What does it read?','0 V','5 V','10 V','The two equal potentials cancel when you subtract them.','Keep the meter leads in the stated order.'],
  'U10-P04':['An aircraft has 5 units of lift and 7 units of weight. Ignore other vertical forces. Which direction is its vertical acceleration?','Downward.','Upward.','There is no vertical acceleration.','Weight exceeds lift by two units, so the net vertical force points down.','Compare the lengths of the opposing arrows.'],
  'U11-P04':['A tank starts with 6 units of water and gains 2 without losing any. How much is stored at the end?','8 units.','2 units.','4 units.','The ending stock is the amount already stored plus the net inflow.','Start with the water already in the tank.'],
  'U12-P01':['A gauge reads exactly 5 mm. Which rule includes this day?','At least 5 mm.','More than 5 mm.','Less than 5 mm.','The reading is on the boundary. “At least” includes equality.','Look at which comparison accepts an exact tie.'],
  'U12-P02':['A chart uses 3 mm for each point. How far apart are marks for 4 and 6 points?','6 mm','2 mm','18 mm','There are two intervals between the marks. Each interval spans 3 mm.','Count the point intervals before converting to millimeters.'],
  'U13-P02':['The target is a ring. A panel shows one ring and two stars. How many marks are distractors?','Two.','One.','Three.','The stars are distractors because only rings match the target.','Count marks that fail the target rule.']
 };
 const key=q=>q.ask.trim().replace(/\s+/g,' ').toLowerCase();
 const answers=q=>q.options?.slice().sort().join('\n');
 const cache=new WeakMap(),guides=new WeakMap();
 function replacement(old,data){
   const [ask,right,a,b,why,clue]=data,options=[a,b];
   options.splice(old.answer,0,right);
   return {ask,options,answer:old.answer,why,clue:clue||'Read the two conditions carefully. Which part changed?'};
 }
 // For later lessons draw two observations from the actual model. Change a
 // single experimental control and ask the learner to compare the readings.
 // No random number or array position in the scored task changes.
 function compare(m,old,avoid){
   const controls=m.controls,base=Object.fromEntries(controls.map(c=>[c.id,c.initial]));
   const defaults=[base,...m.trials.map(t=>({...base,...t.values}))];
   const choices=[];
   for(const from of defaults){
     const first=new Map(m.experiment(from).rows);
     for(const c of controls){
       for(let i=0;i<c.options.length;i++){
         if(i===from[c.id])continue;
         const to={...from,[c.id]:i};
         const after=m.experiment(to);
         for(const [row,value] of after.rows){
           if(!first.has(row))continue;
           const a=String(first.get(row)).trim(),b=String(value).trim();
           if(!a||!b||a===b||a.length+b.length>140)continue;
           const input=String(c.options[from[c.id]]),output=String(c.options[i]);
           const fixed=controls.filter(v=>v!==c).map(v=>'“'+v.label+'” set to “'+v.options[to[v.id]]+'”');
           const valueLabel=s=>/point/i.test(c.label)&&/^[−-]?\d+,\s*[−-]?\d+$/.test(s)?'('+s+')':'“'+s+'”';
           const start=valueLabel(input),end=valueLabel(output);
           const ask=(fixed.length?'Leave '+fixed.join(' and ')+'. ':'')+'For “'+c.label+'”, switch from '+start+' to '+end+'. What happens to the reading for “'+row+'”?';
           if(avoid.has(ask))continue;
           const why='With “'+c.label+'” set to '+start+', the model reads '+a+'. At '+end+' it reads '+b+'. Compare the same row in both runs.';
           const score=(row===c.label||a===input&&b===output?1000:0)+(/^(?:id|label|input|control|setting|selected)\b/i.test(row)?100:0)+a.length+b.length;
           choices.push({score,data:[ask,a+' → '+b,b+' → '+a,'It stays at '+a+'.',why,'Compare the “'+row+'” row before and after changing “'+c.label+'”.']});
         }
       }
     }
     if(choices.some(o=>o.score<1000))break;
   }
   const best=choices.sort((a,b)=>a.score-b.score)[0];
   return best?replacement(old,best.data):old;
 }
 function build(m){
   if(!m.prediction||!m.reason||!/^U\d\d-P\d\d-C\d\d-(T\d\d|CAP)$/.test(m.id)||!m.controls||!m.trials)return m;
   const intro=m.id.endsWith('-C01-T01')?opening[m.id.slice(0,7)]:null;
   const score=[0,1,2,3].flatMap(n=>[false,true].flatMap(advanced=>
     (m.investigation?.(n,advanced)||(advanced?(m.reviewCase||m.advanced).call(m,n):m.transfer(n))).questions));
   const copy={...m},avoid=new Set(score.map(q=>q.ask));
   for(const field of ['prediction','reason']){
     const old=m[field];
     if(intro?.[field])copy[field]=replacement(old,intro[field]);
     else if(old.options.length===3&&score.some(q=>key(q)===key(old)||answers(q)===answers(old)))
       copy[field]=compare(m,old,avoid);
     avoid.add(copy[field].ask);
   }
   const revised=[].concat(m.guide).map(old=>{
     if(old.options?.length!==3||!avoid.has(old.ask))return old;
     const data=m.id.endsWith('-C01-T01')&&practice[m.id.slice(0,7)];
     const q=data?replacement(old,data):compare(m,old,avoid);
     avoid.add(q.ask);
     return q;
   });
   guides.set(m,revised);
   return copy;
 }
 function forLesson(m,saved){
   if(saved&&saved.prompts!==1)return m;
   if(!cache.has(m))cache.set(m,build(m));
   return cache.get(m);
 }
 function guide(m){
   forLesson(m);
   return guides.get(m)||[].concat(m.guide);
 }
 w.PredictionPrompts=Object.freeze({forLesson,guide});
})(typeof window==='undefined'?globalThis:window);
