/* Applied Technology · Electronics. All meters, components and signals here
   belong to a bounded numerical simulation. No physical connections. */
(function(w){
 'use strict';
 const {define,ctl,choice,number,report,line,box,text,dot,seq,fmt,mint,gold,blue,red,white}=w.CourseWorkshop;
 const dim='#365371',panel='#142f4a';
 const Q=(ask,key,b,c,why,clue,n=0)=>{
   const q=choice(n,ask,key,b,c,why,clue);
   q.diagnosis={[q.options.indexOf(b)]:clue,[q.options.indexOf(c)]:why};
   return q;
 };
 const N=(ask,n,u,why,hint,miss)=>number(ask,fmt(n),u,why,hint,miss===undefined||fmt(miss)===fmt(n)?{}:{[fmt(miss)]:hint});
 const unit=(x,u)=>fmt(x)+' '+u;
 const V=x=>unit(x,'V'),I=x=>unit(x,'mA'),P=x=>unit(x,'mW'),T=x=>unit(x,'ms'),R=x=>unit(x,'kΩ');
 const scene=(rows,title,picture,caption,y=310)=>({rows,model:{title,picture,caption,y}});
 const lamp=(x,y,label,value,c=mint)=>box(x-83,y-46,166,92,panel,14)+text(x,y-10,label,blue,18)+text(x,y+24,value,c,25);
 const trace=(fn,c,zero=270,h=120)=>seq(80,i=>line(72+7.2*i,zero-h*fn(i/80),72+7.2*(i+1),zero-h*fn((i+1)/80),c,3));
 const axis=(y=270)=>line(72,y,648,y,dim)+line(72,128,72,295,dim);
 const scales=(items,max)=>items.map(([label,v,out,c=mint],i)=>{
   const y=157+58*i;
   return text(50,y+6,label,white,20,'start')+box(220,y-12,300,24,dim)+box(220,y-12,300*v/max,24,c)+text(669,y+7,out,c,21,'end');
 }).join('');
 const row=(a,b,c)=>lamp(136,212,...a)+line(222,212,267,212)+lamp(360,212,...b)+line(448,212,492,212)+lamp(584,212,...c);
 function study(k,title,goal,lines,controls,note,task,prediction,reason,run,guide,make,clip,film){
   const series=[[0,0],[1,0],[1,1],controls.map(c=>c.options.length-1)];
   define('U15-P01',k,{title,goal,lines,controls,note:'Virtual instrument. '+note,task,prediction,reason,run,guide,clip,
     series,
     caseAt:(i,d)=>make(3+i%9+(d?2:0),2+Math.floor(i/9)%6,d,i),
     art:(m,t,a)=>{
       // Only a film shot passes a series entry itself. Live readings are copies.
       if(film&&series.includes(a))m=film(series.indexOf(a),t);
       return text(360,100,m.title,white,23)+m.picture+text(360,351,m.caption,gold,22)+
       line(72,m.y,648,m.y,dim,1)+dot(72+576*t,m.y,4,mint);
     }
   });
 }
 // Signals
 const packets=[1,3,5];
 function transfer(a,b){
   const packet=packets[a],q=packet*[1,-1,0][b];
   return {packet,q,x:6-q,y:6+q};
 }
 const island=(s,n,name)=>box(s,130,230,158,panel,34)+seq(n,i=>dot(s+46+46*(i%4),159+34*Math.floor(i/4),11,gold))+text(s+115,271,name+'   '+n+' nC');
 const islands=(x,y,gate)=>island(48,x,'A')+island(442,y,'B')+text(360,224,gate,mint,54);
 // Each film shot starts from the last balance. Units between the islands
 // belong to neither, so the total always counts them separately.
 function chargeFilm(j,t){
   const [x,y,n,way]=[[6,6,0,0],[6,6,2,1],[4,8,2,-1],[6,6,3,1]][j];
   const s=Math.max(0,Math.min(1,(t-.2)/.5)),moving=n&&s>0&&s<1;
   const a=x-(way>0?s>0:s===1)*way*n,b=y+(way>0?s===1:s>0)*way*n;
   const center=360+way*45*(2*s-1);
   return {title:n?n+' nC moves to '+(way>0?'B':'A'):'Both islands start with 6 nC',y:310,
     picture:islands(a,b,n?way>0?'→':'←':'')+(moving?seq(n,i=>dot(center+26*(i-(n-1)/2),170,11,gold)):''),
     caption:a+' + '+(moving?n+' + ':'')+b+' = 12 nC'};
 }
 study(11,'Charge on the two islands','Account for charge transferred inside a closed pair.',
 'A starts with six positive charge units.|Two more units move to B.|Reverse the gate to send charge back.|A transfer changes both balances together.',
 [ctl('Packet (nC)',...packets),ctl('Direction','A to B','B to A','Round trip')],
 'Both islands start with 6 nanocoulombs (nC). Each gold dot represents one positive nC.',
 'Change the packet, then reverse it. Find the quantity unchanged by a round trip.',
 Q('A sends 3 nC to B. What happens to A?','It loses 3 nC','It gains 3 nC','It stays at 6 nC','The outgoing packet leaves A.','Track the sender before counting the receiver.'),
 Q('Why does the pair keep its total?','Only the internal gate opens','Each island is fixed','The packet disappears','Every outgoing unit arrives at its partner.','A changing balance can belong to a closed pair.'),
 (a,b)=>{
   const {packet,q,x,y}=transfer(a,b);
   return scene([['A',x+' nC'],['B',y+' nC'],['Net into B',q+' nC'],['Pair','12 nC']],'Positive packets · '+packet+' nC per trip',islands(x,y,['→','←','⇄'][b]),x+' + '+y+' = 12 nC');
 },
 [N('A sends 5 nC. What remains on A?',1,'nC','Six less five leaves one.','Subtract the outgoing packet.',11)],
 (a,b,d)=>report('A holds '+(a+b)+' nC and B holds '+b+' nC. A sends '+a+' nC to B.'+(d?' B returns 2 nC.':''),
   N('Final charge on B?',a+b-(d?2:0),'nC','Add receipts and subtract returns.','Include B’s initial charge.',a),
   N('Final charge of the pair?',a+2*b,'nC','Only internal transfers took place.','Add both starting balances.',a+b)),
 undefined,chargeFilm);
 w.PlanetLessons['U15-P01-C01-T01'].instrument=({bar,picks,paint,set})=>{
   bar.innerHTML='<p>Each trial starts at 6 nC per island. Tap the sender or drag a packet across.</p>'+
     picks('a',v=>v+' nC')+picks('b')+'<output></output>';
   const token=(x,y)=>dot(x,y+3,20,'#632f0e')+dot(x,y,19,'url(#charge-gold)')+
     line(x-8,y,x+8,y,'#723914',4)+line(x,y-8,x,y+8,'#723914',4);
   const island=(left,n,name,lit)=>box(left,92,246,228,lit?mint:dim,43)+
     box(left+4,96,238,220,'url(#charge-case)',40)+
     text(left+123,143,name+'   '+n+' nC',white,35)+
     seq(n,i=>token(left+42+i%4*54,183+50*Math.floor(i/4)));
   const arrow=(y,sign)=>line(306,y,414,y,mint,9)+
     [1,-1].map(k=>line(360+sign*54,y,360+sign*26,y+k*24,mint,9)).join('');
   let values,origin,sender;
   // A packet between the contacts belongs to neither island. Always
   // include those dots in the total, even before the release commits.
   function display(hand,miss=false){
     const b=hand?sender:values.b,final=transfer(values.a,b),n=final.packet;
     const x=hand?6-(b?0:n):final.x,y=hand?6-(b?n:0):final.y;
     const from=b?'B':'A',to=b?'A':'B';
     const center=hand?Math.min(600,Math.max(120,Math.round(hand.x*720))):0;
     const heading=hand?
       box(center-26*n-5,15,52*n+10,62,'#663911',29)+seq(n,i=>token(center+52*(i-(n-1)/2),44)):
       text(360,58,n+' nC '+(b===2?'round trip':'packet'),gold,35);
     const total=x+' + '+(hand?n+' + ':'')+y+' = 12 nC';
     const gate=b===2?arrow(176,1)+arrow(241,-1):arrow(205,b?-1:1);
     const message=hand?n+' nC in transit. Drop on '+to+'.':miss?'Trial unchanged. Drag all the way across.':
       b===2?'A sends '+n+' nC. B sends it all back.':from+' sends '+n+' nC to '+to+'.';
     paint('<svg viewBox="0 0 720 405" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650">'+
       '<defs><radialGradient id="charge-gold" cx=".32" cy=".22" r=".8"><stop stop-color="#fff9bd"/><stop offset=".7" stop-color="#ffbd51"/><stop offset="1" stop-color="#d48130"/></radialGradient>'+
       '<linearGradient id="charge-case" x2="0" y2="1"><stop stop-color="#235377"/><stop offset="1" stop-color="#102642"/></linearGradient></defs>'+
       box(0,0,720,405,'#08192e',0)+heading+box(233,148,255,120,panel,20)+gate+
       island(24,x,'A',b===1)+island(450,y,'B',b===0)+text(360,376,total,white,37)+'</svg>',
       'A holds '+x+' nC. B holds '+y+' nC. '+message+' Total 12 nC.',hand?{a:values.a,b}:null);
     const status=bar.querySelector('output');
     if(status.textContent!==message)status.textContent=message;
   }
   const side=p=>p.y<.19||p.y>.84||p.x<0||p.x>1?-1:p.x<.4?0:p.x>.6?1:-1;
   return {axis:'x',
     update(v){values=v;display()},
     start(p){sender=side(p);origin=p;return sender>=0},
     move(p){display(p)},
     end(p){
       if(side(p)===1-sender||side(p)===sender&&Math.hypot(p.x-origin.x,p.y-origin.y)<.045)set('b',sender);
       else display(null,true);
     },
     cancel(){display()}
   };
 };
 study(12,'Counting a current','Use a gate count and elapsed time to infer mean current.',
 'A gate counts passing charge.|More charge crosses in the same time.|A longer count can lower the average.|One millicoulomb per second is one milliampere.',
 [ctl('Charge (mC)',4,8,12),ctl('Window (s)',1,2,4)],
 'Average current equals charge divided by elapsed time. The evenly spaced events show that average.',
 'Double both controls. Compare the number of dots and the rate.',
 Q('Same charge in twice the time. What happens to mean current?','It halves','It doubles','It stays fixed','The same count is spread across two windows.','Time is the divisor.'),
 Q('What distinguishes current from charge?','A time interval','A second gate','A voltage label','One mA means one mC each second.','Check the unit on the clock.'),
 (a,b)=>{
   const q=4*(a+1),s=2**b;
   return scene([['Charge',q+' mC'],['Elapsed',s+' s'],['Mean current',I(q/s)]],q+' mC crossing in '+s+' seconds',
     seq(s+1,j=>line(84+552*j/s,156,84+552*j/s,246,dim)+text(84+552*j/s,278,j+' s',blue,18))+
     seq(q,j=>dot(84+(j+.5)*552/q,201,12,gold)),q+' ÷ '+s+' = '+I(q/s));
 },
 [N('8 mC in 4 seconds gives what current?',2,'mA','Eight divided by four gives two.','Divide by time.',32)],
 (a,b,d)=>report('In '+b+' s, '+a*b+' mC pass a counter.'+(d?' A second interval of the same length carries '+(a+4)*b+' mC.':''),
   N('Mean current over the whole record?',a+(d?2:0),'mA','Divide total charge by total duration.','Count all seconds once.',a*b),
   ...(d?[N('Charge at that mean over 3 s?',3*(a+2),'mC','Rate times duration restores charge.','Use the whole-record rate.')]:[])));
 study(13,'Two tips, one voltage','Read a signed potential difference between labeled points.',
 'Read the red tip first.|Raise the red point by two volts.|Move the reference and watch the difference.|A negative value places red below the reference.',
 [ctl('Red point (V)',2,4,1),ctl('Reference (V)',0,1,3)],
 'Voltage is energy per charge. The display subtracts the blue potential from the red potential.',
 'Set a negative reading, then find a pair of points with equal potential.',
 Q('Red at 1 V, blue at 3 V. Which display?','−2 V','2 V','4 V','Red lies two volts below blue.','Keep the tip order when subtracting.'),
 Q('Raise both points equally. What stays fixed?','The difference','The red level','The blue level','A common shift cancels in the subtraction.','Both tips move together.'),
 (a,b)=>{
   const v=[2,4,1][a],r=[0,1,3][b];
   return scene([['Red',V(v)],['Blue',V(r)],['Red − blue',V(v-r)]],'Potential above a common zero',
     seq(5,i=>line(118,277-i*35,417,277-i*35,dim,2)+text(85,284-i*35,V(i),white,18))+
     dot(190,277-v*35,13,red)+dot(337,277-r*35,13,blue)+lamp(539,212,'Display',V(v-r)),V(v)+' − '+V(r)+' = '+V(v-r));
 },
 [N('Red at 4 V and blue at 1 V. Reading?',3,'V','Four less one is three.','Keep signs.',5)],
 (a,b,d)=>report('The red mark is '+V(b)+' and the blue mark is '+V(b+a)+'.'+(d?' Shift both up 2 V, then exchange the tips.':''),
   N('Final signed reading?',d?a:-a,'V','Subtract the final blue mark from the final red mark.','A common rise cancels. Keep the final tip order.',d?-a:a),
   N('Red potential after the reading?',d?b+a+2:b,'V','The display measures a difference. The point itself has a level.','Trace the final red tip.')));
 study(14,'Instrument sign-off','Label current and voltage readings with units and a reference.',
 'Read the counter in millicoulombs.|Twice as much passes in two seconds.|Select the opposite pair of tips.|Log the current and signed voltage separately.',
 [ctl('Charge in 2 s (mC)',2,4,8),ctl('Meter tips','A minus B','B minus A','A minus zero')],
 'A sits at 4 V and B at 1 V. The charge counter tracks the positive direction independently of the voltmeter.',
 'Make a record with positive current and a negative voltage. Name the reference.',
 Q('Which label belongs on charge per second?','mA for mC/s','mC for mC/s','V for mC/s','The prefix stays milli. A coulomb per second is an ampere.','The clock changes what is being measured.'),
 Q('Why record the blue tip?','It identifies the subtracted point','It fixes the current','It measures charge','Signed potential differences require a reference.','Tip order belongs to the voltage channel.'),
 (a,b)=>{
   const q=2**(a+1),v=[3,-3,4][b],tips=['A − B','B − A','A − 0'][b];
   return scene([['Counter',q+' mC'],['Current',I(q/2)],['Tips',tips],['Voltage',V(v)]],'A = 4 V   ·   B = 1 V',row(['In 2 s',q+' mC'],['Mean',I(q/2)], [tips,V(v),gold]),'Clock channel     /     tip channel');
 },
 [N('8 mC in two seconds gives what rate?',4,'mA','Divide charge by two.','Use the two-second clock.'),N('B minus A?',-3,'V','Subtract four from one.','B is lower.',3)],
 (a,b,d,i)=>report('A = '+V(a+b)+', B = '+V(b)+'. The charge count is '+(a+1)*b+' mC in '+b+' seconds. Measure '+(d?'B relative to A.':'A relative to B.'),
   N('Gate current?',a+1,'mA','Charge divided by seconds gives mA.','Read the time base.'),
   N('Signed voltage?',d?-a:a,'V','The reference is subtracted.','Use the point after “relative to” as blue.',d?a:-a),
   Q('Which point goes on the reference label?',d?'A':'B',d?'B':'A','Neither','Keep the point after “relative to” in the log.','Use the subtracted point.',i)));

 // Ideal resistors
 function circuit(v,r,s,parallel=false){
   const lampR=(x,y,n)=>box(x-61,y-22,122,44,panel)+text(x,y+7,R(n),gold,21);
   return line(132,151,132,265)+line(132,265,599,265)+line(599,151,599,265)+line(132,151,599,151)+
     dot(132,212,35,panel)+text(132,220,V(v),mint,21)+
     (parallel?line(246,151,246,211)+line(246,211,517,211)+line(517,151,517,211)+lampR(382,151,r)+lampR(382,211,s)+dot(246,151,7)+dot(517,151,7):
     s?lampR(296,151,r)+lampR(479,151,s):lampR(367,151,r))+
     dot(599,211,26,panel)+text(599,218,'A',blue);
 }
 study(21,'Resistance and the needle','Use an ideal linear resistor to predict current.',
 'The ammeter reads loop current.|Increase voltage at fixed resistance.|Raise resistance and compare the needle.|Volts divided by kilohms give milliamperes.',
 [ctl('Source (V)',2,4,6),ctl('Resistance (kΩ)',1,2,4)],
 'This resistor obeys V = I × R at every setting. The ideal meter has no voltage drop. Gold traces voltage and green traces current over time.',
 'Find two different settings giving 2 mA.',
 Q('Double resistance at fixed voltage. What happens to current?','It halves','It doubles','It vanishes','Current varies inversely with resistance.','Keep source voltage fixed.'),
 Q('Why can two settings give the same current?','They have equal V/R','They have equal V + R','The meter fixes current','Scaling both by the same factor preserves their ratio.','Compare ratios in the two trials.'),
 (a,b)=>{
   const v=2+2*a,r=2**b;
   return scene([['Source',V(v)],['Resistance',R(r)],['Meter',I(v/r)]],'One ideal resistor',circuit(v,r)+line(220,190,511,190,dim,1)+line(220,235,511,235,dim,1)+line(220,190-2*v,511,190-2*v,gold,4)+line(220,235-4*v/r,511,235-4*v/r,mint,4)+text(365,210,V(v)+'  /  '+I(v/r),white,16),V(v)+' ÷ '+R(r)+' = '+I(v/r));
 },
 [N('6 V across 4 kΩ gives what current?',1.5,'mA','Divide six by four.','Use V/R.',24)],
 (a,b,d)=>report('A '+R(b)+' model carries '+I(a)+'.'+(d?' Keep the same voltage and double the resistance.':''),
   N('Source voltage?',a*b,'V','Multiply mA by kΩ.','Use the original pair.'),
   ...(d?[N('New current?',a/2,'mA','At fixed voltage, double R halves current.','Keep the source unchanged.',2*a)]:[])));
 study(22,'One path, two drops','Split one source voltage across a pair of series resistors.',
 'Both blocks share a current.|Add resistance in the first block.|Match the blocks and compare drops.|Both drops add back to the source.',
 [ctl('First (kΩ)',1,2,3),ctl('Second (kΩ)',1,2,5)],
 'One 6 V source drives a single loop. Add resistances before dividing to get current. Each drop is I × R.',
 'Hold the second block fixed. Find how increasing the first changes both drops.',
 Q('Which block gets the larger drop in series?','The larger resistance','The smaller resistance','Always the first','At one current, the larger resistance has a larger drop.','The current is shared.'),
 Q('Why is the current equal throughout?','No branches or charge buildup','Both blocks need equal voltage','The source divides charge in half','What enters each block must leave it in steady state.','Trace the single path.'),
 (a,b)=>{
   const r=a+1,s=[1,2,5][b],i=6/(r+s);
   return scene([['Total resistance',R(r+s)],['Current',I(i)],['First drop',V(i*r)],['Second drop',V(i*s)]],'Series · one continuous loop',circuit(6,r,s),V(i*r)+' + '+V(i*s)+' ≈ 6 V');
 },
 [N('With 1 and 2 kΩ in series across 6 V, what is the second drop?',4,'V','2 mA × 2 kΩ gives 4 V.','Find total resistance first.',3)],
 (a,b,d)=>report('One loop has '+R(b)+' and '+R(a)+' in series. The first drop is '+V(2*b)+'.'+(d?' Add a third '+R(3)+' block at the same current by adjusting the source.':''),
   N('Second drop?',2*a,'V','Use the current from the first drop.','Divide the first drop by its resistance.'),
   N('Required source voltage?',2*(a+b+(d?3:0)),'V','Add every drop in the final loop.','No branch is bypassed.',2*a)));
 study(23,'Two paths, one span','Track branch and total currents across parallel resistors.',
 'A fork feeds two paths.|More resistance reduces the upper current.|The lower path has its own resistance.|The return meter counts both branches.',
 [ctl('Upper (kΩ)',1,2,4),ctl('Lower (kΩ)',2,4,8)],
 'Each path connects across the same 4 V. Divide by each resistance separately, then add currents.',
 'Change only the upper resistance. Check the lower current before reading the sum.',
 Q('Open a second finite path across a fixed source. Total current?','It increases','It halves','It stays fixed','A new path draws extra current.','Each branch still spans the full voltage.'),
 Q('What fixes both voltage drops?','Shared endpoints','Equal resistance','Equal branch currents','Each path connects the very same two points.','Follow the two junctions.'),
 (a,b)=>{
   const r=2**a,s=2**(b+1),x=4/r,y=4/s;
   return scene([['Each drop','4 V'],['Upper',I(x)],['Lower',I(y)],['Return',I(x+y)]],'Parallel · common endpoints',circuit(4,r,s,true),I(x)+' + '+I(y)+' = '+I(x+y));
 },
 [N('Across 4 V, branches of 2 and 4 kΩ give what total?',3,'mA','Add 2 mA to 1 mA.','Compute each path separately.',2)],
 (a,b,d)=>report('Two parallel paths at '+V(2*a)+' use 2 kΩ and 1 kΩ.'+(d?' Add a third path drawing '+I(b)+'.':''),
   N('Current in the 2 kΩ branch?',a,'mA','Divide the common voltage by two.','No source voltage is split.',2*a),
   N('Total current?',3*a+(d?b:0),'mA','Add the separate paths once.','Remember the 1 kΩ path.',a)));
 study(24,'Predict the return meter','Choose a topology and predict what the return meter sees.',
 'Start with two equal blocks in series.|A larger supply increases current.|Route the blocks in parallel.|A change in routing can outweigh resistance.',
 [ctl('Source (V)',2,4,6),ctl('Two blocks','Series 2 kΩ each','Parallel 2 kΩ each','Parallel 4 kΩ each')],
 'Series resistances add. Two identical parallel paths each carry V/R. A reads the combined return.',
 'Predict the change when the two 2 kΩ blocks switch from series to parallel.',
 Q('Two equal resistors move from series to parallel. Current at fixed V?','Four times as large','Twice as large','Half as large','Effective resistance changes from 2R to R/2.','Both the path count and path resistance change.'),
 Q('Why place A after the merge?','To count all returning current','To isolate one path','To measure only voltage','All paths cross the return meter.','Find where the paths reunite.'),
 (a,b)=>{
   const v=2*a+2,r=b===2?4:2,z=b?r/2:r*2;
   return scene([['Layout',b?'Parallel':'Series'],['Equivalent',R(z)],['Return',I(v/z)]],b?'Meter after the merge':'Meter on the single path',circuit(v,r,r,b),V(v)+' ÷ '+R(z)+' = '+I(v/z));
 },
 [N('4 V and two parallel 2 kΩ blocks. Return current?',4,'mA','Two paths of 2 mA return.','Add both branches.',2)],
 (a,b,d,i)=>report('Two equal '+R(b)+' blocks use '+V(a*b)+'. Compare series and parallel.'+(d?' The ideal meter display stops at '+I(a+1)+'.':''),
   N('True series current?',a/2,'mA','Divide by twice one resistance.','One continuous path.'),
   N('True parallel current?',2*a,'mA','Each path carries the full source divided by one resistance.','Add both paths.'),
   ...(d?[N('Parallel current hidden above the display limit?',a-1,'mA','Subtract the limit from the true reading.','Clipping does not change the current.')]:[]),
   Q('Which equivalent resistance is smaller?','Parallel','Series','They are equal','Parallel provides an extra path.','Compare 2R to R/2.',i)));
 // Conservation
 study(31,'A junction ledger','Balance signed currents at a steady junction.',
 'Two paths supply a node.|A larger inlet needs more outflow.|A side exit removes part of that flow.|A negative answer reverses the assumed arrow.',
 [ctl('Inlet (mA)',2,4,6),ctl('Side exit (mA)',1,3,9)],
 'A fixed 1 mA also enters from above. A positive right reading means outflow. No charge accumulates.',
 'Find a side exit that requires current to enter from the right.',
 Q('The exits demand more than the known entries. What must the right path do?','Supply current','Carry more away','Carry none','Inflow must cover every exit.','The assumed arrow can reverse.'),
 Q('What would unequal totals imply?','Changing charge at the node','Equal voltages everywhere','A steady node','Net current changes stored charge.','Count incoming charge over one second.'),
 (a,b)=>{
   const l=2+2*a,s=[1,3,9][b],r=l+1-s;
   return scene([['Total known in',I(l+1)],['Side out',I(s)],['Signed right',I(r)]],'Signed right path · outward is positive',
     line(207,215,513,215)+line(360,159,360,266)+dot(360,215,10)+text(142,222,I(l)+' →')+text(360,149,'1 mA ↓')+text(360,289,'↓ '+I(s),gold)+text(576,222,(r<0?'← ':'→ ')+I(Math.abs(r)),r<0?red:mint),
     l+' + 1 − '+s+' = '+I(r));
 },
 [N('2 and 1 mA enter, 9 mA leaves. Signed right path?',-6,'mA','3 − 9 is −6.','Negative means inward.',6)],
 (a,b,d)=>report(I(b)+' enters. '+I(a+b)+' leaves.'+(d?' Another '+I(2)+' enters.':'')+' X is labeled positive out.',
   N('Signed current X?',(d?2:0)-a,'mA','Subtract known exits from known entries.','Check which way X points.',a),
   ...(d?[N('Charge entering through X over 3 s?',3*(a-2),'mC','Use the magnitude of the incoming current.','Multiply its magnitude by three.')]:[])));
 study(32,'Close the voltage walk','Use a signed sum to infer a missing loop drop.',
 'Walk up from the reference.|A taller rise creates more span.|A first drop uses some of the span.|Return to the same point to close the walk.',
 [ctl('Rise (V)',4,6,8),ctl('First drop (V)',1,3,4)],
 'A walk around this static loop has zero net change. Record rises as positive and drops as negative.',
 'Find the case where the two drops match. Compare the endpoint with zero.',
 Q('A 6 V rise and a 3 V drop leave what change to close?','−3 V','+3 V','−9 V','The endpoint must return to zero.','Distinguish drop size from signed change.'),
 Q('Why must the walk close?','It returns to one potential','All drops are equal','Current is zero','The same node has one potential in this model.','Follow the start and end labels.'),
 (a,b)=>{
   const v=4+2*a,r=[1,3,4][b],levels=[0,v,v-r,0];
   return scene([['Rise',V(v)],['First change',V(-r)],['Last change',V(r-v)],['Net','0 V']],'Loop profile · start and end at A',
     seq(4,j=>{const x=104+j*170,y=262-levels[j]*13;return (j?line(x-170,262-levels[j-1]*13,x,y):'')+dot(x,y,8)+text(x,y-17,V(levels[j]))+text(x,294,'ABCA'[j],blue,18);}),
     '+'+v+' − '+r+' − '+(v-r)+' = 0 V');
 },
 [N('Rise of 8 V, then change of −3 V. Last signed change?',-5,'V','Five volts above zero needs a fall of five.','Return to zero.',5)],
 (a,b,d)=>report('A loop climbs '+V(a+b)+', falls '+V(b)+(d?', then climbs 2 V':'')+' before its last step.',
   N('Signed last step?',-a-(d?2:0),'V','Negate the sum of the previous steps.','Rises add and falls subtract.',a),
   ...(d?[N('Total magnitude of all drops?',a+b+2,'V','Total rises and total falls balance.','Include both falling steps.')]:[])));
 study(33,'Power in, power out','Compare supplied power with the sum absorbed by two loads.',
 'Each branch draws a current.|Raise the common voltage at fixed currents.|The second load draws more.|The supply covers both power demands.',
 [ctl('Voltage (V)',2,3,4),ctl('Load B (mA)',1,2,4)],
 'These ideal current loads hold the selected current. A draws 2 mA. Power in mW equals volts times mA.',
 'Find equal load powers and test whether doubling voltage changes their ratio.',
 Q('At fixed current, double the voltage. Power?','Doubles','Halves','Stays fixed','Power multiplies voltage by current.','Keep current constant here.'),
 Q('Why add both load powers?','Both absorb energy per second','Both have the same current','The source stores all the energy','No other path absorbs or stores energy here.','Include every modeled load.'),
 (a,b)=>{
   const v=2+a,x=v*2,y=v*(2**b);
   return scene([['A',P(x)],['B',P(y)],['Source',P(x+y)]],V(v)+' across both current loads',scales([['A',x,P(x)],['B',y,P(y),blue],['Supply',x+y,P(x+y),gold]],24),P(x)+' + '+P(y)+' = '+P(x+y));
 },
 [N('At 3 V and 2 mA per branch, total load power?',12,'mW','The pair draws 4 mA.','Multiply total current by three.',6)],
 (a,b,d)=>report('At '+V(b)+' two loads draw '+I(a)+' and 2 mA.'+(d?' The same supply also covers a 3 mW indicator.':''),
   N('Power delivered by the supply?',b*(a+2)+(d?3:0),'mW','Sum power at each load.','Keep mA and mW separate.',a*b),
   ...(d?[N('Total energy delivered in 2 s?',2*(b*(a+2)+3),'mJ','Multiply power by duration.','One milliwatt for one second is one millijoule.')]:[])));
 study(34,'Which reading breaks balance?','Locate a conflicting meter using independent power and current checks.',
 'Start with a balanced report.|Change the load and recompute the reports.|A biased meter introduces a discrepancy.|Use the units to locate the conflicting channel.',
 [ctl('Branch B (mA)',1,3,5),ctl('Report','Exact','Return +1 mA','Power +2 mW')],
 'The reference channels are 2 V and branch currents of 1 mA and B. Check the reported return and supply power separately against these.',
 'Introduce each bias. Find which report fails while the other still agrees.',
 Q('A high return report alone proves which conclusion?','One check failed','Charge was destroyed','Power must be wrong too','A report can be biased. Use the references to check power.','Recompute from the trusted branches.'),
 Q('Why avoid using the suspect return to test power?','Its error would carry over','Power has no units','Voltage changes automatically','The branch sum gives an independent current estimate.','Use only trusted channels.'),
 (a,b)=>{
   const i=2+2*a,x=i+(b===1),y=2*i+(b===2?2:0);
   return scene([['Expected return',I(i)],['Reported return',I(x)],['Expected supply',P(2*i)],['Reported supply',P(y)]],'References · 2 V, 1 mA and '+I(i-1),
     row(['Branch sum',I(i)],['Return',I(x),x===i?mint:red],['Supply',P(y),y===2*i?mint:red]),['Both checks agree','Return exceeds sum by 1 mA','Power exceeds model by 2 mW'][b]);
 },
 [N('At 2 V with branches 1 and 5 mA, what power is expected?',12,'mW','2 V times 6 mA gives 12 mW.','Use both trusted currents.')],
 (a,b,d,i)=>{
   const sum=a+b,high=i%2===0,v=d?3:2;
   return report('Trusted readings are '+V(v)+', '+I(a)+' and '+I(b)+'. Reports say return '+I(sum+Number(high))+' and power '+P(v*sum+(high?0:b))+'.',
     N('Expected return?',sum,'mA','Add both branch currents.','Use the references.'),
     N('Expected supply?',sum*v,'mW','Multiply expected return by voltage.','Do not rely on the reported return.'),
     Q('Which report conflicts?',high?'Return':'Power',high?'Power':'Return','Both','Compare each report with its own independent estimate.','Find the nonzero discrepancy.',i),
     ...(d?[N('Magnitude of the discrepancy in that channel’s own unit?',high?1:b,high?'mA':'mW','Take the absolute difference.','Subtract only like units.')]:[]));
 });

 // Time response
 study(41,'A charge reservoir','Predict stored charge from capacitance and voltage.',
 'Opposite plates hold opposite signs.|A larger capacitance stores more per volt.|Raise the voltage to separate more charge.|Count the magnitude on one plate.',
 [ctl('Capacitance (µF)',1,2,3),ctl('Voltage (V)',1,2,4)],
 'Charge magnitude Q in µC equals capacitance in µF times voltage in V. The pair remains neutral.',
 'Match two different sets of plate settings with the same charge magnitude.',
 Q('Double capacitance at fixed voltage. Plate magnitude?','Doubles','Halves','Stays fixed','Each volt now separates twice as much charge.','Use Q = C × V.'),
 Q('Why does total charge stay zero?','Equal opposite plate charges','Neither plate holds charge','Voltage is zero','The plates carry equal magnitudes with opposite signs.','Add signed amounts.'),
 (a,b)=>{
   const c=a+1,v=2**b,q=c*v;
   return scene([['Capacitance',c+' µF'],['Positive plate',q+' µC'],['Negative plate',-q+' µC'],['Net','0 µC']],c+' µF at '+V(v),
     line(275,138,275,284,red,8)+line(445,138,445,284,blue,8)+seq(q,j=>{const dx=31+37*(j%4),y=166+45*Math.floor(j/4);return text(275-dx,y,'+',red,30)+text(445+dx,y,'−',blue,30);}),
     'One plate holds '+q+' µC in magnitude');
 },
 [N('At 2 µF and 4 V, positive plate charge?',8,'µC','Two times four gives eight.','Count one plate.',16)],
 (a,b,d)=>report('A '+a+' µF capacitor starts at '+V(b)+'.'+(d?' The voltage rises by 2 V.':''),
   N('Final positive charge?',a*(b+(d?2:0)),'µC','Multiply by the final voltage.','Read the final potential difference.'),
   ...(d?[N('Additional positive charge?',2*a,'µC','Use only the voltage change.','Subtract the starting charge.')]:[])));
 study(42,'A clock for charging','Infer the time constant of an ideal RC step.',
 'At one time constant the rise is about 63 percent.|Larger resistance slows the rise.|More capacitance also takes longer.|Compare the trace at the same clock time.',
 [ctl('R (kΩ)',1,2,4),ctl('C (µF)',1,2,3)],
 'τ = R × C in ms for kΩ and µF. The fraction reached after time t is 1 − exp(−t/τ). The scale ends at 12 ms.',
 'Double R, then double C. Compare the times to reach about 63 percent.',
 Q('Double R alone. When is 63 percent reached?','Twice as late','Half as late','At the same time','Resistance multiplies the charging time.','Use the product RC.'),
 Q('Does one time constant finish the rise?','No, about 37% remains','Yes, exactly 100%','No, only 1% rises','The remaining fraction is exp(−1).','The curve still has a tail.'),
 (a,b)=>{
   const tau=2**a*(b+1),f=t=>1-Math.exp(-12*t/tau);
   return scene([['Time constant',T(tau)],['At τ','63.2%'],['At 12 ms',unit(100*f(1),'%')]],'Charging from 0 to 12 ms',
     axis()+trace(f,mint)+line(72,194,648,194,dim,1)+dot(72+48*tau,194,9,gold)+text(360,143,'63% crossing in gold',blue,17),'τ = '+T(tau));
 },
 [N('2 kΩ and 3 µF. Time constant?',6,'ms','Multiply two by three.','Use the displayed units.',5)],
 (a,b,d)=>report('A step reaches about 63% at '+T(a*b)+' with '+b+' µF.'+(d?' A new model doubles C at the same R.':''),
   N('Resistance?',a,'kΩ','Divide time by capacitance.','Solve RC = τ for R.'),
   ...(d?[N('Three new time constants?',6*a*b,'ms','Double the time constant, then triple it.','Include the capacitance change.')]:[])));
 study(43,'Ripple through a filter','Compare input ripple with a smoothed output at different frequencies.',
 'Blue is the incoming ripple.|Fast ripple leaves a smaller green peak.|Increasing the cutoff passes more ripple.|Compare amplitudes independently of timing.',
 [ctl('Frequency (Hz)',3,6,12),ctl('Cutoff (Hz)',2,4,8)],
 'This low-pass magnitude model scales a sine by 1/√(1 + (frequency/cutoff)²). The traces align peaks for comparison and omit phase shift.',
 'Double frequency and cutoff together. Find which amplitude ratio stays fixed.',
 Q('At fixed cutoff, raise the frequency. Passed fraction?','Smaller','Larger','Always zero','The ratio in the denominator grows.','Follow the green peaks.'),
 Q('Why can a smaller output still show the same period?','Amplitude and period differ','Frequency is always halved','The filter stops time','This model scales height at the input frequency.','Compare horizontal peak spacing.'),
 (a,b)=>{
   const f=3*2**a,c=2**(b+1),g=1/Math.hypot(1,f/c),s=t=>Math.sin(f*Math.PI*t);
   return scene([['Input',f+' Hz'],['Cutoff',c+' Hz'],['Magnitude ratio',fmt(g)],['Passed',unit(100*g,'%')]],'Blue input · green output · half a second',
     axis(215)+trace(s,blue,215,72)+trace(t=>g*s(t),mint,215,72),'Passed amplitude ≈ '+unit(g*100,'%'));
 },
 [N('A gain of 0.5 acts on a 6 V peak. Output peak?',3,'V','Multiply by the passed fraction.','Gain scales the amplitude.',12)],
 (a,b,d)=>report('A low-pass test at '+b+' Hz uses a '+V(a)+' peak. The measured amplitude ratio is 0.5.'+(d?' A second buffered stage passes one quarter of what it receives.':''),
   N('Final output peak?',a/(d?8:2),'V','Multiply the peak by each successive ratio.','A later stage receives the earlier output.'),
   N('Reduction from the original peak?',a-a/(d?8:2),'V','Subtract final from original.','Report the lost amplitude.')));
 study(44,'Which trace settles first?','Use a common tolerance to compare two step responses.',
 'Both traces approach the same target.|A slower green response reaches the band later.|Tighten the band on both traces.|Compare times under the same rule.',
 [ctl('Green τ (ms)',2,4,6),ctl('Remaining gap','5%','2%','1%')],
 'Blue τ is 3 ms. For a monotone step, time to enter the band is −τ ln(gap fraction). Near 5% this is about 3τ, near 2% about 4τ.',
 'Compare 5% and 2% times. Identify which setting changes the ranking.',
 Q('Tighten the allowed gap. Settling time?','Longer','Shorter','Unchanged','A smaller allowed gap lies farther along the rise.','The curve approaches the target gradually.'),
 Q('Why compare at the same tolerance?','It defines the finish line','It fixes both time constants','It makes both slopes equal','Changing the criterion changes the recorded time.','Keep the threshold common.'),
 (a,b)=>{
   const t=2+2*a,h=[.05,.02,.01][b],k=-Math.log(h),f=tau=>x=>1-Math.exp(-30*x/tau);
   return scene([['Gap limit',unit(100*h,'%')],['Green',T(t*k)],['Blue',T(3*k)],['First',t<3?'Green':'Blue']],'30 ms window · '+unit(h*100,'%')+' band',
     axis()+trace(f(t),mint)+trace(f(3),blue)+line(72,150+120*h,648,150+120*h,gold,2)+[t,3].map((v,j)=>dot(72+19.2*k*v,150+120*h,8,j?blue:mint)).join(''),
     'Green '+T(t*k)+'   ·   Blue '+T(3*k));
 },
 [N('Use 3τ for 5%. If τ is 4 ms, estimate settling time.',12,'ms','Three times four.','Use the given estimate.')],
 (a,b,d,i)=>{
   const k=d?4:3,u=i%2?a+b:a,v=i%2?a:a+b;
   return report('Green τ = '+T(u)+', blue τ = '+T(v)+'. Use exactly '+k+'τ for this comparison.'+(d?' Both have a 2 ms startup delay.':''),
     N('Green time from launch?',k*u+(d?2:0),'ms','Multiply by the common factor and include any startup.','Startup is added once.'),
     N('Time separating the two finishes?',k*b,'ms','Subtract the times. A common delay cancels.','Use the magnitude of the gap.'),
     Q('Which is first?',u<v?'Green':'Blue',u<v?'Blue':'Green','Tie','A smaller time constant finishes sooner under the common rule.','Compare τ values.',i));
 });
 // Device approximations
 study(51,'A one-way threshold','Predict current in a piecewise diode model.',
 'Below threshold the model is off.|Above it, the resistor takes the excess voltage.|Reverse orientation blocks conduction.|Only forward excess drives the resistor.',
 [ctl('Drive (V)',0.5,2,4),ctl('Orientation and drop','Forward 1 V','Reverse 1 V','Forward 0.5 V')],
 'Toy diode with fixed forward drop, zero reverse current and a 1 kΩ series resistor. It omits gradual turn-on and breakdown.',
 'Compare equal drive in both orientations. Find a forward setting exactly at threshold.',
 Q('Forward drive equals the drop. Current?','Zero','One mA','Unbounded','No voltage remains across the resistor.','Subtract the drop before dividing.'),
 Q('Why does reversed drive show no current?','This model blocks reverse flow','The resistor vanished','The source lost voltage','The idealized rule omits reverse leakage.','Check the orientation rule.'),
 (a,b)=>{
   const v=[.5,2,4][a],h=b===2?.5:1,i=b===1?0:Math.max(0,v-h);
   return scene([['Drive',V(v)],['Threshold',V(h)],['Orientation',b===1?'Reverse':'Forward'],['Current',I(i)]],'Fixed drop with 1 kΩ in series',
     row(['Drive',V(v)],['Diode',(b===1?'◀ ':'▶ ')+V(h),i?gold:red],['Current',I(i)]),i?'Conducting · excess '+V(i):'Blocked · no resistor drop');
 },
 [N('4 V forward, 1 V drop and 1 kΩ. Current?',3,'mA','Three volts remain across 1 kΩ.','Subtract first.',4)],
 (a,b,d)=>report('A forward model with 1 V drop and '+R(b)+' sees '+V(1+a*b)+'.'+(d?' Then reverse the model for an equal interval. Reverse current is zero.':''),
   N('Forward current?',a,'mA','Divide the excess drive by resistance.','Remove the fixed drop.'),
   ...(d?[N('Mean current over both intervals?',a/2,'mA','The second interval contributes zero.','Average equal durations.',a)]:[])));
 study(52,'Control and current ceiling','Distinguish transistor gain from the limit imposed by a load.',
 'The input steers a larger current.|A larger input requests more.|The load can cap that request.|A plateau hides further input changes.',
 [ctl('Drive (mA)',0.1,0.3,0.5),ctl('Load limit (mA)',4,2,3)],
 'This simplified transistor requests ten times the control current. The load supplies at most the selected limit.',
 'Find two drives with the same output and different requests.',
 Q('A request of 5 mA meets a 3 mA limit. Output?','3 mA','5 mA','8 mA','The smaller value sets the delivered current.','Check the ceiling.'),
 Q('Why can more drive stop helping?','The load is limiting','Gain keeps doubling','Input current becomes negative','Drive cannot raise this model’s output past the load ceiling.','Compare request and limit.'),
 (a,b)=>{
   const req=1+2*a,lim=[4,2,3][b],out=Math.min(req,lim);
   return scene([['Control',I(req/10)],['Request',I(req)],['Limit',I(lim)],['Output',I(out)],['Unserved',I(req-out)]],'Control '+I(req/10)+' · gain 10',
     scales([['Request',req,I(req),blue],['Load cap',lim,I(lim),gold],['Delivered',out,I(out)]],5),out<req?'Limited by load':'Full request delivered');
 },
 [N('Control 0.3 mA, gain 10, limit 2 mA. Unserved current?',1,'mA','The request is 3 mA. One is missing.','Subtract delivered from requested.',3)],
 (a,b,d)=>report('Drive '+I(a/10)+', gain 10, limit '+I(a-1)+'.'+(d?' A replacement raises the limit by '+I(b)+'.':''),
   N('Original delivered current?',a-1,'mA','The request exceeds the original ceiling.','Take the smaller current.',a),
   ...(d?[N('Replacement output?',a,'mA','The request now fits.','A higher ceiling cannot increase the request.',a-1+b)]:[])));
 const clipped=(p,limit,offset=0)=>{const raw=x=>p*Math.sin(4*Math.PI*x)+offset;
   return axis(211)+trace(raw,blue,211,8)+trace(x=>Math.max(-limit,Math.min(limit,raw(x))),mint,211,8)+
   [-1,1].map(s=>line(72,211+s*limit*8,648,211+s*limit*8,gold,1)).join('');};
 study(53,'Gain meets a rail','Predict when requested amplifier output exceeds its operating range.',
 'The blue trace asks for twice the input.|Large peaks flatten at the gold rails.|Wider rails leave room for more signal.|Compare requested and delivered peaks.',
 [ctl('Input peak (V)',1,3,5),ctl('Rail magnitude (V)',4,6,8)],
 'A gain of two acts before a symmetric limit. The green output is confined between the positive and negative rails.',
 'Hold input at 3 V. Find the smallest available rails that pass the whole trace.',
 Q('Gain 2 and a 3 V peak request what peak?','6 V','3 V','1.5 V','Multiply before comparing to rails.','Requested and delivered peaks can differ.'),
 Q('What causes flat tops?','The output reaches a limit','The input stops changing','Time speeds up','The blue request keeps rising past the rail.','Follow the blue trace past the gold line.'),
 (a,b)=>{
   const p=2+4*a,h=4+2*b;
   return scene([['Requested',V(p)],['Allowed','±'+V(h)],['Delivered peak',V(Math.min(h,p))]],'Gain 2 · rails ±'+V(h),clipped(p,h),p>h?'Clipped by '+V(p-h):'Full peak passes');
 },
 [N('Peak input 5 V, gain 2 and rails ±8 V. Peak lost?',2,'V','The request reaches ten.','Subtract the rail from the request.',10)],
 (a,b,d)=>report('A '+V(a)+' input peak meets gain '+b+' and symmetric rails at ±'+V(a*b-2)+'.'+(d?' A second run halves the input.':''),
   N('First delivered peak?',a*b-2,'V','Limit the product to the rail.','Calculate the request first.',a*b),
   ...(d?[N('Second delivered peak?',a*b/2,'V','The smaller request fits.','Compute the new request before limiting.')]:[])));
 study(54,'A trace with one flat edge','Explain asymmetric clipping by comparing both extremes with the rails.',
 'A centered wave fits the range.|An upward shift clips one edge.|Tighter rails can clip both edges.|A downward shift moves the missing peak.',
 [ctl('Center (V)',0,2,-3),ctl('Rail magnitude (V)',5,1,4)],
 'A wave extends 4 V above and below its center. Limit the two endpoints separately, then subtract to get peak-to-peak span.',
 'Make only the lower edge flat. Decide whether reducing amplitude would recover its shape.',
 Q('Center +2 V, extent 4 V, rails ±5 V. Which edge clips?','Upper','Lower','Both','The requested range is −2 to +6 V.','Compare each end to its own rail.'),
 Q('Why is checking span alone insufficient?','The center may shift','The rails always move','Both peaks must clip together','A shifted signal can exceed one rail while its width would fit.','Locate the center as well as the width.'),
 (a,b)=>{
   const o=[0,2,-3][a],h=[5,1,4][b],l=Math.max(-h,o-4),u=Math.min(h,o+4);
   return scene([['Center',V(o)],['Low',V(l)],['High',V(u)],['Span',V(u-l)]],'Center '+V(o)+' · rails ±'+V(h),clipped(4,h,o),'Delivered '+V(l)+' to '+V(u));
 },
 [N('Center +2 V, extent 4 V, rails ±5 V. Delivered span?',7,'V','From −2 V to +5 V is seven.','Clip the upper edge first.',8)],
 (a,b,d,i)=>{
   const o=(i%2?1:-1)*b,h=a+b-1,p=d?a+1:a,l=Math.max(-h,o-p),u=Math.min(h,o+p);
   return report('Center '+V(o)+', extent '+V(p)+' either side, rails ±'+V(h)+'.',
     N('Delivered low?',l,'V','Use the higher of the lower rail and requested low.','Subtract the extent first.'),
     N('Delivered high?',u,'V','Use the lower of the upper rail and requested high.','Add the extent first.'),
     Q('Which edge is cut off?',o>0?'Upper':'Lower',o>0?'Lower':'Upper','Both','The center shifts one extreme past its rail.','Compare the signed extremes.',i),
     ...(d?[N('Maximum centered extent allowed around this same offset?',h-b,'V','The nearer rail sets the available room.','Subtract offset magnitude from rail magnitude.')]:[]));
 });

 // Measurement
 study(61,'Catch a moving peak','Separate sample count from the continuous signal.',
 'A smooth signal passes between ticks.|Faster capture adds observations.|A faster wave can hide between samples.|Equal samples can miss an entire oscillation.',
 [ctl('Samples per second',4,8,12),ctl('Wave (Hz)',1,4,12)],
 'The blue trace spans one second. Gold dots begin at time zero and exclude time one. For this sinusoid, sample faster than twice its frequency to avoid aliasing.',
 'Make every dot land at zero even though the blue trace moves.',
 Q('A sine starts at zero and is sampled once per cycle. Readings?','All zero','All peaks','Alternating peaks','Each sample arrives at the same phase.','Track one full cycle.'),
 Q('Can equal samples prove a flat signal?','No, cycles may be hidden','Yes, if there are four','Yes, if they are zero','The signal between the ticks can vary.','Look between the gold marks.'),
 (a,b)=>{
   const n=4+4*a,f=[1,4,12][b],s=x=>Math.sin(f*2*Math.PI*x),peak=Math.max(...Array.from({length:n},(_,j)=>Math.abs(s(j/n))));
   return scene([['Samples',n],['Wave',f+' Hz'],['Largest sampled magnitude',V(peak)],['True peak','1 V']],n+' samples · '+f+' cycles',
     axis(214)+trace(s,blue,214,69)+seq(n,j=>dot(72+576*j/n,214-69*s(j/n),7,gold)),n>2*f?'Above twice the wave frequency':'Aliasing or missed phase possible');
 },
 [N('8 samples each second for 3 whole seconds. Count?',24,'samples','Eight per second across three seconds.','Exclude the final endpoint.')],
 (a,b,d)=>report('A pure '+a+' Hz wave is captured for '+b+' s at '+(2*a+(d?0:1))+' samples/s. Exclude the ending instant.',
   N('Samples collected?',b*(2*a+(d?0:1)),'samples','Multiply duration by sample rate.','Use the sampling clock.'),
   N('Smallest whole-number rate strictly above twice the frequency?',2*a+1,'samples/s','Go one whole step above twice the wave frequency.','Equality can still miss peaks.',2*a)));
 study(62,'Snap to a display mark','Compute rounding error and its bound for a finite display step.',
 'Blue marks the true input.|Slide it between display marks.|A wider step allows a bigger error.|The nearest mark can lie above or below.',
 [ctl('Input (mV)',3,5,9),ctl('Step (mV)',1,2,4)],
 'Round to the nearest multiple of the step. Halfway values round upward. Signed error is display minus input.',
 'Make one display overshoot, then make one undershoot. Check half the step as a bound.',
 Q('5 mV with a 2 mV step. Display?','6 mV','4 mV','5 mV','The tie rule selects the upper mark.','Halfway rounds upward here.'),
 Q('Why is half a step enough as an error bound?','A nearer mark exists beyond halfway','All readings round downward','True inputs are always ticks','Every input lies within half a step of some mark.','Consider the center of a gap.'),
 (a,b)=>{
   const v=[3,5,9][a],s=2**b,r=Math.round(v/s)*s,x=z=>84+46*z;
   return scene([['Display',r+' mV'],['Signed error',r-v+' mV'],['Bound',s/2+' mV']],'Display grid every '+s+' mV',
     line(84,220,636,220)+seq(12/s+1,j=>line(x(j*s),203,x(j*s),237)+text(x(j*s),266,j*s,white,18))+
     dot(x(v),164,10,blue)+line(x(v),176,x(r),207,gold)+dot(x(r),220,10,gold),'Input '+v+' mV   →   '+r+' mV');
 },
 [N('9 mV input, 4 mV step. Signed error?',-1,'mV','Display 8 minus input 9 gives −1.','Subtract in display-first order.',1)],
 (a,b,d)=>report('The display rounds to the nearest '+(2*b)+' mV, ties upward. Input is '+(a*2*b+(d?b+1:b))+' mV.',
   N('Displayed level?',(a+1)*2*b,'mV','Choose the nearest allowed multiple.','Compare the distances to the two surrounding marks.'),
   N('Signed error?',d?b-1:b,'mV','Subtract the actual input from the display.','Keep the sign.'),
   ...(d?[N('Worst possible absolute error over this grid?',b,'mV','A midpoint is half a step away.','Consider any input, including a tie.')]:[])));
 study(63,'Give a sensor a scale','Use two known standards to infer offset and sensitivity.',
 'The dark reading sets the offset.|Higher sensitivity spreads the marks.|A shifted zero moves both marks.|Subtract the offset before dividing by sensitivity.',
 [ctl('Slope (mV/lx)',1,2,4),ctl('Dark (mV)',0,2,4)],
 'Lux (lx) labels simulated light. The sensor adds a dark offset to slope × light. Compare standards at 0 and 10 lx.',
 'Change only the offset. Compare the difference between the two standard readings.',
 Q('Shift every sensor value up equally. What changes?','Offset','Slope','Known light values','A common shift changes the zero reading.','Subtract the standards to inspect the slope.'),
 Q('Why use two distinct standards?','To estimate slope as well as zero','To erase all uncertainty','To force equal outputs','The output change per unit light needs a known span.','One point alone leaves many possible slopes.'),
 (a,b)=>{
   const k=2**a,z=2*b,h=z+10*k;
   return scene([['Dark',z+' mV'],['10 lx',h+' mV'],['Slope',k+' mV/lx'],['At 5 lx',z+5*k+' mV']],'Two known light standards',
     axis()+line(85,270-3*z,627,270-3*h,mint)+[z,h].map((v,j)=>dot(85+542*j,270-3*v,9,gold)+text(j?586:133,246-3*v,v+' mV')).join('')+
     text(95,297,'0 lx',blue,18)+text(615,297,'10 lx',blue,18),'Rise '+(h-z)+' mV over 10 lx');
 },
 [N('Slope 2 mV/lx, dark 4 mV, reading 14 mV. Light?',5,'lx','Remove four and divide by two.','Correct the offset first.',7)],
 (a,b,d)=>report('Dark gives '+b+' mV. A 10 lx standard gives '+(b+10*a)+' mV. A sample reads '+(b+4*a+(d?2*a:0))+' mV.',
   N('Sensitivity?',a,'mV/lx','Subtract the standards and divide by their light span.','Use the difference over 10 lx.'),
   N('Sample light?',d?6:4,'lx','Subtract dark and divide by sensitivity.','Use the measured slope.'),
   ...(d?[N('New reading at the same light if dark shifts up 3 mV?',b+6*a+3,'mV','A vertical shift adds directly to the reading.','Keep sensitivity fixed.')]:[])));
 study(64,'Smallest defensible change','Use worst-case intervals to test a claimed change.',
 'Each dot has an uncertainty interval.|Separate the reported levels.|A larger bound can make them overlap.|A shared endpoint still allows equality.',
 [ctl('Difference (mV)',1,4,6),ctl('Error bound each (mV)',1,2,3)],
 'The first report is 5 mV. Allow each error to vary independently within its bound. Require strictly disjoint intervals before claiming a change.',
 'Find the case where the intervals just touch. Increase the gap or reduce the errors.',
 Q('Two ±2 mV intervals have centers 4 mV apart. Change guaranteed?','No, they touch','Yes, by 4 mV','Yes, by 2 mV','One value belongs to both intervals.','Move both readings toward each other.'),
 Q('Why include both error bounds?','They can point in opposite directions','One reading is exact','Errors always cancel','The first value could be high while the second is low.','Use the worst allowed pair.'),
 (a,b)=>{
   const gap=[1,4,6][a],e=b+1;
   return scene([['Difference',gap+' mV'],['Combined bound',2*e+' mV'],['Minimum whole mV',2*e+1],['Guaranteed',gap>2*e?'Yes':'No']],'Possible true levels · ±'+e+' mV each',
     [5,5+gap].map((v,j)=>{const x=60+40*v,y=170+j*88;return line(x-e*40,y,x+e*40,y,j?gold:blue,12)+dot(x,y,9,white)+text(x,y-23,(v-e)+' to '+(v+e)+' mV');}).join(''),
     gap>2*e?'Disjoint intervals':gap===2*e?'Shared endpoint':'Overlapping intervals');
 },
 [N('Each report has ±1 mV uncertainty. Smallest guaranteed whole-mV separation?',3,'mV','A gap of two still touches.','Go one whole unit past the combined bound.',2)],
 (a,b,d,i)=>{
   const e=d?a:b,gap=e+b+(i%2?1:0),ok=gap>e+b;
   return report('Reports '+(a+10)+' ± '+e+' mV and '+(a+10+gap)+' ± '+b+' mV have independently bounded errors.',
     N('Smallest whole-mV center separation guaranteeing a change?',e+b+1,'mV','Exceed the sum of both bounds.','A shared endpoint allows no change.',e+b),
     N('Actual center separation?',gap,'mV','Subtract the two central values.','Use the reports before applying the bounds.'),
     Q('Do these intervals force a change?',ok?'Yes':'No',ok?'No':'Yes','Only if both errors vanish','Compare the gap with the combined bound.','Equality allows a common value.',i),
     ...(d?[N('Largest possible true increase?',gap+e+b,'mV','Compare the highest second value with the lowest first.','Move the endpoints apart.')]:[]));
 });
 study('PROJECT','Build a light meter','Defend a calibrated light estimate and flag a saturated reading.',
 'Read the dark and reference marks.|A brighter input lifts the sensor output.|Increase gain and check the ceiling.|A flat response loses information about brightness.',
 [ctl('Known light (lx)',2,6,12),ctl('Sensitivity (mV/lx)',2,4,6)],
 'The virtual meter adds 2 mV in darkness and clips at 30 mV. Below clipping, allow ±1 mV total error with exact calibration. Compare with a 2 lx reference.',
 'Check the 2 lx standard. Raise light until the meter flattens. Compare the range and uncertainty after changing sensitivity.',
 Q('What happens to usable light range when sensitivity rises?','It narrows','It widens','It is unchanged','Less light now reaches the same ceiling.','Compare the headroom in mV.'),
 Q('Can the ceiling identify one exact brightness?','No, brighter inputs share it','Yes, calibration guarantees it','Yes, the meter stops the light','Many inputs collapse to one value.','Look at the flat part of the curve.'),
 (a,b)=>{
   const x=[2,6,12][a],k=2+2*b,raw=2+k*x,y=Math.min(30,raw),sat=raw>=30;
   return scene([['2 lx standard',2+2*k+' mV'],['Meter',y+' mV'],['Estimate',sat?'At ceiling':x+' lx'],['Error bound',sat?'Upper value unknown':unit(1/k,'lx')]],'Dark 2 mV · ceiling 30 mV',
     axis()+line(72,150,648,150,gold,2)+trace(z=>Math.min(30,2+12*z*k)/30,mint)+dot(72+48*x,270-4*y,9,sat?red:white)+
     text(360,297,'Known light from 0 to 12 lx',blue,18),x+' lx  →  '+y+' mV  ·  '+(sat?'saturated':'linear'));
 },
 [N('At sensitivity 4 mV/lx, light 6 lx and dark 2 mV, displayed voltage?',26,'mV','2 + 4 × 6 = 26 mV.','Check the 30 mV cap.'),
  N('What ± bound in lx corresponds to ±1 mV here?',.25,'lx','Divide voltage uncertainty by sensitivity.','Use the slope, excluding offset.')],
 (a,b,d,i)=>{
   const k=d?4:2,x=a+1,limit=b+k*(x+2),u=d?2:1;
   return report('Known dark '+b+' mV. A 5 lx reference reads '+(b+5*k)+' mV. The ceiling is '+limit+' mV. A sample reads '+(b+k*x)+' mV. Calibration is exact. Allow ±'+u+' mV reading error below the ceiling.'+(d?' A second run adds ±1 mV of possible independent drift to that error. Use both bounds for the sample.':''),
     Q('Which objective can these standards support?','Estimate light within the linear range','Recover all values past the ceiling','Promise zero error','The standards characterize a linear span.','The ceiling discards distinctions.',i),
     N('Sensitivity from the standards?',k,'mV/lx','Remove the dark value and divide by five.','Use the rise over the known span.'),
     N('Estimated sample light?',x,'lx','Remove dark and apply the slope.','Convert the corrected sample, not the standard.'),
     N('Worst-case sample error bound?',(u+Number(d))/k,'lx','Add possible mV errors first, then divide by sensitivity.','Allow errors in the same direction.'),
     Q('What permits a repeat?', 'Record standards, gain, ceiling and raw readings','Keep the estimate alone','Keep only clipped readings','Reproduction needs the instrument settings and evidence.','Save the calibration and raw observations.',i+1),
     N('At the ceiling, report a lower limit. At what light does the ideal model first clip?',x+2,'lx','Subtract dark from the ceiling and divide by the slope. Greater inputs share this reading.','Report the start of saturation, with no claim of an upper bound.'));
 },'colorimeter');
})(typeof window==='undefined'?globalThis:window);

