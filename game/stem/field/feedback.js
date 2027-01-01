/* Turns a wrong answer into one specific next step. Reads the question and
   the submitted value only. It never changes a grade, a record or a star. */
(function(w){
 'use strict';
 // First lessons carry a note for every wrong choice: mission, then option text.
 const notes={
  'U12-P01-C01-T01':{'It ensures a survey has no missing stations.':'A threshold defines a decision. Missing coverage still needs an audit.','It guarantees every station will qualify.':'A fixed rule may exclude stations. It prevents changing the rule to favor a result.'},
  'U12-P02-C01-T01':{'Larger symbols for the preferred result':'Symbol size can emphasize a result without changing the measured position.','Different hidden origins for each row':'A shift in the origin changes where the same value lands. Trace a shared tick through both rows.'},
  'U13-P01-C01-T01':{'Right':'The right code is 125. Compare the tens digit of each stored value before interpreting its surround.','Equal':'The disks may look similar. Check the recorded codes separately.'},
  'U13-P02-C01-T01':{'The most frequent mark':'Frequency can distract you. Targets may be rare. Match the search rule.','Whichever mark is largest':'Size grabs attention even when the instructions specify a different feature.'},
  'U13-P03-C01-T01':{'A false alarm.':'A false alarm is a later recognition mistake. Here a learner is forming an association.','A delayed test.':'The nickname is created during study. No recall interval has elapsed.'},
  'U01-P02-C01-T01':{'No one looked.':'If no one looked, the count is missing. Zero needs a search that finished.','The scanner was off.':'A scanner that is off records nothing at all, so the count stays unknown.'},
  'U01-P04-C01-T01':{'The ray AB alone':'A ray keeps its starting point. This one starts at 0 and heads toward 6, away from −2.','All three':'The segment stops at its two ends, and the ray only runs one way. Test each at −2.'},
  'U01-P05-C01-T01':{'Clockwise always adds angle.':'Clockwise turns subtract angle here. Look for another turn that ends on the same ray.','A half turn restores direction.':'A half turn points the opposite way. Which turn brings the ray back to itself?'},
  'U01-P09-C01-T01':{'It makes A true.':'“If A then B” runs one way. B can hold for some other reason.','It disproves it.':'Only one row breaks the promise: A holds and B fails.'},
  'U01-P11-C01-T01':{'It vanishes.':'A finer display still rounds. Values can fall between two marks.','It doubles.':'The marks moved closer together, so the farthest a value can sit from one shrinks.'},
  'U02-P03-C01-T01':{'It falls by three.':'That tracks B alone. A lost the same electrons B gained.','It rises by three.':'That tracks A alone. Add the change in B before you total the pair.'},
  'U02-P05-C01-T01':{'Yes, it jumped left.':'The label changed because the origin moved. The flash itself stayed put.','Yes, it happened twice.':'One flash can carry two labels, one from each grid.'},
  'U03-P01-C01-T01':{'All motion stops.':'Particles keep moving in both. Compare who their neighbors are over time.','The particles become a new element.':'Melting rearranges particles. It does not change what they are.'},
  'U03-P04-C01-T01':{'Read one listed cell more often.':'Repeating a listed cell sharpens that reading. The unlisted cells still have no chance.','Change the display brightness.':'Brightness changes the picture, not which cells could be picked.'},
  'U03-P06-C01-T01':{'Twice one arrow.':'That is the sum when both arrows point the same way. These point opposite ways.','A new positive charge.':'Adding bond arrows gives another arrow, or none. It does not create charge.'},
  'U04-P01-C01-T01':{'No, screen size always ranks real length.':'Screen size mixes real length with magnification. Zoom in on the smaller cell.','Only if the scale bars have the same pixel length and real value.':'Matching bars would mean the same scale. Here the scales have to differ.'},
  'U04-P04-C01-T01':{'Yes, the screen width is the real width.':'Resize the picture and its screen width changes. The mural does not.','Yes, a sharp edge fixes the length.':'A sharp edge shows where to measure, not how long the distance is.'},
  'U04-P05-C01-T01':{'Centered':'A shoulder sits to one side of the midline. Imagine standing behind the subject.','Screen left':'That is the view from the front. From behind, you both face the same way.'},
  'U05-P01-C01-T01':{'Roots contain no living tissue.':'The picture shows shape. It does not show that the tissue is dead, and roots are alive.','This plant absorbs an exact amount per hour.':'A rate needs a measurement over time. This is one still picture.'},
  'U05-P04-C01-T01':{'A single egg':'One dot is a cluster of many small structures. Zoom in on what it holds.','An enclosed seed':'Ferns do not make seeds. Look at what the cluster produces.','It is a seed containing an embryo.':'A spore is a single cell with no embryo inside.','It must fuse with an egg as a sperm does.':'That describes a gamete. A spore can grow without fusing.'},
  'U06-P01-C01-T01':{'Both coordinates':'Coordinates change when the marker moves forward. This command only turns it.','The distance from the origin':'The marker turned on the spot, so its distance stayed the same.'},
  'U06-P02-C01-T01':{'int':'42 without quotes is an int. Look at the marks around it here.','double':'A double literal is written as a number, such as 42.0, with no quotes.'},
  'U06-P03-C01-T01':{'"number"':'false is not a number here. typeof names the kind of value it was given.','"false"':'That is the value written as text. typeof returns the name of its type.'},
  'U06-P04-C01-T01':{'Store the integer quotient in a double afterward.':'By then the fraction is already gone. The change has to come before the division.','Declare the destination const.':'const stops later changes. It has no effect on how the division runs.'},
  'U06-P05-C01-T01':{'integer':'2L is an integer, but 4 is not. The vector needs one type that holds both.','character':'R uses character only when an entry is text. Both entries here are numbers.'},
  'U06-P06-C01-T01':{'tick':'Two readings can share a tick. Nothing guarantees it is unique.','site':'One site can record many readings, so it cannot single one out.'},
  'U06-P07-C01-T01':{'Every reading creates a new instrument.':'One instrument can take many readings. Counting rows would count it again each time.','A reading always contains just one attribute.':'A reading can hold several fields. That does not explain repeated instruments.'},
  'U07-P02-C01-T01':{'It exactly duplicates the future label.':'That is the answer leaking in. You would not have it when the forecast is made.','The archive later stores it in the same row.':'Sharing a row does not mean it was known in time. Check when it was recorded.'},
  'U07-P05-C01-T01':{'Boundaries always change the individual letters.':'The letters stay the same. What changes is how they are grouped.','Every line must always be a document.':'A line is one possible choice. A page or a report can be the unit too.'},
  'U08-P01-C01-T01':{'Neither':'The spinal cord is part of the nervous system. Which part does it share with the brain?','Peripheral':'Spinal nerves are peripheral. The marker is in the cord itself.'},
  'U08-P02-C01-T01':{'An entire neuron moving along an axon':'The axon is part of the neuron, and the cell stays in place. Something passes along it.','A memory physically stored inside one dot':'The dot marks where the signal is now. It does not hold a memory.'},
  'U09-P01-C01-T01':{'The next sunrise on a moving planet':'Sunrise to sunrise is a solar day. The planet has also moved along its orbit by then.','The size of the planet':'Size does not time a turn. You need something outside the planet to turn against.'},
  'U09-P02-C01-T01':{'All stars emit the same power.':'Stars differ widely in power. That is part of what makes brightness ambiguous.','Flux cannot depend on distance.':'Move the source farther away and the flux drops. Distance does matter.'},
  'U10-P01-C01-T01':{'Load.':'The trial lifts 8 N and the minimum is 6 N, so the load passes. Check the distance.','Neither.':'Compare 280 mm with the 300 mm minimum.'},
  'U10-P02-C01-T01':{'Rename the diagram.':'A title does not enter the measurement. What sets the sign of a difference?','Move both potentials up by the same amount.':'Raising both leaves their difference the same, so the reading stays put.'},
  'U10-P03-C01-T01':{'Both':'Three north residents attended, so north is present.','North':'North has three people in the room. Which count is zero?'},
  'U10-P04-C01-T01':{'The object must be stationary.':'Rest is one possibility. An object that is already moving can keep going.','Every force must disappear.':'Forces can be present and still cancel.'},
  'U10-P05-C01-T01':{'Locked':'A locked joint would not change angle at all.','Prismatic':'A prismatic joint slides along a line. This one turns about an axis.'},
  'U11-P01-C01-T01':{'Calcite':'Calcite is one of the two samples to beat. Look for a higher rank than both.','Halite':'Halite is one of the two samples to beat. Look for a higher rank than both.'},
  'U11-P04-C01-T01':{'Water leaving per hour':'“Per hour” makes it a rate. A stock is an amount at one moment.','Water arriving per day':'“Per day” makes it a rate. A stock is an amount at one moment.'}
 };
 const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
 // A lesson reuses its option words in later cases with different facts, so a
 // note belongs only to the guided question it was written for.
 const guided=(m,q)=>[].concat(m.guide||[]).some(g=>g.ask===q.ask);
 function number(target,raw){
   const v=+String(raw).trim().replace(/^−/,'-');
   if(!Number.isFinite(v)||near(v,target))return '';
   if(target&&near(v,-target))return 'The size is right. Check the sign.';
   if(target&&v){
     if([.001,.01,.1,10,100,1000].some(k=>near(v/target,k)))return 'You may be off by a power of ten. Check the decimal place and the unit.';
     if(!(Number.isInteger(v)&&Number.isInteger(target))&&near(v*target,1))return 'That ratio looks upside down. Check which quantity is divided by which.';
   }
   const gap=Math.abs(v-target),side=v>target?'high':'low';
   // Only an early rounding or cut-off earns “very close”. A small percentage
   // gap can still be a wrong method.
   const places=(String(raw).trim().split(/[.e]/i)[1]||'').length;
   if(!/e/i.test(raw)&&!Number.isInteger(target)&&v&&gap<10**-places&&gap<=Math.abs(target)*.1)return 'Very close, but slightly too '+side+'. Keep more digits until the last step.';
   return 'Your value is too '+side+'.';
 }
 function explain(m,q,value){
   if(!q.options)return number(q.number,value);
   return guided(m,q)&&notes[m.id]?.[q.options[value]]||'That choice does not fit the evidence.';
 }
 // The opening prediction may describe a different run or a different quantity.
 // A retry stays with the current question. Save worked answers for the review.
 function retry(q){
   if(q.retry)return q.retry;
   if(q.options)return 'Read each choice against this case. Which detail rules out the choice you tried?';
   return 'Start with the values in this case. Check what you need to find'+(q.unit?' in '+q.unit:'')+' before you calculate.';
 }
 // Explain the learner's particular claim as well as the evidence that
 // supports the corrected choice. Option text survives display order changes.
 const predictionNotes={
   'U15-P02-C01-T01':{
     'The tray':'The tray relays a closed note. Art opens it.',
     'The sending desk':'The sender writes the note. Its address names the reader.',
     'It receives no notes':'The note does reach the tray. The tray sends it on unopened.',
     'It is in the middle of the room':'Moving the tray to a different spot would leave its job unchanged.'
   },
   'U13-P03-C01-T01':{
     'Delayed recall.':'Recall comes later. The viewer is still looking at the pictures.',
     'Counting later misses.':'Nobody has taken the test yet.',
     'Viewing always guarantees recall.':'Some viewers missed details they had seen.',
     'All details are tested equally.':'An outline question can leave a story link untested.'
   }
 };
 const prediction=(m,q,i)=>predictionNotes[m.id]?.[q.options[i]];
 w.FieldFeedback=Object.freeze({explain,number,notes,prediction,retry});
})(window);
