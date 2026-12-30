/* Optional learning paths use the workshop journal without borrowing a
   planet ID, satisfying a prerequisite or changing anyone's earlier rank. */
(function(w){
 'use strict';
 const manifest=[
   ['trace','Computational neuroscience','The fading pulse','TraceMission'],
   ['cognition','Cognitive modeling','One lamp, two clocks','CognitionMission'],
   ['audit','Responsible AI','The night camera','AuditMission'],
   ['relay','Greenhouse investigation','The dusk relay','RelayMission'],
   ['transit','Space observatory','A shadow or a faulty detector?','TransitMission'],
   ['rover','Robotic exploration','Over the ridge','RoverPathMission'],
   ['pairs','Research reproducibility','The broken pairing','PairsMission'],
   ['climate','Climate evidence','Forecasts from the crossing','ClimateMission'],
   ['recovery','Observatory infrastructure','Bring the archive back','RecoveryMission']
 ];
 const storageKey='mira-pathways-v1';
 // Each report is followed by a quantitative challenge and a critique.
 // Alternate the question being investigated as well as the measurements.
 // Store only the learner's choices, so the argument replays like the math.
 function defense(id,n,study){
   const key=id.slice(5),variant=key==='relay'?n%10007%2:n%2,[a,b]=study.questions.map(q=>q.number);
   const project=manifest.findIndex(row=>row[0]===key);
   // Visit all eight answer pairs that require at least one deliberate
   // choice, in an order particular to this project.
   const pair=1+((project*3+n*(project%4*2+1)+Math.floor(project/8))%8);
   let seed=n*31+project*97;
   function ask(role,prompt,right,first,second,why,clue){
     // Keep a particular case stable on reload without identifying the answer
     // by position or making all first choices sufficient.
     seed=(seed*1664525+1013904223)>>>0;
     const choices=seed&1?[first,second]:[second,first],answer=role==='Evidence'?Math.floor(pair/3):pair%3;
     choices.splice(answer,0,[right]);
     return {role,ask:role+' · '+prompt,options:choices.map(row=>row[0]),answer,why,clue,
       diagnosis:Object.fromEntries(choices.flatMap((row,i)=>i===answer?[]:[[i,row[1]]]))};
   }
   const evidence=(...args)=>ask('Evidence',...args),reason=(...args)=>ask('Reasoning',...args);
   let argument;
   switch(key){
   case 'trace':
     argument=variant?[
       evidence('Which pair isolates the fraction retained on the silent tick?',
         'Both recorder readings from the original run.',
         ['The internal probe reading and the second recorder reading.','These readings use different scales.'],
         ['The first pulse and the second recorder reading.','Between these stages the signal also passes through two multipliers.'],
         'Compare consecutive readings in the same recorder units.',
         'Which two observations use the same scale and straddle the silence?'),
       reason('Why does this test still work with an unknown but fixed recorder scale?',
         'With zero input, the same scale cancels in the ratio.',
         ['The scale cancels when the readings are subtracted.','Both terms of a difference still carry the scale factor.'],
         ['The probe resets the hidden level between ticks.','The probe measures the level without resetting the model.'],
         'In silence the next level is the retained fraction times the preceding level. Both are scaled equally.',
         'Write the recorder multiplier on both sides of the fraction.')
     ]:[
       evidence('Which two observations isolate input gain before the recorder?',
         'The first pulse and the simultaneous internal reading.',
         ['The two recorder readings in the original run.','These readings show decay but both include the recorder scale.'],
         ['The first recorder reading and the simultaneous internal reading.','That comparison measures the recorder scale itself.'],
         'At rest, the first internal level equals the pulse multiplied by input gain.',
         'Which reading is taken between the two multipliers?'),
       reason('Without the probe, why can two different gain settings fit the entire trace?',
         'A compensating recorder scale can preserve the product.',
         ['Equal decay rates force equal outputs for any gain.','The first pulse still depends on both multipliers.'],
         ['A silent tick erases all earlier input.','The measured level stays above zero on the silent tick.'],
         'Every pulse contribution passes through both multipliers. Output alone identifies only their product.',
         'Consider doubling one multiplier and halving the other.')
     ];break;
   case 'cognition':
     argument=variant?[
       evidence('Which readings threaten to make Sweep and Recheck indistinguishable?',
         'An overcount for Sweep and an undercount for Recheck.',
         ['An undercount for Sweep and an overcount for Recheck.','That moves the outer counts farther apart.'],
         ['An equal overcount for both scanners.','The gap stays unchanged if the same offset is added to both counts.'],
         'Sweep has the smaller sum in the outer bins. Errors toward the gap narrow the separation.',
         'Use only the two outer bins for each model.'),
       reason('If both error bounds grow by one count, what happens to the safe interval of settings?',
         'Its lower limit rises one and its upper limit falls one.',
         ['Both limits rise by one.','The larger reading can also be too low.'],
         ['Only the lower limit moves.','The light must still come on for the larger count in its worst case.'],
         'Allow for a higher maximum on the dark side and a lower minimum on the lit side.',
         'Check the two worst cases separately.')
     ]:[
       evidence('What supports lighting the lamp for Sweep alone?',
         'Sweep’s smallest possible middle count exceeds Recheck’s largest.',
         ['Sweep has a shorter mean time than Recheck.','Both distributions balance at the same mean time.'],
         ['Sweep’s outer bins contain more decisions.','The counter watches only the middle bin in this trial.'],
         'Sweep concentrates more decisions in the middle bin, even allowing for the counter error.',
         'Compare the closest allowed readings for the selected time.'),
       reason('Why set the lamp strictly above the highest possible dark reading?',
         'An exact match would turn the lamp on for the wrong model.',
         ['An exact match never activates this lamp.','The rule says the lamp lights at equality.'],
         ['A setting on the mean time already separates the models.','The setting counts decisions, not milliseconds.'],
         'Equality switches the lamp on, so only the bright side can include its boundary.',
         'Test what happens when a reading exactly matches the setting.')
     ];break;
   case 'audit': {
     const more=a>b?'Bright targets':a<b?'Dim targets':'Neither group';
     const alternatives=['Bright targets','Dim targets','Neither group'].filter(x=>x!==more)
       .map(x=>[x,'Compare misses per actual target. The dim sample contains twice as many targets.']);
     argument=variant?[
       evidence('Which records should consume the manual queue in this capacity check?',
         'One place for each missed target from either group.',
         ['One place for each percentage point of missed targets.','A percentage point can represent different numbers of targets.'],
         ['One place for each target, even those already detected.','Only missed targets need this second review.'],
         'The manual queue takes individual missed targets, regardless of group size.',
         'What physical item occupies a queue slot?'),
       reason('If both samples double at unchanged miss rates and capacity stays fixed, what doubles?',
         'The number of missed targets before manual review.',
         ['The combined miss rate before manual review.','Both the numerator and the denominator double.'],
         ['The number of free manual places.','Available queue capacity was held fixed.'],
         'The pool of misses doubles. Subtract the original capacity once to find the new shortfall.',
         'Distinguish a count of cases from a fraction of a sample.')
     ]:[
       evidence('Which group has the higher observed miss rate?',more,...alternatives,
         'Divide misses by actual targets within each brightness group.',
         'Express the two fractions with a common denominator.'),
       reason('Which comparison remains fair when one sample is twice as large?',
         'Compare misses per twenty targets in each group.',
         ['Compare only the two counts missed.','A larger group can produce more misses at an equal rate.'],
         ['Divide both counts by all thirty targets.','That measures contributions to the pooled misses, not each group’s risk.'],
         'Each rate needs its own population at risk. A common unit makes the two fractions comparable.',
         'Identify the denominator that belongs to each miss count.')
     ];break;
   }
   case 'relay':
     argument=variant?[
       evidence('Which tank record can verify the highest target after the fault?',
         'The starting supply, both corrected top-ups and both backup draws.',
         ['The supply just after the top-ups, compared directly to the reserve.','The backup still has to draw twice from that supply.'],
         ['The two final bed levels alone.','Bed levels alone cannot reveal how much was drawn from the supply.'],
         'The reserve applies after rollback, so audit every withdrawal from the supply.',
         'Trace each flow across the tank boundary.'),
       reason('Why can a single unused milliliter above the reserve fail to raise the common target?',
         'Raising both targets by one needs two additional milliliters.',
         ['Only the bed with the larger loss needs a higher target.','The two beds must finish the top-up at the same level.'],
         ['A smaller backup dose could supply the difference.','The two backup draws are fixed.'],
         'A common whole target changes both top-ups together. One spare milliliter cannot provide two.',
         'Raise each bed one unit and total the changes.')
     ]:[
       evidence('Which observation fixes the minimum common target before rollback?',
         'Bed A loses more water after the equal top-ups.',
         ['Bed B starts with more water than bed A.','The top-ups erase the initial difference in bed levels.'],
         ['The timer later adds more to A than B.','Both beds must remain above the floor before the timer runs.'],
         'After equal top-ups, the bed with the greater loss reaches the floor first.',
         'Compare the beds at the instant just before rollback.'),
       reason('Why does correcting the probe change the required tank draw but leave this minimum unchanged?',
         'Calibration changes the estimated start, while the floor and losses stay fixed.',
         ['Calibration revises the later loss by the same offset.','The specified losses are independent of the initial probe reading.'],
         ['The timer cancels the offset before the floor is checked.','The floor is checked first.'],
         'The corrected starting volume controls how much to add. The later losses determine how high to fill.',
         'Separate the starting level from the target level.')
     ];break;
   case 'transit':
     argument=variant?[
       evidence('What follow-up directly tests the predicted timing of a secondary eclipse?',
         'Compare paired exposures near later half-periods with nearby out-of-event baselines.',
         ['Observe only the next primary eclipse at high cadence.','A primary can recur even if there is no secondary.'],
         ['Repeat the low target count at any orbital phase.','An arbitrary dip does not test the predicted phase.'],
         'The proposed model places a second dip at a specific fraction of each orbit.',
         'Which phase of the orbit is distinctive to this prediction?'),
       reason('Why include the comparison star in every exposure?',
         'A shared gain change scales both signals while preserving their ratio.',
         ['A constant comparison star removes every source of noise.','Target-specific defects can remain after division.'],
         ['A ratio proves which star is being eclipsed.','Different unresolved sources can produce the same ratio change.'],
         'Simultaneous ratios test for a common gain change. They cannot by themselves identify the source.',
         'Decide what both stars experience together.')
     ]:[
       evidence('What argues against a change in shared detector gain as the only cause?',
         'The simultaneous target-to-comparison ratio is below its usual value.',
         ['The target count is greater than the comparison count.','The target is normally brighter than the comparison.'],
         ['The two primary eclipses have a regular separation.','Timing alone does not test the gain in this exposure.'],
         'Common multiplicative gain would preserve the usual ratio between the two objects.',
         'Compare the observed ratio to the stated baseline.'),
       reason('How strong is the case for a second star from this single measurement?',
         'The timing fits, but a target-specific error could also produce the shortfall.',
         ['The timing alone uniquely identifies two eclipsing stars.','An isolated low exposure cannot establish periodicity of a second dip.'],
         ['The comparison star rules out all possible detector errors.','Only effects shared by both measurements are controlled this way.'],
         'Check repeated events and independent measurements before identifying the source.',
         'Which errors could affect just one target?')
     ];break;
   case 'rover': {
     const verdict=b<0?'The plan falls short of the required reserve.':b===0?'The plan meets the reserve exactly.':'The plan leaves energy above the reserve.';
     const alternatives=['The plan falls short of the required reserve.','The plan meets the reserve exactly.','The plan leaves energy above the reserve.']
       .filter(x=>x!==verdict).map(x=>[x,'Compare the charge left after the drive and arm movement with the required reserve.']);
     argument=variant?[
       evidence('What does the complete energy budget establish?',verdict,...alternatives,
         'The signed margin at the charger is '+b+' Wh relative to the reserve.',
         'Classify the signed margin as negative, zero or positive.'),
       reason('Why include the drive back if the rover reaches the sample?',
         'The charge must last through the return with the reserve still intact.',
         ['The return is already included in the arm cost.','The arm draws energy separately from the drive.'],
         ['The reserve can cover the return if it is restored at the charger.','The reserve has to be intact on arrival.'],
         'A reachable sample can still leave the rover unable to complete its mission.',
         'Which location marks the end of the energy budget?')
     ]:[
       evidence('Which first link clears the rock and places the joint one step west of the sample?',
         'A link pointing '+(a<0?'north':'south')+' from the parking spot.',
         ['A link pointing east from the parking spot.','The eastern neighbor is blocked by the rock.'],
         ['A link pointing '+(a<0?'south':'north')+' from the parking spot.','That joint is two rows from the sample.'],
         'Move one row toward the sample before extending east.',
         'Compare the rock’s column with the parking column.'),
       reason('Why can two different link orders reach the same coordinate but give different safety decisions?',
         'They place the intermediate joint in different cells.',
         ['Changing the order changes the sum of the two displacements.','The two displacements add to the same endpoint in either order.'],
         ['Only the final tool coordinate determines clearance.','The intermediate joint can collide even with a clear endpoint.'],
         'Check the joint and the tip. Reaching the same endpoint does not guarantee the same clearance.',
         'Trace each link from the shoulder in order.')
     ];break;
   }
   case 'pairs':
     argument=variant?[
       evidence('An audit finds a complete pair with no change. How should that record be treated?',
         'Include it once and leave its change at zero.',
         ['Drop it because its contribution to the total is zero.','A zero contributes to the number of observed pairs.'],
         ['Replace its change with the repeat transmission.','The repeat belongs to an already measured channel.'],
         'Two measured visits with identical values yield a known zero change.',
         'Distinguish an observed zero from an absent second reading.'),
       reason('If a complete zero-change pair is removed from this positive total, what happens to the mean change?',
         'The same total is divided by fewer pairs, raising the mean.',
         ['The total goes down, leaving the mean unchanged.','Removing zero cannot reduce the numerator.'],
         ['The mean stays fixed because the total stays fixed.','The denominator loses one observed pair.'],
         'The mean depends on the number of pairs as well as their total change.',
         'Write down the numerator and denominator separately.')
     ]:[
       evidence('What establishes that the third change was counted twice?',
         'Two transmissions carry the same channel and visit identities.',
         ['Two changes have exactly the same magnitude.','Different channels can change by the same amount.'],
         ['Two values arrived next to each other in the file.','Arrival order does not identify the source.'],
         'A repeat transmission has the same measurement identity as its original.',
         'Which fields identify one observation even after reordering?'),
       reason('Why exclude the channel that has only a first visit?',
         'Its change requires a second observation from that same channel.',
         ['A missing follow-up is equivalent to no change.','A missing measurement does not establish an equal value.'],
         ['The duplicate from another channel can fill the gap.','A difference across channels is not a within-channel change.'],
         'Subtracting two visits is justified only when both observations belong to the same channel.',
         'Name the two readings required to calculate one change.')
     ];break;
   case 'climate':
     argument=variant?[
       evidence('The team widens the band after this miss. Which observations can independently test the revision?',
         'The next untouched weeks with the new band fixed in advance.',
         ['The original ten weeks used to choose the rule.','The choice already depended on those observations.'],
         ['Only this week, which prompted the revision.','The new width was chosen in response to this miss.'],
         'Freeze the revision before evaluating it on later observations.',
         'Which data did not influence the decision?'),
       reason('Why report band width as well as coverage when comparing the two rules?',
         'A wider band can cover more weeks while requiring more reserve.',
         ['A wider band must have a better central forecast.','Changing the width leaves the central forecast unchanged.'],
         ['Higher historical coverage guarantees a smaller future miss.','Coverage on earlier weeks gives no such guarantee.'],
         'A wider band can raise coverage without improving the central estimate.',
         'Consider a band so wide it includes every possible observation.')
     ]:[
       evidence('What shows that the new measurement breached the planning band?',
         'It exceeds the forecast plus one half-width.',
         ['It falls above the central forecast.','Some observations above the center are still inside the band.'],
         ['It differs from the lower endpoint.','Every interior observation above the lower bound also differs from it.'],
         'An upper breach is the distance beyond the upper endpoint.',
         'Which boundary must a high observation cross?'),
       reason('How should the ten-week coverage be interpreted?',
         'It describes those weeks. A later week can still fall outside.',
         ['It sets the exact chance of coverage for the next week.','Ten past outcomes do not determine a future probability.'],
         ['It sets a bound on the size of the next error.','Coverage counts inside observations without measuring distances outside.'],
         'Historical coverage is a frequency in the observed sample.',
         'What is established by ten earlier observations?')
     ];break;
   case 'recovery':
     argument=variant?[
       evidence('A faster reader is proposed. Which timing record tests the full recovery deadline?',
         'Startup, all reading batches and verification in sequence.',
         ['Only the reading time plus verification.','The reader cannot start processing until setup finishes.'],
         ['The reader time plus the backup interval.','The copy interval controls data age, not the restore workflow.'],
         'Only part of the deadline is available to read the records.',
         'Separate time spent preparing and checking from time spent reading.'),
       reason('Why can counting restored rows miss a failed recovery?',
         'A value can change while the same number of records survives.',
         ['A matching count establishes that every stored value agrees.','Incorrect values can replace correct ones without changing the count.'],
         ['A matching count establishes that the copy is current.','An older snapshot can contain the same number of rows.'],
         'A value comparison checks content that row counts alone cannot verify.',
         'Imagine replacing one measurement without adding or removing a row.')
     ]:[
       evidence('Which timeline tests the worst copy age when one attempt fails?',
         'A completed copy, a missed attempt, then just before the next completion.',
         ['A completed copy followed by the instant the next attempt fails.','The old copy keeps aging after that failure.'],
         ['A missed attempt followed by the instant the next copy has finished.','At completion the newest copy has already been refreshed.'],
         'The last complete copy must survive the whole gap across the missed attempt.',
         'Identify the oldest point before the replacement exists.'),
       reason('Why reserve energy for an attempt even if it fails?',
         'An attempt consumes a charge whether or not it produces a usable copy.',
         ['A failed attempt is replaced by the free starting copy.','The initial copy does not refund later attempts.'],
         ['The reader’s budget includes the failed attempt.','The reader charge is separate from the scheduled copy budget.'],
         'Count scheduled attempts and then include the separate reader budget.',
         'Which event consumes the charge, trying or completing?')
     ];break;
   }
   return {...study,defense:1,questions:[...study.questions,...argument]};
 }
 function open(storage,paths=w.STEMSyllabus.pathways){
   const lessons=manifest.map(([slug,subject,title])=>{
     const id='path-'+slug,route=paths.find(p=>p.name===subject);
     if(!route)throw Error('Missing learning path '+subject);
     return {id,slug,subject,title,city:id,goal:route.project,controls:[],pathway:true};
   });
   const backing=storage&&{getItem:()=>storage.getItem(storageKey),setItem:(_,v)=>storage.setItem(storageKey,v)};
   const db=w.FieldRecords.open(backing,lessons);
   const course={db,lessons,pathway:true,p:{name:'Learning paths',id:'pathways'},next:()=>null};
   const defended=m=>w.FieldRecords.defended(db.page(m));
   const total=()=>lessons.filter(defended).length;
   function link(path){
     const m=lessons.find(m=>m.subject===path.name),s=db.page(m);
     if(!w.Expeditions.get(m.id))return '';
     const label=defended(m)?'✦ Defended':s.phase==='advanced'?'Resume defense':s.mastered?'Defend report':s.phase==='transfer'?'Prepare report':s.lab?'Continue':'Investigate';
     return `<a class="px-link" href="#project/${m.slug}"><small>${label}</small><strong>${w.FieldVisuals.esc(m.title)} →</strong></a>`;
   }
   function mount(root,slug,notify){
     const m=lessons.find(m=>m.slug===slug);
     if(!m||!w.Expeditions.get(m.id)||db.locked()){
       root.innerHTML='<a href="#curriculum">‹ Learning paths</a><h1>Project unavailable</h1><p>'+
         (db.locked()?'Your project notes are protected. <a href="#project-notes">Export a copy</a> before restoring a compatible journal.':'Choose an available project.')+'</p>';return;
     }
     return w.Expeditions.mount(root,course,m,notify,`<nav class="crumbs"><a href="#curriculum">‹ Learning paths</a><span>${w.FieldVisuals.esc(m.subject)}</span><a href="#project-notes">Project notes</a></nav>`);
   }
   return {...course,total,link,mount};
 }
 w.PathProjects=Object.freeze({open,manifest,storageKey,defense});
})(typeof window==='undefined'?globalThis:window);
