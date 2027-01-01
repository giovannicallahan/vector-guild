/* Physical Chemistry · U03-P05. Self-contained ideal models and synthetic data.
   Energy is positive into the system. Thermodynamic temperatures are absolute. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'Watch a gas behind a moving lens.|Each marker follows a different path.|Now compare two temperatures.|What changes about their average motion?',
  12:'These markers represent molecules in motion.|Sort them by speed.|The pile becomes a smooth curve.|Where do the fastest molecules appear?',
  13:'One particle crosses a crowded chamber.|Trace the narrow corridor it sweeps.|Now compare a sparser region.|Where would it meet more neighbors?',
  14:'Two gases leave different speed traces.|Their curves cover the same total area.|Look at the widths and peaks.|Can speed alone tell us temperature?',
  21:'A piston seals a tiny chamber.|Energy can cross its boundary.|Watch the piston do work.|Which transfers change the stored energy?',
  22:'Our chamber expands against a steady load.|The contents gain internal energy.|The boundary also moves outward.|How much energy entered as heat?',
  23:'Two samples start at the same temperature.|Each receives the same energy.|Their thermometers rise by different amounts.|What property explains the difference?',
  24:'Two routes connect the same states.|Follow the heat along each path.|Compare the work along those routes.|Which total must agree?',
  31:'Four markers share a divided chamber.|Each marker can occupy either side.|Count arrangements behind a single reading.|Which reading hides the most possibilities?',
  32:'A transformation changes heat and entropy.|Temperature changes the balance between them.|Watch the two contributions compete.|Can the favored direction reverse?',
  33:'Two regions share one mobile substance.|Only that substance crosses the partition.|Compare its chemical potential on each side.|Which way would it tend to move?',
  34:'A reaction path climbs to a summit.|Its final level lies below its start.|Change the height of the summit.|Must a favorable change happen quickly?',
  41:'A reversible process connects two species.|Each side has a measured activity.|Compare their quotient with equilibrium.|Which direction would reduce the imbalance?',
  42:'A mixture contains two kinds of particles.|Start with one component’s mole fraction.|Its surroundings change the effective activity.|How large is the departure from ideal?',
  43:'Molecules leave the liquid surface.|Others return from the vapor.|Compare those flows at fixed temperature.|When does the liquid level hold steady?',
  44:'An ideal mixture predicts a straight line.|New pressure readings arrive.|Look where the points leave that line.|Which measurements challenge the ideal model?',
  51:'Two samples begin at different concentrations.|Watch their earliest rates of change.|Compare the factor between those rates.|What order fits the evidence?',
  52:'A barrier divides two energy regions.|Temperature changes the distribution of energies.|Watch the high energy tail.|How strongly might the rate respond?',
  53:'One end of this channel looks crowded.|Markers wander in both directions.|Trace the gradient across the channel.|Which way is the net flow?',
  54:'Three curves pass through our first readings.|Each predicts a different later value.|Open the record we held back.|Which model survives this independent check?',
  61:'A rotating molecule stores energy.|Only certain levels are allowed.|Compare neighboring steps on the ladder.|Do the steps stay equally spaced?',
  62:'Each level contains possible molecular states.|Some levels have several equal energy states.|Temperature changes their statistical weights.|How do weights become probabilities?',
  63:'A narrow line appears in the spectrum.|Match it to an energy gap.|Now compare the next transition.|What determines the frequency we see?',
  64:'Two temperatures give different population patterns.|Follow the ground level first.|Now count the states higher up.|Which population shifts as temperature rises?'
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
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','pc'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#pc'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U03-P05-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Physical Chemistry',lines:lines[n].split('|'),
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
 const gasR=8.314462618;
 const pi2=2*Math.PI;
 const prose='All diagrams and data are simulated. ';

 // Molecular motion. Speed uses molar mass in kg/mol, and normalized
 // Maxwell density f(v) in seconds per metre. Scales are fixed across plots.
 const mass=[20,40,80],temps=[200,300,450,600];
 const mctl=()=>sel('mass','Molar mass',mass.map(x=>x+' g/mol'));
 const tctl=()=>range('temp','Temperature',temps.map(x=>x+' K'));
 const vmp=(T,M)=>Math.sqrt(2*gasR*T*1000/M);
 const rms=(T,M)=>Math.sqrt(3*gasR*T*1000/M);
 const maxwell=(v,s)=>4/Math.sqrt(pi)*(v/s)**2*Math.exp(-((v/s)**2))/s;
 const bounce=t=>1-Math.abs(((t%2)+2)%2-1);
 const gas=(x,y,w,h,t,s,count=17)=>seq(count).map(i=>{
   const speed=s*(.24+.038*i),a=i*137;
   const loc=u=>[x+w*bounce(i*.37+u*speed*cos(a)),y+h*bounce(i*.71+u*speed*sin(a)*w/h)];
   return fade(curve(10,f=>loc(t-(1-f)*.08),i%4?aqua:amber,4),.6)+glyph(...loc(t),i%4?9:14,i%4?aqua:amber);
 }).join('');
 const thermal=i=>Q(i,'Which quantity fixes mean translational kinetic energy per molecule in the classical ideal gas?',
   'Absolute temperature','Molecular mass alone','Size of the drawing',
   'The three translational degrees of freedom contribute half kT each on average.','Compare equal kelvin temperatures.');
 run(11,'A thermal lens','Separate mean translational energy from the speed of a molecule in a classical gas.',
   Q(0,'Heavy and light molecules are at one temperature. Which has greater mean translational kinetic energy?',
     'They are equal.','The heavier kind','The lighter kind','At equal temperature both have the same translational average.','Distinguish energy from speed.'),thermal(0),
   [tctl(),mctl()],
   [T('Set the light gas to 300 K.',{temp:1,mass:0}),T('Double its molar mass.',{temp:1,mass:1}),T('Double the temperature as well.',{temp:3,mass:1})],
   v=>{const T=pick(v,'temp',temps),M=pick(v,'mass',mass),E=1.5*gasR*T;
     return lab({T,M,E},[['Temperature',T+' K'],['Molar mass',M+' g/mol'],['Mean translational energy',two(E)+' J/mol'],['Root mean square speed',two(rms(T,M))+' m/s']],
       'Keep temperature fixed while changing mass. Compare both readouts, then increase temperature.',
       'For a classical ideal gas, mean translational energy per mole is 3RT/2. Root mean square speed is √(3RT/M) with M in kg/mol. R ≈ 8.31446 J/(mol K). The markers illustrate motion. Read the calculated averages from the table.');},
   N('If kelvin temperature doubles, by what factor does mean translational energy change?',2,'factor','Energy is proportional to T.','Use the absolute temperature ratio.'),
   (i,rev)=>{const a=200+i,b=a*(2+i%3),e=two(12.47*a);
     return story(`A classical ideal gas has mean translational energy ${e} J/mol at ${a} K. ${rev?'The energy becomes '+two(12.47*b)+' J/mol. The comparison gas has twice the molar mass.':'It reaches '+b+' K without changing mass.'} Use the stated energy calibration.`,
       N(rev?'New temperature?':'New mean translational energy per mole?',rev?b:two(12.47*b),rev?'K':'J/mol',
         'Use the same energy per kelvin for both gases.','Find the factor by which the measured quantity changed.'),thermal(i));},
   ({intro,k,u,m})=>{
     const T=intro?[200,200,450,600][k]:m.T,M=intro?40:m.M,t=intro?k+u:1;
     const lens=[intro?185+415*u:400,216];
     return label(400,54,T+' K    ·    '+M+' g/mol',aqua)+plate(64,80,672,274)+
       gas(93,110,612,214,t,rms(T,M)/330)+circle(lens,90,white,'none',4)+sweep(lens,103,-109,-30,aqua)+
       label(400,422,'Translation   ·   model gas',amber);
   },({x})=>stepDrag('temp',4,x));

 const speedRule=i=>Q(i,'How does the most probable speed scale at fixed molar mass?',
   'With the square root of absolute temperature','With the square of temperature','It cannot change.',
   'The peak lies at √(2RT/M). At fixed mass squaring the speed ratio gives the temperature ratio.','Compare v² with T.');
 const vx=v=>74+.326*v;
 const distribution=(T,M,t,c,dash='none',weight=5)=>{
   const s=vmp(T,M),pos=v=>[vx(v),343-52000*maxwell(v,s)];
   return curve(170,f=>pos(2000*t*f),c,weight,dash)+
     (2000*t>s?(dash==='none'?point(pos(s),c):mark(pos(s),c)):'');
 };
 const speedAxes=()=>axes(74,343,652,277)+[0,1000,2000].map(v=>guide(vx(v),380,v)).join('')+guide(400,429,'Speed   ·   m/s',aqua);
 run(12,'The speed curve','Locate the peak of an ideal equilibrium speed distribution and interpret the area.',
   Q(1,'A curve peaks at 400 m/s. Must every molecule move that fast?','No, speeds span a distribution.','Yes, the peak is the only speed.','Only if the gas is sealed.',
     'The peak marks the most probable speed region. Area over a range gives a probability.','Read the curve on both sides of its peak.'),speedRule(0),
   [tctl(),mctl()],
   [T('Observe 300 K at the lowest mass.',{temp:1,mass:0}),T('Raise it to 600 K.',{temp:3,mass:0}),T('Double the molar mass at 600 K.',{temp:3,mass:1})],
   v=>{const T=pick(v,'temp',temps),M=pick(v,'mass',mass),s=vmp(T,M);
     return lab({T,M,s},[['Most probable speed',two(s)+' m/s'],['Mean speed',two(2*s/Math.sqrt(pi))+' m/s'],['Root mean square speed',two(rms(T,M))+' m/s'],['Total probability',1]],
       'Follow the dot at the peak. Check whether the average and the peak coincide.',
       'The Maxwell density is 4(v/s)² exp(−(v/s)²)/(s√π), where s = √(2RT/M). M is in kg/mol. The vertical scale is probability per m/s. The full area from zero to infinity is one. A small tail continues off the plot.');},
   N('The kelvin temperature quadruples at fixed mass. Peak speed factor?',2,'factor','The square root of four is two.','Apply the square root.'),
   (i,rev)=>{const v=126+i,k=2+i%2;
     return story(`A gas starts with a most probable speed of ${v} m/s. ${rev?'The peak moves to '+k*v+' m/s while molar mass doubles.':'Kelvin temperature rises by a factor of '+k*k+' at unchanged mass.'} Assume classical equilibrium.`,
       N(rev?'Final temperature divided by initial temperature?':'Final most probable speed?',rev?2*k*k:v*k,rev?'factor':'m/s',
         'The square of peak speed scales with T/M. Include the mass ratio if it changes.','Square the speed ratio to compare T/M.'),speedRule(i));},
   ({intro,k,u,m})=>{
     if(intro&&k===0)return plate(65,69,670,294)+gas(96,102,608,220,u,1.36,26)+label(400,422,'A spread of speeds',aqua);
     const T=intro?300:m.T,M=intro?20:m.M;
     const bars=seq(20).map(j=>{const v=50+j*100,h=52000*maxwell(v,vmp(T,M))*u;
       return panel(vx(v)-13,343-h,26,Math.max(.01,h),edge,glass,3);}).join('');
     return label(400,46,T+' K    ·    '+M+' g/mol',amber)+speedAxes()+(intro&&k===1?bars:distribution(T,M,u,aqua));
   },({x})=>stepDrag('temp',4,x));

 const collisionRule=i=>Q(i,'Does every molecular encounter produce a chemical change?',
   'No, a suitable orientation and energy may be required.','Yes, touching always rearranges bonds.','Yes, if the sample is dilute.',
   'Collision frequency counts encounters. Reactivity can require other conditions.','Separate a meeting from a reaction.');
 run(13,'A swept corridor','Predict encounter frequency from number density, collision cross section and mean relative speed.',
   Q(1,'Number density doubles at fixed collision area and relative speed. Expected encounter frequency?',
     'It doubles.','It halves.','It stays constant.','The same swept volume now contains twice as many possible partners on average.','Compare equal time intervals.'),collisionRule(1),
   [range('density','Partner density per nm³',[.1,.2,.3]),sel('speed','Mean relative speed in nm/ps',[.5,1,1.5])],
   [T('Double partner density.',{density:1,speed:0}),T('Double relative speed at that density.',{density:1,speed:1}),T('Return to the lowest density.',{density:0,speed:1})],
   v=>{const n=pick(v,'density',[.1,.2,.3]),s=pick(v,'speed',[.5,1,1.5]),z=n*.4*s;
     return lab({n,s,z},[['Number density',n+' nm⁻³'],['Cross section','0.4 nm²'],['Mean relative speed',s+' nm/ps'],['Encounters per tracked particle',fmt(z)+' per ps']],
       'Hold the collision area fixed. Compare changing partner density with changing the relative speed.',
       'For a tagged particle in a dilute hard-sphere gas, the encounter rate is nσ⟨vrel⟩. The product σ⟨vrel⟩ is swept volume per time. The corridor shows a projection of a hypothetical straight path. The decorative markers are illustrative.');},
   N('At density 0.2 per nm³ and swept volume 0.5 nm³ per ps, what encounter rate follows?',.1,'per ps',
     'Multiply density by volume per time.','The volume units cancel.'),
   (i,rev)=>{const n=fmt(.1+.001*i),s=i%2?1:2,z=fmt(n*s*.5);
     return story(`A tagged particle has cross section 0.5 nm² and mean relative speed ${s} nm/ps. ${rev?'It encounters '+z+' partners per ps on average.':'Partner density is '+n+' per nm³.'} Assume independent encounters.`,
       N(rev?'Partner density?':'Encounter rate?',rev?n:z,rev?'per nm³':'per ps',
         'Multiply area and relative speed for swept volume per time. Rate equals this volume rate times density.','Isolate the unknown factor in the product.'),collisionRule(i));},
   ({intro,k,u,m})=>{
     const n=intro?[.3,.3,.1,.1][k]:m.n,s=intro?1.5:m.s,x=125+355*s*u;
     return label(400,52,'Density   '+n+' nm⁻³',aqua)+plate(61,81,678,268)+
       panel(122,179,Math.max(1,x-122),77,amber,'#62492c',7)+
       seq(Math.round(180*n)).map(i=>glyph(96+i*197%600,106+i*133%213,8,aqua)).join('')+
       line([124,217],[x,217],white,2,'6 7')+glyph(x,217,19,amber)+label(400,420,'Relative speed   '+s+' nm/ps',amber);
   },({x})=>stepDrag('density',3,x));

 const comparisons=['Left of A','Same peak speed','Right of A'];
 const ratioRule=i=>Q(i,'When will two classical gases have the same equilibrium speed distribution?',
   'When T divided by molar mass is the same','Only when pressure is zero','Whenever their kelvin temperatures agree',
   'The shape and horizontal scale depend on T/M under this model.','Check both mass and temperature.');
 run(14,'Two matching curves','Compare full speed distributions while controlling temperature and molar mass separately.',
   Q(1,'Can different temperatures yield the same speed distribution for different gases?',
     'Yes, the mass difference can compensate.','No, the peak always identifies temperature.','Only if the gases stop moving.',
     'Equal T/M gives the same speed density.','Consider a heavier gas at higher temperature.'),ratioRule(1),
   [range('temp','B temperature',['150 K','300 K','600 K']),sel('mass','B molar mass',['40 g/mol','80 g/mol','20 g/mol'])],
   [T('Match A with B at 300 K.',{temp:1,mass:0}),T('Double only B temperature.',{temp:2,mass:0}),T('Double B mass too.',{temp:2,mass:1})],
   v=>{const T=pick(v,'temp',[150,300,600]),M=pick(v,'mass',[40,80,20]),s=vmp(T,M);
     return lab({T,M,s},[['A fixed','300 K · 40 g/mol'],['B',T+' K · '+M+' g/mol'],['B peak speed',two(s)+' m/s'],['B relative to A',comparisons[1+Math.sign(T*40-300*M)]]],
       'Overlay the two traces. Match the peaks with different temperature and mass settings.',
       'Solid A and dashed B share both axes. In this Maxwell model, a larger T/M widens the distribution, lowers its peak height and raises the speed at the peak. Area over all speeds remains one.');},
   Q(1,'B has twice the kelvin temperature and twice the molar mass of A. Compared with A, its peak is…',comparisons[1],comparisons[0],comparisons[2],
     'The changes preserve T/M.','Compare the two ratios.'),
   (i,rev)=>{const a=225+i,m=20+5*(i%5),b=2*a+[-30,0,30][i%3];
     return story(`A is at ${a} K with molar mass ${m} g/mol. B is at ${b} K with molar mass ${2*m} g/mol. ${rev?'A can be retuned while B stays fixed.':'B can be retuned while A stays fixed.'} Both follow the Maxwell law.`,
       select(i,'Before retuning, where is the peak of B?',comparisons[1+Math.sign(b-2*a)],comparisons,
         'Compare temperature per unit molar mass. The larger ratio puts the peak farther to the right.','Cross multiply the two positive ratios.'),
       N(rev?'New temperature of A for matching curves?':'New temperature of B for matching curves?',rev?b/2:2*a,'K',
         'Set the ratios T/M equal, holding the other gas fixed.','Check which temperature is adjustable.'),ratioRule(i));},
   ({intro,k,u,m})=>{const T=intro?600:m.T,M=intro?40:m.M;
     return guide(197,47,'A   300 K   ·   40 g/mol',aqua)+guide(588,47,'B   '+T+' K   ·   '+M+' g/mol',amber)+speedAxes()+
       distribution(300,40,1,aqua,'none',7)+distribution(T,M,u,amber,'10 9');
   },({x})=>stepDrag('temp',3,x));


 // First law. Positive q and w transfer energy into the chosen closed system.
 const balance=i=>Q(i,'When a gas expands against a positive external pressure, what is the sign of work on it?',
   'Negative','Positive','Always zero','The gas transfers energy to its surroundings during expansion. Our sign convention counts work on the gas as positive.','Trace the energy across the gas boundary.');
 function piston(h,q,t){
   const y=202-62*h*t,lift=73-29*h*t;
   const base=plate(231,106,338,245)+panel(250,y,300,327-y,aqua,'#104a68')+gas(276,y+24,248,327-y-47,t,.67,12)+
      panel(386,lift,28,y-lift-5,edge,'@metal',6)+panel(242,y-22,316,31,white,'@metal',7)+guideLine([227,202],[575,202]);
   return base+(h===0?mark([606,196]):arrow([607,205],[607,y],amber))+
     (q===0?mark([151,276]):q>0?arrow([50,276],[205,276],ruby):arrow([205,276],[50,276],ruby))+
     guide(118,214,'Heat',ruby)+guide(685,199,'Piston',amber);
 }
 run(21,'Energy at a boundary','Apply the chemical sign convention to heat and work entering a closed gas chamber.',
   Q(1,'The gas receives 50 J of heat and does 50 J of work on a load. Its internal energy…',
     'is unchanged.','increases by 100 J.','decreases by 100 J.','Equal energy enters and leaves.','Decide which transfer goes out.'),balance(1),
   [range('q','Heat into gas',['−60 J','0 J','+60 J']),sel('w','Mechanical change',['Fixed','Expansion','Compression'])],
   [T('Supply heat at fixed volume.',{q:2,w:0}),T('Allow expansion at the same heat input.',{q:2,w:1}),T('Compare compression without heat.',{q:1,w:2})],
   v=>{const q=pick(v,'q',[-60,0,60]),w=pick(v,'w',[0,-40,40]);
     return lab({q,w},[['Heat into gas',signed(q)+' J'],['Work on gas',signed(w)+' J'],['Internal energy change',signed(q+w)+' J']],
       'Read the heat arrow at left. Compare the piston with its dashed starting level.',
       'For a closed system with no overall motion or height change, ΔU = q + w. Both are positive into the gas. Only piston work is shown. A diamond indicates no transfer for that channel.');},
   N('Heat in 60 J, work by the gas 40 J. Signed ΔU?',20,'J','Sixty enters and forty leaves.','Subtract work done by the gas.'),
   (i,rev)=>{const q=80+i,out=i%2?30:120;
     return story(`A closed gas does ${out} J of work on its surroundings. ${rev?'Its internal energy changes by '+signed(q-out)+' J.':'Heat into the gas is '+q+' J.'} Only heat and piston work can cross its boundary.`,
       N(rev?'Heat into the gas?':'Signed internal energy change?',rev?q:q-out,'J','The work on this gas is negative. Rearrange ΔU = q + w if necessary.','Distinguish done by from done on.'),balance(i));},
   ({intro,k,u,m})=>{const q=intro?[0,60,60,-60][k]:m.q,h=intro?[0,0,1,-1][k]:-m.w/40;
     return piston(h,q,u)+label(400,417,'q   '+signed(q)+' J    ·    w   '+signed(-40*h)+' J',aqua)+
       (intro?circle([151,276],20+u*30,ruby,'none',3):'');});

 const enthalpy=i=>Q(i,'When does heat entering a closed system equal its enthalpy change?',
   'At constant pressure with only pressure-volume work','For every possible path','Only during compression',
   'Under the stated pressure conditions, expansion work cancels the pressure-volume term in H = U + pV.','Check for other work modes.');
 run(22,'Lift the load','Use enthalpy to combine internal energy and pressure-volume contributions.',
   Q(0,'At fixed pressure a gas gains internal energy and expands. With only pressure-volume work, heat input is…',
     'greater than its internal energy gain.','smaller than its internal energy gain.','necessarily zero.',
     'Part of the heat supplies expansion work.','The moving boundary lifts a load.'),enthalpy(1),
   [sel('load','Constant pressure',['50 kPa','100 kPa','150 kPa']),range('volume','Volume change',['−1 L','0 L','+1 L'])],
   [T('Set pressure to 100 kPa.',{load:1,volume:0}),T('Change to expansion.',{load:1,volume:2}),T('Increase the pressure.',{load:2,volume:2})],
   v=>{const p=pick(v,'load',[50,100,150]),dv=(v.volume||0)-1;
     return lab({p,dv},[['Internal energy change','+180 J'],['p ΔV',signed(p*dv)+' J'],['ΔH and heat into gas',signed(180+p*dv)+' J']],
       'Compare compression and expansion under the same load. Then change the pressure.',
       'H = U + pV. At constant pressure, ΔH = ΔU + pΔV. A kPa times a litre equals one joule. The closed system exchanges only pressure-volume work against the stated pressure. The endpoints are abstract states.');},
   N('ΔU = 180 J and a one-litre expansion at 100 kPa. Heat input?',280,'J','The expanding system does 100 J of work.','Add pΔV.'),
   (i,rev)=>{const p=70+i%31,dv=i%2?-2:2,u=240+i;
     return story(`A closed constant-pressure system at ${p} kPa changes volume by ${signed(dv)} L. ${rev?'Heat entering is '+(u+p*dv)+' J.':'Internal energy rises '+u+' J.'} Only pressure-volume work occurs. One kPa L equals one joule.`,
       N(rev?'Signed internal energy change?':'Enthalpy change?',rev?u:u+p*dv,'J',
         'At constant pressure q = ΔH = ΔU + pΔV with only pressure-volume work.','Keep the sign of the volume change.'),enthalpy(i));},
   ({intro,k,u,m})=>{const p=intro?100:m.p,dv=intro?1:m.dv;
     return piston(dv,180+p*dv,u)+panel(273,73-29*dv*u,254,15,white,'@metal',5)+seq(p/50).map(i=>panel(370+(i-(p/50-1)/2)*72,35-29*dv*u,60,38,amber,'@brass',6)).join('')+
       guide(400,418,p+' kPa    ·    ΔV   '+signed(dv)+' L',aqua);},({x})=>stepDrag('volume',3,x));

 const capacity=i=>Q(i,'Why specify whether a heat capacity is per gram?',
   'Total capacity also depends on sample mass.','All samples contain one gram.','A temperature change measures mass directly.',
   'For a uniform sample, total heat capacity equals mass times specific heat capacity.','Check the mass unit in the denominator.');
 function thermometer(x,T,c){
   const y=325-5.3*(T-290);
   return panel(x-33,76,66,257,edge,navy,31)+panel(x-15,y,30,345-y,c,c,11)+
     circle([x,337],34,white,c)+seq(5).map(j=>line([x+36,325-53*j],[x+56,325-53*j],white,3)).join('')+
     guide(x,424,tenth(T)+' K',c);
 }
 run(23,'The unequal rise','Compare temperature changes for the same heat input and different heat capacities.',
   Q(0,'Two samples absorb equal heat under identical constraints. Which warms more?',
     'The one with smaller heat capacity','The one with larger heat capacity','They always warm equally.',
     'For fixed heat, ΔT is inversely proportional to capacity.','How much heat does a one-kelvin rise take?'),capacity(0),
   [range('heat','Heat to each sample',['100 J','200 J','300 J']),sel('capacity','B heat capacity',['10 J/K','20 J/K','40 J/K'])],
   [T('Supply 200 J to each.',{heat:1,capacity:0}),T('Set B to match A at 20 J/K.',{heat:1,capacity:1}),T('Double B capacity.',{heat:1,capacity:2})],
   v=>{const q=(1+(v.heat||0))*100,C=pick(v,'capacity',[10,20,40]);
     return lab({q,C},[['A capacity','20 J/K'],['B capacity',C+' J/K'],['A rise',q/20+' K'],['B rise',q/C+' K']],
       'Compare the thermometer readings. Restore equal temperatures by matching the heat capacities.',
       'Both start at 300 K. Use the same constant-pressure constraint and q = CΔT = mcΔT. Assume constant capacities, no heat loss and no phase change.');},
   N('A sample absorbs 200 J with capacity 40 J/K. Temperature rise?',5,'K','Divide joules by joules per kelvin.','Use the total capacity.'),
   (i,rev)=>{const m=40+i,c=1+i%4,d=3+i%7;
     return story(`A ${m} g sample absorbs ${m*c*d} J at fixed pressure with no phase change. ${rev?'Its temperature rises '+d+' K.':'Its constant specific heat is '+c+' J/(g K).'} Treat the capacity as constant.`,
       N(rev?'Specific heat capacity?':'Temperature rise?',rev?c:d,rev?'J/(g K)':'K','Divide heat by mass and the other known factor in q = mcΔT.','Use the sample mass exactly once.'),capacity(i));},
   ({intro,k,u,m})=>{const C=intro?10:m.C,q=intro?[0,100,200,300][k]:m.q;
     return guide(202,49,'A   ·   20 J/K',aqua)+guide(599,49,'B   ·   '+C+' J/K',amber)+
       thermometer(202,300+u*q/20,aqua)+thermometer(599,300+u*q/C,amber)+
       arrow([400,324],[400,324-186*u],white)+guide(400,396,q+' J');},({x})=>stepDrag('heat',3,x));

 const stateRule=(i,rev=false)=>Q(i,rev?'Why is ΔU on the return trip the negative of route A’s ΔU?':'Why must routes with the same start and the same end have equal ΔU?',
   'Internal energy is a state function.','Heat is identical along every route.','Every route must involve the same work.',
   rev?'ΔU is final energy minus initial energy. Swapping the endpoints reverses the subtraction. A zero difference stays zero.':'The same start and end give the same change in internal energy. Heat and work can differ even when their sum is fixed.',
   'Separate a property of a state from energy in transit.');
 run(24,'Different routes home','Recover an unrecorded transfer by requiring two paths to connect the same thermodynamic states.',
   Q(0,'A closed system has two paths from the same start to the same end. Can their heat inputs differ?',
     'Yes, if work also differs.','No, both heats must equal ΔU.','Yes, even when their work is identical.',
     'Both paths have the same ΔU, so a difference in heat must be offset by a difference in work.','Compare totals rather than individual arrows.'),stateRule(0),
   [range('rise','Endpoint change',['−30 J','+30 J','+60 J']),sel('work','Work on route B',['−60 J','0 J','+60 J'])],
   [T('Select a 30 J rise.',{rise:1,work:0}),T('Make B work-free.',{rise:1,work:1}),T('Add work on route B.',{rise:1,work:2})],
   v=>{const u=pick(v,'rise',[-30,30,60]),w=pick(v,'work',[-60,0,60]);
     return lab({u,w},[['A heat and work',signed(u+30)+' J and −30 J'],['B heat',signed(u-w)+' J'],['B work',signed(w)+' J'],['Both ΔU',signed(u)+' J']],
       'Hold the endpoints fixed. Compare B heat as you change the work.',
       'For each route of a closed system ΔU = q + w, with work on the system positive. The diagram plots running energy bookkeeping. Heat and work are grouped for comparison, without prescribing the physical sequence.');},
   N('A has q = 70 J and w = −20 J. B has w = 10 J. What is its heat for the same start and end states?',40,'J',
     'Both totals must equal 50 J.','Subtract B work from the A total.'),
   (i,rev)=>{const q=15+i,w=i%2?35:-35,x=40+i%23,dA=q+w,dB=rev?-dA:dA,heat=dB-x;
     return story(`A closed system follows route A with heat ${q} J and work on it ${signed(w)} J. Route B ${rev?'returns from the final state to the initial state':'joins the same states in the same direction'} with ${x} J of work on the system.`,
       N('Signed heat into the system on B?',heat,'J',`On A, ΔU = q + w = ${signed(dA)} J. ${rev?'On the return trip':'With the same start and end'}, ΔU on B is ${signed(dB)} J. Subtract ${x} J of work to get ${signed(heat)} J of heat.`,'Check the direction of travel.'),stateRule(i,rev));},
   ({intro,k,u,m})=>{const rise=intro?30:m.u,w=intro?60:m.w;
     const a=[90,245],b=[705,245-1.45*rise];
     const draw=(x,h,c,dash)=>{const via=[x,245-1.45*h],at=u<.5?mix(a,via,2*u):mix(via,b,2*u-1);
       return graph([a,via,b],c,6,dash)+point(at,c);};
     return label(400,50,'Internal energy   ↑')+draw(280,rise+30,aqua,'none')+draw(521,rise-w,amber,'10 9')+
       badge(a,'i')+badge(b,'f')+guide(201,427,'A    w −30 J',aqua)+guide(585,427,'B    w '+signed(w)+' J',amber);
   },({x})=>stepDrag('rise',3,x));


 // Direction under stated constraints. Local tendency and relaxation rate
 // are deliberately separate.
 const choose2=n=>n*(n-1)/2;
 const comb=(n,k)=>seq(k).reduce((w,j)=>w*(n-j)/(j+1),1);
 const micro=i=>Q(i,'Where does the larger entropy come from in this counting model?',
   'More compatible, equally likely microstates','An increase in the marker count by definition','A longer label on a chamber',
   'For an isolated macrostate with W equally accessible microstates, entropy is k ln W up to a common reference.','Count the assignments compatible with the reading.');
 run(31,'The hidden arrangements','Count microscopic assignments compatible with one macroscopic reading.',
   Q(1,'Four distinct markers can each be left or right. Which count has more assignments?',
     'Two left and two right','All four left','Both have the same number',
     'Six different choices of two labels give the split reading. Only one puts all four left.','Ask which labels are on the left.'),micro(0),
   [range('count','Tagged markers',[4,6,8]),sel('split','Left occupancy',['None','One','Half'])],
   [T('Put one of four labels on the left.',{count:0,split:1}),T('Put half on the left.',{count:0,split:2}),T('Compare six labels, half left.',{count:1,split:2})],
   v=>{const n=4+2*(v.count||0),k=pick(v,'split',[0,1,n/2]),W=comb(n,k);
     return lab({n,k,W},[['Left, right',k+' and '+(n-k)],['Compatible assignments W',W],['All binary assignments',2**n],['Entropy in units of k',fmt(Math.log(W))]],
       'Hold the number of labels fixed and compare different occupancy readings.',
       'Independent distinguishable markers choose equally likely sides. If k of N labels are left, W = N!/[k!(N−k)!]. The entropy of this occupancy scales as ln W. This model counts side assignments only. The drawing is one representative arrangement.');},
   N('Of four distinct labels, how many assignments place just one on the left?',4,'assignments',
     'Any one of four can be the only left marker.','Choose that label.'),
   (i,rev)=>{const n=6+i;
     return story(`A model chamber has ${n} independent tagged markers. All left-right assignments are equally probable. ${rev?'The left count changes from one to two.':'Exactly two labels are on the left.'}`,
       N(rev?'Final multiplicity divided by initial multiplicity?':'How many assignments fit?',rev?(n-1)/2:choose2(n),rev?'ratio':'assignments',
         'There are N(N−1)/2 possible unordered pairs, compared with N single labels.','Do not count permutations of a pair twice.'),micro(i));},
   ({intro,k,u,m})=>{const n=intro?4:m.n,b=intro?[4,1,2,3][k]:m.k;
     const tagged=seq(n).map(i=>{const slot=i<b?i:i-b,x=(i<b?132:486)+slot%3*91,y=135+Math.floor(slot/3)*88;
       return badge([x+8*sin(i*73+u*260),y+7*cos(i*55+u*240)],i+1,i<b?aqua:amber,28);}).join('');
     return label(400,54,'Left   '+b+'    ·    Right   '+(n-b))+plate(60,78,680,299)+line([400,87],[400,367],white,5,'9 6')+tagged+
       guide(400,427,intro?'One possible assignment':'Multiplicity   '+m.W,amber);
   },({x})=>stepDrag('count',3,x));

 const gibbs=i=>Q(i,'At fixed temperature and pressure, what does a negative reaction Gibbs energy indicate?',
   'Forward progress lowers Gibbs energy locally.','The forward rate is necessarily fast.','The product fraction must already be one.',
   'For a closed system with only pressure-volume work, a negative slope favors forward change. A barrier can still delay it.','Separate direction from time.');
 const dirs=['Forward','At equilibrium','Reverse'];
 const direction=(i,g)=>select(i,'Which direction is thermodynamically favored here?',dirs[1+Math.sign(g)],dirs,
   'Negative reaction Gibbs energy favors forward progress. Positive favors reverse. Zero is the equilibrium condition for this reversible model.','Use the sign under the specified conditions.');
 run(32,'A temperature threshold','Combine enthalpy and entropy with consistent units to predict local direction.',
   Q(0,'If a change has positive entropy and positive enthalpy, can raising temperature favor it?',
     'Yes, if the entropy term becomes large enough.','No, positive enthalpy always prevents it.','Yes, because temperature forces a fast rate.',
     'With constant contributions, ΔG = ΔH − TΔS becomes negative above ΔH/ΔS.','Check the minus sign.'),gibbs(0),
   [range('temp','Temperature',['200 K','300 K','400 K','500 K']),sel('entropy','Reaction entropy',['+40 J/(mol K)','−40 J/(mol K)','+20 J/(mol K)'])],
   [T('Check 300 K with positive entropy.',{temp:1,entropy:0}),T('Raise to 400 K.',{temp:2,entropy:0}),T('Reverse the entropy sign.',{temp:2,entropy:1})],
   v=>{const T=200+100*(v.temp||0),S=pick(v,'entropy',[40,-40,20]),G=12-T*S/1000;
     return lab({T,S,G},[['Reaction enthalpy','+12 kJ/mol'],['−TΔS',signed(G-12)+' kJ/mol'],['Reaction Gibbs energy',signed(G)+' kJ/mol'],['Local tendency',dirs[1+Math.sign(G)]]],
       'Drag across the stage to vary temperature. Locate a change in the sign of the net arrow.',
       'ΔG = ΔH − TΔS. Divide joules by 1000 before combining with kilojoules. Each record describes an initial composition at fixed temperature and pressure, with constant reaction enthalpy and entropy across this illustrative range. Only pressure-volume work occurs.');},
   N('ΔH = 12 kJ/mol, ΔS = 40 J/(mol K), T = 400 K. Signed reaction ΔG?',-4,'kJ/mol',
     'The entropy term contributes −16 kJ/mol.','Convert joules to kilojoules.'),
   (i,rev)=>{const S=20+i%5*5,T=240+i,T0=T+[20,0,-20][i%3],H=fmt(S*T0/1000),g=fmt(H-T*S/1000);
     return story(`At a fixed composition a reversible process has ΔH = ${H} kJ/mol and ΔS = ${S} J/(mol K). Compare at ${T} K and fixed pressure. ${rev?'Find its zero crossing with constant ΔH and ΔS.':'Only pressure-volume work occurs.'}`,
       N(rev?'Temperature at zero reaction Gibbs energy?':'Signed reaction Gibbs energy?',rev?T0:g,rev?'K':'kJ/mol',
         'Convert the enthalpy to joules for the crossover, or the entropy term to kilojoules for ΔG.','Set ΔH − TΔS to zero only for the crossover.'),direction(i,g));},
   ({intro,k,u,m})=>{
     const T=intro?200+75*(k+u):m.T,S=intro?40:m.S,x=n=>400+11*n;
     const row=(y,text,n,c)=>guide(92,y+10,text,c)+arrow([400,y],[x(n),y],c,10);
     return label(400,52,tenth(T)+' K   ·   ΔS '+signed(S)+' J/(mol K)')+guideLine([400,87],[400,346])+
       row(124,'ΔH',12,aqua)+row(219,'−TΔS',-T*S/1000,amber)+row(314,'ΔG',12-T*S/1000,white)+
       guide(215,410,'Negative',aqua)+guide(590,410,'Positive',amber);
   },({x})=>stepDrag('temp',4,x));

 const muRule=i=>Q(i,'What becomes equal at transfer equilibrium for a mobile species?',
   'Its chemical potential on both sides','The total mass on both sides','The number of species by definition',
   'A small transfer ceases to lower Gibbs energy once chemical potentials match.','Compare the same substance across the partition.');
 const moveLabels=['Left to right','No net transfer','Right to left'];
 run(33,'Across the partition','Use an activity ratio to compare the chemical potential of a mobile component.',
   Q(0,'The same mobile species has a higher chemical potential on the left. Which transfer initially lowers Gibbs energy?',
     'Left to right','Right to left','Both lower it equally',
     'Removing a small amount from a higher potential and adding it at a lower potential decreases the total.','Compare the two chemical potentials.'),muRule(0),
   [range('left','Left activity',[.25,.5,1]),range('right','Right activity',[.25,.5,1])],
   [T('Double left activity alone.',{left:1,right:0}),T('Match it on the right.',{left:1,right:1}),T('Increase only the right side.',{left:1,right:2})],
   v=>{const L=pick(v,'left',[.25,.5,1]),R=pick(v,'right',[.25,.5,1]),d=Math.log(R/L);
     return lab({L,R,d},[['Right activity / left',R/L],['(μ right − μ left) / RT',fmt(d)],['Initial tendency',moveLabels[1+Math.sign(d)]]],
       'Match the activities, then change one side. Follow the direction of the net arrow.',
       'At the same temperature and pressure with the same standard state, μ = μ° + RT ln a. The dimensionless activity a describes an effective amount relative to that reference. The small mobile component can cross the partition. The two reservoirs have different inert backgrounds.');},
   Q(1,'For the same standard state, a right activity half the left gives which net tendency?',moveLabels[0],moveLabels[2],moveLabels[1],
     'The logarithm is increasing, so the right chemical potential is lower.','Compare right and left activities.'),
   (i,rev)=>{const l=fmt(.05+i*.0004),k=[.5,1,2][i%3],r=fmt(l*k),d=fmt(Math.log(k));
     return story(`The left activity is ${l} and the right activity is ${r} for one mobile species. The two sides share temperature, pressure and standard state. ${rev?'Use ln 2 = 0.6931.':'Allow only this species to cross.'}`,
       N(rev?'Right minus left chemical potential in units of RT?':'Right activity divided by left?',rev?d:k,rev?'RT units':'ratio',
         'For equal reference potentials subtract the logarithms, giving ln(right/left).','Check ratio order before taking a logarithm.'),
       select(i,'Which initial net tendency?',moveLabels[1+Math.sign(d)],moveLabels,
         'Transfer toward lower chemical potential reduces Gibbs energy.','Check which side starts higher.'),muRule(i));},
   ({intro,k,u,m})=>{
     const L=intro?.5:m.L,R=intro?[.5,.25,.25,1][k]:m.R;
     const chamber=(x,a,c)=>plate(x,92,275,226,c)+gas(x+29,122,217,168,u,.58,Math.round(20*a))+
       guide(x+138,53,'a = '+a,c);
     return chamber(69,L,aqua)+chamber(456,R,amber)+seq(6).map(j=>panel(384,81+44*j,32,25,edge,'@metal')).join('')+
       (L===R?guide(400,400,'Equal activities'):arrow([L>R?246:554,386],[L>R?554:246,386],white,8));
   });

 const barrier=i=>Q(i,'What happens when a catalyst supplies a lower barrier between unchanged endpoints?',
   'The equilibrium preference stays fixed.','Only the forward barrier can decrease.','The products must become lower in energy.',
   'Both barriers measured from the two endpoints fall by the same amount for the pictured path. Thermodynamic driving force depends on the endpoints.','Separate the height of the summit from the endpoint difference.');
 const peaks=[15,25,35,45],ends=[-10,0,10];
 const summitPoint=(h,e,u)=>{
   const level=u<.5?h*Math.sin(pi*u)**2:e+(h-e)*Math.sin(pi*u)**2;
   return [95+610*u,316-5.1*level];
 };
 run(34,'A favorable but slow change','Move the activation barrier independently of the Gibbs energy difference.',
   Q(0,'Can a change that lowers Gibbs energy still be very slow?',
     'Yes, a high barrier can hinder it.','No, a downhill endpoint guarantees speed.','Only if all energy differences vanish.',
     'A favorable endpoint difference says little about the height of the path between endpoints.','Look between the start and the finish.'),barrier(0),
   [range('peak','Summit above start',peaks.map(x=>x+' kJ/mol')),sel('end','Product minus reactant',ends.map(x=>signed(x)+' kJ/mol'))],
   [T('Raise the summit to 45 kJ/mol.',{peak:3,end:0}),T('Lower it to 25 kJ/mol.',{peak:1,end:0}),T('Raise the product level alone.',{peak:1,end:2})],
   v=>{const h=pick(v,'peak',peaks),e=pick(v,'end',ends);
     return lab({h,e},[['Reaction Gibbs energy',signed(e)+' kJ/mol'],['Forward activation free energy',h+' kJ/mol'],['Reverse activation free energy',(h-e)+' kJ/mol'],['Local tendency',dirs[1+Math.sign(e)]]],
       'Drag the top diamond vertically or use the summit slider. First keep both endpoint levels fixed.',
       'The plot is a free energy profile along an abstract reaction coordinate at fixed T and p. It is not a time trace. Barrier heights are measured from the respective starting side. A comparison of rate tendencies assumes the same temperature and prefactor. No rate constant is calculated here.');},
   N('Reactants at zero, products at −10 and summit at 25 kJ/mol. Reverse barrier?',35,'kJ/mol',
     'Measure from the product level up to the summit.','Subtract the signed endpoint.'),
   (i,rev)=>{const e=[-10,0,10][i%3],h=fmt(40+i*.1),drop=5+i%8;
     return story(`Start at zero. The product is at ${signed(e)} kJ/mol and the original summit at ${h} kJ/mol. ${rev?'A second route lowers the summit by '+drop+' kJ/mol with the same endpoints.':'Use the original route.'} Assume fixed temperature and pressure.`,
       N('Reverse barrier on the specified route?',fmt(h-e-(rev?drop:0)),'kJ/mol','Measure from the product to the chosen summit.','Apply any reduction before subtracting the product level.'),direction(i,e),barrier(i));},
   ({intro,k,u,m})=>{
     const h=intro?k===2?45-30*u:k===3?15:45:m.h,e=intro?-10:m.e,at=v=>summitPoint(h,e,v);
     return guide(400,47,'Gibbs energy   ·   kJ/mol',aqua)+guideLine([71,316],[735,316])+
       curve(110,at,aqua,7)+arrow([400,316],at(.5),amber)+mark(at(.5),amber)+point(at(0))+point(at(1))+
       (intro?glyph(...at(u),11,white):guide(565,at(.5)[1]+10,h+' kJ/mol',amber))+
       guide(94,423,'Start')+guide(400,423,'Progress   →',aqua)+guide(690,423,'End');
   },({x,y})=>Math.abs(x-.5)<.31?stepDrag('peak',4,y,(316-15*5.1)/450,(316-45*5.1)/450):null);


 // Equilibrium comparisons use dimensionless activities and specified
 // reference states. No dimensional concentrations are substituted into logs.
 const quotient=i=>Q(i,'For A₂ ⇌ 2 A, what belongs in the numerator of Q?',
   'The activity of A squared','Twice the activity of A','The activity of A₂ alone',
   'Product activity is raised to its stoichiometric coefficient. Q = a(A)² / a(A₂).','Distinguish a coefficient from a subscript.');
 const qdirs=['Toward A','At equilibrium','Toward A₂'];
 const powers=[.25,.5,1];
 function quotientDial(value){
   const x=q=>400+Math.log2(q)*83;
   return line([57,270],[743,270],white,5)+seq(7).map(i=>line([151+i*83,259],[151+i*83,282],white,4)).join('')+
     [1/16,1/4,1,4,16].map(q=>guide(x(q),321,q<1?'1/'+(1/q):q)).join('')+arrow([x(value),139],[x(value),246],amber,8)+
     guideLine([400,107],[400,362])+guide(400,417,'K   =   1',aqua);
 }
 run(41,'A moving quotient','Use a dimensionless reaction quotient to predict the direction of change in a reversible model.',
   Q(0,'Q is smaller than K. Which direction is favored?',
     'Forward','Reverse','No net tendency',
     'The reaction Gibbs energy is RT ln(Q/K), which is negative when Q is below K.','Compare Q with K.'),quotient(0),
   [range('a','Activity of A',powers),sel('dimer','Activity of A₂',powers)],
   [T('Set A to 0.5 at fixed A₂.',{a:1,dimer:0}),T('Raise A to 1.',{a:2,dimer:0}),T('Raise A₂ to 1 as well.',{a:2,dimer:2})],
   v=>{const a=pick(v,'a',powers),b=pick(v,'dimer',powers),q=a*a/b;
     return lab({a,b,q},[['Reaction','A₂ ⇌ 2 A'],['Quotient Q',q],['Equilibrium constant K',1],['Local tendency',qdirs[1+Math.sign(q-1)]]],
       'Move the amber pointer across K. Find two activity pairs that produce equilibrium.',
       'In this fixed-temperature model Q = a(A)²/a(A₂) and K = 1. The scale increases by a factor of two per step. Q below K favors products, Q above K favors reactants. At equality the opposing rates can be nonzero.');},
   N('Activity of A is 0.5 and that of A₂ is 0.25. Q for A₂ ⇌ 2 A?',1,'ratio','Square 0.5 and divide by 0.25.','Use the product coefficient as an exponent.'),
   (i,rev)=>{const a=fmt(.1+.0008*i),b=a,p=(rev?[2,4,8]:[.5,1,2])[i%3],K=fmt(a*p);
     return story(`For A₂ ⇌ 2 A, activities of A and A₂ are both ${a}. At this temperature K = ${K}. ${rev?'A perturbation doubles the activity of A alone. Use the immediate readings.':'Use the initial readings.'}`,
       N('What is Q?',fmt((rev?4:1)*a*a/b),'ratio','Square the current monomer activity and divide by the dimer activity.','Apply the disturbance before calculating the quotient.'),
       select(i,'What is the initial tendency for the specified readings?',qdirs[1+Math.sign((rev?4:1)*a-K)],qdirs,
         'Compare Q with K, regardless of the relative number of molecules on each side.','A larger Q favors the reactant side.'),quotient(i));},
   ({intro,k,u,m})=>{
     const a=intro?[.25,.5,1,.5][k]:m.a,b=intro?.25:m.b,q=a*a/b;
     return guide(400,55,'a(A₂) '+b+'    ·    a(A) '+a+'    ·    Q '+fmt(q),amber)+quotientDial(q)+
       (intro?circle([400+83*Math.log2(q),243],16+17*u,amber,'none',4):'');
   },({x})=>stepDrag('a',3,x));

 const activity=i=>Q(i,'In a liquid with a pure-liquid reference, what does an activity coefficient of one mean here?',
   'Activity equals mole fraction.','Every particle belongs to the same species.','The component cannot enter the vapor.',
   'The mole-fraction convention uses activity a = γx. A coefficient of one gives the ideal component value at this point.','Check the reference state.');
 const fractions=[.25,.5,.75],frac=()=>range('fraction','Mole fraction of A',fractions);
 const deviation=['Below ideal','Matches ideal','Above ideal'];
 const compareIdeal=(i,g)=>select(i,'How does this component compare with its ideal value?',deviation[1+Math.sign(g-1)],deviation,
   'At a fixed composition, a coefficient below one reduces activity and a coefficient above one raises it.','Use the ratio to the ideal value.');
 run(42,'Beyond the fraction','Distinguish mole fraction from dimensionless activity in a liquid solution.',
   Q(1,'The measured activity exceeds the mole fraction at one composition. The coefficient must be…',
     'above one.','zero.','below one.',
     'Activity divided by mole fraction is the activity coefficient in this convention.','Use a positive mole fraction.'),activity(0),
   [frac(),sel('coefficient','Local activity coefficient',[.8,1,1.2])],
   [T('Select equal fractions.',{fraction:1,coefficient:0}),T('Match the ideal value.',{fraction:1,coefficient:1}),T('Increase the coefficient.',{fraction:1,coefficient:2})],
   v=>{const x=pick(v,'fraction',fractions),g=pick(v,'coefficient',[.8,1,1.2]);
     return lab({x,g},[['Mole fraction x',x],['Coefficient γ',g],['Activity γx',fmt(x*g)],['Departure',deviation[1+Math.sign(g-1)]]],
       'Hold composition fixed while adjusting the coefficient. Inspect the two horizontal indicators.',
       'Use a pure-liquid standard for A at the stated temperature and pressure. These are independent local records. A coefficient selected here is specific to one composition and mixture. It is not a constant across a complete binary phase diagram.');},
   N('Mole fraction 0.5 and coefficient 0.8. Activity?',.4,'activity',
     'Multiply the concentration variable by its coefficient.','Both quantities are dimensionless.'),
   (i,rev)=>{const x=fmt(.1+.0005*i),g=[.8,1,1.2][i%3],a=fmt(x*g);
     return story(`For one component with pure-liquid reference, x = ${x} and ${rev?'activity = '+a:'γ = '+g}. Consider only this composition.`,
       N(rev?'Coefficient γ?':'Activity?',rev?g:a,rev?'coefficient':'activity','Use a = γx with the specified convention.','Check which factor is missing.'),compareIdeal(i,g),activity(i));},
   ({intro,k,u,m})=>{
     const x=intro?.5:m.x,g=intro?[1,1,.8,1.2][k]:m.g;
     const cloud=seq(16).map(j=>{const p=[108+62*(j%4),129+62*Math.floor(j/4)];
       return j<16*x?glyph(...p,16):mark(p,amber);}).join('');
     return guide(400,49,'Mole fraction and activity')+plate(61,83,284,275)+cloud+
       [x,x*g].map((z,j)=>guide(565,134+j*125,(j?'Activity   ':'Fraction   ')+fmt(z),j?amber:aqua)+
         panel(410,157+j*125,310,35,edge)+panel(410,157+j*125,Math.max(1,310*z*u),35,j?amber:aqua,j?'@brass':glass)).join('')+
       guide(400,419,'Local coefficient   '+g,amber);
   },({x})=>stepDrag('fraction',3,x));

 const phaseRule=i=>Q(i,'At liquid-vapor equilibrium, what happens at the interface?',
   'Evaporation and condensation have equal nonzero rates.','Both molecular motions must stop.','Only evaporation continues.',
   'A steady mean amount can conceal ongoing exchange. At equilibrium the two phases share a chemical potential.','Compare forward and reverse flows.');
 const phaseNames=['Net evaporation','Dynamic equilibrium','Net condensation'];
 run(43,'The breathing surface','Predict initial phase transfer by comparing a vapor pressure with the saturation value.',
   Q(0,'A pure liquid faces its vapor below saturation pressure. What is the initial net transfer?',
     'Net evaporation','Net condensation','No net change',
     'At the given temperature, undersaturated vapor favors more molecules entering the vapor.','Assume both phases are present.'),phaseRule(0),
   [range('pressure','Vapor pressure',['10 kPa','20 kPa','30 kPa']),sel('state','Saturation reference',['Cooler · 10 kPa','Warmer · 20 kPa','Warmest · 30 kPa'])],
   [T('Raise only vapor pressure to 20 kPa.',{pressure:1,state:0}),T('Choose the 20 kPa reference.',{pressure:1,state:1}),T('Choose the warmest reference.',{pressure:1,state:2})],
   v=>{const p=10*(1+(v.pressure||0)),sat=10*(1+(v.state||0));
     return lab({p,sat},[['Vapor pressure',p+' kPa'],['Saturation pressure',sat+' kPa'],['p / p*',fmt(p/sat)],['At the interface',phaseNames[1+Math.sign(p-sat)]]],
       'Match the two arrows. Change one pressure and compare the initial net transfer.',
       'Both phases of an abstract substance are present. Each setting is isothermal. Assume ideal vapor and a flat pure liquid interface with negligible pressure correction. Arrow counts use a simple kinetic comparison proportional to the two pressures within a setting. They are not measured rates.');},
   Q(0,'Vapor at 30 kPa, saturation at 20 kPa. Initial net transfer?',phaseNames[2],phaseNames[0],phaseNames[1],
     'More vapor is present than at saturation. Condensation dominates at the interface.','Compare pressures at the same temperature.'),
   (i,rev)=>{const s=10+i,p=s+[5,0,-5][i%3];
     return story(`A flat pure liquid has saturation pressure ${s} kPa. ${rev?'Its ideal vapor shares the space with an inert gas. Total pressure is '+(p+7)+' kPa, including 7 kPa from the inert gas.':'Its pure vapor has pressure '+p+' kPa.'} Hold temperature fixed. Neglect pressure effects on the liquid.`,
       N('Signed vapor partial pressure minus saturation pressure?',p-s,'kPa','Remove the inert contribution first, then subtract saturation pressure.','Use the partial pressure of the substance.'),
       select(i,'Which tendency at the interface?',phaseNames[1+Math.sign(p-s)],phaseNames,'Above saturation the vapor tends to condense. Below saturation the liquid tends to evaporate.','Use the sign at the fixed temperature.'),phaseRule(i));},
   ({intro,k,u,m})=>{
     const p=intro?[10,30,20,20][k]:m.p,s=intro?20:m.sat;
     const dots=seq(42).map(j=>glyph(112+(j%14)*44,262+35*Math.floor(j/14)+4*sin(41*j+u*360),10)).join('')+
       seq(p/2).map(j=>glyph(104+((127*j)%580),104+(53*j)%67+5*sin(j+u*240),7,white)).join('');
     const flows=[s,p].map((n,j)=>seq(n/10).map(a=>{const x=207+j*251+a*63,y=j?152:285,z=j?285:152;
       return arrow([x,y],[x,z],j?amber:aqua,6)+glyph(x,lerp(y,z,u),10,j?amber:aqua);}).join('')).join('');
     return guide(400,53,'Vapor pressure   '+p+' kPa')+plate(60,77,680,286)+panel(78,224,644,123,aqua,glass)+
       dots+flows+guide(400,418,'Saturation   '+s+' kPa',amber);
   },({x})=>stepDrag('pressure',3,x));

 const raoult=i=>Q(i,'Which observation tests ideal behavior for one component at an interior composition?',
   'Compare its partial pressure with x times its pure vapor pressure.','Compare total pressure with the number of molecules pictured.','Read only the pure endpoint.',
   'In an ideal liquid with ideal vapor, pA = xA pA*. A pure endpoint alone cannot validate interior behavior.','Use the component partial pressure.');
 const activityFactor=(a,x)=>Math.exp(a*(1-x)**2);
 run(44,'A line with departures','Detect departures from ideal liquid behavior using partial pressure measurements.',
   Q(0,'Can two different composition curves share the same pure endpoint?',
     'Yes, compare interior points.','No, the endpoint determines the whole curve.','Only if neither has a vapor.',
     'Two curves can agree at the pure-component end while predicting different partial pressures elsewhere.','Probe a mixture.'),raoult(0),
   [frac(),sel('family','Synthetic mixture',['Ideal','Lower pressure','Higher pressure'])],
   [T('Inspect the ideal midpoint.',{fraction:1,family:0}),T('Compare the higher-pressure mixture.',{fraction:1,family:2}),T('Inspect it at lower fraction.',{fraction:0,family:2})],
   v=>{const x=pick(v,'fraction',fractions),a=pick(v,'family',[0,-.8,.8]),p=80*x*activityFactor(a,x);
     return lab({x,a,p},[['Pure pressure','80 kPa'],['Ideal partial pressure',80*x+' kPa'],['Synthetic partial pressure',two(p)+' kPa'],['Observed minus ideal',signed(two(p-80*x))+' kPa']],
       'Follow the dashed ideal line and the selected diamond. Inspect the same mixture at different mole fractions.',
       'The synthetic curve uses a one-parameter Margules form, ln γA = A(1−xA)². With ideal vapor and negligible liquid pressure correction, pA = γA xA pA*. All three records use one temperature. A residual at one point measures a departure there, without identifying a unique cause.');},
   N('At x = 0.5 and pure pressure 80 kPa the observed partial pressure is 46 kPa. Signed residual?',6,'kPa',
     'Subtract 40 kPa from 46 kPa.','Use observed minus ideal.'),
   (i,rev)=>{const p=40+i,x=[.25,.5,.75][i%3],g=[.8,1,1.2][Math.floor(i/3)%3],obs=fmt(p*x*g);
     return story(`At fixed temperature the pure vapor pressure of A is ${p} kPa. Its liquid mole fraction is ${x}. ${rev?'Total pressure is '+fmt(obs+21)+' kPa, including 21 kPa from B.':'Partial pressure of A is '+obs+' kPa.'} Assume ideal vapor and negligible liquid pressure correction.`,
       N('Signed A partial pressure residual, observed minus ideal?',fmt(obs-p*x),'kPa','Subtract the Raoult prediction from the observed partial pressure of A.','Separate A from the total if needed.'),
       ...(rev?[N('Effective activity coefficient of A?',g,'coefficient','Divide A pressure by its ideal prediction.','Use component pressure alone.')]:[]),compareIdeal(i,g),raoult(i));},
   ({intro,k,u,m})=>{const a=intro?k===0?0:.8:m.a,x=intro?.1+.8*u:m.x,
     at=(x,a)=>[114+565*x,341-239*x*activityFactor(a,x)];
     return guide(400,54,'A partial pressure   ·   kPa')+axes(114,341,565,239)+
       line(at(0,0),at(1,0),white,7,'11 10')+curve(80,x=>at(x,a),aqua,4)+
       guideLine(at(x,a),[at(x,a)[0],341])+mark(at(x,a))+guide(71,114,80)+guide(83,375,0)+
       guide(680,375,1)+guide(400,425,'Mole fraction of A',amber);
   },({x})=>stepDrag('fraction',3,x,.319,.672));


 // Dynamics. Curves use explicit integrated forms for single reactant models.
 const orders=['Zero order','First order','Second order'];
 const lawRule=i=>Q(i,'Why compare initial rates while changing only one concentration?',
   'It isolates the dependence on that reactant.','It automatically gives the balanced equation.','It makes every process first order.',
   'Control temperature and all other concentrations. Then a rate ratio isolates the concentration exponent under the power law.','Keep the rate coefficient fixed.');
 const exponent=(i,p)=>select(i,'Which order fits?',orders[p],orders,
   'For a concentration multiplied by b, the initial rate is multiplied by b to the order.','Compare rate and concentration factors separately.');
 const concentration=(n,x,k,t)=>[Math.max(0,x-k*t),x*Math.exp(-k*t),x/(1+x*k*t)][n];
 run(51,'The first instant','Infer a concentration exponent from an initial-rate comparison.',
   Q(1,'Doubling concentration quadruples the initial rate under a single power law. What order fits?',orders[2],orders[0],orders[1],
     'The square of two is four.','Match multiplicative factors.'),lawRule(1),
   [range('level','Initial concentration',['1 mol/L','2 mol/L','3 mol/L']),sel('order','Power law',orders)],
   [T('Double concentration for zero order.',{level:1,order:0}),T('Compare first order.',{level:1,order:1}),T('Compare second order.',{level:1,order:2})],
   v=>{const x=1+(v.level||0),n=v.order||0,r=.2*x**n;
     return lab({x,n,r},[['Reference initial rate','0.2 mol/(L s)'],['Selected initial rate',fmt(r)+' mol/(L s)'],['Rate ratio',x**n],['After one second',fmt(concentration(n,x,.2,1))+' mol/L']],
       'Compare the amber curve with the dashed reference. The initial tangent gives the disappearance rate magnitude.',
       'Each independent model has rate kCⁿ. The coefficient is chosen for rate 0.2 mol/(L s) at 1 mol/L, with units appropriate to the order. Only the initial concentration changes within a model. The trace follows concentration over four seconds.');},
   Q(0,'Triple the concentration. The rate triples under a single power law. Which order?',orders[1],orders[0],orders[2],
     'The rate and concentration have the same factor.','The exponent acts on the concentration factor.'),
   (i,rev)=>{const p=i%3,x=1+i,b=2+i%2,y=2+(i%13);
     return story(`An initial-rate model is a power law. Concentration rises from ${x} to ${b*x} mmol/L while rate changes from ${y} to ${y*b**p} micromol/(L s). Other conditions are fixed. ${rev?'Predict a third reading at '+4*x+' mmol/L.':'Compare the two observations.'}`,
       exponent(i,p),N(rev?'Third initial rate?':'Rate ratio, second over first?',rev?y*4**p:b**p,rev?'micromol/(L s)':'ratio',
         'For a common coefficient divide the two rates to cancel it. Scale a new rate from the same reference.','Use the exponent once.'),lawRule(i));},
   ({intro,k,u,m})=>{
     const n=intro?2:m.n,x=intro?[1,2,2,3][k]:m.x,at=(x,t)=>[92+605*t,341-83*concentration(n,x,.2,4*t)];
     return guide(400,49,'Concentration   ·   mol/L')+axes(92,341,605,256)+curve(90,t=>at(1,t),white,7,'8 10')+
       curve(90,t=>at(x,t*u),amber,5)+mark(at(x,u))+[0,1,2,3].map(j=>guide(53,351-83*j,j)).join('')+
       guide(97,389,'0 s')+guide(690,389,'4 s')+guide(400,426,'Initial   '+x+' mol/L',amber);
   },({x})=>stepDrag('level',3,x));

 const arrhenius=i=>Q(i,'For positive activation energy at fixed prefactor, why does the rate coefficient grow with temperature?',
   'The negative exponent moves toward zero.','The activation energy must become negative.','The equilibrium constant must grow.',
   'The Arrhenius factor exp(−Ea/RT) increases toward one as temperature rises.','Compare the exponent before evaluating the exponential.');
 run(52,'Above the threshold','Compare the temperature sensitivity of Arrhenius factors at two activation energies.',
   Q(0,'At fixed positive temperature and prefactor, increasing activation energy makes the rate coefficient…',
     'smaller.','larger.','unchanged.',
     'A larger activation energy makes the Arrhenius exponent more negative.','Consider the weight above the threshold.'),arrhenius(0),
   [tctl(),sel('barrier','Activation energy',['3 kJ/mol','6 kJ/mol','9 kJ/mol'])],
   [T('Set temperature to 300 K.',{temp:1,barrier:0}),T('Double the activation energy.',{temp:1,barrier:1}),T('Double temperature at that barrier.',{temp:3,barrier:1})],
   v=>{const T=pick(v,'temp',temps),E=3*(1+(v.barrier||0)),z=1000*E/(gasR*T);
     return lab({T,E,z},[['Ea / RT',fmt(z)],['Rate coefficient / prefactor',fmt(Math.exp(-z))],['Natural log of ratio',fmt(-z)]],
       'Compare shaded tail areas at the same barrier. Then change only the barrier.',
       'Arrhenius model k = A exp(−Ea/RT), with constant positive A and R ≈ 8.31446 J/(mol K). The illustration uses an exponential energy density with constant density of states. Its area beyond Ea gives the factor exactly. It is an analogy for the rate law, distinct from the Maxwell speed curve. The tail extends beyond the plot.');},
   N('Ea / RT is 3. What is ln(k/A)?',-3,'log ratio','Taking the natural logarithm recovers the negative exponent.','Retain the minus sign.'),
   (i,rev)=>{const x=fmt(2+i*.01),y=fmt(x/2);
     return story(`A model has Ea / RT = ${x} at its starting temperature. Temperature doubles in kelvin. The prefactor and activation energy stay fixed. ${rev?'Use natural logarithms to compare rates.':'Find the new exponent.'}`,
       N(rev?'Natural log of the ratio (hot k / cold k)?':'New ln(k/A)?',rev?y:-y,'log ratio',
         'Doubling T halves the magnitude of the negative exponent. For the rate ratio, subtract the original log from the new one.','Apply the temperature change to the denominator only.'),arrhenius(i));},
   ({intro,k,u,m})=>{
     const T=intro?200+100*(k+u):m.T,E=intro?6:m.E,theta=T*gasR/1000,
       at=e=>[93+39*e,349-406*Math.exp(-e/theta)/theta],x=at(E)[0];
     const pts=seq(70).map(j=>at(E+(16-E)*j/69));
     return guide(400,50,tenth(T)+' K    ·    Barrier   '+E+' kJ/mol')+axes(93,349,624,260)+
       region([[x,349],...pts,[717,349]],amber,'#895b29',3)+curve(128,t=>at(16*t),aqua,5)+
       line([x,98],[x,349],amber,4,'7 7')+guide(93,388,0)+guide(717,388,16)+guide(400,425,'Energy   ·   kJ/mol',aqua);
   },({x})=>stepDrag('temp',4,x));

 const fick=i=>Q(i,'Why is there a minus sign in Fick’s first law?',
   'Net diffusion goes down the concentration gradient.','Every particle moves toward the left.','The diffusion coefficient is negative.',
   'With positive diffusivity the flux opposes the gradient. A zero gradient gives no net diffusive flux even with motion.','Separate random motion from net transport.');
 const flowLabels=['To the left','No net flux','To the right'];
 run(53,'A channel gradient','Predict the sign and magnitude of one-dimensional diffusion through a uniform channel.',
   Q(0,'A uniform channel has greater concentration at its right end. What direction does diffusion favor?',
     'To the left','To the right','Neither, because particles move randomly.',
     'More particles are available to cross from the concentrated side.','Fix the positive axis to the right.'),fick(1),
   [range('right','Right concentration',['1 mol/m³','3 mol/m³','5 mol/m³']),sel('span','Length',['1 mm','2 mm','4 mm'])],
   [T('Match both end concentrations.',{right:1,span:0}),T('Raise the right concentration.',{right:2,span:0}),T('Double the length.',{right:2,span:1})],
   v=>{const c=1+2*(v.right||0),length=pick(v,'span',[1,2,4]),g=(c-3)/length,j=-g;
     return lab({c,length,g,j},[['Left concentration','3 mol/m³'],['Right minus left gradient',signed(g)+' mol/m³/mm'],['Signed flux',signed(j)+' µmol/(m² s)'],['Net direction',flowLabels[1+Math.sign(j)]]],
       'Positive x points right. Reverse the gradient, then vary distance at fixed endpoints.',
       'For a steady linear concentration profile with no bulk flow, J = −D Δc/L. Here D = 10⁻⁹ m²/s. Using millimetres and reporting micromoles cancels the powers of ten in this example. Moving markers illustrate random motion. The endpoint line shows concentration.');},
   N('Left 3, right 1 mol/m³, length 2 mm. With D = 10⁻⁹ m²/s, signed flux in micromoles per square metre per second?',1,'µmol/(m² s)',
     'The gradient is negative one per millimetre. The flux is positive.','Use right minus left.'),
   (i,rev)=>{const a=8+i,l=1+i%4,b=a+(i%3-1)*l,d=rev?2:1;
     return story(`A steady channel has left concentration ${a} and right concentration ${b} mol/m³. Length is ${l} mm. For this choice of units multiply minus the gradient per mm by ${d} to obtain flux in micromoles per square metre per second. ${rev?'A second channel is twice as long at identical endpoints.':'Use this channel.'} Positive is rightward.`,
       N(rev?'Signed flux in the second channel?':'Signed flux?',d*(a-b)/(l*(rev?2:1)),'µmol/(m² s)',
         'Subtract the right concentration from the left for positive rightward flux. Divide by the indicated path length and apply the given factor.','Check the length of the requested channel.'),
       select(i,'Net direction?',flowLabels[1+Math.sign(a-b)],flowLabels,
         'The minus sign makes the flux point down the gradient.','Compare concentrations at the two ends.'),fick(i));},
   ({intro,k,u,m})=>{
     const c=intro?1:m.c,l=intro?4:m.length,w=235+90*l,x=400-w/2,y=297-38*c;
     return guide(400,53,'Concentration along '+l+' mm')+plate(x-27,79,w+54,254)+
       line([x,183],[x+w,y],aqua,5)+point([x,183])+mark([x+w,y])+
       seq(32).map(j=>{const f=j/31,z=lerp(3,c,f);return j%5<z?glyph(x+w*f+11*sin(260*u+j*27),298-(j*31)%53+9*sin(260*u+j*38),6,white):'';}).join('')+
       (c===3?guide(400,404,'No net flux'):arrow([400+(c-3)*55,390],[400-(c-3)*55,390],amber,9))+
       guide(110,397,3,aqua)+guide(690,397,c,amber);
   },({x})=>stepDrag('right',3,x));

 const forecasts=(c,t)=>[Math.max(0,c*(1-t/2)),c*2**(-t),c/(1+t)];
 const validation=i=>Q(i,'Why reserve a later observation before fitting these curves?',
   'It tests predictions on data withheld from fitting.','It guarantees the true mechanism.','It makes all curves identical.',
   'Agreement on the fitting points is built in. Another independent time can discriminate predictions within the candidate set.','Distinguish fitting from checking.');
 run(54,'A sealed third reading','Fit three integrated rate laws to two readings and compare them on unseen evidence.',
   Q(1,'All three rate laws fit two readings exactly. Does that establish the reaction order?',
     'No, another discriminating reading is needed.','Yes, always choose first order.','Yes, choose the steepest curve.',
     'Different rate laws can match two chosen observations.','Think about the next time point.'),validation(1),
   [range('initial','Initial concentration',['12 mmol/L','24 mmol/L','36 mmol/L']),sel('file','Hidden record',['Sealed','A','B','C'])],
   [T('Open file A.',{initial:0,file:1}),T('Compare B.',{initial:0,file:2}),T('Compare C.',{initial:0,file:3})],
   v=>{const c=12*(1+(v.initial||0)),j=v.file||0,z=forecasts(c,2);
     return lab({c,j,z},[['At 0 s and 1 s',c+' and '+c/2+' mmol/L'],['At 2 s for orders 0, 1, 2',z.join(', ')+' mmol/L'],['Independent record',j?z[[2,0,1][j-1]]+' mmol/L':'Sealed']],
       'Read the forecasts before opening a file. Compare the diamond at two seconds with the three predicted endpoints.',
       'Time t is in seconds. Starting at C and matching C/2 at one second gives C(1−t/2), C·2^(−t), or C/(1+t) for zero, first or second order. Stop zero order at depletion. These simulated observations are exact. A match distinguishes these models only.');},
   N('A first-order trace halves each second from 12 mmol/L. What remains after two seconds?',3,'mmol/L',
     'Two halvings leave a quarter.','Apply the first-order fraction twice.'),
   (i,rev)=>{const c=24*(2+i),j=i%3,t=rev?3:2,y=forecasts(c,t)[j];
     return story(`An exact trace starts at ${c} mmol/L and reads ${c/2} mmol/L after one second. Candidate orders are zero, first and second. Stop zero order at depletion. At ${t} s the withheld reading is ${y} mmol/L. Use a constant absolute loss, a constant fractional loss or a linear reciprocal concentration respectively.`,
       N('First-order prediction at the withheld time?',c/2**t,'mmol/L','The fitted first-order curve halves each second.','Apply a repeated fraction.'),
       ...(rev?[N('Second-order prediction at that time?',c/(1+t),'mmol/L','Each second adds the initial reciprocal concentration to the current reciprocal.','Invert after adding the increments.')]:[]),
       select(i,'Which candidate fits the independent reading?',orders[j],orders,
         'At the withheld time, the zero-order model is depleted, the first-order model repeatedly halves and the second-order reciprocal grows linearly.','Compare all predictions at the same time.'),validation(i));},
   ({intro,k,u,m})=>{
     const j=intro?k===2?1:k===3?3:0:m.j,c=intro?24:m.c,pt=(t,n)=>[100+290*t,337-253*forecasts(c,t)[n]/c],colors=[white,aqua,amber];
     return guide(400,48,'Initial   '+c+' mmol/L')+axes(100,337,580,264)+
       seq(3).map(n=>curve(75,t=>pt(2*t*u,n),colors[n],5,['10 9','none','3 10'][n])).join('')+
       point(pt(0,0))+point(pt(1,0))+(j?mark(pt(2,[2,0,1][j-1])):guide(691,203,'?',amber))+
       [0,1,2].map(t=>guide(100+290*t,382,t+' s')).join('')+guide(400,429,'0 dashed    1 solid    2 dotted');
   },({x})=>stepDrag('initial',3,x));


 // Quantum and statistical models. The rigid rotor uses E/h in GHz.
 // The population instruments use separate finite teaching ladders.
 const rotor=(j,B)=>j*(j+1)*B;
 const rotorB=()=>sel('rotor','Rotational constant B',['1 GHz','2 GHz','3 GHz']);
 const quant=i=>Q(i,'What makes this ideal rotor spectrum discrete?',
   'Only certain angular momentum states are allowed.','The detector discards all intermediate energies.','Temperature fixes a unique rotation speed.',
   'A rigid linear rotor has E/h = BJ(J+1) with nonnegative integer J. Rotation is quantized.','Inspect which J labels appear.');
 function ladder(B,j,t,transition){
   const y=a=>341-18*rotor(a,1),from=y(j),to=y(j+1);
   const levels=seq(4).map(a=>{
     const c=a===j?aqua:a===j+1&&transition?amber:edge;
     return line([144,y(a)],[407,y(a)],c,6)+guide(81,y(a)+9,'J '+a,c===edge?white:c)+guide(465,y(a)+9,rotor(a,B),white);
   }).join('');
   const center=[635,226],f=transition?lerp(j,j+1,t):j,theta=15+80*t*Math.sqrt(f*(f+1)),
     left=rotation(center,theta,63),right=rotation(center,theta+180,63);
   return levels+(transition?arrow([305,from],[305,to],amber)+glyph(305,lerp(from,to,t),9,white):point([292,from])+circle([292,from],12+9*t,aqua,'none',2))+
     circle(center,101,edge,'none')+line(left,right,white,11)+glyph(...left,28,aqua)+glyph(...right,21,amber);
 }
 run(61,'The rotor ladder','Identify allowed rotational levels and their changing separation in a rigid linear rotor.',
   Q(0,'Are consecutive rigid-rotor energy gaps evenly spaced?',
     'No, the gaps grow with J.','Yes, every step is equal.','No, higher levels are always closer.',
     'Subtracting consecutive BJ(J+1) values gives 2B(J+1).','Compare successive gaps.'),quant(0),
   [range('j','Level J',[0,1,2,3]),rotorB()],
   [T('Select J = 1.',{j:1,rotor:0}),T('Select J = 2.',{j:2,rotor:0}),T('Double B.',{j:2,rotor:1})],
   v=>{const j=v.j||0,B=1+(v.rotor||0);
     return lab({j,B},[['Selected E/h',rotor(j,B)+' GHz'],['Next gap divided by h',2*B*(j+1)+' GHz'],['Magnetic substates',2*j+1]],
       'Compare the first two gaps. Change B and use the numerical scale to compare different rotors.',
       'Ideal linear rotor, no external field, no distortion. E/h = BJ(J+1), with J an integer starting at zero and B in frequency units. Each level has 2J + 1 magnetic substates. The ladder rescales with B. The spinning icon is illustrative, not a classical trajectory for a quantum state.');},
   N('B = 2 GHz and J = 2. What is E/h?',12,'GHz','Multiply B by J and J + 1.','Use the selected level, not the gap.'),
   (i,rev)=>{const B=fmt(1+.01*i),j=1+i%8;
     return story(`A linear rigid rotor has B = ${B} GHz. It is at J = ${j}. ${rev?'Consider the energy interval to the next level.':'Use the energy relative to the lowest level.'}`,
       N(rev?'Next gap divided by h?':'E/h for the selected level?',rev?fmt(rotor(j+1,B)-rotor(j,B)):fmt(rotor(j,B)),'GHz',
         'Compute BJ(J + 1) at each required level. For a gap, subtract the two energies in frequency units.','Distinguish level number from separation.'),quant(i));},
   ({intro,k,u,m})=>{
     const j=intro?k:m.j,B=intro?2:m.B;
     return guide(400,54,'Rotational levels   ·   E/h in GHz')+ladder(B,j,u,false)+guide(400,422,'B   '+B+' GHz',aqua);
   },({y})=>{
     const row=[341,305,233,125];
     return {id:'j',value:row.reduce((best,d,j)=>Math.abs(y*450-d)<Math.abs(y*450-row[best])?j:best,0)};
   });

 const zRule=i=>Q(i,'Why divide each level weight by the partition sum?',
   'It normalizes all level probabilities to sum to one.','It makes every level equally likely.','It removes degeneracy from the physics.',
   'The partition sum includes every allowed state once. Divide each combined level weight by that common sum.','First count states at each energy.');
 const factorLevels=[.25,.5,.75];
 const weightControl=()=>range('weight','Boltzmann factor for one gap',factorLevels);
 function populationBars(weights,t){
   const z=weights.reduce((a,x)=>a+x,0),n=weights.length;
   return weights.map((w,j)=>{const y=110+j*(n===2?198:111),f=w/z;
     return guide(93,y+27,'E'+j,j===0?aqua:amber)+panel(160,y,456,42,edge,navy)+
       panel(160,y,Math.max(1,456*f*t),42,j?amber:aqua,j?'@brass':glass)+guide(690,y+30,percent(f));
   }).join('');
 }
 run(62,'Normalize the weights','Build a two-level partition sum by counting the states at each energy.',
   Q(1,'Two levels have the same weight per state. Which has more total probability?',
     'The one with more states','The one with fewer states','They must have equal total probability.',
     'Multiply each weight by the number of distinct states at that energy.','Distinguish one state from the entire level.'),zRule(0),
   [weightControl(),sel('deg','Upper level degeneracy',[1,2,3])],
   [T('Use factor 0.5 with one state per level.',{weight:1,deg:0}),T('Double the upper state count.',{weight:1,deg:1}),T('Increase the Boltzmann factor.',{weight:2,deg:1})],
   v=>{const r=pick(v,'weight',factorLevels),g=1+(v.deg||0),z=1+r*g;
     return lab({r,g,z},[['Ground level weight',1],['Upper level weight',fmt(r*g)],['Partition sum Z',z],['Upper probability',percent(r*g/z)]],
       'Vary the number of upper states. Find two settings with equal overall probabilities.',
       'For a single molecule at thermal equilibrium, the nondegenerate ground state has relative weight 1. Each upper state has weight r = exp(−gap/kT). The upper level weight is gr and Z = 1 + gr. All upper states share one energy.');},
   N('Ground weight 1, three upper states of weight 0.5 each. Partition sum?',2.5,'weight units',
     'Add all four weights.','Count three copies of the upper weight.'),
   (i,rev)=>{const g=1+i%5,r=fmt(.1+i*.0008),z=fmt(1+g*r);
     return story(`The ground level has one state of weight 1. A higher level contains ${g} distinct ${g===1?'state':'states'}, each of weight ${r}. ${rev?'Report the combined upper probability to four decimal places.':'Only these two levels exist.'}`,
       N(rev?'Probability of the upper level?':'Partition sum?',rev?fmt(g*r/z):z,rev?'probability':'weight units',
         'Add every state weight for Z. Divide the total upper weight by Z for the combined probability.','Include the ground state in the denominator.'),zRule(i));},
   ({intro,k,u,m})=>{
     const r=intro?[.25,.25,.5,.75][k]:m.r,g=intro?k===0?1:3:m.g;
     return guide(400,49,'Two energy levels')+populationBars([1,r*g],u)+
       seq(g).map(j=>glyph(400+(j-(g-1)/2)*64,222,17,amber)).join('')+guide(400,420,'Upper states   '+g+'    ·    r   '+r,amber);
   },({x})=>stepDrag('weight',3,x));

 const gapRule=i=>Q(i,'What fixes the photon frequency for an allowed transition?',
   'The energy difference divided by Planck’s constant','The absolute energy of the upper level alone','Only the number of molecules',
   'The photon exchanges energy hν. The common zero of energy cancels in the difference.','Subtract the two levels first.');
 run(63,'The missing line','Match rotational absorption lines to allowed transitions and infer their frequencies.',
   Q(0,'An allowed transition doubles its energy gap. What happens to the photon frequency?',
     'It doubles.','It halves.','It stays fixed.',
     'Photon energy is proportional to frequency.','Use E = hν.'),gapRule(1),
   [range('j','Absorption step',['0 → 1','1 → 2','2 → 3']),rotorB()],
   [T('Select the second line.',{j:1,rotor:0}),T('Move to the third line.',{j:2,rotor:0}),T('Compare the third line at B = 2 GHz.',{j:2,rotor:1})],
   v=>{const j=v.j||0,B=1+(v.rotor||0),f=rotor(j+1,B)-rotor(j,B);
     return lab({j,B,f},[['Lower E/h',rotor(j,B)+' GHz'],['Upper E/h',rotor(j+1,B)+' GHz'],['Absorbed frequency',f+' GHz']],
       'Read the upper and lower energies. Match their difference to a frequency tick.',
       'Use an ideal polar linear rigid rotor. The electric dipole rotational absorption rule is ΔJ = +1 here. Frequency is ΔE/h = 2B(J + 1). Stick heights are arbitrary. The ladder is rescaled with B and the frequency axis is fixed.');},
   N('An allowed line joins levels with E/h of 4 GHz and 12 GHz. Photon frequency?',8,'GHz',
     'The energy difference divided by h is 12 minus 4.','Use the interval.'),
   (i,rev)=>{const B=fmt(1+i*.01),j=1+i%5,f=fmt(2*B*(j+1));
     return story(rev?`A polar linear rigid rotor absorbs at ${f} GHz for the step from J = ${j} to the next level. Use ideal rotational selection rules.`:
       `A polar linear rigid rotor has consecutive levels at E/h = ${fmt(rotor(j,B))} GHz and ${fmt(rotor(j+1,B))} GHz. Absorption between them is allowed.`,
       N(rev?'Rotational constant B?':'Absorbed frequency?',rev?B:f,'GHz','For adjacent levels the gap in frequency units equals 2B(J + 1).','Work with the difference of the two energies.'),gapRule(i));},
   ({intro,k,u,m})=>{
     const j=intro?[0,0,1,2][k]:m.j,B=intro?2:m.B,f=2*B*(j+1);
     return guide(400,48,'Energy / h   ·   GHz')+ladder(B,j,u,true)+line([119,392],[499,392],white,3)+
       seq(3).map(a=>{const x=119+40*B*(a+1);return line([x,391],[x,367],j===a?amber:edge,6);}).join('')+
       guide(649,407,f+' GHz',amber);
   },({x,values={}})=>stepDrag('j',3,x,(119+40*(1+(values.rotor||0)))/800,(119+120*(1+(values.rotor||0)))/800));

 const hotter=i=>Q(i,'For fixed energy levels, what does higher positive temperature do to an excited-to-ground weight ratio?',
   'It increases toward the degeneracy ratio.','It always forces all particles into the top level.','It sets the ground probability exactly to zero.',
   'The positive gap divided by kT shrinks. The Boltzmann factor approaches one from below while degeneracies stay fixed.','Compare weights before normalizing.');
 run(64,'Population shift','Predict how heating redistributes a normalized population over a finite ladder.',
   Q(1,'At high temperature must two unequally degenerate levels have equal total populations?',
     'No, the number of states still matters.','Yes, all levels are equally occupied.','Only the bottom level survives.',
     'At high temperature each state in the finite ladder approaches the same weight. More states can give a level more total population.','Count states within a level.'),hotter(0),
   [range('temp','Temperature',['150 K','300 K','600 K']),sel('deg','Top level degeneracy',[1,2,4])],
   [T('Warm to 300 K.',{temp:1,deg:0}),T('Warm to 600 K.',{temp:2,deg:0}),T('Give the top four states.',{temp:2,deg:2})],
   v=>{const T=pick(v,'temp',[150,300,600]),r=2**(-300/T),g=pick(v,'deg',[1,2,4]),z=1+r+g*r*r;
     return lab({T,r,g,z},[['Single-gap weight',fmt(r)],['Partition sum',fmt(z)],['Ground population',percent(1/z)],['Middle population',percent(r/z)],['Top population',percent(g*r*r/z)]],
       'Keep degeneracy fixed when comparing temperatures. Then examine what happens if the top contains several states.',
       'Three equally spaced levels have weights 1, r and gr² with gap/k = 300 ln 2 kelvin, so r = 2^(−300/T). Divide by their sum. The top-to-ground ratio rises on warming. Individual percentages are rounded. This finite ladder omits all other levels.');},
   N('Single-gap weight 0.5 and four top states. Combined top weight before normalization?',1,'weight units',
     'Square 0.5 because the top spans two gaps, then multiply by four.','Count both gaps.'),
   (i,rev)=>{const r=fmt(.2+i*.0006),g=1+i%5,z=1+r+g*r*r;
     return story(`A finite ladder has one ground state, one middle state and ${g} top ${g===1?'state':'states'}. Gaps are equal. ${rev?'Before warming, the single-gap factor is '+fmt(r*r)+'. After warming it is '+r+'.':'At the new temperature the single-gap factor is '+r+'.'} Use the final factor and round the requested value to four decimals.`,
       N(rev?'Final top population as a fraction?':'Final ratio of top to ground populations?',rev?fmt(g*r*r/z):fmt(g*r*r),rev?'probability':'ratio',
         'The combined top weight is the state count times the squared single-gap weight. Normalize for a probability. In a population ratio the common denominator cancels.','Read whether a ratio or fraction is requested.'),
       hotter(i),zRule(i));},
   ({intro,k,u,m})=>{
     const T=intro?[150,150,300,600][k]:m.T,g=intro?2:m.g,r=2**(-300/T);
     return guide(400,54,T+' K    ·    Three levels')+populationBars([1,r,g*r*r],u)+
       guide(400,426,'Top states   '+g,amber);
   },({x})=>stepDrag('temp',3,x));

})(typeof window==='undefined'?globalThis:window);
