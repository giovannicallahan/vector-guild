/* U14-P03 · The Northlight learning scale. Synthetic responses, artificial
   item parameters and local decision costs. Nothing estimates a real person.
   Formulae, scope and references in docs/stem/world-psychometrics.md. */
(function(w){
 'use strict';
 const {define,ctl,number,choice,report,line,dot,box,text,seq,mint,gold,blue,white,red,fmt}=w.CourseWorkshop;
 const C=(s,...xs)=>ctl(s,...xs);
 const N=(ask,v,u,why,clue,wrong,diagnosis)=>number(ask,v,u,why,clue,wrong===undefined?{}:{[wrong]:diagnosis});
 function Q(ask,key,b,c,why,clue,n=0){
   const q=choice(n,ask,key,b,c,why,clue);
   q.diagnosis={[q.options.indexOf(b)]:clue,[q.options.indexOf(c)]:why};return q;
 }
 const signed=x=>x>0?'+'+fmt(x):String(fmt(x));
 const axis='#405977',panel='#173452';
 const frame=(heading,body,caption)=>text(360,97,heading,white,24)+body+text(360,347,caption,gold,22);
 const sample=(rows,art)=>({rows,model:{art}});
 const bars=(title,labels,values,max,note)=>frame(title,values.map((v,i)=>{
   const y=129+(values.length===2?90:62)*i;
   return text(42,y+28,labels[i],white,22,'start')+box(233,y,348,34,axis)+box(233,y,348*v/max,34,[blue,mint,gold][i])+
     text(635,y+27,fmt(v),white,24);
 }).join(''),note);
 function marks(heading,names,totals,required,caption){
   return frame(heading,names.map((name,i)=>{
     const y=142+i*66;
     return text(47,y+16,name,white,21,'start')+seq(8,k=>{
       const x=245+k*48;
       if(k<totals[i])return box(x,y-7,35,34,mint,6);
       if(k>=required[i])return box(x,y-7,35,34,axis,6);
       return box(x,y-7,35,34,red,6)+box(x+3,y-4,29,28,panel,4)+
         line(x+10,y+3,x+25,y+17,white,4)+line(x+25,y+3,x+10,y+17,white,4);
     })+
       line(240+48*required[i],y-14,240+48*required[i],y+33,gold,3);
   }).join(''),caption);
 }
 function centered(title,v,half,threshold,note){
   const px=x=>65+x*5.9;
   return frame(title,box(65,122,590,177,panel)+line(65,219,655,219,axis,4)+
     seq(5,i=>text(px(i*25),286,i*25,blue,19))+
     line(px(threshold),128,px(threshold),256,red,4)+text(px(threshold),151,'cut '+threshold,red,19)+
     line(px(v-half),219,px(v+half),219,mint,13)+dot(px(v),219,12,white)+
     text(px(v),192,v,white,23)+text(360,252,(v-half)+' to '+(v+half),mint,20),note);
 }
 function paired(title,a,b,note){
   const y=x=>287-15*x;
   return frame(title,seq(a.length,i=>{
     const x=88+i*(540/(a.length-1));
     return line(x,y(a[i]),x+24,y(b[i]),axis,5)+dot(x,y(a[i]),9,blue)+dot(x+24,y(b[i]),9,gold)+text(x+12,313,i+1,white,18);
   }),note);
 }
 function study(k,title,goal,lines,controls,note,run,prediction,reason,guide,caseAt,clip){
   const series=[controls.map(()=>0),controls.map((c,i)=>+(i===0)),controls.map(()=>1),controls.map(c=>c.options.length-1)];
   if(series[2].join()===series[3].join())series[3][0]=0;
   define('U14-P03',k,{title,goal,task:goal,lines,controls,series,note:'Synthetic learning scale. '+note,
     prediction,reason,guide:[guide],run,caseAt:(n,d)=>caseAt(n+(d?13:0),d),clip,
     art:(m,t)=>'<g opacity="'+(.72+.28*t)+'">'+m.art+'</g>'});
 }
 // 1 · Specify the construct before tallying responses.
 study(11,'The missing strand','Build a map covering recall, use and explanation. Find a way to represent all three without adding prompts.',
   'Our scale claims three skills.|Count the recall cards.|A repeated card adds no new skill.|Can every strand get a place?',
   [C('Recall cards',3,2,1),C('Other cards','Use only','Explain only','Use and explain')],
   'A domain is a part of the intended construct. Here every card targets one skill. At least one card per skill is necessary for coverage, but does not establish validity.',
   (a,b)=>{
     const counts=[3-a,+(b!==1),+(b!==0)],covered=counts.filter(Boolean).length;
     return sample([['Cards',counts.reduce((a,b)=>a+b)],['Skills covered',covered+' of 3'],['Missing',['Explanation','Use','None'][b]]],
       marks('Skills represented',['Recall','Use','Explain'],counts,[1,1,1],'One gold line per required skill'));
   },
   Q('Can six recall cards cover the three skills?','No','Yes','Only if timed','All six target the same domain.','Count distinct targets.'),
   Q('Which change broadens coverage?','Add an untested skill','Repeat a prompt','Make type larger','A new target adds a domain.','Separate the skill from its presentation.'),
   N('Cards cover recall twice and use once. Of three goals how many are missing?',1,'goals','Explanation has no card.','Count represented domains once.'),
   (n,d)=>{const k=3+n%6,missing=1+n%2,covered=k-missing;
     return report(`A new map requires ${k} distinct skills. It has ${covered} covered skills and ${2+missing} redundant cards. ${d?'Replace one redundant card with a missing skill.':'Leave it unchanged.'}`,
       N('How many skills still lack evidence?',missing-(+d),'skills','Subtract distinct covered skills, including any new one.','Redundant cards repeat existing targets.'),
       Q('What can a complete map establish?','Planned content is represented','Scores are perfectly stable','Every response is unbiased','Coverage addresses content only.','Look for evidence from responses before making broader claims.',n));
   });
 study(12,'What counts as evidence?','Separate successful explanations from answer clicks. See how changing the evidence rule changes an indicator.',
   'A click opens the answer.|A learner also gives a reason.|Some reasons support the answer.|What should count as explaining?',
   [C('Recorded clicks',6,8,10),C('Scoring rule','Every click','Any reason','Supported reason')],
   'An indicator is an observable sign used to represent a skill. Two clicks have no reason. Two more have unsupported reasons. Only the remaining responses explain an answer under this rubric.',
   (a,b)=>{
     const t=6+2*a,v=t-2*b;
     return sample([['Clicks',t],['Supported reasons',t-4],['Counted',v],['Unsupported inclusions',v-(t-4)]],
       bars('Evidence filter',['Clicks','Reasons','Counted'],[t,t-2,v],10,(v-t+4)+' counted without support'));
   },
   Q('A correct click lacks any reason. Is it evidence of an explanation here?','No','Yes','Only if fast','The rubric requires supporting reasoning.','Check what was observable.'),
   Q('Why audit the included records?','To detect an overly broad indicator','To shorten every response','To rank learners','Clicks alone can count behavior outside the target.','Compare actions with the claimed skill.'),
   N('Nine clicks include two with no reason and three unsupported reasons. How many count?',4,'explanations','Nine minus five leaves four.','Exclude both kinds.'),
   (n,d)=>{const t=14+n%9,a=2+n%3,b=1+n%4;
     return report(`Of ${t} attempts, ${a} omit a reason and ${b} give an unsupported one. The others support the answer.`,
       N(d?'How much would an any-reason rule overcount supported explanations?':'How many supported explanations remain?',d?b:t-a-b,'records',
         d?'Only the unsupported written reasons pass the broader filter.':'Remove omissions and unsupported reasons.','Separate absent from unsupported evidence.'),
       Q('Which record best audits this score?','The reason and its rubric decision','Time of day only','A list of clicks','A reviewer needs the submitted reason.','Look for the scored behavior.',n));
   });
 study(13,'Two questions in one','Unpack “I plan and revise.” Compare a single yes/no with two separate prompts when responses diverge.',
   'One card asks about two actions.|Some learners plan only.|Some revise only.|Split the card and watch what returns.',
   [C('Plan only',1,3,5),C('Format','One combined card','Separate cards')],
   'Two learners revise only, four do both and one does neither. A combined yes requires both. A no cannot identify which action is absent.',
   (a,b)=>{
     const p=1+2*a,mixed=p+2;
     return sample([['Plan only',p],['Revise only',2],['Both',4],['Mixed records identifiable',b?mixed:0]],
       bars('Responses recovered',['Plan only','Revise only','Mixed visible'],[p,2,b?mixed:0],7,b?'Each action has a response':'No hides several patterns'));
   },
   Q('Can a combined no distinguish plan-only from revise-only?','No','Yes','If many say no','Both patterns produce no.','List possible ways not to do both.'),
   Q('How could the two behaviors be separated?','Ask one prompt about each','Repeat the same pair','Increase the time limit','Separate responses preserve both dimensions.','Change the content of the prompt.'),
   N('Three plan only and four revise only. How many give mixed responses?',7,'learners','The two groups are disjoint.','Add the two one-action counts.'),
   (n,d)=>{const a=3+n%6,b=2+n%3,c=1+n%4;
     return report(`${a} learners read only, ${b} write only, ${c} do neither and five do both. Only both gets a combined yes.`,
       N(d?'How many combined no responses hide exactly one action?':'How many answer no?',d?a+b:a+b+c,'learners','Every one-action response is mixed. Neither also produces no.','Check whether the requested set includes neither.'),
       Q('What is lost if only the combined answers survive?','Which action was absent','The total response count','The number of yes responses','Different patterns collapse into the same response.','Trace two different records to no.',n));
   });
 study(14,'Approve the blueprint','Cover three domains twice each in a six-slot form. Test the effect of copying a recall item into a different slot.',
   'Six spaces make a short form.|Recall has extra space.|The map shows every shortage.|Repair the form without lengthening it.',
   [C('Recall slots',4,3,2),C('Use slots',0,1,2)],
   'Unused slots automatically become explanation prompts. Every slot targets exactly one domain. The two-per-domain rule is a local design requirement.',
   (a,b)=>{
     const v=[4-a,b,2+a-b],short=v.reduce((s,x)=>s+Math.max(0,2-x),0);
     return sample([['Recall / use / explain',v.join(' / ')],['Replacements needed',short],['Blueprint',short?'Revise':'Fits']],
       marks('Six slots · two each',['Recall','Use','Explain'],v,[2,2,2],short?'Red gaps need replacement':'All three minima met'));
   },
   Q('Does a 3, 2, 1 split meet the plan?','No','Yes','If recall is easy','Explanation is short by one.','Check each domain separately.'),
   Q('Can one redundant card repair two gaps here?','No','Yes','If renamed','Each slot targets one skill.','Count independent slots.'),
   N('A six-card split is 4, 1, 1. How many replacements reach 2, 2, 2?',2,'cards','One recall slot must move to each gap.','Add the two shortages.'),
   (n,d)=>{const k=3+n%5,a=1+n%2,b=d?1+n%3:1;
     return report(`A form needs ${k} items per domain at fixed length. Counts are recall ${k+a+b}, use ${k-a}, explain ${k-b}. ${d?'A reviewer already moved one recall slot to explanation.':'No edits yet.'}`,
       N('Minimum additional replacements?',a+b-(+d),'slots','Move excess recall slots to the remaining deficits.','Account for completed edits.'),
       Q('Where should a replacement come from?','Excess recall','A domain below target','Any one at random','Use the domain above its minimum.','Check the final count in every domain.',n),
       N('How many use slots are still missing?',a,'slots','The use deficit is unchanged.','Compare use against its own target.'));
   });
 // 2 · Classical test theory.
 study(21,'The wobbling score','Hold the underlying level fixed and see how positive or negative error changes an observed score.',
   'Imagine many equivalent trials.|Their expected score is the true score.|A particular trial can deviate.|Which part can we actually see?',
   [C('True score',40,55,70),C('Trial error',-5,0,5)],
   'This simulator reveals the true component for teaching. A real observed score alone cannot separate true score and error. Here observed = true + error.',
   (a,b)=>{
     const T=40+15*a,e=5*b-5;
     return sample([['Expected',T],['Signed error',signed(e)],['Observed',T+e]],
       bars('One simulated trial',['Expected','Observed'],[T,T+e],80,'Error '+signed(e)+' points'));
   },
   Q('Can the observed score fall below its true component?','Yes','Never','Only with a negative true score','Negative error pulls it down.','Consider the sign of the error.'),
   Q('What does a true score mean in this model?','Expected score over repeats','Highest possible result','One actual trial','It describes the expectation under equivalent conditions.','Distinguish an average from an extreme.'),
   N('Expected 48, error −3. Observed score?',45,'points','48 − 3 = 45.','Add signed error.'),
   (n,d)=>{const t=52+n%17,e=(n%2?-1:1)*(2+n%5);
     return report(d?`In a simulator the observed score is ${t+e} and the revealed error is ${signed(e)}.`:`A simulated true score is ${t} and its trial error is ${signed(e)}.`,
       N(d?'Recover the true component.':'Find the observed score.',d?t:t+e,'points',d?'Subtract signed error from observed.':'Add signed error to true.','Use X = T + E.'),
       Q('What does a single actual observed score reveal about error?','Its exact value is unknown','It is certainly zero','It is always positive','The simulation reveals more than a real single score.','Ask which quantities were supplied.',n));
   });
 study(22,'Partition the spread','Change error variance while holding true-score variance fixed. Measure how the reliable share changes.',
   'Observed scores vary across learners.|Some spread is measurement error.|Combine independent components.|Watch the reliable fraction shrink.',
   [C('True variance',12,24,36),C('Error variance',0,6,12)],
   'For these uncorrelated components, observed variance is the sum of true and error variance. The reliable share is true variance divided by observed variance.',
   (a,b)=>{
     const t=12*(a+1),e=6*b;
     return sample([['True variance',t],['Error variance',e],['Observed variance',t+e],['Reliable share',fmt(t/(t+e))]],
       frame('Observed variance · points²',box(60,161,12*t,75,mint)+box(60+12*t,161,12*e,75,gold)+
         text(360,284,'True '+t+'   +   error '+e+'   =   '+(t+e)),'Reliable share '+fmt(100*t/(t+e))+'%'));
   },
   Q('What happens as only error variance rises?','Reliability falls','Reliability rises','True variance rises','The denominator grows while the numerator is fixed.','Compare the two variance components.'),
   Q('When may these two variances be added directly?','Zero covariance','Identical item names','Matching units alone','A covariance term otherwise enters the total.','Use the stated component assumption.'),
   N('Observed variance 25, true variance 16. Error variance?',9,'points²','25 − 16 = 9.','Subtract variances.'),
   (n,d)=>{const e=2+n%7,t=e*(3+n%3);
     return report(d?`Uncorrelated components have observed variance ${t+e} and reliable share ${t}/${t+e}.`:`True variance ${t}, error variance ${e}, zero covariance.`,
       N(d?'Recover error variance.':'Find observed variance.',d?e:t+e,'points²','Observed variance equals the sum of the two components.','Reliability is the true share of the total.'),
       Q('What remains untested?','Whether the right skill is measured','Whether the total is positive','Whether the components have variance units','Precision and intended meaning require different evidence.','Check the intended interpretation.',n));
   });
 study(23,'A ruler for uncertainty','Set the scale SD and reliability. Read one standard error of measurement on either side of a score of 60.',
   'A mark sits at sixty.|An error band surrounds it.|Reliability changes the band.|Scale units also affect its width.',
   [C('Score SD',5,10,15),C('Reliability',0.36,0.64,0.84)],
   'Assume constant error variance. SEM = score SD × √(1 − reliability). The displayed band is descriptive and makes no coverage guarantee.',
   (a,b)=>{
     const sd=5*(a+1),sem=(a+1)*(4-b);
     return sample([['Score SD',sd],['Reliability',[.36,.64,.84][b]],['SEM',sem],['One SEM band',(60-sem)+' to '+(60+sem)]],
       centered('SD '+sd+' · reliability '+[.36,.64,.84][b],60,sem,75,'Descriptive width '+2*sem+' points'));
   },
   Q('With fixed SD, higher reliability gives what SEM?','Smaller','Larger','Always unchanged','The error share falls.','Look under the square root.'),
   Q('What unit does SEM use?','Score points','Points squared','People','Taking the square root returns score units.','Start with the score SD.'),
   N('Score SD 10, reliability .75. Find SEM.',5,'points','10 × √.25 = 5.','Take the square root before multiplying.',2.5,'That used the variance fraction without the square root.'),
   (n,d)=>{const k=1+n%5,s=5*k,r=[.36,.64,.84][n%3],sem=k*(4-n%3);
     return report(`A new scale has SD ${s}, reliability ${r} and uniform error variance. SEM = SD × √(1 − reliability).`,
       N(d?'Full width from −2 SEM to +2 SEM?':'Find SEM.',d?4*sem:sem,'points',`SEM is ${sem}. Two SEM on each side spans four SEM.`,'Separate half-width and full width.'),
       Q('Which interpretation is warranted?','Typical measurement error in score units','Error of a sample mean','Proof of unbiased items','SEM here refers to individual score measurement.','Check what was repeatedly measured.',n));
   });
 study(24,'A boundary inside the band','Test whether a score clears a cut of 60 across a two-SEM band. Compare borderline and distant scores.',
   'The line at sixty separates decisions.|A score above it looks promising.|Measurement uncertainty can cross it.|Which decisions warrant another look?',
   [C('Observed score',58,64,72),C('SEM',2,4,7)],
   'Use the local descriptive rule score ± 2 SEM. A band entirely at or above the cut clears it. A straddling band calls for review. No probability claim is implied.',
   (a,b)=>{
     const v=[58,64,72][a],h=2*[2,4,7][b],decision=v-h>=60?'Clears':v+h<60?'Below':'Review';
     return sample([['Lower bound',v-h],['Upper bound',v+h],['Cut',60],['Rule',decision]],centered('Two SEM on each side',v,h,60,decision));
   },
   Q('Score 62 with SEM 3. Is the whole band above 60?','No','Yes','Only if rounded','The lower edge is 56.','Compute both edges.'),
   Q('What might a straddling interval justify?','Gather more evidence','Ignore uncertainty','Declare a certain pass','Both decisions lie within the range.','Inspect both sides of the cut.'),
   N('Score 65, SEM 4. Lower two-SEM edge?',57,'points','65 minus 8 = 57.','Use twice the SEM.'),
   (n,d)=>{const e=2+n%5,x=66+n%7,cut=x-2*e+(n%3)-1;
     return report(`Observed ${x}, score SD ${2*e}, reliability .75. SEM = SD × √(1 − reliability). A two-SEM band clears ${cut} if its lower bound is at least ${cut}.`,
       N('Compute SEM.',e,'points','The square root is one half.','Multiply SD by one half.'),
       N(d?'Signed lower-edge margin above cut?':'Lower edge?',d?x-2*e-cut:x-2*e,'points','Subtract two SEM, then subtract the cut if a margin is requested.','Use a signed margin.'),
       Q('Does the full band clear the cut?',x-2*e>=cut?'Yes':'No',x-2*e>=cut?'No':'Yes','The center alone decides','Equality counts as clearing in this rule.','Compare the lower edge with the cut.',n));
   });
 // 3 · Separate item consistency, temporal stability and scorer agreement.
 study(31,'The echo chamber','Change test length and the average inter-item correlation. Find a high coefficient on a narrow scale.',
   'These cards all ask about recall.|Pairs often move together.|Add similar cards.|What claim still needs evidence?',
   [C('Items',2,4,8),C('Mean correlation',0,.25,.5)],
   'Standardized alpha = k r / [1 + (k−1) r] for k items and average correlation r. These items cover only recall. Alpha alone cannot establish one factor or validity.',
   (a,b)=>{
     const k=2**(a+1),r=b/4,v=k*r/(1+(k-1)*r);
     return sample([['Items',k],['Mean correlation',r],['Standardized alpha',fmt(v)],['Content domains',1]],
       marks('All items target recall',['Recall','Use','Explain'],[k,0,0],[1,1,1],'Standardized alpha '+fmt(v)));
   },
   Q('Can longer tests raise alpha at the same positive correlation?','Yes','Never','Only at zero','Length enters the coefficient.','Compare two and eight items.'),
   Q('What can repeated wording conceal?','Missing content','More domains','A certain test date','Similar items can all ask the same thing.','Check the blueprint.'),
   N('Four standardized items have mean correlation .5. Find alpha.',.8,'alpha','2 divided by 2.5 is .8.','Use k r / [1 + (k−1) r].'),
   (n,d)=>{const k=2+n%7,r=d?.25:.5;
     return report(`For ${k} items the mean correlation is ${r}. Standardized alpha is k r divided by 1 + (k−1) r. All assess recall.`,
       N('Alpha to four decimal places?',fmt(k*r/(1+(k-1)*r)),'alpha','Use the adjusted denominator and round only at the end.','Do not divide by k alone.'),
       Q('Is coverage of reasoning established?','No','Yes','Only above .8','Recall alone misses reasoning.','Review the item targets.',n));
   });
 study(32,'The second sitting','Separate a shared score shift from a change in rank by comparing the same four learners twice.',
   'Each blue dot marks the first sitting.|Gold marks the repeat.|A shared shift preserves rank.|One swap changes the order.',
   [C('Repeat shift',0,1,2),C('Order','Keep order','Swap middle two')],
   'First scores are 2, 4, 6, 8. Rank stability can coexist with a systematic shift. Mean absolute change uses the size of every paired difference.',
   (a,b)=>{
     const x=[2,4,6,8],y=(b?[2,6,4,8]:x).map(v=>v+a),mae=y.reduce((s,v,i)=>s+Math.abs(v-x[i]),0)/4;
     return sample([['Repeat',y.join(', ')],['Mean shift',a],['Mean absolute change',mae],['Ranks',b?'Changed':'Preserved']],
       paired('Same learners on two occasions',x,y,'Blue first · gold repeat'));
   },
   Q('Everyone gains two points. Do ranks change?','No','Yes','Only the top rank','The common shift preserves order.','Compare every pair.'),
   Q('What reveals a common shift?','Paired differences','Ranking alone','New item labels','Each repeat can move while rank stays fixed.','Match each learner across time.'),
   N('Changes +2 and −2. Mean absolute change?',2,'points','Both distances are two.','Take absolute values first.',0,'The signed changes cancel.'),
   (n,d)=>{const a=2+n%4,b=2+n%3;
     return report(`Four paired changes are +${a}, +${a}, −${b}, −${b}.`,
       N(d?'Mean signed change?':'Mean absolute change?',d?(a-b)/2:(a+b)/2,'points','Sum the requested kind of change and divide by four.','Only distances discard signs.'),
       Q('Which evidence addresses stability across days?','Matched repeat scores','One sitting only','One rater pair on one day','A repeat requires the same participants on two occasions.','Locate the time comparison.',n));
   });
 study(33,'Two raters at the desk','Compare identical ratings and one-step disagreements. Decide whether a tolerance changes the agreement rate.',
   'Two scorers mark each response.|One pair differs by a point.|Another gap is larger.|How strict should agreement be?',
   [C('One-step gaps',1,2,3),C('Allowed difference',0,1,2)],
   'Ten scripts include one two-step disagreement. The remaining differences are one step or zero. This is raw agreement without adjustment for chance.',
   (a,b)=>{
     const counts=[8-a,1+a,1],agree=counts.slice(0,b+1).reduce((s,x)=>s+x,0);
     return sample([['Within rule',agree+' of 10'],['Raw agreement',agree*10+'%'],['Exact matches',counts[0]]],
       bars('Absolute rater differences',['None','One step','Two steps'],counts,10,agree*10+'% within rule'));
   },
   Q('Can tolerance increase agreement with unchanged ratings?','Yes','No','Only for exact ties','The rule changes which mismatches count.','Compare the same scripts.'),
   Q('Does perfect agreement prove accuracy?','No','Yes','Only on ten scripts','Both raters could share an error.','Agreement needs a separate accuracy criterion.'),
   N('Of ten pairs, two differ. Exact agreement percentage?',80,'%','Eight of ten match.','Convert the fraction to a percent.'),
   (n,d)=>{const a=1+n%6,b=1+n%4;
     return report(`Among 20 rating pairs, ${a} differ by one step and ${b} by two. All others match.`,
       N(d?'Percentage within one step?':'Exact agreement percentage?',5*(20-b-(d?0:a)),'%','Multiply the accepted count by five.','Determine which gaps the rule allows.'),
       Q('What is this statistic?','Raw agreement','Chance-adjusted agreement','Test–retest stability','The same scripts were independently scored without chance correction.','Check the denominator.',n));
   });
 study(34,'Pick the right audit','Test a rule that needs both close rater agreement and stable scores across days. See why either alone can pass a weak form.',
   'Two people score a form.|Another session repeats the measure.|The audits need different pairs.|Check both limits before release.',
   [C('Rater misses per ten',0,1,3),C('Repeat misses per ten',3,1,0)],
   'Each audit has ten pairs. Local release requires at least nine matches in each separate audit. Never combine the denominators to excuse a failed requirement.',
   (a,b)=>{
     const x=[0,1,3][a],y=[3,1,0][b],fit=Math.max(x,y)<=1;
     return sample([['Rater matches',10-x],['Repeat matches',10-y],['Decision',fit?'Clears both':'Review']],
       bars('Required · 9 in each',['Raters','Occasions'],[10-x,10-y],10,fit?'Both checks met':'One or more gaps'));
   },
   Q('Ten rater matches and eight repeats. Does it clear?','No','Yes','Only after averaging','The repeat limit fails.','Each audit stands alone.'),
   Q('Can alpha replace the repeat check?','No','Yes','Only for short tests','Alpha uses within-form item relationships.','Compare occasions directly.'),
   N('An audit has six matches and needs nine. How many more?',3,'matches','The deficit is three.','Subtract actual from required.'),
   (n,d)=>{const k=12+n%7,x=1+n%3,rev=(n%2===0)!==d;
     return report(`Each audit needs ${k} matches out of ${k+3}. Raters have ${rev?k-x:k+2}, repeats have ${rev?k+2:k-x}.`,
       N('Largest shortfall?',x,'matches','Compare the lower count with the requirement.','Surplus in one cannot offset the other.'),
       Q('Which evidence needs repair?',rev?'Rater agreement':'Repeat stability',rev?'Repeat stability':'Rater agreement','Neither','The weaker audit falls below the minimum.','Check each count separately.',n),
       Q('What would a shared shift across all repeats demonstrate?','Ranks can hide a level shift','Rater disagreement','Perfect absolute stability','An equal increment preserves order but changes every score.','Compare rank and distance.',n+1));
   });
 // 4 · Accumulate evidence for the intended interpretation.
 study(41,'Weight the blueprint','Vary which tasks experts approve and measure the weight of the skills represented by at least one approved item.',
   'A blueprint gives skills different weights.|Recall is always sampled.|A reviewer checks reasoning items.|Now decide what remains uncovered.',
   [C('Reasoning','Unreviewed','Accepted'),C('Application','Absent','Accepted')],
   'The blueprint weights recall at 20%, reasoning at 50% and application at 30%. Repeating a covered skill adds no weight. Unreviewed work is unconfirmed.',
   (a,b)=>{
     const p=20+50*a+30*b;
     return sample([['Confirmed',p+'%'],['Unconfirmed',100-p+'%']],bars('Represented weight (%)',['Recall','Reasoning','Application'],[20,50*a,30*b],50,p+'% confirmed'));
   },
   Q('Does two of three always mean 67% of weight?','No','Yes','Only when timed','Domains can have different weights.','Read the blueprint percentages.'),
   Q('How should unreviewed coverage be reported?','Unconfirmed','Definitely absent','Fully verified','Evidence is pending.','Separate the review from the item.'),
   N('Weights 20 and 50 are confirmed. Missing weight?',30,'%','100 − 70 = 30.','Subtract from 100.'),
   (n,d)=>{const p=20+5*(n%5),b=15+5*(n%3);
     return report(`Reading weighs ${p}%, writing ${b}%, explanation the remainder. Only explanation lacks confirmed tasks.`,
       N(d?'Weight requiring review?':'Confirmed weight?',d?100-p-b:p+b,'%','Add reading and writing. The remainder lacks evidence.','Use weights rather than item counts.'),
       Q('Which change fills a content gap?','Review a suitable explanation task','Duplicate a reading item','Remove the reviewer','The absent domain needs direct evidence.','Check which skill lacks an approved item.',n));
   });
 study(42,'Listen to the reasoning','Use interview evidence to distinguish answers reached through reasoning from answers reached by a shortcut.',
   'Two learners give the same answer.|One reasons through the map.|One follows a color cue.|Hide the cue and compare pathways.',
   [C('Color cue','Visible','Hidden'),C('Interview sample',8,12,16)],
   'Half the interviewed group uses the intended strategy successfully. A quarter succeeds by matching the visible color and otherwise misses. Remaining attempts miss. These are stipulated records.',
   (a,b)=>{
     const n=8+4*b,k=a?0:n/4;
     return sample([['Interviews',n],['Intended successes',n/2],['Cue successes',k],['Total correct',n/2+k]],
       bars('Evidence from interviews',['Reasoned','Shortcut','Missed'],[n/2,k,n/2-k],8,'Correct answers alone hide process'));
   },
   Q('Can a correct answer come from a shortcut?','Yes','No','Only on repeats','Color matching can produce a correct answer.','Trace the strategy.'),
   Q('What can reveal the strategy used?','A response interview','A total score alone','A longer score report','An explanation can expose the process.','Seek direct evidence of reasoning.'),
   N('Six correct, two by a shortcut. Intended successes?',4,'responses','Remove the two shortcuts.','Count the intended process.'),
   (n,d)=>{const a=5+n%5,b=2+n%4,c=1+n%3;
     return report(`Of ${a+b+c} correct interview responses, ${b} relied on cues and ${c} had unclear reasoning. The rest used the intended process.`,
       N(d?'Maximum intended count if every unclear response used it?':'Confirmed intended count?',d?a+c:a,'responses','Exclude cue responses. Include unclear cases only in the upper bound.','Distinguish confirmed from possible.'),
       Q('How should unclear responses be labeled?','Unresolved','Confirmed guesses','Proven reasoning','A missing explanation does not settle the method.','Keep uncertainty visible.',n));
   });
 study(43,'The neighboring measure','Compare the scale’s correlations with a related task and a deliberately different task. Measure the expected contrast.',
   'A related task should track the scale.|A different task tests specificity.|Both can share test format.|Inspect the gap between associations.',
   [C('Related r',.3,.6,.8),C('Unrelated r',.1,.4,.7)],
   'The study expects a stronger positive correlation with the related task. A descriptive contrast is r related minus r unrelated. No significance test or causal inference is supplied.',
   (a,b)=>{
     const x=[.3,.6,.8][a],y=[.1,.4,.7][b];
     return sample([['Related r',x],['Unrelated r',y],['Contrast',signed(x-y)]],
       bars('Observed correlations',['Related','Unrelated'],[x,y],1,'Contrast '+signed(x-y)));
   },
   Q('Is the contrast positive if both correlations are .6?','No','Yes','Only for large samples','The contrast is zero.','Subtract the two estimates.'),
   Q('Why include a deliberately different task?','Check specificity','Prove causation','Inflate length','An unrelated measure tests a different prediction.','Consider a shared format effect.'),
   N('Related r .7 and other r .2. Difference?',.5,'r units','.7 minus .2 is .5.','Keep the subtraction order.'),
   (n,d)=>{const a=3+n%5,b=1+n%3+(d?3:0);
     return report(`Related task r = ${a/10}. A different task has r = ${b/10}. The prediction is strictly stronger association for the related task.`,
       N('Related minus different?',(a-b)/10,'r units','Subtract the different-task correlation.','Keep the sign.'),
       Q('Is the predicted ordering observed?',a>b?'Yes':'No',a>b?'No':'Yes','This proves causality','Equality does not meet a strict prediction.','Compare the two coefficients.',n));
   });
 study(44,'A claim under review','Test the claim that a map score reflects reasoning. Require both relevant content and at least eight intended strategies in ten interviews.',
   'The score is internally consistent.|One blueprint omits reasoning.|Interviews reveal a shortcut.|Can the claim survive both checks?',
   [C('Reasoning in blueprint','Missing','Present'),C('Shortcut uses per ten',4,2,0)],
   'All non-shortcut interviews demonstrate the intended process. Both local checks are necessary for provisional support. Neither evaluates transfer to another population.',
   (a,b)=>{
     const v=6+2*b;
     return sample([['Content present',a?'Yes':'No'],['Intended strategies',v],['Claim',a&&v>=8?'Provisionally supported':'Evidence gap']],
       bars('Two required checks',['Content flag','Intended / 10'],[a,v],10,a&&v>=8?'Both checks met':'Review the claim'));
   },
   Q('Can strong interviews replace a missing domain?','No','Yes','Only after averaging','Content is independently required.','Check both criteria.'),
   Q('Why limit the population claim?','Evidence is local','All populations match','Items have names','Generalization needs new evidence.','Identify the assessed group.'),
   N('Ten interviews include four shortcuts. How far below eight intended?',2,'interviews','Six intended leaves a gap of two.','Subtract shortcuts before comparing.'),
   (n,d)=>{const m=14+n%6,k=2+n%4,coverage=(n%2===0)!==d,meets=coverage&&k<=3;
     return report(`A reasoning score needs the domain present and ${m-3} intended processes among ${m} interviews. The domain is ${coverage?'present':'absent'}. ${k} interviews show shortcuts and all others show reasoning. Alpha is .94.`,
       N('Intended-process count?',m-k,'interviews','Remove the shortcuts.','Alpha is a separate observation.'),
       Q('Do both local requirements hold?',meets?'Yes':'No',meets?'No':'Yes','Alpha alone decides','Require content and the interview minimum together.','Test the conjunction.',n),
       Q('Which additional evidence checks relation to another measure?','Contrast correlations with related and distinct tasks','Repeat the same item','Count pages','A relation needs observations from other measures.','Change the evidence source.',n+1));
   });
 // 5 · Latent structure and a slope-one logistic item bank.
 function curve(theta,b,a,p){
   const x=v=>365+65*v,y=v=>295-166*v;
   return frame('Probability of a correct response',
     line(100,295,630,295,axis,3)+line(100,212,630,212,axis,2)+text(62,219,'.5',blue)+
     seq(80,i=>{const v=i/10-4,f=x=>1/(1+Math.exp(-a*(x-b)));return line(x(v),y(f(v)),x(v+.1),y(f(v+.1)),mint,4)})+
     seq(5,i=>text(x(i*2-4),318,i*2-4,blue,18))+
     line(x(theta),y(p),x(theta),295,gold,2)+dot(x(theta),y(p),9,gold),
     'Ability '+theta+' · probability '+fmt(p));
 }
 study(51,'Two hidden strands','Change two item loadings and inspect their expected correlation under a one-factor model. Test the cost of assigning one item to an independent factor.',
   'A factor is a proposed common influence.|Two items load on it.|Their responses can move together.|Give one its own independent factor.',
   [C('Loading A',.4,.6,.8),C('Loading B',.5,.9),C('Factor','Shared','Independent')],
   'Standardized items, unit factor variances, no cross-loadings and independent residuals. The shared-factor correlation equals the product of the loadings. Independent factors imply zero here.',
   (a,b,c)=>{
     const u=[.4,.6,.8][a],v=[.5,.9][b],r=c?0:fmt(u*v);
     return sample([['Loadings',u+' and '+v],['Factors',c?'Independent':'Shared'],['Expected r',r]],
       frame('Common-factor diagram',line(228,165,208,264,mint,5)+line(c?500:228,165,500,264,gold,5)+
         dot(228,155,33,axis)+(c?dot(500,155,33,axis)+text(500,162,'B'):'')+
         text(228,162,'A')+text(148,218,u,mint)+text(545,218,v,gold)+text(208,292,'Item 1')+text(500,292,'Item 2'),'Expected r = '+r));
   },
   Q('Can two independent factors yield a correlation here?','No','Always','Only if both loadings are high','No shared source remains.','Check the model assumptions.'),
   Q('Does one observed correlation prove a factor model?','No','Yes','If positive','Other structures can reproduce the same association.','Distinguish fit from uniqueness.'),
   N('Shared loadings .6 and .5. Expected r?',.3,'r units','Multiply .6 by .5.','Use the shared factor.'),
   (n,d)=>{const a=(3+n%6)/10,b=(4+n%4)/10;
     return report(`Two standardized indicators share a unit factor with independent residuals. ${d?'Loading A is '+a+' and r is '+fmt(a*b):'Loadings are '+a+' and '+b}. The model gives r = A × B.`,
       N(d?'Recover loading B.':'Expected correlation?',d?b:fmt(a*b),'coefficient','Solve the product rule under the given assumptions.','Use division for a missing factor.'),
       Q('What would independent factors predict with no shared residual?','Zero','One','The same positive r','No common source remains in the model.','Check the assumed correlation between factors.',n));
   });
 study(52,'Slide the difficulty','Place the 50% point of a logistic item curve at different ability levels. Compare the same learner with an easier and a harder item.',
   'The curve maps ability to a probability.|Move the difficulty marker.|At equal values it crosses one half.|A single response is still uncertain.',
   [C('Ability θ',-2,-1,0,1,2),C('Difficulty b',-1,0,1),C('Slope a',1,2)],
   'Use P = 1 / (1 + exp[−a(θ−b)]) with no guessing term. Positive slopes imply that higher ability increases success probability. The midpoint is b.',
   (j,k,r)=>{
     const x=j-2,b=k-1,a=1+r,p=1/(1+Math.exp(-a*(x-b)));
     return sample([['Slope',a],['Ability minus difficulty',x-b],['Success probability',fmt(p)],['50% point',b]],curve(x,b,a,p));
   },
   Q('At ability equal to difficulty, what is P?','.5','0','1','The exponent is zero, so P = 1/2.','Use the midpoint.'),
   Q('Holding ability fixed, what does higher b do?','Lowers P','Raises P','Forces success','The same learner is farther below the new midpoint.','Follow the curve horizontally.'),
   N('At the midpoint, expected successes among 18 independent attempts?',9,'successes','Half of 18 is nine.','Use an expected count.'),
   (n,d)=>{const k=6+n%7,odds=d?3:1;
     return report(`A logistic item gives success odds of ${odds} to 1 at the chosen ability. ${4*k} independent attempts are made. Probability equals successes divided by total parts in the odds.`,
       N('Expected successes?',d?3*k:2*k,'attempts','Convert odds to a fraction before multiplying.','Add both parts of the odds for the denominator.'),
       Q('Where is this ability relative to difficulty under a positive slope?',d?'Above':'Equal',d?'Equal':'Below',d?'Below':'Above','P = .5 marks difficulty. Larger P lies above it.','Compare the probability with .5.',n));
   });
 study(53,'Precision where it matters','Compare item information at three response probabilities. Add independent items and inspect the model-based standard error.',
   'Information depends on ability.|A very easy item reveals less here.|Independent items add information.|More information shrinks the error.',
   [C('Success probability',.2,.5,.8),C('Slope a',1,2),C('Distinct items',1,2,4)],
   'At one ability level, each logistic item contributes a²P(1−P). Assume identical parameters and local independence. Approximate standard error in ability units is 1/√total information.',
   (i,b,c)=>{
     const p=[.2,.5,.8][i],one=(1+b)**2*p*(1-p),total=one*2**c;
     return sample([['Success probability',p],['Per item',fmt(one)],['Total information',fmt(total)],['Approximate SE',fmt(1/Math.sqrt(total))]],
       bars('Information · P = '+p,['One item','All items'],[one,total],4,'Approximate SE '+fmt(1/Math.sqrt(total))));
   },
   Q('At equal slope does P = .8 give more information than .2?','No, equal','Yes','No, strictly less','The products .8 × .2 and .2 × .8 agree.','Compare both factors.'),
   Q('Why exclude exact duplicate responses?','Local independence may fail','They have no letters','They always change difficulty','A duplicate response is linked to its original.','Check whether evidence is independent.'),
   N('Slope 2 and P = .5. Information?',1,'information','4 × .5 × .5 = 1.','Square the slope first.'),
   (n,d)=>{const k=3+n%8,p=d?.2:.5;
     return report(`At a fixed ability ${k} locally independent items have slope 2 and P = ${p}. Each contributes a²P(1−P).`,
       N('Total information?',fmt(4*p*(1-p)*k),'information','Sum per-item contributions.','Multiply one contribution by the number of items.'),
       Q('Which change reduces model-based SE?','Add independent informative items','Discard observations','Copy the same response','The error approximation varies inversely with the square root of total information.','Seek new information.',n));
   });
 study(54,'Build the adaptive pair','Select a pair for a target band using the supplied probability table. Compare information with a rival pair and account for unequal slopes.',
   'Our two banks target different bands.|A midpoint alone may mislead.|Steeper curves add information.|Which pair fits this target?',
   [C('Target','Lower band','Higher band'),C('Pair','Both A','A and B','Both B')],
   'At low and high targets item A gives P .5 and .9. B gives .1 and .5. Slopes are 1.5 and 2. Each copy is a different locally independent item. Use a²P(1−P).',
   (t,b)=>{
     const x=t?.2025:.5625,y=t?1:.36,total=(2-b)*x+b*y;
     return sample([['A information',x],['B information',y],['Pair',fmt(total)],['Best possible',2*Math.max(x,y)]],
       bars('Information at the target',['One A','One B','Pair'],[x,y,total],2,'Gap to best '+fmt(2*Math.max(x,y)-total)));
   },
   Q('Does greater slope always win at different probabilities?','No','Yes','Only for two items','The P(1−P) part can offset the slope.','Use both factors.'),
   Q('Where is information highest for a fixed positive slope?','P = .5','P = 0','P = 1','The probability product peaks at one half.','Compare the endpoints.'),
   N('Two independent items contribute .25 and .64. Pair information?',.89,'information','The contributions add.','Sum the information.'),
   (n,d)=>{const k=2+n%5,p=(n%2===0)!==d?.5:.9,x=fmt(4*p*(1-p)),y=.5625;
     return report(`At one target, A has slope 2 and P = ${p}. B has slope 1.5 and P = .5. Use a²P(1−P) and select ${k} independent items from the better bank.`,
       N('Information in one A?',x,'information','Substitute A’s slope and probability.','Use a squared slope.'),
       Q('Preferred bank?',x>y?'A':'B',x>y?'B':'A','Tie','One B contributes .5625. Compare the two contributions.','Use both slope and response probability.',n),
       N('Total information for that bank?',fmt(k*Math.max(x,y)),'information','Multiply the better contribution by the requested length.','Use independent items.'));
   });
 // 6 · Conditional differences, interpretation and consequences.
 study(61,'The shifted zero','Compare scores at the same latent level. Inspect which group difference remains after aligning the intercepts.',
   'Two groups share a skill level.|Their score origins can differ.|A shift can imitate a skill gap.|Compare both origins and slopes.',
   [C('Latent level',0,1,2),C('Group B offset',0,3,6),C('B slope',2,4)],
   'Group A expected score = 40 + 2θ. B uses its own offset and slope. Equal slopes and intercepts for this marker are one part of a wider invariance analysis.',
   (t,k,b)=>{
     const x=40+2*t,y=40+3*k+(2+2*b)*t;
     return sample([['B slope',2+2*b],['B offset',3*k],['A expected',x],['B expected',y],['B minus A',y-x],['Same equation',k||b?'No':'Yes']],
       bars('B slope '+(2+2*b)+' · offset '+3*k,['Group A','Group B'],[x,y],55,'Conditional difference '+signed(y-x)));
   },
   Q('Can different slopes agree at the origin?','Yes','No','Only for missing data','The slope term is zero at θ = 0.','Compare values away from zero.'),
   Q('What does unequal intercept mean here?','Different expected scores at zero','Certain skill differences','Random error only','The origin shifts at equal latent level.','Read the constant term.'),
   N('At θ = 0, intercepts A 30 and B 34. B minus A?',4,'points','34 minus 30 is four.','The slope term vanishes.'),
   (n,d)=>{const x=1+n%4,j=1+n%5,g=d?1:0;
     return report(`At θ = ${x}, group A follows 30 + 2θ and B follows ${30+j} + ${2+g}θ.`,
       N('Expected B minus A?',j+g*x,'points','Subtract the equations at the same latent level.','Compare both intercepts and slopes.'),
       Q('Is this gap evidence of higher ability by itself?','No','Yes','Only for high scores','The input ability was held fixed.','Check which quantity differs.',n));
   });
 study(62,'Inside the matching band','Compare item success rates within an independently anchored skill band. Keep rate differences separate from unequal group sizes.',
   'Start with a common anchor.|Count successes within the band.|Unequal denominators matter.|A gap invites item review.',
   [C('A successes of 20',8,12,16),C('B successes of 10',4,6,8)],
   'Conditional rate differences flag possible differential item functioning. The anchor is assumed comparable. A descriptive gap does not establish bias, statistical significance or a cause.',
   (a,b)=>{
     const x=40+20*a,y=40+20*b;
     return sample([['A rate',x+'%'],['B rate',y+'%'],['B minus A',signed(y-x)+' percentage points']],
       bars('Matched success rates (%)',['A · n = 20','B · n = 10'],[x,y],100,signed(y-x)+' percentage points'));
   },
   Q('Eight of twenty versus four of ten. Different rates?','No','Yes','Only if aggregated','Both rates are 40%.','Compare fractions.'),
   Q('Does a conditional gap identify a cause?','No','Yes','Only for lower scores','Matching alone cannot identify the mechanism.','Seek item and response-process evidence.'),
   N('Within a band B succeeds 70% and A 50%. B minus A?',20,'percentage points','70 minus 50 is twenty.','Subtract percentages.'),
   (n,d)=>{const a=6+n%7,b=3+(2*n)%6;
     return report(`In one matched band A has ${a}/20 successes and B has ${b}/10. The anchor is assumed invariant.`,
       N(d?'A minus B in percentage points?':'B minus A in percentage points?',(d?-1:1)*(10*b-5*a),'percentage points','Convert both fractions to percentages before subtracting.','Use the requested direction.'),
       Q('What is still needed for a claim of unfair wording?','Review wording and response evidence','A larger raw count alone','One unadjusted mean','A gap alone cannot establish its cause.','Investigate how people interpreted the item.',n));
   });
 study(63,'The referral rule','Inspect missed support and unnecessary referrals at three cutoffs. Change their relative costs and compare decisions.',
   'A score can trigger support.|A stricter threshold misses some needs.|A broader threshold adds referrals.|Which cost matters in this policy?',
   [C('Referral rule','Narrow','Middle','Broad'),C('Miss cost',1,2,4)],
   'A fictional independent reference identifies who needs support. An unnecessary referral costs one point. A miss incurs the selected cost. This local loss function is not a universal fairness rule.',
   (a,b)=>{
     const miss=[6,3,1][a],extra=[1,4,9][a],loss=miss*2**b+extra;
     return sample([['Missed needs',miss],['Extra referrals',extra],['Policy loss',loss+' points']],
       bars('Consequences by threshold',['Misses','Extras','Total loss'],[miss,extra,loss],25,'One miss costs '+2**b+' points'));
   },
   Q('Can a wider referral rule add false alarms?','Yes','Never','Only with perfect precision','A wider rule includes more cases.','Compare unnecessary referrals.'),
   Q('Why declare the cost weights?','They affect the preferred rule','They ensure fairness','They improve measurement','Loss changes with the priorities chosen.','Separate policy choices from test properties.'),
   N('Two misses at cost 3 and five extras at cost 1. Total loss?',11,'points','2 × 3 + 5 = 11.','Weight before adding.'),
   (n,d)=>{const a=1+n%4,b=2+n%3,k=d?4:2;
     return report(`A referral rule misses ${a} needs and makes ${b} unnecessary referrals. Cost per miss is ${k}, cost per extra is one.`,
       N('Weighted loss?',a*k+b,'points','Multiply misses by their cost and add extras.','Use the correct cost for each outcome.'),
       Q('Does this settle fairness?','No, audit distribution of harms','Yes, a total is enough','Only if scores are stable','The total can hide unequal consequences.','Consider who experiences the errors.',n));
   });
 study(64,'Hold the comparison','Audit a proposed group score comparison. Require an aligned scale origin and inspect a conditional item gap before releasing the report.',
   'Raw means differ across groups.|We inspect the common scale.|One item behaves differently.|What evidence should we request?',
   [C('B origin shift',0,2,4),C('Matched B rate',50,60,80)],
   'A has item success 60% at the matched level. The local review rule flags a gap of at least ten percentage points or any origin shift. Passing this screen alone cannot establish fair use.',
   (a,b)=>{
     const x=[50,60,80][b],g=x-60,flags=+(a>0)+ +(Math.abs(g)>=10);
     return sample([['Origin shift',2*a],['Matched gap',signed(g)+' pp'],['Flags',flags],['Action',flags?'Hold':'Continue validation']],
       bars('Matched rates (%) · origin shift '+2*a,['A','B'],[60,x],100,flags+' review flags'));
   },
   Q('Can identical item rates erase an origin shift?','No','Yes','If sample sizes match','These are separate checks.','Inspect the measurement equation too.'),
   Q('What could support a defensible comparison?','Stronger anchor and item evidence','Raw ranks alone','More decimal places','Check measurement comparability at matched levels.','Ask which scale aligns the groups.'),
   N('B 70%, A 55%. Absolute matched gap?',15,'percentage points','70 − 55 = 15.','Use magnitude.'),
   (n,d)=>{const k=1+n%5,b=4+n%4,s=d?0:k;
     return report(`A raw B−A gap is ${k+2} points, with estimated origin shift ${s}. Matched rates are A 50% and B ${10*b}%. Flag any shift or absolute matched gap of at least 10 percentage points.`,
       N('Gap after subtracting the estimated origin shift?',k+2-s,'points','Subtract the shift from the raw gap.','This is a sensitivity calculation.'),
       N('Absolute matched gap?',Math.abs(10*b-50),'percentage points','Use the unsigned difference in rates.','Keep units separate.'),
       Q('Action under this screen?',s||b!==5?'Hold for review':'Continue validation',s||b!==5?'Continue validation':'Hold for review','Declare full fairness','Either flag requires review. Absence of flags is provisional.','Test both conditions.',n));
   });
 study('PROJECT','Northlight scale audit','Audit comparability in a fictional learning scale. Separate calibration, item evidence and unequal consequences before filing the recommendation.',
   'Two regions report different scores.|An anchor suggests a shifted origin.|Compare one item at matched ability.|Audit access to support as well.',
   [C('B origin shift',0,2,5),C('B matched rate',40,60,70),C('Missed support in B',1,3,6)],
   'Means A 54 and B 59. Matched A item rate 60%. Of 20 equally eligible learners per region, A misses two. Subtracting a posited offset is only a sensitivity analysis. Check the anchor, item function and impact separately.',
   (a,b,c)=>{
     const shift=[0,2,5][a],rate=[40,60,70][b],miss=[1,3,6][c];
     return sample([['Raw B−A',5],['Adjusted gap',5-shift],['Item gap',signed(rate-60)+' pp'],['Miss-rate gap',signed(5*(miss-2))+' pp']],
       bars('B versus A · matched item (%)',['A rate','B rate'],[60,rate],100,'Adjusted gap '+(5-shift)+' · B misses '+miss+' of 20'));
   },
   Q('Does a corrected mean settle item comparability?','No','Yes','Only when equal','One adjustment need not remove item differences.','Check conditional rates.'),
   Q('Why include missed support?','Scores affect access','It proves invariance','It replaces item review','Consequences bear on the intended decision.','Consider the use of the scores.'),
   N('A raw gap of 5 includes a hypothetical origin shift of 2. Adjusted gap?',3,'points','Subtract two from five.','Report the sensitivity assumption.'),
   (n,d)=>{
     const raw=4+n%7,shift=1+n%3,delta=(d?-1:1)*(1+n%2),matches=6+delta,miss=3+n%4;
     return report(`${d?'Defense. A reviewer claims high alpha makes an item review unnecessary.':'Report. Audit the proposed learning comparison.'} A mean 50, B mean ${50+raw}, proposed B origin shift +${shift}. At matched ability A has 12/20 successes and B ${matches}/10. Out of 20 eligible learners per group the rule misses A 2, B ${miss}. Alpha .93. Policy requires item review at an absolute gap of at least 10 percentage points.`,
       Q('What comparison is at issue?','Group score interpretation for support','A diagnosis of individuals','Universal ability rankings','The use and population bound the claim.','Read the decision context.',n),
       N('B minus A after the proposed correction?',raw-shift,'points','Subtract the B offset from the raw gap.','The shift is an assumption.'),
       N(d?'Matched item gap A minus B?':'Matched item gap B minus A?',10*delta*(d?-1:1),'percentage points','Compare 60% with B’s rate using the requested direction.','Use each denominator.'),
       d?Q('Does alpha .93 remove the need for item review?','No. Alpha reflects internal consistency. The matched gap triggers review.','Yes. High alpha guarantees comparable item behavior.','No. The gap alone proves the item is biased.','The matched gap meets the review threshold. Investigate the item and the matching anchor before drawing conclusions about bias.','Alpha describes consistency across items. It cannot rule out differences at matched ability.',n+1)
        :Q('What remains uncertain?','Whether the anchor is comparable','Whether alpha exceeds zero','Whether groups had the same eligible count','A posited origin correction needs validation.','Check the evidence for the offset.',n+1),
       Q('What enables a repeat audit?','Anchor version, denominators, rules and offsets','Rounded means only','Alpha alone','The matching and decision rules must be reconstructible.','Record transformations and definitions.',n+2),
       N('Report the B minus A missed-support rate gap while requesting item review.',5*(miss-2),'percentage points','Each eligible case is five percentage points. The conditional item gap independently triggers review. Alpha cannot dismiss it.','Use the two eligible groups of 20.'));
   },'survey');
})(typeof window==='undefined'?globalThis:window);
