/* Geology · U11-P01. Authored geological examples. No compiler, code evaluation or external input. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'Three bright crystals look deceptively similar.|Their recorded scratch resistance tells another story.|Compare them against one reference mineral.|What does the ranking leave out?',
  12:'A crystal breaks along smooth surfaces.|Some faces repeat in parallel sets.|Turn the fragment to compare their angles.|How many distinct directions appear?',
  13:'A crystal grew in open space.|Its sides repeat around a long axis.|Another fragment shows only broken surfaces.|Which shapes preserve the original growth?',
  14:'The gallery has lost a label.|One clue narrows the possible minerals.|Another separates two similar fragments.|Which identification fits both records?',
  21:'A glowing melt begins to cool.|Growing crystals share the remaining space.|One sample holds much larger grains.|What history could explain that texture?',
  22:'A river leaves a layer of grains.|Burial and cement bind them together.|Compare the sizes trapped in each rock.|Which deposit fits the evidence?',
  23:'An older rock changes underground.|Minerals grow while the rock stays solid.|Aligned grains appear in one sample.|What could produce that shared direction?',
  24:'Three stones arrive from different settings.|One carries pieces of older rocks.|Another shows a fabric of aligned minerals.|Which histories explain their textures?',
  31:'Several beds build up in order.|The entire stack tilts to one side.|Erosion cuts across the raised edges.|Which beds still reach the surface?',
  32:'A dark intrusion cuts older beds.|A fault splits the layered rock.|Slide the pieces back into alignment.|Which feature existed before the break?',
  33:'A mineral preserves a natural clock.|Each interval leaves a smaller parent fraction.|Follow the changing proportion through time.|Which assumption makes the clock useful?',
  34:'Two dated beds frame a missing interval.|An older surface lies beneath younger cover.|Trace where the lower beds end.|How precisely can we date the gap?',
  41:'New ocean floor forms along a ridge.|Matching magnetic bands drift apart.|Compare the same boundary on both sides.|Which distance tells the full opening rate?',
  42:'Two plates move toward a trench.|One slab bends beneath the other.|Change their speeds in a common frame.|How quickly does the gap close?',
  43:'Landmarks face each other across a fault.|The two sides slide past one another.|Compare motion parallel to the boundary.|How much relative offset builds up?',
  44:'Magnetic bands record a long history.|Satellite measurements cover a shorter window.|Put both records into common units.|Would matching numbers prove constant motion?',
  51:'A crack opens in exposed rock.|The block breaks into smaller pieces.|Another sample changes its minerals instead.|Which changes happen without transport?',
  52:'Loose grains wait beside a channel.|Faster flow carries a different load.|Watch the larger pieces begin to move.|Which grains remain behind?',
  53:'A river enters a quieter basin.|Different grains settle at different rates.|Keep track of what enters and leaves.|How much sediment stays in storage?',
  54:'Two channels carry similar material.|One channel loses energy downstream.|Compare the sediment reaching each outlet.|Can one deposit reveal the whole journey?',
  61:'A disturbance travels through solid rock.|Two wave types follow different motions.|Compare the first and second arrivals.|What sets the gap between them?',
  62:'A map boundary crosses a hillside.|The beds continue beneath the ground.|Shift the section to another location.|Where should the hidden contact appear?',
  63:'An echo returns from below ground.|A deeper boundary takes more travel time.|A different wave speed changes it too.|Can one echo fix the depth?',
  64:'Two underground models fit the first echo.|Another boundary supplies a new observation.|Compare each prediction with its uncertainty.|Which structures remain possible now?'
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
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','earth'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#earth'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U11-P01-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Geology',lines:lines[n].split('|'),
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
   },drag?({x})=>stepDrag('a',a.length-1,x):undefined);
 };


 // Glyphs depict data movement. Annotate state with text as well as color.
 const lilac='#d5bdf9';
 const tag=(x,y,t,c=white)=>guide(x,y,t,c);
 const led=(p,u,c=amber)=>mark(p,c)+pulse(p,u,20,c);
 const tData=(a,b,x,c)=>[[1,0,a],[1,1,b],[x,1,c]];

 const at=(x,y,k,body,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${body}</g>`;
 const path=(d,c=edge,fill='none',width=4)=>`<path d="${d}" stroke="${c}" fill="${fill}" stroke-width="${width}"/>`;
 const cap=t=>tag(400,46,t,ivory);
 const foot=(v,intro)=>tag(400,415,intro?'Read the evidence':v,amber);
 const shale='#534d79',sand='#9e5f40',slate='#173b56',ice='#90cdff',light='#ffc695',lava='#e86643',silt='#4e6576';
 const dx=i=>i%2?-1:1;
 const direction=(i,x,y,ask,names=['A','B','Equal'])=>choose(i,ask,names,x>y?0:x<y?1:2,'Compare the two records in matching units.','Check whether the two values are equal.');
 const yn=(i,ask,x,why,hint)=>Q(i,ask,yesNo(x),yesNo(!x),'No observation is supplied',why,hint);
 const samples=(x,prompt,why,hint,unit='samples')=>N(prompt,x,unit,why,hint);
 const illustrate='This synthetic record is a simplified teaching example. ';
 const specks=(x,y,w,h,n,c=ivory)=>series(n,j=>line([x+((j*83+34)%w),y+((j*67+17)%h)],[x+((j*83+34)%w)+4,y+((j*67+17)%h)+1],c,3));
 const ground=(x,y,w,h,fill=sand)=>panel(x,y,w,h,edge,fill,5)+specks(x+5,y+5,w-14,h-12,Math.floor(w/20));
 const crust=(x,y,w,h)=>series(3,j=>ground(x,y+j*h/3,w,h/3,[slate,sand,shale][j]));
 const route=(points,u,c=aqua,thick=6)=>{
   const t=u*(points.length-1),j=Math.min(points.length-2,Math.floor(t));
   return path('M'+points.map(p).join('L'),c,'none',thick)+led(mix(points[j],points[j+1],t-j),u,amber);
 };
 const rock=(x,y,n,c,f,r,a=0)=>at(x,y,r,region(seq(n).map(j=>{const t=j*2*Math.PI/n;return [(1-.08*(j%3))*Math.cos(t),.82*Math.sin(t)];}),c,f,.12),a);
 const minerals=['Halite','Calcite','Quartz'],hard=[2.5,3,7],planes=['Three at right angles','Three oblique','None'];
 const crystal=(j,u,broken=false)=>{const c=[ice,light,lilac][j],h=broken?36:83;
   if(j===2)return broken?
     region([[-96,0],[-47,-63],[48,-72],[88,-14],[65,65],[-48,76]],c,glass,5)+
     path('M-68 4 Q-5 -63 68 -16M-61 17 Q-9 -32 53 6 M-49 30 Q-9 2 33 26',c,'none',5)+pulse([34,7],u,19):
     series(3,v=>{const l=[-89,-41,41][v],r=[-41,41,89][v],y=[-46,-32,-46][v];
       return region([[l,y],[0,-131],[r,y]],c,v===1?'@metal':slate,4)+
         region([[l,y],[r,y],[r,y+135],[l,y+135]],c,[shale,glass,slate][v],4);})+
       line([-27,3],[-27,58+30*u],white,4);
   const q=j?47:0;
   return region([[-89,-h],[0,-h+32],[q,h+32],[-89+q,h]],c,j?sand:slate,4)+
     region([[0,-h+32],[89,-h],[89+q,h],[q,h+32]],c,j?'@brass':'@pane',4)+
     region([[-89,-h],[0,-h-32],[89,-h],[0,-h+32]],c,j?'@metal':glass,4)+
     line([-69+q*.24,-h*.5+5],[-14+q*.24,-h*.5+25],white,4)+pulse([0,-h+32],u,16,c);
 };


 const hardRule=i=>Q(i,'What does a larger Mohs value indicate?',
    'Greater scratch resistance','Greater density in exact proportion','Twice the number means twice the strength',
    'Mohs hardness is an ordinal comparison of scratch resistance. Its spacing is uneven.','Think about ranking rather than ratios.');
 const harder=(i,x,y)=>choose(i,'Which mineral has the higher hardness?',minerals,hard[x]>hard[y]?x:y,
    'In this gallery halite is 2.5, calcite 3 and quartz 7.','Use scratch resistance, not color.');
 const axesMin=['Sample',...minerals];
 const gallery='The gallery is limited to halite, calcite and quartz. Their representative Mohs values are 2.5, 3 and 7. Halite has three mutually perpendicular cleavage directions. Calcite has three oblique directions. Quartz has no cleavage. Diagrams represent typical examples.';
 plan(11,'The scratch scale','Use an ordinal hardness scale without treating it as a ratio.',hardRule,
   Q(0,'A crystal consistently scratches a softer reference. What property does that observation compare?',
    'Scratch resistance','Density','Exact age','Hardness compares relative scratch resistance.','Separate a mechanical property from mass and time.'),
   [axesMin,['Reference hardness',3,5]],tData('Compare calcite.','Change reference.',2,'Try quartz.'),
   (a,b)=>{const v=b?5:3;
     return [{v},[['Sample',minerals[a]],['Mohs',hard[a]],['Reference',v],['Ranking',hard[a]===v?'Equal':hard[a]>v?'Higher':'Lower']]];},
   'Compare each crystal with both reference marks. An equal nominal rating supplies no strict higher rank.',gallery,
   choose(0,'Which gallery sample ranks above halite and calcite?',minerals,2,'Quartz ranks seven.','Compare the recorded ranks.'),
   (i,r)=>{const j=i%3,k=(j+1+Number(r))%3,h=4+i,n=2*h+1;
     return story(`A tray holds ${h} ${minerals[j]} pieces and ${n} ${minerals[k]} pieces. Their Mohs ranks are ${hard[j]} and ${hard[k]} respectively. ${r?'One piece from each group is missing.':'All pieces are present.'}`,harder(i,j,k),
       samples((hard[j]>hard[k]?h:n)-Number(r),'Pieces left of the harder mineral?','Identify the higher rating, then use the corresponding count.','Apply any missing pieces to that group.'),hardRule(i));},
   ({a,v},u,k,intro)=>cap('Mohs   ·   '+minerals[a])+at(219,232,.94,crystal(a,u))+
     line([395,216],[712,216],ice,4)+series(10,j=>line([396+35*j,203],[396+35*j,228],ice,3))+
     tag(555,136,'Reference '+v)+mark([361+35*v,216],amber)+arrow([361+35*hard[a],311],[361+35*hard[a],247],aqua)+foot('Gallery rank   '+hard[a],intro));
 const cleaveRule=i=>Q(i,'How many directions do several parallel cleavage faces represent?',
    'One','One per face','Two for every opposite pair','All parallel faces share a single plane orientation.','Group faces with the same orientation.');
 const cleaveKey=(i,j)=>choose(i,'Which gallery mineral fits?',minerals,j,'Cubic cleavage indicates halite here. Calcite splits obliquely. Quartz lacks cleavage.','Compare both the presence of cleavage and the angles.');
 const shape=['three right-angle cleavage directions','three oblique cleavage directions','curved fractures without cleavage'];
 plan(12,'Repeating planes','Group parallel breaks and compare characteristic cleavage angles.',cleaveRule,
   Q(0,'Two sets of breaks meet at right angles. Another set repeats the first. How many orientations have been observed?',
    'Two','Three','Six','A repeated parallel set adds no orientation.','Group parallel faces.'),
   [axesMin,['Fragment view','Front','Turned']],tData('Inspect calcite.','Turn the fragment.',2,'Examine quartz.'),
   (a,b)=>[{ang:b?27:0},[['Sample',minerals[a]],['Cleavage',planes[a]],['Turn',b?'27°':'0°'],['Directions',a===2?0:3]]],
   'Changing the paper angle preserves the directions in the crystal. Compare the displayed plane sets rather than measuring the perspective drawing.',gallery,
   choose(0,'Which listed mineral has three oblique cleavage directions?',minerals,1,'Calcite splits along three directions that do not meet at right angles.','Compare it with cubic halite.'),
   (i,r)=>{const h=i+3,k=i%3;
     return story(`A fragment has ${shape[k]}. A separate diagram has ${h} parallel faces in one orientation and 2 faces in another. ${r?'A third orientation adds 4 more faces.':'There are no other faces.'}`,cleaveKey(i,k),
      N('Total faces in the separate diagram?',h+(r?6:2),'faces','A face count differs from the number of orientations.','Include parallel faces in this total.'),
      N('Distinct orientations in that diagram?',r?3:2,'orientations','Each distinct set contributes one orientation.','Ignore repetitions.'));},
   ({a,ang},u,k,intro)=>cap('Fragment   ·   '+minerals[a])+at(393,219,1.32,crystal(a,u,true),ang*(.65+.35*u))+foot(planes[a],intro));
 const habitRule=i=>Q(i,'Which observation best preserves evidence of growth form?',
    'An intact crystal grown into open space','A crushed powder alone','A fragment whose surfaces are all fresh breaks',
    'Crystal habit is the external form developed during growth. Cleavage describes preferred break planes.','Separate original surfaces from later breaks.');
 const outline=(n,u)=>{const pts=seq(n).map(j=>[611+96*Math.cos(j*2*Math.PI/n),222+96*Math.sin(j*2*Math.PI/n)]);
   return region(pts,ice,glass)+route(pts.concat([pts[0]]),u);};
 plan(13,'A growing prism','Distinguish original growth form from the shape of a broken fragment.',habitRule,
   Q(0,'A quartz crystal has six long prism faces. Does that establish six cleavage directions?',
    'No, growth faces and cleavage differ','Yes, every growth face is a split','Yes, the face count fixes cleavage',
    'Quartz can grow as a six-sided prism without cleavage.','Ask when each face formed.'),
   [['Specimen','Quartz','Halite','Calcite'],['Surface','Growth','Broken']],tData('Compare a cube.','Break the model.',2,'Inspect oblique cleavage.'),
   (a,b)=>{const j=[2,0,1][a];
     return [{j},[['Mineral',minerals[j]],['Surface',b?'Fresh fragment':'Original growth'],['Example',b?planes[j]:['Six-sided prism','Cube','Rhombohedron'][a]]]];},
   'The inset outlines a representative prism or a single growth face. Switch to the fragment to see which evidence remains.',gallery+' A mineral can develop several habits. The outlines are idealized.',
   N('How many long side faces does the illustrated hexagonal quartz prism have?',6,'faces','The base has six edges.','Count only the side faces.'),
   (i,r)=>{const n=2*i+5,q=i%2;
      return story(`An ideal collection started with ${n} ${q?'cubes':'hexagonal prisms'} grown in open cavities. ${r?'Two crystals were crushed, leaving no original faces.':'All remain intact.'} Count only long side faces of each prism or all side faces between top and bottom on a cube.`,
       N('Total intact side faces?',(n-(r?2:0))*(q?4:6),'faces','Count intact specimens times four or six side faces.','Leave out top and bottom.'),habitRule(i));},
   ({j,b},u,k,intro)=>cap(minerals[j]+'   ·   '+(b?'fragment':'growth'))+at(257,227,1,crystal(j,u,b))+
     (b?tag(596,236,'Broken',rose):outline(j===2?6:4,u))+foot(b?'Check cleavage':'Check habit',intro));
 const mystery=i=>Q(i,'Why ask for a second independent property?',
   'Different minerals can share an individual clue','A single color always identifies a mineral','Two views of one photo guarantee identity',
   'Both halite and calcite have three cleavage directions. A second property can separate them.','Compare angle and hardness.');
 const unknown=(i,j)=>choose(i,'Which label fits both clues?',minerals,j,'Use the gallery’s hardness and cleavage records together. Quartz is the hard specimen with no cleavage.','Discard labels that conflict with either observation.');
 plan(14,'The lost label','Combine hardness and break evidence within a restricted collection.',mystery,
   Q(0,'A card says only three cleavage directions. Which pair remains possible in this gallery?',
    'Halite and calcite','Halite and quartz','Calcite and quartz','Both halite and calcite have three directions.','Quartz lacks cleavage.'),
   [['Tray','A','B','C'],['Evidence','Hardness','Break']],tData('Read the next hardness.','Inspect its break.',2,'Examine the last tray.'),
   (a,b)=>{const j=[1,2,0][a];return [{j},[['Tray','ABC'[a]],['Observation',b?'Cleavage':'Mohs hardness'],['Result',b?planes[j]:hard[j]]]];},
   'Read two evidence cards for the same tray before assigning its mineral label. Try the other trays too.',gallery,
   choose(0,'Mohs 2.5 with three right-angle cleavages. Which mineral?',minerals,0,'Both clues fit the cubic-cleaving specimen.','Distinguish right angles from oblique ones.'),
   (i,r)=>{const j=(i+Number(r))%3,n=2*i+5;
    return story(`In a batch of ${n} pieces, all but ${r?3:2} show ${shape[j]} and hardness ${hard[j]}. ${r?'The exceptions are mixed fragments.':'The exceptions are unmarked.'} Classify the matching group in this gallery.`,unknown(i,j),
     samples(n-(r?3:2),'Pieces supported by both clues?','Remove the exceptions.','Keep only the described group.'),mystery(i));},
   ({a,b,j},u,k,intro)=>cap('Tray '+('ABC'[a]))+at(239,226,.93,crystal(j,u,b))+
    tag(551,195,b?'Cleavage':'Mohs')+tag(551,257,b?(j===2?'None':j===0?'Right angles':'Oblique'):hard[j],amber)+foot('Compare both records',intro));

 const history=['Igneous','Sedimentary','Metamorphic'];
 const cooling=i=>Q(i,'What generally allows larger crystals in similar melts?',
   'More time to grow during slower cooling','Faster quenching in every case','A lack of any solidification',
   'Cooling rate influences growth time. Composition and nucleation matter too.','Hold composition and other factors fixed.');
 const texture=['interlocking crystals grown from a melt','rounded clasts bound by cement','recrystallized aligned grains without melting'];
 const classify=(i,j)=>choose(i,'Which broad rock group best fits?',history,j,
    'Solidified melt gives igneous rock. Cemented clasts form a sedimentary rock. Solid-state recrystallization of older rock can form metamorphic rock.','Identify whether the process used melt, clasts or solid-state alteration.');
 const fabric=(a,b,u,c=ice)=>plate(90,80,620,282)+series(6,a0=>series(4,j=>{
    const x=153+a0*98+18*(j%2),y=126+j*61;
    const twist=82*((a0+j)%5)-73,theta=(1-a/2)*twist*(.83+.17*u)+b*27;
    return at(x,y,1,region([[-42,-7],[25,-15],[43,-4],[30,12],[-24,13]],c,(a0+j)%2?sand:shale,3),theta);
 }));
 const melt=(a,b,u)=>{const n=[4,7,12][a],h=534/n;
   return ground(113,88,574,269,b?slate:lava)+series(n,j=>series(Math.floor(237/h*1.8),k=>{
      const x=134+h*(j+.43),y=114+h*(k+.5)/1.8+Math.sin(j*33)*5;
      return at(x,y,.76+.24*u,region([[-h*.43,-h*.16],[0,-h*.26],[h*.41,-h*.17],[h*.47,h*.15],[0,h*.26],[-h*.44,h*.16]],ivory,(k+j)%3?[silt,clayFill][b]:shale,3));
   }));
 };
 const clayFill='#774239';
 plan(21,'Cooling from melt','Connect crystal size with possible cooling histories while holding other factors fixed.',cooling,
   Q(0,'Two otherwise similar melts cool at different rates. Where are larger crystals more plausible?',
    'Slower cooling','Faster cooling','Only the hotter colored drawing','More time can allow greater growth.','Look at time available to grow.'),
   [['Cooling','Slow','Moderate','Rapid'],['Mineral mix','A','B']],tData('Shorten the cooling interval.','Compare a second mix.',2,'Inspect rapid cooling.'),
   (a,b)=>[{size:[9,4,1][a]},[['Mix',b?'B':'A'],['Texture',['Coarse','Intermediate','Fine'][a]],['Example size',[9,4,1][a]+' mm']]],
   'Compare crystal width within a single mixture before changing the mineral colors. Both mixtures use the same illustrative growth rule.',
   illustrate+'A coarse igneous texture is often consistent with slower cooling. Very rapid cooling can also produce glass. Size alone is insufficient to establish a complete history.',
   choose(0,'Which group forms when molten material solidifies?',history,0,'An igneous rock crystallizes or solidifies from melt.','Separate cooling from cementation.'),
   (i,r)=>{const n=2*i+6,a=i%2?n:2*n,b=i%2?2*n:n,gap=Math.abs(a-b);
     return story((r?'Both drawings are already enlarged to twice their original size.':'Both drawings are at their original size.')+
       ` On these drawings, the mean crystal widths are ${a} image units for A and ${b} for B. The melts are similar. Assume only growth time differs.`,
       direction(i,a,b,'Which sample is more consistent with slower cooling?'),
       N('How far apart were the mean widths on the original drawings?',r?gap/2:gap,'image units',
         `The measured widths differ by ${gap} image units.`+(r?` At the original scale the difference is half that, or ${gap/2} image units.`:''),
         'Check the scale of the drawings before reporting the difference.'),cooling(i));},
   ({a,b,size},u,k,intro)=>cap('Melt   ·   mix '+(b?'B':'A'))+melt(a,b,u)+foot('Example   '+size+' mm',intro));
 const grainRule=i=>Q(i,'What turns loose clastic sediment into coherent rock here?',
    'Compaction and cementation','Complete melting','A change in map scale',
    'Burial can compact grains. Minerals can cement grains together.','Look at the spaces between original grains.');
 const clastic=['Mudstone','Sandstone','Conglomerate'];
 const grainQ=(i,n)=>choose(i,'Which rock label fits this cemented sample?',clastic,n,
   'Fine mud can form mudstone. Sand grains form sandstone. Rounded gravel in a clastic framework can form conglomerate.','Apply the supplied size classes and rounding.');
 const sizes='This simplified key treats mud below 0.0625 mm, sand from 0.0625 to below 2 mm and rounded gravel above 2 mm. Only unambiguous examples are used.';
 const sediment=(a,b,u)=>{const cols=[21,13,7][a],h=553/cols;
   return ground(105,85,590,267,b?silt:slate)+series(cols,j=>series(Math.floor(232/h),k=>rock(123+(j+.52)*h+Math.sin(k*44)*3,328-(k+.48)*h-(b?0:12*(1-u)),8,ivory,[sand,shale,slate][(j+2*k)%3],h*(b?.47:.35),j*19+k*55)))+led([381,133],u);
 };
 plan(22,'A deposit becomes stone','Use clast size and shape to interpret a cemented sedimentary rock.',grainRule,
   Q(0,'Rounded gravel grains sit in a cemented clastic framework. Which name fits?',
     'Conglomerate','Granite','Quartz crystal','Conglomerate includes rounded gravel-sized pieces.','Inspect both shape and size.'),
   [['Grains','Mud','Sand','Rounded gravel'],['State','Loose','Cemented']],tData('Compare sand.','Cement the sand.',2,'Use larger rounded grains.'),
   (a,b)=>[{v:[.02,.5,8][a]},[['Grain size',[.02,.5,8][a]+' mm'],['Cement',b?'Present':'Absent'],['Record',b?clastic[a]:'Loose sediment']]],
   'Compare loose grains with a coherent rock. Grain sizes are shown at different illustrative magnifications.',sizes+' The model shows one dominant clast size per sample. Other sedimentary rocks can form chemically or biologically.',
   choose(1,'A cemented sample is dominated by half-millimeter grains. Name the rock.',clastic,1,'The grains are sand sized.','Use the gallery key.'),
   (i,r)=>{const k=i%3,n=4+i,d=[.02,.5,7][k];
      return story(`A uniform clastic sample contains ${2*n} ${k===2?'rounded ':''}grains, each ${r?2*d:d} mm ${r?'in a double-size image. Halve that size for actual diameter.':'in actual diameter.'} Cement binds all but ${n-1} grains. Name the cemented part.`,grainQ(i,k),N('How many grains are cemented?',n+1,'grains','Remove unbound grains from the observed total.','Use both counts.'),grainRule(i));},
   ({a,b,v},u,k,intro)=>cap((b?'Bound':'Loose')+'   ·   '+v+' mm')+sediment(a,b,u)+foot(b?clastic[a]:'Loose grains',intro));
 const stress=i=>Q(i,'Which process can create foliation in a changing solid rock?',
   'Preferred alignment of minerals under directed stress','Melting every grain completely','Only transport by a river',
   'Under directed stress, some minerals reorient or grow in a shared fabric during metamorphism. Some metamorphic rocks lack foliation.','Look for a shared planar texture.');
 const stateKey=(i,n)=>choose(i,'Which texture has the larger aligned share?',['A','B','Equal'],n,'Compare aligned grains as fractions of the observed samples.','Account for unequal sample sizes.');
 plan(23,'A fabric in the rock','Distinguish solid-state changes and preferred orientation from simple deposition.',stress,
   choose(2,'An existing rock recrystallizes while staying solid. Which process does this illustrate?',history,2,'That is metamorphism.','The original minerals change without complete melting.'),
   [['Alignment','Scattered','Partial','Strong'],['View','Horizontal','Turned']],tData('Compare a partial fabric.','Turn the sample.',2,'Align the grains.'),
   (a,b)=>[{a,b},[['Alignment',['Scattered','Partial','Strong'][a]],['View turn',b?'27°':'0°'],['Melted','No']]],
   'Follow the elongated mineral symbols. Change their alignment, then rotate their shared reference direction.',
   illustrate+'A preferred mineral orientation can mark a metamorphic fabric. The teaching diagram changes grain angles while retaining the same count. Structure and history also matter.',
   choose(0,'Which process can produce aligned new mineral growth below melting?',history,2,'The original rock changes in the solid state.','Look for solid-state transformation.'),
   (i,r)=>{const n=i+2,h=i%2,a=h?2*n:n,b=3*n;
     return story(`Texture A has ${a} aligned grains among ${3*n}. Texture B has ${b} among ${6*n}. ${r?'A recount adds 1 unaligned grain to each total.':'All counts are final.'} These are descriptive counts.`,
       stateKey(i,h?0:1),N('Unaligned grains in A?',3*n-a+Number(r),'grains','Subtract aligned grains from the final sample size.','Apply any recount first.'),stress(i));},
   ({a,b},u,k,intro)=>cap('Mineral fabric   ·   '+(b?'27°':'0°'))+fabric(a,b,u)+pulse([400,227],u,36)+foot(['Scattered','Partial','Strong'][a],intro));
 const combined=i=>Q(i,'Why check several texture clues and field context?',
   'Similar appearances can follow different histories','Color always determines origin','All layers are igneous',
   'A single feature can have several explanations. Clasts, fabric and evidence of melt help distinguish histories.','Ask if another process could give a similar pattern.');
 plan(24,'The stone archive','Defend a rock history with texture and formation evidence.',combined,
   Q(0,'Rounded fragments of older rocks are held in cement. Which process is best supported?',
     'Lithification of transported grains','Complete melting of every fragment','Crystallization as one mineral',
     'Older fragments can persist through transport and later cementation.','Are earlier grains still present?'),
   [['Sample','A','B','C'],['Inspect','Overview','Detail']],tData('View sample B.','Inspect its details.',2,'Compare sample C.'),
   (a,b)=>[{a,b},[['Texture',texture[a]],['Detail',b?'Highlighted':'Overview'],['Group',history[a]]]],
   'Trace the selected patch. Compare shape, alignment and evidence of an earlier material. Use the record together with the picture.',
   illustrate+'These cases include an independent process clue. Their labels are limited to three broad rock groups. Cooling histories, transport routes and original materials may need more evidence.',
   choose(0,'A sample shows aligned minerals grown as an older rock changed in the solid state. Which group?',history,2,'Solid-state change supports metamorphism.','Check whether the material melted.'),
   (i,r)=>{const n=i+4,h=(i+Number(r))%3;
     return story(`A field set has ${2*n} specimens. All but ${n-1} share ${texture[h]}. ${r?'One of those matching records lacks a reliable location. Exclude it.':'All locations are known.'} Classify the retained matching group.`,classify(i,h),samples(n+1-Number(r),'Reliable matching specimens?','Subtract exceptions and then records without location.','Use the retained subgroup.'),combined(i));},
   ({a,b},u,k,intro)=>cap('Sample   '+('ABC'[a]))+[()=>melt(1,0,u),()=>sediment(2,1,u),()=>fabric(2,0,u)][a]()+
     (b?circle([369,231],64,white,'none',6)+pulse([369,231],u,72):'')+foot(history[a],intro));

 // An upright stack of four beds in local (horizontal position, height) coordinates.
 const bedNames=['A','B','C','D'],bedColors=[shale,sand,slate,'#4f756c'];
 const upper=(x,s,cut)=>Math.min(4,cut-s*x);
 const expose=(x,s,cut)=>bedNames[Math.ceil(upper(x,s,cut))-1]||'Base';
 function clipped(poly,y){
   const points=[];
   poly.forEach(([x0,y0],j)=>{
     const [x1,y1]=poly[(j+1)%poly.length];
     if(y0<=y)points.push([x0,y0]);
     if((y0<=y)!==(y1<=y))points.push([x0+(x1-x0)*(y-y0)/(y1-y0),y]);
   });
   return points;
 }
 const outcrop=(s,cut,u)=>{
   const q=([x,z])=>[400+304*x,308-37*z];
   return plate(61,68,678,327)+series(4,j=>{
      const poly=clipped([[-1,j-s],[1,j+s],[1,j+1+s],[-1,j+1-s]],cut);
      return poly.length<3?'':region(poly.map(q),white,bedColors[j],3)+series(26,i=>{
        const x=(i-13)*.074,z=j+.2+(i%4)*.15+s*x,p=q([x,z]);
        return z<cut?line(p,add(p,[6,-s*.7]),ivory,3):'';
      });
   })+[-1,0,1].map(x=>{const p=q([x,Math.min(4+s*x,cut)]);return point(p,amber);}).join('')+
    led(q([2*u-1,Math.min(4+s*(2*u-1),cut)]),u);
 };
 const gapRule=i=>Q(i,'What could explain an interval missing from a rock section?',
   'Erosion or a pause in deposition','Only constant deposition','The disappearance of geological time',
   'Older beds can be removed, or sediment may never have accumulated during an interval.','A record can have gaps even though time continued.');
 const strataNote=illustrate+'Beds A through D were deposited from bottom to top and remain upright. Tilting rotates the bedding direction without overturning the stack. A flat cut removes material above it. Where the cut coincides with a boundary, the lower bed remains exposed. Horizontal and vertical scales differ.';
 plan(31,'The truncated stack','Tilt and erode beds while retaining their original order.',gapRule,
   Q(0,'An upright stack tilts gently without overturning. Does the bottom bed become younger than the top?',
    'No, the original order remains','Yes, tilt reverses every age','Yes, erosion resets the ages',
    'Deposition order survives gentle tilting. Erosion changes what remains.','Check whether the sequence overturned.'),
   [['Rise at right',0,1,2],['Surface','Original','Eroded']],tData('Tilt the stack.','Cut across the beds.',2,'Raise the right end further.'),
   (a,b)=>{const cut=b?2.5:6,x=[-1,0,1].map(q=>expose(q,a,cut));
     return [{cut},[['Order, old first','A, B, C, D'],['Exposed left',x[0]],['Exposed center',x[1]],['Exposed right',x[2]],['Cut',b?'Level 2.5':'None']]];},
   'Each amber point marks the upper surviving material at one site. Compare left, middle and right before and after erosion.',strataNote,
   Q(0,'A is below B in an upright sequence. Which is older?','A','B','Both must have identical ages','A was deposited earlier in the unoverturned stack.','Start at the base.'),
   (i,r)=>{const n=3*i+5,k=i%3+1;
     return story(`An upright column has ${n} equal beds numbered upward from 1. Erosion removes ${k} full bed${k===1?'':'s'} from the top at a marker. ${r?'An additional half bed is removed from the top surviving bed.':'No further change occurs.'}`,
       N('Number on the exposed bed?',n-k,'bed number','Removing part of a bed still leaves the same bed at the surface.','Count only fully erased beds.'),
       N('Surviving thickness?',n-k-(r?.5:0),'bed units','Subtract full and partial removal.','The partly exposed bed is thinner.'),gapRule(i));},
   ({a,cut},u,k,intro)=>cap('Original order   A → B → C → D')+outcrop(a,cut,u)+foot('At right   '+expose(1,a,cut),intro));
 const cuts=i=>Q(i,'A fault offsets an intrusion. Which event must be later?',
   'The offsetting movement','The intruding magma','Both must be simultaneous',
   'The intrusion existed before it could be offset. A fault can move more than once, so this dates that movement.','Find which feature is displaced.');
 const section=(s,b,u)=>{
   const offset=b?0:40*s;
   return [0,1].map(j=>{
     const x=86+j*314,y=105+j*offset;
     return series(3,k=>ground(x,y+k*66,314,66,bedColors[k]))+
       region(j?[[400,y+84],[514,y+198],[484,y+198],[400,y+114]]:[[286,y],[316,y],[400,y+84],[400,y+114]],ivory,navy,4);
   }).join('')+line([400,84],[400,388],rose,6)+
   (offset?arrow([440,105],[440,105+offset],amber,5):line([382,105],[418,105],amber,5))+led([400,112+u*243],u);
 };
 const younger=(i,j)=>choose(i,'Which named feature formed last?',['Beds','Intrusion','Fault movement'],j,
   'A body cutting beds is younger than them. If an intrusion crosses and seals the fracture after movement, it is younger than that movement. If offset, it predates the offset.','Identify the youngest uninterrupted feature.');
 plan(32,'A displaced intrusion','Use cross-cutting relationships to reconstruct order before fault movement.',cuts,
   Q(0,'An intrusion cuts a sedimentary bed. Which is older?','The bed','The intrusion','The intrusion must be twice as old','The host bed existed first.','Find the feature that was cut.'),
   [['Vertical offset',0,1,2],['Restore','As found','Undo shift']],tData('Displace one side.','Restore the beds.',2,'Restore a larger shift.'),
   (a,b)=>[{s:b?0:a},[['Observed offset',a],['Restored amount',b?a:0],['Residual',b?0:a],['Intrusion offset',b||!a?'None':'Visible']]],
   'The dark intrusion and bed boundaries move together. Restore the block and match corresponding points.',
   illustrate+'The dark band crosses the rock layers. A later vertical offset shifts both the beds and the intrusion. A zero offset by itself would not establish the timing of a fault movement.',
   Q(1,'A fracture displaces both beds and the dark intrusion. What came first?','The beds','The offsetting movement','The intrusion formed before any host beds','The intrusion cuts older beds and was later displaced.','Follow the cuts in order.'),
   (i,r)=>{const n=2*i+6,j=i%2;
     return story(`An intrusion cuts all beds. ${j?'A later movement offsets that intrusion.':'It seals a fracture after the last movement, with no later slip.'} Corresponding bed markers lie at elevations ${n} and ${2*n} m. ${r?'A reconstruction raises the lower marker by 2 m.':'Use the observed elevations.'}`,
       younger(i,j?2:1),N('Remaining vertical marker separation?',n-(r?2:0),'m','Compare the two final heights.','Reconstruction moves the lower marker closer.'));},
   ({a,b},u,k,intro)=>cap((b?'Restored':'Observed')+'   ·   offset '+a)+section(a,b,u)+foot('Residual   '+(b?0:a),intro));
 const decayRule=i=>Q(i,'What assumption does this simplified mineral clock require?',
   'The modeled system remained closed after the clock started','The mineral exchanged material every year','The initial parent amount was zero',
   'The model uses a known starting quantity and no parent exchange, so the decrease can be attributed to decay.','What else could change the parent amount?');
 const age=(v,ask='Elapsed time?')=>N(ask,v,'million years','Multiply the number of halvings by the stated duration.','Count repeated halvings from the starting amount.');
 plan(33,'The crystal clock','Interpret the fraction remaining under a closed-system half-life model.',decayRule,
   Q(0,'After two half-lives, what expected fraction of the original parent amount remains?','One quarter','One half','None','Each interval halves the previous amount.','Apply the fraction twice.'),
   [['Elapsed half-lives',1,2,3],['Interval in million years',10,25]],tData('Wait another interval.','Change the clock scale.',2,'Compare the third interval.'),
   (a,b)=>{const h=b?25:10,n=64/2**(a+1);
      return [{n,h},[['Starting amount',64],['Remaining',n],['Elapsed half-lives',a+1],['Time',(a+1)*h+' million years']]];},
   'Rings track the remaining parent fraction. Dots indicate the decayed share. Change the model interval independently.',
   'A fictional clock starts with a known normalized parent quantity. Each half-life halves its expected remaining amount. Real dates can refer to crystallization or later closure and require additional evidence.',
   age(30,'Starting at 80 units, 10 remain. One half-life is 10 million years. Elapsed time?'),
   (i,r)=>{const h=i+4,n=i%3+1,v=128/2**n;
     return story(`An ideal closed clock starts with 128 parent units and now has ${v}. Its half-life is ${h} million years. ${r?'A second model reaches the same fraction with a half-life 2 million years longer. Use the second.':'Use the original clock.'}`,
       N('Number of halvings?',n,'half-lives','Repeatedly divide by two to match the end amount.','Use the amount ratio.'),age(n*(h+(r?2:0))),decayRule(i));},
   ({a,n,h},u,k,intro)=>cap('Half-life   '+h+' million years')+series(64,j=>circle([137+35*(j%16),139+56*Math.floor(j/16)],j<n?12:4,j<n?aqua:edge,j<n?slate:edge,3))+
     line([112,358],[114+566*u,358],amber,5)+foot(n+' of 64 remain   ·   '+(a+1)*h+' Ma',intro));
 const orderRule=i=>Q(i,'What can two dated horizons around an event establish?',
   'An age bracket for the event','An exact event year by averaging','Proof the gap lasted no time',
   'With reliable deposition ages and known order the event must lie between the horizons. Many ages can fit.','A bound differs from a point estimate.');
 const bracket=(i,a,b,n)=>yn(i,'Does the proposed age lie strictly between the two bounds?',a<n&&n<b,'Ages before present grow larger into the past. A valid age is younger than the lower dated bed and older than the capping bed.','Exclude both endpoints.');
 plan(34,'Between dated layers','Bracket an erosional surface between dated deposition events.',orderRule,
   Q(1,'A younger horizontal layer crosses the eroded edges of tilted rock. Which event must predate that cover?',
    'Erosion of the tilted beds','Erosion of the still-undeposited cover','Both had to form simultaneously','The younger layer seals the earlier surface.','Find the truncated edges.'),
   [['Candidate age in Ma',20,30,40],['Cap age in Ma',15,25]],tData('Try an intermediate age.','Change the younger bound.',2,'Test the older boundary.'),
   (a,b)=>{const n=20+10*a,y=b?25:15;
     return [{n,y},[['Older marker','40 Ma'],['Capping layer',y+' Ma'],['Proposed age',n+' Ma'],['Strictly inside',yesNo(y<n&&n<40)]]];},
   'The light cap overlies the cut. Treat both marker ages as exact in this exercise. Test a candidate on the boundary.',
   strataNote+' One million years before present is written as one Ma. A dated horizon of 40 Ma below the gap predates erosion. The horizontal cover postdates erosion. These are exact model horizons with no reworking.',
   N('The older bound is 45 Ma and the younger is 20 Ma. Width of the interval?',25,'million years','The difference gives the available interval, not the exact duration of erosion.','Subtract the younger age.'),
   (i,r)=>{const l=i+3,h=3*l,t=[l,l+2,h+1][i%3],older=r?h+2:h;
     return story(`A marker dated ${h} Ma was tilted and cut before cover was deposited at ${l} Ma. The proposed erosion age is ${t} Ma. ${r?'The older marker’s age is now revised to '+older+' Ma. Use the revised age for both questions.':'Use the original dates.'} Treat dates as exact.`,
       bracket(i,l,older,t),N(r?'Width of the revised bracket?':'Width of the original bracket?',older-l,'million years',`The marker at ${older} Ma and cover at ${l} Ma are ${older-l} million years apart.`,'Subtract the cover age from the older marker’s age.'),gapRule(i));},
   ({n,y},u,k,intro)=>cap('Candidate   '+n+' Ma')+outcrop(1,2.5,u)+ground(96,129,608,85,slate)+tag(400,181,'Cover   '+y+' Ma')+foot('Lower marker   40 Ma',intro));

 const spreadRule=i=>Q(i,'How does one flank’s rate relate to full opening for symmetric spreading?',
    'One flank supplies half the full rate','One flank supplies the full rate','One flank supplies twice the full rate','The two sides depart from the same ridge in opposite directions.','Add the two outward speeds.');
 const rate=(x,ask,why,hint)=>N(ask,x,'mm/year',why,hint);
 const opening=(x)=>rate(x,'Full opening rate?','Use distance between matching markers divided by their common age. One kilometer per million years equals one millimeter per year.','Combine both sides before dividing.');
 const stripe=(d,u)=>{const k=42+d;
   return panel(58,98,684,237,ice,slate,10)+[-1,1].map(s=>series(5,j=>{
     const x=400+s*(8+j*k),p=x+s*(k-4);
     return panel(Math.min(x,p),114,k-4,202,white,j%2?shale:sand,2)+(j%2?line([x+s*k*.45,143],[x+s*k*.45,285],ice,4,'5 9'):'');
   })+arrow([400+s*30,78],[400+s*(150+80*u),78],aqua,6)+led([400+s*(8+2*k),214],u)).join('')+line([400,106],[400,333],lava,9);
 };
 const conversion='Read distances normal to the ridge. One kilometer per million years equals one millimeter per year. A magnetic marker age represents time since crust formed, ignoring later deformation.';
 plan(41,'Matching magnetic stripes','Compute a spreading rate using both sides of a ridge.',spreadRule,
   Q(1,'Markers of equal age lie 15 km outward on each side. What is their total separation?',
    '30 km','15 km','Zero','The two distances run in opposite directions away from the ridge.','Add the distances.'),
   [['Flank distance in km',20,30,40],['Age in million years',1,2]],tData('Choose a wider band pair.','Keep distance and change age.',2,'Inspect a farther pair.'),
   (a,b)=>{const d=20+10*a,t=b+1;return [{d,t},[['Per side',d+' km'],['Age',t+' Ma'],['One flank',d/t+' mm/year'],['Full rate',2*d/t+' mm/year']]];},
   'Match the marked boundaries across the red ridge. Compare the age and distance rows. The stripe diagram highlights symmetry with compressed spacing.',
   conversion+' The ideal model assumes equal half-rates. Magnetic patterns alternate as the field reverses. Durations and widths can vary in real records.',
   rate(30,'Matching markers 60 km apart formed two million years ago. Full rate?','Sixty divided by two equals thirty in either equivalent unit.','The distance already spans both sides.'),
   (i,r)=>{const d=3*(i+5),h=r?d+6:d;
     return story(`Matching ridge markers are ${d} km west and ${h} km east. Both formed 3 million years ago. ${r?'Use both distances even though unequal.':'Spreading is symmetric.'}`,opening((d+h)/3),spreadRule(i));},
   ({d,t},u,k,intro)=>cap('Age   '+t+' Ma')+stripe((d-20)*.8,u)+foot('Full separation   '+(2*d)+' km',intro));
 const convergeRule=i=>Q(i,'What distinguishes subduction from sliding past a transform boundary?',
    'One plate descends beneath another','Both sides must form new crust at a ridge','Motion is purely along the boundary',
    'Subduction involves a descending slab and convergence across the boundary.','Follow the bend below the trench.');
 const closing=(v)=>rate(v,'Horizontal closing speed?','Subtract the right plate’s signed velocity from the left plate’s signed velocity.','Positive points right in the common frame.');
 plan(42,'Across the trench','Distinguish horizontal convergence from descent along a slab.',convergeRule,
   Q(0,'The left plate advances right at 30 mm/year. The right advances left at 10. How fast is the gap closing?',
    '40 mm/year','20 mm/year','10 mm/year','Opposite approaches reduce separation by the sum of their speeds.','Use signs in a common frame.'),
   [['Left velocity',20,30,40],['Right velocity',-10,10]],tData('Increase the left speed.','Let both move right.',2,'Close the gap faster.'),
   (a,b)=>{const l=20+10*a,r=b?10:-10;
     return [{l,r},[['Left',l+' mm/year'],['Right',r+' mm/year'],['Approach',l-r+' mm/year']]];},
   'The crustal arrows describe horizontal motion relative to the page. Examine the bend of the descending slab as a separate clue.',
   illustrate+'The rightward axis is positive. Horizontal convergence is left velocity minus right velocity. It does not by itself give speed along an inclined slab.',
   rate(15,'The left plate moves right at 25, the right plate moves right at 10. Closing speed?','Twenty-five minus ten leaves fifteen.','Compare like directions.'),
   (i,r)=>{const d=i+4,t=r?d:-d;
     return story(`Two sites on opposite sides of a trench have signed horizontal velocities ${2*d} on the left and ${t} on the right, both in mm/year. Positive is rightward.`,closing(2*d-t),convergeRule(i));},
   ({l,r},u,k,intro)=>cap('Trench   ·   cross section')+ground(71,241,658,112,shale)+
     region([[73,164],[336,164],[446,198],[637,329],[616,356],[432,233],[328,208],[73,208]],ice,slate,5)+
     region([[394,183],[460,156],[510,169],[561,106],[609,158],[724,147],[724,227],[497,227]],ivory,sand,4)+
     arrow([133,119],[164+4*l,119],aqua,7)+arrow([608,89],[608+r*7,89],amber,7)+led([330+185*u,207+u*u*92],u)+foot('Closing   '+(l-r)+' mm/year',intro));
 const slideRule=i=>Q(i,'Which relative motion characterizes the ideal transform shown here?',
   'Parallel to the boundary','Straight apart across the boundary','One plate descending below the other',
   'Ideal transform movement is lateral. The normal component is zero in this example.','Compare motion along and across the line.');
 const shear=(x)=>rate(x,'Relative sliding speed, magnitude only?','Use the absolute difference of signed velocities along the fault.','Opposite signs increase separation.');
 plan(43,'Sliding markers','Track relative displacement along an ideal transform.',slideRule,
   Q(1,'Two sides have identical velocities along their shared boundary. What is their relative sliding speed?',
    'Zero','Double the individual speed','Unbounded','Equal vectors cancel in relative motion.','Subtract their signed velocities.'),
   [['Upper speed',10,20,30],['Lower velocity',-10,10]],tData('Move the upper side faster.','Use matching signs.',2,'Increase the difference.'),
   (a,b)=>{const x=10*(1+a),y=b?10:-10;
     return [{x,y},[['Upper',x+' mm/year'],['Lower',y+' mm/year'],['Relative',x-y+' mm/year'],['Across boundary','0 mm/year']]];},
   'The view is from above. Match the pale linear landmarks, then compare their horizontal offsets.',
   illustrate+'Both motion vectors are parallel to the fault. A shared reference velocity cancels when computing relative motion. No vertical movement is modeled.',
   rate(25,'Along a fault, markers move at +15 and −10 mm/year. Magnitude of relative speed?','Fifteen minus negative ten gives twenty-five.','Read the signs.'),
   (i,r)=>{const x=3*(i+2),y=dx(i)*(i+2),z=r?4:0;
     return story(`Along a transform, signed velocities are ${x} and ${y} mm/year. ${r?'Express both in a frame adding 4 mm/year to each.':'Use this frame.'} Cross-boundary velocities are zero.`,shear(x-y),
       rate(x+z,'First velocity in the requested frame?','Apply the common frame change to each individual value.','A frame shift changes the individual readings.'),slideRule(i));},
   ({x,y},u,k,intro)=>cap('Map view   ·   signed motion')+series(2,j=>{
     const d=j?y:x,p=300+d*5*u,t=97+130*j;
     return ground(92,t,617,113,j?sand:slate)+line([p,t+9],[p,t+105],ivory,12)+arrow([234,t+55],[234+d*5,t+55],aqua,7);
   })+line([92,218],[709,218],rose,6,'8 8')+foot('Relative   '+(x-y)+' mm/year',intro));
 const timeRule=i=>Q(i,'Do matching long-term and recent averages prove constant motion at all times?',
   'No, different histories can give matching averages','Yes, the rates fix every previous movement','Yes, matching units establish constant speed',
   'A magnetic record and recent station velocities span different time windows. Agreement does not reconstruct every intervening change.','Distinguish a mean from a time series.');
 plan(44,'Two windows on a ridge','Reconcile marker averages with station velocities in matching units.',timeRule,
   Q(0,'Which satellite comparison matches a full ridge-opening rate?',
    'Relative velocity across both sides','The speed of one arbitrary site','The difference in station labels',
    'Each side can contribute to the opening. Compare separation velocity along the ridge normal.','Use both flanks.'),
   [['Marker separation in km',60,80,100],['East station in mm/year',20,30]],tData('Try a wider pair.','Change the recent record.',2,'Inspect a third pair.'),
   (a,b)=>{const d=60+20*a,x=b?30:20;
     return [{d,x},[['Marker age','2 Ma'],['Stations west, east','−20 and '+x+' mm/year'],['Long term',d/2+' mm/year'],['Recent',x+20+' mm/year']]];},
   'Compare the two marked bands with the opposing station arrows. Check the sign of recent opening minus the older average.',
   conversion+' Station velocities use one right-positive reference frame along the same axis. All displayed rates are ideal averages without uncertainty estimates.',
   rate(5,'Long-term opening is 30 and recent opening is 35. Recent minus long-term?','Thirty-five minus thirty gives five.','Subtract in order.'),
   (i,r)=>{const x=i+3,d=x*2,t=x+((i+1)%3)-1;
     return story(`A marker pair separated by ${2*d} km is 2 million years old. Recent left and right station velocities are ${-x} and ${r?t+2:t} mm/year along the same right-positive normal. ${r?'Correct the right reading downward by 2 mm/year for instrument bias.':'Both readings are corrected.'} Compare opening rates.`,
       opening(d),rate(t+x,'Recent opening rate?','Remove any stated bias, then subtract left velocity from right.','Use the common signed axis.'),
       direction(i,t+x,d,'How is recent opening compared with the older average?',['Higher','Lower','Equal']),timeRule(i));},
   ({d,x},u,k,intro)=>cap('Stations   −20 and +'+x+' mm/year')+stripe((d-60)*.4,u)+foot('Markers   '+d+' km apart',intro));

 const changeTypes=['Physical weathering','Chemical weathering','Erosion'];
 const weatherRule=i=>Q(i,'How does weathering differ from removal by erosion?',
    'Weathering changes material in place','Weathering requires transport to another basin','Only deep melting is weathering',
    'Rock can break or its minerals can change at the same location. Erosion removes material.','Check whether the material moves.');
 const events=['splits into smaller pieces in place with the same minerals','forms new minerals by reaction in place','is removed and carried down a stream'];
 const processKey=(i,j)=>choose(i,'Which process best describes the recorded change?',changeTypes,j,
    'Breaking in place preserves minerals in the physical example. Reaction changes mineral identity. Transport removes sediment.','Separate reaction, breakage and removal.');
 plan(51,'A fracture on the hillside','Distinguish physical breakage, chemical change and erosion.',weatherRule,
   choose(0,'An intact rock fragments without movement or mineral change. Which process?',changeTypes,0,'Breakage increases exposed surfaces without changing composition.','Check whether the pieces travel.'),
   [['Record','Fracture','Reaction','Removal'],['View','Before','After']],tData('Examine the reaction site.','Compare its later state.',2,'Inspect the stream.'),
   (a,b)=>[{a,b},[['Interval',b?'After':'Before'],['Recorded change',events[a]],['Process',changeTypes[a]]]],
   'Compare the initial and final rock at each site. Look for a gap, a new mineral zone or movement away from the original position.',
   illustrate+'The three diagrams separate processes that can occur together in nature. Appearance alone would not prove a chemical change. The accompanying records identify what occurred.',
   choose(1,'New minerals replace others at the same exposed surface. Which process?',changeTypes,1,'The minerals have been altered at the site.','Think about reaction.'),
   (i,r)=>{const d=i+5,h=(i+Number(r))%3;
     return story(`A field inventory includes ${d} patches. All except 2 have a rock that ${events[h]}. ${r?'One of those matching entries is a duplicate.':'Each entry is unique.'}`,
       processKey(i,h),samples(d-2-Number(r),'Distinct matching sites?','Remove exceptions and any repeated entry.','Count each qualifying site once.','sites'));},
   ({a,b},u,k,intro)=>cap(changeTypes[a])+
    region([[52,245],[401,245],[732,322],[732,357],[52,357]],ivory,sand)+
    at(311+(a===2?264*b:0),185+(a===2?42*b:0),1,
      region([[-104,58],[-76,-42],[8,-84],[95,-10],[112,58]],white,a===1&&b?clayFill:slate)+
      (a===0&&b?path('M-4 -76L-25 -31L6 -5L-12 58',navy,'none',18):'')+
      (a===1&&b?specks(-54,-16,123,50,32,aqua):'')+pulse([28,-5],u,23))+
    (a===2?arrow([319,297],[544,333],ice,8):'')+foot(b?'After':'Before',intro));
 const flowRule=i=>Q(i,'Why is a grain-size threshold conditional?',
   'Shape, cohesion and local flow can alter entrainment','Every river has the same exact limit','Size never affects motion',
   'The example holds grain density and shape fixed and excludes cohesive mud. A universal threshold would be unjustified.','Consider which factors are not in the model.');
 const thresholds=[1,2,4];
 const sedimentNote='The toy channel uses noncohesive grains of equal density and a dimensionless flow index. Small grains move at one or above, medium at two or above, and large at four or above. These illustrative thresholds are not measured river speeds.';
 const flowDraw=(v,h,u)=>panel(62,112,674,231,ice,slate)+series(5,j=>arrow([103,142+20*j],[154+v*105+19*u,142+20*j],ice,4))+
   series(6,j=>{const d=h===3?j%3:h,r=[8,14,22][d],x=114+65*j+(v>=thresholds[d]?255*u:0);
     return rock(x,315-r,d+5,ivory,[sand,shale,silt][d],r,j*34);})+line([92,321],[706,321],light,6);
 const moves=(i,v,h)=>yn(i,'Does the modeled flow move that grain class?',v>=h,
    'The threshold is inclusive. The grain moves when flow reaches or exceeds the stated requirement.','Compare the final index with the threshold.');
 plan(52,'A stronger current','Apply a stated entrainment threshold to grains of different size.',flowRule,
   Q(0,'A small grain needs index one. Does an index of one meet that minimum?',
    'Yes, equality qualifies','No, it must reach two','Only if the grain grows larger','The threshold includes the stated value.','Check equality.'),
   [['Flow index',1,2,4],['Grains','Medium','Large']],tData('Raise the flow.','Select larger grains.',2,'Test the stronger flow.'),
   (a,b)=>{const v=thresholds[a],t=thresholds[1+b];return [{v,t},[['Flow',v],['Threshold',t],['Moving',yesNo(v>=t)]]];},
   'Check whether positions shift from the marked group as the index reaches the specified value. The table gives the movement decision.',sedimentNote,
   yn(0,'Does flow index two move the large class?',false,'The large class requires at least four in this model.','Check its own threshold.'),
   (i,r)=>{const n=2*i+5,t=i%2?4:2,v=[1,2,4][i%3];
      return story(`A tray has ${n} test grains with a common threshold ${t} and ${2*n} grains that always move. Flow index is ${v}. ${r?'Increase it by 1.':'Use the recorded value.'} A group moves at or above threshold.`,
        moves(i,v+Number(r),t),samples((v+Number(r)>=t?n:0)+2*n,'Total grains moving?','Include both groups if the threshold is met. The second group always moves.','Apply the final index.','grains'),flowRule(i));},
   ({v,b,t},u,k,intro)=>cap('Index '+v+'   ·   need '+t)+flowDraw(v,1+b,u)+foot(v>=t?'Moving':'At rest',intro));
 const storageRule=i=>Q(i,'What indicates net sediment accumulation in a reach?',
   'Inputs exceed outputs over the interval','Outputs exceed inputs','Outputs and inputs exactly match',
   'The change in stored mass equals incoming mass minus outgoing mass when other exchanges are excluded.','Check what remains at the end.');
 const mass=(v,ask)=>N(ask,v,'kg','Start with the initial stock, add incoming sediment and subtract exports over the named interval.','Preserve the sign of net change.');
 plan(53,'At the basin mouth','Link retained sediment to a mass balance.',storageRule,
   Q(0,'A basin receives 10 kg and exports 6 kg. What happens to the remaining sediment here?',
    'Storage increases by 4 kg','Storage decreases by 4 kg','Ten more kilograms leave',
    'The difference stays in the basin in this closed budget.','The export is smaller.'),
   [['Export in kg',2,4,8],['Input in kg',6,10]],tData('Export four.','Increase the input.',2,'Inspect greater export.'),
   (a,b)=>{const q=[2,4,8][a],v=b?10:6;
     return [{q,v},[['Initial stock','6 kg'],['Input',v+' kg'],['Export',q+' kg'],['Net change',v-q+' kg'],['Final',6+v-q+' kg']]];},
   'Trace sediment through the basin. A higher export than input draws on previously stored sediment.',
   illustrate+'A closed mass budget combines deposition and removal into net storage. In quieter water some particles settle. These aggregate totals do not identify each grain’s transport route.',
   mass(7,'A store starts with 5 kg, receives 6 kg and exports 4 kg. Final mass?'),
   (i,r)=>{const x=i+5,e=x+dx(i)*2;
     return story(`Initial sediment is ${x} kg. Input is ${x} kg and export is ${e} kg. ${r?'An additional tributary supplies 3 kg.':'There is no other exchange.'}`,
       mass(x-e+(r?3:0),'Net storage change?'),mass(2*x-e+(r?3:0),'Final stored mass?'),storageRule(i));},
   ({v,q},u,k,intro)=>cap('Basin   ·   6 kg at start')+panel(112,164,575,184,ice,slate)+
     region([[116,342],[116,338-8*(6+v-q)],[423,321-3*(6+v-q)],[682,334],[682,344]],light,sand)+
     arrow([104,109],[104+v*22,109],aqua,6)+arrow([491,109],[491+q*23,109],amber,6)+
     series(11,j=>rock(146+45*j,188+u*(38+4*j),6,ivory,sand,5+j%3*2))+foot(v+' kg in   ·   '+q+' kg out',intro));
 const patternRule=i=>Q(i,'Can a coarse deposit determine a unique past flow speed?',
   'No, supply and setting can also change the texture','Yes, grain size alone fixes velocity','Yes, every coarse grain shares one history',
   'Local supply, slope, grain properties and later reworking can yield similar records.','Ask whether another explanation could fit.');
 plan(54,'An ambiguous fan','Relate a model slope and flow to transport while preserving competing explanations.',patternRule,
   Q(0,'The slope decreases and gravel accumulates. What is one plausible interpretation?',
    'Transport capacity decreased','The grains must have formed in place','The slope uniquely determines speed',
    'Less transport capability can leave more gravel behind, subject to supply and local conditions.','Separate a possible process from a unique cause.'),
   [['Slope class','Gentle','Middle','Steep'],['Water supply','Lower','Higher']],tData('Compare the middle slope.','Add water.',2,'Use the steepest reach.'),
   (a,b)=>{const v=a+1+b,k=thresholds.filter(t=>t<=v).length;
     return [{v},[['Index',v],['Classes exported',k],['Classes remaining',3-k],['Smallest threshold',1]]];},
   'Observe the mixed grains and identify what can move. Compare a change in slope with a change in water supply.',
   sedimentNote+' The exercise sets index equal to the slope class number plus one for higher supply. Each mobile class reaches the outlet. This rule is illustrative.',
   N('At index two, how many of the three classes move?',2,'classes','The first two thresholds are met.','Include equality.'),
   (i,r)=>{const n=i+3,q=1+i%3,b=q+Number(r);
     return story(`A reach receives ${n} kg per class in three classes with thresholds 1, 2 and 4. Index starts at ${q}. ${r?'A supply change raises it by 1.':'Keep the index fixed.'} Classes at or below the final index are exported in full and the rest settle.`,
       N('New deposit mass?',n*(b<2?2:b<4?1:0),'kg','Multiply retained class count by mass per class.','Exclude all classes whose threshold is met.'),
       N('Total mass received?',3*n,'kg','There are three equal supplies.','Use every class.'),patternRule(i));},
   ({v,a,b},u,k,intro)=>cap(['Gentle','Middle','Steep'][a]+'   ·   '+(b?'higher':'lower')+' supply')+flowDraw(v,3,u)+foot('Index   '+v,intro));

 // Layer models use constant effective speeds and vertical round trips.
 const waveRule=i=>Q(i,'How do the two body waves differ in a solid?',
   'P motion is parallel to travel, S motion transverse','Both move material only along the ray','P waves always travel more slowly',
   'P waves are compressional. S waves shear across the travel direction and require shear rigidity.','Compare particle motion with the travel arrow.');
 const second=(v,ask)=>N(ask,v,'s','At constant speed the travel time is distance divided by speed. Include both legs for a return echo.','Check whether the stated path is one way or round trip.');
 const rayNote=illustrate+'Use one homogeneous solid with constant P and S speeds along the same path. P arrives earlier in these cases. Time differences can constrain distance when speeds and geometry are known.';
 plan(61,'First and second arrivals','Compare compressional and shear waves over the same ideal path.',waveRule,
   Q(0,'A P wave travels faster than an S wave on the same path. Which arrives earlier?',
    'P','S','They must tie','Equal distance and greater speed give less travel time.','Compare distance divided by speed.'),
   [['Distance in km',12,24,36],['Wave','P','S']],tData('Extend the solid path.','Compare shear motion.',2,'Extend it again.'),
   (a,b)=>{const d=(a+1)*12,v=b?3:6;
     return [{d,v},[['Path',d+' km'],['Wave',b?'S':'P'],['Speed',v+' km/s'],['Time',d/v+' s'],['Motion',b?'Transverse':'Longitudinal']]];},
   'Follow the travel arrow. The bead positions illustrate displacement direction. The time row carries the numerical travel time.',rayNote,
   second(4,'Distance is 24 km. Speed is 6 km/s. Travel time?'),
   (i,r)=>{const d=12*(i+2),p=r?4:6,s=r?2:3;
     return story(`A shared path spans ${d} km. P moves at ${p} km/s and S at ${s} km/s. ${r?'Both leave 5 seconds after the clock starts.':'Both leave at time zero.'}`,
       second(d/p+(r?5:0),'P arrival on the clock?'),second(d/s-d/p,'S arrival minus P arrival?'),waveRule(i));},
   ({b,d,v},u,k,intro)=>cap((b?'S':'P')+'   ·   '+d+' km')+plate(51,87,700,258)+arrow([137,118],[642,118],amber,7)+
     series(3,j=>series(15,i=>{const h=Math.sin(i*.94-u*6.3)*19;
       return circle([109+41*i+(b?0:h),179+j*54+(b?h:0)],10,white,j===1?'@brass':'@pane',3);
     }))+foot(d/v+' seconds',intro));
 const sectionRule=i=>Q(i,'What is required to extend a mapped contact below the surface?',
   'A geometric assumption supported by observations','Only the color of the top unit','A rock name without orientation',
   'A planar continuation needs dip direction and slope. New evidence may reveal folding or a fault.','State how the contact continues away from its exposure.');
 const depth=(v,ask='Interface depth?')=>N(ask,v,'m','Add the signed change in depth to the initial depth. A positive downward slope deepens the contact to the right.','Multiply horizontal run by the stated change per meter.');
 plan(62,'Below the mapped line','Predict an interface depth along a section using an explicit dip assumption.',sectionRule,
   Q(1,'A contact dips downward to the right beneath a level surface. Which direction gives greater depth?',
     'Right','Left','No change','Depth increases down dip in this model.','Keep the surface level.'),
   [['Section position in m',10,20,30],['Depth change per 10 m',2,-2]],tData('Advance to the next section.','Reverse the dip.',2,'Advance again.'),
   (a,b)=>{const d=10*(a+1),v=b?-2:2,z=10+(a+1)*v;
     return [{d,v,z},[['Initial depth','10 m'],['Horizontal run',d+' m'],['Change per 10 m',v+' m'],['Depth',z+' m']]];},
   'The bright line descends from a level surface to the inferred contact. Move it along the section and reverse the dip.',
   illustrate+'The drawing uses exaggerated vertical scale. A planar interface continues without interruption along the section. Depth is positive downward.',
   depth(14,'A contact begins 10 m down and deepens 2 m every 10 m. Depth after 20 m?'),
   (i,r)=>{const x=10*(i+3),z=x/2,h=dx(i)*2;
     return story(`A planar contact starts ${z} m deep. Depth changes by ${h} m per 10 m rightward. Move ${x} m right. ${r?'Remove 2 m from the overlying surface at the endpoint.':'The surface remains level.'}`,depth(z+x*h/10-(r?2:0)),sectionRule(i));},
   ({d,v,z},u,k,intro)=>{const x=107+d*17;
      return cap('Section at '+d+' m')+ground(107,115,585,240,shale)+region([[107,115],[692,115],[692,235+v*41.3],[107,235]],ivory,sand)+
       line([x,115],[x,115+12*z],aqua,7)+led([x,115+u*12*z],u)+foot('Contact   '+z+' m down',intro);});
 const inverse=i=>Q(i,'Can a single reflection time determine depth when the propagation speed is unknown?',
   'No, several speed and depth pairs can agree','Yes, it always gives one depth','Yes, speed never affects travel time',
   'A faster speed and a proportionally deeper boundary give the same round-trip time.','Look for a ratio shared by competing models.');
 const echoes='A vertical ray in a uniform layer travels down and back. Return time is twice depth divided by speed. Paths are drawn slightly apart for visibility. The virtual model omits refraction, attenuation and complex structures.';
 const ray=(d,u,y=130)=>{
   const h=y+d;
   return ground(96,y,605,d,sand)+ground(96,h,605,37,shale)+line([94,y],[703,y],aqua,4)+
     route([[361,y-21],[395,h],[432,y-21]],u,ivory)+circle([361,y-21],12,white,blueRock)+circle([432,y-21],12,amber,blueRock);
 };
 const blueRock='#17436b';
 const echoQ=(v)=>N('Depth implied by the return time?',v,'km','Multiply speed by the whole time, then divide by two for the down-and-back path.','The time covers two legs.');
 plan(63,'One echo, many depths','Infer depth conditionally and demonstrate speed–depth ambiguity.',inverse,
   Q(1,'An echo takes four seconds for a round trip. At two kilometers per second, how deep is the reflector?',
     'Four kilometers','Eight kilometers','Two kilometers','The total path is eight kilometers. Depth is half that.','Account for the return leg.'),
   [['Return time in s',2,4,6],['Speed in km/s',2,4]],tData('Choose a later echo.','Try a faster layer.',2,'Change the time again.'),
   (a,b)=>{const t=2+2*a,v=b?4:2,z=t*v/2;
     return [{t,v,z},[['Return',t+' s'],['Speed',v+' km/s'],['Full path',t*v+' km'],['Depth',z+' km']]];},
   'Vary speed at a fixed return time. The amber marker traces the two legs of an ideal echo.',echoes,
   N('A return time of 6 s at 4 km/s implies what vertical depth?',12,'km','The full path is 24 km.','Divide by two.'),
   (i,r)=>{const t=2*(i+3),v=r?4:2;
     return story(`A vertical return time is ${t} seconds at constant speed ${v} km/s. ${r?'A known 2-second logging delay is included. Remove it first.':'There is no logging delay.'}`,echoQ((t-(r?2:0))*v/2),inverse(i));},
   ({t,v,z},u,k,intro)=>cap('Echo '+t+' s   ·   '+v+' km/s')+ray(23+14*z,u)+foot('Depth   '+z+' km',intro));
 const discriminate=i=>Q(i,'Which new evidence could help separate equally timed depth models?',
   'An independent constraint on wave speed','The same exact time copied again','A different diagram color',
   'An independent speed constraint can distinguish models with identical depth-to-speed ratios.','Change the information available.');
 const fitKey=(i,a,b)=>choose(i,'Which model fits both records?',['A only','B only','Both'],a&&b?2:a?0:1,
   'Compare the second predicted time with the observation using the inclusive tolerance. The first time already agrees.','An error exactly at the tolerance qualifies.');
 plan(64,'Two models underground','Compare alternative layer models with a second observation and a tolerance.',discriminate,
   Q(0,'Two models reproduce the same first echo. Which conclusion is justified?',
     'The first echo alone does not select a unique model','Both models must have the same depth','The brighter model must be right','Timing can agree under different assumptions.','Separate a fit from uniqueness.'),
   [['Second echo in s',5,5.5,6],['Allowed error in s',.5,1]],tData('Use the middle time.','Widen tolerance.',2,'Measure the later time.'),
   (a,b)=>{const obs=5+a*.5,t=b?1:.5;
     return [{obs,t},[['First echo','4 s in both'],['A prediction','6 s'],['B prediction','5 s'],['Second echo',obs+' s'],['A fits',yesNo(Math.abs(6-obs)<=t)],['B fits',yesNo(Math.abs(5-obs)<=t)]]];},
   'Both columns reproduce the first echo. The lower boundary is two kilometers deeper in both. Use the second observation to compare models.',
   echoes+' Model A places the first interface at 4 km with speed 2 km/s. Model B uses 8 km with speed 4 km/s. Use each column’s speed throughout. The extra two kilometers therefore add two or one seconds. Treat these as ideal markers with negligible speed contrast.',
   second(1,'The second interface is 2 km deeper. The speed is 4 km/s. Additional round-trip time?'),
   (i,r)=>{const t=4+i,d=2,tol=r?1:.5,x=t+(r?.5+i%3:1+i%3*.5);
      return story(`Both models fit an initial vertical echo at ${t} s. The next marker is ${d} km deeper. A uses 2 km/s and B uses 4 km/s throughout. The later return is observed at ${x} s with allowed error ${tol} s inclusive.`,
       second(t+2,'Second return predicted by A?'),second(t+1,'Second return predicted by B?'),fitKey(i,Math.abs(x-t-2)<=tol,Math.abs(x-t-1)<=tol),discriminate(i));},
   ({obs,t},u,k,intro)=>cap('Observed   '+obs+' s   ± '+t+' s')+series(2,j=>{
     const x=95+343*j,y=198+71*j;
     return tag(x+132,96,j?'B':'A')+ground(x,120,264,y-120,sand)+ground(x,y,264,37,slate)+ground(x,y+37,264,42,shale)+
       route([[x+104,122],[x+132,y+37],[x+160,122]],u,ivory);
   })+foot('A   6 s     ·     B   5 s',intro));
})(typeof window==='undefined'?globalThis:window);
