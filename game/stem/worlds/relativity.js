/* Relativity · U02-P05. Finite examples use synthetic data. Every
   demonstration is a deterministic function of the controls and time. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 function Q(i,ask,key,b,c,why,clue){
   const answer=(i+ask.length)%3,options=i%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const work=(scene,...questions)=>({scene,questions});
 const ctrl=(id,label,...options)=>({id,label,options:options.map(String),initial:0});
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const round=x=>Number(x.toFixed(3));
 const T='#80f5df',A='#ffc572',V='#c7a6ff',B='#9bbbdf',W='#f4f8ff',D='#40678a',K='#0a162e';
 const escape=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const xy=p=>p.map(round).join(' ');
 const path=(d,color=T,width=4,fill='none',dash='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const seg=(a,b,c,d,e)=>path('M'+xy(a)+'L'+xy(b),c,d,'none',e);
 const disk=([x,y],r,fill='none',s=D,k=2)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+round(r)+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const pin=(p,c=T)=>disk(p,12,'none',c,1)+disk(p,7,c,K)+disk([p[0]-2,p[1]-2],2,W,'none');
 const diamond=([x,y],c=A)=>path('M'+xy([x-10,y])+'l10 -10 10 10 -10 10Z',K,1,c);
 const label=(x,y,s,c=W,sz=26)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+sz+'" font-weight="650">'+escape(s)+'</text>';
 const info=(x,items)=>items.map(([key,value],i)=>label(x,108+i*119,key,B,23)+label(x,152+i*119,value,i?A:T,31)).join('');
 const device=(title,graphic,reading,rows)=>({title,graphic,reading,rows});
 const frame=[[0,0],[1,0],[1,1],[2,2]];
 function install(code,title,goal,cues,predict,reason,u,v,note,task,visual,guide,transfer,advanced,sequence=frame){
   const id='U02-P05-C0'+String(code)[0]+'-'+(code%10===4?'CAP':'T0'+code%10);
   const controls=[u,v],lines=cues.split('|');
   const pairs=vals=>controls.map(c=>Number.isInteger(vals?.[c.id])&&c.options[vals[c.id]]!==undefined?vals[c.id]:0);
   const trials=sequence.slice(1).map(([a,b])=>({values:{[u.id]:a,[v.id]:b},label:u.label+' · '+u.options[a]+' / '+v.label+' · '+v.options[b]}));
   const base='rel'+code;
   const panel='<defs><radialGradient id="'+base+'" cx="22%" cy="21%" r="92%"><stop stop-color="#203f54"/><stop offset=".65" stop-color="#101832"/><stop offset="1" stop-color="#050e24"/></radialGradient></defs>'+
     path('M0 0H640V360H0Z',K,1,'url(#'+base+')')+
     '<g opacity=".44">'+repeat(29,i=>disk([5+(193*i)%624,60+(137*i)%231],i%5===0?2:1,B,'none'))+'</g>'+
     seg([23,53],[617,53],D,2)+seg([23,303],[617,303],D,2);
   const index=i=>Number.isSafeInteger(i)&&i>=0?i%180:0;
   bank[id]={id,city:id,title,goal,subject:'Relativity',lines,controls,trials,
    prediction:Q(code,...predict),reason:Q(code+1,...reason),guide,
    transfer:i=>transfer(index(i)),advanced:i=>advanced(index(i)),
    experiment(values){
      const [a,b]=pairs(values),d=visual(a,b,1);
      return {rows:d.rows,ready:true,task,note,model:{a,b}};
    },
    draw({mode='intro',values={},time=0,motion=true}={}){
      const intro=mode==='intro',t=Number.isFinite(time)?Math.min(15.999,Math.max(time,0)):0,j=Math.floor(t/4),p=intro&&motion?t%4/4:1;
      const [a,b]=intro?sequence[j]:pairs(values),d=visual(a,b,p);
      return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 640 360" font-family="system-ui,sans-serif">'+
        panel+label(320,37,d.title,W,28)+d.graphic+
        (intro?repeat(4,k=>seg([133+k*96,332],[203+k*96,332],k===j?T:D,6))+pin([133+j*96+70*p,332],W):label(320,340,d.reading,W,26))+'</svg>';
    }};
 }

 const range=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
 const sum=xs=>xs.reduce((a,b)=>a+b,0);
 const yes=x=>x?'Yes':'No';
 const rangeControl=(...args)=>({...ctrl(...args),type:'range'});
 const slab=(x,y,w,h,color=K,s=D)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="'+color+'" stroke="'+s+'" stroke-width="2"/>';
 const oval=(x,y,rx,ry,c,w=4)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';

 const format=x=>Math.abs(x)<1e-10?'0':String(+x.toPrecision(6)).replace('-','−');
 const rows=items=>items.map(([s,n])=>[s,typeof n==='number'?format(n):n]);
 const plot=(f,n,color,width=4,dash='')=>path('M'+xy(f(0))+repeat(n,j=>'L'+xy(f((j+1)/n))),color,width,'none',dash);

 const sign=n=>n>1e-10?'+'+format(n):format(n);
 const transferSign=i=>(i%2?-1:1);
 function arrow(x,y,u,v,c=T,width=5){
   const norm=Math.hypot(u,v);
   if(norm<1)return disk([x,y],6,K,c,3);
   const dx=u/norm,dy=v/norm,h=Math.min(14,norm*.5),a=x+u,b=y+v;
   return seg([x,y],[a-h*dx,b-h*dy],c,width)+path('M'+xy([a,b])+'L'+xy([a-h*dx-h*dy*.55,b-h*dy+h*dx*.55])+'L'+xy([a-h*dx+h*dy*.55,b-h*dy-h*dx*.55])+'Z',c,1,c);
 }

 const time=(ask,n,why,clue)=>N(ask,n,'s',why,clue);
 const length=(ask,n,why,clue)=>N(ask,n,'light-seconds',why,clue);
 const rangeLS=rangeControl('distance','Distance','2 light-seconds','4 light-seconds','6 light-seconds');
 const ls='A light-second is the distance light travels in vacuum in one second. Distances here are in light-seconds and times in seconds, so the numeric speed of light is one. ';
 const segs=(x,y,n)=>repeat(n,j=>seg([x+j*45,y-6],[x+j*45,y+6],B,2));
 function clock(x,y,t,c=T,r=41){
   const a=t*Math.PI/6;
   return disk([x,y],r+6,'none',D,2)+disk([x,y],r,K,c,3)+
     repeat(12,j=>{const at=k=>[x+k*Math.sin(j*Math.PI/6),y-k*Math.cos(j*Math.PI/6)];return seg(at(r-9),at(r-3),j%3===0?W:D,3);})+
     seg([x,y],[x+.64*r*Math.sin(a),y-.64*r*Math.cos(a)],c,4)+pin([x,y],c);
 }
 function beacon(x,y,c=T){
   return path('M'+xy([x-12,y+23])+'l12 -43 12 43Z',c,2,'#234261')+seg([x-18,y+23],[x+18,y+23],c,3)+pin([x,y-20],W)+
     repeat(2,j=>{const r=16+j*9;return path('M'+xy([x-r,y-22])+'q'+r+' '+(-2*r)+' '+(2*r)+' 0',c,2);});
 }
 const burst=(x,y,p,c=A)=>disk([x,y],9+10*p,'none',c,1)+diamond([x,y],c);
 const sig=(x1,y1,x2,y2,p,c=A)=>seg([x1,y1],[x2,y2],c,3,'6 7')+burst(x1+(x2-x1)*p,y1+(y2-y1)*p,p,c);
 const lab='Inertial stations are at rest relative to each other. Their synchronized coordinates share one time origin. ';
 const gamma=b=>1/Math.sqrt(1-b*b);
 const speed=ctrl('speed','Speed','At rest','0.6 c','0.8 c');
 const betas=[0,.6,.8];
 const gammas=[1,1.25,5/3];
 const sym=i=>[i%2?4:3,i%2?3:4,5];
 const delayQ=i=>Q(i,'What makes the arrival a separate event?','The signal travels to a different place.','The observer must be accelerating.','The emitter must stop its clock.','Emission and reception occur at distinct locations linked by light.','Track the flash across the gap.');

 // Events and clocks in one inertial frame. Coordinate offsets are translations.
 install(11,'The origin marker','Separate the location of an event from the coordinate chosen to label it.',
  'One flash marks a single event.|Two crews use different coordinate origins.|Slide the gold origin along the rail.|Which details belong to the event?',
  ['Move the origin right without turning the axis. A fixed flash gets…','a smaller coordinate.','a larger coordinate.','a different physical cause.','Subtract the new origin from the old location.','Check the signed distance from zero.'],
  ['Which record specifies a flash in one spatial dimension?','A frame, position and time','Only a position','Only an arrival time','Events have both spatial and temporal coordinates.','Specify where and when.'],
  ctrl('event','Flash at','3 km','6 km','9 km'),rangeControl('origin','Gold origin','0 km','3 km','6 km'),
  lab+'Both axes point right and use kilometres. Shifting the gold zero to x₀ gives x′ = x − x₀. This is a translation between stationary grids. A moving grid requires a different rule.',
  'Shift the gold zero past a fixed event. Compare both coordinate labels without moving the event.',
  (a,b,p)=>{
    const f=3*a+3,z=3*b,x=77+45*f,k=77+45*z;
    const g=seg([77,130],[527,130],T,4)+segs(77,130,11)+seg([77,228],[527,228],A,4)+segs(77,228,11)+
      label(77,104,'0',T)+label(k,273,'0',A)+seg([x,122],[x,236],V,3,'5 4')+burst(x,179,p,W)+pin([k,228],A);
    return device('One event   ·   two grids',g,'Blue '+f+' km    ·    Gold '+sign(f-z)+' km',rows([['Blue position (km)',f],['Gold origin in blue (km)',z],['Gold position (km)',f-z],['Time in both (s)',2]]));
  },
  [N('Blue reports 3 km. The gold zero is at blue 6 km. Gold position?',-3,'km','The flash is left of the new zero.','Subtract the origin.'),
   Q(1,'Did the event move when the coordinates changed?','No, the grid moved.','Yes, it jumped left.','Yes, it happened twice.','Two labels refer to one occurrence.','Count flashes rather than coordinate pairs.')],
  i=>{
    const x=3+i,k=2*i+1;
    return work('In one frame a flash at '+x+' km occurs at 4 s. A stationary grid shifts its origin to '+k+' km, still pointing right with the same time origin.',
      N('New position?',x-k,'km','Subtract the new zero.','A flash left of zero has a negative coordinate.'),
      Q(i,'Which reading remains 4 s?','Emission time','Position','Distance from the new origin','The time coordinate has not shifted.','Only the spatial origin changed.'));
  },
  i=>{
    const x=i+8,y=2*i+11,z=i%5+2;
    return work('One stationary grid reports events at '+x+' and '+y+' km. A second grid adds '+z+' km to each coordinate.',
      N('Second position minus first on the shifted grid?',y-x,'km','Equal offsets cancel from differences.','Compute both new positions.'),
      Q(i,'Does this prove moving observers also agree on all separations?','No, these grids share their velocity.','Yes, every frame is just a translation.','Only because kilometres were used.','This comparison concerns an origin shift in a single inertial frame.','Identify which transformation was actually tested.'));
  },[[0,0],[1,0],[0,1],[0,2]]);
 install(12,'The messenger delay','Recover a vacuum signal’s flight time and distinguish one-way from round-trip distance.',
  'A beacon sends one brief flash.|The receiver waits for its arrival.|Now let a mirror return the pulse.|How much distance does the clock measure?',
  ['A stationary mirror is two light-seconds away. How long before a pulse returns in vacuum?','Four seconds','Two seconds','One second','The outward and return legs each take two seconds.','Count both legs.'],
  ['Why is the emission time not normally the reception time?','Light needs time to cross the gap.','Light waits for the receiver to move.','The clocks must disagree.','Even synchronized clocks record separate events.','Compare two places.'],
  rangeLS,ctrl('mode','Receiver','Far station','Instant echo','Echo with 2 s pause'),
  ls+lab+'A mirror at the far end returns the signal immediately, or a repeater pauses before replying. The delay includes motion and any wait. Clock hands advance one mark per second.',
  'Compare one-way and echo readings for the same gap. Isolate the repeater pause.',
  (a,b,p)=>{
    const d=2*a+2,wait=b===2?2:0,t=d*(b?2:1)+wait,z=t*p,k=z<d?z:Math.max(0,d-Math.max(0,z-d-wait));
    const g=beacon(63,225)+beacon(63+45*d,225,A)+seg([63,158],[63+45*d,158],B,3,'5 5')+
      burst(63+45*k,158,p)+clock(489,160,z)+label(489,250,'Elapsed',B,24);
    return device(['One way','Direct echo','Delayed echo'][b],g,'Gap '+d+' light-seconds   ·   '+t+' s',rows([['Gap (light-seconds)',d],['Legs',b?2:1],['Wait (s)',wait],['Delay (s)',t]]));
  },
  [time('A gap of four light-seconds and a two-second pause. Total echo delay?',10,'Two trips of four seconds plus the pause.','Sum the travel and the wait.'),
   Q(2,'What if the pause is ignored when inferring distance?','The gap is overestimated.','The gap is underestimated.','The answer stays exact.','Extra time is mistaken for extra travel.','Hold the true gap fixed.')],
  i=>{
    const d=i+4,t=2+i%4;
    return work('A station emits a vacuum pulse at '+t+' s toward a stationary detector '+d+' light-seconds away in the same synchronized frame.',
      time('Reception time?',d+t,'Add propagation time to emission time.','One second per light-second.'),delayQ(i));
  },
  i=>{
    const d=i+5,k=1+i%3;
    return work('An echo takes '+(2*d+k)+' s. A stationary repeater waits '+k+' s before replying. Both legs are through vacuum over the same gap.',
      length('One-way distance?',d,'Subtract the pause and split the travel time equally.','Separate waiting from travel.'),
      Q(i,'Could an unknown pause mimic a longer gap?','Yes, it also increases the delay.','No, only distance matters.','Only if light speeds up.','Total delay combines more than one contribution.','Consider the detector electronics.'));
  });
 install(13,'The midpoint convention','Use a return pulse to synchronize a remote clock under stated assumptions.',
  'A clock records departure and return.|A distant station replies immediately.|Read its timestamp at reflection.|Which time would synchronize both stations?',
  ['A pulse leaves at 2 s and returns at 8 s with instant reflection. Equal leg times place reflection at…','5 s','3 s','6 s','Half the interval is three seconds after departure.','Average the endpoint times.'],
  ['What supports using the midpoint?','Equal travel times and immediate reflection','Equal clock colors','Knowing the return time alone','Delays or unequal paths require separate accounting.','List both path assumptions.'],
  rangeLS,ctrl('offset','Remote clock error','0 s','+2 s','−2 s'),
  'The stations are at rest relative to each other. The remote clock may have an offset. With equal vacuum travel times and immediate reflection, Einstein synchronization assigns the reflection the midpoint of the local send and receive readings. Apply the negative of the measured offset.',
  'Compare the remote stamp to the midpoint. Separate a clock error from a change of range.',
  (a,b,p)=>{
    const d=2*a+2,e=[0,2,-2][b],x=91+56*d;
    const g=clock(91,169,2+2*d*p)+clock(x,169,2+2*d*p+e,A)+label(91,259,'Local',T,23)+label(x,259,'Remote',A,23)+
      sig(91,88,x,88,p<.5?2*p:2-2*p)+label(559,151,'Sent',B,23)+label(559,197,'2 s');
    return device('Clock exchange',g,'Echo '+(2+2*d)+' s   ·   Remote stamp '+(2+d+e)+' s',rows([['Send (s)',2],['Receive (s)',2+2*d],['Midpoint (s)',2+d],['Remote stamp (s)',2+d+e],['Correction (s)',-e]]));
  },
  [time('Sent at 2 s and received at 10 s. Remote stamp 8 s. Signed correction to add there?',-2,'The midpoint is six. The remote clock reads two seconds high.','Subtract the stamp from the midpoint.'),
   Q(1,'What would invalidate a naive midpoint for immediate arrival at the remote station?','A wait before sending the reply','Equal leg times','Identical clock rates','The pause shifts the return reading.','Check for uncounted waiting.')],
  i=>{
    const t=i+4,d=1+i%4;
    return work('An inertial station sends at '+t+' s and receives the immediate reflection at '+(t+2*d)+' s. Assume symmetric paths.',
      time('Assigned reflection time?',t+d,'Average send and return readings.','Halfway means halfway through the interval.'),
      Q(i,'Which clock supplied the two endpoint readings?','The same local clock','Two independent remote clocks','The mirror alone','A local return measurement uses one clock twice.','Track where the pulse begins and ends.'));
  },
  i=>{
    const t=i+3,d=2+i%4,k=i+1;
    return work('Local send '+t+' s and return '+(t+2*d)+' s. A stationary remote clock stamps the instant reflection at '+(t+d+k)+' s. Light times are equal.',
      time('Signed correction to add to the remote clock?',-k,'Subtract the recorded stamp from the assigned midpoint.','A fast reading requires a negative correction.'),
      Q(i,'Does a single exchange establish that the clock rates agree forever?','No, later exchanges can reveal drift.','Yes, one offset establishes equal rates.','Yes, equal paths force equal clock rates.','An offset at one instant cannot measure long-term drift.','Repeat after a known delay.'));
  });
 install(14,'Which flash came first','Reconstruct emission order from arrival times at unequal distances.',
  'Two distant beacons send brief flashes.|One detector records both arrival times.|The paths have different lengths.|Which beacon actually flashed first?',
  ['Can the earlier emission reach a detector later?','Yes, if its path is longer by enough.','No, light speed is invariant.','Only if the detector clock stops.','A larger delay can outweigh the emission head start.','Compare distance and timing together.'],
  ['How do you estimate emission time in this stationary frame?','Subtract flight time from arrival time.','Add flight time to arrival time.','Use only the distance.','Arrival equals emission plus flight time.','Undo propagation.'],
  rangeLS,ctrl('send','B emits at','1 s','2 s','3 s'),
  ls+lab+'A emits at 2 s and is 4 light-seconds away. The gap control changes B only. The diagram uses two paths to a common detector. Compare emissions after correcting for light travel.',
  'Find an equal arrival and a reversal between emission and arrival order.',
  (a,b,p)=>{
    const d=2*a+2,t=1+b,k=9*p;
    let g=slab(528,78,43,198,K,T);
    for(const [y,s,r,c] of [[124,2,4,T],[226,t,d,A]]){
      const x=549-r*65;
      g+=label(x-57,y+8,y===124?'A':'B',c)+beacon(x,y+20,c)+seg([x,y],[549,y],B,2,'5 4');
      if(k>=s)g+=burst(x+65*Math.min(k-s,r),y,p,c);
    }
    return device('Two paths to one detector',g,'Arrival A   6 s   ·   B   '+(t+d)+' s',rows([['A gap (light-seconds)',4],['B gap (light-seconds)',d],['A emits (s)',2],['B emits (s)',t],['A arrives (s)',6],['B arrives (s)',t+d]]));
  },
  [time('A detector sees a flash at 11 s from 6 light-seconds away. Emission time?',5,'Subtract six seconds of travel.','Correct in the detector frame.'),
   Q(1,'Two signals arrive together from different distances. Which was emitted earlier in this frame?','The more distant one','The closer one','They must have been simultaneous.','The longer trip had to start earlier.','Subtract each delay.')],
  i=>{
    const t=i+4,d=3+i%4;
    return work('Stationary beacons A and B are '+d+' and 1 light-seconds from one receiver. Both pulses arrive at '+(t+d)+' s. Use their common synchronized frame and vacuum propagation.',
      time('A emission time?',t,'Subtract A’s travel delay.','Use the longer path for A.'),
      time('B emission time?',t+d-1,'The second pulse travels one light-second.','Use B’s own delay.'),
      Q(i,'Do matching arrivals establish simultaneous emissions?','No, the delays differ.','Yes, both reach one receiver.','Only because light is slow.','Propagation can hide differing emission times.','Compare the corrected times.'));
  },
  i=>{
    const t=i+5,d=i+4;
    return work('A pulse from A travels '+d+' light-seconds and arrives at '+(t+d)+' s. B is 1 light-second away. Its pulse arrives 1 s earlier, at '+(t+d-1)+' s. Use a stationary vacuum model.',
      time('B emission time minus A emission time?',d-2,'Correct each timestamp before subtracting.','Subtract one second for B and its own full distance for A.'),
      Q(i,'Which description fits?','A emitted first but arrived later.','B emitted first and arrived earlier.','They emitted together.','The longer path more than absorbs the head start.','Separate the two orders.'));
  },[[0,0],[1,1],[0,2],[2,0]]);


 // Light clocks. Work in light-seconds and seconds with numeric c=1.
 const dilation='For an inertial moving clock, γ = 1/√(1 − β²) with β = v/c. Station time equals γ times elapsed time on the moving clock between its own ticks. ';
 const invariant='The vacuum light speed is c for each inertial observer using their own rulers and synchronized clocks. ';
 const bctrl=rangeControl('observer','Observer velocity','−0.8 c','−0.6 c','0','+0.6 c','+0.8 c');
 const boosts=[-.8,-.6,0,.6,.8];
 function boost(t,x,b){
   const g=gamma(b);
   return [g*(t-b*x),g*(x-b*t)];
 }
 const betaKey=(i,cue='Which speed measurement uses one frame consistently?')=>Q(i,cue,'Distance and elapsed time in the same frame','Station distance with traveler time','Traveler distance with station time','Speed compares a displacement with the duration in one specified frame.','Check both labels before dividing.');
 install(21,'Chasing a pulse','Measure a light pulse using space and time coordinates from the same frame.',
  'Light leaves the station beside a traveler.|The traveler follows along the track.|Compare the two sets of coordinates.|What speed does each observer measure?',
  ['A traveler follows a light ray at 0.6 c. In the traveler frame, the ray moves at…','c','0.4 c','1.6 c','Vacuum light speed is invariant. Both timing and distances must use the same frame.','Use clocks at rest with the traveler.'],
  ['Why is simply subtracting speeds inadequate for this measurement?','Space and time coordinates both transform.','The pulse changes its source.','Only distance changes between frames.','A station closing rate is different from a speed measured in a moving frame.','Which clocks define the measurement?'],
  bctrl,ctrl('duration','Station interval','2 s','4 s','6 s'),
  ls+invariant+'For a rightward ray from the shared origin, the traveler assigns both the elapsed seconds and light-seconds the station value multiplied by √((1 − β)/(1 + β)). The shared scale factor cancels in the speed.',
  'Follow the same pulse with a receding and an approaching observer. Divide each observer’s distance by their own elapsed time.',
  (a,b,p)=>{
    const v=boosts[a],t=2*b+2,[u,x]=boost(t,t,v),k=26;
    const g=seg([38,130],[365,130],B,2)+seg([38,225],[365,225],B,2)+
      sig(201,130,201+k*t,130,p)+pin([201+k*t*v*p,225],T)+label(201,95,'Light',A,23)+label(201,270,'Observer',T,23)+
      info(496,[['Station time',t+' s'],['Moving time',format(u)+' s']]);
    return device('Station view   ·   '+sign(v)+' c',g,'Measured light speed   1 c',rows([['Observer β',v],['Station interval (s)',t],['Station distance (light-seconds)',t],['Moving interval (s)',u],['Moving distance (light-seconds)',x],['Moving speed of light (c)',x/u]]));
  },
  [time('A station measures 6 s of light travel. Moving coordinates halve both duration and distance. Moving duration?',3,'Six times one half is three.','Apply the shared factor.'),
   Q(1,'What speed follows from 3 light-seconds in 3 seconds?','One c','Half c','Three c','In these units one light-second per second equals c.','Divide distance by time.')],
  i=>{
    const t=i+3,v=2+i%3;
    return work('A lab records a pulse moving '+v*t+' light-seconds in '+v*t+' seconds. A moving observer assigns '+t+' seconds between those same pulse events in vacuum.',
      length('Distance along the ray in the moving frame?',t,'One light-second per observer second gives that distance.','Use the time in the requested frame.'),betaKey(i));
  },
  i=>{
    const t=i+4,k=2+i%3;
    return work('A ray travels '+t+' light-seconds in a station frame and '+t*k+' light-seconds in a second inertial frame. Both records concern the same two light events.',
      time('Second frame duration?',t*k,'Each frame measures c. Use that frame’s own displacement.','Keep distance and time in the same frame.'),
      Q(i,'Would dividing the second distance by the first time test light-speed invariance?','No, that mixes frames.','Yes, clocks are interchangeable.','Yes, if the source is stationary.','Two different coordinate systems enter that ratio.','Choose one frame for the whole calculation.'));
  },[[2,0],[3,0],[1,0],[4,1]]);
 function mirrorTrace(beta,height,p){
   const dt=gamma(beta)*height,dx=beta*dt,s=120/6;
   const g=seg([52,245],[52+dx*s,245-height*s],A,3,'5 6')+
     [0,1].map(k=>{const x=52+dx*s*p,y=245-k*height*s;return slab(x-23,y-6,46,12,'#45647c',B);}).join('')+
     burst(52+p*dx*s,245-p*height*s,p)+arrow(52,277,dx*s,0,T)+info(485,[['Mirror gap',height+' ls'],['Lab time',format(dt)+' s']]);
   return {g,dt,dx};
 }
 install(22,'Between moving mirrors','Use the diagonal path of a light pulse to explain time dilation.',
  'A pulse crosses between two mirrors.|The mirrors slide together through the lab.|Trace the path in each frame.|Which clock records the longer interval?',
  ['A transverse light clock moves sideways. In the lab the pulse follows…','a diagonal path.','a shorter vertical path.','no path at all.','The receiving mirror moves sideways during flight.','Mark the mirror’s new position.'],
  ['Why does a longer light path require more time in the lab?','The pulse speed stays c.','The pulse slows down.','The mirrors move apart vertically.','At fixed speed a greater distance takes longer.','Compare both paths in vacuum.'],
  speed,rangeControl('height','Mirror separation','2 light-seconds','4 light-seconds','6 light-seconds'),
  ls+dilation+'Here ls means light-seconds. The diagram follows one transverse crossing. The lab path is the hypotenuse. Its vertical side is the unchanged mirror gap and the horizontal side is the sideways motion during flight.',
  'Keep the gap fixed and move the mirrors faster. Compare the diagonal distance with the crossing time.',
  (a,b,p)=>{
    const h=2*b+2,{g,dt,dx}=mirrorTrace(betas[a],h,p);
    return device('One crossing   ·   '+betas[a]+' c',g,'Sideways   '+format(dx)+' light-seconds',rows([['β',betas[a]],['Mirror interval (s)',h],['Lab interval (s)',dt],['Sideways (light-seconds)',dx],['Lab path (light-seconds)',dt]]));
  },
  [time('A pulse crosses a gap of 4 light-seconds as the mirrors shift 3 light-seconds sideways. Lab time?',5,'A three-four-five triangle gives the diagonal light path.','Take the square root of the sum of squares.'),
   Q(1,'How does the lab account for this longer duration?','A longer path at the same light speed','A slower pulse in the moving device','A larger transverse gap','Both inertial observers measure c.','Compare path lengths.')],
  i=>{
    const [a,b,c]=sym(i),n=i+2,gap=a*n,shift=b*n,lab=c*n;
    return work('Two mirrors slide sideways together through the lab. Their vertical gap is '+gap+' light-seconds. They move '+shift+' light-seconds sideways in the lab while a light pulse crosses the gap once. In the mirrors’ rest frame the pulse crosses vertically in '+gap+' s.',
      time('Lab crossing duration?',lab,'The lab path is the diagonal of a triangle with sides '+gap+' and '+shift+' light-seconds. Light travels that diagonal in '+lab+' s.','One light-second of travel takes one second.'),
      Q(i,'Why can the lab and mirror frames give different crossing times?','The light paths differ between frames.','The moving mirrors slow the pulse down.','The vertical gap is larger in the lab.','Light travels at c in both frames. The diagonal path in the lab takes '+lab+' s. The vertical path in the mirrors’ frame takes '+gap+' s.','Compare the two paths at the same light speed.'));
  },
  i=>{
    const [a,b,c]=sym(i),n=i+3;
    return work('A transverse light pulse takes '+c*n+' s in the lab. The lab measures horizontal mirror travel of '+a*n+' light-seconds during that crossing.',
      length('Transverse gap?',b*n,'The light path is the hypotenuse. Subtract the squared horizontal displacement before taking the root.','Find the missing leg.'),
      Q(i,'Does reversing the sideways velocity change the lab duration for this gap?','No, only its squared magnitude enters.','Yes, the travel time becomes negative.','Yes, the transverse gap flips sign.','Reflection of the triangle leaves its lengths unchanged.','Reverse only the horizontal axis.'));
  });
 install(23,'The carried clock','Identify proper time by following one clock between two events.',
  'One clock travels past several stations.|Each station records the passing event.|The traveler carries a single clock.|Which reading belongs to that path?',
  ['A clock is present at both events along its path. What does it directly measure?','Its proper time','The distance in every frame','A distant clock’s arrival delay','Proper time is what that clock accumulates between events it visits.','Follow one physical clock.'],
  ['Can one ordinary clock visit two distinct simultaneous events at different positions?','No','Yes, if the clock is fast','Yes, by resetting it','Such events have spacelike separation.','A material clock cannot travel faster than light.'],
  speed,ctrl('lab','Station interval','5 s','10 s','15 s'),
  ls+dilation+'For straight inertial travel the carried clock reads √(Δt² − Δx²) seconds between timelike events. Δt is station time in seconds and Δx the signed displacement in light-seconds.',
  'Use one lab duration at different speeds. Compare clock readings and the spacetime interval.',
  (a,b,p)=>{
    const t=5*(1+b),x=t*betas[a],u=Math.sqrt(t*t-x*x);
    const g=clock(154,160,t*p,T,64)+clock(487,160,u*p,A,64)+label(154,262,'Station',T)+label(487,262,'Traveler',A)+
     arrow(244,160,130*betas[a],0,B);
    return device('Clock paths   ·   '+betas[a]+' c',g,'Station '+t+' s   ·   Carried '+format(u)+' s',rows([['Speed (c)',betas[a]],['Station time (s)',t],['Displacement (light-seconds)',x],['Carried time (s)',u]]));
  },
  [time('Two station clocks record an interval of 10 s across 6 light-seconds. A clock coasts between these events. Its elapsed time?',8,'The difference of squares is sixty-four.','Use the straight timelike path.'),
   Q(0,'Which instrument directly measures this eight-second interval?','The coasting clock','Only the departure clock','Only the arrival clock','The coasting clock visits both events.','Check the endpoints of each path.')],
  i=>{
    const [a,b,c]=sym(i),n=i+2;
    return work('A clock coasts between two events separated by '+c*n+' s and '+a*n+' light-seconds in one station frame.',
      time('Proper time on the clock?',b*n,'Take the square root of station time squared minus displacement squared.','Use matched units.'),
      Q(i,'Why can one material clock visit both events?','Their separation is timelike.','They are simultaneous everywhere.','The clock moves faster than light.','The displacement is smaller than light could cover in the given time.','Compare the two numbers.'));
  },
  i=>{
    const x=i+3,t=2+i%5;
    return work('A traveler coasts for '+x+' s of proper time, turns around briefly, then coasts for another '+t+' s of proper time. Neglect turn duration.',
      time('Total reading increase?',x+t,'Proper time adds along successive parts of one path.','Both durations already belong to the carried clock.'),
      Q(i,'Can one apply a single inertial boost to make this entire path stationary?','No, the traveler reverses velocity.','Yes, any two legs define one rest frame.','Yes, because the turn is brief.','Distinct coasting directions require distinct rest frames.','Inspect the motion on both legs.'));
  });
 install(24,'Trip records','Reconcile synchronized station clocks and a traveler’s own clock over a coasting trip.',
  'Two stations agree on a timetable.|A traveler carries another clock between them.|Compare distance, duration and the onboard reading.|Which records describe the same trip?',
  ['A coasting traveler at nonzero speed reports less elapsed time than the station pair. Is this possible?','Yes','No','Only if the clocks are broken','The traveler measures proper time while synchronized stations measure coordinate time.','Identify the frame of each reading.'],
  ['Which speed can be compared directly with c?','Station distance divided by station time','Station distance divided by onboard time','Any distance divided by any duration','Mixing a distance in one frame with time in another need not give an ordinary speed.','Use matching coordinates.'],
  ctrl('trip','Traveler speed','0.6 c','0.8 c','0.96 c'),ctrl('duration','Station time','25 s','50 s','75 s'),
  ls+dilation+'The stations rest in one inertial frame. The traveler passes each without accelerating. Distance is speed times station duration in that frame. The traveler measures proper time.',
  'Keep station time fixed while changing speed. Compare the station distance and the carried clock.',
  (a,b,p)=>{
    const v=[.6,.8,.96][a],t=25*(1+b),x=v*t,u=t/gamma(v),k=62+4*x;
    const g=beacon(62,225)+beacon(k,225,A)+sig(62,127,k,127,p,V)+info(495,[['Station',t+' s'],['Carried',format(u)+' s']]);
    return device('Coasting   ·   '+v+' c',g,'Station gap   '+format(x)+' light-seconds',rows([['β',v],['Station time (s)',t],['Distance (light-seconds)',x],['Traveler time (s)',u],['Time difference (s)',t-u]]));
  },
  [time('Station time 25 s, speed 0.8 c and γ = 5/3. Onboard time?',15,'Divide station time by gamma.','Which clock travels through both events?'),
   Q(1,'Station gap is 20 light-seconds. Does 20 divided by 15 give the station speed?','No, that mixes frames.','Yes, the traveler exceeds c.','Yes, if the trip is short.','The station duration is twenty-five seconds.','Match distance with time.')],
  i=>{
    const [a,b,c]=sym(i),n=i+2;
    return work('A traveler coasts at constant velocity past two stationary clocks '+a*n+' light-seconds apart. Their synchronized readings differ by '+c*n+' s. A log claims the traveler recorded '+(b*n+1)+' s.',
      time('Predicted traveler time?',b*n,'Compute the square root of time squared minus distance squared.','The stationary clocks define a single frame.'),
      time('Log minus prediction?',1,'Subtract the predicted carried time from the claim.','Keep the signed discrepancy.'),
      Q(i,'Can all exact readings describe that inertial trip?','No, the claimed duration is too long.','Yes, different frames allow any reading.','Yes, only the order matters.','Both frames must preserve the interval.','Compare the stated claim with the invariant.'));
  },
  i=>{
    const [a,b,c]=sym(i),n=i+4;
    return work('A traveler coasts at constant velocity between two stations. The onboard clock advances '+b*n+' s. The stations are at rest relative to each other, '+a*n+' light-seconds apart, with synchronized clocks.',
      time('Station elapsed time?',c*n,'For constant velocity, the station time in seconds is √('+b*n+'² + '+a*n+'²) = '+c*n+'.','Add squared distance to squared proper time.'),
      N('Speed as a fraction of c?',a/c,'fraction of c','Divide the station separation by the station duration.','Use one frame.'),
      Q(i,'Which change would invalidate this simple reconstruction?','A detour with a velocity change','Changing the zero of all station clocks','Relabeling the departure station','Proper time depends on the full path.','The reconstruction assumes straight coasting.'));
  });

 // Minkowski panels use the same metric sign and scale for both frames.
 const invariant2=(t,x)=>Math.abs(t*t-x*x)<1e-10?0:t*t-x*x;
 const kind=s=>s>0?'Timelike':s<0?'Spacelike':'Lightlike';
 const order=t=>Math.abs(t)<1e-10?'Simultaneous':t>0?'A then B':'B then A';
 const coordinates='A is the central dot and B the gold diamond. Time increases up, position right. Dashed diagonals are light rays. The cyan station and violet observer lines show constant-velocity paths through A. Both panels share a scale and use light-seconds (ls) for x and seconds for t. ';
 const transform='For signed β = v/c, positive to the right, t′ = γ(t − βx) and x′ = γ(x − βt), where γ = 1/√(1 − β²). ';
 const metric='We use s² = t² − x² in squared light-seconds. Positive means timelike, zero for distinct events means lightlike, and negative means spacelike. ';
 function cone(cx,t,x,b,other,k,p){
   const at=(u,v)=>[cx+u*k,180-v*k],span=101/k,pt=at(x,t),origin=[cx,180];
   let g=slab(cx-117,69,234,222,'#09172b')+
      path('M'+xy(at(-span,span))+'L'+xy(origin)+'L'+xy(at(span,span))+'Z','none',0,'#193243')+
      path('M'+xy(at(-span,-span))+'L'+xy(origin)+'L'+xy(at(span,-span))+'Z','none',0,'#192743');
   for(const s of [-1,1])g+=seg(at(-span,-s*span),at(span,s*span),B,2,'3 6');
   g+=arrow(cx-109,180,217,0,D,2)+arrow(cx,282,0,-205,D,2)+label(cx+136,188,other?'x′':'x',B,22)+label(cx-139,104,other?'t′':'t',B,22);
   const line=(beta,c,d='')=>seg(at(-beta*span,-span),at(beta*span,span),c,3,d);
   g+=other?line(-b,T)+line(0,V,'8 4'):line(0,T)+line(b,V,'8 4');
   const step=(2*p-1)*span*.91;
   g+=disk(at(other?0:step*b,step),6,V,K,1)+seg(pt,at(0,t),A,2,'3 5')+seg(pt,at(x,0),A,2,'3 5')+pin(origin,W)+diamond(pt);
   return g;
 }
 function minkowski(b,[t,x],p,focus){
   const [u,y]=boost(t,x,b),s=invariant2(t,x),scale=91/Math.max(focus===0?6:1,Math.abs(t),Math.abs(x),Math.abs(y),Math.abs(u));
   const g=cone(160,t,x,b,false,scale,p)+cone(480,u,y,b,true,scale,p);
   const footer=['Gap '+x+' ls   ·   '+order(u),'t′ '+format(u)+' s   ·   x′ '+format(y)+' ls',kind(s)+'   ·   '+sign(s)+' ls²','s²   '+sign(s)+'   ·   s′²   '+sign(invariant2(u,y))+' ls²'][focus];
   return device('Station      /      Observer β '+sign(b),g,footer,rows([['β',b],['Station t (s)',t],['Station x (ls)',x],['Observer t′ (s)',u],['Observer x′ (ls)',y],['Station s² (ls²)',s],['Observer s′² (ls²)',invariant2(u,y)],['Interval',kind(s)],['Observer order',order(u)]]));
 }
 const velocity=rangeControl('boost','Signed observer speed','−0.8 c','−0.6 c','0','+0.6 c','+0.8 c');
 const intervals=ctrl('pair','Station (t, x)','(5 s, 3 ls)','(4 s, 4 ls)','(3 s, 5 ls)');
 const samples=[[5,3],[4,4],[3,5]];
 const unitQ=(i,s)=>Q(i,'Classify the separation.',kind(s),s>0?'Spacelike':'Timelike',s===0?'Spacelike':'Lightlike','The sign of t² − x² separates causal classes.','Compare the magnitudes of the time and space coordinates.');
 const quad=(ask,n,why,clue)=>N(ask,n,'ls²',why,clue);
 const pairSequence=[[2,0],[3,0],[3,1],[4,2]];
 install(31,'Whose present','Distinguish coordinate simultaneity from receiving two flashes together.',
  'Mark two simultaneous events far apart.|The station places them on one line.|Change the velocity of the observer.|Which event gets the earlier timestamp?',
  ['Two separated events are simultaneous in the station frame. Must another inertial frame agree?','No','Yes','Only if both emit light','The time transformation contains a spatial term.','Compare the stations’ positions.'],
  ['What should be compared to test simultaneity in one frame?','Corrected event times on synchronized clocks','Only arrival times at one eye','The colors of the flashes','Equal arrival can conceal unequal travel times.','Remove signal delays first.'],
  velocity,rangeControl('separation','Position of B','2 ls','4 ls','6 ls'),
  coordinates+transform+'Here station times match, so the observer’s time difference reduces to −γβx. The diagrams compare coordinates after correcting for light delays.',
  'Hold the event pair fixed while moving the observer between negative, zero and positive velocity.',
  (a,b,p)=>minkowski(boosts[a],[0,2*b+2],p,0),
  [time('B is 4 ls right of A at the same station time. For β = +0.6 and γ = 1.25, find t′ of B minus A.',-3,'The spatial term contributes minus three seconds.','Start from zero station time difference.'),
   Q(1,'Does a reversed order here reverse a cause and its effect?','No, these events are spacelike.','Yes, every earlier event causes a later one.','Yes, when the observer moves right.','No signal traveling at or below c connects this pair.','Compare the separation with a light path.')],
  i=>{
    const x=4*(i+2),v=.6*transferSign(i);
    return work('B occurs '+x+' ls to the right of A, simultaneously in the lab. Use β = '+sign(v)+' and γ = 1.25.',
      time('Observer time of B minus A?',-1.25*v*x,'With equal station times only the spatial term contributes.','Include the minus before β.'),
      Q(i,'Which event comes first for the moving observer?',v>0?'B':'A',v>0?'A':'B','They tie.','A negative difference puts B first.','Inspect the transformed time sign.'));
  },
  i=>{
    const t=3*(i+2),x=5*(i+2)*transferSign(i);
    return work('A is the origin. B has station coordinates t = '+t+' s and x = '+sign(x)+' ls. Find a frame where the events are simultaneous.',
      N('Required signed β?',t/x,'fraction of c','Set t − βx to zero.','Gamma is finite and positive.'),
      length('Magnitude of their spatial separation in that frame?',4*(i+2),'At zero time difference the squared distance is x² − t².','Use the invariant or transform x.'),
      Q(i,'Why is such a frame possible?','The event pair is spacelike.','All event pairs can be simultaneous.','Time dilation always removes any delay.','The required boost has speed below c.','Compare the coordinate magnitudes.'));
  },[[2,0],[1,0],[2,1],[3,1]]);
 install(32,'The moving grid','Apply a signed Lorentz boost to one event pair and invert it.',
  'The dot anchors both coordinate systems.|Read the diamond against each grid.|Move the observer through the origin.|Can you recover the station coordinates?',
  ['A station event has x = 3 ls and t = 5 s. For a traveler passing the origin at +0.6 c, its x′ is…','zero.','three light-seconds.','negative five light-seconds.','The traveler moves exactly three light-seconds in five seconds.','Place the event on the traveler path.'],
  ['Which change reverses a Lorentz boost?','Reverse the sign of β.','Set gamma to zero.','Negate time alone.','The inverse transformation uses the opposite relative velocity.','Swap which frame observes which.'],
  velocity,intervals,coordinates+transform+'The same transformation with −β takes the observer coordinates back to the station. A positive observer velocity points right.',
  'Find a frame in which the diamond lies on the observer path. Reverse velocity and compare the two coordinates.',
  (a,b,p)=>minkowski(boosts[a],samples[b],p,1),
  [time('For (t, x) = (5 s, 3 ls), β = 0.6 and γ = 1.25, what is t′?',4,'Multiply 5 − 0.6 × 3 by 1.25.','Use the time transformation.'),
   Q(1,'With x′ = 0, whose clock directly times both events?','The moving observer’s clock','A station clock fixed at the origin','Any clock anywhere','The observer is present at both events.','Check the spatial coordinate.')],
  i=>{
    const t=i+6,x=2+i%4,v=.6*transferSign(i);
    return work('From a common origin an event has t = '+t+' s and x = '+x+' ls. Use β = '+sign(v)+' and γ = 1.25.',
      time('t′?',1.25*(t-v*x),'Use γ(t − βx).','Keep the velocity sign.'),
      length('Signed x′?',1.25*(x-v*t),'Use γ(x − βt).','Start with position this time.'),
      Q(i,'Which feature does this boost preserve?','Spacetime interval','Each individual coordinate','Every arrival delay','The difference of squares is invariant.','Test the two transformed coordinates together.'));
  },
  i=>{
    const u=i+3,y=2+i%3,v=.6*transferSign(i);
    return work('A traveler at β = '+sign(v)+' relative to the station reports t′ = '+u+' s and x′ = '+y+' ls. The origins coincide at zero and γ = 1.25.',
      time('Recovered station t?',1.25*(u+v*y),'Use the inverse boost.','Reverse the velocity sign in the time rule.'),
      length('Recovered station x?',1.25*(y+v*u),'The inverse spatial rule adds βt′ before scaling.','Keep the original gamma.'),
      Q(i,'Why does the inverse keep the same gamma?','Gamma depends on β squared.','Gamma always equals one.','Gamma depends on location.','Changing the velocity sign preserves its square.','Read the denominator of gamma.'));
  },[[2,0],[3,0],[1,0],[1,2]]);
 install(33,'Inside the light cone','Classify separations and decide whether light or a material clock can link the events.',
  'The diagonal tracks mark light rays.|Move the second event between regions.|Test each pair from another frame.|Which boundary can no boost erase?',
  ['A light signal in vacuum links two distinct events. What is s²?','Zero','Positive','Negative','The light travel distance and time have equal magnitude in these units.','Use seconds and light-seconds.'],
  ['Which pair admits a frame where both events occur at one place?','Timelike','Spacelike','Distinct lightlike','A material observer moving slower than light can pass through a timelike pair.','Consider the required travel speed.'],
  velocity,intervals,coordinates+metric+'The separation is measured from A to B. A lightlike pair lies on a dashed diagonal.',
  'Visit a timelike, a lightlike and a spacelike pair. Move the observer and compare their classifications.',
  (a,b,p)=>minkowski(boosts[a],samples[b],p,2),
  [quad('For 3 s and 5 ls, calculate s².',-16,'Nine minus twenty-five is negative sixteen.','Time squared comes first.'),
   Q(1,'Can a light signal from A reach B by that event?','No, the distance is too great.','Yes, because time is positive.','Yes, in every frame.','Only three light-seconds are reachable in three seconds.','Compare with the cone.')],
  i=>{
    const t=i+4,x=t+(i%2?2:-2),s=t*t-x*x;
    return work('Two events have time separation '+t+' s and position separation '+x+' ls. Use time squared minus distance squared.',
      quad('Signed s²?',s,'Take the difference of squares.','Keep the metric sign.'),unitQ(i,s));
  },
  i=>{
    const t=i+3,k=2+i%3;
    return work('Two events on a rightward light ray have station separation '+t+' s and '+t+' ls. A moving observer reports a duration of '+k*t+' s.',
      length('Required signed observer displacement?',k*t,'For a rightward ray the position change equals the duration numerically.','Preserve both the lightlike interval and the ray direction.'),
      Q(i,'Can a sublight observer see those events at one place?','No, a light ray has no inertial rest frame.','Yes, because the interval is zero.','Yes, by reversing direction.','The observer would need to travel at c.','Zero interval is different from zero separation.'));
  },pairSequence);
 install(34,'An invariant on trial','Audit two frame reports using the interval and an independent sign or order test.',
  'Two crews compare one pair of events.|Their numbers disagree across the grids.|Test the difference of the squares.|What else should a reviewer check?',
  ['Two timelike reports have equal s² but reverse the time order. Can a physical inertial boost connect them?','No','Yes','Only at low speed','A physical boost preserves the future direction for timelike pairs.','Check the sign of elapsed time as well.'],
  ['Why is an interval match alone insufficient to verify a specified observer velocity?','Different boosts preserve the same interval.','A boost changes every interval.','Only spatial distance matters.','The actual coordinates must also fit the supplied boost.','Count how many frames share one invariant.'],
  velocity,ctrl('pair','Station (t, x)','(5 s, 3 ls)','(3 s, 5 ls)','(−5 s, 3 ls)'),
  coordinates+transform+metric+'A proper future-preserving boost cannot reverse time order for a timelike pair. For spacelike events either order is possible. Read both signs before accepting a report.',
  'Compare the two intervals while crossing from positive to negative observer time for a spacelike pair.',
  (a,b,p)=>minkowski(boosts[a],[[5,3],[3,5],[-5,3]][b],p,3),
  [quad('A station sees (5 s, 3 ls). A traveler sees (4 s, 0 ls). What common s² do both obtain?',16,'Both 25 − 9 and 16 − 0 give sixteen.','Compute the two differences separately.'),
   Q(1,'Would (−4 s, 0 ls) fit the same future-directed pair?','No, the timelike order would reverse.','Yes, squaring removes any problem.','Yes, with a fast enough boost.','Time orientation is a separate requirement.','Check the original time sign.')],
  i=>{
    const n=i+2,t=5*n,x=3*n,u=4*n*transferSign(i);
    return work('A station reports t = '+t+' s and x = '+x+' ls. A traveler at β = +0.6 reports t′ = '+sign(u)+' s and x′ = 0 ls. Use s² = t² − x².',
      quad('Station s²?',t*t-x*x,'Subtract squared space from squared time.','Keep both in matching units.'),
      quad('Traveler s²?',u*u,'The spatial term vanishes.','Square the signed time.'),
      Q(i,'Can that report be correct for the stated boost?',u>0?'Yes, the coordinates and order agree.':'No, it reverses timelike order.',u>0?'No, it reverses timelike order.':'Yes, the coordinates and order agree.','No, both coordinates must match the station.','For this boost the predicted traveler time is positive. Compare its sign with the report.','A timelike pair cannot swap order.'));
  },
  i=>{
    const n=3*(i+3),t=3*n,x=5*n;
    return work('An event pair has t = '+t+' s and x = '+x+' ls. At β = +0.8 with γ = 5/3, a reviewer claims the negative transformed time proves a measurement fault.',
      time('Actual signed t′?',-5*n/3,'Multiply the negative value t − βx by five thirds.','Check whether the spatial term exceeds the time term.'),
      quad('Invariant s²?',-16*n*n,'Evaluate the difference of squares in the original frame.','A negative interval is allowed.'),
      Q(i,'Does reversal of this pair establish a fault?','No, spacelike order can reverse.','Yes, every pair preserves order.','Yes, all elapsed coordinates are positive.','No causal signal links the two events.','Classify the separation before judging order.'));
  },[[2,0],[2,1],[4,1],[0,2]]);

 // Energy and longitudinal spectral shifts.
 const energy=(ask,n,why,clue)=>N(ask,n,'MeV',why,clue);
 const freq=(ask,n,why,clue)=>N(ask,n,'MHz',why,clue);
 const em='In one dimension use E and pc in the same energy units. E = γmc², pc = βE and E² − (pc)² = (mc²)². ';
 const doppler='For relative motion along the line of sight in flat spacetime, take β positive for recession. The received to emitted frequency ratio is D = √((1 − β)/(1 + β)). Assume no other shift. ';
 const ratios=[3,2,1,.5,1/3];
 const directions=rangeControl('radial','Radial velocity','Approach 0.8 c','Approach 0.6 c','At rest','Recede 0.6 c','Recede 0.8 c');
 const receiverQ=(i,v)=>Q(i,'Which motion fits this signal?',v>0?'Recession':'Approach',v>0?'Approach':'Recession','No relative motion','Recession lowers the received frequency. Approach raises it.','Compare received frequency with the rest reference.');
 function spectral(x,y,w,count,c,p){
   return slab(x,y,w,63,'#101b32')+repeat(count,j=>{
     const k=x+(j+(1-p)*.7+.15)*w/count;
     return seg([k,y+7],[k,y+56],c,4)+seg([k-4,y+11],[k-4,y+52],D,1);
   });
 }
 install(41,'The energy vector','Test the mass invariant using energy and signed momentum in one spatial dimension.',
  'Plot energy against momentum times light speed.|Switch to a faster moving particle.|Watch both readings climb together.|Which combination stays tied to rest mass?',
  ['An object at rest has nonzero mass. Which component must vanish?','Spatial momentum','Total energy','Rest energy','Spatial momentum is proportional to velocity.','Use its own rest frame.'],
  ['Why compare E with pc?','Both use units of energy.','Mass and momentum are identical.','Light speed depends on the frame.','Multiplying momentum by speed gives energy units.','Match units before combining components.'],
  speed,ctrl('rest','Rest energy','12 MeV','24 MeV','36 MeV'),em+'On the graph, horizontal is pc and vertical is E. The dashed diagonal is the massless limit. A moving point along the same curve preserves the rest energy.',
  'Move along one mass curve. Change the rest energy and compare the invariant.',
  (a,b,p)=>{
    const m=12*(b+1),e=m*gammas[a],pc=e*betas[a],at=x=>[65+3*x,263-3*Math.hypot(x,m)];
    const g=arrow(65,263,260,0,B,2)+arrow(65,263,0,-193,B,2)+label(36,96,'E',B,22)+label(303,292,'pc',B,21)+
     seg([65,263],[248,80],D,2,'5 6')+plot(u=>at(48*u),60,A)+pin(at(pc*p),T)+
     info(480,[['Energy',format(e)+' MeV'],['pc',format(pc)+' MeV']]);
    return device('Energy and momentum',g,'Rest energy   '+m+' MeV',rows([['Speed (c)',betas[a]],['Total (MeV)',e],['pc (MeV)',pc],['Rest (MeV)',m],['Kinetic (MeV)',e-m]]));
  },
  [energy('E = 15 MeV and pc = 9 MeV. Rest energy?',12,'Take the square root of 225 minus 81.','Subtract the squared momentum component.'),
   Q(0,'If direction alone reverses, which quantity changes sign?','Momentum','Total energy','Rest energy','Momentum is signed while energy depends on speed.','Reverse velocity at fixed speed.')],
  i=>{
    const n=i+2;
    return work('A particle has E = '+5*n+' MeV and pc = '+sign(3*n*transferSign(i))+' MeV.',
      energy('Rest energy?',4*n,'Use the positive square root of E² − (pc)².','Square the signed momentum component.'),
      energy('Kinetic energy?',n,'Subtract rest energy from total energy.','What remains above rest?'),
      Q(i,'Which remains the same for all inertial observers?','Rest energy','Kinetic energy','Signed momentum','The energy-momentum invariant gives the same mass.','Look for an invariant.'));
  },
  i=>{
    const x=i+5;
    return work('Two opposite light pulses each carry '+x+' MeV. Their signed momenta cancel in this frame. Treat both pulses as one system.',
      energy('Rest energy of this system?',2*x,'Add energies and momenta before forming the invariant.','The combined momentum is zero.'),
      Q(i,'How can the system have rest energy if each photon is massless?','Total four-momentum has a nonzero invariant.','Each photon is at rest.','One pulse has negative energy.','A sum of oppositely directed lightlike vectors can be timelike.','Compute the invariant after combining components.'));
  });
 install(42,'A heavier light box','Connect the rest energy of a complete system with changes in its internal energy.',
  'A mirrored box holds two light pulses.|Equal pulses travel in opposite directions.|Add their energies inside the box.|What happens to the system mass?',
  ['A box at rest gains internal energy with no net momentum. Its mass…','increases.','decreases.','cannot change.','Rest energy and invariant mass are proportional.','Account for everything inside the box.'],
  ['Why arrange opposite pulses?','To cancel their momenta','To cancel their energies','To change the speed of light','The pulse energies add while their momenta cancel.','Compare scalars and vectors.'],
  ctrl('box','Initial mass','1 fg','2 fg','3 fg'),ctrl('energy','Total added energy','0 mJ','45 mJ','90 mJ'),
  'For a closed system evaluated at rest, E₀ = mc². Compare before and after symmetric energy input. With c ≈ 300 million m/s, one femtogram (fg) is 10⁻¹⁸ kg and corresponds to 90 mJ. Pulses are equal and opposite with zero total momentum. The illustration is schematic.',
  'Hold the original mass fixed and vary the paired energy. Compare changes in total mass.',
  (a,b,p)=>{
    const m=1+a,u=45*b,z=92+168*(1-Math.abs(2*p-1));
    let g=slab(63,113,224,131,'#17354d',T)+repeat(a+1,j=>slab(105+j*51,249,42,16,D,B));
    if(b)g+=burst(z,149,p,A)+burst(352-z,207,p,A)+arrow(126,178,b*19,0,T)+arrow(225,178,-b*19,0,T);
    g+=info(484,[['Before',m+' fg'],['Added',u+' mJ']]);
    return device('Mirrored cavity at rest',g,'Final mass   '+format(m+u/90)+' fg',rows([['Initial mass (fg)',m],['Input (mJ)',u],['Rest energy (mJ)',90*m+u],['Final mass (fg)',m+u/90]]));
  },
  [N('A box absorbs 45 mJ symmetrically with 90 mJ per fg. Added mass?',.5,'fg','Forty-five divided by ninety equals one half.','Use the total energy of the pair.'),
   Q(1,'Which energy counts toward invariant mass here?','Total energy in the zero-momentum frame','Only energy outside the box','Only energy of stationary pieces','The system includes moving internal parts.','Choose a boundary around the entire box.')],
  i=>{
    const u=i+2;
    return work('A system at rest gains '+90*u+' mJ internally with no net momentum. Use 90 mJ per femtogram.',
      N('Mass increase?',u,'fg','Divide energy by energy per unit mass.','Keep units consistent.'),
      Q(i,'Where did the extra mass-energy come from?','The external energy input','An arbitrary coordinate choice','The box moving faster','The energy crossed the original boundary.','Include the source in the accounting.'));
  },
  i=>{
    const u=i+3,m=2*u;
    return work('A sealed capsule of mass '+m+' fg emits equal opposite pulses of '+45*u+' mJ each. Use 90 mJ per femtogram. No energy returns.',
      N('Final capsule mass?',m-u,'fg','Subtract both emitted energies from initial rest energy before dividing.','Account for the pair.'),
      Q(i,'Which larger isolated system preserves its original energy?','Capsule plus both escaping pulses','Capsule alone','One escaping pulse alone','The emitted energy remains inside the larger boundary.','Redraw the system boundary.'));
  });
 install(43,'Passing wave trains','Predict a longitudinal relativistic frequency shift with a stated sign convention.',
  'A beacon sends a steady rhythm.|Move the source along the sightline.|Compare equal windows of received cycles.|Which motion spreads the pulses apart?',
  ['A distant source recedes along the line of sight. Received frequency is…','lower.','higher.','always unchanged.','The longitudinal Doppler factor is less than one for recession.','Consider the growing distance between emissions.'],
  ['Does a lower measured light frequency imply a slower vacuum light speed?','No, the wavelength increases.','Yes, light loses speed.','No, wavelength also decreases.','The frequency-wavelength product remains c.','Hold wave speed fixed.'],
  directions,ctrl('emission','Rest frequency','120 MHz','240 MHz','360 MHz'),
  doppler+'Bright ticks compare cycle density over equal durations. A larger count means higher frequency. The velocities here span both signs.',
  'Match equal approach and recession speeds. Compare the two frequency ratios and their product.',
  (a,b,p)=>{
    const f=120*(b+1),g=f*ratios[a],v=boosts[a];
    return device('Equal time windows   ·   β '+sign(v),
      spectral(38,86,316,f/40,T,p)+spectral(38,201,316,g/40,A,p)+info(494,[['Emitted',f+' MHz'],['Received',format(g)+' MHz']]),
      'Frequency ratio   '+format(g/f),rows([['β',v],['Emitted (MHz)',f],['Received (MHz)',g],['Ratio',g/f]]));
  },
  [freq('Rest frequency 120 MHz, recession β = 0.6. The Doppler factor is 0.5. Received frequency?',60,'Multiply rest frequency by the factor.','A factor below one reduces the frequency.'),
   Q(0,'At equal speed in approach, the factor becomes…','the reciprocal.','the same value.','negative.','Reversing β swaps numerator and denominator.','Replace β by its negative.')],
  i=>{
    const v=.6*transferSign(i),f=2*(i+12);
    return work('A source emits '+f+' MHz along the line of sight. Signed β = '+sign(v)+', positive for recession. D = √((1 − β)/(1 + β)).',
      freq('Received frequency?',v>0?f/2:2*f,'Multiply the rest frequency by D.','Find the ratio before the square root.'),receiverQ(i,v));
  },
  i=>{
    const n=i+11;
    return work('A line arrives at '+n+' MHz while receding and '+4*n+' MHz while approaching at equal speed. The rest frequency is unchanged and the two factors are reciprocal.',
      freq('Rest frequency?',2*n,'Multiply the two readings and take the positive square root.','The two Doppler factors cancel in the product.'),
      Q(i,'Why would the ordinary arithmetic mean be biased?','The shifts multiply by reciprocal factors.','The frequencies have opposite signs.','The speed of light changes direction only.','The factors are multiplicative. Equal speed reversal need not give equal additive differences.','Compare a doubling with a halving.'));
  });
 install(44,'The hidden radial speed','Infer radial velocity and test whether one motion explains multiple spectral lines.',
  'The source has two known spectral lines.|Compare each with its received partner.|A single speed should fit both.|Which mismatch would challenge that explanation?',
  ['A received line lies at half its rest frequency. What sign has radial β under recession-positive convention?','Positive','Negative','Zero','A ratio below one means recession.','Identify the lower frequency.'],
  ['Why compare two spectral lines?','One radial speed predicts the same frequency ratio.','All lines have identical frequencies.','A faster source changes only one line.','The Doppler factor multiplies each rest frequency equally.','Compare fractional shifts.'],
  directions,ctrl('fault','Second sensor offset','0 MHz','+10 MHz','−10 MHz'),
  doppler+'Solve β = (1 − D²)/(1 + D²). The unshifted lines are 120 and 180 MHz. A known offset affects only the second sensor in this model. Compare raw ratios before correcting it.',
  'Restore an exact two-line match, then change one sensor offset. Check the two velocity estimates.',
  (a,b,p)=>{
    const d=ratios[a],offset=[0,10,-10][b],x=120*d,y=180*d+offset,v=(1-(y/180)**2)/(1+(y/180)**2);
    const g=slab(34,95,326,158)+[120,180,x,y].map((f,j)=>{
      const l=j<2?109:190,x0=44+.55*f;
      return seg([x0,l],[x0,l+45],j<2?T:A,5);
    }).join('')+seg([48+302*p,95],[48+302*p,251],V,2)+info(493,[['First line',format(x)+' MHz'],['Second',format(y)+' MHz']]);
    return device('Reference above received',g,'β   '+sign(boosts[a])+'   ·   '+sign(v),rows([['First (MHz)',x],['Second (MHz)',y],['First β',boosts[a]],['Second raw β',v],['One exact raw fit?',yes(!offset)]]));
  },
  [N('A 120 MHz line arrives at 60 MHz. Signed β, positive for recession?',.6,'fraction of c','D² is one quarter. Divide three quarters by five quarters.','Use the squared ratio.'),
   Q(2,'Which second reading fits the same motion for a 180 MHz line?','90 MHz','120 MHz','180 MHz','The same factor of one half applies.','Keep the ratio fixed.')],
  i=>{
    const f=2*(i+7),v=.6*transferSign(i),d=v>0?.5:2;
    return work('Rest lines '+f+' and '+3*f+' MHz. The first arrives at '+d*f+' MHz. Assume pure radial Doppler shift, positive β for recession.',
      N('Inferred signed β?',v,'fraction of c','Square the received to emitted ratio and use (1 − D²)/(1 + D²).','Determine the sign first.'),
      freq('Required second received frequency?',d*3*f,'Apply the same ratio to the second line.','Do not add a common offset.'),receiverQ(i,v));
  },
  i=>{
    const f=3*(i+7),d=i%2?3:1/3,k=i+1;
    return work('Reference lines are '+f+' and '+2*f+' MHz. The first arrives at '+Math.round(f*d)+' MHz and is trusted. The second reads '+(Math.round(2*f*d)+k)+' MHz. Assume pure radial motion, positive β for recession.',
      N('Signed β from the first line?',d<1?.8:-.8,'fraction of c','Use the squared first frequency ratio in the inverse formula.','Separate the trusted and uncertain lines.'),
      freq('Signed correction to add to the second reading?',-k,'Subtract the measured value from the matching prediction.','The second reference is twice the first.'),
      Q(i,'Does a mismatch by itself identify sensor error uniquely?','No, line identification or model assumptions may fail.','Yes, motion cannot shift two lines.','Yes, the mismatch measures gravity uniquely.','The one-speed model can be rejected without identifying the cause.','Consider alternative explanations.'));
  },[[2,0],[3,0],[3,1],[0,2]]);

 const guideLine=(a,b,y)=>seg([a,y],[b,y],D,2,'4 7')+seg([a,y-8],[a,y+8],B,2)+seg([b,y-8],[b,y+8],B,2);
 // Local gravity. Short intervals, small cabins and independent probe readouts.
 const accel=(ask,n,why,clue)=>N(ask,n,'m/s²',why,clue);
 const local='Use a small laboratory, low relative speeds and a short interval. Ignore rotation and tides unless specified. A freely falling accelerometer reads zero. A supported object near a planet or a thrust-driven cabin can have a nonzero proper acceleration. ';
 const locations=ctrl('frame','Laboratory','Rising rocket','Supported lab','Free fall');
 function cabin(a,offset,p){
   const x=171;
   let g=slab(70,73,202,191,'#163249',B)+slab(87,86,168,160,K,D)+
     repeat(5,j=>seg([88,113+23*j],[102,113+23*j],B,2))+pin([x-38,119+offset*p*p],A);
   if(a===0)g+=repeat(3,j=>path('M'+xy([107+45*j,264])+'l10 '+(12+15*p)+' 10 '+(-12-15*p)+'Z',A,2,'#e0773e'))+arrow(308,211,0,-88,T);
   else if(a===1)g+=seg([47,271],[297,271],A,7)+repeat(12,j=>seg([55+j*21,276],[48+j*21,290],B,3));
   else g+=arrow(307,108,0,99,A);
   return g;
 }
 install(51,'The cabin scale','Use support force and proper acceleration to compare a rocket with a stationary lab.',
  'A scale sits on the cabin floor.|An engine pushes the cabin upward.|Compare that reading with a supported lab.|What can one scale tell you?',
  ['A freely falling object beside a freely falling scale initially shares its velocity. Ignoring tides, the scale reads…','zero.','the normal supported weight.','the object’s kinetic energy.','Neither object needs a contact force to fall together.','Look for support rather than coordinate motion.'],
  ['Why can a small rocket lab imitate supported weight?','Thrust can provide the same local support acceleration.','The rocket gains planetary mass.','Light speed changes inside.','A point measurement can agree in distinct settings.','Compare local forces on the test mass.'],
  locations,ctrl('mass','Test mass','1 kg','2 kg','3 kg'),
  local+'Here the first two labs have proper acceleration 8 m/s². The spring scale reports normal force on a mass resting on its pan. A separate released marker shows relative drift over a short time.',
  'Hold mass fixed and compare a rocket, a supported laboratory and free fall.',
  (a,b,p)=>{
    const m=b+1,f=a===2?0:8*m;
    const g=cabin(a,a===2?0:68,p)+slab(167,209,70,18,'#41637b',B)+slab(202-10*m,181,20*m,27,'#4a362a',A)+
     info(485,[['Mass',m+' kg'],['Support',f+' N']]);
    return device(['Rocket thrust','Supported lab','Free fall'][a],g,'Accelerometer   '+(f/m)+' m/s²',rows([['Lab',locations.options[a]],['Mass (kg)',m],['Proper acceleration (m/s²)',f/m],['Scale (N)',f]]));
  },
  [N('A 3 kg mass rests on a pan with upward proper acceleration 8 m/s². Scale reading?',24,'N','Multiply mass by proper acceleration.','Find the support force.'),
   Q(1,'Does the same positive reading uniquely identify a planet?','No, a rocket can match it.','Yes, thrust gives no force.','Yes, because the mass is fixed.','The experiment is local.','Consider an accelerating cabin.')],
  i=>{
    const m=i+2,u=2+i%4;
    return work('A '+m+' kg test body rests on a scale in a small rocket with upward proper acceleration '+u+' m/s².',
      N('Support force?',m*u,'N','Multiply mass by the acceleration.','The test body is held at rest relative to the rocket.'),
      Q(i,'Would a supported lab with the same local proper acceleration agree?','Yes, in this local comparison.','No, gravity always doubles the force.','No, scales only work on planets.','Both supports impose the same local acceleration.','Ignore gradients for a point test.'));
  },
  i=>{
    const m=i+3,f=(i+1)*m;
    return work('Inside a sealed lab a supported '+m+' kg calibration body registers '+f+' N. The sensor later enters free fall with that body and no other forces act.',
      accel('Initial proper acceleration?',f/m,'Divide measured support by mass.','Use the supported interval.'),
      Q(i,'What does the later zero support reading establish?','The support force has vanished.','There is no spacetime curvature anywhere.','The test mass has vanished.','A freely falling lab may still encounter tides.','Separate a local reading from the surrounding geometry.'));
  },[[0,0],[1,0],[2,0],[2,2]]);
 install(52,'Two falling probes','Detect tidal relative acceleration while each free probe reads zero proper acceleration.',
  'Release two probes with matching velocities.|Neither probe uses a thruster.|Track their separation across the cabin.|Could two quiet accelerometers hide a tide?',
  ['Can two free probes have changing separation while each accelerometer reads zero?','Yes','No','Only when both engines fire','Geodesic deviation can change their relative motion.','Compare a local reading with a distance measurement.'],
  ['How can a common acceleration be removed from the comparison?','Subtract the probe accelerations.','Add both positions.','Measure only one clock.','A shared contribution cancels in a difference.','Use relative acceleration.'],
  ctrl('gradient','Tidal rate','0 per s²','+0.02 per s²','−0.02 per s²'),rangeControl('gap','Initial gap','2 m','4 m','6 m'),
  'These nearby freely falling probes start with zero relative velocity. A synthetic one-axis tidal gradient K gives initial separation acceleration K times the gap. The first second uses the short-time estimate Δgap ≈ K × gap × t²/2. Positive is stretching. The animation magnifies the small change twentyfold.',
  'Compare stretching and compression with identical initial gaps. Increase the gap while holding the gradient fixed.',
  (a,b,p)=>{
    const k=[0,.02,-.02][a],d=2*b+2,u=k*d,x=21*(d+10*u*p*p);
    const g=seg([47,176],[326,176],D,3,'6 5')+guideLine(184-21*d,184+21*d,240)+
      disk([184-x,176],13,T,K)+disk([184+x,176],13,A,K)+label(184,282,'Initial gap',B,22)+
      info(484,[['Gap',d+' m'],['After 1 s','≈ '+format(d+u/2)+' m']]);
    return device('Tidal motion   ·   change ×20',g,'Relative   '+sign(u)+' m/s²',rows([['Gradient (per s²)',k],['Initial gap (m)',d],['Initial relative acceleration (m/s²)',u],['Estimated gap at 1 s (m)',d+u/2],['Each accelerometer (m/s²)',0]]));
  },
  [accel('Initial gap 4 m and K = −0.02 per s². Initial separation acceleration?',-.08,'A negative gradient compresses the pair.','Multiply the signed gradient by distance.'),
   Q(1,'What does a single zero accelerometer reading rule out here?','A net proper acceleration of that probe','All tidal acceleration','Any nearby matter','Free fall is compatible with curved spacetime.','Check what this instrument measures.')],
  i=>{
    const d=i+2,k=.01*transferSign(i);
    return work('Nearby free probes start '+d+' m apart. An idealized tidal gradient K = '+sign(k)+' per s² gives initial gap acceleration K times gap.',
      accel('Signed gap acceleration?',d*k,'Multiply the signed gradient by initial gap.','Positive stretches.'),
      Q(i,'How does the gap initially change from relative rest?',k>0?'It opens.':'It closes.',k>0?'It closes.':'It opens.','It stays fixed.','The sign determines whether separation grows or shrinks.','Check the signed relative acceleration.'));
  },
  i=>{
    const x=2*i+3,y=3*i+5,d=10;
    return work('Two freely released probes are '+d+' m apart along one axis. Their simultaneous coordinate accelerations in a common local chart are +'+x+' and +'+y+' m/s², ordered from lower to higher position.',
      N('Gradient estimated as upper minus lower acceleration divided by gap?',(y-x)/d,'per s²','Use the differential reading over the separation.','Remove the common acceleration first.'),
      Q(i,'Would adding the same acceleration to both readings alter this difference?','No, the common part cancels.','Yes, it doubles.','Yes, the gradient always vanishes.','The estimator uses a difference. A physical curvature interpretation also requires controlled coordinates and negligible other forces.','Subtract after applying the shift.'));
  });
 install(53,'A bent coordinate grid','Distinguish a curved drawing from proper acceleration using a free trajectory in flat spacetime.',
  'Watch a free probe coast across space.|Redraw its route on a warped grid.|The plotted line seems to bend.|What would its accelerometer actually read?',
  ['Can a freely coasting object look curved in distorted coordinates?','Yes','Never','Only if it is charged','The drawing depends on coordinates.','Imagine bending the coordinate grid.'],
  ['What characterizes an ideal freely falling massive test body?','It follows a timelike geodesic.','It always has zero coordinate acceleration.','Its plotted track is always a circle.','A geodesic has no proper acceleration from applied forces.','Use a local instrument on the body.'],
  ctrl('warp','Grid bend K','0 per m','+0.1 per m','−0.1 per m'),ctrl('speed','Coasting speed','1 m/s','2 m/s','3 m/s'),
  'The probe coasts with x = vt and y = 0 in an inertial flat chart. Plot the same events with X = x, Y = y + Kx². The trace bends in this chart and d²Y/dt² = 2Kv², even though the probe’s accelerometer reads zero. This coordinate demonstration has no intrinsic curvature.',
  'Bend the grid in both directions. Change speed and compare chart acceleration with the physical reading.',
  (a,b,p)=>{
    const k=[0,.1,-.1][a],v=b+1,x=2*v,at=(u,y=0)=>[50+47*u,178-21*(y+k*u*u)];
    const g=repeat(5,j=>plot(t=>at(6*t,(j-2)*.7),36,D,1.5))+repeat(7,j=>seg(at(j,-1.4),at(j,1.4),D,2))+
      plot(t=>at(x*t),48,A,5)+pin(at(x*p),W)+info(493,[['Speed',v+' m/s'],['Plotted Y',sign(k*x*x)+' m']]);
    return device('Same path   ·   two seconds',g,'Chart '+sign(2*k*v*v)+'   ·   Proper 0 m/s²',rows([['K (per m)',k],['Speed (m/s)',v],['Final X (m)',x],['Final Y (m)',k*x*x],['Chart acceleration (m/s²)',2*k*v*v],['Proper acceleration (m/s²)',0]]));
  },
  [accel('For K = 0.1 per m and speed 2 m/s, compute 2Kv².',.8,'Twice 0.1 times four is 0.8.','Square speed.'),
   Q(1,'Does nonzero chart acceleration prove a force acts?','No, the grid itself can bend the plot.','Yes, in any chart.','Yes, if speed is constant.','This coasting body has zero proper acceleration.','Check the onboard instrument.')],
  i=>{
    const x=i+2,k=.1*transferSign(i);
    return work('In flat spacetime a free probe reaches x = '+x+' m and y = 0 m. Plot Y = y + Kx² with K = '+sign(k)+' per m.',
      N('Plotted coordinate Y?',k*x*x,'m','Apply the coordinate relabeling.','The original vertical coordinate is zero.'),
      Q(i,'Has the coordinate change altered the geodesic?','No, the same events are relabeled.','Yes, the probe fired a thruster.','Yes, the new coordinates create gravity.','Coordinate transformations change the description of a path.','Follow the physical instrument.'));
  },
  i=>{
    const v=i+2,k=.02*transferSign(i);
    return work('At speed '+v+' m/s the bent chart gives signed vertical coordinate acceleration 2Kv², with K = '+sign(k)+' per m. The probe is coasting in flat spacetime.',
      accel('Chart acceleration?',2*k*v*v,'Insert the speed and signed bend into the supplied rule.','Use squared speed.'),
      Q(i,'How could a local observer test whether the probe itself is being pushed?','Read a calibrated onboard accelerometer.','Judge the curve from its screen shape.','Change the color of the axes.','A proper acceleration is measured along the physical path.','Choose a coordinate-independent measurement.'));
  });
 install(54,'A local diagnosis','Compare a thrust-driven cabin and a free-fall cabin using local support and relative acceleration.',
  'Two sealed cabins report their readings.|One crew can feel a floor.|The other tracks separated drifting probes.|Which evidence can distinguish the cabins?',
  ['A dropped marker stays beside a coasting observer in a tiny nonrotating lab. Which explanation fits?','The observer and marker are freely falling together.','A powered floor is pushing the observer upward.','The marker must have no mass.','With matched initial velocities and negligible tides both follow the same local motion.','Compare accelerations relative to the floor.'],
  ['What might distinguish a curved region from a flat drifting lab beyond a point measurement?','Controlled tidal readings between separated free probes','One zero scale reading','The color of the cabin','Relative acceleration of nearby free trajectories can reveal curvature under controlled conditions.','Compare multiple locations.'],
  locations,rangeControl('elapsed','Elapsed time','0.1 s','0.2 s','0.3 s'),
  local+'Release the marker from rest relative to the cabin. In a rocket or supported lab with upward proper acceleration 10 m/s², the low-speed relative drop is approximately 5t² m. In co-fall the relative drop vanishes. The diagram exaggerates these short displacements.',
  'Compare the marker in a powered cabin and in free fall over the same time. Then test the supported lab.',
  (a,b,p)=>{
    const t=.1*(b+1),f=a===2?0:10,d=.5*f*t*t;
    return device(['Thrust','Supported','Co-fall'][a],cabin(a,d*204,p)+info(488,[['Time',format(t)+' s'],['Drop',format(100*d)+' cm']]),
      'Proper acceleration   '+f+' m/s²',rows([['Lab',locations.options[a]],['Elapsed (s)',t],['Relative drop (cm)',100*d],['Cabin proper acceleration (m/s²)',f],['Marker proper acceleration (m/s²)',0]]));
  },
  [N('After 0.2 s of thrust at 10 m/s², what is the approximate relative drop in centimetres?',20,'cm','Five times 0.04 metres equals twenty centimetres.','Convert the result in metres to centimetres.'),
   Q(0,'Which cabin can imitate this rocket locally at the same support acceleration?','A supported lab in gravity','A tiny freely falling lab','A force-free drifting lab','The supported lab also moves relative to a released marker.','Compare proper accelerations.')],
  i=>{
    const a=i+2;
    return work('A rocket cabin has upward proper acceleration '+a+' m/s². A second cabin and its marker freely fall together. At low speed use half acceleration times time squared. Release each marker from relative rest for 0.1 s and neglect tides.',
      N('Rocket relative drop?',a/2,'cm','Half the acceleration times 0.01 gives metres.','Convert to centimetres.'),
      N('Relative drop during co-fall?',0,'cm','Marker and observer have matched free trajectories locally.','Use relative acceleration.'),
      Q(i,'Does the zero drop exclude gravity?','No, a local free-fall frame can hide uniform gravity.','Yes, free fall means no gravity anywhere.','Only if the marker is heavy.','The local test says nothing definitive about distant sources.','Consider both objects falling together.'));
  },
  i=>{
    const d=2+i%4,k=(i+2)*.001*transferSign(i);
    return work('A cabin scale reads zero. Nearby free probes start '+d+' m apart with an independently measured signed separation acceleration of '+sign(d*k)+' m/s². Use a local freely falling frame, zero initial relative velocity, no rotation and no other forces.',
      N('Inferred tidal gradient?',k,'per s²','Divide relative acceleration by gap.','Use the signed differential reading.'),
      Q(i,'What distinguishes this situation from an ideal flat drifting lab?','Nonzero tidal acceleration despite a zero local scale','The absence of a scale reading alone','Only the size of the cabin','Under these assumptions adjacent free paths accelerate relative to each other.','Compare the two independent measurements.'));
  },[[0,0],[0,1],[2,1],[1,1]]);

 // Schwarzschild exterior. Static clocks only, outside a nonrotating source.
 const exterior='Use the exterior of a static spherical uncharged source. Let u = rₛ/r with rₛ = 2GM/c². Stay outside the horizon and assume the source fits inside every sampled radius. For a clock held at fixed radius, elapsed proper time equals distant coordinate duration times L = √(1 − u). ';
 const radii=ctrl('compact','Local ratio rₛ/r','0.19','0.36','0.64');
 const ratiosU=[.19,.36,.64],rates=[.9,.8,.6];
 const clockRates=ctrl('period','Distant interval','10 s','50 s','100 s');
 const periods=[10,50,100];
 function gravityView(u,p,t){
   const x=60+50/u;
   const g=disk([60,179],50,'#030919',V,2)+disk([60,179],37,'#060714',D,4)+
     [1,2,3].map(j=>path('M'+xy([60,179-50-13*j])+'a'+(50+13*j)+' '+(50+13*j)+' 0 0 1 0 '+(100+26*j),D,2)).join('')+
     seg([60,179],[x,179],A,2,'5 5')+pin([60,179],A)+clock(x,179,t*p,T,22);
   return g;
 }
 install(61,'The metric ruler','Read a static metric as a rule linking coordinate increments to local measurements.',
  'The distant clock defines a coordinate time.|Hold another clock near a compact source.|Compare its ticks with that reference.|How does position change their ratio?',
  ['A static exterior clock has L = 0.8. How much does it tick during 10 s of distant coordinate time?','8 s','12.5 s','10 s','Multiply the reference duration by the local rate.','Which clock defines the denominator?'],
  ['Why specify that the clock is held at fixed radius and angles?','Motion adds spatial terms to the metric.','Clocks cannot fall freely.','All frames share one universal time.','The simple rate here applies to a static worldline.','Identify the clock’s path.'],
  radii,clockRates,
  exterior+'The radial Schwarzschild metric is ds² = L²c²dt² − dr²/L² for fixed angles. At a single point on a constant-time slice the local radial length per small coordinate increment is 1/L. The diagram marks radius from the center. The violet ring marks rₛ.',
  'Select a more compact location. Compare the time factor and radial length factor before changing the time window.',
  (a,b,p)=>{
    const u=ratiosU[a],l=rates[a],t=periods[b];
    return device('Static clock   ·   rₛ/r '+u,gravityView(u,p,t*l)+info(494,[['Distant',t+' s'],['Local',format(t*l)+' s']]),'Time ×'+l+'   ·   radial ×'+format(1/l),rows([['rₛ/r',u],['Distant (s)',t],['Static local (s)',l*t],['Time factor',l],['Radial factor',1/l]]));
  },
  [time('At rₛ/r = 0.36, the distant interval is 50 s. Local elapsed time?',40,'The square root of 0.64 is 0.8. Multiply by fifty.','Take the square root first.'),
   Q(2,'Which factor converts a small radial coordinate step to local length there?', '1.25','0.8','0.64','The local radial factor is the reciprocal of the time factor.','Use the spatial part of the metric.')],
  i=>{
    const a=i%3,t=10*(i+2);
    return work('A static clock is held where u = '+ratiosU[a]+'. The distant reference advances '+t+' s. Use L = √(1 − u).',
      time('Elapsed time at the held clock?',t*rates[a],'Multiply the duration by L.','Use a static observer.'),
      Q(i,'Would the same expression alone describe a freely falling clock over this whole interval?','No, its path includes spatial motion.','Yes, all paths give equal time.','Yes, motion only changes colors.','Metric terms involving the spatial displacement then enter.','Check the fixed-position assumption.'));
  },
  i=>{
    const a=i%3,dr=(i+2)*rates[a]*10;
    return work('At one exterior point with u = '+ratiosU[a]+', a tiny radial coordinate increment is '+format(dr)+' mm on a constant-time slice. Treat L = √(1 − u) as constant across it.',
      N('Local radial length?',10*(i+2),'mm','Divide by L for a local radial measurement.','Use the reciprocal time factor.'),
      Q(i,'Could you multiply one endpoint factor across a long radial span exactly?','No, the factor varies with radius.','Yes, L never changes.','Only if the span crosses the horizon.','A finite measurement generally needs integration across the varying factor.','Check the local approximation.'));
  });
 install(62,'Signals climbing out','Compare frequencies measured by two static observers at different gravitational potentials.',
  'A low station sends a stable tone.|A higher station counts arriving cycles.|Now trade the transmitter and receiver.|Which direction shifts the tone downward?',
  ['For a static source deeper in gravity than a static receiver, the received frequency is…','lower.','higher.','always equal.','The lower clock accumulates less proper time per shared coordinate interval.','Compare the emitter and receiver clock rates.'],
  ['Why specify both observers are static?','It excludes a relative-motion Doppler contribution.','It makes both radii equal.','It removes gravitational redshift.','Relative motion can shift the measured frequencies as well.','Control another cause of shift.'],
  radii,ctrl('receiver','Receiver rₛ/r','Distant limit','0.19','0.36'),
  exterior+'Both stations are static. Divide emission rate factor by receiver rate factor to obtain the received frequency divided by emitted frequency. The source sends a 72 MHz reference. Paths are schematic and comparison windows use local seconds.',
  'Choose equal rate factors. Then place the receiver deeper and farther out while holding the source fixed.',
  (a,b,p)=>{
    const l=rates[a],r=[1,.9,.8][b],x=72*l/r;
    const g=clock(86,172,10*p*l,T)+clock(292,172,10*p*r,A)+sig(139,172,239,172,p,V)+
     label(86,256,'Source',T,23)+label(292,256,'Receiver',A,23)+info(494,[['Emitted','72 MHz'],['Received',format(x)+' MHz']]);
    return device('Two stationary clocks',g,['Redshift','No shift','Blueshift'][Math.sign(l-r)+1],rows([['Source factor',l],['Receiver factor',r],['Sent (MHz)',72],['Received (MHz)',x],['Frequency ratio',l/r]]));
  },
  [freq('A 72 MHz source has L = 0.8. A distant receiver has L = 1. Received frequency?',57.6,'Multiply by 0.8 and divide by one.','Use emitter over receiver.'),
   Q(1,'What does swapping static sender and receiver do to the frequency ratio?','It becomes the reciprocal.','It stays unchanged in every case.','It becomes negative.','Exchange the two clock factors.','Swap numerator and denominator.')],
  i=>{
    const f=10*(i+2),a=i%3;
    return work('A static source sends '+f+' MHz where L = '+rates[a]+'. A distant stationary receiver has L = 1.',
      freq('Received frequency?',f*rates[a],'Compare clock rates over the same coordinate interval.','Multiply by source L over receiver L.'),
      Q(i,'How does a local observer beside the transmitter measure the transmitter’s own tone?','At its emitted frequency','At the distant received frequency only','At zero frequency','The gravitational comparison uses separated observers.','Consider two clocks at one location.'));
  },
  i=>{
    const f=3*(i+2);
    return work('A source with L = 0.8 sends '+f+' MHz toward a static receiver with L = 0.6. Treat the values as exact.',
      freq('Local received frequency?',4*(i+2),'Multiply by the ratio of source to receiver rate factors.','The receiver is deeper.'),
      Q(i,'Does this imply locally measured light speed increased?','No, the local wavelength decreased.','Yes, light outran c.','Yes, frequency fixes speed alone.','Every local inertial measurement still gives c.','Compare wavelength and frequency together.'));
  },[[2,0],[0,1],[0,2],[0,0]]);
 const bending='Use a weak point lens with impact parameter b much larger than rₛ and both endpoints far from the lens. Leading deflection α ≈ 4GM/(bc²) = 2rₛ/b radians. With rₛ in km and b in thousands of km, 2 times the first number divided by the second gives mrad. ';
 install(63,'The deflected ray','Test the leading lens deflection against mass and impact parameter.',
  'A ray passes a compact lens.|Mark its initial straight direction.|Move the path farther from the center.|How much bending should remain?',
  ['At fixed lens mass, doubling a large impact parameter makes the leading deflection…','half as large.','twice as large.','unchanged.','The leading angle varies inversely with impact parameter.','Compare the denominators.'],
  ['Why is deflection not generally the observed angular image separation?','Lens, source and observer distances matter.','Images can never be separated.','Light must slow below c locally.','The geometry enters the lens equation.','Place the observer and source relative to the lens.'],
  ctrl('radius','Schwarzschild radius','1 km','2 km','4 km'),ctrl('impact','Impact parameter','10,000 km','20,000 km','40,000 km'),
  bending+'The diagram uses a thin deflecting plane with an exaggerated angle. Lens size is schematic. It shows a single deflection relative to a straight path, without solving for image locations.',
  'Increase mass and double the impact parameter. Look for two settings with equal predicted bending.',
  (a,b,p)=>{
    const r=2**a,d=10*2**b,alpha=2*r/d,y=199-24*b,drop=95*alpha;
    const trace=t=>[35+327*t,y+Math.max(0,2*t-1)*drop];
    const g=disk([198,252],23+6*a,'#2b2452',V,3)+disk([198,252],13+4*a,K,A,2)+
      seg([35,y],[367,y],B,2,'5 8')+seg([198,y],[198,252],D,2,'3 5')+
      plot(trace,24,T)+burst(...trace(p),p,A)+info(499,[['rₛ',r+' km'],['b',d+' ×10³ km']]);
    return device('Thin lens   ·   angle enlarged',g,'Deflection   ≈ '+format(alpha)+' mrad',rows([['rₛ (km)',r],['b (km)',1000*d],['Leading angle (mrad)',alpha],['Ratio rₛ/b',r/(d*1000)]]));
  },
  [N('For rₛ = 2 km and b = 20 thousand km, estimate deflection in mrad.',.2,'mrad','Two times two divided by twenty gives 0.2.','Use the scaled units.'),
   Q(1,'Would the same formula be reliable for b close to rₛ?','No, the weak-field expansion breaks down.','Yes, it is exact for all paths.','Yes, if the image is bright.','Higher corrections and strong-field trajectories matter.','Check the size of rₛ/b.')],
  i=>{
    const r=i+2,d=100*(1+i%4);
    return work('A weak lens has rₛ = '+r+' km and b = '+d+' thousand km. In these units the leading angle in mrad is twice the radius number divided by the impact number.',
      N('Leading bending angle? Round to six decimal places if needed.',2*r/d,'mrad','Divide twice the radius by the scaled impact distance.','The thousand and milli factors cancel.'),
      Q(i,'Could a different mass yield the same deflection at a different impact parameter?','Yes, preserving rₛ/b does it.','No, angle determines mass alone.','Only if light stops.','The leading result constrains a ratio.','Scale both lengths together.'));
  },
  i=>{
    const x=i+2,r=2*x;
    return work('A weak point lens produces 0.4 mrad of leading deflection at impact parameter '+5*r+' thousand km. Use α ≈ 2rₛ/b with the same scaled units.',
      N('Inferred rₛ?',r,'km','Multiply the mrad reading by the impact number and divide by two.','Solve the leading expression for radius.'),
      Q(i,'If the impact parameter estimate doubled, what would happen to inferred mass at fixed angle?','It would double.','It would halve.','It would stay fixed.','The inferred radius and mass both scale with b at fixed angle.','Hold the angle constant.'));
  });
 install(64,'A clock model under strain','Evaluate an approximation against an exact static-clock benchmark and a time-error budget.',
  'Two models predict the same clock reading.|Compare their results at several radii.|Extend the observation window without moving.|When does the approximation miss its target?',
  ['Can a small constant rate error produce a large accumulated time error?','Yes, over a long window.','No, it always cancels.','Only if the clock moves.','Elapsed error equals rate error times duration.','Keep the rate error fixed.'],
  ['What makes an approximation acceptable for a particular task?','Its error satisfies the specified tolerance.','It is easier to compute.','Its first digit looks familiar.','A declared accuracy requirement allows a testable decision.','Use the same units as the requirement.'],
  ctrl('ratio','Local ratio rₛ/r','0.0199','0.19','0.36'),clockRates,
  exterior+'The first-order weak-field estimate is L ≈ 1 − u/2. Compare against the supplied exact static rates 0.99, 0.9 and 0.8. The allowed absolute time error is 0.1 s inclusive. Both clocks cover one common distant interval. This comparison excludes orbital motion.',
  'Keep a location fixed as the window grows. Compare against the limit, then repeat at another location.',
  (a,b,p)=>{
    const u=[.0199,.19,.36][a],l=[.99,.9,.8][a],t=periods[b],exact=l*t,estimate=(1-u/2)*t,error=estimate-exact;
    const ticks=repeat(6,j=>seg([52+54*j,82],[52+54*j,262],D,1,'4 8'));
    const g=ticks+[[exact,T],[estimate,A]].map(([v,c],j)=>seg([52,130+j*87],[52+270*v*p/t,130+j*87],c,9)+pin([52+270*v*p/t,130+j*87],c)).join('')+
      info(490,[['Exact',format(exact)+' s'],['Linear',format(estimate)+' s']]);
    return device('Distant window   ·   '+t+' s',g,'Miss '+format(error)+' s   ·   '+(error<=.100000001?'Pass':'Revise'),rows([['rₛ/r',u],['Distant (s)',t],['Exact clock (s)',exact],['Linear clock (s)',estimate],['Miss (s)',error],['At most 0.1 s?',yes(error<=.100000001)]]));
  },
  [time('Exact rate 0.9, linear rate 0.905, common window 50 s. Absolute time error?',.25,'The difference of 0.005 per second accumulates over fifty seconds.','Subtract rates before multiplying.'),
   Q(1,'Would that meet a 0.1 s inclusive limit?','No, the miss exceeds the limit.','Yes, the rates look similar.','Yes, any weak-field model passes.','A quarter of a second exceeds the specified budget.','Compare elapsed errors.')],
  i=>{
    const t=10*(i+2),v=i%2 ? .19 : .36,r=i%2 ? .9 : .8,limit=t*(i%3===0 ? .025 : .003);
    const miss=t*(1-v/2-r);
    return work('At u = '+v+' a held clock has exact rate '+r+'. Use the estimate 1 − u/2 for '+t+' distant seconds. Require absolute error at most '+format(limit)+' s.',
      time('Exact elapsed time?',r*t,'Multiply the exact rate by distant duration.','Use the stated exact benchmark.'),
      time('Absolute time error?',miss,'Subtract the two accumulated times.','Multiply the rate difference by duration.'),
      Q(i,'Does the estimate pass?',miss<=limit?'Yes':'No',miss<=limit?'No':'Yes','No comparison is possible.','Compare the time miss to the stated inclusive threshold.','Use seconds for both.'));
  },
  i=>{
    const n=i+2;
    return work('A held clock has exact rate 0.9 and linear estimate 0.905. Limit absolute accumulated error to '+format(.005*n)+' s inclusive, using whole distant seconds.',
      time('Longest allowed whole-second window?',n,'Divide the allowed error by the constant rate gap of 0.005.','Equality is accepted.'),
      Q(i,'Can this static bound alone certify an orbiting clock?','No, motion contributes to the clock rate.','Yes, altitude alone always suffices.','Yes, because the bound is exact for this clock.','A moving worldline includes spatial terms and may sample different radii.','Recheck the path assumption.'));
  });
})(typeof window==='undefined'?globalThis:window);
