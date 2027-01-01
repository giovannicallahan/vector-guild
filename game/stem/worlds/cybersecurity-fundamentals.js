/* U15-P04 · School observatory. Entirely fictional cards and counters.
   No credentials, messages, real access changes, device scans or files.
   The controls compare defensive choices in a local educational model.
   References and boundaries in docs/stem/world-cybersecurity-fundamentals.md. */
(function(w){
 'use strict';
 const {define,ctl:C,number:N,choice,report:R,line,dot,box,text,seq,mint,gold,blue,white,red}=w.CourseWorkshop;
 const dark='#15314c',faint='#476281';
 const sum=a=>a.reduce((s,v)=>s+v,0);
 function Q(ask,key,b,c,why,clue,n=0){
   const q=choice(n,ask,key,b,c,why,clue);
   q.diagnosis={[q.options.indexOf(b)]:clue,[q.options.indexOf(c)]:why};return q;
 }
 const frame=(title,body,status)=>text(360,95,title,white,23)+body+text(360,343,status,gold,21);
 const data=(rows,art)=>({rows,model:{art}});
 function cards(head,items,foot){
   const w=642/items.length;
   return frame(head,items.map(([name,value,good],i)=>{
     const x=39+(i+.5)*w,c=good===undefined?blue:good?mint:red;
     return box(x-w*.46,134,w*.92,163,dark,14)+box(x-w*.46,134,w*.92,7,c,3)+
      text(x,180,name,white,20)+text(x,222,value,c,23)+
      (good===undefined?line(x-15,261,x+15,261,c,3):good?line(x-16,259,x-5,270,c,5)+line(x-5,270,x+17,248,c,5):dot(x,260,15,c)+text(x,268,'!',dark,23));
   }).join(''),foot);
 }
 function meter(head,labels,values,max,note){
   return frame(head,values.map((v,i)=>{
     const y=132+62*i;
     return text(41,y+24,labels[i],white,21,'start')+box(235,y,335,31,faint)+
       box(235,y,335*v/max,31,[blue,mint,gold][i])+text(629,y+25,v,white,23);
   }).join(''),note);
 }
 function places(head,n,kept,foot){
   return frame(head,seq(n,i=>{
     const x=94+76*(i%8),y=162+Math.floor(i/8)*59;
     return box(x-22,y-22,44,44,i<kept?'#255c55':dark,8)+text(x,y+7,i+1,i<kept?mint:blue,20);
   }),foot);
 }
 function study(k,title,goal,lines,controls,note,run,prediction,reason,guide,caseAt,clip){
   const series=[controls.map(()=>0),controls.map((c,i)=>+(i===0)),controls.map(()=>1),controls.map(c=>c.options.length-1)];
   if(series[2].join()===series[3].join())series[3][0]=0;
   define('U15-P04',k,{title,goal,task:goal,lines,controls,series,note:'Fictional school exercise. '+note,run,
     prediction,reason,guide:[guide],caseAt:(n,d)=>caseAt(n+(d?11:0),d),clip,
     art:(m,t)=>m.art+line(58,111,662,111,faint,2)+dot(58+t*604,111,4,blue)});
 }
 // 1 · Account cards contain only status flags.
 study(11,'The library update board','Schedule approved updates around class. Check which tablets still need a restart before the next session.',
   'The class shares twelve tablets.|A trusted update is ready.|Some tablets still need a restart.|How many are ready for class?',
   [C('Installed',6,9,12),C('Waiting for restart',0,2,4)],
   'All twelve fictional tablets require an approved update. This package also requires a restart. Only completed installations with restart count as ready. Use the school’s managed update channel.',
   (a,b)=>{
     const installed=6+3*a,waiting=2*b,ready=installed-waiting;
     return data([['Installed',installed],['Pending restart',waiting],['Ready',ready],['Still due',12-ready]],
       meter('Twelve class tablets',['Installed','Pending restart','Ready'],[installed,waiting,ready],12,12-ready+' still need work'));
   },
   Q('Does downloading alone finish this update?','No','Yes','Only on a tablet','The exercise requires installation and restart.','Check the final state.'),
   Q('Which channel belongs in this schedule?','School-managed updates','An unexpected message link','Any pop-up','The managed channel is the school’s designated source.','Use an established route.'),
   N('Nine installations include two pending restarts. Ready count?',7,'tablets','Subtract two from nine.','Pending restarts are a subset of installations.'),
   (n,d)=>{const t=15+n%6,u=1+n%4,r=2+n%3;
     return R(`Of ${t} tablets, ${t-u} have installed a managed update. ${r} installed tablets still need the required restart.`,
       N(d?'How many still need work?':'How many are ready?',d?u+r:t-u-r,'tablets','Ready equals installed minus pending restarts.','Count each unfinished device once.'),
       Q('Where should staff verify completion?','The managed status board','An unsolicited message','A download count only','A download tally omits required restarts.','Check the trusted completion record.',n));
   });
 study(12,'Separate every account','Audit status labels for unique, managed sign-ins. Determine how many classroom services still share a reused entry.',
   'One card represents each service.|A manager can store separate entries.|A reused entry links several services.|Check the labels without exposing secrets.',
   [C('Services',8,12,16),C('Unique managed entries',2,5,8)],
   'The first marked cards have a unique managed entry. The others remain on a reused legacy entry shared with an outside account. Only status labels are simulated. Never enter a password here.',
   (a,b)=>{
     const t=8+4*a,k=2+3*b;
     return data([['Services',t],['Unique managed',k],['Still reused',t-k]],
       places('Green cards · unique and managed',t,k,t-k+' still share a legacy entry'));
   },
   Q('Can one shared entry count as unique across services?','No','Yes','Only if saved','Uniqueness requires a different entry for each service.','Separate storage from reuse.'),
   Q('What belongs in the audit record?','Coverage status only','A copy of each password','A shared secret','A status flag answers this question without collecting secrets.','Use the minimum evidence.'),
   N('Eight services, five with unique managed entries. Remaining?',3,'services','Eight minus five.','Count unresolved cards.'),
   (n,d)=>{const t=12+n%8,k=3+n%4;
     return R(`An approved manager has unique entries for ${k} of ${t} services. Two more services now receive distinct managed entries.`,
       N(d?'Services still lacking a unique entry?':'Services now covered?',d?t-k-2:k+2,'services','Increase covered services by two.','Distinguish total from remaining.'),
       Q('What evidence is appropriate for this review?','Counts of unique entries','Exported passwords','One shared entry for all','Coverage can be reviewed without secrets.','Keep the review at status level.',n));
   });
 study(13,'Two different factors','Group fictional sign-in methods by factor category. Check whether the account card has two different categories.',
   'One method uses something you know.|A registered key represents possession.|Two knowledge checks share one category.|Which pair spans distinct factors?',
   [C('First method','Password','Registered key'),C('Second method','PIN','Authenticator app','None')],
   'The fictional password and PIN are knowledge factors. A registered key or app represents possession here. This model checks categories only. It makes no assurance claim about a real sign-in system.',
   (a,b)=>{
     const x=a?'Possession':'Knowledge',y=['Knowledge','Possession','None'][b],k=new Set([x,y].filter(v=>v!=='None')).size;
     return data([['First',x],['Second',y],['Distinct categories',k],['Requirement',k===2?'Meets':'Incomplete']],
       cards('Factor categories',[['First',x],['Second',y],['Distinct',k,k===2]],k===2?'Two categories':'Another category needed'));
   },
   Q('Password plus PIN spans how many categories here?','One','Two','Zero','Both are knowledge factors.','Count categories, not steps.'),
   Q('What should happen to an unexpected approval prompt?','Decline and report','Approve for convenience','Share a code','The user did not initiate the request.','Use the established reporting path.'),
   N('One knowledge and one possession factor. Distinct categories?',2,'categories','The categories differ.','Count unique kinds.'),
   (n,d)=>{const a=4+n%6,b=2+n%5;
     return R(`${a} accounts pair password and registered key. ${b} use password and PIN only. A key represents possession, the other two methods knowledge.`,
       N(d?'How many need a second category?':'How many span two categories?',d?b:a,'accounts','The PIN and password share one category.','Check each pair.'),
       Q('Which combination adds a different category to knowledge?','Registered key','Another PIN','A second password','The registered key represents possession here.','Identify what the method demonstrates.',n));
   });
 study(14,'Open the class account','Prepare the fictional account card. Clear pending updates, separate reused entries and choose distinct sign-in factors.',
   'Three safeguards are under review.|A completed update closes one gap.|Unique entries address a second.|Check the sign-in factors as well.',
   [C('Managed updates','Pending','Complete'),C('Entry','Reused','Unique managed'),C('Factors','Knowledge only','Knowledge and key')],
   'The class requires all three safeguards. One passing safeguard cannot replace a different missing protection.',
   (a,b,c)=>{
     const k=a+b+c;
     return data([['Updates',a?'Complete':'Pending'],['Entry',b?'Unique':'Reused'],['Categories',1+c],['Open checks',3-k]],
       cards('Release requirements',[['Updates',a?'Done':'Due',a],['Entry',b?'Unique':'Reused',b],['Factors',c+1,c]],3-k+' open checks'));
   },
   Q('Do unique entries settle the update check?','No','Yes','Only after a day','The checks address different conditions.','Read each line.'),
   Q('How many safeguards may remain open at release?','Zero','One','Two','The local policy requires all three.','Check every status.'),
   N('Three checks on each of four account cards. Total checks?',12,'checks','Four groups of three.','Multiply cards by requirements.'),
   (n,d)=>{const k=8+n%7,a=1+n%3,b=1+n%4;
     return R(`Of ${k} account cards, ${a} lack completed updates and a separate ${b} lack a second factor category. All entries are unique. A card needs all three checks.`,
       N('Cards blocked?',a+b,'cards','The two groups are disjoint.','Add both unmet groups.'),
       N(d?'Individual checks passed across the entire set?':'Cards ready?',d?3*k-a-b:k-a-b,d?'checks':'cards','Every blocked card has exactly one missing check.','Distinguish individual checks from whole cards.'),
       Q('Which repair addresses a knowledge-only pair?','Add an approved possession factor','Add another PIN','Rename the account','An additional category is required.','Use the stated categories.',n));
   });
 // 2 · No request or report ever leaves the simulation.
 study(21,'A note from the club','Choose a separate way to verify an unexpected request for class records. Compare a familiar display name with confirmation through an established channel.',
   'A familiar name appears on a request.|A display name is only a label.|Use the school directory independently.|What has actually been confirmed?',
   [C('Route','Message reply','School directory'),C('Directory contact','Unavailable','Denies request','Confirms request')],
   'Only an independently obtained contact can confirm this request in the exercise. A confirmed sender still needs permission for the proposed disclosure. All outcomes are simulated.',
   (a,b)=>{
     const state=a?['Pending','Denied','Confirmed'][b]:'Unverified';
     return data([['Route',a?'Directory':'Same message'],['Directory contact',['Unavailable','Denies','Confirms'][b]],['Request',state],['Records shared',0]],
       cards('Independent check',[['Route',a?'Directory':'Reply',a],['Contact',['Away','Denies','Confirms'][b]],['Request',state,a&&b===2]],'Sharing still requires permission'));
   },
   Q('Is a familiar display name sufficient verification?','No','Yes','Only in the morning','A label alone does not confirm a request.','Check independently.'),
   Q('What follows a confirmed identity?','Check the requested use and permission','Send every record','Skip consent','Identity and permission answer different questions.','Ask what disclosure is allowed.'),
   N('Six requests, two independently verified. Unverified count?',4,'requests','Six minus two.','Separate verified requests.'),
   (n,d)=>{const t=9+n%5,k=2+n%4;
     return R(`Out of ${t} requests, ${k} were confirmed using the published school directory. Two others only received replies in the original thread. All remaining requests await review.`,
       N(d?'How many await any response?':'How many lack independent confirmation?',d?t-k-2:t-k,'requests','Replies in the same thread do not count as independent checks.','Separate no response from an unverified reply.'),
       Q('Best next verification route?','The school’s published contact channel','The supplied reply address','A familiar avatar','Use a route established separately.','Choose independently obtained information.',n));
   });
 study(22,'Permission has a scope','Match an optional class exhibit to the granted purpose and audience. Keep a withdrawn permission out of the display.',
   'A drawing is offered for class.|The author chose a limited audience.|A public exhibit is a new use.|A withdrawal changes the decision.',
   [C('Permission','Class only','Class and exhibit','Withdrawn'),C('Destination','Class display','Public exhibit')],
   'This invented school policy requires current permission covering the stated destination. No item is actually shared. A changed destination requires a fresh check.',
   (a,b)=>{
     const fit=a===1||a===0&&!b,grant=['Class','Both','Withdrawn'][a];
     return data([['Scope',grant],['Destination',b?'Exhibit':'Class'],['Decision',fit?'Eligible':'Hold']],
       cards('Optional display',[['Grant',grant],['Audience',b?'Exhibit':'Class'],['Status',fit?'Eligible':'Hold',fit]],'No item leaves the simulation'));
   },
   Q('Is class-only permission enough for a public exhibit?','No','Yes','If the work is popular','The audience has changed.','Match destination to scope.'),
   Q('How does this policy handle withdrawal?','Hold the item','Reuse the earlier grant','Ignore it','The current status controls eligibility.','Check the latest record.'),
   N('Five grants cover the exhibit. One is withdrawn. Eligible?',4,'works','Only current grants count.','Remove the withdrawal.'),
   (n,d)=>{const t=6+n%5,b=3+n%4;
     return R(`${t} works initially have class and exhibit permission. ${b} have class-only permission. Two of the first group withdraw. Current consent is required.`,
       N(d?'Eligible for the class display?':'Eligible for the public exhibit?',t-2+(d?b:0),'works','Remove withdrawn grants and apply the audience rule.','Class-only works stay in class.'),
       Q('How should uncertain scope be handled?','Pause and clarify','Assume the broadest audience','Treat silence as consent','A current grant must cover this use.','Check the destination.',n));
   });
 study(23,'Send a useful report','Prepare a fictional report through the designated help channel. Keep the reference and time while excluding unnecessary personal material.',
   'A report reaches the duty team.|Time and reference locate the event.|Private copies add needless exposure.|Use the designated channel.',
   [C('Destination','Group chat','School help desk'),C('Contents','Reference only','Reference and time','Plus full roster')],
   'The school exercise requests a reference and time via the designated reporting channel. A roster is unnecessary. No message is sent.',
   (a,b)=>{
     const safe=a&&b===1;
     return data([['Channel',a?'Help desk':'Group chat'],['Fields',1+b],['Required fields',Math.min(2,b+1)],['Review',safe?'Ready':'Revise']],
       cards('Reporting checklist',[['Route',a?'Desk':'Chat',a],['Fields',b+1,b===1],['Draft',safe?'Ready':'Revise',safe]],'Simulation only · no message sent'));
   },
   Q('Does the reference alone meet the exercise?','No','Yes','If it looks urgent','The school also requests the time.','Check both fields.'),
   Q('Why exclude the roster?','It is unnecessary for the report','It has no value anywhere','It replaces the time','An event reference is sufficient to locate the record.','Limit disclosure to relevant facts.'),
   N('Four drafts have three fields each. Each has one unnecessary field. Retained fields?',8,'fields','Two per draft remain.','Remove one field per draft.'),
   (n,d)=>{const k=4+n%7,x=1+n%3;
     return R(`${k} drafts reach the designated desk. Each requires reference and time. ${x} ${x===1?'draft lacks':'drafts lack'} the time and all include a reference.`,
       N(d?'Required field entries present across all drafts?':'Complete drafts?',d?2*k-x:k-x,d?'fields':'drafts','Only the missing times are absent.','Count the requested unit.'),
       Q('Which addition repairs an incomplete draft?','The event time','The entire roster','A guessed explanation','The record requires factual timing.','Use the school’s requested fields.',n));
   });
 study(24,'Pause the unexpected request','Decide what to hold when a request arrives outside the planned audience. Check confirmation, permission and reporting separately.',
   'An unexpected request names the club.|Verify it separately.|Check permission for this new use.|Unresolved requests go to support.',
   [C('Verification','Pending','Independent confirmation'),C('Permission','Out of scope','Current and in scope'),C('Review route','None','Designated desk')],
   'The fictional review screen clears a request only after both independent verification and permission. Unresolved cases stay on hold and are routed to the help desk. No records leave the game.',
   (a,b,c)=>{
     const status=a&&b?'Eligible':c?'Held safely':'Route it';
     return data([['Verified',a?'Yes':'No'],['Scope fits',b?'Yes':'No'],['Desk review',c?'Yes':'No'],['Status',status]],
       cards('Unexpected disclosure request',[['Source',a?'Checked':'Pending',a],['Scope',b?'Fits':'Missing',b],['Review',c?'Desk':'None']],status));
   },
   Q('Can a verified sender replace permission?','No','Yes','When urgent','Confirmation only settles the source.','Check both gates.'),
   Q('Where should a concerning unresolved request go?','Designated support','Public chat','Another unverified thread','A designated reviewer can assess unresolved requests.','Keep the record on hold.'),
   N('Three requests verified, one lacks scope. How many clear both?',2,'requests','One of the verified requests remains on hold.','Check both conditions.'),
   (n,d)=>{const t=10+n%8,u=1+n%3,v=2+n%3,overlap=1;
     return R(`Of ${t} requests, ${u} lack verification and ${v} lack permission. One request lacks both. Hold unresolved requests and refer them to the designated desk.`,
       N('Distinct requests to hold?',u+v-overlap,'requests','Count the overlapping request once.','Subtract the common request.'),
       N(d?'Requests missing exactly one condition?':'Requests meeting both?',d?u+v-2:t-u-v+1,'requests','Separate the overlap from the two single-failure groups.','Draw the two sets.'),
       Q('Next step for held cases?','Seek review through the designated channel','Disclose first and verify later','Post a roster publicly','Keep records private while the case is reviewed.','Follow the supplied path.',n));
   });
 // 3 · Information care. Counts never represent real records.
 study(31,'Map the record drawers','Map which fictional drawers hold learner records. Count copies separately from unique records.',
   'The roster lives in one drawer.|A second drawer holds a copy.|Copies add storage locations.|They do not add learners.',
   [C('Unique records',6,9,12),C('Additional full copies',0,1,2)],
   'Every added drawer duplicates the full source. The inventory lists each location, purpose and responsible reviewer.',
   (a,b)=>{
     const n=6+3*a,all=n*(1+b);
     return data([['Unique records',n],['Locations',1+b],['Stored instances',all]],
       meter('Inventory by drawer',['Source','Copies','Instances'],[n,n*b,all],36,(1+b)+' locations · '+n+' unique records'));
   },
   Q('Does a full copy increase unique records?','No','Yes','For large classes','The same keys recur.','Check record identities.'),
   Q('Why inventory copies?','Each location needs oversight','They are new learners','They always erase the first file','Each drawer is separately managed.','Follow every location.'),
   N('Six records in three full drawers. Stored instances?',18,'instances','Each record occurs three times.','Include the original.'),
   (n,d)=>{const k=8+n%8,b=1+n%3;
     return R(`The source holds ${k} unique rows and there are ${b} additional full copies.`,
       N(d?'Instances outside the source?':'Stored instances including the source?',k*(b+(d?0:1)),'instances','Each copy duplicates the source rows.','Count the requested drawers.'),
       Q('What should every drawer have?','A purpose and responsible owner','An unrecorded copy','A public link','Review requires accountability.','Track the copies.',n));
   });
 study(32,'The review calendar','Apply a fictional retention schedule to a batch. Keep records under an explicit hold out of the routine review list.',
   'Records reach a review date.|The dates differ by record type.|A documented hold pauses action.|Prepare a list for review.',
   [C('Age in days',20,30,45),C('Under hold',0,3,6)],
   'Twelve mock entries are due for review at 30 days inclusive. Entries under hold stay separate. The exercise only prepares a list and never erases data. Real schedules depend on applicable rules.',
   (a,b)=>{
     const age=[20,30,45][a],hold=3*b,due=age>=30?12-hold:0;
     return data([['Age',age],['Hold',hold],['For review',due]],
       cards('Retention calendar',[['Days',age],['Held',hold],['Review',due]],'Review list only'));
   },
   Q('Does reaching day 30 erase a record?','No','Yes','At noon','Day 30 triggers a review only.','Read the local schedule.'),
   Q('How should held records be treated here?','Keep separately for authorized review','Erase immediately','Mix with routine actions','A hold pauses routine processing.','Check the hold register.'),
   N('Twelve mature entries and three held. For review?',9,'entries','Remove the three held entries from the list.','Count only unheld entries.'),
   (n,d)=>{const a=9+n%6,b=2+n%4,c=3+n%3;
     return R(`${a} entries reach review age and ${b} of them are on hold. Another ${c} are too young. Only mature unheld records enter routine review.`,
       N(d?'How many stay outside routine review?':'How many enter routine review?',d?b+c:a-b,'entries','Held and young entries stay out.','The held entries are part of the mature batch.'),
       Q('Who should decide the next action?','The authorized reviewer','Any viewer','An automatic age label alone','This is a review queue.','Follow the stated policy.',n));
   });
 study(33,'A smaller attendance report','Prepare a class count without names or contact fields. Compare row-level copies with a single aggregate.',
   'The club needs an attendance total.|A full roster includes more details.|Drop the contact fields.|Can one total answer the question?',
   [C('Class size',8,12,16),C('Report','Names and contacts','Coded rows','Count only')],
   'The requester needs only the total. Each full row includes a name and a contact field. A coded row retains one linkable identifier. The total contains no individual fields in this exercise.',
   (a,b)=>{
     const n=8+4*a,k=n*(2-b);
     return data([['Students',n],['Linkable fields',k],['Rows',b===2?1:n],['Minimum met',b===2?'Yes':'No']],
       cards('Attendance summary',[['Students',n],['Linked fields',k,k===0],['Rows',b===2?1:n]],['Full roster','Coded records','Aggregate count'][b]));
   },
   Q('Does a code always make a row anonymous?','No','Yes','When short','A lookup table may still link it.','Check whether someone can reconnect records.'),
   Q('What output fits this request?','Class total only','Names and contacts','Every coded record','The question only asks how many attended.','Match fields to purpose.'),
   N('Ten rows with two personal fields each. Fields omitted by an aggregate?',20,'fields','Two per learner.','Multiply rows by fields.'),
   (n,d)=>{const t=11+n%8,k=2+n%3;
     return R(`A table has ${t} rows with ${k} personal fields each. A coded alternative keeps one linkable field per row. A count-only report keeps none.`,
       N(d?'How many personal entries are removed by coding alone?':'How many are removed by using only the count?',t*(k-(+d)),'entries','Coding still keeps one linkable entry per row.','Compare the original and requested outputs.'),
       Q('Which output minimizes detail for an attendance total?','Count only','Coded rows','Full records','Only the aggregate is required.','Use the declared purpose.',n));
   });
 study(34,'Trim the class roster','Build a lesson assignment roster using only the class code and lesson ID. Remove unnecessary details without losing the required fields.',
   'The assignment uses two fields.|A contact column came along.|A birthday adds no lesson information.|Keep only what the task needs.',
   [C('Required fields','Code only','Code and lesson'),C('Extra fields','Contact and birthday','Birthday','None')],
   'A six-row fictional export requires class code and lesson ID. Contact details and birthday serve no purpose in this export. Only the simulated view changes.',
   (a,b)=>{
     const n=1+a,k=2-b;
     return data([['Required fields',n],['Unnecessary fields',k],['Cells',6*(n+k)],['Status',a&&!k?'Ready':'Revise']],
       meter('Six-row export',['Required cells','Extra cells','Total cells'],[6*n,6*k,6*(n+k)],24,a&&!k?'Complete and minimal':'Check purpose and completeness'));
   },
   Q('Does code alone assign a lesson?','No','Yes','If the class is small','The lesson ID is missing.','Keep both required fields.'),
   Q('What is the purpose of the birthday column here?','None','Identify a lesson','Confirm a class ID','The assignment needs only code and lesson.','Review the stated use.'),
   N('Six rows retaining two fields. Remaining cells?',12,'cells','Six times two.','Count the kept fields.'),
   (n,d)=>{const r=9+n%7,k=1+n%4;
     return R(`A roster has ${r} rows, two required fields and ${k} unnecessary columns. Keep every row and remove only unnecessary columns from the mock export.`,
       N('Cells omitted?',r*k,'cells','Multiply unnecessary columns by rows.','Count field occurrences.'),
       N(d?'Cells before minimization?':'Cells after minimization?',r*(2+(d?k:0)),'cells','Each row retains two fields.','Distinguish source from export.'),
       Q('Final review?','Check both field purpose and completeness','Publish a copy widely','Add a contact column','The result must still support assignment.','Verify the stated purpose.',n));
   });
 // 4 · Local role matrix. 0 no access, 1 read, 2 edit.
 const roles=['Learner','Tutor','Coordinator'],rights=['None','Read','Edit'];
 const grants=[[2,0,0],[1,1,0],[1,1,2]];
 study(41,'Who can read this card?','Inspect a classroom role matrix. Check whether a role can read or change a sample record.',
   'Select a role at the desk.|The selected record also matters.|Reading and editing grant different actions.|Which cell governs this request?',
   [C('Role',...roles),C('Record','Own draft','Peer draft','Roster')],
   'The exercise uses a fixed classroom policy. Learners may edit their draft. Tutors read both drafts. Coordinators read both and edit the roster. Edit includes read. No real permission changes occur.',
   (a,b)=>{
     const g=grants[a][b];
     return data([['Role',roles[a]],['Column',['Own','Peer','Roster'][b]],['Read',g?'Yes':'No'],['Edit',g===2?'Yes':'No']],
       frame('Classroom policy',seq(3,j=>text(274+j*163,139,['Own','Peer','Roster'][j],blue,20))+
         seq(3,i=>text(40,184+55*i,roles[i],white,20,'start')+seq(3,j=>box(205+163*j,153+55*i,138,45,i===a&&j===b?'#206259':dark)+
           text(274+163*j,184+55*i,rights[grants[i][j]],i===a&&j===b?mint:white,19))),roles[a]+' · '+rights[g]));
   },
   Q('Can a tutor edit the roster here?','No','Yes','Only after reading','The tutor has no roster access.','Check the exact cell.'),
   Q('Does a read grant include editing?','No','Yes','For every draft','The two actions differ.','Use the matrix legend.'),
   N('A tutor reads both drafts and no roster. Readable records?',2,'records','Only the drafts count.','Count accessible cells.'),
   (n,d)=>{const a=3+n%7,b=1+n%3;
     return R(`A tutor may read ${a} assigned drafts and edit none. A coordinator may read all these drafts plus ${b} roster${b===1?'':'s'}, with edit rights only on rosters.`,
       N(d?'How many coordinator-readable records?':'How many tutor-readable records?',a+(d?b:0),'records','Edit includes read on the rosters.','Follow the named role.'),
       Q('Who may update a roster?','Coordinator only','Either role','Tutor only','Only the coordinator has roster editing rights.','Check the action.',n));
   });
 study(42,'Just enough for review','Narrow a reviewer’s access to assigned drafts. Remove edit rights while keeping all assigned drafts readable.',
   'Three assigned drafts need review.|A wider grant exposes extra drafts.|Editing is outside the assignment.|Find the smallest working grant.',
   [C('Scope','One assigned','All three assigned','All five drafts'),C('Right','Read','Edit')],
   'The review task needs read access to three assigned drafts. Two other drafts are outside scope. Count surplus permissions as extra readable drafts plus every unneeded edit right.',
   (a,b)=>{
     const count=[1,3,5][a],missing=Math.max(0,3-count),excess=Math.max(0,count-3)+b*count;
     return data([['Readable drafts',count],['Edit rights',b*count],['Missing',missing],['Surplus actions',excess]],
       meter('Reviewer coverage',['Can read','Missing reads','Surplus rights'],[count,missing,excess],7,!missing&&!excess?'Exactly the required rights':'Review scope or action'));
   },
   Q('Is read access to one assigned draft sufficient?','No','Yes','Only under least privilege','All assigned drafts must remain readable.','Include required work.'),
   Q('What does least privilege require here?','Only the three required reads','No access at all','Edit every draft','A working grant covers the task and excludes extras.','Check both missing and excess actions.'),
   N('Five readable drafts, three needed. Extra reads?',2,'reads','Five minus three.','Restrict scope.'),
   (n,d)=>{const a=3+n%5,b=2+n%4;
     return R(`A reviewer needs read-only access to ${a} drafts. A draft policy grants read and edit on ${a+b} drafts including all assigned ones.`,
       N(d?'Total surplus actions counting each read and edit separately?':'Extra readable drafts?',d?a+2*b:b,'actions','Every edit is extra. Only out-of-scope reads are extra.','Separate action from scope.'),
       Q('Smallest sufficient policy?','Read assigned drafts only','Read everything','Edit assigned drafts','The assignment needs no edits.','Match purpose and action.',n));
   });
 study(43,'The term-end review','Compare an old grant list with current assignments. Identify expired access, missing replacements and the review owner.',
   'A term closes.|Some assignments ended.|New reviewers joined.|Reconcile the two lists.',
   [C('Ended assignments',1,3,5),C('New reviewers',0,2,4)],
   'The register starts with ten active grants. Ended assignments are distinct from the new reviewers. An authorized coordinator reviews the proposed changes before they take effect.',
   (a,b)=>{
     const old=1+2*a,fresh=2*b;
     return data([['Ended',old],['Missing new grants',fresh],['Proposed current',10-old+fresh]],
       meter('Assignment reconciliation',['Review removal','Review addition','Current total'],[old,fresh,10-old+fresh],14,'Coordinator checks every change'));
   },
   Q('Does a stable total prove the list is current?','No','Yes','If the group is small','A departure and arrival can cancel in the count.','Compare actual assignments.'),
   Q('Who reviews the proposed changes?','Authorized coordinator','Any new reviewer','All class visitors','The policy assigns accountability.','Check the register owner.'),
   N('Ten original assignments, three ended and two new. Current total?',9,'assignments','10 − 3 + 2 = 9.','Subtract ended assignments.'),
   (n,d)=>{const t=12+n%6,a=2+n%4,b=1+n%3;
     return R(`A register lists ${t} grants. ${a} assignments ended and ${b} new assignments need separate approval. No overlap.`,
       N(d?'Individual proposed changes?':'Proposed final count?',d?a+b:t-a+b,'grants','Count additions and removals separately for workload.','Identify net size or review workload.'),
       Q('What catches a swapped assignment with no total change?','Compare named role records','Compare totals only','Skip review','Equal counts can hide changed membership.','Compare each assignment.',n));
   });
 study(44,'Correct the sharing plan','Give current tutors exactly the draft reads they need. Check the effect of an expired tutor and blanket editing.',
   'Two current tutors review three drafts each.|A past tutor remains listed.|A broad edit grant is unnecessary.|Restore the precise classroom policy.',
   [C('Current tutors with access',1,2),C('Expired tutor','Still listed','Removed'),C('Grant','Edit','Read only')],
   'Each listed tutor receives rights on three assigned drafts. Edit includes read. Both current tutors need reads only. The expired tutor should have no access.',
   (a,b,c)=>{
     const k=1+a,listed=k+1-b,extra=3*(1-b)+3*listed*(1-c);
     return data([['Current tutors',k],['Expired listed',1-b],['Extra actions',extra],['Missing reads',3*(1-a)],['Edit rights',(1-c)*3*listed]],
       cards('Review requirements',[['Current',k,k===2],['Expired',1-b,b],['Right',c?'Read':'Edit',c]],extra+' surplus actions'));
   },
   Q('Does read-only fix access for an expired tutor?','No','Yes','Only for one day','The expired role needs no access.','Check assignments first.'),
   Q('Can removing every tutor satisfy the task?','No','Yes','Only temporarily','Active reviewers still need reads.','Test required work too.'),
   N('Two tutors need three reads each. Required reads?',6,'reads','Two times three.','Multiply current tutors by assignments.'),
   (n,d)=>{const t=3+n%5,k=2+n%4,b=1+n%2;
     return R(`${t} current and ${b} expired tutors can all read and edit ${k} drafts each. Current tutors need reads only. Expired tutors need no rights.`,
       N('Reads to keep?',t*k,'reads','Keep current assignments only.','Count required work.'),
       N(d?'Surplus actions, including all edits and expired reads?':'Edits to remove?',(t+b+(d?b:0))*k,'actions','All edits are unnecessary. Expired reads are also unnecessary.','Count role-action pairs.'),
       Q('What verifies the correction?','Check current reads and absence of extra rights','Only compare tutor totals','Ask the expired tutor to edit','Verify both allowed and denied actions in the policy matrix.','Use the fictional assignment register.',n));
   });
 // 5 · A local recovery exercise over artificial lesson identifiers.
 const archive=Array.from({length:12},(_,i)=>({id:'L'+(i+1),pages:2+i%3}));
 function restore(snapshot,check){
   const candidate=archive.map(x=>({...x}));
   if(snapshot===0)candidate.pop();
   if(snapshot===1)candidate[11]={...candidate[0]};
   if(snapshot===2)candidate[5].pages++;
   const keys=new Set(candidate.map(x=>x.id)),missing=archive.filter(x=>!keys.has(x.id)).length;
   const changed=archive.filter(x=>candidate.some(y=>x.id===y.id&&x.pages!==y.pages)).length;
   const ok=candidate.length===archive.length&&(check<1||!missing)&&(check<2||!changed);
   return {rows:candidate.length,unique:keys.size,missing,changed,ok,complete:check===2&&ok};
 }
 const snapshots=['Early copy','Repeat key','Changed pages','Verified source'],checks=['Count','Count and keys','Keys and pages'];
 const restoreDiagram=(a,b)=>{
   const r=restore(a,b);
   return data([['Source',snapshots[a]],['Checks',checks[b]],['Rows',r.rows],['Unique IDs',b?r.unique:'Unchecked'],
     ['Changed page counts',b===2?r.changed:'Unchecked'],['Decision',r.complete?'Verified':r.ok?'Incomplete checks':'Mismatch']],
     cards(snapshots[a]+' · '+checks[b],[['Rows',r.rows,r.rows===12],['IDs',b?r.unique:'?',b?r.unique===12:undefined],['Changed',b===2?r.changed:'?',b===2?!r.changed:undefined]],
       r.complete?'Exercise passed':r.ok?'Keep checking':'Hold and review'));
 };
 study(51,'The last saved lesson','Compare backup schedules with the time of a mock classroom outage. Calculate how much new work falls after the last completed copy.',
   'One lesson finishes each hour.|A backup completes on schedule.|The classroom rehearses an outage.|How many lessons need another source?',
   [C('Copy every',2,3,4),C('Outage after hour',5,7,10)],
   'A complete baseline exists at hour zero. Each scheduled backup includes that hour’s finished lesson. The outage follows any scheduled completion. A copy still requires a restore test.',
   (a,b)=>{
     const interval=a+2,t=[5,7,10][b],snap=t-t%interval;
     return data([['Interval',interval+' h'],['Outage hour',t],['Last copy',snap],['Unsaved lessons',t-snap]],
       frame('Copy every '+interval+' hours',line(60,219,660,219,faint,6)+seq(11,i=>dot(60+60*i,219,i<=t&&i%interval===0?13:6,i<=t?mint:faint)+text(60+60*i,269,i,blue,18))+
         text(60+60*t,178,'Stop',gold,19),'Last copy at '+snap+' h · '+(t-snap)+' after it'));
   },
   Q('What if copying completes at the outage hour?','That lesson is included','The previous lesson is lost','All copies are verified','The exercise places completion first.','Check event order.'),
   Q('What remains after scheduling?','Test a restore','Assume recovery works','Remove the source','A schedule alone does not verify a usable copy.','Check an actual rehearsal.'),
   N('Every three hours, outage after hour eight. Unsaved lessons?',2,'lessons','Last completion at six leaves two.','Find the latest multiple.'),
   (n,d)=>{const k=2+n%4,t=9+n%8;
     return R(`One mock lesson finishes each hour. Backups complete at multiples of ${k} hours. Stop after hour ${t}, after any scheduled copy.`,
       N(d?'Last completed backup hour?':'Lessons after the last copy?',d?t-t%k:t%k,d?'hour':'lessons','Use the greatest completed multiple.','Calculate the remainder for unsaved work.'),
       Q('What confirms that the copy is usable?','A checked restore rehearsal','Its file name','A calendar entry','Only a rehearsal inspects what comes back.','Verify the recovered content.',n));
   });
 study(52,'The twelfth record','Restore a mock twelve-record archive into a separate preview. Check whether matching totals can hide a duplicate or a changed page count.',
   'The manifest lists twelve identifiers.|One copy repeats a key.|Another changes a page count.|Compare the recovered records.',
   [C('Snapshot',...snapshots),C('Verification',...checks)],
   'The source holds L1 through L12 and their expected page counts. The complete check compares count, exact IDs and page count per ID. This classroom exercise makes no claim of complete file integrity.',
   restoreDiagram,
   Q('Do twelve rows guarantee twelve expected keys?','No','Yes','Only on the second run','A repeated ID can replace a missing ID.','Inspect unique identifiers.'),
   Q('Why restore in a separate preview?','Preserve the original during review','Replace the live class immediately','Skip verification','A separate copy permits comparison before a decision.','Keep the source available.'),
   N('Twelve rows with one duplicated ID appearing twice. Unique IDs?',11,'IDs','One occurrence is redundant.','Subtract one duplicate.'),
   (n,d)=>{const t=14+n%6,r=1+n%4;
     return R(`A manifest expects ${t} distinct IDs. A preview has ${t} rows but ${r} ${r===1?'is a repeat replacing a missing key':'are repeats replacing missing keys'}. There are no unexpected IDs.`,
       N(d?'Missing IDs?':'Distinct recovered IDs?',d?r:t-r,'IDs','Each repeated occurrence displaces one expected ID.','Row counts include duplicates.'),
       Q('Can the preview pass?','No, hold for review','Yes, total rows agree','Yes, names look familiar','The key set differs from the manifest.','Check every expected identifier.',n));
   });
 study(53,'Who receives the alert?','Apply a fictional escalation schedule to an incomplete restore. Compare a routine mismatch with a widespread interruption.',
   'A restore check finds missing lessons.|Impact determines who leads.|The reporting clock starts.|Which deadline is approaching?',
   [C('Affected classes',1,3,5),C('Elapsed minutes',5,15,25)],
   'This exercise assigns one affected class to the class lead within 20 minutes. At least three classes go to the duty coordinator within 10. Deadlines are invented for this tabletop.',
   (a,b)=>{
     const n=1+2*a,t=5+10*b,limit=a?10:20;
     return data([['Classes',n],['Owner',a?'Duty coordinator':'Class lead'],['Elapsed',t],['Margin',limit-t+' min']],
       cards('Affected classes · '+n,[['Lead',a?'Duty':'Class'],['Elapsed',t],['Margin',limit-t,t<=limit]],'Deadline '+limit+' minutes'));
   },
   Q('Who leads a five-class interruption here?','Duty coordinator','Class lead only','Any visitor','At least three triggers the duty route.','Check the impact tier.'),
   Q('What if the deadline has passed?','Escalate promptly and log the delay','Hide the time','Ignore the event','Record the missed deadline and seek review.','Preserve timing.'),
   N('Twenty-minute deadline with fifteen elapsed. Minutes left?',5,'minutes','20 − 15 = 5.','Deadline minus elapsed.'),
   (n,d)=>{const k=d?4:1,t=6+n%13;
     return R(`Policy gives a single class 20 minutes to contact the class lead. At least three classes require the duty coordinator within 10 minutes. ${k} affected, ${t} minutes elapsed.`,
       N('Deadline minus elapsed?',(d?10:20)-t,'minutes','Apply the impact tier before subtracting.','A negative value is overdue.'),
       Q('Responsible contact?',d?'Duty coordinator':'Class lead',d?'Class lead':'Duty coordinator','Any visitor','Follow the class-count rule.','Use the designated route.',n));
   });
 study(54,'Reopen the lesson room','Review a recovered archive and route any discrepancy. Require both a passing comparison and authorized release.',
   'Choose an isolated recovery copy.|Check keys and page counts.|Hold any mismatch for review.|Who may authorize reopening?',
   [C('Copy',...snapshots),C('Decision','Request review','Coordinator release')],
   'All checks compare the original twelve IDs and page counts against the preview. The classroom may reopen only after complete agreement and coordinator release. A mismatch stays isolated.',
   (a,b)=>{
     const r=restore(a,2),bad=r.missing+r.changed,reopen=r.complete&&b;
     return data([['Source',snapshots[a]],['Unique IDs',r.unique],['Missing',r.missing],['Page discrepancies',r.changed],['Requested',b?'Release':'Review'],['Result',reopen?'Reopen':'Hold']],
       cards(snapshots[a]+' · '+(b?'release':'review'),[['Found',r.unique,r.unique===12],['Issues',bad,!bad],['Room',reopen?'Open':'Hold',reopen]],'Preview only · source preserved'));
   },
   Q('Can approval override missing records here?','No','Yes','Only for one','Both requirements must pass.','Check the manifest first.'),
   Q('Where should a discrepancy go?','The designated recovery lead','A public post','An unreviewed release','The lead reviews the isolated result.','Use the class plan.'),
   N('One absent ID and two other changed records. Issues?',3,'records','Count each affected ID once.','These sets are separate.'),
   (n,d)=>{const t=20+n%8,a=1+n%4,b=2+n%3;
     return R(`Expected ${t} records. ${a} ${a===1?'is':'are'} absent. ${b} other IDs have incorrect page counts. Only complete agreement with coordinator approval permits release.`,
       N('Records matching both checks?',t-a-b,'records','Remove absent and changed records.','The two issue sets are distinct.'),
       N(d?'Total affected IDs?':'Present records?',d?a+b:t-a,'IDs','Present records include changed ones.','Read the requested set.'),
       Q('Release decision?','Hold and escalate','Open despite issues','Replace the source','The isolated preview has unresolved mismatches.','Both conditions must pass.',n));
   });
 // 6 · A tabletop with explicit local costs and accountable owners.
 study(61,'Minutes of interrupted learning','Compare small and widespread interruptions using learner-minutes. Identify what this metric leaves out.',
   'A single class loses access.|Duration matters as well as reach.|Multiply learners by minutes.|Does this show every kind of harm?',
   [C('Learners affected',6,12,18),C('Interruption minutes',5,10,20)],
   'The local impact proxy assumes every affected learner loses the same number of minutes. It does not measure personal exposure, emotional harm or likelihood.',
   (a,b)=>{
     const k=6+6*a,t=[5,10,20][b];
     return data([['Learners',k],['Minutes each',t],['Learner-minutes',k*t]],
       cards('Classroom impact',[['Learners',k],['Minutes',t],['Impact',k*t]],'Learners × duration'));
   },
   Q('If duration doubles at fixed reach, impact does what?','Doubles','Halves','Stays the same','Impact is the product.','Hold reach fixed.'),
   Q('What does this count omit?','Privacy consequences','Number of learners','Duration','Time lost cannot capture every harm.','Inspect the units.'),
   N('Twelve learners for five minutes. Impact?',60,'learner-min','12 × 5 = 60.','Multiply reach by duration.'),
   (n,d)=>{const k=8+n%7,t=4+n%5;
     return R(`${k} learners lose ${t} minutes each. An independent second class of five loses three minutes each.`,
       N(d?'Combined learner-minutes?':'First class learner-minutes?',k*t+(d?15:0),'learner-min','Sum products only for the requested classes.','Account for each duration.'),
       Q('What requires a separate review?','Whether private information was exposed','Elapsed duration','The stated class counts','A time metric cannot determine exposure.','Keep harms distinct.',n));
   });
 study(62,'Name the accountable lead','Assign a single lead to a classroom protection decision. Ensure the backup reviewer can act when the lead is absent.',
   'One safeguard lacks an owner.|Several people can help.|One lead is accountable.|Who acts during an absence?',
   [C('Named leads',0,1,2),C('Alternate','Missing','Assigned','Assigned and briefed')],
   'The exercise requires one designated lead and a separate briefed alternate. Helpers may contribute without becoming additional leads.',
   (a,b)=>data([['Leads',a],['Alternate',['Missing','Named','Briefed'][b]],['Ready',a===1&&b===2?'Yes':'No']],
     cards('Responsibility register',[['Leads',a,a===1],['Alternate',['Missing','Named','Briefed'][b],b===2],['Checks',+(a===1)+ +(b===2)]],'One lead · one briefed alternate')),
   Q('Can two unassigned helpers substitute for a lead?','No','Yes','For every task','The rule requires a named lead.','Check accountability.'),
   Q('Why brief the alternate?','To maintain coverage during absence','To remove the lead','To skip testing','A name alone does not show readiness.','Check the handoff.'),
   N('Six tasks, two lack a lead. How many have one?',4,'tasks','Six minus two.','Count assigned tasks.'),
   (n,d)=>{const t=10+n%7,a=1+n%3,b=2+n%4;
     return R(`Of ${t} controls, ${a} ${a===1?'has':'have'} no lead. A separate ${b} ${b===1?'has':'have'} a lead but no briefed alternate. All others meet both roles.`,
       N(d?'Controls requiring some follow-up?':'Controls ready?',d?a+b:t-a-b,'controls','The two gap sets are disjoint.','Review both roles.'),
       Q('What addresses an unbriefed alternate?','Rehearse the handoff','Name another lead instead','Remove the register','The alternate needs the procedure.','Check continuity.',n));
   });
 study(63,'Choose the next improvements','Allocate review hours between a verified restore drill, a role review and a reminder. Maximize the exercise’s stated benefit without exceeding four hours.',
   'The team has four hours.|A restore drill takes two.|A role review also takes two.|Which combination fits the budget?',
   [C('Restore drill','Skip','Schedule'),C('Role review','Skip','Schedule'),C('Reminder','Skip','Schedule')],
   'Local fictional estimates are additive. Drill costs 2 hours for 6 points, review 2 for 5, reminder 1 for 2. Points are a planning exercise, not measured risk reductions.',
   (a,b,c)=>{
     const t=2*a+2*b+c,p=6*a+5*b+2*c;
     return data([['Drill',a?'Yes':'No'],['Review',b?'Yes':'No'],['Reminder',c?'Yes':'No'],['Hours',t],['Points',p],['Feasible',t<=4?'Yes':'No']],
       cards('Four-hour budget',[['Drill',6*a],['Review',5*b],['Reminder',2*c]],t+' hours · '+p+' points · '+(t<=4?'Fits':'Over')));
   },
   Q('Does the largest point total always fit?','No','Yes','If scheduled first','All three take five hours.','Check total time.'),
   Q('How should these estimates be treated?','Planning assumptions','Guaranteed outcomes','Universal risk scores','The exercise assigns local weights.','Revisit assumptions after testing.'),
   N('A two-hour drill plus a two-hour review. Remaining budget from four?',0,'hours','Four hours are used.','Subtract both costs.'),
   (n,d)=>{const k=5+n%6,r=3+n%2;
     return R(`A two-hour drill yields ${k} points and a two-hour review yields ${r}. A one-hour reminder yields two. Four hours are available. Each may be chosen once.`,
       N(d?'Points gained by replacing the reminder with the review beside the drill?':'Maximum feasible points?',d?r-2:k+r,'points','The two high-value activities fit. Compare the review with the reminder for the gain.','Keep the drill fixed.'),
       Q('Which pair maximizes the stated benefit?','Drill and review','Review and reminder','Drill and reminder','Both two-hour choices exceed the reminder’s value.','Check feasibility and total benefit.',n));
   });
 study(64,'The tabletop vote','Prioritize two safeguards within five hours. Compare each pair’s estimated planning benefit and check that both tasks have leads.',
   'An outage rehearsal exposes two gaps.|The budget allows only one pair.|Both tasks need a lead.|Which proposal is ready to defend?',
   [C('Pair','Restore and roles','Restore and poster','Roles and poster'),C('Leads confirmed',0,1,2)],
   'A restore drill costs 3 hours and yields 9 planning points. Role review costs 2 for 6. Poster costs 1 for 2. Only two-task plans with both leads can proceed. The local priority is maximum points within five hours.',
   (a,b)=>{
     const hours=[5,4,3][a],points=[15,11,8][a];
     return data([['Hours',hours],['Points',points],['Named leads',b],['Action',b<2?'Assign leads':a?'Compare stronger pair':'Ready']],
       cards('Tabletop proposal',[['Hours',hours,hours<=5],['Points',points],['Leads',b,b===2]],b<2?'Coverage missing':a?'A stronger pair fits':'Best eligible pair'));
   },
   Q('Can one assigned lead cover this two-task check?','No','Yes','Only for posters','Both tasks need explicit coverage.','Check the two assignments.'),
   Q('Why compare a second plan?','Justify the priority within budget','Prove all risks vanish','Avoid scheduling','The choice should survive a feasible alternative.','Compare outcomes and constraints.'),
   N('Restore 9, roles 6. Combined points?',15,'points','Nine plus six.','Combine the planning scores.'),
   (n,d)=>{const a=8+n%6,b=4+n%3,k=d?4:5;
     return R(`Choose exactly two tasks with named leads. Restore takes 3 hours for ${a} points, review 2 for ${b}, reminder 1 for 2. Budget ${k} hours. All leads are assigned.`,
       Q('Highest feasible pair?',d?'Restore and reminder':'Restore and review',d?'Restore and review':'Restore and reminder','Review and reminder','Apply the budget first. Compare feasible benefits.','Check whether five hours fit.',n),
       N('Points for the best feasible pair?',a+(d?2:b),'points','Combine only the chosen two benefits.','Use the constraint first.'),
       N('Advantage over review plus reminder?',a+(d?2:b)-b-2,'points','Subtract the comparison pair’s total.','Keep the same exercise scale.'));
   });
 study('PROJECT','The classroom recovery drill','Choose an isolated backup, verify all twelve lesson records and assign both an accountable lead and an independent checker. File a recovery decision.',
   'A rehearsal opens a separate lesson archive.|Check the keys against the manifest.|Check page counts and assign responsibility.|What supports a safe reopening decision?',
   [C('Backup',...snapshots),C('Check',...checks),C('Roles','No lead','Lead alone','Lead and checker')],
   'The source manifest has twelve lesson IDs with 2, 3, 4 pages cycling in order. The simulation rebuilds an isolated candidate, compares its keys and page counts and records role coverage. A full pass requires both assigned roles and every comparison. Real recovery also needs other verification appropriate to the data.',
   (a,b,c)=>{
     const r=restore(a,b),ready=r.complete&&c===2;
     return data([['Copy',snapshots[a]],['Check',checks[b]],['Roles assigned',c],['Rows restored',r.rows],
       ['Missing IDs',b?r.missing:'Unchecked'],['Page mismatches',b===2?r.changed:'Unchecked'],['Decision',ready?'Exercise passed':'Keep isolated']],
       cards(snapshots[a]+' · '+checks[b],[['Records',r.rows,r.rows===12],['Verification',r.complete?'Complete':r.ok?'Partial':'Mismatch',r.complete],
         ['Roles',c,c===2]],ready?'Lead and checker can sign the drill':'Log gaps before reopening'));
   },
   Q('Can a matching count alone release the room?','No','Yes','Only if the source is new','IDs or page counts could still differ.','Compare the complete manifest.'),
   Q('Why require a separate checker?','To review the restore evidence independently','To avoid a log','To replace verification','The lead and checker have distinct responsibilities.','Check both assignments.'),
   N('Twelve expected IDs, one missing and one other changed. Matching records?',10,'records','Two separate issues leave ten matches.','Compare keys and content.'),
   (n,d)=>{
     const t=18+n%7,miss=1+n%3,wrong=1+n%4,restored=t-(d?0:miss);
     return R(`${d?'Defense. A reviewer argues the row count proves readiness. The restored rows include '+miss+' duplicate occurrences replacing missing IDs.':'Report. A preview is missing '+miss+' expected IDs.'} The source has ${t} unique lesson IDs. The isolated preview has ${restored} rows. Another ${wrong} distinct present IDs have changed page counts. The class requires an approved protected backup, assigned lead, separate checker and complete agreement before reopening. No real files are used.`,
       Q('Immediate goal?','Recover and check the classroom records','Publish the roster','Rush the release','Continuity requires usable correct records.','Check the classroom purpose.',n),
       Q('Which role plan meets the requirement?','Named lead and independent checker','Lead alone','Unassigned volunteers','Separate review is required in this drill.','Look for two duties.',n+1),
       N('Distinct IDs with matching page counts?',t-miss-wrong,'IDs','Subtract missing IDs and separately affected present IDs.','A duplicate cannot restore a different ID.'),
       N('Distinct source IDs requiring investigation?',miss+wrong,'IDs','Missing and changed IDs are distinct.','Count issues by expected ID.'),
       Q('Which evidence supports a repeat drill?','Copy version, manifest results, owners and rerun log','A success badge only','A raw public roster','The controlled log permits a checked repeat.','Record the procedure and gaps.',n+2),
       Q('What should the lead communicate?','Hold, report discrepancies and retest a corrected preview','Reopen because a copy exists','Erase the original','The candidate has unresolved discrepancies.','Compare all required checks before release.',n+3));
   },'library');
})(typeof window==='undefined'?globalThis:window);
