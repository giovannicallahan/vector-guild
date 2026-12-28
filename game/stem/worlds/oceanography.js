/* Oceanography · U11-P03. Authored ocean examples. No compiler, code evaluation or external input. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A survey ship sends a sound pulse.|The echo returns from the bottom.|Another patch takes longer to answer.|How far did the sound travel?',
  12:'Beyond the beach lies a broad shelf.|Track its edge into deeper water.|The same drop can span different distances.|Which section has the steeper grade?',
  13:'A ship crosses the abyssal plain.|Depth readings change beneath the hull.|Compare the middle with both sides.|What shape hides beneath the surface?',
  14:'Two charts tell different underwater stories.|Our ship crosses the disputed area.|Match each sounding to its station.|Which chart fits the entire crossing?',
  21:'Sunlight warms the upper ocean.|A deeper layer stays cool.|Trace the change between the layers.|Where does temperature shift most rapidly?',
  22:'Fresh rain joins the surface layer.|The dissolved salts stay behind.|Another parcel loses water to evaporation.|Which parcel has the larger salt fraction?',
  23:'Two parcels share a reference pressure.|Cooling and freshening can act together.|Change one property at a time.|Which parcel would settle below?',
  24:'Cold runoff spreads across a bay.|Warmer seawater lies just below it.|Compare their temperatures and dissolved salts.|Can the colder layer stay above?',
  31:'A buoy rises on a passing crest.|A second crest follows behind.|Time several complete cycles together.|What interval separates neighboring crests?',
  32:'A pier rises above the harbor.|Water climbs the marked tide gauge.|Later the level drops again.|Which measurements define the tidal range?',
  33:'The waterline shifts across a beach.|The tide changes between visits.|A fixed marker records the sand edge.|Which shift belongs to the beach?',
  34:'A float records every ripple.|The harbor level changes more slowly.|Compare the peaks and troughs together.|Can you separate both signals?',
  41:'Wind pushes against the sea surface.|Small ripples carry that disturbance onward.|The wind strengthens over open water.|How does the surface stress change?',
  42:'A current moves across a rotating planet.|Follow the motion from above.|Now switch to the opposite hemisphere.|Which way does the current bend?',
  43:'The surface layer moves offshore.|A deeper parcel approaches the coast.|Reverse the transport near the surface.|How does the deeper flow respond?',
  44:'A steady wind follows the coastline.|Trace transport through the upper layer.|Switch hemispheres without changing the wind.|Where could deeper water rise?',
  51:'Carbon dioxide crosses the sea surface.|Molecules travel in both directions.|Compare pressures above and below.|Which side gains carbon overall?',
  52:'The ocean takes up carbon dioxide.|Some dissolved carbon changes chemical form.|Two records track the changing balance.|What happens to available carbonate?',
  53:'Sunlight reaches the upper ocean.|Particles sink below the bright layer.|Dissolved nutrients return at depth.|How would mixing change the profile?',
  54:'A profiler descends beneath the waves.|Light fades below the surface.|Two chemical readings change together.|Which explanation fits both measurements?',
  61:'Sunlight delivers energy to the ocean.|Shallow water shares it across less mass.|Now spread that energy deeper.|How much does each layer warm?',
  62:'A warm current crosses the basin.|Cooler water returns at depth.|Trace what enters and leaves.|Can the basin keep its volume?',
  63:'A warming ocean expands slightly.|Meltwater also arrives from land.|Follow the surface past the gauge.|Which process adds water mass?',
  64:'An ocean record shows rising water.|Several changes contribute to the total.|One contribution remains poorly measured.|What does the full budget allow?'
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
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','oc'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#oc'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U11-P03-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Oceanography',lines:lines[n].split('|'),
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
 const glyph=(x,y,r,c=aqua)=>circle([x,y],r,c,navy,3)+circle([x,y],r*.55,c,c,1);
 const plate=(x,y,w,h,c=edge)=>panel(x,y,w,h,c,'#081d32',18)+panel(x+6,y+7,w-12,h-14,'#24425b','none',12);
 const guide=(x,y,t,c=white)=>label(x,y,t,c,29);


 const series=(n,f)=>seq(n).map(f).join('');
 const ivory='#ffe5b9',coral='#ff9882',violet='#ccaeff',jade='#89e5cc',sea='#48bee1';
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


 // Small diagrams pair shape and color.
 const steel='#153151';
 const tag=(x,y,t,c=white)=>guide(x,y,t,c);
 const led=(p,u,c=amber)=>mark(p,c)+pulse(p,u,20,c);
 const tData=(a,b,x,c)=>[[1,0,a],[1,1,b],[x,1,c]];
 const at=(x,y,k,body,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${body}</g>`;
 const path=(d,c=edge,fill='none',width=4)=>`<path d="${d}" stroke="${c}" fill="${fill}" stroke-width="${width}"/>`;
 const cap=t=>tag(400,46,t,ivory);
 const foot=(v,intro)=>tag(400,417,intro?'Follow the markers':v,amber);
 const ice='#9bceff',deep='#123559',surface='#157895',sand='#9f6246',cream='#ffd3a2',green='#b2ee98';
 const ord=i=>i%3;
 const polarity=i=>i%2?1:-1;
 const az=(i,ask,a,b,names=['A','B','Equal'])=>choose(i,ask,names,a>b?0:a<b?1:2,'Use a common reference and compare signed quantities.','Check whether both records coincide.');
 const unit=(ask,value,why,hint)=>N(ask,fmt(value),'m',why,hint);
 const route=(points,u,c=aqua,w=5)=>{
   const t=u*(points.length-1),j=Math.min(points.length-2,Math.floor(t));
   return path('M'+points.map(p).join('L'),c,'none',w)+glyph(...mix(points[j],points[j+1],t-j),10,white);
 };
 const salt=(x,y,w,h,n,c=ivory)=>series(n,j=>circle([x+((j*83+19)%w),y+((j*67+11)%h)],2+(j%2),c,c,1));
 const water=(x,y,w,h,c=deep)=>panel(x,y,w,h,sea,c,3)+salt(x+5,y+5,w-12,h-12,Math.round(w*h/3500),'#569fbd')+line([x,y],[x+w,y],aqua,5);
 const ship=(x,y)=>at(x,y,1,
   region([[-68,-23],[65,-23],[39,4],[-49,4]],white,'@brass')+
   panel(-38,-48,59,24,white,'@metal',4)+series(3,j=>panel(-31+j*17,-42,10,11,ice,navy,2))+
   line([3,-49],[3,-66],white,4)+line([-12,-62],[16,-62],white,4));
 const sun=(x,y,u,r=27)=>at(x,y,1,circle([0,0],r,amber,'@brass')+series(12,j=>{
    const h=Math.PI*j/6+u*.6,v=[Math.cos(h),Math.sin(h)];
    return line(mul(v,r+6),mul(v,r+16),amber,4);
 }));
 const shore=(points,y=366)=>region([...points,[points.at(-1)[0],y],[points[0][0],y]],cream,sand,4);
 const synthetic='This is an idealized synthetic record. ';
 const box=(x,y,w,h,fill)=>panel(x,y,w,h,ice,fill,4);
 const motion=(a,b,t,c=amber)=>arrow(a,b,c,7)+circle(mix(a,b,t),9,white,navy,4);

 // Soundings follow the vertical ray down and back. Sections exaggerate relief.
 const given=(scene,q)=>({...q,ask:scene+' '+q.ask});
 const echo=i=>Q(i,'Why halve sound speed times the recorded interval?',
   'The sound crosses the depth twice','The vessel moves at half speed','The ocean has two distinct basins',
   'The echo clock includes both the descent and the return.','Trace every leg.');
 const depth=(t,v)=>unit('Depth below the transducer?',t*v/2,'Multiply the corrected two-way time by speed and halve the path.','Exclude any delay first.');
 const section=(y,x=380)=>water(55,155,690,207)+shore([[55,y+12],[x-75,y-8],[x,y],[x+132,y+13],[745,y-4]]);
 plan(11,'Beneath the hull','Recover water depth from a return time.',echo,
   Q(0,'At fixed sound speed, what does a later vertical return suggest?',
     'A deeper bottom','A shallower bottom','Only a taller ship','A longer route takes longer at fixed speed.','Consider path length.'),
   [['Echo time in s',.4,.8,1.2],['Speed in m/s',1500,1450]],tData('Double the echo time.','Change the assumed speed.',2,'Try a later echo.'),
   (a,b)=>{const t=fmt(.4*(1+a)),v=b?1450:1500,z=fmt(t*v/2);
     return [{t,v,z},[['Two-way time',t+' s'],['Total path',2*z+' m'],['Depth',z+' m']]];},
   'Follow the moving pulse to the bottom and back. Compare estimates at the same return time.',
   synthetic+'Assume one vertical ray, constant sound speed and a stationary ship. The drawing exaggerates vertical relief. Real sound speed can vary with pressure, salinity and temperature.',
   given('A 0.6 s return travels at 1500 m/s.',depth(.6,1500)),
   (i,r)=>{const t=fmt(.2+i/125),v=r?1450:1500;
     return story(`A vertical echo arrives after ${fmt(t+(r?.1:0))} s. Uniform speed is ${v} m/s. ${r?'Remove 0.1 s of logging delay.':'There is no delay.'}`,
      depth(t,v),echo(i));},
   ({z,t,v},u,k,intro)=>{const y=181+z*.17;
     return cap(t+' s  ·  '+v+' m/s')+section(y)+ship(380,155)+
       line([380,158],[380,y],ice,4,'7 7')+pulse([380,155+(y-155)*(1-Math.abs(1-2*u))],u,11)+
       arrow([544,160],[544,y],white,4)+foot(z+' m below hull',intro);});
 const shelf=i=>Q(i,'What marks a typical shelf break?',
   'A transition to steeper descent','The first passing crest','A change in compass direction',
   'The shallow, gently sloping shelf ends where the continental slope takes over.','Look at the change of grade.');
 const grade=(h,x)=>N('Mean descent in meters per kilometer?',fmt(h/x),'m/km','Divide the difference in depths by the horizontal distance.','Depth below water increases downward.');
 plan(12,'Edge of the shelf','Distinguish a shallow shelf from the adjacent continental slope.',shelf,
   Q(0,'The same depth increase spans half the distance. How does grade change?',
    'It doubles','It halves','It is unchanged','The denominator halves at fixed drop.','Compare descent per kilometer.'),
   [['Width in km',30,60,90],['Depth gain in m',90,180]],tData('Widen the shelf.','Increase its drop.',2,'Use the widest shelf.'),
   (a,b)=>{const x=30*(a+1),d=90*(1+b);
     return [{x,d},[['Width',x+' km'],['Drop',d+' m'],['Grade',d/x+' m/km']]];},
   'Trace the shelf from the shallow marker to its break. The slope beyond that marker is a separate segment.',
   synthetic+'Depth is positive downward. Grade here is depth increase divided by horizontal run. Vertical relief is exaggerated. Shelf widths and break depths vary among continental margins.',
   given('The shelf descends 120 m in 60 km.',grade(120,60)),
   (i,r)=>{const x=40+i%91,d=1+i%4,h=i%13+10;
      return story(`A shelf starts at ${h} m depth. It reaches ${h+x*d} m at a marker ${x} km away. ${r?`Continue another ${x} km with an extra drop of ${x*2} m. Use the full section.`:'Use this section.'}`,
       grade(d+(r?2:0),r?2:1),unit('Total depth increase?',x*(d+(r?2:0)),'Sum the changes along the full section.','Start at the first depth.'),shelf(i));},
   ({x,d},u,k,intro)=>{const end=[168+4*x,165+d*.36];return cap('Shelf   '+x+' km   ·   '+d+' m drop')+water(50,142,700,220)+
     shore([[50,81],[161,165],end,[end[0]+94,334],[750,342]])+route([[161,165],end],u)+mark(end)+foot(d/x+' m/km',intro);});
 const shape=['Local ridge','Local trough','Level segment'];
 const middle=(i,a,b)=>choose(i,'Which cross section best describes the center?',shape,b<a?0:b>a?1:2,
   'A smaller depth indicates a higher bed. Compare the center with both equal flanks.','Depth is positive downward.');
 const profile=(arr,j,u)=>{const pts=arr.map((d,i)=>[146+i*254,163+(d-1000)/20]);
   return water(54,150,692,216)+shore([[54,pts[0][1]],...pts,[746,pts[2][1]]])+ship(pts[j][0],150)+
     series(3,i=>line([pts[i][0],150],pts[i],i===j?amber:ice,4,'6 6')+point(pts[i]))+
     led(mix([pts[j][0],150],pts[j],u),u);};
 const reliefRule=i=>Q(i,'What does a single transect leave unresolved?',
   'How far the feature extends sideways','The sequence of sampled depths','Which station was visited first','A narrow line provides no full map of its surroundings.','Imagine a second track at right angles.');
 plan(13,'Mountains below','Identify submerged relief from the sign of a depth difference.',reliefRule,
   Q(0,'The bottom rises toward the ship. Which reading changes?',
    'Depth decreases','Depth increases','Depth is fixed','The distance between surface and bed shrinks.','Follow the water column.'),
   [['Center depth in m',2000,3000,4000],['Flank depth in m',3000,4000]],tData('Lower the center.','Lower both flanks.',2,'Match the outer stations.'),
   (a,b)=>{const x=2000+1000*a,y=3000+1000*b;
    return [{x,y},[['Left and right',y+' m'],['Center',x+' m'],['Center above flanks',y-x+' m'],['Section',shape[x===y?2:x<y?0:1]]]];},
   'Match the center to equal outer depths. A positive elevation difference puts the middle higher.',
   synthetic+'Broad flat deep regions can form abyssal plains. Mid-ocean ridges rise above nearby seafloor. The local shape alone does not establish a tectonic origin.',
   given('The flanks are 3200 m deep. The center is 3900 m deep.',middle(0,3200,3900)),
   (i,r)=>{const h=3000+i,d=(1-ord(i))*(100+i%200),x=h-d;
     return story(`Equal flanks lie ${h} m down. The middle instrument shows ${x+(r?12:0)} m. ${r?'Subtract 12 m of bias from the middle only.':'All readings are corrected.'}`,
       middle(i,h,x),unit('Center elevation relative to the flanks?',d,'Greater depth means lower elevation.','Subtract center depth from flank depth.'),reliefRule(i));},
   ({a,x,y},u,k,intro)=>cap('Flanks '+y+' m  ·  center '+x+' m')+profile([y,x,y],1,u)+foot(shape[x===y?2:x<y?0:1],intro));
 const match=i=>Q(i,'How can you discriminate between candidate transects?',
   'Sample where depths differ','Sample only where both match','Use the most colorful map',
   'A reading at a shared point does not distinguish the candidates.','Find a disputed point.');
 const charts=[[3000,2000,3000],[3000,4000,3000]];
 plan(14,'The missing sounding','Match a relief profile to a sequence of corrected soundings.',match,
   Q(0,'Two maps agree at both ends but differ in the middle. Can the endpoints alone select one?',
    'No, both fit those observations','Yes, always the deeper one','Yes, always the flatter one','A distinguishing observation must fall where the predictions differ.','Look for contrasts.'),
   [['Station','Left','Center','Right'],['Chart','A','B']],tData('Read the first center.','Switch charts.',2,'Compare a shared end.'),
   (a,b)=>[{z:charts[b][a]},[['Station',a+1],['Selected depth',charts[b][a]+' m'],['Other chart',charts[1-b][a]+' m'],['Chart difference',Math.abs(charts[b][a]-charts[1-b][a])+' m']]],
   'Pin the two centers and a shared station. The measured depths on both charts use the same vertical reference.',
   synthetic+'Read each track from left to right. Compare the profiles at matching positions. A common depth correction shifts every reading equally. Signed relief is flank depth minus center depth.',
   az(1,'Which chart gives a deeper center if A reads 2,000 m and B reads 4,000 m?',2,4),
   (i,r)=>{const h=3000+i,z=100+i%101,v=polarity(i),x=h-z*v,t=r?15:0;
     return story(`Measured depths are ${h+t}, ${x+t}, ${h+t} m. ${r?'Subtract 15 m from all readings.':'No correction is needed.'} Both charts fit the corrected ends. Center predictions are A ${h-z} m and B ${h+z} m.`,
       choose(i,'Which chart fits all observations?',['A','B','Both'],v>0?0:1,'Compare the corrected middle reading with each chart.','Use the same vertical reference.'),
       unit('Corrected center depth?',x,'Remove any stated bias from the measurement.','Use the middle station.'),middle(i,h,x),reliefRule(i));},
   ({a,b,z},u,k,intro)=>cap('Chart '+(b?'B':'A')+'   ·   station '+(a+1))+profile(charts[b],a,u)+foot(z+' m',intro),true);


 // The fixed-reference density example is deliberately linear and local.
 const flowNote='Reference density in kg/m³ is approximated by 1026 minus 0.2 times (temperature in °C minus 10), plus 0.8 times (practical salinity minus 35). This local toy rule compares parcels at equal reference pressure. Practical salinity has no units. Real seawater needs a nonlinear equation of state.';
 const rho=(t,s)=>fmt(1026-.2*(t-10)+.8*(s-35));
 const deg=(x,ask)=>N(ask,fmt(x),'°C','Subtract the deeper reading from the upper reading over the chosen span.','Compare temperatures across the same depth interval.');
 const thermo=i=>Q(i,'What identifies a thermocline?',
   'A rapid temperature change with depth','A large horizontal wave','The saltiest single reading',
   'The strongest vertical temperature gradient marks the transition here.','Compare change per meter.');
 const profilePlot=(v,j,u,c=amber)=>{
   const pts=v.map((x,i)=>[500+10*x,140+102*i]);
   return plate(432,84,299,280)+series(3,i=>line([460,140+102*i],[713,140+102*i],edge,3,'5 8'))+
     route(pts,u,c)+series(3,i=>point(pts[i],c))+pulse(pts[j],u,15,c);
 };
 plan(21,'Light over cold water','Compare temperature differences across equal depth intervals.',thermo,
   Q(0,'Only the surface warms. What happens to the temperature drop to a fixed colder layer?',
    'It grows','It shrinks','It reverses immediately','The first reading rises while the second stays fixed.','Compare upper minus lower.'),
   [['Surface in °C',14,16,18],['At 50 m in °C',12,10]],tData('Warm only the surface.','Cool the middle layer.',2,'Add more surface heat.'),
   (a,b)=>{const t=14+2*a,m=12-2*b;
     return [{t,m},[['Surface',t+' °C'],['At 50 m',m+' °C'],['At 100 m','8 °C'],['Top drop',t-m+' °C'],['Lower drop',m-8+' °C']]];},
   'The right profile plots temperature increasing to the right and depth increasing downward. Compare adjacent intervals.',
   synthetic+'The upper ocean often warms more than the depths. The position and strength of the thermocline vary by region, season and mixing.',
   deg(6,'A surface at 16 °C lies above 10 °C water. Temperature drop?'),
   (i,r)=>{const l=fmt(5+i/100),m=fmt(l+3),t=fmt(m+3+ord(i)-1),extra=r?.5:0;
    return story(`At equally spaced levels from top down, readings are ${t}, ${m}, ${l} °C. ${r?'Raise the middle temperature by 0.5 °C.':'Keep the readings as shown.'}`,
     deg(t-m-extra,'Temperature drop across the upper interval?'),deg(t-l,'Full temperature drop?'),
     az(i,'Where is the larger drop?',fmt(t-m-extra),3+extra,['Upper','Lower','Equal']),thermo(i));},
   ({t,m},u,k,intro)=>cap('Temperature   ·   °C')+sun(220,102,u)+
     [t,m,8].map((x,i)=>box(70,144+72*i,281,72,[surface,deep,'#112544'][i])+tag(211,192+72*i,x+' °C')).join('')+
     profilePlot([t,m,8],1,u)+foot('Top drop   '+(t-m)+' °C',intro));
 const dilution=i=>Q(i,'What changes when pure rain joins a closed salty parcel?',
   'Salt mass fraction decreases','New salt appears','The total mass stays fixed',
   'Added freshwater increases total mass while salt mass stays fixed.','Keep track of numerator and denominator.');
 const salinity=(x,m)=>N('New salt content per kilogram of solution?',fmt(x/m),'g/kg','Divide salt mass in grams by final solution mass in kilograms.','Only the water amount changes.');
 const droplet=(x,y)=>at(x,y,.7,path('M0 -24Q-28 8 -9 16Q0 23 9 16Q28 8 0 -24Z',ice,glass,4)+circle([-5,7],3,white));
 plan(22,'After the rain','Conserve salt while a water parcel gains or loses freshwater.',dilution,
   Q(0,'Water evaporates while all salt remains. Which quantity increases?',
    'Salt mass fraction','Mass of salt','Total mass','The same dissolved salt is shared across less solution.','Distinguish concentration from inventory.'),
   [['Freshwater change','Lose 1 kg','Unchanged','Gain 1 kg'],['Salt in g',315,330]],tData('Use the original mass.','Compare more salt.',2,'Add freshwater.'),
   (a,b)=>{const m=9+a,x=315+15*b;
    return [{m,x},[['Initial mass','10 kg'],['Final mass',m+' kg'],['Salt retained',x+' g'],['Salt mass fraction',fmt(x/m)+' g/kg']]];},
   'Compare the level in a fixed container with the retained salt mass. The dots symbolize dissolved salt.',
   synthetic+'This activity uses grams of salt per kilogram of total solution. The next activity uses practical salinity, a different conductivity-based measure. There is no salt loss during the modeled evaporation.',
   given('A 10 kg solution contains 350 g of salt.',salinity(350,10)),
   (i,r)=>{const m=30+i,s=31+ord(i),v=polarity(i);
     return story(`A parcel has mass ${m+v} kg including ${s*m} g of salt. ${v>0?'Remove':'Add'} ${r?3:1} kg of pure water. ${r?`Then ${v>0?'add':'remove'} 2 kg of pure water.`:'There is no other exchange.'}`,
      N('Final mass?',m,'kg','Combine the signed freshwater changes.','Salt is already included in the initial mass.'),salinity(s*m,m),dilution(i));},
   ({a,b,m,x},u,k,intro)=>{const y=355-m*18;
     return cap('Dissolved salt   '+x+' g')+plate(171,80,458,287)+water(183,y,434,355-y)+
       salt(202,y+10,387,329-y,40+15*b,ivory)+line([150,175],[650,175],white,3,'12 12')+
       (a===1?pulse([400,y+64],u,23):series(5,j=>droplet(250+j*74,109+(a===2?u:1-u)*(y-110))))+
       foot(fmt(x/m)+' g/kg',intro);});
 const density=i=>Q(i,'Why compare the parcels at the same reference pressure?',
   'To remove compression as a difference','To make salinity irrelevant','To force both temperatures to match',
   'Pressure itself changes density. Reference pressure lets temperature and salinity be compared.','Hold the third influence fixed.');
 const massQ=x=>N('Reference density from the classroom rule?',x,'kg/m³','Start at 1026. Subtract 0.2 per degree above 10 and add 0.8 per salinity step above 35. Negative changes reverse the sign.','Use each difference with its sign.');
 const parcels=(t,s,u,stack=false)=>{
   const x=rho(t,s),d=fmt(x-1026);
   return series(2,j=>{
     const y=stack?82+138*j:114,q=stack?96:76+351*j,w=stack?609:298,h=stack?132:232,r=j?1026:x;
     return box(q,y,w,h,j?deep:surface)+salt(q+16,y+12,w-35,h-24,j?28:18+5*(s-33),ice)+
       tag(q+w/2,y+h*.39,(j?'B   10':'A   '+t)+' °C   ·   '+(j?35:s))+
       tag(q+w/2,y+h*.75,r+' kg/m³',ivory);
   })+(stack?motion([70,216],[70,216+Math.sign(d)*77],u,amber):'')+pulse(stack?[400,216]:[400,224],u,14);
 };
 plan(23,'Density twins','Isolate salinity and temperature effects in reference density.',density,
   Q(0,'At common temperature and pressure, which of these parcels is denser?',
    'A parcel with more dissolved salt per kilogram','The fresher parcel','They must have equal densities','Dissolved salts usually increase seawater density.','Hold temperature fixed.'),
   [['Parcel A in °C',8,10,12],['Practical salinity of A',35,34]],tData('Match temperature.','Reduce salinity only.',0,'Cool the fresher parcel.'),
   (a,b)=>{const t=8+2*a,s=35-b,x=rho(t,s);
     return [{t,s,x},[['A temperature',t+' °C'],['A salinity',s],['A density',x+' kg/m³'],['B density','1026 kg/m³'],['A minus B',fmt(x-1026)+' kg/m³']]];},
   'Use B as a fixed comparison. The two numbers at the top of each parcel give temperature and practical salinity.',flowNote,
   given('A parcel at 12 °C has practical salinity 35.',massQ(rho(12,35))),
   (i,r)=>{const t=fmt(6+(i%80)/10),s=fmt(34+Math.floor(i/8)%21/10),w=r?.5:0;
     return story(`At common pressure A is ${t} °C with practical salinity ${s}. ${r?'Lower A’s salinity by 0.5.':'Leave A unchanged.'} Use 1026 − 0.2 × (temperature − 10) + 0.8 × (salinity − 35). B has density 1026 kg/m³.`,
       massQ(rho(t,s-w)),az(i,'Which parcel has greater reference density?',rho(t,s-w),1026),density(i));},
   ({t,s,x},u,k,intro)=>cap('Equal reference pressure')+parcels(t,s,u)+foot('A minus B   '+fmt(x-1026)+' kg/m³',intro));
 const stable=i=>Q(i,'What makes a column statically stable under a small vertical displacement?',
   'Denser water lies below lighter water','Temperature is identical everywhere','The surface is always saltier',
   'At the same reference pressure, a displaced light parcel tends to rise back through denser water.','Compare density rather than temperature alone.');
 const stability=(i,d)=>choose(i,'Classify the two-layer column.',['Stable','Unstable','Neutral in this model'],d<0?0:d>0?1:2,
   'A positive top-minus-bottom density difference places denser water over lighter water. Equal densities are neutral.','Sketch both densities in vertical order.');
 const densityDiff=d=>N('Upper minus lower density?',fmt(d),'kg/m³','Take the warmer or cooler contribution and the salinity contribution with their signs.','Both influences matter.');
 plan(24,'The cool surface lens','Explain a stable cool surface layer using density and salinity.',stable,
   Q(0,'Can you determine stability using only the temperatures of two seawater layers?',
     'No, salinity differences matter','Yes, cold water always sinks','Yes, warm water always sinks','Salt differences can offset or exceed the thermal effect.','Ask what else changes density.'),
   [['Surface temperature in °C',10,8,6],['Surface practical salinity',35,34]],tData('Cool the surface only.','Freshen that layer only.',2,'Cool it further.'),
   (a,b)=>{const t=10-2*a,s=35-b,d=fmt(rho(t,s)-1026);
    return [{t,s,d},[['Surface, A',rho(t,s)+' kg/m³'],['Lower, B','1026 kg/m³'],['Surface minus lower',d+' kg/m³'],['Initial state',d>0?'Unstable':d<0?'Stable':'Neutral']]];},
   'The diagram is a snapshot before mixing. Read temperature then practical salinity above each density. The arrow indicates whether the top parcel is lighter or heavier.',
   flowNote+' The lower parcel stays at 10 °C and salinity 35. Equal density is neutral in this simplified model. Other processes can still mix a stable column.',
   given('The upper parcel is 0.4 kg/m³ less dense than the lower parcel.',stability(0,-.4)),
   (i,r)=>{const t=fmt(.5+i*.004),w=fmt(t*.25+(ord(i)-1)*.1),d=fmt(.2*t-.8*w);
    return story(`Relative to the lower parcel, the top starts ${fmt(t+(r?1:0))} °C cooler and ${w} practical salinity steps fresher. ${r?'Warm the top by 1 °C first.':'Use these differences.'} Cooling adds 0.2 per degree and freshening subtracts 0.8 per step in kg/m³ at common pressure.`,
     densityDiff(d),stability(i,d),stable(i));},
   ({t,s,d},u,k,intro)=>cap('Surface above lower layer')+parcels(t,s,u,true)+foot('A minus B   '+d+' kg/m³',intro));


 // A point measurement combines a slow reference level and a short surface oscillation.
 const periodRule=i=>Q(i,'What defines the period at one buoy?','Time from one crest to the next','Distance between neighboring crests','Height from trough to crest',
   'Period measures elapsed time at a fixed point. Wavelength is a distance.','Keep the station fixed.');
 const period=(t,n)=>N('Wave period?',fmt(t/n),'s','Divide elapsed time by completed cycles.','Count spaces between crests.');
 const waves=(h,x,u,y=233)=>{
   const points=seq(121).map(j=>[54+j*5.75,y-h*Math.cos(2*Math.PI*((j-60)*x/120-u))]),p=points[60];
   return region([...points,[744,366],[54,366]],aqua,deep)+
    line([54,y],[744,y],ice,3,'9 8')+line([399,360],p,white,3,'6 5')+
    at(...p,1,circle([0,0],19,ivory,'@brass')+line([0,-52],[0,-12],white,5)+point([0,-54],amber))+
    led(points[18],u);
 };
 plan(31,'Counting the crests','Distinguish a cycle from a count of crest observations.',periodRule,
   Q(1,'From the first crest to the fifth, how many full cycles pass?','Four','Five','Six','Each pair of adjacent crests encloses one cycle.','Count the gaps.'),
   [['Period in s',4,6,8],['Amplitude in m',1,2]],tData('Slow the waves.','Change their height.',2,'Increase period again.'),
   (a,b)=>{const t=4+2*a,h=b+1;return [{t,h},[['Period',t+' s'],['Amplitude',h+' m'],['Wave height',2*h+' m'],['Four cycles',4*t+' s']]];},
   'Compare height and timing independently. The drawing compresses each example into one cycle and assumes equal crest speeds.',
   synthetic+'A sinusoidal wave has height twice its amplitude. The float follows the vertical displacement only. Real waves can include horizontal motion and dispersion.',
   given('The interval from crest one through crest five lasts 24 seconds.',period(24,4)),
   (i,r)=>{const t=4+i%8,n=4+Math.floor(i/8),y=r?6:0;
    return story(`A buoy records ${n+1} consecutive crests. The first is at ${y} s and the last at ${y+t*n} s. ${r?'Use the two clock readings.':'The clock started on the first crest.'}`,
     period(t*n,n),N('Complete periods between those crests?',n,'cycles','There is one fewer interval than crests.','Count gaps.'),periodRule(i));},
   ({h,t},u,k,intro)=>cap('Period '+t+' s  ·  amplitude '+h+' m')+waves(34*h,24/t,u)+foot('Height   '+2*h+' m',intro));
 const tide=i=>Q(i,'Which forcing primarily explains astronomical tides?',
   'Differential gravity of the Moon and Sun','A passing boat','The daily rain total',
   'The Moon and Sun pull differently across Earth. Basin shape affects local response.','Think of astronomical cycles.');
 const span=(x,y)=>unit('Tidal range?',x-y,'Subtract low water from high water using the same datum.','Check the signs.');
 const gauge=x=>box(x-10,84,20,278,'@metal')+series(12,j=>line([x-11,95+j*23],[x+(j%2?5:16),95+j*23],navy,4));
 plan(32,'The harbor staff','Read tidal range relative to a common datum.',tide,
   Q(0,'Both heights receive the same upward datum correction. Does the range change?',
    'No, the shift cancels','Yes, it doubles','Yes, it changes sign','Subtracting the same shift from itself gives zero.','Take the difference after the correction.'),
   [['High in m',1,2,3],['Low in m',0,-1]],tData('Raise high water.','Lower low water.',2,'Compare the largest range.'),
   (a,b)=>[{h:a+1,l:-b},[['High water',a+1+' m'],['Low water',-b+' m'],['Range',1+a+b+' m']]],
   'The boat moves from high water toward low water. The two dashed marks show the gauge readings.',
   synthetic+'Tidal range is high water minus adjacent low water. Many coasts have unequal successive tides. The moving surface compresses half a cycle.',
   given('High and low readings are 2 m and −1 m.',span(2,-1)),
   (i,r)=>{const h=fmt(.5+i*.005),l=-ord(i),x=r?.3:0;
    return story(`High water is ${h} m. Low water reads ${fmt(l+x)} m. ${r?'Subtract 0.3 m from low water only to match the high datum.':'The readings share a datum.'}`,span(h,l),tide(i));},
   ({h,l},u,k,intro)=>{const y=247-43*(h+(l-h)*(1-Math.cos(Math.PI*u))/2);
     return cap('High '+h+' m  ·  low '+l+' m')+water(55,y,690,364-y)+gauge(592)+
     [h,l].map(v=>line([74,247-v*43],[710,247-v*43],white,4,'12 8')).join('')+
     ship(245,y)+foot('Range   '+(h-l)+' m',intro);});
 const change=i=>Q(i,'What helps separate sand movement from a passing tide?',
   'Track a common elevation contour at repeat surveys','Keep only the highest observed crest','Choose a different vertical reference each time',
   'Comparable geometry needs a consistent reference. A moving waterline alone can mislead.','Use the same elevation.');
 const coast=(i,d)=>choose(i,'Where did the reference contour move?',['Seaward','Landward','No shift'],d>0?0:d<0?1:2,
   'A positive corrected shift points toward open water.','First remove the tide effect.');
 const shift=d=>unit('Corrected horizontal displacement?',d,'Observed change combines beach motion and the signed tidal contribution.','Subtract the tide effect.');
 plan(33,'Moving waterline','Recover a horizontal beach shift from a tide-biased view.',change,
   Q(0,'On a fixed sloping beach, higher water moves the waterline which way?','Landward','Seaward','Not at all',
    'The rising level intersects higher parts of the beach.','Find the shallow side.'),
   [['Sand shift in m',-2,0,2],['Tidal shift in m',0,-2]],tData('Hold the beach fixed.','Raise water level.',2,'Advance the beach.'),
   (a,b)=>{const d=2*a-2,t=-2*b;return [{d,t},[['Sand contour',d+' m'],['Tidal bias',t+' m'],['Waterline shift',d+t+' m']]];},
   'Land is left. The dashed line marks the old contour. Correct the new intersection for higher water.',
   synthetic+'Positive is seaward. A straight beach translates without changing slope. Both contributions here are horizontal distances. Actual beach shape and wave runup can change.',
   given('The waterline moved +1 m with a tide effect of −2 m.',shift(3)),
   (i,r)=>{const t=-(1+i%5),d=polarity(i)*(i+2),s=r?4:0;
    return story(`Positive is seaward. The waterline started at ${s} m and later lies at ${s+d+t} m. The horizontal tide effect is ${t} m. ${r?'Use the change between positions.':'Both use the original shoreline as zero.'}`,
     shift(d),coast(i,d),change(i));},
   ({d,t},u,k,intro)=>{const x=400+40*d,y=232+20*t;
     return cap('Land   ←   coast   →   sea')+water(50,y,690,367-y)+
       shore([[55,96],[x-230,117],[x+230,347],[742,353]])+line([400,111],[400,339],white,4,'8 8')+
       line([x+40*t,y],[740,y],aqua,5)+mark([x,232])+led([x+40*t,y],u)+foot('Waterline   '+(d+t)+' m',intro);});
 const signal=i=>Q(i,'Why pair a crest with a nearby trough?',
   'Opposite wave offsets cancel in their mean','Both must equal mean tide','Their sum removes the tide automatically',
   'For a symmetric oscillation about a steady baseline, opposite offsets have equal magnitude.','Take the midpoint.');
 const center=(h,l)=>unit('Underlying level?',.5*(h+l),'The mean of the crest and trough estimates the steady baseline.','Average the two extreme readings.');
 const amplitude=(h,l)=>unit('Wave amplitude?',.5*(h-l),'The full span is twice the amplitude.','Halve the difference.');
 plan(34,'Signals on a pier','Separate wave amplitude and a slowly varying tide in short windows.',signal,
   Q(1,'The tide rises while wave amplitude stays fixed. Which extreme moves upward?',
    'Both crest and trough','Only the crest','Neither extreme','The whole oscillation rises together.','Follow the midline.'),
   [['Slow level in m',-1,0,1],['Wave amplitude in m',1,2]],tData('Use the middle tide.','Increase amplitude.',2,'Raise the baseline.'),
   (a,b)=>{const h=a-1,x=b+1;return [{h,x},[['Crest',h+x+' m'],['Trough',h-x+' m'],['Midpoint',h+' m'],['Wave height',2*x+' m']]];},
   'Compare symmetric crests and troughs about the dashed line. Inspect effects of changing amplitude separately from tide.',
   synthetic+'Each short window treats the tide as fixed. The idealized wave is symmetric. Actual seas may need longer records to identify tides and separate storm or wind effects.',
   given('The crest stands at 4 m and trough at 0 m.',center(4,0)),
   (i,r)=>{const h=fmt(-2+i*.005),x=1+i%3,c=r?.5:0;
    return story(`A symmetric wave has crest ${fmt(h+x+c)} m and trough ${fmt(h-x+c)} m. ${r?'Subtract 0.5 m of gauge bias from both.':'Use both readings as given.'} The tide is steady during this wave.`,
     center(h+x,h-x),amplitude(h+x,h-x),signal(i));},
   ({h,x},u,k,intro)=>cap('Crest '+(h+x)+' m  ·  trough '+(h-x)+' m')+waves(32*x,3,u,218-32*h)+foot('Midpoint   '+h+' m',intro));


 // Directions are map bearings, countering the easy confusion between wind and integrated transport.
 const stress=i=>Q(i,'What does wind stress transfer to the sea?',
   'Horizontal momentum','A fixed volume of salt','Only heat and no momentum',
   'The atmosphere exerts a tangential force on the moving surface.','Think of a horizontal push per unit area.');
 const tau=(c,v)=>N('Stress magnitude?',fmt(c*v*v),'Pa','For constant coefficient, multiply that coefficient by speed squared.','Use speed relative to water.');
 const skin=()=>water(51,238,698,124)+series(10,j=>path('M'+(51+69*j)+' 238q16 -15 34 0t35 0',ice,'none',5));
 plan(41,'Wind across the bay','Model the stress from a given air speed relative to the water.',stress,
   Q(1,'At fixed drag coefficient and air density, doubling wind speed multiplies stress by what factor?',
    'Four','Two','One half','The ideal drag law uses the square of relative speed.','Multiply the speed factor by itself.'),
   [['Wind speed in m/s',5,10,15],['Combined coefficient',.001,.002]],tData('Double wind speed.','Increase drag.',2,'Increase wind speed again.'),
   (a,b)=>{const v=5*(1+a),c=.001*(1+b);return [{v,c},[['Relative wind',v+' m/s'],['Coefficient',c+' kg/m³'],['Stress',fmt(c*v*v)+' Pa']]];},
   'White arrows show wind. The gold arrow scales with the horizontal surface force per unit area.',
   synthetic+'Multiply the combined air-density and drag coefficient in kg/m³ by squared relative speed in m²/s². The result is in pascals. Real drag can depend on surface conditions.',
   given('Wind speed relative to water is 10 m/s. Use a combined coefficient of 0.001 kg/m³.',tau(.001,10)),
   (i,r)=>{const v=fmt(4+i*.02),c=i%2?.001:.002;
    return story(`Wind speed is ${fmt(v+(r?1:0))} m/s. The sea moves ${r?'at 1 m/s with the wind':'at zero speed'}. Use ${c} times relative speed squared for stress in pascals. Round to four decimal places.`,
     tau(c,v),stress(i));},
   ({v,c},u,k,intro)=>cap(v+' m/s  ·  coefficient '+c)+skin()+series(3,j=>motion([112,104+44*j],[124+26*v,104+44*j],u,white))+
      arrow([112,287],[112+1200*c*v*v,287],amber,10)+foot(fmt(c*v*v)+' Pa',intro));
 const coriolis=i=>Q(i,'What controls the side of horizontal Coriolis deflection?',
   'Hemisphere and heading','Water color','Time since the last wave',
   'In Earth’s rotating frame horizontal motion turns right in the north and left in the south.','Look forward along the initial direction.');
 const hemis=['Northern','Equator','Southern'];
 const bend=['Right','Neither','Left'];
 const turning=(i,j)=>choose(i,'Which way relative to the original heading?',bend,j,
   'For horizontal deflection the sign reverses across the equator. The equatorial horizontal term vanishes.','Look along the velocity.');
 const square=(a,b,u)=>{
   const v=b?1:-1,q=1-a,pts=seq(29).map(j=>{const t=j/28;return [400-q*v*110*t*t,225+v*(240*t-120)];});
   return circle([400,225],155,ice,deep)+series(5,j=>{
     const y=(j-2)*54,h=Math.sqrt(155**2-y**2);
     return line([400-h,225+y],[400+h,225+y],edge,3);
   })+path('M400 70Q219 224 400 380Q581 224 400 70Z',edge,'none',3)+
    arrow([400,225-v*120],[400,225+v*120],ice,4)+route(pts,u,amber,7)+tag(154,226,'N ↑')+tag(646,226,'E →');
 };
 plan(42,'Turning with Earth','Identify the side of the horizontal Coriolis deflection.',coriolis,
   Q(0,'A parcel heads north at a northern midlatitude. Which side is east?',
    'Its right','Its left','Behind the parcel','Looking north on a north-up map puts east to the right.','Face the direction of travel.'),
   [['Latitude','Northern','Equator','Southern'],['Initial motion','North','South']],tData('Visit the equator.','Reverse the initial heading.',2,'Visit the south.'),
   (a,b)=>[{j:a},[['Region',hemis[a]],['Heading',b?'South':'North'],['Turning side',bend[a]],['Map side',a===1?'Neither':(a===0)!==Boolean(b)?'East':'West']]],
   'Face the direction of travel. The thin line is the original heading and the highlighted track exaggerates the deflection.',
   synthetic+'This north-up map illustrates the initial horizontal Coriolis effect. A straight reference shows zero deflection at the equator in this local comparison. The curves do not integrate a full ocean current.',
   given('A current moves at a southern midlatitude.',turning(1,2)),
   (i,r)=>{const lat=fmt(.1+(i%790)*.1),j=ord(i),b=i%2===0,sg=(1-j)*(b?-1:1)*(r?-1:1);
    return story(`Records from ${lat}° north and south and from the equator are available. Use the ${['northern','equatorial','southern'][j]} record. Its parcel heads ${b?'south':'north'}. ${r?'Reverse that heading first.':'Keep that heading.'} The map is north up.`,
     turning(i,j),choose(i,'Which map side receives the initial horizontal deflection?',['East','Neither','West'],1-sg,
       'Face the corrected heading before choosing left or right on the map.','Locate east on the map.'),coriolis(i));},
   ({a,b},u,k,intro)=>cap(hemis[a]+'  ·  '+(b?'southbound':'northbound'))+square(a,b,u)+foot(bend[a]+' relative to heading',intro));
 const balance=i=>Q(i,'Why can surface transport offshore favor upwelling?',
   'Deeper water replaces the departing water','Salt vanishes directly into the wind','The sea floor rises with the air',
   'With limited lateral supply, continuity requires a compensating current from below.','Account for the departing surface water.');
 const vertical=(i,v)=>choose(i,'Which compensating motion is required?',['Upwelling','Downwelling','None'],v>0?0:v<0?1:2,
   'Surface export draws replacement water upward. Convergence drives downward motion in this box.','Net surface export is positive offshore.');
 const replacement=x=>N('Signed upward volume per interval?',x,'m³','Use net horizontal export, with positive sign for upward motion.','Assume no storage change.');
 const coastFlow=(v,u)=>{
    const going=v>0,x=550+Math.abs(v)*6;
    const pts=[[x,302],[311,302],[221,256],[221,174],[298,144],[x,144]];
    if(!going)pts.reverse();
    return water(102,111,637,250)+shore([[54,80],[109,94],[146,238],[288,329],[736,349]])+
     (v?route(pts,u,going?aqua:amber,9)+arrow(pts[4],pts[5],white,5)+arrow(pts[2],pts[3],white,4):pulse([410,216],u,50))+
     tag(601,226,'Sea')+tag(110,172,'Land',ivory);
 };
 plan(43,'Water from below','Relate net surface transport to vertical replacement.',balance,
   Q(0,'Water converges at a closed coast. Which motion balances it at steady state?',
    'Downward flow','Only upward flow','Permanent volume gain','Convergence supplies the water carried downward.','There is no storage increase.'),
   [['Offshore volume in m³',0,10,20],['Onshore volume in m³',0,10]],tData('Export surface water.','Add offsetting inflow.',2,'Increase export.'),
   (a,b)=>{const v=10*(a-b);return [{v},[['Surface export',a*10+' m³'],['Surface import',b*10+' m³'],['Upward replacement',v+' m³']]];},
   'Follow the circulation arrow. Both surface volumes refer to the same time interval. Only the net motion is shown.',
   synthetic+'The control volume stores no extra water. There is no alongshore motion in this example. The diagram shows a return path within a small cross section.',
   given('A steady coastal box exports 12 m³ more surface water than it imports.',vertical(0,12)),
   (i,r)=>{const x=i+10,y=x+ord(i)-1,z=r?polarity(i)*3:0;
    return story(`Surface water exported is ${x} m³, imported is ${y} m³. ${r?`Include another ${Math.abs(z)} m³ of ${z>0?'export':'import'}.`:'No other horizontal flows occur.'} The volume stays fixed.`,
     replacement(x-y+z),vertical(i,x-y+z),balance(i));},
   ({a,b,v},u,k,intro)=>cap('Out '+a*10+' m³   ·   in '+b*10+' m³')+coastFlow(v,u)+foot('Upward   '+v+' m³',intro));
 const ekman=i=>Q(i,'Which transport does the ideal right-angle Ekman rule describe?',
    'Transport integrated through the wind-driven layer','Velocity of every surface parcel','Motion along the sea floor',
    'Currents turn with depth. Their integral follows this simplified rule away from the equator.','Separate a depth integral from one surface velocity.');
 const sideQ=(i,v)=>choose(i,'Where is the integrated transport directed?',['East','West','None'],v>0?0:v<0?1:2,
    'Face downwind. Turn right in the north or left in the south for the ideal layer transport.','Identify the hemisphere, then the bearing.');
 const coastMap=(w,d,u)=>water(66,83,670,280)+region([[65,81],[220,83],[177,171],[206,287],[173,363],[65,363]],cream,sand)+
    tag(124,220,'Land',ivory)+tag(642,340,'Sea')+tag(635,126,'N ↑')+
    (w?motion([398,218+110*w],[398,218-110*w],u,white)+motion([398,218],[398+164*d,218],u,amber):pulse([398,218],u,58))+
    series(6,j=>line([258,112+43*j],[284,112+43*j],ice,4));
 plan(44,'Follow the coastline','Infer coastal upwelling from wind, hemisphere and shoreline orientation.',ekman,
   Q(0,'If land is west and the ocean is east, which direction is offshore?',
    'East','West','Parallel to the coast','Offshore points away from land.','Start at the coast.'),
   [['Wind toward','North','South','Calm'],['Hemisphere','Northern','Southern']],[[1,0,'Reverse the wind.'],[1,1,'Change hemisphere.'],[0,1,'Turn the wind north.']],
   (a,b)=>{const w=[1,-1,0][a],d=b?-w:w;return [{w,d},[['Open water','East'],['Integrated transport',d>0?'East':d<0?'West':'None'],['At shore',d>0?'Upwelling':d<0?'Downwelling':'No wind effect']]];},
   'White marks the downwind direction. Gold marks the integrated current. Compare it to the sea side of the coastline.',
   synthetic+'This steady, ideal Ekman model applies outside the equatorial zone. Turn 90 degrees right of the wind in the Northern Hemisphere and left in the Southern Hemisphere for depth-integrated transport. Offshore transport implies upwelling if no other flow compensates. Real coasts also have tides and complex geometry.',
   given('In the Northern Hemisphere, wind blows toward the north.',sideQ(0,1)),
   (i,r)=>{const h=i%2===0,w=Math.floor(i/2)%2===0,sea=i%3!==0,d=h===w?1:-1,x=5+i;
    return story(`In the ${h?'Northern':'Southern'} Hemisphere a steady wind blows toward the ${w?'north':'south'}. Open water is ${sea?'east':'west'} of land. The integrated transport magnitude is ${x} m³ per interval. ${r?'An opposing flow cancels 2 m³ per interval.':'No opposing flow occurs.'} Volume stays fixed.`,
     sideQ(i,d),vertical(i,sea?d:-d),replacement((sea?d:-d)*(x-(r?2:0))),ekman(i));},
   ({w,d,b},u,k,intro)=>cap((b?'Southern':'Northern')+'   ·   '+(w?w>0?'toward north':'toward south':'calm'))+coastMap(w,d,u)+
     foot(d>0?'Offshore':d<0?'Onshore':'No transport',intro));


 // Pressure and chemical series are supplied observations, never inferred from one another.
 const gas=i=>Q(i,'Which difference drives net carbon dioxide exchange here?',
   'Air minus surface-water partial pressure','Water depth minus wave height','Ocean area minus salinity',
   'At fixed positive transfer coefficient the pressure difference sets the sign.','Check the same gas on both sides.');
 const uptake=(i,d)=>choose(i,'Net direction of carbon dioxide transfer?',['Into sea','Into air','No net transfer'],d>0?0:d<0?1:2,
   'Carbon dioxide moves on balance toward lower equivalent partial pressure. Equal pressures still allow molecular exchange.','Compare the two pressures.');
 const co2=(x,y,k)=>at(x,y,k,line([-18,0],[18,0],white,6)+circle([0,0],10,white,steel)+circle([-18,0],9,rose,coral)+circle([18,0],9,rose,coral));
 plan(51,'Across the air gap','Infer net carbon dioxide transfer from partial pressures.',gas,
   Q(0,'Equal partial pressures mean what in this model?',
    'Equal opposing rates','No molecules ever cross','Only air loses carbon','Opposing molecular exchanges can cancel in the average.','Compare net and gross movement.'),
   [['Air in µatm',390,410,430],['Surface water in µatm',410,420]],tData('Balance both sides.','Increase water pressure.',2,'Raise air pressure.'),
   (a,b)=>{const x=390+20*a,y=410+10*b;return [{x,y},[['Air',x+' µatm'],['Water',y+' µatm'],['Air minus water',x-y+' µatm'],['Net',x===y?'Balanced':x>y?'Into sea':'Into air']]];},
   'Compare opposing arrows across the surface. The additional arrow marks the net direction.',
   synthetic+'Use carbon dioxide partial pressures in microatmospheres. The water value is the equilibrium gas pressure corresponding to its dissolved state. Assume constant positive transfer coefficient. Molecular sketches and directional arrows are schematic.',
   given('Air is at 390 µatm, surface water at 420 µatm.',uptake(0,-30)),
   (i,r)=>{const x=fmt(360+i/10),y=fmt(x+10*(ord(i)-1)),bias=r?5:0;
     return story(`Air reads ${x} µatm and surface water reads ${fmt(y+bias)} µatm for carbon dioxide. ${r?'Subtract 5 µatm from the water reading only.':'No corrections apply.'}`,
       N('Air minus corrected water pressure?',fmt(x-y),'µatm','A positive difference drives net ocean uptake.','Keep the order.'),uptake(i,x-y),gas(i));},
   ({x,y},u,k,intro)=>cap('Carbon dioxide   ·   µatm')+water(58,207,684,160)+
     tag(157,151,'Air '+x)+tag(587,313,'Water '+y)+
     motion([326,92],[326,323],u,aqua)+motion([444,323],[444,92],u,amber)+
     co2(240,151+114*u,x/350)+co2(547,266-114*u,y/350)+
     (x===y?'':x>y?arrow([284,175],[284,244],aqua):arrow([488,244],[488,175],amber))+
     foot('Air minus water   '+(x-y)+' µatm',intro));
 const acid=i=>Q(i,'What does ocean acidification describe?',
   'A sustained decrease in pH','A requirement that pH fall below seven','An increase in carbonate in every parcel',
   'Acidification refers to a decline. Seawater can remain alkaline as pH falls.','Compare the change with the starting point.');
 const carbonate=(i,d)=>choose(i,'How did measured carbonate change?',['Decreased','Increased','Unchanged'],d<0?0:d>0?1:2,
   'Use measured ion amounts. A pH value alone does not supply a unique carbonate concentration.','Compare late minus early.');
 const carbonUnit=(d,prompt)=>N(prompt,fmt(d),'µmol/kg','Use the measured amount per kilogram.','Subtract initial from final.');
 const ion=(x,y,k,u)=>at(x,y,k,series(3,j=>{
    const a=j*2*Math.PI/3+.28*u,v=[Math.sin(a)*54,Math.cos(a)*54];
    return line([0,0],v,white,8)+circle(v,18,rose,coral);
 })+circle([0,0],21,ivory,navy)+tag(0,10,'C'));
 plan(52,'Alkaline yet changing','Separate a change in pH from the absolute value and a measured carbonate record.',acid,
   Q(1,'A long-term average falls from pH 8.2 to 8.1. Which description fits?',
    'A decline while still alkaline','A shift below seven','An increase in pH','The value stays above seven even though it decreases.','Compare the numbers directly.'),
   [['Stage','Early','Middle','Late'],['Series','A','B']],tData('Read the middle date.','Change series.',2,'Compare a later date.'),
   (a,b)=>{const ph=fmt(8.2-.1*a),x=210+12*b-a*(14+4*b);
     return [{ph,x},[['Starting pH','8.2'],['Measured pH',ph],['Carbonate',x+' µmol/kg'],['Carbonate change',-a*(14+4*b)+' µmol/kg']]];},
   'Each dated record supplies a pH and a separate amount of carbonate. Compare both series at the same date.',
   synthetic+'Dissolved carbon dioxide can increase hydrogen ions and convert carbonate to bicarbonate. The pH scale is logarithmic. The examples hold other influences roughly fixed. The ion drawing represents one carbonate ion.',
   given('A carbonate record changes from 218 to 199 µmol/kg.',carbonate(0,-19)),
   (i,r)=>{const x=fmt(160+i/10),d=polarity(i)*(5+i%8),b=r?10:0;
    return story(`Two coastal observations have pH 8.2 then 8.1. Carbonate readings are ${x} then ${fmt(x+d+b)} µmol/kg. ${r?'Reduce the second reading by 10 µmol/kg.':'Both readings are final.'} Other conditions can vary.`,
      carbonUnit(d,'Carbonate change, final minus initial?'),carbonate(i,d),
      Q(i,'Do the two observations establish the cause of the pH change?','No, other factors can vary','Yes, the date alone explains it','Yes, carbonate alone fixes the cause','Two observations can show change without isolating its cause.','Consider omitted variables.'));},
   ({a,b,ph,x},u,k,intro)=>cap('Series '+(b?'B':'A')+'   ·   '+['Early','Middle','Late'][a])+water(63,99,674,258)+ion(242,211,1.43,u)+
     tag(247,339,'CO₃²⁻')+tag(543,191,'pH   '+ph)+tag(543,259,x+' µmol/kg',ivory)+foot('Carbonate ion',intro));
 const nutrient=i=>Q(i,'What can return dissolved nutrients to dark water?',
    'Breakdown of sinking organic matter','Sunlight alone acting at all depths','Wind adding the same amount everywhere',
    'Organic matter exported from above can release nutrients as it is broken down at depth.','Follow sinking material.');
 const pool=x=>N('Final upper nitrate concentration?',fmt(x),'µmol/L','Weight the two initial concentrations by their final volume fractions.','The volume is unchanged.');
 const column=(a,b,u)=>{
   const v=[a,b];return water(60,107,679,256)+box(63,108,673,91,surface)+sun(157,100,u,20)+
     series(2,j=>salt(84,139+j*111,342,65,Math.round(3*v[j]),ivory)+tag(581,164+j*146,v[j]+' µmol/L'))+
     series(5,j=>mark([187+j*47,149+185*((u+j*.19)%1)],cream));
 };
 plan(53,'Below the sunlit layer','Follow exported material and a mixing budget.',nutrient,
   Q(0,'What can lower nitrate in a productive surface layer?',
    'Uptake into organic matter','Gravity acting only on dissolved nitrate','All water becoming pure',
    'Production can consume dissolved nutrients while deeper breakdown returns them.','Trace where the nutrient goes.'),
   [['Replacement','None','Quarter','Half'],['Deep nitrate in µmol/L',12,20]],tData('Replace a quarter.','Use richer deep water.',2,'Replace half.'),
   (a,b)=>{const d=12+8*b,x=4+(d-4)*a/4;return [{d,x},[['Initial upper','4 µmol/L'],['Inflow',d+' µmol/L'],['Replaced fraction',a/4],['Final upper',x+' µmol/L']]];},
   'Track sinking particles. Read the nitrate values for the newly mixed surface layer and its deep supply.',
   synthetic+'This surface box exchanges equal volumes with a large reservoir. Partial replacement leaves some original water in place. Exclude reactions during this short exchange. Profiles differ with circulation and nutrient supply.',
   given('A surface box at 4 µmol/L replaces half its volume with water at 12 µmol/L.',pool(8)),
   (i,r)=>{const x=fmt(.5+i*.004),d=12+ord(i)*4,v=r?.25:.5;
     return story(`Nitrate starts at ${x} µmol/L near the surface and ${d} µmol/L below. Replace ${r?'a quarter':'half'} of the upper volume with the deeper water. Ignore reactions.`,
       pool(x+v*(d-x)),nutrient(i));},
   ({d,x},u,k,intro)=>cap('Nitrate   ·   two layers')+column(x,d,u)+foot('Surface   '+x+' µmol/L',intro));
 const link=i=>Q(i,'Why avoid assigning one cause from a profile alone?',
    'Water masses and mixing can also differ','A profile contains no observations','Oxygen has no relation to respiration',
    'Water transported from elsewhere can import a very different chemical signature.','Ask whether both samples have the same history.');
 const linked=(i,d)=>choose(i,'Does the deeper record fit nitrate gain paired with oxygen loss?',
   ['Both signs match','Only nitrate gain matches','Only oxygen loss matches'],d,
   'Aerobic breakdown can consume oxygen while regeneration restores dissolved nutrients. Compare both observed directions.','Check deep minus surface for both.');
 plan(54,'Two signals in the dark','Evaluate a proposed explanation against paired oxygen and nitrate observations.',link,
   Q(0,'Aerobic breakdown consumes which dissolved gas?','Oxygen','Argon','Helium','Aerobic respiration uses oxygen.','Think of the electron acceptor in respiration.'),
   [['Depth','Surface','Middle','Deep'],['Station','West','East']],tData('Descend at the west station.','Cross to the east.',2,'Read the deepest pair.'),
   (a,b)=>{const x=4+6*a,o=260-50*a+65*b*a;
     return [{x,o},[['Surface nitrate','4 µmol/L'],['Surface oxygen','260 µmol/L'],['Nitrate',x+' µmol/L'],['Oxygen',o+' µmol/L']]];},
   'Compare nitrate and oxygen at the same depth. The triangle follows nitrate. The circle follows oxygen.',
   synthetic+'The two profiles use separate horizontal scales increasing rightward. Sinking organic matter can be respired at depth, regenerating nutrients while using oxygen. Oxygen can also enter through ventilation. These profiles cannot prove the local cause.',
   given('Nitrate increases by 6 while oxygen decreases by 40 in matching units.',linked(0,0)),
   (i,r)=>{const j=ord(i),x=fmt(5+i*.01),y=250+i%20,d=j===2?-3:4,o=j===1?10:-30,b=r?15:0;
    return story(`Surface nitrate and oxygen are ${x} and ${y} µmol/L. Deeper readings in the same order are ${fmt(x+d)} and ${y+o+b} µmol/L. ${r?'Subtract 15 from deeper oxygen only.':'Both readings are corrected.'}`,
     N('Oxygen change, deep minus surface?',o,'µmol/L','Subtract surface oxygen from corrected deep oxygen.','Use the second reading in each pair.'),
     linked(i,j),link(i));},
   ({x,o,a,b},u,k,intro)=>{const pts=seq(3).map(j=>[555+(-50+65*b)*j*1.7,131+100*j]);
    return cap((b?'East':'West')+'   ·   depth profile')+water(64,84,672,281)+route(pts,u,ice)+
     route([[123,131],[197,231],[271,331]],u,amber)+circle(pts[a],14,white,navy)+
     at(123+74*a,131+100*a,1,region([[0,-17],[15,11],[-15,11]],ivory,amber))+
     foot('△ Nitrate '+x+'   ○ Oxygen '+o,intro);});


 // Heat, volume and sea-level contributions are distinct budgets.
 const storage=i=>Q(i,'Why can a deep layer warm less than a shallow layer for equal heat input?',
   'More water shares the energy','The specific heat must be zero','The deeper layer receives no energy',
   'At fixed specific heat, greater mass means greater total heat capacity.','Compare energy per kilogram.');
 const warming=x=>N('Temperature rise?',fmt(x),'°C','Divide net energy in kilojoules by mass and specific heat.','Subtract any loss before dividing.');
 plan(61,'Where the heat goes','Distinguish stored energy from temperature rise.',storage,
   Q(0,'With fixed water mass and specific heat, what does twice the net energy do?',
    'Doubles the rise','Halves the rise','Forces freezing','A constant heat capacity makes the temperature response linear.','Compare the energy per kilogram.'),
   [['Mass in kg',100,200,400],['Heat in kJ',800,1600]],tData('Double the mass.','Double net heat.',2,'Mix across more water.'),
   (a,b)=>{const m=100*2**a,q=800*(1+b),x=q/(4*m);return [{m,q,x},[['Water mass',m+' kg'],['Energy',q+' kJ'],['Heat capacity',4*m+' kJ/°C'],['Rise',x+' °C']]];},
   'The shaded layer shares one energy input. Change its mass and the heat transferred independently.',
   synthetic+'Approximate seawater specific heat as 4 kJ per kilogram per degree Celsius. Net heat equals mass times specific heat times temperature change. No phase change or other exchange occurs.',
   given('Net energy is 800 kJ for 200 kg at 4 kJ per kilogram per degree.',warming(1)),
   (i,r)=>{const m=200+i,x=1+i%4,y=r?200:0;
     return story(`A layer of ${m} kg receives ${4*m*x+y} kJ. ${r?'It loses 200 kJ.':'There are no losses.'} Use 4 kJ per kilogram per degree Celsius.`,
       warming(x),storage(i));},
   ({m,q,x},u,k,intro)=>cap(m+' kg  ·  '+q+' kJ')+water(68,174,669,187)+box(68,174,669,45*m/100,surface)+
     sun(162,118,u)+series(q/400,j=>motion([271+90*j,94],[271+90*j,189],u,amber))+
     line([69,174+45*m/100],[738,174+45*m/100],white,3,'9 8')+foot('Rise   '+x+' °C',intro));
 const circulation=i=>Q(i,'How can balanced volume still carry net heat into a basin?',
   'Incoming and outgoing temperatures differ','Every parcel must stay in place','Equal volumes imply equal temperatures',
   'For equal mass fluxes, warmer water entering than leaving carries net heat inward.','Consider temperature as well as flow.');
 const net=x=>N('Volume gain over one interval?',x,'m³','Subtract outgoing from incoming volume, including all branches.','Count water that leaves only once.');
 plan(62,'The return branch','Balance inflow and return flow before interpreting ocean heat transport.',circulation,
   Q(0,'In a steady basin with one inlet and one outlet, what must be equal?',
    'Volume entering and leaving','Temperatures at both openings','The depths of both currents',
    'With no other water exchange or expansion, a fixed volume requires matching transports.','Compare the water budget.'),
   [['Inflow in m³',10,15,20],['Return in m³',10,15]],tData('Add more inflow.','Match the outflow.',2,'Increase inflow further.'),
   (a,b)=>{const x=10+5*a,y=10+5*b;return [{x,y},[['Warm input',x+' m³'],['Cool return',y+' m³'],['Volume gain',x-y+' m³'],['Balanced',yesNo(x===y)]]];},
   'Arrow widths encode volume per interval. Compare the upper warm inflow and the deeper cool outflow.',
   synthetic+'Use constant-density volume accounting over one interval. This basin can temporarily store extra water. Actual overturning involves buoyancy, wind, mixing and geography. This is a budget illustration.',
   given('A basin receives 16 m³ and returns 12 m³.',net(4)),
   (i,r)=>{const x=100+i,y=x+ord(i)-1,z=r?i%2+1:0;
    return story(`A basin receives ${x} m³ and returns ${y-z} m³ in one interval. ${r?`An additional ${z} m³ leaves through another outlet.`:'There are no other branches.'} Ignore volume expansion.`,net(x-y),
     N('Return required for zero storage change?',x,'m³','The total return must balance inflow.','Use all branches together.'),circulation(i));},
   ({x,y},u,k,intro)=>cap('Warm in   ·   cool out')+water(76,102,647,251)+
     arrow([114,166],[566,166],cream,x)+arrow([566,298],[114,298],ice,y)+
     path('M570 166C686 166 686 298 570 298',aqua,'none',7)+
     glyph(114+432*u,166,11,ivory)+glyph(566-432*u,298,11,white)+
     tag(321,133,x+' m³')+tag(321,265,y+' m³')+foot('Gain   '+(x-y)+' m³',intro));
 const mass=i=>Q(i,'Which process adds mass to the ocean?',
   'Meltwater arriving from land ice','Thermal expansion alone','A passing swell alone',
   'Adding meltwater changes the inventory. Warming an isolated parcel changes its volume while retaining its mass.','Ask whether water enters from outside.');
 const mm=(x,prompt)=>N(prompt,fmt(x),'mm','Add signed contributions in common sea-level equivalents.','Keep negative contributions negative.');
 const floe=(x,y,k)=>at(x,y,k,region([[-68,0],[-44,-23],[-36,-63],[-8,-49],[11,-83],[61,-51],[72,0]],ice,'@metal')+
    region([[-36,-63],[-8,-49],[11,-83],[61,-51],[31,-37],[12,-52],[-9,-18]],white,white,3));
 const iceView=(x,y,u)=>{
   const level=262-7*(x+y);
   return water(75,level,652,360-level)+shore([[49,161],[250,161],[321,229],[361,337],[727,355]])+
     floe(156,157,1-y*.035)+line([373,262],[729,262],ivory,4,'10 10')+gauge(648)+
     (y?series(3,j=>droplet(306+35*j,127+((u+.3*j)%1)*(level-124))):'')+
     sun(499,103,u)+series(x,j=>arrow([418+39*j,294],[418+39*j,264-7*x],amber,4));
 };
 plan(63,'Two routes to higher water','Separate expansion and land-ice contributions in common sea-level units.',mass,
   Q(0,'A fixed mass expands in an ideal basin with vertical walls. Which quantity increases?',
    'Mean depth','Mass of water','Basin area','With area fixed, a larger volume needs a deeper column.','Imagine a straight-sided tank.'),
   [['Expansion in mm',0,2,4],['Land melt in mm',0,3]],tData('Warm the ocean.','Include land melt.',2,'Increase expansion again.'),
   (a,b)=>[{x:2*a,y:3*b},[['Expansion',2*a+' mm'],['Land melt equivalent',3*b+' mm'],['Mean rise',2*a+3*b+' mm']]],
   'Read the gauge relative to its dashed starting level. The land-ice value is already converted to a rise over the ocean area.',
   synthetic+'Thermal expansion redistributes the same mass over more volume. Runoff from land ice adds water mass. Assume a fixed ocean area and ignore regional changes in gravity or land elevation.',
   given('Expansion contributes 2 mm and land ice 4 mm.',mm(6,'Total mean rise?')),
   (i,r)=>{const t=fmt(.1+i*.01),x=1+ord(i),v=r?-1:0;
    return story(`Expansion contributes ${t} mm and land melt contributes ${x} mm. ${r?'A storage change on land removes 1 mm.':'Other exchanges are zero.'} All values use the same ocean area.`,
     mm(t+x+v,'Total mean rise?'),mm(x+v,'Net contribution from mass changes?'),mass(i));},
   ({x,y},u,k,intro)=>cap('Heat '+x+' mm  ·  melt '+y+' mm')+iceView(x,y,u)+foot('Total   '+(x+y)+' mm',intro));
 const budget=i=>Q(i,'What does a nonzero residual tell you?',
   'The listed terms do not close the budget','It proves one unique missing mechanism','All instruments must be broken',
   'A residual can reflect omitted processes, approximation or measurement error.','Separate an imbalance from a cause.');
 const residual=(i,d)=>choose(i,'How does measured rise compare with listed contributions?',
    ['Greater','Lower','Equal'],d>0?0:d<0?1:2,'A positive residual means the measured total exceeds the listed sum.','Use the signed difference.');
 plan(64,'Closing the sea-level budget','Partition a rise, retain a signed residual and state what remains unknown.',budget,
   Q(0,'Observed rise is smaller than the listed total. What is the sign of observed minus listed?',
     'Negative','Positive','Exactly zero','A smaller minuend yields a negative result.','Preserve the stated order.'),
   [['Observed in mm',5,7,9],['Land melt in mm',3,5]],tData('Read the middle rise.','Revise land melt.',2,'Use the last observation.'),
   (a,b)=>{const x=5+2*a,y=3+2*b,d=x-4-y;return [{x,y,d},[['Observed',x+' mm'],['Expansion','4 mm'],['Land melt',y+' mm'],['Observed minus listed',d+' mm']]];},
   'The top bar is observed. The lower bar stacks heat and melt from left to right. Compare with the vertical marker.',
   synthetic+'Use the same time interval, reference and area on both sides. The residual is observed rise minus the signed sum of listed terms. A missing term can be inferred only if the other terms are exhaustive and exact.',
   given('Observed rise is 6 mm. Expansion is 4 mm and runoff is 3 mm.',residual(0,-1)),
   (i,r)=>{const x=fmt(.5+.01*i),y=2+i%5,c=r?-1:0,d=ord(i)-1,z=fmt(x+y+c+d);
    return story(`The observed change is ${z} mm. Thermal expansion is ${x} mm and land melt is ${y} mm. ${r?'Include a land storage term of −1 mm.':'No other terms are listed.'}`,
      mm(x+y+c,'Sum of listed contributions?'),mm(d,'Observed minus listed?'),residual(i,d),budget(i));},
   ({x,y,d},u,k,intro)=>cap('Sea level   ·   millimeters')+plate(63,91,674,263)+
    box(105,125,x*63,70,deep)+tag(222,171,'Observed')+
    box(105,239,252,70,sand)+box(357,239,y*63,70,surface)+tag(224,285,'Heat')+tag(357+y*31.5,285,'Melt')+
    line([105+x*63,104],[105+x*63,327],white,4,'8 7')+led([105+x*63,105+222*u],u)+foot('Residual   '+d+' mm',intro));

})(typeof window==='undefined'?globalThis:window);
