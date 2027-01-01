/* Plant Ecology · U05-P05. Symbolic models with invented records. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'One valley contains several smaller climates.|Follow the trail beneath the trees.|Now compare the nearby open slope.|Which difference survives a matched comparison?',
  12:'From above, two tree crowns overlap.|Look down through the square grid.|Some ground lies beneath both crowns.|How much ground is covered altogether?',
  13:'The hillside changes under our feet.|One side has many coarse fragments.|The other holds a finer surface.|Which observations describe the ground itself?',
  14:'Two trails cross different habitats.|Compare their shade and moisture readings.|The trails have different numbers of stops.|How can we compare them fairly?',
  21:'Light reaches a layered canopy.|Some passes through to shorter plants.|Compare nearby patches at the same height.|Can a shadow alone establish competition?',
  22:'Rainfall looks similar across these hills.|Water moves through the landscape unevenly.|Compare the remaining stores below the surface.|Which record supports a difference in availability?',
  23:'Two slopes contain the same mineral total.|Only some appears in the available pool.|Compare that smaller share between slopes.|Does the total tell the whole story?',
  24:'The trail grows wetter toward the stream.|It also passes under thicker shade.|Now open a second trail record.|Which comparisons separate these two changes?',
  31:'A valley separates two patches.|Some traveling seeds reach the farther side.|Other suitable patches remain empty.|Does absence prove the habitat is unsuitable?',
  32:'A low shrub shelters a smaller plant.|Shade can soften a harsh exposure.|But sheltered patches may differ already.|Which evidence would support a benefit?',
  33:'Two neighbors share a patch of light.|Their crowns reach across the same space.|Compare their outcomes with matched references.|Which signs fit competition between them?',
  34:'A cluster appears around older shrubs.|One explanation starts with seed arrival.|Another begins after the seeds arrive.|Can the same pattern fit both stories?',
  41:'One landscape changes across the years.|A low cover gives way to shrubs.|Follow each group along the timeline.|Must another valley follow the same path?',
  42:'A storm crosses the ridge.|The canopy opens in scattered patches.|Compare the footprint with the local loss.|Are extent and severity the same?',
  43:'The green cover begins to return.|A meter approaches its earlier reading.|The groups beneath it have changed.|What would count as recovery here?',
  44:'Three sites have different histories.|One snapshot orders them by age.|Another archive follows a single place.|Which record shows change at that site?',
  51:'A map highlights past plant records.|Each site has two climate readings.|A boundary encloses the recorded values.|Does that boundary prove a tolerance limit?',
  52:'The atlas shows a sharp range edge.|Beyond it lies a similar climate.|A barrier interrupts the route between them.|Which limit can the map establish?',
  53:'A changing climate reaches the valley.|Sheltered pockets warm at different rates.|Find places that retain the earlier conditions.|What makes a refuge only a candidate?',
  54:'Two projections move a climate boundary.|The maps agree in some places.|Other cells change with the scenario.|Which areas carry the greatest uncertainty?',
  61:'Several observations cluster on one hillside.|A distant hillside has fewer marks.|Compare the number of points and places.|How independent is the evidence?',
  62:'Two maps use the same ground grid.|One counts places with any cover.|The other measures the area covered.|Why can these summaries disagree?',
  63:'A landscape changes with the seasons.|The archive returns to familiar landmarks.|Some dates are missing from the record.|Which comparisons preserve place and season?',
  64:'Two reserves report different cover values.|One hillside contributes many more observations.|Try giving each hillside equal weight.|Which conclusion survives a change in weighting?'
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
 const fmt=x=>Math.round(x*10000+1e-10)/10000;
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
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','pe'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#pe'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U05-P05-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Plant Ecology',lines:lines[n].split('|'),
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i)),
     draw({time=0,mode='intro',values={},data,motion=true}={}){
       const t=Math.min(16,Math.max(0,time)),k=Math.min(3,Math.floor(t/4)),intro=mode==='intro';
       const u=intro&&motion?Math.min(1,(t-k*4)/4):1;
       return stage(n,paint({intro,k,u,m:(data||mission.experiment(values)).model}));
     }};
 }

 const rad=Math.PI/180,sin=a=>Math.sin(a*rad),cos=a=>Math.cos(a*rad);
 const run=(n,title,goal,prediction,reason,controls,trials,experiment,guide,caseStudy,paint,drag)=>{
   city(n,{title,goal,prediction,reason,controls,trials,experiment,guide:[guide],
     transfer:i=>caseStudy(i,false),advanced:i=>caseStudy(i,true),paint,...(drag?{drag}:{})});
 };
 const stepDrag=(id,len,x,from=.1,to=.9)=>({id,value:Math.max(0,Math.min(len-1,Math.round((x-from)/(to-from)*(len-1))))});

 const pos=(x,y,a)=>'translate('+x+' '+y+') rotate('+fmt(a)+')';
 const rotation=(a,t,r)=>add(a,[r*cos(t),r*sin(t)]);
 const badge=([x,y],name,c=white,r=26)=>circle([x,y],r,c,navy)+label(x,y+10,name,c,30);

 const select=(i,ask,key,keys,why,clue)=>Q(i,ask,key,...keys.filter(k=>k!==key),why,clue);
 const glyph=(x,y,r,c=aqua)=>circle([x,y],r,c,c,2)+fade(circle([x+r*.06,y+r*.15],r*.79,navy,navy,0),.32)+
   fade(circle([x-r*.28,y-r*.34],r*.39,white,white,0),.65)+circle([x-r*.45,y-r*.42],r*.13,white,white,0);
 const guide=(x,y,t,c=white)=>label(x,y,t,c,29);
 const signed=n=>(n>0?'+':'')+fmt(n);


 const series=(n,f)=>seq(n).map(f).join('');
 const path=(d,fill='none',stroke=aqua,width=4)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
 const ellipse=([x,y],rx,ry,c=aqua,fill=navy,width=3)=>'<ellipse cx="'+fmt(x)+'" cy="'+fmt(y)+'" rx="'+fmt(rx)+'" ry="'+fmt(ry)+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+width+'"/>';
 const ivory='#ffe5b9',coral='#ff9882',violet='#ccaeff',jade='#89e5cc',sea='#48bee1';
 const pulse=(p,t,r=22,c=amber)=>fade(circle(p,r+12*t,c,'none',4),1-.64*t);

 const abs=Math.abs;
 const yesNo=x=>x?'Yes':'No';
 const trendValues=['Increase','Decrease','No change'];
 const delta=x=>trendValues[x>0?0:x<0?1:2];
 const choose=(i,prompt,keys,q,why,clue)=>select(i,prompt,keys[q],keys,why,clue);
 const lime='#a7ec80',spruce='#429c78',bark='#bb875b',sand='#ecd3a2',mist='#c8f1ff';
 const leaf=(x,y,r,angle=-35,c=lime)=>{
   const silhouette=path('M0 0 Q34 -70 128 0 Q44 64 0 0Z','#23775c',c,3)+
     path('M0 0 Q34 -70 128 0 Q51 -8 0 0Z','#498f53',c,1.6)+
     path('M0 0 Q60 -7 127 0','none',ivory,2.8)+
     series(5,i=>{const d=16+16*i;return line([d,-2],[d+14,18-1.5*i],c,1.8)+line([d,-2],[d+18,-24+2*i],c,1.8);});
   return group(silhouette,pos(x,y,angle)+' scale('+fmt(r/128)+')');
 };
 const sun=(x,y,t,r=32)=>fade(circle([x,y],r*1.68,amber,'#d39936',0),.16)+
   series(12,i=>line(rotation([x,y],i*30+17*t,r*1.28),rotation([x,y],i*30+17*t,r*1.57),amber,4))+glyph(x,y,r,amber);
 const soil=(x,y,w,h,wet=.4)=>{
   const base=panel(x,y,w,h,'#a67757','#694840',14)+series(23,i=>{
     const q=[x+20+73*i%(w-42),y+14+41*i%(h-32)];
     return ellipse(q,i%2?8:14,i%2?6:8,bark,i%2?'#86563d':'#452d32',2);
   });
   return base+(wet?fade(panel(x,y+h*(1-wet),w,h*wet,aqua,'#2487bb',11),.54):'');
 };
 const bubble=(p,c=sea,r=11)=>circle(p,r,c,'#0b2943',3)+fade(circle(add(p,[-r*.31,-r*.32]),r*.24,mist,mist,0),.82);
 const streak=(a,b,f,c,t)=>arrow(a,b,c,6)+series(f,i=>glyph(...mix(a,b,(i+t)/(f+.25)),6,white));
 const dash=(a,b)=>line(a,b,white,3,'9 10');
 const pin=(a,u,c=amber)=>mark(a,c)+pulse(a,u,24,c);
 const ribbon=(x,y,w,h,c)=>panel(x,y,w,h,c,navy,10)+fade(panel(x+5,y+5,w-10,h-10,c,c,8),.35);
 const winner=(a,b)=>a===b?2:a>b?0:1;
 const S=(x,y,t,c=white)=>guide(x,y,t,c);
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


 const pct=x=>two(100*x)+'%';
 const places=['A','B','Equal'];
 const result=(i,ask,a,b)=>choose(i,ask,places,winner(a,b),'Compare the same measure in both records.','Use the requested quantity on its stated scale.');
 const sequence=(i,ask,x)=>select(i,ask,delta(x),trendValues,'Compare the final value with its starting value.','Subtract the earlier value.');
 const tData=(a,b,x,y)=>[[1,0,a],[1,1,b],[x,1,y]];
 const inference=i=>Q(i,'What caution belongs with this comparison?',
   'Other site differences could matter','The first site is automatically the cause','Any two sites represent the whole region',
   'An association between observations does not isolate the process that produced it.','Think of an unrecorded difference between locations.');
 const rangeRule=i=>Q(i,'If a plant has no record at a site, does that prove it cannot survive there?',
   'No, dispersal or observation can limit records','Yes, absence proves a physiological boundary','Yes, all suitable places must be occupied',
   'Arrival, history, species interactions and detection can limit recorded distribution.','Separate a record of presence from the potential to persist.');
 const tree=(x,y,s=1,t=1,color=lime)=>{
   const b=6*sin(t*164);
   return group(path('M-17 0 L-6 -145 L8 -155 L17 0Z','#855237',sand,2)+
     series(6,i=>{const a=i%2?1:-1,p=[a*(27+5*i)+b,-158+12*i],q=[0,-109+12*i];
       return line(q,p,bark,9)+ellipse(p,31+i*1.8,39+i*2,color,i%2?'#237760':'#19654a',2)+
         fade(ellipse(add(p,[-9,-11]),16,21,color,color,1),.33);})+
     ellipse([b,-172],35,42,color,'#367e50')+leaf(b-10,-167,32,-62,color),pos(x,y,0)+' scale('+s+')');
 };
 const ground=(x,y,w,h)=>ribbon(x,y,w,h,edge)+series(6,j=>curve(32,t=>[x+10+(w-20)*t,y+35+(h-62)*j/5+16*sin(557*t+17*j)],'#417171',1.8));
 const hills=(s=0)=>region([[0,282],[176,154],[247,199],[463,63+s],[670,243],[800,150],[800,450],[0,450]],edge,'#194760',2)+
   region([[0,265],[294,310],[577,244],[800,307],[800,450],[0,450]],jade,'#285e4b',4);
 const pebble=(x,y,r)=>group(region([[-19,4],[-9,-12],[11,-8],[21,8],[2,12]],sand,'@metal',1.8),pos(x,y,0)+' scale('+r+')');
 const pinAt=(p,x,u,c=amber)=>line(p,add(p,[0,-27]),c,4)+badge(add(p,[0,-47]),x,c,21)+pulse(p,u,13,c);
 const box=(x,y,size,c,fill)=>panel(x+3,y+3,size-6,size-6,c,fill,5);
 const grid=(x,y,w,h,s,draw)=>series(w*h,j=>draw(x+s*(j%w),y+s*Math.floor(j/w),s,j));
 const terrain=(x,y,w,h,wet,t)=>ground(x,y,w,h)+fade(curve(42,v=>[x+21+v*(w-42),y+h*.49+h*.13*sin(500*v+10*t)],aqua,wet*3),.48);
 const smallBush=(x,y,s=1,c=lime)=>group(series(5,i=>leaf(0,0,61+9*(i%2),-167+38*i,c)),pos(x,y,0)+' scale('+s+')');
 const row=(x,y,w,n,s,c=lime)=>series(n,i=>smallBush(x+w*(i+.5)/n,y,s,c));
 const tags=(l,r,c=aqua)=>S(194,420,l,c)+S(603,420,r,amber);
 const pairLabels=['A and B','A and C','B and C'];
 const edges=[[0,1],[0,2],[1,2]];
 const byPair=(a,data)=>edges[a].map(i=>data[i]);
 const compareRule=i=>Q(i,'Why standardize the observations?',
   'To compare like measurements','To remove every possible confound','To make every sample size identical',
   'A common measurement definition reduces one source of bias. Site selection can still matter.','Ask whether both values describe the same quantity.');
 // 1 · Matched observations on the valley map.
 const monthRule=i=>Q(i,'What would confound a comparison of two places?',
   'One reading at dawn and the other at noon','The same measurement units','Simultaneous readings at the same height',
   'Time of day can change the reading even if the location stays the same.','Look for a second change.');
 const transect=(j,k,u,wet=false)=>{
   const h=[315,311,298,278,268],xs=[103,246,394,551,693];
   return hills()+sun(680,65,u,27)+series(4,i=>tree(78+i*78,289+8*i,.87-.1*i,u))+
     (wet?curve(35,t=>[566+185*t,310+14*sin(t*360)],sea,23):'')+
     graph(xs.map((x,i)=>[x,h[i]+26]),white,4,'8 8')+
     series(5,i=>circle([xs[i],h[i]+26],7,white,navy,2))+
     pinAt([xs[j],h[j]+26],j+1,u,k?amber:aqua);
 };
 plan(11,'A cooler corner','Compare a local microclimate with a nearby open reference at matched times.',monthRule,
   Q(1,'What can distinguish a local microclimate from the regional average?',
     'A shaded patch records a different air temperature','All sites must have identical readings','A map uses a larger font',
     'Conditions close to the ground or under a canopy can differ from a regional estimate.','Think of shade at a single point.'),
   [['Station','Under trees','Edge','Open'],['Time','Dawn','Noon']],tData('Read the edge at dawn.','Compare the edge at noon.',2,'Move into the open.'),
   (a,b)=>{const temp=[[12,11,10],[16,19,23]][b][a];return [{temp},[['Time',b?'Noon':'Dawn'],['Air temperature',temp+' °C'],['Difference from open',signed(temp-(b?23:10))+' °C']]];},
   'Move across the dashed trail. Compare temperatures using the same time and sensor height.',
   'Microclimate describes local conditions. These matched fictional readings show local differences that change with time. Shade and temperature can be associated without a single cause being established.',
   N('Under trees 16 °C, open site 23 °C. Trees minus open?',-7,'°C','Sixteen minus twenty-three gives a negative contrast.','Preserve order.'),
   (i,r)=>{const a=14+i%8,b=a+2+i%5,c=1+Math.floor(i/5)%2;
     return story(`On day ${i+1}, simultaneous readings at equal height were ${a} °C under trees and ${b} °C in the open. ${r?'The open sensor read '+c+(c===1?' degree':' degrees')+' too high. Correct it.':'No sensor correction applies.'}`,
       N('Under trees minus open?',a-b+(r?c:0),'°C','Correct the biased reading before subtracting.','Keep the order of subtraction.'),monthRule(i),inference(i));},
   ({a,b,temp},u)=>transect(2*a,b,u)+S(399,416,(b?'Noon':'Dawn')+'    ·    '+temp+' °C',b?amber:aqua),true);
 const crownRule=i=>Q(i,'How should ground beneath two crowns count toward combined cover?',
   'Once','Twice','It should be excluded',
   'Combined projected cover is the union of the footprints. Each ground location contributes at most once.','Follow a vertical line from above.');
 const crownMap=(a,b,u)=>{
   const start=4-a,cells=grid(150,83,10,5,50,(x,y,z,j)=>{
     const l=j%10<4,r=j%10>=start&&j%10<start+4;
     return box(x,y,z,l?aqua:r?amber:edge,l?'#246f63':r?'#795127':'#183746')+
       (l?circle([x+25,y+25],12,aqua,'none',4):'')+
       (r?line([x+9,y+40],[x+41,y+10],amber,5):'');
   });
   return cells+S(400,54,'Top view   ·   50 equal cells')+S(400,403,b?'Combined footprint':'Ring A   ·   Slash B',b?aqua:ivory)+
     (b?panel(146,79,(8-a)*50+8,258,white,'none'):panel(148+50*start,79,201,258,amber,'none'))+
     pin([174+50*start,106+200*u],u);
 };
 plan(12,'Overlapping crowns','Measure projected canopy cover by the union of crown footprints.',crownRule,
   Q(0,'Which view matches projected canopy cover?','Directly above the ground','A side view of trunk heights','A count of stems',
     'The footprint is the vertical projection of each crown.','Choose the view with horizontal area.'),
   [['Shared columns',0,1,2,3],['Highlight','Crown B','Union']],tData('Overlap one column.','Highlight the union.',3,'Compare three shared columns.'),
   (a,b)=>[{},[['Area A and B separately','20 cells each'],['Both',5*a],['Union',40-5*a],['Projected cover',pct((40-5*a)/50)]]],
   'Drag to change overlap while keeping the two crowns the same size. Rings and slashes can share a cell.',
   'These tile footprints are schematic. Combined cover equals A plus B minus their overlap, divided by ground area. The fraction of sky obscured at one viewpoint is a different quantity.',
   N('Of 100 cells, A covers 40, B covers 30 and 10 overlap. Combined cover?',60,'%','Forty plus thirty minus ten gives sixty covered cells.','Remove the double count only.'),
   (i,r)=>{const k=i+1,a=36*k,b=27*k,s=2*k+i%7,n=100*k;
     return story(`A map contains ${n} equal cells. Crowns A and B cover ${a} and ${b} cells. They overlap in ${s}. ${r?'Describe the open area.':'Report the combined covered area.'}`,
       N(r?'Open cells?':'Covered cells?',r?n-a-b+s:a+b-s,'cells','Subtract overlap once. Open area is the complement.','Use the full map as the boundary.'),crownRule(i));},
   ({a,b},u)=>crownMap(a,b,u),true);
 const substrateRule=i=>Q(i,'What does a surface fragment count establish directly?',
   'The sampled surface composition','The entire soil depth','The amount of rainfall last year',
   'An observation of the surface alone cannot reveal the deeper profile.','Stay at the scale of the drawing.');
 const bed=(a,b,u)=>{
   const n=[3,7,12][a];
   return soil(113,175,574,173,.05+b*.42)+series(15,i=>{
     const x=138+i*37;
     return i<n?pebble(x,154,1):series(4,j=>glyph(x+12*(j%2)-6,146+12*Math.floor(j/2),5,sand));
   })+S(400,62,'Surface observations',ivory)+S(400,412,b?'Damp record':'Drier record',aqua)+pin([138+37*(n-1),155],u);
 };
 plan(13,'What lies beneath','Classify surface composition separately from observed moisture.',substrateRule,
   Q(0,'Which observation describes substrate rather than weather?','A high share of coarse fragments','A wind speed','The time of sunrise',
     'Substrate is the supporting material at a site.','Look at the ground.'),
   [['Coarse marks',3,7,12],['Moisture','Drier','Damp']],tData('Count another surface.','Keep composition and change moisture.',2,'Read a coarser surface.'),
   (a,b)=>{const n=[3,7,12][a];return [{n},[['Coarse marks',n],['Fine marks',15-n],['Moisture',b?'Damp':'Drier']]];},
   'Each of 15 positions shows either a large fragment or a cluster of fine dots. Compare two moisture states on the same surface.',
   'Substrate structure can influence water movement, but this atlas only records surface categories. It supplies no direct measurement of infiltration or deep water.',
   N('Seven of fifteen positions show coarse fragments. How many are fine?',8,'positions','All fifteen have one of two marks.','Subtract the coarse positions.'),
   (i,r)=>{const n=17+3*i,x=3+i,y=2+i%3;
     return story(`Of ${n} positions, ${x} show coarse material. ${r?y+' other positions are unclassified and could be coarse or fine.':'Every other position is fine.'} All classified records use one category per position.`,
       N(r?'Smallest possible fine count?':'Fine count?',n-x-(r?y:0),'positions','Remove certain coarse marks and, for the lower bound, all unknowns.','Assign unknowns to the other category for a minimum.'),substrateRule(i));},
   ({a,b},u)=>bed(a,b,u));
 const trailData=[[8,7,4],[5,5,3],[2,3,2]];
 const trailView=(items,j,u,kind=0)=>{
   return terrain(58,78,684,276,4,u)+series(items.length,i=>{
     const [shade,water,z]=items[i],x=151+245*i;
     return tree(x-34,275,.29+.05*shade,u)+pinAt([x+39,279],'ABC'[i],u,i===j?amber:white)+
       S(x,336,kind?'Count '+z:'Shade '+shade,ivory)+S(x,409,'Water '+water,aqua);
   });
 };
 plan(14,'Two trails','Compare shade and moisture while adjusting counts for unequal observation effort.',compareRule,
   Q(0,'One trail has twice as many observation points. Which comparison accounts for that?',
     'Share of points shaded on each trail','Larger raw count alone','The site name',
     'A share accounts for its own denominator.','Compare shaded points per location observed.'),
   [['Marked station','A','B','C'],['Layer','Shade index','Occupied points']],tData('Read B.','Switch to occupied points.',2,'Compare C against B.'),
   (a,b)=>{const [sh,x,n]=trailData[a],t=[8,6,5][a];return [{},[['Shade index',sh],['Moisture index',x],['Occupied of all',n+' of '+t],['Occupied share',pct(n/t)]]];},
   'Compare the selected stations, then switch to occupied points. Read the denominator on each record.',
   'A trail’s observed share is its occupied points divided by all observed points. A fair comparison uses comparable point definitions, season and detection effort. A larger shade index indicates greater shade.',
   Q(0,'A has 4 of 8 occupied and B has 3 of 6. Which share is higher?','Equal','A','B',
     'Both have half the observed positions occupied.','Compare fractions.'),
   (i,r)=>{const n=i+3,k=i%2?2:3,w=5+i%4;
     return story(`At the same season, A has ${k*n} shaded points out of ${5*n} and moisture ${w}. B has ${5*n} shaded points out of ${10*n} and moisture ${w+2}. Larger moisture readings are wetter. ${r?'One fifth of B’s points were duplicate shaded records. Remove them from both B counts.':'Every observation is unique.'}`,
       result(i,'Which trail has the higher corrected shade fraction?',k/5,r?3/8:.5),
       N('How many unique shaded points remain in B?',(r?3:5)*n,'points','Remove duplicate shaded points from both numerator and denominator.','Track the number of unique observations.'),
       Q(i,'Which record is wetter on this index?','B','A','Equal','A higher moisture reading is wetter in these observations.','Compare moisture separately.'),compareRule(i));},
   ({a,b},u)=>trailView(trailData,a,u,b));

 // 2 · Variables along a gradient can move together.
 const shadeRule=i=>Q(i,'Why is a darker patch alone weak evidence of competition?',
   'Other conditions and resource demand remain unknown','Shade proves every plant is harmed','Any tree nearby must be the sole cause',
   'Competition involves a shared limiting resource and a cost. A light reading alone is incomplete.','What response of each plant was recorded?');
 plan(21,'Layers of light','Compare transmission under neighboring crowns at the same height.',shadeRule,
   Q(1,'What directly estimates the share of incoming light reaching the lower level?','Below divided by above','Above plus below','The trunk diameter alone',
     'The fraction transmitted compares lower light with the incident level.','Use the upper reading as a reference.'),
   [['Upper index',10,20,30],['At lower level','One fifth','Three fifths']],tData('Increase upper light.','Compare transmission.',2,'Check the same share at a brighter site.'),
   (a,b)=>{const x=10*(a+1),y=x*(b?.6:.2);return [{x,y},[['Above',x],['Below',y],['Fraction transmitted',pct(y/x)]]];},
   'Follow the gold light symbols above and below a crown at one fixed height.',
   'Transmission is a ratio at the same time. The unmatched share includes absorption, reflection and scattering. This local comparison cannot establish a competitive effect on growth.',
   N('A canopy record has 20 above and 6 below. Percent transmitted?',30,'%','Six divided by twenty gives three tenths.','Multiply a fraction by one hundred.'),
   (i,r)=>{const n=3+i,x=10*n,y=2*n+i%4;
     return story(`At one time the above-canopy light index is ${x} and the lower one is ${y}. ${r?'A second patch transmits 40 percent of that same upper reading.':'Compare the two readings.'}`,
       N(r?'Second patch lower reading?':'Upper minus lower?',r?4*n:x-y,'index units','Use the common upper reading as the reference.','Check the requested patch.'),shadeRule(i));},
   ({a,b,x,y},u)=>hills()+tree(402,350,1.28,u)+row(198,364,384,9,.44)+
     series(3*(a+1),i=>streak([211+45*i,51],[211+45*i,119],1,amber,u))+
     series(b?3:1,i=>streak([286+109*i,191],[286+109*i,293],2,amber,u))+tags('Above '+x,'Below '+y));
 const waterRule=i=>Q(i,'Which observation directly describes remaining storage?',
   'A final water store index','Rainfall alone','A map of tree heights',
   'An input does not account for drainage, evaporation or uptake.','Distinguish a flow from a stored amount.');
 plan(22,'Where rain remains','Explain different final stores under the same rainfall record.',waterRule,
   Q(1,'Why might equal rainfall leave unequal water stores?','Losses or starting stores can differ','Water has no other paths','A slope creates extra rain by definition',
     'Conservation includes inputs, outputs and initial storage.','Read the full account.'),
   [['Rain units',4,6,8],['Loss units',3,7]],tData('Increase rainfall.','Compare stronger losses.',2,'Compare the last record.'),
   (a,b)=>{const x=4+2*a,y=3+4*b;return [{x,y,n:6+x-y},[['Initial store',6],['Rain input',x],['Combined losses',y],['Remaining',6+x-y]]];},
   'Compare the incoming rain with water leaving the patch. The blue band marks the remaining store.',
   'This bucket index adds rain and subtracts all losses. Other inflows are omitted. A stored amount does not by itself determine how much water roots can access.',
   N('A store starts at 6, gains 4 and loses 7. Final store?',3,'units','Six plus four minus seven gives three.','Count the initial store.'),
   (i,r)=>{const x=12+4*i,y=3+i%3,l=6+i%2;
     return story(`The starting index is ${x}. Rain adds ${y} units and losses remove ${l}. ${r?'An uphill inflow also adds two units.':'There is no other input.'}`,
       N('Final store index?',x+y-l+(r?2:0),'units','Combine the starting amount and signed flows.','Include any extra inflow.'),waterRule(i));},
   ({x,y,n},u)=>soil(168,196,453,177,n/12)+smallBush(445,194,1.5)+series(x,i=>streak([211+i*44,62],[211+i*44,135],1,aqua,u))+
     streak([547,269],[724,323],y,amber,u)+S(400,424,'Stored   '+n,aqua));
 const availableRule=i=>Q(i,'Why distinguish an available pool from a total?',
   'Only a fraction may be accessible','Every stored form is immediately accessible','A small fraction means no supply',
   'The same total can mask different proportions accessible in a given context.','Look for the marked subset.');
 plan(23,'A smaller pool','Compare a total mineral index with the subset classified as available.',availableRule,
   Q(0,'At the same total, which record has more available units?','A larger available fraction','A smaller available fraction','Both always match',
     'Available amount equals the total times its available fraction.','Keep the denominator fixed.'),
   [['Total tokens',8,12,16],['Available share','One quarter','Half']],tData('Compare larger totals.','Compare larger shares.',2,'Read the largest pool.'),
   (a,b)=>{const n=8+4*a,x=n*(b?1/2:1/4);return [{n,x},[['Total',n],['Accessible',x],['Other',n-x]]];},
   'Count diamonds among all the sites in the diagram. A ring is a unit outside the available subset.',
   'Availability is an assigned category at one time in this fictional atlas. It does not measure actual uptake by a plant. These index units are not concentrations.',
   N('A quarter of 16 tokens are available. How many?',4,'tokens','Sixteen divided by four gives four.','Apply the fraction.'),
   (i,r)=>{const k=i+2,n=12*k,x=2*k+i%3;
     return story(`A mineral ledger has ${n} total units and ${x} immediately available. ${r?'A second record with the same total marks half available. Compare that second record with the first.':'The others are outside the accessible subset.'}`,
       N(r?'Second available minus first available?':'Units outside the available pool?',r?n/2-x:n-x,'units','Find available units separately in each record.','Read the stated total.'),availableRule(i));},
   ({n,x},u)=>soil(153,90,494,264,.12)+series(n,i=>{const p=[211+122*(i%4),135+57*Math.floor(i/4)];
     return i<x?mark(p)+pulse(p,u,15):bubble(p,ivory,13);})+S(400,414,'Diamonds   ·   available',amber));
 const shadeData=[[8,7,4],[5,4,2],[5,7,5]];
 const matched=i=>Q(i,'What prevents a clean attribution on a trail that gets wetter and shadier together?',
   'Both conditions change along the route','The points lie too far apart to compare anything','One value uses a different name',
   'Their association confounds an attempt to attribute a response to either factor alone.','Look for two predictors changing together.');
 plan(24,'The shaded stream','Find a pair that matches one gradient and contrasts the other.',matched,
   Q(1,'Which pair compares moisture at fixed shade?','Different moisture and equal shade','Equal moisture and different shade','Both indices different',
     'The target of the comparison must vary. The other measured condition stays fixed.','Choose the matching condition.'),
   [['Pair',...pairLabels],['Mark','First station','Second station']],[[0,1,'Compare A with B.'],[1,1,'Compare A with C.'],[2,1,'Compare B with C.']],
   (a,b)=>{const [p,q]=byPair(a,shadeData);return [{j:edges[a][b]},[['Shade',p[0]+' and '+q[0]],['Moisture',p[1]+' and '+q[1]],['Counts',p[2]+' and '+q[2]],['Held equal',p[0]===q[0]?'Shade':p[1]===q[1]?'Moisture':'Neither']]];},
   'Trace the three stations, then compare two at a time. The ring marks one member of the selected pair.',
   'A and B differ on both gradients. Adding C supplies two narrower comparisons. Matching one observed variable still leaves other site differences unmeasured.',
   choose(0,'Shade readings are A 8, B 5 and C 5. Which pair has equal shade?',pairLabels,2,'B and C both record shade five.','Match the shade indices.'),
   (i,r)=>{const x=3+i,j=i%3,base=[[x,3,x+3],[x,6,x],[x+2,3,x+1]],v=base.slice(j).concat(base.slice(0,j)),k=r?[1,2,0][j]:[0,1,2][j];
     return story(`Each site reports shade, moisture, then count. ${v.map((p,f)=>'ABC'[f]+' '+p.join(', ')).join('. ')}. Compare ${r?'shade at matched moisture':'moisture at matched shade'}.`,
       choose(i,'Which pair isolates the requested recorded contrast?',pairLabels,k,'Match the fixed index while allowing the other to change.','Compare columns, not the overall sum.'),
       N('Largest count in that pair?',x+3,'observations','Use the third number at each matched site.','Read only the chosen pair.'),inference(i),matched(i));},
   ({a,j},u)=>trailView(shadeData,j,u)+S(400,48,'Pair   '+pairLabels[a],aqua));


 // 3 · Pattern, mechanism and rival explanations.
 const arrivalRule=i=>Q(i,'Why might an apparently suitable patch remain empty?',
   'Seeds may not have arrived','Suitability guarantees colonization','Every absent species must have died there',
   'Dispersal affects access. An empty patch alone cannot identify the mechanism.','Separate arrival from persistence.');
 const seed=(x,y,c=amber)=>ellipse([x,y],8,11,c,'@brass',2)+line([x,y-8],[x+7,y-16],ivory,3);
 const islands=(a,b,u)=>{
   const gap=90+99*a,x=267+gap;
   const transfer=curve(35,t=>[188+(x-81)*t,261-145*sin(t*180)],white,4,'8 8');
   return ground(41,73,713,280)+ellipse([178,262],107,61,lime,'#376142')+ellipse([x+85,262],107,61,lime,'#376142')+
     tree(132,260,.65,u)+transfer+(u<1?seed(188+(x-81)*u,261-145*sin(180*u)):'')+
     series(b?4:1,i=>seed(x+31+34*i,275))+
     tags('Source',b?'4 arrivals':'1 arrival');
 };
 plan(31,'Across the valley','Separate arrival from establishment in an isolated patch.',arrivalRule,
   Q(0,'A seed arrives at a patch. Does that guarantee a lasting population?',
     'No, establishment is another step','Yes, every arrival establishes','Yes, a single arrival measures persistence',
     'Arrival can occur without successful establishment.','Read each stage separately.'),
   [['Separation','Near','Middle','Far'],['Arrival record',1,4]],tData('Compare another separation.','Read a second arrival record.',2,'Inspect the far patch.'),
   (a,b)=>[{n:b?4:1},[['Distance class',['Near','Middle','Far'][a]],['Arrivals',b?4:1],['Persistence','Unobserved']]],
   'Compare two patches across the valley. Follow the traveling seed and compare the archived arrival marks.',
   'The moving symbol illustrates a possible route. Only the final arrival symbols are counted. These independent records do not prescribe a distance law or show which arrivals persisted.',
   Q(0,'Which evidence would be closest to persistence?','Later presence across several records','The gap width alone','One traveling seed',
     'Persistence requires evidence over time.','Check what was observed later.'),
   (i,r)=>{const n=6+3*i,s=2+i%3,l=1+i%2;
     return story(`An archive follows ${n} arrival marks. Of these, ${s} fail to establish. ${r?'A later record shows '+l+' additional '+(l===1?'loss.':'losses.')+' Count the survivors.':'Read the first establishment record.'} Every arrival can contribute at most one plant.`,
       N('Plants remaining at the requested stage?',n-s-(r?l:0),'plants','Count successful establishments and subtract any subsequent losses.','Do not count one arrival twice.'),arrivalRule(i),rangeRule(i));},
   ({a,b},u)=>islands(a,b,u));
 const neighborRule=i=>Q(i,'Which statement defines facilitation?',
   'One neighbor improves another’s outcome','Neighbors merely occur together','Both neighbors must suffer a cost',
   'A positive effect on another plant is the key. Co-occurrence can also reflect shared habitat preferences.','Compare outcomes with and without the neighbor.');
 const shrubPair=(a,b,u,both=false)=>{
   const left=[2,4,6][a],right=b?6:3;
   return hills()+tree(177,291,.92,u)+row(55,347,267,left,.32)+
     (both?tree(583,272,.62,u,amber):sun(655,78,u))+
     row(465,347,270,right,.32,both?amber:lime)+tags('Near   '+left,'Reference   '+right);
 };
 const associations=['Higher near shrub','Lower near shrub','Same'];
 plan(32,'In the shelter','Evaluate a possible benefit while recognizing prior site differences.',neighborRule,
   Q(2,'Plants are clustered beneath shrubs. What does this prove directly?',
     'A spatial pattern','That every shrub improved survival','That there were no habitat differences',
     'The pattern alone cannot distinguish benefit from shared preferences.','Separate where from why.'),
   [['Near shrub',2,4,6],['Reference',3,6]],tData('Read a larger near count.','Compare a denser reference.',2,'Compare two equal counts.'),
   (a,b)=>{const x=2+2*a,y=b?6:3;return [{},[['Near shrub',x],['Reference',y],['Near minus reference',signed(x-y)]]];},
   'Compare the small plants in two equal areas. Separate the count contrast from an explanation of the contrast.',
   'A shrub can moderate exposure in a harsh site. Different starting densities, seed arrival and shared site preferences can also generate clusters. The archive contains counts, not a direct measure of a neighbor effect.',
   choose(2,'Four near a shrub and six in a matched reference. Which pattern?',associations,1,'Four is less than six.','Use the counts as recorded.'),
   (i,r)=>{const n=8+i,x=n+[2,-2,0][i%3],z=r?1:0;
     return story(`Equal areas record ${x} small plants near shrubs and ${n} in the reference. ${r?'The near count includes one duplicate. Count that plant only once.':'Each record is unique.'}`,
       choose(i,'What is the corrected pattern?',associations,winner(x-z,n),'Correct duplicate records first. Then compare equal areas.','Do not assume that shelter caused the difference.'),
       N('Corrected near count?',x-z,'plants','Only a documented duplicate is removed from the count.','Keep one copy of each observation.'),neighborRule(i),inference(i));},
   ({a,b},u)=>shrubPair(a,b,u));
 const interactions=['Both lower','Opposite signs','Both higher'];
 const competitionRule=i=>Q(i,'What sign pattern fits competition when other conditions are controlled?',
   'A cost to each participant','A benefit to both participants','No difference for either participant',
   'Competition for a shared limiting resource can reduce the performance of each relative to its reference.','Look for the sign of each change.');
 const stems=(a,b,u)=>{
   const hs=[119,205,275],h=hs[a],f=hs[b];
   return soil(123,340,550,62,.42)+series(2,j=>{
     const x=257+286*j,y=j?f:h,c=j?amber:aqua;
     return line([x,341],[x,340-y],c,10)+series(4,i=>leaf(x,345-y*(i+1)/4,86,i%2?210+2*sin(180*u):-24,c))+
       S(x,433,j?'B':'A',c);
   })+dash([89,135],[715,135])+S(667,113,'Reference',ivory);
 };
 plan(33,'Sharing a patch','Read two signed contrasts with separate reference outcomes.',competitionRule,
   select(0,'Both neighbors perform worse together than in matched isolation. Which pattern?',interactions[0],interactions,
     'Each change is negative.','Compare each plant with its own reference.'),
   [['Index for A',3,5,7],['Index for B',3,5,7]],tData('Compare A at its reference.','Compare B at its reference.',2,'Move A above its reference.'),
   (a,b)=>[{x:3+2*a,y:3+2*b},[['Reference for each',5],['A change',signed(2*a-2)],['B change',signed(2*b-2)]]],
   'Compare the stem tips against the dashed reference. Both plants have their own score on the same index.',
   'A negative change for each plant is compatible with competition. A change in growing conditions can also affect both plants. A zero sign can hide opposing effects.',
   choose(1,'A changes by −1 and B by +2. Which pattern?',interactions,1,'The signs differ.','Compare both with zero.'),
   (i,r)=>{const n=13+3*i,x=n+(i%2?2:-2),y=n+(i%3?3:-3),p=r?1:0;
     return story(`Two plant species each score ${n} when grown alone. Grown together, A scores ${x} and B scores ${y}. ${r?'A later audit adds one point to each isolated reference. Use those revised references.':'The reference records are unchanged.'}`,
       choose(i,'What is the sign pattern?',interactions,x<n+p&&y<n+p?0:x>n+p&&y>n+p?2:1,
         'Each species is compared with its own reference.','Check both signs.'),
       N('Sum of the two together scores?',x+y,'index units','The paired record has one score for each species.','Reference changes do not alter the paired record.'),competitionRule(i),
       Q(i,'What caution belongs with this comparison?',
         'Light or water could have differed between the shared and isolated conditions.',
         'Only the other species could have changed either score.',
         'Equal starting scores prove that all growing conditions matched.',
         'A score can change because of the other species or because the growing conditions changed. A fair test holds those conditions steady.',
         'What else could affect how well each plant grows?'));},
   ({a,b},u)=>stems(a,b,u));
 const mechanisms=['More arrivals','Higher retained share','Same in both'];
 const arrivalStory=i=>Q(i,'Why can a final cluster have more than one explanation?',
   'Arrival count and subsequent retention both matter','Final count always equals arrivals','Spatial patterns reveal all earlier events',
   'A larger starting count can compensate for a smaller retained share.','Consider two paths to the same product.');
 plan(34,'One cluster, two stories','Separate arrival numbers from the proportion remaining later.',arrivalStory,
   Q(1,'Which comparison isolates differences in retention share?',
     'Equal arrivals with unequal final counts','Final counts alone at unknown effort','The distances between two labels',
     'Holding the denominator fixed makes differences in the retained shares visible.','Start with the same number of arrivals.'),
   [['Arrivals',4,8,12],['Share later','One quarter','Half']],tData('Read eight arrivals.','Follow half of eight.',0,'Compare half of four.'),
   (a,b)=>{const n=4+4*a,h=n*(1+b)/4;return [{n,h},[['Arrivals',n],['Later count',h],['Retained percentage',pct(h/n)]]];},
   'Change either arrivals or retention and find two ways to obtain the same later count. The left archive shows arrivals.',
   'Only the indicated fraction remains in this simplified archive. The product alone does not tell whether dispersal or post-arrival conditions differed. A higher retained share need not prove facilitation.',
   N('Eight arrivals with one quarter remaining. Later count?',2,'plants','One fourth of eight is two.','Use arrival count as the base.'),
   (i,r)=>{const n=4*(i+2),x=i%2?2*n:n,p=i%2?25:50;
     return story(`Site A records ${n} arrivals and 25 percent remain. Site B records ${x} arrivals and ${p} percent remain. ${r?'Compare the excess at B.':'Read the final B count.'} Treat these as exact observed shares.`,
       choose(i,'What accounts for the larger final B count?',mechanisms,x>n?0:1,
         'Compare arrival counts first, then compare the fractions remaining.','One factor is held fixed.'),
       N(r?'Later count at B minus A?':'Later count at B?',r?n/4:n/2,'plants','Multiply arrivals by the stated fraction at each site.','Use the right denominator for each site.'),arrivalStory(i),inference(i));},
   ({n,h},u)=>ground(47,89,309,251)+ground(444,89,309,251)+
     series(n,i=>seed(106+(i%4)*64,157+63*Math.floor(i/4)))+
     series(h,i=>smallBush(503+(i%3)*95,197+85*Math.floor(i/3),.64))+
     streak([361,217],[437,217],2,aqua,u)+tags('Arrivals   '+n,'Later   '+h));

 // 4 · Time, footprint and recovery are distinct summaries.
 const timeRule=i=>Q(i,'Must every site follow this sequence?',
   'No, history and local conditions can alter it','Yes, sites converge on identical dates','Yes, a single snapshot fixes all future states',
   'Succession describes change in community composition. Pathways and rates vary.','Distinguish an observed history from a universal law.');
 const succession=(a,b,u)=>{
   const n=2+a*2,h=7-a*2;
   return hills()+series(n,i=>tree(116+i*(568/(n-1)),314,(.40+.15*a)*(1-.13*(i%2)),u,b?amber:lime))+
     row(71,356,658,h,.63,b?lime:aqua)+tags('Low cover   '+h,'Shrubs   '+n);
 };
 plan(41,'A changing hillside','Compare the composition of a fixed hillside at different times.',timeRule,
   Q(0,'Which observation most directly shows change at one site?','Matched records from different years','Two sites on the same day','A regional average alone',
     'Repeated records can show what changed at that location.','Hold the place fixed.'),
   [['Archive','Early','Middle','Late'],['Highlight','Low plants','Shrubs']],tData('Read the middle period.','Identify the shrub layer.',2,'Read the later period.'),
   (a,b)=>[{},[['Low plant marks',7-2*a],['Shrub marks',2+2*a],['Total marks',9],['Focus',b?'Shrubs':'Low plants']]],
   'Follow both plant groups at one fixed site. The highlight changes which group is emphasized.',
   'Ecological succession can change composition even when total counts remain steady. These stylized symbols are counts in one record, without a fixed prediction of future dominance.',
   sequence(1,'Shrubs rise from two to four. Direction?',2),
   (i,r)=>{const n=21+2*i,x=7+i,y=x+(i%2?3:-3);
     return story(`Both records have ${n} marks split between low plants and shrubs. Shrubs change from ${x} to ${y}. ${r?'Analyze low plants.':'Analyze shrubs.'}`,
       sequence(i,'Direction in the requested group?',r?x-y:y-x),N('Final count for that group?',r?n-y:y,'marks',
         'Subtract shrubs from the common total for low plants.','Read the final record.'),timeRule(i));},
   ({a,b},u)=>succession(a,b,u));
 const severity=i=>Q(i,'What distinguishes severity from extent in this atlas?',
   'Severity measures loss within an affected cell','Severity counts the area only','A larger footprint always means greater local loss',
   'Extent describes affected area. Here severity is the fraction lost within that area.','Read the denominator for the loss.');
 const tileDamage=(a,b,u)=>grid(114,83,8,4,72,(x,y,z,j)=>{
   const hit=j%8<2+2*a;
   return box(x,y,z,hit?amber:lime,hit?'#70512f':'#224c44')+series(hit?3-2*b:4,k=>leaf(x+36,y+36,27,k*90-28))+
     (hit?line([x+9,y+54],[x+59,y+16],coral,3):'');
 })+S(400,44,'Storm record',mist)+S(400,417,'Slashes   ·   affected cells',amber)+pin([150+144*a,121+220*u],u);
 plan(42,'The storm footprint','Distinguish affected area from proportional loss inside that area.',severity,
   Q(1,'Two storms touch the same area. Must their losses be equal?','No, local severity may differ','Yes, extent fixes loss','Yes, every affected cell loses everything',
     'Equal areas can have different fractions removed.','Look inside the footprint.'),
   [['Affected columns',2,4,6],['Local loss','25%','75%']],tData('Widen the footprint.','Compare higher local loss.',2,'Read a larger area.'),
   (a,b)=>{const n=8+8*a,l=1+2*b;return [{},[['Affected cells',n],['Fraction of map',pct(n/32)],['Marks lost per affected cell',l],['Total marks lost',l*n]]];},
   'Each original tile holds four leaves. Count the crossed tiles, then compare loss within each tile.',
   'This model defines severity using a fraction of initial marks, not a universal measure of storm severity. The untouched cells keep all four marks.',
   N('Three affected cells lose two marks each. Total loss?',6,'marks','Each of three contributes two.','Use affected cells only.'),
   (i,r)=>{const n=12+i,x=2+i%2,y=4*x;
     return story(`A storm reaches ${n} equal cells carrying ${y} marks each. It removes ${x} marks in every affected cell. ${r?'Count surviving marks within the affected footprint.':'Count marks lost.'}`,
       N(r?'Surviving marks in the footprint?':'Total marks lost?',n*(r?y-x:x),'marks','Multiply by the amount per affected cell.','Separate loss from what remains.'),severity(i));},
   ({a,b},u)=>tileDamage(a,b,u));
 const recoveryRule=i=>Q(i,'Does a return to the earlier total guarantee identical composition?',
   'No, different groups can sum to that total','Yes, the total fixes every group','Yes, group identities never change',
   'A total can mask changes in membership or dominance.','Consider exchanging one group for another.');
 const recoveryNames=['Below baseline','At baseline','Above baseline'];
 plan(43,'Back to green','Measure recovery against a named baseline and compare composition separately.',recoveryRule,
   Q(1,'What must be specified before a claim of recovery?','A metric and a reference condition','The latest total alone','An identical pathway for all sites',
     'A claim about total cover differs from a claim about species composition.','Name the outcome used.'),
   [['Current marks',6,8,10],['Shrub share','Two marks','Four marks']],tData('Match the old total.','Change the mixture.',2,'Exceed the old total.'),
   (a,b)=>{const n=6+2*a,h=2+2*b;return [{n,h},[['Baseline low and shrub','6 and 2'],['Current low and shrub',(n-h)+' and '+h],['Current minus baseline',signed(n-8)],['Same composition?',yesNo(n===8&&h===2)]]];},
   'Compare the reference on the left with the newer site record. Count low plants and shrubs separately.',
   'This diagram defines composition by exact counts in two groups. Returning to one summary leaves other measures unresolved. Different baselines can give different conclusions.',
   choose(1,'Eight marks now and eight at the start. Total status?',recoveryNames,1,'The totals are equal.','Compare one summary at a time.'),
   (i,r)=>{const n=14+4*i,h=4+i,z=n+[0,2,-2][i%3];
     return story(`Earlier there were ${n} marks with ${h} shrubs. Now there are ${z} total and ${h+2} shrubs. The rest are low plants. ${r?'Analyze low plants only.':'Analyze the total.'}`,
       choose(i,'Status relative to the earlier count?',recoveryNames,z-n===(r?2:0)?1:z-n>(r?2:0)?2:0,'Compare the requested present count with its own baseline.','For low plants remove shrubs from each total.'),
       N('Current low count?',z-h-2,'marks','Subtract current shrubs.','Read the current record.'),recoveryRule(i));},
   ({n,h},u)=>series(2,i=>{const x=45+394*i,s=i?h:2;
     return ground(x,74,314,270)+series(s,j=>tree(x+46+75*j,241,.46,u))+row(x+6,318,302,(i?n:8)-s,.42);})+tags('Reference','Now'));
 const historyRule=i=>Q(i,'Which assumption underlies a space-for-time comparison?',
   'Sites at different ages represent comparable histories','Age erases every difference in soil','Revisiting a site adds no information',
   'A chronosequence uses sites of different ages as a proxy for time. Distinct histories can alter the apparent trajectory.','Check what else varies between sites.');
 const histories=['Same-site record','Chronosequence','Neither'];
 plan(44,'Two kinds of time','Distinguish a comparison across site ages from a direct record of local change.',historyRule,
   choose(0,'Three different sites of increasing age viewed in one year. Which design?',histories,1,
     'Sites at different ages stand in for stages through time.','Track site identity.'),
   [['Panel','Early','Middle','Late'],['Archive','Different sites','Revisited site']],tData('Inspect a second site.','Switch to repeated views.',2,'Read the final view.'),
   (a,b)=>{const j=b?'A':'ABC'[a],age=2+4*a,n=(b?[3,6,5]:[3,5,8])[a];
     return [{age,n,j},[['Site',j],['Site age',age],['Archive year',b?12+4*a:12],['Shrub count',n]]];},
   'Watch the site letter as you compare three ages. Which archive keeps both the site and the observation definition fixed?',
   'A chronosequence compares different sites at one time. Repeated views show what happened at one site, without identifying its sole cause. These two example histories need not agree.',
   choose(0,'One hillside appears in three annual records. Which design?',histories,0,'The place is revisited.','Follow the letter.'),
   (i,r)=>{const n=3+i,x=n+2+i%3,y=n+(i%2?4:-1),j=(i+Number(r))%2;
     return story(`At one date young A has ${n} shrubs and older B has ${x}. A later view of A reports ${y} shrubs. ${j?'Interpret the age contrast across sites.':'Interpret the change observed at A.'} ${r?'Then compare the signs of both contrasts.':'Report the requested contrast.'}`,
       choose(i,'Which design provides the requested contrast?',histories,j,'A contrast based on site ages uses different places. A repeat keeps the place fixed.','Follow site identity.'),
       N(j?'Older B minus younger A?':'Later A minus initial A?',(j?x:y)-n,'shrubs','Select the matching pair before subtracting.','Preserve the requested order.'),
       ...(r?[Q(i,'Do both contrasts have the same sign?',yesNo(y>n),yesNo(y<n),'Both contrasts vanish',
         'The age contrast is positive. The repeated contrast depends on the later observation.','Compare increases and decreases.')]:[]),historyRule(i));},
   ({j,n,age,b},u)=>hills()+series(n,i=>tree(82+630*(i+.5)/n,336,.48+.04*age,u))+
     S(395,47,b?'Revisited site':'Different sites',ivory)+tags('Site '+j,'Age '+age));


 // 5 · Recorded envelopes do not define the physiological niche.
 const inside=(x,y)=>x>=2&&x<=6&&y>=2&&y<=5;
 const envelopeRule=i=>Q(i,'What does an observed climate envelope summarize?',
   'The conditions spanned by the records','Every climate a species could tolerate','A boundary that never changes',
   'A rectangular envelope also contains unrecorded combinations of the observed ranges.','Separate the summaries of records from potential tolerance.');
 const envelope=(x,y,u)=>{
   const at=(a,b)=>[146+65*a,366-44*b];
   return axes(146,366,567,311)+panel(276,146,260,132,aqua,glass,0)+
     [[2,4],[5,2],[6,5],[4,3]].map(v=>circle(at(...v),10,lime,navy)).join('')+
     pin(at(x,y),u)+S(424,414,'Warmth   '+x,amber)+S(400,41,'Moisture   '+y,aqua);
 };
 const within=['Inside','Outside','On the boundary'];
 const classifyRect=(a,b,c,x,y,z)=>b<a||b>c||y<x||y>z?1:b===a||b===c||y===x||y===z?2:0;
 plan(51,'A climate window','Read a two-axis record envelope and separate occupancy from tolerance.',envelopeRule,
   Q(0,'Does an unobserved point inside the rectangle prove the plant is present?',
     'No, both ranges can include unobserved combinations','Yes, every intersection must be occupied','Yes, all climates have been observed',
     'A rectangle can cover points absent from the underlying inventory.','Compare the dots with the shaded window.'),
   [['Warmth index',1,2,4,7],['Moisture index',3,6]],tData('Locate the left boundary.','Move beyond the upper edge.',2,'Return to middle warmth.'),
   (a,b)=>{const x=[1,2,4,7][a],y=b?6:3;return [{x,y},[['Warmth span','2 to 6'],['Moisture span','2 to 5'],['Point',x+' and '+y],['In inclusive envelope?',yesNo(inside(x,y))]]];},
   'Slide the diamond across the climate diagram. Circles mark recorded examples. Both axes are invented indices.',
   'Each separate range is the observed minimum through maximum. Their rectangle is a descriptive screen. It need not predict occupancy or reveal the complete tolerance range.',
   choose(0,'The window covers warmth 2 through 6 and moisture 2 through 5. Classify (6, 4).',within,2,
     'The warmth value equals the upper endpoint and moisture is within range.','Check the endpoints.'),
   (i,r)=>{const x=4+i,t=x+[1,4,5][i%3],m=r?[4,6,7][i%3]:5;
     return story(`A rectangular envelope spans warmth ${x} through ${x+4} and moisture 3 through 7. The query has warmth ${t} and moisture ${m}. ${r?'A revised moisture maximum is 6. Use the revision.':'Use the original rectangle.'} Classify edge points separately.`,
       choose(i,'Where is the query?',within,classifyRect(x,t,x+4,3,m,r?6:7),'A point failing either coordinate test is outside. Equality counts as an edge only if within both spans.','Check both coordinates.'),
       N('Midpoint of the observed warmth span?',x+2,'index units','The midpoint lies halfway between the observed limits.','Use the lower and upper warmth endpoints.'),rangeRule(i),envelopeRule(i));},
   ({x,y},u)=>envelope(x,y,u),true);
 const boundaryRule=i=>Q(i,'Which statement distinguishes observed range from tolerance?',
   'Occupied places can be a subset of suitable places','All suitable places must be occupied','Tolerance can be read from the last occupied patch alone',
   'Dispersal, interactions and history can leave some suitable sites empty. Limited detection can also hide occupancy.','Think of an inaccessible patch.');
 const rangeScene=(a,b,u)=>{
   const x=[2,4,6][a];
   return ground(38,83,724,266)+series(8,j=>{
     const c=j<x?lime:edge;
     return box(70+83*j,153,83,c,j<x?'#285c4c':'#143454')+(j<x?smallBush(113+83*j,211,.44):circle([111+83*j,194],12,white,'none'));
   })+curve(28,t=>[72+83*x+8*sin(720*t+120*u),100+228*t],aqua,17)+
     (b?line([43+83*x,276],[101+83*x,276],amber,12):'')+S(400,47,'Eight climate matches')+
     S(400,415,b?'Connection shown':'Barrier shown',b?amber:aqua);
 };
 plan(52,'Across the divide','Compare a mapped range boundary with places matching a climatic screen.',boundaryRule,
   Q(0,'The climate looks similar beyond the mapped edge. What alternative to intolerance remains?','A barrier to arrival','A guaranteed absence of barriers','An exact physiological threshold',
     'Access to similar conditions can depend on the intervening landscape.','Look between the two patches.'),
   [['Occupied cells',2,4,6],['Access overlay','Stream','Stream and link']],tData('Locate another observed edge.','Show a possible link.',2,'Inspect a wider observed range.'),
   (a,b)=>{const x=2+2*a;return [{x},[['Climate matches',8],['Recorded occupied',x],['Matches without records',8-x],['Access layer',b?'Possible link':'Stream only']]];},
   'Follow the eight tiles. Empty rings indicate no recorded plant. Toggle a possible connection without altering the archive.',
   'The stream and link are hypothetical dispersal features. A mapped link does not prove successful crossing. A climate match does not guarantee that every requirement is met.',
   N('Twelve climate matches, seven with records. How many matches lack a record?',5,'cells','Subtract recorded cells from matches.','Count unmatched observations only.'),
   (i,r)=>{const n=18+3*i,x=7+i,y=2+i%3;
     return story(`Of ${n} mapped climate matches, ${x} have confirmed records. ${r?'An older archive confirms '+y+' previously unrecorded cells.':'The list is unchanged.'} All confirmations refer to distinct cells.`,
       N('Matches still without a record?',n-x-(r?y:0),'cells','Subtract all distinct confirmed cells.','Avoid counting one cell twice.'),rangeRule(i),boundaryRule(i));},
   ({a,b},u)=>rangeScene(a,b,u));
 const refugeRule=i=>Q(i,'Why label a buffered place as a candidate refuge?',
   'Other conditions and future persistence remain uncertain','A cooler value guarantees survival','A single index captures every habitat requirement',
   'A climate refugium can buffer change. One selected index cannot prove long-term persistence.','Ask which requirements the map omits.');
 plan(53,'A sheltered pocket','Identify relative buffering in scenario records without guaranteeing persistence.',refugeRule,
   Q(0,'Which reading indicates less warming from an identical baseline?','A smaller positive change','A larger positive change','The same change in both places',
     'A smaller increase leaves a site closer to the starting value in this comparison.','Compare changes from the common start.'),
   [['Pocket warming',1,2,4],['Regional warming',3,5]],tData('Compare two pocket records.','Select the second regional projection.',2,'Check stronger local warming.'),
   (a,b)=>{const p=[1,2,4][a],r=3+2*b;return [{p,r},[['Local increase',p],['Regional increase',r],['Regional minus local',r-p],['Relatively buffered?',yesNo(p<r)]]];},
   'Compare the local and regional warming increments. The sheltered location is a candidate only when its increase is smaller.',
   'Both places start at the same index in this model. Relative buffering alone does not ensure future conditions remain suitable. The landscape represents possible histories, not a forecast.',
   result(1,'Site A warms by 1 and B by 4. Which increase is larger?',1,4),
   (i,r)=>{const a=9+i,x=2+i%3,y=x+(i%2?2:-1),s=r?1:0;
     return story(`Regional and local warmth begin at ${a}. Regional warming is ${x} and local warming is ${y}. ${r?'A later scenario adds one to both warming increments.':'Keep this scenario.'} A smaller rise counts as buffering here.`,
       N('Projected local index?',a+y+s,'index units','Add the final local warming to the common baseline.','Use the pocket record.'),
       Q(i,'Is the local warming smaller?',yesNo(y<x),yesNo(y>x),'Both are equal','Adding the same amount to both increments preserves their order.','Compare the increments.'),refugeRule(i));},
   ({p,r},u)=>hills()+sun(673,82,u,24+4*r)+tree(236,309,1.13,u)+row(224,353,208,6,.55)+
     pinAt([377,308],signed(p),u,aqua)+pinAt([591,233],signed(r),u,amber)+tags('Pocket '+signed(p),'Region '+signed(r)));
 const overlapRule=i=>Q(i,'How should a scenario disagreement be read?',
   'A result depends on which scenario is used','Each scenario has probability one half','The plant must vanish from that cell',
   'Two scenarios without probabilities indicate sensitivity, not a chance of occurrence.','Check whether any weights were supplied.');
 const scenarioGrid=(a,b,u)=>{
   const shift=1+a,offset=2+b;
   return grid(129,96,10,4,54,(x,y,z,j)=>{
     const q=j%10,s=q>=shift&&q<shift+5,t=q>=offset&&q<offset+5;
     return box(x,y,z,s&&t?lime:s||t?amber:edge,s&&t?'#22594d':'#15374b')+
       (s?circle([x+27,y+27],14,aqua,'none',4):'')+
       (t?line([x+11,y+43],[x+43,y+11],ivory,5):'');
   })+pin([155+54*shift,123+162*u],u)+S(400,50,'Two possible ranges')+S(400,393,'Ring A    ·    Slash B',ivory);
 };
 plan(54,'Mapping uncertainty','Separate projected agreement from cells that depend on the scenario.',overlapRule,
   Q(0,'A point passes A but fails B. How should the map label it?','Scenario dependent','Supported by both','Impossible under both',
     'One scenario supports it and the other does not.','Look for unequal marks.'),
   [['A shift',1,2,3,4],['B shift',2,3,4]],tData('Align the two outlines.','Move B one column farther.',3,'Compare A ahead of B.'),
   (a,b)=>{const d=abs((1+a)-(2+b));return [{},[['Cells in both',4*(5-d)],['In exactly one',8*d],['In neither',4*(5-d)]]];},
   'Drag one five-column band across the grid. Compare rings, slashes and cells marked both ways.',
   'The map has forty equal cells. Each projected envelope covers twenty. Cells inside both have support under both assumptions. Agreement does not guarantee future occurrence and disagreement is not a probability.',
   N('A covers 20, B covers 20 and 16 overlap. How many in exactly one?',8,'cells','Each has four exclusive cells.','Remove shared cells from each count.'),
   (i,r)=>{const k=i+2,a=8*k,b=7*k,h=3*k,n=20*k;
     return story(`A new map has ${n} cells. Under two unweighted scenarios, a plant’s projected climate envelopes cover ${a} and ${b} cells. They overlap in ${h} cells. ${r?'Compare the area outside both.':'Identify sensitivity to scenario choice.'}`,
       N(r?'Cells in neither scenario?':'Cells in exactly one?',r?n-a-b+h:a+b-2*h,'cells',
         r?'Count each covered cell once, then subtract that count from the whole map.':'Remove the overlap from each envelope and add the two remaining counts.','Choose the region requested.'),
       N('Cells passing at least one scenario?',a+b-h,'cells','Combine counts, then remove one copy of the overlap.','Use the union.'),overlapRule(i),
       Q(i,'A cell is outside both projected envelopes. Does that prove the plant cannot survive there?',
         'No. The models project climate matches without testing survival.',
         'Yes. Each envelope marks the exact limits of survival.',
         'Yes. Agreement between two scenarios removes all uncertainty.',
         'Neither scenario predicts a climate match there. To establish a survival limit, we need evidence of how the plant responds to those conditions.',
         'What did the models measure about the plant itself?'));},
   ({a,b},u)=>scenarioGrid(a,b,u),true);

 // 6 · Different weights answer different ecological questions.
 const spatialRule=i=>Q(i,'Why distinguish point count from hillside count?',
   'Nearby observations may share site conditions','Each extra point creates an independent valley','Geographic distance guarantees independence',
   'Spatial dependence means observations can be correlated. Frequent observations at one location do not create additional independent sites.','Find the unit that carries the shared conditions.');
 const clusters=(k,n,u)=>series(k,i=>{
   const x=138+i*(524/(k-1)),y=215+43*(i%2);
   return ellipse([x,y],96,96,i%2?amber:aqua,'#245749')+series(n,j=>{
     const p=rotation([x,y],j*360/n,55);
     return circle(p,12,white,navy)+point(p,i%2?amber:aqua);
   })+badge([x,y],'ABC'[i],ivory)+pulse([x,y],u,68);
 });
 plan(61,'A crowded hillside','Distinguish nested observations from independent landscape units.',spatialRule,
   Q(1,'Twelve nearby points on one hill represent how many distinct hills?','One','Twelve','Six',
     'The shared hill is still one site.','Identify the site boundary.'),
   [['Points per hill',2,4,6],['Hills',2,3]],tData('Add points on each hill.','Compare another hill.',2,'Raise local sampling density.'),
   (a,b)=>{const n=2+2*a,k=2+b;return [{n,k},[['All points',n*k],['Distinct hills',k],['Points per hill',n]]];},
   'Increase point density, then compare the count of hills. Each letter names one site.',
   'Only the named hills are distinct landscape units here. Their independence is an assumption that would require evidence in a real study. More local points can still improve the local summary.',
   N('Four hills with six points each. Distinct hills?',4,'hills','A hill is counted once.','The question concerns hills rather than points.'),
   (i,r)=>{const k=3+i,n=3+i%4;
     return story(`A map has ${k} separate ridges with ${n} points per ridge. ${r?'Every point appears again on a second date.':'Every point appears once.'} No new ridge is added.`,
       N('Distinct ridges?',k,'ridges','Repeated records at one site do not change its identity.','Count the groups.'),
       N('Total point records?',k*n*(r?2:1),'records','Each date contributes one set of points.','Multiply ridges, points and dates.'),spatialRule(i));},
   ({k,n},u)=>ground(25,62,750,309)+clusters(k,n,u)+S(400,418,k+' hills    ·    '+k*n+' points',white));
 const coverRule=i=>Q(i,'Why can frequency be high while total cover is low?',
   'Tiny patches can occur in many plots','Frequency counts every leaf as another plot','Every occupied plot must be completely filled',
   'Frequency counts plots containing at least one mark. Cover weights the actual occupied area.','Think of a single small patch per plot.');
 plan(62,'How common, how much','Measure occupied-plot frequency separately from the share of ground covered.',coverRule,
   Q(0,'A single mark touches every equal plot. What must be 100 percent?','Occurrence frequency','Ground area covered','Share of all plant species',
     'Every plot is occupied, even if only a tiny part is covered.','Choose the metric about presence.'),
   [['Occupied plots',2,4,8],['Covered quarters','One','Three']],tData('Change occupied plots.','Change area within each.',2,'Occupy every plot.'),
   (a,b)=>{const k=2**(a+1),n=1+2*b;return [{k,n},[['Total plots',8],['Occupied',k],['Frequency',pct(k/8)],['Cover',pct(k*n/32)]]];},
   'Each outlined square is one plot divided into four equal ground tiles. Count plots and filled area separately.',
   'Frequency depends on plot size. Cover here is the proportion of all equal ground tiles filled, with no overlap. A plot counts once for frequency even when it has three filled tiles.',
   N('Eight plots, each one quarter filled. Percent of total ground covered?',25,'%','Each contributes the same quarter share.','Count filled tiles out of all tiles.'),
   (i,r)=>{const k=2+i,h=1+i%3,n=5*k,d=2*k;
     return story(`A map has ${n} equal plots of four tiles each. ${d} plots are occupied, each with ${h} filled ${h===1?'tile':'tiles'}. The rest are empty. ${r?'Summarize ground area.':'Summarize plot occurrence.'}`,
       N('Total filled tiles?',d*h,'tiles','Count the marked tiles in occupied plots.','Each occupied plot contributes the stated number.'),
       N(r?'Ground cover percentage?':'Occurrence frequency percentage?',r?10*h:40,'%','Divide by all tiles for cover or all plots for frequency.','The denominator depends on the question.'),coverRule(i));},
   ({k,n},u)=>grid(122,63,4,2,139,(x,y,z,j)=>panel(x+4,y+5,131,130,white,navy,6)+
     grid(x+10,y+10,2,2,60,(p,q,r,t)=>box(p,q,r,edge,j<k&&t<n?'#31874f':'#102841')+
       (j<k&&t<n?leaf(p+13,q+44,46,-45):'')))+pin([189+139*((k-1)%4),131+139*Math.floor((k-1)/4)],u)+S(400,402,'Four equal tiles per plot'));
 const seasonRule=i=>Q(i,'Why compare the same season at the same site?',
   'Location and seasonal cycles can mask change','Any missing year can be assumed empty','Weather is identical every year',
   'Repeated matched views reduce two sources of variation. Missing observations remain unknown.','Match the site and calendar window.');
 const siteArchive=[[2,5,3],[4,null,6]];
 plan(63,'Return to the landmark','Find matched observations and keep a missing date distinct from a zero.',seasonRule,
   Q(1,'A page for one season is missing. Which entry is justified?','Unknown','Zero cover','The exact previous value',
     'A missing observation supplies no measurement.','Look for an actual count.'),
   [['Year',1,2,3],['Season','Early','Late']],tData('Read the second year.','Check the second late season.',2,'Return to the late record.'),
   (a,b)=>{const n=siteArchive[b][a];return [{n},[['Site','Valley A'],['Season',b?'Late':'Early'],['Year',a+1],['Count',n??'Unknown']]];},
   'Follow the same hill across the archive. A question mark indicates an unobserved season.',
   'The signed change for a matched pair is later minus earlier. A gap does not establish a decline or a zero. Two endpoints by themselves cannot establish a steady trend.',
   N('Same season, same hill. Count 6 then 10. Later minus earlier?',4,'plants','Ten minus six gives four.','Use one matched pair.'),
   (i,r)=>{const x=8+i,y=2+i%4,z=3+i%3;
     return story(`A site has early and late counts of ${x} and ${x+z}. Next year its early count is ${x+y} and late is missing. ${r?'Another year later its late count is '+(x-1)+'. Compare observed late seasons.':'Compare early seasons.'}`,
       N('Later observed count for the requested season?',r?x-1:x+y,'plants','Select the last observed count for the same season.','Skip the missing entry.'),
       N('Signed change between the selected endpoints?',r?-1-z:y,'plants','Use the later observed value minus the earlier observation for that season.','A missing date contributes no count.'),seasonRule(i));},
   ({a,b,n},u)=>hills()+tree(285,318,.94,u)+
     (n===null?badge([493,261],'?',amber,43):row(349,328,318,n,b?.82:.54,b?amber:lime))+
     S(400,48,'Year '+(a+1)+'    ·    '+(b?'Late':'Early'),mist)+S(409,419,n===null?'No observation':'Count   '+n,aqua));
 const weightsRule=i=>Q(i,'How does an equal-hill mean treat the heavily sampled hill?',
   'Its mean gets the same weight as each other hill','Every extra point creates another hill','Its observations must be discarded',
   'Equal weighting of site means targets a typical sampled hill. A pooled mean targets a typical sampled point. Neither automatically gives an area-weighted regional mean.','Choose the unit being averaged.');
 const hillsModel=(a,b,u)=>{
   const count=1+2*a;
   return ground(37,81,726,271)+series(3,j=>{
     const x=161+239*j,k=j===0?count:1;
     return ellipse([x,205],97,87,j===2?amber:aqua,'#234c3f')+series(k,i=>{
       const p=rotation([x,205],i*360/k,k===1?0:57);
       return circle(p,13,white,j===2?amber:aqua);
     })+S(x,334,[20,80,60][j]+'%',ivory)+pulse([x,205],u,b?79:k*12,j===2?amber:aqua);
   })+dash([520,91],[520,342])+S(279,48,'Reserve A',aqua)+S(641,48,'Reserve B',amber)+S(400,413,b?'Equal hill weights':'Equal point weights',amber);
 };
 plan(64,'The uneven survey','Contrast an average over sample points with an equally weighted average over hills.',weightsRule,
   Q(0,'A hill with low cover contributes most of a reserve’s points. What could pull the pooled mean down?',
     'Its larger weight in the point average','Equal weighting of hill means','The name of the reserve',
     'Pooling counts that hill once per observation.','Check how many entries come from each hill.'),
   [['Low hill points',1,3,5],['Weighting','Points','Hills']],tData('Increase low-hill observations.','Give each hill one vote.',2,'Compare with five low-hill points.'),
   (a,b)=>{const k=1+2*a,mean=b?50:(k*20+80)/(k+1);return [{k,mean},[['A observations by hill',k+' and 1'],['A mean',two(mean)+'%'],['B mean','60%'],['Samples represent','These hills only']]];},
   'Compare the first two hills with the third. Dots represent records. Each hill has one recorded cover value shared by all its dots.',
   'Reserve A has hills at 20 and 80 percent cover. Reserve B shows one hill at 60 percent. Pooling A gives its more sampled hill extra weight. Equal hill weights ignore differences in hill area. Neither calculation supplies a regional census.',
   N('Two hills average 20 and 80 percent cover. Equal-hill mean?',50,'%','Average the two hill values once each.','Set point counts aside.'),
   (i,r)=>{const k=i+1,a=i%2?20:30,b=80,m=35+10*(i%3);
     return story(`Reserve A has ${3*k} point records at ${a}% cover on one hill and ${k} at ${b}% on a second hill. Each of reserve B’s hills has ${m}% cover. ${r?'Compare reserves using equal hill weights.':'Compare reserves by pooling points.'}`,
       N('Number of point records in A?',4*k,'records','Add the two point counts.','Do not treat each record as a separate hill.'),
       N('Mean cover in A under the requested weights?',r?(a+b)/2:(3*a+b)/4,'%','For equal hill weights give each hill one vote. Pooling weights each hill by its point count.','Choose the requested unit.'),
       result(i,'Which reserve has the higher requested mean?',r?(a+b)/2:(3*a+b)/4,m),
       weightsRule(i),spatialRule(i));},
   ({a,b},u)=>hillsModel(a,b,u));

})(typeof window==='undefined'?globalThis:window);
