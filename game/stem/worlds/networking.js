/* Applied Technology · Networking. Fictional paper messages and closed
   classroom diagrams only. No device access or network operations. */
(function(w){
 'use strict';
 const {define,ctl,choice,number,report,line,box,text,dot,seq,fmt,mint,gold,blue,red,white}=w.CourseWorkshop;
 const dim='#38546e',panel='#172f49',ms=v=>fmt(v)+' ms',rate=v=>fmt(v)+' Mb/s';
 const Q=(ask,key,b,c,why,clue,n=0)=>{
   const q=choice(n,ask,key,b,c,why,clue);
   q.diagnosis={[q.options.indexOf(b)]:clue,[q.options.indexOf(c)]:why};
   return q;
 };
 const N=(ask,n,u,why,hint,miss)=>number(ask,fmt(n),u,why,hint,miss===undefined||fmt(n)===fmt(miss)?{}:{[fmt(miss)]:hint});
 const scene=(rows,title,figure,caption,path=[65,310,655,310])=>({rows,model:{title,figure,caption,path}});
 const card=(x,y,a,b,c=mint,width=158)=>box(x-width/2,y-44,width,88,panel,12)+text(x,y-9,a,white,18)+text(x,y+23,b,c,22);
 const lane=(labels,active=labels.length-1)=>{
   const d=560/(labels.length-1);
   return line(80,201,640,201,dim,6)+line(80,201,80+d*active,201,mint,6)+
     labels.map((l,j)=>dot(80+j*d,201,24,j<=active?mint:dim)+text(80+j*d,209,j+1,j<=active?panel:white,21)+text(80+j*d,264,l,j<=active?white:blue,18)).join('');
 };
 const strip=(n,lit,y=208,c=mint)=>seq(n,j=>{const s=568/n;return box(76+j*s,y-23,s-5,46,j<lit?c:dim,6)+text(76+(j+.5)*s-2,y+7,j+1,j<lit?panel:white,18);});
 const bars=(items,scale)=>items.map(([name,n,v,c=mint],j)=>{
   const y=156+j*59;
   return text(55,y+6,name,white,20,'start')+box(225,y-12,283,24,dim)+box(225,y-12,283*n/scale,24,c)+text(671,y+7,v,c,21,'end');
 }).join('');
 const triple=(x,y,z)=>line(123,207,597,207,dim,6)+card(123,207,...x)+card(360,207,...y)+card(597,207,...z);
 function study(k,title,goal,lines,controls,note,task,prediction,reason,run,guide,make,clip){
   define('U15-P02',k,{title,goal,lines,controls,note:'Classroom simulation. '+note,task,prediction,reason,run,guide,clip,
     series:[[0,0],[1,0],[1,1],controls.map(c=>c.options.length-1)],
     caseAt:(i,d)=>make(3+i%9+(d?2:0),2+Math.floor(i/9)%6,d,i),
     art:(m,t)=>{
       const [x,y,u,v]=m.path;
       return text(360,100,m.title,white,23)+m.figure+text(360,349,m.caption,gold,22)+
         line(x,y,u,v,dim,2)+box(x+(u-x)*t-7,y+(v-y)*t-5,14,10,gold,2);
     }
   });
 }
 // Communication
 study(11,'From one desk to another','Distinguish an endpoint from an intermediate stop.',
 'A desk sends a note to Art.|Move the sender to a different desk.|Move the recipient to Music.|The tray passes notes along without opening them.',
 [ctl('Sender','Oak','Pine','Cedar'),ctl('Recipient','Art','Music','Math')],
 'One original note travels through a sorting tray. Only the two desks create or read this message.',
 'Swap the sender, then the recipient. Identify the stop that keeps the same role.',
 Q('Which desk reads a note addressed to Art?','Art','The tray','The sending desk','The addressed destination reads the message.','Follow the recipient label.'),
 Q('Why exclude the tray from the endpoint count?','It only passes the note','It is in the middle of the room','It receives no notes','Receiving for onward delivery differs from consuming the content.','Ask who creates and reads the note.'),
 (a,b)=>{
   const x=['Oak','Pine','Cedar'][a],y=['Art','Music','Math'][b];
   return scene([['Sender',x],['Intermediate','Tray'],['Recipient',y],['Endpoints',2]],'Message ownership',triple(['Writes',x],['Relays','Tray',blue],['Reads',y]),x+' → Tray → '+y);
 },
 [N('One note passes through a tray. How many endpoint desks?',2,'desks','The writer and reader are the endpoints.','Ignore the forwarding stop.',3)],
 (a,b,d)=>report('Each of '+a+' desks sends one note to its own distinct partner. The groups do not overlap. Each note crosses '+b+' trays.'+(d?' Each partner replies once by the same route.':''),
   N('Distinct endpoint desks?',2*a,'desks','Each pair has two different desks. Replies reuse them.','Separate participants from trays.',a),
   ...(d?[N('Total tray visits across all messages?',2*a*b,'visits','Count both directions on each route.','Multiply message count by trays per message.')]:[])));
 study(12,'One message, several pieces','Relate logical message size to the count of limited-size pieces.',
 'One card holds three symbols.|A longer message needs more cards.|Changing capacity changes the boundaries.|A partial last card still counts.',
 [ctl('Message length',5,8,11),ctl('Symbols per card',3,4,5)],
 'Cards fill left to right. Divide symbols by capacity and round the piece count up. Blank spaces carry no message.',
 'Find one exact fit and one partial last card. Compare spare spaces.',
 Q('Eight symbols on three-place cards need how many cards?','Three','Two','Eight','Two full cards leave two symbols.','A partial card still travels.'),
 Q('Why keep a message length?','To distinguish content from blanks','To require more cards','To make all pieces equal','The receiver must recognize padding in the final card.','Check the unused spaces.'),
 (a,b)=>{
   const n=5+3*a,c=3+b,k=Math.ceil(n/c);
   return scene([['Content',n],['Capacity',c],['Pieces',k],['Unused',k*c-n]],'Gold symbols · gray blanks',
     seq(k,i=>{const x=60+i*600/k,w=600/k-12;
       return box(x,151,w,107,panel,10)+text(x+w/2,182,'Card '+(i+1),blue,19)+seq(c,j=>dot(x+(j+.5)*w/c,222,10,i*c+j<n?gold:dim));}),
     n+' symbols in '+k+' cards');
 },
 [N('11 symbols, 4 per card. How many unused places?',1,'places','Three cards hold twelve.','Subtract content from total capacity.',3)],
 (a,b,d)=>report('A note has '+(a*b-1)+' symbols. Each card holds '+b+'.'+(d?' Add one label symbol outside the capacity of every card. Blank places are transmitted too.':''),
   N('Cards required?',a,'cards','Round the quotient up to hold all symbols.','An incomplete card must travel.',a-1),
   ...(d?[N('Total symbol places transmitted including labels?',a*(b+1),'places','Include all places and one extra per card.','Count occupied and blank spaces.')]:[])));
 study(13,'Agree on the reading rule','Interpret a message under a shared length convention.',
 'The first mark describes a length.|A larger mark describes more content.|A different rule counts the header too.|A shared convention keeps both readers aligned.',
 [ctl('First mark',3,5,7),ctl('Reader counts','Body only','Header and body','Body plus one extra')],
 'The writer records body length only. A reader can include the mark itself, or mistakenly read an extra symbol. Compare the requested count to the actual body.',
 'Change reader rules while holding the mark fixed. Identify a short and an overlong interpretation.',
 Q('The writer marks 5 body symbols. A reader includes the header in 5. How many body symbols are read?','Four','Five','Six','One of the five places is consumed by the header.','Subtract one reserved place.'),
 Q('What fixes the mismatch?','Agree on what the mark counts','Send faster','Add an unrelated desk','The same mark has different meanings under different conventions.','Compare the definitions of length.'),
 (a,b)=>{
   const n=3+2*a,l=n+[0,-1,1][b];
   return scene([['Mark',n],['Body symbols',n],['Reader expects',l],['Mismatch',l-n]],'Writer supplies '+n+' body symbols',
     strip(n+1,n,176,blue)+strip(n+1,l,258,l===n?mint:gold),['Rules agree','Reader stops one early','Reader expects an extra symbol'][b]);
 },
 [N('Mark 7 counts the header and body together. How many body symbols?',6,'symbols','Reserve one slot for the header.','Exclude the mark itself.',7)],
 (a,b,d)=>report('A convention counts '+a+' places per card including one header. There are '+b+' full cards.'+(d?' A new convention also reserves a final check place on each card.':''),
   N('Body symbols across all cards under the final convention?',(a-(d?2:1))*b,'symbols','Subtract every reserved place on each card.','Overhead recurs on every card.',a*b),
   ...(d?[N('Body symbols lost to the change?',b,'symbols','One new place is reserved per card.','Compare the two conventions.')]:[])));
 study(14,'Deliver the class sketch','Order preparation, travel, assembly and receipt.',
 'The writer prepares a sketch.|The delivery enters the tray.|A longer trip delays assembly.|A receipt follows successful assembly.',
 [ctl('Stage complete','Prepare','Travel','Assemble','Receipt'),ctl('Travel (ticks)',2,4,6)],
 'Stages run in order. Preparation takes 2 ticks, travel uses the selected duration, assembly takes 3 and returning the receipt takes 1.',
 'Advance the delivery. Compare the first readable instant with the receipt time.',
 Q('What follows arrival of all pieces?','Assembly','Preparation','A receipt before assembly','The receiver must reconstruct the sketch.','Check what happens before acknowledgment.'),
 Q('Why does delivery finish before the writer knows?','A receipt also travels','Preparation repeats','The recipient ignores the file','The return step takes time.','Distinguish receipt from assembly.'),
 (a,b)=>{
   const t=2+2*b,at=[2,2+t,5+t,6+t][a];
   return scene([['Elapsed',at+' ticks'],['Readable at',5+t],['Confirmed at',6+t]],'Completed stages · travel takes '+t+' ticks',lane(['Prepare','Travel','Assemble','Receipt'],a),'Clock '+at+'   ·   '+['Packed','Arrived','Readable','Confirmed'][a]);
 },
 [N('Travel takes 4 ticks. When is the sketch readable?',9,'ticks','2 + 4 + 3 gives nine.','Exclude the receipt.',10)],
 (a,b,d,i)=>report('Packing takes '+b+' ticks, travel '+a+', assembly 3 and the receipt 1. Stages are sequential.'+(d?' Insert a 4 tick wait before travel.':''),
   N('Readable at what tick from zero?',a+b+(d?7:3),'ticks','Sum through assembly.','Include any wait before travel.'),
   N('Confirmed at what tick?',a+b+(d?8:4),'ticks','Add the receipt delay.','Start at the readable instant.'),
   Q('Choose the valid sequence.','Pack → travel → assemble → confirm','Travel → pack → confirm → assemble','Assemble → travel → pack → confirm','Each stage needs the previous result.','Start with the writer and end with confirmation.',i)));
 // Local links
 study(21,'Frame the payload','Account for per-frame overhead on one classroom link.',
 'A frame encloses useful content.|More content fills the middle.|Wider labels add overhead.|Compare total places with useful places.',
 [ctl('Payload places',4,8,10),ctl('Header places',1,2,3)],
 'Each local frame has one header, a payload and one final check place. The check place is separate from the header.',
 'Hold content fixed. Compare transmitted size and useful fraction as the header grows.',
 Q('A longer header with fixed payload does what?','Increases transmitted size','Adds useful payload','Removes the check place','A header consumes capacity.','Keep content constant.'),
 Q('Why count overhead once per frame?','Each frame has its own envelope','Only the last frame has labels','The payload repeats','Every local frame carries the required fields.','Trace the blue and gold places.'),
 (a,b)=>{
   const p=[4,8,10][a],h=b+1,t=p+h+1;
   return scene([['Header',h],['Payload',p],['Check',1],['Total',t],['Useful',fmt(100*p/t)+'%']],'Blue header · green payload · gold check',
     seq(t,j=>box(72+j*576/t,177,576/t-5,63,j<h?blue:j<t-1?mint:gold)),h+' + '+p+' + 1 = '+t+' places');
 },
 [N('Eight payload, two header and one check. Total places?',11,'places','Sum all three regions.','Remember the final check.',10)],
 (a,b,d)=>report('A frame carries '+a+' useful places, '+b+' header places and one check.'+(d?' Deliver 3 full frames of this size.':''),
   N('All places sent?',(a+b+1)*(d?3:1),'places','Count every field in each frame.','The check is additional.'),
   ...(d?[N('Total overhead?',3*(b+1),'places','Count headers and check places alone.','Separate useful content.')]:[])));
 study(22,'A tray with a directory','Read a supplied switch table for a single local delivery.',
 'The tray reads a room label.|A new destination selects a different exit.|The directory changes after a move.|Follow the current entry for the room.',
 [ctl('Room','Art','Math','Music'),ctl('Directory','Morning','After move','Afternoon')],
 'Three desks use exits 1 through 3. The diagram supplies the current one-to-one directory. Each message goes to one known desk.',
 'Keep the destination fixed. Find its new exit when desks move.',
 Q('The Art entry moves from 1 to 3. Which exit now serves Art?','3','1','All exits','Use the current mapping.','The old row has expired.'),
 Q('Why can the exit change while the room label stays fixed?','The mapping changed','The content grew','The desk sent a reply','The directory associates a room with its current exit.','Read the table for this time.'),
 (a,b)=>{
   const names=['Art','Math','Music'],port=j=>(j+2*b)%3+1;
   return scene([['Target',names[a]],...names.map((x,j)=>[x+' exit',port(j)])],'Current directory · '+['morning','after move','afternoon'][b],
     seq(3,j=>{const y=151+j*62,c=a===j?mint:dim;return line(250,y,468,y,c,6)+dot(250,y,9,c)+dot(468,y,9,c)+text(175,y+7,names[j],a===j?mint:white)+text(548,y+7,'Exit '+port(j),a===j?mint:white);}),
     names[a]+' selects exit '+port(a));
 },
 [N('After the move, Art uses 3 and Math uses 1. Which exit serves Music?',2,'exit','Only exit two remains.','Each exit is assigned once.',3)],
 (a,b,d)=>report('The supplied directory assigns Art to exit '+a+' and Music to exit '+(a+b)+'.'+(d?' The two desks swap exits before delivery.':''),
   N('Current Art exit?',d?a+b:a,'exit','Use the final assignment.','Track any swap before delivery.',d?a:a+b),
   N('Current Music exit?',d?a:a+b,'exit','Read the other row of the final table.','Each desk has one exit.')));
 study(23,'Share a busy link','Predict an equal share of limited link capacity.',
 'One sender uses the full link.|A faster link raises total capacity.|Two active senders divide it.|Four active senders share the same budget.',
 [ctl('Link (Mb/s)',8,12,16),ctl('Active desks',1,2,4)],
 'All desks have enough work to use their equal shares. Ignore overhead. Mb/s means megabits per second.',
 'Increase desk count while holding capacity fixed. Check whether the sum of all shares changes.',
 Q('Two busy senders share 12 Mb/s equally. Each receives?','6 Mb/s','12 Mb/s','24 Mb/s','Divide one link budget between the two.','Capacity belongs to the link.'),
 Q('Why require busy senders?','An idle desk may leave capacity unused','Every desk must finish together','Capacity doubles when idle','Equal usage assumes enough demand at every sender.','Check the demand assumption.'),
 (a,b)=>{
   const k=8+4*a,n=2**b;
   return scene([['Link',rate(k)],['Active',n],['Per desk',rate(k/n)]],n+' active desks on '+rate(k),
     seq(n,j=>{const x=74+572*j/n;return box(x,167,572/n-5,83,j%2?blue:mint)+text(x+286/n,217,rate(k/n),panel,21);}),n+' × '+rate(k/n)+' = '+rate(k));
 },
 [N('Four busy desks share 8 Mb/s. Each gets?',2,'Mb/s','Eight divided by four.','Divide the total rate.',8)],
 (a,b,d)=>report(rate(a*b)+' is shared equally by '+b+' busy desks.'+(d?' The active desk count then doubles. Capacity stays fixed.':''),
   N('Final rate per desk?',a/(d?2:1),'Mb/s','Divide total capacity by final count.','Use the final number of active desks.'),
   ...(d?[N('One desk’s delivered amount over 4 s at that rate?',2*a,'Mb','Multiply the final share by four seconds.','Use only one desk’s share.')]:[])));
 study(24,'A packet waits its turn','Trace one frame through a finite queue and a delayed link.',
 'Blue cards are ahead of gold.|A larger queue allows more cards ahead.|Longer link travel adds its own delay.|Separate waiting, service and travel.',
 [ctl('Queue places ahead',1,3,5),ctl('Link delay (ms)',1,4,8)],
 'A burst of five earlier cards fills the indicated waiting places. Extra earlier cards are set aside. Gold is admitted behind those waiting. Service takes 2 ms per card, then travel begins.',
 'Keep the link delay fixed. Increase the queue and compare the arrival time with the number set aside.',
 Q('Three cards ahead at 2 ms each. Wait before service?', '6 ms','8 ms','2 ms','Only earlier cards contribute to waiting.','Exclude the gold card’s own service.'),
 Q('Why can a larger waiting area increase delay?','More earlier cards can remain ahead','Travel becomes slower','Every card gets smaller','A larger admitted backlog takes longer to clear.','Separate backlog from travel.'),
 (a,b)=>{
   const n=1+2*a,t=[1,4,8][b],end=2*(n+1)+t;
   return scene([['Ahead',n],['Set aside',5-n],['Wait',ms(2*n)],['Service','2 ms'],['Arrival',ms(end)]],'Queue · '+ms(t)+' of link travel',
     seq(6,j=>box(60+j*73,164,58,69,j<n?blue:j===n?gold:dim)+text(89+j*73,206,j<n?j+1:j===n?'★':'·',panel,23))+card(592,198,'Arrival',ms(end)),ms(n*2)+' wait + 2 ms + '+ms(t),[80,274,635,274]);
 },
 [N('Three ahead, 2 ms per card, 4 ms link. Arrival?',12,'ms','Four cards require eight before travel.','Include gold service and travel.',10)],
 (a,b,d)=>report('A local card has '+a+' earlier cards waiting. Service is '+b+' ms each and travel takes 3 ms.'+(d?' Before service, two earlier cards are moved to another queue.':''),
   N('Wait before this card starts?',b*(a-(d?2:0)),'ms','Multiply the remaining backlog by service time.','Exclude the card itself.'),
   N('Arrival from time zero?',b*(a+(d?-1:1))+3,'ms','Add this card’s service and travel to its waiting time.','Travel begins after service.'),
   ...(d?[N('Time saved by moving cards?',2*b,'ms','Only two service intervals are removed.','Travel time is unchanged.')]:[])));

 // Internetworking
 study(31,'Read a two-part address','Separate the destination room from its local desk label.',
 'A room label guides the first movement.|Change rooms while keeping the desk number.|Change just the desk.|The complete pair identifies one destination.',
 [ctl('Room','Rose','Lake','Dune'),ctl('Desk',1,2,3)],
 'The fictional address is Room · Desk. Desk numbers repeat across rooms. Read the room before the local number.',
 'Select the same desk number in different rooms. Count how many destinations share it.',
 Q('Rose · 2 and Lake · 2 identify what?','Two different desks','The same destination','An impossible address','Desk numbers have meaning inside a room.','Check the room label too.'),
 Q('Why include a room?','Desk numbers repeat','The room stores every note','The number measures speed','A local number alone can be ambiguous.','Compare rows in the diagram.'),
 (a,b)=>{
   const names=['Rose','Lake','Dune'];
   return scene([['Room',names[a]],['Desk',b+1],['Same number across rooms',3]],'One address per desk',
     seq(3,i=>{const x=158+i*202;return box(x-90,141,180,134,panel,12)+text(x,181,names[i],a===i?mint:white)+seq(3,j=>dot(x+(j-1)*50,227,18,a===i&&j===b?gold:dim)+text(x+(j-1)*50,234,j+1,a===i&&j===b?panel:white,18));}),
     names[a]+' · '+(b+1));
 },
 [N('Three rooms with three desks each. How many full addresses?',9,'addresses','Combine each room with its three local labels.','Multiply the counts.',3)],
 (a,b,d)=>report(a+' rooms each number their desks from 1 through '+b+'.'+(d?' Add 2 rooms with the same labels.':''),
   N('Distinct full addresses?',(a+(d?2:0))*b,'addresses','Count every room and desk combination.','The same local label can occur in many rooms.'),
   N('How many desks share local label 1?',a+(d?2:0),'desks','Each room has one first desk.','Count rooms only.')));
 study(32,'At the room junction','Distinguish the next stop from the final destination.',
 'A junction reads the destination room.|A different room selects another corridor.|A detour changes the next stop.|The destination stays on the message.',
 [ctl('Final room','Art','Study','Music'),ctl('Map','Ordinary','Detour','Revised')],
 'The map supplies one next stop for each room. A junction sends the message to that stop. It does not change the room on the note.',
 'Hold the room fixed while the map changes. Compare the next-stop label and the final label.',
 Q('A map says Art via North. Where does the note go first?','North','Art directly','Both simultaneously','The map names North as the immediate stop.','Look after “via”.'),
 Q('Which label survives a detour?','The final room','The next corridor','The time spent traveling','The destination stays fixed when the route changes.','Compare maps for the same note.'),
 (a,b)=>{
   const rooms=['Art','Study','Music'],stops=['North','West','East'],j=(a+b)%3;
   return scene([['Final',rooms[a]],['Next stop',stops[j]],['Map',b+1]],'Junction map '+(b+1)+' · target '+rooms[a],
     line(145,207,307,207,blue,5)+dot(307,207,13)+text(116,181,'Junction')+seq(3,k=>{const y=146+62*k,c=j===k?gold:dim;return line(307,207,480,y,c,4)+dot(480,y,9,c)+text(560,y+7,stops[k],j===k?gold:white);}),
     rooms[a]+' via '+stops[j]);
 },
 [N('A note goes from Oak to North to Art. How many links?',2,'links','Count the gaps between stops.','Three named stops enclose two links.',3)],
 (a,b,d,i)=>{
   const x=i%2?'North':'West',y=i%2?'West':'North';
   return report('The supplied map sends Art via '+x+' in '+a+' ticks, then '+b+' ticks onward.'+(d?' A revision replaces the first leg with 2 ticks to '+y+'. Onward time is unchanged.':''),
     Q('Which next stop now serves Art?',d?y:x,d?x:y,'Art directly','Read the active first leg.','The endpoint is unchanged.',i),
     N('Final delivery duration?',(d?2:a)+b,'ticks','Add active first and onward legs.','A replaced leg no longer contributes.'),
     ...(d?[N('Ticks saved by the revision?',a-2,'ticks','Only the first leg changes.','Compare original and revised times.')]:[]));
 });
 study(33,'Forward one hop at a time','Account for link time and processing at intermediate stops.',
 'The first link reaches a relay.|A longer path adds relays.|Each relay can take extra processing time.|The final desk does no forwarding.',
 [ctl('Links',2,3,4),ctl('Relay processing (ticks)',1,2,3)],
 'Each link takes 2 ticks. Every intermediate relay waits the selected time before forwarding. Source and destination add no processing.',
 'Compare a path with two links against one with four. Count relay waits separately.',
 Q('Four links imply how many intermediate relays on this path?','Three','Four','Five','The last link ends at the destination.','Exclude both endpoints.'),
 Q('Why is the final desk excluded?','It consumes the message','It forwards twice','It sends no data ever','Processing here means preparing for another link.','Check for an onward hop.'),
 (a,b)=>{
   const n=2+a,r=b+1,total=2*n+r*(n-1);
   return scene([['Links',n],['Relays',n-1],['Travel',2*n+' ticks'],['Processing',r*(n-1)+' ticks'],['Overall',total+' ticks']],r+' ticks per forwarding relay',
     lane(['From',...Array.from({length:n-1},(_,i)=>'Relay '+(i+1)),'To']),2*n+' travel + '+r*(n-1)+' handling = '+total+' ticks');
 },
 [N('Three links of two ticks and two relay waits of one. Total?',8,'ticks','Six ticks in transit plus two at relays.','The destination adds no wait.',9)],
 (a,b,d)=>report(a+' links each take '+b+' ticks. Intermediate stops each add 2 ticks.'+(d?' A shortcut removes one link and one intermediate stop.':''),
   N('Intermediate stops left?',a-(d?2:1),'stops','Count the gaps between successive links.','Exclude endpoints.'),
   N('Total time on the final route?',(a-(d?1:0))*b+2*(a-(d?2:1)),'ticks','Add link and relay times.','Apply the shortcut first if present.')));
 study(34,'Trace a supplied route','Follow a labeled path across a diamond and justify its arrival time.',
 'Start on the upper path.|The lower route uses different links.|A delay changes the second leg only.|Compare complete paths before deciding.',
 [ctl('Supplied via','Hill','Pond','Hill then Pond'),ctl('Extra final delay',0,2,5)],
 'From Start to Hill takes 2 ticks and Start to Pond takes 5. Hill to End takes 6, Pond to End takes 1 and Hill to Pond takes 2. Add the final delay once.',
 'Compare all three supplied routes. Find the one that takes the least time at a common delay.',
 Q('Via Pond only, no extra delay. Travel time?','6 ticks','5 ticks','8 ticks','The two segments take five and one.','Include the final link.'),
 Q('Why might a route with more links finish first?','Its links can be shorter','All links cost the same','A relay deletes time','The sum of segment times determines arrival.','Compare costs as well as counts.'),
 (a,b)=>{
   const t=[0,2,5][b],base=[8,6,5][a],edge=(x,y,u,v,on)=>line(x,y,u,v,on?mint:dim,5);
   return scene([['Route ticks',base],['Final delay',t],['Elapsed',base+t],['Links',a===2?3:2]],'Supplied path in green · extra '+t+' ticks',
     edge(113,208,360,139,a!==1)+edge(113,208,360,276,a===1)+edge(360,139,607,208,a===0)+edge(360,276,607,208,a!==0)+edge(360,139,360,276,a===2)+
     text(77,216,'Start')+text(645,216,'End')+text(360,128,'Hill',white,18)+text(360,298,'Pond',white,18)+text(216,159,2)+text(216,274,5)+text(502,159,6)+text(502,274,1)+text(383,216,2),
     'Arrival after '+(base+t)+' ticks');
 },
 [N('Hill, Pond and End in order with 2 extra ticks. Total?',7,'ticks','Use 2 + 2 + 1 + 2.','Add the delay once.')],
 (a,b,d,i)=>report('The posted route is Start → Hill → '+(d?'Pond → ':'')+'End. Start to Hill takes '+a+' ticks, Hill to End '+b+', Hill to Pond 1 and Pond to End 2.',
   N('Links on the posted route?',d?3:2,'links','Count transitions.','Count arrows, excluding unused links.'),
   N('Elapsed ticks?',a+(d?3:b),'ticks','Follow the listed route exactly.','Do not include an unused edge.'),
   Q('Where is the note immediately after Hill?',d?'Pond':'End',d?'End':'Pond','Start','The posted sequence chooses the next stop.','Look at the arrow after Hill.',i),
   ...(d?[N('Signed time change versus going straight from Hill to End?',3-b,'ticks','Subtract direct time from posted time.','The common first leg cancels.')]:[])));
 // Transport
 study(41,'When pieces arrive out of order','Identify the longest in-order prefix available to the reader.',
 'The stream starts at one.|More pieces arrive after a gap.|An earlier gap blocks more pieces.|When the gap fills, held pieces become readable.',
 [ctl('Highest piece seen',4,6,8),ctl('Gap','Missing 3','Missing 2','None')],
 'Each piece from one through the highest is present except the stated gap. Release only the unbroken sequence beginning at one.',
 'Move the missing piece earlier while holding the total received fixed. Compare readable and held counts.',
 Q('Pieces 1, 3 and 4 arrive. How many can a sequential reader use?','One','Three','Four','Piece two is needed before three and four.','Stop at the first gap.'),
 Q('Why retain later pieces?','A missing piece can unlock them','They replace missing content','Their numbers change','Later pieces are valid but waiting for their turn.','Look beyond the gap.'),
 (a,b)=>{
   const n=4+2*a,g=[3,2,n+1][b],r=g-1,h=n-r-(g<=n?1:0);
   return scene([['Received',r+h],['Readable',r],['Held',h]],'Green readable · gold waiting · red missing',
     seq(n,j=>{const x=80+(j+.5)*560/n;return dot(x,211,27,j+1<g?mint:j+1===g?red:gold)+text(x,219,j+1,panel,22);}),
     r+' readable   ·   '+h+' held');
 },
 [N('Through piece 6, only 3 is missing. How many are held?',3,'pieces','Pieces four, five and six wait.','Exclude both the gap and readable prefix.',4)],
 (a,b,d)=>report('Pieces 1 through '+(a+b)+' are present except '+a+'.'+(d?' The missing piece arrives after two later pieces beyond the original range, both consecutive.':''),
   N('Readable count before any late arrivals?',a-1,'pieces','The gap stops release immediately before it.','Do not count the absent piece.'),
   N(d?'Readable count after all late arrivals?':'Held count before the gap fills?',d?a+b+2:b,'pieces','Count the unbroken prefix again after any stated arrivals.','Separate received from released pieces.')));
 study(42,'A receipt goes missing','Distinguish message loss, lost receipts and duplicate delivery.',
 'A receipt ends an attempt.|A missing note triggers a retry.|A lost receipt can repeat a delivered note.|A stable label lets the reader discard duplicates.',
 [ctl('First attempt','Confirmed','Note lost','Receipt lost'),ctl('Retry policy','One retry','No retry','Retry with new label')],
 'A missing receipt triggers the chosen policy. A retry always arrives and gets a receipt. The reader keeps one copy per label.',
 'Compare note loss with receipt loss. Check which retry policy can create two accepted copies.',
 Q('A receipt is lost. Was the note necessarily lost?','No','Yes','It could never have been sent','The note may have arrived before its receipt vanished.','Separate the two directions.'),
 Q('Why reuse a label on retry?','To identify repeated content','To make travel faster','To prevent any loss','A repeated identifier lets the reader reject a second copy.','Check what the reader remembers.'),
 (a,b)=>{
   const again=a>0&&b!==1,received=Number(a!==1)+Number(again),count=b===2?received:Math.min(1,received),ok=a===0||again;
   return scene([['First event',['Confirmed','Note lost','Receipt lost'][a]],['Policy',['Same label','No retry','New label'][b]],['Arrivals',received],['Accepted',count],['Confirmed',ok?'Yes':'No']],'Receipt policy · '+['same label','no retry','new label'][b],
     triple(['Attempts',1+Number(again)],['Arrivals',received,blue],['Accepted',count,count===1?mint:red]),ok?'Receipt received':'Sender lacks a receipt');
 },
 [N('First note arrives, receipt lost, same-label retry arrives. Accepted copies?',1,'copy','Two arrivals share one label.','Count distinct labels.',2)],
 (a,b,d)=>report('Send '+(a+b)+' distinct notes. Exactly '+b+' receipts vanish after delivery. Each affected note is sent once more and arrives.'+(d?' Each retry receives a fresh label.':' Labels remain unchanged.')+' Keep one per label.',
   N('Total note arrivals?',a+2*b,'notes','Every lost receipt causes an additional arrival.','Count first arrivals too.'),
   N('Copies kept?',d?a+2*b:a+b,'copies','The reader keeps one per distinct label.','Check whether labels changed.')));
 study(43,'Make space before sending','Use a receiver window to bound additional pieces in flight.',
 'A receiver offers a limited window.|A wider window frees room.|Outstanding pieces consume the window.|A full window pauses new sends.',
 [ctl('Window (pieces)',4,6,8),ctl('Outstanding',1,3,8)],
 'New allowance is max(0, window minus outstanding). A window may shrink below work already sent. Outstanding work stays in flight.',
 'Shrink the window below the outstanding count. Observe what happens to new sends.',
 Q('Window six, three outstanding. New allowance?','Three','Six','Nine','Outstanding pieces use three places.','Subtract occupied places.'),
 Q('What does a zero allowance imply?','Pause new sends','Erase old pieces','The link is broken','The receiver has no extra room at present.','Separate flow control from loss.'),
 (a,b)=>{
   const n=4+2*a,x=[1,3,8][b],k=Math.max(0,n-x);
   return scene([['Window',n],['Outstanding',x],['New allowance',k]],'Window '+n+' · '+x+' outstanding',
     strip(n,Math.min(n,x),208,blue)+text(360,275,x>n?(x-n)+' above the new window':'Blue places already occupied',x>n?red:blue,19),k+' more may be sent');
 },
 [N('Window 4, outstanding 8 after a shrink. New allowance?',0,'pieces','A negative difference gives no new places.','Clamp below at zero.',4)],
 (a,b,d)=>report('The receiver window is '+(a+b)+' pieces with '+b+' outstanding.'+(d?' Two are confirmed and the window shrinks by 3.':''),
   N('New sends allowed now?',a-(d?1:0),'pieces','Subtract remaining outstanding from the current window.','Apply confirmations and window changes separately.'),
   ...(d?[N('Remaining outstanding before those new sends?',b-2,'pieces','Only confirmations reduce outstanding work.','A smaller window does not cancel sends.')]:[])));
 study(44,'Reassemble the delayed sketch','Reconstruct a stream from numbered arrivals and a late pair.',
 'Pieces one and two arrive on time.|A later piece changes the order.|Piece two can arrive after the final piece.|Completion waits for the last missing piece.',
 [ctl('Piece 4 arrives at',4,6,8),ctl('Piece 2 arrives at',2,5,9)],
 'Pieces 1 and 3 arrive at ticks 1 and 3. The stream contains exactly four pieces. Release in increasing order as soon as a contiguous prefix is ready.',
 'Compare arrival order with release order. Find a case where three pieces release together.',
 Q('Can the fourth arrival be piece two?','Yes','No, it must be four','Only if three is discarded','Delivery order can differ from sequence order.','Trace times rather than labels.'),
 Q('Which time determines completion?','Latest required arrival','Average arrival','Time of piece four alone','No required piece may be missing.','Find the maximum time.'),
 (a,b)=>{
   const f=4+2*a,s=[2,5,9][b],times=[1,s,3,f],order=[0,1,2,3].sort((x,y)=>times[x]-times[y]),end=Math.max(f,s);
   return scene([['Arrival order',order.map(j=>j+1).join(' → ')],['Release of 3',Math.max(s,3)],['All readable',end]],'Arrivals by clock time',
     line(86,214,635,214,dim,4)+times.map((t,j)=>dot(86+60*t,214,20,j===1?gold:mint)+text(86+60*t,221,j+1,panel,19)+text(86+60*t,267,'t'+t,blue,18)).join(''),
     'Release 1 → 2 → 3 → 4   ·   done at '+end);
 },
 [N('Piece 4 at tick 6, piece 2 at tick 9. When is the sketch complete?',9,'ticks','Piece two is last at nine.','Check all four arrival times.',6)],
 (a,b,d,i)=>{
   const x=i%2?a:a+b,y=i%2?a+b:a;
   return report('Four pieces arrive at ticks 1, '+x+', 3 and '+y+' in piece-number order.'+(d?' A display step takes 2 ticks after assembly.':''),
     N('Release tick for piece 3?',Math.max(3,x),'ticks','All first three must be present.','Find the last arrival among pieces one to three.'),
     N('Tick when all four can be read on screen?',a+b+(d?2:0),'ticks','Use the latest arrival and any display delay.','Include all required pieces.'),
     Q('Which piece arrived last?',x>y?'Piece 2':'Piece 4',x>y?'Piece 4':'Piece 2','Piece 1','Compare the listed arrival ticks.','Sequence number differs from arrival time.',i),
     ...(d?[N('Wait from piece 4 arriving to complete assembly?',Math.max(0,x-y),'ticks','Subtract piece four’s time from the last arrival.','Exclude display time from assembly wait.')]:[]));
 });

 // Applications
 study(51,'Find the class library','Use a supplied directory to resolve a name before delivery.',
 'Look up the class name.|Choose another name from the directory.|The same name moves to a new room.|Use the matching edition of the directory.',
 [ctl('Service','Books','Maps','Art'),ctl('Directory edition',1,2,3)],
 'Each service name maps to a classroom number. The directory returns a label only. A separate request retrieves the content.',
 'Follow Books across editions. Record the room number and distinguish it from the requested content.',
 Q('What comes back from a name lookup?','A room label','A complete book','A delivery receipt','The directory tells the reader where to ask.','Separate a label from its content.'),
 Q('Why keep a stable service name?','The room can change','It stops all delays','It guarantees a reply','A directory can update the mapping when a service moves.','Compare different editions.'),
 (a,b)=>{
   const names=['Books','Maps','Art'],rooms=[[7,4,9],[5,9,4],[9,7,5]][b];
   return scene([['Selected',names[a]],['Edition',b+1],['Current room',rooms[a]]],'Directory edition '+(b+1),
     seq(3,j=>card(146+214*j,210,names[j],'Room '+rooms[j],a===j?gold:blue)),names[a]+' → room '+rooms[a]);
 },
 [N('Which room serves Books in edition 2?',5,'room','The second directory assigns Books to room 5.','Read edition two.',7)],
 (a,b,d)=>report('Maps moves from room '+a+' to room '+(a+b)+'. Lookup takes 2 ticks and content delivery takes '+b+' more.'+(d?' Before lookup, a revision moves Maps back to its first room.':''),
   N('Room selected by the current entry?',d?a:a+b,'room','Use the last published mapping.','Trace moves in order.'),
   N('Total ticks to receive the content?',b+2,'ticks','Lookup precedes delivery.','Separate room numbers from durations.')));
 study(52,'A request and its reply','Distinguish one-way travel from a complete response time.',
 'A request travels to the library.|Longer travel affects both directions.|The library needs time to prepare a reply.|The response clock includes the return.',
 [ctl('One-way travel (ms)',2,5,8),ctl('Preparation (ms)',1,3,6)],
 'Request and reply travel the same route here. Preparation begins on arrival. Ignore transmission time for these tiny notes.',
 'Change one-way travel by 3 ms. Compare its effect with adding 3 ms to preparation.',
 Q('Travel 5 ms each way with 3 ms preparation. Response?', '13 ms','8 ms','10 ms','Five out, three at the library and five back.','Include both directions.'),
 Q('Why does preparation count once?','The library prepares one reply','It occurs on each link','The reader already has a copy','The response is prepared between the two journeys.','Trace where work happens.'),
 (a,b)=>{
   const t=2+3*a,p=[1,3,6][b];
   return scene([['Request',ms(t)],['Prepare',ms(p)],['Reply',ms(t)],['Response',ms(2*t+p)]],'A single request and reply',triple(['Outbound',ms(t),blue],['Prepare',ms(p),gold],['Return',ms(t)]),'Reply arrives at '+ms(2*t+p));
 },
 [N('2 ms each way and 6 ms preparation. Response?',10,'ms','Two plus six plus two.','Travel occurs twice.',8)],
 (a,b,d)=>report('Request travel '+ms(a)+', preparation '+ms(b)+' and reply travel '+ms(d?a+3:a)+'.'+(d?' Two requests run sequentially.':''),
   N('One response time?',2*a+b+(d?3:0),'ms','Add the two actual travel times and preparation.','Return travel can differ from outbound.'),
   ...(d?[N('Time for both responses?',2*(2*a+b+3),'ms','The second begins after the first response.','No overlap is allowed.')]:[])));
 study(53,'A copy near the reader','Compare a fresh cache hit with a new retrieval.',
 'A fresh copy is near the reader.|An older copy can expire.|A longer lifetime can keep it usable.|At the expiry boundary the model fetches again.',
 [ctl('Copy age (ticks)',1,4,8),ctl('Lifetime (ticks)',3,5,8)],
 'Use a local copy only when age is strictly below lifetime. A hit takes 1 tick. A new retrieval takes 7 ticks total.',
 'Set age equal to lifetime. Compare response times immediately below and at expiry.',
 Q('Age equals lifetime. Which action?','Retrieve again','Use the copy','Wait forever','Freshness requires strictly smaller age.','Check the equality rule.'),
 Q('Why can local access be quicker?','It avoids the longer delivery','It changes the file size','It guarantees current content','The local copy skips the remote trip.','Compare model costs.'),
 (a,b)=>{
   const age=[1,4,8][a],life=[3,5,8][b],hit=age<life;
   return scene([['Age',age],['Lifetime',life],['Source',hit?'Local':'Retrieve'],['Duration',hit?1:7]],'Cache lifetime in ticks',
     line(80,213,640,213,dim,6)+line(80,213,80+70*life,213,mint,7)+line(80+70*life,177,80+70*life,249,gold,4)+dot(80+70*age,213,14,hit?blue:red)+
     text(80+70*life,159,'Expiry '+life,gold,18)+text(80+70*age,281,'Age '+age,white,19),hit?'Local copy · 1 tick':'New retrieval · 7 ticks');
 },
 [N('One fresh hit compared with a 7 tick retrieval. Ticks saved?',6,'ticks','Seven minus one gives six.','Compare the two durations.',7)],
 (a,b,d,i)=>{
   const age=i%2?a:a+b;
   return report('Copy age '+age+' ticks, lifetime '+(a+b)+' ticks. Local access takes 1 tick. Retrieval takes '+(b+3)+' ticks. Retrieve at expiry.'+(d?' Delay the decision by 1 tick.':''),
     N('Age at decision?',age+Number(d),'ticks','Add any waiting time before lookup.','Use the decision clock.'),
     N('Access duration after the decision?',age+Number(d)<a+b?1:b+3,'ticks','A hit requires age below lifetime.','Check for exact expiry.'),
     ...(d?[N('Total elapsed including the delay?',age+1<a+b?2:b+4,'ticks','Include the one-tick wait.','Separate waiting from access.')]:[]));
 });
 study(54,'Why is the poster out of date?','Explain why a valid local copy can differ from the current edition.',
 'The class stores edition one at tick zero.|The author publishes edition two.|A shorter lifetime forces a new retrieval.|A later visit sees the newer edition.',
 [ctl('Visit tick',1,5,9),ctl('Copy lifetime',8,4,6)],
 'The author publishes edition 2 at tick 3. The local copy from tick 0 stays usable until its age reaches its lifetime. Each trial starts with the same original copy.',
 'Find a visit when the copy is usable but stale. Compare with a shorter lifetime.',
 Q('Visit at tick 5 with lifetime 8. Which edition appears?','Edition 1','Edition 2','Neither','The local copy has not expired.','The update does not notify the local copy.'),
 Q('How can a usable copy be stale?','The author updated during its lifetime','The visit preceded storage','The old copy was never stored','Lifetime controls reuse without checking the author’s current edition.','Separate update time from expiry.'),
 (a,b)=>{
   const v=[1,5,9][a],h=[8,4,6][b],now=v>=3?2:1,seen=v<h?1:now;
   return scene([['Visit',v],['Expiry',h],['Author edition',now],['Displayed',seen],['Stale',now===seen?'No':'Yes']],'Local storage at tick 0 · update at tick 3',
     triple(['Author','Edition '+now],['Local expiry','Tick '+h,blue],['Reader','Edition '+seen,seen===now?mint:red]),v<h?'Local reuse at tick '+v:'Retrieved at tick '+v);
 },
 [N('Author updates at 3, expiry at 8. Length of the stale interval?',5,'ticks','Subtract update time from expiry.','Reuse ends exactly at eight.',8)],
 (a,b,d,i)=>{
   const h=a+b,v=i%2?h:a+1;
   return report('Stored edition 1 at tick 0. Update to edition 2 at tick '+a+'. Expiry at tick '+h+'. First revisit at tick '+v+'. Retrieve at expiry.'+(d?' A revision makes the expiry one tick after the update. Compare both rules.':''),
     N('Under the original rule, ticks from update to expiry?',b,'ticks','Subtract the update time from expiry.','Measure the potential stale interval.'),
     N('Displayed edition under the original rule?',v<h?1:2,'edition','Reuse ends when visit reaches expiry.','Check the visit against the original expiry.'),
     Q('Which observation explains the result?',v<h?'The local copy was reused':'The visit triggered retrieval',v<h?'The visit triggered retrieval':'The local copy was reused','No update occurred','Check the freshness rule at the visit tick.','Compare the two times.',i),
     ...(d?[N('Ticks removed from the potential stale interval?',b-1,'ticks','A one-tick interval remains.','Compare the original interval with the revised one.')]:[]));
 });
 // Service quality
 study(61,'Fast but late','Separate transmission time from fixed propagation delay.',
 'Send one megabit at ten megabits per second.|Sending takes a hundred milliseconds.|Ten times the rate cuts that to ten milliseconds.|The travel delay stays the same.',
 [ctl('Rate (Mb/s)',10,100,50),ctl('Propagation (ms)',200,300,400)],
 'No queue. For a one-way message, divide megabits by Mb/s to get seconds. Multiply by 1000 for ms and add propagation. This model ignores other delays.',
 'Compare 10 and 100 Mb/s at 200 ms propagation. Test the claim that arrival is ten times faster.',
 Q('One megabit at 100 Mb/s with 200 ms travel. Arrival?','210 ms','10 ms','20 ms','Sending takes ten milliseconds, then add two hundred.','Keep the travel term.'),
 Q('Why does tenfold capacity save less than tenfold time?','Only transmission scales','Propagation also falls tenfold','Message size grows','The 200 ms fixed delay remains.','Compare the durations separately.'),
 (a,b)=>{
   const r=[10,100,50][a],p=200+100*b,t=1000/r;
   return scene([['Message','1 Mb'],['Transmission',ms(t)],['Propagation',ms(p)],['Arrival',ms(t+p)]],'One megabit · '+rate(r),
     bars([['Transmit',t,ms(t),mint],['Travel',p,ms(p),blue],['Arrival',p+t,ms(p+t),gold]],500),ms(t)+' + '+ms(p)+' = '+ms(t+p));
 },
 [N('2 Mb at 100 Mb/s with 200 ms propagation. Arrival?',220,'ms','0.02 s equals 20 ms. Add 200.','Convert seconds to ms before adding.',20)],
 (a,b,d)=>report(a+' Mb travel at '+rate(d?50:100)+' with '+ms(100*b)+' propagation.'+(d?' A queue adds 15 ms before sending.':''),
   N('Transmission time alone?',a*(d?20:10),'ms','Divide size by rate and convert seconds to milliseconds.','Do not include the path delay.'),
   N('Total one-way delay?',a*(d?20:10)+100*b+(d?15:0),'ms','Add transmission, propagation and any waiting.','All terms must be in ms.')));
 study(62,'The narrowest link','Predict sustained useful throughput from a bottleneck.',
 'Two links carry the same long stream.|A faster first link can move the bottleneck.|A slower second link limits delivery.|Only the slower rate sets this steady ceiling.',
 [ctl('First link (Mb/s)',4,12,16),ctl('Second link (Mb/s)',8,6,20)],
 'A long fully supplied stream passes both links. Ignore startup, loss and overhead. Sustained throughput cannot exceed the lower link rate.',
 'Increase the faster link alone. Compare the ceiling with an increase to the slower one.',
 Q('A stream crosses 12 then 8 Mb/s. Sustained ceiling?','8 Mb/s','20 Mb/s','12 Mb/s','Every delivered bit must cross both links.','Take the smaller rate.'),
 Q('Why specify a long stream?','Startup delays matter less over time','All trips are instantaneous','Small messages have no size','This steady-state model leaves out startup time.','Distinguish throughput from first arrival.'),
 (a,b)=>{
   const x=[4,12,16][a],y=[8,6,20][b],k=Math.min(x,y);
   return scene([['First',rate(x)],['Second',rate(y)],['Ceiling',rate(k)],['In 3 seconds',3*k+' Mb']],'Long stream · both links required',
     bars([['First',x,rate(x),blue],['Second',y,rate(y),gold],['Ceiling',k,rate(k)]],20),'Bottleneck at the '+(x<y?'first':'second')+' link');
 },
 [N('At 6 Mb/s steady throughput, amount delivered in 3 s?',18,'Mb','Multiply rate by three seconds.','Use time in seconds.',2)],
 (a,b,d,i)=>{
   const x=i%2?a:a+b,y=i%2?a+b:a;
   return report('Two links in sequence carry '+rate(x)+' and '+rate(y)+'. Ignore startup.'+(d?' One quarter of transmitted bits are overhead.':''),
     N('Steady raw rate?',a,'Mb/s','Both links must carry the stream.','Find the bottleneck.'),
     N('Useful megabits in 4 s?',a*(d?3:4),'Mb','Multiply by four seconds and keep the useful fraction.','Exclude any overhead once.'),
     ...(d?[N('Overhead megabits in those 4 s?',a,'Mb','One quarter of four seconds of traffic is overhead.','Subtract useful bits from all bits.')]:[]));
 });
 study(63,'A route during an outage','Estimate served time under a scheduled interruption.',
 'One route stops during a repair.|A backup can cover the interruption.|A longer outage changes the single route total.|A shared interruption can disable both routes.',
 [ctl('Design','Single','Independent backup','Shared interruption'),ctl('Primary outage (ticks)',2,4,6)],
 'Observe 10 ticks. The independent backup is available throughout. In the shared design both routes fail during the primary outage. Switching is instant.',
 'Compare availability with and without shared interruption. Count only ticks with at least one usable route.',
 Q('Primary unavailable for 4 of 10 ticks, independent backup always ready. Served ticks?','10','6','14','At least one route is available in each tick.','A tick counts once.'),
 Q('Why may two routes still fail together?','They can share an interruption','Two routes double uptime','Messages cannot switch','The model permits the same outage to affect both.','Check overlap of outage intervals.'),
 (a,b)=>{
   const n=2+2*b,lost=a===1?0:n;
   return scene([['Design',['Single','Independent','Shared'][a]],['Primary lost',n],['Unserved',lost],['Availability',10*(10-lost)+'%']],'Service over ten ticks',
     strip(10,10-n,165,blue)+strip(10,10-lost,253),10*(10-lost)+'% served · blue primary, green combined');
 },
 [N('A shared outage lasts 2 ticks out of 10. Availability percent?',80,'%','Eight served ticks out of ten.','Count available ticks.',20)],
 (a,b,d)=>report('Observe 20 ticks. Primary outage lasts '+(a+b)+' ticks. Backup covers the first '+b+' of those ticks.'+(d?' It also covers the final 2 outage ticks.':'')+' Switching takes no time.',
   N('Ticks with neither route?',a-(d?2:0),'ticks','Remove the covered intervals from the primary outage.','Count only simultaneous route failures.'),
   N('Availability percentage?',5*(20-a+(d?2:0)),'%','Divide served time by twenty and multiply by one hundred.','Each served tick contributes five percent.')));
 study(64,'Keep the class connected','Compare two designs with an outage and a switching delay.',
 'A single path stops during repair.|An alternate path needs time to start.|A longer outage makes the backup more valuable.|Extra coverage can cost more.',
 [ctl('Design','Single','Backup after 1 tick','Instant backup'),ctl('Outage (ticks)',2,5,8)],
 'Observe 10 ticks. A primary delivery takes 2 ms, backup delivery takes 6 ms. Single, delayed and instant plans cost 3, 5 and 8 tokens. One request arrives each tick.',
 'Meet at least 90% availability under a budget of 5 tokens. Compare the worst successful delay with the single route.',
 Q('Five ticks of outage with a one-tick start delay. How many requests fail?','One','Five','Zero','The backup misses the first outage tick.','Count the switch delay once.'),
 Q('Why report worst successful delay separately?','Served requests may be slower','Failed requests take zero time','Cost determines speed','Availability alone does not describe latency.','Compare the backup route’s travel time.'),
 (a,b)=>{
   const n=[2,5,8][b],lost=[n,1,0][a],cost=[3,5,8][a],served=10-lost;
   return scene([['Single served',10-n],['Selected served',served],['Worst successful',ms(a?6:2)],['Cost',cost+' tokens']],'Primary outage of '+n+' ticks',
     bars([['Single',10-n,(10-n)*10+'%',blue],['Selected',served,served*10+'%'],['Cost',cost,cost+' tokens',gold]],10),served>=9&&cost<=5?'Meets both requirements':'Misses coverage or budget');
 },
 [N('Five outage ticks. Delayed backup instead of single. Extra requests served?',4,'requests','Four outage requests are recovered.','Deduct the start delay.',5)],
 (a,b,d,i)=>report('Over 20 ticks a single route loses '+a+' ticks. Plan A costs '+b+' tokens. Plan B adds a backup for 3 extra tokens and misses only '+(d?'2 ticks':'1 tick')+'. The budget is '+(b+3)+' tokens. Require at least 90% served.',
   N('Plan B availability?',d?90:95,'%','Convert served ticks out of twenty to percent.','Each tick is five percent.'),
   N('Extra ticks served by B?',a-(d?2:1),'ticks','Subtract B’s missed ticks from A’s.','Compare the two outage totals.'),
   N('Total cost of B?',b+3,'tokens','Add the upgrade to the base plan.','The upgrade is incremental.'),
   Q('Which plan meets both constraints?','B alone','A alone','Both','A loses more than two ticks. B fits the budget and the minimum coverage.','Check both constraints together.',i)));
 study('PROJECT','Design a classroom fallback','Defend coverage, latency and cost under a routine outage.',
 'Start with a single classroom route.|Add a backup to cover a repair.|Longer repairs shift work to the slower path.|Pay for faster recovery only when needed.',
 [ctl('Design','Single','Delayed backup','Fast backup'),ctl('Repair ticks',2,4,8)],
 'One request per tick for 20 ticks. Primary takes 2 ms. Delayed backup misses one tick, then takes 8 ms. Fast backup misses none and takes 4 ms. Plans cost 4, 7 and 10 tokens.',
 'Find the least expensive plan serving at least 95% with worst successful delay at most 8 ms. Tighten delay to 5 ms and compare.',
 Q('Which plan covers every repair tick?','Fast backup','Delayed backup','Single','The fast route has no switch delay.','Compare missed ticks.'),
 Q('Why include repair length in a report?','It changes the workload on each route','It changes the token prices','All delays disappear','Different outage durations change the number of backup requests.','Record the assumed scenario.'),
 (a,b)=>{
   const n=2**(1+b),lost=[n,1,0][a],p=20-n,k=n-lost,delay=[0,8,4][a],cost=4+3*a,avg=(2*p+delay*k)/(p+k);
   return scene([['Primary successes',p],['Backup successes',k],['Availability',(p+k)*5+'%'],['Mean successful delay',ms(avg)],['Worst successful',ms(a?delay:2)],['Cost',cost+' tokens']],'Twenty requests · '+n+' ticks of repair',
     seq(20,j=>box(75+j*28.5,167,23,58,j<p?mint:j<p+lost?red:blue))+text(360,273,'Green primary · red missed · blue backup',white,20),
     (p+k)*5+'% served   ·   worst '+ms(a?delay:2)+'   ·   '+cost+' tokens');
 },
 [N('Four repair ticks with delayed backup. How many requests reach the backup?',3,'requests','One tick is lost to switching.','Exclude the missed tick.',4),
  N('Delayed plan availability over 20 ticks?',95,'%','Nineteen of twenty requests succeed.','One tick contributes five percentage points.',5)],
 (a,b,d,i)=>{
   const miss=d?2:1,limit=100-5*miss;
   return report('One request per tick over 20 ticks. Primary repair lasts '+a+' ticks. Single costs '+b+' tokens. Backup adds 3 tokens, misses '+miss+' repair ticks and serves the rest. Successful delays are 2 ms primary and '+(d?9:6)+' ms backup. Require '+limit+'% served, a '+(b+3)+' token budget and worst successful delay at most '+(d?8:6)+' ms.',
     Q('What must a proposal compare?','Coverage, successful delay and cost','Cost alone','Primary delay alone','Each requirement can independently rule out a plan.','Read the three limits.',i),
     N('Requests recovered by the backup?',a-miss,'requests','Subtract switch losses from the repair length.','Count only requests during the repair.'),
     N('Availability with backup?',limit,'%','Each missed request removes five percentage points.','Evaluate served ticks out of twenty.'),
     N('If switching loses one additional tick, revised availability?',limit-5,'%','One more miss costs one twentieth of the total.','The observation length stays fixed.'),
     N('Total tokens needed to repeat the backup design?',b+3,'tokens','Record base plus additional cost with the trace.','Include the original plan.'),
     Q('Which conclusion fits the original limits?',d?'Neither plan qualifies':'Only the backup qualifies',d?'Only the backup qualifies':'Neither plan qualifies','Only the single qualifies',d?'Backup delay exceeds the limit. Single loses too many ticks.':'Backup meets all three limits. Single loses too many ticks.','Compare the worst successful delay with the stated bound.',i+1));
 },'dispatch');
})(typeof window==='undefined'?globalThis:window);

