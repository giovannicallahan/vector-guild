/* Operating Systems · a closed toy tablet with simulated time, pages and files.
   No live processes, addresses, file paths or device measurements. */
(function(w){
 'use strict';
 const {define,ctl,choice,number,report,line,box,text,dot,seq,mint,gold,blue,red,white}=w.CourseWorkshop;
 const dark='#10243b',faint='#345372',purple='#d0b1fc';
 const hues={A:mint,B:gold,C:blue,D:purple,R:mint,W:gold,I:blue,'–':faint};
 function question(i,ask,yes,no,other,why,hint){
   const q=choice(i,ask,yes,no,other,why,hint);
   q.diagnosis={[q.options.indexOf(no)]:hint,[q.options.indexOf(other)]:why};
   q.clue='Replay the rule on the given trace.';
   return q;
 }
 const amount=(ask,n,unit,why,hint,trap)=>number(ask,n,unit,why,hint,trap===undefined?{}:{[trap]:why});
 const ticks=(ask,n,why,hint,trap)=>amount(ask,n,'ticks',why,hint,trap);
 const view=(head,art,foot)=>text(360,102,head,blue,23)+art+text(360,342,foot,white,22);
 const card=(x,y,title,value,c=mint)=>box(x-96,y-54,192,108,dark,13)+box(x-95,y-54,190,5,c,3)+
    text(x,y-12,title,white,20)+text(x,y+31,value,c,25);
 const trio=(title,fields,footer)=>view(title,fields.map(([name,value],j)=>card(143+j*217,216,name,value,[blue,mint,gold][j])).join(''),footer);
 const rail=(x,y,n,words,colors=hues)=>seq(words.length,j=>{
   const dx=n/words.length,k=words[j],c=colors[k]||blue;
   return box(x+j*dx,y,dx-3,44,c,5)+text(x+(j+.5)*dx-1.5,y+29,k,dark,words.length>16?16:20);
 });
 const trace=(head,slots,foot)=>view(head,rail(61,187,600,slots)+seq(slots.length+1,j=>text(61+600*j/slots.length,263,j,blue,16)),foot);
 const result=(rows,graphic)=>({rows,model:{graphic}});
 const measure=(name,value,n,max,y,color)=>text(53,y+6,name,white,20,'start')+
   box(232,y-12,322,24,faint)+box(232,y-12,322*n/max,24,color)+text(623,y+7,value,color,23);
 function simulate(k,title,goal,lines,controls,prediction,reason,rules,task,run,guide,caseAt,clip){
   const last=controls.map(c=>c.options.length-1);
   const series=controls.length===2?[[0,0],[1,0],[1,1],last]:[[0,0,0],[1,0,0],[1,1,1],last];
   define('U15-P03',k,{title,goal,lines,controls,prediction,reason,note:'Tablet simulator. '+rules,task,run,guide,caseAt,series,clip,
     art:(m,p)=>m.graphic+line(58,125,662,125,faint,2)+dot(58+604*p,125,5,gold)});
 }
 // Processes
 simulate(11,'One program, several journeys','Distinguish a stored program from its individual running instances.',
 'One map program sits in storage.|Launch another copy for the ridge.|Each process keeps its own position.|Closing one leaves the others running.',
 [ctl('Map windows launched',2,3,4),ctl('Windows closed',0,1,2)],
 question(0,'Two windows launch separate copies of the same program here. How many processes start?','Two','One','None','This model launches one process for each window.','The stored program can support multiple instances.'),
 question(1,'What survives after every window closes?','The stored program','Every live cursor position','A running instance forever','Closing the last process ends this session.','The program stays available for another launch.'),
 'One fictional window starts one process. Each live process has four private memory tiles. The stored app remains installed after a window closes.',
 'Open four and close two. Compare live processes and stored programs. Find another way to get the same memory use.',
 (a,b)=>{
   const n=2+a,left=n-b;
   return result([['Programs',1],['Started',n],['Closed',b],['Live processes',left],['Private tiles',4*left]],
    view('One installed map · '+n+' launches',seq(n,j=>{
      const x=80+144*j,c=j<left?mint:faint;
      return box(x,155,126,126,dark)+text(x+63,193,'P'+(j+1),c)+seq(4,k=>box(x+12+k*27,224,20,28,c,3));
    }),left+' processes · '+(left*4)+' private tiles'));
 },
 [amount('Three windows start and one closes. Live processes?',2,'processes','Two launches remain active.','Subtract closed instances.',3)],
 (i,h)=>{
   const n=6+2*i,end=2+i%3,t=3+i%4;
   return report(`A recorder starts ${n} independent processes from one program. ${end} processes finish.${h?' Each active process holds '+t+' private tiles.':''}`,
    amount('How many processes are still active?',n-end,'processes','Subtract completed instances.','Only live copies count.'),
    ...(h?[amount('Private tiles still occupied?',(n-end)*t,'tiles','Multiply live processes by private tiles per process.','Finished copies have released theirs.')]:[]),
    question(i,'How many stored programs launched these copies?','One','As many as active processes','Zero','All instances share a program of origin.','A launch creates a new instance.'));
 });
 simulate(12,'Ready is different from waiting','Trace when a blocked task can rejoin the ready queue.',
 'A map asks for a tile.|It waits until storage replies.|Another task still holds the processor.|A ready map can now be scheduled.',
 [ctl('Storage reply at tick',2,4,6),ctl('Inspect tick',1,3,7)],
 question(0,'Can a map awaiting required data run its next step?','No, it is blocked.','Yes, it is ready.','Only if the processor is faster.','The next step depends on the reply.','Idle processor time cannot supply missing data.'),
 question(1,'What changes at the reply?','The map becomes eligible to run.','It instantly finishes.','All other tasks stop.','A scheduler can select a ready task.','A reply alone does not grant execution time.'),
 'At tick zero the map blocks. Storage replies at the chosen boundary. A recorder holds the processor through tick six, so the map begins its next step at tick seven. W means waiting, R ready and A active.',
 'Inspect tick three with early and late replies. Explain why the map has the same start time in both.',
 (a,b)=>{
   const reply=2+2*a,t=[1,3,7][b],slots=Array.from({length:8},(_,k)=>k<reply?'W':k<7?'R':'A');
   return result([['Reply',reply],['Inspect',t],['Status',{W:'Waiting',R:'Ready',A:'Active'}[slots[t]]],['Ready ticks before run',7-reply]],
    view('Reply at '+reply+' · inspect tick '+t,rail(60,201,600,slots)+dot(96+t*75,174,10,white)+seq(8,j=>text(96+j*75,279,j,blue,18)),
     'Map · '+({W:'waiting',R:'ready',A:'active'}[slots[t]])));
 },
 [ticks('Reply at tick two, run at seven. Time ready before running?',5,'Ready time begins when the reply arrives.','Subtract the reply boundary from seven.',7)],
 (i,h)=>{
   const r=4+i%4,s=15+2*i;
   return report(`A trace task waits for data from tick zero through the boundary at ${r}. It first runs at tick ${s}.${h?' A slower device delays the reply by three ticks without changing the run time.':''}`,
    ticks('Original duration ready before execution?',s-r,'Start minus data arrival measures the ready interval.','Exclude blocked time.',s),
    ...(h?[ticks('Revised duration ready?',s-r-3,'The later reply shortens the ready interval.','Move the start of readiness only.')]:[]),
    question(i,'Why was the task blocked at first?','Required input was missing.','It had already finished.','Ready work cannot wait for a processor.','Tasks can be runnable or waiting for an event.','The log still contains future work.'));
 });
 simulate(13,'The storage service counter','Compare batching and service overhead for a sequence of drawing requests.',
 'Each sketch must reach the storage service.|One request can carry several sketches.|The final batch can be smaller.|Count the overhead for each request.',
 [ctl('Sketches',5,8,11),ctl('Batch capacity',1,3,5)],
 question(2,'Eight sketches with room for three per request. Requests?', 'Three','Two','Eight exactly','Two full groups leave two sketches for a third.','A partial final batch still needs service.'),
 question(1,'Which cost falls with larger batches?','Fixed overhead per group of sketches','The number of original sketches','The file sizes by definition','Fewer calls can reduce total fixed overhead.','The content still has to be transferred.'),
 'One service call can transfer a batch. Every call costs two setup ticks plus one tick per sketch. Calls run sequentially. All sketches are ready at the start.',
 'Find the smallest batch setting that carries eight sketches in two calls. Separate setup cost from transfer time.',
 (a,b)=>{
   const n=5+3*a,cap=1+2*b,calls=Math.ceil(n/cap);
   return result([['Sketches',n],['Capacity',cap],['Calls',calls],['Setup ticks',2*calls],['Total ticks',n+2*calls]],
    view(n+' sketches · capacity '+cap,seq(n,j=>box(65+j*54,173,46,90,Math.floor(j/cap)%2?gold:mint)+text(88+j*54,227,j+1,dark,19)),calls+' calls · '+(n+2*calls)+' ticks total'));
 },
 [ticks('Five sketches in one call. Time?',7,'Two setup ticks plus five transfers.','Charge setup once.')],
 (i,h)=>{
   const n=11+4*i,cap=4,setup=2+i%3,calls=Math.ceil(n/cap);
   return report(`An offline printer accepts ${cap} cards per call. Send ${n} cards. Each call costs ${setup} setup ticks and one tick per card.${h?' A new printer holds twice the cards per call at the same cost.':''}`,
    amount('Minimum original calls?',calls,'calls','Round the batch count upward.','Include the last partial batch.',calls-1),
    ticks('Original total service time?',n+calls*setup,'Every card transfers once and each call pays setup.','Add setup to transfer ticks.'),
    ...(h?[ticks('Ticks saved by the larger capacity?',setup*(calls-Math.ceil(n/(2*cap))),'Only setup time changes.','Compare rounded call counts.')]:[]),
    question(i,'What does the application ask the service to do?','Transfer the submitted batch','Finish every job on the tablet','Choose how many cards were drawn','The service handles the requested operation.','A request has a defined scope.'));
 });
 simulate(14,'Freeze the process board','Classify active, ready and blocked tasks at a clock boundary.',
 'One lane runs a long calculation.|Two requests wait for independent replies.|Freeze the board at a tick.|Count only the eligible waiting tasks.',
 [ctl('Inspect tick',1,4,7),ctl('Second reply at',3,5,8)],
 question(0,'An occupied processor has two eligible tasks queued. How many are ready?','Two','Three','Zero','The active task uses the processor and the other two are ready.','Separate the running task from the queue.'),
 question(2,'What releases a blocked storage request?','The required service reply','An unrelated ready task','Time on an unrelated device','Its dependency determines when it can run.','Other queued work cannot provide the reply.'),
 'A uses the processor until tick nine. B becomes ready at tick two and C at the chosen reply time. Replies at the inspected boundary count immediately. Tasks stay ready until A finishes.',
 'Find the boundary when both queued tasks are ready. Contrast time in the ready queue with time awaiting a service.',
 (a,b)=>{
   const t=1+3*a,r=[3,5,8][b],n=+(t>=2)+ +(t>=r);
   return result([['Inspect',t],['C reply',r],['Active',1],['Ready',n],['Blocked',2-n]],
    trio('Tick '+t+' · C replies at '+r,[['Task A','Running'],['Task B',t>=2?'Ready':'Blocked'],['Task C',t>=r?'Ready':'Blocked']],n+' ready · '+(2-n)+' blocked'));
 },
 [amount('Inspect tick four with C due at five. Ready tasks?',1,'tasks','Only B has a completed dependency.','A is running.')],
 (i,h)=>{
   const total=12+2*i,blocked=4+i%3,replies=2+i%2;
   return report(`At a frozen tick, ${total} unfinished tasks include one running and ${blocked} waiting on input. All others are ready.${h?' At the next tick '+replies+' input replies arrive and the same task keeps running.':''}`,
    amount('Initial ready count?',total-1-blocked,'tasks','Remove both the active and blocked tasks.','Each task has a single state.',total-blocked),
    amount('Runnable including the active task after listed events?',total-blocked+(h?replies:0),'tasks','Unblocked tasks become eligible.','Add the active task back.'),
    ...(h?[amount('Still waiting on input?',blocked-replies,'tasks','Completed dependencies remove tasks from the blocked group.','No other input events occurred.')]:[]),
    question(i,'What event would move a ready task to running?','The scheduler dispatches it.','Its input becomes unavailable.','Its program gets a new name.','A processor must be assigned to the ready task.','Losing a required input may block a task.'));
 });
 // Scheduling on one processor. All work arrives at zero unless noted.
 function rotate(a,b,slice){
   const left={A:a,B:b},timeline=[],queue=['A','B'],finish={};
   while(queue.length){
     const id=queue.shift(),n=Math.min(slice,left[id]);
     for(let j=0;j<n;j++)timeline.push(id);
     left[id]-=n;
     if(left[id])queue.push(id);else finish[id]=timeline.length;
   }
   return {timeline,finish,response:timeline.indexOf('B')};
 }
 simulate(21,'A turn at the processor','Predict first response and completion as a round-robin slice changes.',
 'The map starts a long update.|A short touch job queues behind.|Shorter turns yield the processor sooner.|Track first response and final completion.',
 [ctl('Map ticks',4,6,8),ctl('Slice length',1,2,4)],
 question(0,'Which job runs after A uses a full turn with B waiting?','B','A indefinitely','Neither job','Round robin moves unfinished A behind B.','A remaining workload does not reserve the next turn.'),
 question(1,'Does earlier first response ensure earlier completion for every job?','No, a job can wait between turns.','Yes, work disappears.','Only when the screen is bright.','Responsiveness and turnaround describe different boundaries.','The same amount of work remains.'),
 'A is the map and B needs two ticks. Both arrive at zero. Run A first, then alternate full or partial turns. Switching has no cost. A tick label gives the left boundary of a slot.',
 'Compare the first B tick with its final boundary. Find two schedules with equal total time and different first response.',
 (a,b)=>{
   const n=4+2*a,q=1<<b,s=rotate(n,2,q);
   return result([['Map work',n],['Slice',q],['Trace',s.timeline.join('')],['B response',s.response],['B finish',s.finish.B],['A finish',s.finish.A]],
    trace('A map · B touch · slice '+q,s.timeline,'B starts at '+s.response+' · finishes at '+s.finish.B));
 },
 [ticks('A needs six, B needs two, slice one. B first runs at which tick?',1,'A uses tick zero. B runs next.','Count from zero.')],
 (i,h)=>{
   const q=2+i,n=4*q;
   return report(`A and B arrive at zero and rotate with slice ${q}. A needs ${n} ticks and starts first. B needs exactly one slice.${h?' A switch costs one additional tick whenever the job identity changes.':''}`,
    ticks('First B start before switch costs?',q,'B runs after the first complete A turn.','The first turn begins at zero.'),
    ticks('B completion before switch costs?',2*q,'B takes one full turn after A.','Add both turns.'),
    ...(h?[ticks('Last finish including switch costs?',n+q+2,'A to B and B to A are the only changes.','Charge no switch when A continues alone.')]:[]),
    question(i,'Which quantity describes initial responsiveness?','Arrival to first execution','Arrival to final completion','Total work of both jobs','Response stops when the first turn begins.','Completion is a separate boundary.'));
 });
 simulate(22,'The urgent note','Compare a preemptive priority schedule with a nonpreemptive one.',
 'A drawing starts on the processor.|An urgent note arrives during drawing.|The policy may interrupt the drawing.|Who pays for a faster response?',
 [ctl('Urgent arrival',1,3,5),ctl('Policy','Finish drawing','Interrupt now','Next even boundary')],
 question(1,'A higher-priority note arrives. Does it always run immediately?','Only if the policy allows interruption.','Always','Never','Priority and preemption are separate design choices.','A nonpreemptive job can keep its turn.'),
 question(0,'What happens to interrupted work?','Its remaining work still needs time.','It is completed instantly.','It vanishes permanently.','The drawing resumes at its previous progress.','The scheduler changes order, not total demand.'),
 'A needs six ticks and begins at zero. B arrives at the chosen time and needs two ticks. Preemption pauses A and resumes it later without cost.',
 'Measure B response and A completion with immediate interruption. Compare with the next even boundary.',
 (a,b)=>{
   const arrival=1+2*a,start=[6,arrival,arrival+1][b],slots='A'.repeat(start)+'BB'+'A'.repeat(6-start);
   return result([['B arrives',arrival],['Policy',['Finish','Now','Even'][b]],['B response',start-arrival],['A finish',slots.lastIndexOf('A')+1],['Trace',slots]],
    trace('B arrives at '+arrival+' · '+['finish A','interrupt','even tick'][b],slots,'B waits '+(start-arrival)+' ticks'));
 },
 [ticks('Note arrives at tick three. Drawing finishes at six without interruption. Delay?',3,'Six minus three.','Start at arrival.',6)],
 (i,h)=>{
   const work=14+2*i,t=3+i%4,len=2+i%3;
   return report(`A map starts at zero, requiring ${work} ticks. At tick ${t}, a note needing ${len} ticks arrives.${h?' A proposed policy preempts the map instantly and resumes it after the note.':''} No switching costs apply.`,
    ticks('Note response delay if the map finishes first?',work-t,'Subtract arrival from the map finish boundary.','Measure time since note arrival.'),
    ...(h?[ticks('Map completion with immediate interruption?',work+len,'Both jobs finish before the resumed map ends.','Insert the note duration once.')]:[]),
    question(i,'Which policy gives the note zero response delay?','Immediate preemption','Completing the entire map first','Discarding the note','The note starts at its arrival boundary.','The map still has work when the note arrives.'));
 });
 simulate(23,'A fair share for the archive','Measure service share and the longest gap when foreground demand never stops.',
 'The display always has work ready.|An archive job waits behind it.|Reserve a repeating turn for storage.|Measure service and the longest gap.',
 [ctl('Turns per four for A',2,3,4),ctl('Observed windows',1,2,3)],
 question(2,'Can strict foreground priority starve a background job?','Yes, if foreground work never stops.','No, time alone guarantees service.','Only if storage is empty.','A continuously eligible high-priority stream can occupy every turn.','Waiting alone need not increase priority.'),
 question(1,'Why examine gaps as well as total work?','The same share can be clustered.','Every share implies equal spacing.','Idle time always improves fairness.','Service frequency matters for responsiveness.','Equal totals allow different schedules.'),
 'Each four-tick window gives A its chosen turns first, then B takes the rest. Both remain ready. The longest gap counts consecutive ticks in the observed trace without B service.',
 'Keep the A allocation fixed and extend observation. Decide which gap is bounded by the rule and which can grow.',
 (a,b)=>{
   const n=2+a,s=('A'.repeat(n)+'B'.repeat(4-n)).repeat(b+1),gap=n===4?s.length:n;
   return result([['A turns per four',n],['Windows',b+1],['B ticks',(4-n)*(b+1)],['Gap without B',gap],['Trace',s]],
    trace(n+' A turns every four ticks',s,'B gets '+((4-n)*25)+'% · longest gap '+gap));
 },
 [ticks('Three A turns out of four, repeated three times. Total B ticks?',3,'Each window leaves one tick for B.','Count the remaining turns in all windows.')],
 (i,h)=>{
   const count=6+i,turns=3+i%2;
   return report(`Each five-tick window assigns ${turns} ticks to A followed by B for the rest. Observe ${count} windows.${h?' A replacement policy grants every tick to A while A remains busy.':''}`,
    ticks('Initial total service for B?',count*(5-turns),'Compute the reserve in each window and multiply.','B gets the remainder of five.'),
    ticks('Length of the full trace?',5*count,'Each window contributes five ticks.','Count both jobs.'),
    ...(h?[ticks('Longest observed interval without B under the replacement?',5*count,'The whole trace is occupied by A.','B receives no turn in that trace.')]:[]),
    question(i,'Which policy guarantees B a turn in every window?','Reserve at least one tick for B.','Serve A until it has no work.','Count completed A turns only.','A bounded reservation guarantees regular opportunity.','An endless A stream can block B.'));
 });
 simulate(24,'The first touch and the final tick','Audit two schedules using response, ready waiting and turnaround.',
 'Run the export straight through first.|Then share the processor with touch input.|Touch input can begin much earlier.|Count all waiting between its turns.',
 [ctl('Export work',4,6,8),ctl('Schedule','Run to finish','Rotate by one','Rotate by two')],
 question(0,'When can ready waiting exceed response delay?','An unfinished job yields between turns.','Every job runs once.','No job waits at all.','Ready waiting includes later gaps.','A single uninterrupted run has no later wait.'),
 question(2,'Which calculation gives ready waiting here?','Finish minus required work','First tick plus finish','Total work of all jobs','Arrival is zero and neither job blocks.','Start plus finish double-counts time.'),
 'A export and B touch arrive at zero. B needs three ticks. The reference gives A every tick until it finishes. All gaps here are ready waits. Turnaround ends at the right edge of the last occupied slot.',
 'Compare two schedules with the same total. Find the one with earlier B response and determine how long A waits.',
 (a,b)=>{
   const n=4+2*a,s=rotate(n,3,[n,1,2][b]);
   return result([['Export ticks',n],['Trace',s.timeline.join('')],['B first',s.response],['B waiting',s.finish.B-3],['B finish',s.finish.B],['A waiting',s.finish.A-n]],
    trace(['Finish A','Slice one','Slice two'][b],s.timeline,'B response '+s.response+' · total wait '+(s.finish.B-3)));
 },
 [ticks('B finishes at tick six, with three ticks of work. Total ready waiting?',3,'The other three ticks were spent ready.','Subtract service time.')],
 (i,h)=>{
   const a=8+2*i,b=3+i%3,d=2+i%2;
   return report(`Both jobs arrive at tick zero. The old schedule runs A for all ${a} ticks without interruption before B starts its ${b} ticks. The new schedule runs A for ${d} ticks, finishes B without interruption, then finishes A.${h?' Each switch between jobs costs one extra tick.':''}`,
    ticks('Ignoring switch overhead, how many ticks sooner does B start?',a-d,'B first runs at tick '+a+' in the old schedule and tick '+d+' in the new one. The difference is '+(a-d)+' ticks.','Mark the start of B in each schedule.'),
    ticks('Ignoring switch overhead, how long does A wait while ready in the new schedule?',b,'A waits through all '+b+' ticks of B.','Follow A from its first pause until it resumes.'),
    ...(h?[ticks('With overhead, what is A’s turnaround in the new schedule?',a+b+2,'A finishes last. Work and two switches take '+a+' + '+b+' + 2 = '+(a+b+2)+' ticks.','Count the changes of job before A finishes.')]:[]),
    question(i,'What changes in the new schedule if switches cost nothing?','B responds sooner while A finishes later.','Every job completes sooner.','The processor does less total work.','Reordering reallocates waiting time.','The resumed job must wait through B.'));
 });
 // Memory
 function replay(refs,capacity,lru=false){
   const slots=[],marks=[],evictions=[];
   for(const page of refs){
     const pos=slots.indexOf(page);
     if(pos!==-1){
       marks.push('H');
       if(lru)slots.push(...slots.splice(pos,1));
     }else{
       marks.push('M');
       if(slots.length===capacity)evictions.push(slots.shift());
       slots.push(page);
     }
   }
   return {slots,marks,evictions,miss:marks.filter(m=>m==='M').length};
 }
 const pages=(refs,d,heading)=>view(heading,rail(60,151,600,refs)+rail(60,233,600,d.marks,{H:mint,M:gold}),
    d.miss+' misses · '+d.evictions.length+' replacements');
 simulate(31,'Two maps with the same labels','Translate private virtual tile numbers using separate lookup tables.',
 'Two windows both ask for tile one.|Each has its own translation table.|Follow the first window’s mapping.|Now switch windows without changing the label.',
 [ctl('Virtual tile',0,1,2),ctl('Process','Map','Notes','Clock')],
 question(0,'Two processes request virtual tile one. Must it hold the same data?','No, each mapping can differ.','Yes, equal labels force sharing.','Only if the tablet is offline.','Virtual labels belong to a process context.','Inspect both mappings before inferring sharing.'),
 question(2,'Which information selects a physical tile?','A process table and a virtual index','The virtual label alone','The color of the screen','The selected table maps a local index to a frame.','Different processes can reuse local indices.'),
 'Three private tables, in order of virtual tile zero, one and two, are Map [4,7,2], Notes [6,1,8] and Clock [5,0,3]. These are abstract tiles on a board.',
 'Compare the destinations for equal tile labels. Decide whether the private boards share a destination.',
 (a,b)=>{
   const name=['Map','Notes','Clock'][b],table=[[4,7,2],[6,1,8],[5,0,3]][b];
   return result([['Process',name],['Virtual',a],['Lookup',table.join(', ')],['Frame',table[a]]],
    view(name+' · private lookup',seq(3,j=>line(157+203*j,169,157+203*j,263,j===a?mint:faint,5)+
      dot(157+203*j,169,26,j===a?mint:blue)+text(157+203*j,177,j,dark)+
      box(123+203*j,244,68,54,j===a?gold:faint)+text(157+203*j,279,table[j],j===a?dark:white)),
     'Virtual '+a+' reaches frame '+table[a]));
 },
 [amount('Notes asks for virtual tile two. Destination?',8,'frame index','The third Notes entry is eight.','Begin indexing with zero.')],
 (i,h)=>{
   const x=6+i,y=x+3;
   return report(`Atlas maps local tiles zero, one and two to frames ${x}, ${y}, ${y+4}. A second window maps them to ${x+1}, ${y+1}, ${y+5}.${h?' A relocation moves the second window’s tile one up by two frames.':''}`,
    amount('Atlas tile one reaches which frame?',y,'frame index','Read the middle entry of the Atlas lookup.','Index zero is the first entry.',x),
    ...(h?[amount('Second window tile one after relocation?',y+3,'frame index','Add two to the original second-window mapping.','Keep Atlas unchanged.')]:[]),
    question(i,'What explains the different destinations?','Each process uses its own mapping.','One shared index fixes every destination.','Both lookups failed.','Private address spaces interpret labels independently.','Equal local numbers need not mean shared storage.'));
 });
 simulate(32,'A page and its offset','Split a zero-based location into a page number and an offset inside that page.',
 'Lay tiles in a numbered row.|Group them into equal-sized pages.|Find the page holding the marker.|Its offset begins again at zero.',
 [ctl('Location',5,10,15),ctl('Tiles per page',2,4,8)],
 question(0,'Four tiles fit per page. Which page holds location four?','Page one','Page zero','Page four','Page zero holds locations zero through three.','The boundary begins the next page.'),
 question(1,'Which operation gives the offset?','Remainder after division by page size','Rounded quotient','Page number times total pages','The remainder counts positions within a page.','The floor quotient gives a page number.'),
 'All labels begin at zero. Page is the whole-number quotient and offset the remainder. Groups alternate colors. The marker shows the selected location.',
 'Keep location ten and double the page size twice. Reconstruct the original location from each pair.',
 (a,b)=>{
   const x=5+5*a,n=2*2**b,p=Math.floor(x/n),offset=x%n;
   return result([['Location',x],['Page size',n],['Page index',p],['Offset',offset]],
    view('Page size '+n+' · location '+x,seq(16,j=>box(64+37*j,190,33,58,Math.floor(j/n)%2?gold:mint)+text(80+37*j,224,j,dark,16))+
     dot(80+37*x,164,9,white),'Page '+p+' · offset '+offset));
 },
 [amount('Location ten with four tiles per page. Offset?',2,'tiles','Two full pages take eight tiles.','Find the remainder.')],
 (i,h)=>{
   const x=21+8*i,q=Math.floor(x/8);
   return report(`A board has ${x} as its selected zero-based location. Each page contains eight tiles.${h?' Translate that page to frame '+(q+5)+' with the offset preserved.':''}`,
    amount('Virtual page index?',q,'page index','Use the integer quotient by eight.','Ignore the remainder for this step.'),
    amount('Offset?',x%8,'tiles','Subtract the start location of that page.','The offset is below eight.'),
    ...(h?[amount('Translated tile location?',8*(q+5)+x%8,'tile index','Multiply the frame index by eight and add the preserved offset.','Use the new frame, not the original page.')]:[]),
    question(i,'Which part selects a tile within its frame?','The offset','The count of all pages','The process launch time','Translation changes the page mapping while preserving the offset.','Total count gives no within-page position.'));
 });
 simulate(33,'Keep nearby work close','Compare reuse in two orders with the same page frequencies.',
 'The same pages arrive in different orders.|Repeated requests can reuse a resident page.|Increase the number of available frames.|Check where the extra frame helps.',
 [ctl('Request order','Grouped','Alternating pairs','Rounds'),ctl('Frames',1,2,3)],
 question(1,'What makes an immediate repeat a hit here?','The page is still resident.','The request is always skipped.','All storage has equal access cost.','Reusing a resident page avoids another load.','A hit still services the request.'),
 question(2,'What stays fixed across these traces?','The requests per page','The number of loads','The sequence of adjacent requests','Each page occurs four times.','The order can change reuse and loading.'),
 'Each trace requests A, B and C four times each. Frames start empty. A miss loads a page and replaces the least recently used resident if full. H means hit and M means miss.',
 'Find a trace that gains nothing from a second frame and one that improves. Explain how grouping affects reuse.',
 (a,b)=>{
   const refs=['AAAABBBBCCCC','ABABACACBCBC','ABCABCABCABC'][a],cap=b+1,d=replay(refs,cap,true);
   return result([['Requests',refs],['Frames',cap],['Trace',d.marks.join('')],['Misses',d.miss],['Hits',refs.length-d.miss]],
    pages(refs,d,'Least recently used · '+cap+' frames'));
 },
 [amount('Grouped trace, one frame. How many misses?',3,'misses','Each of three runs loads its page once.','Look at the boundaries between page groups.')],
 (i,h)=>{
   const n=4+i;
   return report(`With one initially empty frame, A is requested ${n} times followed by B ${n} times. Compare with alternating A and B for the same total count.${h?' A second frame is then provided for the alternating trace.':''}`,
    amount('Misses in the grouped version?',2,'misses','Only the first request in each group loads a page.','Both groups are nonempty.'),
    amount('Misses in the one-frame alternating version?',2*n,'misses','Every request evicts or loads the other page.','No neighboring letters are identical.'),
    ...(h?[amount('Loads saved by adding the second frame to the alternating version?',2*n-2,'loads','Once both pages fit, only the two cold loads remain.','Compare with the original alternating trace.')]:[]),
    question(i,'Which property changes between the two original traces?','Time between uses of the same page','The number of requests per page','The initial frame count','Order controls reuse distance.','The frequency totals are equal.'));
 });
 simulate(34,'Which page leaves first?','Predict the next replacement and distinguish first-in order from recent use.',
 'Fill the empty frames with pages.|A hit refreshes one policy’s order.|An unseen page now needs space.|Follow each eviction to the final frame.',
 [ctl('Reference trace','ABACAB','ABCADAB','ABCBADAC'),ctl('Policy','Two frames FIFO','Two frames LRU','Three frames LRU')],
 question(0,'Which policy refreshes order on a hit?','Least recently used','First in, first out','Neither policy','LRU tracks use, FIFO tracks entry.','A hit leaves entry time unchanged.'),
 question(2,'Is every miss a replacement?','Only when all frames are occupied.','Yes, even the first load.','Only when it hits.','An empty frame accepts a load without evicting a resident.','Cold loads can use empty space.'),
 'FIFO evicts the earliest loaded resident. LRU evicts the least recently used. Start empty. H is a hit and M a miss. Read the ordered evictions separately from total loads.',
 'On ABACAB, identify the first different eviction between the two-frame policies. Count the later consequences.',
 (a,b)=>{
   const refs=['ABACAB','ABCADAB','ABCBADAC'][a],n=b===2?3:2,d=replay(refs,n,b!==0);
   return result([['Requests',refs],['Policy',n+' '+(b?'LRU':'FIFO')],['Misses',d.miss],['Evicted',d.evictions.join(', ')||'None'],['Final order',d.slots.join(', ')]],
    pages(refs,d,n+' frames · '+(b?'LRU':'FIFO')));
 },
 [amount('Two empty frames and five misses. Replacements?',3,'replacements','Two misses fill empty frames.','Subtract the initial fills.',5)],
 (i,h)=>{
   const n=4+i;
   return report(`Use two initially empty frames. Request A, B, A, then ${n} distinct new pages never seen earlier.${h?' Finally request the last new page again.':''}`,
    amount('Total FIFO misses?',n+2,'misses','A and B fill the frames, the repeated A hits, and every new page misses.','The final repeat, if present, is a hit.'),
    amount('How many replacements?',n,'replacements','Two cold loads need no eviction.','Count loads after the frames fill.'),
    question(i,'Which ordered pair gives the first FIFO and LRU victims?','A then B','B then A','A for both','FIFO keeps the earlier insertion as victim. LRU refreshes A on its hit.','Track the effect of the third request.'),
    ...(h?[amount('How many hits in the complete trace?',2,'hits','The first repeated A and final repeated page hit.','Identify both resident repeats.')]:[]));
 });
 // Concurrency
 simulate(41,'Two hands on one sketch','Contrast elapsed time and total processor work for independent drawing threads.',
 'Two threads prepare different drawing layers.|One core finishes each layer in sequence.|Add another core for independent work.|The slower layer still determines completion.',
 [ctl('Layer A work',3,6,9),ctl('Machine','One core','Two cores','Two plus join cost')],
 question(0,'May two threads make progress on one core?','Yes, by taking turns.','Only if they execute simultaneously.','Only by deleting a layer.','Interleaving permits progress on both tasks.','Simultaneous execution needs extra processing capacity.'),
 question(2,'What limits two-core completion without overhead?','The longer independent task','The shorter task alone','The average of both durations','Both layers are required before the join.','Finishing the shorter layer leaves work pending.'),
 'A and B are independent drawing threads of the same app. B takes five ticks. One core handles both in sequence. Two cores can work concurrently. The final setting adds two join ticks after both finish.',
 'Find a two-core plan that cuts elapsed time without reducing total layer work. Account for the join separately.',
 (a,b)=>{
   const n=3+3*a,work=n+5,t=(b?Math.max(n,5):work)+(b===2?2:0);
   return result([['Layer A',n],['Cores',b?2:1],['Join ticks',b===2?2:0],['Layer work',work],['Elapsed',t]],
    view((b?'Two cores':'One core')+' · join cost '+(b===2?2:0),measure('Layer work',work,work,16,177,mint)+
    measure('Elapsed',t,t,16,257,gold),'Layer A '+n+' · layer B 5 ticks'));
 },
 [ticks('A needs nine ticks and B needs five on separate cores. No join cost. Finish?',9,'The longer layer determines readiness.','Both begin together.',14)],
 (i,h)=>{
   const n=12+2*i,m=4+i,k=2+i%3;
   return report(`Two independent threads need ${n} and ${m} processor ticks. Each has its own core.${h?' Their join needs '+k+' additional ticks once both finish.':''}`,
    ticks('Total layer work before joining?',n+m,'Add work on both cores.','Count processor demand, not elapsed time.'),
    ticks('Elapsed time through all stated stages?',n+(h?k:0),'Wait for the longer layer, then pay any join cost.','Both begin together.'),
    question(i,'What assumption makes the parallel time attainable?','The two layers can progress independently.','The second must wait for the first throughout.','Both tasks require exclusive use of the same single tool.','Independent work can overlap on separate cores.','A dependency would serialize the work.'));
 });
 simulate(42,'Where did the increment go?','Replay two read–modify–write sequences and identify a lost update.',
 'Two counters read one shared total.|Each prepares a different increased value.|A later write can replace earlier work.|Compare with a complete turn each.',
 [ctl('B increment',1,3,5),ctl('Order','A completes first','Both read, B writes last','Both read, A writes last')],
 question(0,'If both read ten, what does a writer adding three prepare?','Thirteen','The final sum of both increments','Three regardless of the old value','A write based on the old read sees only that starting value.','The other pending increment is absent from the read.'),
 question(1,'What prevents overwriting a stale read in this model?','Protect each full read, add and write.','Protect just the final writes.','Add more display digits.','The protected operation must include the read that determines the write.','A later serialized write can still use a stale value.'),
 'The register starts at ten. A adds two. B adds the chosen amount. Each thread writes its own earlier read plus its increment. In a serial run B reads after A writes.',
 'Find an order that loses A and another that loses B. Reconcile the last value with the correct total.',
 (a,b)=>{
   const inc=1+2*a,read=b?10:12,final=b===2?12:read+inc;
   return result([['B adds',inc],['B reads',read],['Final writer',b===2?'A':'B'],['Observed',final],['Required',12+inc],['Lost',12+inc-final]],
    trio('B adds '+inc+' · '+['serial','B writes last','A writes last'][b],[['A writes',12],['B writes',read+inc],['Final',final]],(12+inc-final)+' lost from expected total'));
 },
 [amount('Both read ten. A adds two, B adds three and writes last. Final value?',13,'units','B writes its own original read plus three.','The two additions overlap.',15)],
 (i,h)=>{
   const initial=11+i,a=2+i%4,b=6+i;
   return report(`Two drawing threads both read ${initial} strokes. A adds ${a} and writes, then B writes its old read plus ${b}.${h?' A corrected run protects both complete updates.':''}`,
    amount('Observed count before repair?',initial+b,'strokes','The final B write uses the original read.','Include only what B saw and added.',initial+a+b),
    amount('How many strokes were lost?',a,'strokes','The final write omits A’s entire increase.','Compare the intended total with the observed value.'),
    ...(h?[amount('After the repair?',initial+a+b,'strokes','Both operations now see a current total.','Apply both additions once.')]:[]),
    question(i,'Which event caused the lost update?','B acted on a stale read.','The drawing had too few colors.','Both additions were positive.','Reading before the other write allowed a stale replacement.','Colors play no role in the stored count.'));
 });
 simulate(43,'How wide should the lock be?','Protect a shared ledger and measure unnecessary serialization.',
 'Each worker prepares a private tile.|Only the final registration needs sharing.|Try protecting all the preparation too.|Measure safe completion under each choice.',
 [ctl('Private preparation',2,4,6),ctl('Region','No lock','Registration only','Entire task')],
 question(2,'Which work can overlap safely in this model?','Private tile preparation','Two changes to the same ledger slot','Writing an unfinished record','Preparation uses private data.','The shared update needs exclusive access.'),
 question(1,'Why can a broad lock cost time?','It serializes independent preparation too.','It makes private work disappear.','It guarantees a shorter queue.','Holding a lock longer can make another worker wait.','Serialized work still consumes time.'),
 'Two cores begin together. Each worker prepares a tile and spends two ticks registering it. Without protection both read the same ledger slot and only one registration survives. A narrow lock serializes registrations only.',
 'Find the fastest policy preserving both registrations. Compare its completion time with the broad lock.',
 (a,b)=>{
   const p=2+2*a,t=[p+2,p+4,2*p+4][b];
   return result([['Private ticks',p],['Lock',['None','Register','Entire'][b]],['Elapsed',t],['Retained registrations',b?2:1]],
    view('Preparation '+p+' ticks · '+['unsafe','narrow lock','broad lock'][b],
      seq(2,j=>{
        const begin=j*[0,2,p+2][b],start=j&&b===2?p+2:0,y=159+j*79;
        return text(105,y+31,j?'B':'A')+box(155+29*start,y,29*p,43,blue)+box(155+29*(p+begin),y,58,43,b?gold:red);
      }),t+' ticks · '+(b?2:1)+' registrations retained'));
 },
 [ticks('Four preparation ticks each and two serialized two-tick registrations. Narrow lock finish?',8,'Preparation overlaps, registration does not.','Add both registration times to one preparation.')],
 (i,h)=>{
   const p=9+i,s=2+i%3;
   return report(`Two workers prepare privately for ${p} ticks each in parallel and then each needs ${s} ticks with exclusive use of one ledger.${h?' A proposal locks the entire task from the start.':''}`,
    ticks('Finish with the narrow ledger lock?',p+2*s,'Private portions overlap and the two registrations follow.','Use one preparation and both registration periods.'),
    ...(h?[ticks('Extra time under the whole-task lock?',p,'The second preparation can no longer overlap the first.','Registration was already serialized.')]:[]),
    question(i,'What must the lock include?','Reading and updating the shared slot','Only the private drawing phase','Only the last display refresh','The ledger operation must use a current slot value.','Private work has no competing writer.'));
 });
 simulate(44,'The last instrument booking','Repair a simulated double booking and verify reserved plus available equals capacity.',
 'Two desks see the same free slots.|They each promise a full booking.|Compare promises with the physical capacity.|Protect the check and reservation together.',
 [ctl('Slots',3,5,7),ctl('Each desk requests',2,3,4),ctl('Reservation','Separate checks','One protected step')],
 question(1,'Can both groups fit when each asks for three of five slots?','No, demand exceeds capacity.','Yes, each sees five.','Only if the counter says zero.','Joint demand is six slots for five spaces.','Each isolated check can succeed despite overbooking.'),
 question(2,'Which invariant catches a duplicated promise?','Confirmed slots must never exceed capacity.','Each desk sees some free slots.','Both requests have the same size.','Check the sum of all promises against the inventory.','A local view can be stale.'),
 'Each desk accepts an entire request or declines it. Separate checks both see the initial capacity. A protected step lets A reserve before B checks. The free count shown is physical capacity minus promises and can expose a deficit.',
 'Find a pair of requests that both desks accept separately but that cannot fit. Repair the booking and verify the final inventory.',
 (a,b,c)=>{
   const n=3+2*a,k=2+b,accepted=k>n?0:c&&2*k>n?1:2,total=k*accepted;
   return result([['Slots',n],['Request each',k],['Rule',c?'Protected':'Separate'],['Promised',total],['Balance',n-total],['Excess',Math.max(0,total-n)]],
    view(n+' slots · '+k+' each · '+(c?'protected':'separate'),seq(Math.max(n,total),j=>box(79+71*j,182,60,73,j>=n?red:j<total?(j<k?mint:gold):faint)),
    total+' confirmed · '+(n-total)+' remaining'));
 },
 [amount('Two desks promise three slots each from five. Excess?',1,'slot','Six promised minus five available.','Sum the promises first.')],
 (i,h)=>{
   const capacity=11+2*i,k=7+i;
   return report(`Two desks each request ${k} places from a pool of ${capacity}. Both check before either reserves. The fix grants A first and denies requests that cannot fit in full.${h?' A smaller request for two places then arrives.':''}`,
    amount('Original promised places?',2*k,'places','Both desks see enough places separately.','Count both original commitments.'),
    amount('Unfilled capacity after the two protected requests?',capacity-k,'places','Only the first full booking fits.','A partial second booking is disallowed.'),
    ...(h?[amount('Free places after the smaller request?',capacity-k-2,'places','The remaining capacity can fit two.','Check current capacity before subtracting.')]:[]),
    question(i,'Which repair preserves the invariant?','Check and deduct in one protected step.','Let both desks check first.','Clamp the displayed balance to zero.','Protecting the decision and update prevents a stale promise.','Two prior checks recreate the race.'));
 });
 // Persistence. These models define their own durable boundaries explicitly.
 simulate(51,'The final storage block','Distinguish logical file length from allocation in whole blocks.',
 'Pack the log into storage blocks.|A final block may remain partly empty.|Change the block size and recount.|The file still holds the same bytes.',
 [ctl('File bytes',9,14,17),ctl('Bytes per block',4,8,16)],
 question(0,'Can a nine-byte file fit in two four-byte blocks?','No, it needs a third.','Yes, round down.','Only if it has a name.','Two blocks provide only eight bytes.','Every byte needs allocated space.'),
 question(2,'What occupies the unused end of the final block here?','Allocated slack space','An extra copy of the file','Another file by default','The model assigns complete blocks to one file.','The file length describes useful content.'),
 'Allocate whole blocks to one file with no compression, shared tails or metadata charges. Each small square is one byte. Gold marks unused space in the final allocated block.',
 'Keep a nine-byte file and compare slack across block sizes. Check which allocations consume the same capacity.',
 (a,b)=>{
   const n=[9,14,17][a],cap=4*2**b,count=Math.ceil(n/cap),allocated=count*cap;
   return result([['File bytes',n],['Block size',cap],['Blocks',count],['Allocated',allocated],['Slack',allocated-n]],
    view(n+' bytes · '+cap+' per block',seq(allocated,j=>box(71+(j%16)*36,159+67*Math.floor(j/16),j%cap===cap-1?24:32,47,j<n?mint:gold,3)),
     count+' blocks · '+(allocated-n)+' unused bytes'));
 },
 [amount('Seventeen bytes in eight-byte blocks. Unused space?',7,'bytes','Twenty-four allocated minus seventeen used.','Round the block count up before subtracting.')],
 (i,h)=>{
   const bytes=21+8*i,extra=2+i%6;
   return report(`A file occupies whole eight-byte blocks. It starts at ${bytes} bytes.${h?' An append adds '+extra+' bytes.':''} Ignore metadata.`,
    amount('Initial blocks needed?',Math.ceil(bytes/8),'blocks','Any remainder needs another block.','Round up after dividing by eight.'),
    amount('Initial unused bytes?',8*Math.ceil(bytes/8)-bytes,'bytes','Subtract length from allocated capacity.','Use the original allocation.'),
    ...(h?[amount('Allocated bytes after append?',8*Math.ceil((bytes+extra)/8),'bytes','Round the new length upward to a whole block boundary.','An append can fit inside existing slack.')]:[]),
    question(i,'Why can allocation exceed file length?','Block granularity leaves a partly filled tail.','All files are duplicated.','The name counts as data here.','Only whole blocks are allocated.','No duplicate copy was specified.'));
 });
 simulate(52,'Names on two shelves','Resolve a name through its directory and separate naming from stored file identity.',
 'Two folders each contain a log.|Their names can match across folders.|Try adding a second local name.|Count distinct files separately from directory entries.',
 [ctl('Action','No change','Rename East entry','Link East into West'),ctl('West log','Independent file','Alias of East log')],
 question(1,'Can different directories contain the same leaf name?','Yes, the parent distinguishes them.','No, a name is globally unique.','Only if the bytes match.','Directory lookup starts from a given parent.','Equal leaf names can refer to separate objects.'),
 question(0,'What does a second hard link do here?','Adds a name for the same file','Copies all the bytes','Allocates another independent file','Both names resolve to the same identity in this model.','A copy would have a new identity.'),
 'East starts with log pointing to F1. West log points to F2 or F1. A rename changes East log to diary. A link adds West copy pointing to F1 without copying bytes.',
 'Count names pointing to F1 after each action. Explain whether a rename affects stored contents.',
 (a,b)=>{
   const east=a===1?'diary':'log',links=1+b+ +(a===2);
   return result([['East name',east],['West log',b?'F1':'F2'],['West copy',a===2?'F1':'Absent'],['Entries',2+ +(a===2)],['Files represented',2-b],['F1 links',links]],
    view('Directory entries and file identities',card(145,213,'East '+east,'F1')+card(360,213,'West log',b?'F1':'F2',blue)+
      card(575,213,'West copy',a===2?'F1':'—',gold),links+' names for F1 · '+(2-b)+' distinct files'));
 },
 [amount('Both log names point to F1. Add West copy. F1 name count?',3,'names','The extra link gives a third name.','Count directory entries.')],
 (i,h)=>{
   const files=9+2*i,links=2+i%5;
   return report(`A toy archive has ${files} different files, each with one name. Add ${links} extra links to existing files.${h?' Rename two entries and remove one extra link. Original names or their renamings remain.':''}`,
    amount('Directory entries immediately after linking?',files+links,'names','Add original entries and new aliases.','Each extra link adds one name.'),
    amount('Distinct files represented throughout?',files,'files','Aliases keep the original identities.','No independent copy is made.'),
    ...(h?[amount('Final directory entries?',files+links-1,'names','A rename preserves the count and one link is removed.','Only one operation decreases the count.')]:[]),
    question(i,'What identifies a shared file in the diagram?','Matching file identity labels','Only the spelling of the entry','The number of directories','Entries in different directories can point to a common object.','Matching names alone are ambiguous.'));
 });
 simulate(53,'Which edits survive?','Separate an edit accepted into a memory buffer from one in a completed checkpoint.',
 'Each tap adds an edit to memory.|A checkpoint stores the current prefix.|Power stops between two checkpoints.|Recover only the last confirmed prefix.',
 [ctl('Edits completed',7,10,13),ctl('Save after every',2,4,6)],
 question(0,'Is an on-screen edit necessarily durable here?','Only after a completed checkpoint','Every tap is immediately durable','Only after the app is renamed','Pending edits live only in volatile memory.','Displaying a change does not write a durable checkpoint.'),
 question(1,'What does a shorter checkpoint interval change?','It bounds the unsaved tail more tightly.','It eliminates all service work.','It guarantees every possible device survives damage.','More frequent saves reduce potential loss under the model.','Saving also consumes resources.'),
 'Start from zero saved edits. Every full group completes an instantaneous durable checkpoint before the next edit. Power stops after all listed edits and after any checkpoint due exactly then.',
 'Compare edits at a checkpoint with edits just beyond one. Explain why the remainder predicts loss.',
 (a,b)=>{
   const n=7+3*a,k=2+2*b,saved=n-n%k;
   return result([['Completed edits',n],['Save interval',k],['Last confirmed',saved],['Lost',n-saved]],
    view('Save every '+k+' edits',seq(n,j=>box(70+45*j,173,36,79,j<saved?mint:red)+(j%k===k-1?dot(88+45*j,275,7,gold):'')),
     saved+' confirmed · '+(n-saved)+' pending'));
 },
 [amount('Ten edits with saves every four. Pending edits?',2,'edits','Eight are in complete groups.','Find the remainder after dividing by four.')],
 (i,h)=>{
   const k=3+i%3,n=6*(i+2)+1;
   return report(`The first ${n} edits finished. Every ${k} completed edits trigger an immediate durable checkpoint. A stop happens after all due checkpoints.${h?' A proposed replacement saves after every two edits instead.':''}`,
    amount('Last durable edit number under the original policy?',n-n%k,'edit number','Find the greatest complete checkpoint at or before the stop.','Round the completed group count down.'),
    amount('Edits lost under that policy?',n%k,'edits','Only the final incomplete group is lost.','Subtract the recovered prefix.'),
    ...(h?[amount('Lost edits under the proposed policy?',n%2,'edits','Apply the new interval from the beginning.','Divide into pairs.')]:[]),
    question(i,'What assumption allows recovery of that prefix?','Only completed checkpoints survive the stop.','Every buffer is permanent.','A restart invents missing edits.','The model explicitly defines its durable boundary.','Pending edits are volatile.'));
 });
 simulate(54,'Interrupted in the middle','Compare an in-place two-part update with a staged version and an atomic commit marker.',
 'A report contains two matching parts.|Interrupt after changing the first part.|Try writing into a spare slot.|A committed marker selects the complete pair.',
 [ctl('Stop after','First part','Second part','Commit marker'),ctl('Write plan','In place','Spare slot')],
 question(0,'What can an interrupted in-place update expose?','A new first part and old second part','Always the previous complete version','Two complete new versions','Updating one durable part at a time can split a version.','The old first part was overwritten.'),
 question(2,'What does the staged model assume?','Both parts are durable before the marker switches.','A marker alone can recreate missing data.','Writing order never matters.','A complete new version must precede publication.','The marker only selects a slot.'),
 'Old parts are [4,4] and new parts [9,9]. Writes become durable in order. In-place writes replace the active parts immediately. Staging uses a second slot and an atomic marker. Recovery reads only the selected pair.',
 'Find a torn pair, then compare recovered values after two writes but before commit. Explain the space cost of staging.',
 (a,b)=>{
   const x=b&&a<2?4:9,y=b&&a<2||!b&&a===0?4:9;
   return result([['Steps completed',a+1],['Policy',b?'Staged':'In place'],['Recovered pair',x+', '+y],['Consistent',x===y?'Yes':'No']],
    trio(['First write','Second write','Marker'][a]+' · '+(b?'staged':'in place'),[['Part one',x],['Part two',y],['Match',x===y?'Yes':'No']],x===y?'Consistent pair':'Mixed versions detected'));
 },
 [amount('Staged pair [9,9] complete but uncommitted. Old pair [4,4]. Recovered sum?',8,'units','The active marker still selects both old parts.','Inspect the selected slot.',18)],
 (i,h)=>{
   const old=8+i,fresh=old+7;
   return report(`A report stores two parts each worth ${old} units. A new version has two parts each worth ${fresh}. Power stops after the first part is durable.${h?' In a separate staged run both parts and then the atomic marker become durable.':''}`,
    amount('Sum after the interrupted in-place update?',old+fresh,'units','The selected pair contains a new and an old part.','Only the first part changed.'),
    amount('Sum after staging just the first part?',2*old,'units','The old slot stays active until commit.','The reader ignores the spare slot.'),
    ...(h?[amount('Recovered sum in the complete staged run?',2*fresh,'units','The committed slot holds both new parts.','Read the marker after both writes.')]:[]),
    question(i,'Which rule prevents a mixed staged pair under these assumptions?','Publish only after both writes are durable.','Switch the marker before writing.','Choose the slot with the largest single number.','A complete durable version must be selected as a unit.','A premature switch exposes an incomplete pair.'));
 });
 // System design
 simulate(61,'A budget for the field kit','Compare peak memory with a hard ceiling and identify a safe cache allowance.',
 'The tablet reserves space for its system.|Open another map beside the notebook.|A cache can fill the remaining gap.|Leave room for the next operation.',
 [ctl('Open maps',1,2,3),ctl('Cache tiles',2,6,10)],
 question(2,'What belongs in a peak budget?','All allocations alive at the same time','Only the largest map','Only the newest allocation','Overlapping lifetimes determine peak demand.','Other allocations can remain resident.'),
 question(1,'Why reserve a safety margin?','A temporary operation may need more memory.','A margin creates physical tiles.','Reserved tiles become extra cache automatically.','A reserve protects future work under the stated limit.','A budget only partitions existing capacity.'),
 'The tablet holds 32 tiles. The system and notebook together need ten. Each active map needs five. Requested memory beyond capacity is displayed as a deficit. Keep two spare tiles for export.',
 'Find a configuration that fits now but cannot start an export. Recover enough headroom by changing just one setting.',
 (a,b)=>{
   const maps=a+1,cache=2+4*b,used=10+5*maps+cache;
   return result([['Maps',maps],['Cache',cache],['Requested',used],['Headroom',32-used],['Export fits',used<=30?'Yes':'No']],
    view(maps+' maps · '+cache+' cache tiles',seq(36,j=>box(86+j%12*46,149+54*Math.floor(j/12),39,36,j>=used?faint:j>=32?red:j<10?blue:j<10+5*maps?mint:gold)),
      used+' requested · '+(32-used)+' spare tiles'));
 },
 [amount('Two maps, ten cache tiles, ten fixed. Remaining memory?',2,'tiles','Ten fixed plus ten maps plus ten cache uses thirty.','Subtract total use from 32.')],
 (i,h)=>{
   const cap=53+2*i,n=3+i%3;
   return report(`An offline guide has ${cap} tiles. Fixed use is 12, each of ${n} maps needs five and export needs four more.${h?' A diagnostic overlay adds six tiles during export.':''}`,
    amount('Largest cache while reserving export without the overlay?',cap-16-5*n,'tiles','Subtract existing work and export reserve.','Leave room for the four export tiles.'),
    ...(h?[amount('Revised cache ceiling during the overlay?',cap-22-5*n,'tiles','The overlay shares the same capacity.','Deduct the additional six tiles.')]:[]),
    question(i,'Which option preserves active maps when memory is tight?','Evict replaceable cache entries first.','Discard the only unsaved notebook.','Count export memory twice.','Reconstructible cache can be released without losing unique work.','Unsaved edits need preservation.'));
 });
 simulate(62,'Find the slow tail','Measure a nearest-rank percentile and compare it with the mean on a matched trace.',
 'Most screen updates finish quickly.|A few long pauses change the experience.|Sort the intervals and find rank nineteen.|Compare that delay with the average.',
 [ctl('Slow frames in twenty',1,2,4),ctl('Slow frame ms',30,50,90)],
 question(1,'Which ordered sample is nearest-rank p95 for twenty frames?','Nineteenth','Twentieth','Tenth','Round 0.95 times twenty upward.','The maximum is a separate statistic.'),
 question(0,'What makes a before-and-after comparison fairer?','Use the same workload and device.','Switch devices and workloads together.','Delete slow frames in the second run.','Matched conditions reduce alternative explanations.','Two simultaneous changes obscure attribution.'),
 'Fast intervals are 10 ms. Each bar shows one sorted frame interval. Nearest-rank p95 is the ceiling of 0.95 times count, using ranks from one. Twenty samples are an illustration, not a sustained hardware benchmark.',
 'Change from one slow frame to two at the same duration. Explain the abrupt change in the percentile and the smoother mean.',
 (a,b)=>{
   const slow=[1,2,4][a],d=[30,50,90][b],mean=(10*(20-slow)+d*slow)/20,p=slow>=2?d:10;
   return result([['Slow frames',slow],['Slow ms',d],['Mean ms',mean],['Rank 19 ms',p]],
    view(slow+' slow frames · '+d+' ms each',seq(20,j=>{
     const h=(j<20-slow?10:d)*1.55;
     return box(60+j*30,294-h,23,h,j===18?gold:j<20-slow?mint:red,3);
    }),'Mean '+mean+' ms · p95 '+p+' ms'));
 },
 [amount('Eighteen intervals of 10 ms and two of 50 ms. Rank 19?',50,'ms','The nineteenth entry is the first slow frame.','Sort in ascending order.',10)],
 (i,h)=>{
   const slow=30+2*i;
   return report(`A run has 18 frames of 10 ms and two of ${slow} ms. Use nearest-rank p95, position 19 of 20.${h?' A matched run makes one of the two slow frames fast.':''}`,
    amount('Original mean frame interval?',(180+2*slow)/20,'ms','Add all frame durations and divide by twenty.','Use both slow intervals.'),
    amount('Original p95?',slow,'ms','The two slow frames occupy positions 19 and 20.','Inspect the nineteenth value.'),
    ...(h?[amount('Revised p95?',10,'ms','The first nineteen entries are now fast.','The maximum can remain high.')]:[]),
    question(i,'What would strengthen the performance claim?','Repeat longer matched runs and retain slow intervals.','Keep one favorable frame.','Switch workloads without recording them.','Longer matched traces better characterize sustained behavior.','A single fast frame hides variation.'));
 });
 simulate(63,'Replay only confirmed changes','Recover a checkpoint plus complete, uniquely identified journal entries.',
 'Start with the saved notebook count.|Replay complete entries newer than it.|A repeated entry carries the same identifier.|Stop before the incomplete tail.',
 [ctl('New committed entries',2,4,6),ctl('Tail','Clean','Repeat last ID','Repeat and incomplete')],
 question(0,'Two journal records carry the same committed ID. How many applications here?','One','Two','None','This replay keeps one effect per distinct committed ID.','Repeating the record must not repeat its effect.'),
 question(1,'How should a truncated final entry be treated?','Stop before applying that incomplete entry.','Assume the remaining fields.','Apply it twice for safety.','The simulator uses complete committed records only.','A partial tail lacks a confirmed operation.'),
 'The checkpoint contains ten observations through ID ten. Each new committed ID adds one observation. A duplicate carries the same ID and effect. A red tail marked with a question mark is incomplete. Recovery never rewrites the original log.',
 'Compare clean replay with both damaged tails. Check that the visible record count can change while the recovered count stays fixed.',
 (a,b)=>{
   const n=2+2*a,tail=['Clean','Repeat','Partial'][b],records=n+b;
   return result([['New unique',n],['Tail',tail],['Records seen',records],['Applied',n],['Recovered',10+n]],
    view('Checkpoint 10 · '+tail,seq(records,j=>{
      const x=81+71*j;
      return box(x,167,59,94,j<n?mint:j===n?gold:red)+text(x+30,222,j===n+1?'?':11+Math.min(j,n-1),dark,20);
    }),records+' records · '+(n+10)+' recovered observations'));
 },
 [amount('Ten saved and four new IDs, then a duplicate and a partial record. Recovered?',14,'observations','Only the four unique committed records count.','Ignore the duplicate and incomplete tail.',16)],
 (i,h)=>{
   const base=28+i,n=7+i%4,inc=2+i%3;
   return report(`A checkpoint holds ${base} entries. The log has ${n} committed changes with distinct IDs. Each adds ${inc} entries. A duplicate of the last change carries the same ID. A truncated record ends the log. Replay from the checkpoint.${h?' Run recovery again from the same checkpoint and unchanged log.':''}`,
    amount('How many entries are there after one pass?',base+n*inc,'entries','Apply each complete change once. '+base+' + '+n+' × '+inc+' = '+(base+n*inc)+'.','Which records have a new committed ID?'),
    amount('How many records are examined in one pass, including the duplicate and the truncated tail?',n+2,'records','One pass reads '+n+' + 1 + 1 = '+(n+2)+' records. The last two add no entries.','Follow one pass through the log. Count each record read, even if skipped.'),
    ...(h?[amount('Extra entries caused by the second replay?',0,'entries','The same starting state and log produce the same result.','Each replay starts from the original checkpoint.')]:[]),
    question(i,'Why record stable operation IDs?','Distinguish retries from new changes.','Make incomplete changes valid.','Force an extra application.','Exactly one effect should survive per committed identity.','An ID alone cannot complete a torn record.'));
 });
 simulate(64,'Protect the notebook under pressure','Choose a policy that preserves unsaved work under overlapping memory and latency constraints.',
 'A new field image needs memory.|Some cache tiles can be discarded.|Unsaved pages need a durable checkpoint.|Check both memory and the response budget.',
 [ctl('New image tiles',6,10,14),ctl('Policy','Keep everything','Evict cache','Save and evict')],
 question(2,'Which data can be dropped immediately in this model?','Reconstructible cache','The only unsaved note','The active checkpoint','The source can reconstruct clean cache entries.','An unsaved note has no durable substitute.'),
 question(0,'Can a memory-safe policy still miss a timing target?','Yes, saving consumes time.','No, free memory guarantees instant response.','Only when the cache is empty.','Resource and timing constraints need separate checks.','A checkpoint consumes service time.'),
 'Capacity is 24 tiles. Ten fixed, six cache and four unsaved tiles are resident. Eviction clears the cache in one tick. Saving then evicting clears all ten nonfixed tiles in four ticks. Defer the image if it cannot fit. Delay target is three ticks.',
 'Find a request that only the slowest policy can fit. Defend postponing the image when the deadline is firm.',
 (a,b)=>{
   const image=6+4*a,release=[0,6,10][b],delay=[0,1,4][b],need=20+image-release;
   return result([['Image tiles',image],['Released',release],['Required',need],['Delay',delay],['Fits',need<=24?'Yes':'No'],['Both targets',delay<=3&&need<=24?'Pass':'Defer']],
    trio(image+' incoming · '+['keep','evict','save and evict'][b],[['Required',need],['Delay',delay+' ticks'],['Headroom',24-need]],
      delay<=3&&need<=24?'Fits both budgets':'Defer under current limits'));
 },
 [amount('Ten new tiles after evicting six from twenty. Required?',24,'tiles','Fourteen remain before the ten arrive.','Subtract release before adding the image.')],
 (i,h)=>{
   const cap=48+2*i,existing=cap-5,incoming=14+i,clean=6+i,draft=5;
   return report(`Capacity is ${cap} tiles. ${existing} are occupied, including ${clean} evictable and ${draft} unsaved tiles. A request needs ${incoming}. Saving frees the drafts safely after four ticks.${h?' A reviewer imposes a three-tick deadline.':''}`,
    amount('Demand after dropping only the clean cache?',existing+incoming-clean,'tiles','Subtract clean tiles from current use and add the request.','Preserve unsaved drafts.'),
    amount('Headroom after also saving and releasing drafts?',cap-existing-incoming+clean+draft,'tiles','Release drafts only after the checkpoint.','Capacity minus revised demand.'),
    ...(h?[ticks('How far does the checkpoint alone exceed the deadline?',1,'Four ticks exceed the limit by one.','Compare checkpoint and deadline.')]:[]),
    question(i,'Which choice always preserves the drafts under these rules?',h?'Defer the request until a safe checkpoint fits.':'Checkpoint before releasing unsaved memory.','Discard drafts to save time.','Assume free tiles that are not available.','Preserve the only copy until a durable replacement exists.','Discarding the sole copy loses work.'));
 });
 simulate('PROJECT','Policy for an offline tablet','Defend a scheduling, memory and recovery policy across a field shift.',
 'The notebook and export share one tablet.|Set a maximum uninterrupted processor turn.|Keep enough tiles for a safe save.|Replay the shift after an interruption.',
 [ctl('Processor slice',1,2,4),ctl('Cache tiles',3,6,9),ctl('Checkpoint interval',2,4,6)],
 question(0,'What protects touch input during a long export?','Bound the export turn and rotate ready jobs.','Run export to completion first.','Allocate every tile to cache.','A finite turn lets the next ready job run.','A long first turn delays the touch.'),
 question(2,'Which evidence supports recovery?','Replaying a stop against the saved prefix','Only seeing the last edit onscreen','Reporting free memory alone','A simulated stop tests the promised durable boundary.','A visible edit can still be buffered.'),
 'At zero the export A needs eight ticks and touch B needs two. A starts first. No switching cost. Independent memory budget is 24 tiles, with 16 fixed and two reserved for the checkpoint. A separate stop follows edit eleven. Only complete checkpoint groups survive. Targets are response at most two, no memory deficit and at most one lost edit.',
 'Find two different passing configurations. Defend the memory reserve and explain how a stop after another edit could change the loss. The opening shot is illustrative.',
 (a,b,c)=>{
   const slice=1<<a,cache=3+3*b,k=2+2*c,s=rotate(8,2,slice),spare=24-18-cache,lost=11%k;
   return result([['Slice',slice],['Trace',s.timeline.join('')],['Touch response',s.response],['Cache',cache],['Headroom',spare],['Save interval',k],['Lost edits',lost],['Policy',s.response<=2&&spare>=0&&lost<=1?'Pass':'Revise']],
    view('Slice '+slice+' · cache '+cache+' · save every '+k,rail(60,156,600,s.timeline)+
      text(168,266,'Delay '+s.response,blue)+text(360,266,'Space '+spare,mint)+text(552,266,'Lost '+lost,gold),
      s.response<=2&&spare>=0&&lost<=1?'All three targets met':'Review the failing targets'));
 },
 [amount('Eleven edits and a checkpoint every four edits. Lost edits?',3,'edits','Two groups preserve eight edits.','Find the incomplete group size.')],
 (i,h)=>{
   const cap=40+2*i,fixed=24+i,k=3+i%3,n=21+2*i;
   return report(`A tablet holds ${cap} tiles with ${fixed} fixed and four reserved for saving. Export runs first for a two-tick slice. Touch needs one tick and arrives at zero with export. Switching is free. Save every ${k} edits. Power stops after edit ${n}, after any checkpoint then due.${h?' A new feature reserves three more memory tiles.':' Preserve unsaved work during memory pressure.'}`,
    question(i,'Which policy bounds the initial touch delay?','Rotate after the stated export slice.','Always finish export first.','Drop touch events while exporting.','A waiting ready job receives its turn after the slice.','An unbounded first job can delay touch.'),
    amount('Largest safe cache after all stated reservations?',cap-fixed-4-(h?3:0),'tiles','Subtract fixed and reserved tiles from capacity.','Include the new feature only when listed.'),
    ticks('Tick at which touch finishes?',3,'Two export ticks precede the single touch tick.','Use the right boundary of the touch slot.',2),
    amount('Worst possible lost edits between completed checkpoints?',k-1,'edits','An edit on the boundary is saved immediately.','The longest incomplete prefix is one less than the interval.',k),
    amount('Replay the stop with the same checkpoint interval. How many edits should the restored notebook contain?',n-n%k,'edits',
      'Record the stop edit and the save interval. Restore every complete group, including a checkpoint due at the stop.',
      'Find the last checkpoint at or before the stop.'),
    question(i+1,'How should the result be presented?','Give the trace, resource assumptions and a replayed stop.','Claim every tablet meets these simulated times.','Report average speed without recovery.','This is evidence for the specified toy model.','Hardware timing requires separate measurements.'));
 },'dispatch');
})(typeof window==='undefined'?globalThis:window);
