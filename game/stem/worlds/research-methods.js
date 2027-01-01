/* Research Methods · all archives, quotations and registers are fictional. */
(function(w){
 'use strict';
 const {define,ctl,choice,number,report,line,box,text,dot,seq,mint,gold,blue,red,white}=w.CourseWorkshop;
 const dim='#365371', paper='#162e4b';
 const Q=(i,ask,key,b,c,why,hint)=>{
   const q=choice(i,ask,key,b,c,why,hint);
   q.diagnosis={[q.options.indexOf(b)]:hint,[q.options.indexOf(c)]:why};
   q.clue='Check the stated scope of the evidence.';
   return q;
 };
 const N=(ask,n,unit,why,hint,wrong)=>number(ask,n,unit,why,hint,
   wrong===undefined?{}:{[wrong]:why});
 const log=(rows,illustration)=>({rows,model:{illustration}});
 const note=(x,y,name,value,col=mint)=>box(x-100,y-48,200,96,paper,12)+text(x,y-14,name,blue,19)+text(x,y+24,value,col,27);
 const panel=(head,art,foot)=>text(360,103,head,white,23)+art+text(360,343,foot,gold,22);
 const strip=(n,lit,y,cols=mint)=>seq(n,j=>{
   const width=590/n;
   return box(65+width*j,y,width-4,30,j<lit?cols:dim,4);
 });
 const scale=(x,y,v,max,c)=>box(x,y,360,23,dim)+box(x,y,360*v/max,23,c);
 const ledgers=(head,a,b,foot,max=100)=>panel(head,
   [a,b].map(([name,v],j)=>text(51,174+j*88,name,white,21,'start')+
     scale(198,153+j*88,v,max,j?gold:mint)+text(614,175+j*88,v,j?gold:mint,25)).join(''),foot);
 const docket=(labels,on)=>seq(labels.length,j=>{
   const x=70+j*580/labels.length,w=580/labels.length-14;
   return box(x,137,w,126,paper)+box(x,137,w,9,on[j]?mint:red,3)+
     text(x+w/2,188,labels[j],white,19)+text(x+w/2,235,on[j]?'Keep':'Set aside',on[j]?mint:red,20);
 });
 const range=(lo,hi,x,max=100)=>line(79,220,641,220,dim,5)+line(79+lo/max*562,220,79+hi/max*562,220,blue,15)+
   [lo,hi].map((v,j)=>text(79+v/max*562,177+j*108,v,white,23)).join('')+
   dot(79+x/max*562,220,11,gold);
 function study(k,title,goal,lines,controls,prediction,reason,noteText,task,run,guide,caseAt,clip){
   define('U14-P01',k,{title,goal,lines,controls,prediction,reason,note:'Fictional archive. '+noteText,task,
     series:[[0,0],[1,0],[1,1],[controls[0].options.length-1,controls[1].options.length-1]],
     run,guide,caseAt,clip,art:(m,t)=>m.illustration+line(56,116,664,116,dim,1)+dot(56+608*t,116,4,mint)});
 }
 // Inquiry
 const watches=[4,8,12],times=[1,3,4,7,9,12],ids='ABACCD';
 function hatchLog(a,b,through=ids.length){
   const end=watches[a],count=Math.min(through,times.filter(t=>t<=end).length);
   const badges=new Set(ids.slice(0,count)).size;
   return {end,count,badges,n:b?badges:count};
 }
 study(11,'Footprints at the hatch','Separate an observed crossing from an inference about a visitor.',
 'Each dot marks a clock minute.|A longer watch captures more crossings.|Some badges appear more than once.|Count people separately from their crossings.',
 [ctl('Watch until minute',...watches),ctl('Log unit','Every crossing','Distinct badges')],
 Q(0,'The same badge enters twice. How many crossings?', 'Two','One','No way to tell','Both time stamps record an entry.','A person can cross twice.'),
 Q(1,'What would establish a motive for returning?','Further evidence about the visit','A second time stamp','A longer line of dots','A badge trace records movement.','A time stamp gives the time of a crossing.'),
 'Each visitor always uses one unique badge and never shares it. A, B, A, C, C, D enter at minutes 1, 3, 4, 7, 9 and 12.',
 'Extend the watch, then change the counting unit. Find a return with no new visitor.',
 (a,b)=>{
   const {end,count,n}=hatchLog(a,b);
   return log([['Minutes watched',end],['Entries',count],['Unit',b?'Badges':'Crossings'],['Count',n]],
     panel('Badge log through minute '+end,line(75,219,645,219,dim,4)+seq(6,j=>{
       const x=75+45*times[j],lit=j<count&&(!b||ids.indexOf(ids[j])===j);
       return dot(x,219,16,lit?mint:dim)+text(x,179,ids[j],lit?white:blue)+text(x,269,times[j],blue,18);
     }),n+(b?' distinct visitors':' crossings')));
 },
 [N('Through minute four, how many distinct badges enter?',2,'badges','The first three entries are A, B and A.','Count each badge once.',3)],
 (i,h)=>{
   const n=14+2*i,r=2+i%5,p=1+i%3;
   const update=p===1?' Later, 1 new walker passes twice.':` Later, ${p} new walkers each pass twice.`;
   return report(`A trail counter logs ${n} passes, including ${r} repeat crossings in total. Each walker has one first pass, like a visitor’s unique badge.${h?update:''}`,
    N('How many walkers were in the first log?',n-r,'walkers','Removing all the repeats leaves one first pass per walker.','Count a walker only on their first crossing.',n),
    ...(h?[N('How many total passes after the update?',n+2*p,'passes','Each new walker makes two passes.','Use events in both windows.')]:[]),
    Q(i,'Can the log show why a walker returned?','No, only the repeated event','Yes, it shows a mistake','Yes, it shows enjoyment','A reason needs evidence about motive.','Several motives can produce the same trip.'));
 });
 // The replay cursor is deliberately local. A pin and the table always
 // describe the selected watch, even with the replay paused mid-crossing.
 w.PlanetLessons['U14-P01-C01-T01'].instrument=({bar,picks,paint})=>{
   bar.innerHTML='<p></p>'+
     '<div class="fl-picks"><button type="button" data-replay>Replay</button><button type="button" data-back>Previous</button>'+
     '<button type="button" data-forward>Next</button></div><output></output>'+
     picks('a',v=>v+' min')+picks('b')+
     '<details><summary>When can badges stand for people?</summary>'+
     '<div class="fl-picks"><button type="button" data-rule="loan">Anyone can borrow a badge</button>'+
     '<button type="button" data-rule="own">One permanent badge per person, never shared</button></div>'+
     '<p role="status"></p></details>';
   const replay=bar.querySelector('[data-replay]'),back=bar.querySelector('[data-back]'),next=bar.querySelector('[data-forward]');
   const enlarge=bar.parentElement.querySelector('.fl-expand');
   const reduced=w.matchMedia('(prefers-reduced-motion: reduce)');
   let values,total,cursor,prior,timer,paused=false;
   function stop(){
     w.clearTimeout(timer);timer=null;
     paused=false;replay.textContent='Replay';
   }
   function motion(){
     stop();
     bar.querySelector('p').textContent=reduced.matches?
       'Replay starts at the first badge. Tap Next or slide along the row. The table keeps the full watch.':
       'Slide along the badges or replay each entry. The table keeps the full watch.';
   }
   motion();
   function show(to){
     cursor=to;
     const {count,badges}=hatchLog(values.a,values.b,cursor);
     const i=count-1,id=ids[i],first=ids.indexOf(id),again=first!==i;
     const entries=count+(count===1?' crossing':' crossings'),unique=badges+(badges===1?' badge':' badges');
     const event='Minute '+times[i]+' · '+id+(again?' repeats. First seen at '+times[first]+'.':' appears for the first time.');
     const x=j=>(j+.5)*720/total;
     const trace=seq(total,j=>{
       const seen=j<count,origin=ids.indexOf(ids[j]),repeat=seen&&origin<j;
       const c=seen?(repeat?gold:mint):dim;
       return dot(x(j),300,42,i===j?white:paper)+dot(x(j),300,35,c)+
         text(x(j),313,seen?ids[j]:'·','#081726',39)+text(x(j),383,times[j],seen?white:blue,31);
     });
     const links=seq(count,j=>{
       const from=ids.indexOf(ids[j]);
       return from===j?'':'<path d="M'+x(from)+' 278 Q'+(x(from)+x(j))/2+' 197 '+x(j)+' 278" fill="none" stroke="'+gold+'" stroke-width="5"/>';
     });
     const treads=seq(8,j=>{
       const x=j<4?21+54*j:496+54*(j-4),y=j%2?148:181;
       return '<path transform="translate('+x+' '+y+') scale(1 '+(j%2?1:-1)+')" fill="'+(j<4?mint:dim)+
         '" d="M0 -6 Q1 -12 12 -8 L12 9 Q0 12 0 5 Z M17 -8 Q42 -18 42 1 Q39 17 25 11 L17 7 Z"/>';
     });
     const hatch=box(256,89,208,139,dim,32)+box(265,98,190,121,'#071725',26)+
       line(277,125,277,193,mint,6)+line(443,125,443,193,mint,6)+
       box(318,109,84,96,again?gold:mint,14)+box(348,118,24,7,paper)+text(360,184,id,'#061624',58);
     paint('<svg viewBox="0 0 720 405" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650">'+
       box(0,0,720,405,'#071828',0)+text(180,49,entries,values.b?blue:mint,36)+
       text(540,49,unique,values.b?mint:blue,36)+line(49+360*values.b,65,311+360*values.b,65,mint,5)+
       treads+hatch+line(35,300,685,300,dim,5)+links+trace+'</svg>',event+' '+entries+', '+unique+'.');
     bar.querySelector('output').textContent=event+' '+entries+', '+unique+'.';
     back.setAttribute('aria-disabled',String(cursor===1));
     next.setAttribute('aria-disabled',String(cursor===total));
   }
   function step(n){if(cursor+n>=1&&cursor+n<=total){stop();show(cursor+n)}}
   function play(){
     if(cursor===total||reduced.matches||w.document.hidden){stop();return}
     replay.textContent='Pause';
     timer=w.setTimeout(()=>{show(cursor+1);play()},1100);
   }
   replay.onclick=()=>{
     if(timer){stop();paused=true;replay.textContent='Resume';return}
     if(!paused)show(1);
     paused=false;
     play();
   };
   back.onclick=()=>step(-1);next.onclick=()=>step(1);
   for(const b of bar.querySelectorAll('[data-rule]'))b.onclick=()=>{
     const right=b.dataset.rule==='own';
     const explanation=bar.querySelector('[role=status]');
     explanation.textContent=right?
       'Yes. Each person uses the same unique badge every time, and nobody else can use it.':
       'If someone borrows A, two different people can leave the same pair of marks.';
     explanation.scrollIntoView({block:'nearest',behavior:'instant'});
   };
   enlarge?.addEventListener('click',stop);
   reduced.addEventListener('change',motion);
   w.document.addEventListener('visibilitychange',stop);
   const seek=p=>{
     const j=Math.min(total,Math.max(1,1+Math.floor(p.x*total)));
     if(j!==cursor)show(j);
   };
   return {axis:'x',
     update(v){stop();values=v;total=hatchLog(v.a,v.b).count;show(total)},
     start(p){if(p.y<.56)return false;stop();prior=cursor;seek(p);return true},
     move:seek,end:seek,cancel(){show(prior)},
     dispose(){
       stop();enlarge?.removeEventListener('click',stop);
       reduced.removeEventListener('change',motion);w.document.removeEventListener('visibilitychange',stop);
     }
   };
 };
 study(12,'Which queue is quicker?','Specify a comparison, a time window and a measured outcome.',
 'Two doors serve the evening crowd.|Choose the same hour at each.|A longer queue can move faster.|Name the outcome before comparing doors.',
 [ctl('Hour','Opening','Noon','Closing'),ctl('Outcome','Mean wait in minutes','People served')],
 Q(2,'Which question has a measurable outcome?','Which door has the lower noon wait?','Which is nicer?','Which always wins?','A window, outcome and comparison define the question.','Nicer needs an operational rule.'),
 Q(0,'Why compare matching hours?','Traffic can change by hour.','Hours determine door color.','Time guarantees identical visitors.','Matching limits one alternative explanation.','Volume can vary over a day.'),
 'Average wait and total served describe different parts of a queue. Use East minus West in the selected hour.',
 'Look for an hour when the busier door also has a shorter wait. Tell a visitor what was measured.',
 (a,b)=>{
   const [e,z]=[[[3,5],[7,4],[6,6]],[[23,18],[19,24],[12,14]]][b][a],unit=b?'served':'minutes';
   return log([['Hour',['Opening','Noon','Closing'][a]],['Unit',unit],['East',e],['West',z],['East less West',e-z]],
     ledgers(['Opening','Noon','Closing'][a]+' · '+unit,['East',e],['West',z],'East minus West = '+(e-z),b?25:8));
 },
 [N('At noon, what is East wait minus West wait?',3,'minutes','Seven minus four gives three.','Compare the same outcome at noon.',-3)],
 (i,h)=>{
   const a=12+2*i,b=3+i%4;
   return report(`At dusk two booking desks report average waits of ${a} seconds for Hill and ${b} seconds for Bay.${h?' Hill also served 30 people and Bay served 18.':''}`,
    N('How much longer is the average Hill wait?',a-b,'seconds','Subtract the two dusk wait times.','Start with Hill.',a+b),
    ...(h?[N('How many more people did Hill serve?',12,'people','Throughput uses the head counts.','Use the two totals served.')]:[]),
    Q(i,'Which question is answered directly?','How did mean waits differ at dusk?','Which desk is friendliest?','Which desk will always be quicker?','The observations cover one window.','Friendliness has no measure here.'));
 });
 study(13,'A prediction that can fail','Test an inclusive threshold against an observed result without moving it.',
 'Forecast clear frames before opening the log.|Raise the threshold before testing it.|Now reveal a second camera roll.|A miss can teach us something.',
 [ctl('Minimum clear frames',4,6,8),ctl('Roll','Dune','Port','Peak')],
 Q(0,'At least six clear frames. Does six pass?','Yes','No, it requires seven','Only if all are clear','At least includes equality.','Strictly more would exclude six.'),
 Q(1,'Why preserve a missed prediction?','It tests the original rule.','Only successes count.','A miss proves all cameras fail.','One observation tests this prediction under these conditions.','Changing the target after seeing the roll hides the test.'),
 'Each roll has ten frames. The prediction concerns this roll alone. Set the minimum before you inspect a different roll.',
 'Find a boundary case and a counterexample. State which prediction failed.',
 (a,b)=>{
   const k=4+2*a,n=[6,3,8][b];
   return log([['Minimum',k],['Roll',['Dune','Port','Peak'][b]],['Clear',n],['Margin',n-k]],
    panel('At least '+k+' clear frames',strip(10,n,201)+line(63+59*k,157,63+59*k,275,gold,4),n+' clear · '+(n>=k?'rule met':'rule missed')));
 },
 [N('Port has three clear frames. How many short of six?',3,'frames','The minimum minus the count gives three.','Find the gap to six.')],
 (i,h)=>{
   const k=18+2*i,n=7+(i%3),added=2+i%4;
   return report(`A recorder predicts at least ${k} readable pages. Only ${n} qualify.${h?' A review recovers '+added+' more from the same batch.':''}`,
    N('How many pages short was the first reading?',k-n,'pages','Subtract qualifying pages from the prediction.','The requirement stays fixed.'),
    ...(h?[N('What shortfall remains after review?',k-n-added,'pages','Recovered pages reduce the deficit.','Keep the forecast fixed.')]:[]),
    Q(i,'What should the log say?','The batch missed its forecast.','All such forecasts are false.','Revise the original forecast downward.','A specific failed prediction can be recorded without a universal conclusion.','One batch tests one forecast.'));
 });
 study(14,'Replace “better” with a test','Build a question about route signs with a comparison and a failure criterion.',
 'Better signs could mean several things.|Choose a route and count errors.|Set a minimum improvement in advance.|Did the new sign meet it?',
 [ctl('Test route','Dock','Hill','Lake'),ctl('Minimum fewer wrong turns',1,3,5)],
 Q(1,'What must “better signs” specify?','A measured outcome and reference','A preferred sign color','The winner before the test','A test compares a defined outcome.','Color by itself leaves better undefined.'),
 Q(2,'Why use equal trip counts?','Raw turn counts reflect exposure.','It guarantees no mistakes.','It proves the signs caused every turn.','More trips allow more errors.','Trip count changes opportunity.'),
 'Separate groups make ten trips per sign on the same route. The archive gives total wrong turns. No random allocation was recorded.',
 'Find two defensible thresholds that reach different verdicts on the same route. Explain the role of the cutoff.',
 (a,b)=>{
   const old=[8,9,5][a],fresh=[5,3,6][a],cut=1+2*b;
   return log([['Route',['Dock','Hill','Lake'][a]],['Old turns',old],['New turns',fresh],['Target reduction',cut],['Observed change',old-fresh]],
    ledgers(['Dock','Hill','Lake'][a]+' · wrong turns',['Old',old],['New',fresh],(old-fresh>=cut?'Met':'Missed')+' · need '+cut+' fewer',10));
 },
 [N('Eight old turns and five new. Reduction?',3,'turns','Improvement is old minus new.','Fewer wrong turns are better.',-3)],
 (i,h)=>{
   const old=14+i,fresh=4+i%3,cut=3+i%4;
   return report(`A museum tries new arrows. Equal groups make ${old} wrong turns on the old course and ${fresh} with new arrows. The planned reduction is ${cut} turns.${h?' A reviewer finds two missed turns in the new log.':''}`,
    Q(i,'Which question can this test answer?','Did logged wrong turns fall by the planned amount?','Do arrows make everyone happier?','Which sign will work worldwide?','The two logs support a local comparison.','No mood outcome was gathered.'),
    N('What reduction did the initial logs show?',old-fresh,'turns','Old turns minus new measures improvement.','Keep the sign of the reduction.'),
    N('By how much does the final reduction exceed the target?',old-fresh-cut-(h?2:0),'turns','Deduct any missed new turns and the original target.','Correct the new log first.'),
    ...(h?[Q(i+1,'The groups chose their routes. Which follow-up is stronger?','Randomly assign signs on matched routes.','Remove slow walkers after scoring.','Increase the threshold after seeing results.','A matched randomized test addresses route choice.','Dropping walkers can change the comparison.')]:[]));
 });
 // Reading studies
 study(21,'The paper behind the poster','Inspect methods and relevance in three short research abstracts.',
 'A poster promises easier map reading.|Open the methods behind that promise.|One report studied a different skill.|Which evidence belongs in this review?',
 [ctl('Abstract','Pier','Vale','Cape'),ctl('Review question','Map accuracy','Reading speed','Either measured outcome')],
 Q(2,'Which detail helps assess a result?','How outcomes were measured','The number of shares','The title font','Methods show how a result was obtained.','Popularity offers no measurement protocol.'),
 Q(0,'Does publication settle relevance?','Check the studied outcome.','All printed claims fit.','A longer article always fits.','A sound study can address another question.','The review sets its own criteria.'),
 'Pier measured correct routes in a randomized comparison. Vale surveyed whether visitors liked the map. Cape timed reading with and without the map. Require a comparison and a relevant outcome.',
 'Find the paper that measures a useful outcome for just one narrow review. Explain why the survey has a different role.',
 (a,b)=>{
   const keep=a!==1&&(b===2||a===2*b);
   return log([['Report',['Pier','Vale','Cape'][a]],['Observed',['Routes correct','Preference','Seconds'][a]],['Review',['Accuracy','Speed','Either'][b]],['Include',keep?'Yes':'No']],
    panel(['Correct routes · comparison','Preference · single survey','Timed reading · comparison'][a],docket(['Outcome','Comparison','Decision'],[a!==1&&(b===2||a===2*b),a!==1,keep]),['Accuracy review','Speed review','Combined review'][b]));
 },
 [N('How many abstracts compare measured speed?',1,'papers','Cape alone times reading.','Preference and accuracy use different outcomes.')],
 (i,h)=>{
   const n=18+2*i,d=4+i%3,r=2+i%4;
   return report(`A school reviews ${n} articles about puzzle accuracy. ${d} measured enjoyment alone.${h?' Another '+r+' accuracy reports omitted the required comparison.':''} All others meet the protocol.`,
    N('How many measured accuracy?',n-d,'articles','Remove the enjoyment-only reports.','Check the outcome first.',n),
    ...(h?[N('How many satisfy both rules?',n-d-r,'articles','Apply the comparison requirement next.','The two exclusion groups are distinct.')]:[]),
    Q(i,'Where can enjoyment reports contribute?','A separate acceptability review','A pooled accuracy estimate','Proof of a higher score','Different evidence can serve a different question.','A rating cannot supply a missing accuracy score.'));
 });
 study(22,'Filter the library','Track a prespecified search through duplicates and exclusions.',
 'Begin with every retrieved record.|Watch a synonym expand the search.|Merge repeat reports by study ID.|Apply the date rule to unique studies.',
 [ctl('Terms','Chart','Chart or atlas','Also map'),ctl('Years','All years','Since 2020','Since 2024')],
 Q(1,'Two entries share a study ID. How many studies?','One','Two','Zero','The ID identifies the underlying study.','Duplicate records do not create independent evidence.'),
 Q(2,'When should dates be set?','Before inspecting effects','After counting positive results','Only for negative papers','Predefined filters limit selective inclusion.','A result-dependent cutoff changes the review question.'),
 'Records appear in search order. A2018, B2021, B2021, C2024, D2025, A2018, E2022 and F2023. Terms retrieve the first four, six or eight. Keep the boundary year.',
 'Broaden the terms without changing the years. Count the extra unique studies that survive.',
 (a,b)=>{
   const raw=4+2*a,yrs=[2018,2021,2024,2025,2022,2023].slice(0,[3,4,6][a]),cut=[0,2020,2024][b],n=yrs.filter(y=>y>=cut).length;
   return log([['Retrieved',raw],['Unique IDs',yrs.length],['Years',cut||'All'],['Kept',n]],
    panel((cut?'Since '+cut:'All years')+' · '+raw+' records',strip(8,raw,146,blue)+strip(8,yrs.length,206,gold)+strip(8,n,266),yrs.length+' unique · '+n+' eligible'));
 },
 [N('Eight records with two repeat entries. Unique studies?',6,'studies','Each repeat represents an existing ID.','Subtract repeats once.')],
 (i,h)=>{
   const n=25+3*i,d=4+i%2,y=6+i%2,e=1+i%3;
   return report(`A search finds ${n} records. Remove ${d} repeats. Of the unique studies, ${y} fall before the cutoff.${h?' A second database adds '+(e+3)+' eligible records, including three already retained.':''}`,
    N('How many survive the first search?',n-d-y,'studies','Apply each exclusion to the right stage.','Subtract duplicate records and then old studies.'),
    ...(h?[N('Unique studies across both searches?',n-d-y+e,'studies','Only new eligible IDs enlarge the pool.','Subtract overlap from the second batch.')]:[]),
    Q(i,'Which detail would let another team rerun the search?','Terms, sources, date and filters','The final count alone','A photo of the best result','An audit trail records the selection process.','Many filters can give the same count.'));
 });
 study(23,'The reach of a claim','Distinguish the tested population and time horizon from a headline.',
 'Read the headline about new readers.|Look for the actual age range.|Now check the length of follow-up.|Keep the claim inside both boundaries.',
 [ctl('Headline group','Adults','Children','All ages'),ctl('Follow-up','Same day','One week','One year')],
 Q(0,'Whose result supports a claim about children?','A study with relevant child participants','A larger adult sample','An adult-only follow-up','Age coverage matters to this claim.','Increasing an adult sample still leaves children unobserved.'),
 Q(2,'Does a one-day score show persistence?','A later measure is needed.','Yes, if it rose sharply.','Yes, if the sample is large.','Duration requires observation over time.','An immediate gain has no later time stamp.'),
 'The source reports adults only, at baseline, on test day and one week later. The headline must describe an observed group at an observed time.',
 'Hold group fixed and extend the claim. Find a claim that exceeds two boundaries.',
 (a,b)=>{
   const group=['Adults','Children','All ages'][a],time=['Same day','One week','One year'][b];
   return log([['Group',group],['Time',time],['Missing dimensions',+(a>0)+ +(b>1)]],
    panel(group+' · '+time,docket(['Group','Timing','Full claim'],[!a,b<2,!a&&b<2]),'Archive · adults through week one'));
 },
 [N('A headline about all ages at one year exceeds how many dimensions?',2,'dimensions','Age and follow-up both exceed the source.','Check group and time separately.')],
 (i,h)=>{
   const end=7+i,target=30+3*i;
   return report(`A commuter study reports through day ${end} for day-shift riders. A headline extends to day ${target} for all shifts.${h?' A second day-shift report extends follow-up by six days.':''}`,
    N('How far past the first report does the headline extend?',target-end,'days','Subtract the last observed day.','Use the first report only.'),
    ...(h?[N('How many days remain unsupported after the extension?',target-end-6,'days','Later evidence narrows the time gap.','The extra days extend only one shift.')]:[]),
    Q(i,'Which population statement survives?','The observations concern day-shift riders.','All shifts have the same outcome.','The extra days cover night workers.','Time coverage and population coverage are separate.','Check the shifts actually recruited.'));
 });
 study(24,'Trace the headline to its source','Audit a headline against a report, a correction and a duplicate.',
 'A headline doubles a reading gain.|Read the trial and its reprint.|Now open the correction notice.|How much gain can we report?',
 [ctl('Evidence','Trial only','Plus reprint','Plus correction'),ctl('Headline gain',2,4,8)],
 Q(0,'Does a reprint independently confirm a trial?','No, it repeats the same data.','Yes, two titles mean two tests.','Yes, when its title is shorter.','The underlying participants remain the same.','Track the dataset across reports.'),
 Q(1,'What belongs in a corrected review?','The revision and its reason','Only the higher number','An average of both versions','A correction replaces the superseded value.','Selecting the larger version ignores a known error.'),
 'A local trial reports four extra pages read. A magazine repeats it. A correction removes two pages counted twice. Compare the headline to the latest available gain.',
 'Locate the evidence that changes the estimate. Rewrite an inflated headline with its scope intact.',
 (a,b)=>{
   const gain=a===2?2:4,title=2**(b+1);
   return log([['Documents',a+1],['Independent trials',1],['Latest gain',gain],['Headline',title],['Overstatement',title-gain]],
    ledgers((a+1)+' documents · one trial',['Headline',title],['Trial',gain],'Headline minus trial = '+(title-gain),8));
 },
 [N('A headline claims eight pages. Corrected gain is two. Excess?',6,'pages','Eight minus two leaves six.','Use the corrected record.')],
 (i,h)=>{
   const gain=8+i,headline=17+3*i,err=2+i%4;
   return report(`One branch reports ${gain} extra checkouts after a display change. Two blogs repeat that dataset. A headline claims ${headline} extra checkouts at every branch.${h?' An audit removes '+err+' duplicate checkouts from the gain.':''}`,
    N('How many independent datasets appear?',1,'datasets','The blogs cite the branch report.','Follow the citations to their origin.',3),
    ...(h?[N('Corrected gain?',gain-err,'checkouts','Remove duplicates from the reported gain.','Use the source count.')]:[]),
    N('Headline excess over the best available gain?',headline-gain+(h?err:0),'checkouts','Compare to the latest valid branch count.','Subtract the corrected gain when one exists.'),
    Q(i,'Which revision fits the evidence?','Report the observed change at this branch.','Promise the increase at every branch.','Claim the display caused the whole change.','A local before-and-after comparison leaves competing explanations.','The blogs add no other branches.'));
 });
 // Measurement
 study(31,'Curiosity or free time?','Check whether a proxy responds to a competing explanation.',
 'We cannot read curiosity directly.|Count questions during an open hour.|Give the same visitors longer access.|A proxy can move for two reasons.',
 [ctl('Questions per ten minutes',1,2,3),ctl('Time available','10 min','20 min','40 min')],
 Q(1,'Can a visitor ask more without a higher rate?','Yes, with more time','No, the count is the rate','Only with a different visitor','Total questions depend on available time.','A count has no time denominator.'),
 Q(0,'What evidence supports a curiosity measure?','Convergence with independent measures','A particularly large count','More decimal places','Construct validity needs evidence linking a measure to its concept.','Large values can reflect longer access.'),
 'Question count is a proposed indicator of curiosity. The model holds question rate constant over time. A rate alone also cannot establish motivation.',
 'Produce the same total from two rates. Describe the hidden variable that makes the count ambiguous.',
 (a,b)=>{
   const rate=a+1,blocks=1<<b,count=blocks*rate;
   return log([['Minutes',blocks*10],['Rate per ten',rate],['Questions',count]],
    panel('Intervals of ten minutes',seq(blocks,j=>box(68+j*151,150,132,120,paper)+seq(rate,k=>text(92+43*k+j*151,219,'?',mint,34))),
     count+' questions in '+blocks*10+' minutes'));
 },
 [N('Two questions every ten minutes over forty minutes?',8,'questions','Multiply the rate by four blocks.','Count complete blocks.')],
 (i,h)=>{
   const r=4+i,t=2+i%3;
   return report(`A fictional museum visitor opens ${r*t} exhibits in ${10*t} minutes.${h?' A second visitor opens '+(r+2)+' in ten minutes.':''}`,
    N('First visitor’s rate per ten minutes?',r,'exhibits','Divide by the number of ten-minute blocks.','Convert time into ten-minute blocks.',r*t),
    ...(h?[N('How many would the second open in the first visitor’s time at a constant rate?',(r+2)*t,'exhibits','Use the second rate for the common duration.','Multiply by the same block count.')]:[]),
    Q(i,'Can you infer a preference from opens alone?','No, layout could affect opens.','Yes, more opens always mean more interest.','Yes, time adjustment measures preference exactly.','A proxy can respond to multiple influences.','Consider where the exhibits appeared.'));
 });
 study(32,'What counts as a pause?','Write an operational definition with a threshold and a boundary convention.',
 'Each interruption has a measured duration.|Move the cutoff for a pause.|Test exactly equal durations separately.|A written rule should settle ties.',
 [ctl('Threshold in seconds',2,4,6),ctl('Boundary','At least','Longer than')],
 Q(0,'At least four seconds includes which event?','Exactly four','Three seconds','Only five or more','Equality qualifies.','Shorter intervals miss the minimum.'),
 Q(2,'Why record the boundary rule?','Coders can reproduce a classification.','It lengthens the stops.','It removes all clock error.','A consistent rule helps coders handle ties.','Changing labels leaves durations unchanged.'),
 'Six breaks last 1, 2, 3, 4, 6 and 8 seconds. Change only the rule used to classify them.',
 'Change the boundary without changing the duration threshold. Identify the exact event that moves.',
 (a,b)=>{
   const cut=2+2*a,d=[1,2,3,4,6,8],keep=d.map(v=>b?v>cut:v>=cut),n=keep.filter(Boolean).length;
   return log([['Rule',(b?'> ':'≥ ')+cut+' s'],['Pauses',n],['Other breaks',6-n]],panel('Duration in seconds',
    seq(6,j=>box(81+j*97,271-d[j]*16,66,d[j]*16,keep[j]?mint:dim)+text(114+j*97,300,d[j],blue,18)),
    n+' meet '+(b?'> ':'≥ ')+cut+' seconds'));
 },
 [N('At least four seconds. Count qualifying breaks.',3,'breaks','Four, six and eight qualify.','Include the boundary.',2)],
 (i,h)=>{
   const n=8+i,r=3+i%3;
   return report(`A speech log has ${n} gaps above five seconds, ${r} at five and four shorter gaps.${h?' A clock check moves two of the longer gaps to exactly five.':''}`,
    N('How many gaps initially last at least five seconds?',n+r,'gaps','Include the ties and longer gaps.','Exclude only the shorter group.',n),
    ...(h?[N('After correction, how many last strictly longer than five?',n-2,'gaps','The newly tied gaps leave the strict count.','Exclude every tie.')]:[]),
    Q(i,'Which rule lets a second coder reproduce the inclusive count?','Count every gap lasting five seconds or more.','Count noticeable pauses.','Count gaps exceeding five seconds.','A timed inclusive rule settles the boundary.','Noticeable depends on the observer.'));
 });
 study(33,'The clock that runs late','Separate fixed measurement bias from variation across repeated readings.',
 'A reference pulse arrives at ten.|Shift the clock by a fixed amount.|Now spread readings around their center.|Repeated readings can agree and miss.',
 [ctl('Fixed delay in ms',0,2,5),ctl('Symmetric jitter in ms',0,1,3)],
 Q(1,'Can all readings agree and still miss ten?','Yes, with a fixed delay','No, agreement proves accuracy','Only with random variation','A common offset survives perfect repeatability.','Agreement compares readings to one another.'),
 Q(2,'What reveals a fixed offset?','A reference with a known time','A larger display','Reporting a single unknown pulse','The reference supplies the target for comparison.','Resolution alone does not calibrate a clock.'),
 'Repeated timestamps equal 10 ms plus a fixed delay and deviations of minus jitter, zero and plus jitter. Symmetry is deliberate in this model.',
 'Find accurate mean readings with poor agreement. Then find exact agreement with a biased mean.',
 (a,b)=>{
   const bias=[0,2,5][a],m=10+bias,j=[0,1,3][b];
   return log([['Readings in ms',[m-j,m,m+j].join(', ')],['Mean',m],['Bias',bias],['Range',2*j]],
    panel('Reference at 10 ms',line(360,137,360,295,gold)+seq(3,k=>dot(60+30*(m+(k-1)*j),161+54*k,11,mint)+text(60+30*(m+(k-1)*j)-34,168+54*k,m+(k-1)*j)),
      'Bias '+bias+' ms · range '+2*j+' ms'));
 },
 [N('Against 10 ms, what is the bias of 11, 12, 13?',2,'ms','Mean twelve minus reference ten.','Use mean minus target.',12)],
 (i,h)=>{
   const ref=20+i,offset=3+i,mid=ref+offset,d=1+i%5;
   return report(`A known ${ref} mm standard reads ${mid-d}, ${mid} and ${mid+d} mm.${h?' A second object reads '+(mid+9)+' mm on this device. Assume the offset stays constant.':''}`,
    N('Mean minus standard?',offset,'mm','The symmetric triplet centers at the middle value.','Subtract the standard from that center.',mid),
    ...(h?[N('Corrected second object length?',ref+9,'mm','Subtract the estimated positive offset.','Apply calibration to the new reading.')]:[]),
    Q(i,'Which change addresses the common error?','Calibrate against the standard.','Repeat without correcting the offset.','Round each reading upward.','Repetition alone preserves a fixed bias.','A larger sample can still center on the wrong value.'));
 });
 study(34,'Two measures of wayfinding','Compare a self-rating and successful navigation against an independent route task.',
 'A confident traveler can get lost.|Compare a rating with actual arrivals.|Change the confidence cutoff and recount.|Check both against an unfamiliar route.',
 [ctl('Minimum self-rating',2,3,4),ctl('Route','Town','Cliffs','Quay')],
 Q(1,'What checks whether confidence predicts arrival?','Compare predictions to actual arrival.','Count ratings alone.','Keep only confident arrivals.','Both correct and incorrect predictions matter.','A rating without an outcome cannot show agreement.'),
 Q(2,'Why try a new route?','Check whether the relationship transfers.','Guarantee higher confidence.','Make the old score larger.','Familiarity may influence performance.','Another route can expose a boundary.'),
 'Six travelers rate confidence from one to five. Ratings are 1, 2, 2, 3, 4, 5. A rating at or above the cutoff predicts arrival. The second row shows actual arrivals.',
 'Find a cutoff that reduces false alarms but creates misses. Decide which error is costlier for a guide.',
 (a,b)=>{
   const pred=[1,2,2,3,4,5].map(x=>x>=2+a),actual=['001111','000101','010011'][b];
   const fp=pred.filter((p,j)=>p&&!+actual[j]).length,miss=pred.filter((p,j)=>!p&&+actual[j]).length;
   return log([['Cutoff',2+a],['Route',['Town','Cliffs','Quay'][b]],['Arrivals',actual.split('').join(' ')],['False alarms',fp],['Misses',miss]],
    panel('Predict arrival at '+(a+2)+' or higher',text(110,183,'Predicted',blue,19)+text(110,260,'Arrived',blue,19)+
      seq(6,j=>dot(228+77*j,175,15,pred[j]?mint:dim)+box(213+77*j,235,30,30,+actual[j]?gold:dim)),
      fp+' false alarms · '+miss+' misses'));
 },
 [N('Five predicted arrivals include two who get lost. False alarms?',2,'travelers','These are predicted successes that failed.','Check predicted positives against arrival.')],
 (i,h)=>{
   const tp=7+i,fp=2+i%3,miss=3+i%4;
   return report(`Among ${tp+fp} high ratings, ${fp} travelers got lost. Among lower ratings, ${miss} arrived.${h?' A stricter cutoff moves four successful and one unsuccessful traveler into the lower group.':''}`,
    N('How many high raters originally arrived?',tp,'travelers','Take the high group minus false alarms.','Use only the original high group.'),
    N('How many arrived in total?',tp+miss,'travelers','Add arrivals from each group.','Changing a cutoff does not change actual trips.'),
    ...(h?[N('Missed arrivals after the stricter rule?',miss+4,'travelers','Four successful travelers now have low ratings.','Count actual successes below the cutoff.')]:[]),
    Q(i,'What does a high rating measure directly?','Reported confidence','A guaranteed arrival','A calibrated distance','An outcome check tests the confidence proxy.','A traveler can feel confident and still get lost.'));
 });
 // Sampling
 study(41,'The island register','Distinguish a target population from the people a recruitment list can reach.',
 'Draw the boundary around one island.|Now add residents across the channel.|The mailing list still covers one shore.|Who has no chance of selection?',
 [ctl('Target','North','Both islands','South'),ctl('Directory','North only','Both islands','South only')],
 Q(0,'A complete north list covers which target?','North residents','All residents on both islands','South residents','The list contains only northern addresses.','A missing island has no listed residents.'),
 Q(2,'Does inviting everyone on a list ensure target coverage?','Only if the list covers the target.','Always','Only with an even list size','Invitations cannot reach people omitted from the list.','Compare the directory with the target first.'),
 'North has twelve residents and South has eight. One dot represents one fictional resident. Gold marks missing target members, green marks reachable members and gray is outside the target.',
 'Compare an all-island census attempt with a North-only mailing. Then change the target while keeping the list.',
 (a,b)=>{
   const flags=[[1,0],[1,1],[0,1]],t=flags[a],d=flags[b],n=12*t[0]+8*t[1],reach=12*t[0]*d[0]+8*t[1]*d[1];
   return log([['Target size',n],['Directory size',12*d[0]+8*d[1]],['Reachable',reach],['Unlisted',n-reach]],
    panel('Directory · '+['North','Both','South'][b],seq(2,k=>box(55+321*k,141,286,148,paper)+text(198+321*k,174,k?'South':'North')+
      seq(k?8:12,j=>dot(110+321*k+58*(j%4),202+32*Math.floor(j/4),10,t[k]?(d[k]?mint:gold):dim))),
     reach+' reachable of '+n+' in target'));
 },
 [N('Both islands are the target. North is listed. Who is missing?',8,'residents','South has eight residents.','Subtract the complete North list from twenty.')],
 (i,h)=>{
   const n=42+2*i,r=21+i,z=5+i%3;
   return report(`A reading circle targets all ${n} members. Its directory lists ${r} current members.${h?' A second list adds '+(z+4)+' current members, four already listed.':''}`,
    N('How many are missing from the first directory?',n-r,'people','Compare the directory to the entire circle.','Use target minus listed.'),
    ...(h?[N('How many are still missing after merging?',n-r-z,'people','Only unique new names expand coverage.','Remove the overlap before updating.')]:[]),
    Q(i,'What is the original sampling frame?','The first directory','Everyone who might join later','Only returned surveys','The frame is the list available for selection.','Future members are outside this target.'));
 });
 study(42,'Invitations at different hours','Quantify how unequal response changes a volunteer sample.',
 'Two shifts get equal invitations.|Day workers answer a little more.|Offer evening hours for returning surveys.|Watch the share of night workers.',
 [ctl('Day responses',5,10,15),ctl('Night responses',5,10,20)],
 Q(1,'Can equally invited groups be unequally represented?','Yes, if response differs.','No, invitations determine the final mix.','Only if invitations are lost.','The observed group depends on who responds.','A response is an additional step.'),
 Q(2,'Which revision addresses a timing barrier?','Offer different response windows.','Repeat only daytime reminders.','Delete unmatched night responses.','Access at night can improve coverage.','More daytime notices repeat the same barrier.'),
 'Twenty invitations go to each shift. Use responses divided by all responses for the sample share. Use invitations to that shift for its response rate.',
 'Find two response totals that preserve the same shift mix. Explain why equal shares alone do not remove bias within shifts.',
 (a,b)=>{
   const d=5+5*a,n=[5,10,20][b],share=+(n*100/(d+n)).toFixed(1);
   return log([['Day returned',d],['Night returned',n],['Night response',n*5+'%'],['Night share',share+'%']],
    panel('Responses from twenty invitations per shift',strip(20,d,158)+strip(20,n,237,gold),'Night shift · '+share+'% of returns'));
 },
 [N('Ten day and ten night responses. Night share?',50,'percent','Ten out of twenty returns are night workers.','Use the combined returns.')],
 (i,h)=>{
   const day=22+2*i,night=8+i%2,added=3+i%4;
   return report(`Two shifts each received ${50+2*i} invitations. Day returned ${day} and night returned ${night}.${h?' A late drop box brings '+added+' more night replies.':''}`,
    N('How many initial returns in all?',day+night,'replies','Add actual replies.','Leave unreturned invitations out.'),
    ...(h?[N('How many further night replies would equal day returns?',day-night-added,'replies','Subtract all night replies from the day count.','Include the late box.')]:[]),
    Q(i,'Which bias is still possible within shifts?','Those with strong opinions may respond more.','Only daytime forms can be biased.','Equal invitation counts guarantee an unbiased mean.','Self-selection can occur within either shift.','A response may depend on a person’s views.'));
 });
 study(43,'Rebuild the district mix','Use target shares to combine group means and state a transfer assumption.',
 'Two districts report different trip times.|Start with the sample’s district mix.|Now restore the target population shares.|Which local values must still transfer?',
 [ctl('Sample from Coast','25%','50%','75%'),ctl('Target from Coast','25%','50%','75%')],
 Q(1,'When Coast trips take longer, what raises the combined mean?','More weight on Coast','Less weight on Coast','Changing the order of the rows','Each group mean contributes in proportion to its share.','Check which district has the higher value.'),
 Q(0,'What does weighting assume here?','Group means apply within target districts.','All travelers are identical.','Weights repair every possible bias.','Weighting adjusts the group mix under a transfer assumption.','Groups can have different travel times.'),
 'Coast averages 28 minutes and Ridge averages 12. Weighted mean equals Coast share times 28 plus Ridge share times 12. The second estimate uses target shares.',
 'Hold the target constant and oversample Coast. Which mean changes and which stays fixed?',
 (a,b)=>{
   const sample=16+4*a,target=16+4*b;
   return log([['Sample Coast share',25*(a+1)+'%'],['Target Coast share',25*(b+1)+'%'],['Sample mean',sample],['Target estimate',target]],
    ledgers('Mean travel time in minutes',['Sample',sample],['Target',target],'Target minus sample = '+(target-sample),28));
 },
 [N('One quarter Coast, three quarters Ridge. Weighted mean?',16,'minutes','Seven plus nine equals sixteen.','A quarter of 28 plus three quarters of 12.',20)],
 (i,h)=>{
   const a=12+i,b=a+16;
   return report(`Valley trips average ${a} minutes and Lake trips average ${b}. Lake forms one quarter of the target.${h?' The sample is three quarters Lake.':''} Assume means transfer within each group.`,
    N('Estimated target mean?',a+4,'minutes','Only one quarter receives the higher mean.','Start at the Valley mean and add one quarter of the gap.',a+8),
    ...(h?[N('Unweighted sample mean?',a+12,'minutes','Three quarters of the observations come from Lake.','Use the sample mix for the sample mean.')]:[]),
    Q(i,'What would undermine this transfer?','Only unusually quick Lake trips were observed.','Both groups have reported means.','The group names were reversed in the table order.','Biased local means can persist after weighting.','Ask who supplied the observations within each group.'));
 });
 study(44,'A district without a voice','Bound a district-wide result when a group is entirely unobserved.',
 'The headline promises a district majority.|One neighborhood sent no survey forms.|Give every missing person a negative vote.|Then test the most favorable extreme.',
 [ctl('Known yes votes',27,42,55),ctl('Unobserved district size',10,25,40)],
 Q(2,'Should unobserved replies automatically count as no?','Only for the lower bound','Yes, for every estimate','No, always count them as yes','Both extremes bound the possibilities.','No reply leaves the answer unknown.'),
 Q(1,'When is a strict majority secure?','Even the lower bound exceeds half.','The upper bound exceeds half.','Half the respondents voted yes.','A guaranteed majority must hold in the least favorable case.','The upper bound shows only possibility.'),
 'The district contains 100 people. Every observed person answered yes or no. Missing residents could all say no or all say yes. A majority means more than 50.',
 'Find an uncertain majority and one guaranteed by observed votes. Explain why the bounds differ.',
 (a,b)=>{
   const yes=[27,42,55][a],miss=10+15*b;
   return log([['Known yes',yes],['Known no',100-miss-yes],['Unobserved',miss],['Possible yes',yes+' to '+(yes+miss)]],
    panel('District total · 100 votes',range(yes,yes+miss,50),yes>50?'Majority secured':yes+miss>50?'Majority uncertain':'Majority ruled out'));
 },
 [N('Forty-two yes and ten unobserved. Maximum yes?',52,'votes','Add potential yes votes to observed yes.','Give every unknown a yes.')],
 (i,h)=>{
   const y=41+i,m=18+i,late=3+i%4;
   return report(`A library counts ${y} yes and ${y+4} no. Another ${m} eligible residents have not answered.${h?' Later, '+late+' of them reply no.':''}`,
    N('Minimum final yes count?',y,'votes','The minimum preserves only confirmed yes votes.','Unknown votes need not favor the plan.'),
    N('Maximum after all listed updates?',y+m-(h?late:0),'votes','Only the remaining unknown votes can increase the count.','Use original yes plus residents still unanswered.'),
    ...(h?[N('What is the minimum number of yes votes for a strict majority?',Math.floor((2*y+4+m)/2)+1,'votes','More than half requires the next integer above half.','Include late and unanswered residents in the total.')]:[]),
    Q(i,'Which next step addresses missing experience?','Reach the unobserved group by another route.','Duplicate observed forms.','Publish the maximum as a forecast.','Direct outreach supplies the missing information.','Repeated forms cannot cover a missing group.'));
 });
 // Research ethics
 study(51,'A choice that stays open','Respect declines and withdrawals when deciding which fictional records remain eligible.',
 'An invitation leaves room for refusal.|A signature records an initial choice.|Some volunteers later withdraw their permission.|Update the working set before analysis.',
 [ctl('Opt in out of twenty',10,15,20),ctl('Withdraw before analysis',0,2,5)],
 Q(1,'Can a declined invitation supply usable data here?','No, explicit permission is required.','Yes, silence counts.','Yes, if the team is short.','This protocol requires active agreement.','Absence of refusal is insufficient.'),
 Q(2,'Why offer an independent way to decline?','Reduce pressure from a supervisor.','Increase the recorded yes count.','Keep withdrawals secret from the analyst.','A free choice needs a realistic way to decline.','Participation remains optional.'),
 'This fictional project promises deletion of linked contributions on withdrawal before analysis. No real participants or identifiers are collected.',
 'Hold the initial number fixed. Compare the consequences of five withdrawals and five initial declines.',
 (a,b)=>{
   const yes=10+5*a,leave=[0,2,5][b];
   return log([['Invited',20],['Declined',20-yes],['Withdrew',leave],['Eligible',yes-leave]],
    panel('Twenty invitations',seq(20,j=>dot(91+(j%10)*59,177+73*Math.floor(j/10),17,j>=yes?dim:j>=yes-leave?red:mint)),
      (yes-leave)+' eligible · '+leave+' withdrawn · '+(20-yes)+' declined'));
 },
 [N('Fifteen agreed and two withdrew. How many remain?',13,'records','Withdrawals remove two of the initial fifteen.','Start with active permission.')],
 (i,h)=>{
   const invited=30+3*i,d=5+i%3,r=2+i%3;
   return report(`A fictional exhibition sends ${invited} invitations. ${d} decline and everyone else agrees. ${r} later withdraw before analysis. The study promises removal.${h?' Each remaining visitor contributed three sketches.':''}`,
    N('How many contributors remain eligible?',invited-d-r,'contributors','Remove declines and withdrawals once each.','Both groups are outside the current permission set.'),
    ...(h?[N('How many eligible sketches?',3*(invited-d-r),'sketches','Three sketches come from each remaining contributor.','Count people before sketches.')]:[]),
    Q(i,'A supervisor demands names of decliners. What protects choice?','Keep decisions private and allow penalty-free refusal.','Post a list of decliners.','Require a reason to leave.','Public pressure can undermine voluntary choice.','The supervisor has no role in individual decisions here.'));
 });
 study(52,'When a small cell stands out','Apply a fictional release rule and check what totals can reveal.',
 'A table has no personal names.|One category still isolates a small group.|Try combining adjacent districts before release.|Can totals reveal a hidden value?',
 [ctl('Breakdown','Blocks','Districts','Whole area'),ctl('Minimum published count',3,5,8)],
 Q(1,'Can a small group stand out after names disappear?','Yes, a rare combination can stand out.','No, names are the only clue.','Only if totals are absent.','Context can single out a person.','Location and role can also distinguish records.'),
 Q(0,'A total equals two cells. One is hidden. What else matters?','Whether subtraction recovers it','Whether the cells have colors','Whether the table is printed','The total and visible cell can reveal the hidden count.','Check the other released values.'),
 'Synthetic counts are 2, 3, 6 and 9. Districts combine adjacent pairs. The chosen minimum is a classroom rule, with no guarantee of privacy. Check totals before sharing.',
 'Find one grouping that passes the count check at five. Explain what detail is lost.',
 (a,b)=>{
   const values=[[2,3,6,9],[5,15],[20]][a],cut=[3,5,8][b],small=values.filter(v=>v<cut).length;
   return log([['Groups',values.join(', ')],['Minimum',cut],['Below rule',small],['Total',20]],
    panel('Review counts below '+cut,seq(values.length,j=>{
      const v=values[j],x=360+(j-(values.length-1)/2)*145;
      return box(x-56,149,112,117,paper)+text(x,194,v,v<cut?red:mint,31)+text(x,239,v<cut?'Hold':'Pass',white,20);
    }),small+' cells need further review'));
 },
 [N('Counts 2, 3, 6, 9 and minimum 5. How many fail?',2,'cells','Two and three are smaller than five.','Count groups rather than residents.')],
 (i,h)=>{
   const total=52+2*i,small=3+i,other=total-small;
   return report(`A two-cell table hides one count but shows a total of ${total} and a visible count of ${other}.${h?' Policy requires at least '+(small+5)+' in every released cell.':''}`,
    N('What hidden count can be inferred?',small,'records','Subtract the released count from the total.','The two groups exhaust the table.'),
    ...(h?[N('How many below the minimum is that inferred group?',5,'records','Compare the inferred cell with the cutoff.','Subtract the inferred count from the rule.')]:[]),
    Q(i,'Which revision blocks this subtraction using this table alone?','Publish the combined count only.','Remove the hidden label only.','Rename the two columns.','Only the combined count leaves the split undetermined.','A label change leaves the arithmetic intact.'));
 });
 study(53,'One invitation, unequal costs','Compare participation burdens before choosing an access support.',
 'Both groups receive identical invitations.|One group travels much farther.|Offer a shorter route or remote session.|Compare the remaining time burdens.',
 [ctl('Round-trip travel','20 min','50 min','80 min'),ctl('Access support','None','Save 15 minutes','Remote with setup')],
 Q(0,'Do identical invitations guarantee equal access?','Travel can differ.','Yes, each letter is the same.','Yes, if attendance is optional.','Different costs can limit access.','A common message changes no travel time.'),
 Q(1,'What should a remote option check first?','Whether people can use it','Whether invitations are numbered','Whether the sample doubles','Technology and access needs can introduce barriers.','A remote option is useful only when usable.'),
 'Both groups attend a 20-minute session. Local travel is ten minutes. Distant travel is adjustable. A remote visit replaces travel with ten minutes of setup.',
 'Reduce the burden gap in two ways. Identify an assumption the remote model leaves out.',
 (a,b)=>{
   const travel=20+30*a,total=20+[travel,travel-15,10][b];
   return log([['Distant journey',travel],['Support',['None','Shuttle','Remote'][b]],['Local minutes',30],['Distant minutes',total],['Gap',total-30]],
    ledgers('Journey '+travel+' min · '+['in person','shuttle','remote'][b],['Local',30],['Distant',total],'Distant minus local = '+(total-30)+' min'));
 },
 [N('A 50-minute trip and a 20-minute session. Total burden?',70,'minutes','Travel and attendance both cost time.','Add both parts.')],
 (i,h)=>{
   const t=38+2*i,d=9+i%4,n=5+i%3;
   return report(`A shared activity lasts 25 minutes. One group travels 12 minutes and the other ${t}. A shuttle saves the latter ${d} minutes.${h?' The distant group attends '+n+' times.':''}`,
    N('Distant minus local total time after the shuttle?',t-d-12,'minutes','The shared activity cancels in the difference.','Reduce the distant trip first.'),
    ...(h?[N('Total shuttle time saved per distant attendee?',n*d,'minutes','Each attendance saves the same time.','Multiply by the visit count.')]:[]),
    Q(i,'Which evidence should accompany the time difference?','Whether the shuttle is usable at each session','An assurance that all access issues disappeared','Only how many letters were sent','Minutes capture one part of burden.','A time saving alone says little about usability.'));
 });
 study(54,'Review before release','Audit voluntary entry, data minimization and disclosure in a fictional field report.',
 'Check which records still carry permission.|Some entries must leave the analysis.|Compare releasing two rows with one total.|Document what the safeguards still miss.',
 [ctl('Expired permissions',0,3,5),ctl('Release','Two sites','Hide small site only','Combined total only')],
 Q(2,'Which check comes before a release threshold?','Whether records have permission','How colorful the chart is','How to reach a larger total','First identify the authorized dataset.','A chart cannot supply consent.'),
 Q(1,'A hidden value can be computed from a total. What failed?','The release review missed a deduction.','The subtraction changes permission.','The records became anonymous automatically.','A disclosure review includes derived values.','Permission and deductive disclosure are separate checks.'),
 'Site A has 16 authorized responses. Site B starts with seven. Remove expired permissions at B. A local rule flags counts below five. The two-site total is always included. Review accessibility separately.',
 'Try a single hidden cell. Explain whether it can be recovered and design a lower-detail report.',
 (a,b)=>{
   const n=7-[0,3,5][a],risk=n<5&&b!==2;
   return log([['Current B',n],['Combined',16+n],['Report',['Both','A and total','Total only'][b]],['Small value disclosed',risk?'Yes':'No']],
    panel('Authorized records only',note(143,213,'Site A',b===2?'Hidden':16)+note(360,213,'Site B',b?'Hidden':n)+note(577,213,'Total',16+n,gold),
    risk?'Small count recoverable':b===2?'Only combined total shown':'No value below five'));
 },
 [N('Seven authorized at B and three expire. What remains?',4,'responses','Remove all expired permissions.','Start with the smaller site.')],
 (i,h)=>{
   const a=28+i,b=9+i%3,drop=b-4;
   return report(`The East site holds ${a} authorized responses. West has ${b}, but ${drop} permissions expire. The plan shows East and the combined total. A rule flags groups below five.${h?' Two additional East participants withdraw before publication.':''}`,
    N('How many authorized records remain at release?',a+4-(h?2:0),'records','Remove expired permissions and any later withdrawals.','Audit the two sites separately.'),
    N('How many West responses could be deduced?',4,'responses','The released total minus final East recovers West.','Only West expirations affect West.'),
    Q(i,'Which proposal avoids exposing the small split?','Use a combined authorized total and review other releases.','Publish East and the total.','Use all responses to pass five.','Combining prevents this particular subtraction.','Visible totals can reconstruct West.'),
    ...(h?[Q(i+1,'A manager wants decliners identified. Which response is appropriate?','Offer an independent, private refusal channel.','Disclose them to boost recruitment.','Require all workers to join.','Voluntary participation needs a genuine alternative.','Pressure can distort both choice and recruitment.')]:[]));
 });
 // Evidence synthesis
 study(61,'What did the visitor mean?','Apply a codebook to ambiguous comments and check agreement before adjudication.',
 'Read each phrase before assigning codes.|Two readers disagree about the word slow.|Revise the rule for unclear references.|Keep the first disagreement on record.',
 [ctl('Excerpt set','Station','Garden','Gallery'),ctl('Delay code','Explicit wait only','Any mention of slow','Wait or slow queue')],
 Q(0,'Which phrase directly states a delay?','I waited outside.','The painting was blue.','I walked slowly.','The first phrase reports waiting.','Look for waiting in the speaker’s account.'),
 Q(2,'Why record the original coding?','Show disagreement before reconciliation.','Prove agreement means truth.','Delete all difficult excerpts.','Keeping decisions visible exposes ambiguous cases.','Agreement can still follow an unsuitable codebook.'),
 'Three excerpts appear in order. The middle rule codes both slow and wait words. A second reader codes only waiting or a slow queue. Initials show the two independent coding decisions.',
 'Find a rule that mistakes movement speed for waiting. Explain why two coders agreeing may still miss a theme.',
 (a,b)=>{
   const items=[['Wait outside','Slow queue','Slow walk'],['Slow tour','Wait at gate','Quick entry'],['Slow queue','Busy hall','Slow stairs']][a];
   const code=items.map(x=>x.startsWith('Wait')||b===1&&x.startsWith('Slow')||b===2&&x==='Slow queue');
   const other=items.map(x=>x.startsWith('Wait')||x==='Slow queue');
   const dif=code.filter((x,j)=>x!==other[j]).length;
   return log([['Excerpts',items.join(' / ')],['First rule',['Wait','Wait or slow','Wait or queue'][b]],['First codes',code.map(Number).join(' ')],['Second codes',other.map(Number).join(' ')],['Disagree',dif]],
    panel(['Exact wait','Any slow or wait','Wait or slow queue'][b],seq(3,j=>text(119,165+55*j,items[j],white,20,'start')+
      text(434,165+55*j,'A  '+Number(code[j]),mint)+text(560,165+55*j,'B  '+Number(other[j]),gold)),dif+' disagreements'));
 },
 [N('On the Station set, count explicit waits.',1,'excerpts','Wait outside is the only explicit wait.','A slow queue falls outside the strict wording.')],
 (i,h)=>{
   const both=8+i,no=6+i%5,a=3+i%2,b=2;
   return report(`Two coders both flag ${both} notes and both reject ${no}. Only A flags ${a} more, only B flags ${b}.${h?' On review they add two of the disputed notes to the common positive set and reject the rest.':''}`,
    N('How many original agreements?',both+no,'notes','Agreements include shared positives and negatives.','Keep disputed notes separate.',both),
    ...(h?[N('Final positive count after review?',both+2,'notes','Only two disputed notes join the common positives.','Keep the original agreement tally intact.')]:[]),
    Q(i,'What should a coding audit retain?','The codebook and both initial decisions','Only the reconciled labels','A rule that agreement proves validity','Initial decisions show how much judgment the categories required.','Consensus can hide disagreement.'));
 });
 study(62,'The size of each archive','Compare a pooled event rate with an equal-site average.',
 'Small and large sites report progress.|Give each site the same weight.|Now count every recorded trip equally.|Explain why both answers can be useful.',
 [ctl('Harbor trips',10,30,60),ctl('Summit trips',10,20,40)],
 Q(2,'What gives each trip equal weight?','Total successes divided by total trips','A simple mean of site rates','The busier site alone','Pooling uses trip counts as weights.','A site average gives each location equal importance.'),
 Q(0,'When is an equal-site mean relevant?','Describing an equally likely site','Selecting a random recorded trip','Estimating a causal effect','The question determines the appropriate unit.','Sampling trips weights larger sites more.'),
 'Harbor succeeds on 80% of trips and Summit on 20%. The equal-site average is 50%. Pooled rates are shown to one decimal place.',
 'Find a result below 50% and one above. Describe who gets more influence each time.',
 (a,b)=>{
   const h=[10,30,60][a],s=[10,20,40][b],total=h*.8+s*.2,rate=+(100*total/(h+s)).toFixed(1);
   return log([['Harbor successes',h*.8+' of '+h],['Summit successes',s*.2+' of '+s],['Pooled rate',rate+'%'],['Site mean','50%']],
    ledgers(h+' Harbor trips · '+s+' Summit trips',['Pooled %',rate],['Site mean %',50],total+' successes across '+(h+s)+' trips'));
 },
 [N('Eight of ten and six of thirty. Pooled success percent?',35,'percent','Fourteen of forty trips succeeded.','Add both numerators and denominators first.',50)],
 (i,h)=>{
   const u=1+i,p=4+i%4;
   return report(`Two archives record ${u*p} of ${10*u} and ${6*u} of ${30*u} successful requests.${h?' A reviewer asks for an equal-archive percentage as well.':''}`,
    N('Combined success count?',u*(p+6),'requests','Add the two successful request counts.','Keep counts separate from rates.'),
    N('Pooled percent?',2.5*(p+6),'percent','Divide total successes by all requests and multiply by 100.','The larger archive gets more weight.'),
    ...(h?[N('Equal-archive mean of the two percentages?',5*p+10,'percent','Average the two local percentages.','Give each archive half the weight.')]:[]),
    Q(i,'Which question fits the pooled percentage?','Did a randomly drawn recorded request succeed?','How did the typical equally weighted archive perform?','Did archiving cause success?','Pooling describes a draw from recorded requests.','The archives have unequal sizes.'));
 });
 study(63,'When accounts disagree','Link interviews to the same visits before comparing a theme with a numeric measure.',
 'Interviewees describe a long wait.|The full log shows short queues.|Match interviews to their visit windows.|Check how many accounts still disagree.',
 [ctl('Interview window','Dawn','Lunch','Evening'),ctl('Long wait means','At least 5 min','At least 10 min','At least 15 min')],
 Q(1,'What can reconcile a short overall mean with complaints?','Interviewees may visit during peaks.','Complaints must be false.','Every day has identical queues.','The two sources may cover different times.','A whole-day mean can hide a peak.'),
 Q(0,'Why align the definition of long?','A personal label can differ from a cutoff.','The cutoff changes elapsed time.','Agreement guarantees an unbiased sample.','The word long can have different meanings.','Changing classification leaves the clock alone.'),
 'Each group contains four matching log and interview records. Gold squares mark reported long waits. Green circles mark measured waits meeting the selected threshold.',
 'Compare the mismatch count for two thresholds. Suggest an interview question that could explain a residual mismatch.',
 (a,b)=>{
   const times=[[2,5,6,12],[6,13,16,21],[4,7,12,18]][a],claims=['0011','0111','0101'][a];
   const cut=5+5*b,dif=times.filter((v,j)=>Number(v>=cut)!==+claims[j]).length;
   return log([['Minutes',times.join(', ')],['Claims',claims.split('').join(' ')],['Minimum minutes',cut],['Mismatches',dif]],
    panel('Visit logs · threshold '+cut+' minutes',seq(4,j=>{
      const x=144+144*j;
      return text(x,164,times[j]+' min')+dot(x,212,16,times[j]>=cut?mint:dim)+box(x-15,251,30,30,+claims[j]?gold:dim);
    }),dif+' unmatched judgments'));
 },
 [N('At lunch with a ten-minute threshold, how many clock readings qualify?',3,'visits','Thirteen, sixteen and twenty-one qualify.','Count the clock readings at or above ten.')],
 (i,h)=>{
   const claims=14+2*i,shared=8+i,clockOnly=3+i%3;
   return report(`In linked forms, ${claims} visitors reported a delay. Of those, ${shared} crossed the clock threshold. A further ${clockOnly} crossed it without reporting delay.${h?' Interviews reveal that two people counted a walk before timing began. Both had reported delays below threshold.':''}`,
    N('How many linked pairs disagree initially?',claims-shared+clockOnly,'visits','Add report-only and clock-only records.','Subtract overlap from reports before adding clock-only cases.'),
    ...(h?[N('How many disagreements still lack an explanation after the interviews?',claims-shared+clockOnly-2,'visits','Two report-only disagreements now have a proposed explanation.','Keep the original measurements unchanged.')]:[]),
    Q(i,'Which follow-up tests a difference in definitions?','Ask when waiting began and align the start points.','Discard all interviews.','Assume the larger source is always correct.','Aligned definitions make disagreement interpretable.','A clock and a report may cover different intervals.'));
 });
 study(64,'The quiet hour paradox','Reconcile a falling average with complaints from one group and revise the conclusion.',
 'An entrance report celebrates shorter waits.|Evening visitors describe a different experience.|Separate the morning and evening records.|Revise the headline after checking both.',
 [ctl('Evening share','25%','50%','75%'),ctl('Evening wait after',8,12,16)],
 Q(0,'Can overall waits fall while evening waits rise?','Yes, morning improvements may dominate.','No, averages fix every group.','Only when the logs are wrong.','An average combines different experiences.','A mean can move against one component.'),
 Q(1,'Which critique needs a separate check?','Were the same hours observed each time?','Which headline is shorter?','Can comments replace every measurement?','Shifts in coverage can change the overall mean.','Examine the composition of the two logs.'),
 'Before a new schedule both shifts averaged 10 minutes. Afterward morning averages 4. Evening interviews describe longer waits. Use the selected evening share for both periods.',
 'Find where evening complaints and an overall improvement can both be supported. Rewrite the headline with the two estimates.',
 (a,b)=>{
   const share=(a+1)/4,e=8+4*b,m=4+(e-4)*share;
   return log([['Evening share',100*share+'%'],['Evening after',e],['Overall after',m],['Evening change',e-10],['Overall change',m-10]],
    ledgers((100*share)+'% evening visits · minutes',['Evening',e],['Overall',m],'Both shifts began at 10 minutes',16));
 },
 [N('Three quarters at four minutes, one quarter at twelve. Mean?',6,'minutes','Three plus three gives six.','Weight by the number of visits.',8)],
 (i,h)=>{
   const b=15+i,early=b-8,e=b+4;
   return report(`Both shifts once averaged ${b} minutes. Morning now averages ${early} and evening ${e}. The posted report uses three morning visits per one evening visit. Evening interviews describe deterioration.${h?' A reviewer requests a second estimate giving both shifts equal weight.':''}`,
    N('Posted weighted mean?',b-5,'minutes','Weight morning three times as heavily as evening.','Divide the sum for four visits by four.'),
    N('Evening change, after minus before?',4,'minutes','The evening subgroup lengthened by four minutes.','Use evening data alone.'),
    ...(h?[N('Equal-shift estimate?',b-2,'minutes','Give one half to each shift.','The reviewer changed the target mix.')]:[]),
    Q(i,'Which revision accounts for both sources?','The weighted wait fell while evening waits rose.','Everyone waited less.','Interviews invalidate the morning logs.','The overall and subgroup findings answer different questions.','A weighted improvement can hide evening deterioration.'));
 });
 study('PROJECT','A proposal for the map library','Defend an annotated review and a voluntary, reproducible comparison of two map keys.',
 'A library wants clearer map keys.|Trace each report to its dataset.|Define success before inspecting the totals.|Defend a proposal with honest limits.',
 [ctl('Review file','Original','With reprint','With independent test'),ctl('Success rule','Correct route','Correct within a minute','Correct in thirty seconds')],
 Q(2,'A paper and its reprint supply how many independent tests?','One','Two','Three','Both reports describe the same test.','Follow the underlying participant list.'),
 Q(0,'Why freeze the success rule?','Prevent outcome selection after seeing results.','Ensure the new key always wins.','Avoid documenting exclusions.','A prior rule makes the comparison auditable.','A defensible study can produce a negative result.'),
 'Abstract A reports correct routes for ten volunteers per key. B reprints A. C tests ten new volunteers per key. Both original tests record times. The opening shot provides context only.',
 'Choose independent evidence. Define a time limit and a target group. Propose a voluntary randomized comparison and explain what a different limit changes.',
 (a,b)=>{
   const n=a===2?20:10,old=[8,6,3][b]+(a===2?[7,4,2][b]:0),fresh=[9,7,2][b]+(a===2?[8,6,3][b]:0);
   return log([['Reports',a+1],['Unique tests',n/10],['Per key',n],['Old successes',old],['New successes',fresh],['Rule',['Correct','Within 60 s','Within 30 s'][b]]],
    ledgers((a+1)+' reports · '+['correct','within 60 s','within 30 s'][b],['Old key',old],['New key',fresh],n+' volunteers per key',20));
 },
 [N('A and B describe ten volunteers per key. C adds ten new ones. Total volunteers across both keys?',40,'people','Two independent tests each include twenty volunteers.','Count the reprint only once.',60)],
 (i,h)=>{
   const n=15+i,old=7+i,newer=11+i,late=(h?4:2)+i%2;
   return report(`Write a review for a new map key. Abstract A randomized ${n} library volunteers per key. B reprints A. C surveyed liking only. On a first attempt, ${old} old-key and ${newer} new-key users found the correct shelf. Of those, one old-key and ${late} new-key users exceeded the planned 60 seconds.${h?' A reviewer notes that the trial ran only on weekends.':' Volunteers could leave at any point.'}`,
    Q(i,'Which proposed question is testable?','Does the new key raise first-try success within 60 seconds here?','Is the new design universally better?','Does liking a map prove arrival?','Define the outcome, time, population and contrast.','Better has several possible meanings.'),
    Q(i+1,'How should evidence be annotated?','Use A once, link B as a reprint and label C as preference.','Pool A and B as separate trials.','Use C as a timed test.','Review the dataset and the measured construct together.','The reprint offers no independent comparison.'),
    N('How many volunteers contribute to the unique timed comparison?',2*n,'people','A includes two groups, B repeats A and C lacks timing.','Count both arms of A once.',4*n),
    N('For first-try successes within 60 seconds, what is the difference, new minus old?',(newer-late)-(old-1),'successes',
      'Remove late arrivals from each key’s correct count. Subtract the old key’s on-time count from the new key’s.',
      'Include a correct first attempt at exactly 60 seconds. Exclude slower ones.',4),
    Q(i+2,'What belongs in the new protocol?','Define first success, timing, assignment and withdrawals in advance.','Drop late cases after comparing results.','Publish individual names with times.','A documented protocol preserves choices and protects voluntary participation.','Unfavorable observations cannot set the rule retroactively.'),
    Q(i+3,'Which report and revision are defensible?',h?'Limit claims to weekend volunteers and test weekdays separately.':'Report both counts, acknowledge volunteer limits and invite a new sample.','Guarantee success for every library.','Treat preference scores as observed arrivals.','The evidence has a defined setting and specific outcome.','Recruitment limits generalization.'));
 },'library');
})(typeof window==='undefined'?globalThis:window);
