/* Robotics · U10-P05. Authored fictional robot examples. No compiler, code evaluation or external input. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A tabletop arm unfolds above a tray.|One joint turns like a hinge.|Another slides along a straight rail.|Which motions can each joint supply?',
  12:'A motor starts to turn.|A smaller gear drives a larger one.|Watch the output shaft change direction.|How far does the arm turn?',
  13:'A dial tracks the moving joint.|Its marks divide one complete revolution.|Compare the reading with the commanded angle.|How can the two disagree?',
  14:'A block waits near the far edge.|Two links stretch toward the target.|Now bring the block much closer.|Can the arm reach every nearby point?',
  21:'The gripper reports a local position.|Its base sits away from the origin.|Trace the same point on both grids.|How do their coordinates differ?',
  22:'A coordinate arrow turns around its base.|The point travels along a circle.|Keep track of the positive direction.|Where will the arrow finish?',
  23:'A second link follows the first.|The elbow turns relative to its parent.|Follow both directions across the grid.|Where does the gripper end up?',
  24:'The shoulder stays at one angle.|The elbow swings through a new pose.|Compare the old and new endpoints.|Which coordinates actually change?',
  31:'The target stays in one place.|A bent arm reaches from above.|Another pose approaches from below.|When can both poses reach it?',
  32:'An elbow cannot turn without limit.|Check its allowed range on the dial.|A different bend reaches the same point.|Which pose survives the limit?',
  33:'The links line up along one axis.|Imagine a tiny turn at either joint.|Compare the directions of instant motion.|Which direction disappears at full stretch?',
  34:'A target slides toward the workspace edge.|Count the possible elbow positions.|Apply a restriction on bending direction.|How many distinct solutions remain?',
  41:'The block stays perfectly still.|A simulated sensor reports different positions.|Check the spread across repeated readings.|Which variation is visible here?',
  42:'A reference mark has a known position.|The sensor consistently reads too far right.|Carry that difference to a new reading.|Where might the block actually be?',
  43:'Two estimates disagree about the center.|One reading gets a larger weight.|Move the balance between the sources.|Which position does the estimate favor?',
  44:'The gripper needs a block center.|Several observations share the same offset.|Compare each axis with its reference.|Where should the corrected marker appear?',
  51:'The block and the gripper are separated.|The controller compares their positions.|Now move the gripper past the target.|How does the error change?',
  52:'A correction depends on the remaining error.|Try a stronger response each time.|Compare the next position with the target.|When might a correction go too far?',
  53:'The trace enters a narrow band.|One sample can still escape again.|Read the entire sequence of positions.|When does the trace stay inside?',
  54:'The controller receives an older reading.|It acts while the gripper keeps moving.|Try the same gain with fresh readings.|Which trace overshoots the target?',
  61:'The goal sits beyond an obstacle.|Both ends of a path look clear.|Slide a marker along the whole route.|What happens between those endpoints?',
  62:'Two detours lead to one block.|One is shorter but turns more often.|Change the price of each turn.|Which route now costs less?',
  63:'A planned route passes near an obstacle.|The position estimate has some uncertainty.|Widen the corridor around the path.|How much clearance remains?',
  64:'The arm can reach the destination.|A barrier stands near its travel arc.|Compare the full sweep with both endpoints.|Which plan tolerates the uncertain position?'
 };
 const sel=(id,label,options,type='select')=>({id,label,options:options.map(String),initial:0,type});
 const range=(id,label,options)=>sel(id,label,options,'range');
 const T=(label,values)=>({label,values});
 const N=(ask,number,unit,why,clue)=>({ask,number:number===0?0:number,unit,numericTolerance:.00001,why,clue});
 function Q(i,ask,yes,no,alt,why,clue){
   const answer=(i+Math.floor(i/4)+ask.length)%3,options=i%2?[no,alt]:[alt,no];
   options.splice(answer,0,yes);
   return {ask,options,answer,why,clue};
 }
 const story=(scene,...questions)=>({scene,questions});
 const lab=(model,rows,task,note)=>({model,rows,task,note,ready:true});
 const seq=n=>Array.from({length:n},(_,i)=>i);
 const add=([x,y],[u,v])=>[x+u,y+v],mul=([x,y],k)=>[k*x,k*y];
 const mix=(a,b,u)=>add(mul(a,1-u),mul(b,u));
 const fmt=x=>Math.round(x*10000+1e-10)/10000;
 const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const aqua='#79fbeb',amber='#ffcc71',white='#f1fcff',rose='#ffacbb',edge='#5f92b2',navy='#021427',glass='@pane';
 const p=v=>v.map(fmt).join(',');
 const line=(a,b,c=aqua,d=5,dash='none')=>`<path d="M${p(a)} L${p(b)}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 const region=(points,c=aqua,fill=glass,d=4)=>`<path d="M${points.map(p).join(' L')} Z" fill="${fill}" stroke="${c}" stroke-width="${d}"/>`;
 const panel=(x,y,w,h,c=edge,fill=navy,r=13)=>`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="${fill}" stroke="${c}" stroke-width="3" rx="${r}"/>`;
 const circle=([x,y],r,c=aqua,fill=navy,d=3)=>`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" stroke="${c}" stroke-width="${d}" fill="${fill}"/>`;
 const label=(x,y,t,c=white,d=31)=>`<text x="${fmt(x)}" y="${fmt(y)}" font-size="${d}" fill="${c}" stroke="${navy}" stroke-width="5" paint-order="stroke" text-anchor="middle">${clean(t)}</text>`;
 const point=(a,c=aqua)=>circle(a,11,c)+circle(a,6,c,c,2);
 const mark=(a,c=amber)=>region([[-12,0],[0,12],[12,0],[0,-12]].map(t=>add(t,a)),c,navy)+circle(a,3,c,c);
 function arrow(a,b,c=aqua,width=6){
   const d=add(b,mul(a,-1)),length=Math.hypot(...d);
   if(length<5)return point(b,c);
   const v=mul(d,Math.min(20,length*.55)/length),base=add(b,mul(v,-1)),n=mul([-v[1],v[0]],.47);
   return line(a,base,c,width)+region([b,add(base,n),add(base,mul(n,-1))],c,c,2);
 }
 function stage(id,body){
   const defs=`<radialGradient id="!sky" cx=".49" cy=".34" r=".79"><stop stop-color="#133e63"/><stop offset="1" stop-color="#08152c"/></radialGradient>
    <linearGradient id="!pane" x2=".29" y2="1"><stop stop-color="#6effe4" stop-opacity=".73"/><stop offset="1" stop-color="#2b879a" stop-opacity=".22"/></linearGradient>
    <linearGradient id="!metal" x2=".08" y2="1"><stop stop-color="#e7f7ff"/><stop offset=".48" stop-color="#547d95"/><stop offset="1" stop-color="#0b2345"/></linearGradient>
    <linearGradient id="!brass" x2=".83" y2="1"><stop stop-color="#fff9ca"/><stop offset=".45" stop-color="#f3ab50"/><stop offset="1" stop-color="#8e431c"/></linearGradient>
    `;
   const field='<rect width="800" height="450" fill="@sky"/>'+
     '<path fill="none" stroke="#335778" stroke-width="2.4" d="'+
     seq(24).map(i=>'M'+(10+99*(i%8))+' '+(39+109*Math.floor(i/8))+'h.1m40 28h.1').join('')+'"/>';
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','rb'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#rb'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U10-P05-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Robotics',lines:lines[n].split('|'),
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i)),
     draw({time=0,mode='intro',values={},data,motion=true}={}){
       const t=Math.min(16,Math.max(0,time)),k=Math.min(3,Math.floor(t/4)),intro=mode==='intro';
       const u=intro&&motion?Math.min(1,(t-k*4)/4):1;
       return stage(n,paint({intro,k,u,m:(data||mission.experiment(values)).model}));
     }};
 }

 const run=(n,title,goal,prediction,reason,controls,trials,experiment,guide,caseStudy,paint,drag)=>{
   city(n,{title,goal,prediction,reason,controls,trials,experiment,guide:[guide],
     transfer:i=>caseStudy(i,false),advanced:i=>caseStudy(i,true),paint,...(drag?{drag}:{})});
 };
 const stepDrag=(id,len,x,from=.1,to=.9)=>({id,value:Math.max(0,Math.min(len-1,Math.round((x-from)/(to-from)*(len-1))))});


 const select=(i,ask,key,keys,why,clue)=>Q(i,ask,key,...keys.filter(k=>k!==key),why,clue);
 const plate=(x,y,w,h,c=edge)=>panel(x,y,w,h,c,'#081d32',18)+panel(x+6,y+7,w-12,h-14,'#24425b','none',12);
 const guide=(x,y,t,c=white)=>label(x,y,t,c,29);


 const series=(n,f)=>seq(n).map(f).join('');
 const ivory='#ffe5b9';
 const pulse=(p,t,r=22,c=amber)=>circle(p,r+10*t,c,'none',3);

 const yesNo=x=>x?'Yes':'No';
 const choose=(i,prompt,keys,q,why,clue)=>select(i,prompt,keys[q],keys,why,clue);
 const plan=(n,title,goal,rule,pred,axes,trials,calculate,task,note,guideQ,caseStudy,paint,drag=false)=>{
   const [a,b]=axes;
   const controls=[range('a',a[0],a.slice(1)),sel('b',b[0],b.slice(1))];
   run(n,title,goal,pred,rule(1),controls,trials.map(([x,y,name])=>T(name,{a:x,b:y})),v=>{
     const a=v.a||0,b=v.b||0,[m,rows]=calculate(a,b);
     return lab({...m,a,b},rows,task,note);
   },guideQ,caseStudy,({intro,k,u,m})=>{
     const get=(a,b)=>({...calculate(a,b)[0],a,b});
     return paint(intro?get(...(k?trials[(k-1)%trials.length]:[0,0])):m,u,k,intro,get);
   },drag?(typeof drag==='function'?drag:({x})=>stepDrag('a',a.length-1,x)):undefined);
 };


 // Glyphs depict data movement. Annotate state with text as well as color.
 const tag=(x,y,t,c=white)=>guide(x,y,t,c);
 const led=(p,u,c=amber)=>mark(p,c)+pulse(p,u,20,c);
 const tData=(a,b,x,c)=>[[1,0,a],[1,1,b],[x,1,c]];

 const path=(d,c=edge,fill='none',width=4)=>`<path d="${d}" stroke="${c}" fill="${fill}" stroke-width="${width}"/>`;
 const at=(x,y,k,body,t=0)=>`<g transform="translate(${x},${y}) rotate(${t}) scale(${k})">${body}</g>`;
 const cap=t=>tag(400,46,t,ivory);
 const foot=(t,intro)=>tag(400,418,intro?'Trace the motion':t,amber);
 const blue='#154973',ink='#10243d',wine='#66334b',ice='#97d3fb';
 const solveMark=(i,ask,ok,why,hint)=>Q(i,ask,yesNo(ok),yesNo(!ok),'A necessary value is missing',why,hint);
 const dx=i=>i%2?1:-1;
 const rad=t=>Math.PI*t/180;
 const cleanAngle=t=>((t%360)+360)%360;
 const textPos=x=>'('+x.map(fmt).join(', ')+')';
 const pos=(t,r=1)=>[fmt(Math.cos(rad(t))*r),fmt(Math.sin(rad(t))*r)];
 const make=(t,b,l=3,h=2)=>add(pos(t,l),pos(t+b,h));
 const pix=(o,xy,scale=48)=>add(o,[xy[0]*scale,-xy[1]*scale]);
 const coord=(v,axis,prompt='Endpoint')=>N(prompt+' '+axis+' coordinate?',fmt(v),'grid units','Add the signed components along this axis, applying the stated frame first.','Use positive right and positive up.');
 const val=(v,ask,why,hint)=>N(ask,fmt(v),'grid units',why,hint);
 const degrees=(v,ask,why,hint)=>N(ask,v,'degrees',why,hint);
 const both=(p,label)=>[coord(p[0],'x',label),coord(p[1],'y',label)];
 const physics='This virtual model omits mass, force limits, wiring and physical hardware. ';
 const table='The tabletop uses positive x to the right, positive y upward and positive angles counterclockwise. ';
 const hinge=(p,r=24)=>circle(p,r+4,edge,ink,5)+circle(p,r,white,'@metal',3)+circle(p,r*.57,navy,blue,4)+circle(p,r*.24,ice,navy,3);
 const pin=(p,c=aqua)=>circle(p,18,c,navy,4)+line(add(p,[-27,0]),add(p,[27,0]),c,4)+line(add(p,[0,-27]),add(p,[0,27]),c,4);
 const tile=(p,c=amber)=>at(...p,1,region([[-22,-19],[15,-19],[24,-9],[24,20],[-13,20],[-22,10]],white,c===amber?'@brass':blue,3)+path('M-22 -19L-13 -10H24M-13 -10V20',navy,'none',3)+circle([4,5],6,navy,c,2));
 const link=(v,w,c=aqua)=>{const d=add(w,mul(v,-1)),len=Math.hypot(...d);
   return at(...v,1,region([[0,-20],[len,-15],[len,15],[0,20]],white,c===aqua?'@metal':'@brass',3)+line([8,0],[len-8,0],navy,13)+
     line([12,-1],[len-12,-1],c,4)+series(3,j=>circle([len*(.37+.12*j),0],2,white,white)),Math.atan2(d[1],d[0])*180/Math.PI);
 };
 const claw=(v,w)=>at(...w,.75,path('M-28 -36H17L26 -27 M-28 36H17L26 27 M-28 -36V36',ink,'none',14)+
    path('M-28 -36H17L26 -27 M-28 36H17L26 27 M-28 -36V36',white,'none',7)+circle([0,0],9,amber,navy,5),Math.atan2(w[1]-v[1],w[0]-v[0])*180/Math.PI);
 const robot=(o,e,p,u)=>link(o,e)+hinge(o)+link(e,p,amber)+hinge(e,19)+claw(e,p)+pulse(p,u,21,amber);
 const arm=(o,s,b,u,k=48)=>robot(o,pix(o,pos(s,3),k),pix(o,make(s,b),k),u);
 const board=(x,y,w,h,d=62)=>plate(x,y,w,h)+series(Math.floor((w-19)/d)+1,j=>line([x+12+j*d,y+15],[x+12+j*d,y+h-15],blue,2))+series(Math.floor((h-19)/d)+1,j=>line([x+15,y+12+j*d],[x+w-15,y+12+j*d],blue,2));
 const axes=(x,y,X,Y)=>arrow([x-28,y],[X,y],ice,4)+arrow([x,y+27],[x,Y],ice,4);
 const dial=(o,r,n,u,angle=0)=>circle(o,r,edge,ink,5)+series(n,j=>{
   const t=j*360/n,a=pix(o,pos(t,r-4),1),b=pix(o,pos(t,r-(j%3?15:25)),1);
   return line(a,b,j%3?ice:white,4);
 })+arrow(o,pix(o,pos(angle*u,r-27),1),amber,8)+hinge(o,15);
 const bounds=(r,l,h)=>r<Math.abs(l-h)||r>l+h?0:r===l+h||r===Math.abs(l-h)?1:2;
 const reachNote='Two rigid links of lengths three and two turn freely in the same plane. Only the tip position matters. The reachable distances run from the difference of the link lengths through their sum, inclusive. Angles separated by a full turn count as the same. '+physics;
 const poses=(d,b,u,allow=true)=>{
   const p=[213,223],k=68,t=[p[0]+k*d,p[1]],r=4.5+(Math.max(1,Math.min(d,5))-4.5)*u;
   const x=(r*r+5)/(2*r),h=Math.sqrt(Math.max(0,9-x*x)),elbow=pix(p,[x,b?-h:h],k),end=pix(p,[r,0],k);
   return board(40,68,720,310,54)+circle(p,68,rose,'none',3)+
     path('M525 87 A340 340 0 0 1 525 359',edge,'none',3)+line(p,t,edge,4,'7 11')+
     robot(p,elbow,end,u)+pin(t,allow?aqua:rose)+tag(112,122,d>=5||d<1?(b?'↓ pref.':'↑ pref.'):b?'Down':'Up',ivory);
 };


 const jointLabels=['Revolute','Prismatic','Locked'];
 const motionRule=i=>Q(i,'How many independent coordinates does one simple hinge add to an open chain?',
   'One angle','Two independent translations','No motion at all','A revolute joint turns around one fixed axis. A prismatic joint instead slides along one direction.','Count independent controls, not endpoint coordinates.');
 const jointKey=(i,slide)=>choose(i,'Which simple joint supplies the requested motion?',jointLabels,slide?1:0,
    'A revolute joint turns about an axis. A prismatic joint provides a straight slide.','Read whether the link turns or slides.');
 plan(11,'Hinge or slide?','Distinguish rotation and translation in a tabletop mechanism.',motionRule,
   choose(1,'Which joint lets a carriage travel along one straight rail?',jointLabels,1,'A prismatic joint slides.','There is no rotation in the carriage.'),
   [['Setting','Start','Middle','End'],['Joint','Hinge','Slide']],tData('Move the hinge halfway.','Select a slide.',2,'Advance along the rail.'),
   (a,b)=>[{v:b?a*2:a*45},[['Joint',jointLabels[b]],['Coordinate',a*(b?2:45)+(b?' units':'°')],['Allowed motion',b?'Translation':'Rotation'],['Independent inputs',1]]],
   'Change the highlighted setting in each joint. Compare how the marker moves relative to the mounting point.',physics+'An ideal hinge contributes one angular coordinate. A slide contributes one distance coordinate. Each has one independent input.',
   choose(0,'A joint changes angle about one fixed axis. Which type?',jointLabels,0,'That is a revolute joint.','Follow the pivot.'),
   (i,r)=>{const n=i+3,g=i%2;
     return story(`An open model has ${n} independent hinges and 2 independent slides. ${r?'One hinge is held fixed.':'No joint is locked.'} A remaining joint must ${g?'slide along one straight axis':'turn about its own pivot'}.`,
       jointKey(i,g),N('Number of free joint coordinates?',n+2-Number(r),'coordinates','Each unlocked simple joint contributes one.','Remove any locked joint.'));},
   ({v,b},u,k,intro)=>{
     const o=[283,302],q=b?[273+65*v*(.7+.3*u),231]:pix(o,pos(v*(.68+.32*u),202),1);
     return cap(b?'Linear carriage':'Pivot')+board(84,74,637,298)+
      (b?line([158,231],[645,231],white,24)+line([158,231],[645,231],navy,8)+at(...q,1,panel(-60,-38,120,76,white,'@metal')):link(o,q)+hinge(o))+
      hinge(q,17)+pulse(q,u,33)+foot(v+(b?' units':' degrees'),intro);});
 const gearing=i=>Q(i,'What determines the output angle ratio in a pair of ideal external gears?',
   'The ratio of tooth counts','The color of each gear','The motor label only',
   'Equal arc travel at the mesh gives an inverse relation between gear size and angle. External gears turn in opposite directions.','Count passing teeth at the contact point.');
 const gear=(x,y,n,r,z,c)=>at(x,y,1,circle([0,0],r-4,c,blue,5)+series(n,j=>at(0,0,1,
    region([[r-10,-9],[r+5,-6],[r+5,6],[r-10,9]],c,c,2),360*j/n))+circle([0,0],r*.61,ice,navy,4)+line([0,0],[r-11,0],ivory,9)+hinge([0,0],15),z);
 const directionQ=(i,b)=>choose(i,'Output direction?',['Clockwise','Counterclockwise','No rotation'],b?1:0,'Each external mesh reverses the sense of rotation.','Count gear contacts.');
 plan(12,'A geared motor','Trace an ideal motor rotation through two external gears.',gearing,
   Q(0,'A small motor gear drives a gear with twice as many teeth. What happens to angular travel?',
     'The output turns half as far','The output turns twice as far','The teeth prevent any rotation','The same number of teeth pass the contact.','Compare the teeth per turn.'),
   [['Motor turn in degrees',90,180,360],['Output teeth',16,24]],tData('Turn halfway.','Increase the output gear.',2,'Complete a full turn.'),
   (a,b)=>{const t=[90,180,360][a],n=b?24:16;
     return [{n,t},[['Motor teeth',12],['Output teeth',n],['Input',t+'° clockwise'],['Output',t*12/n+'° counterclockwise']]];},
   'Follow the light spoke through the animation. Compare tooth counts and travel recorded in the table.',
   physics+'The motor is an actuator. Two ideal external gears mesh without slip. Output angle magnitude equals input angle times driving teeth divided by driven teeth. The drawing shows the final orientation in the experiment and the table retains full travel.',
   degrees(60,'A 12-tooth driver turns through 120 degrees into a 24-tooth gear. Output magnitude?','The tooth ratio is one half.','Multiply by the driving count before dividing by the output count.'),
   (i,r)=>{const t=6*(i+2),n=i%2?18:24;
     return story(`A motor turns ${t} degrees ${i%2?'counterclockwise':'clockwise'}. Its 12-tooth gear drives a ${n}-tooth output ${r?'through one extra idler gear with 20 teeth':'directly'}. All contacts are external. An idler cancels from the magnitude ratio. Count total travel before wrapping.`,
       degrees(t*12/n,'Output travel magnitude?','Multiply input travel by the first-to-last tooth ratio.','Compare input and output teeth.'),directionQ(i,Boolean(i%2)===r));},
   ({n,t},u,k,intro)=>{const x=n===24?377:399;
     return cap('Input   '+t+'°')+gear(x-60,220,12,60,t*u,aqua)+gear(x+n*5,220,n,n*5,-t*u*12/n+180/n,amber)+
       tag(160,230,12,aqua)+tag(701,230,n,amber)+foot('Travel   '+t*12/n+'°',intro);});
 const sensing=i=>Q(i,'Why keep a measured joint position separate from its command?',
   'Actual motion can differ from the request','A command always measures actual motion','All sensors directly apply force',
   'A command specifies intent. A sensor supplies evidence about the resulting state.','Which value came from the dial?');
 const deltaAngle=(x)=>degrees(x,'Command minus observed angle?','Convert the counts to degrees, then subtract the measured angle from the command.','Preserve the sign of the residual.');
 plan(13,'Read the encoder','Turn an ideal encoder count into an angle and compare it with a request.',sensing,
   Q(1,'A dial has twelve equal steps per turn. What angle is one step?','30 degrees','12 degrees','60 degrees','A full turn is 360 degrees.','Divide by the number of steps.'),
   [['Observed count',2,3,4],['Command in degrees',90,120]],tData('Advance one count.','Change the request.',2,'Check the reading again.'),
   (a,b)=>{const t=30*(a+2),goal=90+b*30;
     return [{t,goal},[['Counts per turn',12],['Reading',a+2],['Angle',t+'°'],['Command',goal+'°'],['Command minus angle',goal-t+'°']]];},
   'Compare the measured pointer with the diamond at the command. The zero mark is to the right.',
   table+'An ideal encoder registers twelve steps per revolution. The numbers are unwrapped, so the difference is a signed change without shortest-turn adjustment.',
   degrees(30,'The command is 120 degrees. A 12-step dial reads 3 counts. Command minus observed?','Three counts are ninety degrees.','Subtract the observed angle from the command.'),
   (i,r)=>{const x=i+3,n=i%2?12:24,g=20*x;
     return story(`An unwrapped encoder records ${n} steps per 360 degrees. It reads ${x} counts. ${r?'A zero offset of 2 counts must be subtracted.':'Zero is correct.'} The command is ${g} degrees.`,deltaAngle(g-(x-(r?2:0))*360/n),sensing(i));},
   ({t,goal},u,k,intro)=>cap('Encoder   ·   twelve counts')+dial([400,223],127,12,u,t)+led(pix([400,223],pos(goal,141),1),u)+
    tag(153,238,'Command',amber)+tag(661,238,'Zero',ivory)+foot(t+'° observed',intro));
 const reachRule=i=>Q(i,'Why can an arm made from unequal links miss a point near its base?',
   'The folded links leave a gap equal to their length difference','Every point inside the outer circle is reachable','The tip can appear anywhere without moving a joint',
   'With both links folded onto one line, the longer still extends beyond the shorter.','Compare the folded and outstretched extremes.');
 const reachQ=(i,d,l,h)=>solveMark(i,'Is the target position reachable with unrestricted joints?',d>=Math.abs(l-h)&&d<=l+h,
    'Reachable radial distances include both the difference and the sum of link lengths.','Test both ends of the interval.');
 const target=(d,b,u,intro)=>poses(d,b,u,bounds(d,3,2)>0)+foot('Distance   '+d+' units',intro);
 plan(14,'The gap near the base','Identify the inner and outer limits of a two-link workspace.',reachRule,
   Q(1,'Links of length three and two point straight outward. How far away is the tip?',
    'Five units','One unit','Six units','The extended reach is their sum.','Add the two aligned lengths.'),
   [['Target distance',0,2,4,6],['Elbow preference','Up','Down']],tData('Try an inner target.','Request a lower elbow.',3,'Move past the edge.'),
   (a,b)=>{const d=2*a;
     return [{d},[['Distance',d],['Allowed range','1 to 5'],['Requested bend',b?'Down':'Up'],['Can reach',yesNo(d>=1&&d<=5)]]];},
   'Compare the crosshair and the gripper tip. A missed target leaves the arm at its nearest radial limit.',reachNote+' The base target uses a rightward reference when the direction is undefined.',
   val(1,'Minimum reach of links three and two?','The shorter link folds back along the longer.','Subtract the shorter length.'),
   (i,r)=>{const h=2+i,l=h+3,d=[2,3,l+h,l+h+1][i%4];
     return story(`A free planar arm has links of ${l} and ${h} grid units. The target is ${d} units from its base. ${r?'An extension adds 2 units to the longer link.':'Use the original links.'} Only endpoint position matters.`,
       reachQ(i,d,l+(r?2:0),h),val(l+h+(r?2:0),'Outer reach?','The farthest reach occurs with both links aligned.','Add the final lengths.'));},
   ({d,b},u,k,intro)=>cap('Workspace   ·   target '+d)+target(d,b,u,intro),({x})=>stepDrag('a',4,x,213/800,621/800));

 const frameRule=i=>Q(i,'What must be known to place a local point in the world?',
   'The origin and orientation of its frame','Only the point’s distance from the local origin','Only the number of joints',
   'Rotate its local displacement to the world axes and then add the world position of the local origin.','Where is that frame and which way does it point?');
 const framePlot=(p,o,u)=>{
   const base=[120,322],origin=pix(base,o,46),v=pix(base,p,46);
   return board(62,80,676,299,46)+axes(...base,706,102)+axes(...origin,origin[0]+124,origin[1]-90)+
     line(base,origin,amber,5,'8 10')+line(origin,v,aqua,6)+tile(v)+led(mix(origin,v,u),u)+
     tag(666,129,'World',ice);
 };
 plan(21,'A shifted origin','Move between local and world coordinates in a planar frame.',frameRule,
   Q(1,'A base at world x = 4 has a point two units farther right. What is world x?',
     '6','2','8','Both offsets point right.','Add local offset to origin.'),
   [['Base x',2,4,6],['Local y',1,2]],tData('Shift the base right.','Raise the local point.',2,'Keep the local offset.'),
   (a,b)=>{const o=[2+2*a,1],d=[2,b+1],p=add(o,d);
     return [{o,p},[['Origin',textPos(o)],['Local offset',textPos(d)],['World point',textPos(p)]]];},
   'Find the small coordinate frame drawn at the base. Compare its local displacement with the full world position.',
   table+'The local frame has the same orientation as the world in this drawing. A translated point needs its frame origin added once.',
   coord(7,'x','Aligned origin (5, 1), local offset (2, 3). World'),
   (i,r)=>{const x=i+3,y=i%2?1:-1;
      return story(`World axes point right and up. A local frame starts at (${x}, ${y}) with ${r?'both axes reversed by a half turn':'the same orientation'}. Its point has local coordinates (2, 3).`,...both([x+(r?-2:2),y+(r?-3:3)],'World'),frameRule(i));},
   ({o,p},u,k,intro)=>cap('Origin   '+textPos(o))+framePlot(p,o,u)+foot('World   '+textPos(p),intro));
 const rotationRule=i=>Q(i,'What stays fixed when rotating a point around the origin?',
   'Its distance from the origin','Always its horizontal coordinate','Always its vertical coordinate',
   'A pure rotation preserves length. Coordinates generally change.','Think of a circular arc.');
 const spun=([x,y],rev)=>rev?[y,-x]:[-y,x];
 plan(22,'Follow the turn','Apply positive and negative planar rotations about a fixed origin.',rotationRule,
   Q(1,'A vector points right. Which way does a positive quarter turn take it?',
     'Up','Down','Right','The positive direction on this map is counterclockwise.','Follow the standard axes.'),
   [['Turn magnitude in degrees',45,90,135],['Direction','Positive','Negative']],tData('Turn one quarter.','Reverse direction.',2,'Turn farther.'),
   (a,b)=>{const t=(a+1)*45*(b?-1:1),p=pos(t,2);
     return [{t,p},[['Start','(2, 0)'],['Angle',t+'°'],['End',textPos(p)],['Radius',2]]];},
   'The dashed line shows the start. Compare the endpoint above and below the horizontal axis.',
   table+'A positive quarter turn maps (x, y) to (−y, x). A negative one maps it to (y, −x). Displayed coordinates round to four decimal places.',
   coord(-3,'x','Rotate (2, 3) by a positive quarter turn. Final'),
   (i,r)=>{const a=2+i,b=dx(i)*3,v=spun([a,b],r);
     return story(`An arrow ends at (${a}, ${b}). Turn it ${r?'clockwise':'counterclockwise'} by a quarter turn about the origin. World axes point right and up.`,...both(v,'Final'),rotationRule(i));},
   ({t,p},u,k,intro)=>{const o=[400,229],q=pix(o,pos(t*u,122),1);
     return cap('Rotation   '+t+'°')+circle(o,122,edge,ink,4)+line(o,[552,229],ice,4,'6 8')+line([400,87],[400,371],blue,3)+arrow(o,q,aqua,7)+led(q,u)+foot(textPos(p),intro);});
 const forwardRule=i=>Q(i,'If the elbow angle is relative, what sets the second link’s world direction?',
    'Shoulder angle plus elbow angle','The elbow angle alone','The difference in link lengths',
    'The second link turns with the first before the elbow adds its own relative rotation.','Compose rotations in order.');
 const forwardAxes=[['Shoulder in degrees',0,90,180],['Relative elbow','+90°','−90°']];
 const forwardModel=(a,b)=>{const s=90*a,t=b?-90:90,p=make(s,t);
   return [{s,t,p},[['Shoulder',s+'°'],['Relative elbow',t+'°'],['Second world angle',cleanAngle(s+t)+'°'],['Tip',textPos(p)]]];};
 const forwardNote=table+'The elbow turns relative to link one. Walk along link one at the shoulder angle, then along link two at the sum of both joint angles. A quarter turn exchanges axis roles and changes one sign. The grid is square.';
 plan(23,'Add the link vectors','Predict a gripper location from lengths and joint angles.',forwardRule,
   Q(0,'The shoulder is at 90 degrees. The elbow adds 90 degrees. Which way does link two point?',
    'Left','Up','Right','The second direction is 180 degrees measured from positive x.','Combine both rotations.'),
   forwardAxes,tData('Raise the shoulder.','Reverse the elbow.',2,'Rotate the first link left.'),forwardModel,
   'Follow the silver link for three units and the amber link for two. Check the gripper against the endpoint coordinates.',forwardNote,
   coord(2,'y','From the origin travel three units right then two up. Final'),
   (i,r)=>{const l=i+3,h=i+2,s=i%3*90,t=r?-90:90;
      return story(`In a right-and-up plane at the origin, link one is ${l} units and link two is ${h} units. Shoulder angle ${s} degrees from positive x. Relative elbow ${t} degrees. Positive rotation is counterclockwise.`,...both(make(s,t,l,h)),forwardRule(i));},
   ({s,t,p},u,k,intro)=>cap('Shoulder '+s+'°   ·   elbow '+t+'°')+board(130,56,540,331,43)+
     arm([400,240],s,t*(.75+.25*u),u,43)+foot('Tip   '+textPos(p),intro));
 const deltaRule=i=>Q(i,'What remains fixed during an isolated elbow rotation?',
    'The elbow pivot in world coordinates','The gripper tip in every pose','The angle of the second link in the world',
    'Holding the base and shoulder fixes the first link and its endpoint. Only the second link rotates here.','Check what lies upstream of the moving joint.');
 plan(24,'Move just the elbow','Calculate a change in position after a relative joint turn.',deltaRule,
   Q(0,'At fixed shoulder, which segment changes direction as the elbow turns?',
     'Second link','First link','The fixed base itself','Only the distal link rotates around the fixed elbow.','Follow the hinge.'),
   [['Final elbow','−90°','Straight','+90°'],['Shoulder','0°','90°']],tData('Straighten the elbow.','Rotate the shoulder.',2,'Bend in the other direction.'),
   (a,b)=>{const s=b*90,t=(a-1)*90,p=make(s,t),old=make(s,0);
      return [{s,t,p,old},[['Initial elbow','0°'],['Initial tip',textPos(old)],['Final tip',textPos(p)],['Change',textPos(add(p,mul(old,-1)))]]];},
   'Start with the links straight. The cross marks that baseline. Measure the final position relative to it, keeping the chosen shoulder fixed.',
   forwardNote+' Report each signed change as final coordinate minus initial coordinate.',
   coord(-2,'x','Tip begins at (5, 0) and ends at (3, 2). Signed change in'),
   (i,r)=>{const l=i+4,h=i+2,s=i%2*90,a=r?-90:0,b=90,p=make(s,b,l,h),o=make(s,a,l,h);
     return story(`A planar arm starts at the origin. Lengths are ${l} then ${h} units. Shoulder ${s} degrees stays fixed. The relative elbow changes from ${a} to ${b} degrees. Zero points right and angles increase counterclockwise.`,...both(add(p,mul(o,-1)),'Change in'),deltaRule(i));},
   ({s,t,p,old},u,k,intro)=>cap('Elbow   '+t+'°')+board(151,69,506,310,32)+pin(pix([355,273],old,32))+
    arm([355,273],s,t*u,u,32)+foot('Change   '+textPos(add(p,mul(old,-1))),intro));

 const inverse=i=>Q(i,'How does inverse kinematics differ from forward kinematics?',
    'It seeks joint settings for a specified target','It always chooses only one solution','It needs no link lengths',
    'One target can have multiple, one or no solutions. Forward kinematics starts with the joint settings.','Identify what is given and what is unknown.');
 const solutionQ=(n,ask='Number of distinct position solutions?')=>N(ask,n,'solutions',
    'Two circles can meet twice, once or never. Test the sum and difference bounds. At a boundary the two configurations merge before any restriction.','Count full turns as the same configuration.');
 const branchNames=['Above','Below'];
 const nearAxis=['Target distance',3,3.5,4,4.5,5,5.5];
 const poseData=(d,b)=>{
   const n=bounds(d,3,2);
   if(n===0)return {n,coordinate:'No solution'};
   const x=(d*d+5)/(2*d),y=Math.sqrt(Math.max(0,9-x*x));
   return {n,coordinate:textPos([x,b?-y:y])};
 };
 plan(31,'Two elbows, one target','Construct inverse positions and follow their merger at full reach.',inverse,
   Q(1,'The elbow can meet the two link-length circles at two points. What does that imply for a freely turning arm?',
    'Two configurations reach the same position','There is only one pose','The endpoint is impossible',
    'Each intersection specifies an elbow that satisfies both lengths.','The shoulder and target stay fixed.'),
   [nearAxis,['Elbow preference',...branchNames]],[[2,0,'Place the target at four.'],[2,1,'Reach it from below.'],[4,1,'Move to full extension.']],
   (a,b)=>{const d=3+a*.5,{n,coordinate}=poseData(d,b);
     return [{d,n},[['Target',textPos([d,0])],['Requested',branchNames[b]],['Elbow',coordinate],['Solutions',n]]];},
   'Slide the target across the outer arc. Select both bends for one target. Check whether the two elbow coordinates are distinct.',
   reachNote+' The upper and lower arms are constructed by intersecting two circles. The elbow x coordinate is (d² + 5) / (2d) for positive target distance d. Its squared height is nine minus x². The drawing stops at the outer limit on a miss. Coordinates round to four places.',
   N('One target is strictly between the inner and outer radii for two unequal free links. How many solutions?',2,'solutions','The two circles intersect at two distinct points.','Count the elbow branches.'),
   (i,r)=>{const n=i+3,d=[n,2*n+2,2*n+4][i%3],q=r?d-1:d;
     return story(`Two free links have lengths ${n+2} and ${n}. The target lies ${d} units from the base. ${r?'Move it inward by one unit.':'Keep this distance.'} Count only distinct configurations modulo full turns.`,
       val(q,'Final distance?','Move along the radius as specified.','An inward move reduces distance.'),solutionQ(bounds(q,n+2,n)),inverse(i));},
   ({d,b,n},u,k,intro)=>cap('Target   ('+d+', 0)')+poses(d,b,u,n>0)+foot(n+' distinct '+(n===1?'pose':'poses'),intro),
   ({x})=>stepDrag('a',6,x,(213+68*3)/800,(213+68*5.5)/800));
 const limits=i=>Q(i,'When should a geometric position solution be rejected by a joint limit?',
   'When a required angle is outside its allowed interval','When the endpoint itself is reachable','Only if both links are the same length',
   'Geometric reach is necessary. Each commanded joint must also satisfy its own bounds.','Apply all constraints to each candidate.');
 const permitted=(i,ok)=>solveMark(i,'Is the requested joint angle allowed?',ok,'The interval includes both endpoints. Reject a value strictly beyond either limit.','Compare the signed angle with both bounds.');
 plan(32,'The allowed bend','Apply inclusive angular limits to alternative elbow settings.',limits,
   Q(1,'An allowed range is −45 through 90 degrees, inclusive. Is a request for −60 allowed?',
    'No, it is below the lower limit','Yes, because 60 is below 90','Yes, every elbow angle is allowed','Negative sixty is less than negative forty-five.','Keep the minus sign.'),
   [['Relative elbow','−90°','0°','+90°'],['Allowed degrees','−90 to 45','−45 to 90']],tData('Try a straight joint.','Reverse the limits.',2,'Use the positive extreme.'),
   (a,b)=>{const t=90*(a-1),lo=b?-45:-90,hi=b?90:45,ok=t>=lo&&t<=hi;
     return [{t,lo,hi,ok},[['Request',t+'°'],['Inclusive limits',lo+'° to '+hi+'°'],['Permitted',yesNo(ok)],['Against opposite bend',t===0?'Same angle':ok?'Other excluded':'Other allowed']]];},
   'Compare the requested pointer with the allowed arc. The drawing displays the request even when it is outside the interval.',
   table+'Joint limits here are given in degrees without wrapping. A positive and a negative elbow angle of equal magnitude can reach the same point if the shoulder can adjust freely.',
   solveMark(0,'Does −45 meet a limit of −45 to 90 degrees inclusive?',true,'Equality at the lower endpoint is allowed.','Check the word inclusive.'),
   (i,r)=>{const n=12+i%90,x=i%2?n:-n,v=i+2,l=-n+(i%3===0?1:0),h=n-(i%3===1?1:0);
     return story(`A joint display reads ${x} degrees, with bounds ${l} to ${h} degrees inclusive. ${r?'Reverse the requested sign before checking.':'Use the displayed sign.'} An unwrapped dial provides ${v} counts per degree.`,
       permitted(i,(r?-x:x)>=l&&(r?-x:x)<=h),N('Absolute count magnitude of the request?',n*v,'counts','Use magnitude times counts per degree.','A sign reversal leaves magnitude unchanged.'));},
   ({t,lo,hi,ok},u,k,intro)=>{const o=[398,220],arc=seq(28).map(i=>pix(o,pos(lo+5*i,126),1));
     return cap('Allowed   '+lo+'° to '+hi+'°')+dial(o,102,24,u,t)+path('M'+arc.map(p).join('L'),aqua,'none',11)+
       led(pix(o,pos(t,126),1),u)+tag(178,231,t+'°')+foot(ok?'Allowed':'Beyond the limit',intro);});
 const singular=i=>Q(i,'What does an aligned two-link position singularity mean?',
    'One instantaneous tip direction is lost','The entire arm disappears from the workspace','No joint can turn',
    'The endpoint velocity contributions are parallel or opposite when both links are collinear. The set of instantaneous directions loses a dimension.','Consider motion perpendicular to each rotating radius.');
 const rank=(i,k)=>choose(i,'How many independent instantaneous tip directions span the plane of possible velocities here?',
   ['One','Two','Zero'],k===1?0:1,'Collinear links give a rank-one position Jacobian. A bent pair away from alignment gives rank two.','The determinant contains the sine of the relative elbow angle.');
 plan(33,'Motion at the edge','Compare instantaneous motion at bent, straight and folded configurations.',singular,
   Q(2,'With both links stretched horizontally, can a tiny joint velocity create a horizontal instantaneous tip velocity?',
    'No, both velocity contributions are vertical','Yes, any direction is possible','Yes, but only at full extension',
    'The tangent to either rotation at the tip is vertical in this pose. Finite bending can later change horizontal position.','Inspect tangents to the two rotations.'),
   [['Relative elbow','0°','90°','180°'],['Moving joint','Shoulder','Elbow']],tData('Bend the elbow.','Choose its tangent.',2,'Fold the links.'),
   (a,b)=>{const t=a*90,p=make(0,t),v=b?pos(t,2):p,velocity=[-v[1],v[0]];
     return [{t,p,velocity},[['Tip',textPos(p)],['Moving joint',b?'Elbow':'Shoulder'],['Velocity per radian',textPos(velocity)],['Independent directions',a===1?2:1]]];},
   'The arrow shows the tangent direction at the tip for a positive angular rate. Its length is fixed for visibility. Compare the vectors in the table.',
   table+'For rotation about a pivot, a displacement (x, y) from that pivot has tangent (−y, x) per radian. The two columns span two directions unless the links align. A folded elbow can reverse the arrow.',
   N('With links aligned and lengths three and two, how many independent instantaneous tip directions remain?',1,'direction','Both joint contributions lie on one line.','Count independent directions.'),
   (i,r)=>{const a=i+3,b=i+2,t=[0,90,180][i%3];
     return story(`The shoulder points right. Links have lengths ${a} and ${b}. Relative elbow angle is ${t} degrees. ${r?'Turn the elbow another 90 degrees counterclockwise.':'Keep this pose.'} Positive angles turn counterclockwise.`,
       coord(make(0,t+(r?90:0),a,b)[0],'x','Final gripper'),rank(i,(t+(r?90:0))%180?2:1),singular(i));},
   ({p,t,b,velocity:v},u,k,intro)=>{
     const o=[184,288],q=pix(o,p,59),e=add(q,mul([v[0],-v[1]],75/Math.hypot(...v)));
     return cap((b?'Elbow':'Shoulder')+' tangent   ·   '+t+'°')+board(80,81,646,289)+arm(o,0,t,u,59)+arrow(q,e,rose,8)+
       point(mix(q,e,u),white)+tag(637,181,'Per radian')+tag(637,233,textPos(v),rose)+foot('Instantaneous velocity',intro);
   });
 const countRule=i=>Q(i,'Why count the two fully extended drawings only once?',
   'The elbow positions coincide','A fully extended arm has no joints','The two endpoints no longer match',
   'At the outer limit, the two geometric branches merge into the same configuration.','Compare both elbow coordinates.');
 plan(34,'Count the solutions','Apply branch restrictions at and beyond the boundary of a workspace.',countRule,
   Q(0,'What happens when the target distance exceeds the sum of both link lengths?',
    'No configuration reaches it','Two bends remain','The elbow can stretch beyond its length','The longest possible radius is the sum.','Check the extended pose.'),
   [['Target radius',4,5,6],['Elbow condition','Either side','At or above axis']],tData('Reach the outer arc.','Restrict the elbow.',2,'Move past the boundary.'),
   (a,b)=>{const d=4+a,n=bounds(d,3,2),kept=b?Math.min(n,1):n;
     return [{d,n,kept},[['Distance',d],['Geometric solutions',n],['Allowed side',b?'Upper or level':'Either'],['Retained',kept]]];},
   'The crosshair marks the target. With either side allowed, a dotted link shows the second bend if it exists. Change the restriction and count again.',
   reachNote+' The horizontal axis passes through the base and target. A level elbow satisfies the upper-or-level condition. A dotted option is a geometric alternative, without an obstacle check.',
   N('A target has two distinct bends. Exactly the lower bend is excluded. How many remain?',1,'solution','Only the upper elbow remains.','Remove the excluded candidate.'),
   (i,r)=>{const l=i+5,h=i+3,d=[l+h-1,l+h,l+h+1][i%3],n=bounds(d,l,h);
     return story(`Free link lengths are ${l} and ${h}. A target lies ${d} units along positive x. ${r?'Keep only elbows strictly above the axis.':'Allow elbows on or above the axis.'} Count each distinct configuration once.`,
       val(l+h-d,'Outer reach minus target radius?','A negative margin means the target lies beyond full extension.','Sum lengths before subtracting distance.'),
       solutionQ(n===2?1:n===1&&!r?1:0,'Solutions retained by the given side condition?'),countRule(i));},
   ({d,b,n,kept},u,k,intro)=>{
      const x=(d*d+5)/(2*d),o=[213,223],q=pix(o,[x,-Math.sqrt(Math.max(0,9-x*x))],68);
      return cap((b?'Upper or level':'Either side')+'   ·   radius '+d)+poses(d,0,u,n>0)+
       (!b&&n===2?line(o,q,ice,6,'8 8')+line(q,pix(o,[d,0],68),ice,6,'8 8')+circle(q,13,ice,ink):'')+
       foot('Retained   '+kept,intro);
   });

 // Synthetic readings in grid coordinates. No inputs from an actual camera or motor.
 const noiseRule=i=>Q(i,'How should you interpret variation when the reference block does not move?',
   'The displayed measurements vary','The block must be moving','The arithmetic mean must be correct',
   'A fixed target can produce variable readings. Repetition can describe spread without ruling out shared bias.','Separate the reference from the observation.');
 const spread=(v)=>val(v,'Range of the readings?','Subtract the smallest reading from the largest.','Sort the values first.');
 const track=(goal,obs,u,show=true)=>{
   const x=v=>108+58*v;
   return line([108,258],[688,258],edge,5)+series(11,j=>line([x(j),247],[x(j),275],ice,3)+tag(x(j),321,j))+
     tile([x(goal),172])+line([x(goal),202],[x(goal),244],amber,5,'3 8')+
     obs.map((v,j)=>circle([x(v),220-j*41],13,aqua,blue)).join('')+(!show?'':led([x(obs[0]),220],u));
 };
 plan(41,'A jittering reading','Describe variation around a known position without confusing it with motion.',noiseRule,
   Q(0,'Three readings of an unmoving object differ. What can you conclude from their spread alone?',
     'The readings are variable','The block moved by exactly that amount','There is no measurement bias',
     'Variation describes the observed values. An unknown common error may still be present.','Look for an independent reference.'),
   [['Observation',1,2,3],['Record','Small spread','Wide spread']],tData('Read sample two.','Switch records.',2,'Read the next sample.'),
   (a,b)=>{const vals=b?[2,7,6]:[4,5,6],v=vals[a];
     return [{v,vals},[['Reference',5],['Samples',vals.join(', ')],['Current',v],['Signed difference',v-5],['Range',Math.max(...vals)-Math.min(...vals)]]];},
   'The block stays at five. Select each observation to compare it with the fixed marker. Inspect both records.',
   'The sample lists are prewritten and reproducible. Their range is highest minus lowest. A common offset would shift all samples without changing that range.',
   val(4,'Readings are 3, 7 and 5. Range?','Seven minus three gives four.','Read both extremes.'),
   (i,r)=>{const d=i+2;
     return story(`Readings for a fixed block are ${d}, ${3*d}, ${2*d} grid units. ${r?'Subtract a common offset of 2 units before comparing.':'The recorded origin is valid.'}`,
       spread(2*d),val(2*d-(r?2:0),'Mean after any correction?','A common offset changes each reading by the same amount.','Average all three corrected readings.'),noiseRule(i));},
   ({a,b,v},u,k,intro)=>cap((b?'Wide':'Small')+' spread   ·   sample '+(a+1))+track(5,[v],u)+foot('Observed   '+v,intro));
 const biasRule=i=>Q(i,'What can a fixed shift correct under this model?',
   'A constant additive bias','All random measurement noise','An unknown nonlinear distortion',
   'Subtracting an offset is appropriate when the same bias applies across the relevant range.','Check which error stays constant.');
 const offsetValue=(v)=>val(v,'Estimated true position?','Estimate bias as observed reference minus known reference. Subtract that bias from the block reading.','A sensor reading too high needs a subtraction.');
 plan(42,'The offset mark','Estimate and remove an assumed constant error using a known reference.',biasRule,
   Q(0,'A reference at 3 reads 5. Which correction follows under a constant additive bias?',
     'Subtract two','Add two','Divide every reading by two','The readings exceed the assumed truth by two units.','Find the shift at the known point.'),
   [['Observed block',5,7,9],['Reference reading',4,6]],tData('Read a farther block.','Increase the offset.',2,'Check the next block.'),
   (a,b)=>{const v=5+2*a,f=4+b*2,p=v-(f-3);
     return [{v,f,p},[['Reference truth',3],['Observed reference',f],['Offset',f-3],['Observed block',v],['Estimate',p]]];},
   'The diamond tracks the raw reading. Locate the corrected block marker by shifting back the observed reference error.',
   'In this synthetic example the only error is a constant offset. A single reference would not establish that assumption in actual measurements.',
   val(6,'A reference at 4 reads 6. The block reads 8. Estimate its position.','The sensor reads two too high.','Subtract the reference offset.'),
   (i,r)=>{const d=i+3,b=dx(i)*2;
     return story(`A known position ${d} reads ${d+b}. The block reads ${3*d+b}. Assume a shared additive bias. ${r?'Then express the corrected position relative to an origin 2 units to the right.':'Use the original origin.'}`,
       offsetValue(3*d-(r?2:0)),biasRule(i));},
   ({v,f,p},u,k,intro)=>cap('Reference   3 → '+f)+track(p,[v],u)+foot('Corrected   '+p,intro));
 const estimateRule=i=>Q(i,'What does raising one reading’s positive weight do in this weighted mean?',
    'Moves the estimate toward that reading if the inputs differ','Guarantees that the reading is unbiased','Moves it outside both readings',
    'Positive normalized weights keep the estimate between the inputs. More relative weight increases the reading’s influence.','Compare the weighted pull of each value.');
 const weighted=(v)=>val(v,'Weighted position estimate?','Multiply each estimate by its assigned weight. Divide their sum by the sum of the weights.','Normalize the weights.');
 plan(43,'Balancing observations','Combine two position estimates with explicit positive weights.',estimateRule,
   Q(1,'Can a positive weighted mean of two distinct coordinates lie outside their interval?',
    'No, it is a convex combination','Yes, all weights push outward','Yes, larger weights always overshoot',
    'After normalization the pair of positive weights sum to one.','Consider a balance point on a segment.'),
   [['First weight',1,2,3],['Second weight',1,2]],tData('Favor the first observation.','Balance the weights.',2,'Change their ratio.'),
   (a,b)=>{const x=1+a,y=1+b,v=(2*x+8*y)/(x+y);
     return [{x,y,v},[['Observations','2 and 8'],['Weights',x+' and '+y],['Weighted sum',2*x+8*y],['Estimate',fmt(v)]]];},
   'Change one weight at a time. The diamond lies at the estimated position. Compare equal weights with unequal weights.',
   'This teaching rule uses supplied positive confidence weights. A weighted mean can retain bias. The weights are assumptions, and the model supplies no guarantee of optimality.',
   val(4,'Give position 2 twice the weight of position 8. Estimate?','Two times two plus eight is twelve, divided by three.','Repeat the first reading twice.'),
   (i,r)=>{const x=i+2,b=i%2;
     return story(`Positions are ${x} and ${x+12}. Weights are ${b?2:1} and ${b?1:2}. ${r?'Swap the two weights before computing the mean.':'Use the displayed weights.'}`,weighted(x+((b===1)!==r?4:8)),estimateRule(i));},
   ({x,y,v},u,k,intro)=>cap('Weights   '+x+' and '+y)+line([111,269],[687,269],ice,5)+
     circle([212,183],19+12*x,aqua,glass)+circle([588,183],19+12*y,amber,'@brass')+
     tag(212,324,'2')+tag(588,324,'8')+led([212+(v-2)*376/6,269],u)+foot('Estimate   '+fmt(v),intro));
 const pairedRule=i=>Q(i,'Why calibrate the two coordinates separately?',
    'Each axis has its own signed offset','The same correction must always fit both axes','A square block can have only one coordinate',
    'The observed reference provides two components. They need not have the same sign or size.','Compare each axis with its own truth.');
 const pixelBoard=(estimate,raw,u)=>{
   const o=[196,340],grid=p=>pix(o,p,38);
   return board(107,62,586,312,38)+axes(...o,664,99)+pin(grid(raw),rose)+tile(grid(estimate))+
      line(grid(raw),grid(estimate),ivory,3,'5 7')+pulse(mix(grid(raw),grid(estimate),u),u,23,aqua);
 };
 plan(44,'The block center','Average observations, then apply a two-axis offset to estimate a target.',pairedRule,
   Q(0,'A camera adds one unit to every x reading. Will averaging many such readings remove that common shift?',
    'No, the offset survives averaging','Yes, any average removes all errors','Yes, y cancels x','A shared shift remains in the mean.','Try adding one to both inputs.'),
   [['Observed center x',4,6,8],['Offset','(1, −1)','(−1, 1)']],tData('Move the block right.','Reverse the offset.',2,'Estimate a new center.'),
   (a,b)=>{const x=4+2*a,c=b?-1:1,raw=[x,4],estimate=[x-c,4+c];
     return [{raw,estimate},[['Observations',textPos([x-1,3])+' and '+textPos([x+1,5])],['Mean',textPos(raw)],['Observed minus true',textPos([c,-c])],['Estimate',textPos(estimate)]]];},
   'A cross marks the mean raw position. Correct each axis separately. Compare the resulting block with that cross.',
   table+'Both observations have equal weight. The additive offset for each axis is assumed fixed. Averaging measures variation around the shifted position. Subtract the offset once from the paired mean.',
   coord(4,'y','Observed mean (6, 3), observed minus true (1, −1). Corrected'),
   (i,r)=>{const d=i+4,c=dx(i),x=d-c,y=d+2+c;
     return story(`Block observations are (${d-1}, ${d}) and (${d+1}, ${d+4}). Observed minus true equals (${c}, ${-c}) for the common bias. ${r?'A third observation at ('+(d+3)+', '+(d+5)+') gets equal weight.':'Average the pair equally.'}`,
       ...both([x+Number(r),y+Number(r)],'Corrected center'),pairedRule(i));},
   ({estimate,raw},u,k,intro)=>cap('Observed   '+textPos(raw))+pixelBoard(estimate,raw,u)+foot('Corrected   '+textPos(estimate),intro));

 // Fixed-step, dimensionless controller model. One update adds gain times the measured error.
 const errorRule=i=>Q(i,'Which signed error gives a positive value when the target is farther right?',
   'Target minus observed position','Observed position minus target','Absolute separation only',
   'Subtract current position from the goal. A negative result points back to the left.','Test a target at five and a reading at three.');
 const errorQ=(x)=>val(x,'Signed error, target minus observation?','Subtract the observation from the target.','Keep the sign.');
 const travel=(i,x)=>choose(i,'Which direction would a positive gain request?',['Right','Left','No motion'],x>0?0:x<0?1:2,
    'Positive error produces rightward motion and negative error produces leftward motion in this model.','Check the sign first.');
 plan(51,'Past the goal','Compute signed position error and relate the sign to direction.',errorRule,
   Q(1,'The gripper is to the right of the target. Which sign is target minus position?',
     'Negative','Positive','Exactly zero','The current coordinate is larger.','Subtract position from goal.'),
   [['Current position',2,5,8],['Target',5,7]],tData('Stop at five.','Move the target.',2,'Move past it.'),
   (a,b)=>{const x=2+3*a,y=5+2*b;
     return [{x,y},[['Current',x],['Target',y],['Error',y-x],['Direction',x===y?'Hold':y>x?'Right':'Left']]];},
   'Compare the diamond at the measured coordinate with the gold block. Read the signed difference.',
   'The single axis increases to the right. A positive correction moves to a larger position. The controller aims to reduce the magnitude of target minus position. '+physics,
   val(-3,'Position is 8 and target is 5. Signed error?','Five minus eight gives negative three.','Position exceeds target.'),
   (i,r)=>{const d=i+3,x=2*d,t=x+dx(i)*d;
     return story(`Positive motion goes right. The target is ${t}. The reading is ${x}. ${r?'The sensor reads 2 units too high. Correct it first.':'There is no offset.'}`,
       errorQ(t-x+(r?2:0)),travel(i,t-x+(r?2:0)));},
   ({x,y},u,k,intro)=>cap('Goal   '+y)+track(y,[x],u)+foot('Error   '+(y-x),intro));
 const gainRule=i=>Q(i,'How does a proportional update choose its size?',
   'Multiply the error by the gain','Always move by a full unit','Always move in the positive direction',
   'In this simplified model the error supplies sign and scale. The dimensionless gain specifies what fraction to apply.','Check whether a zero error gives a zero correction.');
 const feedbackNote='One update adds gain times the selected signed error to the current position. No saturation, force, inertia or continuous motion is modeled. This is a fictional sampled position rule and provides no hardware tuning guidance.';
 const nextQ=(x)=>val(x,'Position after the requested updates?','Multiply the signed error by gain and add the result to the current position. Recompute any later errors as instructed.','An update is an increment, not an absolute position.');
 const next=(x,g,t=8,obs=x)=>x+g*(t-obs);
 plan(52,'One correction','Apply a proportional update and inspect undershoot or overshoot.',gainRule,
   Q(0,'A target is four units ahead. How far does a gain of one half move the system?',
     'Two units','Four units','Eight units','Half the signed difference is two.','Multiply error by the gain.'),
   [['Gain',.5,1,1.5],['Start',4,6]],tData('Apply the whole error.','Start closer.',2,'Exceed the full correction.'),
   (a,b)=>{const x=4+2*b,g=.5*(a+1),v=next(x,g);
     return [{x,g,v},[['Target',8],['Start',x],['Correction',v-x],['Next',v],['Remaining error',8-v]]];},
   'The target is eight. The pointer moves from the chosen start to the position after one update.',feedbackNote,
   val(7,'Start at 6 with target 8 and gain 0.5. Next position?','Add half the difference to six.','First calculate error.'),
   (i,r)=>{const d=i+2,x=4*d,t=x+dx(i)*4*d,g=i%2?.5:1.5,a=next(x,g,t),b=next(a,g,t);
     return story(`Start at ${x} and aim for ${t}. The gain is ${g}. Add gain times fresh target-minus-current error at each update. ${r?'Make two updates.':'Make one update.'}`,
       nextQ(r?b:a),gainRule(i));},
   ({x,g,v},u,k,intro)=>cap('From '+x+'   ·   gain '+g)+track(8,[x+u*(v-x)],u)+foot('After one   '+v,intro));
 const settles=(series,target,band)=>{const last=series.reduce((s,v,i)=>Math.abs(v-target)>band?i:s,-1);
   return last===series.length-1?null:last+1;};
 const seriesRule=i=>Q(i,'Why is the first in-band sample insufficient to claim settling?',
   'A later sample may leave the band','The trace always stays inside afterward','Time order does not matter',
   'Check every later sample in the available record. A finite record does not guarantee what happens afterward.','Find the last sample outside the band.');
 const response=(xs,u,band=0)=>{
   const v=y=>344-y*15,x=i=>120+i*560/(xs.length-1),y=xs.map((z,j)=>[x(j),v(z)]);
   const t=u*(xs.length-1),j=Math.min(xs.length-2,Math.floor(t));
   return board(61,70,681,303,53)+(band?panel(105,v(8+band),595,30*band,edge,blue,2):'')+
    line([105,v(8)],[702,v(8)],amber,4,'6 8')+tag(53,234,'8',ivory)+path('M'+y.map(p).join('L'),aqua,'none',5)+
    y.map((p,i)=>circle(p,9,white,navy,3)+tag(x(i),391,i)).join('')+led(mix(y[j],y[j+1],t-j),u);
 };
 const sequences=[[0,4,6,7,7.5,8,8],[0,6,8,10,8,7.5,8],[0,3,7,8,9.25,7.5,6]];
 plan(53,'Inside the band','Find the first sample after which the trace stays within tolerance for the remaining record.',seriesRule,
   Q(0,'A response enters the band and then leaves it. Was that first entry the settling sample?',
     'No, a later value left the band','Yes, first entry always qualifies','Yes, if the starting error was large',
     'All later samples must also qualify.','Look beyond the first entry.'),
   [['Record','Smooth','Rebound','Late drift'],['Tolerance',1,.5]],tData('Inspect a rebound.','Narrow the tolerance.',2,'Look for a late drift.'),
   (a,b)=>{const x=sequences[a],tol=b?.5:1,t=settles(x,8,tol);
     return [{x,tol,t},[['Target',8],['Samples from zero',x.join(', ')],['Tolerance',tol],['Settled in this record',t??'No']]];},
   'Read the zero-based time below each sample. Compare all positions to eight. Equality with the upper or lower limit counts as inside.',
   'This study uses absolute tolerance in grid units. The record settles at the earliest index from which every remaining recorded sample stays in the inclusive band. A last value outside means settling was not observed.',
   N('At target 8 with tolerance 1, samples from zero are 5, 8, 10, 7, 8. First index that stays inside?',3,'sample index','The final out-of-band value is at index two.','Seven and nine qualify.'),
   (i,r)=>{const t=8+i,j=i%2?1:0,x=[t-3,t,t+(j?2:1),t-1,t];if(r)x.splice(3,0,t-(j?1:2));
     return story(`Target ${t}. Tolerance 1, including equality. Samples starting at zero are ${x.join(', ')}. Use only the recorded window.`,
       N('First index that stays inside?',settles(x,t,1),'sample index','Find the last out-of-band sample, then advance one index.','Begin counting at zero.'),val(t+1,'Upper edge of the band?','Add tolerance to the target.','The band extends in both directions.'),seriesRule(i));},
   ({x,tol,t},u,k,intro)=>cap('Band   8 ± '+tol)+response(x,u,tol)+tag(631,112,intro?'':'Index '+(t??'—'),ivory));
 const delayRule=i=>Q(i,'What changes when the controller uses an older measurement?',
   'It can correct an error that has already changed','The target must also move','Every overshoot disappears',
   'The update still starts at the current position. Its error can reflect an earlier position.','Distinguish the state being updated from the state being measured.');
 const simulate=(x,g,t,b,n)=>{
   const xs=[x];
   for(let j=0;j<n;j++)xs.push(next(xs[j],g,t,xs[Math.max(0,j-b)]));
   return xs;
 };
 const beyond=(xs,t)=>Math.max(0,...xs.map(v=>v-t));
 plan(54,'One update behind','Compare delayed and current feedback at fixed target and gain.',delayRule,
   Q(0,'A previous reading shows an error of four, but the current error is zero. Which error does a one-update delay use?',
     'Four','Zero','Their average','The explicitly delayed rule looks one step back.','Check the timestamp.'),
   [['Gain',.25,.5,1],['Measurement','Current','Previous']],tData('Try half gain.','Use the previous sample.',2,'Try full gain.'),
   (a,b)=>{const g=[.25,.5,1][a],x=simulate(0,g,8,b,8),extra=beyond(x,8);
     return [{x,g,extra},[['Goal',8],['Gain',g],['Position trace',x.map(fmt).join(', ')],['Largest overshoot',fmt(extra)],['Final error',fmt(8-x.at(-1))]]];},
   'Compare the traces at equal gain. Try the smaller step size with the one-step delay. The dashed line marks the target.',
   feedbackNote+' The last available value before the first step is the starting position. Overshoot here is the greatest amount above the fixed higher target during this window, or zero if never exceeded. Table values round to four places.',
   val(3,'A trace from below reaches 7, 11 and 9 with target 8. Largest overshoot?','The maximum recorded value is eleven.','Subtract target from the largest reading.'),
   (i,r)=>{const d=i+2,t=4*d,g=i%2?1:.5,x=simulate(0,g,t,Number(r),2);
     return story(`Start at 0, target ${t}, gain ${g}. Each update adds gain times (target minus observed position). ${r?'Use the previous step’s observation. Both updates use the initial reading.':'Use the current position each time.'} Make two updates.`,
       val(x[1],'Position after the first update?','Apply gain to the original error.','The initial reading is zero.'),nextQ(x[2]),val(beyond(x,t),'Largest overshoot?','Compare the maximum recorded position with the goal, reporting zero when the target was never exceeded.','Use both updates.'),delayRule(i));},
   ({x,g,b},u,k,intro)=>cap('Gain '+g+'   ·   '+(b?'previous':'current'))+response(x,u));

 // Continuous collision checks for these explicitly restricted path families.
 const pathRule=i=>Q(i,'Why can checking only endpoints miss a collision?',
   'The path between them can cross an obstacle','Clear endpoints guarantee every route','Collision depends only on the final position',
   'The entire traced segment must stay clear. A contact strictly between endpoints can block the path.','Inspect the closest intermediate point.');
 const contact=(i,v)=>solveMark(i,'Does the path remain clear under the stated contact rule?',v>0,
    'A strictly positive residual gap is required. Equality means contact in this model.','Subtract all radii and stated error bounds from the closest separation.');
 const clearGap=(v)=>val(v,'Signed clearance?', 'Subtract the excluded radius and any uncertainty from the minimum center distance. A negative result means overlap.','Use the closest point on the whole path.');
 const routeNote='This experiment isolates planar point or disk motion. The orange circle is a fixed obstacle. Touching counts as a collision. Link geometry is excluded until the final arm example. The table uses the entire stated path. '+physics;
 const obstacle=(x,y,r)=>circle([x,y],r,rose,wine,4)+line([x-.45*r,y-.45*r],[x+.45*r,y+.45*r],rose,6)+line([x-.45*r,y+.45*r],[x+.45*r,y-.45*r],rose,6);
 const lane=(d,r,error,u)=>{
   const y=306-d*50,q=[147+506*u,y];
   return board(67,82,666,304,50)+
    (error?line([147,y],[653,y],blue,2*(r+error)*50):'')+obstacle(400,306,50)+
    line([147,y],[653,y],ice,5,'8 8')+line([400,y],[400,306],ivory,4,'4 8')+
    circle(q,Math.max(r*50,6),amber,r?'@brass':amber,4)+(error?circle(q,(r+error)*50,ice,'none',4):'')+led(q,u);
 };
 plan(61,'Between the endpoints','Evaluate contact on a full horizontal segment, including the boundary.',pathRule,
   Q(1,'A straight segment passes through a blocked disk. Both endpoints are clear. Can this route be used?',
    'No, the interior collides','Yes, the endpoints suffice','Yes, if the final point is close','The interior is part of the plan.','Check the whole segment.'),
   [['Vertical separation',0,1,2],['Moving shape','Point','Unit disk']],tData('Try a tangent point.','Add a disk radius.',2,'Increase separation.'),
   (a,b)=>[{d:a,r:b},[['Center distance',a],['Fixed radius',1],['Moving radius',b],['Signed clearance',a-1-b],['Clear',yesNo(a>1+b)]]],
   'A point or a disk moves horizontally past a fixed obstacle of radius one. Compare closest center distance with both radii together.',
   routeNote+' The projection of the obstacle center lies within the segment. The closest center distance therefore equals the vertical separation.',
   val(0,'Two unit disks have center distance 2 at closest approach. Signed clearance?','The sum of radii is two, giving contact.','Subtract both radii.'),
   (i,r)=>{const n=i+2,d=i%2?n+2:n,h=r?2:1;
     return story(`A disk of radius ${h} moves horizontally from x = −${4*n} to x = ${4*n} at y = ${d}. A fixed obstacle disk of radius ${n} sits at the origin. Touching counts as collision.`,clearGap(d-n-h),contact(i,d-n-h),
       val(8*n,'Horizontal path length?','Subtract the signed start from the final x value.','The route spans both sides of zero.'));},
   ({d,r},u,k,intro)=>cap('Separation   '+d+'   ·   radius '+r)+lane(d,r,0,u)+foot('Clearance   '+(d-1-r),intro));
 const costRule=i=>Q(i,'Why can a longer detour have a lower trajectory cost?',
   'A large turning penalty can outweigh distance','Longer paths always cost less','Turns never affect the stated cost',
   'The objective includes both length and bends. Compare both terms for valid routes.','Check the price of each turn.');
 const routes=[[[0,0],[2,0],[2,1],[5,1],[5,0],[8,0]],[[0,0],[0,2],[8,2],[8,0]]];
 const travelCost=(n,name)=>N('Cost of route '+name+'?',n,'points','Add path length to bend count times the penalty.','Only changes of direction count as bends.');
 const cheaper=(i,a,b)=>choose(i,'Which valid route costs less?',['A','B','Tie'],a===b?2:a<b?0:1,
   'Both routes clear the obstacle. Compare the two complete objective values.','Include bend penalties in both totals.');
 const follow=(points,u)=>{
   const t=(points.length-1)*u,j=Math.min(points.length-2,Math.floor(t));
   return path('M'+points.map(p).join('L'),aqua,'none',7)+points.map(p=>circle(p,10,white,ink)).join('')+led(mix(points[j],points[j+1],t-j),u);
 };
 plan(62,'The price of a bend','Compare trajectory length and turn cost among valid paths.',costRule,
   Q(0,'A path of length ten has two bends. At three points per bend plus one per unit, what is its cost?',
     'Sixteen points','Thirteen points','Thirty points','Both bends incur a penalty.','Add six to length.'),
   [['Penalty per bend',0,1,2],['Path','A','B']],tData('Charge one per bend.','Check the other path.',2,'Increase the penalty.'),
   (a,b)=>{const n=b?12:10,k=b?2:4;
     return [{n,k},[['Path',b?'B':'A'],['Length',n],['Right-angle bends',k],['Cost',n+k*a],['Other cost',b?10+4*a:12+2*a]]];},
   'Follow each detour from left to right. Count corners and compare the resulting cost when a turn carries a penalty.',
   routeNote+' Both paths for a point marker avoid a disk of radius one half. Each unit of length costs one point. Each interior right-angle bend adds the selected penalty. The marker illustrates path order only.',
   N('Length is 12 with two bends at two points each. Cost?',16,'points','Twelve plus four equals sixteen.','Apply the penalty to every bend.'),
   (i,r)=>{const d=i+5,p=i%3,b=d+2;
     return story(`Valid route A has length ${d} and 4 bends. Valid route B has length ${b} and 2 bends. Cost is one point per unit plus ${p} ${p===1?'point':'points'} per bend. ${r?'B also incurs a fixed charge of 1 point.':'No other charges.'}`,
       travelCost(d+4*p,'A'),travelCost(b+2*p+Number(r),'B'),cheaper(i,d+4*p,b+2*p+Number(r)),costRule(i));},
   ({a,b,n,k:h},u,l,intro)=>cap('Route '+(b?'B':'A')+'   ·   penalty '+a)+board(71,80,658,294,67)+obstacle(400,290,33.5)+
     follow(routes[b].map(p=>pix([132,290],p,67)),u)+foot(n+' units   ·   '+h+' bends',intro));
 const uncertainty=i=>Q(i,'What does the expanded corridor represent?',
   'All positions allowed by the stated error bound','Only the most likely measured point','A guarantee that errors never exceed a chosen value',
   'A bound describes a set of possible displacements. A conclusion using it depends on that assumption.','Compare the widest allowed deviation with the available gap.');
 const boundNote='An ideal disk center may shift toward the obstacle by any amount up to the stated bound, including equality. The worst-case gap subtracts the full bound. A positive result certifies only this simple virtual model.';
 plan(63,'Widen the corridor','Check whether a positive nominal margin survives bounded uncertainty.',uncertainty,
   Q(0,'A planned gap is one unit and the uncertainty allows a shift of one toward the obstacle. Is strict separation guaranteed?',
    'No, contact is possible','Yes, equality always clears','Yes, uncertainty only helps','The worst-case gap is zero, which includes contact.','Subtract the full allowed movement.'),
   [['Center separation',2,2.5,3],['Uncertainty',.5,1]],tData('Move the lane up.','Allow one unit of variation.',2,'Widen clearance.'),
   (a,b)=>{const d=2+a/2,e=.5+b/2,h=d-1.5;
     return [{d,e,h},[['Center separation',d],['Radius sum',1.5],['Planned gap',h],['Worst gap',h-e],['Strictly clear',yesNo(h>e)]]];},
   'The moving disk has radius one half and the fixed one radius one. Read the outer ring for the complete allowed displacement.',
   routeNote+boundNote,
   val(.5,'The planned margin is 1.5 units and movement uncertainty is one. Worst gap?','Subtract the entire error allowance.','Include equality.'),
   (i,r)=>{const d=i+5,s=i%2?1:-1,e=d+s;
      return story(`The minimum center separation on a straight pass is ${2*d} units. Radii sum to ${d}. The center can shift toward the obstacle by up to ${e}. ${r?'A second independent bounded shift can add up to 1 unit in the same direction.':'No other error is present.'} Contact counts as collision.`,
        val(d,'Gap before uncertainty?','Subtract both radii from center distance.','Use the radius sum once.'),
        clearGap(d-e-Number(r)),contact(i,d-e-Number(r)),uncertainty(i));},
   ({d,e,h},u,k,intro)=>cap('Separation '+d+'   ·   bound '+e)+lane(d,.5,e,u)+foot('Worst gap   '+(h-e),intro));
 const sweepRule=i=>Q(i,'What is still needed after checking a reachable goal?',
    'The whole swept path and relevant uncertainty','Only the target radius repeated','Only the number of poses at the goal',
    'A configuration can be reachable even when a chosen approach intersects an obstacle.','Look for the closest point through the entire motion.');
 const sweepArt=(d,e,u)=>{
   const o=[158,224],t=-30+60*u,z=pix(o,pos(0,d),52),p1=pix(o,pos(-30,5),52),p2=pix(o,pos(30,5),52);
   return board(48,68,714,315,52)+path('M'+p(o)+' L'+p(p1)+' A260 260 0 0 0 '+p(p2)+' Z',edge,blue,2)+
     path('M'+p(p1)+' A260 260 0 0 0 '+p(p2),ivory,'none',4)+
     obstacle(z[0],z[1],52)+circle(z,52*(1+e),rose,'none',4)+
     arm(o,t,0,u,52)+pin(p2)+tag(669,237,'Goal',aqua);
 };
 plan(64,'The swept arm','Evaluate the full sweep of a straight arm against a bounded obstacle location.',sweepRule,
   Q(0,'Both endpoint poses are clear. Does that settle collision status for a rotating arm?',
    'No, intermediate angles can collide','Yes, only the endpoints exist','Yes, reach automatically implies clearance',
    'A rotating link passes through all intervening angles in this model.','Find the closest approach during the sweep.'),
   [['Obstacle distance',5,6,7],['Position bound',0,1]],tData('Move the obstacle outward.','Widen its position bound.',2,'Try the farther obstacle.'),
   (a,b)=>{const d=5+a,g=d-6;
      return [{d},[['Arm length',5],['Obstacle radius',1],['Nearest nominal center distance',d-5],['Gap at closest angle',g],['Worst gap',g-b],['Clear for all allowed positions',yesNo(g>b)]]];},
   'A fully extended arm turns from minus thirty to plus thirty degrees. Check the middle of the sweep against the outer obstacle ring.',
   'Both links stay straight. For collision checks the arm is the thin centerline from base to tip. Motor and gripper housings are decorative. The obstacle center lies on the positive x axis beyond or at the arm radius. Distance is smallest at zero degrees. Subtract arm length, obstacle radius and position bound from base-to-center distance. Contact counts as collision. '+physics,
   val(1,'A straight arm spans 5, the disk center is 8 from base, its radius is 1 and the position bound is 1. Worst gap?','The closest angle aligns with the disk. Eight minus five minus one minus one equals one.','Subtract the position bound in full.'),
   (i,r)=>{const l=i+6,h=i+3,d=l+h+3+i%3,v=r?2:1,g=d-l-h-v-2;
     return story(`Fully extended collinear links of length ${l} and ${h} rotate through zero from negative to positive angles. Treat the whole arm as a line segment. A disk of radius 2 has its center on the positive x axis ${d} units from the base. The center can move up to ${v} unit${v===1?'':'s'} in any direction. Contact is collision.`,
       val(l+h,'Swept outer radius?','Add the straight link lengths.','Both links extend outward.'),
       clearGap(g),contact(i,g),sweepRule(i));},
   ({d,b},u,k,intro)=>cap('Distance '+d+'   ·   uncertainty '+b)+sweepArt(d,b,u)+foot('Worst gap   '+(d-6-b),intro));
})(typeof window==='undefined'?globalThis:window);
