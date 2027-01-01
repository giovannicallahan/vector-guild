/* Simulated counters and times. Paired contrasts use fixed units and an
   explicit sign convention. Each advanced case introduces a second adjustment. */
(function(w){
 'use strict';
 const {reading,define,ctl,number:N,choice:Q,report,line:L,box:B,text:T,dot:D,seq:S,fmt:F,mint:M,gold:G,blue:C,red:R,white:W}=w.CourseWorkshop;
 const curves=(a,b,t)=>{const u=i=>i?b:a;return L(115,312,633,312,C)+L(115,85,115,312,C)+S(2,i=>S(4,j=>{
   const y=k=>304-208*Math.pow(u(i)/100,k);
   return L(117+j*125,y(j),117+(j+t)*125,y(j)+(y(j+1)-y(j))*t,i?G:M,4)+D(117+j*125,y(j),6,i?G:M)
 })+T(145+230*i,350,(i?'Gold ':'Mint ')+u(i)+'% kept',i?G:M))+T(643,350,'Delay',C,19)};
 function art({values:[a,b],labels,unit,kind},t){
   if(kind==='retention')return curves(a,b,t);
   const c=[M,G],max=Math.max(1,a,b),x=i=>143+i*430;
   if(kind==='slope')return S(2,i=>T(x(i),104,labels[i],c[i])+T(x(i),339,reading([a,b][i],unit),c[i],24))+L(x(0),294-154*a/max,x(1),294-154*b/max,C,3)+D(x(0),294-154*a/max,11,M)+D(x(0)+430*t,294-154*(a+(b-a)*t)/max,11,G);
   if(kind==='events')return S(2,i=>{let v=[a,b][i];return T(63,108+138*i,labels[i]+' · '+reading(v,unit),c[i],22,'start')+S(Math.max(20,max),j=>D(73+j%20*30,144+i*138+Math.floor(j/20)*28,10,j<Math.round(t*v)?c[i]:'#354862'))});
   if(kind==='race')return S(2,i=>{let v=[a,b][i],y=146+i*122;return T(55,y-30,labels[i],c[i],22,'start')+L(60,y,642,y,'#293f5b',10)+L(60,y,60+t*580*v/max,y,c[i],8)+D(60+t*580*v/max,y,13,W)+T(644,y-30,reading(v,unit),W,22,'end')})+T(360,344,'Elapsed time from the same start',C);
   if(kind==='interval')return S(2,i=>{let v=[a,b][i],z=194+i*56;return T(92+i*536,z+7,reading(v,unit),c[i],20)+L(150,z,150+420*v/max*t,z,c[i],12)+L(150,z-18,150,z+18)+L(150+420*v/max,z-18,150+420*v/max,z+18)+T(360,i?328:121,labels[i],c[i])});
   return S(2,i=>{const v=[a,b][i],h=168*v/max;return B(129+275*i,282-h*t,184,h*t,c[i])+T(221+275*i,307,labels[i],W,21)+T(221+275*i,98,reading(v,unit),c[i],24)})+L(64,282,660,282,W);
 }
 // A changed exercise supplies its own data and alternative explanation.
 function pair(p,k,title,kind,unit,names,axes,model,lesson,story,why,confound){
   // A short recorded cue must never change an answer, explanation or saved case.
   const study=typeof lesson==='string'?lesson:lesson.study;
   const film=typeof lesson==='string'?lesson:lesson.film;
   const delta=unit==='%'?'percentage points':unit;
   const labels=names.split('/'),controls=axes.split('|').map(x=>ctl(...x.split('/'))),[goal,tryIt,interpret,limit]=study.split('|');
   const measure=(x,y)=>{const [a,b]=model(x,y);return {values:[a,b],labels,unit,kind}};
   const [left,right]=measure(0,0).values;
   const pick=(n,[ask,key,a,b,ex])=>Q(n,ask,key,a,b,ex,limit);
   const nudge='Use the named comparison. Keep both values in '+unit+'.';
   define('U13-P0'+p,k,{title,goal,controls,lines:film,art,
    run(x,y){
     const result=measure(x,y),[a,b]=result.values;
     return {model:result,rows:[[labels[0],reading(a,unit)],[labels[1],reading(b,unit)],['Second − first',reading(F(b-a),delta)]],
      task:tryIt,note:(a===b?'The readings coincide. ':labels[b>a?1:0]+' is higher by '+reading(F(Math.abs(b-a)),delta)+'. ')+interpret};
    },
    prediction:pick(k,why),reason:pick(k+1,confound),
    guide:[{...N(`${labels[0]} ${reading(left,unit)} · ${labels[1]} ${reading(right,unit)}. What is ${labels[1]} minus ${labels[0]}?`,
      F(right-left),delta,`Subtract ${left} from ${right}. ${interpret}`,
      'Start with the second opening reading and subtract the first. Keep the sign.'),
      reference:'Use the two opening readings below. The live table and any pinned run can show different settings.'}],
    caseAt(i,b){
     const [scene,ask,answer,proof,clue]=story(i%7+1,b);
     return report(scene,N(ask,answer,unit,proof,clue||nudge),pick(i+4,b?confound:why));
    }
   });
 }
 const A=(...args)=>pair(2,...args),H=(...args)=>pair(3,...args),J=(...args)=>pair(4,...args);
 A(41,'The long watch','slope','ms','Early/Late','Block length/5 min/15 min/25 min|Rest/None/Brief',(x,y)=>[302,302+30*x+18-18*y],
  'Watch one operator across equal sets of signals.|Change the watch length, then allow a break.|Only the late block includes the break.|A change within a shift can also reflect changing tasks.',
  (n,b)=>[`First-block mean 310 ms. Last block ${310+n*9} ms. ${b?'A matched control slowed by 4 ms.':''}`,b?'Excess slowing beyond the control?':'Last minus first latency?',9*n-(b?4:0),'Find the within-shift difference, then remove any control change.'],
  ['Which reading can show slowing?','Late minus early time','Total minutes on duty','Signal count alone','Response time and time on duty use different units.'],
  ['What else should be matched?','Signal difficulty','Only the shift name','Number of screen colors alone','Harder late signals can also slow responses.']);
 A(42,'A blink in the log','events','trials','Below cutoff/Lapses','Lapse rule/Over 500 ms/Over 700 ms|Long responses/2/5/8',(x,y)=>[4*x,2+3*y+4*(1-x)],
  {study:'Classify responses with a declared cutoff.|Move the threshold past four 600 ms responses.|The remaining slow trials took 800 ms.|A lapse label is operational and says little about its cause.',
   film:'Classify responses with a declared cutoff.|Four trials took six hundred milliseconds.|Raise the cutoff to seven hundred.|A cutoff alone cannot explain a lapse.'},
  (n,b)=>[`There are ${n+2} trials at 820 ms, ${n} at 600 ms and 3 at exactly 500 ms. Count only times above ${b?700:500} ms.`,'Lapses under this rule?',b?n+2:2*n+2,'Equality does not exceed a strict threshold. Count each qualifying trial once.','Check the word above.'],
  ['Raise a cutoff on the same data. What can happen to the count?','It stays level or falls','It must rise','It always doubles','Raising the bar admits no new trials.'],
  ['How should sites compare their logs?','Rescore using the same rule','Compare different thresholds silently','Delete every slow trial','Use common criteria before explaining a difference.']);
 A(43,'The silent beacon','events','signals','Hits/Misses','Signal opportunities/12/18/24|Detection/One half/Two thirds/All',(x,y)=>{let k=x+2,v=[3,4,6][y];return [k*v,k*(6-v)]},
  'Count rare target events rather than empty scans.|Change how many true beacons arrive.|Hits plus misses exhaust the true signals.|False alarms are measured on empty scans separately.',
  (n,b)=>[`Of ${n+12} true targets, 8 were detected. ${b?'Three false alarms came on empty scans. Two missed targets were later verified as detections.':''}`,'Unresolved misses?',n+4-(b?2:0),'Subtract verified hits from actual targets. False alarms never enter that denominator.'],
  ['What is the hit-rate denominator?','Actual targets','All button presses','Only the misses','Only a real target offers a chance to hit.'],
  ['What reveals indiscriminate responding?','False alarms on empty scans','Hits alone','Screen brightness alone','Pressing on every scan raises both rates.']);
 A(44,'Vigilance board review','interval','ms','Watch change/Control change','Late delay/8 ms/22 ms/38 ms|Matched trend/8 ms/16 ms',(x,y)=>[[8,22,38][x],8+8*y],
  'Two crews report a slower second half.|Compare changes from each crew’s own start.|A shared delay can explain part of the watch effect.|One pair of crews cannot establish a stable trend.',
  (n,b)=>[`The watch slows by ${14+3*n} ms. Two comparable control crews slow by 8 and 12 ms. ${b?'Use their average.':'Use the first comparison crew.'}`,'Watch change beyond the benchmark?',14+3*n-(b?10:8),'Subtract the specified common trend. Compare this contrast across independent shifts.'],
  ['What challenges a time-on-task account?','A matched crew shows the same change','A repeat in longer shifts','More signals per hour alone','Equal trends leave no differential trend.'],
  ['How to check whether the contrast is stable?','Repeat across independent shifts','Copy the same file twice','Keep only the slowest shift','Replicate the unit being compared.']);
 A(51,'Two channels, one operator','race','ms','Single/Dual','Radio load/Quiet/Busy/Continuous|Display/Plain/Dense',(x,y)=>[290+y*80,310+x*40+y*80],
  'Track a visual signal alone and with radio duty.|Hold the display fixed while increasing radio load.|Subtract the same visual task performed alone.|A dual-task cost need not locate a bottleneck.',
  (n,b)=>[`Visual-only responses take 350 ms. With radio duty they take ${350+n*12} ms. ${b?'A slower key adds 6 ms only in the dual block.':'Radio-only responses take 210 ms.'}`,'Visual cost after any stated equipment adjustment?',12*n-(b?6:0),'Compare visual with visual, then remove the added key time.'],
  ['Which comparison isolates a visual cost?','Dual visual vs single visual','Dual visual vs single radio','Total presses across tasks','The baseline must preserve the target task.'],
  ['How can a participant hide the cost?','Neglect the radio task','Keep both hit rates high','Match key latency','Check both tasks for priority shifts.']);
 A(52,'Rule switch at the gate','race','ms','Repeat/Switch','Warning/None/Long|Rule difficulty/Low/High',(x,y)=>[360+y*85,440+y*85-x*50],
  'Sort beacons by color or by shape.|Compare switch trials with repeats in a mixed block.|Advance warning reduces the simulated switch cost.|Pure blocks also remove the need to hold two rules.',
  (n,b)=>[`Pure repetitions take 320 ms. Mixed repeats take 360 ms. Mixed switches take ${360+15*n} ms. ${b?'Estimate the cost relative to pure trials.':'Isolate the local switch cost.'}`,b?'Combined mixing and switching cost?':'Switch cost?',15*n+(b?40:0),'Switch minus mixed repeat isolates local switching. Switch minus pure includes mixing.'],
  ['Which baseline isolates switching?','Mixed repeats','Pure repeats','All trials together','Keep rule uncertainty in both conditions.'],
  ['What does mixed repeat minus pure estimate?','Mixing cost','Local switching cost','Error count','Neither type of trial changes rule.']);
 A(53,'Practice versus interference','slope','ms','Initial cost/Later cost','Dual gain/10 ms/30 ms/50 ms|Single gain/10 ms/20 ms',(x,y)=>[70,70-20*x+10*y],
  'Both tasks get faster with practice.|Vary the improvement of each condition.|A smaller cost needs a larger improvement on dual trials.|Check accuracy before calling faster performance learning.',
  (n,b)=>[`The original dual cost is 100 ms. Dual performance improves by ${10*n} ms and single performance improves by ${b?15:5} ms.`,'New dual cost?',100-10*n+(b?15:5),'Subtract dual gains from the cost, then add back the gains on single trials.'],
  ['Equal gains in both conditions do what to the gap?','Keep it fixed','Erase it','Double it','A shared shift cancels.'],
  ['Which comparison rules out a speed-only improvement?','Check errors in both phases','Discard errors before scoring','Check only the best time','Faster responses may trade away accuracy.']);
 A(54,'The baseline tribunal','interval','ms','Matched task/Combined task','Response/Voice/Key|Secondary task/Tones/Tracking',(x,y)=>[470-120*x,515-120*x+36*y],
  'A report compares voice and key trials.|Match the response method before adding a task.|Voice onset has a different baseline here.|Recheck each channel for sacrificed accuracy.',
  (n,b)=>[`Single key 320 ms, single voice 440 ms. Dual key ${320+8*n} ms, dual voice ${440+11*n} ms.`,b?'Voice cost minus key cost?':'Dual voice cost?',b?3*n:11*n,'Compute a separate within-channel contrast before comparing costs.'],
  ['Why match the response channel?','Avoid confusing output latency with interference','Double the sample','Guarantee equal accuracy','The channels have different single-task times.'],
  ['What would support response-specific interference?','Different dual costs after matching baselines','Different raw single times','A larger monitor','Contrast differences, not raw speeds.']);
 A(61,'The price of a deadline','events','errors','Untimed/Timed','Deadline/Loose/Tight/Very tight|Practice/No/Yes',(x,y)=>[4-y,5+x*4-2*y],
  'Impose a response deadline on twenty searches.|Count errors as the allowed time shrinks.|The simulated crew can respond faster by guessing.|Record accuracy and latency for every condition.',
  (n,b)=>[`Out of 40 trials each, an untimed crew misses 3 and a rushed crew misses ${n+5}. ${b?'Two rushed trials were scoring errors and actually correct.':''}`,'Extra errors attributable to the timed record after corrections?',n+(b?0:2),'Correct the count before taking the difference.'],
  ['What would weaken a speedup claim?','Accuracy drops under the deadline','Fewer errors at the same speed','Matched stimuli','Faster guesses need not signal better perception.'],
  ['How can the conditions be compared fairly?','Compare time at a common accuracy target','Delete slow correct trials','Keep only the fastest person','Constrain one outcome while comparing the other.']);
 A(62,'The stiff response key','race','ms','Easy key/Stiff key','Travel/Short/Long|Evidence/Strong/Weak',(x,y)=>[280+y*90,314+y*90+40*x],
  'Timing includes the hand movement.|Increase key travel while keeping evidence fixed.|A fixed motor delay shifts observed latency.|An independent motor-only trial can estimate that shift.',
  (n,b)=>[`Search with the stiff key takes ${400+n*8} ms, against 400 ms with an easy key. A tap-only calibration shows ${b?18:6} ms additional travel time.`,'Remaining search difference after calibration?',8*n-(b?18:6),'Subtract the motor contrast from the observed contrast. A negative remainder reverses direction.'],
  ['What can delay a press with identical evidence?','Longer key travel','Better measurement precision alone','Changing the file name','Movement occurs after the decision.'],
  ['What assumption does subtraction need?','Motor delays combine additively','Every correct response is a guess','The two keyboards are identical','An interaction between task and movement breaks simple subtraction.']);
 A(63,'Reverse the order','slope','ms','AB contrast/BA contrast','Condition delay/25 ms/50 ms|Fatigue/None/15 ms/25 ms',(x,y)=>{let k=[0,15,25][y];return [25+25*x+k,25+25*x-k]},
  {study:'One crew tries A first, the other tries B first.|Make the second task slower through fatigue.|Fatigue enters the B minus A contrast with opposite signs.|Equal groups cancel this additive order effect.',
   film:'One crew starts with A. The other starts with B.|Make the second task slower through fatigue.|The order flips the effect on B minus A.|Equal groups cancel this additive order effect.'},
  (n,b)=>[`In AB order, B minus A is ${10*n+6} ms. In BA order it is ${10*n-6} ms. ${b?'There are twice as many AB participants. Use equal weights for the two orders.':'The groups are equal.'}`,'Order-balanced B minus A?',10*n,'Average the two order-specific contrasts, preserving the B minus A direction.'],
  ['Why reverse the order?','Separate position from task','Force identical responses','Remove every group difference','The same condition appears first and second.'],
  ['What may survive equal balancing?','An order-dependent carryover unique to A','A common additive period delay','The shared clock origin','Condition-specific carryover need not cancel.']);
 A(64,'Is attention the bottleneck?','interval','ms','Search delay/Tap delay','Cue/Valid/Neutral/Misleading|Motor load/10 ms/40 ms',(x,y)=>[15+25*x+30*y,10+30*y],
  'A team blames every delay on divided attention.|Compare an audiovisual search with a tap-only control.|A residual cost survives when misleading cues slow search.|Residual interference still permits multiple mechanisms.',
  (n,b)=>[`Dual search adds ${20+6*n} ms. Dual tapping adds 20 ms. ${b?'The search group also has a measured 5 ms second-period cost.':'Orders are balanced.'} Errors are equal.`,'Delay left after stated controls?',6*n-(b?5:0),'Subtract the output cost and any known period effect.'],
  ['What contradicts a purely motor explanation?','A reproducible excess after motor matching','An equal tap delay','Fewer observations','An output-only account predicts no search excess under matched demands.'],
  ['What next test targets a cue account?','Vary cue validity with motor demands fixed','Change both cues and keys','Drop trials with incorrect cues','Isolate validity and collect times and errors.']);
 H(61,'Fading signals','retention','%','Mint kept/Gold kept','Mint/50%/75%/90%|Gold/25%/50%/75%',(x,y)=>[[50,75,90][x],[25,50,75][y]],
  {study:'A constant fraction survives each delay.|Change one retention fraction and follow the four intervals.|The fraction acts on the remaining trace.|This model describes synthetic percentages, not a law of human memory.',
   film:'A constant fraction survives each delay.|Change one retention fraction and follow the four intervals.|The fraction acts on the remaining trace.|Simulated recall rates can differ from real ones.'},
  (n,b)=>[`Start at ${16+8*n}% recall. Retain half the remaining recall each period, with no rehearsal.`,b?'Recall after three periods?':'Recall after two periods?',(16+8*n)/(b?8:4),'Halve the current value once for each period. Do not subtract 50 points.'],
  ['Which quantity is constant?','Fraction retained per period','Number forgotten per period','Final score','A multiplicative rule changes the size of the loss.'],
  ['Which new data can distinguish constant and fractional losses?','Several delayed scores','Only the initial score','Only a schedule label','A single shared starting point has no curvature.']);
 H(62,'Whose average?','bars','items','First learner/Second learner','First routine/Read/Test|Second routine/Read/Test/Space',(x,y)=>[9+6*x,[12,13,18][y]],
  'Two learners use different routines.|Compare individual counts before computing a mean.|The average can hide very different results.|Replicate matched comparisons within learners.',
  (n,b)=>[`One learner recalls ${n+5} items. A second recalls ${n+11}. ${b?'A third recalls '+(n+17)+' items.':''} Weight each learner once.`,'Mean items recalled per learner?',n+(b?11:8),'Add one score per learner and divide by the number of learners.'],
  ['Does a mean of twelve imply everyone got twelve?','No, offsetting scores can average twelve','Yes for two learners','Yes for equal weights','The mean retains no spread information.'],
  ['How can a group difference reflect learner mix?','Initial ability varies across groups','All learners have identical baselines','A score was labeled clearly','Match or adjust pre-study ability.']);
 H(63,'Testing the curve','bars','items','Predicted/Observed','Forecast/8/12/16|Held-out count/9/13/17',(x,y)=>[8+4*x,9+4*y],
  'A model must predict withheld recall.|Compare observed items with the forecast.|A positive residual means an underprediction.|Check both direction and size of errors across delays.',
  (n,b)=>[`A 30-item list yields ${b?14:14+n} recalled. The model predicted ${b?14+n:14}.`,'Signed residual, observed minus predicted?',b?-n:n,'The sign distinguishes overprediction from underprediction.','Start with the actual response.'],
  ['When is the residual negative?','The prediction is too high','The prediction is too low','The two agree','Observed minus predicted changes sign at equality.'],
  ['Why hold trials out?','Test generalization','Guarantee a lower error','Revise the model on every test trial','Training fit can reward overfitting.']);
 H(64,'A delayed verdict','interval','items','Model A error/Model B error','Observed/8/12/16|Test delay/Day 2/Day 7',(x,y)=>{const k=8+4*x;return [Math.abs(k-16+4*y),Math.abs(k-13+6*y)]},
  {study:'Two forecasts compete on unseen counts.|Day two predicts 16 and 13, day seven predicts 12 and 7.|Smaller absolute error wins that comparison.|A narrow lead may reverse when the cohort changes.',
   film:'Day two forecasts are sixteen and thirteen.|By day seven, they drop to twelve and seven.|Smaller absolute error wins that comparison.|A narrow lead may reverse when the cohort changes.'},
  (n,b)=>[`On unseen lists the absolute errors for A are ${n}, ${n+2}. For B they are 3 and 5. ${b?'A third list adds errors of 5 for A and 1 for B.':''}`,'Total absolute error of A minus total for B?',2*n-6+(b?4:0),'Sum the absolute errors inside each model, then subtract totals. Negative favors A.'],
  ['What could reverse the ranking?','A new recall sample','Relabeling both axes','Adding zero to both totals','Forecast quality is measured with sampling variability.'],
  ['How would you report a close result?','Give paired errors and uncertainty','Declare a universal winner','Hide the delayed interval','Keep model comparisons paired across lists.']);
 J(61,'The choice before this one','events','choices','After left/After right','History effect/None/Repeat/Switch|Left preference/Low/High',(x,y)=>{let k=[0,4,-4][x];return [8+3*y+k,8+3*y-k]},
  'Count left choices after each prior direction.|Keep twenty opportunities in each group.|Repeating a response differs from preferring left.|Check whether stimulus order predicts both choices.',
  (n,b)=>[`In 30 trials after left there are ${12+n} left choices. After right, ${b?10:12} of 30 choices are left.`,'Excess left choices after left?',n+(b?2:0),'Compare counts at equal opportunity. A positive gap is consistent with repetition.'],
  ['What would a fixed left preference alone predict?','Similar rates after each direction','Perfect repetition','Zero left choices','A fixed preference has no history term.'],
  ['Why shuffle stimulus order?','Break serial stimulus patterns','Force alternating responses','Remove all noise','Successive stimuli may themselves repeat.']);
 J(62,'A tail in the clock','race','ms','Median/Mean','Slowest of five/400/600/900|All keys/Normal/+50 ms',(x,y)=>{const k=[400,600,900][x];return [300+50*y,(1100+k)/5+50*y]},
  {study:'Four sorted times are 200, 250, 300 and 350 ms.|Lengthen only the fifth response.|The middle value remains 300 before a common offset.|A few slow trials can lift a mean without shifting the median.',
   film:'Sort five response times from fast to slow.|Lengthen only the fifth response.|The median holds until all times shift.|One slow trial can still raise the mean.'},
  (n,b)=>[`Sorted times are 200, 250, 300, 350 and ${400+n*25} ms. ${b?'A calibration lowers every time by 10 ms.':''}`,b?'Corrected mean latency?':'Mean minus median?',5*n+(b?290:0),'All five terms enter the mean. The third sorted term is the median.','Sum the five measurements first.'],
  ['Which statistic changes as the maximum alone rises?','Mean','Median','Minimum','Only one of these uses the magnitude of every observation.'],
  ['Which check exposes a slow tail?','Plot quantiles','Record just the winner','Report only the minimum','Upper quantiles describe the slow responses.']);
 J(63,'Two roads to the same delay','race','ms','Deliberation/Movement','Evidence/Weak/Strong|Key travel/Short/Long',(x,y)=>[320-100*x,80+100*y],
  'A response combines a decision and a movement.|Trade evidence quality against key travel.|Different components can produce the same total.|A separate movement task can distinguish the mechanisms.',
  (n,b)=>[`Total response takes ${390+n*10} ms. Movement-only trials take ${b?120:90} ms. Assume independent additive stages.`,'Estimated deliberation time?',300+n*10-(b?30:0),'Subtract the separately measured movement duration.','Component times sum to the total.'],
  ['What follows from equal total times?','Stage times may differ','Each stage must match','Evidence is identical','Opposite changes can cancel.'],
  ['What discriminates these accounts?','Manipulate movement alone','Duplicate the average','Change all conditions together','An isolated manipulation tests the motor component.']);
 J(64,'Challenge the strategy story','slope','ms','Observed shift/Motor estimate','Dual effect/30/60/90|Motor effect/15/45/75',(x,y)=>[30+x*30,15+30*y],
  'A crew claims a new strategy under load.|Compare the dual effect with measured motor slowing.|A residual needs a predeclared decision threshold.|Even a large residual leaves rival explanations.',
  (n,b)=>[`The preregistered trigger is a residual of at least 20 ms. A dual task costs ${20+7*n} ms, movement costs 20 ms. ${b?'A separate order estimate contributes 3 ms.':''}`,'Signed distance from the trigger after adjustment?',7*n-(b?23:20),'Subtract movement, order if stated, then the trigger. A nonnegative margin qualifies.','Report distance from the threshold, not raw delay.'],
  ['What does a residual of zero suggest?','The measured movement cost suffices','A strategy change is proven','The movement control failed','The difference is explained under the additive model.'],
  ['What supports a credible decision test?','Declare the threshold before inspection','Pick the threshold nearest the data','Remove borderline cases','A prospective rule limits selective reporting.']);
})(typeof window==='undefined'?globalThis:window);
