/* Anatomy · U04-P05. A stylized teaching atlas with fictional records.
   Geometry and examples illustrate relationships, not individual anatomy. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A marker rests on one shoulder.|The entire model turns around.|Watch the marker cross the screen.|Did it change sides on the body?',
  12:'A transparent plane passes through the model.|One view separates front from back.|Another crosses the body at one height.|Which landmarks share the same plane?',
  13:'Different spaces shelter different structures.|Find the arch beneath the lungs.|Trace the spaces above and below it.|Which cavity surrounds each structure?',
  14:'The atlas has lost its side labels.|Locate the spine along one edge.|Now check the viewing direction.|Which side belongs to the subject?',
  21:'A sheet of cells borders a space.|Compare a thin sheet with several layers.|Follow the distance across each lining.|Which structure favors a short exchange path?',
  22:'These cells sit among fibers.|Some fibers run in parallel.|Others weave in several directions.|How might their arrangement support different loads?',
  23:'Two long structures look similar at first.|One contains repeating bands.|A signal travels along the other.|Which clues suggest their different roles?',
  24:'A tissue label has faded away.|Look for the boundary of a sheet.|Now inspect the material between cells.|Which function fits the remaining clues?',
  31:'The skeleton supports many moving parts.|Follow the central column.|Now trace the shoulder into the arm.|Where do the two skeletal divisions meet?',
  32:'Two joints allow different movements.|Follow the path of a hinge.|Compare a joint with several movement axes.|Which motion fits each model?',
  33:'Two muscle groups cross a joint.|Follow the line of each pull.|The forearm changes direction.|How can pulling produce opposite turns?',
  34:'A lever balances around a joint.|A load acts at the far end.|Change the distance to the pulling force.|How does the required force change?',
  41:'Blood follows two connected circuits.|Trace the route toward the lungs.|Now follow the return to the heart.|What makes a vessel an artery?',
  42:'Air spaces meet a network of vessels.|Oxygen differs across a thin boundary.|Follow the two gases separately.|Which way does each gas tend to move?',
  43:'A folded surface lines the small intestine.|Zoom in on one projection.|Two transport paths run inside it.|Which path carries each absorbed nutrient?',
  44:'Two markers begin in different organs.|One tracks oxygen from the lungs.|Another traces an absorbed sugar.|Where can their delivery routes meet?',
  51:'A signal travels with the blood.|Several target cells come into view.|Their receptors have different shapes.|Which cells can recognize this signal?',
  52:'Water enters and leaves a model compartment.|The two flows can balance.|Now follow several unequal intervals.|What happens to the stored amount?',
  53:'A reading drifts above its reference.|A sensor reports the difference.|A response changes the next reading.|Does that response oppose the disturbance?',
  54:'One arrow is missing from a loop.|Start with a rise in the reading.|Follow the effects around the circuit.|Which direction would restore negative feedback?',
  61:'Two models share the same landmarks.|Their exact positions differ slightly.|Compare relative order with absolute distance.|Which description survives both views?',
  62:'A moving limb needs several systems.|Signals travel toward a muscle.|Blood brings oxygen to the tissue.|Which connections support the movement?',
  63:'A diagram makes one pathway easy to follow.|A spatial view preserves different details.|Compare the connections in both.|Which measurements can these models actually support?',
  64:'Two atlas pages describe the same system.|A schematic follows the sequence of flow.|The other page shows relative positions.|What should the missing annotation explain?'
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
 const mix=(a,b,u)=>add(mul(a,1-u),mul(b,u)),O=[0,0];
 const fmt=x=>Math.round(x*10000+1e-10)/10000,pair=a=>'('+a.map(fmt).join(', ')+')';
 const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const aqua='#79fbeb',amber='#ffcc71',white='#f1fcff',rose='#ffacbb',edge='#5f92b2',navy='#021427',glass='@pane';
 const p=v=>v.map(fmt).join(',');
 const line=(a,b,c=aqua,d=5,dash='none')=>`<path d="M${p(a)} L${p(b)}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 const region=(points,c=aqua,fill=glass,d=4)=>`<path d="M${points.map(p).join(' L')} Z" fill="${fill}" stroke="${c}" stroke-width="${d}"/>`;
 const panel=(x,y,w,h,c=edge,fill=navy,r=13)=>`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="${fill}" stroke="${c}" stroke-width="3" rx="${r}"/>`;
 const circle=([x,y],r,c=aqua,fill=navy,d=3)=>`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" stroke="${c}" stroke-width="${d}" fill="${fill}"/>`;
 const label=(x,y,t,c=white,d=31)=>`<text x="${fmt(x)}" y="${fmt(y)}" font-size="${d}" fill="${c}" stroke="${navy}" stroke-width="5" paint-order="stroke" text-anchor="middle">${clean(t)}</text>`;
 const group=(body,transform)=>`<g transform="${transform}">${body}</g>`;
 const fade=(body,f)=>`<g opacity="${fmt(f)}">${body}</g>`;
 const point=(a,c=aqua)=>circle(a,11,c)+circle(a,6,c,c,2);
 const mark=(a,c=amber)=>region([[-12,0],[0,12],[12,0],[0,-12]].map(t=>add(t,a)),c,navy)+circle(a,3,c,c);
 function arrow(a,b,c=aqua,width=6){
   const d=add(b,mul(a,-1)),length=Math.hypot(...d);
   if(length<5)return point(b,c);
   const v=mul(d,Math.min(20,length*.55)/length),base=add(b,mul(v,-1)),n=mul([-v[1],v[0]],.47);
   return line(a,base,c,width)+region([b,add(base,n),add(base,mul(n,-1))],c,c,2);
 }
 const lerp=(a,b,t)=>a+(b-a)*t;
 const graph=(pts,c=aqua,d=5,dash='none')=>`<polyline points="${pts.map(p).join(' ')}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 const curve=(n,fn,c,d,dash)=>graph(seq(n+1).map(i=>fn(i/n)),c,d,dash);
 const axes=(x,y,width,height)=>line([x,y-height],[x,y],white,3)+line([x,y],[x+width,y],white,3)+
   seq(3).map(i=>line([x,y-(i+1)*height/4],[x+width,y-(i+1)*height/4],edge,1.6,'4 8')).join('');
 const two=x=>Math.round(x*100+1e-10)/100;
 function stage(id,body){
   const defs=`<radialGradient id="!sky" cx=".49" cy=".34" r=".79"><stop stop-color="#133e63"/><stop offset="1" stop-color="#08152c"/></radialGradient>
    <linearGradient id="!pane" x2=".29" y2="1"><stop stop-color="#6effe4" stop-opacity=".73"/><stop offset="1" stop-color="#2b879a" stop-opacity=".22"/></linearGradient>
    <linearGradient id="!metal" x2=".08" y2="1"><stop stop-color="#e7f7ff"/><stop offset=".48" stop-color="#547d95"/><stop offset="1" stop-color="#0b2345"/></linearGradient>
    <linearGradient id="!brass" x2=".83" y2="1"><stop stop-color="#fff9ca"/><stop offset=".45" stop-color="#f3ab50"/><stop offset="1" stop-color="#8e431c"/></linearGradient>
    <pattern id="!stars" width="103" height="119" patternUnits="userSpaceOnUse"><circle cx="12" cy="4" r="1.6" fill="#b8d6fa" opacity=".35"/><circle cx="78" cy="52" r="1" fill="#95ccef" opacity=".46"/></pattern>`;
   const field=`<rect width="800" height="450" fill="@sky"/><rect width="800" height="450" fill="@stars"/>`+
     fade([322,336,369].map(r=>circle([400,230],r,edge,'none',1)).join(''),.22);
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','an'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#an'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U04-P05-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Anatomy',lines:lines[n].split('|'),
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i)),
     draw({time=0,mode='intro',values={},data,motion=true}={}){
       const t=Math.min(16,Math.max(0,time)),k=Math.min(3,Math.floor(t/4)),intro=mode==='intro';
       const u=intro&&motion?Math.min(1,(t-k*4)/4):1;
       return stage(n,paint({intro,k,u,m:(data||mission.experiment(values)).model}));
     }};
 }

 const pi=Math.PI,rad=pi/180,deg=a=>a/rad,sin=a=>Math.sin(a*rad),cos=a=>Math.cos(a*rad),tan=a=>Math.tan(a*rad);
 const tenth=x=>Math.round(x*10)/10;
 const run=(n,title,goal,prediction,reason,controls,trials,experiment,guide,caseStudy,paint,drag)=>{
   city(n,{title,goal,prediction,reason,controls,trials,experiment,guide:[guide],
     transfer:i=>caseStudy(i,false),advanced:i=>caseStudy(i,true),paint,...(drag?{drag}:{})});
 };
 const pick=(v,k,choices)=>choices[v[k]||0];
 const yes=(i,ask,ok,why,clue)=>Q(i,ask,ok?'Yes':'No',ok?'No':'Yes','There is too little information.',why,clue);
 const ray=(a,b,c=aqua,t=1)=>line(a,b,c,5)+arrow(mix(a,b,.32),mix(a,b,.55),c,6)+(t<1?point(mix(a,b,t),white):'');
 const sweep=(o,r,a,b,c)=>curve(26,t=>add(o,[r*cos(lerp(a,b,t)),r*sin(lerp(a,b,t))]),c,4);
 const guideLine=(a,b)=>line(a,b,white,3,'8 9');
 const stepDrag=(id,len,x,from=.1,to=.9)=>({id,value:Math.max(0,Math.min(len-1,Math.round((x-from)/(to-from)*(len-1))))});

 const pos=(x,y,a)=>'translate('+x+' '+y+') rotate('+fmt(a)+')';
 const ruby='#ff99a2',lilac='#c6b4ff';
 const midpoint=pts=>pts.reduce((a,p)=>add(a,mul(p,1/pts.length)),O);
 const rotation=(a,t,r)=>add(a,[r*cos(t),r*sin(t)]);
 const badge=([x,y],name,c=white,r=26)=>circle([x,y],r,c,navy)+label(x,y+10,name,c,30);

 const select=(i,ask,key,keys,why,clue)=>Q(i,ask,key,...keys.filter(k=>k!==key),why,clue);
 const glyph=(x,y,r,c=aqua)=>circle([x,y],r,c,c,2)+fade(circle([x+r*.06,y+r*.15],r*.79,navy,navy,0),.32)+
   fade(circle([x-r*.28,y-r*.34],r*.39,white,white,0),.65)+circle([x-r*.45,y-r*.42],r*.13,white,white,0);
 const plate=(x,y,w,h,c=edge)=>panel(x,y,w,h,c,'#081d32',20)+fade(panel(x+6,y+8,w-12,h-16,white,'none',14),.17);
 const guide=(x,y,t,c=white)=>label(x,y,t,c,29);
 const signed=n=>(n>0?'+':'')+fmt(n);
 const percent=x=>two(x*100)+'%';


 const series=(n,f)=>seq(n).map(f).join('');
 const path=(d,fill='none',stroke=aqua,width=4)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
 const ellipse=([x,y],rx,ry,c=aqua,fill=navy,width=3)=>'<ellipse cx="'+fmt(x)+'" cy="'+fmt(y)+'" rx="'+fmt(rx)+'" ry="'+fmt(ry)+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+width+'"/>';
 const ivory='#ffe5b9',coral='#ff9882',violet='#ccaeff',jade='#89e5cc',sea='#48bee1';
 const pulse=(p,t,r=22,c=amber)=>fade(circle(p,r+12*t,c,'none',4),1-.64*t);
 const moving=(a,b,t,c=amber)=>line(a,b,c,4)+point(mix(a,b,t),white);
 const classify=(i,ask,s,t,a,b,why,clue)=>Q(i,ask,s?t:a,s?a:t,b,why,clue);
 const shown=['Screen left','Screen right','Centered'];
 const anatomical=['Subject’s right','Subject’s left','Midline'];
 const side=x=>Math.abs(x)<1e-7?2:x>0?1:0;
 const angleText=a=>tenth(a)+'°';
 const abs=Math.abs;
 const planeNames=['Sagittal','Frontal','Transverse'];
 const ground='The model is a generic atlas with synthetic coordinates. ';
 const camera=(yaw,pitch=0,scale=1,origin=[400,218])=>([x,y,z])=>{
   const a=x*cos(yaw)+z*sin(yaw),b=z*cos(yaw)-x*sin(yaw);
   return [origin[0]+scale*a,origin[1]-scale*(y*cos(pitch)-b*sin(pitch)),b*cos(pitch)+y*sin(pitch)];
 };
 const xy=a=>a.slice(0,2);
 const project=(cam,p)=>xy(cam(p));
 const ring=(x,y,z,a,b,cam,n=32)=>seq(n).map(j=>project(cam,[x+a*sin(j*360/n),y,z+b*cos(j*360/n)]));
 const torsoLevels=[[0,101,0,24,20],[0,88,0,50,28],[0,73,0,83,40],[0,48,0,81,47],[0,19,0,74,51],[0,-26,0,63,45],[0,-65,0,56,36],[0,-104,0,71,46],[0,-138,0,75,49],[0,-152,0,67,41]];
 function mesh(cam){
   const rings=torsoLevels.map(([x,y,z,a,b])=>ring(x,y,z,a,b,cam,24));
   const strips=seq(24).map(j=>{
     const left=rings.map(r=>r[j]),right=rings.map(r=>r[(j+1)%24]).reverse();
     return region(left.concat(right),edge,j%4?'#488caf':'#b7ffe8',.7);
   });
   return fade(strips.join(''),.13)+fade(rings.map(r=>graph(r.concat([r[0]]),aqua,1.5)).join(''),.35);
 }
 function organ(cam,x,y,z,rx,ry,rz,c,fill,yaw=0,s=1){
   const r=Math.hypot(rx*cos(yaw),rz*sin(yaw))*s,p=project(cam,[x,y,z]);
   return ellipse(p,r,ry*s,c,fill,2.5)+fade(ellipse(add(p,[-.2*r,-.3*ry*s]),r*.51,ry*.45,white,white,0),.17);
 }
 function torso(yaw,pitch=0,options={}){
   const s=options.scale||1,cam=camera(yaw,pitch,s,options.origin),P=p=>project(cam,p);
   const layers=[];
   const layer=(p,drawing)=>layers.push({z:cam(p)[2],drawing});
   // Anatomical +x is left, +y superior and +z anterior.
   const ell=(p,r,c,f)=>layer(p,organ(cam,...p,...r,c,f,yaw,s));
   const shade=options.muted;
   const arm=(a,b,w)=>line(P(a),P(b),edge,w+3)+line(P(a),P(b),'#12496a',w);
   const spine=series(17,j=>{
     const h=92-j*13.3,z=-29-8*cos(j*25),p=P([0,h,z]);
     return panel(p[0]-8*s,p[1]-6*s,16*s,10*s,ivory,'#a98662',3);});
   layer([0,0,-36],spine);
   for(const sign of [-1,1]){
     const p=[sign*87,67,0],q=[sign*111,-21,3],r=[sign*119,-112,13];
     layer(p,arm(p,q,27*s)+arm(q,r,21*s)+ellipse(P(r),12*s,20*s,aqua,'#134265',2));
     ell([sign*36,32,6],[26,43,31],aqua,'#166377');
     layer([sign*32,6,24],series(5,j=>curve(26,t=>P([sign*(7+59*sin(145*t)),58-14*j+9*sin(130*t),42*cos(145*t)]),ivory,1.7)));
   }
   ell([options.hx??10,13,23],[22,26,17],ruby,'#9a4758');
   ell([-25,-39,17],[36,19,19],amber,'#874d32');
   ell([33,-48,18],[21,22,17],violet,'#655399');
   layer([0,-83,11],series(4,j=>curve(28,t=>P([32*(2*t-1),-76-12*j+5*sin(t*380+j*45),12]),'#c08780',10)));
   layer([0,-18,31],curve(44,t=>P([124*t-62,-21+7*sin(t*180),34]),amber,4));
   ell([0,-126,7],[24,14,12],aqua,'#276375');
   layer([0,94,0],arm([0,96,0],[0,118,0],27*s));
   ell([0,141,3],[31,39,31],aqua,'#21708a');
   ell([0,151,-1],[24,22,22],violet,'#725b95');
   layer([0,135,34],region([[0,147,29],[8,129,30],[0,129,44],[-8,129,30]].map(P),aqua,'#326f89',2));
   const core=layers.sort((a,b)=>a.z-b.z).map(a=>a.drawing).join('');
   return {cam,P,body:mesh(cam)+(shade?fade(core,.52):core)};
 }

 // 1 · All left/right statements refer to this model in anatomical position.
 const orientation=i=>Q(i,'What fixes anatomical left and right?',
   'The subject’s own sides','The edge of the display','The current camera angle',
   'In anatomical position the person is upright and facing forward. Turning the view preserves body-relative labels.','Imagine looking out through the model’s eyes.');
 const angles=seq(8).map(j=>45*j);
 const yawControl=()=>range('yaw','View angle',angles.map(angleText));
 const shoulder=()=>sel('side','Marker location',['Subject’s right','Subject’s left']);
 run(11,'Which shoulder?','Keep the subject’s side fixed as a camera turns around a generic torso.',
   Q(0,'A subject faces you upright. Where does the subject’s left shoulder appear?',
     'On your right','On your left','Always on the midline',
     'Two upright people facing one another have opposite left-right screen directions.','Start face to face.'),orientation(0),
   [yawControl(),shoulder()],
   [T('Turn to the side at 90°.',{yaw:2,side:0}),T('Continue to the back at 180°.',{yaw:4,side:0}),T('Choose the opposite shoulder.',{yaw:4,side:1})],
   v=>{const yaw=pick(v,'yaw',angles),x=v.side?87:-87,p=camera(yaw)([x,67,0]);
     return lab({yaw,x,p},[['Anatomical side',anatomical[side(x)]],['Marker on screen',shown[side(p[0]-400)]],['Depth',abs(p[2])<1e-8?'At center depth':p[2]>0?'Near side':'Far side']],
       'Drag across the torso to turn the view. The diamond is pinned to the same shoulder until you change sides.',
       ground+'At 0° the model faces you. At 180° you see its back. Exactly side-on, both shoulders project to the center line. The marker is shown even when the selected shoulder is farther away. Superior is toward the head, inferior toward the feet. Medial means nearer the midline.');},
   select(0,'From behind the upright subject, where is the subject’s right shoulder?',shown[1],shown,
     'From behind, the subject faces the same direction as the observer.','Visualize the subject looking away.'),
   (i,rev)=>{const x=12+i,j=i%2,back=i%3===0;
     return story(`An upright atlas shows the ${back?'back':'front'} of the subject. A marker is ${x} image units to the ${j?'right':'left'} of center. ${rev?'The view then turns 180° around the vertical axis.':'The view stays fixed.'}`,
       select(i,'Which anatomical side was marked?',anatomical[back?1-j:j],anatomical,
         'The front view reverses the observer’s usual right and left. A later turn keeps the chosen side.','Interpret the initial camera position.'),
       select(i,'Where is the marker in the final view?',shown[rev?1-j:j],shown,
         'A half-turn around the upright axis reverses the screen offset.','Distinguish the screen edge from the body side.'),orientation(i));},
   ({intro,k,u,m})=>{
     const yaw=intro?45*(k+u):m.yaw,x=intro?87:m.x,{body,P}=torso(yaw),q=P([x,67,0]);
     return body+guideLine([400,28],[400,380])+mark(q)+pulse(q,u)+
       guide(103,65,'View '+angleText(yaw),aqua)+(intro?'':guide(679,65,m.p[2]>1e-8?'Near depth':m.p[2]<-1e-8?'Far depth':'Center',white))+guide(400,424,'Fixed shoulder marker',amber);
   },({x})=>stepDrag('yaw',8,x));

 const planeRule=i=>Q(i,'Which plane separates superior from inferior portions in an upright body?',
   'Transverse','Sagittal','Frontal',
   'A transverse section crosses the body at one height. Sagittal separates left from right. Frontal separates front from back.','Which direction stays perpendicular to the section?');
 const planeNormal=['Left–right','Front–back','Head–foot'];
 const sections=[
   [[0,175,-87],[0,175,87],[0,-152,87],[0,-152,-87]],
   [[-156,175,0],[156,175,0],[156,-152,0],[-156,-152,0]],
   [[-166,19,-88],[166,19,-88],[166,19,88],[-166,19,88]]
 ];
 const planeNamesControl=()=>sel('plane','Section',planeNames);
 run(12,'Three windows','Match a plane to the direction it divides and the coordinate it holds constant.',
   Q(1,'A vertical plane separates anterior and posterior parts. Which plane?',
     'Frontal','Transverse','Sagittal',
     'A frontal or coronal plane divides front from back.','Find which dimension the section leaves out.'),planeRule(0),
   [planeNamesControl(),range('view','View',['Oblique','Reverse oblique','From the other side'])],
   [T('Inspect the frontal plane.',{plane:1,view:0}),T('Compare the transverse plane.',{plane:2,view:0}),T('Turn the view without changing the plane.',{plane:2,view:2})],
   v=>{const j=v.plane||0,yaw=pick(v,'view',[35,-38,136]);
     return lab({j,yaw},[['Section',planeNames[j]],['Axis it divides',planeNormal[j]],['Fixed coordinate',['x','z','y'][j]]],
       'Turn the translucent sheet with the model. Check which anatomical direction runs across its two faces.',
       'Use x increasing toward the subject’s left, y superior and z anterior. Sagittal keeps x fixed. A midsagittal plane passes through the midline. Frontal keeps z fixed. Transverse keeps y fixed. The examples show only these standard orientations.');},
   select(1,'Left and right portions separated, possibly unequal. Plane?',planeNames[0],planeNames,
     'Any sagittal plane divides left and right parts.','A midsagittal example is one possibility.'),
   (i,rev)=>{const j=(i+(rev?1:0))%3,n=i+6,a=[n,8,3],b=[n+4,13,7],d=[0,2,1][j];b[d]=a[d];
     return story(`Use x toward the subject’s left, y toward the head, z toward the front. Two points ${pair(a)} and ${pair(b)} are in a single standard section. ${rev?'A third point is displaced from the second by '+(2+i%7)+' units only along the fixed axis.':'Use a plane parallel to two coordinate axes.'}`,
       select(i,'Which standard plane contains the first two points?',planeNames[j],planeNames,
         'The two varying coordinates lie in the plane. The common coordinate names its normal axis.','Compare each entry in order.'),
       ...(rev?[N('Absolute distance of the third point from this plane?',2+i%7,'atlas units','The displacement is entirely normal to the section.','Do not measure along the sheet.')]:[]),
       select(i,'Which anatomical axis is perpendicular to that plane?',planeNormal[j],planeNormal,
         'Left–right is x, front–back z and head–foot y.','Choose the fixed axis.'));},
   ({intro,k,u,m})=>{
     const j=intro?[0,1,2,0][k]:m.j,yaw=intro?22+u*30:m.yaw,{body,P}=torso(yaw,21,{scale:.91,muted:true});
     const corners=sections[j].map(P);
     return body+fade(region(corners,amber,'#d99528',5),.38)+graph(corners.concat([corners[0]]),amber,4)+
       point(mix(corners[0],corners[1],u),white)+guide(400,427,intro?'Section plane':planeNames[j],amber);
   },({x})=>stepDrag('view',3,x));

 const spaces=['Cranial','Thoracic','Abdominal'];
 const cavityRule=i=>Q(i,'What separates the thoracic cavity from the abdominal cavity?',
   'The diaphragm','The skull','A shoulder joint',
   'The diaphragm forms the curved lower boundary of the chest. The abdominal cavity lies below it.','Locate the arch below the lungs.');
 const sites=[['Brain',[0,151,-1],0],['Lung',[-36,32,6],1],['Heart',[10,13,23],1],['Liver',[-25,-39,17],2],['Stomach',[33,-48,18],2]];
 run(13,'The dividing arch','Locate major structures relative to the skull, chest and diaphragm.',
   Q(0,'Which broad cavity contains the lungs?',spaces[1],spaces[0],spaces[2],
     'The lungs occupy the thorax, above the diaphragm.','The chest is the thorax.'),cavityRule(0),
   [range('organ','Structure',sites.map(a=>a[0])),sel('angle','View',['Front','Oblique'])],
   [T('Locate a lung.',{organ:1,angle:0}),T('Cross the diaphragm to the liver.',{organ:3,angle:0}),T('View the liver obliquely.',{organ:3,angle:1})],
   v=>{const j=v.organ||0,yaw=v.angle?49:0,[name,,c]=sites[j];
     return lab({j,yaw},[['Structure',name],['Broad cavity',spaces[c]],['Relative to the diaphragm',c===2?'Inferior':'Superior']],
       'Move the pointer from the head into the trunk. Find a change in cavity across the gold arch.',
       'The skull surrounds the cranial cavity. The lungs and heart occupy the chest, with the heart between the lungs. The liver and stomach are in the abdomen. The arch is the diaphragm. These broad regions omit smaller compartments.');},
   select(0,'In this atlas, which broad cavity contains the stomach?',spaces[2],spaces,'It lies below the diaphragm.','Find the abdominal region.'),
   (i,rev)=>{const d=5+i,r=1+i%4,y=d+(i%2?1:-1)*r;
     return story(`A fictional trunk map uses a vertical coordinate increasing toward the head. At the marker’s column the diaphragm is at ${d}. The marker is at ${y}, within the chest or upper abdomen. ${rev?'A second marker lies the same distance on the opposite side of the diaphragm.':'Consider the marked point.'}`,
       select(i,rev?'Which cavity contains the second marker?':'Which cavity contains the marker?',spaces[(y>d)!==rev?1:2],spaces,
         'Within this trunk region, higher is thoracic and lower is abdominal. A symmetric reflection swaps the two.','Compare heights at the same column.'),
       N(rev?'Vertical separation of the two markers?':'Absolute distance to the diaphragm?',rev?2*r:r,'atlas units',
         'Compare the coordinates. Opposite equal offsets add in a separation.','Use unsigned distances.'),cavityRule(i));},
   ({intro,k,u,m})=>{
     const j=intro?[0,1,3,4][k]:m.j,{body,P}=torso(intro?20*u:m.yaw),[name,site]=sites[j],q=P(site);
     const y=Math.max(80,Math.min(315,q[1]));
     return body+arrow([628,y],add(q,[29,0]),amber)+pulse(q,u,27)+guide(687,y-19,name,amber)+
       guide(400,424,'Gold arch   ·   diaphragm');
   },({x})=>stepDrag('organ',5,x));

 const crossRule=i=>Q(i,'Which landmark identifies the posterior edge of this thoracic section?',
   'The vertebral body','The sternum','Either side label alone',
   'The spinal column lies toward the back. The sternum is anterior.','Find the bony structure behind the heart.');
 function crossSection(left,head,flip,u){
   const x=left!==head?108:-108;
   const inner=ellipse([0,0],201,138,aqua,'#21506c',5)+ellipse([0,0],186,125,edge,navy)+
     series(2,j=>ellipse([j?109:-109,0],64,90,aqua,'#236e82')+
       series(3,k=>line([j?77:-77,6],[j?147:-147,47*k-42],aqua,3)))+
     ellipse([head?-18:18,-32],46,56,rose,'#963c60')+
     ellipse([0,82],33,24,ivory,'#9d7452')+ellipse([0,107],11,8,ivory,navy)+
     panel(-24,-132,48,17,ivory,'#b78259',8)+
     mark([x,0])+pulse([x,0],u,28);
   return group(inner,pos(400,212,flip?180:0));
 }
 run(14,'Recover the side labels','Orient a fictional transverse chest section using its bony landmarks and declared viewing direction.',
   Q(1,'With the front of the body at the top, does switching from a feet-side to a head-side view change the screen sides?',
     'Yes, it reverses left and right.','No, the images are identical.','It changes which shoulder is anatomically left.',
     'The viewing axis reverses while anterior stays at the top. The body itself stays fixed.','Look at a transparent page from the other side.'),crossRule(1),
   [sel('eye','Viewed from',['Feet','Head']),sel('page','Page turn',['0°','180°']),shoulder()],
   [T('View the same section from the head.',{eye:1,page:0,side:0}),T('Rotate the page by 180°.',{eye:1,page:1,side:0}),T('Move the marker across.',{eye:1,page:1,side:1})],
   v=>{const head=!!v.eye,flip=!!v.page,left=!!v.side,right=(left!==head)!==flip;
     return lab({head,flip,left},[['View toward',head?'Feet':'Head'],['Spine on page',flip?'Top':'Bottom'],['Diamond',shown[Number(right)]],['Anatomical side',anatomical[Number(left)]]],
       'Find the larger bony shape behind the heart. Use its edge and the stated view to reconstruct the marker side.',
       'At zero page turn the sternum is at the top. The spine is at the bottom. Looking from the feet, the subject’s left appears on the right. A head-side view reverses that mapping. A half-turn in the page reverses it again. This is an abstract section, not an individual scan.');},
   select(1,'Spine at bottom, viewed from the feet. A marker on screen left is on which side?',anatomical[0],anatomical,
     'From the feet with anterior up, left on the page is the subject’s right.','Place the sternum above the vertebral body.'),
   (i,rev)=>{const n=11+i,head=Math.floor(i/2)%2,flip=Math.floor(i/4)%2,right=i%2;
     return story(`A transverse chest diagram viewed from the ${head?'head':'feet'} has the spine at the ${flip?'top':'bottom'}. A marker is ${n} grid units ${right?'right':'left'} of center. ${rev?'A copy is then turned halfway in the page.':'Read that diagram.'}`,
       select(i,'Anatomical side of the marker?',anatomical[right^flip^head],anatomical,
         'Place the spine at the bottom, reversing the horizontal offset if necessary. Then account for the viewing end. Turning a copy never moves the anatomical site.','Undo the page turn before using the view convention.'),
       select(i,'Final screen side?',shown[right^Number(rev)],shown,'A half-turn flips the screen offset. The anatomical side is unchanged.','Read whether the copy was turned.'),crossRule(i));},
   ({intro,k,u,m})=>{
     const head=intro?k>=2:m.head,flip=intro?k===3:m.flip,left=intro?true:m.left;
     return crossSection(left,head,flip,u)+guide(400,414,'View from '+(head?'head':'feet')+'    ·    Turn '+(flip?'180°':'0°'),amber);
   });


 // 2 · Tissue gallery. Shapes indicate structural clues, not photomicrographs.
 const sheets=['One flat layer','One cuboidal layer','Several layers'];
 const simple=['Simple','Stratified','No epithelium'];
 const lining=(j,u,scale=1)=>{
   const rows=j===2?4:1,h=(j===0?26:j===1?68:38)*scale,w=j===1?72:120,n=576/w,base=314,top=base-rows*h;
   const cells=series(rows,r=>series(n,i=>{
     const x=112+i*w,y=base-h*(r+1),c=j===2&&r===3?jade:aqua;
     return panel(x+1,y,w-3,h-2,c,glass,Math.min(h/3,12))+ellipse([x+w/2,y+h*.5],Math.min(w*.18,20),Math.min(h*.25,12),violet,'#5d418a',2);
   }));
   return fade(panel(112,76,576,base-76,sea,'#124767',9),.44)+
     series(7,i=>glyph(138+82*i,91+9*sin(i*42+u*195),5,white))+
     panel(108,base+3,584,21,amber,'@brass',7)+cells+
     guideLine([698,top],[743,top])+guideLine([698,base],[743,base])+
     line([728,top],[728,base],amber,5)+mark([728,lerp(top,base,u)])+
     guide(400,53,'Open space',aqua)+guide(400,386,'Supporting boundary',amber);
 };
 run(21,'At the lining','Connect sheet thickness and cell layers to exchange distance.',
   Q(2,'Which lining has the shortest straight path across it?',
     'One thin layer of flat cells','Several layers of thicker cells','Any lining with the same width',
     'A single flattened layer leaves little thickness to cross.','Look perpendicular to the sheet.'),
   Q(1,'Which feature identifies a simple epithelium?',
     'One layer of cells','Repeated stripes within each cell','A large amount of material between cells',
     'Simple describes the number of layers. Shape is a separate clue.','Count layers from the supporting side to the free side.'),
   [sel('sheet','Sheet type',sheets),range('height','Height per layer',['Standard','One quarter taller'])],
   [T('Change the shape of a single layer.',{sheet:1,height:0}),T('Compare a stack of cells.',{sheet:2,height:0}),T('Increase the height per layer.',{sheet:2,height:1})],
   v=>{const j=v.sheet||0,scale=v.height?1.25:1,n=j===2?4:1,h=[26,68,38][j]*scale;
     return lab({j,scale,n,h},[['Layers',n],['Height of one layer',h+' model units'],['Across the sheet',n*h+' model units'],['Classification',simple[+(n>1)]]],
       'Follow the gold bracket from the free surface to the base. Change cell shape and layer count separately.',
       'Epithelium covers a surface or lines a space. Simple means one layer, stratified means several. A thin flat sheet favors short diffusion distances. Several layers can protect against wear. The uniformly sized cells and straight paths are simplifications.');},
   select(2,'A lining has one layer of cube-shaped cells. Which description applies?',simple[0],simple,'One layer is simple regardless of shape.','Classify by layer count.'),
   (i,rev)=>{const n=i%3?2+i%4:1,h=9+i,j=2+i%3,g=Math.floor(n*h/j)+1;
     return story(`A lining has ${n} complete layer${n>1?'s, each':','} ${h} diagram units thick. ${rev?'An alternative has '+j+' layers of '+g+' units each. Compare perpendicular paths.':'Measure a straight path from surface to base.'}`,
       select(i,'How is the original lining classified?',simple[+(n>1)],simple,'Only the layer count sets this classification.','Ignore magnification.'),
       N(rev?'How much longer is the alternative path?':'What is the original path length?',rev?j*g-n*h:n*h,'diagram units',
         'Each equally thick layer contributes once to a perpendicular path. Compare total thicknesses.','Count layers before comparing distances.'));},
   ({intro,k,u,m})=>lining(intro?[0,2,1,0][k]:m.j,u,intro?1:m.scale));

 const directions=['Horizontal','Vertical','Several directions'];
 const fabric=(j,a,u)=>{
   const strand=(y,angle,c)=>group(
     curve(24,t=>[344*t-172,y+6*sin(420*t+24*u)],'#05182b',20)+
     curve(24,t=>[344*t-172,y+6*sin(420*t+24*u)],c,13)+
     curve(24,t=>[344*t-172,y+6*sin(420*t+24*u)-3],ivory,2)+
     ellipse([80*sin(y*4),y+10],23,7,violet,'#543e7d',2),pos(400,226,angle));
   const core=series(8,i=>strand((i-3.5)*24,j===2?([0,65,123,155][i%4]):j*90,i%2?coral:amber));
   return fade(ellipse([400,226],234,193,edge,glass),.36)+core+
     group(series(2,i=>{const s=i?1:-1;return arrow([s*176,0],[s*(194+18*u),0],white,7);}),pos(400,226,a*90));
 };
 const tension=i=>Q(i,'What does aligned collagen chiefly resist along its length?','Pulling tension','An electrical pulse','Flow through a duct',
   'Collagen bundles resist stretching along the fibers.','Imagine pulling the two ends of a rope apart.');
 run(22,'Between the cells','Compare the orientation of fibers with the direction of pull.',
   select(0,'Which arrangement suits pulling loads from many directions?',directions[2],directions,
     'Interwoven collagen can resist tension in several directions.','Look for more than one fiber direction.'),tension(1),
   [sel('fibers','Bundle pattern',directions),sel('pull','Direction of tension',directions.slice(0,2))],
   [T('Pull across parallel bundles.',{fibers:0,pull:1}),T('Realign the bundles.',{fibers:1,pull:1}),T('Compare a weave.',{fibers:2,pull:1})],
   v=>{const j=v.fibers||0,a=v.pull||0;
     return lab({j,a},[['Fiber axes',directions[j]],['Load',directions[a]],['Relationship',j===2?'Mixed angles':a===j?'Parallel':'Perpendicular']],
       'White arrows show outward tension. Compare them with the long axes of the bundles.',
       'Connective tissues have material outside the cells called extracellular matrix. A tendon has many parallel collagen fibers. Dense irregular tissue such as the deeper dermis has fibers in many directions. Orientation alone cannot predict failure force.');},
   select(1,'Which fibers run parallel to an upward pull?',directions[1],directions,'Up and down follow a vertical axis.','Treat the two ends as one axis.'),
   (i,rev)=>{const x=10+i%76,y=(x+90)%180,b=i%2?x:y,a=b+180*(i+1),e=i%3?b:(b+90)%180;
     return story(`Two collagen bundles have axes A at ${x}° and B at ${y}°. Opposite directions share an axis. The first pull is at ${a}° after repeated turns. ${rev?'A second pull is at '+e+'°. Use both directions.':'Consider the first pull only.'}`,
       Q(i,'Which bundle is parallel to the first pull?',b===x?'A':'B',b===x?'B':'A','Both',
         'Full half-turns leave the bundle axis unchanged.','Remove whole multiples of 180 degrees.'),
       ...(rev?[yes(i,'Would one parallel family align exactly with both pulls?',e===b,
         'One family can align with both pulls only when their axes match.','Compare angles modulo a half-turn.')]:[]),tension(i));},
   ({intro,k,u,m})=>fabric(intro?[2,0,2,1][k]:m.j,intro?k%2:m.a,u));

 const striations=u=>{
   const w=526-86*u,left=400-w/2,h=86+12*u;
   return panel(left,220-h,w,2*h,ruby,'#7b3f58',44)+series(17,i=>{
     const x=left+30+(w-60)*i/16;
     return line([x,235-h],[x,205+h],i%2?rose:coral,i%2?7:17);
   })+series(5,i=>ellipse([left+57+(w-114)*i/4,223+(h-15)*(i%2?1:-1)],22,9,violet,'#403973',3))+
     arrow([55,220],[left-8,220],white)+arrow([745,220],[left+w+8,220],white);
 };
 const nerve=u=>{
   const p=[250,220],q=[616,220];
   const branches=(a,f)=>series(5,i=>{
     const b=rotation(a,f+27*(i-2),93);
     return line(a,b,sea,11)+series(3,j=>{const c=rotation(b,f+27*(i-2)+28*(j-1),44);
       return line(b,c,jade,6)+glyph(...c,6,aqua);});
   });
   return branches(p,180)+branches(q,0)+line(p,q,white,7)+series(5,i=>panel(312+i*61,200,48,40,aqua,glass,17))+
     ellipse(p,47,52,jade,glass)+glyph(...p,22,violet)+glyph(lerp(280,619,u),220,15,amber)+pulse(mix(p,q,u),u,22);
 };
 const roles=['Lining a surface','Resisting pull','Carrying a signal'];
 const tissues=['Epithelium','Dense regular connective tissue','Nervous tissue'];
 const twoRoles=['Shortening under tension','Sending a signal along an axon','Covering a free surface'];
 run(23,'Bands or branches','Distinguish a striated skeletal muscle fiber from a branching neuron by form and role.',
   Q(0,'Which drawing suggests a neuron?','A cell with a long axon and branching ends','A stack of flat cells','A collagen bundle',
     'Neurons send signals along axons.','Find the cell specialized for communication.'),
   Q(1,'Which feature supports active shortening in a skeletal muscle fiber?','Repeating contractile units','An axon ending','A hollow lumen',
     'Repeating units called sarcomeres change length during shortening.','Look for a repeated internal pattern.'),
   [sel('cell','Example',['Skeletal muscle fiber','Neuron']),range('phase','Frame',['Early','Middle','Late'])],
   [T('Follow the bands.',{cell:0,phase:2}),T('Compare a late signal.',{cell:1,phase:2}),T('Trace that signal back to an early frame.',{cell:1,phase:0})],
   v=>{const j=v.cell||0,t=(v.phase||0)/2;
     return lab({j,t},[['Example',j?'Neuron':'Skeletal muscle fiber'],['Feature',j?'Branching processes and axon':'Repeating bands'],['Frame',j?['Near body','Along axon','At branches'][2*t]:['Longer','Intermediate','Shorter'][2*t]]],
       'Compare the bands in one model and follow the traveling point in the other.',
       'Skeletal muscle develops tension and can shorten. In this example repeating units shorten together. A neuron can transmit a signal along an axon. The moving point represents signal position, not a transported object. Drawings use different scales.');},
   select(0,'What role best fits a long axon with terminal branches?',twoRoles[1],twoRoles,'An axon carries a signal toward its terminals.','Look for a communication path.'),
   (i,rev)=>{const j=i%2,n=8+i,a=10+(i%9),b=a-2;
     const scene=j?`An axon spans ${n} intervals of ${a} drawing units each. A signal advances by ${b} intervals. The axon length stays fixed.`:
       `A fiber has ${n} repeating contractile units in a row. Each starts at ${a} drawing units long and shortens to ${b} drawing units.`;
     const ask=j?(rev?'How far did the signal travel?':'How long was the axon at the start?'):
       (rev?'How long is the fiber after shortening?':'How long was the fiber at the start?');
     const count=rev&&j?b:n,size=rev&&!j?b:a;
     return story(scene+(rev?(j?' Track the signal’s motion.':' Use the shortened fiber.'):' Use the starting length.'),
       select(i,'Which role fits this drawing?',twoRoles[j],twoRoles,j?'An axon conducts a signal.':'Repeats that shorten indicate muscle.','Which change occurs in the drawing?'),
       N(ask,count*size,'drawing units',`${count} ${j?'intervals':'repeats'} × ${size} drawing units each gives ${count*size} drawing units.`,
         j?'Check whether to count the whole axon or just the intervals traveled.':'Check which length to use for each repeat.'));},
   ({intro,k,u,m})=>{const j=intro?k>1:m.j,t=intro?u:m.t;
     return (j?nerve(t):striations(t))+guide(400,63,j?'Branching ends':'Repeating bands',j?aqua:rose);});

 const clues=['A continuous single flat sheet with a free surface','Sparse cells among parallel collagen bundles','Branching neurons with long axons'];
 run(24,'The missing label','Pair structural evidence with a plausible tissue role and flag underdetermined details.',
   Q(0,'A sheet borders an open space. Which clue favors epithelium?','Closely joined cells with a free edge','Parallel collagen with scattered cells','Branches from one cell',
     'A continuous covering is characteristic of an epithelium.','Find the interface with open space.'),tension(2),
   [sel('card','Panel',['A','B','C']),sel('layer','Overlay',['Structure','Focus marker'])],
   [T('Highlight the exposed edge of A.',{card:0,layer:1}),T('Follow a bundle in B.',{card:1,layer:1}),T('Inspect the long process in C.',{card:2,layer:1})],
   v=>{const j=v.card||0,on=!!v.layer;
     return lab({j,on},[['Clue',clues[j]],['Likely category',tissues[j]],['Role',roles[j]],['Precise organ','Unknown']],
       'Use each marker to decide what the structure supports. Look beyond the outline.',
       'The combination of a boundary, abundant matrix or an axon can distinguish these examples. Many organs contain multiple tissue types. A cropped schematic alone need not identify the whole organ.');},
   select(0,'Which role best fits parallel bundles of collagen?',roles[1],roles,'Aligned collagen supports tensile loads.','Picture a rope.'),
   (i,rev)=>{const a=i%3,b=(a+1+i%2)%3,t=19+i,j=rev&&i%4<2?b:a;
     return story(`Window A spans ${t} illustration units. It shows ${clues[a].toLowerCase()}. ${rev?'Window B has equal width and shows '+clues[b].toLowerCase()+'. Interpret window '+(j===b?'B':'A')+'.':'Interpret window A.'} The organ context is missing.`,
       select(i,'Which category best matches the requested window?',tissues[j],tissues,
         'A free surface, an aligned extracellular matrix and axons distinguish these three patterns.','Use the selected window alone.'),
       select(i,'Which role does this evidence support?',roles[j],roles,
         'Choose the function supported by the specific structural feature.','A boundary can cover a surface. A fiber and an axon play different roles.'),
       Q(i,'Can this establish exactly which organ the window came from?','No','Yes, any tissue type identifies one organ.','Yes, the window width identifies the organ.',
         'These tissue patterns occur in more than one organ.','Consider how often a basic tissue type recurs.'));},
   ({intro,k,u,m})=>{const j=intro?[2,0,1,2][k]:m.j,p=[[293,287],[370,218],[478,220]][j];
     return [()=>lining(0,u),()=>fabric(0,0,u),()=>nerve(u)][j]()+
       (intro||m.on?mark(p,white)+pulse(p,u,32):'')+(j===0?'':guide(400,420,'Panel '+['A','B','C'][j],amber));});


 // 3 · Movement. A sagittal hinge model and a planar, massless lever.
 const bone=(a,b,c=ivory,d=19)=>line(a,b,navy,d+8)+line(a,b,c,d)+line(a,b,'#ae8966',d*.53)+
   line(add(a,[-2,-2]),add(b,[-2,-2]),white,d*.19)+series(2,i=>circle(i?b:a,d*.65,c,'@metal',3));
 const bones=['Sternum','Clavicle','Humerus','Vertebra','Rib','Scapula'];
 const division=['Axial','Appendicular','Neither division'];
 const axial=j=>[0,3,4].includes(j);
 const joinRule=i=>Q(i,'Where does the clavicle meet the axial skeleton?','At the sternum','At the shoulder blade','At the elbow',
   'Its medial end meets the sternum at the sternoclavicular joint.','Look for a connection near the midline.');
 const skeleton=(j,zoom,u)=>{
   const center=[400,202],spots=[[408,184],[519,127],[630,252],[400,92],[286,252],[541,175]];
   let s=series(14,i=>panel(382,58+i*21,36,17,ivory,'@metal',7));
   for(const a of [-1,1]){
     const p=[400+204*a,151];
     s+=series(8,i=>curve(28,t=>[400+a*(18+141*sin(161*t)*(1-.003*(i-4)**2)),130+24*i+22*cos(270*t)],ivory,8))+
       region([[400+96*a,140],[400+195*a,147],[400+135*a,245]],ivory,'@metal')+
       bone([400+23*a,122],[400+185*a,136],ivory,21)+bone(p,[400+256*a,350],ivory,23);
   }
   s+=region([[375,109],[425,109],[417,208],[400,246],[383,208]],ivory,'@brass')+
     mark(spots[j],aqua)+pulse(spots[j],u,30,aqua);
   if(zoom)s=group(s,'translate(-64 -36) scale(1.16)');
   return s+guide(400,424,bones[j],aqua);
 };
 run(31,'A bridge to the arm','Locate the boundary between the axial skeleton and the shoulder girdle.',
   select(0,'Which division includes the clavicle?',division[1],division,'The clavicle belongs to the shoulder girdle.','The girdles attach the limbs to the central axis.'),joinRule(2),
   [range('bone','Landmark',bones),sel('detail','Diagram',['Overview','Magnified'])],
   [T('Move from sternum to clavicle.',{bone:1,detail:0}),T('Zoom in on the clavicle.',{bone:1,detail:1}),T('Trace the upper arm.',{bone:2,detail:1})],
   v=>{const j=v.bone||0,zoom=!!v.detail;
     return lab({j,zoom},[['Landmark',bones[j]],['Division',division[+!axial(j)]],['View',zoom?'Enlarged':'Overview']],
       'Follow the highlighted landmark across the upper skeleton. The front and back are shown together.',
       'The axial skeleton includes the skull, spine and thoracic cage, including ribs and sternum. Limbs and their girdles are appendicular. The clavicle links the sternum with the scapula, or shoulder blade. The humerus is the upper arm bone. Some ribs and bone ends are omitted.');},
   select(1,'Which division includes the scapula?',division[1],division,'The scapula belongs to the shoulder girdle.','Decide whether this structure forms the central axis or the girdle.'),
   (i,rev)=>{const a=[0,1,3,2,4,5][i%6],b=(a+1+i%4)%6,j=rev?b:a;
     return story(`A magnified atlas at ${102+i}% shows the ${bones[a].toLowerCase()} at A and the ${bones[b].toLowerCase()} at B. ${rev?'Identify B and compare the divisions.':'Identify A.'}`,
       select(i,'Which division includes the requested bone?',division[+!axial(j)],division,
         'The central skeleton includes the vertebral column and rib cage. The upper limb and shoulder girdle are appendicular.','Magnification changes apparent size only.'),
       ...(rev?[yes(i,'Are both bones in the same division?',axial(a)===axial(b),
         'Classify each landmark separately.','Check which bone belongs to the girdle or limb.')]:[]),joinRule(i));},
   ({intro,k,u,m})=>skeleton(intro?[4,3,2,1][k]:m.j,intro?k===3:m.zoom,u));

 const joints=['Hinge','Ball and socket','No motion'];
 const jointView=(joint,a,u)=>{
   const p=[330,212],t=joint?36*sin(a):0,q=add(p,[210*cos(a),188*sin(a)]),r=57;
   const tracks=curve(45,w=>add(p,[210*cos(-50+100*w),188*sin(-50+100*w)]),aqua,5,'8 9')+
     (joint?curve(50,w=>[330+210*cos(a)*cos(w*110-55),212+188*sin(a)+41*sin(w*110-55)],amber,5):'');
   const end=joint?add(q,[-Math.min(55,Math.abs(t)),t]):q;
   const fixed=bone([97,212],p,ivory,43);
   const rim=joint?sweep(p,r+10,90,270,amber):panel(p[0]-r,153,r+30,118,white,'@metal');
   const art=tracks+fixed+rim+bone(p,end,ivory,31)+(joint?glyph(...p,r,ivory):circle(p,46,ivory,'@metal')+circle(p,20,amber,'@brass'))+
     pulse(end,u,31,aqua);
   return art+guide(148,65,joint?'Ball joint':'Hinge',amber)+guide(652,414,'View '+angleText(a),aqua);
 };
 const axesRule=i=>Q(i,'What distinguishes the two ideal joints?','Number of independent rotation axes','Color of the cartilage','Total length of the limb',
   'A hinge rotates around one axis. A ball and socket also permits movement in other planes and rotation along the limb.','Consider the number of independent rotations.');
 run(32,'Two joint paths','Distinguish a hinge from a ball and socket by permitted rotations.',
   select(1,'Which model permits movement around several independent axes?',joints[1],joints,'A ball can rotate within its socket around several axes.','Compare the shoulder to a swinging door.'),axesRule(2),
   [sel('joint','Joint model',joints.slice(0,2)),range('turn','Pose',['−40°','−20°','0°','20°','40°'])],
   [T('Swing the hinge.',{joint:0,turn:4}),T('Open a second rotation path.',{joint:1,turn:4}),T('Inspect the middle pose.',{joint:1,turn:2})],
   v=>{const joint=v.joint||0,a=(v.turn||0)*20-40;
     return lab({joint,a},[['Joint',joints[joint]],['Primary rotation',angleText(a)],['Available axes',joint?'Three in the ideal model':'One'],['Illustrated paths',1+joint]],
       'Trace the dashed arc. A gold curve adds an example direction at the ball joint. The illustration projects motion onto the page.',
       'Flexion and extension at an ideal hinge share an axis. A ball and socket permits flexion, extension, movement away from and toward the midline, and axial rotation. These diagrams omit limits imposed by surrounding tissues.');},
   select(2,'Which ideal joint matches elbow flexion and extension alone?',joints[0],joints,'The humeroulnar joint acts mainly as a hinge.','Identify the single-axis model.'),
   (i,rev)=>{const b=i%2,n=5+i;
     return story(`A virtual joint completes ${n} motion cycles. Across all permitted movements it can rotate about ${b?'three independent axes':'only one axis'}. ${rev?'A new constraint fixes all but one of those axes.':'Use the original joint.'}`,
       select(i,'Which original joint model fits?',joints[b],joints,
         'One permitted rotation axis indicates a hinge. Three independent rotations fit the ball and socket.','The cycle count is independent of the axes.'),
       ...(rev?[N('How many independent axes are removed by the constraint?',2*b,'axes','One axis remains available.','Compare the before and after counts.')]:[]),axesRule(i));},
   ({intro,k,u,m})=>jointView(intro?k>=2:m.joint,intro?-40+80*u:m.a,u),
   ({y})=>stepDrag('turn',5,y,.22,.78));

 const actions=['Flexion','Extension','Angle unchanged'];
 const muscles=['Flexors','Extensors','Neither group alone'];
 function elbow(a,f,u){
   const hinge=[342,286],shoulder=[129,73],hand=rotation(hinge,a-135,250);
   const upper=mix(hinge,shoulder,.87),inner=mix(hinge,hand,.30),olecranon=rotation(hinge,a+45,61);
   const belly=(p,q,on)=>{
     const d=add(q,mul(p,-1)),angle=deg(Math.atan2(d[1],d[0])),r=Math.hypot(...d);
     return group(line([0,0],[r,0],ivory,10)+ellipse([r*.5,0],r*.34,on?29:17,on?rose:edge,on?'#a03c55':'#354d6f')+
       series(5,i=>line([r*.32,(i-2)*5],[r*.68,(i-2)*5],on?coral:edge,3))+
       (on?arrow([r*.63,0],[r*(.39-.09*u),0],white,5):''),pos(...p,angle));
   };
   const draw=bone(shoulder,hinge)+bone(olecranon,hand)+sweep(hinge,57,-136,a-135,amber)+
     belly(add(upper,[33,-22]),inner,f===0)+belly(add(upper,[-31,28]),olecranon,f===1)+
     circle(hinge,13,amber,navy,4)+pulse(hand,u,24);
   return draw+guide(675,58,'Joint '+angleText(a),amber)+guide(400,426,muscles[f]+' highlighted',rose);
 }
 const pullRule=i=>Q(i,'What lets active muscles produce opposite rotations?',
   'Lines of pull pass on opposite sides of a pivot','One active muscle pushes its attachment','The hinge changes into a socket',
   'Active force is tensile. Different lines of pull produce opposite moments about the joint.','Look at where the pull passes the pivot.');
 run(33,'Opposing pulls','Link muscle lines of pull with the sign of a change in the included elbow angle.',
   select(0,'Which motion brings the forearm closer to the upper arm?',actions[0],actions,'Elbow flexion reduces the included angle.','Follow the angle inside the bend.'),pullRule(0),
   [sel('force','Highlighted group',muscles.slice(0,2)),range('pose','Included angle',['60°','85°','110°','135°','160°'])],
   [T('Show the flexors at a second angle.',{force:0,pose:2}),T('Switch the active group.',{force:1,pose:2}),T('Straighten the arm.',{force:1,pose:4})],
   v=>{const f=v.force||0,a=60+25*(v.pose||0);
     return lab({f,a},[['Included angle',angleText(a)],['Highlighted pull',muscles[f]],['Isolated tendency',actions[f]]],
       'Set the pose independently of the highlighted pull. Locate the gold pivot and compare the two lines of tension.',
       'In this hinge sketch, the elbow flexors such as biceps decrease the angle between arm and forearm. Extensors such as triceps increase it. Several muscles can act together, so an angle alone cannot identify the active muscle.');},
   select(0,'The included angle grows from 85° to 110°. Name the motion.',actions[1],actions,'Straightening increases the included angle.','Compare final with initial.'),
   (i,rev)=>{const a=91+i%37,b=15+Math.floor(i/37),d=i%2?b:-b,c=a+d,j=+(rev?d<0:d>0);
     return story(`The included elbow angle moves from ${a}° to ${c}°. ${rev?'Then the arm returns to its first pose. Analyze only the return.':'Analyze the outward leg.'} Assume an isolated pull from rest without resistance.`,
       select(i,'What is the requested movement?',actions[j],actions,
         'An increasing included angle is extension. A decreasing angle is flexion.','Identify which leg is requested.'),
       select(i,'Which group tends to produce it?',muscles[j],muscles,'Compare the lines of tensile force about the pivot.','Assume the active pull alone drives this motion.'),
       N('Size of that turn?',b,'degrees','The size is the absolute difference between the angles.','Use a positive magnitude.'));},
   ({intro,k,u,m})=>elbow(intro?140-75*(k%2?1-u:u):m.a,intro?k%2:m.f,u));

 const torqueRule=i=>Q(i,'Which measurement sets the moment arm?','Perpendicular distance from pivot to force line','Total length of the muscle','Length along the skin',
   'The turning effect is force times its perpendicular moment arm.','Find the shortest distance to the line of action.');
 const armLengths=[2,3,4,6,8],weights=[2,4,8];
 const lever=(d,W,u)=>{
   const p=[156,284],q=[660,284],p1=[156+21*d,284];
   return region([p,[115,360],[197,360]],ivory,'@metal')+bone(p,q,ivory,29)+circle(p,15,amber,navy)+
     arrow(p1,[p1[0],105],aqua,9)+arrow(q,[660,375],amber,9)+
     guide(660,422,W+' N',amber)+guide(180,70,'Pull',aqua)+pulse(p1,u,22,aqua)+
     guideLine([156,214],[156,266])+guideLine([156,214],[p1[0],214])+guide(106,219,tenth(d)+' cm',aqua)+
     guideLine([220,335],[628,335])+guide(429,382,'Load arm   24 cm',ivory);
 };
 run(34,'The balance point','Use a virtual forearm to relate a flexor moment arm to the force needed for balance.',
   Q(1,'The load stays put. The upward pull moves closer to the pivot. What force balances it now?',
     'A larger force','A smaller force','The same force','A shorter moment arm needs more force for the same moment.','Think about opening a door near its hinge.'),torqueRule(2),
   [range('arm','Pull arm',armLengths.map(x=>x+' cm')),sel('load','Downward load',weights.map(x=>x+' N'))],
   [T('Double the pull arm.',{arm:2,load:0}),T('Double the load.',{arm:2,load:1}),T('Move the pull farther out.',{arm:4,load:1})],
   v=>{const d=pick(v,'arm',armLengths),W=pick(v,'load',weights);
     return lab({d,W},[['Load moment',24*W+' N·cm'],['Pull arm',d+' cm'],['Balancing pull',24*W/d+' N']],
       'Drag horizontally to change the pull position. Arrow direction shows force direction. Arrow length is illustrative.',
       'An ideal massless horizontal lever has vertical forces. Balance requires opposing moments of equal size. Pull × pull arm = load × load arm. The pivot force has zero moment here. This is a mechanics analogy, not an estimate of muscle strength.');},
   N('A 3 N load at 20 cm. What perpendicular pull at 5 cm balances it?',12,'N','The load moment is 60 N·cm. Divide by 5 cm.','Equate moments about the pivot.'),
   (i,rev)=>{const d=2+i%5,r=3+i%4,L=r*d,W=6+2*i,j=rev&&i%2?1:0,arm=rev?(j?2*d:d/2):d;
     return story(`A massless horizontal lever carries a downward load of ${W} N at ${L} cm from its pivot. An upward pull acts on the same side at ${d} cm. ${rev?'The pull moves to '+arm+' cm. Use the new position.':'Leave both positions fixed.'} Treat the upward turn as flexion.`,
       N('Balancing pull?',W*L/arm,'N','Divide the load moment by the final pull arm.','Compare moments using the same length units.'),
       select(i,'From balance, which tendency follows a greater upward force alone?',actions[0],actions,
         'The stronger pull creates an unbalanced upward moment. This model calls that flexion.','Compare the direction of each moment.'),torqueRule(i));},
   ({intro,k,u,m})=>lever(intro?[2,2,2+6*u,8][k]:m.d,intro?4:m.W,u),({x})=>{const t=800*x-156;return {id:'arm',value:armLengths.map(d=>abs(t-21*d)).reduce((best,a,j,dist)=>a<dist[best]?j:best,0)};});


 // 4 · Directed routes. Both circuit drawings omit valves and smaller vessels.
 const circuit=['Right heart','Pulmonary artery','Lung capillaries','Pulmonary vein','Left heart','Systemic artery','Tissue capillaries','Systemic vein'];
 const shortRoute=['Right heart','To lungs','Lungs','From lungs','Left heart','To tissue','Tissue','From tissue'];
 const vesselType=['Artery','Vein','Capillary bed'];
 const vesselRule=i=>Q(i,'What identifies an artery in this route?','Carries blood away from the heart','Always carries more oxygen','Always flows up the page',
   'An artery carries blood away from the heart. A vein returns it. Pulmonary arteries carry relatively oxygen-poor blood.','Name the direction relative to the heart.');
 const heart=(x,y,c)=>group(
   path('M0 43 Q-67 -4 -41 -32 Q-24 -51 0 -28 Q24 -54 42 -28 Q66 -2 0 43Z','#813750',c,5)+
   path('M-33 -5 Q0 12 34 -6','none',c,4),pos(x,y,0));
 const net=(x,y)=>group(
   series(4,i=>curve(18,t=>[120*t-60,(i-1.5)*18*sin(t*180)+3*sin(720*t)],i%2?rose:sea,6)),pos(x,y,0));
 const loopPoints=[[129,214],[192,104],[400,104],[608,104],[671,214],[608,329],[400,329],[192,329]];
 function circuitView(j,u,overlay){
   const rays=series(8,i=>{
     const a=loopPoints[i],b=loopPoints[(i+1)%8],c=i>=2&&i<6?rose:sea;
     return line(a,b,c,16)+line(a,b,navy,6)+arrow(mix(a,b,.34),mix(a,b,.61),white,4);
   });
   const p=mix(loopPoints[j],loopPoints[(j+1)%8],u);
   return rays+heart(129,214,sea)+heart(671,214,rose)+net(400,104)+net(400,329)+
     guide(400,51,'Lung bed',aqua)+guide(400,404,'Tissue bed',amber)+
     guide(107,298,'Right',aqua)+guide(692,298,'Left',rose)+
     (overlay?guide(400,259,j>=3&&j<=5?'Higher oxygen':j===2||j===6?'Exchange':'Lower oxygen',ivory):'')+
     label(400,209,shortRoute[j],white)+mark(p)+pulse(p,u);
 }
 run(41,'Out and back','Name a vessel by its direction, then distinguish the pulmonary and systemic circuits.',
   select(0,'A vessel carries blood from the right heart to the lungs. Which type?',vesselType[0],vesselType,'The pulmonary artery carries blood away from the heart.','Name it by flow direction.'),vesselRule(1),
   [range('segment','Stop',circuit),sel('overlay','Display',['Route','Oxygen context'])],
   [T('Find the vessel leaving the right heart.',{segment:1,overlay:0}),T('Check oxygen context.',{segment:1,overlay:1}),T('Compare the vessel returning from the lungs.',{segment:3,overlay:1})],
   v=>{const j=v.segment||0,overlay=!!v.overlay;
     return lab({j,overlay},[['Stop',circuit[j]],['Next',circuit[(j+1)%8]],['Role',j%2?vesselType[+(j%4===3)]:j%4?'Exchange':'Pump'],['Oxygen',!overlay?'Hidden':j===2||j===6?'Changes across bed':j>=3&&j<=5?'Relatively high':'Relatively low']],
       'Follow the arrows between two pumps and two capillary beds. The diamond marks the selected stop.',
       'In a typical adult circulation, the right heart pumps to the lungs. Blood returns to the left heart and goes on to body tissues. Each heart side groups an atrium and ventricle. The colors indicate relative oxygen, not the actual color of blood.');},
   select(0,'A vessel returns from the lungs to the left heart. Its type?',vesselType[1],vesselType,'The pulmonary vein returns blood to the heart.','Return vessels have a shared name.'),
   (i,rev)=>{const j=1+2*(i%4),steps=2*(1+i+Math.floor(i/4)),t=(j+(rev?steps:0))%8;
     return story(`A loop has eight stops in order. Right heart → A → lung bed → B → left heart → C → body tissue bed → D → repeat. Start at ${'ABCD'[(j-1)/2]}. A tracer advances ${steps} stops. ${rev?'Classify the final vessel.':'Classify the starting vessel and track the tracer.'}`,
       select(i,'Which type is the requested vessel?',vesselType[+(t%4===3)],vesselType,'Use the direction from or to a pump, independent of oxygen level.','A bed sits between an outgoing and returning vessel.'),
       Q(i,'Which capillary bed is encountered next after the final stop?',(j+steps)%8===1||(j+steps)%8===7?'Lung bed':'Body bed',(j+steps)%8===1||(j+steps)%8===7?'Body bed':'Lung bed','Neither bed',
         'Advance in the directed cycle and continue to the next bed, crossing a pump first if needed.','Discard whole circuits before counting remaining stops.'),vesselRule(i));},
   ({intro,k,u,m})=>circuitView(intro?[0,1,3,5][k]:m.j,intro?u:0,intro?k>=2:m.overlay));

 const gases=['Oxygen','Carbon dioxide'],flux=['Air to blood','Blood to air','No net movement'];
 const gasKey=d=>d===0?2:d>0?0:1;
 const gasRule=i=>Q(i,'What sets the passive net direction for one gas?','Its own partial pressure difference','The sum of all gases','The direction of blood flow alone',
   'Each gas tends to diffuse down its own partial pressure gradient.','Compare the same gas on each side.');
 const pocket=(j,d,u)=>{
   const left=d>=0?[300,215]:[500,215],right=d>=0?[500,215]:[300,215],c=j?amber:aqua;
   const bag=path('M144 64 C-31 124 66 396 231 357 C404 350 380 123 292 87 L278 40 L156 40 Z','#0b596c',aqua,5);
   const tube=path('M488 41 C374 112 395 310 505 370 L675 370 C538 298 529 135 677 41Z','#752e4a',rose,5);
   const markers=(n,x)=>series(n,i=>{const p=[x+35*(i%3),137+51*Math.floor(i/3)+4*sin(i*84+u*239)];
     return j?mark(p,c):glyph(...p,10,c);});
   return bag+tube+markers(d>0?12:d<0?3:6,160)+markers(d<0?12:d>0?3:6,450)+
     series(4,i=>ellipse([539+24*cos(108*i),80+i*80],24,13,rose,'#ac5164',3))+
     guide(206,411,'Air',aqua)+guide(567,411,'Blood',rose)+
     (d?arrow(left,right,white,8)+point(mix(left,right,u),c):series(2,i=>{const a=[300,199+32*i],b=[501,a[1]];return arrow(i?a:b,i?b:a,c,5);}))+
     guide(693,202,j?'CO₂':'O₂',c);
 };
 run(42,'Across an air sac','Compare partial pressures of each gas on either side of a model exchange surface.',
   select(0,'Oxygen has a higher partial pressure in the air sac. Which net direction?',flux[0],flux,
     'Oxygen tends to enter the blood under this gradient.','Compare oxygen on the two sides.'),gasRule(2),
   [sel('gas','Follow',gases),range('pattern','Illustrative gradient',['Typical direction','Equal','Reversed'])],
   [T('Switch gases.',{gas:1,pattern:0}),T('Match the two sides.',{gas:1,pattern:1}),T('Reverse the pressure difference.',{gas:1,pattern:2})],
   v=>{const j=v.gas||0,d=(1-(v.pattern||0))*(j?-1:1);
     return lab({j,d},[['Gas',gases[j]],['Air side',6+3*d+' pressure units'],['Blood side',6-3*d+' pressure units'],['Net tendency',flux[gasKey(d)]]],
       'Trace the white net arrow. Opposing arrows indicate no net transfer at equal partial pressures.',
       'Alveoli are small air spaces close to pulmonary capillaries. Typical gradients favor oxygen entering blood and carbon dioxide leaving it. Each gas can move both ways. Symbols show relative pressure qualitatively in invented units, not molecule counts.');},
   select(0,'Carbon dioxide pressure is greater in blood than in the air sac. Net direction?',flux[1],flux,'The carbon dioxide gradient points into the air.','Start with the higher partial pressure.'),
   (i,rev)=>{const a=12+i,b=a+i%3-1,c=5+i%6,d=c+1-(i%4===0?2:0),j=Math.floor((i+1)/3)%2;
     return story(`Air and blood partial pressures in arbitrary units, in that order. Oxygen ${a} and ${b}. Carbon dioxide ${c} and ${d}. ${rev?'Swap the two air and blood values for '+gases[j].toLowerCase()+' only.':'Keep both gradients.'}`,
       ...gases.map((name,h)=>select(i+h,'Net direction for '+name.toLowerCase()+'?',flux[gasKey((h?c-d:a-b)*(rev&&h===j?-1:1))],flux,
         'Follow this gas from higher to lower partial pressure after any swap. Equal pressures give zero net transfer.','Read each gas separately.')),gasRule(i));},
   ({intro,k,u,m})=>pocket(intro?+(k>=2):m.j,intro?(k>=2?-1:1):m.d,u));

 const nutrients=['Glucose','Chylomicron'];
 const routes=['Blood capillary','Lymphatic lacteal','Air sac'];
 const nutrientRule=i=>Q(i,'Which organ receives portal blood from the small intestine first?','Liver','Lung','Skeletal muscle',
   'Intestinal capillary blood travels through the hepatic portal system to the liver.','Recall which organ is named by hepatic.');
 const villus=(j,close,u)=>{
   if(!close){
     const wall=t=>[90+620*t,310-187*Math.pow(sin(900*t),4)];
     const pts=seq(151).map(j=>wall(j/150));
     return region(pts.concat([[710,361],[90,361]]),rose,'#773d54')+graph(pts,ivory,13)+
       series(5,i=>line([152+124*i,331],[152+124*i,166],j?jade:rose,15))+
       mark(wall(.4+.2*u))+guide(400,72,'Intestinal space',ivory)+guide(400,421,'Repeated projections',amber);
   }
   const wall=path('M145 404 L187 379 C237 334 205 61 400 51 C579 52 554 340 608 379 L655 404','#643650',ivory,10);
   const cap=t=>[400-102*cos(180*t),367-242*sin(180*t)],lymph=[[401,379],[401,183]];
   const a=j?[421,107]:[340,101],b=j?[401,183]:[340,171];
   return wall+series(17,i=>ellipse([400-143*cos(i*180/16),358-272*sin(i*180/16)],13,16,ivory,'#b47475',2))+
     curve(49,cap,rose,30)+curve(49,cap,'#8c3041',18)+line(...lymph,jade,42)+line(...lymph,'#296967',26)+
     arrow([401,233],[401,331],white)+arrow([494,251],[500,320],white)+
     (j?line([401,237],[620,237],jade,3)+guide(678,248,'Lymph',jade):line([301,251],[169,251],rose,3)+guide(105,261,'Blood',rose))+
     (j?mark(mix(a,b,u)):glyph(...mix(a,b,u),11,amber));
 };
 run(43,'A folded border','Distinguish the first transport routes of absorbed glucose and a large dietary lipid particle.',
   select(0,'Which vessel first receives glucose after it crosses the intestinal epithelium?',routes[0],routes,
     'Absorbed glucose enters blood capillaries in the villi.','Separate sugar transport from transport of packaged fat.'),nutrientRule(1),
   [sel('nutrient','Cargo',nutrients),sel('view','View',['Several villi','Single projection'])],
   [T('Zoom to one villus.',{nutrient:0,view:1}),T('Track a chylomicron.',{nutrient:1,view:1}),T('Return to the folds.',{nutrient:1,view:0})],
   v=>{const j=v.nutrient||0,close=!!v.view;
     return lab({j,close},[['Cargo',nutrients[j]],['First vessel',routes[j]],['Onward route',j?'Lymph, then systemic venous blood':'Portal blood to liver']],
       'Compare the blood loop with the central lymph channel of a villus. The marker is a route symbol.',
       'Small intestinal villi add surface area. Glucose enters capillary blood. Many long-chain dietary lipids leave epithelial cells packaged as chylomicrons and enter lymph vessels called lacteals. Other lipids can follow other routes. The diagram begins after uptake.');},
   select(1,'A packaged chylomicron enters which path first?',routes[1],routes,'A lacteal is a lymphatic channel inside a villus.','Find the central channel.'),
   (i,rev)=>{const n=21+i,h=4+i%8,j=i%2;
     return story(`In one villus drawing, ${n} marker symbols name two types of cargo. ${h} are ${j?'glucose':'chylomicron'} markers. The rest are ${j?'chylomicron':'glucose'} markers. ${rev?'Read the smaller group.':'Read the larger group.'} Each symbol stands for one route, independent of size.`,
       select(i,'Which vessel initially receives the requested group?',routes[rev?1-j:j],routes,'Glucose enters the blood route. Chylomicrons enter lymph.','Decide which cargo the question tracks.'),
       N('How many symbols initially enter the lymph route?',j?n-h:h,'symbols','Count only chylomicron symbols.','Subtract the named subset only if it represents glucose.'),nutrientRule(i));},
   ({intro,k,u,m})=>villus(intro?+(k>=2):m.j,intro?k>0:m.close,u));

 const stops=['Gut','Liver','Right heart','Lungs','Left heart','Tissue'];
 const stopPath=[[121,321],[245,175],[399,321],[418,85],[594,175],[696,321]];
 const course=(j,step,u)=>{
   const start=j?0:3;
   return series(5,i=>{
     const a=stopPath[i],b=stopPath[i+1];
     return arrow(mix(a,b,.19),mix(a,b,.81),i<start?edge:i<3?amber:aqua,7);
   })+series(6,i=>{
     const [x,y]=stopPath[i],c=i===step?amber:white;
     return (i===2||i===4?heart(x,y,i===2?sea:rose):i===3||i===5?net(x,y):i===1?ellipse([x,y],43,29,amber,'@brass'):series(3,t=>line([90,y-19+19*t],[147,y-19+19*t],rose,11)))+
       guide(x,y+(i===1||i===3||i===4?-55:81),stops[i],c);
   })+pulse(mix(stopPath[step],stopPath[Math.min(step+1,5)],u),.2,56)+badge([98,60],j?'G':'O₂',amber,34);
 };
 const deliveryRule=i=>Q(i,'Which location sends oxygenated blood to a typical limb?','Left heart','Right heart','Intestinal lumen',
   'Blood returning from the lungs reaches the left heart and flows to the systemic arteries.','Start after the pulmonary veins.');
 run(44,'Two routes converge','Trace an oxygen marker and an absorbed glucose marker toward one limb capillary.',
   Q(1,'Which route includes the liver before the right heart?','Glucose from the intestine','Oxygen newly loaded in the lungs','Both start in the liver',
     'Glucose entering intestinal capillaries joins portal blood.','Check both starting points.'),deliveryRule(1),
   [sel('tracer','Start',['Oxygen in lung blood','Glucose in intestinal blood']),range('phase','Route',['Origin','First step','Before tissue','Arrival'])],
   [T('Follow oxygen to the next stop.',{tracer:0,phase:1}),T('Compare the first glucose step.',{tracer:1,phase:1}),T('Check the step just before the limb.',{tracer:1,phase:2}),T('Reach the limb.',{tracer:1,phase:3})],
   v=>{const j=v.tracer||0,k=v.phase||0,step=j?[0,1,4,5][k]:[3,4,4,5][k];
     return lab({j,k,step},[['Stop',stops[step]],['Edges from origin',step-(j?0:3)],['Shared path','Lung bed → left heart → limb bed']],
       'The ring marks a stop. The route symbols represent an oxygen marker and a glucose marker. Two stage names can refer to one stop on the shorter route.',
       'Glucose follows portal blood from gut to liver, then hepatic veins and systemic venous return to the right heart. Pulmonary arteries lead to lungs. From there both markers can travel via pulmonary veins to the left heart and systemic arteries to tissue. Assume no consumption or diversion. Arrows compress multiple vessels and say nothing about time.');},
   Q(2,'Which circuit comes between the right and left heart?','Pulmonary','Portal alone','Neither',
     'The right heart sends blood through the lungs before it reaches the left heart.','Name the circuit through the lungs.'),
   (i,rev)=>{const a=i+5,b=2+i%6,c=3+i%4,d=4+i%3,e=2+i%7;
     return story(`A model tracks a glucose marker from gut and an oxygen marker from lung blood. Both reach one limb without diversion. Arrow lengths in drawing units are gut to liver ${a}, liver to right heart ${b}, right heart to lung bed ${c}, lung bed to left heart ${d}, left heart to limb ${e}. ${rev?'Compare path lengths.':'Identify the common path.'}`,
       Q(i,'Where can the tracers first share this route?','Lung bed','Liver','Right heart',
         'The oxygen marker joins the blood at the lung bed. The other marker passes through that bed.','Locate the later starting point in the ordered path.'),
       N(rev?'How much longer is the glucose path on the drawing?':'Length of the common route?',rev?a+b+c:d+e,'drawing units','The shared portion begins at the lungs. Only glucose traverses the first three links here.','Separate the shared tail from the earlier links.'),
       deliveryRule(i),Q(i,'Can arrow length alone identify travel time?','No','Yes, one drawing unit is one second.','Yes, every arrow takes one second.','Physical distances and speeds are not encoded here.','Read the stated units.'));},
   ({intro,k,u,m})=>{
     const j=intro?+(k===2):m.j,step=intro?[3,4,0,5][k]:m.step;
     return course(j,step,intro?u:0)+(intro?pulse(stopPath[step],u,52):guide(196,72,['Start','Next','Before','End'][m.k],amber));
   });


 // 5 · Regulation. Fictional signals, token amounts and discrete changes only.
 const signals=['Circle','Triangle','Square'];
 const signalIcon=(p,j,c,r=18)=>j===0?circle(p,r,c,navy,5):
   region(seq(j===1?3:4).map(i=>rotation(p,j===1?120*i-90:90*i-45,r*1.25)),c,navy,5);
 const receiver=(sig,layout,u)=>{
   const cells=series(3,i=>{
     const x=180+i*220,j=(i+layout)%3;
     return ellipse([x,331],87,73,sea,glass,4)+glyph(x+31,350,23,violet)+line([x,279],[x,238],white,10)+
       signalIcon([x,234],j,aqua,23)+guide(x,430,'Cell '+(i+1))+
       signalIcon([x,lerp(109,174,u)],sig,amber,17);
   });
   return panel(54,47,692,91,rose,'#562840',43)+series(6,i=>ellipse([91+i*113+32*u,82],24,14,rose,'#ae5164'))+cells;
 };
 const receptorRule=i=>Q(i,'What makes a cell a potential target here?','A compatible receptor','A nearby artery alone','Its label on the page',
   'A circulating signal can pass many cells. A target has an appropriate receptor.','Compare the signal with the recognition site.');
 run(51,'A matching message','Relate endocrine signal distribution to target cell selectivity.',
   Q(1,'A hormone reaches two cells. Only one has the relevant receptor. Which could recognize it directly?',
     'Only the cell with that receptor','Every cell it passes','Only the closer cell',
     'Cells differ in their ability to recognize a particular signal.','Travel and recognition are separate steps.'),receptorRule(1),
   [sel('signal','Signal symbol',signals),sel('layout','Cell panel',['A','B','C'])],
   [T('Change the signal.',{signal:1,layout:0}),T('Move to a different receptor pattern.',{signal:1,layout:1}),T('Compare a square signal.',{signal:2,layout:1})],
   v=>{const a=v.signal||0,b=v.layout||0;
     return lab({a,b},[['Signal',signals[a]],['Sites from left',seq(3).map(i=>signals[(i+b)%3]).join(', ')],['Potential target','Cell '+(1+(a+3-b)%3)]],
       'Match the gold symbol to an outlined receptor. Each panel has a different arrangement of cells.',
       'Endocrine hormones travel in blood. This symbolic model shows only recognition at surface receptors. Some receptors are inside cells. A compatible receptor alone does not guarantee a full response.');},
   Q(1,'A signal passes three cells with the same compatible site. How many are potential targets?','Three','One','None',
     'The marker is a signal type, not a single molecule divided between cells.','Check the sites separately.'),
   (i,rev)=>{const a=(i+1)%3,b=(i+2)%3,ns=[3+i,7+2*i,8+i],j=rev?b:a;
     const first=signals[a].toLowerCase(),second=signals[b].toLowerCase();
     return story(`Cell groups with circle, triangle and square sites number ${ns.join(', ')} respectively. Each cell has one site type. A ${first} signal reaches all groups.`+(rev?` A ${second} signal reaches them next.`:''),
       select(i,rev?'Which site recognizes the second signal?':'Which site recognizes this signal?',signals[j],signals,'In this model the signal and its matching site have the same shape.',rev?'Match the signal that arrived second.':'Compare the signal shape with the site shapes.'),
       N(rev?`How many cells recognize either the ${first} signal or the ${second} signal?`:`How many cells have a site that matches the ${first} signal?`,ns[a]+(rev?ns[b]:0),'cells',
         rev?`The ${first} and ${second} groups are separate. Add ${ns[a]} and ${ns[b]} to get ${ns[a]+ns[b]} cells.`:`The ${first} group contains ${ns[a]} cells. Only those cells match this signal.`,
         'Read each cell count in the same order as the site names.'),receptorRule(i));},
   ({intro,k,u,m})=>receiver(intro?k%3:m.a,intro?+(k>1):m.b,u));

 const changes=['Rises','Falls','Stays constant'];
 const trend=x=>x>0?0:x<0?1:2;
 const levels=[1,3,5];
 const tank=(a,b,u)=>{
   const y=347-14*(10+u*(a-b)),water=t=>[264+t*272,y+3*sin(720*t+u*195)];
   return plate(243,108,314,260)+region(seq(35).map(i=>water(i/34)).concat([[536,346],[264,346]]),aqua,glass)+
     series(8,i=>line([260,347-i*28],[282,347-i*28],white,3))+
     guideLine([264,207],[536,207])+
     arrow([70,142],[232,142],aqua,6+2*a)+arrow([569,294],[734,294],amber,6+2*b)+
     series(a,i=>glyph(81+136*u,91+22*i,6,white))+
     series(b,i=>mark([583+135*u,244+21*i]))+
     guide(150,57,'In   '+a,aqua)+guide(660,401,'Out   '+b,amber)+guide(400,418,'Dashed line   ·   Start',ivory);
 };
 const balanceRule=i=>Q(i,'Which comparison gives the change in storage?','All inputs minus all outputs','The larger flow alone','The sum of the two flows',
   'With no other paths, conservation gives the signed net change.','An output leaves the accounting boundary.');
 run(52,'The water ledger','Predict storage from all inflows and outflows of a simplified compartment.',
   select(1,'Equal amounts enter and leave during one interval. Between readings the stored amount…',changes[2],changes,'The two flows cancel in the balance.','Consider both transfers.'),balanceRule(0),
   [range('gain','Input tokens',levels),range('loss','Output tokens',levels)],
   [T('Raise input alone.',{gain:2,loss:0}),T('Match the output.',{gain:2,loss:2}),T('Reduce the input.',{gain:1,loss:2})],
   v=>{const a=levels[v.gain||0],b=levels[v.loss||0];
     return lab({a,b},[['Initial storage','10 tokens'],['Net per interval',signed(a-b)+' tokens'],['Final storage',10+a-b+' tokens'],['Across the interval',changes[trend(a-b)]]],
       'Compare the final surface with the dashed starting level. The symbols count one interval of flow.',
       'A water balance compares gains with losses. Water can enter in food and drink or leave through several routes. Here every source and sink is grouped into a single input or output. Tokens have no conversion to personal water needs.');},
   N('Start with 8 tokens. Two enter and five leave. What remains?',5,'tokens','Add two and remove five.','An outflow reduces storage.'),
   (i,rev)=>{const n=41+20*i,a=4+i%6,b=5+Math.floor(i/3)%3,k=2+i%4,d=rev?2+i%3:0,delta=(a-b)*k+d;
     return story(`A closed accounting ledger starts with ${n} water tokens. Each of ${k} intervals has ${a} incoming and ${b} outgoing. There are no other regular flows. ${rev?'A one-time additional input of '+d+' occurs at the end.':'Stop after the last interval.'}`,
       N('Final amount?',n+delta,'tokens','Apply the repeated net change, then include any single extra flow once.','Count the number of intervals.'),
       select(i,'How does the final amount compare with the start?',changes[trend(delta)],changes,'Use the signed change over the full record.','Include the last entry.'),balanceRule(i));},
   ({intro,k,u,m})=>tank(intro?[3,3,5,1][k]:m.a,intro?[1,3,3,5][k]:m.b,u));

 const feedback=['Negative feedback','Positive feedback','No response'];
 const feedbackRule=i=>Q(i,'What defines negative feedback?','Its effect opposes a deviation','The response is always downward','Its effect must be instantaneous',
   'A response that tends to reverse a deviation is negative feedback. A low reading can call for an increase.','Consider both sides of the reference.');
 const dial=(error,g,u)=>{
   const p=[400,306],v=error*(1-g*u),a=-90+v*5;
   return sweep(p,221,-164,-16,edge)+series(13,i=>line(rotation(p,10*i-150,198),rotation(p,10*i-150,220),i===6?amber:ivory,i===6?9:4))+
     guide(400,54,'Reference',amber)+guide(120,252,'Low',aqua)+guide(678,252,'High',rose)+
     guideLine(p,rotation(p,-90+error*5,212))+arrow(p,rotation(p,a,185),white,10)+glyph(...p,25,amber)+
     guide(400,404,'Deviation   '+signed(tenth(v)),aqua);
 };
 const gainValues=[.5,-.5,0],deviations=[6,3,-3,-6];
 run(53,'Return toward a reference','Distinguish correction, reinforcement and no response using signed deviations.',
   select(1,'A reading drops below its reference. What does an opposing response tend to do to that reading?',changes[0],changes,'A rise opposes the original drop.','Negative describes the loop, not the response direction.'),feedbackRule(1),
   [range('error','Starting deviation',deviations.map(signed)),sel('gain','One-step rule',['Remove half the deviation','Add half the deviation','Hold'])],
   [T('Start below the reference.',{error:3,gain:0}),T('Reinforce this same deviation.',{error:3,gain:1}),T('Turn off response.',{error:3,gain:2})],
   v=>{const err=deviations[v.error||0],g=gainValues[v.gain||0];
     return lab({err,g},[['Initial deviation',signed(err)],['Applied change',signed(-g*err)],['New deviation',signed(err*(1-g))],['Behavior',feedback[v.gain||0]]],
       'The dashed needle records the starting deviation. Compare it with the final needle on each side of the reference.',
       'Deviation equals reading minus reference. The next reading adds the response. Negative feedback opposes the deviation, positive feedback reinforces it. This unitless sketch omits delays, limits and changing reference values.');},
   select(1,'A deviation of −4 becomes −2 under feedback. Which behavior fits?',feedback[0],feedback,'The reading moved closer to the reference.','Compare magnitudes.'),
   (i,rev)=>{const n=50+4*i,d=(i%2?1:-1)*(4+4*(i%4)),j=i%3,k=[.5,1.5,1][j],steps=rev?2:1;
     return story(`The reference is ${n}. The first reading is ${n+d}. At each step ${['subtract half the current deviation','add half the current deviation','leave the reading unchanged'][j]}. Take ${rev?'two steps':'one step'}. Deviation means reading minus reference.`,
       select(i,'Which rule is active?',feedback[j],feedback,'A decrease in deviation magnitude signals correction in this simple model.','Check whether the change opposes the deviation.'),
       N('Final reading?',n+d*k**steps,'scale units','Apply the rule to the updated deviation at every step. Add the final deviation to the reference.','Keep the reference fixed.'),feedbackRule(i));},
   ({intro,k,u,m})=>dial(intro?6:m.err,intro?.5:m.g,u));

 const loopSigns=['Same direction','Opposite direction'];
 const loopArrow=()=>sel('a','Reading → signal',loopSigns);
 const loopModel=(a,b,c,hide,u)=>{
   const points=[[184,309],[400,86],[616,309]],titles=['Reading','Signal','Response'];
   return series(3,i=>{
     const p=points[i],q=points[(i+1)%3],j=[a,b,c][i],spot=mix(p,q,.5);
     return arrow(mix(p,q,.19),mix(p,q,.81),white,6)+badge(spot,hide&&i===2?'?':j?'−':'+',j&&!hide?amber:aqua)+
       pulse(mix(p,q,.18+.64*u),u,16)+plate(p[0]-95,p[1]-33,190,66)+guide(p[0],p[1]+10,titles[i]);
   })+guide(400,417,'+   same     ·     −   opposite',white);
 };
 const loopRule=i=>Q(i,'Which sign pattern indicates an opposing loop?','An odd number of reversing links','An even number of reversing links','Every link increases its input',
   'Each minus sign flips direction. Two flips cancel. One unpaired reversal makes the loop negative.','Begin with a rise and count reversals.');
 run(54,'Complete the loop','Infer a missing link from the overall sign of a three-part feedback circuit.',
   Q(1,'A reading rises and its signal rises too. The signal raises a response. What must the response do for negative feedback?',
     'Lower the reading','Raise the reading further','Have no effect on the reading',
     'The response must oppose the first rise for negative feedback.','Trace the sign all the way around.'),loopRule(0),
   [loopArrow(),sel('b','Signal → response',loopSigns),sel('c','Response → reading',loopSigns)],
   [T('Reverse the return link.',{a:0,b:0,c:1}),T('Add a second reversal.',{a:0,b:1,c:1}),T('Add a third reversal.',{a:1,b:1,c:1})],
   v=>{const a=v.a||0,b=v.b||0,c=v.c||0;
     return lab({a,b,c},[['If the reading rises','Signal '+changes[a].toLowerCase()],['Response',changes[a^b]],['Return effect',changes[a^b^c]],['Loop',feedback[1-(a^b^c)]]],
       'Read clockwise from the lower left. A plus keeps the direction of a change. A minus reverses it.',
       'A sensor reports the reading to a control system. An effector changes the reading. This signed diagram compresses those stages into links. A negative loop opposes a deviation. The signs alone cannot guarantee stable timing or predict the size of the correction.');},
   select(2,'Two reversing links and one same-direction link. Which kind of feedback?',feedback[1],feedback,'Two reversals produce reinforcement.','Walk a rise around the loop.'),
   (i,rev)=>{const a=i%2,b=Math.floor(i/2)%2,c=1-(a^b),d=(i%2?1:-1)*(6+i),out=+(d<0)^a^b;
     return story(`A reading changes by ${signed(d)} arbitrary units. In a negative loop, the signal changes in the ${a?'opposite':'same'} direction relative to the reading. The response changes in the ${b?'opposite':'same'} direction relative to the signal. ${rev?'Consider a second loop that reverses the last link only.':'Complete the original loop.'}`,
       select(i,'How does the response change in the original loop?',changes[out],changes,'Start with the signed disturbance. Reverse direction at each opposing link.','Use just the first two links.'),
       Q(i,'How must the original last link act relative to the response?',loopSigns[c],loopSigns[1-c],'No effect',
         'The final effect must oppose the original disturbance.','Count how many reversals have already occurred.'),
       ...(rev?[select(i,'What feedback occurs in the second loop?',feedback[1],feedback,'Changing only one sign reverses the loop sign.','The original loop was negative.')]:[]),loopRule(i));},
   ({intro,k,u,m})=>loopModel(intro?0:m.a,intro?1:m.b,intro?0:m.c,intro,u));


 // 6 · Separate statements supported by position, connectivity and scale.
 const positionRule=i=>Q(i,'What can two fictional models establish?',
   'A shared relationship in these examples','Universal organ coordinates','The range for every person',
   'A small synthetic atlas can illustrate relationships and variation. It cannot set population bounds.','Limit the conclusion to the examples shown.');
 const heartSites=[6,11,16];
 const dualTorso=(j,a,u)=>{
   const panel=(x,hx,name)=>{
     const {P,body}=torso(a,0,{scale:.94,origin:[x,226],hx});
     const p=P([hx,13,23]),q=P([0,13,23]);
     return body+guideLine([x,58],[x,373])+line(p,q,white,5)+mark(p)+pulse(p,u)+guide(x,416,name+'    x = '+signed(hx),amber);
   };
   return panel(215,10,'A')+panel(585,heartSites[j],'B');
 };
 const relative=['Left of the midline','Right of the midline','On the midline'];
 run(61,'Two atlas models','Separate variation in landmark offset from a shared body-relative position.',
   Q(0,'Two models place a heart marker at different distances to the left of midline. What is shared?',
     'The anatomical side','The exact distance','The size of either heart',
     'The markers can share a side while differing in distance.','Separate sign from size.'),positionRule(0),
   [range('site','Model B marker',['+6','+11','+16']),sel('view','Orientation',['Front','Back'])],
   [T('Compare a wider offset.',{site:2,view:0}),T('Rotate both models.',{site:2,view:1}),T('Bring the marker closer to the center.',{site:1,view:1})],
   v=>{const j=v.site||0,a=v.view?180:0;
     return lab({j,a},[['A and B, subject coordinates','+10 and +'+heartSites[j]],['Shared position',relative[0]],['Difference in offset',abs(heartSites[j]-10)+' diagram units'],['Projected side',shown[1-+(a===180)]]],
       'Compare the two diamond centers against the midlines. Follow the diamonds when both views turn.',
       'A heart can span the midline. This example uses a single illustrative center marker, with x positive toward the subject’s left. The model offsets do not describe a population range or a measured person.');},
   select(0,'If x increases toward anatomical left, what does x = +4 indicate?',relative[0],relative,'A positive offset places the marker on the subject’s left.','Use the axis direction.'),
   (i,rev)=>{const a=(i%2?1:-1)*(7+i),b=a+Math.sign(a)*(3+i%7);
     return story(`Two upright atlas figures have a midline at zero. Their matching marker offsets on the screen are A ${signed(a)} and B ${signed(rev?-b:b)} grid units. Positive means screen right. A is a front view. B is a ${rev?'back':'front'} view.`,
       select(i,'What anatomical position do both markers share?',relative[+(a<0)],relative,'Subject left projects to screen right in front and screen left in back.','Normalize both views first.'),
       N('How much farther is B from its midline?',abs(b)-abs(a),'grid units','Distances from a midline are magnitudes. Compare those magnitudes after identifying the landmark.','Measure from zero in each view.'),positionRule(i));},
   ({intro,k,u,m})=>dualTorso(intro?[0,2,1,2][k]:m.j,intro?180*(k+u)/4:m.a,u));

 const networks=['Motor pathway','Blood supply','Both routes'];
 const pathwayRule=i=>Q(i,'What links an active skeletal muscle to bone in this example?',
   'Tendon','Pulmonary vein','Air sac','Tendons transmit force from muscle to bone.','Look for the tensile connection at the end of the muscle.');
 function movementPaths(which,a,u){
   const o=[182,218],q=rotation(o,a,468),m=mix(o,q,.62),side=rotation(m,a-90,52),dock=rotation(m,a-90,82);
   const nervePoint=[150,95],pump=[135,338];
   const route=(start,end,c)=>{
     const trace=t=>mix(mix(start,[326,start[1]],t),mix([326,start[1]],end,t),t);
     return curve(34,trace,c,9)+arrow(trace(.36),trace(.55),white,4)+glyph(...trace(u),11,amber);
   };
   return bone([75,213],o)+bone(o,q)+
     (which!==1?route(nervePoint,dock,aqua)+glyph(...nervePoint,31,violet)+guide(154,47,'Signal',aqua):'')+
     (which!==0?route(pump,side,rose)+heart(...pump,rose)+guide(138,427,'Blood',rose):'')+
     group(line([-200,57],[0,0],ivory,10)+line([0,0],[152,58],ivory,10)+ellipse(O,117,33,rose,'#932f50')+
       series(5,i=>line([-83,7*i-14],[83,7*i-14],coral,3)),pos(...side,a))+
     pulse(m,u,29)+guide(628,400,'Tendon',ivory)+line([635,365],add(rotation(side,a,107),mul([sin(a),-cos(a)],-41)),ivory,3);
 }
 run(62,'Connections to a muscle','Combine the roles of motor signaling, oxygen delivery and force transmission.',
   select(0,'Which route carries oxygen to a muscle from the heart?',networks[1],networks,'Systemic arterial blood delivers oxygen to tissue capillaries.','Identify the circulatory route.'),pathwayRule(0),
   [sel('paths','Highlight',networks),range('joint','Arm pose',['Raised','Level','Lowered'])],
   [T('Trace blood alone.',{paths:1,joint:0}),T('Compare both routes.',{paths:2,joint:0}),T('Change pose without changing connections.',{paths:2,joint:2})],
   v=>{const j=v.paths||0,a=18*((v.joint||0)-1);
     return lab({j,a},[['Visible network',networks[j]],['Role',j===2?'Communication and oxygen delivery':j?'Delivery to tissue capillaries':'Motor activation'],['Mechanical link','Tendon to bone']],
       'Compare two pathways to the same muscle. Change the pose while keeping the connections fixed.',
       'Motor neurons signal to skeletal muscle. Blood supplies oxygen for aerobic metabolism. Tendons can transmit tension to bones. Switching a layer off only hides it in the diagram. Neither movement timing nor immediate oxygen demand can be inferred from this image.');},
   select(2,'Which route carries instructions from motor neurons?',networks[0],networks,'A motor axon signals to the muscle.','Separate a command from a delivery path.'),
   (i,rev)=>{const j=i%2,k=rev?1-j:j,n=8+i,m=3+i%5;
     return story(`An atlas traces path A through ${n} drawing segments from a ${j?'systemic artery to a muscle capillary':'motor neuron to a muscle fiber'}. Path B uses ${m} segments from a ${j?'motor neuron to that muscle':'systemic artery to a capillary in that muscle'}. ${rev?'Only B stays visible.':'Only A stays visible.'}`,
       select(i,'Which route remains visible?',networks[k],networks,'An artery supplies blood. A motor neuron transmits a signal.','Identify the origin of the visible route.'),
       Q(i,'What can the hidden route contribute?',k?'A motor command':'Oxygen delivery',k?'Oxygen delivery':'A motor command','A direct bony hinge',
         'Both routes reach the muscle even when one layer is hidden.','Look at the origin of the omitted path.'),pathwayRule(i),
       ...(rev?[Q(i,'Does the route with more drawing segments necessarily take longer?','No','Yes, each new segment adds a second.','Yes, duration must grow with the segment count.',
         'Segment counts specify drawing detail. No travel speeds or path scales are supplied.','Compare graphic detail with real timing.')]:[]));},
   ({intro,k,u,m})=>movementPaths(intro?[2,0,1,2][k]:m.j,intro?-15+28*sin(u*150):m.a,u));

 const evidenceTypes=['Directed schematic','Scaled front view','Neither alone'];
 const omissionRule=i=>Q(i,'What must a scale bar specify to support a distance conversion?',
   'A correspondence between image and model units','Which arrow is first','The drawing title alone',
   'Calibration gives model distance per image length. Out-of-plane depth can still be missing.','Look for a conversion between units.');
 const nodes=['Lung bed','Left heart','Limb bed'];
 const mapPages=(shape,j,u)=>{
   const pts=shape?[[295,158],[412,212],[620,339]]:[[130,222],[400,222],[670,222]];
   const scene=shape?torso(0,0,{scale:1.05,muted:true}).body:
     series(2,i=>arrow(mix(pts[i],pts[i+1],.22),mix(pts[i],pts[i+1],.79),aqua,8))+
     net(...pts[0])+heart(...pts[1],rose)+net(...pts[2]);
   const spatial=[[362,184],[411,204],[525,333]],site=shape?spatial:pts;
   const caption=[[162,139],[641,133],[667,338]];
   const symbols=series(3,i=>{
     const a=site[i],c=i===j?amber:white;
     return (shape?line(add(a,[i===0?-12:12,0]),caption[i],c,3)+mark(a,c)+guide(...caption[i],nodes[i],c):guide(a[0],310,nodes[i],c));
   });
   return scene+symbols+pulse(site[j],u,shape?14:54,amber)+guide(400,33,shape?'Front projection':'Flow order',aqua)+
     (shape?line([126,328],[231,328],white,5)+series(2,i=>line([126+105*i,314],[126+105*i,342],ivory,5))+guide(177,378,'100 units',ivory):'');
 };
 const mapControl=()=>sel('page','Atlas page',evidenceTypes.slice(0,2));
 const siteControl=()=>range('node','Landmark',nodes);
 run(63,'Read the key first','Distinguish route order, calibrated image distance and missing depth.',
   select(0,'Which page supports a front-view distance in model units?',evidenceTypes[1],evidenceTypes,'A calibrated image lets a reader convert lengths within that plane.','Check for a scale bar.'),omissionRule(2),
   [mapControl(),siteControl()],
   [T('Advance one stop along the arrows.',{page:0,node:1}),T('Locate that landmark on a front projection.',{page:1,node:1}),T('Check the limb location.',{page:1,node:2})],
   v=>{const j=v.node||0,shape=v.page||0;
     return lab({j,shape},[['Marked landmark',nodes[j]],['Supported comparison',shape?'Projected image position':'Order along the arrows'],['Missing information',shape?'Depth and actual flow':'Spatial distance and travel time']],
       'Compare the same three landmarks in two views. The gold ring selects one landmark. Look for a scale bar before measuring.',
       'Arrows in a directed schematic show sequence. The atlas front projection has a scale bar in invented model units. A projected straight-line distance cannot establish a three-dimensional vessel length without additional geometry.');},
   select(0,'Which page establishes actual travel time on its own?',evidenceTypes[2],evidenceTypes,'Neither view reports transit times.','A length needs more information to become a time.'),
   (i,rev)=>{const l=4+i%5,k=2+i%3,b=12+i,r=rev?2:1;
     return story(`A scale bar ${l} mm long represents ${l*k} model units. A projected gap measures ${b} mm. ${rev?'A copy doubles all image lengths including the bar. Read the copy.':'Read the original page.'} Another page shows only a flow sequence.`,
       N('Length of the bar on the page being read?',r*l,'mm','Magnification applies to the bar and the illustration.','Use the requested page.'),
       N('Projected gap in model units?',k*b,'model units','Use the gap-to-bar ratio times the represented distance. Magnification cancels.','Keep both image measurements on one page.'),
       select(i,'Which page determines the full path length in three dimensions?',evidenceTypes[2],evidenceTypes,
         'Neither a flat projection nor a bare flow diagram records the entire spatial route.','What happened to depth?'));},
   ({intro,k,u,m})=>mapPages(intro?k%2:m.shape,intro?k%3:m.j,u));

 const pageRule=i=>Q(i,'Which statement belongs in a model limitations note?','The projected gap omits depth and vessel bends.','The drawn arrow gives the exact flow speed.','The subject’s left must be the reader’s left.',
   'A planar projection records only two coordinates. A path may also bend.','Ask which information neither drawing stores.');
 run(64,'The atlas editor','Reconcile a directed route with anatomical left and right, then document what the pair omits.',
   select(0,'Which page establishes the order from the lung bed through the left heart to a limb?',evidenceTypes[0],evidenceTypes,
     'Follow the route arrows. A spatial view alone cannot establish the direction of flow.','Use the page that records connectivity.'),pageRule(1),
   [mapControl(),siteControl(),sel('limit','Annotation',['Mark a supported claim','Record a limitation'])],
   [T('Inspect the final stop.',{page:0,node:2,limit:0}),T('Match the stop on a front view.',{page:1,node:2,limit:0}),T('Identify an omission.',{page:1,node:2,limit:1})],
   v=>{const j=v.node||0,shape=v.page||0,l=v.limit||0;
     return lab({j,shape,l},[['Landmark',nodes[j]],['Page',evidenceTypes[shape]],['Editor’s note',l?shape?'Depth missing':'Distances not scaled':shape?(j?'Subject’s left':'Subject’s right'):'Route stop '+(j+1)]],
       'Match the ringed point on both pages. Choose an annotation that the selected page can support.',
       'This front view places a right lung marker on the screen left and the chosen limb marker on screen right. The route goes from lung capillaries via the left heart to the selected limb. Arrows compress vessels. Neither panel specifies time, path curvature or personal variation.');},
   Q(1,'The front view shows a limb marker on screen right. Which side is it on the subject?',anatomical[1],anatomical[0],anatomical[2],
     'The front view reverses the observer’s right-left relation.','Face the subject.'),
   (i,rev)=>{const b=i%2,d=3+i,e=8+i%9,fr=rev?0:1;
     return story(`One page shows lung bed → left heart → limb bed. Its arrows span ${d} and ${e} unscaled grid units. An upright ${fr?'front':'back'} view places that limb marker ${e} boxes to the ${b?'right':'left'} of the midline. Each box represents ${i%3+2} model units. ${rev?'A second copy reverses the camera to face the subject.':'Keep this camera position.'}`,
       select(i,'Which side of the subject is marked?',anatomical[fr?b:1-b],anatomical,'Use the original camera direction to identify the limb. Turning the camera preserves its identity.','Which way was the subject facing initially?'),
       N('Projected distance from the midline?',e*(i%3+2),'model units','Use boxes on the calibrated view, independent of the route drawing.','Do not add the unscaled arrows.'),
       Q(i,'What lies immediately before the limb bed on the simplified route?',nodes[1],nodes[0],'Right heart',
         'The route groups the systemic arteries into the arrow from the left heart.','Read the ordered stops.'),pageRule(i),
       ...(rev?[select(i,'Where does the marker appear in the second copy?',shown[1-b],shown,
         'A front view and a back view put the same side at opposite edges.','Change screen side once.')]:[]));},
   ({intro,k,u,m})=>{
     const shape=intro?+(k>1):m.shape,j=intro?[0,1,2,2][k]:m.j;
     return mapPages(shape,j,u)+(intro?'':guide(400,432,m.l?shape?'Depth omitted':'No distance scale':shape?'Check side':'Follow arrows',m.l?amber:jade));
   });

})(typeof window==='undefined'?globalThis:window);
