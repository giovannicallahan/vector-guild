/* Aerospace Engineering · U10-P04. Original interactive classroom models.
   Fictional scenarios and illustrative data. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 const value=(ask,n,why,clue='Use the stated reference units.')=>N(ask,n,'integer',why,clue);
 const count=(ask,n,unit,why,clue='Check the units and the stated assumptions.')=>N(ask,n,unit,why,clue);
 const make=(ask,correct,b,c,why,clue='Follow the rule shown in the experiment.')=>[ask,correct,b,c,why,clue];
 function Q(i,ask,key,b,c,why,clue='Track the names and values in the question.'){
   const answer=(i+ask.length)%3,options=i%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const work=(scene,...questions)=>({scene,questions});
 const ctrl=(label,...options)=>({label,options:options.map(String),initial:0});
 const step=(label,...args)=>({...ctrl(label,...args),type:'range'});
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const range=(n,f=j=>j)=>Array.from({length:n},(_,i)=>f(i));
 const round=x=>Number(x.toFixed(3));
 const T='#75f5e6',A='#ffd27e',V='#d0b5ff',B='#9fc2de',W='#f8fbff',D='#375f7e',K='#061426',P='#ff9890';
 const escape=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const xy=p=>p.map(round).join(' ');
 const path=(d,color=T,width=4,fill='none',dash='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const seg=(a,b,c,d,e)=>path('M'+xy(a)+'L'+xy(b),c,d,'none',e);
 const disk=([x,y],r,fill='none',s=D,k=2)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+round(r)+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const pin=(p,c=T)=>disk(p,12,'none',c,1)+disk(p,7,c,K)+disk([p[0]-2,p[1]-2],2,W,'none');
 const label=(x,y,s,c=W,sz=26)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+sz+'" font-weight="650">'+escape(s)+'</text>';
 const group=(x,y,g,s=1,a=0)=>'<g transform="translate('+xy([x,y])+') rotate('+round(a)+') scale('+s+')">'+g+'</g>';
 const rect=(x,y,width,height,r,fill,stroke='none',widthLine=2)=>'<rect x="'+round(x)+'" y="'+round(y)+'" width="'+round(width)+'" height="'+round(height)+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+widthLine+'"/>';
 const tick=(x,y,width,p,c=T)=>seg([x,y],[x+width,y],D,3)+seg([x,y],[x+width*p,y],c,4)+disk([x+width*p,y],4,W,K,1);

 const instrument=(title,graphic,reading,rows)=>({title,graphic,reading,rows});
 const bool=v=>v?'Yes':'No';
 const seq=[[0,0],[1,0],[1,1],[2,1]];
 const unique=xs=>new Set(xs).size;
 const sum=xs=>xs.reduce((x,y)=>x+y,0);
 const field=(x,y,name,v,c=T,width=217)=>rect(x-width/2,y-38,width,76,12,'#122a44',D)+label(x,y-7,name,B,21)+label(x,y+25,v,c,27);
 const status=(k,n,m,v,p)=>field(495,116,k,n)+field(495,239,m,v,A)+tick(425,177,140,p);
 const cycle=(c)=>Number.isSafeInteger(c)&&c>=0?c%180:0;
 function lesson(k,title,goal,cues,predict,justify,settings,seq,note,task,sim,guide,generate){
   const id='U10-P04-C0'+String(k)[0]+'-'+(k%10===4?'CAP':'T0'+k%10);
   const controls=settings.map((c,j)=>({...c,id:'abcd'[j]})),lines=cues.split('|');
   const values=indices=>Object.fromEntries(indices.map((n,j)=>[controls[j].id,n]));
   const trials=seq.slice(1).map(ns=>({values:values(ns),label:ns.map((n,j)=>controls[j].label+' '+controls[j].options[n]).join(' · ')}));
   const read=obj=>controls.map(c=>Number.isInteger(obj?.[c.id])&&c.options[obj[c.id]]!==undefined?obj[c.id]:0);
   const bg='aepanel'+k;
   const panel='<defs><radialGradient id="'+bg+'" cx="80%" cy="25%" r="88%"><stop stop-color="#215577"/><stop offset=".57" stop-color="#182e4c"/><stop offset="1" stop-color="#091a31"/></radialGradient></defs>'+
    rect(0,0,640,360,0,'url(#'+bg+')')+
    repeat(29,j=>disk([370+j*43%260,55+j*71%231],1+j%2,'#35526f','none'))+
    seg([21,52],[619,52],D,2)+seg([21,302],[619,302],D,2);
   bank[id]={id,city:id,title,goal,subject:'Aerospace Engineering',lines,controls,trials,
     prediction:Q(k,...predict),reason:Q(k+1,...justify),guide,
     transfer:i=>generate(cycle(i),false),advanced:i=>generate(cycle(i),true),
     experiment(values){
       const args=read(values),d=sim(...args,1);
       const rows=d.rows.map(([s,v])=>[s,String(v)]);
       return {rows,note,task,ready:true,model:{args}};
     },
     draw({mode='intro',values={},time=0,motion=true}={}){
       const intro=mode==='intro',t=Number.isFinite(time)?Math.min(15.999,Math.max(time,0)):0,j=Math.floor(t/4);
       const p=intro&&motion?t%4/4:1,d=sim(...(intro?seq[j]:read(values)),p);
       return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 640 360" font-family="system-ui,sans-serif">'+panel+
         label(320,37,d.title,W,28)+d.graphic+
         (intro?repeat(4,a=>seg([133+a*96,332],[203+a*96,332],a===j?T:D,6))+pin([133+j*96+70*p,332],W):label(320,340,d.reading,W,26))+'</svg>';
     }};
 }



 const list=xs=>xs.join(', ');
 const units=(ask,n,why)=>count(ask,n,'model units',why,'Use the sign and scale defined for this model.');

 const pi=Math.PI,rad=angle=>angle*pi/180;
 const pos=(x,y,r,a)=>[x+r*Math.cos(rad(a)),y-r*Math.sin(rad(a))];
 const mid=(y,s,c=W,size=23)=>label(320,y,s,c,size);
 const pct=(ask,n,why)=>count(ask,n,'%',why,'A percentage is one hundred times the fraction.');
 const deg=(ask,n,why)=>count(ask,n,'degrees',why,'Use a full circle of 360 degrees.');


 const model='Virtual classroom model. All values are illustrative. ';
 const force=(ask,n,why)=>count(ask,n,'force units',why,'Use the direction declared positive in this view.');
 const speed=(ask,n,why)=>count(ask,n,'speed units',why,'Add velocities along a common signed axis.');
 const ratio=(ask,n,why)=>count(ask,n,'ratio',why,'Use the quantities in the requested order.');
 const interval=(ask,n,why)=>count(ask,n,'time units',why,'Compare durations on the same time scale.');
 const energy=(ask,n,why)=>count(ask,n,'energy units',why,'A rate multiplied by a duration gives an energy transfer.');
 const power=(ask,n,why)=>count(ask,n,'power units',why,'Compare demand with available supply at the same time.');
 const moment=(ask,n,why)=>count(ask,n,'moment units',why,'Use force times perpendicular arm, with sign for rotation.');
 const length=(ask,n,why)=>count(ask,n,'length units',why,'Keep all lengths in the same model units.');
 const pipe=(xs,c=T,d=3,dash='')=>path('M'+xs.map(xy).join(' L'),c,d,'none',dash);
 const arrow=(x,y,dx,dy,c=W,d=4)=>{
   if(!dx&&!dy)return disk([x,y],5,c,K);
   const a=Math.atan2(dy,dx)*180/pi;
   return seg([x,y],[x+dx,y+dy],c,d)+group(x+dx,y+dy,path('M-9 -6 L0 0 L-9 6',c,d),1,a);
 };
 const track=(x,y,w,p,c=B)=>repeat(3,j=>seg([x+w*((j+p)/3),y],[x+w*((j+p)/3)+12,y],c,2));
 const clouds=(p)=>repeat(3,j=>group(63+(1-p)*39+j*101,91+17*(j%2),disk([0,0],15,'#abdacf38','none')+disk([16,5],10,'#abdacf35','none')+disk([-14,6],9,'#abdacf2e','none')))+
   path('M26 269 l81 -48 51 22 119 -48 84 64 V286 H26 Z','#356182',1,'#234366')+
   path('M26 286 l46 -22 62 8 95 -37 94 25 36 -5 V286 Z','#5699a9',1,'#275f70');
 function glider(x,y,pitch=0,roll=0,s=1){
   const plane=path('M-76 -7 L-99 -32 L-77 -32 L-49 -8 L7 -7 Q70 -16 95 0 Q86 15 22 11 L-90 2 L-99 -4 Z',K,3,'#d4e8f2')+
     path('M34 -8 Q57 -17 76 -6 L65 -3 L32 -3 Z','#233554',2,'#4f8fa4')+
     path('M-85 -6 L-95 -28 H-79 L-56 -6 Z',K,2,A)+
     path('M-94 0 Q20 4 89 1 Q79 11 40 10 L-82 2 Z','#49749a',1,'#7199bc')+
     group(6,0,path('M-15 -1 L-63 -38 L-41 -40 L22 -3 L-37 45 L-58 43 L-16 2 Z',K,2,'#95ccd9')+path('M-13 1 L18 -2 L-39 44 H-55 Z',B,1,W)+seg([-43,34],[-28,34],A,5),1,roll);
   return group(x,y,plane,s,-pitch);
 }
 const flight=(l,t,p)=>clouds(p)+glider(190,176,0,0,.77)+
   arrow(190,142,0,-l*6,T)+arrow(190,210,0,48,P)+arrow(271,176,10*t,0,A)+arrow(109,176,-50,0,V);
 const forceQ=i=>Q(i,'What does zero net force imply for motion in an inertial frame?', 'Velocity stays constant.','Every force must disappear.','The object must be stationary.','A zero vector sum permits rest or motion at constant velocity.');
 const attitudeQ=i=>Q(i,'Why can the nose point above the horizon during a descent?', 'Orientation and the direction of motion are distinct.','The nose must follow the path exactly.','A descent must always be vertical.','Pitch describes the body. Path angle describes the velocity.');
 const frameQ=i=>Q(i,'Why do airspeed and speed over the ground sometimes differ?', 'The air itself moves relative to the ground.','Ground velocity never depends on wind.','Changing the observer always changes the forces.','Use vector addition in a common frame. A uniform wind can change ground velocity at a fixed airspeed.');
 const levelQ=i=>Q(i,'Which check is still needed before calling a moving airplane fully steady and level?', 'Check zero vertical speed and rotational balance as well.','Only check that the wings look level.','Check that no force is acting.','Force balance alone permits a constant descent or rotation. A steady level state also needs suitable initial velocity and no rotation or unbalanced moment.');
 lesson(11,'Four arrows','Resolve the net force on a virtual airplane along two perpendicular axes.',
  'Meet a powered glider with four arrows.|Match each arrow with its opposite.|Change one force at a time.|Which way would velocity start changing?',
  make('Can several forces act with zero resultant?', 'Yes, if they cancel by direction.','No, more forces always accelerate an object.','Only if the object has no mass.','Vector addition accounts for direction.'),
  make('What quantity responds directly to a net force?', 'Acceleration','Distance already traveled','Mass','A net force changes velocity over time.'),
  [ctrl('Lift',6,8,10),ctrl('Thrust',5,7)],seq,
  model+'For this powered model at a horizontal instant, lift points up, weight eight down, thrust right and drag five left. Positive is up or right. Compare arrow lengths along each axis separately.',
  'Match the vertical forces. Change thrust without changing lift, then change lift. Find the two net components in each state.',
  (a,b,p)=>{
    const l=6+2*a,t=5+2*b;
    return instrument('Lift '+l+'   ·   thrust '+t,flight(l,t,p)+status('Net up',l-8,'Net right',t-5,p),'Weight 8   ·   drag 5',
      [['Lift',l],['Weight',8],['Thrust',t],['Drag',5],['Net up',l-8],['Net right',t-5]]);
  },
  [force('Lift six and weight eight. Signed net upward force?',-2,'Upward minus downward gives negative two.'),forceQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('Forces are upward lift '+n*2+', downward weight '+n+'.'+(r?' Forward thrust is '+h+' and backward drag is '+(n+h)+'.':''),
      force('Net upward?',n,'Subtract weight from lift.'),...(r?[force('Net forward?',-n,'Subtract drag from thrust.')]:[]),forceQ(i));
  });
 lesson(12,'The nose and the path','Distinguish pitch from the direction of motion in the air.',
  'Mark the body with a stripe.|Trace the path through still air.|Change the attitude above the horizon.|Do both lines always tilt together?',
  make('Does positive pitch guarantee a climb?', 'No, the path may slope downward.','Yes, orientation fixes velocity.','Only when the wing disappears.','These are separate measurements.'),
  make('Which line describes orientation?', 'The body reference line','The velocity alone','The ground track alone','Read the body against the local horizon.'),
  [ctrl('Pitch °',-5,0,10),ctrl('Air path °',0,-5)],seq,
  model+'Read both angles from the rightward horizon, positive upward. The cyan ray follows the body. The amber arrow marks air-relative velocity. The signed separation is pitch minus path angle. The two settings represent snapshots.',
  'Set pitch to zero and compare both paths. Then point the nose up while the path still slopes down. Read the signed separation.',
  (a,b,p)=>{
    const u=[-5,0,10][a],v=-5*b,q=pos(184,171,157,v);
    const g=clouds(p)+seg([30,171],[351,171],W,2,'6 6')+glider(184,171,u,0,.76)+
      seg(pos(184,171,-136,u),pos(184,171,144,u),T,4)+arrow(184,171,q[0]-184,q[1]-171,A,3);
    return instrument('Body and velocity',g+status('Pitch',u+'°','Air path',v+'°',p),'Separation   ·   '+(u-v)+'°',
      [['Pitch (°)',u],['Air path (°)',v],['Separation (°)',u-v]]);
  },
  [deg('Pitch ten degrees and air path minus five. Pitch minus path?',15,'Subtracting a negative path increases the separation.'),attitudeQ(1)],
  (i,r)=>{
    const n=2*i+4,h=i%2+2;
    return work('Angles are in tenths of a degree above the horizon. Body pitch is '+n+' and air path angle is '+(r?-h:h)+'.'+(r?' A second snapshot raises both by '+h+' tenths.':''),
      count('Initial pitch minus path?',n+(r?h:-h),'tenths of a degree','Use signed angles.'),...(r?[count('Later separation?',n+h,'tenths of a degree','The common shift cancels in the difference.')]:[]),attitudeQ(i));
  });
 lesson(13,'Two moving frames','Compose signed velocities relative to air and ground in a one-dimensional snapshot.',
  'Follow one glider through moving air.|Compare its motion with the ground.|Now change the wind direction.|Which reference frame has changed?',
  make('Can the same airspeed give different ground speeds?', 'Yes, with different winds.','No, the two are always equal.','Only in a vertical climb.','The air moves relative to the ground.'),
  make('How do we keep direction in this model?', 'Use signed velocities along one axis.','Add the absolute speeds in every case.','Ignore the wind direction.','Opposing velocities subtract when they have opposite signs.'),
  [ctrl('Wind',-2,0,2),ctrl('Through air',4,6)],seq,
  model+'Right is positive. Ground velocity equals velocity through air plus wind relative to ground. The upper arrow is air-relative velocity, the middle mark is wind and the lower arrow is ground velocity. Wind is uniform.',
  'Compare opposite winds at the same airspeed. Find two settings with identical ground velocity but different airspeed.',
  (a,b,p)=>{
    const v=4+2*b,h=2*a-2;
    const g=clouds(p)+glider(137,127,0,0,.48)+arrow(85,164,25*v,0,T)+arrow(152,203,25*h,0,A)+arrow(85,252,25*(v+h),0,W);
    return instrument('Moving air   ·   right positive',g+status('Through air',v,'Wind',h,p),'Over ground   ·   '+(v+h),
      [['Wind',h],['Through air',v],['Over ground',v+h]]);
  },
  [speed('Air-relative speed six to the right, wind two to the left. Ground velocity?',4,'Six plus negative two gives four.'),frameQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('Right is positive. Air-relative velocity is '+(n+h)+' and wind relative to the ground is '+(-h)+'.'+(r?' A later record has the same air-relative velocity and a wind of '+h+'.':''),
      speed('First ground velocity?',n,'Combine signed velocities.'),...(r?[speed('Later ground velocity?',n+2*h,'The wind now points right.')]:[]),frameQ(i));
  });
 lesson(14,'Level or just steady?','Separate translational force balance from level flight and rotational equilibrium.',
  'An aircraft crosses the horizon.|Read its speed and force ledgers.|Check both vertical and horizontal motion.|What evidence would establish level flight?',
  make('Is constant velocity enough to prove level motion?', 'No, constant velocity can include descent.','Yes, if horizontal speed is positive.','Yes, all balanced flights are level.','Level flight requires zero vertical velocity.'),
  make('What else prevents changes in orientation here?', 'Zero angular rate and zero net moment','A large thrust alone','An increasing ground speed','The rotational state needs a separate check.'),
  [ctrl('Lift',6,8,10),ctrl('Moment','Zero','Positive')],seq,
  model+'This powered snapshot begins with horizontal motion, zero vertical speed and no rotation. Thrust equals drag at five, weight is eight. The ring shows whether a moment would start a rotation. A steady level state here requires balanced forces and zero moment.',
  'Find the balanced setting, then add a moment without changing lift. Check whether equal forces alone keep this initial state unchanged.',
  (a,b,p)=>{
    const l=6+2*a;
    return instrument('A horizontal instant',flight(l,5,p)+(b?path('M107 129 Q171 66 263 122',A,4)+arrow(126,114,-19,15,A):'' )+
      status('Net up',l-8,'Moment',b?'Positive':'Zero',p),'Stays steady and level   ·   '+bool(!b&&a===1),
      [['Lift',l],['Net up',l-8],['Net forward',0],['Moment',b?'Positive':'Zero'],['Steady level',bool(!b&&a===1)]]);
  },
  [force('For level steady motion in this model with weight eight, what lift is required?',8,'Vertical forces balance.'),levelQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Horizontal motion starts with zero vertical speed and zero rotation. Weight is '+n+', drag is '+h+'. Lift opposes weight and thrust opposes drag. The net moment is '+(r?'nonzero.':'zero.'),
      force('Lift needed to cancel weight?',n,'Match the vertical force.'),force('Thrust needed to cancel drag?',h,'Match the horizontal force.'),
      Q(i,'With both forces matched, does the initial state persist?',r?'No, rotation begins.':'Yes, under the fixed assumptions.',r?'Yes, under the fixed assumptions.':'No, rotation begins.','No, because any velocity demands a forward net force.','A nonzero moment can change rotation even with no net force.'),levelQ(i));
  });


 const pressureQ=i=>Q(i,'Why use pressure over an area instead of a single pressure reading?', 'The net force depends on how pressure varies across the surface.','One point measures every airfoil exactly.','Only the lower surface can exert force.','Each patch contributes a force. This flat-panel model uses uniform pressures on opposite faces.');
 const stallQ=i=>Q(i,'Why can increasing the angle eventually reduce lift?', 'Flow separation can grow and alter the pressure distribution.','The air loses all mass.','Lift must increase without limit at every angle.','Real stall depends on the wing and flow conditions. The peak here belongs to one fictional curve.');
 const dragQ=i=>Q(i,'When does doubling speed give four times the drag in this model?', 'When density, area and drag coefficient stay fixed.','For every aircraft at every speed regardless of flow.','Only when speed is zero.','The speed enters squared, but the other factors can change in real flow.');
 const ratioQ=i=>Q(i,'Why can the best lift-to-drag ratio occur before maximum lift?', 'Drag can rise faster than lift.','Drag stays fixed for all angles.','The largest force automatically has the best ratio.','A ratio rewards useful lift relative to its drag cost. Compare both columns.');
 const angles=[0,4,8,12,16],lift=[0,.4,.8,1,.65],drag=[.06,.08,.1,.2,.325];
 const angleCtrl=step('Angle °',...angles);
 const windCtrl=ctrl('Air speed',1,2);
 const tunnelNote=model+'A fictional symmetric wing uses measured-style coefficients at five angles. Angle of attack is the angle between the wing chord and the air-relative path. For this virtual tunnel, force equals coefficient times forty times speed squared. Area and density are fixed. The flow drawing illustrates attached or separating flow qualitatively. ';
 function airfoil(x,y,angle,s=1){
   return group(x,y,path('M-104 0 Q-99 -39 0 -21 L111 0 L0 21 Q-99 39 -104 0 Z',K,4,'#acd7dc')+
     path('M-103 0 Q-86 -29 0 -18 L105 0 Q-69 -5 -103 0 Z',B,1,W)+
     seg([-125,0],[131,0],A,3,'7 5')+disk([0,0],5,T,K),s,angle);
 }
 function tunnel(a,b,p){
   const detached=a===4,theta=angles[a],s=b+1;
   return rect(28,77,329,205,13,K,D)+repeat(6,j=>{
      const up=j<3,y=up?99+j*29:199+(j-3)*29,k=up?Math.min(120,y-12-a*3):Math.max(y+12,223);
      const d='M35 '+y+' Q73 '+y+' 91 '+k+' T206 '+(up?k+4:k+8)+' Q284 '+(up&&detached?k-10:k+20)+' 351 '+(up&&detached?y-6:y);
      return path(d,up?B:T,1.8,'none','5 4')+track(42,y,35,(p*s+j/6)%1,up?B:T);
    })+airfoil(183,177,theta,.91)+
      (detached?repeat(2,j=>group(275+38*j,132+15*j,path('M-16 4 C-24 -21 22 -20 15 5 C10 17 -11 13 -4 -1',P,3),.85,p*360)):'');
 }
 lesson(21,'Two faces of a panel','Use a pressure difference and a surface area to account for a normal force.',
  'Inspect both faces of a flat panel.|Compare the arrows pressing inward.|Change the area under that pressure.|How do all the contributions combine?',
  make('Can equal nonzero pressures give zero net force?', 'Yes, on opposite equal faces.','No, all pressure arrows point upward.','No, equal pressures must double the force.','Pressure on opposing faces acts in opposite directions.'),
  make('What turns a uniform pressure into a force magnitude?', 'Multiply by the exposed area.','Divide by the area again.','Add the area to pressure.','Pressure is force per unit area.'),
  [ctrl('Lower pressure',2,4,6),ctrl('Area',1,2)],seq,
  model+'Use a horizontal flat panel with uniform upper pressure four and a selectable lower pressure. Subtract upper from lower pressure, then multiply by area for net upward force. The paired arrows show opposing forces. A curved wing would need contributions from many different patches.',
  'Match the two pressures. Change the area, then raise the lower pressure. Check the sign and size of the resulting force.',
  (a,b,p)=>{
    const lo=2+2*a,A0=1+b,n=3*A0;
    const g=rect(181-A0*69,166,138*A0,22,5,W,K)+repeat(n,j=>{
      const x=181+(j-(n-1)/2)*45;
      return arrow(x,108,0,48,A)+arrow(x,198+12*lo,0,-12*lo,T)+disk([x,115+32*p],3,W,K);
    });
    return instrument('Flat panel   ·   area '+A0,g+status('Upper',4,'Lower',lo,p),'Net upward force   ·   '+(lo-4)*A0,
      [['Upper pressure',4],['Lower pressure',lo],['Area',A0],['Net upward',(lo-4)*A0]]);
  },
  [force('Lower pressure six, upper four, area two. Net upward force?',4,'Two units of pressure act over area two.'),pressureQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A flat patch has area '+h+'. Uniform pressure is '+(n+h)+' below and '+h+' above.'+(r?' A second patch adds a downward force of '+n+'.':''),
      force('First patch net upward force?',h*n,'Multiply the pressure difference by area.'),...(r?[force('Combined net upward force?',(h-1)*n,'Subtract the downward contribution.')]:[]),pressureQ(i));
  });
 lesson(22,'Beyond the lift peak','Explore a virtual wind tunnel and locate the change from rising to falling lift.',
  'Watch the wing turn in the stream.|Raise its angle a little more.|Look for changes above the wing.|Does greater angle always mean greater lift?',
  make('Can a wing at a higher angle produce less lift?', 'Yes, past a lift peak.','No, lift always grows linearly.','No, air must remain attached at all angles.','There can be a maximum lift coefficient before separated flow reduces it.'),
  make('Which comparison isolates angle in the tunnel?', 'Hold airspeed and the wing fixed.','Double airspeed and change angle together.','Compare two wings at unknown speeds.','Keep density, area and speed fixed while varying angle.'),
  [angleCtrl,windCtrl],[[0,0],[2,0],[3,0],[4,0]],
  tunnelNote+'The five lift coefficients in order are 0, 0.4, 0.8, 1 and 0.65. The nose of the section is on the left. The last setting shows a separated wake.',
  'At speed one, move from eight to twelve to sixteen degrees. Record the peak and the change beyond it. Repeat at speed two. Compare the force, not just the drawing.',
  (a,b,p)=>{
    const s=b+1,L=round(lift[a]*40*s*s);
    return instrument('Wind tunnel   ·   speed '+s,tunnel(a,b,p)+status('Angle',angles[a]+'°','Lift',L,p),'Lift coefficient   ·   '+lift[a],
      [['Angle (°)',angles[a]],['Air speed',s],['Lift coefficient',lift[a]],['Lift',L],['Flow sketch',a===4?'Broad separated wake':'Mostly attached']]);
  },
  [force('At speed one, lift falls from forty to twenty-six. Size of the decrease?',14,'Subtract the later reading from the peak.'),stallQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A fictional angle sweep at fixed speed shows lift '+n*2+' at one setting, '+n*4+' at the next and '+n*3+' at the largest angle.'+(r?' A repeat multiplies every reading by '+h+'.':''),
      force('How much lift is lost from the sampled peak to the final setting?',n,'Locate the largest of the three readings first.'),...(r?[force('Repeat sweep loss?',n*h,'Scale both readings by the common factor.')]:[]),stallQ(i));
  });
 lesson(23,'The cost of speed','Separate the speed-squared term in drag from changes in the coefficient.',
  'Hold a wing at one angle.|Send a faster stream past it.|Then change the wing angle too.|Which comparison isolates speed alone?',
  make('At fixed drag coefficient, what happens when speed doubles?', 'Drag quadruples.','Drag doubles exactly.','Drag becomes zero.','The speed factor is squared.'),
  make('Why can a different angle change drag at fixed speed?', 'The drag coefficient can change.','Air density must become zero.','Changing angle always halves the wing area.','Geometry and flow affect drag.'),
  [angleCtrl,windCtrl],[[1,0],[2,0],[2,1],[3,1]],
  tunnelNote+'The five drag coefficients in order are 0.06, 0.08, 0.10, 0.20 and 0.325. Drag opposes air-relative motion. The arrow follows the stream toward the right.',
  'At eight degrees compare both speeds. Now increase angle with speed fixed. Explain which factor changed in each comparison.',
  (a,b,p)=>{
    const s=1+b,d=round(drag[a]*40*s*s);
    return instrument('Drag   ·   speed '+s,tunnel(a,b,p)+arrow(174,179,25+d*2,0,P)+status('Angle',angles[a]+'°','Drag',d,p),'Drag coefficient   ·   '+drag[a],
      [['Angle (°)',angles[a]],['Air speed',s],['Drag coefficient',drag[a]],['Drag',d]]);
  },
  [force('With coefficient fixed, speed doubles from a drag reading of four. New drag?',16,'Square the speed ratio before multiplying.'),dragQ(0)],
  (i,r)=>{
    const n=i+4,h=2+i%3;
    return work('Original drag is '+n+'. At fixed area and density the speed multiplier is '+h+'. Drag scales as coefficient times speed squared.'+(r?' A later change halves the coefficient at this new speed.':''),
      force('Drag after the speed change alone?',n*h*h,'Use the squared speed multiplier.'),...(r?[force('After both changes?',n*h*h/2,'Apply the coefficient change to the new value.')]:[]),dragQ(i));
  });
 const polar=(a,p)=>{
   const point=(j,l)=>[57+69*j,247-142*l[j]];
   return rect(36,80,322,184,10,K,D)+repeat(5,j=>label(57+69*j,288,angles[j]+'°',B,18))+
     [lift,drag].map((xs,k)=>pipe(range(5,j=>point(j,xs)),k?A:T,4,k?'5 4':'')+
       repeat(5,j=>{const [x,y]=point(j,xs);return k?rect(x-5,y-5,10,10,1,A,K):disk([x,y],5,T,K);})).join('')+
     seg([57+69*a,86],[57+69*a,254],W,2,'4 4')+pin(point(a,lift),W)+disk([57+276*p,90],4,W,K);
 };
 lesson(24,'The useful ratio','Compare lift and drag curves rather than choosing the highest lift alone.',
  'Two curves describe one wing.|Track the circles and squares together.|Compare each pair at one angle.|Which setting gives more lift per drag?',
  make('Is the largest lift always the best lift per drag?', 'No, drag must be compared too.','Yes, drag cannot change.','Yes, the ratio ignores drag.','Compare lift divided by drag at each setting.'),
  make('Which factors cancel in this ideal ratio?', 'The common area, density and speed factors','The two different coefficients','Only the drag force','Both forces share the same scaling term.'),
  [angleCtrl,windCtrl],[[1,0],[2,0],[3,0],[4,1]],
  tunnelNote+'Circles mark lift coefficient, squares mark drag coefficient on the same scale from zero to one. Divide lift by drag at a single setting. A steady ideal glider in still air has horizontal distance per vertical loss equal to this ratio.',
  'Compare eight and twelve degrees. Identify which gives the larger lift and which gives the larger ratio. Switch speeds and check whether the same angle wins.',
  (a,b,p)=>{
    const k=40*(1+b)**2,L=round(k*lift[a]),d=round(k*drag[a]),q=round(L/d);
    return instrument('Coefficient curves   ·   speed '+(b+1),polar(a,p)+status('Lift',L,'Drag',d,p),angles[a]+'°   ·   lift per drag '+q,
      [['Angle (°)',angles[a]],['Air speed',1+b],['Lift',L],['Drag',d],['Lift per drag',q]]);
  },
  [ratio('At one setting lift is thirty-two and drag is four. Lift per drag?',8,'Divide lift by drag.'),ratioQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('One fictional wing has lift '+8*n+' and drag '+n+' at A. At B it has lift '+10*n+' and drag '+2*n+'.'+(r?' Both force columns in a second sweep are multiplied by '+h+'.':''),
      force('Lift gained from A to B in the first sweep?',2*n,'Subtract the first lift from the second.'),ratio('Lift per drag at B?',5,'Compare forces at the same setting.'),...(r?[force('Lift gained on repeat?',2*n*h,'Scale the difference by the common multiplier.')]:[]),
      Q(i,r?'Which setting has the better ratio on repeat?':'Which has the better ratio?', 'A','B','Tied','Eight at A is greater than five at B. A common multiplier cancels.'),ratioQ(i));
  });

 const budgetQ=i=>Q(i,'Why compare available energy with power multiplied by duration?', 'A rate alone does not give the total used.','A short observation always consumes more than a long one.','Power and energy are interchangeable labels.','Energy use accumulates over time. The model keeps a separate reserve.');
 const glideQ=i=>Q(i,'What can change horizontal travel over the ground for the same still-air glide ratio?', 'A moving air mass','The name of the glider','Relabeling the same axes','Through-air performance and motion over the ground need separate frames.');
 const densityQ=i=>Q(i,'Can an unchanged speed and angle give different lift in this model?', 'Yes, density is another factor.','No, velocity determines every aerodynamic force.','Only if gravity changes.','At fixed area, speed and lift coefficient, lift scales with air density.');
 const enduranceQ=i=>Q(i,'Does the greatest endurance always imply the greatest distance?', 'No, distance also depends on speed over the ground.','Yes, travel speed cannot vary.','Yes, endurance is another word for length.','A lower power demand can support more time while a faster mode covers more distance.');
 const pack=(total,saved,spent,p)=>{
   const n=Math.min(total,Math.floor(spent*p));
   return rect(37,126,291,102,13,K,B,3)+rect(328,161,17,32,4,B)+
     repeat(total,j=>rect(47+j*271/total,140,271/total-2,74,2,j<saved?A:j>=total-n?D:T))+
     label(182,107,'Energy allocation',W,22)+label(181,267,'Reserve   ·   '+saved,A,20);
 };
 lesson(31,'A finite energy store','Separate the energy used in a time interval from a reserved portion of the store.',
  'Read the virtual glider’s energy store.|Mark a small reserve in amber.|Let the onboard model run.|How much usable energy remains?',
  make('Should the reserved amount count toward available energy here?', 'No, it is set aside.','Yes, it doubles the total.','Only if power is constant.','The exercise tracks usable and reserved portions separately.'),
  make('How is constant power converted to energy?', 'Multiply by duration.','Add duration to power.','Divide time by the energy store.','Energy is the accumulation of power over the interval.'),
  [ctrl('Duration',1,2,3),ctrl('Draw',2,4)],seq,
  model+'A store contains sixteen energy units, including four marked as reserve. The cyan cells are still available and the dark cells have been spent. The constant draw is energy per time unit. Ignore all other transfers.',
  'Compare two durations at the same draw. Then increase the draw. Find where all usable energy is spent while the reserve remains.',
  (a,b,p)=>{
    const t=1+a,k=2+2*b,e=k*t;
    return instrument('Draw '+k+'   ·   time '+t,pack(16,4,e,p)+status('Used',e,'Still usable',12-e,p),'Total left   ·   '+(16-e),
      [['Duration',t],['Draw',k],['Spent',e],['Reserved',4],['Still usable',12-e],['Total left',16-e]]);
  },
  [energy('Sixteen stored with four reserved. After spending eight, how much is still usable?',4,'Subtract both the spent energy and the reserve.'),budgetQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A virtual store has '+(2*n*h+h)+' energy units. Draw is '+n+' per interval for '+h+' intervals.'+(r?' Keep '+h+' units reserved.':''),
      energy('Used?',n*h,'Accumulate the stated draw.'),...(r?[energy('Still usable outside the reserve?',n*h,'Remove both reserve and consumption.')]:[]),budgetQ(i));
  });
 lesson(32,'Through still air','Translate a still-air glide ratio into a horizontal distance for a given vertical loss.',
  'A glider trades height for distance.|Read the vertical change in height.|Compare two paths on one scale.|Which path stretches farther across?',
  make('What does a higher glide ratio mean at the same vertical loss?', 'More horizontal distance in still air','A steeper path','A guaranteed climb','The ratio is horizontal travel divided by positive height lost.'),
  make('Why specify still air?', 'The surrounding air can also move over the ground.','Still air means no air-relative speed.','Gravity stops acting in wind.','The ratio describes the ideal path in the surrounding air.'),
  [ctrl('Glide ratio',2,4,6),ctrl('Height lost',2,4)],seq,
  model+'Use a straight descent at constant velocity in still air. Multiply the height lost by the horizontal-to-vertical glide ratio. The drawing exaggerates vertical distance for comparison.',
  'Compare horizontal travel for a fixed loss, then double the loss at a fixed ratio. Look for two paths that cover the same distance.',
  (a,b,p)=>{
    const h=2+2*b,r=2+2*a,x=h*r;
    const g=clouds(p)+pipe([[51,102],[51,102+34*h],[51+12*x,102+34*h]],A,2,'5 4')+
      seg([51,102],[51+12*x,102+34*h],W,3)+glider(51+12*x*p,102+34*h*p,-Math.atan2(34*h,12*x)*180/pi,0,.27);
    return instrument('Still-air glide',g+status('Height lost',h,'Glide ratio',r,p),'Horizontal travel   ·   '+x,
      [['Glide ratio',r],['Height lost',h],['Horizontal travel',x]]);
  },
  [length('A ratio of four and a height loss of two give what horizontal distance?',8,'Four horizontal units for each vertical one.'),glideQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A virtual glider travels '+h+' units horizontally per unit of height lost. It loses '+n+' units of height.'+(r?' The moving air also carries it backward by '+n+' units over that interval.':''),
      length('Horizontal travel relative to the air?',n*h,'Use the glide ratio first.'),...(r?[length('Horizontal travel over the ground?',n*(h-1),'Subtract the backward drift once.')]:[]),glideQ(i));
  });
 lesson(33,'Air in the model','Separate air density from speed when comparing a lift reading.',
  'Return to the chamber around this wing.|Change the air density in the model.|Compare readings at a fixed speed.|Now examine a second speed.',
  make('Does lower density affect lift if other factors stay fixed?', 'Yes, the lift decreases.','No, lift is independent of density.','It always reverses lift.','At fixed speed and coefficient, density is a multiplier.'),
  make('Why hold the angle fixed here?', 'Keep the chosen coefficient fixed.','Set gravity to zero.','Remove the wing area.','This simple model treats coefficient as constant for the comparison.'),
  [ctrl('Relative density',1,.75,.5),ctrl('Air speed',1,2)],seq,
  model+'Lift equals eight times relative density times speed squared. The dots illustrate relative density at one instant. Other flow effects on the lift coefficient are omitted.',
  'Change density at speed one. Compare those same densities at speed two. Separate the linear density effect from the squared speed effect.',
  (a,b,p)=>{
    const d=1-.25*a,s=1+b,L=8*d*s*s;
    const g=rect(35,82,317,187,13,K,D)+repeat(64*d,j=>disk([46+(j*71+39*p*s)%290,95+(j*127)%165],3,B,'none'))+
      airfoil(186,175,6,.79)+arrow(176,153,0,-14-L*1.5,T);
    return instrument('Density comparison',g+status('Density',d,'Air speed',s,p),'Lift   ·   '+L,
      [['Relative density',d],['Air speed',s],['Lift',L]]);
  },
  [force('Lift is eight at reference density. At half density and unchanged speed?',4,'Halving only density halves lift.'),densityQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('At reference density and fixed speed a wing shows lift '+2*n+'. First halve density.'+(r?' Then multiply airspeed by '+h+'.':'')+' Lift scales with density times speed squared.',
      force('Lift after the density change only?',n,'Scale by the density ratio.'),...(r?[force('Lift after both changes?',n*h*h,'Apply the squared speed ratio to the new reading.')]:[]),densityQ(i));
  });
 const modes=['Slow','Cruise','Fast'];
 lesson(34,'Two kinds of performance','Compare duration and modeled distance across power and speed pairs from one fictional performance map.',
  'Three modes share one energy allowance.|Read the draw of each mode.|Compare endurance with distance traveled.|Would both measures pick the same mode?',
  make('Which mode maximizes time for fixed usable energy?', 'The one with lowest constant draw','Always the fastest','The one with highest draw','Divide energy by the consumption rate.'),
  make('What else is needed to compare distance?', 'Speed in the chosen frame','Only the reserve color','No other quantity','For constant ground velocity, distance is speed times time.'),
  [ctrl('Mode',...modes),ctrl('Usable',24,12)],seq,
  model+'The map gives speed and power pairs. Slow uses 1 and 2, Cruise uses 3 and 4, Fast uses 4 and 8. Divide usable energy by power for duration, then multiply by speed for distance. Assume no wind and no other losses.',
  'Use one energy allowance to rank the modes by time and then distance. Change the allowance and test whether the ranking changes.',
  (a,b,p)=>{
    const v=[1,3,4][a],k=2**(1+a),e=24-12*b,t=e/k,d=t*v;
    const g=clouds(p)+repeat(3,j=>{const x=46+e*14*[.5,.75,.5][j];return seg([46,128+j*57],[x,128+j*57],a===j?T:D,5)+
      (a===j?glider(46+(x-46)*p,128+j*57,0,0,.34):disk([x,128+j*57],6,B,K));});
    return instrument(modes[a]+'   ·   usable '+e,g+status('Duration',t,'Distance',d,p),'Speed '+v+'   ·   draw '+k,
      [['Mode',modes[a]],['Usable',e],['Speed',v],['Power',k],['Duration',t],['Distance',d]]);
  },
  [interval('Cruise uses power four. With twenty-four usable energy units, what duration is available?',6,'Divide the allowance by the power.'),enduranceQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('Two modes share a usable energy allowance of '+2*n*h+'. Mode A uses power '+h+' at speed one. Mode B uses power '+2*h+' at speed '+(r?3:2)+'. Assume no wind.',
      interval('Duration in A?',2*n,'Divide by draw.'),interval('Duration in B?',n,'The higher draw shortens duration.'),
      ...(r?[length('Distance in B?',3*n,'Multiply its duration by its speed.')]:[]),
      Q(i,'Which travels farther?',r?'Mode B':'Tied',r?'Tied':'Mode B','Mode A','Compare speed times duration, not time alone.'),enduranceQ(i));
  });

 const momentQ=i=>Q(i,'Why can an equal force produce a different turning effect?', 'The perpendicular distance to its line of action can change.','Every force produces the same moment.','Only speed determines rotation.','The moment includes the perpendicular arm. A force through the pivot produces no moment about it.');
 const trimQ=i=>Q(i,'Does a zero moment at one attitude prove recovery after a disturbance?', 'No, nearby responses must be checked.','Yes, balance proves decay of all disturbances.','No, a zero moment requires zero lift.','Trim describes one state. Stability concerns behavior after a change.');
 const responseQ=i=>Q(i,'Which evidence supports damping in this oscillating trace?', 'Successive absolute peaks get smaller.','It crosses the center line once.','Each later peak is taller.','An undamped oscillation also crosses zero. Compare the envelope over time.');
 const recoveryQ=i=>Q(i,'What does one successful simulated recovery establish?', 'It met this criterion for the tested disturbance.','It is safe in every condition.','All perturbations vanish after one cycle.','Conclusions apply to this model and the tested cases. Other disturbances may behave differently.');
 const balance=(a,b,p)=>glider(185,184,0,0,1.13)+disk([185,184],9,W,K)+
     path('M165 230 L185 203 L205 230 Z',B,3,K)+
     arrow(185-35*a,85,0,70,A)+arrow(185+35*b,85,0,70,T)+
     tick(72,268,221,p);
 lesson(41,'Turn about a point','Use signed moments to compare turning effects of forces about a pivot.',
  'Find the pivot beneath this glider.|A downward force acts beside it.|Move the force across the pivot.|How does its turning effect change?',
  make('Can equal downward forces turn in opposite directions?', 'Yes, on opposite sides of a pivot.','No, downward always turns clockwise.','Only if their magnitudes differ.','The side of the pivot matters.'),
  make('What happens when the line of action passes through the pivot?', 'The moment about that pivot is zero.','The moment doubles.','The entire force disappears.','A zero perpendicular distance gives a zero moment.'),
  [ctrl('Offset',-2,0,2),ctrl('Downward force',2,4)],seq,
  model+'Left offsets are negative and right offsets positive. A downward force to the left produces a positive counterclockwise moment. Multiply the offset by negative force magnitude. The pivot symbol is a reference point, not a mechanical support design.',
  'Compare equal offsets on opposite sides. Test an offset of zero. Then compare two force magnitudes at the same nonzero offset.',
  (a,b,p)=>{
    const x=2*a-2,f=2+2*b;
    const g=glider(186,184,0,0,1.11)+disk([186,184],9,W,K)+arrow(186+36*x,151-16*f,0,16*f,A)+tick(72,258,221,p);
    return instrument('Counterclockwise positive',g+status('Offset',x,'Force down',f,p),'Signed moment   ·   '+(-x*f),
      [['Offset',x],['Force down',f],['Moment',-x*f]]);
  },
  [moment('A downward force of four acts two units to the right. Signed moment?',-8,'The direction is clockwise, counted negative.'),momentQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('Positive is counterclockwise. A downward force '+n+' acts '+h+' units left of the pivot.'+(r?' A force '+n+' downward also acts one unit to the right.':''),
      moment('First moment?',n*h,'The left force is counterclockwise.'),...(r?[moment('Net moment?',n*(h-1),'Subtract the clockwise moment.')]:[]),momentQ(i));
  });
 lesson(42,'Trim the moment ledger','Identify zero net pitching moment at one idealized state and separate it from stability.',
  'Two loads turn in opposite directions.|Read the moment of each load.|Compare their perpendicular distances carefully.|What would balance this single state?',
  make('Can pitching moments cancel while a force still acts?', 'Yes, moment and force sums are different.','No, both must vanish together.','Only if all forces are zero.','Force balance and moment balance need separate checks.'),
  make('What does trim mean in this isolated pitch model?', 'Zero net pitching moment at the selected condition','Guaranteed recovery from all disturbances','Equal speeds in every reference frame','Trim alone cannot establish stability.'),
  [ctrl('Left arm',1,2,3),ctrl('Right arm',1,2)],seq,
  model+'Two downward forces of two units act on opposite sides. The left force gives a positive counterclockwise moment and the right a negative one. Account only for these two moments about the marked point. Other force balance is outside this view.',
  'Find two different balanced cases. Disturb one arm and compare the new signed moment. Explain why a balanced snapshot is only the beginning of a recovery test.',
  (a,b,p)=>{
    const l=1+a,r=1+b,m=2*(l-r);
    return instrument('Two equal downward forces',balance(l,r,p)+status('Left arm',l,'Right arm',r,p),'Net moment '+m+'   ·   trim '+bool(!m),
      [['Left arm',l],['Right arm',r],['Left moment',2*l],['Right moment',-2*r],['Net moment',m],['Trim',bool(!m)]]);
  },
  [moment('Left moment positive six, right moment negative four. Net moment?',2,'Sum the signed contributions.'),trimQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A model has a counterclockwise moment '+n*h+' and a force '+h+' producing a clockwise moment with perpendicular arm '+(n-1)+'. Counterclockwise is positive.'+(r?' A revised balance keeps the force fixed but changes its arm.':''),
      moment('Clockwise moment magnitude?',h*(n-1),'Use the force and arm.'),...(r?[length('Replacement arm for exact balance?',n,'Divide the opposing moment by the force.')]:[moment('Signed net moment?',h,'Subtract the clockwise magnitude.')]),trimQ(i));
  });
 const envelopes=[.5,1,1.25],trends=['Shrinking','Constant','Growing'];
 const envelope=(a,u,p)=>{
   const r=envelopes[a],coord=t=>{
     const j=Math.min(2,Math.floor(3*t)),q=(1-Math.cos(pi*(3*t-j)))/2;
     return [39+326*t,178-13*u*(-r)**j*(1-q*(1+r))];
   };
   return rect(32,75,340,204,8,K,D)+seg([38,178],[365,178],B,2,'6 5')+
     pipe(range(151,j=>coord(j/150)),T,4)+repeat(4,j=>disk(coord(j/3),6,A,K))+
     pin(coord(p),W);
 };
 const responseNote=model+'The synthetic release trace shows signed angular error around a dashed equilibrium, sampled at alternating crests and troughs. Compare absolute peak magnitudes. Each interval multiplies the previous magnitude by a fixed factor. The continuous curve illustrates the sampled response. ';
 lesson(43,'After a nudge','Distinguish shrinking, constant and growing oscillation envelopes.',
  'A small disturbance tips the model.|Watch it cross the center line.|Compare the next few extreme positions.|What happens to the size of motion?',
  make('Does crossing the center once prove settling?', 'No, later peaks may grow.','Yes, every first crossing proves recovery.','Only if the first peak is positive.','Inspect later excursions and their magnitudes.'),
  make('How should we compare opposite excursions?', 'Compare magnitudes on both sides.','Treat every negative angle as smaller motion.','Count only crossings.','Sign gives side while absolute size gives departure.'),
  [ctrl('Factor',.5,1,1.25),ctrl('Start °',2,4)],seq,
  responseNote+'This is an illustration of an envelope, without a full aerodynamic equation of motion.',
  'Compare all three peak factors at a fixed initial disturbance. Check whether a larger disturbance changes the trend for a fixed factor.',
  (a,b,p)=>{
    const u=2+2*b,k=envelopes[a],xs=range(4,j=>u*(-k)**j);
    return instrument('Angular error   ·   start '+u+'°',envelope(a,u,p)+status('Factor',k,'Envelope',trends[a],p),'Signed samples   ·   '+list(xs.map(round)),
      [['Initial (°)',u],['Factor',k],['Signed samples (°)',list(xs)],['Trend',trends[a]]]);
  },
  [deg('Starting magnitude four degrees, factor one half. Magnitude after two intervals?',1,'Halve twice.'),responseQ(0)],
  (i,r)=>{
    const n=i+2;
    return work('Magnitudes are measured in small display units. A trace begins at '+8*n+' and halves each interval. The signs alternate from positive.'+(r?' Continue for three intervals.':''),
      count('Magnitude after two intervals?',2*n,'display units','Halve the start twice.'),...(r?[count('Signed value after three intervals?',-n,'display units','The third change takes the trace back to the negative side.')]:[]),responseQ(i));
  });
 const releases=[[4,-2,1,-.5],[4,-4,4,-4],[4,-5,6.25,-7.8125]];
 lesson(44,'The recovery test','Use a declared tolerance and repeated observations to distinguish recovery from a momentary crossing.',
  'Three virtual gliders begin at trim.|Each receives the same brief disturbance.|Compare their last two excursions.|Which records satisfy the stated test?',
  make('Can two trimmed models respond differently?', 'Yes, their disturbance responses can differ.','No, a trim point fixes every future motion.','Only when their masses match.','Trim and recovery describe different observations.'),
  make('Why check more than one instant?', 'A passing point can be followed by another large excursion.','The last reading is always zero.','Checking twice proves every possible case.','A defined sequence reduces the risk of mistaking a crossing for settling.'),
  [ctrl('Record','A','B','C'),ctrl('Limit °',1,.5)],[[1,0],[2,0],[0,0],[0,1]],
  responseNote+'These models have balanced initial moments. Pass only when absolute values of both last samples are at or below the selected limit. This is a test on a finite record.',
  'Evaluate all records at one degree. Tighten the limit and compare the final reading alone with the final pair. Explain the difference.',
  (a,b,p)=>{
    const limit=b?.5:1,xs=releases[a],k=Math.max(...xs.slice(2).map(Math.abs));
    return instrument('Record '+'ABC'[a]+'   ·   limit '+limit+'°',envelope(a,4,p)+status('Pair maximum',k+'°','Pass',bool(k<=limit),p),'Last two   ·   '+list(xs.slice(-2))+'°',
      [['Record','ABC'[a]],['Limit (°)',limit],['Signed samples (°)',list(xs)],['Larger final magnitude',k],['Pass',bool(k<=limit)]]);
  },
  [Q(1,'Final samples are one and minus one half degree. Limit is half a degree for both. Pass?', 'No, the earlier sample exceeds the limit.','Yes, the last one passes.','Yes, the signs differ.','Both absolute magnitudes must qualify.'),recoveryQ(0)],
  (i,r)=>{
    const n=2*i+4,h=i%3+2;
    return work('Both final absolute departures must be at most '+n+' display units. A ends at '+(r?n+h:n)+' and '+(1-n)+'. B ends at '+(r?n:n+h)+' and '+(-n)+'.',
      count('Larger absolute departure for A?',r?n+h:n,'display units','Compare magnitudes.'),...(r?[count('Larger absolute departure for B?',n,'display units','Equal magnitudes have the same maximum.')]:[]),
      Q(i,'Which record passes?',r?'B':'A',r?'A':'B','Both','Check both samples against the inclusive limit.'),recoveryQ(i));
  });

 const orbitQ=i=>Q(i,'Which feature distinguishes a geostationary satellite in an Earth-fixed view?', 'It appears above the same equatorial point.','It passes directly over both poles.','It is motionless relative to distant stars.','A circular prograde equatorial orbit matching Earth’s rotation can appear fixed from the ground.');
 const windowQ=i=>Q(i,'Why use the intersection of time windows?', 'All required conditions must be true simultaneously.','A long window can supply light to another time.','Nonoverlapping windows can always be added.','One condition cannot compensate for another that is absent at that time.');
 const thermalQ=i=>Q(i,'Does entering shadow force an instant temperature drop to zero?', 'No, stored energy and other heat flows still matter.','Yes, every object cools instantly in shadow.','Yes, internal electronics cease producing heat.','Shadow reduces direct solar input. Thermal capacity and other exchanges affect the response.');
 const cloudQ=i=>Q(i,'What could invalidate a window chosen from a model?', 'The cloud feature may evolve before the observation.','A forecast fixes every future cloud exactly.','Available light can be moved to another time.','A modeled opportunity is conditional on the actual scene and instrument availability.');
 const earth=(x,y,r,p)=>group(x,y,
   disk([0,0],73,'#175694','#80e1ff',3)+path('M-66 -20 Q-62 -56 -21 -61 L15 -49 L-13 -17 L-23 -23 L-40 -1 Z',T,1,'#409c82')+
   path('M-28 -3 L-6 -5 L8 12 L-2 45 L-17 55 L-11 18 Z',T,1,'#409c82')+
   path('M37 -49 L59 -22 L66 2 L46 16 L37 1 L16 -4 L23 -27 Z',T,1,'#409c82')+
   path('M0 -72 Q-89 0 0 72 Q39 44 0 -72 Z','#99cffe48',1,'#b6f7ff11')+
   seg([-72,0],[72,0],W,1.7,'5 4')+repeat(5,j=>group(-46+19*j+4*p,-21+35*(j%2),disk([0,0],6,'#e9f5ffcc','none')+disk([6,0],4,'#e9f5ffc9','none'))),r/73);
 const satellite=(x,y,angle,p)=>group(x,y,rect(-36,-8,72,16,2,'#2d679a',B,1)+repeat(8,j=>seg([-32+j*9,-7],[-32+j*9,7],B,1))+
   rect(-10,-13,20,26,3,A,K)+disk([0,0],5,W,K)+disk([2,2],2+p,T,K,1),1,angle);
 const orbits=(type,index,p)=>{
   const lat=type?[-55,0,55][index]:0;
   const q=pos(182,177,110,lat);
   return disk([182,177],110,'none',D)+earth(182,177,74,p)+seg([182,177],q,A,2,'4 5')+pin(pos(182,177,74,lat),W)+satellite(q[0],q[1],90-lat,p);
 };
 lesson(51,'Who sees the poles?','Compare a fixed equatorial view with a polar pass over changing latitudes.',
  'View our globe from its rotating frame.|Watch a camera above the equator.|Switch to a passing camera.|How does the latitude beneath it change?',
  make('Will a geostationary satellite pass directly over the poles?', 'No, its ground point stays on the equator.','Yes, once each orbit.','Only if the camera looks down.','The sub-satellite point and the camera field of view are different.'),
  make('Why can a polar orbiter observe many longitudes over repeated passes?', 'The planet turns beneath the orbital plane.','Polar motion freezes the globe.','Every location lies beneath every single pass.','Successive passes can sample different ground tracks.'),
  [step('Snapshot','Earlier','Middle','Later'),ctrl('Family','Geostationary','Polar')],seq,
  model+'The picture is an Earth-fixed meridian sketch at three illustrative times, not to scale. The line ends at the point directly below the satellite. Only latitude is shown. Polar snapshots are part of one northbound pass. They do not represent a real schedule.',
  'Compare the three latitude readings for each family. Identify which source stays directly above the same equatorial location and which sweeps northward.',
  (a,b,p)=>{
    const lat=b?[-55,0,55][a]:0;
    return instrument((b?'Polar':'Geostationary')+'   ·   frame '+(a+1),orbits(b,a,p)+status('Latitude',lat+'°','Frame',a+1,p),'South negative   ·   north positive',
      [['Frame',a+1],['Family',b?'Polar':'Geostationary'],['Point latitude (°)',lat]]);
  },
  [deg('The polar snapshots move from minus fifty-five to plus fifty-five degrees. Total northward latitude change?',110,'Subtract the southern latitude from the northern one.'),orbitQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A northbound polar pass moves from '+(-n)+' tenths of a degree to '+(2*n)+' tenths. A geostationary point remains above the equator.'+(r?' Later the polar latitude increases by another '+h+' tenths.':''),
      count('First northward change?',3*n,'tenths of a degree','Final minus initial latitude.'),...(r?[count('Total polar change after the later snapshot?',3*n+h,'tenths of a degree','Include the last increase.')]:[]),orbitQ(i));
  });
 const overlap=xs=>Math.max(0,Math.min(...xs.map(r=>r[1]))-Math.max(...xs.map(r=>r[0])));
 const windows=(xs,p)=>{
   const c=[B,A,V,T],m=Math.max(...xs.map(r=>r[0])),t=overlap(xs),ys=xs.concat([[m,m+t]]);
   return repeat(ys.length,j=>{
      const [u,v]=ys[j],y=103+j*46;
      return label(50,y+7,['V','L','C','✓'][j===ys.length-1?3:j],c[j===ys.length-1?3:j],21)+
        seg([74,y],[338,y],D,2)+(v>u?rect(74+22*u,y-11,22*(v-u),22,5,j===ys.length-1?T:c[j]):disk([74+22*u,y],5,P,K));
   })+seg([74+264*p,80],[74+264*p,259],W,2,'5 5')+repeat(5,j=>label(74+66*j,287,3*j,B,18));
 };
 lesson(52,'Where windows overlap','Measure the time for which visibility and illumination both hold.',
  'Two clocks describe one opportunity.|Read the view and light windows.|Shift the illumination a little later.|How much time do they share?',
  make('Can two long windows have zero common duration?', 'Yes, if they miss or only touch.','No, their durations always add.','No, the largest one always wins.','Both conditions must hold over an interval with positive duration.'),
  make('Which start bounds their common interval?', 'The later of the two starts','The earlier of the two starts','The average of both starts','Wait until both conditions hold.'),
  [ctrl('Light starts',1,4,7),ctrl('View ends',6,9)],seq,
  model+'The view V begins at two and ends at the chosen time. Light L lasts four time units. The bottom mark shows their overlap. Subtract the later start from the earlier end, with a minimum of zero. A single shared instant has no duration.',
  'Hold the view fixed and move the light window later. Compare cases with no overlap and partial overlap. Check both endpoints.',
  (a,b,p)=>{
    const t=1+3*a,s=6+3*b,xs=[[2,s],[t,t+4]],n=overlap(xs);
    return instrument('V view   ·   L light',windows(xs,p)+status('Light begins',t,'View ends',s,p),'Common time   ·   '+n,
      [['View',list(xs[0])],['Light',list(xs[1])],['Overlap',n]]);
  },
  [interval('View from two to six and light from four to eight. Common duration?',2,'Both conditions hold from four to six.'),windowQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A view runs from zero to '+(n+h)+'. Light runs from '+h+' to '+(n+2*h)+'.'+(r?' A model outage removes the first two units of the overlap.':''),
      interval('Common duration before any interruption?',n,'Use later start and earlier end.'),...(r?[interval('Usable duration after the outage?',n-2,'Remove the unavailable interval only once.')]:[]),windowQ(i));
  });
 lesson(53,'Sunlight and shadow','Track stored thermal energy through a simplified sunlight and eclipse cycle.',
  'Watch sunlight reach a science satellite.|Follow the craft into shadow.|Some internal equipment remains active.|Which terms change in the heat ledger?',
  make('Can a satellite in shadow still generate heat?', 'Yes, internal equipment can dissipate energy.','No, only sunlight can heat a satellite.','No, stored heat vanishes.','Thermal energy can enter or leave by several mechanisms.'),
  make('How is a net energy change found?', 'Combine all incoming terms and subtract losses.','Use only the largest source.','Ignore radiation to space.','Over a finite interval the energy balance includes all terms within the boundary.'),
  [ctrl('Sunlit slots',0,2,4),ctrl('Internal rate',1,2)],seq,
  model+'Four equal slots each lose four thermal units and gain the chosen internal amount. Each sunlit slot adds four solar units. Shadow removes only that solar input. This is energy accounting with fixed illustrative losses, not a temperature prediction.',
  'Hold equipment activity fixed. Compare all-shadow, mixed and all-sunlit intervals. Change the internal rate and inspect the signed energy change.',
  (a,b,p)=>{
    const s=2*a,q=b+1,n=4*s+4*q-16;
    const g=earth(188,159,64,p)+repeat(3,j=>arrow(32,114+40*j,62,0,A))+
      satellite(s===0?291:107,s===2?100:149,90,p)+repeat(4,j=>rect(66+61*j,254,51,18,4,j<s?A:K,D));
    return instrument('Four thermal intervals',g+status('Sunlit',s,'Internal rate',q,p),'Net thermal energy   ·   '+n,
      [['Sunlit slots',s],['Internal rate',q],['Internal total',4*q],['Solar total',4*s],['Loss',16],['Net energy',n]]);
  },
  [energy('Solar input eight, internal input four, loss sixteen. Signed energy change?',-4,'Twelve incoming minus sixteen outgoing.'),thermalQ(0)],
  (i,r)=>{
    const n=i+2,h=i%3+2;
    return work('An interval has solar input '+2*n+', internal supply '+h+' and thermal loss '+(n+h)+'.'+(r?' In a second shadowed interval only the solar term is removed.':''),
      energy('First signed change?',n,'Add both supplies and subtract the loss.'),...(r?[energy('Shadowed interval signed change?',-n,'Only internal supply remains.')]:[]),thermalQ(i));
  });
 lesson(54,'Catch a cloud pattern','Choose a virtual observation slot satisfying cloud visibility, sunlight and exposure duration together.',
  'Look for a changing cloud pattern.|Align the camera and sunlight windows.|Add the cloud forecast as well.|Is there time for the whole observation?',
  make('For an image of a cloud feature, when should it be in view?', 'Throughout the required exposure','Only after the camera stops','Only when the scene is completely cloudless','The feature is the subject of this observation.'),
  make('What makes a modeled window sufficient?', 'One continuous overlap at least as long as the exposure','Adding disjoint intervals regardless of gaps','Just the longest input window','All required conditions must persist together.'),
  [ctrl('Feature starts',2,5,8),ctrl('Exposure',2,4)],seq,
  model+'The camera view V lasts from one to ten. Sunlight L lasts from three to nine. The forecast cloud feature C persists for four units starting at the selected time. The last row shows the shared window. One uninterrupted exposure must fit.',
  'Compare the same scene for both exposures. Find a forecast that works only for the shorter one. Explain why the widest camera window alone is insufficient.',
  (a,b,p)=>{
    const t=2+3*a,d=2+2*b,xs=[[1,10],[3,9],[t,t+4]],q=overlap(xs);
    return instrument('V view   ·   L light   ·   C cloud',windows(xs,p)+status('Exposure',d,'Common',q,p),'Whole exposure fits   ·   '+bool(q>=d),
      [['View',list(xs[0])],['Light',list(xs[1])],['Feature',list(xs[2])],['Required',d],['Common',q],['Fits',bool(q>=d)]]);
  },
  [interval('View one to ten, light three to nine, feature two to six. Longest shared exposure?',3,'The three windows overlap from three to six.'),cloudQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('In a virtual timeline, the camera view spans zero to '+(n+2*h)+', light spans one to '+(n+h)+', and the cloud feature spans '+h+' to '+(n+2*h)+'. The exposure requires '+(r?n+1:n)+' uninterrupted units.',
      interval('Longest continuous opportunity?',n,'Take the latest start and earliest end.'),...(r?[interval('Additional overlap needed?',1,'Subtract the available duration from the requirement.')]:[]),
      Q(i,'Can the exposure fit?',r?'No':'Yes',r?'Yes':'No','Only by ignoring all times','An exposure can use the entire available interval, including an exact fit.'),cloudQ(i));
  });

 const interfaceQ=i=>Q(i,'Why check both units and rate at an interface?', 'Values can be misread even if the receiver can keep up.','A matching rate guarantees matching units.','More records fix a wrong unit label.','Throughput and interpretation are separate requirements.');
 const marginQ=i=>Q(i,'Can a mass surplus automatically compensate for a power deficit?', 'No. Both independent limits must hold.','Yes. Add unlike units to get one score.','Yes. Spare mass is always energy.','Compare like units. This model supplies no conversion between constraints.');
 const verifyQ=i=>Q(i,'What can passing the listed tests establish?', 'The checked outputs meet the stated requirements in those cases.','Every possible use will succeed.','A missing measurement counts as a pass.','Evidence is limited by the requirements and situations actually checked.');
 const allocationQ=i=>Q(i,'What evidence is needed before declaring a science mode acceptable?', 'Verify each resource and each science requirement separately.','Check only the larger instrument.','Pick the lowest demand without checking its observations.','A low-resource mode has to meet its measurement goals as well.');
 const packet=(a,b,p)=>{
   const c=b?A:T;
   return rect(38,107,82,135,12,K,T)+rect(260,107,82,135,12,K,c)+
      seg([121,174],[258,174],B,3)+repeat(2+2*a,j=>rect(125+118*((j/(2+2*a)+p)%1),164,14,20,3,W,K,2))+
      label(79,186,'K',T,24)+label(301,186,b?'°C':'K',c,24)+label(188,273,'Source to display',W,20);
 };
 lesson(61,'Do the records fit?','Evaluate whether two virtual instruments agree on units and a maximum record rate.',
  'An instrument sends a temperature record.|Read the unit on each side.|Now compare their record rates.|Could the receiving display misinterpret something?',
  make('Is a matching number of records enough?', 'No, meanings and units must match too.','Yes, a number carries its own unit.','Only if the display is blue.','A numerical value depends on how the interface defines it.'),
  make('Why can kelvin and Celsius readings differ?', 'They use different zero points.','They represent different physical quantities.','Changing the label converts every number.','Conversion is necessary when the zero points differ.'),
  [ctrl('Records per slot',2,4,6),ctrl('Display expects','K','°C')],seq,
  model+'An instrument reports absolute temperatures in kelvin. The display can read four records per slot. It does not convert units or buffer excess records. Both capacity and unit interpretation have to match.',
  'Find a setting that passes the rate check but fails the unit check. Then try the reverse. Record why both checks matter.',
  (a,b,p)=>{
    const n=2+2*a;
    return instrument('Temperature interface',packet(a,b,p)+status('Incoming',n,'Capacity',4,p),'Usable without changes   ·   '+bool(n<=4&&!b),
      [['Source','K'],['Receiver',b?'°C':'K'],['Records',n],['Capacity',4],['Excess',Math.max(0,n-4)],['Usable',bool(n<=4&&!b)]]);
  },
  [count('Six records arrive but only four fit. Excess that slot?',2,'records','Subtract the slot capacity.'),interfaceQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('An imaginary camera sends '+n+' records per slot to a display that can accept '+(2*n+h)+'. The camera reports kelvin. The display expects '+(r?'degrees Celsius.':'kelvin.')+' No conversion is provided.',
      count('Unused record capacity?',n+h,'records per slot','Subtract demand from capacity.'),...(r?[count('Unused capacity over two slots?',2*(n+h),'records','Double the unused capacity.')]:[]),
      Q(i,'Does this interface meet both checks?',r?'No, units differ.':'Yes, capacity and units match.',r?'Yes, capacity and units match.':'No, units differ.','No, the rate exceeds capacity.','Check units independently of record capacity.'),interfaceQ(i));
  });
 const ledger=(name,y,n,max,p)=>{
   const x=38,w=248;
   return label(181,y-12,name+'   ·   '+n+' / '+max,W,21)+rect(x,y,w,26,5,K,D)+
      rect(x,y,Math.max(.1,Math.min(307,w*n/max)*p),26,5,n>max?P:T)+seg([x+w,y-5],[x+w,y+31],A,3);
 };
 lesson(62,'Two separate margins','Compute signed mass and power margins without combining unlike units.',
  'A science package has two limits.|Compare its mass against one allowance.|Now inspect the separate power allocation.|Which margin could become negative?',
  make('Can a package fit one budget but exceed the other?', 'Yes, the constraints are independent.','No, power and mass have the same units.','No, a total score decides everything.','A design must satisfy each applicable limit.'),
  make('What does a negative margin represent here?', 'Demand exceeds the allowed amount.','Spare capacity is available.','The measurement is missing.','Margin is allowance minus demand.'),
  [ctrl('Mass demand',6,8,10),ctrl('Power demand',6,10)],seq,
  model+'Each allowance is eight in its own units after any reserve. Subtract the demand from the matching allowance. Nonnegative margins satisfy the two limits in this exercise. The vertical marks show the allowances.',
  'Find a zero mass margin. Then increase the power demand. Identify whether any spare mass could remove that shortfall under these rules.',
  (a,b,p)=>{
    const m=6+2*a,k=6+4*b;
    return instrument('Remaining allowances',ledger('Mass',119,m,8,p)+ledger('Power',220,k,8,p)+status('Mass left',8-m,'Power left',8-k,p),'Both limits met   ·   '+bool(m<=8&&k<=8),
      [['Mass demand',m],['Power demand',k],['Mass margin',8-m],['Power margin',8-k],['Both met',bool(m<=8&&k<=8)]]);
  },
  [power('An allowance of eight power units meets a demand of ten. Signed margin?',-2,'Subtract demand from the allowance.'),marginQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Mass allowance '+3*n+' and mass demand '+2*n+'. Power allowance '+n*h+' and power demand '+(n*h+h)+'.'+(r?' A revised mode saves '+2*h+' power units without changing mass.':''),
      count('Mass margin?',n,'mass units','Subtract like units.'),power('Initial power margin?',-h,'Compare the power entries.'),...(r?[power('Revised power margin?',h,'Power saved increases the margin.')]:[]),marginQ(i));
  });
 const records=[[2,1,3],[1,4,1],[2,null,1]];
 lesson(63,'A missing check','Distinguish passing, failing and incomplete evidence against an explicit requirement.',
  'Three records describe one instrument.|Find the error in each check.|An observation might be missing.|When would the evidence support acceptance?',
  make('If a required measurement is missing, is the test passed?', 'No, the evidence can be incomplete.','Yes, assume the missing value is zero.','Yes, if any other result passes.','A pass requires evidence for every required check.'),
  make('What makes an observed reading a failure here?', 'Its error exceeds the inclusive limit.','Its error equals the limit.','Its error falls below the limit.','Compare absolute error against the specified tolerance.'),
  [ctrl('Record','A','B','C'),ctrl('Limit',3,2)],[[0,0],[1,0],[2,0],[0,1]],
  model+'Three absolute errors are required. Any observed error above the limit fails. With no such error but a missing check, the decision is incomplete. Otherwise the record passes. A dash means no observation.',
  'At limit three, compare the three records. Tighten the limit for the first record. Identify the difference between a failed and an incomplete check.',
  (a,b,p)=>{
    const xs=records[a],lim=3-b,fail=xs.filter(q=>q!==null&&q>lim).length,n=xs.filter(x=>x!==null).length;
    const result=fail?'Fail':n<3?'Incomplete':'Pass';
    const chart=repeat(3,j=>{const x=95+94*j,k=xs[j];return (k?rect(x-27,239-32*k*p,54,32*k*p,5,k<=lim?T:P):'')+label(x,272,k??'–',W,22);})+
      seg([41,239-32*lim],[345,239-32*lim],A,3,'6 4');
    return instrument('Record '+'ABC'[a]+'   ·   limit '+lim,chart+status('Observed',n,'Over limit',fail,p),'Decision   ·   '+result,
      [['Record','ABC'[a]],['Limit',lim],['Absolute errors',list(xs.map(n=>n??'Missing'))],['Over limit',fail],['Decision',result]]);
  },
  [Q(1,'Two observations are within tolerance. The third is missing. Status?', 'Incomplete','Pass','Fail','No observed failure exists and one required reading is absent.'),verifyQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('All '+(n+h)+' requested records must be present and within tolerance. '+n+' are present and all pass.'+(r?' A later check supplies all missing records. Exactly one new error is above tolerance.':''),
      count('Initially missing?',h,'records','Subtract the available count.'),count('Initial passes?',n,'records','Count only observed acceptable values.'),
      Q(i,r?'Final status?':'Initial status?',r?'Fail':'Incomplete',r?'Incomplete':'Fail','Pass','Missing evidence blocks acceptance. An observed violation is a failure.'),verifyQ(i));
  });
 const packages=['Camera','Mapper','Both'];
 lesson(64,'A shared science slot','Resolve a conflict between the installed mass, simultaneous demand and required observations.',
  'Two instruments request the same slot.|Compare their installed masses first.|Now consider separate observing times.|Can both science requests still be met?',
  make('Does alternating instruments remove their installed mass?', 'No, both remain present.','Yes, half the mass vanishes.','Only when the camera is off.','Scheduling changes the simultaneous demand, not installed mass.'),
  make('When could separate slots meet the request?', 'When the two observations need not be simultaneous.','When both must occur at the same instant.','Only when the mass limit is exceeded.','Timing requirements are part of the science objective.'),
  [ctrl('Installed',...packages),ctrl('Schedule','Together','Separate')],[[0,0],[1,0],[2,0],[2,1]],
  model+'A camera requires three mass and five power units. A mapper requires four mass and four power units. Allow seven mass and six power units. Two slots are available and each instrument must observe once, in any slot. Separate slots use the larger individual demand as the peak. Ignore idle demand.',
  'Find a configuration satisfying the mass budget, peak power limit and both science requests. Test what changes if the pair uses one simultaneous slot.',
  (a,b,p)=>{
    const m=[3,4,7][a],k=[5,4,b?5:9][a],ok=a===2&&k<=6;
    return instrument(packages[a]+'   ·   '+(b?'separate':'together'),ledger('Mass',119,m,7,p)+ledger('Peak power',220,k,6,p)+status('Instruments',a===2?2:1,'All met',bool(ok),p),'Peak power margin   ·   '+(6-k),
      [['Installed',packages[a]],['Schedule',b?'Separate':'Together'],['Mass',m],['Peak power',k],['Both present',bool(a===2)],['All met',bool(ok)]]);
  },
  [power('Camera five, mapper four, separate slots and no idle demand. Peak power?',5,'Use the larger demand across the two slots.'),allocationQ(0)],
  (i,r)=>{
    const n=2*i+4,h=i%3+2;
    return work('Two instruments have masses '+n+' and '+h+' against allowance '+(n+h)+'. Their power demands are '+2*n+' and '+n+' against limit '+2*n+'. Ignore idle demand. Two slots are available. Science '+(r?'requires simultaneous observations.':'allows separate observations.'),
      count('Installed mass?',n+h,'mass units','Installed masses add.'),power('Peak power in separate slots?',2*n,'Use the larger active load.'),...(r?[power('Simultaneous power margin?',-n,'Both active demands add.')]:[]),
      Q(i,'Can separate slots satisfy every requirement?',r?'No, the timing requirement fails.':'Yes, all requirements hold.',r?'Yes, all requirements hold.':'No, the timing requirement fails.','No, the installed mass exceeds its limit.','The hardware fits. The timing requirement determines whether scheduling can resolve the conflict.'),allocationQ(i));
  });
})(typeof window==='undefined'?globalThis:window);
