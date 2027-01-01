/* U13-P05. Small explicit models. Parameters illustrate hypotheses and
   never estimate traits of a player. All observations are synthetic. */
(function(w){
 'use strict';
 const {reading,define,ctl,number:N,choice:Q,report,line:L,box:B,text:T,dot:D,seq:S,fmt:F,mint:M,gold:G,blue:C,red:R,white:W}=w.CourseWorkshop;
 const pid='U13-P05';
 const controls=s=>s.split('|').map(row=>ctl(...row.split('/')));
 const palette=[M,G,C,R];
 function plot({series:y,style,labels,unit},t){
   const lo=Math.min(0,...y),hi=Math.max(1,...y),count=y.length;
   const X=j=>78+(j+.5)*565/count,Y=v=>282-169*(v-lo)/(hi-lo);
   const row=(v,j)=>T(X(j),334,labels[j],W,19);
   if(style==='tree'){
     return T(360,103,'Paths through the model',W)+S(count,j=>{
       const x=X(j),c=palette[j%4];
       return L(360,146,x,244,c,3)+D(360+(x-360)*t,146+t*98,7,c)+B(x-79,244,158,52,'#173553')+T(x,278,reading(y[j],unit),c)+row(y[j],j);
     })+D(360,145,11,W);
   }
   if(style==='race'){
     return S(count,j=>{let y0=110+j*(202/Math.max(1,count-1)),v=y[j],x=193+352*(v-lo)/(hi-lo);return T(166,y0+7,labels[j],C,20,'end')+L(192,y0,544,y0,'#284363',8)+L(192,y0,192+(x-192)*t,y0,palette[j],8)+D(192+(x-192)*t,y0,11,palette[j])+T(623,y0+7,reading(v,unit),W,20)});
   }
   let axis=L(68,Y(0),652,Y(0),'#577599',2)+T(76,93,unit,C,19,'start');
   if(style==='trace')return axis+S(count,j=>{
     const x=X(j),v=y[j];
     return (j?L(X(j-1),Y(y[j-1]),X(j-1)+(x-X(j-1))*t,Y(y[j-1])+(Y(v)-Y(y[j-1]))*t,C):'')+D(x,Y(v),9,M)+T(x,Y(v)-16,v,G,20)+row(v,j);
   });
   if(style==='scale'){
     const gap=(y[0]-y[1])/Math.max(1,Math.abs(y[0]),Math.abs(y[1]))*t;
     return T(360,94,unit,C)+L(140,206+68*gap,580,206-68*gap,W,7)+L(360,207,360,302,C,9)+L(311,302,409,302,C,9)+D(360,206,14,G)+
       S(2,j=>{let x=140+j*440,z=206+68*gap*(1-2*j);return D(x,z,27,palette[j])+T(x,z+7,y[j],'#061933',19)+T(x,335,labels[j],palette[j])});
   }
   return axis+S(count,j=>{
     let x=X(j),v=y[j],z=Y(v*t);
     return B(x-43,Math.min(Y(0),z),86,Math.abs(z-Y(0)),palette[j])+T(x,Math.min(Y(0),z)-10,v,W,21)+row(v,j);
   });
 }
 const seqModel=(series,rows=[])=>({series:series.map(F),rows});
 // Four wrong options make four pairs. Retries alternate between two pairs with
 // nothing in common, and advanced study opens with a pair unlike either transfer one.
 const pairAt=(i,b,p,q,r,s)=>b?i%2?[q,s]:[p,r]:i%2?[p,q]:[r,s];
 function lesson(k,title,style,unit,axes,readings,run,lines,decision,probe){
   // A short recorded cue must never change an answer, explanation or saved case.
   const study=typeof lines==='string'?lines:lines.study;
   const film=typeof lines==='string'?lines:lines.film;
   const [goal,task,note,caution]=study.split('|'),labels=readings.split('/');
   const [ask,hit,x,y,reason,reasonX,reasonY,caseX,caseY]=decision.split('|');
   const interpretation=(i,wrong=[x,y])=>Q(i,ask,hit,...wrong,reason,caution);
   const caseAt=(i,b)=>{
     const [scene,query,key,units,work,hint,extra]=probe(2+(i%7),b,(...four)=>pairAt(i,b,...four));
     const q=N(query,F(key),units,work,hint);
     return report(scene,q,extra||interpretation(i+5,pairAt(i,b,x,y,caseX,caseY)));
   };
   const sample=probe(1,false,(...four)=>pairAt(0,false,...four));
   define(pid,k,{title,goal,lines:film,controls:controls(axes),prediction:interpretation(k),
     reason:Q(k+2,'Which idea explains the simulated pattern?',note,reasonX,reasonY,reason,caution),
     run(a,b){
       let {series,rows}=run(a,b);
       return {model:{series,style,labels,unit},rows:[...series.map((s,i)=>[labels[i],reading(s,unit)]),...rows],
        task,note:note+' '+caution};
     },art:plot,guide:[N(sample[0]+' '+sample[1],F(sample[2]),sample[3],sample[4],sample[5])],caseAt});
 }
 lesson(11,'A language for shapes','tree','','Shape/Circle/Square|Fill/Empty/Solid','Square bit/Solid bit/Code',
  (a,b)=>seqModel([a,b,2*a+b]),
  {study:'Represent a token using two binary features.|Flip the shape while holding fill fixed.|A square contributes two and solid fill contributes one.|The same digit can mean different things under another codebook.',
   film:'Represent a token using two binary features.|Flip the shape while holding fill fixed.|A square contributes two and solid fill contributes one.|A new codebook can change what a digit means.'},
  'In the original two-bit code, which tokens differ only in the low bit?|Same shape, different fill|Same fill, different shape|Different on both features|Changing fill adds or removes one without changing the shape bit.|'+
  'A square contributes one and solid fill contributes two.|Shape and fill each contribute one to the code.|Same shape, same fill|Any two unequal codes',
  (n,b)=>[`A lab gives every square ${n+2} points and every filled token one extra point. ${b?'Two filled squares and an empty circle arrive.':'One filled square arrives.'}`,'Total code score?',(n+3)*(b?2:1),'points','Multiply the square weight by the number of squares and add filled tokens.','The empty circle contributes zero.']);
 lesson(12,'Scan or jump?','race','steps','Targets/3/5/7|Position/First/Last','Serial scan/Indexed read',
  (a,b)=>seqModel([b?3+2*a:1,1]),
  'Compare search algorithms on one ordered list.|Move the target to the end, then extend the list.|A serial scan pays for every inspected position.|The indexed read assumes a valid map already exists.',
  'Which trial best distinguishes the algorithms?|The target is last on a long list|The target is first|A single-item list|The rules agree on an immediate hit.|'+
  'A serial scan costs the same wherever the target sits.|An indexed read slows down as the list grows.|The target is second on a long list|The target is last on a short list',
  (n,b)=>[`Search a list of ${n+4} slots to its last position. A ready index needs one read. ${b?'Count two searches on the unchanged list.':''}`,'Extra serial reads over the index?',(n+3)*(b?2:1),'reads','Subtract one indexed read from a complete pass, once per search.','Count positions starting at one.']);
 lesson(13,'Forecast the next press','bars','presses','Trials/10/20/30|Right chance/20%/50%/80%','Left/Right',
  (a,b)=>{const k=1+a,r=[2,5,8][b];return seqModel([k*(10-r),k*r])},
  'Convert a response probability into a forecast.|Increase the trial count while holding the rule fixed.|Expected presses increase in proportion to opportunities.|An expectation need not match an individual sample.',
  'What can be checked directly?|Press counts over repeated blocks|An invisible belief without a response model|A future guaranteed sequence|The response rule links a latent probability to observations.|'+
  'Expected presses stay fixed as opportunities increase.|Each extra trial raises the chance of right on the next one.|The hidden probability on a single trial|The private reason behind each press',
  (n,b)=>[`In ${n*10} trials, the model assigns probability 0.3 to right. ${b?'An independent second block has the same size and probability 0.5.':''}`,'Expected right presses in all blocks?',n*(b?8:3),'presses','Add the expectations for the blocks.','Multiply a probability by its opportunities.']);
 lesson(14,'Make the shortcut testable','scale','votes','Bright cues/1/2/3|Quiet cues/1/3/5','Bright × 2/Quiet × 1',
  (a,b)=>seqModel([2+2*a,1+2*b]),
  'One theory follows the brightest cue. Another sums votes.|Find a case where quiet votes win despite a bright cue.|A conflict trial can separate the two choice rules.|Agree on a tie rule before scoring a forecast.',
  'Which observation challenges a brightest-only rule?|Quiet votes win when a bright cue is present|A bright win with no quiet cues|One bright cue presented alone|The shortcut always chooses a visible bright cue.|'+
  'A trial where both rules agree can separate them.|Any win for the bright side rules out summing.',
  (n,b,lures)=>[`Bright cues have weight two, quiet cues one. A shortcut always follows bright. An additive rule chooses the larger total. There are ${n} bright cues and ${(b?3:2)*n+1} quiet cues.`,'Combined weight of all cues?',(b?5:4)*n+1,'votes','Multiply each count by its weight, then sum.','The forecast uses totals by side, the requested value combines both.',Q(n,'Which rule predicts quiet?','Additive only',...lures('Both','Brightest only','Neither rule','Only a tie rule'),'The quiet count exceeds twice the bright count.')]);
 lesson(21,'Surprise has a sign','bars','tokens','Expected/2/6/10|Received/0/6/12','Expected/Actual/Error',
  (a,b)=>{let v=2+4*a,r=6*b;return seqModel([v,r,r-v])},
  'Compare the expected and received reward.|Lower the obtained reward while leaving the forecast alone.|Prediction error equals reward minus prediction.|Absolute surprise loses the direction of adjustment.',
  'What does a negative error mean?|Reward fell short|Reward exceeded expectation|Reward must be below zero|A positive reward can still disappoint.|'+
  'Prediction error equals prediction minus reward.|Prediction error is the size of the gap without a sign.|Expectation was too low|No reward arrived at all',
  (n,b)=>[`A receiver expects ${n+5} tokens and obtains ${b?2*n+6:3}.`,'Signed prediction error?',b?n+1:-n-2,'tokens','Use reward minus expectation.','Start with the delivered count.']);
 lesson(22,'The update dial','trace','tokens','Learning rate/0/0.5/1|Reward/0/12/20','Prior/Updated/Target',
  (a,b)=>{let r=[0,12,20][b];return seqModel([8,8+(r-8)*a/2,r])},
  'Start with an estimate of eight tokens.|Adjust the fraction of error learned on this trial.|New value equals old value plus rate times error.|A large rate follows the latest observation closely.',
  'Which rate leaves the estimate fixed?|Zero|One|Only one half|A zero multiplier discards the entire error.|'+
  'New value equals old value plus rate times reward.|New value equals the latest reward at every rate.|One quarter|One tenth',
  (n,b)=>[`Old estimate 4, reward ${4+4*n}, learning rate ${b?'one quarter':'one half'}.`,'Updated estimate?',4+n*(b?1:2),'tokens','Scale only the change from the old estimate, then add it back.','Compute reward minus four first.']);
 lesson(23,'A memory of rewards','trace','tokens','First reward/0/8/16|Second reward/0/8/16','Start/After 1/After 2',
  (a,b)=>seqModel([4,2+4*a,1+2*a+4*b]),
  'Update a value twice using half the error each time.|Swap the early and late outcomes.|The recent reward has the larger weight.|A simple average ignores reward order.',
  'What changes when rewards are reversed?|The recency-weighted estimate|The sum of rewards|The count of updates|The early contribution passes through two halvings.|'+
  'The first reward has the larger weight.|Both rewards have equal weight.|The plain average of rewards|The starting estimate',
  (n,b)=>[`Start at 0. Move halfway to each reward. Rewards arrive as ${b?4*n:0} then ${b?0:4*n}.`,'Final estimate?',b?n:2*n,'tokens','Average the current estimate with each reward in order.','Carry the first updated value forward.']);
 lesson(24,'Rebuild a training trace','trace','points','Start/0/8|Feedback/4 then 12/12 then 4','Initial/First/Second',
  (a,b)=>{let v=4*a+2+4*b;return seqModel([8*a,v,v/2+6-4*b])},
  'Reconstruct an unseen two-trial update log.|Set the initial state, then reverse the reward order.|The first updated value becomes the second prediction.|A final value alone leaves several histories possible.',
  'What evidence can refute a proposed sequence?|Intermediate estimates|Only a rounded final score|A participant code|A trace constrains each update, including its starting point.|'+
  'The first reward becomes the prediction for trial two.|The starting value stays the prediction on both trials.',
  (n,b)=>[`Half-error learning starts at ${b?8:0}. First reward ${4*n}. Second reward 12.`,'Estimate after both trials?',n+6+(b?2:0),'points','Average the start with the first reward. Average that result with 12.','A half step is an average.',N('Error just before the second update?',12-2*n-(b?4:0),'points','The second reward is 12. Subtract the first estimate.','Use the value after trial one.')]);
 lesson(31,'Prior worlds','scale','cases','Population/20/40|Base rate/25%/50%/75%','Signal/Noise',
  (a,b)=>{let v=(a+1)*(b+1)*5;return seqModel([v,20*(a+1)-v])},
  'Start with a population before reading a test.|Change the base rate at fixed population size.|Prior counts divide opportunities into competing groups.|The prior is set before the current evidence arrives.',
  'What changes with the base rate?|Prior odds|Sensor sensitivity by definition|The test reading itself|The mix of underlying cases changes before any observation.|'+
  'The test reading decides how many signals exist.|A higher base rate enlarges the whole population.|The population size|The strength of new evidence',
  (n,b)=>[`A fleet carries ${n*8} sensors. Prior probability of a signal is ${b?'three quarters':'one quarter'}.`,'Expected number with a signal?',n*(b?6:2),'sensors','Multiply the fleet size by the prior fraction.','Count quarters of the fleet.']);
 lesson(32,'Which source produced the flash?','tree','flashes','Source A opportunities/10/20|Source B opportunities/10/20/30','From A/From B',
  (a,b)=>seqModel([8*(1+a),2*(1+b)]),
  {study:'A flashes on 80% of its trials. B flashes on 20%.|Vary how often each source is used.|Flash counts reflect both exposure and flash probability.|A likelihood conditions on the source, not on the flash.',
   film:'Eighty percent of trials flash for source A.|Twenty percent flash for source B.|Vary exposure and compare the flash counts.|A likelihood conditions on the source, not on the flash.'},
  'How do we compare the flash likelihoods?|Divide flashes by trials for each source|Compare total flashes alone|Divide both counts by all flashes|The denominators are the opportunities within each source.|'+
  'Flash counts reflect flash probability alone.|The source used on more trials must flash more.|Subtract flashes from trials for each source|Divide both counts by all trials',
  (n,b)=>[`A emits on 80% of its ${10*n} trials. B emits on 20% of its ${b?20*n:10*n} trials.`,'Expected A flashes minus expected B flashes?',n*(b?4:6),'flashes','Multiply each emission rate by its own opportunity count.','Compute each expected count separately.']);
 lesson(33,'Update on a flash','bars','%','Prior A/20%/50%/80%|Evidence/Neutral/Four to one','Prior A/Posterior A',
  (a,b)=>{let p=[20,50,80][a],k=b?4:1;return seqModel([p,100*p*k/(p*k+100-p)])},
  {study:'Update belief after observing a flash.|Use neutral evidence and then favor A four to one.|Evidence multiplies prior odds.|Normalize both weights before reporting a probability.',
   film:'Update belief after observing a flash.|Try neutral evidence, then four to one for source A.|Evidence multiplies prior odds.|Normalize both weights before reporting a probability.'},
  'What does a likelihood ratio of one do?|Leaves the prior unchanged|Forces probability one half|Eliminates source B|Both hypotheses receive the same multiplier.|'+
  'Evidence replaces the prior odds.|Evidence multiplies the prior percentage.|Adds one to the prior odds|Makes source A certain',
  (n,b)=>[`Among flashes, ${n*5} came from A and ${100-n*5} from B. ${b?'A repeats a flash half the time and B never repeats.':'Choose one recorded flash uniformly.'}`,b?'Chance of a repeat in percent?':'Chance it came from A, in percent?',n*(b?2.5:5),'%','Use the observed composition of the flash group. Multiply by repeat probability if asked.','Work within the 100 observed flashes.']);
 lesson(34,'One signal, two starting beliefs','scale','odds','Prior odds I/1/2|Evidence factor/1/2/4','Observer I/Observer II',
  (a,b)=>seqModel([(1+a)*2**b,3*2**b]),
  {study:'Compare two observers with different prior odds.|Observer II starts at three to one.|A shared evidence factor scales both odds.|Different posteriors can be compatible with the same update rule.',
   film:'Compare two observers with different prior odds.|Observer two starts at three to one.|A shared evidence factor scales both odds.|The same update can yield different posteriors.'},
  'Who finishes with larger odds here?|Observer II|Always a tie|Observer I|Positive multiplication preserves the order of the priors.|'+
  'A shared evidence factor makes both odds equal.|A shared evidence factor scales only the larger odds.',
  (n,b)=>[`Prior odds for the two observers are ${n}:1 and ${n+2}:1. The evidence multiplies both by ${b?3:2}.`,'Updated first odds, numerator over one?',n*(b?3:2),'odds units','Multiply prior odds by the likelihood ratio.','Odds may exceed one.',N('Updated second odds, numerator over one?',(n+2)*(b?3:2),'odds units','Both observers use the same evidence factor.','Use the second prior.')]);
 lesson(41,'Evidence in motion','trace','points','Step size/1/2/3|Disturbance/None/One reversal','Start/Tick 1/Tick 2/Tick 3',
  (a,b)=>{let v=1+a;return seqModel([0,v,2*v*(1-b),v*(3-2*b)])},
  {study:'Move an accumulator one tick at a time.|Reverse the second pulse and keep step size fixed.|Equal positive steps give a constant drift in this simplified trace.|Real decisions can vary around the mean drift.',
   film:'Move an accumulator one tick at a time.|Reverse the second pulse and keep step size fixed.|Equal positive steps give a steady drift here.|Real decisions can vary around the mean drift.'},
  'What does reversing a pulse change?|Both its contribution and the final evidence|Only the clock label|The number of sampled pulses|A reversal adds a negative step in place of a positive one.|'+
  'Equal positive steps speed up the drift at every tick.|Equal positive steps leave the evidence where it started.|Its own contribution but not the final evidence|The size of every later pulse',
  (n,b)=>[`A trace starts at zero and receives ${n+4} pulses of magnitude 2. ${b?'2 are':'1 is'} negative, the rest positive.`,'Net evidence?',2*(n+4)-4*(b?2:1),'points','A reversal subtracts two and removes the two that would otherwise have been added.','Separate positive and negative counts.']);
 lesson(42,'Where should we stop?','race','ticks','Upper bound/4/8/12|Gain each tick/1/2','First crossing/Double bound',
  (a,b)=>seqModel([4*(a+1)/(b+1),8*(a+1)/(b+1)]),
  {study:'Stop a noiseless accumulator at the first crossing.|Move the boundary and keep gain fixed.|A farther boundary takes more ticks at the same drift.|This noiseless simulation alone cannot estimate error probability.',
   film:'Stop a noiseless accumulator at the first crossing.|Move the boundary and keep gain fixed.|A farther boundary takes more ticks at the same drift.|This noiseless model cannot predict error rates.'},
  'What is guaranteed here by doubling the boundary?|More ticks|Half as many errors|A reversal of drift|At fixed gain these larger bounds take longer. Round up to a complete tick.|'+
  'Crossing time ignores the boundary when drift is fixed.|Moving the boundary out raises the gain on each tick.|Fewer ticks|A larger gain',
  (n,b)=>[`Begin at zero. Gain two points per tick. Stop on reaching or exceeding ${2*n+(b?1:0)} points.`,'First stopping tick?',n+(b?1:0),'ticks','Round the required tick count up. Partial ticks are unavailable.','Check whether the proposed last step reaches the bound.']);
 lesson(43,'Before and after a choice','bars','ms','Decision/200/350/500|Other time/80/130/180','Decision/Other/Total',
  (a,b)=>{let d=200+150*a,t=80+50*b;return seqModel([d,t,d+t])},
  {study:'Separate evidence accumulation from other delays.|Change encoding and movement time together.|Adding a fixed delay shifts the response without changing a choice.|A latency change alone cannot identify a decision parameter.',
   film:'Separate evidence accumulation from other delays.|Change encoding and movement time together.|A fixed delay leaves the choice unchanged.|Timing alone cannot tell us which stage changed.'},
  'What can a motor delay shift directly?|Response time|The prior probability|The evidence threshold|Total time includes movement after the choice.|'+
  'A longer movement stage lets more evidence accumulate.|A slower response proves that the decision stage took longer.|The choice itself|The rate of evidence',
  (n,b)=>[`Observed total ${400+10*n} ms includes 90 ms of movement ${b?'and 50 ms of encoding':'with negligible encoding'}.`,'Remaining decision time?',310+10*n-(b?50:0),'ms','Subtract both nondecision stages if present.','Each duration belongs to exactly one stage.']);
 lesson(44,'A speed and accuracy wager','tree','trials','Bound/Low/High|Evidence/Weak/Strong','Correct/Errors',
  (a,b)=>{let e=7-3*a-2*b;return seqModel([20-e,e],[['Mean time',420+115*a-70*b+' ms']])},
  {study:'Compare twenty recorded choices per condition.|Read mean time as well as the error count.|Raising the bound slows this sample and reduces errors.|These synthetic frequencies are observations, not a general theorem.',
   film:'Compare twenty recorded choices per condition.|Read mean time as well as the error count.|Raising the bound slows this sample and reduces errors.|These results apply to this sample.'},
  'Which change fits greater caution in this table?|Longer times with fewer errors|Shorter times with fewer errors|Equal times with more errors|Caution can trade speed for accuracy at fixed evidence.|'+
  'A higher bound speeds up this sample and reduces errors.|A higher bound slows this sample and adds errors.',
  (n,b)=>[`A low bound gives ${n+4} errors at 390 ms. A high bound gives 2 errors at ${b?550:490} ms. Both use 40 trials.`,'Errors avoided by the high bound?',n+2,'errors','Compare error counts at the same trial total.','Subtract high from low.',N('Time paid per response?',b?160:100,'ms','Subtract mean times.','Report a positive delay.')]);
 lesson(51,'Which coin fits the record?','bars','%','Sequence/HH/HT/TT|Candidate chance of H/20%/50%/80%','Candidate/Fair coin',
  (a,b)=>{let p=[.2,.5,.8][b];return seqModel([100*[p*p,p*(1-p),(1-p)**2][a],25])},
  'Compare likelihoods for one ordered two-flip sequence.|Switch from two heads to one head followed by a tail.|Multiply trial probabilities under independence.|A likelihood does not assign a posterior to the model.',
  'With the same heads probability on both flips, which fits the ordered pair HT best?|One half|One fifth|Four fifths|The product of p and one minus p peaks at one half.|'+
  'Add trial probabilities under independence.|Average the two trial probabilities.|One quarter|Three quarters',
  (n,b)=>{
    const heads=10*n,first=b?100-heads:heads,chance=first*0.5;
    return [`The first flip has probability ${heads}% of heads and the second has 50%. Assume independence.`,
      b?'Chance of TH, in percent?':'Chance of HH, in percent?',chance,'%',
      b?`The chance of tails first is 100% − ${heads}% = ${first}%. For TH, ${first}% × 50% = ${chance}%.`:
        `For HH, multiply the chances of heads on the two independent flips. ${first}% × 50% = ${chance}%.`,
      b?'Use the complement for tails first, then the chance of heads second.':'Which heads probability goes with each flip?'];
  });
 lesson(52,'The same clock, different models','race','ticks','Boundary/6/12/18|Drift/1/2/3','Selected/Reference',
  (a,b)=>seqModel([6*(1+a)/(1+b),6]),
  'A six-tick decision can admit several explanations.|Double the threshold and the drift together.|The noiseless crossing time depends on their ratio.|Another measurement is needed to separate the parameters.',
  'What leaves the ratio unchanged?|Scale both inputs equally|Scale only drift|Scale only the bound|A common factor cancels in the ratio.|'+
  'The noiseless crossing time depends on the boundary alone.|The noiseless crossing time depends on their product.|Add one unit to both inputs|Double one input and halve the other',
  (n,b)=>[`Model A gains ${b?3:2} units per tick and reaches its boundary exactly on tick ${n+2}. Model B doubles the gain and the boundary, so its duration stays the same.`,'Boundary of B?',2*(n+2)*(b?3:2),'units','Find the original threshold from time times drift and double it.','Do not double time separately.']);
 lesson(53,'Hide the learning rate','bars','points','Hidden rate/25%/50%/75%|Reward/12/20','Initial/Updated/Reward',
  (a,b)=>{let r=12+8*b;return seqModel([4,4+(r-4)*(a+1)/4,r],[['Recovered rate',100*(a+1)/4+'%']])},
  'Generate one learning step from a known rate.|Divide the observed update by the available error.|The recovered rate should match the generator here.|Zero prediction error makes this division uninformative.',
  'What makes one-step recovery impossible?|Reward equals starting value|The reward is higher|The reward is lower|When prediction error vanishes, all rates give the same update.|'+
  'The size of the update alone gives the learning rate.|A larger reward produces a larger learning rate.|The estimate moves only partway|The update is negative',
  (n,b)=>[`The estimate starts at ${b?24:4}, reward is ${b?4:24} and the new estimate is ${b?24-2*n:4+2*n}.`,'Recovered learning rate in percent?',n*10,'%','Divide signed update by signed reward error and convert to percent.','The numerator and denominator have the same sign.']);
 lesson(54,'Recovery under noise','interval','%','True rate/25%/50%/75%|Readout error/−1/0/+1','Truth/Estimate',
  (a,b)=>{let k=(1+a)*25;return seqModel([k,k+(b-1)*5],[['Prediction error','20 points'],['Recorded update',(k/5+b-1)+' points']])},
  {study:'Estimate a rate with a twenty-point prediction error.|Perturb the measured update by one point.|One point moves the recovered rate by five percentage points.|A single noisy estimate does not measure systematic bias.',
   film:'Estimate a rate with a twenty-point prediction error.|Perturb the measured update by one point.|The rate shifts by five percentage points.|One noisy estimate cannot establish bias.'},
  'Which test measures recovery bias?|Average signed errors over repeated synthetic datasets|Keep the closest recovery|Take only absolute errors|Bias retains direction and averages over replicates.|'+
  'One point moves the recovered rate by one percentage point.|One point moves the recovered rate by twenty percentage points.',
  (n,b,lures)=>[`The true rate is 40%. Recovered percentages are ${40+n}, ${44+n} and ${36+n}. ${b?'An independent measurement audit says all estimates were inflated by two points.':''}`,'Mean recovered minus true rate after any correction?',n-(b?2:0),'percentage points','Average the three estimates, apply the correction, then subtract 40.','Retain the sign.',Q(n,'What distinguishes noise from bias?','Repeat generation and fitting',...lures('Keep one best fit','Round all estimates first','Refit the same single dataset','Drop the sign of each error'),'A single sample does not identify expected error.')]);
 lesson(61,'Simulated echoes','bars','errors','Observed count/2/6/10|Predictive band/1 to 5/4 to 8/7 to 11','Low/Observed/High',
  (a,b)=>seqModel([1+3*b,2+4*a,5+3*b]),
  'Predict replicated error counts from a fitted model.|Move the observed statistic past the predictive band.|An extreme statistic can expose a feature the model misses.|A typical value cannot verify every model assumption.',
  'What should an unusual error count prompt?|Inspect the model and data assumptions|Erase the test sample|Declare the causal mechanism certain|The check diagnoses a mismatch in the chosen statistic.|'+
  'A count inside the band proves that the model is true.|A count outside the band must be a recording error.|Widen the band until the count fits|Reject every assumption in the model',
  (n,b)=>[`Replicated error counts usually fall between 10 and 20. Observed count ${b?10-n:20+n}.`,'Signed departure from the nearest band edge?',b?-n:n,'errors','Subtract the closest edge from the observation.','Use the lower edge for a low count.']);
 lesson(62,'Keep the last block closed','bars','errors','Model/Simple/Flexible|Evaluation/Training/Unseen','Selected/Rival',
  (a,b)=>{let v=b?[4,9]:[6,1];return seqModel([v[a],v[1-a]])},
  {study:'Compare training performance and untouched data.|Switch from training to an independent block.|The flexible model wins training but loses the test here.|Repeated tuning on the test set compromises its independence.',
   film:'Compare training performance and untouched data.|Switch from training to an independent block.|The flexible model wins training but loses the test here.|Keep test data out of model tuning.'},
  'Which result evaluates transfer?|Errors on untouched trials|Minimum loss on fitted trials|Number of model parameters|Unseen data probe predictions beyond the fitting sample.|'+
  'The flexible model makes fewer errors on both blocks here.|The simple model makes fewer errors on both blocks here.|Errors on trials used for tuning|Training errors of the flexible model',
  (n,b)=>[`A flexible model makes 1 training error and ${n+6} test errors. A simple model makes 5 training errors and ${b?6:4} test errors. Blocks have equal size.`,'Flexible minus simple test errors?',n+(b?0:2),'errors','Compare only held-out errors.','Set the fitting scores aside.']);
 lesson(63,'When a shortcut mimics a process','scale','ticks','Difficulty/Easy/Hard|Shortcut/Wait 3/Wait 6','Accumulator/Shortcut',
  (a,b)=>seqModel([a?6:3,b?6:3]),
  {study:'A shortcut waits for a fixed number of ticks.|Match the easy trial and change difficulty.|An accumulator reacts to slower evidence growth.|Identical behavior at one setting need not imply identical processing.',
   film:'A shortcut waits for a fixed number of ticks.|Match the easy trial and change difficulty.|An accumulator reacts to slower evidence growth.|Different processes can agree on one trial.'},
  'Which manipulation can separate the rules?|Change evidence strength|Repeat the matched condition indefinitely|Give both rules new names|Only one rule uses evidence strength.|'+
  'The fixed shortcut waits longer when evidence is weak.|Equal times on easy trials prove equal processes.|Delay both clocks equally|Collect more easy trials',
  (n,b)=>[`The models agree at ${n} tick${n===1?'':'s'} on easy trials. On harder trials the accumulator requires ${b?3:2} times as long. The timer stays fixed.`,'Extra accumulator ticks on hard trials?',n*(b?2:1),'ticks','Compare the new crossing time with the unchanged timer.','Subtract the common easy time.']);
 lesson(64,'Design a decisive trial','race','ticks','Drift/1/2/4|Fixed timer/3/6','Threshold 12/Timer',
  (a,b)=>seqModel([12/2**a,3+3*b]),
  {study:'Choose a trial that separates two quantitative forecasts.|Compare drift values at the same threshold.|The largest time gap is informative under equal timing noise.|Choose the test condition before inspecting new outcomes.',
   film:'Choose a trial that separates two quantitative forecasts.|Compare drift values at the same threshold.|With equal noise, seek the widest time gap.|Choose the test condition before inspecting new outcomes.'},
  'Which baseline makes a fixed six-tick timer mimic this accumulator?|Drift two|Drift four|Drift one|Divide the threshold of twelve by the drift.|'+
  'Equal forecasts give the most informative trial.|Every drift value separates the two forecasts equally well.',
  (n,b,lures)=>[`An accumulator has bound ${6*n}. A timer always responds at ${2*n} ticks. On a new trial drift is ${b?1:2}.`,'Predicted time gap, accumulator minus timer?',n*(b?4:1),'ticks','Divide bound by drift and subtract the fixed timer.','Both start at zero.',Q(n,'How to avoid selecting a favorable outcome?','Specify the comparison before collecting data',...lures('Choose the largest observed gap afterward','Fit both to the new outcome','Stop once the favored model leads','Report only trials that match one forecast'),'Preselection preserves the test role of the new observation.')]);
 define(pid,'PROJECT',{
  title:'Accumulator versus timer',clip:'tuning',goal:'Recover a boundary on one block and compare a shortcut on a new difficulty.',
  lines:'Two accounts agree on an easy trial.|Recover a bound from tick count times gain.|Reduce the evidence gained per tick.|The timer stays fixed. Test both forecasts.',
  controls:[ctl('Training duration',3,6,9),ctl('Test gain',1,2,3),ctl('Observed ticks',4,8,12)],
  run(a,b,c){
   const train=3+3*a,bound=4*train,p=bound/(b+1),seen=4+4*c;
   return {model:{series:[train,p,seen],style:'race',unit:'ticks',labels:['Timer','Evidence','Observed']},
    rows:[['Train gain',4],['Recovered bound',bound],['Timer error',Math.abs(train-seen)+' ticks'],['Evidence error',Math.abs(p-seen)+' ticks']],
    task:'Find trials where the accounts disagree. Pin a prediction before changing the observed response.',
    note:'A fixed timer ignores the test gain. Compare both absolute errors on the same trial. A timing advantage may have another cause.'};
  },art:plot,
  prediction:Q(1,'Which forecast changes with test gain?','Accumulator','Timer','Both','A timer always repeats the duration learned at training.'),
  reason:Q(2,'Why keep training separate?','Test a forecast','Ensure the accumulator wins','Remove motor delay automatically','Fitting the held-out response would hide prediction error.'),
  guide:[N('Six training ticks at gain four. Recovered bound?',24,'units','Multiply gain and elapsed decision ticks.','There is no additional motor delay in this model.')],
  caseAt(i,b){
    const d=4+i%7,g=b?1:2,a=d*4/g,seen=i%2?d+1:a-1;
    return report(`Evidence grew by 4 units per tick for ${d} training ticks. A competing shortcut always waits ${d} ticks. Held-out gain is ${g}. After removing a common motor delay, the observed response is ${seen} ticks. Both clocks start at zero.`,
      Q(i,'What was held out?','The new response duration','The training gain','The fixed timer duration','The forecast must precede its test observation.'),
      N('Recovered training boundary?',d*4,'units','Multiply ticks by training gain.','Use training data only.'),
      N('Accumulator prediction?',a,'ticks','Divide recovered bound by the new gain.','The bound remains fixed.'),
      N('Absolute error of the timer?',Math.abs(seen-d),'ticks','Take the unsigned timer miss.','Compare training duration to observed duration.'),
      N('A second team reruns the accumulator on the held-out trial. What absolute error should it reproduce?',Math.abs(a-seen),'ticks',
        `Record the training boundary, test gain and observed ticks. The absolute error is |${a} − ${seen}| = ${Math.abs(a-seen)}.`,
        'Compare the accumulator forecast with the response after removing motor delay.'),
      Q(i+1,'Which model is closer on this probe?',i%2?'Timer':'Accumulator','Equal errors',i%2?'Accumulator':'Timer','State the held-out result and seek replication across gains.'));
  }
 });
})(typeof window==='undefined'?globalThis:window);
