/* Experimental Design · synthetic schedules and decision outcomes. */
(function(w){
 'use strict';
 const {define,ctl,choice,number,report,line,box,text,dot,seq,mint,gold,blue,red,white}=w.CourseWorkshop;
 const slate='#354e70', navy='#152c48', violet='#dbbaff';
 function Q(i,ask,right,lure,other,why,hint) {
   const q=choice(i,ask,right,lure,other,why,hint);
   q.diagnosis={[q.options.indexOf(lure)]:hint,[q.options.indexOf(other)]:why};
   q.clue='Trace how each condition was assigned and measured.';
   return q;
 }
 const N=(ask,value,unit,why,hint,trap)=>number(ask,value,unit,why,hint,trap===undefined?{}:{[trap]:why});
 const pct='percentage points';
 const stage=(head,drawing,foot)=>text(360,99,head,white,23)+drawing+text(360,345,foot,gold,22);
 const output=(rows,drawing)=>({rows,model:{drawing}});
 const station=(x,y,name,value,c=mint)=>box(x-99,y-47,198,94,navy,12)+text(x,y-12,name,blue,20)+text(x,y+28,value,c,26);
 const arrow=(x,y,u,v,c=slate)=>line(x,y,u,v,c,4)+dot(u,v,6,c);
 const compare=(head,names,a,b,max,foot)=>stage(head,seq(2,j=>{
   const n=j?b:a,y=168+88*j,c=j?gold:mint;
   return text(60,y+7,names[j],white,20,'start')+line(235,y,565,y,slate,17)+line(235,y,235+330*n/max,y,c,17)+
     dot(235+330*n/max,y,11,white)+text(623,y+8,n,c,24);
 }),foot);
 const sequence=(head,rows,foot)=>stage(head,seq(rows.length,k=>{
   const y=136+k*140/Math.max(1,rows.length-1),s=rows[k],step=530/s.length;
   return text(60,y+11,'#'+(k+1),blue,17,'start')+seq(s.length,j=>{
     const x=112+j*step,letter=s[j],c={A:mint,B:gold,C:violet,D:blue}[letter]||slate;
     return box(x,y-16,step-9,39,c)+text(x+(step-9)/2,y+11,letter,'#071425',19);
   });
 }),foot);
 const matrix=(head,cells,foot)=>stage(head,text(350,140,'A off',blue,19)+text(548,140,'A on',blue,19)+
    seq(4,j=>{
      const x=255+198*(j%2),y=155+79*Math.floor(j/2),v=cells[j];
      return (j%2?'':text(127,y+40,j?'B high':'B low',white,22))+box(x,y,188,66,navy)+
        text(x+94,y+43,v,v==='—'?red:j%2?mint:gold,27);
    }),foot);
 const span=(head,lo,mid,hi,max,unit)=>stage(head,line(75,221,645,221,slate,3)+
   line(75+570*lo/max,221,75+570*hi/max,221,blue,12)+dot(75+570*mid/max,221,13,gold)+
   text(75+570*lo/max,177,lo)+text(75+570*hi/max,278,hi),'Estimate '+mid+' '+unit);
 function design(k,title,goal,lines,controls,prediction,reason,guideText,task,run,guide,caseAt,clip){
   const series=[[0,0],[1,0],[1,1],[controls[0].options.length-1,controls[1].options.length-1]];
   define('U14-P02',k,{title,goal,lines,controls,prediction,reason,note:'Simulated study. '+guideText,task,run,guide,caseAt,series,clip,
    art:(m,t)=>m.drawing+line(36,124,36,306,slate,2)+dot(36,124+182*t,6,violet)});
 }
 // Causal questions
 design(11,'One signal at a time','Distinguish a manipulated cue from an uncontrolled change of conditions.',
 'Hold the route and cargo steady.|Turn on the beacon for one run.|Now shorten the route as well.|Which change explains the time saved?',
 [ctl('Cue','Off','Steady','Pulsed'),ctl('Route','Standard','Shortcut','Detour')],
 Q(0,'What isolates the effect of a steady beacon?','Change only the beacon on matched runs.','Pair the beacon with a shortcut.','Compare two runs with the beacon off.','A contrast needs a changed cue and comparable routes.','A shortcut could save time independently.'),
 Q(1,'What counts as a manipulation?','An assigned cue setting','A recorded arrival time','A prediction after arrival','The design sets the input before observing time.','Arrival time is the response.'),
 'The reference run takes 50 seconds with no cue on the standard route. In this model a steady cue saves four seconds, a pulse saves six, a shortcut saves ten and a detour adds eight.',
 'Produce a faster run without a beacon. Then vary the beacon while fixing the route.',
 (a,b)=>{
   const cue=[0,4,6][a],route=[0,-10,8][b],time=50-cue+route;
   return output([['Cue saving',cue],['Route change',route],['Elapsed seconds',time],['Saving vs reference',50-time]],
    stage('Reference · 50 seconds',arrow(131,219,572,219,slate)+station(145,211,'Cue saves',cue+' s')+
     station(360,211,'Route adds',route+' s',gold)+station(575,211,'Finish',time+' s',white),
     b?'Route also changed':'Route held fixed'));
 },
 [N('Pulse on the standard route. Time saved?',6,'seconds','Only the six-second cue effect applies.','Keep the path unchanged.')],
 (i,h)=>{
   const t=46+2*i,s=3+i%4,d=7+i%3;
   return report(`A robot takes ${t} seconds without a marker. A matched marker run saves ${s} seconds.${h?' A separate ramp shortens any run by '+d+' more seconds. Assume additive effects.':''}`,
    N('Marked time on the original route?',t-s,'seconds','Subtract the saving from baseline.','Report the remaining duration.',s),
    ...(h?[N('Marked time with the ramp?',t-s-d,'seconds','Both independent savings apply in the model.','Subtract the second saving once.')]:[]),
    Q(i,'Which comparison estimates the marker effect?','Same path with and without the marker','Marked ramp against unmarked stairs','Two unmarked runs','Only the marker should differ.','A ramp introduces a second change.'));
 });
 design(12,'Fast answers, correct answers','Choose an outcome that captures a decision task and its speed–accuracy tradeoff.',
 'Score ten decisions from each display.|A stricter deadline shortens the test.|It can also create more misses.|Choose the outcome before seeing results.',
 [ctl('Display','List','Icons','Both'),ctl('Deadline','Relaxed','Short','Very short')],
 Q(0,'Can a shorter test yield fewer correct decisions?','Yes, errors can rise.','Speed guarantees accuracy.','No, trial count is fixed.','Time and correctness are distinct outcomes.','A fast wrong choice still costs a point.'),
 Q(1,'Why specify one primary outcome in advance?','Limit selective emphasis after observing data.','Prevent any errors.','Make all outcomes identical.','The decision rule should precede the observed winner.','A planned measure can still have uncertainty.'),
 'Ten decisions earn one point each if correct by the deadline. Completion time is reported separately. Misses include omissions and wrong answers.',
 'Find two displays with equal completion time and different scores. Explain which outcome a dispatch team should prioritize.',
 (a,b)=>{
   const correct=[[8,7,4],[7,6,5],[10,8,6]][a][b],t=[50,35,20][b]+[0,-5,0][a];
   return output([['Display',['List','Icons','Both'][a]],['Time in seconds',t],['Correct',correct],['Misses',10-correct]],
    stage(['List','Icons','Both'][a]+' · '+t+' seconds',seq(10,j=>box(63+60*j,161,48,95,j<correct?mint:slate)+text(87+60*j,218,j<correct?'✓':'×',navy,26)),
      correct+' correct · '+(10-correct)+' missed'));
 },
 [N('Ten trials with three errors and one omission. Score?',6,'points','Four trials earn no point.','Subtract both kinds of miss.',7)],
 (i,h)=>{
   const n=22+3*i,e=3+i%3,o=2+i%2;
   return report(`A radar task has ${n} prompts, ${e} wrong choices and ${o} omissions. Each other answer earns one point.${h?' A proposed alternative subtracts two points per wrong choice and leaves omissions at zero.':''}`,
    N('How many correct choices?',n-e-o,'choices','Both wrong answers and omissions reduce the correct count.','The two categories are separate.',n-e),
    ...(h?[N('Alternative total score?',n-e-o-2*e,'points','Subtract the wrong-choice penalty from earned points.','Omissions remain zero.')]:[]),
    Q(i,'What should the team publish?','The planned score and error breakdown','Only whichever score looks better','An assumption that all omissions were wrong guesses','Separate outcomes make the tradeoff inspectable.','Post hoc selection obscures the original question.'));
 });
 design(13,'The practice advantage','Show how experience can affect both device choice and recorded performance.',
 'Skilled guides prefer one device.|Experience also speeds up reading.|Balance experience across the two groups.|How much of the gap remains?',
 [ctl('Experience advantage','0 seconds','6 seconds','12 seconds'),ctl('Skilled share in A','25%','50%','75%')],
 Q(1,'What makes prior skill a potential confounder?','It influences both choice and time.','It is recorded before testing.','It has a long label.','A competing path connects group and outcome.','Time order alone is insufficient.'),
 Q(2,'What can balancing skill address?','The measured experience imbalance','Every unrecorded difference','The physical weight of the device','Balancing one measured factor addresses that pathway.','Other differences can remain.'),
 'Novices take 40 seconds with B and 38 with A. Experienced guides save the selected time on either device. Half of B users are experienced.',
 'Make the faster device look slower in the group averages. Restore equal experience and interpret the gap.',
 (a,b)=>{
   const s=6*a,f=(b+1)/4,x=38-s*f,y=40-s/2;
   return output([['A experienced',100*f+'%'],['Skill saving',s+' s'],['A mean',x],['B mean',y],['B minus A',y-x]],
    compare('Skill saves '+s+' s · A has '+100*f+'% skilled',['A seconds','B seconds'],x,y,40,'B minus A = '+(y-x)+' s'));
 },
 [N('Both groups are half skilled. B minus A mean time?',2,'seconds','Equal skill contributions cancel.','Subtract the novice times.')],
 (i,h)=>{
   const base=35+2*i,eff=2+i,d=4+4*(i%3);
   return report(`Novices need ${base} seconds on B and ${base-eff} on A. Skill saves ${d} seconds on either. All A users are skilled and all B users novice.${h?' The next study gives both groups half skilled users.':''}`,
    N('Initial B minus A time?',eff+d,'seconds','A benefits from the device and experience advantage.','Subtract skill savings from A first.',eff),
    ...(h?[N('B minus A with equal skill shares?',eff,'seconds','Equal mix cancels the skill contribution.','Compare within one skill level.')]:[]),
    Q(i,'Which competing explanation matters?','Skill differs between the original groups.','The seconds were recorded in both groups.','A faster mean proves a device effect.','The original groups differ in more than device.','A common unit is appropriate.'));
 });
 design(14,'Two paths to a faster choice','Map a direct cue effect and a competing training path, then design a test to separate them.',
 'This crew trains before using arrows.|Practice alone can speed a decision.|Model the gain from each path.|Which comparison would separate their effects?',
 [ctl('Arrow benefit in seconds',0,3,6),ctl('Training benefit in seconds',0,2,6)],
 Q(0,'Could training alone explain a six-second gain?','Yes, if it saves six seconds.','No, arrows must cause it.','Only if timing stops.','Multiple causal models can yield the same gain.','A simultaneous change leaves attribution open.'),
 Q(2,'Which follow-up separates practice and arrows?','Cross both inputs in four conditions.','Train only the arrow group again.','Drop the slowest decisions.','A crossed design exposes each path with the other fixed.','Repeating a bundled contrast leaves ambiguity.'),
 'The model adds arrow and training benefits to a baseline saving of zero. The observed saving alone does not reveal both components.',
 'Create a six-second gain two different ways. Propose a fourth condition to check whether both benefits add.',
 (a,b)=>{
   const x=3*a,y=[0,2,6][b];
   return output([['Arrows alone',x],['Training alone',y],['Combined seconds',x+y]],
    stage('Two possible routes to an observed gain',arrow(249,161,461,213,mint)+arrow(249,269,461,213,gold)+
      station(148,163,'Arrows',x+' s')+station(148,271,'Training',y+' s',gold)+station(565,213,'Both',x+y+' s',white),
      'Assumption · effects add'));
 },
 [N('Combined saving six seconds and training saves two. Arrow contribution under additivity?',4,'seconds','Subtract training from the combined effect.','Assume no interaction.')],
 (i,h)=>{
   const s=17+2*i,t=5+i%3;
   return report(`A new icon plus training saves ${s} seconds against neither. Training alone saves ${t}.${h?' The icon alone is then measured to save '+(s-t-3)+' seconds.':''}`,
    N('Inferred icon saving if effects add?',s-t,'seconds','Subtract the training-only saving from the bundled gain.','Use additivity only for this prediction.'),
    ...(h?[N('Observed combined gain minus the sum of measured individual gains?',3,'seconds','The residual is a possible interaction.','Use the measured icon-only saving.')]:[]),
    Q(i,'Which comparison shows the icon effect among trained users?','Both against training only','Both against neither','Training against neither','Hold training fixed and change the icon.','Both against neither changes two inputs.'),
    Q(i+1,'Which plan best separates both pathways?','Randomly assign all four combinations.','Let only experts choose icons.','Measure only the combined condition.','All four combinations support separate contrasts.','Self-selection introduces a competing explanation.'));
 });
 // Comparison groups
 design(21,'A fair rehearsal','Choose an active comparison that matches practice time and attention.',
 'Guided rehearsal includes extra coach time.|A waiting group gets neither benefit.|Give the comparison group equal attention.|Which advantage survives that change?',
 [ctl('Strategy benefit',2,4,6),ctl('Control activity','Wait','Half coaching','Matched coaching')],
 Q(1,'Which control isolates strategy from coaching time?','Equal coaching without the strategy','No contact at all','Training only the strategy group twice','Match other benefits while changing the strategy.','A wait group also differs in contact time.'),
 Q(0,'Which contrast measures the total package?','Strategy plus coaching against waiting','Two matched strategies with equal coaching','The coached group against itself','The package contains two components.','Matching coaching removes its contribution from this contrast.'),
 'Scores start at 50 points. Full coaching adds eight and half coaching adds four. The strategy group always receives full coaching plus the selected gain.',
 'Estimate the whole package first. Then select a control that isolates the strategy component.',
 (a,b)=>{
   const benefit=2+2*a,x=58+benefit,y=50+4*b;
   return output([['Strategy bonus',benefit],['Control coaching',4*b],['Full program',x],['Comparison',y],['Difference',x-y]],
    compare('Decision score out of 70',['Program','Comparison'],x,y,70,'Program advantage = '+(x-y)));
 },
 [N('Full program earns 62 and matched coaching earns 58. Strategy gain?',4,'points','Coaching is common to both groups.','Subtract the matched comparison.')],
 (i,h)=>{
   const base=20+i,bonus=8+i,contact=3+i%4;
   return report(`Waiting earns ${base} points, equal contact alone earns ${base+contact}, and contact with coaching earns ${base+contact+bonus}.${h?' A reviewer proposes using the wait group as the only control.':''}`,
    N('Coaching gain beyond equal contact?',bonus,'points','Subtract the equal-contact score.','Match the time spent with staff.',bonus+contact),
    ...(h?[N('How much larger is the wait-group contrast?',contact,'points','Waiting excludes the contact benefit.','Compare the two controls.')]:[]),
    Q(i,'What does the wait comparison estimate?','The overall program package','Only the coaching technique','A guaranteed long-term benefit','It combines contact and technique.','Waiting provides no matched contact.'));
 });
 design(22,'Two different lotteries','Separate who enters the sample from who receives each condition.',
 'We invite volunteers to our station.|Assign the groups by a lottery.|Compare outcomes within the assigned groups.|Who does the result describe?',
 [ctl('Recruit','Volunteers','Probability sample','Whole register'),ctl('Assign','Choose a group','Random draw','Random within shift')],
 Q(2,'A probability sample chooses its own treatment. Randomized experiment?','No, treatment is self-selected.','Yes, recruitment used chance.','Yes, any two groups qualify.','Treatment assignment is the relevant lottery for a randomized comparison.','Sampling chooses who enters.'),
 Q(1,'Which lottery supports a population estimate?','Probability sampling from the target','Allocating volunteers to conditions','Using the same test twice','Population coverage concerns inclusion in the sample.','Treatment allocation happens after entry.'),
 'The register has eight day and eight night operators. Volunteers include six day and two night. One probability draw includes four of each. The whole register includes all sixteen. A and B are displays. Random schedules shown are fixed example draws.',
 'Change recruitment while holding assignment random. Then keep the same sample and compare a free choice with a blocked lottery.',
 (a,b)=>{
   const d=[6,4,8][a],n=[2,4,8][a];
   const dayA=[d,d/2+1,d/2][b],nightA=[0,Math.max(0,n/2-1),n/2][b];
   const row=(p,size)=>'A'.repeat(p)+'B'.repeat(size-p);
   return output([['Recruitment',['Voluntary','Probability','Census'][a]],['Allocation',['Chosen','Random','Blocked'][b]],['Day A and B',dayA+' and '+(d-dayA)],['Night A and B',nightA+' and '+(n-nightA)]],
    sequence(['Volunteers','Sample','Register'][a]+' · '+['Choice','Lottery','Blocked lottery'][b],[row(dayA,d),row(nightA,n)],'1 day · 2 night · '+(d+n)+' operators'));
 },
 [N('Eight volunteers receive balanced A and B allocations. How many get A?',4,'operators','A balanced split halves the eight.','The register size does not set this group size.')],
 (i,h)=>{
   const block=5+i,size=4*block;
   return report(`From a register of ${size*5}, ${size} volunteers enter. A blocked lottery assigns half to each display within every shift.${h?' One shift supplies '+(2*block)+' entrants, half starting with each display.':''}`,
    N('How many receive A overall?',size/2,'operators','Each block gives half to A, so the totals do too.','Use the enrolled number.',size*5/2),
    ...(h?[N('How many receive B in the named shift?',block,'operators','Halve only this shift.','Keep the block separate.')]:[]),
    Q(i,'Which conclusion fits the two stages?','Allocation supports a comparison within these volunteers.','Volunteers are a random sample of the register.','Assignment ensures everyone responds.','Assignment supports causal inference under the study assumptions, with limited population reach.','No lottery chose the volunteers.'));
 });
 design(23,'The name on the scorecard','Trace a potential assessor bias and see which masking procedure breaks it.',
 'A scorer sees the device name.|Borderline marks may favor the newcomer.|Hide the labels during independent scoring.|Now test a partial label leak.',
 [ctl('Borderline trials',2,4,6),ctl('Visible to scorer','All labels','Half the labels','No labels')],
 Q(1,'Whom should we mask to reduce scoring bias?','The assessor','Only the person printing forms','Only the analyst after marks are assigned','The assessor makes the disputed judgment.','A printer does not grade the response.'),
 Q(2,'What can leak a masked condition?','A distinctive layout on the form','A common scoring rule','An unrelated serial number','A visible cue can reveal group membership.','Shared layouts help conceal condition.'),
 'Both devices have 20 clearly correct trials. The model awards one extra mark to each visible borderline trial of the new device. This deliberately strong bias illustrates a pathway.',
 'Find the same apparent advantage under different combinations of visible labels and disputed trials. Remove the bias pathway.',
 (a,b)=>{
   const n=2+2*a,visible=n*(2-b)/2;
   return output([['Disputed trials',n],['Visible share',(100-b*50)+'%'],['Old marks',20],['New marks',20+visible]],
    stage(n+' borderline trials · '+(100-50*b)+'% visible',seq(n,j=>{
      const x=360+(j-(n-1)/2)*98;
      return box(x-41,148,82,124,navy)+text(x,192,j<visible?'New':'?',blue,20)+text(x,245,j<visible?'+1':'0',j<visible?gold:mint,24);
    }),visible+' extra marks from visible labels'));
 },
 [N('Six disputed trials, half visible. Extra marks?',3,'marks','Half of six are exposed.','Only visible trials receive the extra point.')],
 (i,h)=>{
   const k=6+i,n=30+3*i;
   return report(`Two products each earned ${n} clear points. An unmasked assessor gives one extra mark per exposed borderline case of product A. Of ${2*k} such cases, half are exposed.${h?' Independent rescoring masks every case.':''}`,
    N('Initial A total?',n+k,'marks','Add one point per exposed case.','Only half of the disputed marks are visible.',n+2*k),
    ...(h?[N('Rescored A total under the stated rule?',n,'marks','Masking removes all extra awards in this model.','Keep clearly earned points.')]:[]),
    Q(i,'Which audit tests the scoring explanation?','Blindly rescore identical responses.','Collect different responses from a new product.','Rename the final report.','Keeping responses fixed isolates scoring differences.','New responses change the evidence being judged.'));
 });
 design(24,'Repair the unequal trial','Distinguish a shift imbalance from unequal contact and repair both.',
 'The morning team has more practice.|Its display also gets a tutorial.|Balance displays within each shift.|Offer the tutorial equally and compare.',
 [ctl('Morning share in A','100%','75%','50%'),ctl('Tutorial access','A only','Neither','Both')],
 Q(2,'Will matching the tutorial alone balance shifts?','No, shift membership can still differ.','Yes, contact fixes recruitment.','Yes, if the tutorial is long.','Tutorial access and block balance are separate conditions.','Staffing remains unchanged by the tutorial.'),
 Q(1,'What does a within-shift allocation accomplish?','Compare displays within shared experience levels.','Guarantee equal skills within each shift.','Select a random population sample.','Blocking restricts assignment by a relevant factor.','Individual variation can persist within a shift.'),
 'Morning adds eight points, tutorial adds six, display A adds two. Baseline is 50. Groups are equally large. B has the complementary morning share.',
 'Match tutorial access and set equal shift shares. Explain why two settings now give the same contrast.',
 (a,b)=>{
   const f=1-.25*a,x=52+8*f+(b===1?0:6),y=50+8*(1-f)+(b===2?6:0);
   return output([['A morning',100*f+'%'],['B morning',100*(1-f)+'%'],['Tutorial',['A only','Neither','Both'][b]],['A mean',x],['B mean',y],['A minus B',x-y]],
    compare(100*f+'% morning in A · '+['A coached','No coaching','Both coached'][b],['A score','B score'],x,y,70,'A minus B = '+(x-y)));
 },
 [N('Equal morning shares and both coached. A minus B?',2,'points','Only the display effect differs.','Cancel the matched bonuses.')],
 (i,h)=>{
   const gain=15+2*i,shift=4+i%3,teach=3+i%4;
   return report(`A trial reports an A advantage of ${gain} points. Under the additive audit model, staffing contributes ${shift} and A-only coaching contributes ${teach}.${h?' A repaired trial has four shifts with '+(8+2*i)+' people each.':''}`,
    N('Gap remaining after balancing staffing alone?',gain-shift,'points','Remove only the staffing contribution.','Coaching still differs.'),
    N('Gap after repairing both factors?',gain-shift-teach,'points','Subtract both estimated contributions.','Keep the additive assumption explicit.'),
    ...(h?[N('A assignments per shift in a balanced repair?',4+i,'people','Split each shift equally.','Use the size of one shift.')]:[]),
    Q(i,'How should the repair be implemented?','Randomize within shifts and match coaching.','Use the morning team only for A.','Allow self-selection after coaching.','Both nuisance paths need controls.','Separating shifts by device preserves confounding.'));
 });
 // Within participants
 design(31,'Keep the pairs together','Calculate the mean change for complete pairs when one follow-up is missing.',
 'Each line follows the same navigator.|Compare the two times within each.|Remove one follow-up from the log.|Keep its baseline out of paired estimates.',
 [ctl('Time saved by third navigator',0,3,6),ctl('Missing follow-up','None','First navigator','Second navigator')],
 Q(0,'Which record contributes a paired difference?','One navigator with both measurements','Two people with one time each','A baseline with no follow-up','Pairing links the same unit across conditions.','Two unrelated observations cannot fill a pair.'),
 Q(1,'Why compare within people?','Stable personal timing offsets cancel.','All practice effects disappear.','Every recorded trial becomes independent.','A difference removes a common offset.','A later trial may still benefit from practice.'),
 'First runs take 20, 30 and 40 seconds. The first two navigators save two and four seconds. Compute first minus second for each complete pair. Report missingness.',
 'Remove the slower of the first two navigators. Compare the new mean saving with the complete record.',
 (a,b)=>{
   const x=[20,30,40],diff=[2,4,3*a],kept=diff.filter((_,j)=>j!==b-1),m=kept.reduce((s,x)=>s+x)/kept.length;
   return output([['Savings in seconds',diff.map((v,j)=>j===b-1?'Missing':v).join(', ')],['Complete pairs',kept.length],['Mean saved',m]],
    stage('First run to second run · seconds',seq(3,j=>{
      const y=146+68*j,delta=diff[j],missing=j===b-1;
      return text(111,y+8,x[j])+line(181,y,519,y+delta*4,missing?slate:mint,4)+dot(181,y,8,blue)+
        (missing?'':dot(519,y+delta*4,8,gold))+text(606,y+9,missing?'—':x[j]-delta);
    }),kept.length+' pairs · '+m+' s saved on average'));
 },
 [N('Complete savings of two, four and three seconds. Mean?',3,'seconds','Nine seconds divided by three pairs.','Use complete pair count.')],
 (i,h)=>{
   const a=4+i,b=8+i,c=6+i%10;
   return report(`Two complete route pairs go from ${20+i} to 16 seconds and from ${30+i} to 22. The original log lists only a baseline of 50 seconds for a third participant.${h?' The team later recovers the third follow-up time of '+(50-c)+' seconds.':''}`,
    N('Original mean saving over complete pairs?',(a+b)/2,'seconds','Average the two first-minus-second differences.','A single time cannot supply a difference.'),
    ...(h?[N('After recovery, what is the total saving across all three complete pairs?',a+b+c,'seconds',
      `The three savings add up to ${a} + ${b} + ${c} = ${a+b+c} seconds.`,
      'Find the saving for each pair, including the two that were complete from the start.')]:[]),
    Q(i,'What limits the original estimate?','Missing follow-up may be selective.','A missing time equals zero.','Pairing removes all selection bias.','Complete records can differ from incomplete records.','No measurement was recorded for that follow-up.'));
 });
 design(32,'What carries into round two?','Distinguish a general period effect from an influence left by a specific first condition.',
 'The first puzzle teaches a shortcut.|Its benefit reaches the next puzzle.|A longer break weakens that memory.|Compare second rounds after different puzzles.',
 [ctl('A carryover in points',2,4,8),ctl('Rest','None','Short','Full reset')],
 Q(0,'Which result suggests carryover from A?','B scores change depending on whether A came first.','Everyone starts at the same score.','Only first scores are recorded.','A prior condition can change a later response.','Equal starting values say little about later carryover.'),
 Q(2,'Why check the effect of a rest?','Residual effects may persist.','Rest guarantees independence.','Rest removes every period effect.','Reset assumptions need evidence.','A break can be insufficient.'),
 'The second period always adds two practice points to a base of 30. Previous A adds its carryover, halved after a short break and set to zero under an ideal full reset.',
 'Hold practice fixed. Compare the second score after A with a second score after a neutral first task.',
 (a,b)=>{
   const carry=[2,4,8][a],left=carry*(1-b/2);
   return output([['Original carryover',carry],['Rest',['None','Short','Full'][b]],['Residual',left],['After neutral',32],['After A',32+left]],
    compare('A leaves '+carry+' · '+['no rest','short rest','full reset'][b],['Neutral first','A first'],32,32+left,42,'Residual = '+left+' points'));
 },
 [N('Carryover eight points, short rest. Residual?',4,'points','The model retains half.','Separate practice from carryover.')],
 (i,h)=>{
   const carry=6+4*i,p=3+i%3;
   return report(`A second-round base of 40 gets ${p} practice points. Prior task A also adds ${carry} points without rest.${h?' A longer break leaves half the A contribution and all the practice effect.':''}`,
    N('No-rest second score after A?',40+p+carry,'points','Add practice and task-specific carryover to baseline.','Both gains act on the second score.'),
    ...(h?[N('After the break, how much higher than a neutral-first score?',carry/2,'points','The common practice benefit cancels.','Compare second periods only.')]:[]),
    Q(i,'If learning is irreversible, which design avoids crossing conditions?','Randomized parallel groups','A shorter rest before switching','Repeating A before every B','Parallel groups avoid exposure to the competing condition.','A shorter pause cannot undo learning.'));
 });
 design(33,'Reverse the running order','Counterbalance a common practice gain using both AB and BA sequences.',
 'Start every visitor with display A.|Practice favors the second display.|Move some visitors to the reverse order.|Equal sequences cancel this shared gain.',
 [ctl('AB out of eight',8,6,4),ctl('Second-period gain',2,4,8)],
 Q(1,'Which order gives B the second-period bonus?','AB','BA','Neither','AB presents A before B.','Trace the second letter.'),
 Q(2,'When does simple order balance remove practice bias here?','The same additive period effect applies.','Only A has lasting carryover.','The second group drops out.','Equal and opposite order effects cancel with balanced retention.','Specific carryover need not cancel.'),
 'A and B have equal underlying scores. AB gives B a practice benefit and BA gives A the same benefit. The diagram pairs two schedules per row.',
 'Find the B-minus-A gap when six start with A and the second period earns four points. Balance orders and compare.',
 (a,b)=>{
   const n=8-2*a,g=[2,4,8][b],gap=(2*n-8)*g/8,s=Array.from({length:8},(_,j)=>j<n?'AB':'BA');
   return output([['AB',n],['BA',8-n],['Period bonus',g],['Mean B minus A',gap]],
    sequence('Two schedules per row · bonus '+g,Array.from({length:4},(_,j)=>s[2*j]+s[2*j+1]),'Mean B minus A = '+gap+' points'));
 },
 [N('Six AB and two BA with four-point practice. Mean B minus A?',2,'points','Six gains and two losses total sixteen over eight.','Give opposite signs to the sequences.')],
 (i,h)=>{
   const half=12+i,excess=3+i%4,g=half;
   return report(`An order list has ${half+excess} AB and ${half-excess} BA schedules. A common second-period benefit is ${g} points and the underlying effects are equal.${h?' The team also wants to repair the original list.':''}`,
    N('Imagine a new balanced list of the same size. How many AB schedules would it have?',half,'schedules',
      `The new list splits ${2*half} schedules equally between AB and BA.`,'Count both orders before dividing.'),
    N('On the original list, what is the mean B minus A?',excess,'points','Multiply the AB-minus-BA imbalance by the bonus and divide by total schedules.','AB favors B and BA favors A.'),
    ...(h?[N('To repair the original list, the team can only add BA schedules. How many must they add for balance?',2*excess,'schedules',
      `The AB count stays at ${half+excess}. Add ${2*excess} to the ${half-excess} BA schedules to match it.`,
      'Keep every existing schedule. How far short is the BA count?')]:[]),
    Q(i,'Which risk can remain despite balanced order?','Different carryover from A and B','A common additive period effect in a complete balanced list','A missing definition of the letters','Order balance targets shared period shifts.','Equal sequences cancel the stated common bonus.'));
 });
 design(34,'Four displays, four periods','Construct a position-balanced schedule and inspect the ordered transitions it omits.',
 'Every user tries four displays.|Rotate the starting display each time.|Check who follows whom across rows.|Position balance can hide missing transitions.',
 [ctl('Schedule','Same order','Cyclic','Balanced transitions'),ctl('Rows retained',2,3,4)],
 Q(1,'What does position balance require?','Each display occupies each position equally often.','A always comes first.','All rows are identical.','Each period should represent each condition equally.','Repeated starts overrepresent one display.'),
 Q(0,'Why count ordered transitions too?','Preceding displays can influence later scores.','All transitions are reversible.','Only the last display matters.','An AB transition and a BA transition can leave different effects.','Direction matters for carryover.'),
 'Each row gives one order. Four displays permit twelve directed transitions between different letters. The balanced-transition design uses each once across four rows.',
 'Find two schedules with every display appearing once in each position. Compare how many directed transitions each covers.',
 (a,b)=>{
   const rows=[['ABCD','ABCD','ABCD','ABCD'],['ABCD','BCDA','CDAB','DABC'],['ABDC','BCAD','CDBA','DACB']][a].slice(0,2+b);
   const pairs=new Set(rows.flatMap(r=>[r.slice(0,2),r.slice(1,3),r.slice(2,4)]));
   return output([['Orders',rows.join(', ')],['Distinct starts',new Set(rows.map(r=>r[0])).size],['Transitions',pairs.size],['Missing',12-pairs.size]],
    sequence('One order per participant',rows,pairs.size+' of 12 directed transitions'));
 },
 [N('Four distinct displays. How many directed pairs without self-transitions?',12,'pairs','Four choices followed by three alternatives.','Order matters.',6)],
 (i,h)=>{
   const groups=3+i,n=4*groups;
   return report(`Assign ${n} operators equally to ABDC, BCAD, CDBA and DACB. Each directed transition appears once in the four-order set.${h?' Two ABDC users withdraw before testing.':''}`,
    N('Original operators per order?',groups,'operators','Divide total enrollment by four orders.','Each order must have equal weight.'),
    N('Original number of adjacent transitions across all operators?',3*n,'transitions','Each four-display row has three adjacent steps.','Count transitions rather than positions.'),
    ...(h?[N('Remaining A to B transitions?',groups-2,'transitions','Only ABDC contains AB.','Check which lost rows contain this directed pair.')]:[]),
    Q(i,'A cyclic square starts with ABCD, BCDA, CDAB and DABC. Which limitation survives?','Some directed pairs never occur.','A never appears last.','No row contains B.','Rotation balances positions but repeats the same neighbors.','Check DABC and BCDA for the location of A.'));
 });
 // Factorial designs
 design(41,'Cross every factor level','Identify the treatment combinations and assign independent units to each.',
 'Choose whether prompts can appear.|Add a second traffic setting.|Each crossing needs its own observations.|Replication fills a cell with evidence.',
 [ctl('Conditions','A only','A and B','Add a third B level'),ctl('Operators per cell',2,4,8)],
 Q(2,'How many cells in two prompt levels by three traffic levels?','Six','Five','Two','Every prompt setting occurs at every traffic level.','Additions count labels, not combinations.'),
 Q(1,'What is a replicate in this between-person plan?','Another independently assigned operator','A repeated keypress by the same operator','A copy of an old score','Assignment operates on people.','Repeated keypresses share the same person.'),
 'A has two prompt settings. B has one, two or three traffic settings. Each operator receives one combination. A dot is one assigned operator.',
 'Move from one to three traffic settings. Find the cost of replicating all six cells four times.',
 (a,b)=>{
   const n=[2,4,8][b],cells=2*(a+1);
   return output([['A levels',2],['B levels',a+1],['Cells',cells],['Per cell',n],['Operators',cells*n]],
    stage('A off and on · one row per B level',seq(cells,j=>{
     const x=93+281*(j%2),y=124+62*Math.floor(j/2);
     return box(x,y,254,52,navy)+seq(n,k=>dot(x+20+30*k,y+26,9,j%2?mint:gold));
    }),cells+' cells · '+(cells*n)+' operators'));
 },
 [N('Two by three conditions, four operators each. Total?',24,'operators','Six combinations times four.','Count cells first.')],
 (i,h)=>{
   const n=4+i;
   return report(`A navigator trial crosses three legends with two lighting levels. Assign ${n} distinct operators per cell.${h?' Add a fourth legend at both lighting levels with the same replication.':''}`,
    N('Original total operators?',6*n,'operators','Three times two gives six conditions.','Multiply all factor levels before replication.',5*n),
    ...(h?[N('Additional operators for the new legend?',2*n,'operators','One new legend crosses both lighting levels.','Only new cells need staff.')]:[]),
    Q(i,'Which evidence fills a new cell?','Outcomes recorded under that exact combination','A copy of the nearest setting','An extra row in a spreadsheet','Combinations need actual observations.','Neighboring conditions can have different responses.'));
 });
 design(42,'Read across the margins','Estimate an equally weighted main effect across two traffic levels.',
 'Compare prompts in quiet traffic.|Repeat the comparison in heavy traffic.|Give each traffic level equal weight.|Report the average prompt advantage.',
 [ctl('A gain at low B',2,6,10),ctl('A gain at high B',0,4,8)],
 Q(1,'Which calculation gives the equal-weight main effect?','Average the two A contrasts.','Select the largest cell.','Add all four cell means.','A contrast compares on to off at each traffic level.','A single cell contains no comparison.'),
 Q(0,'What can a single average hide?','Different effects across traffic levels','The number of defined factors','Whether the display has two settings','An average can conceal effect variation.','Factor definitions are fixed by design.'),
 'The cells show mean correct decisions. At each B level subtract A off from A on. Average the two changes for an equal-traffic target.',
 'Find the same main effect with two different sets of local effects. Explain why reporting both helps.',
 (a,b)=>{
   const l=2+4*a,h=4*b;
   return output([['Low off and on','40 and '+(40+l)],['High off and on','30 and '+(30+h)],['Low gain',l],['High gain',h],['Equal-weight mean',(l+h)/2]],
    matrix('Mean correct decisions',[40,40+l,30,30+h],'Average A gain = '+(l+h)/2));
 },
 [N('Local gains of six and four. Equal-weight average?',5,'decisions','Ten divided over two traffic levels.','Weight each level equally.')],
 (i,h)=>{
   const low=4+2*i,high=low+8;
   return report(`Quiet traffic yields 30 points without prompts and ${30+low} with. Busy traffic yields 20 without and ${20+high} with.${h?' A dispatcher expects three busy shifts for every quiet shift.':''}`,
    N('Equally weighted prompt effect?',low+4,'points','Average both within-traffic differences.','Compute on minus off twice.'),
    ...(h?[N('Effect for the dispatcher’s shift mix?',low+6,'points','Weight busy effects three quarters and quiet one quarter.','The target weights have changed.')]:[]),
    Q(i,'Why keep both local effects?','The gain depends on traffic.','The main effect proves identical gains.','The larger baseline must have the larger effect.','The local gains differ.','A mean does not force equality.'));
 });
 design(43,'When the lines cross','Compute a difference of differences and interpret an interaction.',
 'Follow the low-traffic line first.|Now compare its slope with high traffic.|One cue may help only in crowds.|Subtract gains to measure that change.',
 [ctl('Low-traffic gain',-6,0,6),ctl('High-traffic gain',-4,2,8)],
 Q(0,'Which pattern gives a zero additive interaction?','Equal gains at both traffic levels','Equal starting values alone','Opposite nonzero gains','Subtracting identical gains yields zero.','Parallel slopes can start at different heights.'),
 Q(1,'Why specify the sign convention?','Reversing subtraction reverses the reported sign.','Negative effects are impossible.','The sample size sets the sign.','Specify high gain minus low gain.','A cost or harm can yield a negative effect.'),
 'Low B starts at 52 and high B at 48. The lines join A off on the left to A on on the right. The interaction is high-B gain minus low-B gain, in points.',
 'Make a crossover where the prompt hurts in low traffic and helps in high traffic. Explain why one overall number can mislead.',
 (a,b)=>{
   const low=-6+6*a,high=-4+6*b,y=v=>295-9*(v-42);
   return output([['Low gain',low],['High gain',high],['High less low gain',high-low]],
     stage('A off to on · gains in points',line(179,y(52),541,y(52+low),mint,5)+line(179,y(48),541,y(48+high),gold,5)+
       text(100,y(52)+7,'Low',mint)+text(100,y(48)+7,'High',gold)+
       text(622,171,'Low '+low,mint,19)+text(622,257,'High '+high,gold,19),'Interaction = '+(high-low)));
 },
 [N('High gain eight and low gain negative six. Interaction?',14,'points','Eight minus negative six is fourteen.','Subtract the signed low gain.',2)],
 (i,h)=>{
   const loss=3+i,gain=9+i;
   return report(`An audio cue changes scores by −${loss} points in silence and +${gain} in engine noise. Define interaction as noisy gain minus quiet gain.${h?' A reviewer also wants an equal-context summary.':''}`,
    N('Signed interaction?',loss+gain,'points','Subtract the negative effect from the positive one.','Retain the negative sign of the quiet change.',gain-loss),
    ...(h?[N('Equal-context main effect?',3,'points','Average the two signed changes.','Use a sum for the average, a difference for interaction.')]:[]),
    Q(i,'Which conclusion describes the effect?','The cue helps in noise and hurts in silence.','The cue always helps.','There is no conditional effect.','The two changes have opposite signs.','An average can disguise the loss in silence.'));
 });
 design(44,'Defend the dashboard choice','Use four condition means to defend a context-dependent deployment.',
 'The dashboard offers a new alert.|Test it at two workload levels.|One operator may face mostly heavy work.|Does a single recommendation still hold?',
 [ctl('High-load benefit',4,8,12),ctl('Heavy workload share','25%','50%','75%')],
 Q(2,'What tells you whether an alert helps under high load?','The high-load on-minus-off contrast','The off score in light work','The two off scores alone','Change alert status at fixed load.','A baseline contains no alert comparison.'),
 Q(0,'When can the best universal setting change?','The expected mix of workloads changes.','The four cell labels get shorter.','Conditions are listed in reverse.','The deployment mix weights conditional benefits.','Relabeling leaves the numbers intact.'),
 'A is an alert and B is workload. The alert costs four points under low load. A fixed policy must use one setting everywhere. At zero net gain retain the current off setting.',
 'Find a setting that helps during heavy work but loses on average. Compare a targeted policy with a universal policy.',
 (a,b)=>{
   const high=4+4*a,p=(1+b)/4,gain=high*p-4*(1-p);
   return output([['Low off and on','80 and 76'],['High off and on','50 and '+(50+high)],['Heavy share',100*p+'%'],['Interaction',high+4],['Universal gain',gain]],
    matrix(100*p+'% heavy workload',[80,76,50,50+high],'Universal gain '+gain+' · '+(gain>0?'turn on':'keep off')));
 },
 [N('High gain eight, low loss four, equal mix. Universal gain?',2,'points','Eight plus negative four, divided by two.','Use signed gains.')],
 (i,h)=>{
   const high=8+4*i,low=4;
   return report(`A display scores 70 off and 66 on at low load. At high load it scores 40 off and ${40+high} on. High load accounts for one quarter of shifts.${h?' An audit revises the high-load share to three quarters.':''}`,
    N('Interaction, high gain minus low gain?',high+low,'points','The low gain is negative four.','Subtract the signed low difference.'),
    N('Original expected gain if always on?',high/4-3,'points','Weight the high gain one quarter and the low loss three quarters.','Use the original workload mix.'),
    ...(h?[N('Revised always-on gain?',3*high/4-1,'points','The revised mix favors high load.','Swap the workload weights.')]:[]),
    Q(i,'If workload is known and switching is free, which policy maximizes these scores?','Enable alerts only for high load.','Always enable alerts.','Enable only in low load.','Conditional decisions avoid the low-load penalty.','Always on loses points in low load.'));
 });
 // Planning
 design(51,'How big is the change?','Express a mean gain in raw units and in prespecified reference standard deviations.',
 'Two tests report the same gain.|One test has much wider variation.|Divide by a shared reference spread.|Keep the raw units beside the ratio.',
 [ctl('Gain in seconds',2,4,8),ctl('Reference SD in seconds',4,8,16)],
 Q(1,'What happens if the reference spread doubles?','The standardized effect halves.','The raw effect doubles.','The sample size halves.','A fixed numerator divided by twice the spread gives half the ratio.','The time gain itself stays fixed.'),
 Q(2,'Why keep raw seconds in the report?','They convey operational importance.','They remove all uncertainty.','They prove statistical significance.','A two-second gain may matter differently in different settings.','A unit change does not resolve sampling uncertainty.'),
 'A faster response counts as positive. Divide the time saved by a fixed reference standard deviation, abbreviated SD. This classroom ratio does not estimate a test probability.',
 'Create equal standardized gains using two different raw changes. Explain what a dispatcher still needs to know.',
 (a,b)=>{
   const gain=2*(1<<a),sd=4*(1<<b),d=gain/sd;
   return output([['Seconds saved',gain],['Reference SD',sd],['Standardized gain',d]],
    stage('Divide the saving by the reference spread',station(145,218,'Seconds',gain)+station(360,218,'SD',sd,gold)+station(575,218,'Ratio',d,violet),'Gain = '+d+' reference SD'));
 },
 [N('Four seconds saved and reference SD eight. Standardized effect?',.5,'SD','Four divided by eight is one half.','Put spread in the denominator.',2)],
 (i,h)=>{
   const sd=4*(i+2),gain=sd/2;
   return report(`A sorting interface saves ${gain} seconds against the original. Its prespecified reference SD is ${sd} seconds.${h?' Another laboratory uses twice this reference spread.':''}`,
    N('Standardized gain in the first laboratory?',.5,'SD','The saving is half a reference SD.','Divide saving by spread.',2),
    N('Raw saving corresponding to 1.5 first-lab SD?',sd*1.5,'seconds','Multiply the reference spread by 1.5.','Convert back into seconds.'),
    ...(h?[N('Same observed saving using the second reference?',.25,'SD','Doubling the denominator halves the standardized value.','Keep the raw saving constant.')]:[]),
    Q(i,'Which detail should accompany the standardized value?','The reference spread and raw units','An assumption that all spreads match','A claim that larger ratios always justify deployment','The choice of denominator affects interpretation.','Check how the reference was obtained.'));
 });
 design(52,'Will the planned test notice?','Estimate power from repeated simulated experiments under a specified alternative.',
 'Imagine many complete experiments under one effect.|Count tests that flag a change.|Increase the number of independent operators.|A single result still carries uncertainty.',
 [ctl('Operators per study',16,36,64),ctl('True gain','Small','Medium','Large')],
 Q(1,'What does 80 detections in 100 simulated studies estimate?','Power near 80% under that effect','An 80% chance the hypothesis is true','Eighty correct decisions per person','Power concerns detection over repeated studies under an assumed alternative.','A detection rate does not give a posterior probability.'),
 Q(2,'Why could power differ between two plans?','Their sample sizes or assumed effects differ.','The report colors changed.','One study has already succeeded.','Power depends on a planned test and data-generating assumptions.','Changing a display color leaves the test unchanged.'),
 'The archive gives illustrative outcomes from 100 synthetic experiments per setting, with the same testing rule and noise assumptions. These counts are teaching data, not a sample-size calculator.',
 'Find the smallest listed size reaching 80 detections for a medium gain. Recheck it under the small-gain assumption.',
 (a,b)=>{
   const n=[16,36,64][a],hits=[[19,43,72],[32,68,91],[51,84,98]][a][b];
   return output([['Operators',n],['True gain',['Small','Medium','Large'][b]],['Detections',hits],['Misses',100-hits],['Estimated power',hits+'%']],
    stage(n+' operators · '+['small','medium','large'][b]+' gain',seq(100,j=>box(85+(j%20)*28,139+Math.floor(j/20)*34,21,24,j<hits?mint:slate,3)),
     hits+' detected in 100 studies'));
 },
 [N('Eighty-four detections out of 100 studies. Misses?',16,'studies','Subtract detections from repetitions.','The unit is a whole experiment.')],
 (i,h)=>{
   const blocks=2+i,rate=62+i%25,hit=blocks*rate,n=100*blocks;
   return report(`The planning team runs ${n} simulated experiments with a nonzero effect. ${hit} meet the fixed rejection rule.${h?' A second plan has 90 detections per 100 simulations.':''}`,
    N('Estimated power as a percent?',rate,'percent','Divide detections by completed experiments and multiply by 100.','These are repeated experiments.'),
    N('Number of misses?',n-hit,'experiments','A miss is a study that did not detect this effect.','Subtract detections from repetitions.'),
    ...(h?[N('Second minus first estimated power?',90-rate,pct,'Subtract the two percentages.','Compare rates rather than raw counts.')]:[]),
    Q(i,'What condition belongs beside the estimate?','The simulated effect and testing rule','A guarantee about the next experiment','The probability the effect exists','A conditional detection frequency depends on the model.','Individual studies still vary.'));
 });
 design(53,'How narrow is narrow enough?','Plan precision for an independent normal sample mean with known population spread.',
 'Hold the expected mean steady.|Increase the independent sample size.|Now double the assumed population spread.|Check the margin on each side.',
 [ctl('Independent operators',16,64,256),ctl('Known SD',4,8,16)],
 Q(0,'How does quadrupling sample size affect the margin?','It halves it.','It quarters it.','It doubles it.','The margin scales with the inverse square root of sample size.','Take the square root of four.'),
 Q(1,'What does the interval describe here?','Uncertainty about a population mean','The range of every individual score','A guarantee of no bias','The formula concerns independent observations of the mean.','Individual variability can be much wider.'),
 'Use an approximate 95% normal interval centered at 50 with margin 1.96 × known SD ÷ square root of independent sample size. Assume a representative sample of independent normal measurements.',
 'Find a larger sample that exactly offsets a doubled SD. Read both endpoints and the full width.',
 (a,b)=>{
   const n=16*4**a,sd=4*2**b,m=1.96*sd/Math.sqrt(n);
   return output([['Sample size',n],['Known SD',sd],['Margin',m],['Width',2*m]],
    span(n+' observations · SD '+sd,+(50-m).toFixed(3),50,+(50+m).toFixed(3),100,'points'));
 },
 [N('Known SD eight with 64 operators. Margin?',1.96,'points','Eight divided by eight gives a standard error of one.','Multiply the standard error by 1.96.',3.92)],
 (i,h)=>{
   const r=5+i,sd=2*r;
   return report(`A normal sample of ${r*r} independent readings has mean ${50+i} and known population SD ${sd}. Use margin 1.96 × SD ÷ √n.${h?' The team can quadruple the sample with the same SD.':''}`,
    N('Original upper endpoint?',50+i+3.92,'points','Add the margin to the observed mean.','Calculate the standard error first.'),
    N('Original full interval width?',7.84,'points','The interval extends one margin on each side.','Double the margin.',3.92),
    ...(h?[N('Margin after quadrupling the sample?',1.96,'points','The square root doubles.','Keep the population spread fixed.')]:[]),
    Q(i,'Which change would violate the stated formula?','Treating repeated readings from one operator as independent','Drawing more independent readings','Retaining the known spread','Dependent observations can change sampling variance.','Identify the independent unit.'));
 });
 design(54,'A budget for complete cases','Compare precision targets and plan invitations under an assumed retention fraction.',
 'Start with the required precision.|Translate the margin into completed cases.|Some invited operators may leave early.|Round the recruitment target upward.',
 [ctl('Known SD',5,10,15),ctl('Expected retention','100%','80%','50%')],
 Q(1,'If 80% stay, how many invitations target 80 completions?','100','64','80','Divide desired completions by expected retention.','Multiplying would shrink the pool.'),
 Q(0,'What is uncertain about the resulting plan?','Actual retention may differ.','Rounding creates participants.','An invitation guarantees consent.','A planning expectation provides no guarantee.','Always allow the possibility of lower retention.'),
 'Assume independent normal outcomes with known SD. A margin of 1.96 points requires n ≥ (1.96 × SD / 1.96)². Divide required completions by retention and round upward. Participation is voluntary.',
 'Double SD and compare the costs at fixed retention. Identify where rounding matters.',
 (a,b)=>{
   const sd=5+5*a,r=[1,.8,.5][b],n=sd*sd,target=Math.ceil(n/r);
   return output([['Known SD',sd],['Retention',100*r+'%'],['Completions',n],['Invitations',target]],
    stage('Known SD '+sd+' · retention '+100*r+'%',station(149,211,'Complete',n)+station(360,211,'Invite',target,gold)+
      station(571,211,'Extra',target-n,violet),'Margin target · 1.96 points'));
 },
 [N('Twenty-five completions at 80% retention. Invitations?',32,'invitations','25 ÷ 0.8 is 31.25, rounded up.','An invitation cannot be fractional.',31)],
 (i,h)=>{
   const sd=5+i,n=sd*sd;
   return report(`For independent normal outcomes use known SD ${sd} and target margin 1.96. Completed cases must reach (1.96 × SD ÷ margin)². Plan for 80% retention.${h?' A stress test assumes only 50% stay.':''}`,
    N('Minimum completed cases?',n,'operators','The two factors of 1.96 cancel before squaring.','Square the remaining spread.',sd),
    N('Invitations at 80%, rounded upward?',Math.ceil(n*1.25),'invitations','Divide by 0.8 and round toward the next whole invitation.','Use expected completions per invitation.'),
    ...(h?[N('Additional invitations in the stress test?',2*n-Math.ceil(n*1.25),'invitations','Half retention requires twice the completions.','Subtract the original rounded target.')]:[]),
    Q(i,'What limitation belongs in the proposal?','Selective dropout could bias the estimate.','Extra invitations remove every bias.','A wider margin requires more people.','More invitations address expected size, while selection still matters.','Check who leaves and why.'));
 });
 // Design audit
 design(61,'Who left the trial?','Bound the success proportion over all assigned people under missing outcomes.',
 'Twenty people begin the trial.|Some leave before their final score.|Try both extremes for missing outcomes.|Which conclusions survive both assumptions?',
 [ctl('Observed successes',6,9,12),ctl('Missing outcomes',2,4,8)],
 Q(1,'Where should early departures appear?','In the participant flow and sensitivity analysis','As confirmed failures','Outside the report entirely','Missing outcomes are unknown and should be tracked.','A missing observation is not a recorded failure.'),
 Q(0,'When do the bounds widen?','More outcomes are missing.','More decimals are printed.','The colors are changed.','Every unknown can switch between success and failure.','More digits create no observations.'),
 'Twenty people were assigned. Each unobserved result could be a success or failure. Compute extremes over all twenty and compare with the rate among known cases.',
 'Keep successes fixed and increase departures. Explain the change in the complete-case estimate and in the bounds.',
 (a,b)=>{
   const yes=6+3*a,m=[2,4,8][b],lo=yes*5,hi=(yes+m)*5,rate=+(100*yes/(20-m)).toFixed(1);
   return output([['Observed yes',yes],['Missing',m],['Known-case rate',rate+'%'],['All-assigned bounds',lo+'% to '+hi+'%']],
    span('All assigned · '+m+' missing',lo,rate,hi,100,'% among known'));
 },
 [N('Nine successes, four missing and twenty assigned. Maximum possible percent?',65,'percent','Thirteen possible successes divided by twenty.','Count all missing as successes for the maximum.')],
 (i,h)=>{
   const n=100*(1+i),yes=(42+i%6)*(1+i),m=10*(1+i);
   return report(`Of ${n} assigned people, ${yes} are known successes and ${m} are missing. All other outcomes are failures.${h?' A follow-up confirms half the missing outcomes were failures.':''}`,
    N('Original minimum success percent over everyone assigned?',42+i%6,'percent','Use known successes over everyone assigned.','Retain missing people in the denominator.'),
    N('Largest possible success count after the latest information?',yes+(h?m/2:m),'people','Add only unresolved outcomes to observed successes.','Confirmed failures cannot be successes.'),
    ...(h?[N('Remaining width of the percentage bounds?',5,pct,'Half the initial ten percent remains unresolved.','Divide unresolved outcomes by all assignments.')]:[]),
    Q(i,'A colleague reports only finishers. Which concern remains?','Leaving could relate to performance.','Every absence is a failure.','Randomization prevents departures.','Selective loss can distort comparisons after allocation.','Unknown outcomes support several scenarios.'));
 });
 design(62,'Freeze the exclusion rule','Apply a predeclared equipment failure rule and compare a result-driven exclusion.',
 'Mark failures before examining scores.|Some failures overlap with slow trials.|Excluding all slow decisions changes the result.|Keep exploratory exclusions separate from the plan.',
 [ctl('Equipment failures',2,4,6),ctl('Rule','All scored trials','Exclude failures','Also exclude slow')],
 Q(0,'Which exclusion follows a registered equipment rule?','Remove trials with failed timers.','Remove every unfavorable score.','Remove the slowest group after inspection.','The planned criterion concerns equipment status.','Observed outcomes should not define new primary exclusions.'),
 Q(1,'Why report overlap among exclusion reasons?','Avoid counting one trial twice.','Guarantee a higher score.','Make missing records observed.','The union of two sets removes their overlap once.','The same record can satisfy both rules.'),
 'Thirty trials have provisional scores. Eight are slow and two of those also show equipment failure. The primary analysis excludes failed timers only. Slow-only removal is exploratory.',
 'Audit how many additional records an unplanned speed criterion removes. Preserve both denominators.',
 (a,b)=>{
   const fail=2+2*a,removed=[0,fail,fail+6][b];
   return output([['Failures',fail],['Slow only',6],['Rule',['All','Timer only','Either'][b]],['Removed',removed],['Retained',30-removed]],
    stage(fail+' failed timers · '+['all scores','timer rule','either rule'][b],seq(30,j=>box(103+(j%10)*52,148+51*Math.floor(j/10),40,37,j<removed?red:mint)),
      (30-removed)+' retained · '+removed+' removed'));
 },
 [N('Four failures, eight slow and two overlap. Unique exclusions under either rule?',10,'trials','Four plus eight minus two.','Subtract overlap once.',12)],
 (i,h)=>{
   const n=45+3*i,fail=6+i,slow=9+i%3;
   return report(`From ${n} trials, ${fail} failed a timer check. The preregistered rule excludes those only. ${slow} were slow, including three with timer failures.${h?' An exploratory report also removes slow trials.':''}`,
    N('Primary retained trials?',n-fail,'trials','Apply only the prespecified timer criterion.','The primary rule ignores speed.'),
    ...(h?[N('Exploratory retained trials?',n-fail-slow+3,'trials','The overlap has already been removed.','Remove only the additional slow trials.',n-fail-slow)]:[]),
    Q(i,'How should the new speed analysis be labeled?','Exploratory, with the primary result retained','The original preregistered result','The only report if scores improve','Later decisions belong in a transparent secondary analysis.','Calling a new rule original conceals its timing.'));
 });
 design(63,'Which unit was assigned?','Identify the unit of assignment and distinguish observations nested within it.',
 'A single display goes to each crew.|Everyone makes several decisions with it.|The log collects hundreds of responses.|How many independent allocations support the comparison?',
 [ctl('Crews assigned',4,8,12),ctl('Decisions per crew',5,10,20)],
 Q(1,'Each crew receives one randomly assigned display. What is the unit of assignment?','The crew','Each button press','Every person observing the crew','The lottery allocates conditions at crew level.','Repeated responses share a common assignment.'),
 Q(0,'What is a simple analysis for equal-size crews?','Compare crew means by assigned display.','Treat all presses as independent assignments.','Keep only successful crews.','Crew means respect the randomization unit.','Counting presses separately can overstate precision.'),
 'Half of the crews use A and half use B. The same display serves the whole crew. Each small mark denotes one decision inside a larger crew box.',
 'Increase observations without increasing assignments. Explain why trial count alone cannot determine the comparison’s precision.',
 (a,b)=>{
   const n=4*(a+1),d=5*2**b;
   return output([['Crews',n],['Per display',n/2],['Trials per crew',d],['All trials',n*d]],
    stage('Each box is one assigned crew',seq(n,j=>{
      const x=78+(j%4)*144,y=126+Math.floor(j/4)*63;
      return box(x,y,130,55,navy)+seq(d,k=>dot(x+13+11.3*(k%10),y+17+20*Math.floor(k/10),4,j%2?gold:mint));
    }),n+' crews · '+(n*d)+' decisions'));
 },
 [N('Eight crews make twenty decisions each. How many units receive a display?',8,'crews','One display is assigned per crew.','Separate records from allocations.',160)],
 (i,h)=>{
   const n=10+2*i,k=7+i%5;
   return report(`A balanced lottery assigns one display per control room across ${n} rooms. Each logs ${k} calls.${h?' One room in A loses its entire log.':''}`,
    N('How many rooms originally assigned to B?',n/2,'rooms','An equal split allocates half to B.','Use rooms as assignment units.'),
    N('Total planned call records?',n*k,'calls','Each room contributes the same number of records.','Multiply rooms by calls per room.'),
    ...(h?[N('Rooms with recorded outcomes left in A?',n/2-1,'rooms','Only A lost a whole cluster.','Track the missing assigned room in the report.')]:[]),
    Q(i,'Which analysis respects the design?','Compare room averages and account for any missing room.','Treat calls as independent allocations.','Move calls between conditions afterward.','Calls within a room share the assigned treatment.','Individual call counts exaggerate allocation count.'));
 });
 design(64,'A missing condition','Identify estimable contrasts and stress-test an interaction when one complete condition disappears.',
 'An entire condition loses its log.|The remaining three means still matter.|Test a range for the missing cell.|Can we defend the same interaction sign?',
 [ctl('Observed low-load A gain',2,6,10),ctl('Assumed missing mean',42,48,56)],
 Q(1,'Can three means determine an unrestricted four-cell interaction?','No, a cell mean is missing.','Yes, assign zero to the gap.','Yes, reuse the biggest mean.','The interaction depends on all four values.','Missing data do not establish zero.'),
 Q(2,'Which contrast remains observable?','A on minus off under low load','The missing high-load A effect','The full interaction without assumptions','The low-load comparison retains both cells.','A high-load contrast needs both high-load outcomes.'),
 'Four conditions cross prompt A with workload B. The high-load on cell is lost. Insert a hypothetical mean only for sensitivity analysis. Interaction is high gain minus low gain.',
 'Find two plausible missing means that reverse the sign. State what the observed data alone can establish.',
 (a,b)=>{
   const low=2+4*a,missing=[42,48,56][b],contrast=missing-40-low;
   return output([['Low off and on','50 and '+(50+low)],['High off',40],['Assumed high on',missing],['Hypothetical interaction',contrast]],
    matrix('High on is missing · assume '+missing,[50,50+low,40,'—'],'Conditional interaction = '+contrast));
 },
 [N('Low gain six and high off forty. Assumed high on for zero interaction?',46,'points','High gain must also be six.','Add low gain to high off.')],
 (i,h)=>{
   const x=40+i,g=5+i;
   return report(`Low off is 30 and low on is ${30+g}. High off is ${x}. High on is missing. Consider values from ${x+g-4} to ${x+g+6}. Interaction means high gain minus low gain.${h?' A recovered summary narrows the lower bound to '+(x+g+2)+' and leaves the upper bound unchanged.':''}`,
    N('High-on mean that would give zero interaction?',x+g,'points','Set the high gain equal to the observed low gain.','Add low gain to high off.'),
    N('Smallest interaction under the original range?',-4,'points','Evaluate the original low endpoint.','Subtract the zero-interaction threshold from the endpoint.'),
    ...(h?[N('Smallest interaction under the revised range?',2,'points','The lower endpoint is now above the zero threshold.','Use the revised endpoint.')]:[]),
    Q(i,'Which statement survives review?',h?'The revised range implies positive interaction under its assumptions.':'Both signs remain possible under the given range.','Replace the missing mean with zero.','Claim the exact interaction is observed.','Sensitivity conclusions depend on a stated range.','A lost cell may have any plausible mean.'));
 });
 design('PROJECT','Preregister a display trial','Defend a two-factor decision study with counterbalanced schedules and a precision plan.',
 'A dispatch team tests two dashboards.|Cross the alert with workload level.|Balance orders before measuring the decisions.|Register the contrast and its uncertainty.',
 [ctl('Operators per order',4,9,16),ctl('SD of operator contrasts',4,8,12)],
 Q(1,'Each operator sees four conditions. What gives one independent interaction score?','Their own difference of differences','Every individual click','The number of display pixels','All four scores belong to one operator.','Repeated decisions within a person are linked.'),
 Q(2,'Why assign among four balanced orders?','Distribute period and immediate predecessor effects.','Prevent every possible carryover.','Guarantee a larger benefit.','Order balance addresses specified nuisance effects.','Longer-term learning can remain.'),
 'A and B are low-load off and on. C and D are high-load off and on. Assign equal numbers to ABDC, BCAD, CDBA, DACB. Assume independent normal operator contrasts and known SD. The 95% margin is 1.96 × SD ÷ √operators.',
 'Choose a schedule and forecast a margin. Stress-test a larger SD and record what happens if an entire condition is lost. The opening shot provides context only.',
 (a,b)=>{
   const r=[4,9,16][a],sd=4*(b+1),m=+(1.96*sd/Math.sqrt(4*r)).toFixed(3);
   return output([['Per order',r],['Operators',4*r],['Decisions',16*r],['Contrast SD',sd],['Margin rounded to 0.001',m]],
    sequence(r+' per order · SD '+sd,['ABDC','BCAD','CDBA','DACB'],4*r+' operators · margin '+m));
 },
 [N('Four operators per order and a contrast SD of eight. Planned margin?',3.92,'points','Sixteen operators give a standard error of two.','Use operators rather than total decisions.',1.96)],
 (i,h)=>{
   const r=[4,5,7,8,10,14,16,20,25,28,32,35,40][i%13],n=r*r,sd=[8,12,16][(i+(h?1:0))%3],gain=4+i%5;
   return report(`Preregister a fictional dispatch study with ${n} operators in each of four orders. Each receives all four conditions in a counterbalanced order. The reporting order is low load off and on, followed by high load off and on. Pilot means in that listing are 60, 64, 42 and ${46+gain}. Assume independent normal operator interaction scores with known SD ${sd}. Use margin 1.96 × SD ÷ √operators.${h?' A review warns that the high-on log could disappear completely.':' Operators volunteered at one depot.'}`,
    Q(i,'Which primary contrast tests workload dependence?','High alert gain minus low alert gain','Only the largest mean','All four means added together','Two within-load gains define the interaction.','A single cell contains no contrast.'),
    N('How many independent operators enter the plan?',4*n,'operators','Four disjoint order groups contribute their operators.','Each person contributes one interaction score.',16*n),
    N('Pilot interaction in points?',gain,'points','Subtract the low gain of four from the high-load gain.','Calculate on minus off at each load.'),
    N('Planned 95% margin?',+(1.96*sd/(2*r)).toFixed(5),'points','Multiply 1.96 by the known SD and divide by the square root of the total operator count.','Count each operator once across the four groups.',+(1.96*sd/(4*r)).toFixed(5)),
    Q(i+1,'Which details make the plan reproducible?','Freeze assignment, orders, scoring, exclusions and handling of gaps.','Pick an outcome after inspection.','Erase failed sessions silently.','Preregistration describes the intended analysis before outcomes.','Choosing an outcome later invites selective reporting.'),
    Q(i+2,'Which statement belongs in the defense?',h?'A wholly missing condition leaves the full interaction unidentified.':'Bound claims to these volunteers and report order limitations.','Order balance eliminates all carryover.','Treat every click as an independent participant.','Repeated conditions support within-person contrasts with explicit limitations.','Order balance does not undo persistent learning.'));
 },'dashboard');
})(typeof window==='undefined'?globalThis:window);
