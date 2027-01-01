/* Synthetic discrimination experiments. Frame descriptions never rely on color alone. */
(function(w){
 'use strict';
 const {define,ctl,number:N,choice:Q,report:brief,line:L,box:B,text:T,dot:D,seq:S,fmt:F,mint:M,gold:G,blue:C,red:R,white:W}=w.CourseWorkshop;
 const study=(p,clip,s)=>define('U13-P0'+p,'PROJECT',{clip,...s});
 study(1,'retina',{
  title:'The two moons of Vela',goal:'Place rival size cues in conflict, then predict what would distinguish their effects.',
  lines:'Two disks share the same visual diameter.|The upper disk sits between converging rails.|Move the rails without moving either disk.|A depth rule and a local surround rule can now disagree.',
  controls:[ctl('Rail convergence','None','Moderate','Strong'),ctl('Upper neighbors','Absent','Small','Large'),ctl('Disk diameter',40,52,64)],
  run(a,b,c){
   const d=40+12*c,x=d+6*a,y=d+[0,5,-5][b];
   return {model:{a,b,d},rows:[['Physical diameters',d+' and '+d+' px'],['Depth prediction',x+' px'],['Surround prediction',y+' px'],['Prediction gap',x-y+' px']],
    task:'Change the neighbors and leave the rails alone. Which model follows your change?',
    note:'Numbers are rival predictions of matching diameter. Your own percept may differ. '+(x===y?'At this setting the two accounts agree.':'A new matching trial can discriminate them.')};
  },
  art({a,b,d},t){
   let s=45+60*a*t;
   return S(2,i=>L(i?675:45,353,i?720-s:s,80,C,6))+S(7,i=>{let y=88+i*42,x=s-(s-45)*(y-80)/273;return L(x,y,720-x,y,'#28425f',2)})+
    (b?S(8,i=>D(360+80*Math.cos(.7854*i),165+80*Math.sin(.7854*i),b===1?12:30,'#506996')):'')+
    D(360,165,d/2,G)+D(360,305,d/2,G)+T(84,126,'A',M,28)+T(84,305,'B',M,28)+T(642,208,d+' px',M);
  },
  prediction:Q(1,'Increase only convergence. Which model changes?','Depth','Surround','Neither','Only the depth rule reads rail geometry.'),
  reason:Q(2,'What remains physically equal?','The disk diameters','The predicted ratings','Every rail separation','The two drawn disks use the same radius.'),
  guide:[N('With strong convergence (+12) and large neighbors (−5), depth minus surround?',17,'px','Subtract a negative adjustment.','Both start from the same physical diameter.')],
  caseAt(i,b){
   const k=i%8+3,v=b?-3:2,d=40+2*(i%5);
   return brief(`A new display uses identical ${d} px disks. Depth predicts an upper match ${k} px larger. Surround predicts a match ${Math.abs(v)} px ${v<0?'smaller':'larger'}. The median observed match is ${d+k-1} px.`,
    Q(i,'Which quantity should be measured?','Adjusted matching diameter','Rail count alone','Display serial number','Adjust a comparison disk until it appears equal.'),
    Q(i+1,'Which trial isolates depth?','Move rails only','Resize disks and neighbors','Change every feature','Keep the local surround constant.'),
    N('Depth prediction?',d+k,'px','Add the stated enlargement.','Start at the common diameter.'),
    N('Absolute depth prediction error?',1,'px','Find the magnitude of prediction minus observation.','A median still has sampling uncertainty.'),
    N('A second lab uses the recorded disk diameter and surround adjustment. What matching diameter should it reproduce?',d+v,'px',
      `Record the ${d} px disk diameter and the signed surround adjustment. The rerun should give ${d} ${v<0?'−':'+'} ${Math.abs(v)} = ${d+v} px.`,
      'Start with the physical disk diameter. Which way does the neighbor effect shift it?'),
    N('Depth minus surround prediction?',k-v,'px','The gap measures disagreement. Test again with cue order counterbalanced.','A larger gap gives more room to distinguish accounts.'));
  }
 });
 study(2,'focus',{
  title:'Radar and radio',goal:'Evaluate a cue benefit while tracking motor time and missed targets independently.',
  lines:'A tone suggests which side to search.|A misleading cue delays visual search.|A stiff button delays every response.|Choose a cue using adjusted times and errors.',
  controls:[ctl('Cue','Valid','Neutral','Misleading'),ctl('Response','Soft key','Stiff key'),ctl('Instruction','Accurate','Fast')],
  run(a,b,c){
   const base=420+a*50-c*70,motor=80+40*b,miss=1+a+c*4;
   return {model:{a,base,motor,miss},rows:[['Total time',base+motor+' ms'],['Tap-only time',motor+' ms'],['Adjusted time',base+' ms'],['Missed signals',miss+' / 20']],
    task:'Pin a valid trial. Change cue direction, then adjust the key. Separate changes in search from changes in movement.',
    note:c?'The fast rule sacrifices four detections in this example.':'For this synthetic rule the tap delay is additive. Test that assumption with separate calibration trials.'};
  },
  art({a,base,motor,miss},t){
   let x=80+.76*base;
   return S(2,i=>B(184+i*211,91,148,81,'#142d47')+D(258+i*211,131,i?20:9,i?G:C))+T(352,145,['→','·','←'][a],M,40)+B(80,203,base*.76,34,M)+B(x,203,motor*.76,34,G)+D(80+(base+motor)*.76*t,220,7,'#142437')+
    T(150,269,'Search '+base+' ms',M)+T(516,269,'Key '+motor+' ms',G)+S(20,i=>D(94+28*i,309,9,i<miss?R:C))+T(360,354,miss+' misses in 20 targets');
  },
  prediction:Q(1,'A slower key changes which readings?','Raw and motor time','Adjusted time alone','Miss count only','The tap-only control tracks the same delay.'),
  reason:Q(2,'Why record errors?','Rushed guesses can look fast','Errors equal motor time','They reveal duration directly','Report both speed and accuracy.'),
  guide:[N('Search response 590 ms, motor control 120 ms. Adjusted time?',470,'ms','Remove the calibrated movement estimate.','Subtract the control.')],
  caseAt(i,b){
   let k=25+i%9*5,m=b?50:20;
   return brief(`Valid cue: total 520 ms, tap 100 ms and 3 misses in 40. Invalid cue: total ${520+k+m} ms, tap ${100+m} ms and ${b?1:6} misses in 40. Assume additive tap costs.`,
    Q(i,'Which comparison measures cue cost?','Invalid minus valid adjusted time','Valid hits plus invalid hits','A single reaction time','Hold the target and response task constant.'),
    N('Valid adjusted time?',420,'ms','Remove the valid tap baseline.','Use the same condition for both terms.'),
    N('Invalid adjusted time?',420+k,'ms','Subtract the invalid tap-only time.','Do not reuse the other key baseline.'),
    N('Invalid minus valid misses?',b?-2:3,'misses','Subtract counts on equal trial totals.','Preserve the sign.'),
    Q(i+1,'What rerun would best check this result?','Counterbalance keys and cue order','Run valid trials first every time','Give each condition a different target','Separate cue and motor effects.'),
    N('Cue cost after motor adjustment?',k,'ms','Report the adjusted gap alongside both error rates.','Difference the two residuals.'));
  }
 });
 study(3,'library',{
  title:'A study calendar under test',goal:'Compare two equal-time schedules on delayed recall and audit an unseen prediction.',
  lines:'Two schedules contain three equal study periods.|Separate the sessions without adding study time.|The two rules give different retention forecasts.|Score them using a list withheld from model fitting.',
  controls:[ctl('Session gap','0 days','1 day','3 days'),ctl('Test after','1 day','7 days'),ctl('Held-out list','Quartz','Juniper')],
  run(a,b,c){
   const days=[0,1,3][a],flat=16-6*b,spaced=flat+days*(1+b),y=flat+days*2+(c?1:-1);
   return {model:{days,flat,spaced,y,b},rows:[['Final session','Day '+2*days],['Fixed / gap model',flat+' / '+spaced+' items'],['Actual recall',y+' / 24'],['Absolute errors',Math.abs(y-flat)+' / '+Math.abs(y-spaced)]],
    task:'Change the test delay, then compare both schedules on a second list. Which prediction misses by less?',
    note:'The schedules use equal minutes. Delay is measured from the last session. One held-out list cannot settle every schedule.'};
  },
  art({days,flat,spaced,y,b},t){
   const test=2*days+(b?7:1);
   return L(65,145,654,145,C)+S(3,i=>D(74+42*i*days,145-(days?0:23*i),10,M))+D(74+42*test*t,145,9,G)+T(100,194,'Start',C)+T(482,194,'Test on day '+test,G)+S(3,i=>{const n=[flat,spaced,y][i];return T(151,239+i*48,['Fixed','Gap','Observed'][i],W,21,'end')+B(174,220+i*48,n*19,24,[C,M,G][i])+T(201+n*19,240+i*48,n)});
  },
  prediction:Q(2,'Increase the gap without adding sessions. What stays fixed?','Study minutes','Calendar duration','Every model prediction','The schedule holds three equal periods.'),
  reason:Q(1,'Why use a new list?','Test generalization','Maximize training fit','Guarantee perfect recall','The held-out count was unavailable while fitting.'),
  guide:[N('A forecast of 13 items meets an observation of 17. Absolute error?',4,'items','Take the magnitude of the miss.','Count the item gap.')],
  caseAt(i,b){
   const g=1+i%7,s=b?4:3,n=6+i%6;
   return brief(`Use ${s} sessions of 12 minutes from day zero, ${g} ${g===1?'day':'days'} apart. Test 7 days after the last. On a withheld list the fixed schedule model forecasts ${n} items and the spacing model ${n+4}. The result is ${n+(b?1:3)} items.`,
    N('Total study time?',12*s,'min','Count session minutes, excluding gaps.','Each session takes 12 minutes.'),
    N('Day of final session?',g*(s-1),'day','The first session starts at zero.','Intervals are one fewer than sessions.'),
    N('Absolute error of spacing model?',b?3:1,'items','Compare the spacing forecast with the unseen result.','Absolute errors are nonnegative.'),
    Q(i,'What would narrow uncertainty?','Replicate with new, comparable lists','Reuse the same items immediately','Keep only the best list','Independent lists test item sensitivity.'),
    N('Another team repeats the schedule from day zero. On which day must it test recall?',g*(s-1)+7,'day',
      `Record the session dates and the delay from the last session. Testing falls on day ${g*(s-1)} + 7 = ${g*(s-1)+7}.`,
      'Measure the test delay from the final study session.'),
    Q(i+1,'Which prediction was closer on this list?',b?'Fixed':'Spacing','Both exact',b?'Spacing':'Fixed','Limit the conclusion to the tested delay and list.'));
  }
 });
 study(4,'junction',{
  title:'Commit before the signal',goal:'Preregister a dual-load contrast and test a rival movement explanation.',
  lines:'A dual task delays a choice response.|Movement may explain part of the delay.|Set a minimum residual before reading new data.|Apply the rule even when the effect narrowly misses.',
  controls:[ctl('Load cost','20 ms','45 ms','70 ms'),ctl('Motor cost','10 ms','25 ms','50 ms'),ctl('Minimum residual','15 ms','30 ms')],
  run(a,b,c){
   const full=20+25*a,m=[10,25,50][b],d=full-m,h=15+15*c;
   return {model:{full,m,d,h},rows:[['Observed',full+' ms'],['Motor estimate',m+' ms'],['Residual',d+' ms'],['Rule ≥ '+h+' ms',d>=h?'Met':'Below']],
    task:'Hold the rule still and vary motor cost. Check whether the same observation supports the same decision.',
    note:d>=h?'A follow-up qualifies. A positive residual alone cannot identify a strategy.':'Check the sign. A residual below the cutoff leaves the preregistered trigger unmet.'};
  },
  art({full,m,d,h},t){
   const x=v=>265+5*v;
   return L(x(-38),224,x(82),224,C)+L(x(0),199,x(0),249,W)+T(x(0),278,'0 ms')+L(x(h),93,x(h),257,G,4)+T(x(h),85,'Gate '+h+' ms',G)+L(x(0),145,x(full),145,C,10)+L(x(full),176,x(full-m*t),176,R,9)+D(x(full-m*t),224,14,d>=h?M:R)+T(360,337,`${full} − ${m} = ${d} ms`,W,27);
  },
  prediction:Q(3,'Raising the threshold changes what?','Which results qualify','The observed raw time','The measured motor cost','An interpretation rule cannot alter existing observations.'),
  reason:Q(1,'When should the primary threshold be fixed?','Before examining the test data','After finding the best result','Only when results conflict','A prospective rule limits selective reporting.'),
  guide:[N('Load 45 ms, motor 25 ms, criterion 15 ms. Margin?',5,'ms','Subtract motor, then criterion.','Use a signed margin.')],
  caseAt(i,b){
   const k=6+i%8*5,h=b?24:16,e=b?5:0;
   return brief(`Choice means 350 and ${370+k} ms under single and dual load. Tapping means 180 and 200 ms. Remove ${e} ms of documented order cost from the choice contrast only. Trigger a follow-up at residual ≥ ${h} ms.`,
    Q(i,'What can this study evaluate?','Excess delay beyond movement and order','A unique internal strategy','Permanent ability','Other mechanisms may explain any excess.'),
    N('Raw choice cost?',20+k,'ms','Subtract single from dual.','Use the choice pair.'),
    N('Motor cost?',20,'ms','Use the tap-only comparison.','Use the tap pair.'),
    N('Adjusted residual?',k-e,'ms','Remove both nuisance contrasts from the raw choice cost.','Apply order correction once.'),
    Q(i+1,'What record permits a rerun?','Cell means, exclusions, rule and order adjustment','Only the passing result','A revised threshold chosen afterward','Specify the judgment rule and every adjustment.'),
    Q(i+2,'Under the declared rule?',k-e>=h?'Schedule follow-up':'Below threshold','Motor account disproved',k-e>=h?'Below threshold':'Schedule follow-up','Equality qualifies. Avoid claims about an unmeasured strategy.'));
  }
 });
})(typeof window==='undefined'?globalThis:window);
