/* Plant Physiology · U05-P02. Symbolic models with invented records. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A leaf holds a hidden water reserve.|Some water escapes into the air.|Some arrives through the stem.|What happens when these flows differ?',
  12:'The roots share a crowded underground landscape.|Water carries dissolved mineral ions.|Different symbols represent different elements.|Can one element replace every other?',
  13:'Sunlight reaches the crown of a tree.|A tiny opening faces the air.|Look for carbon entering the leaf.|Where could that carbon end up?',
  14:'A sapling becomes a much larger tree.|Its mass includes a changing water store.|Now compare just the dry material.|Where did its carbon come from?',
  21:'Two chambers share a water pathway.|Their water potentials have different signs.|Compare the readings along the path.|Which way should water move?',
  22:'Water travels toward a leaf surface.|Vapor leaves through a tiny opening.|Compare two different surrounding air records.|What changes the tendency for water loss?',
  23:'Follow the water column up this stem.|The pressure changes along its length.|Trace the pull from the canopy.|How can tension travel through water?',
  24:'Four stations trace a path through wood.|Each has a water potential reading.|Check each neighboring pair in turn.|Can water follow the entire route?',
  31:'A sunlit leaf captures energy.|Carbon enters from the surrounding air.|The leaf builds new organic material.|Which arrows represent matter and energy?',
  32:'Night falls over the canopy.|Light no longer reaches the leaves.|Watch the exchange around this branch.|Which process can continue in darkness?',
  33:'A daytime record shows two carbon flows.|One points out and one points in.|The meter reports their combined effect.|What could a zero reading hide?',
  34:'Follow one tree through a complete cycle.|The daylight record covers several hours.|Night lasts a different length of time.|Does the whole cycle gain carbon?',
  41:'Two transport tissues cross this stem.|One path carries dissolved sugars.|Trace a route toward a growing tip.|Can another route lead toward the roots?',
  42:'A young leaf is still expanding.|An older leaf faces the light.|Compare their incoming and outgoing sugars.|Which leaf supplies the rest of the plant?',
  43:'An underground store holds a reserve.|Watch carbon arrive during one period.|Later that reserve supplies a new shoot.|Did the role of this organ change?',
  44:'Two growing organs share one supply.|A fruit begins to claim more.|The total available stays the same.|What might change for the other organ?',
  51:'Two curved cells frame a small pore.|The opening changes across these records.|Watch carbon and water vapor separately.|Which exchanges share this opening?',
  52:'Two root zones look equally wet.|Their oxygen readings tell another story.|Follow the arrows toward each stem.|Can moisture alone explain this difference?',
  53:'One canopy droops in dry ground.|Another droops above a wet surface.|Compare the water budgets inside both.|What evidence separates the two stories?',
  54:'Two landscapes share a wilted canopy.|Now reveal the underground records.|One reading changes the comparison.|What can these records actually establish?',
  61:'A model leaf faces two constraints.|Each places a ceiling on carbon gain.|Compare the smaller and larger limits.|Which change could shift the result?',
  62:'A leaf responds to increasing light.|Early steps change the reading sharply.|Later steps have a smaller effect.|Where does the response begin to flatten?',
  63:'A cloud passes over the canopy.|Light changes before the recorded response.|Line up both traces in time.|How long does the response lag?',
  64:'Two records seem to tell one story.|A third record changes the comparison.|Look for a matched pair of observations.|Can a single explanation survive the evidence?'
 };
 const sel=(id,label,options,type='select')=>({id,label,options:options.map(String),initial:0,type});
 const range=(id,label,options)=>sel(id,label,options,'range');
 const T=(label,values)=>({label,values});
 const N=(ask,number,unit,why,clue)=>({ask,number:number===0?0:number,unit,numericTolerance:.00001,why,clue});
 // Saved journals record choice positions. A variable prompt can keep the
 // original shuffle offset even when the inserted role changes length.
 function Q(i,ask,yes,no,alt,why,clue,offset=ask.length){
   const answer=(i+Math.floor(i/4)+offset)%3,options=i%2?[no,alt]:[alt,no];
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
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','pp'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#pp'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U05-P02-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Plant Physiology',lines:lines[n].split('|'),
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

 const select=(i,ask,key,keys,why,clue,offset)=>Q(i,ask,key,...keys.filter(k=>k!==key),why,clue,offset);
 const glyph=(x,y,r,c=aqua)=>circle([x,y],r,c,c,2)+fade(circle([x+r*.06,y+r*.15],r*.79,navy,navy,0),.32)+
   fade(circle([x-r*.28,y-r*.34],r*.39,white,white,0),.65)+circle([x-r*.45,y-r*.42],r*.13,white,white,0);
 const plate=(x,y,w,h,c=edge)=>panel(x,y,w,h,c,'#081d32',20)+fade(panel(x+6,y+8,w-12,h-16,white,'none',14),.17);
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
 const choose=(i,prompt,keys,q,why,clue,offset)=>select(i,prompt,keys[q],keys,why,clue,offset);
 const lime='#a7ec80',spruce='#429c78',bark='#bb875b',sand='#ecd3a2',mist='#c8f1ff';
 const leaf=(x,y,r,angle=-35,c=lime)=>{
   const silhouette=path('M0 0 Q34 -70 128 0 Q44 64 0 0Z','#23775c',c,3)+
     path('M0 0 Q34 -70 128 0 Q51 -8 0 0Z','#498f53',c,1.6)+
     path('M0 0 Q60 -7 127 0','none',ivory,2.8)+
     series(5,i=>{const d=16+16*i;return line([d,-2],[d+14,18-1.5*i],c,1.8)+line([d,-2],[d+18,-24+2*i],c,1.8);});
   return group(silhouette,pos(x,y,angle)+' scale('+fmt(r/128)+')');
 };
 const rootFan=(p,s=1,c=ivory)=>{
   const fan=series(5,j=>{
     const a=(j-2)*40;
     const f=t=>[a*t+7*sin(468*t+j*36)*t,105*t*(1-.12*abs(j-2))];
     return curve(18,f,c,j===2?6:4)+series(4,i=>{const q=f(.25+.18*i);return line(q,add(q,[i%2?17:-17,13]),sand,2);});
   });
   return group(fan,pos(...p,0)+' scale('+s+')');
 };
 const sprig=(x,y,s=1,droop=0,t=1)=>{
   const stem=curve(32,v=>[11*sin(310*v),-v*191],lime,12);
   return group(stem+series(5,i=>{
     const z=41+30*i,j=i%2?1:-1;
     return leaf(11*sin(z*310/191),-z,122-i*10,(j<0?180:0)+j*(-31+droop+4*sin(200*t+i*26)));
   })+leaf(-9,-187,60,-77+droop*.5),pos(x,y,0)+' scale('+s+')');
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
 const AorB=['A','B','Equal'];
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

 const flow=(x,n,up,t,c=aqua)=>streak([x,up?315:151],[x,up?151:315],n,c,t);
 const gasPair=(p,c=coral)=>glyph(...add(p,[-11,0]),8,c)+glyph(...add(p,[11,0]),8,c)+glyph(...p,9,white);
 const canopy=(t,wet=.5,droop=0)=>soil(218,302,364,124,wet)+rootFan([400,302])+sprig(400,302,.98,droop,t);
 const night=(x,y)=>circle([x,y],34,mist,'#90b4d0')+circle([x+12,y-9],28,navy,navy,0);
 const stores=['Source','Sink','Balanced'];
 const importer=(a,b)=>stores[a>b?0:a<b?1:2];
 const waterTrend=['A to B','B to A','No net flow'];
 const unit='model units';
 const intensity=(i,ask,a,b)=>choose(i,ask,AorB,winner(a,b),'Compare both records in the same units.','Use the requested measurement, not the color of the icon.');


 // 1 · Resource accounts in a fictional, self-feeding green plant.
 const budget=i=>Q(i,'Which balance gives a storage change?','Inputs minus outputs','Only the larger flow','Inputs plus outputs',
   'Transfers into a boundary add to its store. Transfers out subtract.','Follow the arrowheads.');
 const waterRule=i=>Q(i,'What helps water support a soft leaf?','Pressure against cell walls','Carbon in the water molecule','A permanent skeleton of sugar crystals',
   'Water entering a living plant cell can maintain turgor, the pressure of its contents against the wall.','Think of a flexible chamber inside a stronger wall.');
 plan(11,'The hidden reserve','Connect the water budget of a leaf to its stored water.',waterRule,
   Q(0,'A leaf loses water faster than it receives it. What changes first?','Its water store falls','Its dry carbon doubles','Water stops moving',
     'The imbalance draws on stored water.','Compare arrivals with departures.'),
   [['Arrivals',1,3,5],['Departures',1,3,5]],[[0,1,'Compare departures with arrivals.'],[1,1,'Restore equal flows.'],[2,1,'Record a surplus.']],
   (a,b)=>[{gain:2*a+1,loss:2*b+1},[['Starting water',10],['Change',signed(2*(a-b))],['Final water',10+2*(a-b)]]],
   'Change each flow separately and compare the gold markers leaving with the water arriving below.',
   'The water store is measured in invented tokens over one interval. Higher water content can help a leaf maintain pressure. One balance alone cannot establish the cause of a change in leaf posture.',
   N('Start with 8 water tokens. Four enter and three leave. Final water?',9,'tokens','Eight plus four minus three gives nine.','Count each flow once.'),
   (i,r)=>{const start=26+10*i,a=2+i%6,b=5+i%3,k=r?3:1;
     return story(`A model leaf starts with ${start} water tokens. ${k===1?'In one reading,':'In each of '+k+' equal readings,'} ${a} enter and ${b} leave. No other flows occur.`,
       N('Final water tokens?',start+k*(a-b),'tokens','Apply the signed balance for each interval.','Count all intervals.'),waterRule(i));},
   ({gain,loss},u)=>canopy(u,.6,5*(loss-gain))+streak([144,352],[257,196],gain,aqua,u)+streak([502,193],[661,98],loss,amber,u)+
     S(125,406,'In   '+gain,aqua)+S(656,56,'Out   '+loss,amber),true);
 const mineral=i=>Q(i,'Why can minerals matter even in small amounts?','Specific elements have distinct roles','Mineral ions supply all dry carbon','Every ion performs the same task',
   'For example, nitrogen is a constituent of amino acids and magnesium is central to chlorophyll.','Separate amount from chemical identity.');
 const ions=['Nitrogen','Magnesium','Phosphorus'],parts=['Amino acids','Center of chlorophyll','Phosphate in ATP'];
 plan(12,'Small shares','Match essential mineral elements to their roles without mistaking them for a source of carbon.',mineral,
   choose(2,'Which mineral element sits at the center of chlorophyll?',ions,1,'Chlorophyll contains a central magnesium ion.','The green pigment needs a particular metal.'),
   [['Element',...ions],['Diagram','Soil solution','Leaf role']],[[1,0,'Change the selected ion.'],[1,1,'Locate its role.'],[2,1,'Compare a phosphate role.']],
   (a,b)=>[{},[['Element',ions[a]],['Example in the plant',parts[a]],['Supplies carbon atoms?','No']]],
   'Select a symbol near a root and follow its element to a use in the leaf.',
   'Minerals arrive as dissolved ions. Here N, Mg and P name the elements represented by the icons. An ion may be transformed before its atoms appear in organic material. The drawings omit chemical details.',
   choose(0,'Which element occurs in a phosphate group?',ions,2,'Phosphate contains phosphorus.','Read the group name.'),
   (i,r)=>{const j=i%3,n=7+i,a=2+i%4;
     const role=(j===1?'the ':'')+parts[j][0].toLowerCase()+parts[j].slice(1);
     return story(`A board has ${n} labels for ${role} and ${a} unrelated labels. ${r?'An identical board is added.':'Use just this board.'}`,
       choose(i,`Which mineral element did the lab pair with ${role}?`,ions,j,
         ['Amino acids contain nitrogen.','A magnesium ion sits at the center of chlorophyll.','The phosphate groups in ATP contain phosphorus.'][j],
         'Recall the leaf role shown for each element in the lab.',0),
       N(r?'How many labels on both boards combined refer to that role?':'How many labels on this board refer to that role?',n*(r?2:1),'labels',
         r?`Each board has ${n} matching labels, so the two boards have ${2*n}.`:`Only the ${n} labels for ${role} count.`,'Exclude unrelated labels.'),mineral(i));},
   ({a,b},u)=>canopy(u)+badge([138,186],['N','Mg','P'][a],[aqua,amber,rose][a],42)+
     arrow([201,191],b?[325,144]:[341,344],white,5)+pin(b?[314,157]:[369,354],u,[aqua,amber,rose][a])+
     S(410,42,b?parts[a]:'Dissolved ions',white));
 const carbon=(i,sapling=false)=>Q(i,sapling?'What do the sapling’s leaves take in during photosynthesis to supply most of its new carbon?':'What provides the incoming carbon atoms in this ordinary green leaf?',
   'Atmospheric carbon dioxide','Light itself','Water alone',
   sapling?'The leaves use light energy to turn carbon dioxide and water into sugars. Carbon from those sugars becomes part of the sapling’s dry matter.':'Photosynthesis incorporates carbon from carbon dioxide into organic compounds. Light supplies energy.',
   'Look for an input containing carbon.');
 plan(13,'An opening to the sky','Trace carbon atoms from an air molecule into an organic store.',carbon,
   Q(1,'Which input can carry carbon through a stomatal opening?','Carbon dioxide','Water vapor','Photons',
     'Carbon dioxide has one carbon atom per molecule.','Read the name of the gas.'),
   [['Incoming symbols',3,5,7],['Tracked path','Air to leaf','Leaf to air']],[[1,0,'Compare a larger incoming stream.'],[1,1,'Follow a returning symbol.'],[2,1,'Keep track of what remains.']],
   (a,b)=>{const n=3+2*a;return [{n},[['Carbon entering',n],['Carbon returned',b],['Net carbon retained',n-b]]];},
   'Each three-bead symbol represents one carbon dioxide molecule. A white bead represents carbon. Compare incoming and returning flows.',
   'The record counts carbon dioxide entering and leaving separately. In this toy account every carbon not returned stays in the leaf for the interval. Exchange can occur in both directions.',
   N('Six carbon dioxide molecules enter. How many carbon atoms enter?',6,'atoms','Each molecule brings one carbon atom.','Count white centers.'),
   (i,r)=>{const n=12+4*i,a=3+i%4,b=2+i%2;
     return story(`A leaf diagram counts ${n} carbon dioxide molecules entering and ${a} leaving. ${r?'Another '+b+' carbon atoms leave in a sugar export.':'There is no other carbon flow.'}`,
       N('Net increase in leaf carbon?',n-a-(r?b:0),'atoms','Count one carbon per gas molecule. Include any carbon exported in other forms.','The boundary is the leaf.'),carbon(i));},
   ({n,b},u)=>leaf(210,285,383,-19)+sun(97,95,u)+series(n,i=>gasPair([201+68*i,63+77*u]))+
     (b?gasPair([460+193*u,260+82*u]):'')+pin([394,212],u)+S(400,415,'CO₂    ·    white center = carbon',aqua));
 const dryRule=i=>Q(i,'Why compare dry material here?','Stored water can change fresh mass','Dry material has no oxygen atoms','Drying would make minerals disappear',
   'Fresh mass contains a variable water store. Dry material can still include hydrogen and oxygen bound in organic compounds.','Separate stored water from chemically bound atoms.');
 plan(14,'What the tree kept','Separate fresh water from dry matter and identify the source of the tree’s new carbon.',dryRule,
   Q(0,'A growing tree gains dry organic carbon. Which route supplies most of that carbon in this model?','Carbon dioxide through leaves','Mineral salts alone','Sunlight becoming matter',
     'The modeled tree obtains carbon through photosynthesis.','Separate the energy input from the carbon source.'),
   [['Tree record','A','B','C'],['Layers','Fresh','Dry only']],[[1,0,'Compare fresh mass.'],[1,1,'Reveal the dry share.'],[2,1,'Compare a different dry record.']],
   (a,b)=>{const dry=[20,20,40][a],wet=[48,76,62][a];return [{dry,wet},[['Fresh mass',dry+wet],['Stored water',wet],['Dry mass',dry],['Carbon in dry mass',dry*.45]]];},
   'Compare the water layer with the persistent dry layer. All masses are fictional. A and B share the same dry material.',
   'A green tree builds most dry material from carbon dioxide and water. It also needs minerals. This example assigns 45 percent of dry mass to carbon. That proportion varies. Carbon accounts for only part of dry matter.',
   N('A record totals 70 mass units with 48 as stored water. Dry mass?',22,unit,'Exclude the stored water.','Take the difference.'),
   (i,r)=>{const d=10+2*i,h=36+i%4,m=d+h;
     return story(`An ordinary green sapling has ${m} fresh mass units, including ${h} units of stored water. ${r?'For this sapling, carbon is 40 percent of its dry mass.':'Find its dry material.'}`,
       N(r?'Mass of carbon?':'Dry mass?',r?fmt(.4*d):d,unit,'Subtract stored water to get '+d+' units of dry mass.'+(r?' Carbon accounts for 40 percent of that mass.':''),r?'Identify the base for the percentage.':'Which part of the fresh mass is stored water?'),carbon(i,true),dryRule(i));},
   ({dry,wet,b},u)=>canopy(u,.42)+ribbon(653,76,87,277,edge)+panel(660,343-2.4*dry,73,2.4*dry,amber,'@brass')+
     (b?'':panel(660,343-2.4*(dry+wet),73,2.4*wet,aqua,glass))+
     S(689,404,b?'Dry':'Fresh',white)+S(130,198,'Dry   '+dry,amber)+S(130,251,'Water   '+wet,aqua));

 // 2 · Total water potential and movement through the plant.
 const potential=i=>Q(i,'Which direction is favored across a permeable connection?','Higher water potential to lower','Lower water potential to higher','Toward the larger container regardless of potential',
   'Water tends to move toward lower total water potential. A less negative value is higher.','Order the signed values on a number line.');
 const drop=(p,c=aqua)=>group(path('M0 -25 C-7 -12 -18 -4 -18 7 A18 18 0 0 0 18 7 C18 -4 7 -12 0 -25Z','#125b83',c,3)+bubble([-6,6],c,5),pos(...p,0));
 const potentialArrow=(a,b,p,q,u)=>a===b?dash(p,q)+pulse(mix(p,q,.5),u):streak(a>b?p:q,a>b?q:p,2,aqua,u);
 plan(21,'Across the bridge','Order signed water potentials and infer a passive tendency.',potential,
   choose(2,'A has potential −1, B has −4. What is the net tendency?',waterTrend,0,'A has the higher potential.','Which value is closer to zero?'),
   [['A potential',2,-2,-5],['B potential',-2,-5]],[[1,0,'Match potentials.'],[2,0,'Take A below B.'],[2,1,'Match at a lower value.']],
   (a,b)=>{const x=[2,-2,-5][a],y=b?-5:-2;return [{x,y},[['A minus B',signed(x-y)],['Initial tendency',waterTrend[winner(x,y)]]]];},
   'Compare the signed readings. The bridge indicates a water pathway. A dashed line signals no net tendency.',
   'Total water potential can include pressure, dissolved solutes, gravity and matrix effects. These records give totals on one invented scale. No extra pumping is represented.',
   choose(1,'Equal total potentials. Initial tendency?',waterTrend,2,'There is no driving difference.','Compare the totals.'),
   (i,r)=>{const a=-(2*i+4),b=a+(i%2?2:-2),p=1+i%4;
     return story(`The two total potential readings are A ${a} and B ${b}. ${r?'An extra pressure contribution of '+p+' is now added to A.':'Use the readings as given.'} The path is water permeable.`,
       choose(i,'Initial tendency after any stated change?',waterTrend,winner(a+(r?p:0),b),'Compare the final signed totals.','Add the extra pressure only where specified.'),
       N('Final A potential?',a+(r?p:0),unit,'Pressure contributes with its sign.','Track A separately.'),potential(i));},
   ({x,y},u)=>series(2,i=>{const a=[x,y][i],p=190+420*i;return plate(p-104,101,208,230)+drop([p,183])+S(p,278,signed(a),aqua)+S(p,395,['A','B'][i]);})+
     potentialArrow(x,y,[301,209],[499,209],u),true);
 const vapor=i=>Q(i,'What is transpiration?','Loss of water as vapor','Entry of sugar through the roots','Transfer of dry carbon to a fruit',
   'Water evaporates from moist surfaces within the leaf and vapor exits mainly through stomata.','Identify the phase of water leaving the leaf.');
 const vaporGap=(inner,outer,g,u)=>leaf(174,301,427,-6)+series(inner,i=>bubble([251+36*i,268+(i%2)*24],aqua,10))+
   series(outer,i=>bubble([187+58*i,88+11*sin(188*u+i*55)],mist,10))+
   (g?streak([414,213],[414,105],g,amber,u):pulse([415,176],u))+
   S(400,50,'Outside   '+outer,mist)+S(400,415,'Leaf space   '+inner,aqua);
 plan(22,'Into the air','Relate a vapor difference and an opening to water loss at fixed temperature.',vapor,
   Q(0,'At equal temperature, outside vapor rises toward the leaf level. With the opening fixed, what happens to the outward tendency?','It falls','It rises','It always reverses',
     'The outward difference gets smaller.','Compare inside with outside.'),
   [['Outside level',2,5,8],['Opening','Narrow','Wide']],[[1,0,'Compare a smaller difference.'],[1,1,'Compare two openings.'],[2,1,'Match the outside and inside levels.']],
   (a,b)=>{const y=2+3*a,g=(8-y)*(b+1);return [{y,g},[['Inside minus outside',8-y],['Opening factor',b+1],['Vapor loss index',g]]];},
   'Read the vapor levels on the two sides. A gold arrow indicates an outward tendency.',
   'The fictional index is the inside minus outside vapor level times an opening factor. Temperature and other transport conditions are fixed. Actual transpiration also depends on the air boundary layer and other paths.',
   N('Inside 8, outside 3, factor 2. Loss index?',10,unit,'Multiply the difference of five by two.','Use the vapor difference.'),
   (i,r)=>{const n=9+3*i,m=3+i%3,g=2+i%2;
     return story(`A model uses opening factor times inside minus outside vapor level, with the difference taken first. Inside is ${n}, outside ${m}. The factor is ${g}. ${r?'Outside then rises by 2. Use the revised value.':'Read the initial record.'}`,
       N('Loss index?',g*(n-m-(r?2:0)),unit,'Subtract the final outside value, then multiply.','Read the requested interval.'),vapor(i));},
   ({y,g,b},u)=>vaporGap(8,y,Math.ceil(g/2),u)+S(694,200,b?'Wide':'Narrow',amber));
 const tension=i=>Q(i,'What links the pull at a leaf to water below it?','Cohesion of water in a connected column','A chain of dry sugar grains','Sunlight pushing directly on roots',
   'Water molecules attract one another. Evaporation can put a connected xylem column under tension.','Look for the continuous path.');
 const bundle=(x,gap,t)=>{
   const wall=series(2,j=>panel(x-64+106*j,74,22,289,sand,'@brass',6));
   return wall+series(9,i=>gap&&i===4?'':bubble([x+13*sin(140*i),99+30*i-7*t],aqua,15))+
     (gap?line([x-41,213],[x+41,213],amber,4,'6 6'):streak([x+89,337],[x+89,96],4,aqua,t));
 };
 plan(23,'A column under tension','Connect the sign of pressure and continuity of a water column to tension.',tension,
   Q(1,'Which part of the illustrated tree contains the long water pathway?','Xylem','The outer wax layer','The seed coat alone',
     'Water moving upward through a stem commonly travels through xylem.','Find the transport tissue.'),
   [['Canopy pressure',-2,-5,-8],['Column','Connected','Gap in drawing']],[[1,0,'Increase tension in the record.'],[1,1,'Inspect a drawn gap.'],[2,1,'Check pressure without assuming continuity.']],
   (a,b)=>{const t=2+3*a;return [{t},[['Pressure relative to air',-t],['Tension magnitude',t],['Continuous path?',yesNo(!b)]]];},
   'Compare the two columns. A gap in this ideal illustration removes the assumption of a connected liquid path.',
   'Negative pressure relative to surrounding air indicates tension. Its magnitude here is the distance below zero. The simple cohesion and tension picture also requires continuity. This is a single channel model, not a prediction of whole-plant flow.',
   N('Relative pressure −5. Tension magnitude?',5,unit,'Magnitude is an unsigned distance.','Locate zero.'),
   (i,r)=>{const a=3+i,b=a+(i%2?2:-2),n=r?b:a;
     return story(`A connected xylem drawing reports relative pressure −${a} in A and −${b} in B. ${r?'Assess B.':'Assess A.'} Both use one scale.`,
       N('Tension magnitude at the requested point?',n,unit,'For these negative pressures, take the absolute value.','Use the requested record.'),
       intensity(i,'Where is tension stronger?',a,b),tension(i));},
   ({b,t},u,k,intro)=>bundle(397,!intro&&b,u)+S(400,45,'Xylem',ivory)+S(169,203,'Pressure')+S(169,251,'−'+t,aqua)+S(591,402,!intro&&b?'Gap':'Connected',amber));
 const pathRule=i=>Q(i,'Can a favorable start-to-end drop prove every segment slopes the same way?','No, an intermediate rise can occur','Yes, endpoints fix all internal readings','Yes, only length matters',
   'A route can fall overall while rising locally. Compare every neighboring pair.','Look for a counterexample at a middle station.');
 const routeState=['All three forward','A flat step','A reversed step'];
 plan(24,'Through four stations','Distinguish a local reversal from an overall water potential drop.',pathRule,
   choose(1,'Potentials read 0, −2, −1 and −4. Which feature is present?',routeState,2,'The second to third step rises.','Check the middle pair.'),
   [['Third station',-4,-2,1],['Last station',-6,-8]],[[1,0,'Locate a flat step.'],[2,0,'Find a reversal.'],[2,1,'Increase the overall drop.']],
   (a,b)=>{const v=[2,-2,[-4,-2,1][a],-6-2*b];return [{v},[['Total drop',v[0]-v[3]],['Middle step',routeState[a]],['Record',v.join(' → ')]]];},
   'Trace the route from left to right. A dashed connector means equal potential. Each arrow describes an initial tendency.',
   'This is an instantaneous map of total potentials in four connected compartments. Opposing local tendencies need not describe a steady through-flow. The final drop does not determine every intermediate value.',
   choose(0,'Potentials 1, 0, 0 and −3. Which pattern?',routeState,1,'The interior pair has equal readings.','Check for equality.'),
   (i,r)=>{const a=2+i,b=0,c=[-2,0,2][i%3],d=-5-i,p=r?1:0;
     return story(`Read left to right on a connected path. Potentials are ${a}, ${b}, ${c}, ${d}. ${r?'The third station gains one potential unit. Use that later picture.':'Compare adjacent readings.'}`,
       choose(i,'Which pattern describes the resulting steps?',routeState,c+p<0?0:c+p===0?1:2,'Inspect each neighboring pair for a flat or rising step.','Start with the middle step.'),
       N('Whole-path potential drop?',a-d,unit,'Subtract the last reading from the first.','Interior values cancel when adding signed steps.'),pathRule(i));},
   ({v},u)=>series(4,i=>{const x=110+194*i;
     return ribbon(x-46,133,92,173,ivory)+drop([x,191])+S(x,268,signed(v[i]),aqua)+S(x,366,'ABCD'[i])+
       (i<3?potentialArrow(v[i],v[i+1],[x+53,212],[x+140,212],u):'');})+S(400,66,'Water potential',mist),true);


 // 3 · Carbon economy. Uptake is positive and release negative throughout.
 const grossRule=i=>Q(i,'What does a photon supply in this account?','Energy','A carbon atom','A mineral ion',
   'Light transfers energy. Matter must be accounted for separately.','Identify which input can be weighed as plant carbon.');
 const respireRule=i=>Q(i,'Which leaf process can release carbon dioxide during both day and night?','Cellular respiration','Light capture','Passive water loss',
   'Respiration releases usable energy from organic molecules and can continue in darkness.','Think of the energy needs of living cells.');
 const signs=['Net uptake','Net release','Zero net'];
 const signQ=(i,d)=>choose(i,'What does the net carbon account show?',signs,d>0?0:d<0?1:2,
   'Positive gain means net uptake, negative gain means release. Equal inward and outward quantities cancel.','Use carbon in minus carbon out.');
 const ledger=(p,r,u,isDay=true)=>{
   const sky=isDay?sun(95,78,u):night(95,78);
   return sky+canopy(u,.4)+(p?streak([119,187],[316,187],Math.min(7,p),aqua,u):dash([119,187],[316,187]))+
     (r?streak([510,186],[681,186],r,amber,u):'')+
     S(139,252,'In   '+p,aqua)+S(655,253,'Out   '+r,amber)+S(646,89,'Carbon',ivory);
 };
 plan(31,'Energy and atoms','Distinguish carbon incorporated during photosynthesis from the energy that powers it.',grossRule,
   Q(1,'Which incoming item accounts for new carbon in a sunlit leaf?','Carbon dioxide','Light','Water vapor',
     'A carbon dioxide molecule contributes one carbon atom.','Separate light from matter.'),
   [['Fixed carbon',6,12,18],['Display','Gas input','Organic groups']],[[1,0,'Compare different carbon intakes.'],[1,1,'Keep the same atoms grouped.'],[2,1,'Follow another group.']],
   (a,b)=>{const n=6*(a+1);return [{n},[['Carbon dioxide symbols',n],['Six-carbon equivalents',n/6],['Energy input','Light']]];},
   'Follow the centers of the incoming gas symbols. In the second view one ring groups six carbon atoms.',
   'A photosynthetic leaf converts light energy into chemical energy. Carbon fixation places carbon from carbon dioxide in organic matter. Six-carbon equivalents are an accounting convention. They do not describe the first product or every reaction.',
   N('Twelve fixed carbon atoms make how many full six-carbon equivalents?',2,'groups','Two groups account for twelve carbon atoms.','Group six at a time.'),
   (i,r)=>{const n=6*(4+2*i),w=6*(1+i%2);
     return story(`A photosynthesis account records ${n} newly fixed carbon atoms from carbon dioxide. ${r?'Of these, '+w+' enter a separate pool. Count the rest.':'Keep all carbon together.'} One organic unit represents six carbon atoms.`,
       N('Number of complete organic units?',(n-(r?w:0))/6,'groups','Count carbon in the requested pool and group it by six.','The light adds no carbon atoms.'),grossRule(i),carbon(i));},
   ({n,b},u)=>sun(112,88,u)+leaf(160,268,474,-9)+series(n/6,i=>{
     const x=245+153*i;
     return b?series(6,j=>glyph(...rotation([x,228],j*60+u*35,33),11,amber)):
       series(6,j=>gasPair([x+42*(j%3-1),82+46*Math.floor(j/3)+73*u]));
   })+S(400,405,b?'Groups of six':'Incoming carbon dioxide',ivory));
 plan(32,'The night shift','Recognize respiration as a continuing use of organic stores.',respireRule,
   Q(0,'A fictional leaf is in darkness. Can its cells still use stored organic matter?','Yes, through respiration','No, every process requires light','Only water can supply carbon',
     'Respiration can use organic material already present.','Energy can be stored.'),
   [['Released per interval',1,2,3],['Dark intervals',1,3]],[[1,0,'Compare another record.'],[1,1,'Read a longer dark period.'],[2,1,'Compare a higher release.']],
   (a,b)=>{const r=a+1,k=1+2*b;return [{r,k},[['Starting carbon',14],['Carbon released',k*r],['Remaining carbon',14-k*r]]];},
   'Follow only the outward carbon flow during darkness. The record has a fixed initial store.',
   'Water and energy are omitted. The carbon inventory subtracts respiratory release each interval. The model gives no external carbon uptake during darkness. Other plants can have different nighttime exchange patterns.',
   N('Start with 16 carbon tokens and lose 3 each night for two nights. What remains?',10,'tokens','Two losses remove six.','Apply both nights.'),
   (i,r)=>{const n=42+7*i,a=2+i%4,k=r?4:2;
     return story(`A dark leaf record begins with ${n} carbon units and shows respiratory release of ${a} per interval. There is no carbon entering. The record spans ${k} intervals.`,
       N('Remaining organic carbon?',n-a*k,'carbon units','Subtract the total release over all intervals.','Read the length of the record.'),respireRule(i));},
   ({r,k},u,j,intro)=>ledger(0,r,u,intro&&j===0)+series(k,i=>badge([195,328+i*42],i+1,mist,19)));
 const netRule=i=>Q(i,'Does a zero net carbon reading prove both processes have stopped?',
   'No, equal opposing flows can cancel','Yes, every individual flow must be zero','Yes, zero net means no molecules move',
   'A net reading is a difference. Several pairs of gross flows can give the same result.','Try two equal nonzero readings.');
 plan(33,'A quiet meter','Distinguish a measured net exchange from its two modeled components.',netRule,
   Q(1,'Four carbon units enter and four leave. Net result?','Zero net','Net uptake','Net release',
     'Equal flows cancel in the balance.','Compare both arrows.'),
   [['Gross uptake',1,3,5],['Respiratory release',1,3,5]],[[1,0,'Observe a net gain.'],[1,1,'Match flows.'],[1,2,'Observe a loss.']],
   (a,b)=>{const p=1+2*a,r=1+2*b;return [{p,r},[['Gross intake',p],['Release',r],['Net uptake',signed(p-r)]]];},
   'Compare inward and outward flows over the same period. The meter counts carbon entering as positive.',
   'Net uptake equals gross fixation minus respiration in this simplified ledger. Photorespiration and other carbon paths are omitted. The model cannot recover both component rates from the net result alone.',
   N('Gross uptake 2 and release 5. Signed net uptake?',-3,'carbon units','Two minus five gives negative three.','A loss needs a minus sign.'),
   (i,r)=>{const p=6+i,d=[0,2,-2][i%3],x=p-d;
     return story(`The only carbon flows are fixation and respiration. Gross fixation is ${p}. ${r?'The meter gives signed net uptake '+signed(d)+'. Infer release.':'Respiratory release is '+x+'.'} Uptake counts positive.`,
       N(r?'Respiratory release?':'Signed net uptake?',r?x:d,'carbon units','Net equals fixation less release. Rearrange if net is known.','Preserve signs.'),signQ(i,d),netRule(i));},
   ({p,r},u)=>ledger(p,r,u));
 const cycle=(day,light,nightRate,u)=>{
   const t=24*u;
   return ribbon(69,145,662,111,edge)+panel(77,153,646*day/24,95,amber,'@brass')+
     sun(149,86,u,28)+night(646,85)+line([77+t*646/24,137],[77+t*646/24,264],white,6)+
     S(201,313,'Light   '+day+' h',amber)+S(605,313,'Dark   '+(24-day)+' h',mist)+
     S(207,385,'Net   +'+light+' / h',aqua)+S(599,385,'Net   −'+nightRate+' / h',rose);
 };
 plan(34,'After the sun sets','Combine rates measured over unequal light and dark intervals.',respireRule,
   Q(1,'A daytime gain is larger per hour than a night loss. Is that sufficient for a daily gain?',
     'No, the durations matter','Yes, compare rates only','Yes, respiration stops at night',
     'The amount equals the rate multiplied by the time.','Compare lengths of both intervals.'),
   [['Light hours',6,10,16],['Night loss per hour',1,2]],[[1,0,'Compare longer daylight.'],[1,1,'Increase the reported night loss.'],[2,1,'Read the longest day.']],
   (a,b)=>{const h=[6,10,16][a],r=b+1;return [{h,r},[['Light gain',2*h],['Dark loss',r*(24-h)],['Net over 24 hours',signed(2*h-r*(24-h))]]];},
   'Slide through three records. The light and dark bars together span one complete day.',
   'The light rate is already net after respiration. Multiply each rate by its duration. Subtract the total night loss once. Rates are assumed constant within each period.',
   N('Ten light hours gain 3 per hour. Fourteen dark hours lose 1 per hour. Daily net?',16,'carbon units','Thirty gained and fourteen lost leave sixteen.','Use amounts, not just rates.'),
   (i,r)=>{const h=7+i%9,p=2+i%3,a=1+i%2,k=3+i,d=h*(p-(r?1:0))-(24-h)*a;
     return story(`Each of ${k} identical days has ${h} light hours and ${24-h} dark hours. Light ${r?'gross':'net'} uptake is ${p} per hour. ${r?'Daylight respiration releases one per hour. ':''}Dark release is ${a} per hour.`,
       N('Signed net across all days?',k*d,'carbon units','Account for daytime respiration only if given a gross rate. Weight both rates by hours and then days.','Check whether the daytime rate is gross or net.'),signQ(i,d),respireRule(i));},
   ({h,r},u)=>cycle(h,2,r,u),true);

 // 4 · Direction belongs to an individual source-to-sink route.
 const supplyRule=i=>Q(i,'What defines a sugar source for this interval?','Net export','Being above the ground','Being green at any age',
   'A source exports more sugar than it imports. A sink has a net import. These roles can change.','Compare the two amounts at the organ boundary.');
 const routeRule=i=>Q(i,'How can sugar move toward the tip and the roots in one stem?',
   'Different phloem paths can connect different sinks','A single stream has two opposite velocities at once','The xylem must carry all sugars',
   'Separate phloem pathways can carry sugars toward different sinks. The arrows show different channels.','Count the paths, not just the stem.');
 const classifyOrgan=(i,out,inside)=>choose(i,'What is the organ’s role in the requested record?',stores,winner(out,inside),
   'A source has a surplus of exports. A sink imports more. Equal flows balance.','Compare sugar leaving with sugar arriving.');
 const vessels=(j,target,u)=>ribbon(221,51,347,334,edge)+
   series(3,i=>ribbon(264+99*i,74,67,288,i===0?aqua:amber))+
   series(3,i=>flow(298+99*i,j===0&&i===0?5:i===target+1?4:1,i!==2,u,i===0?aqua:amber))+
   S(296,425,'Water',aqua)+S(501,425,'Sugar',amber)+
   pin([j===0?297:396+99*target,151+159*(1-target)],u,white);
 plan(41,'Two lanes through wood','Distinguish transport tissue from direction of movement.',routeRule,
   Q(1,'Which tissue typically transports sucrose from a mature leaf?','Phloem','A stoma','An outer wax layer',
     'Sugar moves in phloem from source to sink.','Look for a connected transport tissue.'),
   [['Highlighted tissue','Xylem','Phloem'],['Sugar destination','Root','Shoot tip']],[[1,0,'Highlight a sugar route.'],[1,1,'Compare a second sugar route.'],[0,1,'Return to the water channel.']],
   (a,b)=>[{target:1-b},[['Selected tissue',a?'Phloem':'Xylem'],['Highlighted path',a?(b?'Toward tip':'Toward root'):'Upward water in this example'],['Sugar destination',b?'Shoot tip':'Root']]],
   'Compare the marked route with the other two. Upward and downward sugar arrows show distinct pathways.',
   'The three lanes are a schematic. Xylem carries water and dissolved minerals. Phloem can transport sucrose to sinks above or below the source. The number of moving symbols is illustrative.',
   Q(0,'Which tissue carries the model’s upward water column?','Xylem','Only phloem','The atmosphere',
     'The water column is in xylem.','Look for the blue lane.'),
   (i,r)=>{const n=13+3*i,m=4+i%3,tip=i%2===0;
     return story(`A leaf exports ${n} sugar units in two phloem lanes. The ${tip?'tip':'root'} receives ${m} and the other sink receives the rest. ${r?'The smaller allocation then increases by two within the same total.':'Keep the initial shares.'}`,
       Q(i,'Which direction carries the larger allocation?',tip?'Toward the root':'Toward the tip',tip?'Toward the tip':'Toward the root','Neither, shares are equal',
         'Compare the named allocation with the remainder.','Check which organ received the smaller amount.'),
       N('How much does the larger sink receive?',n-m-(r?2:0),'sugar units','Subtract the final smaller allocation from total supply.','The two lanes account for all exports.'),routeRule(i));},
   ({a,target},u)=>vessels(a,target,u));
 const pairedLeaf=(out,inside,u)=>leaf(339,214,297,-22)+leaf(243,249,159,-145)+line([245,115],[245,365],lime,16)+line([245,231],[352,211],lime,12)+
   streak([252,191],[407,160],inside,amber,u)+streak([424,247],[249,277],out,aqua,u)+
   S(322,88,'In   '+inside,amber)+S(360,341,'Out   '+out,aqua)+S(400,416,'Right leaf account');
 plan(42,'Changing places','Classify an organ by net sugar movement over the stated interval.',supplyRule,
   Q(2,'A young leaf imports more sugar than it exports. Which term fits?','Sink','Source','No exchange',
     'Net imports support a sink.','Compare the direction of the larger flow.'),
   [['Organ export',1,3,5],['Organ import',1,3]],[[0,1,'Increase imports.'],[1,1,'Compare equal flows.'],[2,1,'Compare a net exporter.']],
   (a,b)=>{const out=1+2*a,inside=1+2*b;return [{out,inside},[['Export',out],['Import',inside],['Net export',signed(out-inside)],['Role',importer(out,inside)]]];},
   'The two arrow counters describe the same selected leaf account. Positive net export indicates supply to the rest of the plant.',
   'Growing leaves often import sugars before becoming net exporters. This distinction concerns transport, not how much sugar is currently stored. The illustration compresses the rest of the plant.',
   choose(1,'A leaf imports 3 sugar units and exports 3 in the same interval. What is its role?',stores,2,'Equal inflow and outflow leave zero net export.','Compare imports and exports for the same interval.'),
   (i,r)=>{const x=4+i,a=x+[2,-2,0][i%3],d=r?1:0;
     return story(`One leaf sends out ${x} sugar units and receives ${a}. ${r?'A later record adds one unit to imports with exports unchanged. Analyze that record.':'Use these flows.'}`,
       classifyOrgan(i,x,a+d),N('Signed net export?',x-a-d,'sugar units','Subtract total incoming from outgoing.','Check for a later record.'),supplyRule(i));},
   ({out,inside},u)=>pairedLeaf(out,inside,u));
 const reserve=(gain,loss,u)=>{
   const n=9+gain-loss;
   return soil(95,215,610,199,.19)+sprig(400,219,.82,0,u)+
     ellipse([397,306],130,68,sand,'@brass',4)+series(n,i=>glyph(322+31*(i%6),268+34*Math.floor(i/6),9,ivory))+
     streak([223,134],[310,251],gain,amber,u)+streak([479,253],[581,134],loss,aqua,u)+
     S(146,84,'In   '+gain,amber)+S(655,84,'Out   '+loss,aqua);
 };
 plan(43,'The underground store','Recognize that a storage organ can switch between net import and export.',supplyRule,
   Q(0,'A store releases sugars to a new shoot. No sugars arrive. What is its current transport role?',
     'Source','Sink','Balanced','The organ is now a net exporter.','Use present flow, not the organ name.'),
   [['Incoming',1,3,5],['Outgoing',1,4]],[[2,0,'Read an interval of accumulation.'],[2,1,'Compare greater export.'],[0,1,'Observe reserve use.']],
   (a,b)=>{const gain=1+2*a,loss=1+3*b;return [{gain,loss},[['Initial reserve',9],['Final reserve',9+gain-loss],['Transport role',importer(loss,gain)]]];},
   'Count the pale beads in the stored pool. Compare an interval with net import and another with net export.',
   'Underground storage organs can accumulate carbon, often as starch. Later stored carbon can support growing shoots. The record uses carbon equivalents and excludes respiration and other destinations.',
   N('Start with 9, import 4 and export 6. End reserve?',7,'units','Four arrive and six leave.','Count signed flows.'),
   (i,r)=>{const n=15+5*i,x=4+i%4,y=3+i%2;
     return story(`An underground pool begins with ${n} units. It first imports ${x} with no exports. ${r?'Next it exports '+y+' with no imports. Consider the last interval for its role.':'Use this interval.'} No other transfers occur.`,
       N('End reserve?',n+x-(r?y:0),unit,'Combine the initial pool and all signed transfers.','Track the whole timeline.'),classifyOrgan(i,r?y:0,r?0:x),budget(i));},
   ({gain,loss},u)=>reserve(gain,loss,u));
 const fruit=(x,y,s=1)=>group(path('M0 -33 Q-46 -53 -40 6 Q-30 62 0 43 Q32 63 44 4 Q41 -55 0 -33Z','#b45138',coral,4)+
   line([0,-28],[9,-60],ivory,6)+ellipse([-19,-10],9,15,amber,'@brass',2),pos(x,y,0)+' scale('+s+')');
 const allocationRule=i=>Q(i,'What makes this trade-off necessary?','Two destinations share a fixed supply','Fruit is always the only sink','Sugar disappears inside phloem',
   'With no storage or other losses, a gain by one destination must come from the other if total supply is fixed.','Check whether the total can change.');
 plan(44,'Fruit and root','Quantify a trade-off between sinks under a fixed total supply.',allocationRule,
   Q(0,'A fruit receives more from a fixed supply divided between fruit and roots. What happens to root allocation?','It falls','It stays fixed','It grows equally',
     'The two allocations have to add to the fixed total.','Identify the constraint.'),
   [['Fruit share',2,4,6],['Total export',8,10]],[[1,0,'Shift two units to fruit.'],[2,0,'Shift two more.'],[2,1,'Compare a larger total.']],
   (a,b)=>{const f=2+2*a,n=8+2*b;return [{f,n},[['Fruit',f],['Roots',n-f],['Total accounted',n]]];},
   'Track the orange fruit and the roots below the stem. Compare an allocation change with a total-supply change.',
   'The leaf exports to just two sinks. This imposes a trade-off at fixed supply. A living plant can also alter assimilation and storage, so the toy conclusion depends on the stated boundary.',
   N('Total 14, fruit 6, no other sinks. Root allocation?',8,'units','Subtract the share sent to fruit.','Use the fixed total.'),
   (i,r)=>{const n=20+5*i,f=6+i%3,d=2+i%4,s=r?4:0;
     return story(`Fruit and root share ${n} exported units. Fruit initially receives ${f}. It later gets ${d} more. ${r?'Total export also rises by four.':'Total export stays fixed.'} No other sinks or reserves occur.`,
       N('Later root allocation?',n+s-f-d,unit,'Subtract the revised fruit share from the revised supply.','Update both flows.'),
       select(i,'How does root allocation change?',delta(s-d),trendValues,'Changes to supply and fruit demand combine.','Compare with the original remainder.'),supplyRule(i),budget(i));},
   ({f,n},u)=>canopy(u)+fruit(587,185,.74+f*.08)+streak([468,178],[536,174],f,amber,u)+
     streak([386,211],[386,347],n-f,aqua,u)+S(640,67,'Fruit   '+f,amber)+S(118,364,'Root   '+(n-f),aqua),true);


 // 5 · Compare fictional records. Moisture and root-zone oxygen are independent fields.
 const tradeRule=i=>Q(i,'What can a narrower stomatal pore restrict when gradients stay fixed?',
   'Carbon dioxide entry and water vapor loss','Only light entering the leaf','Water vapor alone, never carbon dioxide',
   'The shared opening contributes to gas exchange in both directions.','Look for a shared route.');
 const pore=(a,b,u)=>{
   const w=13+27*a;
   return series(2,j=>{
     const d=j?1:-1,pts=seq(35).map(i=>{
       const t=i/34;
       return [400+d*(29+w*sin(t*180)),77+t*284];
     });
     return region(pts.concat([...pts].reverse().map(([x,y],i)=>[x+d*(27+65*sin(i*180/34)),y])),lime,'#29764e')+
       series(6,i=>glyph(...add(pts[4+5*i],[d*41,0]),9,lime));
   })+(b?streak([400,226],[400,37],a+1,aqua,u):streak([400,37],[400,226],a+1,amber,u))+
     S(400,423,b?'Water vapor leaves':'Carbon dioxide enters',b?aqua:amber);
 };
 plan(51,'One opening, two flows','Contrast carbon dioxide entry and water vapor loss through the same stomatal pore.',tradeRule,
   Q(1,'What pair of cells borders this adjustable opening?','Guard cells','Two growing roots','Two xylem vessels',
     'Guard cells regulate the opening of a stoma.','Locate the two green shapes around the pore.'),
   [['Opening factor',1,2,3],['Gas','Carbon dioxide','Water vapor']],[[2,0,'Compare a wider opening.'],[2,1,'Follow the other gas.'],[0,1,'Revisit the narrow opening.']],
   (a,b)=>[{g:a+1},[['Direction',b?'Outward':'Inward'],['Opening factor',a+1],['Flux index',(a+1)*(b?3:2)]]],
   'Compare two flux indices with their own fixed gradients. The arrow follows a path through the pore in a schematic projection.',
   'Guard cells influence pore size. The fictional index multiplies opening factor by a fixed gradient index of two for carbon dioxide or three for water vapor. The indices do not imply identical diffusivities or fixed real-world ratios.',
   N('Opening factor 2 with a gradient index of 3. Product?',6,'index units','Multiply the two indices.','Do not add the factors.'),
   (i,r)=>{const g=2+i,h=i%2?2:3;
     return story(`The model flux equals opening factor times gradient index. The opening factor is ${g}. A ${h===2?'carbon dioxide':'water vapor'} gradient has index ${h}. ${r?'The opening factor drops by one. Use the new record.':'Use the recorded opening.'} The leaf is taking up carbon and losing vapor.`,
       N('Flux index?',(g-Number(r))*h,'index units','Use the final factor multiplied by this gas’s gradient.','Change only the opening factor.'),
       Q(i,'Direction for the stated gas?',h===2?'Inward':'Outward',h===2?'Outward':'Inward','Zero net',
         'In this record carbon enters and vapor leaves.','Find the gas named in the record.'),tradeRule(i));},
   ({a,b},u)=>pore(a,b,u));
 const oxygenRule=i=>Q(i,'Why can a wet root zone still coincide with low uptake?',
   'Low oxygen can impair normal root function','Liquid water always replaces oxygen','Only the light level determines water entry',
   'Roots commonly depend on oxygen for aerobic respiration. A wet substrate can have little air in its pores. Oxygen shortage can impair water uptake.','Separate available water from root function.');
 const compareRule=i=>Q(i,'Can a single pair of records establish a sole cause?',
   'No, other differences could remain','Yes, two records prove a universal cause','Yes, the larger value always identifies a cause',
   'An association can challenge a claim of sufficiency without establishing a unique mechanism.','Ask what remains unrecorded.');
 const soilRecords=[
   {water:8,air:7,uptake:6,loss:5},
   {water:8,air:2,uptake:2,loss:5},
   {water:2,air:7,uptake:3,loss:5},
   {water:6,air:6,uptake:5,loss:5}
 ];
 const rootCard=(p,j,level,u,tag)=>{
   const {water,air,uptake,loss}=soilRecords[j],focus=level===1;
   return plate(p-156,44,312,358,focus?amber:edge)+
     soil(p-145,241,290,134,water/9)+rootFan([p,242],1.05)+sprig(p,241,.56,uptake<loss?66:0,u)+
     (level?series(air,k=>bubble([p-121+39*k,329+12*sin(71*k+150*u)],white,8))+
       S(p,428,'Water '+water+'   ·   O₂ '+air,aqua):S(p,428,'Uptake   '+uptake,aqua))+
     streak([p+107,276],[p+107,157],uptake,amber,u)+S(p,85,tag,ivory);
 };
 const pairScene=(a,b,layer,u)=>rootCard(209,a,layer,u,'A')+rootCard(591,b,layer,u,'B');
 const zoneInfo=['Moisture matched','Oxygen matched','Neither matched'];
 plan(52,'Wet ground, different air','Pin the two records with equal moisture and unequal oxygen. Compare their reported uptake.',oxygenRule,
   Q(0,'Two records have the same high moisture. Must uptake match?','No, other conditions can differ','Yes, moisture alone fixes uptake','Yes, high moisture eliminates respiration',
     'Moisture is only one condition affecting water uptake.','Look for another observation.'),
   [['Root-zone record','A','B','C'],['Layer','Water and oxygen','Uptake']],[[0,0,'Inspect wet record A.'],[1,0,'Compare equally wet B.'],[1,1,'Read the uptake in B.'],[0,1,'Compare uptake in A.']],
   (a,b)=>{const q=soilRecords[a];return [q,[['Record','ABC'[a]],['Moisture index',q.water],['Oxygen index',q.air],['Uptake index',q.uptake],['Current layer',b?'Uptake':'Water and oxygen']]];},
   'Pin record A and then record B on the water and oxygen layer. Compare the same two records on the uptake layer. The left card always shows reference A.',
   'These are fictional observations. A and B have equal moisture but unequal oxygen and uptake. That pattern fits an oxygen limitation and shows moisture alone is insufficient here. It cannot establish the sole cause.',
   intensity(1,'A and B both have moisture 8. A has oxygen 7, B has 2. Which has greater measured oxygen?',7,2),
   (i,r)=>{const w=5+i%4,o=6+i,t=2+i,j=i%2;
     return story(`Records A and B each have moisture ${w}. Their oxygen indices are ${j?2:o} and ${j?o:2}. Their uptake indices are ${j?t:t+3} and ${j?t+3:t}. ${r?'A third record at the same moisture has uptake '+(t+5+i%4)+'. Use all three to find the range.':'Compare these two only.'}`,
       choose(i,'Which original record has lower oxygen?',AorB,j?0:1,'Compare the two oxygen values. Equal moisture does not imply equal oxygen.','Focus on the oxygen column.'),
       N(r?'Range of uptake across all records?':'Lower of the two uptake readings?',r?5+i%4:t,'index units','The range runs from the smallest reading to the largest.','Compare uptake within the equal-moisture set.'),oxygenRule(i),compareRule(i));},
   ({a,b},u,k,intro)=>intro?pairScene(0,1,k<2?1:0,u):rootCard(209,0,1-b,u,'Reference A')+rootCard(591,a,1-b,u,'Record '+'ABC'[a]));
 const stressRule=i=>Q(i,'What can falling leaf water content reduce?','Turgor pressure','The number of carbon atoms in water','The length of the day',
   'A decline in cell water can reduce pressure against walls and soften a leaf.','Look for a physical support mechanism.');
 plan(53,'Similar silhouettes','Distinguish two possible routes to a water deficit without inferring a cause from shape alone.',stressRule,
   Q(2,'Can the same droop occur in dry and wet records?','Yes, both can have uptake below loss','No, only dry ground is compatible','No, wet ground prevents every deficit',
     'Different constraints can produce the same direction of water imbalance.','Compare water entering with water leaving.'),
   [['Record','Dry','Wet, lower oxygen','Balanced'],['Visible layer','Flow','Ground']],[[1,0,'Match the droop in another record.'],[1,1,'Reveal the ground layer.'],[0,1,'Compare the dry record.']],
   (a,b)=>{const j=[2,1,3][a],q=soilRecords[j];return [{j},[['Uptake',q.uptake],['Loss',q.loss],['Water change',signed(q.uptake-q.loss)],['Moisture and oxygen',q.water+' and '+q.air]]];},
   'Compare the right-hand record with the reference on the left. Similar droop can accompany different root-zone readings.',
   'A deficit occurs when uptake falls below loss over the stated interval. The canopy pose is a simplified sign in this atlas, not a general diagnosis of a cause.',
   N('A leaf gains 3 and loses 5. Signed change?',-2,unit,'Gains minus losses is negative.','Use a minus sign for a deficit.'),
   (i,r)=>{const w=i%2?9:2,o=i%2?2:8,a=3+i,l=a+1+i%4,k=r?2:1;
     return story(`A drooping record shows moisture ${w} and oxygen ${o}. Below 4 counts as low on either fictional index. Water gain is ${a}, loss ${l} per interval, for ${k} ${k===1?'interval':'intervals'}.`,
       Q(i,'Which reading is flagged low?',w<4?'Moisture':'Oxygen',w<4?'Oxygen':'Moisture','Both',
         'Use the recorded threshold for these fictional indices.','Classify the observations without inferring a sole cause.'),
       N('Signed water change?',k*(a-l),unit,'Subtract loss from gain over all intervals.','A deficit is negative.'),stressRule(i));},
   ({b,j},u)=>pairScene(2,j,b,u));
 const matching=(a,b)=>a.water===b.water?0:a.air===b.air?1:2;
 plan(54,'Below the surface','Choose a matched comparison and explain which single-factor account it challenges.',compareRule,
   Q(0,'To test whether moisture alone predicts uptake, which contrast is most useful?',
     'Equal moisture with different uptake','Different moisture and identical lighting only','The same record printed twice',
     'A single moisture value predicting two uptake values challenges that deterministic rule.','Hold the proposed predictor fixed.'),
   [['Pair','Dry and wet','Wet comparison','Dry comparison'],['Layer','Uptake','Ground evidence']],[[0,1,'Compare the two low-uptake records.'],[1,1,'Find equal moisture.'],[2,1,'Find equal oxygen.']],
   (a,b)=>{const [x,y]=[[2,1],[0,1],[0,2]][a],p=soilRecords[x],q=soilRecords[y];
     return [{x,y},[['Moisture A and B',p.water+' and '+q.water],['Oxygen A and B',p.air+' and '+q.air],['Uptake A and B',p.uptake+' and '+q.uptake],['Matched evidence',zoneInfo[matching(p,q)]]]];},
   'Look beneath the two canopies. Find a pair that differs in uptake with one measured condition unchanged.',
   'The data separate a dry record from a wet record with lower oxygen. Both can show a deficit. A pair with equal oxygen and different moisture tests a different claim from a pair with equal moisture.',
   choose(0,'A has moisture 2 and oxygen 7. B has moisture 8 and oxygen 7. Which comparison?',zoneInfo,1,
     'The oxygen index stays at seven.','Compare like with like.'),
   (i,r)=>{const j=i%3,x=3+i,w=j===0?x:x+3,o=j===1?7:3;
     return story(`A has moisture ${x}, oxygen 7 and uptake ${x+5+i%3}. B has moisture ${w}, oxygen ${o} and uptake ${x+1}. ${r?'C has moisture '+x+', oxygen 1 and uptake '+(x+2)+'. Use A and B for matching, then all three for the spread.':'Use both to check for a match.'}`,
       choose(i,'What is held equal between A and B?',zoneInfo,j,'Compare the moisture pair and the oxygen pair separately.','Only an exact match qualifies.'),
       N(r?'Largest minus smallest uptake across all records?':'Lower uptake?',r?4+i%3:x+1,'index units','Look at uptake, not either condition.','Use every requested record.'),oxygenRule(i),compareRule(i));},
   ({x,y,b},u)=>pairScene(x,y,b,u));


 // 6 · Compare hard ceilings with a smooth response and a delayed signal.
 const limits=['Light ceiling','Water ceiling','Both tied'];
 const lower=(x,y)=>x<y?0:y<x?1:2;
 const limitRule=i=>Q(i,'Why can raising one ceiling leave the result unchanged?',
   'The lower ceiling can remain fixed','A larger number always controls','Light and water are the same resource',
   'When output is the lesser of two capacities, changing the larger alone cannot raise that minimum.','Locate the active bound first.');
 const bottleneck=(x,y,u)=>{
   const bar=(p,h,c,t)=>ribbon(p-53,101,106,246,c)+panel(p-40,337-26*h,80,h*26,c,c,7)+S(p,392,t,c)+S(p,74,h,white);
   const h=Math.min(x,y);
   return bar(166,x,amber,'Light')+bar(399,y,aqua,'Water')+bar(634,h,lime,'Output')+
     dash([85,337-h*26],[722,337-h*26])+pin([634,337-h*26],u,white);
 };
 plan(61,'The lower ceiling','Apply a limiting-factor model and recognize a tie.',limitRule,
   Q(1,'The model output is the smaller of two ceilings. If both are equal, which binds?','Both','Neither','Only the first',
     'Each equals the maximum possible output.','Both are upper limits.'),
   [['Light ceiling',2,5,8],['Water ceiling',5,8]],[[1,0,'Find a tie.'],[2,0,'Raise light past the water ceiling.'],[2,1,'Compare a new water ceiling.']],
   (a,b)=>{const x=2+3*a,y=5+3*b;return [{x,y},[['Capacity from light',x],['Capacity from water',y],['Output',Math.min(x,y)],['Binds',limits[lower(x,y)]]]];},
   'Both capacity bars use the same units of modeled carbon gain. Follow the dashed line to the output.',
   'The lesser of two independent capacities is a useful hard-ceiling analogy. Real responses can be smooth, co-limited and time-dependent. These capacities are invented outputs in common units.',
   choose(2,'Light allows 7, water allows 4. Which binds?',limits,1,'Four is the tighter bound.','Look for the lower ceiling.'),
   (i,r)=>{const x=7+4*i,y=x+[0,2,-2][i%3],z=x+(r?1:0);
     return story(`A model takes the smaller carbon capacity. The light ceiling is ${x} and the water ceiling is ${y}. ${r?'A second record raises light capacity by one. Use the revised record.':'Use these capacities.'}`,
       choose(i,'Which ceiling binds?',limits,lower(z,y),'A tie means both equal the limiting value.','Compare after the stated change.'),
       N('Output?',Math.min(z,y),'carbon units','Take the smaller capacity.','Both are upper bounds.'),limitRule(i));},
   ({x,y},u)=>bottleneck(x,y,u),true);
 const curveRule=i=>Q(i,'What does a smaller gain for the same extra light indicate?',
   'Diminishing response over those intervals','The leaf now releases no carbon','The curve must be falling',
   'A positive slope can get smaller while the response keeps rising.','Separate a change in slope from a change in sign.');
 const curveValue=(x,k)=>12*x/(x+k);
 const responseGraph=(x,k,u)=>{
   const P=z=>[111+z*60,353-24*curveValue(z,k)];
   return axes(111,353,603,284)+curve(70,t=>P(t*10),lime,7)+
     graph([[P(x)[0],353],P(x),[111,P(x)[1]]],amber,3,'7 8')+pin(P(x),u)+
     S(400,45,'Gross uptake   '+two(curveValue(x,k)),lime)+S(400,419,'Light index   '+x,amber);
 };
 plan(62,'The flattening curve','Distinguish a diminishing positive response from an actual decline.',curveRule,
   Q(1,'A rising curve flattens toward a ceiling. What happens to successive gains for equal steps?','They shrink','They become negative by definition','They must be zero from the start',
     'Approaching a ceiling can involve small positive increases.','Compare differences over equal widths.'),
   [['Light index',1,2,4,8],['Half-response index',2,4]],[[1,0,'Compare low light readings.'],[3,0,'Move near the upper end.'],[3,1,'Switch response curves.']],
   (a,b)=>{const x=2**a,k=2+2*b,y=curveValue(x,k);return [{x,k},[['Light index',x],['Gross uptake',two(y)],['Gain over one more step',two(curveValue(x+1,k)-y)]]];},
   'Compare the height of the marked point and the change from adding one unit. Read the exact model in the note.',
   'This illustrative saturating curve uses 12 times light divided by the sum of light and the half-response index. Output equals 6 at the half-response index and approaches 12. Values are rounded to two decimals. The formula is not a species fit.',
   N('Light 2 and half-response index 2. Output?',6,'carbon units','Twelve times two divided by four gives six.','When the indices match, the curve reaches half the ceiling.'),
   (i,r)=>{const a=3+i,b=a+5+i%3,c=b+2,j=r?b-a:c-b;
     return story(`Equal light steps give successive gross uptake readings ${a}, ${b}, ${c}. ${r?'Report the first gain as a percentage of the second gain.':'Report the last observed uptake.'}`,
       N(r?'First gain as percent of second?':'Final uptake?',r?100*j/(c-b):c,r?'%':'carbon units',
         'A gain is a difference of consecutive readings. For a percentage, divide the requested gain by its reference and multiply by a hundred.','Distinguish a level from a step in that level.'),
       Q(i,'Which change actually occurred?','Uptake rose at a decreasing rate','Uptake fell','Both gains were identical',
         'Both differences are positive and the second is smaller.','Check each sign.'),curveRule(i));},
   ({x,k},u)=>responseGraph(x,k,u),true);
 const lagRule=i=>Q(i,'Can matching lag times alone establish a unique cause?',
   'No, other drivers may also vary','Yes, a delay proves a single mechanism','Yes, simultaneous changes rule out alternatives',
   'Timing constrains an explanation but does not identify all contributing factors.','Consider unmeasured drivers.');
 const lagChart=(t,d,u)=>{
   const x=n=>145+n*51,y=264;
   return axes(145,365,571,295)+graph([[145,148],[x(t),148],[x(t),86],[706,86]],amber,7)+
     graph([[145,327],[x(t+d),327],[x(t+d),y],[706,y]],aqua,7)+
     dash([x(t),153],[x(t),217])+dash([x(t+d),222],[x(t+d),258])+
     arrow([x(t),199],[x(t+d),199],white,4)+pin([x(t)+u*51*d,199],u)+
     S(78,123,'Light',amber)+S(77,312,'Rate',aqua)+S(406,418,'Ticks   '+t+' → '+(t+d),white);
 };
 plan(63,'After a cloud','Match the onset of a driver with a delayed response on a second trace.',lagRule,
   Q(0,'Light changes at tick 4. A response changes at tick 6. What follows?','The response lags light','The response leads light','The records are simultaneous',
     'The response first changes later.','Order the two onsets.'),
   [['Light onset',1,3,5],['Response delay',2,4]],[[1,0,'Move the light onset.'],[1,1,'Increase the delay.'],[2,1,'Move both onsets.']],
   (a,b)=>{const t=1+2*a,d=2+2*b;return [{t,d},[['Light onset',t],['Response onset',t+d],['Lag in ticks',d]]];},
   'Read the horizontal separation between the two rising steps. Both traces use one time axis but separate vertical scales.',
   'Lag equals response onset minus light onset. Photosynthetic responses to light can be delayed. An ideal step and a fixed delay are illustrative. They omit induction details and natural variation.',
   N('Driver onset 3, response onset 8. Lag?',5,'ticks','Eight minus three is five.','Time runs left to right.'),
   (i,r)=>{const a=3+i,t=2+i%5,b=a+t;
     return story(`Light first rises at tick ${a}. A response first rises at tick ${b}. ${r?'The second clock reads one tick late. Subtract one from the response timestamp.':'Both clocks agree.'}`,
       N('Corrected lag?',t-Number(r),'ticks','Correct any clock error before finding the onset difference.','Read the clock note.'),lagRule(i));},
   ({t,d},u)=>lagChart(t,d,u),true);
 const pairKeys=['A and B','A and C','B and C'];
 const trio=(i)=>{
   const x=i%3,h=6+i,y=2+i%4,rows=[[h,8,y+4+i%5],[h,3,y],[h+3,8,y+2]];
   return x===0?rows:x===1?[rows[1],rows[2],rows[0]]:[rows[2],rows[0],rows[1]];
 };
 const rowsView=(data,a,b,u)=>series(3,j=>{
   const x=169+231*j,[w,o,h]=data[j],v=b?h:o,c=b?lime:amber;
   return (a===j?'':ribbon(x-89,68,178,280,aqua))+soil(x-79,206,158,98,w/10)+
     sprig(x,206,.41,h<5?57:0,u)+S(x,43,'ABC'[j],a===j?white:aqua)+
     S(x,346,'Water '+w,mist)+S(x,410,(b?'Gain ':'Air ')+v,c);
 });
 plan(64,'The third record','Challenge a moisture-only explanation with matched observations and identify missing evidence.',compareRule,
   Q(1,'A rule assigns a single gain to each moisture reading. What observation rules it out?',
     'Equal moisture with unequal gains','Two identical rows','A lone record with a large gain',
     'A deterministic rule cannot assign different outputs to the same input.','Seek a repeated input.'),
   [['Selected pair',...pairKeys],['Compare','Oxygen index','Carbon gain']],[[0,1,'Find the moisture match.'],[1,1,'Compare a different pair.'],[1,0,'Inspect the oxygen match.']],
   (a,b)=>{const data=trio(0),[x,y]=[[0,1],[0,2],[1,2]][a],left=data[x],right=data[y];
     return [{data,other:3-x-y},[['Pair',pairKeys[a]],['Equal moisture?',yesNo(left[0]===right[0])],['Equal oxygen?',yesNo(left[1]===right[1])],['Gain difference',abs(left[2]-right[2])]]];},
   'A cyan frame selects a pair. Keep the water readings visible while switching between oxygen and carbon gain.',
   'A and B have equal moisture but unequal oxygen and gain. A and C have equal oxygen but unequal moisture and gain. Neither index alone can reproduce all three exact records. These comparisons support more than one possible mechanism.',
   Q(0,'Equal moisture yields two different exact gains. Which conclusion is warranted?','Moisture alone is insufficient here','Oxygen alone must be the cause','Moisture is irrelevant everywhere',
     'The pair contradicts the single-input rule but cannot identify a universal cause.','Limit the claim to the records.'),
   (i,r)=>{const rows=trio(i),match=r?1:0,j=r?[1,2,0][i%3]:i%3;
     return story(`Rows give moisture, oxygen and carbon gain in that order. ${rows.map((v,k)=>'ABC'[k]+' '+v.join(', ')).join('. ')}. Test a rule using only ${r?'oxygen':'moisture'} to predict one exact gain per input.`,
       choose(i,'Which pair contradicts that rule?',pairKeys,j,'Match the stated predictor and compare both gains.','Look for identical values in the requested column.'),
       Q(i,'Which conclusion survives?','That predictor alone cannot fit every row','The matched factor is always irrelevant','The other factor must be the only cause',
         'The matched condition cannot explain the gap on its own.','Distinguish a failed prediction from proof of a rival.'),
       N('Absolute gain difference in that pair?',(match?2:4)+i%5,'carbon units','Subtract the smaller gain from the larger.','Use the last column.'),compareRule(i));},
   ({data,other,b},u)=>rowsView(data,other,b,u));

})(typeof window==='undefined'?globalThis:window);
