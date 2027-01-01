/* U14-P04 · The transit desk. All tables, policies and manifests are
   invented. The final package runs on local arrays with no external input.
   Definitions and evidence in docs/stem/world-reproducibility.md. */
(function(w){
 'use strict';
 const {define,ctl:C,number:N,choice,report:R,line,dot,box,text,seq,mint,gold,blue,white,red,fmt}=w.CourseWorkshop;
 const ink='#1a3450',sub='#456582';
 const total=xs=>xs.reduce((a,b)=>a+b,0),average=xs=>total(xs)/xs.length;
 const signed=x=>x>0?'+'+x:String(x);
 function Q(ask,key,b,c,why,clue,n=0){
   const q=choice(n,ask,key,b,c,why,clue);
   q.diagnosis={[q.options.indexOf(b)]:clue,[q.options.indexOf(c)]:why};return q;
 }
 const frame=(head,art,foot)=>text(360,96,head,white,24)+art+text(360,345,foot,gold,22);
 const flow=(head,steps,foot)=>frame(head,steps.map(([label,value],i)=>{
   const x=137+223*i;
   return box(x-91,146,182,131,ink,12)+text(x,182,label,blue,21)+text(x,239,value,mint,24)+
     (i<steps.length-1?text(x+112,221,'→',gold,25):'');
 }).join(''),foot);
 const compare=(head,labels,counts,max,foot)=>frame(head,counts.map((v,i)=>{
   const y=133+i*61;
   return text(38,y+27,labels[i],white,21,'start')+box(227,y,341,30,sub)+box(227,y,341*v/max,30,[blue,mint,gold][i])+text(628,y+24,fmt(v),white,23);
 }).join(''),foot);
 function timeline(start,observed,title,note){
   const px=x=>75+x*55;
   return frame(title,line(75,214,625,214,sub,5)+seq(11,i=>dot(px(i),214,5,white)+text(px(i),245,i,blue,18))+
     line(px(start),172,px(start),213,mint)+dot(px(start),214,9,mint)+text(px(start),154,'Plan',mint,19)+
     line(px(observed),217,px(observed),270,gold)+text(px(observed),297,'View',gold,19),note);
 }
 function interval(head,x,r,note){
   const p=v=>360+16*v;
   return frame(head,box(42,124,636,178,ink)+line(60,219,660,219,sub)+line(360,134,360,271,gold,4)+
     seq(7,i=>text(p(i*6-18),291,i*6-18,blue,18))+
     line(p(x-r),219,p(x+r),219,mint,14)+dot(p(x),219,12,white)+text(p(x),180,signed(x),white,23),note);
 }
 const sample=(rows,art)=>({rows,model:{art}});
 function lab(k,title,goal,lines,controls,note,run,prediction,reason,guide,caseAt,clip){
   const series=[controls.map(()=>0),controls.map((c,i)=>+(i===0)),controls.map(()=>1),controls.map(c=>c.options.length-1)];
   if(series[2].join()===series[3].join())series[3][0]=0;
   define('U14-P04',k,{title,goal,task:goal,lines,controls,series,note:'Synthetic archive. '+note,run,prediction,reason,guide:[guide],caseAt:(n,d)=>caseAt(n+(d?13:0),d),clip,
     art:(m,t)=>m.art+line(47,111,673,111,sub,1)+dot(47+626*t,111,4,mint)});
 }
 // 1 · Provenance
 lab(11,'Follow a single bar','Trace a plotted count back to station and day. Find two bars with equal heights but different source records.',
   'The plot has lost its labels.|Choose a station and day.|Two bars reach the same height.|Which records supplied each one?',
   [C('Station','East','West'),C('Day',1,2,3)],
   'Counts come from two independent records indexed by station and day. East has 8, 12, 15 crossings. West has 12, 9, 17. Matching totals need not have matching origins.',
   (a,b)=>{
     const row=[[8,12,15],[12,9,17]][a],key='EW'[a]+(b+1);
     return sample([['Source key',key],['Field','crossings'],['Bar height',row[b]]],
       compare('Daily crossings',['Day 1','Day 2','Day 3'],row,18,'Selected '+key+' · '+row[b]+' crossings'));
   },
   Q('Do equal totals identify the source?','No','Always','Only when large','Two days may have equal counts.','Compare E2 and W1.'),
   Q('What locates a specific record?','Station and day','Height alone','Ink color','Together they form the source key.','Check both dimensions.'),
   N('Two stations report 8 and 12. Combined crossings?',20,'crossings','Add the source records.','Both contribute once.'),
   (n,d)=>{const x=9+n%9,y=3+n%5;
     return R(`A daily chart sums two independent counters. East contributed ${x}. ${d?'Total '+(x+y)+'.':'West contributed '+y+'.'}`,
       N(d?'Recover West.':'Compute the total.',d?y:x+y,'crossings','The two source counts add to the plot.','Keep one contribution per station.'),
       Q('What should accompany this bar?','Day and both station keys','Only the rounded height','A color label','The source keys let others verify the sum.','Trace the input records.',n));
   });
 lab(12,'The release register','Apply the archive’s stated sharing rules. Distinguish open records, credit-required records and restricted notes.',
   'The mock register marks each collection.|One requires a credit line.|Restricted notes stay inside.|Which rows may enter this release?',
   [C('Credit line','Missing','Included'),C('Restricted notes',2,4,6)],
   'This fictional policy permits 6 open records and 4 more only with a credit line. Restricted notes are never included in the public packet. The exercise does not determine real license terms.',
   (a,b)=>{
     const approved=6+4*a,all=12+2*b;
     return sample([['Available',all],['Permitted',approved],['Held',all-approved]],
       compare('Fictional archive rule',['Open','With credit','Held'],[6,4*a,all-approved],10,approved+' rows eligible'));
   },
   Q('Does credit release restricted notes?','No','Yes','If anonymous','The mock policy keeps them internal.','Read each category separately.'),
   Q('What should be retained with permitted rows?','Their source and conditions','Only a count','No provenance','Recipients need to understand the stated conditions.','Preserve the register.'),
   N('Six open and four credit-required rows, no credit. Eligible?',6,'rows','Only open rows qualify.','Apply the credit condition.'),
   (n,d)=>{const a=4+n%6,b=1+n%3,c=2+n%4;
     return R(`A mock policy lists ${a} open, ${b} credit-required and ${c} internal rows. A credit line is ${d?'absent':'present'}. Internal rows stay private.`,
       N(d?'How many rows are held back?':'How many can be released?',d?b+c:a+b,'rows','Apply the credit rule only to its own category.','Internal records always stay behind.'),
       Q('A new sheet has no category. What next?','Hold it pending clarification','Assume it is open','Copy the other label','The supplied policy gives no permission for the new record.','Check its own status.',n));
   });
 lab(13,'Decode the missing code','Repair a duration mean by applying the dictionary’s time unit and missing-value rule.',
   'Three times arrive as seconds.|A fourth code marks no observation.|A raw average treats it as time.|Use the dictionary and compare.',
   [C('Code 999','Count as duration','Exclude as missing'),C('Display','Seconds','Minutes')],
   'Times are 60, 120 and 180 seconds. The fourth entry 999 is the only missing-value marker. Convert to minutes by dividing by 60 after decoding.',
   (a,b)=>{
     const vals=a?[60,120,180]:[60,120,180,999],m=average(vals)/(b?60:1);
     return sample([['Rows used',vals.length],['Mean',fmt(m)+(b?' min':' s')],['Dictionary',a?'Applied':'Missing code counted']],
       flow('Decode, then convert',[['Rows',vals.length],['Sum (s)',total(vals)],['Mean',fmt(m)]],b?'Minutes':'Seconds'));
   },
   Q('Is 999 the longest duration here?','No','Yes','Only in minutes','It indicates missingness.','Read the dictionary first.'),
   Q('What changes when seconds become minutes?','The numeric scale','The number of valid rows','The event order','A unit change rescales each duration.','Separate filtering from conversion.'),
   N('A valid mean of 180 seconds equals how many minutes?',3,'minutes','180 divided by 60 is three.','Use sixty seconds per minute.'),
   (n,d)=>{const a=60*(2+n%6),b=a+120,minutes=(a+b)/60;
     return R(`Durations in seconds are ${a}, 999, ${b}. The dictionary marks 999 as missing.`,
       d?N('Valid total in minutes?',minutes,'min',
         `Without 999, the total is (${a} + ${b}) ÷ 60 = ${minutes} minutes.`,
         'Skip 999. Add the valid durations in seconds, then divide the sum by 60.'):
         N('Valid mean in minutes?',minutes/2,'min',
         `The mean of the valid times is (${a} + ${b}) ÷ 2 seconds. Divide by 60 to get ${minutes/2} minutes.`,
         'Skip 999. Find the mean of the valid times in seconds, then convert to minutes.'),
       Q('How many valid durations remain?','Two','Three','One','Only 999 is absent.','A code is not an additional event.',n));
   });
 lab(14,'Rebuild the figure caption','Recover a two-day chart of passenger minutes. Use the duration column and preserve the source keys in the caption.',
   'The figure says minutes.|The table also counts passengers.|Choose the column before adding.|Which caption permits a repeat?',
   [C('Column','Passengers','Duration in seconds'),C('Transform','Sum','Sum ÷ 60'),C('Keys in caption','No','Yes')],
   'Source keys E1 and E2 contain passenger counts 5 and 7 and aggregate passenger durations 240 and 360 seconds. A valid figure must show the duration sum in minutes and name both keys.',
   (a,b,c)=>{
     const v=(a?600:12)/(b?60:1);
     return sample([['Column',a?'duration_s':'passengers'],['Value',v],['Caption',c?'E1 + E2':'No keys'],['Audit',a&&b&&c?'Traceable':'Revise']],
       flow('Passenger minutes',[['Source',c?'E1 + E2':'?'],['Field',a?'Time':'People'],['Result',v]],a&&b&&c?'Caption complete':'Check units and provenance'));
   },
   Q('Can a passenger count alone reconstruct minutes?','No','Yes','Only for an even count','A count has no time dimension.','Check the source field.'),
   Q('What makes the result traceable?','Keys, field and conversion','Only the axis label','Only the total','Readers need the inputs and operation.','Include the recipe.'),
   N('240 plus 360 passenger seconds in minutes?',10,'minutes','600 seconds is ten minutes.','Sum then convert.'),
   (n,d)=>{const k=4+n%6,j=2+n%4,minutes=k+j,reported=minutes+1;
     return R(`E1 has ${60*k} passenger seconds and E2 ${60*j}. A caption reports ${reported} passenger minutes. Use E1 and E2 only.`,
       N('Recalculated total?',minutes,'minutes','Add passenger seconds and divide by sixty.','Keep both keys.'),
       d?N('Correction to add to the caption?',minutes-reported,'minutes',
         `The signed correction is the recalculated total minus the reported total, ${minutes} − ${reported} = ${minutes-reported} minute.`,
         'What signed change would bring the reported total to the recalculated total?'):
         N('E2 contribution in minutes?',j,'minutes',
         `E2 alone contributes ${60*j} ÷ 60 = ${j} passenger minutes.`,
         'Convert just the seconds from E2 to minutes.'),
       Q('Which revision permits a rerun?','Record both keys and duration_s ÷ 60','Keep the passenger count alone','Drop the source keys','Provenance links the units to both records.','Keep the source fields.',n));
   });
 // 2 · Commitments and deviations.
 lab(21,'Before the first look','Move the plan timestamp around the first outcome view. Distinguish a prospective rule from a retrospective note.',
   'A plan receives a time stamp.|Outcome access comes next.|What if the order changes?|Keep the actual sequence visible.',
   [C('Plan day',2,5,8),C('First view day',3,5,7)],
   'Here a prospective plan must precede access to outcomes. Dates alone leave same-day ordering unresolved. This exercise assumes no other access or prior analysis.',
   (a,b)=>{
     const x=2+3*a,y=3+2*b,v=x<y?'Prospective':x>y?'Retrospective':'Order unclear';
     return sample([['Plan day',x],['First view',y],['Lead days',y-x],['Status',v]],timeline(x,y,'Plan versus access',v));
   },
   Q('Can same-day dates alone establish the order?','No','Yes','Only in January','Time within the day is missing.','Check date precision.'),
   Q('Why preserve the original plan?','To distinguish prediction from revision','To ban all changes','To guarantee a result','A time-stamped plan records what was intended.','Keep the history.'),
   N('Plan day 2 and view day 6. Lead time?',4,'days','Six minus two is four.','View minus plan.'),
   (n,d)=>{const p=4+n%7,v=p+(d?-1:1)*(1+n%3);
     return R(`A rule was frozen on day ${p}. Outcomes were first viewed on day ${v}.`,
       N('Signed lead time, view minus plan?',v-p,'days','A negative lead means viewing occurred first.','Preserve the sign.'),
       Q('Does it meet the before-view rule?',v>p?'Yes':'No',v>p?'No':'Yes','Same day','The plan must precede outcome access.','Compare the timestamps.',n));
   });
 lab(22,'A fixed family of tests','Budget a family error rate across prespecified tests. Check a candidate result against the adjusted threshold.',
   'The plan lists several tests.|A single family has one budget.|Divide that budget across tests.|Will the marked result clear it?',
   [C('Planned tests',2,4,5),C('Observed p',.008,.012,.03)],
   'For this prespecified family use Bonferroni threshold .05 divided by the number of tests. Clear when p is at or below the threshold. This rule does not measure practical importance.',
   (a,b)=>{
     const n=[2,4,5][a],p=[.008,.012,.03][b],cut=.05/n;
     return sample([['Threshold',cut],['p',p],['Decision',p<=cut?'Clears':'Does not clear']],
       compare('Family budget of .05',['Threshold','p value'],[cut,p],.05,p<=cut?'Within budget':'Outside budget'));
   },
   Q('Does adding planned tests raise this threshold?','No','Yes','It stays fixed','More tests divide the same budget.','Inspect the denominator.'),
   Q('Which tests belong in the denominator?','All tests in the specified family','Only successes','Only large effects','Selection after viewing results changes the rule.','Use the plan.'),
   N('Four tests share .04. Per-test threshold?',.01,'p units','.04 divided by four.','Use equal allocation.'),
   (n,d)=>{const k=[2,4,5,10][n%4],p=d?.013:.009;
     return R(`A Bonferroni family of ${k} planned tests shares .04. A designated p value is ${p}. The rule uses p ≤ threshold.`,
       N('Adjusted threshold?',.04/k,'p units','Divide .04 by the whole family size.','Use all planned tests.'),
       Q('Does this result clear?',p<=.04/k?'Yes':'No',p<=.04/k?'No':'Yes','Effect size is certain','Compare the observed value to its adjusted threshold.','Equality qualifies.',n));
   });
 lab(23,'The unexpected pattern','Explore a subgroup after seeing the data. Track which analyses can give a fresh test of the resulting idea.',
   'A pattern appears in one subgroup.|We inspect more groups.|The strongest pattern inspires a prediction.|Reserve untouched records to test it.',
   [C('Subgroups explored',2,4,6),C('Fresh test','Reuse the same rows','New independent cohort')],
   'The subgroup hypothesis was formed after viewing the outcomes. A fully specified follow-up is recorded before accessing the new cohort.',
   (a,b)=>{
     const n=2+2*a;
     return sample([['Exploratory comparisons',n],['Independent tests',b],['Follow-up',b?'Prospective':'Reanalysis']],
       flow('Track the origin of a hypothesis',[['Search',n],['Predict',1],['Fresh test',b]],b?'Independent cohort':'Same records seen twice'));
   },
   Q('Is the best discovered subgroup prospectively specified?','No','Yes','If its effect is large','Selection used the same outcomes.','Check when the subgroup was chosen.'),
   Q('How can the idea earn a fresh test?','Plan and test on new data','Rename the original rows','Hide unsuccessful searches','New observations separate discovery and testing.','Keep the full search log.'),
   N('Five exploratory comparisons and one fresh test. Total analyses?',6,'analyses','Both stages are retained.','Add both sets.'),
   (n,d)=>{const a=3+n%6,b=d?2:1;
     return R(`A team explored ${a} subgroups and then ran ${b} independently planned follow-ups on fresh cohorts.`,
       N(d?'Total analyses to log?':'How many original exploratory comparisons?',d?a+b:a,'analyses','Retain every original search and identify follow-ups separately.','Separate discovery and testing.'),
       Q('How should the strongest original result be labeled?','Exploratory','Always confirmatory','Excluded from the record','Its selection depended on observed results.','Trace the selection.',n));
   });
 lab(24,'The deviation log','Audit a revised exclusion rule. Record the timing, affected observations and need for a sensitivity analysis.',
   'The original rule excluded two rows.|An amendment excludes more.|The team has a first-view timestamp.|Keep both versions and the reason.',
   [C('Amendment day',3,5,8),C('Additional exclusions',1,3,5)],
   'From twenty rows the original plan excludes two. First outcome access is day five. Later changes prompted by observed outcomes are exploratory. Same-day order is unknown.',
   (a,b)=>{
     const x=[3,5,8][a],v=x<5?'Before access':x===5?'Order unknown':'After access';
     return sample([['Original retained',18],['Revised retained',17-2*b],['Timing',v],['Log','Keep both analyses']],timeline(x,5,'Amendment relative to first view',v+' · '+(17-2*b)+' retained'));
   },
   Q('Should a change overwrite the original rule?','No','Yes','Only if results improve','A transparent record preserves both versions.','Keep the audit history.'),
   Q('What makes a sensitivity comparison useful?','Apply both rules to the same source','Change everything together','Hide the row counts','Holding the source fixed isolates the revision.','Vary one rule.'),
   N('18 previously retained. Three extra exclusions. Revised count?',15,'rows','18 − 3 = 15.','Only count new exclusions.'),
   (n,d)=>{const a=24+n%7,b=2+n%5;
     return R(`Of ${a} rows, two were excluded by plan. After viewing outcomes, an additional ${b} were excluded because of the observed pattern.`,
       N('Retained under the revision?',a-2-b,'rows','Subtract both nonoverlapping sets.','Additional rows were previously included.'),
       N(d?'How many were removed across both rules?':'Original retained count?',d?2+b:a-2,'rows','Keep original and revised counts separate.','Check the timing.'),
       Q('How should the revised result be reported?','Exploratory, beside the planned result','The only planned result','Without the amendment','The revision used outcome information.','Preserve the time and reason for the change.',n));
   });
 // 3 · Deterministic computation. This toy schedule is not a random-number generator.
 const versioned=(data,v)=>v?data.map(x=>x/60):data;
 const draw=(seed,offset)=>[3,8,2,6,5][(2*offset+seed)%5];
 lab(31,'Name the revision','Replay two versions of a duration transform on the same immutable input. Find which record agrees with a minutes report.',
   'A result changed between revisions.|The source table stayed fixed.|A new line converts the units.|Keep the revision beside the number.',
   [C('Snapshot','East','West'),C('Transform','v1 · raw','v2 · minutes')],
   'East stores 120 and 240 seconds. West stores 300 and 180. Both versions average the rows. Only v2 converts seconds to minutes.',
   (a,b)=>{
     const vals=a?[300,180]:[120,240],m=average(versioned(vals,b));
     return sample([['Input seconds',vals.join(', ')],['Revision','v'+(b+1)],['Mean',m+(b?' min':' s')]],
       flow('Pinned transform',[['Input',a?'West':'East'],['Version','v'+(b+1)],['Output',m]],b?'Minutes':'Seconds'));
   },
   Q('Can the same source yield different numeric values?','Yes','Never','Only with new rows','Changing the transformation changes units.','Read the revision.'),
   Q('What identifies the calculation?','Input snapshot and revision','File name alone','A chart color','Inputs and operations both matter.','Trace each step.'),
   N('v1 returns 300 seconds. v2 in minutes?',5,'minutes','Divide by sixty.','Check units.'),
   (n,d)=>{const k=3+n%9;
     return R(`v1 keeps seconds and v2 divides by sixty. On a single fixed table ${d?'v2 reports '+k+' minutes':'v1 reports '+60*k+' seconds'}.`,
       N(d?'v1 output?':'v2 output?',d?k*60:k,d?'seconds':'minutes','The units differ by a factor of sixty.','Reverse the conversion if requested.'),
       Q('What should a rerun pin?','The exact snapshot and transform','Only the current release','Only the row count','Either changing can change the result.','Keep both version identifiers.',n));
   });
 lab(32,'A changed default','Switch interpreter rules for halfway rounding. Determine whether the environment alone can change the table total.',
   'Every reading ends in a half.|Two environments resolve ties differently.|A default changes the table.|Record the rounding rule explicitly.',
   [C('Input pair','2.5 and 4.5','3.5 and 5.5','2.5 and 5.5'),C('Tie rule','Toward even','Upward')],
   'Only positive exact halves appear. A tie to even selects the nearest even integer. Upward selects the larger integer. Apply rounding before summation.',
   (a,b)=>{
     const vals=[[2,4],[3,5],[2,5]][a],r=vals.map(x=>x+(b||x%2));
     return sample([['Rule',b?'Upward':'Even'],['Raw',vals.map(x=>x+.5).join(', ')],['Rounded',r.join(', ')],['Total',total(r)]],
       flow('Two rounding conventions',[['Row 1',r[0]],['Row 2',r[1]],['Sum',total(r)]],b?'Ties upward':'Ties toward even'));
   },
   Q('Does 2.5 round to 3 under ties-to-even?','No','Yes','Only on rerun','Two is the even neighbor.','Compare adjacent integers.'),
   Q('How can a silent default change be exposed?','Test an exact halfway value','Test only whole numbers','Rename the environment','Whole numbers pass both rules.','Use a discriminating input.'),
   N('Ties-to-even total of 2.5 and 4.5?',6,'units','Two plus four is six.','Round each row first.'),
   (n,d)=>{const k=2*(2+n%5);
     return R(`Each of ${k} rows equals 4.5. Round each row before summing. Run A sends ties to even and B sends them upward.`,
       N(d?'B minus A total?':'A total?',d?k:4*k,'units','A uses 4 and B uses 5 per row.','Compare per-row outputs.'),
       Q('Which information distinguishes the runs?','The tie rule','The file color','The order of identical rows','The inputs are otherwise the same.','Record the computational setting.',n));
   });
 lab(33,'Return to the same draw','Replay a fixed teaching sequence. Determine how a seed and a stream position select a value.',
   'A fixed list stands for possible draws.|The seed chooses a starting row.|A skipped draw shifts the stream.|Restore both settings to replay it.',
   [C('Starting index',0,1,2,3,4),C('Skipped draws',0,1,2)],
   'The toy sequence is [3, 8, 2, 6, 5]. Move two slots per draw and wrap after index four. Index = (start + 2 × skipped) modulo 5. Real reproducibility also needs the generator and call order.',
   (a,b)=>{
     const i=(a+2*b)%5,v=draw(a,b);
     return sample([['Starting index',a],['Skipped',b],['Index',i],['Value',v],['Next value',draw(a,b+1)]],
       frame('Start '+a+' · skip '+b+' · index '+i,seq(5,j=>box(66+121*j,143,102,115,i===j?'#235950':ink)+text(117+121*j,177,'i = '+j,blue,20)+text(117+121*j,231,[3,8,2,6,5][j],white,27)),
       'Current '+v+' · next '+draw(a,b+1)));
   },
   Q('Is a seed enough if the call order changes?','No','Yes','Only for low seeds','A skipped draw changes the stream position.','Trace the skipped positions.'),
   Q('What must be fixed in addition to seed and order?','Generator definition','Screen brightness','Chart title','Different algorithms can produce different streams.','Record how positions advance.'),
   N('Start at 3, skip two, move two each time modulo 5. Index?',2,'index','Seven wraps to two.','Subtract five when needed.'),
   (n,d)=>{const seed=n%5,k=2+n%6,step=d?3:2;
     return R(`A new teaching schedule starts at zero-based index ${seed}, advances ${step} slots per skipped draw and wraps every five. Skip ${k} draws.`,
       N('Final zero-based index?',(seed+step*k)%5,'index','Use the remainder after division by five.','Add the starting index first.'),
       Q('Can replaying one stream establish robustness?','No','Yes','Only with a long seed','A second stream tests sensitivity to the draws.','Separate exact replay and variation.',n));
   });
 lab(34,'Recover the published table','Restore a table whose three rows should read 2, 4 and 6 minutes. Find an input error even when the total agrees.',
   'The table lost its manifest.|Select a source snapshot.|Apply the recorded conversion.|Do all rows agree with the paper?',
   [C('Input','Reordered','Clean','Stale'),C('Units','Raw seconds','Minutes')],
   'Row order is fixed by station key. Reordered swaps two measurements across keys. Clean rows are [120, 240, 360]. Stale changes the final value. Test keyed values separately from the sum.',
   (a,b)=>{
     const raw=[[240,120,360],[120,240,360],[120,240,420]][a],rows=versioned(raw,b),hits=rows.filter((x,i)=>x===2*i+2).length;
     return sample([['Input seconds',raw.join(', ')],['Output',rows.join(', ')],['Total',total(rows)],['Keyed matches',hits+' of 3']],
       flow('Output by station',rows.map((x,i)=>['ABC'[i],x]),hits+' keyed matches · sum '+total(rows)));
   },
   Q('Can the total be right with two wrong rows?','Yes','No','Only when missing','Swapping values preserves the sum.','Inspect keyed records.'),
   Q('Why retain raw seconds?','To rerun the transform','To add minutes twice','To conceal mismatches','A clean run starts before conversion.','Keep the source immutable.'),
   N('Outputs 4, 2, 6 versus 2, 4, 6. Matching positions?',1,'rows','Only the final key matches.','Compare by key.'),
   (n,d)=>{const a=2+n%4,b=a+2,c=b+1;
     return R(`Target by key is [${a}, ${b}, ${c}] minutes. A rerun converts [${60*b}, ${60*a}, ${60*(c+(+d))}] seconds by dividing by 60.`,
       N('Rerun total in minutes?',a+b+c+(+d),'minutes','Convert the sum by sixty.','Use the rerun values.'),
       N('How many keys disagree?',2+(+d),'keys','The first two values trade places. Inspect the last separately.','Check positions individually.'),
       Q('What should the log retain?','Snapshot, revision and keyed differences','Total alone','Only passing rows','A matching aggregate can conceal wrong keys.','Keep all comparisons.',n));
   });
 // 4 · Locate defects with testable intermediate results.
 lab(41,'The impossible reading','Check missing and out-of-range values separately. Keep a rejection log while computing the accepted count.',
   'A missing cell reaches the reader.|A negative count follows it.|Neither is an observed zero.|Which rows can we keep?',
   [C('Lower bound',-2,0,1),C('Missing','Treat as zero','Flag separately')],
   'The supplied count records are [0, 2, missing, −1, 4]. A valid count is a known nonnegative integer. Change the validation policy and compare against this definition.',
   (a,b)=>{
     const raw=[0,2,null,-1,4],floor=[-2,0,1][a],accepted=raw.map(x=>x===null?(!b&&floor<=0):x>=floor);
     return sample([['Minimum',floor],['Missing',b?'Flag':'Use zero'],['Accepted',accepted.filter(Boolean).length],['Known valid',3],['Wrong decisions',accepted.filter((x,i)=>x!==[true,true,false,false,true][i]).length]],
       frame('Minimum '+floor+' · '+(b?'Flag missing':'Impute zero'),raw.map((x,i)=>box(64+121*i,150,105,109,ink)+text(116+121*i,189,x??'NA')+text(116+121*i,234,accepted[i]?'Keep':'Flag',accepted[i]?mint:red,19)).join(''),'Zero is a real observation'));
   },
   Q('Should an observed zero be rejected?','No','Yes','Only if recorded first','Zero is a valid nonnegative count.','Read the field definition.'),
   Q('Why keep the rejected row keys?','Audit exclusions','Erase the raw values','Turn missing into zero','Others can trace omitted records.','Preserve the log.'),
   N('Five rows with one missing and one negative. Valid counts?',3,'rows','Exclude the two invalid rows.','Retain zero.'),
   (n,d)=>{const t=18+n%9,k=1+n%4;
     return R(`From ${t} count rows, ${k} ${k===1?'is':'are'} missing, two are negative and three are actual zeros. The sets are disjoint. Known nonnegative counts qualify.`,
       N(d?'How many rejected rows?':'How many accepted rows?',d?k+2:t-k-2,'rows','Missing and negative rows fail the rule. Zero passes.','Do not exclude observed zero.'),
       Q('How should omissions be documented?','List keys and rejection reasons','Silently erase rows','Replace every omission with zero','A log preserves the reason for each decision.','Keep the original values.',n));
   });
 lab(42,'A test for the edge','Expose a boundary error in a count filter. Compare which test suites detect it.',
   'The rule accepts zero.|A revision changes one operator.|Positive examples still pass.|Which example catches the mistake?',
   [C('Rule','x > 0','x ≥ 0','x ≥ −1'),C('Test suite','Positive only','Add zero','Also add −1')],
   'The specification accepts any integer x ≥ 0. Test data are 1 and 4, then zero, then −1. A finite set of passing cases cannot prove all possible behavior.',
   (a,b)=>{
     const xs=[1,4,0,-1].slice(0,2+b),ok=xs.map(x=>[x>0,x>=0,x>=-1][a]===(x>=0)),bad=ok.filter(x=>!x).length;
     return sample([['Rule',['x > 0','x ≥ 0','x ≥ −1'][a]],['Cases',xs.join(', ')],['Passed',xs.length-bad],['Failed',bad]],
       frame('Expected x ≥ 0 · actual '+['x > 0','x ≥ 0','x ≥ −1'][a],xs.map((x,i)=>box(62+153*i,148,132,122,ink)+text(128+153*i,193,'x = '+x)+text(128+153*i,239,ok[i]?'Pass':'Fail',ok[i]?mint:red)).join(''),bad+' mismatches'));
   },
   Q('Can positive-only cases detect a missing equality?','No','Yes','Only for large values','Both rules accept positives.','Test exactly zero.'),
   Q('Where do expected results come from?','An independent specification','The same implementation','A screenshot alone','A copied defect can pass its own test.','Separate rule and implementation.'),
   N('Two positive cases and zero tested with x > 0 instead of x ≥ 0. Failures?',1,'case','Only zero differs.','Include the boundary.'),
   (n,d)=>{const k=3+n%6,c=2+n%5;
     return R(`The specification accepts x ≥ ${k}. The implementation uses x > ${k}. Cases include ${c} copies of ${k}, four below and two above.`,
       N(d?'Passing comparisons?':'Failed comparisons?',d?6:c,'cases','Only equality differs.','Match each result to the specification.'),
       Q('Most discriminating additional input?',String(k),String(k-1),String(k+1),'Both sides agree except at the boundary.','Find the changed equality.',n));
   });
 lab(43,'Near enough for the table?','Apply a declared absolute tolerance to unrounded values and compare with the result of checking rounded display text.',
   'A printed table shows two tens.|Look beneath the rounded labels.|The tolerance was set in advance.|Does the raw difference qualify?',
   [C('Rerun value',10.01,10.04,10.08),C('Allowed gap',0,.02,.04)],
   'Reference 10.00. Compare in integer hundredths to avoid decimal representation artifacts. Accept equality at the tolerance boundary. Display text uses one decimal place.',
   (a,b)=>{
     const delta=[1,4,8][a],tol=2*b;
     return sample([['Tolerance',tol/100],['Rerun',(10+delta/100).toFixed(2)],['Printed',(10+delta/100).toFixed(1)],['Gap',delta/100],['Comparison',delta<=tol?'Pass':'Review']],
       compare('Gap in hundredths',['Gap','Tolerance'],[delta,tol],8,delta<=tol?'Within tolerance':'Outside tolerance'));
   },
   Q('Does matching printed text imply zero difference?','No','Yes','Only with positive numbers','Rounding hides differences.','Inspect original values.'),
   Q('When should a tolerance be chosen?','Before reviewing results','After seeing the gap','Only when a test fails','A preset rule limits opportunistic changes.','Use justified precision.'),
   N('Gap from 10.00 to 10.04 in hundredths?',4,'hundredths','The second decimal changed by four.','Use the requested units.'),
   (n,d)=>{const a=1+n%7,t=d?3:5;
     return R(`Unrounded values are 12.00 and 12.0${a}. The allowed absolute gap is ${t} hundredths inclusive.`,
       N('Signed margin, allowed minus actual, in hundredths?',t-a,'hundredths','Subtract the observed gap from the allowed gap.','Keep negative margins.'),
       Q('Pass the rule?',a<=t?'Yes':'No',a<=t?'No':'Yes','Rounded text decides','Equality at the limit passes.','Compare raw values.',n));
   });
 lab(44,'Find the first divergence','Locate the first incorrect stage of a three-stage transform. Separate an input change from a conversion error.',
   'Inspect the input seconds.|A conversion creates minutes.|The total adds both rows.|Trace the first disagreement.',
   [C('First row',120,180,240),C('Divisor',30,60,120)],
   'Reference input [120, 240] seconds, transform divide by 60, reported sum 6 minutes. Audit every checkpoint even when the final result looks plausible.',
   (a,b)=>{
     const x=120+60*a,k=[30,60,120][b],sum=(x+240)/k,first=a?'Input':k!==60?'Conversion':'No difference';
     return sample([['Raw seconds',x+240],['Divisor',k],['Result',sum],['First discrepancy',first]],
       flow('First divergence',[['Raw',x+240],['Divide by',k],['Sum',sum]],first));
   },
   Q('Input differs and divisor differs. Where is the first mismatch?','Input','Divisor','Final chart','The original values already differ.','Trace the pipeline in order.'),
   Q('Can a later stage cancel an earlier error?','Yes','No','Only with missing data','Two changes can offset.','Check intermediate outputs.'),
   N('360 divided by 30 gives how many reported units?',12,'units','360 ÷ 30 is twelve.','Track the actual divisor.'),
   (n,d)=>{const k=3+n%6,v=d?k+1:k;
     return R(`Reference totals ${k*60} seconds and divides by 60. Rerun totals ${v*60} seconds and divides by 30.`,
       Q('First discrepancy?',d?'Raw total':'Conversion',d?'Conversion':'Raw total','No discrepancy','Compare the source totals before the conversion.','Work forward.',n),
       N('Actual rerun output?',v*2,'units','Use the actual divisor of thirty.','Use the rerun input.'),
       N('Rerun minus intended output?',2*v-k,'units','Subtract reference minutes from the observed output.','Restore both source and divisor to repair.'));
   });
 // 5 · Sensitivity. These records define a bounded analytical sandbox.
 lab(51,'One influential day','Change a single reading and compare the mean with and without that day. Identify when it drives the direction of a contrast.',
   'Three regular days show a small gain.|A fourth day may be unusual.|Keep all four, then omit one.|Does the change reverse the conclusion?',
   [C('Fourth difference',-10,-2,6),C('Analysis','Use all','Omit day four')],
   'Daily differences are 1, 2, 3 and a chosen fourth. The omission is a sensitivity analysis. Without a defensible reason it should not silently replace the full-data result.',
   (a,b)=>{
     const xs=[1,2,3,[-10,-2,6][a]],all=average(xs),v=b?2:all;
     return sample([['Full mean',all],['Selected mean',v],['Selected minus full',v-all]],
       pairedEstimate('Sensitivity to day four',all,v,'Blue full · gold selected'));
   },
   Q('Can a single day reverse this small mean?','Yes','Never','Only at zero','A large negative reading can outweigh the other three.','Compare its size with their sum.'),
   Q('Why show both estimates?','Reveal dependence on the omission','Guarantee the larger value','Hide the original','The difference measures sensitivity.','Keep the full-data comparison.'),
   N('Three days sum to 6. Fourth is −10. Full mean?',-1,'units','−4 divided by four is −1.','Use all four days.'),
   (n,d)=>{const k=2+n%6,drop=1+n%4,last=-(3*k+4*drop);
     return R(`Three days average ${k}. A fourth value is ${last}. A positive mean would support the directional claim.`,
       N(d?'Reduced minus full mean?':'Four-day mean?',d?k+drop:-drop,'units','Add the fourth value to three times the first mean, then divide by four.','Reconstruct the first three days’ sum.'),
       Q('Is the positive conclusion robust?','No','Yes','The omission proves it','The signs differ between choices.','Compare both means.',n));
   });
 function pairedEstimate(head,x,y,note){
   return frame(head,line(60,218,660,218,sub,4)+line(360,131,360,291,white,2)+
     dot(360+30*x,189,11,blue)+text(360+30*x,161,signed(x),blue)+dot(360+30*y,245,11,gold)+text(360+30*y,288,signed(y),gold),note);
 }
 lab(52,'Which average travels?','Compare an equal-station mean with a rider-weighted mean. Determine which population each estimate describes.',
   'Two stations report different delays.|One serves more riders.|Weight by station first.|Does weighting by rider change the target?',
   [C('Riders at East',10,20,30),C('Target','Average station','Average rider')],
   'East averages 2 minutes, West 8 with ten riders. Equal site weights answer a station question. Rider weights describe a randomly chosen rider from the combined records.',
   (a,b)=>{
     const n=10+10*a,v=b?(2*n+80)/(n+10):5;
     return sample([['Unit',b?'Rider':'Station'],['East riders',n],['West riders',10],['Mean',v+' min']],
       compare('Mean delay · '+n+' East riders',['East','West','Selected'],[2,8,v],8,b?'Rider weighting':'Station weighting'));
   },
   Q('If East grows, does the station mean change here?','No','Yes','Only at 30 riders','The two station means stay fixed.','Check the weighting unit.'),
   Q('Which estimate represents the pooled riders?','Rider-weighted','Equal sites always','The larger site alone','Every rider must count once.','Weight by group size.'),
   N('East 20 at 2 min, West 10 at 8 min. Rider mean?',4,'minutes','120 rider-minutes divided by 30.','Weight before averaging.'),
   (n,d)=>{const k=2+n%7;
     return R(`East has 30 riders averaging ${k} minutes. West has 10 averaging ${k+8}.`,
       N(d?'Equal-site mean?':'Mean over all riders?',k+(d?4:2),'minutes','Equal sites weight each half. Riders weight East three quarters.','Identify the target first.'),
       Q('Does a difference prove a calculation error?','No, the targets differ','Yes','The larger result is correct','Different weighting units answer different questions.','Read the target population.',n));
   });
 lab(53,'How wide is the range?','Inspect how the standard error changes a model interval around the same estimate. Test whether zero remains inside.',
   'A difference lies above zero.|Uncertainty stretches in both directions.|A larger error widens the band.|Is a zero effect still compatible?',
   [C('Estimate',1,3,5),C('Standard error',1,2,4)],
   'Use the teaching rule estimate ± 2 SE as an approximate uncertainty band under normal-model assumptions. It is no guarantee of coverage in a particular study.',
   (a,b)=>{
     const x=1+2*a,r=2*[1,2,4][b];
     return sample([['Lower',x-r],['Upper',x+r],['Zero inside',x<=r?'Yes':'No']],
       interval('Estimate ± two SE',x,r,'Range '+(x-r)+' to '+(x+r)));
   },
   Q('Does a larger SE move the center?','No','Yes','Only with positive effects','The estimate stays fixed.','Distinguish center and width.'),
   Q('Does including zero prove exactly no effect?','No','Yes','Only for wide intervals','A range can include both zero and substantial effects.','Inspect both endpoints.'),
   N('Estimate 3 and SE 2. Lower edge?',-1,'units','3 − 4 = −1.','Subtract twice the SE.'),
   (n,d)=>{const x=2+n%7,se=1+n%4;
     return R(`An estimate of ${x} uses SE ${se} and an approximate ±2 SE band with both endpoints included.`,
       N(d?'Full width?':'Lower edge?',d?4*se:x-2*se,'units','The half-width is two SE.','For full width include both halves.'),
       Q('Is zero inside?',x<=2*se?'Yes':'No',x<=2*se?'No':'Yes','The estimate alone decides','Compare the lower edge to zero.','Boundary equality counts.',n));
   });
 lab(54,'One claim, three analyses','Check whether a positive conclusion survives all justified specifications. Distinguish positive centers from entirely positive bands.',
   'Three methods estimate the same contrast.|They use different reasonable filters.|One estimate is near zero.|Check every lower edge.',
   [C('Third estimate',-1,2,5),C('SE for each',1,2,3)],
   'Centers are 6, 5 and the chosen third estimate. Each uses ±2 SE. Our local robustness screen requires every lower edge strictly above zero. This is not a simultaneous confidence guarantee.',
   (a,b)=>{
     const xs=[6,5,[-1,2,5][a]],r=2+2*b,edges=xs.map(x=>x-r),hits=edges.filter(x=>x>0).length;
     return sample([['Lower edges',edges.join(', ')],['Positive bands',hits+' of 3'],['Screen',hits===3?'Pass':'Sensitive']],
       frame('Three specification bands',line(360,125,360,300,gold)+xs.map((x,i)=>{
         const y=153+i*61;return text(55,y+7,'ABC'[i])+line(360+22*(x-r),y,360+22*(x+r),y,mint,12)+dot(360+22*x,y,9,white);
       }).join(''),hits+' entirely above zero'));
   },
   Q('Can three positive estimates fail the rule?','Yes','Never','Only if identical','One band can include zero.','Inspect lower limits.'),
   Q('Should a failed specification disappear?','No','Yes','If its result is small','Every justified method belongs in the record.','Avoid selecting by outcome.'),
   N('Lower edges 2, 1 and 0. Strictly positive count?',2,'bands','Zero fails strict positivity.','Check the inequality.'),
   (n,d)=>{const t=2+n%6,r=d?4:2;
     return R(`Three justified estimates are 8, 6 and ${t}. Each has half-width ${r}. The rule requires every lower edge above zero.`,
       N('Smallest lower edge?',Math.min(6,t)-r,'units','Subtract the common half-width from the smallest center.','Check the minimum.'),
       N('How many bands clear?',2+(+(t>r)),'bands','Eight and six clear. Test the last one.','Strictly greater than zero.'),
       Q('Overall screen?',t>r?'Clears':'Sensitive',t>r?'Sensitive':'Clears','Pick only the largest','Every method must clear.','Use the weakest lower bound.',n));
   });
 // 6 · Distinguish a numerical rerun from an independent sample.
 lab(61,'A different set of days','Separate a same-data rerun from an independent replication. Check how duplicated dates reduce the number of fresh observations.',
   'The second team opens the same file.|A renamed copy still has the same days.|A new watch adds dates.|Which observations are genuinely fresh?',
   [C('Collection','Original copy','Half shared','Independent dates'),C('Days per table',4,6,8)],
   'Each table has unique dates. The toy design asserts independent observations for genuinely new dates. Reusing a date repeats the original observation.',
   (a,b)=>{
     const n=4+2*b,fresh=a*n/2;
     return sample([['Shared dates',n-fresh],['Fresh dates',fresh],['Distinct combined',n+fresh]],
       compare('Observations, not filenames',['Shared','New','Distinct total'],[n-fresh,fresh,n+fresh],16,a===2?'Fully independent design':'Original data reused'));
   },
   Q('Can renaming a file create an independent sample?','No','Yes','If a new team opens it','The observations are unchanged.','Examine the original keys.'),
   Q('What does a successful same-data rerun establish?','Computational agreement','A new population result','An independent replication','The same inputs were used.','Trace the source of the evidence.'),
   N('Two eight-day tables share three dates. Distinct days?',13,'days','16 entries minus three duplicates.','Subtract overlap once.'),
   (n,d)=>{const a=9+n%5,b=7+n%6,c=1+n%4;
     return R(`Original ${a} dates, follow-up ${b} dates. ${c} ${c===1?'is':'are'} copied from the original. Each new date is independent by design.`,
       N(d?'Distinct dates across both tables?':'Fresh follow-up dates?',(d?a:0)+b-c,'days','Subtract repeated dates once.','Decide whether to include the original.'),
       Q('Is the full follow-up independent?','No, it reuses observations','Yes, the file is new','Yes, the team changed','Independence concerns the observations.','Look for shared dates.',n));
   });
 lab(62,'The sign of the effect','Reconstruct two effects with a consistent subtraction order. Compare a reduction in delay with an increase.',
   'A new timetable changes delay.|A second site repeats the study.|Both must use the same sign.|How far apart are the two estimates?',
   [C('New delay in repeat',3,6,9),C('Convention','Before minus after','After minus before')],
   'First study changes from 8 to 5 minutes. The second starts at 7. A positive before-minus-after estimate means reduced delay. Match signs before comparison.',
   (a,b)=>{
     const s=b?-1:1,x=3*s,y=(4-3*a)*s;
     return sample([['First',x+' min'],['Repeat',y+' min'],['Repeat minus first',y-x+' min']],
       pairedEstimate('Timetable contrasts',x,y,b?'Positive denotes more delay':'Positive denotes less delay'));
   },
   Q('Does reversing both signs change the absolute gap?','No','Yes','Only when negative','Both estimates reverse together.','Use the absolute difference.'),
   Q('What is needed before comparing directions?','Same outcome and sign convention','Identical sample names','Matching file lengths','Equivalent definitions give comparable effects.','Inspect the units and order.'),
   N('First reduction 3, second 1. Second minus first?',-2,'minutes','One minus three is −2.','Keep the direction.'),
   (n,d)=>{const a=1+n%6,b=2+n%4;
     return R(`Before → after means are 12 → ${12-a} and 10 → ${10-b}. Define improvement as before minus after.`,
       N(d?'Second improvement minus first?':'Second improvement?',d?b-a:b,'minutes','Compute both improvements before subtracting.','Use the same convention.'),
       Q('Can the estimates alone resolve precision?','No','Yes','Only if both improve','A measure of uncertainty is also required.','Look for standard errors.',n));
   });
 lab(63,'Compare the difference','Use a band for the difference of two independent estimates. See how precision changes the compatibility judgment.',
   'Two estimates differ.|Their errors travel into the difference.|Wider uncertainty includes more possibilities.|Compatibility leaves uncertainty.',
   [C('Second minus first',2,6,10),C('SE of difference',1,2,4)],
   'The supplied SE already describes the difference. Use difference ± 2 SE and ask whether zero is included. Inclusion is compatibility under this model, not proof of identical effects.',
   (a,b)=>{
     const x=2+4*a,r=2*[1,2,4][b];
     return sample([['Difference',x],['Band',(x-r)+' to '+(x+r)],['Zero included',x<=r?'Yes':'No']],
       interval('Difference ± two SE',x,r,x<=r?'Zero is compatible':'Zero outside band'));
   },
   Q('Can a larger gap still include zero?','Yes, with greater uncertainty','Never','Only with a negative estimate','A wider interval can span a larger difference.','Compare gap and half-width.'),
   Q('Which uncertainty belongs here?','SE of the difference','SE of only one study','A raw sample size','Both estimates contribute uncertainty.','Read the supplied unit.'),
   N('Gap 6 and SE of difference 4. Lower edge?',-2,'units','6 minus 8 equals −2.','Subtract two SE.'),
   (n,d)=>{const a=3+n%9,e=d?5:3;
     return R(`The estimated difference is ${a}. ${d?'Independent estimates have SE 3 and 4. Combine by √(3² + 4²).':'The supplied SE of the difference is 3.'} Use a two-SE band.`,
       N('Lower edge?',a-2*e,'units','Subtract twice the SE of the difference.','Combine variances for independent estimates.'),
       Q('Is zero compatible under this screen?',a<=2*e?'Yes':'No',a<=2*e?'No':'Yes','Inclusion proves equality','Zero inside the band is compatible, never a proof.','Include equality at the edge.',n));
   });
 lab(64,'Disagreement or low precision?','Compare independent estimates and their uncertainties. Hold the difference fixed while tightening the second estimate.',
   'Estimates differ across two studies.|Each estimate has its own error.|Combine both sources of uncertainty.|Which differences still need explanation?',
   [C('Second estimate',4,9,14),C('SE pair','0 and 1','0 and 3','3 and 4')],
   'First estimate 3. A zero SE denotes a fixed benchmark in the first two comparisons. Otherwise the independent SE values combine by square root of their squared sum. Use ±2 combined SE.',
   (a,b)=>{
     const x=1+5*a,e=[1,3,5][b],r=2*e;
     return sample([['Difference',x],['Combined SE',e],['Range',(x-r)+' to '+(x+r)],['Screen',x<=r?'Compatible':'Review mismatch']],
       flow('Second minus first',[['Gap',x],['SE',e],['Lower',x-r]],x<=r?'Zero inside band':'Review disagreement'));
   },
   Q('Does a wide band containing zero settle agreement?','No','Yes','If estimates are positive','Many differences can remain compatible.','Check the width.'),
   Q('Why square independent standard errors?','To add variances','To force agreement','To match the means','Variance contributions add under independence.','Return to the original units with a square root.'),
   N('Independent SE values 3 and 4. Combined SE?',5,'units','√25 is five.','Square, add, take the root.'),
   (n,d)=>{const x=5+n%11,k=d?2:1,s=5*k;
     return R(`First estimate 3 and second ${3+x}. They are independent with SE ${3*k} and ${4*k}. Combined SE = √(SE₁² + SE₂²). Use a two-SE band for second minus first.`,
       N('Combined SE?',s,'units','Add the two variances and take the square root.','Do not add standard errors directly.'),
       N('Lower edge?',x-2*s,'units','Subtract two combined SE from the difference.','Compute second minus first.'),
       Q('What is warranted?',x<=2*s?'Zero remains compatible':'Investigate disagreement',x<=2*s?'Zero is excluded':'Agreement is certain','One study must be false','Compare the gap with the half-width. Neither result proves a cause.','Review the difference interval.',n));
   });
 // A complete local rerun from raw seconds. The old recipe deliberately
 // leaves the values in seconds. A second cohort has distinct source keys.
 const original=[[600,420],[540,420],[480,300],[540,300]];
 const independent=[[600,480],[480,420],[540,360],[660,540]];
 const compute=(rows,revision)=>average(rows.map(([before,after])=>(before-after)/(revision?60:1)));
 lab('PROJECT','The rerun packet','Recover the published reduction of 3 minutes from the archived raw pairs. Run the same recipe on independent days and preserve a signed discrepancy log.',
   'The packet contains before and after times.|Restore the minutes conversion.|Run the fixed source again.|Compare an independent watch.',
   [C('Revision','v1 · raw','v2 · minutes'),C('Follow-up','Copy original','New days'),C('Log','Totals only','Source and differences')],
   'Original second pairs [600,420], [540,420], [480,300], [540,300]. New pairs [600,480], [480,420], [540,360], [660,540]. Compute the mean of before minus after, converting seconds to minutes in v2. Compare keyed sources and report deviations.',
   (a,b,c)=>{
     const x=compute(original,a),y=compute(b?independent:original,a),unit=a?' min':' s';
     const log=!c?'Incomplete':!a?'Unit mismatch':(b?'New − original ':'Copy − original ')+signed(y-x)+' min';
     return sample([['Manifest',c?'D1 · v'+(1+a)+' · '+(b?'D2':'D1'):'No source keys'],['Rerun',x+unit],['Second result',y+unit],
        ['Discrepancy log',log],['Decision',a&&b&&c?'Submit comparison':'Revise packet']],
       flow('Run the paired analysis',[['D1',x+unit],[b?'D2':'Copy',y+unit],['Gap',signed(y-x)]],log));
   },
   Q('A copy agrees exactly. Is this independent replication?','No','Yes','Only on a second machine','The same paired days supply the same observations.','Check the source keys.'),
   Q('What makes a discrepancy log useful?','Recipe, source IDs, units and signed changes','Only the larger result','A statement of success','A reviewer can reconstruct and locate the disagreement.','Keep the failed run visible.'),
   N('Before minus after totals 720 seconds over four days. Mean reduction in minutes?',3,'minutes','720 ÷ 4 ÷ 60 equals three.','Average and convert.'),
   (n,d)=>{
     const x=3+n%5,delta=(d?-1:1)*(1+n%3),y=x+delta;
     return R(`${d?'Defense. A critic calls a copy of the source a new replication.':'Deliver the rerun report.'} Packet A has four before-minus-after differences [${60*x-60}, ${60*x}, ${60*x+60}, ${60*x}] seconds. v2 reports the mean in minutes. The published result is ${x} minutes. Packet B uses new independent days and gives ${y} minute${y===1?'':'s'}. Supplied SE of B minus A is 1 minute. Use a two-SE difference band.`,
       Q('Which input tests computational reproducibility?','Original A','New B','Only a new combined file','Replaying the original data checks the computation.','Distinguish reused and fresh observations.',n),
       Q('Which recipe matches v2?','Mean of differences divided by 60','Sum without conversion','Reverse signs and keep seconds','The report uses an average in minutes.','Check sign and units.',n+1),
       N('Rerun result on A?',x,'minutes','Average the four differences and convert seconds to minutes.','Adjacent offsets cancel.'),
       N('Lower edge for B minus A?',delta-2,'minutes','Compute the signed difference and subtract two SE.','Use the supplied difference SE.'),
       Q('What should remain in the log?','Both packet IDs, v2 and signed discrepancy','Only matching outputs','The copy as a fresh sample','Independent days and copied days need explicit labels.','Preserve source identity.',n+2),
       Q('Which summary follows?',Math.abs(delta)<=2?'Rerun agrees, zero difference remains compatible':'Rerun agrees, examine the independent discrepancy',
         Math.abs(delta)<=2?'Zero difference is excluded':'The band includes zero','Agreement on A proves replication','Same-data agreement and a new-data comparison answer distinct questions.','Inspect both endpoints of B minus A.',n+3));
   },'archives');
})(typeof window==='undefined'?globalThis:window);
