/* Neuroanatomy · U08-P01. Authored atlas examples. No compiler, code evaluation or external input. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A message travels toward a hand.|Follow the brain and spinal cord.|Another branch reaches beyond them.|Where do the two systems meet?',
  12:'An atlas can show many sections.|Slide one plane through the brain.|Turn it to reveal different landmarks.|Which direction stays fixed across each slice?',
  13:'Two arrows point toward opposite hemispheres.|The atlas turns to face you.|A marker appears on your left.|Whose left does the picture show?',
  14:'A loose atlas page needs a label.|The top of the brain faces upward.|Check which side faces the viewer.|Can you place the missing marker?',
  21:'A narrow stalk supports the forebrain.|Trace it upward from the spinal cord.|Three regions appear along the way.|Which one sits between the others?',
  22:'Fine folds gather near the back.|Find the rounded bridge in front.|Compare the larger folds above.|Which landmarks surround the cerebellum?',
  23:'Two folded halves dominate the view.|A deep cleft marks their boundary.|Trace a point across the surface.|When does it cross between hemispheres?',
  24:'Three windows show different brain sections.|Start with the largest folded surface.|Follow the stalk and finer folds.|Which landmark identifies each division?',
  31:'A colored outline follows the cortex.|Find the groove near the middle.|Look below the long lateral groove.|Where would you place each lobe?',
  32:'The cortical surface rises and dips.|Follow one fold along its crest.|Compare that height with nearby slopes.|Which points sit on a ridge?',
  33:'A groove runs between neighboring ridges.|The atlas traces a narrow valley.|Now compare two nearby depressions.|How deep is each visible groove?',
  34:'A surface map has turned around.|Follow its front and back markers.|Use the grooves to restore orientation.|Which label belongs on this patch?',
  41:'A narrow space marks the middle.|Two deep structures flank that space.|Move your pointer toward the center.|Which landmark helps locate the thalamus?',
  42:'A cluster appears beneath the cortex.|A pale band separates nearby nuclei.|Trace the shapes beside that band.|Which structure lies farther out?',
  43:'A curved fold occupies the temporal lobe.|Zoom into its inner edge.|Several connected parts share this neighborhood.|Which parts belong to the same formation?',
  44:'The atlas pin disappears behind a slice.|Move the section through the model.|Check the side and vertical position.|Which page contains the original pin?',
  51:'A folded surface surrounds a pale core.|Another darker island lies deep inside.|Compare cell bodies and bundled fibers.|Does depth alone identify the tissue?',
  52:'One bundle stays near the surface.|Another reaches a deeper structure.|Track the endpoints of each route.|How should those fibers be classified?',
  53:'An arch bridges two cerebral hemispheres.|Follow a route toward the midline.|Compare it with a nearby curved path.|Which fibers cross to the other side?',
  54:'The atlas connects several marked regions.|Follow the route one link at a time.|Check the endpoints before naming each link.|Where does the route change hemispheres?',
  61:'Two atlases outline the same ridge.|One boundary shifts along a fold.|Compare both labels at one point.|Where do the maps disagree?',
  62:'A network joins several atlas regions.|Some links pass through another region.|Look for a separate direct connection.|Which routes does the diagram support?',
  63:'Two markers sit close together.|A coarse grid covers the surface.|Slide the boundary between their positions.|Can both markers share one cell?',
  64:'Two teams divided the same surface.|Their colored borders do not line up.|Count shared landmarks in each region.|How certain is the best match?'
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
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','neu'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#neu'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U08-P01-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Neuroanatomy',lines:lines[n].split('|'),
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

 const badge=([x,y],name,c=white,r=26)=>circle([x,y],r,c,navy)+label(x,y+10,name,c,30);

 const select=(i,ask,key,keys,why,clue)=>Q(i,ask,key,...keys.filter(k=>k!==key),why,clue);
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
   },drag?({x})=>stepDrag('a',a.length-1,x):undefined);
 };


 // Glyphs depict data movement. Annotate state with text as well as color.
 const lilac='#d5bdf9';
 const tag=(x,y,t,c=white)=>guide(x,y,t,c);
 const led=(p,u,c=amber)=>mark(p,c)+pulse(p,u,20,c);
 const tData=(a,b,x,c)=>[[1,0,a],[1,1,b],[x,1,c]];

 const path=(d,c=edge,fill='none',width=4)=>`<path d="${d}" stroke="${c}" fill="${fill}" stroke-width="${width}"/>`;
 const oval=(x,y,a,b,c=white,f=glass,d=3)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" stroke="${c}" stroke-width="${d}" fill="${f}"/>`;
 const at=(x,y,k,body,flip=false)=>`<g transform="translate(${x} ${y}) scale(${flip?-k:k} ${k})">${body}</g>`;
 const cap=(name)=>tag(400,48,name,ivory);
 const result=(t,intro)=>tag(400,418,intro?'Trace the landmarks':t,amber);
 const plum='#743f5a',blue='#114761',fold='#3d6076';
 const side=['Left','Right','Midline'],planes=['Sagittal','Coronal','Horizontal'];
 const route=(ps,u,c=amber)=>{
   const t=Math.min(u,1)*(ps.length-1),j=Math.min(ps.length-2,Math.floor(t));
   return series(ps.length-1,i=>line(ps[i],ps[i+1],c,7))+led(mix(ps[j],ps[j+1],t-j),u,c);
 };
 // Left-facing lateral view. Independent silhouettes make the stem and posterior folds visible together.
 const profile=(hi=-1)=>{
   const c=j=>hi===j?amber:hi<0?[aqua,lilac,rose][j]:edge;
   const f=j=>hi===j?'@brass':['@pane','#5b5588',plum][j];
   return path('M-32 -15 C-19 28 -47 32 -20 67 Q-21 98 -2 135 L29 135 Q12 94 29 72 L38 8 Z',c(1),f(1),5)+
     path('M-20 67 Q0 76 27 65 M-25 25 L29 30',navy,'none',4)+
     path('M35 30 Q73 6 135 20 Q202 52 166 89 Q146 116 84 109 Q26 104 19 69 Q15 46 35 30Z',c(2),f(2),5)+
     series(6,i=>path('M'+(35+3*i)+' '+(42+i*10)+'q52 -14 118 5',navy,'none',3))+
     path('M-161 4 C-240 -14 -189 -104 -132 -105 Q-114 -135 -76 -129 Q-29 -152 19 -132 Q61 -138 94 -116 Q156 -112 173 -63 C219 -32 182 28 155 22 Q106 38 64 20 Q12 23 -42 49 Q-110 76 -130 24Z',c(0),f(0),6)+
     path('M-126 19 Q-91 -31 -54 -18 Q-14 -8 34 -37 M-12 -138 Q-49 -123 -29 -90 T-16 -45 M-155 -89 Q-116 -96 -120 -62 T-80 -32 M-88 -121 Q-64 -112 -74 -77 T-51 -43 M37 -123 Q-1 -108 18 -86 Q32 -70 9 -65 M75 -107 Q53 -84 82 -63 T69 -18 M130 -94 Q120 -65 151 -49 T130 -10 M-85 36 Q-89 9 -53 13 T3 -8 M45 4 Q118 -15 104 -59 M-186 -28 Q-161 -51 -149 -17',navy,'none',6)+
     path('M-114 -109 Q-73 -149 -19 -135 M89 -107 Q139 -104 159 -71',white,'none',3);
 };
 const halves=(hi=-1)=>[false,true].map((right,j)=>at(0,0,1,
   path('M-8 -103 Q-33 -153 -83 -128 Q-125 -126 -142 -89 Q-182 -53 -161 -10 Q-186 41 -139 83 Q-119 125 -72 126 Q-30 147 -9 107Z',hi===j?amber:aqua,hi===j?'@brass':'@pane',5)+
   path('M-111 -106 Q-68 -79 -91 -65 T-127 -17 M-18 -85 Q-69 -108 -63 -45 T-18 -10 M-160 -10 Q-111 16 -87 -12 T-40 2 M-27 10 Q-89 20 -65 49 T-41 104 M-143 35 Q-88 27 -103 92 M-123 54 L-129 73',navy,'none',6),right)).join('');
 const halvesAt=(hi,x=400,y=230,k=1)=>at(x,y,k,halves(hi));
 const xray=(hi=-1)=>{
   const c=j=>hi===j?amber:aqua;
   return [false,true].map(r=>at(0,0,1,
     path('M-6 -82 C-24 -159 -183 -104 -177 -4 Q-177 140 -92 112 Q-67 117 -55 78 L-18 65Z',edge,'@pane',6)+
     path('M-20 -47 Q-75 -87 -128 -42 Q-94 -60 -24 -24Z',white,navy,3)+
     path('M-28 -54 Q-110 -92 -112 -16 Q-92 -64 -31 -38Z',c(1),hi===1?'@brass':fold,3)+
     path('M-58 -38 L-92 31',white,'none',8)+
     path('M-86 -30 Q-146 6 -117 30 Q-105 35 -100 22Z',c(2),hi===2?'@brass':plum,3)+
     region([[-92,-17],[-100,18],[-85,20]],c(3),hi===3?'@brass':'#695189',3)+
     oval(-35,11,26,29,c(0),hi===0?'@brass':'#655595',4)+
     path('M-125 72 C-116 37 -55 56 -67 73 Q-83 93 -104 80 Q-111 70 -96 68 T-84 73',c(4),hi===4?'@brass':plum,6),r)).join('')+line([0,-56],[0,50],ivory,4,'7 9');
 };
 const offset=(i,r)=>2*(i+1)+(r?1:0);
 const axial=(i,ask,val,why,hint)=>choose(i,ask,side,val===0?2:val>0?1:0,why,hint);
 const dist=(v,ask='Distance from the midline?')=>N(ask,Math.abs(v),'atlas units','Distance is the size of the difference, independent of its sign.','Count the space to the reference line.');


 const systemKeys=['Central','Peripheral','Neither'];
 const systemRule=i=>Q(i,'Which pair forms the central nervous system?','Brain and spinal cord','Brain and spinal nerves','Spinal cord and limb nerves','Spinal nerves lie in the peripheral system. The cord itself is central.','Separate the spinal cord from nerves outside it.');
 const lengthQ=(v,prompt='Length in the peripheral system?')=>N(prompt,v,'diagram units','Only include segments assigned to the requested structure.','Separate the path into labeled parts.');
 const systemQ=(i,index)=>choose(i,'How is the highlighted segment classified?',systemKeys,index,'The cord is central. A nerve running to a limb lies outside that system.','Do the fibers lie in the cord or in the named nerve?');
 plan(11,'At the junction','Compare a central pathway with nerves outside the spinal cord.',systemRule,
   Q(0,'A signal leaves the spinal cord along a spinal nerve. Which system contains that nerve?',systemKeys[1],systemKeys[0],systemKeys[2],'The peripheral system includes the spinal nerves.','Where is the cord boundary?'),
   [['Highlight','Brain','Spinal cord','Limb nerve'],['Peripheral branch','Left','Right']],tData('Find the cord.','Change the branch.',2,'Trace the limb nerve.'),
   (a,b)=>[{pt:[[400,133],[400,245],[400+(b?147:-147),300]][a]},[['Segment',['Brain','Spinal cord','Limb nerve'][a]],['Branch',side[b]],['System',systemKeys[+(a===2)]]]],
   'Use the diamond to compare the brain, cord and the branch beyond the cord. Follow the labeled side of this rear view.',
   'The central nervous system includes the brain and spinal cord. The branching spinal nerves belong to the peripheral system. This outline shows connectivity at a broad scale and omits intermediate structures.',
   select(0,'A marker sits in the spinal cord. Which system?',systemKeys[0],systemKeys,'The cord belongs with the brain in the central system.','A spinal nerve is a different structure.'),
   (i,r)=>{const c=offset(i,r)+4,n=5+2*i,h=i%2;
     return story(`A diagram traces ${c} units inside the spinal cord and ${n} units along a limb nerve. ${r?'A further nerve branch extends 3 units. Follow the full route.':'Stop there.'} Highlight the ${h?'limb nerve':'spinal cord'}.`,systemQ(i,h),lengthQ(n+(r?3:0)));},
   ({pt,a,b},u,k,intro)=>cap('Rear view   ·   '+['Brain','Spinal cord','Limb nerve'][a])+
    path('M229 360 L247 275 Q254 232 344 217 L354 178 L446 178 L456 217 Q546 232 553 275 L571 360 M305 356 L322 273 M495 356 L478 273',edge,'none',5)+
    line([400,167],[400,357],aqua,18)+series(8,j=>line([386,205+20*j],[414,205+20*j],edge,4))+
    halvesAt(-1,400,140,.43)+[-1,1].map((d,j)=>series(4,l=>path(`M400 ${230+l*9}q${110*d} ${-15+l*3} ${147*d} ${70+l*6}l${22*d} 43`,b===j?amber:edge,'none',4))).join('')+
    tag(151,266,'Left',b?white:amber)+tag(649,266,'Right',b?amber:white)+led(pt,u)+result(systemKeys[+(a===2)],intro));
 const planeRule=i=>Q(i,'Which section separates front from back?','Coronal','Horizontal','Sagittal','A coronal section holds the front-to-back position constant.','What can vary within the section?');
 const axis=['left to right','front to back','bottom to top'];
 const planeKey=(i,j)=>choose(i,'Name this plane.',planes,j,'Sagittal fixes a side position, coronal a front-to-back position, horizontal a height.','Use the axis perpendicular to the page.');
 const pageQ=(v)=>N('Which page contains the marker? Start at page zero.',v,'page index','Divide distance from the first page by the spacing.','Spacing is measured between neighboring pages.');
 plan(12,'Floating sections','Identify a plane by the direction in which its pages advance.',planeRule,
   choose(0,'A stack of pages separates left from right portions. Which plane describes a page?',planes,0,'Parallel sagittal sections separate left from right.','The first pages start at one side.'),
   [['Section','Sagittal','Coronal','Horizontal'],['Position','Center','Offset']],tData('Turn the section.','Advance the page.',2,'Look down on the stack.'),
   (a,b)=>[{d:b?41:0},[['Plane',planes[a]],['Page axis',axis[a]],['Offset',b?'One step':'At center']]],
   'Follow the lit outline in the perspective drawing. A shared axis runs through the page stack.',
   'A sagittal plane divides left and right portions. A coronal plane divides anterior and posterior portions. A horizontal plane divides upper and lower portions. The planes are schematic and spacing is arbitrary.',
   choose(0,'Pages advance bottom to top. What plane is each page?',planes,2,'Holding height constant gives a horizontal page.','The page has one fixed height.'),
   (i,r)=>{const j=i%3,n=2+i,s=r?3:1;
      return story(`A stack advances from ${axis[j]}. Pages have zero thickness and are spaced ${s} atlas units apart. The marker lies ${s*n} units along this axis from the first page.`,planeKey(i,j),pageQ(n));},
   ({a,b,d},u,k,intro)=>{
     const project=([x,y,z])=>[400+y+x*.57,213-z-x*.29];
     const square=(j,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>project([[d,s*170,t*82],[s*117,d,t*82],[s*117,t*170,d]][j]));
     const outline=square(a,d);
     return cap('Anatomical planes')+at(399,213,.89,profile())+
       region(square(a,d-32),edge,'none',4)+region(outline,ivory,glass,5)+route(outline.concat([outline[0]]),u)+tag(400,386,'Pages   ·   '+axis[a],aqua)+tag(400,427,intro?'Find the plane':planes[a],amber);
   });
 const facing=['From behind','Facing viewer'];
 const sideRule=i=>Q(i,'The person faces you. Which side is on your screen left?','Their right','Their left','The midline','A front view reverses screen and anatomical sides.','Visualize two people facing each other.');
 const coords=[-1,0,1];
 const orientQ=(i,x)=>axial(i,'Which anatomical side is marked?',x,'Use the person’s own left and right. A front view reverses screen left and right.','First locate the screen midline.');
 const viewPlot=({a,b,x},u,k,intro)=>cap(facing[b])+halvesAt(-1)+
    tag(114,225,side[b],aqua)+tag(686,225,side[1-b],aqua)+line([400,80],[400,368],ivory,3,'4 9')+
    led([400+95*x,232],u)+result(side[a===1?2:x*(1-2*b)>0?1:0],intro);
 plan(13,'Whose left?','Translate screen positions into anatomical left and right.',sideRule,
   Q(0,'A pin appears on screen right from behind. Which anatomical side is marked?',side[1],side[0],side[2],'Rear views preserve sides.','Face the same direction as the person.'),[['Screen position','Left','Center','Right'],['View',...facing]],tData('Find the middle.','Face the viewer.',2,'Mark screen right.'),
   (a,b)=>[{x:coords[a]},[['Screen',a===1?'Center':side[a/2]],['View',facing[b]],['Anatomical side',a===1?side[2]:side[b?1-a/2:a/2]]]],
   'Locate the marker, then keep its screen position fixed and turn the view. Compare labels on either side of the cleft.',
   'Anatomical left and right belong to the person. A view from behind aligns with their sides. A front view swaps screen and anatomical sides. A marker centered on the line has no assigned side.',
   Q(0,'In a front view, screen right marks which side?',side[0],side[1],side[2],'When facing a person, their left appears on your right.','Look along opposite directions.'),
   (i,r)=>{const y=offset(i,r)+5,d=i%2?1:-1,v=Math.floor(i/2)%2;
     return story(`The viewer looks ${v?'at the front':'from behind'}. The marker starts ${y} units to screen ${d<0?'left':'right'} of center. ${r?'Move it 3 units toward center.':'Hold its position.'}`,orientQ(i,d*(v?-1:1)),dist(y-(r?3:0)));},
   viewPlot,true);
 const coronalRule=i=>Q(i,'A coronal page lacks a viewing direction. What can identify anatomical left?','A trusted side marker','The brighter half','The larger half','General symmetry and brightness do not fix viewing direction.','A label provides orientation.');
 plan(14,'A page without a compass','Use a plane and a side marker together to orient a section.',coronalRule,
   Q(0,'You face a person in a coronal view. Where does their left appear?','Screen right','Screen left','At the center','Facing a person reverses left and right.','Try the opposite view.'),
   [['Column from left',2,5,8],['Anatomical left at','Screen left','Screen right']],tData('Center the pin.','Swap the page orientation.',2,'Place the marker at eight.'),
   (a,b)=>[{x:coords[a]},[['Plane','Coronal'],['Column',2+3*a],['Midline',5],['Anatomical left',b?'Screen right':'Screen left'],['Pin',a===1?side[2]:side[b?1-a/2:a/2]]]],
   'Find the L marker before assigning the diamond to a hemisphere. The row of ticks increases from screen left.',
   'The page divides front and back. Anatomical left is set by the L marker and the top is superior. These fictional page coordinates have a midline at five.',
   Q(1,'An L label is on screen right. A pin appears left of the midline. Which anatomical side?',side[1],side[0],side[2],'The pin is opposite the left label.','Find the side letter first.'),
   (i,r)=>{const center=8+2*i,d=2+i,reverse=i%2;
     return story(`This page separates front and back. Its top is superior. The left hemisphere is marked on screen ${reverse?'right':'left'}. Columns increase to screen right. Center is column ${center}. The pin starts at column ${center+(r?d:-d)}. ${r?'Mirror the pin across center, keeping labels fixed.':'Leave the pin there.'}`,planeKey(i,1),orientQ(i,reverse?d:-d),dist(d,'Final distance from center?'));},
   ({x,b},u,k,intro)=>cap('Superior   ↑')+at(400,213,1.05,xray())+badge([b?680:120,202],'L',ivory)+series(11,j=>line([230+34*j,351],[230+34*j,j===5?374:364],j===5?white:edge,3))+
    line([400+102*x,207],[400+102*x,350],ivory,3,'7 9')+led([400+102*x,207],u)+result('Column '+(5+3*x)+'   ·   '+side[x===0?2:x*(1-2*b)>0?1:0],intro),true);

 const pieces=['Midbrain','Pons','Medulla'],divisions=['Cerebrum','Brainstem','Cerebellum'];
 const findStem=i=>Q(i,'Which sequence goes from the spinal cord toward the forebrain?',
   'Medulla, pons, midbrain','Pons, midbrain, medulla','Midbrain, pons, medulla',
   'The medulla continues from the cord. The pons is between it and the midbrain.','Start with the lowest part of the brainstem.');
 const stemQ=(i,j)=>choose(i,'Name the part at the pin.',pieces,j,'In order from the top, the three parts are midbrain, pons and medulla.','Check which end adjoins the spinal cord.');
 const levels=['Upper','Middle','Lower'];
 plan(21,'Climbing the stem','Place the midbrain, pons and medulla relative to the spinal cord.',findStem,
   choose(0,'Which brainstem division meets the spinal cord?',pieces,2,'The medulla is the lowest division.','Start below the pons.'),
   [['Band',...levels],['Trace from','Forebrain','Spinal cord']],tData('Center the pin.','Approach from below.',2,'Find the lowest band.'),
   (a,b)=>[{start:b?342:94},[['Selected part',pieces[a]],['Above',a===0?'Forebrain':pieces[a-1]],['Below',a===2?'Spinal cord':pieces[a+1]],['Stop number',(b?3-a:1+a)]]],
   'Locate the diamond on the enlarged stalk. Compare its position with the segments immediately above and below.',
   'The brainstem connects to the spinal cord below and the forebrain above. This side view exaggerates thicknesses. Each band represents one division, with the pons bulging in front.',
   choose(1,'Which division sits immediately above the pons?',pieces,0,'That is the uppermost division.','Find the top of the three.'),
   (i,r)=>{const h=i+2,j=i%3;
     return story(`An enlarged stem diagram has three equal bands ${h} units tall, representing the three divisions in order. Start ${r?'at the spinal cord and go up':'just below the forebrain and go down'}. The pin is in band ${j+1} from that end.`,stemQ(i,r?2-j:j),
     lengthQ(j*h,'Distance traveled before entering the marked band?'));},
   ({a,start},u,k,intro)=>cap('Brainstem   ·   side view')+at(206,201,.78,profile(1))+
    series(3,j=>panel([470,434,483][j],97+j*80,[135,171,122][j],77,white,j===a?'@brass':'@pane',j===1?37:12))+
    route([[695,start],[695,136+a*80],[610,136+a*80]],u,aqua)+led([525,136+a*80],u)+result(pieces[a],intro));
 const behindRule=i=>Q(i,'Which clue helps locate the cerebellum in a side view?','Fine folds behind the brainstem','A large front-facing cerebral pole','A cleft running between the cerebral hemispheres','The cerebellum lies posterior to the stem and below the rear cerebrum.','Look for the smaller folded structure.');
 const relative=['Posterior','Anterior','Same depth'];
 const frontQ=(i,x)=>choose(i,'Where is the cerebellar point relative to the comparison point?',relative,x>0?0:x===0?2:1,'Posterior means toward the back. Anterior means toward the front.','Check the direction of increasing depth.');
 plan(22,'Fine folds','Use posterior and inferior relationships to locate the cerebellum.',behindRule,
   choose(0,'Which division has fine folds behind the brainstem?',divisions,2,'The cerebellum has many fine folds called folia.','Compare the large hemispheres with the smaller folded mass.'),
   [['Compare with','Pons','Midbrain','Rear cortex'],['Measure','Front to back','Height']],tData('Choose the midbrain.','Switch to height.',2,'Compare the rear cortex.'),
   (a,b)=>{const ref=[[-8,50],[0,10],[111,-62]][a],d=[111-ref[0],71-ref[1]][b];
     return [{ref},[['Cerebellar point','111 back, 71 down'],['Reference point',ref[0]+' back, '+ref[1]+' down'],['Marked difference',d+' diagram units'],['Relative position',d===0?'Same depth':b?'Inferior':'Posterior']]];},
   'Compare the smaller folded mass with a circle on each reference. Axes use signed diagram positions measured from an arbitrary origin.',
   'Posterior means toward the back. Inferior means lower. The cerebellum is behind the pons and under the rear cerebrum. The selected points illustrate relationships. The numbers describe this drawing only.',
   choose(2,'A point is lower than the comparison point. Which relation describes height?',['Inferior','Superior','Anterior'],0,'Inferior means lower.','Consider the vertical axis.'),
   (i,r)=>{const d=offset(i,r),a=6+d,b=6;
     return story(`Depth increases toward the ${r?'front':'back'} of an atlas illustration. A cerebellar point reads ${r?b:a}. The comparison point in the pons reads ${r?a:b}.`,frontQ(i,d),dist(d,'Separation on the depth axis?'));},
   ({ref,b},u,k,intro)=>cap('Front     ←     profile     →     back')+at(400,214,1.12,profile(2))+
     circle(add([400,214],mul(ref,1.12)),15,white,navy)+led([524,294],u)+
     (b?arrow([660,120],[660,335],ivory):arrow([221,374],[563,374],ivory))+result(b?'Lower':'Depth',intro));
 const halvesRule=i=>Q(i,'What does the longitudinal fissure separate?','The cerebral hemispheres','The pons and medulla','The two sides of a single gyrus','A deep cleft separates the cerebral hemispheres on the surface. Fibers link them internally.','Trace the long midline gap.');
 const changeKey=(i,h)=>choose(i,'Which surface contains the final pin?',side,h,'Anatomical right has positive lateral coordinates under this convention.','Check whether the movement crosses zero.');
 plan(23,'Across the cleft','Compare the two cerebral hemispheres and the longitudinal fissure.',halvesRule,
   Q(0,'Does a deep cleft between cerebral hemispheres mean they are disconnected?','No, fiber bundles connect them','Yes, no route can cross','Yes, every visible groove divides hemispheres','The corpus callosum links hemispheres beneath the surface.','Surface separation leaves deeper paths possible.'),
   [['Start','Left','Fissure','Right'],['Destination','Left','Right']],tData('Start at the cleft.','Travel to the right.',2,'Stay on the right.'),
   (a,b)=>[{start:(a-1)*113,end:(b?113:-113)},[['Origin',a===1?'Fissure':side[a/2]],['Endpoint',side[b]],['Between hemispheres',yesNo(a!==1&&a!==2*b)]]],
   'Compare the circle at the start with the final diamond. The locator is a surface pointer, independent of internal fibers.',
   'Two folded cerebral hemispheres are separated at the surface by the longitudinal fissure. A pointer starting within the gap has no starting hemisphere. This top view aligns anatomical and screen sides.',
   choose(0,'Which label fits the deep midline cleft?', ['Longitudinal fissure','Pons','Cerebellum'],0,'The fissure separates the hemispheres.','Locate the lengthwise groove.'),
   (i,r)=>{const m=i+3,d=i%2?1:-1;
     return story(`A cerebral surface uses positive coordinates on the right, negative on the left. A locator starts at ${d*m}. ${r?'Move it by '+(2*m)+' units toward the opposite side.':'Keep the locator still.'} The fissure is at zero.`,changeKey(i,(d>0)!==r?1:0),dist(m));},
   ({start,end},u,k,intro)=>cap('Cerebral hemispheres')+halvesAt(end>0?1:0)+circle([400+start,178],14,ivory,navy)+
    route([[400+start,178],[400+end,276]],u)+tag(131,222,'Left',white)+tag(664,222,'Right',white)+result('Ends on the '+side[+(end>0)].toLowerCase(),intro),true);
 const dualRule=i=>Q(i,'What makes a division match stronger across different views?','Position relative to several landmarks','A similar isolated color','The largest drawn area alone','Scale, contrast and orientation may differ. Relative position and folds supply independent clues.','Use a second landmark.');
 const clues=['the large paired folded upper surface','the stalk continuous with the cord','the fine folds behind the pons'];
 const identify=(i,h)=>choose(i,'Which division contains the pin?',divisions,h,'The cerebrum has large folded hemispheres. The brainstem continues into the cord. Finer folds behind it mark the cerebellum.','Compare stalk, upper surface and posterior fine folds.');
 const rear=(a,u)=>halvesAt(a===0?1:-1,400,170,.79)+panel(375,226,50,139,ivory,a===1?'@brass':fold)+[-1,1].map(s=>oval(400+s*90,284,92,57,rose,a===2?'@brass':plum)+series(5,j=>path('M'+(333+s*90)+' '+(256+j*14)+'q61 16 129 0',navy,'none',4))).join('')+led([[483,120],[400,351],[514,286]][a],u);
 plan(24,'Three windows','Reconcile division labels across side, rear and frontal section views.',dualRule,
   choose(0,'Which division continues into the spinal cord?',divisions,1,'The medulla at the base of the brainstem meets the cord.','Trace the narrow stalk.'),[['Structure','Upper surface','Stalk','Fine folds'],['View','Side','Rear','Coronal schematic']],[[1,0,'Find the stalk.'],[1,1,'Keep the stalk in view.'],[2,2,'Compare a posterior section.']],
   (a,b)=>[{what:divisions[a]},[['View',['Side','Rear','Coronal'][b]],['Marker',clues[a]],['Division',divisions[a]]]],
   'Find each division in the side view, the rear view and a simplified coronal reconstruction. Compare the shape that continues toward the cord.',
   'Conceptual reconstructions emphasize boundaries. The posterior coronal diagram combines features to orient the learner. Individual real sections show only structures intersecting the chosen plane.',
   choose(1,'A slice shows a large upper surface divided by a longitudinal fissure. Which division?',divisions,0,'The fissure separates the cerebral hemispheres.','Use both extent and the central groove.'),
   (i,r)=>{const j=i%3,d=i+2;
     return story(`The pin lies on ${clues[j]}. An independent atlas page separates ${['front and back','left and right','top and bottom'][j]}. A separate ${r?'front':'rear'} view shows a landmark ${d} atlas units to screen ${i%2?'left':'right'} of center. ${r?'The label points 2 additional units farther out.':'The label is centered on it.'}`,
       identify(i,j),planeKey(i,[1,0,2][j]),orientQ(i,(i%2?-1:1)*(r?-1:1)),lengthQ(d+(r?2:0),'Distance of the label from center?'));},
   ({a,b,what},u,k,intro)=>cap(['Side','Rear','Coronal reconstruction'][b])+(b===0?at(400,221,1.04,profile(a))+led([[320,141],[397,283],[510,300]][a],u):
    b===1?rear(a,u):at(398,191,.88,xray())+oval(400,300,38,60,ivory,a===1?'@brass':blue)+
     [-1,1].map(s=>oval(400+s*95,296,70,46,rose,a===2?'@brass':plum)+series(4,j=>line([347+s*95,277+j*12],[453+s*95,277+j*12],navy,4))).join('')+led([[315,128],[400,305],[497,310]][a],u))+result(what,intro));

 // Compare the four visible lobes and a separate, idealized fold profile.
 const lobe=['Frontal','Parietal','Temporal','Occipital'];
 const lobeClues=['ahead of the central sulcus, above the lateral sulcus','just behind the central sulcus and above the lateral sulcus','below the lateral sulcus near its middle','on the far posterior pole'];
 const lobeQ=(i,j)=>select(i,'Which lobe contains that point?',lobe[j],j===3?[lobe[3],lobe[1],lobe[0]]:lobe.slice(0,3),
    'The frontal and parietal lobes flank the central sulcus. The temporal lobe sits below the lateral sulcus. The occipital lobe occupies the posterior pole.','Use the named groove or the back pole.');
 const border=i=>Q(i,'Which lobes meet across the central sulcus?','Frontal and parietal','Temporal and occipital','Frontal and occipital','The central sulcus lies between frontal and parietal cortices.','Find the groove descending from the upper margin.');
 const surface=(a,b,u,rotate=false)=>{
   const pin=[[-92,-71],[33,-90],[-56,15],[155,-37]][a],flip=b===1;
   return cap((flip?'Back':'Front')+'      ·      '+(rotate?'Turned map':'Lateral view')+'      ·      '+(flip?'Front':'Back'))+
    `<g transform="translate(400,220) rotate(${flip&&rotate?180:0}) scale(${flip&&!rotate?-1.32:1.32},1.02)">`+
    profile()+path('M-12 -135 Q-49 -123 -29 -90 T-16 -45',ivory,'none',6)+path('M-126 19 Q-91 -31 -54 -18 Q-14 -8 34 -37',rose,'none',6)+
    led(pin,u)+`</g>`;
 };
 const lobeRows=(a,b)=>[{pin:lobe[a]},[['Site',lobeClues[a]],['Screen front',side[b]],['Lobe',lobe[a]]]];
 const angles=[['Pin','Upper front','Upper middle','Lower side','Back pole'],['Front points','Left','Right']];
 const lobeNote='This lateral outline emphasizes the central groove in cream and the lateral groove in pink. It locates four visible lobes. The insula is deeper and hidden here. Lobe boundaries alone cannot identify a thought.';
 plan(31,'A groove as a guide','Place the visible lobes relative to the central and lateral sulci.',border,
   choose(0,'Which lobe occupies the rear pole?',['Occipital','Frontal','Temporal'],0,'The posterior end is occipital.','Find the back.'),
   angles,tData('Move just behind the central sulcus.','Reflect the map.',2,'Look below the lateral groove.'),lobeRows,
   'Use the diamond and both marked grooves. Switch the front direction to test the same landmark.',lobeNote,
   choose(1,'Which lobe lies just below the middle of the lateral sulcus?',lobe.slice(0,3),2,'That side surface is temporal.','Look below the long groove.'),
   (i,r)=>{const j=i%4,n=i+2;
     return story(`A lateral atlas pin starts ${n} units ${i%2?'behind':'ahead of'} the central sulcus. ${r?'The locator travels 3 more units in that same direction.':'The locator stays there.'} An independent second pin is ${lobeClues[j]}. Identify this second pin.`,lobeQ(i,j),dist(n+(r?3:0),'Final distance of the first locator from its groove?'));},
   ({a,b},u,k,intro)=>surface(a,b,u)+result(lobe[a],intro));
 const foldKeys=['Gyrus','Sulcus','Neither'];
 const ridgeRule=i=>Q(i,'What is a gyrus?','A raised cortical fold','A groove between folds','A white matter bridge','A gyrus is a raised convolution. The intervening groove is a sulcus.','Find the crest.');
 const valleyRule=i=>Q(i,'What is a sulcus?','A groove between gyri','The top of a ridge','A nerve leaving the spinal cord','Sulci are grooves rather than the ridges that flank them.','Look for the low point.');
 const crease=(i,v)=>choose(i,'Which feature does the middle sample represent in this profile?',foldKeys,v?1:0,'The profile samples the surface across a fold. A local high marks a ridge and a local low a groove.','Compare both immediate neighbors.');
 const foldPlot=({x,a,b},u,k,intro)=>{
   const y=j=>304-14*x[j],cx=j=>99+150*j;
   const d=seq(5).map(j=>j===0?'M99 '+y(j):'C'+(cx(j)-75)+' '+y(j-1)+' '+(cx(j)-75)+' '+y(j)+' '+cx(j)+' '+y(j)).join(' ');
   return cap('Profile   ·   height above baseline')+path(d+' V360 H99 Z',edge,'@pane')+path(d,rose,'none',15)+
     series(5,j=>tag(cx(j),y(j)-41,x[j],j===a+1?amber:white))+led([cx(a+1),y(a+1)],u)+result('Sample '+(a+2)+'   ·   '+foldKeys[+(x[a+1]<x[a])],intro);
 };
 function foldModel(a,b,valley){
   const x=valley?[11,2+b,8,1+3*b,9]:[2,10+b,4,9-2*b,3],h=x[a+1];
   return [{x},[['Heights',x.join(', ')],['Selected',h],['Left neighbor',x[a]],['Right neighbor',x[a+2]],['Landmark',foldKeys[+(h<x[a])]]]];
 }
 const profileCase=(i,r,valley)=>{
   const h=3+i,d=i+1,j=Boolean((i%2)^Number(valley)),values=j?[h+d,h,h+d+2]:[h,h+d+2,h+1];
   return story(`A teaching profile crosses folds. Consecutive heights are ${values.join(', ')} diagram units. ${r?'A revised baseline adds 4 units equally to every height.':'Use this baseline.'}`,
     crease(i,j),dist(Math.abs(values[1]-values[r?2:0]),'Absolute height difference from the middle to the '+(r?'right':'left')+' sample?'),
     ...(r?[N('Revised middle height?',values[1]+4,'diagram units','Every sample rises equally, preserving differences.','Apply the uniform shift.')]:[]));
 };
 const profiles=[['Selected sample',2,3,4],['Relief','A','B']];
 const foldNote='Each imaginary profile crosses ridges and grooves. Heights increase upward from a shared baseline. A local maximum marks a gyrus here and a local minimum a sulcus. Real folds are extended three-dimensional structures.';
 plan(32,'Crests of the cortex','Recognize a gyrus from its relation to adjacent samples.',ridgeRule,
   choose(0,'Which term describes a raised fold?',foldKeys,0,'A raised ridge is a gyrus.','Find the higher feature.'),
   profiles,tData('Locate the third point.','Change its neighbors.',2,'Inspect the next point.'),(a,b)=>foldModel(a,b,false),
   'Compare the selected height with both neighbors, then change the relief.',foldNote,
   N('Sample heights are 3, 11, 4. How far above the right neighbor is the crest?',7,'diagram units','Subtract the right height from the crest height.','Use the last two readings.'),
   (i,r)=>profileCase(i,r,false),foldPlot);
 plan(33,'The depth of a groove','Compare a sulcus with surrounding gyri and measure relief.',valleyRule,
   choose(1,'A marked groove lies between two ridges. Which feature is marked?',foldKeys,1,'The groove is a sulcus.','Locate the valley.'),
   profiles,tData('Compare the central ridge.','Change the neighboring grooves.',2,'Measure the last groove.'),(a,b)=>foldModel(a,b,true),
   'Find the lower of the two grooves. Change the profile, then compare each groove with the central ridge.',foldNote,
   N('Heights are 8, 2, 9. How far below the first crest is the groove?',6,'diagram units','The first crest is six units higher.','Subtract the middle height from the first.'),
   (i,r)=>profileCase(i,r,true),foldPlot);
 const turn=i=>Q(i,'Which landmark keeps its anatomical identity after rotating the view?','The central sulcus','The left edge of the screen','The top row of pixels','The sulcus turns with the brain. Screen positions refer to the display.','Use a feature on the tissue.');
 plan(34,'An upside-down atlas','Register a turned cortical map using poles and named grooves.',turn,
   Q(2,'A lateral view turns half a turn. Where does the old upper edge appear?','Bottom','Top','Still at the center','A half turn reverses both screen axes.','Follow the image boundary.'),
   [angles[0],['Rotate map','Upright','Half turn']],tData('Find the parietal patch.','Rotate with the marker.',3,'Check the rear pole.'),lobeRows,
   'Track one lobe through a half turn. Restore the labels using the two highlighted grooves.',lobeNote+' The page turns in its own plane. The person’s anatomy stays fixed.',
   choose(0,'Which lobe sits just anterior to the central sulcus above the lateral groove?',lobe.slice(0,3),0,'The frontal side is anterior.','Ignore which way the screen points.'),
   (i,r)=>{const j=i%4,d=i+3;
      return story(`A page has turned halfway around. Its pin is ${lobeClues[j]}. The pin is ${d} units to screen ${i%2?'right':'left'} of the page center. ${r?'Nudge the pin 2 units farther outward on screen. ':''}Restore the page by another half turn. Name the original landmark’s lobe.`,lobeQ(i,j),axial(i,'Final screen side?',i%2?-1:1,'A half turn takes a point to the opposite side.','Use the current screen position before restoring.'),dist(d+(r?2:0),'Final horizontal separation from page center?'));},
   ({a,b},u,k,intro)=>surface(a,b,u,true)+result(lobe[a],intro));

 // Schematic coronal landmarks. Axes are fictional atlas units, with no clinical interpretation.
 const deep=['Thalamus','Putamen','Hippocampal formation'];
 const depthClues=['an oval beside the third ventricle','the outer part of the lentiform nucleus','a curved formation in the medial temporal lobe'];
 const deepQ=(i,j)=>choose(i,'Identify the labeled structure.',deep,j,'The thalami flank the third ventricle. The outer lentiform part is putamen. A folded medial temporal landmark is the hippocampal formation.','Compare the location with a second landmark.');
 const thalRule=i=>Q(i,'What is a useful landmark between the paired thalami?','Third ventricle','Central sulcus','Longitudinal fissure','The paired thalami form much of the lateral walls of the third ventricle.','Look for the deep central space.');
 const anatomical=(i,x)=>axial(i,'Which anatomical side holds the marker?',x,'Positive positions here specify the person’s right side.','Check the sign after the move.');
 const pinPosition=[[35,10],[69,-48],[114,8],[92,6],[89,72]];
 const deepView=(j,b,u)=>at(400,220,1.26,xray(j))+led(add([400,220],mul([pinPosition[j][0]*(b?1:-1),pinPosition[j][1]],1.26)),u)+tag(96,224,'Left')+tag(704,224,'Right');
 plan(41,'The paired ovals','Locate the thalamus beside a narrow midline space.',thalRule,
   choose(0,'Which paired structure borders the third ventricle?',deep,0,'The thalami flank the third ventricle.','Seek an oval close to the midline.'),
   [['Pin from center',1,2,3],['Anatomical side','Left','Right']],tData('Go one step outward.','Cross the midline.',2,'Probe the outer edge.'),
   (a,b)=>[{x:(1+a)*(b?1:-1)},[['Side',side[b]],['Distance from center',a+1],['Oval spans','1 through 3'],['Location',['Inner edge','Center of oval','Outer edge'][a]]]],
   'Follow the pointer on either side of the narrow central space. Change its distance from the midline.',
   'This schematic aligns left with screen left. A thalamus sits on each side of the third ventricle. The dotted line marks the midline within that space. Numbers are atlas units for the diagram.',
   N('A left oval at −3 and a right oval at +3 are how far apart?',6,'atlas units','Add their distances from the midline.','The points are on opposite sides.'),
   (i,r)=>{const h=offset(i,r)+4;
     return story(`A marker lies in ${depthClues[0]} at signed coordinate ${i%2?h:-h}. Positive means anatomical right. ${r?'Move the marker 2 units toward zero, remaining inside the oval.':'Keep this location.'}`,deepQ(i,0),anatomical(i,i%2?1:-1),dist(h-(r?2:0)));},
   ({x},u,k,intro)=>cap('Coronal   ·   midline')+at(400,220,1.23,xray(0))+led([400+22*x,235],u)+result(side[+(x>0)]+' thalamus',intro));
 const nuclei=['Caudate','Globus pallidus','Putamen'];
 const nucleiClues=['curving beside the lateral ventricle','in the medial part of the lentiform nucleus','in the lateral part of the lentiform nucleus'];
 const nucleiQ=(i,j)=>choose(i,'Identify this nucleus.',nuclei,j,'The caudate follows the lateral ventricle. Globus pallidus is medial to putamen within the lentiform nucleus.','Compare position with the ventricle and the paired parts of the lentiform nucleus.');
 const groupRule=i=>Q(i,'Which two structures form the lentiform nucleus?','Putamen and globus pallidus','Thalamus and caudate','Hippocampus and pons','Putamen and pallidum form the lateral and medial parts.','Compare the pair on the outer side of the capsule.');
 const sideAxis=['Side','Left','Right'];
 plan(42,'Neighbors in the deep','Use relative position to identify selected basal ganglia nuclei.',groupRule,
   choose(1,'Which part of the lentiform nucleus lies farther from the midline?',nuclei,2,'Putamen lies lateral to globus pallidus.','Compare the two parts of the lentiform nucleus.'),
   [['Highlight','Curved nucleus','Inner lentiform','Outer lentiform'],sideAxis],tData('Find the medial paired part.','Use the other hemisphere.',2,'Select the lateral member.'),
   (a,b)=>[{hi:[1,3,2][a]},[['Side',side[b]],['Landmark',nucleiClues[a]],['Selected',nuclei[a]],['Lentiform member',yesNo(a!==0)]]],
   'Find the pale internal capsule and compare the two parts of the lentiform nucleus on its outer side.',
   'This teaching section shows selected nuclei of the basal ganglia. The caudate curves along a lateral ventricle. The lentiform nucleus consists of putamen laterally and globus pallidus medially. The anatomy includes other nuclei beyond this view.',
   choose(2,'Which labeled nucleus follows a lateral ventricle?',nuclei,0,'The caudate has a characteristic curved course beside it.','Check the upper curved band.'),
   (i,r)=>{const j=i%3,d=2+i;
     return story(`An atlas flag is ${nucleiClues[j]}. Its distance from the midline is ${2*d} teaching units. A comparison pin on the ${r?'opposite':'same'} side lies ${d} units from the midline. Both pins lie on the same line normal to the midline.`,nucleiQ(i,j),dist((r?3:1)*d,'Separation of the pins?'));},
   ({a,b,hi},u,k,intro)=>cap('Basal ganglia   ·   schematic')+deepView(hi,b,u)+result(nuclei[a],intro));
 const formation=['Dentate gyrus','Hippocampus proper','Subiculum'];
 const formationRule=i=>Q(i,'Which grouping belongs to the hippocampal formation in this atlas?',
   'Dentate gyrus, hippocampus proper and subiculum','Thalamus, caudate and pons','Cerebellum, midbrain and medulla','This atlas uses a common three-part convention.','Look at the folded structure in the medial temporal lobe.');
 const tileNames=['Inner curl','Long arch','Transition'];
 const pieceKey=(i,j)=>choose(i,'Identify the selected part on this diagram.',formation,j,'The miniature uses the inner curl for dentate gyrus, long arch for hippocampus proper and transition for subiculum.','Apply the legend to the selected region.');
 const tileLegend='Inner curl = dentate gyrus. Long arch = hippocampus proper. Transition = subiculum.';
 plan(43,'The folded formation','Locate a medial temporal landmark and distinguish its three illustrated parts.',formationRule,
   Q(0,'Where would you seek the hippocampal formation?','Medial temporal lobe','Posterior cerebellum','Spinal cord','It is located deep in the medial temporal lobe.','Find the lower inner cerebral section.'),
   [['Part',...tileNames],sideAxis],tData('Follow the long curve.','Compare the opposite side.',2,'Find the transition.'),
   (a,b)=>[{name:formation[a]},[['Side',side[b]],['Region','Medial temporal'],['Diagram',tileNames[a]],['Part',formation[a]]]],
   'Use the pointer in the coronal overview and the enlargement alongside it. Compare the three regions in the enlargement.',
   'The enlarged curl is a symbolic cross section. '+tileLegend+' Here these three parts make up the hippocampal formation. They participate in wider networks. Location alone does not identify a particular memory.',
   choose(0,'The long arch in this teaching diagram represents which part?',formation,1,'The diagram separates this area from the dentate gyrus and the subiculum.','Check the legend for the long arch.'),
   (i,r)=>{const j=i%3,d=i+5;
     return story(`${tileLegend} The pin lies on the ${tileNames[j].toLowerCase()} in a medial temporal drawing. The outline contains ${d} units along this part and 4 along the other parts combined. ${r?'Scale every length by 2.':'Use the original illustration.'}`,pieceKey(i,j),lengthQ((r?2:1)*(d+4),'Length of the whole outline?'));},
   ({a,b,name},u,k,intro)=>cap('Medial temporal   ·   '+side[b])+
    at(197,220,.88,xray(4))+led([197+(b?78:-78),283],u)+
    path('M601 244 Q553 212 544 260 T613 281',a===0?amber:aqua,'none',21)+
    path('M680 267 C764 147 503 74 458 220 Q434 279 503 306',a===1?amber:rose,'none',27)+
    path('M680 267 Q681 321 725 325',a===2?amber:lilac,'none',24)+led([[550,252],[515,160],[700,311]][a],u)+result(name,intro));
 const pageRule=i=>Q(i,'Which information selects a coronal page and a point on it?',
   'Front-to-back position, side and height','Color alone','Only the left-right coordinate','Page depth picks the section. Two in-plane coordinates locate the point.','Think of a stack, then a pair of page coordinates.');
 const sliceClues=['Thalamus','Putamen','Hippocampal fold'];
 plan(44,'The lost atlas pin','Select a section through a three-axis map and identify its side and landmark.',pageRule,
   Q(0,'For equally spaced coronal sections, what picks the page?','Depth from the front','Height above the base','Distance to the side','Coronal pages stack from front to back.','Follow the axis normal to the page.'),
   [['Section','A','B','C'],sideAxis],tData('Advance to B.','Move to the right.',2,'Find landmark C.'),
   (a,b)=>{const h=[2,0,4][a],d=[114,35,89][a],z=[8,10,72][a];
      return [{h,z,d},[['Page depth',2+2*a],['Signed horizontal',b?d:-d],['Vertical down',z],['Site',deep[[1,0,2][a]]]]];},
   'Match the bright plane in the side model with the coronal marker. Move through the pages, then compare the two sides.',
   'A synthetic atlas samples one landmark per page. Each page is an orientation diagram showing contextual landmarks together. Their exact shape and extent through depth are simplified. Screen right equals anatomical right. Units apply to the diagram only.',
   N('Pages begin at depth zero every 2 units. Which zero-based page contains depth 8?',4,'page index','Divide eight by two.','Begin with page zero.'),
   (i,r)=>{const j=i%3,n=i+3,d=4+i;
     return story(`Coronal pages start at depth zero every ${r?4:2} units. The pin is at depth ${(r?4:2)*n}, in ${depthClues[j]}, and horizontal coordinate ${i%2?d:-d}. ${r?'Positive coordinates indicate anatomical left.':'Positive coordinates indicate anatomical right.'}`,
       pageQ(n),deepQ(i,j),anatomical(i,(i%2?1:-1)*(r?-1:1)));},
   ({a,b,h,z,d},u,k,intro)=>cap('Depth   ·   section '+['A','B','C'][a])+at(190,217,.81,profile())+
     region([[124+65*a,105],[156+65*a,88],[156+65*a,332],[124+65*a,353]],amber,glass)+
     at(585,216,1,xray(h))+led([585+(b?d:-d),216+z],u)+result(sliceClues[[1,0,2][a]]+'   ·   '+side[b],intro),true);

 const tissue=['Gray matter','White matter','Ventricular space'];
 const grayRule=i=>Q(i,'Can depth alone distinguish gray from white matter?','No, deep nuclei contain gray matter','Yes, only the surface has gray matter','Yes, all deep tissue is white','The cortex and deep nuclei both contain gray matter. White matter is especially rich in myelinated axons.','Compare a deep nucleus with a deep fiber bundle.');
 const grayQ=(i,g)=>choose(i,'Which tissue label fits this description?',tissue,g,'Cortex and deep nuclei are gray matter. Bundles dominated by myelinated axons are characteristic of white matter.','Distinguish a cell-body-rich region from an axon bundle.');
 const hist=['cortical layer rich in neuronal cell bodies','bundle dominated by myelinated axons','deep nucleus rich in neuronal cell bodies'];
 plan(51,'An island beneath the surface','Distinguish tissue organization from position within the cerebrum.',grayRule,
   choose(0,'Which tissue describes a deep cerebral nucleus?',tissue,0,'Deep nuclei are collections of gray matter.','Gray matter also occurs below the surface.'),
   [['Location','Cortex','Fiber core','Deep nucleus'],['Detail','Section','Magnified']],tData('Inspect a fiber bundle.','Enlarge the symbol.',2,'Compare a deep nucleus.'),
   (a,b)=>[{h:+(a===1)},[['Sample',hist[a]],['Detail',b?'Stylized composition':'Position'],['Tissue',tissue[+(a===1)]]]],
   'Track the diamond from surface to center. The inset contrasts schematic cell bodies with long fiber bundles.',
   'These are symbols for relative composition, with many cell types and fine processes omitted. Gray matter includes neuronal cell bodies, dendrites and other components. White matter contains many myelinated axons. Location alone is insufficient.',
   choose(0,'What tissue typically predominates in a cerebral bundle of myelinated axons?',tissue,1,'The myelin-rich bundle belongs to white matter.','Check composition.'),
   (i,r)=>{const j=i%3,d=2*i+4;
     return story(`A drawing contains ${d} equal tiles in a ${hist[j]}. ${r?'A second field contains exactly 3 tiles of that same tissue. Include both fields.':'Only that field is shown.'} Each tile spans 2 area units.`,grayQ(i,+(j===1)),
       N('Area marked with this tissue?',2*(d+(r?3:0)),'diagram area units','Each tile covers the same area.','Count tiles first.'));},
   ({a,b,h},u,k,intro)=>cap('Section   ·   '+(b?'detail':'overview'))+at(226,221,1.04,xray(a===2?0:-1))+led([[140,118],[350,194],[264,232]][a],u)+
     circle([588,224],b?138:93,white,blue)+at(588,224,b?1.18:.8,h?
     series(6,j=>line([-85,-50+20*j],[86,-50+20*j],ivory,4)+series(3,m=>line([-68+52*m,-50+20*j],[-34+52*m,-50+20*j],aqua,13))):
     series(9,j=>at(-60+j%3*61,-61+Math.floor(j/3)*61,1,path('M-24 11L0 0L7 -20L15 -27M7 -20L0 -24M0 0L26 9L14 26',ivory)+circle([0,0],13,white,plum)+circle([0,0],5,rose,rose))))+result(tissue[h],intro));
 const fibers=['Association','Projection','Commissural'];
 const joins=['two cortical patches in one hemisphere','cortex and thalamus','cortical patches in opposite hemispheres'];
 const fiberQ=(i,j,ask='Classify this route.')=>choose(i,ask,fibers,j,'Within one hemisphere, cortex-to-cortex links are association fibers. The cortex-to-thalamus link is projection. Direct left-right cortical links are commissural.','Classify by the two endpoints.');
 const endpointRule=i=>Q(i,'What distinguishes these three fiber classes?','The structures they connect','The curve on the screen','Which route appears brighter','The same bundle looks different in different sections. Endpoint identity matters.','Follow each end of the line.');
 const linksNote='These are illustrative links between labeled endpoints, with no assertion about signaling direction or activity. Association links stay within one cerebral hemisphere between cortical sites. Projection fibers here link cortex with thalamus. Commissural fibers link the two cerebral hemispheres.';
 const fiberTask='Follow the diamond between the endpoints. Match the route to its class by reading the endpoints.';
 const linkPaths=[[[245,172],[278,223],[253,301]],[[245,172],[288,209],[355,246]],[[245,172],[352,145],[448,145],[555,172]]];
 const linkPaint=(a,b,u)=>{
   const ps=linkPaths[a].map(([x,y])=>[b?800-x:x,y]);
   return at(400,223,1.15,xray())+route(ps,u)+circle(ps[0],11,white,navy)+mark(ps.at(-1),ivory);
 };
 const linksModel=(a,b)=>[{h:a},[['Endpoints',joins[a]],['Start hemisphere',side[b]],['Fiber type',fibers[a]]]];
 const fiberCase=(i,r,k)=>{
   const h=(i+k)%3,d=3+i,other=(h+1)%3;
   return story(`A diagram uses ${d} strokes between ${joins[h]}. ${r?'A second group contains '+(d+2)+' strokes linking '+joins[other]+'. Classify both groups.':'Consider only that group.'} Each stroke represents two fictional links.`,
     fiberQ(i,h,'Classify the first group.'),...(r?[fiberQ(i+1,other,'Classify the second group.')]:[]),
     N('Total represented links?',2*(r?2*d+2:d),'diagram links','Count the strokes and apply the key to the total.','Two links per stroke.'));
 };
 plan(52,'Two kinds of reach','Tell a projection between cortex and thalamus from a cortical association.',endpointRule,
   choose(0,'A fiber runs between the thalamus and cortex. What kind?',fibers,1,'That is an example of a projection.','One endpoint is below the cortex.'),
   [['Other endpoint','Same-side cortex','Thalamus','Opposite cortex'],['Start','Left','Right']],tData('Select the thalamus.','Reverse the starting side.',2,'Try the opposite cortex.'),
   linksModel,fiberTask,linksNote,choose(1,'Two cortical sites on the right are connected. Which class?',fibers,0,'Both ends are in one hemisphere’s cortex.','There is no crossing.'),
   (i,r)=>fiberCase(i,r,0),({a,b},u,k,intro)=>cap('From '+side[b].toLowerCase()+' cortex')+linkPaint(a,b,u)+result(fibers[a],intro));
 const crossRule=i=>Q(i,'Which structure bridges the cerebral hemispheres?','Corpus callosum','A single cortical gyrus','The third ventricle','The corpus callosum contains a major set of commissural fibers.','Look for the central arch of white matter.');
 plan(53,'The arch across the gap','Identify interhemispheric routes and compare with a same-side tract.',crossRule,
   choose(1,'Which term describes fibers in the corpus callosum?',fibers,2,'They connect the cerebral hemispheres.','Check the two sides.'),
   [['Link','Upper arch','Same side','Lower arch'],['Origin','Left','Right']],tData('Compare a local route.','Start on the right.',2,'Trace the second crossing.'),
   (a,b)=>[{j:a===1?0:2},[['Origin',side[b]],['Destination',side[a===1?b:1-b]],['Crosses',yesNo(a!==1)],['Class',fibers[a===1?0:2]]]],
   'Compare two possible commissural arcs with a link that stays inside one hemisphere. The arcs are conceptual routes.',
   linksNote+' The corpus callosum is a major commissure. These schematic arcs illustrate the class. They do not identify separate named tracts.',
   choose(0,'A route connects left cortex directly to right cortex. Which class?',fibers,2,'The path connects the cerebral hemispheres.','Identify the two sides.'),
   (i,r)=>{const d=i+3,h=i%2,j=h?0:2;
     return story(`A drawing starts in left cortex, with ${d} routes to ${h?'left':'right'} cortex and ${d+1} routes to ${h?'right':'left'} cortex. ${r?'Remove two routes from each group.':'Keep all routes.'}`,fiberQ(i,j,'Classify the first group.'),N('Remaining interhemispheric links?',d+h-(r?2:0),'links','Only the routes ending on the right cross.','The start is on the left.'));},
   ({a,b,j},u,k,intro)=>cap('Across the midline')+halvesAt(-1)+
     route((a===1?linkPaths[0]:[[275,147+150*(a/2)],[350,111+150*(a/2)],[450,111+150*(a/2)],[525,147+150*(a/2)]]).map(([x,y])=>[b?800-x:x,y]),u)+
     circle([a===1?(b?555:245):(b?525:275),a===1?172:a===2?297:147],15,ivory,navy)+result(fibers[j],intro));
 const nodes=[[266,178],[284,301],[516,301],[443,231]];
 const routeRule=i=>Q(i,'What can an undirected anatomical link establish?','A proposed connection','Which way a signal traveled','A specific remembered word','An endpoint diagram alone carries no direction or activity evidence.','Separate possible paths from observed signals.');
 plan(54,'The crossing point','Trace a multi-link route and classify each link separately.',routeRule,
   Q(0,'A route connects both hemispheres before reaching the thalamus. Which link crosses?','The cortex-to-opposite-cortex link','The same-side cortical link','The thalamic endpoint alone','The interhemispheric link joins opposite cortices.','Compare endpoint sides.'),
   [['Highlighted link','First','Second','Third'],['Follow route','Forward','Backward']],tData('Inspect the crossing.','Reverse the trace.',2,'Complete the return.'),
   (a,b)=>{const j=b?2-a:a,h=[0,2,1][j];
     return [{j,h},[['Reading',b?'Backward':'Forward'],['Endpoints',joins[h]],['Class',fibers[h]],['Crossing link','Second']]];},
   'Trace the three illustrated links between four nodes. Read the route both ways. The pointer is a reading aid.',
   linksNote+' Forward order starts with two left cortical sites, continues to a right cortical site and ends in right thalamus. The diamond indicates one selected link.',
   choose(0,'Which class connects two left cortical sites in this route?',fibers,0,'The link stays between cortical sites on the left.','Check location and side.'),
   (i,r)=>{const h=i%2,d=3+i,t=h?'right':'left';
     return story(`A route starts in ${t} cortex. Its first link connects ${joins[r?2:0]}. The next link connects ${joins[r?0:2]}. The last joins the current cortex to the same-side thalamus. The first two links span ${d} and ${d+1} diagram units in that order.`,
       fiberQ(i,r?2:0,'Classify the first link.'),fiberQ(i,1,'Classify the last link.'),axial(i,'Which thalamus is reached?',h?-1:1,'Only one link switches hemisphere.','Start on the given side.'),
       lengthQ(r?d:2*d+1,'Distance from start through the end of the crossing link?'));},
   ({a,b,j,h},u,k,intro)=>cap('Route   ·   link '+(a+1)+(b?' in reverse':''))+at(400,223,1.15,xray())+
     series(3,l=>line(nodes[l],nodes[l+1],edge,5))+route([nodes[b?j+1:j],nodes[b?j:j+1]],u)+
     nodes.map((p,l)=>badge(p,b?4-l:l+1,ivory,19)).join('')+result(fibers[h],intro));

 // Two deliberate parcellations over a shared registered surface.
 const labels=['Parcel A','Parcel B','Outside'];
 const partitionRule=i=>Q(i,'What can change when atlases move a boundary?','A fixed point’s assigned parcel','The physical location of the same point','Which side of the person is left','An atlas assigns labels to locations. A changed label can reflect a new rule.','Hold the landmark still.');
 const stripe=(y,size,start,end,split=-1)=>{
   const dx=540/size;
   return series(size,j=>panel(131+j*dx,y,dx-3,55,white,j<start||j>=end?navy:split<0?'@brass':j<split?blue:plum,5)+
     (j<start||j>=end?'':split<0?line([143+j*dx,y+42],[116+(j+1)*dx,y+14],navy,4):j<split?circle([130+(j+.5)*dx,y+27],8,white):mark([130+(j+.5)*dx,y+27],ivory)))+
     (split>0?line([130+split*dx,y-14],[130+split*dx,y+69],amber,5):'');
 };
 const parcelQ=(i,ask,a,b)=>choose(i,ask,labels,+(a>=b),'The boundary itself belongs to B. Values below the split are in A.','Check the rule for equality.');
 plan(61,'When a border moves','Compare atlas labels for one point held fixed on a registered surface.',partitionRule,
   Q(1,'A point stays fixed while an atlas boundary moves. Could its label change?','Yes, if the border passes it','No, the parcel is fixed forever','Yes, because the point must move','A rule can reassign a fixed point.','Compare both sides of the new border.'),
   [['Location index',3,5,7],['Second split',4,6]],tData('Mark point five.','Move the lower split.',2,'Check point seven.'),
   (a,b)=>{const q=3+2*a,t=4+b*2;
     return [{q,t},[['Point',q],['Atlas 1 split',5],['Atlas 2 split',t],['First label',labels[+(q>=5)]],['Second label',labels[+(q>=t)]]]];},
   'Each strip shows the same ten sites, indexed zero through nine. Locate the triangles above the same column. Compare the two borders.',
   'A circle indicates A before a split. A diamond indicates B starting at the split. Registered means corresponding positions refer to the same physical locations. Different ways to divide the surface can place the point in different parcels.',
   choose(0,'At index 4, a split starts B at index 5. Which label?',labels,0,'Four precedes the first B.','Check which side of five contains four.'),
   (i,r)=>{const a=i+4,b=a+(i%2?2:-2),v=a+(r?1:-1);
     return story(`On one registered surface, the first split is ${a}. The second is ${b}. Both maps assign positions below their split to A and all others to B. The point is at ${v}. ${r?'Shift the point one unit lower on both maps.':'Keep it fixed.'}`,parcelQ(i,'Label on the first map?',v-Number(r),a),
       parcelQ(i+1,'Label on the second map?',v-Number(r),b),dist(v-Number(r)-b,'Final distance from the second split?'));},
   ({q,t},u,k,intro)=>cap('Same point   ·   two atlases')+series(2,j=>{
     const x=157+q*54,y=140+151*j;
     return stripe(y,10,0,10,j?t:5)+badge([75,y+27],j+1)+region([[x-13,y-30],[x+13,y-30],[x,y-12]],ivory,ivory)+pulse([x,y-24],u,17,ivory);
   })+result('Index '+q+'   ·   A ○   B ◇',intro),true);
 const connectivity=i=>Q(i,'What does an undirected candidate link show?','A possible relation between two regions','The direction of momentary signaling','A specific thought','Structure suggests possible connectivity. Reconstruction can include missed and spurious links.','Ask whether direction or time was measured.');
 const support=['Direct and indirect','Indirect only','No drawn route'];
 const relationQ=(i,j)=>choose(i,'Which route evidence connects A and C?',support,j,'A direct line needs no intermediate region. Indirect paths pass through at least one.','Separate links from paths.');
 const networks=[[[0,1],[1,2]],[[0,1],[1,2],[0,2]],[[0,1]]];
 plan(62,'A link or a path?','Interrogate an undirected network without claiming signaling or certainty.',connectivity,
   Q(1,'If A connects to B and B to C, is a direct A–C link required?','No, the path uses an intermediate region','Yes, all paths are single links','Yes, every group is fully connected','A direct edge is additional evidence.','Count the links in the path.'),
   [['Map','Chain','Triangle','Fragment'],['Trace from','A','C']],tData('Show an extra link.','Reverse the search.',2,'Inspect a fragment.'),
   (a,b)=>[{links:networks[a]},[['Starting node',b?'C':'A'],['Links',networks[a].length],['Direct A to C',yesNo(a===1)],['Best shown path length',[2,1,'None'][a]]]],
   'Check the dashed search line against the solid candidate links. Start from each end. An isolated node can lack a path.',
   'This undirected graph shows hypothesized structural links only. A missing drawn connection cannot prove absence in an actual brain. The diagram does not measure activity, thought or direction.',
   N('A chain joins A to B and B to C. How many links from A to C?',2,'links','Both links are necessary.','Pass through B.'),
   (i,r)=>{const j=i%3,n=i+2;
     return story(`The candidate graph shows ${n} distinct routes from A through different single intermediate regions to C. ${j===1?'There is no direct line.':'One additional direct line connects A and C.'} ${r?'Discard one of the two-link routes.':'Count all routes.'} No other paths are drawn.`,relationQ(i,j===1?1:0),
       N('How many distinct displayed routes remain?',n+Number(j!==1)-Number(r),'routes','Count each surviving intermediate once and add any direct connection.','A direct line is also one route.'),connectivity(i));},
   ({links,b},u,k,intro)=>{const pts=[[216,262],[400,120],[584,262]];
     return cap('Candidate links')+halvesAt(-1,400,226,.96)+line(pts[b?2:0],pts[1],ivory,3,'3 12')+
       links.map(([i,j])=>line(pts[i],pts[j],aqua,8)).join('')+pts.map((p,j)=>badge(p,'ABC'[j])).join('')+
       pulse(pts[b?2:0],u,40)+result('Start   '+(b?'C':'A'),intro);});
 const resolution=i=>Q(i,'What is lost by storing only one mean per cell?','The arrangement of values inside that cell','The number of cells','The location of every cell border','Multiple arrangements can have the same mean.','Imagine exchanging two samples inside one cell.');
 const resolutionQ=(i,yes)=>Q(i,'How do the two locations map?',yes?'Same cell':'Different cells',yes?'Different cells':'Same cell','Outside the stated grid','Divide each shifted position by cell width and take the integer part.','A point on a boundary belongs to the cell starting there.');
 plan(63,'Inside a pixel','Check how resolution and the grid origin affect separation of two landmarks.',resolution,
   Q(0,'Does one shared grid cell mean the original points coincided?','No, distinct points can share a cell','Yes, all stored positions are exact','Yes, cell size has no effect','A cell pools positions.','Look inside one interval.'),
   [['Cell width',2,4,6],['Origin',0,1]],tData('Double the width.','Shift the origin.',2,'Increase the width again.'),
   (a,b)=>{const w=2+2*a,ids=[5,7].map(x=>Math.floor((x-b)/w));
     return [{w,ids},[['Coordinates','5 and 7'],['Origin',b],['Width',w],['Cell indices',ids.join(' and ')],['Resolved by index',yesNo(ids[0]!==ids[1])]]];},
   'Keep the two markers fixed and change the cell width. Shift the origin to see what changes at a boundary.',
   'One axis of a fictional grid stands in for three-dimensional sampling. Subtract origin, divide by width and round down. Each cell owns its left endpoint. Distinct indices separate positions in this ideal map. Actual imaging has other limits too.',
   N('Origin is zero and cell width is 4. Which zero-based cell contains 8?',2,'cell index','Eight is the start of the third cell.','Count from zero.'),
   (i,r)=>{const w=i%2?4:6,o=r?1:0,x=(i+1)*w+o+2;
     return story(`An endless grid starts at ${o}, cell width ${w}. Cells include their left endpoint only among the two endpoints. Points are at ${x} and ${x+2}. ${r?'Now shift the origin right one unit.':'Keep that origin.'} Indices start at zero.`,resolutionQ(i,Math.floor((x-o-Number(r))/w)===Math.floor((x+2-o-Number(r))/w)),
       N('Final cell index of the second point?',Math.floor((x+2-o-Number(r))/w),'cell index','Subtract the final grid origin before dividing and rounding down.','Boundary points go into the new cell.'));},
   ({w,b,ids},u,k,intro)=>cap('Sampling grid   ·   width '+w)+series(12/w,j=>panel(85+(b+j*w)*48,140,48*w,167,white,j%2?blue:fold,5))+
    circle([325,220],14,aqua,navy,5)+led([421,220],u)+tag(325,109,'5')+tag(421,109,'7')+result('Cells   '+ids.join(' and '),intro));
 const matchRule=i=>Q(i,'Does a largest overlap establish identical functions?','No, it describes shared positions','Yes, the parcels are functionally identical','Yes, it reveals a single thought','Anatomical overlap describes alignment under two labeling rules. It cannot by itself determine function.','Separate spatial correspondence from an interpretation.');
 const bestQ=(i,a,b)=>choose(i,'Which comparison parcel shares more selected sites?',['A','B','Tie'],a>b?0:b>a?1:2,'Count the shared sites on either side of the split.','Compare only the sites inside the selected band.');
 plan(64,'Two teams, one ridge','Defend a parcel correspondence while reporting split and resolution limits.',matchRule,
   Q(0,'Two parcels each receive half the selected sites. Which has the strongest overlap?','They tie','The left one by default','The one with the shorter name','Equal support cannot select a unique largest overlap.','Use the shared-site counts.'),
   [['Selected start',0,2,4],['Map split',5,6]],tData('Move the six-site band.','Shift the second map.',2,'Check the back of the ridge.'),
   (a,b)=>{const start=2*a,t=5+b,x=Math.min(6,t-start);
     return [{start,t,x},[['Selected interval','['+start+', '+(start+6)+')'],['Comparison split',t],['Shared with A',x],['Shared with B',6-x],['Best by count',x===3?'Tie':x>3?'A':'B']]];},
   'In the upper strip, gold strokes span six selected sites. Count the matching circles and diamonds in the lower atlas.',
   'Both atlases index the same equally weighted sites from zero. Each position belongs to exactly one second-map parcel. A larger intersection gives a provisional match by count. A tie leaves two choices. Neither establishes identical function.',
   N('A selected region has 9 sites. Four are in A, all others in B. Shared with B?',5,'sites','Every selected site has one assignment.','Remove the four in A.'),
   (i,r)=>{const n=6+2*i,x=n/2+(i%3-1)+(r?1:0),d=Number(r);
     return story(`A registered band contains ${n} distinct sites. The other atlas assigns ${x} to A and the remainder to B. ${r?'One site moves from A to B in a revision.':'Use these counts.'} Both maps cover the band in full.`,
      N('How many sites are finally shared with B?',n-x+d,'sites','Subtract the final A count from band size.','A site leaving A enters B.'),bestQ(i,x-d,n-x+d),matchRule(i));},
   ({start,t,x},u,k,intro)=>cap('Register the same sites')+stripe(116,10,start,start+6)+stripe(256,10,0,10,t)+
      route([[157+54*start,214],[157+54*(start+5),214]],u)+result('A   '+x+'     B   '+(6-x),intro));
})(typeof window==='undefined'?globalThis:window);
