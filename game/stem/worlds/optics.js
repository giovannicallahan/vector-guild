/* Optics · Two lights above the ridge. Angles at interfaces use the
   surface normal. Smooth SVGs are views of finite, seekable models. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A mirror catches the guide beam.|Draw a line perpendicular to its face.|Now change the incoming direction.|Where will the reflected light go?',
  12:'Light reaches a transparent window.|Its speed changes across the boundary.|Watch the ray inside the glass.|Can we predict the new angle?',
  13:'A pulse crosses the observation chamber.|Two clocks time the same short distance.|Replace the air with transparent material.|Which reading reveals its refractive index?',
  14:'The window has two parallel faces.|The ray bends at each surface.|Follow its original direction in the air.|Where does the outgoing ray appear?',
  21:'A lamp shines through a thin lens.|Follow two rays from its tip.|Slide the lamp toward the lens.|Where should we place the screen?',
  22:'A curved mirror faces the lamp.|Light returns toward the source.|Extend the returning rays behind the surface.|Which image can a screen catch?',
  23:'The detector records a tiny arrow.|Move the object along the bench.|Compare the two heights and directions.|What does negative magnification mean?',
  24:'A technician moved the lamp overnight.|The image no longer fits our detector.|Trace the rays through the new setup.|Where should the detector go?',
  31:'A light wave crosses a boundary.|Watch one crest approach the glass.|Compare the gaps between neighboring crests.|Which part of the rhythm survives?',
  32:'Two signals share the same frequency.|One travels a little farther.|Compare their positions in the cycle.|How far behind is the second signal?',
  33:'Two coherent beams reach one detector.|Their electric fields overlap.|Delay one beam and watch the sum.|What makes the detector go dark?',
  34:'Parallel stripes appear on the detector.|One arm gains extra optical path.|Track the same bright stripe throughout.|How far will that stripe move?',
  41:'A narrow opening interrupts the wavefront.|Light spreads beyond the geometric shadow.|Open the slit a little wider.|What happens to the central band?',
  42:'The telescope turns toward two stars.|Each point spreads into a pattern.|Compare their spacing with the first minimum.|Will enlarging the image separate them?',
  43:'A grating divides the incoming light.|Many narrow openings contribute waves.|Change the spacing between neighboring openings.|Where can their bright orders appear?',
  44:'Two stars rise above the ridge.|Open the telescope wider.|Now move away from best focus.|Which change actually separates the stars?',
  51:'A beam travels toward our detector.|Watch its electric field oscillate.|Rotate the direction of that motion.|Which angles describe the same axis?',
  52:'A second filter examines the beam.|Its transmission axis can rotate.|Track the field along that axis.|What fraction of power gets through?',
  53:'A wave plate has two optical directions.|Its field components travel at different speeds.|Watch the components leave the plate.|What shape does their sum trace?',
  54:'The source direction label has faded.|Read the detector through several filters.|Two directions fit the first measurement.|Which reading distinguishes them?',
  61:'A lens collects parallel rays.|Trace the central and outer rays.|Their crossing points can differ.|Can a smaller stop help?',
  62:'One distant star fills our detector.|Scan across its central spot.|The faint rings carry light too.|How wide is the central peak?',
  63:'The target contains alternating bright stripes.|Make the stripes progressively finer.|Compare the image with the original pattern.|When does the contrast disappear?',
  64:'The observatory tests a new telescope.|Compare a star with the ideal image.|Repeat the scan beyond best focus.|Which measurement challenges the diffraction model?'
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
   const defs=`<radialGradient id="!sky" cx=".49" cy=".34" r=".79"><stop stop-color="#124463"/><stop offset="1" stop-color="#08152c"/></radialGradient>
    <linearGradient id="!pane" x2=".29" y2="1"><stop stop-color="#6effe4" stop-opacity=".73"/><stop offset="1" stop-color="#2b879a" stop-opacity=".22"/></linearGradient>
    <linearGradient id="!metal" x2=".08" y2="1"><stop stop-color="#e7f7ff"/><stop offset=".48" stop-color="#547d95"/><stop offset="1" stop-color="#0b2345"/></linearGradient>
    <linearGradient id="!brass" x2=".83" y2="1"><stop stop-color="#fff9ca"/><stop offset=".45" stop-color="#f3ab50"/><stop offset="1" stop-color="#8e431c"/></linearGradient>
    <pattern id="!stars" width="103" height="119" patternUnits="userSpaceOnUse"><circle cx="12" cy="4" r="1.6" fill="#b8d6fa" opacity=".35"/><circle cx="78" cy="52" r="1" fill="#95ccef" opacity=".46"/></pattern>`;
   const field=`<rect width="800" height="450" fill="@sky"/><rect width="800" height="450" fill="@stars"/>`+
     fade([322,336,369].map(r=>circle([400,230],r,edge,'none',1)).join(''),.22);
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','op'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#op'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U02-P04-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Optics',lines:lines[n].split('|'),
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
 const normal=i=>Q(i,'Which line defines the incidence angle?','The surface normal','The surface itself','The outgoing ray',
   'The normal is perpendicular to the surface at the point of incidence.','A ray pointing straight into a surface has zero incidence angle.');
 run(11,'The guide mirror','Measure a reflected direction from the normal on either side of the mirror.',
   Q(1,'Tilt the incoming ray farther from the normal. What happens to the reflection angle?','It increases equally.','It drops to zero.','It stays fixed.',
     'For specular reflection the two angles to the normal are equal.','Sketch a symmetric pair.'),normal(0),
   [range('angle','Incidence',['15°','30°','45°','60°','75°']),sel('side','Arrival side',['Left','Right'])],
   [T('Choose thirty degrees from the left.',{angle:1,side:0}),T('Raise the angle to sixty.',{angle:3,side:0}),T('Reverse the side.',{angle:3,side:1})],
   v=>{const a=15*(1+(v.angle||0)),s=v.side?-1:1;
     return lab({a,s},[['Incidence',a+'°'],['Reflection',a+'°'],['Angle between arms',2*a+'°'],['Change of travel direction',180-2*a+'°']],
       'Compare the angle between the two arms with the change of travel direction.','For a smooth plane mirror both rays and the normal lie in one plane. The two arms point outward from the contact. The arriving direction points toward it, reversing one arm.');},
   N('A ray makes 35° with the mirror face. Reflection angle to the normal?',55,'°','Subtract from ninety.','The face and normal are perpendicular.'),
   (i,rev)=>{const a=two(10+(i*7%700)/10);
     return story(`A guide ray strikes a plane mirror at ${a}° to the ${rev?'mirror face':'normal'}.`,
       N(rev?'Direction change from incoming to reflected travel?':'Angle between the two outward arms?',two(2*a),'°','The two arms enclose twice the normal angle. The turn in travel is its supplement.','Decide which direction the arrows point.'),
       N('Angle of reflection from the normal?',rev?two(90-a):a,'°','Both normal angles agree.','Convert from the face when necessary.'),normal(i));},
   ({intro,k,u,m})=>{
     const a=intro?16+13*(k+u):m.a,s=intro?1:m.s,o=[400,304],h=s*260*sin(a),y=304-260*cos(a);
     return panel(58,305,684,31,edge,'@metal')+guideLine(o,[400,36])+
       sweep(o,78,270-s*a,270,aqua)+sweep(o,95,270,270+s*a,amber)+
       ray([400-h,y],o,aqua,intro?u:1)+ray(o,[400+h,y],amber,intro?u:1)+
       label(400,399,intro?'Mirror face':'Incidence '+a+'°',white);
   });
 function bend(a,n,r){
   const s=n*sin(a)/r;
   return s>1?null:deg(Math.asin(s));
 }
 const boundary=i=>Q(i,'Which quantity is continuous for a single-frequency wave across a stationary boundary?',
   'Frequency','Speed in every material','Wavelength in every material','The waves match the same temporal rhythm on both sides.','Compare crests crossing the boundary per second.');
 run(12,'Crossing the window','Use Snell’s law to distinguish transmission from total internal reflection.',
   Q(3,'Light enters ordinary glass obliquely from air. Which way does its transmitted ray bend?','Toward the normal','Away from the normal','Along the surface',
     'The refractive index increases and the transmitted sine decreases.','Compare n times sine on the two sides.'),normal(1),
   [range('angle','Incidence',['25°','45°','60°']),sel('path','Interface',['Air to glass','Water to air','Glass to air'])],
   [T('Try 45° from air.',{angle:1,path:0}),T('Reverse the glass crossing.',{angle:1,path:2}),T('Reduce incidence to 25°.',{angle:0,path:2})],
   v=>{const a=pick(v,'angle',[25,45,60]),[n,r]=pick(v,'path',[[1,1.5],[1.33,1],[1.5,1]]),b=bend(a,n,r);
     return lab({a,n,r,b},[['Incident index',n],['Exit index',r],['Required sine',fmt(n*sin(a)/r)],['Refracted angle',b===null?'Total internal reflection':tenth(b)+'°']],
       'Find a crossing where no transmitted ray is possible.','For transparent media n₁ sin i = n₂ sin r. A required sine above one gives total internal reflection. A weak reflected portion is omitted during transmission. Angles round to tenths.');},
   N('If n₁ = 1, n₂ = 2 and sin i = 0.6, find sin r.',.3,'ratio','Divide 0.6 by two.','Use n₁ sin i = n₂ sin r.'),
   (i,rev)=>{const x=20+i%65+Math.floor(i/65)/10,a=rev?1.5:1,b=rev?1:1.5,s=a*x/100/b;
     return story(`At a transparent boundary n₁ = ${a}, n₂ = ${b}. The incident sine is ${fmt(x/100)}.`,
       N('Required transmitted sine from Snell’s law, even if impossible. Round to four decimals.',fmt(s),'ratio','Multiply the incident sine by the incident index and divide by the exit index.','Keep the indices in order.'),
       yes(i,'Does a real transmitted ray exist?',s<=1,'A real sine cannot exceed one.','Test the required sine before taking an inverse.'),boundary(i));},
   ({intro,k,u,m})=>{
     const a=intro?22+10*(k+u):m.a,n=intro?1:m.n,r=intro?1.5:m.r,b=bend(a,n,r),o=[400,216];
     const endpoint=t=>[400+Math.min(303,167*tan(t)),216+Math.min(167,303/tan(t))];
     return panel(37,216,726,211,edge,glass)+guideLine([400,30],[400,412])+
       ray([400-167*tan(a),49],o,aqua,intro?u:1)+ray(o,b===null?[400+167*tan(a),49]:endpoint(b),amber,intro?u:1)+
       sweep(o,70,270-a,270,aqua)+(b===null?'':sweep(o,83,90-b,90,amber))+
       label(646,159,'n = '+n,aqua)+label(151,350,'n = '+r,white);
   });
 const indexRule=i=>Q(i,'What does an index above one mean for phase speed?',
   'It is below the vacuum speed.','It exceeds the vacuum speed.','It must equal the frequency.',
   'The refractive index is vacuum speed divided by phase speed.','Use a ratio of two speeds.');
 run(13,'The pulse chamber','Infer index from travel time in a uniform nondispersive model.',
   Q(2,'At equal path length, which nondispersive material gives a longer transit time?','The larger index','The smaller index','Both take the same time.',
     'For this model speed is c/n.','Time is distance over speed.'),indexRule(1),
   [sel('index','Chamber index',['1','1.25','1.5']),range('path','Distance',['1.5 m','3 m','6 m'])],
   [T('Time a three-meter vacuum path.',{index:0,path:1}),T('Set index to 1.5.',{index:2,path:1}),T('Double the path.',{index:2,path:2})],
   v=>{const n=pick(v,'index',[1,1.25,1.5]),d=1.5*2**(v.path||0);
     return lab({n,d},[['Vacuum transit',d/.3+' ns'],['Chamber transit',d*n/.3+' ns'],['Speed',fmt(.3/n)+' m/ns']],
       'The snapshot is taken at 90% of the vacuum transit time. Compare the two arrival times at fixed distance.','Use c ≈ 0.300 m/ns. Here pulse and phase speed coincide because the model omits dispersion. Then t = nL/c. Real pulses can travel at a distinct group speed.');},
   N('The same path takes 10 ns in vacuum and 15 ns in a model medium. Index?',1.5,'dimensionless','Take the ratio of the times.','The longer time belongs in the numerator.'),
   (i,rev)=>{const t=4*(i+1),n=1.25+i%3*.25;
     return story(`In a nondispersive chamber a path takes ${t} ns in vacuum and ${t*n} ns in the material. ${rev?'The chamber path is then doubled.':''}`,
       N('Refractive index?',n,'dimensionless','The two times refer to the same path. Divide the material time by the vacuum time.','Use the original two readings.'),
       N(rev?'Extra time over vacuum for the doubled path?':'Excess time over vacuum?',t*(n-1)*(rev?2:1),'ns','Delay scales with length at fixed index.','Subtract equal-path times.'),indexRule(i));},
   ({intro,k,u,m})=>{
     const d=intro?6:m.d,n=intro?(k<2?1:1.5):m.n,z=intro?u:.9/n,f=110+94*d;
     const tunnel=(y,r,c)=>panel(82,y-38,f-53,76,edge,glass)+line([110,y],[f,y],white,2,'6 8')+
       panel(f-8,y-42,18,84,white,'@metal',3)+point([110+(f-110)*Math.min(1,z*n/r),y],c);
     return tunnel(137,1,white)+tunnel(316,n,amber)+label(399,70,'Vacuum')+
       label(399,252,'Index '+n,amber)+label(400,423,d+' m');
   });
 const slabRule=i=>Q(i,'Why is the exiting direction restored in an ordinary parallel slab?',
   'The second interface reverses the index change along a parallel normal.','The beam has zero wavelength.','The first surface never refracts.',
   'Snell’s law at both boundaries cancels the internal index when the external media match.','Compare the normals and the outer media.');
 run(14,'Two parallel faces','Separate an angular change from the lateral displacement of an emerging ray.',
   Q(2,'A slanted beam passes through a plane parallel glass slab in air. What happens to its direction on exit?','It is parallel to the original.','It reverses.','It turns through ninety degrees.',
     'The two refractions compensate in direction.','Apply the law at both surfaces.'),slabRule(2),
   [range('angle','Entry angle',['15°','30°','45°']),range('thick','Thickness',['2 cm','3 cm','4 cm'])],
   [T('Follow a 30° ray through two centimeters.',{angle:1,thick:0}),T('Double the thickness.',{angle:1,thick:2}),T('Increase incidence to 45°.',{angle:2,thick:2})],
   v=>{const a=15*(1+(v.angle||0)),t=2+(v.thick||0),b=bend(a,1,1.5);
     return lab({a,b,t},[['Inside',tenth(b)+'°'],['Exit angle',a+'°'],['Along exit face',two(t*(tan(a)-tan(b)))+' cm'],['Perpendicular offset',two(t*sin(a-b)/cos(b))+' cm']],
       'Compare the distance along the face with the shortest gap between parallel rays.','Air is modeled as n = 1 and glass as 1.5. A ray at angle θ to the normal travels sideways by thickness times tan θ. Multiply the exit-face gap by cos i for perpendicular separation. Lengths round to hundredths.');},
   N('A 4 cm slab changes the tangent from 0.75 to 0.5 inside. Gap along the exit face?',1,'cm','Four times the tangent difference is one.','Subtract the two sideways runs.'),
   (i,rev)=>{const t=2+i,a=.75,b=i%2?.4:.5;
     return story(`A slab is ${t} mm thick with parallel faces and air on both sides. The incident tangent is ${a} and the internal tangent is ${b}. ${rev?'The incident cosine is 0.8.':''}`,
       N('Sideways travel inside the slab?',two(t*b),'mm','Use the internal tangent times thickness.','Use the refracted direction.'),
       N(rev?'Perpendicular gap between emerging and original lines?':'Gap measured along the exit face?',two(t*(a-b)*(rev?.8:1)),'mm','Subtract sideways runs, projecting with the cosine only for the perpendicular gap.','Check which distance was requested.'),slabRule(i));},
   ({intro,k,u,m})=>{
     const t=intro?3:m.t,a=intro?25+5*(k+u):m.a,b=bend(a,1,1.5),o=[238,109],e=[238+48*t*tan(b),109+48*t],end=add(e,[(395-e[1])*tan(a),395-e[1]]);
     return panel(53,109,694,48*t,edge,glass)+guideLine(o,[238+286*tan(a),395])+guideLine([238,15],[238,188])+
       guideLine(add(e,[0,-47]),add(e,[0,65]))+ray([238-76*tan(a),33],o,aqua,intro?u:1)+ray(o,e,amber,intro?u:1)+
       ray(e,end,aqua,intro?u:1)+label(615,96,'Air')+label(630,151,t+' cm',amber)+label(633,403,'Air');
   });

 // 2 · Ray construction for an ideal thin element or a paraxial mirror.
 const locationRule=i=>Q(i,'Which image can be projected directly onto a screen?',
   'A real image where rays actually meet','A virtual image reached only by extending rays backward','Only images that look upright',
   'A screen needs actual convergence at its surface. Dashed extensions carry no light.','Trace the directions of travel.');
 const sizeRule=i=>Q(i,'What does negative transverse magnification indicate?',
   'An inverted image','A smaller image in all cases','An image with negative brightness',
   'The sign encodes orientation and the absolute value gives the size factor.','Use signed heights.');
 const orientation=(i,m)=>Q(i,'How does the image compare with the upright object?',m<0?'Inverted':'Upright',m<0?'Upright':'Inverted','No image forms.',
   'Signed magnification is −q/p with positive object distance p and signed image distance q.','Read the sign before taking an absolute value.');
 function optical({intro,k,u,m}){
   const mirror=intro&&m.n===24?k>1:m.mirror;
   const p=intro?({21:[36,24,18,8],22:[36,18,8,18],23:[36,24,18,36],24:[36,18,18,24]})[m.n][k]:m.p;
   const f=intro?12:m.f,h=intro?m.n===23?56:40:8*m.h,q=p*f/(p-f),s=mirror?-1:1;
   const X=400,Y=223,g=7,o=[X-g*p,Y-h],v=[X,Y],a=[X,Y-h],b=[X+s*g*q,Y+h*q/p];
   const element=mirror?
     line([400,76],[400,369],white,6)+curve(32,t=>[400+Math.sign(f)*16*(1-(2*t-1)**2),76+t*293],aqua,6):
     (f>0?`<path d="M400 64Q336 223 400 382 Q464 223 400 64" fill="@pane" stroke="${aqua}" stroke-width="4"/>`:
       `<path d="M359 64Q416 223 359 382H441Q384 223 441 64Z" fill="@pane" stroke="${aqua}" stroke-width="4"/>`);
   const travel=(via,c)=>{
     const end=q>0?b:mix(via,b,-Math.min(.8,96/Math.abs(b[1]-via[1])));
     return ray(o,via,c,intro?u:1)+ray(via,end,c,intro?u:1)+(q<0?line(via,b,c,3,'7 8'):'');
   };
   return line([38,Y],[762,Y],edge,4)+element+mark([X+s*g*f,Y],white)+
     arrow([o[0],Y],o,white,8)+travel(a,aqua)+travel(v,amber)+
     arrow([b[0],Y],b,rose,7)+point(o,white)+
     label(400,43,mirror?(f>0?'Concave mirror':'Convex mirror'):(f>0?'Converging lens':'Diverging lens'))+
     label(400,427,'Object at '+p+' cm',amber);
 }
 function imaging(n,distances,kinds){
   return [[range('distance','Object distance',distances.map(x=>x+' cm')),
     n===23?range('height','Arrow height',['3 cm','5 cm','7 cm']):sel('kind','Optical element',kinds)],
     v=>{
       const p=pick(v,'distance',distances),h=n===23?3+2*(v.height||0):5;
       const mirror=n===22||n===24&&v.kind===1,f=(n===21||n===22)&&v.kind?-12:12,q=p*f/(p-f),M=-q/p;
       const side=(q<0)===Boolean(mirror)?'Right':'Left';
       return lab({p,h,mirror,f,q,n},[['Focal length',f+' cm'],['Image distance',fmt(q)+' cm'],['Image location',side+' · '+(q<0?'virtual':'real')],['Magnification',fmt(M)],['Signed image height',fmt(h*M)+' cm']],
         'Track the pale object and pink image. Dashed lines are backward extensions. The diamond marks the image-side focus.',
         'An ideal thin lens or paraxial mirror gives 1/f = 1/p + 1/q. Here p is positive. Positive q lies on the outgoing side, right of a lens or left of a mirror. Negative q is virtual. Magnification M = −q/p multiplies the upright height. The object is '+h+' cm tall. Results round to four decimals.');}
   ];
 }
 const lens=imaging(21,[18,24,36],['Converging','Diverging']);
 run(21,'Where rays meet','Predict whether a thin lens forms an image that can be projected.',
   Q(2,'An object is beyond the focus of a converging lens. Can the outgoing rays meet on a screen?','Yes','Only if the lens is removed.','No',
     'A positive focal length with p greater than f gives positive q.','Solve for the sign of image distance.'),locationRule(0),
   lens[0],[T('Move the lamp to 24 cm.',{distance:1,kind:0}),T('Move farther to 36 cm.',{distance:2,kind:0}),T('Replace the lens by a diverging lens.',{distance:2,kind:1})],lens[1],
   N('For p = 24 cm and f = 12 cm, find q.',24,'cm','Subtract 1/24 from 1/12 and invert.','Use reciprocal distances.'),
   (i,rev)=>{const a=i+2,f=rev?-3*a:2*a,p=rev?6*a:3*a;
     return story(`A thin lens has f = ${f} cm. A real object is ${p} cm in front.`,
       N('Signed image distance q?',rev?-2*a:6*a,'cm','Rearrange to q = fp/(p − f).','Keep a negative focal length negative.'),locationRule(i),orientation(i,f<0?1:-1));},optical);
 const mirror=imaging(22,[8,18,36],['Concave','Convex']);
 run(22,'The return path','Use the sign of the image distance to locate a mirror image.',
   Q(0,'Where is the virtual image of a real object in a convex mirror?','Behind the mirror','On a screen in front','On the object at every distance',
     'Reflected rays diverge and appear to come from behind the surface.','Extend the rays backward.'),locationRule(2),
   mirror[0],[T('Set a concave mirror and 18 cm.',{distance:1,kind:0}),T('Bring the lamp inside 12 cm.',{distance:0,kind:0}),T('Use a convex mirror instead.',{distance:0,kind:1})],mirror[1],
   N('A concave mirror has f = 12 cm and p = 8 cm. Signed q?',-24,'cm','The reciprocal difference is −1/24.','Inside the focal length, extend rays backward.'),
   (i,rev)=>{const a=i+1,f=rev?6*a:-6*a,p=rev&&i%2?4*a:12*a,real=rev&&i%2===0;
     return story(`An ideal ${rev?'concave':'convex'} mirror has f = ${f} mm, p = ${p} mm. A real object faces it.`,
       N('Signed q?',rev?(real?12*a:-12*a):-4*a,'mm','Invert the difference 1/f − 1/p.','Virtual q is negative.'),
       Q(i,'Where is the image?',real?'In front, on a screen':'Behind the mirror',real?'Behind the mirror':'In front, on a screen','At infinity',
         'A virtual mirror image lies behind the mirror. A real one lies in front.','Read the sign of q.'),orientation(i,real?-1:1));},optical);
 const sizing=imaging(23,[18,24,36]);
 run(23,'A signed arrow','Translate a signed size ratio into orientation and image height.',
   Q(1,'Can an image be inverted and larger than the original?','Yes','No','Only with no object',
     'A magnification below −1 gives both properties.','Separate magnitude and sign.'),sizeRule(0),
   sizing[0],[T('Use a 7 cm arrow at 18 cm.',{distance:0,height:2}),T('Keep its height at 24 cm distance.',{distance:1,height:2}),T('Halve the image scale by moving to 36 cm.',{distance:2,height:2})],sizing[1],
   N('A 4 cm arrow has M = −2. Find its signed image height.',-8,'cm','Multiply the signed scale by the height.','Preserve the minus sign.'),
   (i,rev)=>{const h=i+2,p=6*(i%4+1),M=rev?(i%2?2:.5):-(1+i%3),q=-M*p;
     return story(rev?`A lens gives an upright image ${h*M} cm tall from a ${h} cm upright arrow at p = ${p} cm.`:
       `A ${h} cm upright arrow has p = ${p} cm and signed q = ${q} cm in a lens system.`,
       N('Signed magnification?',M,'ratio','Use image height divided by object height, or −q/p.','Work with signs.'),
       N(rev?'Infer signed q.':'Signed image height?',rev?q:h*M,'cm','Use q = −Mp or multiply the original height by M.','Is the image upright?'),sizeRule(i));},optical);
 const bench=imaging(24,[8,18,24,36],['Lens','Mirror']);
 run(24,'Find the detector','Place a detector on the correct side and check image orientation.',
   Q(3,'Can the same positive q correspond to opposite sides on these benches?','Yes, mirrors send light back.','No, positive always means right.','Only in a vacuum.',
     'Positive follows the actual outgoing direction.','Start at a left-hand object.'),locationRule(3),
   bench[0],[T('Use the lens at 18 cm.',{distance:1,kind:0}),T('Replace it with a concave mirror.',{distance:1,kind:1}),T('Move inside the mirror focus.',{distance:0,kind:1})],bench[1],
   N('A real image is 24 cm from a lens with p = 12 cm. Signed M?',-2,'ratio','Real q is positive. Negate q/p.','Use the object as the denominator.'),
   (i,rev)=>{const a=2+i,p=rev?3*a:4*a,f=rev?2*a:3*a,h=2+i%4,M=rev?-2:-3;
     return story(`A lamp on the left is ${h} cm tall and ${p} cm from a ${rev?'concave mirror':'converging lens'} with f = ${f} cm.`,
       N('Screen distance from the optical element?',-M*p,'cm','Subtract the reciprocal object distance from 1/f and invert.','A positive q indicates a real image.'),
       N('Signed image height?',M*h,'cm','Multiply the object height by −q/p.','Inverted heights are negative.'),
       Q(i,'Where does the detector belong?',rev?'Left':'Right',rev?'Right':'Left','No real image exists.',
         'Mirrors return light to the object side. Lenses transmit it.','Follow the actual rays.'));},optical);

 // 3 · Phase at a fixed instant and time-averaged intensity.
 const wave=(base,amp,cycles,phase,c)=>curve(156,t=>[82+636*t,base-amp*Math.sin(2*pi*(cycles*t-phase))],c,5);
 const waveRule=i=>Q(i,'What describes one wavelength?','The spacing of adjacent crests at one instant','Crests crossing a point each second','Time between crests at a point',
   'Wavelength measures length. Frequency and period describe temporal repetition.','Freeze the pattern before measuring.');
 run(31,'Crests in glass','Compare wavelength and frequency in transparent media.',
   Q(0,'At fixed frequency what happens to wavelength if wave speed drops?','It decreases.','It increases.','It stays constant.',
     'Wave speed equals frequency times wavelength.','Use λ = v/f.'),boundary(1),
   [sel('frequency','Frequency',['400 THz','500 THz','600 THz']),range('index','Second index',['1','1.25','1.5'])],
   [T('Use 500 THz with no index change.',{frequency:1,index:0}),T('Set the index to 1.5.',{frequency:1,index:2}),T('Raise the frequency to 600 THz.',{frequency:2,index:2})],
   v=>{const f=400+100*(v.frequency||0),n=1+.25*(v.index||0),l=300000/f;
     return lab({f,n,l},[['Vacuum wavelength',l+' nm'],['Inside wavelength',two(l/n)+' nm'],['Inside frequency',f+' THz']],
       'Compare crest spacing at equal clock times.','Approximate c as 300,000 nm per picosecond. A terahertz is one cycle per picosecond. For the transmitted wave λ = c/(nf). The normalized sketch omits reflection and changes in field amplitude. Wavelengths round to hundredths.');},
   N('Vacuum wavelength is 600 nm. Find the wavelength at n = 1.5.',400,'nm','Divide by the material index.','Frequency stays fixed.'),
   (i,rev)=>{const l=4*(100+i),n=i%2?1.25:1.5;
     return story(rev?`A transparent material of index ${n} has a wavelength of ${l} nm. The beam exits into vacuum.`:
       `A ${two(l*n)} nm vacuum wave enters a transparent material of index ${n}.`,
       N('Wavelength after crossing?',rev?l*n:l,'nm','The product of wavelength and index is fixed for each frequency.','Use n₁λ₁ = n₂λ₂.'),boundary(i),waveRule(i));},
   ({intro,k,u,m})=>{
     const n=intro?1.5:m.n,l=intro?600:m.l,t=intro?(k+u):0;
     const trace=(left,width,c)=>curve(105,v=>{const x=left+v*width;return [x,222-71*Math.sin(2*pi*((x-400)*(x>400?n:1)/(l*.24)-t))];},c);
     return panel(400,72,363,312,edge,glass)+trace(48,352,aqua)+trace(400,352,amber)+
       label(215,118,'Vacuum',aqua)+label(575,118,'n = '+n,amber)+label(400,425,intro?'Crest spacing':m.f+' THz');
   });
 const lagRule=i=>Q(i,'Start again with both beams in phase. Which extra optical path in one arm leaves them in phase?','One vacuum wavelength','One half wavelength','One quarter wavelength',
   'This new trial starts with zero lag. One vacuum wavelength of optical path adds a full turn, so the beams line up again.','Compare each delay with a full turn from the new starting point.');
 run(32,'An extra path','Convert optical path difference to phase lag modulo one turn.',
   Q(0,'Two waves start together. A half-wavelength delay produces which phase difference?','180°','90°','360°',
     'Half a cycle is half a turn.','A full cycle is 360°.'),lagRule(0),
   [range('extra','Extra optical path',['0 nm','150 nm','300 nm','600 nm','750 nm']),sel('lambda','Vacuum wavelength',['600 nm','450 nm'])],
   [T('Delay a 600 nm wave by 150 nm.',{extra:1,lambda:0}),T('Add a full extra wavelength.',{extra:4,lambda:0}),T('Change wavelength only.',{extra:4,lambda:1})],
   v=>{const d=pick(v,'extra',[0,150,300,600,750]),l=v.lambda?450:600,c=d/l;
     return lab({l,d,c},[['Total lag',two(360*c)+'°'],['Reduced lag',two(360*(c%1))+'°'],['Full cycles passed',Math.floor(c)]],
       'Find two paths giving the same pattern at one frequency.','For initially in-phase beams, lag in turns is optical path difference divided by vacuum wavelength. Drop full cycles to express phase in [0°, 360°). The diagram shows field traces at equal time scale.');},
   N('What lag comes from an extra 150 nm at 600 nm?',90,'°','A quarter of a wavelength means a quarter turn.','Divide extra path by wavelength.'),
   (i,rev)=>{const l=8*(54+i),n=2+i%6+(rev?16:i%2?8:0),path=n*l/8,remaining=l-path%l;
     return story(`At vacuum wavelength ${l} nm the second beam travels ${path} nm of extra optical path. The beams start in phase.`,
       N('Reduced phase lag from 0° up to but excluding 360°?',n%8*45,'°','Divide the extra optical path by wavelength and discard whole turns.','Multiply the fractional turn by 360.'),
       rev?N('How much more optical path does the second beam need now to reach the next full cycle?',remaining,'nm',
         `The next whole multiple of ${l} nm is ${path+remaining} nm. Subtract the current ${path} nm to get ${remaining} nm.`,'Find the next whole turn after the current delay.'):
         N('Total phase lag including full cycles?',n*45,'°',`The full delay is ${path} ÷ ${l} turns. Multiply by 360° to get ${n*45}°.`,'Retain full cycles when asked for the total.'),lagRule(i));},
   ({intro,k,u,m})=>{
     const d=intro?150*(k+u):m.d,l=intro?600:m.l,t=intro?(k+u):0;
     return guideLine([400,71],[400,372])+wave(134,57,1800/l,t,aqua)+wave(299,57,1800/l,t+d/l,amber)+
       label(400,48,'Reference',aqua)+label(400,419,intro?'Delayed wave':'Extra path '+d+' nm  ·  λ '+l+' nm',amber);
   });
 const interferes=i=>Q(i,'Which beams can maintain these steady interference fringes?',
   'Coherent beams with matching polarization','Independent beams with rapidly random relative phase','Orthogonally polarized beams without an analyzer',
   'The time average preserves the interference term for a stable relative phase and matching polarization.','Check whether the fields share a component and phase relation.');
 run(33,'Inside a dark fringe','Distinguish adding coherent electric fields from adding intensities.',
   Q(1,'Do equal frequencies alone guarantee complete cancellation?','No','Yes','Only for stronger beams',
     'The opposite fields need equal amplitudes, matching polarization and a stable half-turn phase offset.','Compare both amplitudes and phase.'),interferes(1),
   [range('delay','Lag',['0°','90°','120°','180°']),sel('strength','Second field amplitude',['1','2','3'])],
   [T('Set opposite phase and equal amplitudes.',{delay:3,strength:0}),T('Double the second amplitude.',{delay:3,strength:1}),T('Restore phase agreement.',{delay:0,strength:1})],
   v=>{const d=pick(v,'delay',[0,90,120,180]),b=1+(v.strength||0),I=1+b*b+2*b*cos(d);
     return lab({d,b},[['First field amplitude',1],['Second amplitude',b],['Combined intensity',two(I)+' relative units']],
       'Inspect the lower sum at opposite phase with equal and unequal amplitudes.','Equal-frequency, matched-polarization coherent fields have normalized intensity A² + B² + 2AB cos δ. The first beam alone has unit intensity. The upper plot shows both fields. The lower plot gives their signed sum.');},
   N('Two unit fields are in phase. Intensity relative to one beam?',4,'factor','The total field amplitude is two. Square it.','Add fields before squaring.'),
   (i,rev)=>{const a=1+i,b=2+i%4,d=rev?(i%2?90:120):(i%2?0:180);
     return story(`Coherent parallel fields have amplitudes ${a} and ${b}, phase difference ${d}°. A unit field alone gives unit intensity.`,
       N('Combined intensity?',Math.round(a*a+b*b+2*a*b*cos(d)),'relative units','Use A² + B² + 2AB cos δ.','Only the cross term contains the cosine.'),
       N('Mean intensity if the relative phase becomes uniformly random?',a*a+b*b,'relative units','The cosine averages to zero.','Retain both single-beam intensities.'),interferes(i));},
   ({intro,k,u,m})=>{
     const b=intro?1:m.b,d=intro?45*(k+u):m.d,t=intro?k+u:0;
     const f=(x,lag)=>Math.sin(2*pi*(3*x-t-lag/360));
     return line([82,117],[718,117],edge,2)+line([82,308],[718,308],edge,2)+
       wave(117,25,3,t,aqua)+curve(124,x=>[82+636*x,117-25*b*f(x,d)],amber,4,'8 8')+
       curve(124,x=>[82+636*x,308-22*(f(x,0)+b*f(x,d))],white)+label(400,215,'Field sum ↓')+
       label(400,433,intro?'Two beams':'Lag '+d+'°',amber);
   });
 const periodic=i=>Q(i,'After a one-fringe shift, why might a cropped detector look unchanged?',
   'Each bright stripe replaced its neighbor.','Nothing traveled through the apparatus.','The wavelength became infinite.',
   'A periodic pattern can repeat while a labeled maximum moves.','Follow the marker on one order.');
 run(34,'Follow one stripe','Predict signed fringe motion when one arm gains optical path.',
   Q(0,'A fixed-order bright fringe keeps what quantity constant?','Its total phase difference','Its detector coordinate','The length of either arm alone',
     'A given bright order has the same integer number of cycles.','Hold the order number fixed.'),periodic(1),
   [range('path','Additional optical path',['0 nm','150 nm','300 nm','600 nm']),sel('spacing','Fringe spacing',['2 mm','3 mm','4 mm'])],
   [T('Add 300 nm at 2 mm spacing.',{path:2,spacing:0}),T('Complete a 600 nm cycle.',{path:3,spacing:0}),T('Double the spacing.',{path:3,spacing:2})],
   v=>{const q=pick(v,'path',[0,150,300,600])/600,s=2+(v.spacing||0);
     return lab({q,s},[['Wavelength','600 nm'],['Added phase',360*q+'°'],['Marked stripe shift',-s*q+' mm']],
       'Track the diamond as the periodic pattern shifts.','In a small-angle model, phase in cycles is x/s + Δ/λ. A fixed bright order keeps this integer. With positive x to the right and spacing s, added path Δ shifts the stripe by −sΔ/λ.');},
   N('For s = 4 mm, what signed shift follows from half a wavelength of extra path?',-2,'mm','Half of one period to the left is negative two.','Preserve the order number.'),
   (i,rev)=>{const s=2+i%4,l=4*(105+i),n=1+i%6;
     return story(`Bright orders satisfy x/s + Δ/λ = integer with positive x rightward. Spacing is ${s} mm and λ = ${l} nm. ${rev?'A fixed bright order shifts '+(s*n/4)+' mm left.':'One arm gains '+(l*n/4)+' nm of optical path.'}`,
       N(rev?'Optical path gained?':'Signed shift of this order?',rev?l*n/4:-s*n/4,rev?'nm':'mm','Hold the integer fixed and solve for the change.','A leftward shift corresponds to positive added path.'),
       N('Magnitude of the phase change in cycles?',n/4,'cycles','Measure displacement in fringe periods.','Use a positive ratio.'),periodic(i));},
   ({intro,k,u,m})=>{
     const q=intro?(k+u)/4:m.q,s=intro?3:m.s,d=55*s,bright=x=>(1+cos(360*((x-400)/d+q)))/2;
     return panel(67,50,666,164,edge,navy)+
       '<defs><linearGradient id="opfringe">'+seq(161).map(j=>`<stop offset="${j/160}" stop-color="${aqua}" stop-opacity="${fmt(bright(82+4*j))}"/>`).join('')+
       '</linearGradient></defs><rect x="82" y="60" width="640" height="143" fill="url(#opfringe)"/>'+
       curve(150,z=>[80+640*z,358-116*bright(80+640*z)],amber)+mark([400-q*d,242],white)+
       label(400,423,intro?'Same bright order':'Spacing '+s+' mm',amber);
   });

 // 4 · Fraunhofer patterns. Angular coordinates on circular pupils use
 // rho = angle / (lambda / D). w is center-to-rim defocus in waves.
 const arcScale=(D,l=500)=>.206265*l/D; // mm, nm → arcseconds
 const profiles=new Map();
 let kernel;
 function pupil(w){
   if(profiles.has(w))return profiles.get(w);
   // Average an azimuthal plane wave for J0. Simpson quadrature in radius
   // integrates the complex pupil before squaring the field magnitude.
   if(!kernel){
     const directions=seq(28).map(i=>Math.cos((i+.5)*pi/28));
     kernel=seq(321).map(j=>seq(49).map(k=>{
       const r=k/48,z=pi*j/40*r;
       const J=directions.reduce((sum,c)=>sum+Math.cos(z*c),0)/28;
       return 2*r*(k===48?1:k%2?4:2)*J/144;
     }));
   }
   const terms=seq(49).map(k=>[cos(360*w*(k/48)**2),sin(360*w*(k/48)**2)]);
   const P=kernel.map(row=>{
     let x=0,y=0;
     for(let k=0;k<49;k++){x+=row[k]*terms[k][0];y+=row[k]*terms[k][1];}
     return x*x+y*y;
   });
   profiles.set(w,P);
   return P;
 }
 const readPSF=(P,r)=>{
   const i=Math.abs(r)*40,j=Math.floor(i);
   return j>=320?0:lerp(P[j],P[j+1],i-j);
 };
 function binary(D,d,w,zoom=1,l=500){
   const scale=arcScale(D,l),P=pupil(w),one=x=>readPSF(P,x/scale);
   const I=x=>d===0?one(x):one(x-d/2)+one(x+d/2);
   const center=I(0),peak=Math.max(...seq(101).map(i=>I(d*i/100)));
   let j=1;
   while(j<320&&P[j]>P[0]/2)j++;
   // Interpolate the central half-height crossing cubically. Straight-line
   // interpolation can cross the 1.415″ rounding boundary at 75 mm.
   const intensity=t=>-t*(t-1)*(t-2)*P[j-2]/6+(t+1)*(t-1)*(t-2)*P[j-1]/2-
     (t+1)*t*(t-2)*P[j]/2+(t+1)*t*(t-1)*P[j+1]/6;
   let lo=0,hi=1;
   for(let step=0;step<20;step++){
     const mid=(lo+hi)/2;
     if(intensity(mid)>P[0]/2)lo=mid;
     else hi=mid;
   }
   const width=scale*(j-1+(lo+hi)/2)/20;
   return {D,l,d,w,zoom,scale,center,peak,dip:1-center/peak,limit:1.22*scale,width,I,P};
 }
 const diameters=[75,100,150],separations=[.7,1.2,1.8],defocus=[0,.25,.5];
 const iris=()=>range('diameter','Clear aperture',['75 mm','100 mm','150 mm']);
 const gap=()=>sel('gap','Pair separation',['0.7″','1.2″','1.8″']);
 const focus=()=>range('focus','Defocus at pupil edge',['0 waves','0.25 waves','0.5 waves']);
 const zoom=()=>sel('zoom','Display scale',['1×','1.5×','2×']);
 const pairData=v=>binary(pick(v,'diameter',diameters),pick(v,'gap',separations),pick(v,'focus',defocus),1+(v.zoom||0)/2);
 function detector(n,{intro,k,u,m}){
   let a=m;
   if(intro){
     const D=n===44?75+75*(k===0?0:k===1?u:1):100;
     const w=n===44&&k>=2?Math.round((k===2?u:1-u)*24)/48:n===64&&k>1?Math.round((k===2?u:1-u)*12)/48:0;
     const d=n===42||n===44?1.2:0;
     a=binary(D,d,w,n===42?1+.25*(k+u):1);
   }
   const {D,l,d,w,zoom,scale,I,P,peak}=a,g=71*zoom,r=8*scale*g,id='opps'+n;
   // Additive spots share a common peak scale. The linear intensity trace sums
   // the two incoherent irradiances before normalization to their maximum.
   const stops=seq(161).map(j=>`<stop offset="${j/160}" stop-color="${white}" stop-opacity="${fmt(Math.min(1,P[j*2]/peak)**(d?1:.52))}"/>`).join('');
   const spot=x=>`<circle cx="${fmt(x)}" cy="151" r="${fmt(r)}" fill="url(#${id})" style="mix-blend-mode:plus-lighter"/>`;
   const xy=x=>[400+g*x,378-101*I(x)/peak],t=intro?(k+u)/4:.5;
   const stripe=curve(250,z=>xy((z-.5)*660/g));
   const markX=n===42?-d/2+a.limit:n===62||n===64?a.width/2:d/2;
   const glyph=`<defs><radialGradient id="${id}">${stops}</radialGradient><clipPath id="${id}box"><rect x="58" y="56" width="684" height="188" rx="14"/></clipPath></defs>`+
     panel(58,56,684,188,edge,'#02091a')+`<g clip-path="url(#${id}box)" style="isolation:isolate">${spot(400-g*d/2)}${d?spot(400+g*d/2):''}</g>`;
   const scan=intro?point(xy((t-.5)*592/g),white):'';
   const marks=n===64&&a.measured?
     line([400-a.measured*g/2,327.5],[400+a.measured*g/2,327.5],amber,6)+mark([400-a.measured*g/2,327.5])+mark([400+a.measured*g/2,327.5]):
     mark(xy(markX))+(n===42?'':mark(xy(-markX)));
   return glyph+line([72,378],[728,378],edge,3)+line([72,327.5],[728,327.5],edge,2,'5 7')+
     stripe+marks+scan+label(212,40,Math.round(D)+' mm')+label(566,40,n===42||n===44?'Pair '+d+'″':l+' nm',amber)+
     line([68,417],[68+g,417],white,5)+label(99+g,427,'1″')+
     label(543,428,n===42?'View '+two(zoom)+'×':n===64&&!intro?a.measured+'″  ±  '+a.band+'″':'Defocus '+two(w)+' λ',amber);
 }
 const widthRule=i=>Q(i,'What changes the angular width of a diffraction pattern at fixed wavelength?',
   'The clear aperture size','Only the final display size','Printing the detector labels larger',
   'The angular scale is proportional to wavelength divided by aperture size.','Separate the instrument from the display.');
 const sinc=x=>Math.abs(x)<1e-10?1:Math.sin(pi*x)/(pi*x);
 run(41,'One narrow opening','Distinguish a single-slit minimum from the width of its central band.',
   Q(1,'Double a single slit width at fixed wavelength. What happens to the sine of the first dark angle?','It halves.','It doubles.','It stays fixed.',
     'The first minimum satisfies a sin θ = λ.','Keep the wavelength fixed.'),widthRule(0),
   [range('slit','Slit width',['10 μm','20 μm','40 μm']),sel('color','Wavelength',['500 nm','600 nm'])],
   [T('Set a 20 μm slit.',{slit:1,color:0}),T('Double its width.',{slit:2,color:0}),T('Switch to the longer wavelength.',{slit:2,color:1})],
   v=>{const a=10*2**(v.slit||0),l=v.color?600:500,r=l/1000/a;
     return lab({a,l,r},[['First dark sine',r],['First dark angle',two(deg(Math.asin(r)))+'°'],['Full central width',two(2*deg(Math.asin(r)))+'°']],
       'Compare the bright band between both diamonds.','For a uniform single slit at normal incidence in the far field, the first minimum is at sin θ = λ/a. The graph uses sin θ horizontally and normalized intensity vertically. Both sides contribute to the full central width. Angles round to hundredths.');},
   N('For λ = 0.5 μm and slit width 20 μm, first dark sine?',.025,'ratio','Divide wavelength by slit width.','Use the same length units.'),
   (i,rev)=>{const a=10+i,l=i%2?.6:.5;
     return story(`A slit of width ${a} μm receives ${l} μm light at normal incidence. ${rev?'The width then doubles.':''}`,
       N('Final first-minimum sine to four decimals?',fmt(l/(a*(rev?2:1))),'ratio','Divide wavelength by the final opening.','An opening measured in micrometers needs wavelength in micrometers.'),
       N('Final spacing between the two first minima on a sine axis, to four decimals?',fmt((rev?1:2)*l/a),'ratio','The dark positions have equal magnitude and opposite signs.','Keep full precision until rounding.'),widthRule(i));},
   ({intro,k,u,m})=>{
     const a=intro?10+7.5*(k+u):m.a,r=intro?.5/a:m.r;
     return panel(78,67,322-a,25,edge,'@metal')+panel(400+a,67,322-a,25,edge,'@metal')+
       seq(6).map(i=>sweep([400,76],24+20*i,49,131,edge)).join('')+
       line([79,364],[721,364],edge,4)+curve(370,t=>[80+640*t,364-160*sinc((t-.5)*.16/r)**2])+
       mark([400-r*4000,364])+mark([400+r*4000,364])+label(400,424,intro?'First minima':a+' μm   ·   '+m.l+' nm');
   });
 const rayleigh=i=>Q(i,'Can enlarging a recorded image restore missing optical detail?',
   'No, it spreads the same recorded information.','Yes, it narrows the optical point response.','Yes, if the two stars are equally bright.',
   'A display resize changes apparent spacing and blur together. Optical resolution was set upstream.','Compare the image to its angular scale bar.');
 run(42,'The double star','Distinguish an in-focus Rayleigh limit from display magnification.',
   Q(1,'What happens to ideal angular resolution when a circular aperture grows?','Closer stars can meet the criterion.','Every point spreads farther.','Only the screen becomes brighter.',
     'The first diffraction minimum moves inward.','Compare the wavelength to the opening.'),rayleigh(1),
   [iris(),gap(),zoom()],
   [T('Set a 1.2″ pair through 75 mm.',{diameter:0,gap:1,zoom:0}),T('Double the displayed size.',{diameter:0,gap:1,zoom:2}),T('Double the physical aperture.',{diameter:2,gap:1,zoom:2})],
   v=>{const a=pairData(v);return lab(a,[['Ideal limit',fmt(a.limit)+'″'],['Pair spacing',a.d+'″'],['Passes Rayleigh',a.d>=a.limit?'Yes':'No'],['Central dip',tenth(100*a.dip)+'%']],
     'Change only the display scale. The diamond marks the first minimum of the left star.','Use two equal incoherent points at 500 nm and a clear circular pupil at best focus. The Rayleigh separation is approximately 1.22 λ/D radians. In arcseconds use 0.206265 × 1.22 × λ in nm divided by D in mm. This is a conventional criterion. The graph adds intensities and scales the peak to one.');},
   N('If a circular pupil has a 2″ Rayleigh limit, what is the limit at twice the diameter?',1,'arcsec','Double the diameter to halve the angle.','Hold wavelength fixed.'),
   (i,rev)=>{const D=50+i,l=i%2?600:500,b=rev?2:1;
     return story(`A clear circular pupil has D = ${D} mm at wavelength ${l} nm. Use 1.22 λ/D radians. ${rev?'Double both the aperture and screen magnification.':'Only double the screen magnification.'}`,
       N('New Rayleigh separation in microradians, nearest hundredth?',two(1.22*l/(D*b)),'μrad','One nm per mm equals one microradian. Only physical diameter enters.','Check which size changes.'),rayleigh(i),widthRule(i));},
   data=>detector(42,data));
 const orders=i=>Q(i,'Why is the number of propagating orders limited?',
   'The required sine cannot exceed one in magnitude.','All negative orders are forbidden.','The central order consumes all the light.',
   'At normal incidence, mλ/d must lie between −1 and +1.','Check whether the angle is real.');
 run(43,'The order fan','Use a grating equation and reject orders outside the propagating range.',
   Q(0,'At normal incidence, a smaller pitch moves an allowed first order in which direction?','Farther from the normal','Closer to the normal','Toward zero wavelength',
     'The first-order sine grows inversely with pitch.','Hold wavelength fixed.'),orders(1),
   [range('pitch','Pitch',['0.8 μm','1.4 μm','2.2 μm']),sel('order','Requested order',['1','2','3'])],
   [T('Request the third order at 1.4 μm.',{pitch:1,order:2}),T('Increase pitch to 2.2 μm.',{pitch:2,order:2}),T('Compare its first order.',{pitch:2,order:0})],
   v=>{const d=pick(v,'pitch',[.8,1.4,2.2]),j=1+(v.order||0),r=j*.5/d;
     return lab({d,j},[['Wavelength','0.5 μm'],['Required sine',fmt(r)],['Angle to normal',r>1?'No real order':two(deg(Math.asin(r)))+'°'],['Largest positive order',Math.floor(d/.5)]],
       'Inspect the highlighted positive order when it exists.','For a normally illuminated ideal grating of pitch d, maxima satisfy d sin θ = mλ with signed integer order m. The fan maps possible directions and ignores efficiency and missing orders due to slit width. Values of sine round to four decimals and angles to hundredths.');},
   N('At pitch 1.4 μm and λ = 0.5 μm, largest positive order?',2,'order','The third order requires a sine greater than one.','Use the integer part of d/λ.'),
   (i,rev)=>{const d=1.2+i*.1,l=rev?.55:.5,j=2+i%4;
     return story(`A normally illuminated grating has pitch ${two(d)} μm at λ = ${l} μm. Examine order ${j}. Include grazing directions.`,
       N('Required sine to four decimals?',fmt(j*l/two(d)),'ratio','Multiply order by wavelength and divide by pitch.','Compute the ratio even if impossible.'),
       N(rev?'Number of directions including zero and both sides?':'Largest nonnegative allowed order?',rev?2*Math.floor(two(d)/l+1e-9)+1:Math.floor(two(d)/l+1e-9),'orders','Use the greatest integer no larger than d/λ. For a count add the opposite side and zero.','Treat grazing as allowed here.'),orders(i));},
   ({intro,k,u,m})=>{
     const d=intro?.8+.35*(k+u):m.d,j=intro?1:m.j,o=[400,325],N=Math.floor(2*d);
     return seq(35).map(i=>panel(400+(i-17)*d*9-3,325,6,26,edge,'@metal',1)).join('')+
       seq(2*N+1).map(i=>{const s=(i-N)*.5/d;return ray(o,[400+267*s,325-267*Math.sqrt(1-s*s)],i-N===j?amber:aqua,intro?u:1);}).join('')+
       label(400,416,intro?'Normal incidence':'Pitch '+d+' μm  ·  order '+j);
   });
 run(44,'Above the ridge','Separate a physical aperture change, a focus error and a display enlargement.',
   Q(4,'Two star images overlap. Can a focus adjustment alone always separate them?','No, the clear aperture still limits detail.','Yes, even at zero separation.','Only if the display is doubled.',
     'Diffraction also broadens an in-focus point.','Compare the pair with an ideal in-focus model.'),rayleigh(2),
   [iris(),focus(),gap(),zoom()],
   [T('Set a 1.2″ pair, 75 mm and best focus.',{diameter:0,focus:0,gap:1,zoom:0}),T('Open to 150 mm.',{diameter:2,focus:0,gap:1,zoom:0}),
     T('Add half a wave of defocus.',{diameter:2,focus:2,gap:1,zoom:0}),T('Enlarge only the display.',{diameter:2,focus:2,gap:1,zoom:2})],
   v=>{const a=pairData(v);return lab(a,[['Ideal Rayleigh limit',fmt(a.limit)+'″'],['Passes ideal criterion',a.d>=a.limit?'Yes':'No'],['Peak vs one focused star',fmt(a.peak)],['Observed central dip',tenth(100*a.dip)+'%'],['Meets 20% dip rule',a.dip>=.2?'Yes':'No']],
     'Drag across the star image to set aperture or use the controls. The diamonds mark the star directions. Compare the middle with the shoulders.',
     'Equal incoherent stars, 500 nm, clear circular pupil. Defocus adds phase proportional to radius squared. The spot view uses additive light where supported. The trace adds intensities on a linear scale and normalizes its peak. Dip = 1 − center/peak. Our 20% dip rule is a separate instrument test. Defocus dims the peak. Rings can occasionally deepen a dip, so this test alone cannot choose best focus. The 1.22 λ/D Rayleigh estimate assumes best focus. No noise or atmosphere.');},
   N('The center reads 70 and the peak reads 100. Central dip in percent?',30,'%','One minus 0.7 gives 0.3.','Use the peak as denominator.'),
   (i,rev)=>{const p=10*(i+10),c=(10-i%4)*(i+10),d=[.7,1.1,1.6,1.8][i%4],limit=rev?1.6:1;
     return story(`A ${d}″ binary is tested with a nominal best-focus Rayleigh limit of ${limit}″. The ${rev?'defocused':'recorded'} profile reads ${p} at its peak and ${c} midway. Require a dip of at least 20%.`,
       N('Measured dip in percent?',Math.round(100*(p-c)/p),'%','Divide peak minus center by peak and convert to percent.','Use the measured profile.'),
       yes(i,'Does the separation reach the nominal Rayleigh limit?',d>=limit,'Compare angular spacing directly with the ideal threshold.','Use the nominal limit independently of the profile.'),
       yes(i+1,'Does this profile pass the stated dip test?',5*(p-c)>=p,'The dip requirement includes equality.','Do not substitute the Rayleigh limit for this measurement.'));},
   data=>detector(44,data),({x,y})=>y>=.13&&y<=.54?stepDrag('diameter',3,x):null);

 // 5 · Polarization is observed in a plane transverse to propagation.
 const axisRule=i=>Q(i,'Why do angles differing by 180° represent the same linear polarization axis?',
   'The field oscillates along the entire line.','A half-turn cancels all energy.','The beam turns around.',
   'A field vector reverses every half cycle while its oscillation axis stays fixed.','Separate an axis from a directed arrow.');
 const transmission=(a,b)=>cos(a-b)**2;
 function wheel(a,x,y,r,c,solid=false){
   const p=t=>[x+t*r*cos(a),y-t*r*sin(a)];
   return circle([x,y],r,edge,navy,5)+circle([x,y],r-10,c,'none',2)+
     seq(24).map(i=>line([x+(r-19)*cos(15*i),y-(r-19)*sin(15*i)],[x+(r-11)*cos(15*i),y-(r-11)*sin(15*i)],edge,3)).join('')+
     line(p(-.9),p(.9),c,5,solid?'none':'9 8')+mark(p(.92),c);
 }
 function polar(n,{intro,k,u,m}){
   const hidden=n===54,a=intro?n===51?45*(k+u):30:m.a,b=intro?45*(k+u):m.b;
   const T=transmission(a,b),p=[233,219];
   if(n===51){
     const X=cos(a),Y=sin(a),h=120*(intro?cos(360*u):1),e=[233+h*X,219-h*Y],s=intro?1:m.s;
     return wheel(a,...p,155,aqua)+arrow(p,e,white,8)+point(p)+
       line([496,219],[734,219],edge)+line([615,100],[615,338],edge)+
       arrow([615,219],[615+h*X*s/2,219],aqua,7)+arrow([615,219],[615,219-h*Y*s/2],amber,7)+
       label(230,424,intro?'Field axis':a+'°',aqua)+label(615,424,intro?'Components':'Peak '+s,amber);
   }
   const source=hidden?circle(p,147,edge,glass)+label(233,260,'?',white,105):wheel(a,...p,147,aqua,true);
   const watt=intro||hidden?100:m.power;
   return source+wheel(b,580,219,147,amber)+line([410,313],[410,313-183*T*watt/100],white,15)+
     point([410,313-183*T*watt/100],white)+label(226,424,hidden?'Unknown '+(intro?'':m.name):a+'°  ·  '+watt+' mW',aqua)+
     label(572,424,'Filter '+tenth(b)+'°',amber)+label(403,48,intro?'Signal':two(T*watt)+'% of full scale');
 }
 run(51,'The field direction','Describe a linear polarization state by its transverse axis and components.',
   Q(0,'A linearly polarized field changes sign. Does its polarization axis change?','No','Yes, it turns 90°.','It becomes circular.',
     'A sign reversal keeps the line fixed.','Inspect the full oscillation.'),axisRule(2),
   [range('axis','Axis from horizontal',['0°','30°','45°','90°','180°']),sel('peak','Peak field',['1','2'])],
   [T('Set a horizontal field with peak two.',{axis:0,peak:1}),T('Reverse it by half a turn.',{axis:4,peak:1}),T('Rotate to 45°.',{axis:2,peak:1})],
   v=>{const a=pick(v,'axis',[0,30,45,90,180]),s=v.peak?2:1;
     return lab({a,s},[['Horizontal component',fmt(s*cos(a))],['Vertical component',fmt(s*sin(a))],['Axis modulo 180°',a%180+'°']],
       'Compare the components at one positive peak with the entire oscillation axis.','View the beam end on. Field components at a chosen peak are E cos θ and E sin θ in common arbitrary units. A line and its reverse represent the same linear axis. Components round to four decimals.');},
   N('Give the axis of a 210° line between 0° inclusive and 180° exclusive.',30,'°','Remove a half-turn.','Use modulo 180°.'),
   (i,rev)=>{const x=190+i,a=x+(rev?90:0);
     return story(`A linear polarization axis is specified as ${x}°. ${rev?'Rotate that axis by a further 90°.':''}`,
       N('Final axis between 0° inclusive and 180° exclusive?',a%180,'°','Remove whole half-turns after applying any rotation.','Axis angles repeat after a half-turn.'),axisRule(i));},
   data=>polar(51,data));
 const malus=i=>Q(i,'Why does the cosine appear squared for transmitted intensity?',
   'The filter projects a field and intensity scales as field squared.','The beam passes through two filters by definition.','Negative intensity cancels positive intensity.',
   'The transmitted electric field has amplitude E cos θ. Compare its squared amplitude with the original.','Distinguish amplitude from intensity.');
 run(52,'Turn the analyzer','Apply Malus’s law to an already linearly polarized beam.',
   Q(0,'Which ideal analyzer passes all of a linearly polarized input?','A parallel axis','A perpendicular axis','Every orientation',
     'A parallel field projects fully onto the passing axis.','Compare the component along the axis.'),malus(1),
   [range('filter','Analyzer axis',['0°','30°','60°','90°','120°']),sel('power','Input power',['100 mW','50 mW'])],
   [T('Align with the 30° source.',{filter:1,power:0}),T('Rotate to 90°.',{filter:3,power:0}),T('Cross the source at 120°.',{filter:4,power:0})],
   v=>{const b=pick(v,'filter',[0,30,60,90,120]),power=v.power?50:100,r=transmission(30,b);
     return lab({a:30,b,power},[['Source axis','30°'],['Transmission',two(100*r)+'%'],['Output power',two(power*r)+' mW']],
       'Set parallel and perpendicular axes first. The meter has 100 mW full scale.','The ideal analyzer transmits the field component along its axis. For a linearly polarized beam and fixed collection area, the transmitted fraction is cos² of the angle difference.');},
   N('With 80 mW of polarized input at 60° to the analyzer, what passes?',20,'mW','Cosine is one half. The transmitted fraction is one quarter.','Square the projection.'),
   (i,rev)=>{const P=16*(i+1),d=[30,45,60][i%3],s=rev?(i%2?45:60):0;
     return story(`A ${P} mW horizontally polarized beam enters a perfect analyzer at ${d}°. ${rev?'A second analyzer is rotated a further '+s+'° from the first.':''}`,
       N('Final power?',Math.round(P*transmission(0,d)*transmission(0,s)),'mW','Multiply successive power fractions using the axis difference at each stage.','The first filter sets the next input direction.'),malus(i));},
   data=>polar(52,data));
 const delayRule=i=>Q(i,'What gives the two components a phase difference?',
   'Different refractive indices along the plate’s two polarization axes.','Different input frequencies are required.','The axes must absorb different powers.',
   'For a retarder the components accumulate different optical path lengths through the same thickness.','Consider phase velocities.');
 const polShape=(turns,a)=>!a||turns%0.5===0?'Linear':a===45?'Circular':'Elliptical, noncircular';
 run(53,'Through the crystal','Connect differential delay to the electric-field trajectory after an ideal wave plate.',
   Q(1,'Does a quarter-wave delay always produce circular polarization?','No, the two component amplitudes must also match.','Yes, for every input.','Only when one component vanishes.',
     'Two equal nonzero components in quadrature trace a circle.','Compare components for light parallel to an axis.'),delayRule(1),
   [range('plate','Plate thickness',['25 μm','50 μm','100 μm']),sel('entry','Input to fast axis',['45°','30°','0°'])],
   [T('Double thickness at 45°.',{plate:1,entry:0}),T('Return to 25 μm with 30° input.',{plate:0,entry:1}),T('Align with the fast axis.',{plate:0,entry:2})],
   v=>{const a=pick(v,'entry',[45,30,0]),d=25*2**(v.plate||0),z=d/100;
     return lab({a,d,z},[['Index difference','0.005'],['Optical path difference',d*.005+' μm'],['Phase delay',360*z+'°'],['Output',polShape(z,a)]],
       'Track the electric-field tip through a cycle.','At normal incidence use λ = 0.5 μm. Relative delay in cycles is Δn times plate thickness divided by vacuum wavelength. Linear input has amplitudes cos θ and sin θ. A quarter cycle makes a circle only for equal nonzero amplitudes. A half or whole cycle restores a line.');},
   N('What lag in degrees is one quarter of a cycle?',90,'°','Divide one turn by four.','Use a full 360° turn.'),
   (i,rev)=>{const j=i%3+1,a=rev?(i%2?30:0):45,d=100*i+25*j,z=j/4,key=polShape(z,a);
     return story(`At λ = 0.5 μm the plate has Δn = 0.005 and thickness ${d} μm. Linear input is ${a}° to the fast axis.`,
       N('Phase delay reduced to [0°, 360°)?',360*z,'°','Calculate Δnd/λ, remove full cycles and convert to degrees.','Use consistent lengths.'),
       Q(i,'Output trajectory?',key,...['Linear','Circular','Elliptical, noncircular'].filter(x=>x!==key),
         'With half-cycle delay or only one component the trace is linear. Quarter-cycle offsets require equal amplitudes for a circle.','Check both amplitude and phase.'),delayRule(i));},
   ({intro,k,u,m})=>{
     const a=intro?45:m.a,z=intro?[0,.5,.25,.25][k]:m.z,t=intro?u:.11;
     const x=f=>cos(a)*cos(360*f),y=f=>sin(a)*cos(360*(f-z)),p=f=>[566+137*x(f),213-137*y(f)];
     return panel(68,68,300,280,edge,glass)+wavePlateTrace(x,141,aqua)+wavePlateTrace(y,275,amber)+
       line([409,213],[722,213],edge)+line([566,55],[566,372],edge)+curve(128,p,white,5)+
       arrow([566,213],p(t),amber)+point(p(t))+
       label(217,419,intro?'Components':m.d+' μm',aqua)+label(565,419,intro?'Field tip':'Input '+a+'°',amber);
   });
 const wavePlateTrace=(f,y,c)=>line([91,y],[349,y],edge)+curve(100,t=>[91+t*258,y-59*f(2*t)],c);
 run(54,'Recover the source','Disambiguate a hidden linear axis with analyzer readings at independent angles.',
   Q(3,'Does a single analyzer fraction always determine a linear axis uniquely?','No','Yes','Only when input power is unknown',
     'Two axes reflected across the analyzer can give identical intensity.','Cosine squared is even.'),malus(2),
   [sel('source','Test source',['A','B','C','D']),range('filter','Analyzer',['0°','45°','90°'])],
   [T('Inspect source B horizontally.',{source:1,filter:0}),T('Check source C through that filter.',{source:2,filter:0}),T('Turn to 45° on source C.',{source:2,filter:1}),T('Compare source B through 45°.',{source:1,filter:1})],
   v=>{const j=v.source||0,a=[30,60,120,150][j],b=45*(v.filter||0),name='ABCD'[j];
     return lab({a,b,name},[['Source',name],['Input','100 mW'],['Analyzer',b+'°'],['Measured',two(100*transmission(a,b))+' mW']],
       'Find two sources that match horizontally. Pin one and compare through 45°.','Each hidden axis is one of 30°, 60°, 120° and 150°. The transmitted fraction is cos² of the angle difference. At 0° equal fractions can hide mirror-related directions. At 45° the two alternatives split. Power rounds to hundredths.');},
   N('Choose between 45° and 135°. An analyzer at 45° passes all the power. Which source axis fits?',45,'°','Full transmission means parallel axes.','Evaluate both differences.'),
   (i,rev)=>{const p=4*(i+3),b=i%2?30:60,a=i%4<2?b:180-b,H=Math.round(p*transmission(a,0)),D=two(p*transmission(a,45));
     return story(`A linear beam has axis ${b}° or ${180-b}°. Horizontal output is ${H} mW. ${rev?'Vertical output is '+(p-H)+' mW.':'Total input is '+p+' mW.'} Output at 45° is ${D} mW to the nearest hundredth.`,
       N('Which axis fits both the horizontal and diagonal readings?',a,'°','Compare diagonal output with half of the total. The direction nearer 45° gives the stronger signal.','Horizontal and vertical outputs sum to the input.'),
       N(rev?'Input power?':'Predicted vertical output?',rev?p:p-H,'mW','Perpendicular ideal analyzer readings partition the total power when measured separately.','Add complementary readings or subtract one from the total.'),axisRule(i));},
   data=>polar(54,data));

 // 6 · Instrument checks. All scan records are synthetic.
 const stopRule=i=>Q(i,'What competes with the benefit of rejecting marginal rays?',
   'A smaller opening spreads light more by diffraction.','A smaller opening makes every point exact.','The focal length of every lens becomes zero.',
   'Blocking outer rays can reduce geometric blur but also reduces light and increases diffraction.','Compare geometric and wave models.');
 run(61,'The marginal rays','Predict the change in geometric focus across zones of a lens.',
   Q(2,'Do outer rays always meet a spherical lens’s paraxial focus?','No','Yes','Only when the detector is large',
     'Spherical aberration can move the crossing with ray height.','Compare central and marginal zones.'),stopRule(0),
   [range('stop','Admitted radius',['Half','Three quarters','Full']),sel('lens','Full-radius focus shift',['0 mm','6 mm','12 mm'])],
   [T('Admit the full radius at 12 mm shift.',{stop:2,lens:2}),T('Admit half the radius.',{stop:0,lens:2}),T('Compare an ideal ray model.',{stop:0,lens:0})],
   v=>{const r=.5+.25*(v.stop||0),b=6*(v.lens||0),shift=b*r*r;
     return lab({r,b},[['Paraxial focus','100 mm'],['Outer admitted focus',100-shift+' mm'],['Axial difference',shift+' mm'],['Open area',100*r*r+'%']],
       'Follow the outer highlighted ray to its crossing. Compare the remaining light-collecting area.',
       'This illustrative undercorrected lens uses f(r) = 100 − br² mm with r the fractional height in the full pupil. The stop clips large r. This is a geometric model only. A real measurement also includes diffraction.');},
   N('At full-radius shift 12 mm, find the shift at half radius.',3,'mm','Half squared gives one quarter.','Use the square of radius fraction.'),
   (i,rev)=>{const b=4*(i+1),f=1000+10*i;
     return story(`Ray crossings obey f(r) = ${f} − br² mm. Fraction r runs from zero to one. ${rev?'The crossing at half radius is '+(f-b/4)+' mm.':'The full-radius shift b is '+b+' mm.'}`,
       N(rev?'Infer b.':'Crossing distance at half radius?',rev?b:f-b/4,'mm','The half-radius shift is one quarter of b.','Find the change from the paraxial focus.'),stopRule(i));},
   ({intro,k,u,m})=>{
     const r=intro?1-.5*(k+u)/4:m.r,b=intro?12:m.b;
     const trace=(z,c)=>{
       const y=213+140*z,x=237+4*(100-b*z*z),end=[752,213+(213-y)*(752-x)/(x-237)];
       return ray([51,y],[237,y],c)+line([237,y],end,c,3)+(c===amber?point([x,213],amber):'');
     };
     return line([45,213],[758,213],edge,2,'6 7')+
       '<path d="M237 48 Q168 213 237 378 Q305 213 237 48Z" fill="@pane" stroke="'+aqua+'" stroke-width="3"/>'+
       panel(168,47,21,166-r*140,white,'@metal')+panel(168,213+r*140,21,166-r*140,white,'@metal')+
       seq(6).map(j=>trace((j<3?-1:1)*r*(1+j%3)/3,j%3===2?amber:aqua)).join('')+
       guideLine([637,86],[637,329])+label(400,426,intro?'Outer rays':'Radius '+100*r+'%  ·  b = '+b+' mm',amber);
   });
 const widthCheck=i=>Q(i,'What does full width at half maximum measure?',
   'Distance between the two half-peak crossings','Distance from the center to the first dark ring','The total power collected',
   'Find the two positions where the central peak falls to half its own maximum. The first dark point is farther out.','Look for two crossings, one on each side.');
 run(62,'One star on the sensor','Measure the full width at half maximum of a point response and compare its peak.',
   Q(2,'Does an ideal telescope make a point source occupy exactly one mathematical point?','No','Yes','Only with a large display',
     'A finite pupil produces a diffraction pattern.','Check the extent of a central lobe.'),widthCheck(1),
   [iris(),focus()],
   [T('Try a focused 150 mm pupil.',{diameter:2,focus:0}),T('Defocus by half a wave.',{diameter:2,focus:2}),T('Halve the aperture at the same wave error.',{diameter:0,focus:2})],
   v=>{const a=binary(pick(v,'diameter',diameters),0,pick(v,'focus',defocus));
     return lab(a,[['Peak vs best focus',fmt(a.peak)],['Full half-peak width',fmt(a.width)+'″'],['Ideal first dark radius',fmt(a.limit)+'″']],
       'Read the two diamonds at half height. Compare peak loss and width separately.',
       'A monochromatic point at 500 nm illuminates a clear circular aperture. The profile comes from summing complex wave contributions with quadratic defocus. We normalize the scan to its own maximum and brighten faint rings in the spot view. The ideal full half-peak width is about 1.029 λ/D radians. Readings round to four decimals.');},
   N('Half-height crossings at −0.6″ and 0.6″ give what full width?',1.2,'arcsec','Subtract the left position from the right.','Use both sides.'),
   (i,rev)=>{const w=i+10,x=rev?5:0;
     return story(`A star peaks at ${x} pixels. The nearest half-height crossings lie at ${x-w} and ${x+w} pixels. ${rev?'Each pixel spans 0.02 arcsecond.':''}`,
       N(rev?'Full width in arcseconds?':'Full width in pixels?',rev?two(2*w*.02):2*w,rev?'arcsec':'pixels','Subtract the two crossing coordinates and convert pixel units if requested.','The absolute peak position cancels.'),widthCheck(i));},
   data=>detector(62,data));
 function mtf(r){return r>=1?0:2*(Math.acos(r)-r*Math.sqrt(1-r*r))/pi;}
 const contrastRule=i=>Q(i,'A stripe frequency lies beyond the optical cutoff. Can display enlargement restore its contrast?',
   'No, the ideal image has no such modulation.','Yes, each display pixel adds measured detail.','Only if the original mean brightness is known.',
   'A zero response erases this sinusoidal component. The mean alone cannot give its contrast.','Check what the optics delivered to the detector.');
 function bars(y,cycles,C){
   const s=seq(193).map(i=>`<stop offset="${i/192}" stop-color="${white}" stop-opacity="${fmt(.5+.5*C*cos(360*cycles*i/192))}"/>`).join('');
   return panel(61,y-4,678,114,edge,navy,4)+`<defs><linearGradient id="opfr${y}">${s}</linearGradient></defs><rect x="64" y="${y}" width="672" height="106" fill="url(#opfr${y})"/>`;
 }
 run(63,'A disappearing pattern','Use contrast transfer and a spatial frequency cutoff to interpret fine stripes.',
   Q(1,'Which pattern tends to lose more contrast through the same ideal circular pupil?','Finer stripes','Broader stripes','They always lose equal contrast.',
     'The response decreases with angular spatial frequency.','Compare the feature size to the optical blur.'),contrastRule(1),
   [iris(),range('cycles','Cycles across 10″',['2','5','8','10','12'])],
   [T('Show eight cycles at 75 mm.',{diameter:0,cycles:2}),T('Double the aperture.',{diameter:2,cycles:2}),T('Increase to twelve cycles.',{diameter:2,cycles:4})],
   v=>{const D=pick(v,'diameter',diameters),c=pick(v,'cycles',[2,5,8,10,12]),cut=1/arcScale(D),r=c/10/cut;
     return lab({D,c,r},[['Frequency',c/10+' cycles/arcsec'],['Cutoff',fmt(cut)+' cycles/arcsec'],['Fraction of cutoff',fmt(r)],['Output contrast',tenth(100*mtf(r))+'%']],
       'Compare the upper target with the lower image. Keep the stripe count fixed as you open the pupil.',
       'Ideal incoherent imaging at 500 nm. Cutoff is D/λ cycles per radian. Divide by 206265 for cycles per arcsecond. For frequency ratio r below one the circular-pupil response is (2/π)[acos r − r√(1 − r²)] in radians. It is zero at and above one. Input contrast is 100%.');},
   N('Input contrast is 80%. Transfer is 0.5. Output contrast in percent?',40,'%','Multiply the input contrast by transfer.','A transfer of one would preserve the input.'),
   (i,rev)=>{const a=i+10,f=a*[.5,1.5,2.5,3.5][i%4];
     return story(`A monochromatic incoherent system has cutoff ${a} cycles per milliradian. The target contains ${f} cycles per milliradian. ${rev?'The aperture diameter then triples.':'Only the display zoom triples.'}`,
       N('Final cutoff?',rev?a*3:a,'cycles/mrad','Optical cutoff scales with aperture diameter at fixed wavelength.','Separate pupil size from display scale.'),
       yes(i,'Can this frequency retain positive ideal contrast?',f<(rev?3:1)*a,'Under a clear circular pupil, a sinusoid below cutoff retains positive contrast.','Compare target frequency with the final cutoff.'),contrastRule(i));},
   ({intro,k,u,m})=>{
     const c=intro?2+3*(k+u):m.c,D=intro?100:m.D,r=intro?c*arcScale(D)/10:m.r;
     return bars(69,c,1)+bars(251,c,mtf(r))+label(400,47,'Target  ·  '+tenth(c)+' cycles')+
       label(400,227,'Image  ·  '+D+' mm',amber)+label(400,423,'10″ field');
   });
 const evidence=i=>Q(i,'A width exceeds the ideal prediction outside the declared band. What follows?',
   'The ideal model alone misses this scan.','Defocus is uniquely proved.','Every wider scan proves an aperture fault.',
   'Focus, atmosphere, sampling and calibration can broaden a measured profile. One discrepancy does not isolate a cause.','Distinguish a discrepancy from its diagnosis.');
 run(64,'First light audit','Test simulated point-source widths against the ideal prediction with stated error allowances.',
   Q(3,'If one width agrees with an ideal prediction, what is justified?','Consistency for this test','A guarantee of perfect optics everywhere','Proof that the detector has no uncertainty',
     'Agreement in one metric leaves other effects unresolved.','Consider the bounds of the measurement.'),evidence(0),
   [iris(),sel('record','Synthetic scan',['A','B','C']),sel('band','Allowed difference',['0.01″','0.06″'])],
   [T('Inspect scan C at 100 mm with 0.01″ allowed.',{diameter:1,record:2,band:0}),T('Use the wider allowance.',{diameter:1,record:2,band:1}),T('Return to scan A with the original allowance.',{diameter:1,record:0,band:0})],
   v=>{const D=pick(v,'diameter',diameters),a=binary(D,0,pick(v,'record',defocus)),ideal=two(1.029*a.scale),allowance=v.band?.06:.01;
     a.measured=two(a.width);a.band=allowance;
     const error=two(Math.abs(a.measured-ideal));
     return lab(a,[['Ideal full width',ideal+'″'],['Measured width',a.measured+'″'],['Absolute discrepancy',error+'″'],['Within allowance',error<=allowance?'Yes':'No']],
       'Compare the marked half-height width against the ideal prediction. Then change only the allowance.',
       'Each simulated scan uses the same 500 nm source and a different focus setting. Use the ideal circular-pupil full width at half maximum 1.029 λ/D radians. In arcseconds multiply by 206265. Compare readings rounded to 0.01″ with the selected inclusive allowance. A match tests only this metric. The spot view brightens rings.');},
   N('The predicted width is 1.06″ and the measured width is 1.12″. Absolute discrepancy?',.06,'arcsec','Take the positive difference.','Use common units.'),
   (i,rev)=>{const d=80+i,l=500,ideal=two(1.029*.206265*l/d),e=[.02,.03,.05][i%3],m=two(ideal+e);
     return story(`At ${l} nm with D = ${d} mm, use ideal width in arcseconds = 1.029 × 0.206265 × λ(nm) / D(mm). Measured width ${m}″. ${rev?'Measurement allowance 0.02″ plus model allowance 0.01″. Add both as worst-case magnitudes.':'Allowed difference 0.02″.'} Round the prediction to hundredths before comparing. Include equality.`,
       N('Predicted full width to hundredths?',ideal,'arcsec','Use matching diameter and wavelength units with the stated conversion.','Convert only once.'),
       yes(i,'Is the measured width consistent within the declared allowance?',e<=(rev?.03:.02),'Compare the absolute discrepancy with the total permitted difference.','Equality is accepted.'),evidence(i));},
   data=>detector(64,data));

})(typeof window==='undefined'?globalThis:window);
