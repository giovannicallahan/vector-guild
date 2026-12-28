/* Plant Anatomy · U05-P01. Finite examples use synthetic data. Every
   demonstration is a deterministic function of the controls and time. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 function Q(i,ask,key,b,c,why,clue){
   const answer=(i+ask.length)%3,options=i%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const work=(scene,...questions)=>({scene,questions});
 const ctrl=(id,label,...options)=>({id,label,options:options.map(String),initial:0});
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const round=x=>Number(x.toFixed(3));
 const T='#80f5df',A='#ffc572',V='#c7a6ff',B='#9bbbdf',W='#f4f8ff',D='#40678a',K='#0a162e';
 const escape=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const xy=p=>p.map(round).join(' ');
 const path=(d,color=T,width=4,fill='none',dash='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const seg=(a,b,c,d,e)=>path('M'+xy(a)+'L'+xy(b),c,d,'none',e);
 const disk=([x,y],r,fill='none',s=D,k=2)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+round(r)+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const pin=(p,c=T)=>disk(p,12,'none',c,1)+disk(p,7,c,K)+disk([p[0]-2,p[1]-2],2,W,'none');
 const diamond=([x,y],c=A)=>path('M'+xy([x-10,y])+'l10 -10 10 10 -10 10Z',K,1,c);
 const label=(x,y,s,c=W,sz=26)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+sz+'" font-weight="650">'+escape(s)+'</text>';
 const info=(x,items)=>items.map(([key,value],i)=>label(x,108+i*119,key,B,23)+label(x,152+i*119,value,i?A:T,31)).join('');
 const device=(title,graphic,reading,rows)=>({title,graphic,reading,rows});
 const frame=[[0,0],[1,0],[1,1],[2,2]];
 function install(code,title,goal,cues,predict,reason,u,v,note,task,visual,guide,transfer,advanced,sequence=frame){
   const id='U05-P01-C0'+String(code)[0]+'-'+(code%10===4?'CAP':'T0'+code%10);
   const controls=[u,v],lines=cues.split('|');
   const pairs=vals=>controls.map(c=>Number.isInteger(vals?.[c.id])&&c.options[vals[c.id]]!==undefined?vals[c.id]:0);
   const trials=sequence.slice(1).map(([a,b])=>({values:{[u.id]:a,[v.id]:b},label:u.label+' · '+u.options[a]+' / '+v.label+' · '+v.options[b]}));
   const base='plant'+code;
   const panel='<defs><radialGradient id="'+base+'" cx="22%" cy="21%" r="92%"><stop stop-color="#154139"/><stop offset=".65" stop-color="#101e32"/><stop offset="1" stop-color="#050e24"/></radialGradient></defs>'+
     path('M0 0H640V360H0Z',K,1,'url(#'+base+')')+
     '<g opacity=".44">'+repeat(29,i=>disk([5+(193*i)%624,60+(137*i)%231],i%5===0?2:1,B,'none'))+'</g>'+
     seg([23,53],[617,53],D,2)+seg([23,303],[617,303],D,2);
   const index=i=>Number.isSafeInteger(i)&&i>=0?i%180:0;
   bank[id]={id,city:id,title,goal,subject:'Plant Anatomy',lines,controls,trials,
    prediction:Q(code,...predict),reason:Q(code+1,...reason),guide,
    transfer:i=>transfer(index(i)),advanced:i=>advanced(index(i)),
    experiment(values){
      const [a,b]=pairs(values),d=visual(a,b,1);
      return {rows:d.rows,ready:true,task,note,model:{a,b}};
    },
    draw({mode='intro',values={},time=0,motion=true}={}){
      const intro=mode==='intro',t=Number.isFinite(time)?Math.min(15.999,Math.max(time,0)):0,j=Math.floor(t/4),p=intro&&motion?t%4/4:1;
      const [a,b]=intro?sequence[j]:pairs(values),d=visual(a,b,p);
      return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 640 360" font-family="system-ui,sans-serif">'+
        panel+label(320,37,d.title,W,28)+d.graphic+
        (intro?repeat(4,k=>seg([133+k*96,332],[203+k*96,332],k===j?T:D,6))+pin([133+j*96+70*p,332],W):label(320,340,d.reading,W,26))+'</svg>';
    }};
 }

 const range=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
 const sum=xs=>xs.reduce((a,b)=>a+b,0);
 const yes=x=>x?'Yes':'No';
 const rangeControl=(...args)=>({...ctrl(...args),type:'range'});
 const slab=(x,y,w,h,color=K,s=D)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="'+color+'" stroke="'+s+'" stroke-width="2"/>';
 const oval=(x,y,rx,ry,c,w=4)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';

 const format=x=>Math.abs(x)<1e-10?'0':String(+x.toPrecision(6)).replace('-','−');
 const rows=items=>items.map(([s,n])=>[s,typeof n==='number'?format(n):n]);
 const plot=(f,n,color,width=4,dash='')=>path('M'+xy(f(0))+repeat(n,j=>'L'+xy(f((j+1)/n))),color,width,'none',dash);

 const sign=n=>n>0?'+'+format(n):format(n);
 const transferSign=i=>(i%2?-1:1);
 function arrow(x,y,u,v,c=T,width=5){
   const norm=Math.hypot(u,v);
   if(norm<1)return disk([x,y],6,K,c,3);
   const dx=u/norm,dy=v/norm,h=Math.min(14,norm*.5),a=x+u,b=y+v;
   return seg([x,y],[a-h*dx,b-h*dy],c,width)+path('M'+xy([a,b])+'L'+xy([a-h*dx-h*dy*.55,b-h*dy+h*dx*.55])+'L'+xy([a-h*dx+h*dy*.55,b-h*dy-h*dx*.55])+'Z',c,1,c);
 }


 const binary=(i,ask,ok,why,clue)=>Q(i,ask,ok?'Yes':'No',ok?'No':'Yes','There is too little information.',why,clue);
 const lengthQ=(ask,n,why,clue)=>N(ask,n,'µm',why,clue);
 const cells=(ask,n,why,clue)=>N(ask,n,'cells',why,clue);
 const textValues=xs=>xs.map(format).join(', ');
 const mean=xs=>sum(xs)/xs.length;
 const green='#aeed88',marine='#224968',teal='#126879',purple='#513960',red='#ff9d89';
 const group=(x,y,body,scale=1,angle=0)=>'<g transform="translate('+xy([x,y])+') rotate('+round(angle)+') scale('+round(scale)+')">'+body+'</g>';
 const rect=(x,y,width,height,r,fill,stroke,widthLine=2)=>'<rect x="'+round(x)+'" y="'+round(y)+'" width="'+round(width)+'" height="'+round(height)+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+widthLine+'"/>';
 const ellipse=(x,y,rx,ry,fill,stroke,width=2)=>'<ellipse cx="'+round(x)+'" cy="'+round(y)+'" rx="'+round(rx)+'" ry="'+round(ry)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
 function beam(x,y,w,p,color=T){
   return seg([x,y],[x+w,y],D,3)+seg([x,y],[x+w*p,y],color,4)+
     seg([x,y-7],[x,y+7],color,3)+seg([x+w,y-7],[x+w,y+7],color,3)+
     disk([x+w*p,y],4,W,'none');
 }
 const records=(ask,n,why,clue)=>N(ask,n,'records',why,clue);
 const marks=(ask,n,why,clue)=>N(ask,n,'marks',why,clue);
 const pct=(ask,n,why,clue)=>N(ask,n,'%',why,clue);
 const count=(ask,n,unit,why,clue='Count only the labeled structures in the question.')=>N(ask,n,unit,why,clue);
 const units=(ask,n,why,clue='Use the scale of the drawing.')=>N(ask,n,'drawing units',why,clue);
 const pick=(i,ask,choices,k,why,clue)=>Q(i,ask,choices[k],...choices.filter((_,j)=>j!==k),why,clue);
 const abc=i=>'ABC'[i];
 const panel=ctrl('panel','Illustration','A','B','C');
 const fig='These are fictional plant illustrations. Their colors and spacing are schematic. ';
 const bark='#915537',wood='#d39963',moss='#396c43',deep='#103c3a',leafTone='#71d993';
 const sweep=(x,y,h,p)=>seg([x,y],[x,y+h],W,2,'4 6')+disk([x,y+h*p],4,A,K);
 const spot=(x,y,p)=>disk([x,y],12+5*p,'none',A,3)+diamond([x,y]);
 function leaf(x,y,size=1,angle=0,flip=1,lit=false,veins=4){
   const c=lit?A:green;
   const body=path('M0 0Q24 -54 95 0Q24 54 0 0Z',c,2.6,lit?'#7c6b3d':moss)+
    path('M0 0Q28 42 95 0L0 0Z','none',0,lit?'#66512c':'#1d5644')+
    seg([-18,0],[93,0],c,3)+repeat(veins,j=>{
      const a=9+54*j/veins,b=14-5*j/veins;
      return seg([a,0],[a+19,b],c,1.6)+seg([a,0],[a+19,-b],c,1.6);
    });
   return group(x,y,'<g transform="scale('+flip+' 1)">'+body+'</g>',size,angle*flip);
 }
 function plant(p,n=3,k=2,focus='',shape=0){
   const y=201,tip=y-30*n,dx=18+7*shape;
   let g=path('M28 201Q96 187 179 201T358 201L346 284H30Z','#334f51',2,'#21303a')+
     repeat(22,j=>disk([43+((43*j)%285),218+((37*j)%55)],1.6,D,'none'))+
     path('M179 '+tip+'Q173 153 180 203',focus==='Stem'?A:leafTone,10)+
     path('M180 203Q180 235 175 285',focus==='Root'?A:wood,7);
   for(let j=0;j<k;j++){
      const h=210+12*j,d=(j%2?-1:1)*(49+dx+8*(j%3)),c=focus==='Root'?A:wood;
      g+=path('M179 '+h+'q'+round(d*.3)+' 13 '+d+' 24',c,3.5);
   }
   for(let j=0;j<n;j++){
     const h=y-25-30*j,s=j%2?-1:1;
     g+=leaf(180+17*s,h-4,.76+.08*shape,-17+Math.sin(6*p+j)*2,s,focus==='Leaf',3)+disk([179,h],4,T,K);
   }
   return g+ellipse(179,tip-4,6,11,leafTone,green);
 }
 const organs=['Root','Stem','Leaf'];
 const organQ=(i,k)=>pick(i,'Which main organ carries the described landmark?',organs,k,'A cap protects a root tip. A stem bears nodes. The leaf blade contains the network of veins in this atlas.','Match the specific landmark to the atlas key.');
 const features=['a protective cap at its tip','a line of nodes bearing leaves','a blade with veins and pores'];

 install(11,'The living roots','Recognize roots as living organs with multiple roles and separate a main root from its branches.',
  'Follow the stem below the soil line.|A broad root branches into smaller ones.|The picture marks two different roles.|What happens here besides anchoring?',
  ['Which role belongs to roots besides anchorage?', 'Taking up water and minerals','Bearing every leaf','Making all the pollen','Living root tissue participates in uptake.','Look beyond the support role.'],
  ['Does a root drawing establish an exact transport rate?', 'No, it supplies structure alone.','Yes, every line represents one unit per second.','Yes, root length alone fixes transport.','A structural diagram contains no rate record.','Check whether any time interval is given.'],
  panel,ctrl('view','Root feature','Main axis','Lateral roots','Living tissue'),
  fig+'A main root continues below the stem. The thinner lateral roots branch from it. Roots can anchor the plant, absorb water and minerals, and in some plants store reserves. The highlighted tissue symbol indicates living tissue in the root, not every cell in it.',
  'Trace the main root into its branches. Compare two root pictures and identify evidence of a function beyond support.',
  (a,b,p)=>{
    const k=2+a,g=plant(p,3,k,'',a)+(b===0?seg([180,207],[175,281],A,4):b===1?repeat(k,j=>diamond([179,210+12*j],A)):spot(177,261,p));
    return device('Root atlas   '+abc(a),g+info(487,[['Main root',1],['Lateral roots',k]]),['Main axis','Branch origins','Living root region'][b],
      rows([['Illustration',abc(a)],['Main root',1],['Lateral roots',k],['Highlight',['Main axis','Branch origins','Living region'][b]],['Role beyond anchorage','Water and mineral uptake']]));
  },
  [count('A drawing shows one main root with four lateral roots. How many root axes are marked in total?',5,'axes','Include the main axis once.'),
   Q(1,'Which claim does the image support?', 'A root system can branch.','Roots contain no living tissue.','This plant absorbs an exact amount per hour.','The branch origins are visible.','Limit the claim to visible features.')],
  i=>{
    const n=i+3,k=2+i%4;
    return work('An album contains '+n+' whole-plant drawings. Each depicts one main root and '+k+' lateral root axes.',
      count('Lateral axes across all drawings?',n*k,'axes','Count only the branches in each drawing.'),
      Q(i,'Which extra role can roots play?', 'Storage of reserves in some plants','Production of all flowers on root tips','Acting only as inert anchors','Some roots serve as stores while remaining living organs.','Recall that a root has more than one function.'));
  },
  i=>{
    const n=i+6,h=2+i%4;
    return work('An album of '+n+' plants has one main root per plant and at most one lateral axis on each. The captions report '+(n+h)+' root axes in total, counting both main and lateral roots.',
      count('How many axes are lateral?',h,'axes','Remove one main root per plant.'),
      count('How many plants have no illustrated lateral axis?',n-h,'plants','Each lateral axis marks a different plant by the given rule.'),
      Q(i,'Can these counts measure water uptake?', 'No, the drawings lack flow measurements.','Yes, every lateral root absorbs a fixed amount.','Yes, the additional labels provide a time scale.','The album contains only anatomical observations.','Separate repeated pictures from rate evidence.'));
  },[[0,0],[0,1],[2,1],[2,2]]);
 install(12,'The supporting axis','Follow a stem between roots and leaves and distinguish support from internal transport.',
  'Trace the axis through this plant.|Each blade meets it on a stalk.|A second view highlights internal paths.|What can travel along this connection?',
  ['What joins the roots to the leaf-bearing shoot here?', 'The stem','A single leaf blade','The root cap','The stem links the main regions.','Trace the central axis.'],
  ['Which pairing describes two stem roles?', 'Support and transport','Only anchoring in soil','Only surrounding an ovule','A stem can support leaves while carrying vascular tissue.','Check both the attachment points and the inner path.'],
  ctrl('nodes','Leaf-bearing nodes','2','3','4'),ctrl('part','Overlay','Support','Water path','Leaf joins'),
  fig+'A node is a point where leaves or branches attach. These plants each show one leaf per marked node. The water path represents the continuity of xylem from root through stem. Support and transport are different functions of one organ.',
  'Trace the axis under the support and water overlays. Compare its attachment count across different illustrations.',
  (a,b,p)=>{
    const n=2+a,g=plant(p,n,3,b===0?'Stem':'')+(b===1?arrow(180,251,0,-p*(53+n*30),T,4):b===2?repeat(n,j=>spot(179,176-30*j,p)):'');
    return device('Stem connections',g+info(491,[['Nodes shown',n],['Leaves',n]]),['Supporting axis','Water pathway','Leaf attachments'][b],
      rows([['Leaves',n],['Nodes',n],['Overlay',['Support','Water','Joins'][b]],['Continuous pathway','Root to leaf via stem']]));
  },
  [Q(1,'Three leaves each join one marked central axis. Which organ is that axis?', 'Stem','Root cap','Leaf blade','The central axis carries the leaf attachments.','Follow the joins.'),
   Q(1,'Which transport tissue continues from root through stem in the water overlay?', 'Xylem','Leaf skin alone','Root cap','Xylem conducts water and dissolved minerals.','Follow the internal path.')],
  i=>{
    const n=i+4,m=2+i%3;
    return work('A diagram marks '+n+' leaf-bearing positions on a stem. Each position carries '+m+' leaves.',
      count('Total leaves attached?',n*m,'leaves','Count each attachment group once.'),
      Q(i,'If the stem is shown holding leaves, what other role remains possible?', 'Transport through vascular tissue','Being exclusively a root tip','Providing no connection between organs','The same stem can have more than one function.','Look inside the supporting axis.'));
  },
  i=>{
    const n=i+4,m=2+i%4;
    return work('A stem diagram has '+(n*2+m)+' labeled leaves. Its lower '+n+' nodes each bear two leaves and every higher node bears one.',
      count('Total leaf-bearing nodes?',n+m,'nodes','Recover the remaining single leaves and count their nodes along with the paired nodes.'),
      Q(i,'Why would leaf count alone overestimate node count?', 'Several leaves can share a node.','Every node always carries a single leaf.','A leaf belongs to two different stems.','The lower attachment points each carry a pair.','Read the grouping at each position.'));
  });

 const bladeNames=['Petiole','Blade','Midrib'];
 function leafPanel(a,b,p){
   const n=2+a,g=leaf(89,169,2.56,0,1,false,n);
   return g+[spot(62,169,p),spot(171,131,p),seg([97,169],[97+216*p,169],A,5)][b];
 }
 install(13,'A blade and its network','Distinguish a leaf blade, its supporting petiole and a branching midrib.',
  'The narrow stalk opens into a blade.|A strong line runs through its center.|Smaller lines reach toward the edges.|Which landmarks connect to the stem?',
  ['Which part is the broad photosynthetic surface here?', 'Blade','Root cap','Stem node','The blade presents a broad leaf surface.','Compare the broad part with its stalk.'],
  ['What is the petiole in this drawing?', 'The leaf stalk connecting the blade to the stem','A lateral root','The central vein inside the blade','The petiole connects the illustrated blade to the stem.','Look immediately outside the blade.'],
  panel,ctrl('tag','Highlight',...bladeNames),
  fig+'The petiole is the leaf stalk. The blade is the expanded region. Its main vein is the midrib. In this simplified picture each pair of smaller veins branches in opposite directions. Some other plants have leaves without a distinct petiole.',
  'Locate the petiole and follow the midrib into the blade. Compare vein branch pairs across illustrations.',
  (a,b,p)=>device('Leaf landmarks   '+abc(a),leafPanel(a,b,p)+info(486,[['Highlight',bladeNames[b]],['Vein pairs',2+a]]),
    'One main vein',rows([['Illustration',abc(a)],['Highlight',bladeNames[b]],['Midribs',1],['Side vein pairs',2+a],['Side veins',4+2*a]])),
  [count('One midrib and three pairs of side veins. Total marked veins?',7,'veins','Each pair gives two branches. Include the midrib.'),
   Q(1,'What is the main vein called here?', 'Midrib','Petiole','Root hair','The midrib is the main vein inside the blade.','Distinguish the vein from the stalk.')],
  i=>{
    const n=i+4;
    return work('A leaf drawing has one central midrib and '+n+' pairs of side veins. A stalk connects the blade to the stem.',
      count('Count of marked side veins?',2*n,'veins','Each pair supplies two side branches.'),
      Q(i,'Which term fits the stalk?', 'Petiole','Midrib','Root cap','The stalk is outside the expanded blade.','Locate the join to the stem.'));
  },
  i=>{
    const n=i+3,k=2+i%4;
    return work('An archive shows '+n+' leaf blades with one midrib each. It labels '+(n+2*k)+' vein segments in all. The remaining labeled segments form side pairs.',
      count('How many labeled side pairs?',k,'pairs','Remove each main vein and halve the remaining count.'),
      count('How many labeled segments are midribs?',n,'segments','Each depicted blade has a single midrib.'),
      Q(i,'Does the branch picture establish an exact water delivery rate?', 'No, anatomy alone supplies no rate.','Yes, the count determines pressure.','Yes, a vein always carries one unit per second.','The drawing identifies pathways, without a measured flow.','Check whether time and amount were reported.'));
  });

 const pinOrders=[[2,0,1],[1,2,0],[0,1,2]];
 install(14,'Pins on an unfamiliar plant','Match each organ to a structural landmark on a new whole-plant illustration.',
  'Three pins mark an unfamiliar plant.|One sits beside a branching axis.|Another points into the broad blade.|Which features justify your organ labels?',
  ['A pin touches the broad blade between its veins. Which organ is marked?', 'Leaf','Root','Stem','The blade is part of the leaf.','Find the expanded surface.'],
  ['Why prefer a landmark over green color alone?', 'Stems can also be green.','Only roots contain living cells.','Blades never have veins.','The geometry of a blade and its veins is stronger evidence here.','Consider a green stem.'],
  panel,ctrl('pin','Pin number','1','2','3'),
  fig+'The root tip and branches, the stem with nodes, and the broad leaf blade provide separate landmarks. The same pins are renumbered across drawings. Follow the highlighted pin before consulting its caption.',
  'Compare the three organ landmarks. Keep one number selected on the next drawing and check whether it labels the same structure.',
  (a,b,p)=>{
    const k=pinOrders[a][b],points=[[176,273],[179,154],[234,156]],g=plant(p,3,2+a,'',a)+repeat(3,j=>{
       const [x,y]=points[pinOrders[a][j]];
       return disk([x,y],j===b?16+2*p:14,j===b?A:K,W,2)+label(x,y+7,j+1,j===b?K:W,20);
    });
    return device('Plant   '+abc(a)+'   ·   selected pin '+(b+1),g+info(491,[['Main organ',organs[k]],['Feature',['Capped tip','Nodes','Blade'][k]]]),
      'Locate all three organs',rows([['Illustration',abc(a)],['Selected pin',b+1],['Main organ',organs[k]],['Landmark',features[k]]]));
  },
  [Q(1,'Which combination supports a stem label?', 'A main axis with nodes bearing leaves','A broad blade with side veins','A protected root tip','The nodes locate the stem in this drawing.','Use a structural landmark.'),
   Q(1,'What might a root do besides anchoring?', 'Absorb water and minerals','Carry all leaf nodes','Become a vein inside every leaf','Roots are living organs.','Remember the root system’s connection to water.')],
  i=>{
    const n=i+4,k=i%3;
    return work('A curator sees '+n+' repeated drawings. The marked organ always carries '+features[k]+'. Each drawing also has one label for each of the other two main organs.',
      organQ(i,k),count('Total main-organ labels in the group?',3*n,'labels','There are three distinct main-organ labels per drawing.'),
      Q(i,'Would the green color of a different drawing be enough to establish a leaf?', 'No, a stem can be green too.','Yes, stems are never green.','Yes, color alone is a unique organ landmark.','Several organs can share a color.','Prefer a structural landmark.'));
  },
  i=>{
    const n=i+8,k=i%3,j=(k+1)%3;
    return work('Three pins show different organs. Pin '+n+' marks '+features[k]+'. Pin '+(n+2)+' marks '+features[j]+'. Pin '+(n+1)+' marks the remaining main organ.',
      N('Which pin marks the leaf?',[n+1,n+2,n][k],'pin number','Assign each landmark and use the unused organ for the last pin.','Find the blade landmark or eliminate both other organs.'),
      N('Which pin marks the root?',[n,n+1,n+2][k],'pin number','Root tips are capped. If the other landmarks appear, the root is the remaining organ.','Use each main organ once.'),
      Q(i,'What evidence could this structure-only picture support?', 'A connection between root, stem and leaf','An exact uptake rate','A calendar age','A spatial diagram establishes connections without rates or dates.','Look for a time scale.'));
  },[[0,0],[0,1],[0,2],[1,2]]);


 // Tissue systems in a young illustrative plant.
 const tissues=['Dermal','Ground','Vascular'];
 const functions=['protects the exposed surface','forms much of the interior storage tissue','includes the water and sugar pathways'];
 const tissueQ=(i,j)=>pick(i,'Which tissue system does the caption describe?',tissues,j,'Dermal tissue forms the outer covering. Ground tissue includes much of the storage and photosynthetic tissue. Vascular tissue conducts materials.','Use the stated function together with the position.');
 function skin(x,y,n,w,h,lit){
   return repeat(n,j=>rect(x+w*j,y,w-1,h,5,lit?'#8e6537':'#325e56',lit?A:green,2));
 }
 function field(x,y,n,m,p){
   return repeat(n*m,k=>{
     const u=x+k%n*47,v=y+Math.floor(k/n)*45;
     return ellipse(u,v,21,19,'#244c47',leafTone,2)+disk([u+6,v-4],4,green,K)+
       disk([u-5+2*Math.sin(p*5+k),v+6],4,T,K);
   });
 }
 function bundle(x,y,p=1,focus=-1,s=1){
   return group(x,y,ellipse(0,0,29,41,'#18324a',focus===2?A:B,2)+
     repeat(3,j=>disk([-13+13*j,-16],6,focus===1?A:V,K,1))+
     seg([-19,0],[19,0],focus===3?A:green,focus===3?7:3)+
     repeat(2,j=>disk([-12+24*j,15],10,focus===0?A:T,K)+disk([-12+24*j,15],5+p,marine,K,1)),s);
 }
 const cover='A young leaf has an epidermis at each surface. In this illustrated leaf an outer waxy cuticle covers the upper epidermis. The cuticle is a coating rather than another row of cells. The diagrams omit surface openings unless labeled.';
 install(21,'The outer covering','Distinguish protective epidermal cells from the cuticle outside them.',
  'A leaf section fills the frame.|Find the row along its surface.|A thin line follows that row.|Are both layers made of cells?',
  ['Where would the epidermis be on a young leaf?', 'At a surface','Inside the main vein only','At the root tip only','Epidermis is part of the outer covering.','Find the boundary with the surroundings.'],
  ['What does a waxy cuticle represent?', 'A protective coating outside epidermal cells','A row of living cells inside the vein','A root branch','The coating lies on the outer face of the epidermis.','Separate the layer from the cells beneath it.'],
  ctrl('strip','Cells across surface','5','6','7'),ctrl('focus','Highlight','Upper epidermis','Cuticle','Lower epidermis'),
  cover+' Highlighting alters the captioned layer alone. It does not change the underlying tissue inventory.',
  'Locate the upper row and its coating. Compare the corresponding lower row and count the cells on both surfaces.',
  (a,b,p)=>{
    const n=a+5,g=rect(40,113,294,129,9,deep,moss)+field(69,154,6,2,p)+
      skin(40,91,n,294/n,39,b===0)+skin(40,224,n,294/n,39,b===2)+seg([41,84],[334,84],b===1?A:T,b===1?7:3);
    return device('Outer layers of a young leaf',g+info(486,[['Cells per side',n],['Cell rows',2]]),
      ['Upper epidermis','Waxy cuticle','Lower epidermis'][b],rows([['Highlight',['Upper cells','Cuticle','Lower cells'][b]],['Upper cells',n],['Lower cells',n],['Dermal cells shown',2*n],['Cuticle cell count',0]]));
  },
  [cells('Eight upper epidermal cells and eight lower ones. The cuticle is a coating. Number of epidermal cells?',16,'Count both rows without adding the coating.','Each row has eight cells.'),
   Q(1,'Which structure sits directly beneath the upper coating here?', 'Upper epidermis','Pith','Root hair','The waxy film covers the epidermis.','Read the outer boundary inward.')],
  i=>{
    const n=i+7,k=2+i%4;
    return work('A leaf illustration has '+n+' upper and '+(n-k)+' lower epidermal cells, plus a cuticle line above the upper row.',
      cells('Total epidermal cells?',2*n-k,'Sum the two cellular rows.','The coating is not a cell.'),
      tissueQ(i,0));
  },
  i=>{
    const n=i+6,k=i%4+2;
    return work('A record reports '+(2*n+k)+' dermal cells. The upper epidermis has '+k+' more cells than the lower. The outside coating is drawn separately.',
      cells('Lower epidermal count?',n,'Remove the excess upper cells before splitting the equal remainder.','Use the total and the difference.'),
      Q(i,'Would counting the coating as another cell row be defensible?', 'No, it is a surface layer outside the cells.','Yes, every line is a cell row.','Yes, the cuticle is a separate root.','The coating and the cell layer are different structures.','Check the drawing key.'));
  });

 const groundJobs=['Storage','Photosynthesis','Support'];
 const jobText=['stores reserves','contains many chloroplasts and makes sugars in light','helps a young axis resist bending'];
 const jobQ=(i,k)=>pick(i,'Which illustrated role is emphasized?',groundJobs,k,'Ground tissues can contribute to storage, photosynthesis or support. Use the feature emphasized in this drawing.','Read the structure or function specified on the plate.');
 install(22,'Inside the covering','Compare storage, photosynthetic and supportive ground tissue in a fictional organ.',
  'Look just inside the outer layer.|One panel marks stored reserves.|Another shows a supporting tissue pattern.|Do all interior cells share one role?',
  ['Which tissue system can include storage cells?', 'Ground tissue','Cuticle only','The surface wax alone','Ground tissue includes cells with storage functions.','Look beneath the outer covering.'],
  ['Can ground tissue perform more than one kind of role?', 'Yes, roles differ with structure and location.','No, it only conducts water.','No, it consists entirely of wax.','Storage, support and photosynthesis are possible roles.','Compare the three different atlas panels.'],
  ctrl('role','Emphasis',...groundJobs),ctrl('width','Displayed columns','3','4','5'),
  'The three fictional sections emphasize a different ground tissue role. Round gold granules represent stored material. Green ovals symbolize chloroplasts. Thickened walls suggest support. The panels are simplified illustrations and do not measure how much work any tissue performs.',
  'Change the featured role while keeping the cell count fixed. Compare the shapes of inclusions and walls.',
  (a,b,p)=>{
    const n=3+b,g=repeat(n*3,j=>{
      const x=47+j%n*61,y=88+Math.floor(j/n)*61;
      return rect(x,y,56,56,12,deep,a===2?A:leafTone,a===2?6:2)+
        (a===0?repeat(3,k=>disk([x+16+k*12,y+27+9*(k%2)],5,A,K)):a===1?repeat(3,k=>ellipse(x+14+k*13,y+22+10*(k%2),5,10,green,moss)):rect(x+9,y+9,38,38,8,marine,B,2));
    })+sweep(42+61*n*p,82,182,p);
    return device('Ground tissue   ·   '+groundJobs[a],g+info(489,[['Cells',3*n],['Key',['Granules','Chloroplasts','Thick walls'][a]]]),
      'Three rows of cells',rows([['Role',groundJobs[a]],['Columns',n],['Rows',3],['Cells',3*n],['Caption',jobText[a]]]));
  },
  [Q(1,'Which feature in these panels suggests photosynthesis?', 'Chloroplasts','The label number','A blank border','Chloroplasts contain photosynthetic machinery.','Use the green ovals in the picture key.'),
   Q(1,'Does an image of thick walls establish a precise strength?', 'No, the drawing supplies no mechanical measurement.','Yes, the picture directly measures force.','Yes, every wall is identical.','The feature can suggest support without quantifying strength.','Separate a role from its measured magnitude.')],
  i=>{
    const n=i+4,k=i%3;
    return work('A ground tissue label says this panel '+jobText[k]+'. It contains '+n+' columns of three cells.',
      jobQ(i,k),cells('Cells represented?',3*n,'Each column has the same count.','Count all three rows.'));
  },
  i=>{
    const n=i+3,h=2+i%4;
    return work('One plate shows '+n+' ground cells with stored granules. A second shows '+(n+h)+' ground cells with thickened supporting walls. There is no overlap between plates.',
      cells('Combined ground cell count?',2*n+h,'Both roles occur in ground tissue.','Include both plates.'),
      Q(i,'Does their shared tissue system require identical roles?', 'No, the captions show different functions.','Yes, every cell must store the same amount.','Yes, supporting walls exclude ground tissue.','A broad system contains specialized cell types.','Compare the two captions.'));
  });
 const channelQ=(i,x)=>Q(i,'Which named pathway is emphasized?',x?'Xylem':'Phloem',x?'Phloem':'Xylem','Surface cuticle','Xylem conducts water and dissolved minerals. Phloem carries assimilates including sugars from sources to destinations.','Check the cargo, not just a direction on the page.');
 install(23,'Parallel paths','Distinguish xylem and phloem by the substances highlighted in a vascular bundle.',
  'A stem contains neighboring pathways.|Trace the wider blue openings first.|Look at the smaller violet group.|What does each transport tissue carry?',
  ['Which pathway conducts water and dissolved minerals here?', 'Xylem','Phloem only','Cuticle','Xylem is the water-conducting tissue.','Follow the blue openings.'],
  ['Is the direction down the page a universal definition of phloem?', 'No, sugar moves from sources toward sinks.','Yes, every picture is oriented the same way.','Yes, roots always supply every sugar.','The locations of sources and sinks vary.','Use cargo and endpoints.'],
  ctrl('feature','Highlight','Xylem','Phloem','Whole bundle'),ctrl('count','Bundles','1','2','3'),
  'A vascular bundle groups conducting tissues. Each schematic bundle has two broad xylem openings and three smaller phloem symbols. The model orientation puts the stem exterior above them. Gold marks the selected tissue. Only a few cells are drawn.',
  'Compare the two pathways in a bundle. Then count repeated symbols across more than one bundle.',
  (a,b,p)=>{
    const n=b+1,g=repeat(n,j=>bundle(183+(j-(n-1)/2)*103,174,p,a,1.53));
    return device('Vascular bundle detail',g+info(493,[['Xylem marks',2*n],['Phloem marks',3*n]]),
      ['Water and minerals','Sugars from sources to sinks','Both pathways'][a],rows([['Bundles',n],['Focus',['Xylem','Phloem','Both'][a]],['Xylem marks',2*n],['Phloem marks',3*n],['Tissue system','Vascular']]));
  },
  [Q(1,'The diagram marks sugar transport from a source leaf to another organ. Which tissue?', 'Phloem','Cuticle','Root cap','Phloem distributes sugars.','Use the transported substance.'),
   marks('Two bundles each show two xylem marks and three phloem marks. Total phloem marks?',6,'Count only the three-mark groups.','Multiply by the number of bundles.')],
  i=>{
    const n=i+4,k=i%2===0;
    return work('A caption follows '+(k?'water and dissolved minerals':'sugar from a source to a sink')+' through '+n+' repeated vascular symbols. Every bundle has two water marks and three sugar marks.',
      channelQ(i,k),marks('Marks for the captioned pathway?',n*(k?2:3),'Use the count for the requested substance.','Select either the water or the sugar group.'));
  },
  i=>{
    const n=i+3,k=i%4+2;
    return work('A stem plate reports '+5*n+' vascular marks in complete bundles of five. Two marks per bundle are for water and three for sugar. The crop hides '+k+' sugar marks.',
      marks('Visible sugar marks?',3*n-k,'Recover the number of bundles before removing the hidden marks.','Count only the sugar group.'),
      Q(i,'Does the crop prove reduced transport?', 'No, only the view changed.','Yes, hidden symbols destroy the pathway.','Yes, the picture measures a flow rate.','A drawing may omit part of an unchanged structure.','Distinguish representation from function.'));
  });

 function radial(x,y,j,p){
   return group(x,y,disk([0,0],105,j===0?'#876038':deep,j===0?A:leafTone,4)+
     disk([0,0],88,j===1?'#6e5838':'#214f48',j===1?A:green,2)+
     repeat(6,k=>group(0,0,bundle(0,-61,p,j===2?2:-1,.57),1,60*k))+
     disk([0,0],33,'#324d43',green,2)+spot(...[[99,0],[0,0],[0,-61]][j],p));
 }
 install(24,'Pins in a section','Use a whole section to connect a protective covering, a storage region and transport bundles.',
  'This circular section shows several regions.|Start at the outer edge.|Now look at the paired bundles.|Which label describes each marked region?',
  ['Which tissue system includes the protective epidermis?', 'Dermal','Ground','Vascular','The epidermis covers a young organ.','Find the outside layer.'],
  ['A pin lies inside a paired xylem and phloem bundle. Which system?', 'Vascular','Dermal','Ground','The named tissues conduct different substances.','Use the paired pathways.'],
  ctrl('point','Marked region','Outer skin','Pith','Bundle'),ctrl('key','Caption','Tissue','Role'),
  fig+'The young stem has a protective epidermis at the surface, central ground tissue called pith and six vascular bundles around the pith. The spacing is illustrative. Use the location of the amber pin.',
  'Link the outer and central positions to their roles. Check how the paired bundle differs from either.',
  (a,b,p)=>device('Young stem   ·   '+(b?'function':'tissue'),radial(178,177,a,p)+info(486,[['Region',['Outer skin','Pith','Bundle'][a]],['Caption',b?['Covering','Storage','Transport'][a]:tissues[a]]]),
    'One tissue system per pin',rows([['Position',['Surface','Center','Bundle ring'][a]],['Caption mode',b?'Role':'Tissue'],['System',tissues[a]],['Role',functions[a]]])),
  [Q(1,'Which tissue system includes storage cells of the pith?', 'Ground','Dermal','Vascular','Pith forms part of the interior ground tissue.','Locate the center.'),
   Q(1,'Which pair occurs in the transport bundles?', 'Xylem and phloem','Wax and air only','Leaf blade and petiole','The two transport tissues share the bundle.','Recall the two cargo pathways.')],
  i=>{
    const n=i+3,j=i%3;
    return work('A stack of '+n+' young stem sections has three marked regions per drawing. A caption beside one pin says it '+functions[j]+'. Each of the three tissue systems appears once per drawing.',
      tissueQ(i,j),marks('How many pins belong to the other two systems in the stack?',2*n,'Each drawing has two other positions.','Exclude the named system once per drawing.'));
  },
  i=>{
    const n=i+5,j=i%3,h=2+i%4;
    return work('A record has '+(n+h)+' pins. Exactly '+h+' mark protective surfaces. The region marked by each remaining pin '+functions[j===0?1:2]+'.',
      marks('Pins away from the protective surface?',n,'Remove all surface pins.','Use the partition given.'),
      pick(i,'Which system is represented by these other pins?',tissues,j===0?1:2,'Interior storage is ground tissue. The conducting pathways form vascular tissue.','Use the role assigned to all remaining pins.'),
      Q(i,'Does the tally alone show which system occupies more physical area?', 'No, the positions are annotations.','Yes, every pin represents the same area.','Yes, a single pin marks a complete layer of fixed size.','A count of labels is not an area measure.','Check whether an area scale was given.'));
  },[[0,0],[0,1],[1,1],[2,1]]);

 // Root maps. Only relative positions and conceptual routes are represented.
 const inside=['Root cap','Tip meristem','Mature zone'];
 function rootTip(hairs,p,focus=-1){
   let g=rect(83,121,268,108,9,deep,leafTone,3)+path('M93 120Q5 173 93 230Z',focus===0?A:wood,4,bark);
   g+=repeat(3,j=>path('M'+(80-6*j)+' '+(132+11*j)+'q-44 '+(44-11*j)+' 0 '+(87-22*j),wood,2));
   g+=repeat(16,j=>rect(87+(j%4)*15,128+Math.floor(j/4)*24,14,22,4,focus===1?'#806342':moss,focus===1?A:leafTone,1.6));
   g+=repeat(12,j=>rect(148+(j%3)*65,128+Math.floor(j/3)*24,63,22,4,focus===2&&j%3===2?'#6d5b36':teal,focus===2&&j%3===2?A:T,1.5));
   g+=repeat(hairs,j=>{
     const x=270+j*14;
     return path('M'+x+' 122q-10 -29 8 -44',focus===2?A:T,4)+path('M'+x+' 228q18 15 10 42',focus===2?A:T,4);
   });
   return g+disk([45+296*p,177],5,W,K);
 }
 const rootNote=fig+'The young root is drawn horizontally. The protective cap is at the left tip. Just behind it the apical meristem supplies new cells. Farther back are elongated cells and then a mature region with fine extensions.';
 install(31,'The protected tip','Locate the root cap in relation to the apical meristem and the older region behind it.',
  'A rounded tip points to the left.|Look immediately behind its outer shield.|Farther back, cell shapes change again.|Which region protects the growing tip?',
  ['Which structure covers the end of this young root?', 'Root cap','A stem node','Leaf blade','The cap covers the delicate region behind the tip.','Follow the pointed direction of the drawing.'],
  ['Does a root cap have the same role as an apical meristem?', 'No, protection and production of new cells are distinct.','Yes, both are leaf layers.','Yes, either label fits the same region.','The cap lies outside the meristem in this view.','Distinguish neighboring tissues.'],
  ctrl('region','Highlight',...inside),ctrl('scale','Position key','Name','Function'),
  rootNote,'Locate the protective end. Compare its function with that of the inner region immediately behind it and the region with hairs.',
  (a,b,p)=>device('Root tip   ·   '+(b?'role':'landmark'),rootTip(4,p,a)+info(490,[['Region',inside[a]],['Key',b?['Shield','New cells','Root hairs'][a]:'Position '+(a+1)]]),
    'Tip at the left',rows([['Highlight',inside[a]],['Caption',b?'Function':'Name'],['Role',['Protection','New cells','Specialized tissue'][a]],['Order from tip',a+1]])),
  [Q(1,'The protective layer sits in front of what cell-producing region in this root?', 'Apical meristem','A stem internode','A leaf blade','The meristem lies behind the cap.','Move in from the tip.'),
   Q(1,'Which feature helps distinguish this root tip from a shoot tip?', 'Root cap','A leaf vein','A node with a leaf','A root cap is a root structure.','Find the root-specific covering.')],
  i=>{
    const n=i+4,k=i%2;
    return work('A page of '+n+' root tips places a label at '+(k?'the zone of new cells immediately behind each protective cover':'each protective outer tip')+'. There are two highlighted regions per drawing, the cap and the tip meristem.',
      pick(i,'Which region was labeled?',inside,k,'The cap protects. The tip meristem supplies new cells.','Match position and function.'),
      marks('Highlighted regions across the full page?',2*n,'Both regions appear in each diagram.','Count both per tip.'));
  },
  i=>{
    const n=i+3,h=2+i%4;
    return work('A complete root gallery would have '+(n+h)+' cap labels and the same number of meristem labels. A cropped edition leaves '+n+' cap labels but every meristem label.',
      marks('Total remaining labels?',2*n+h,'Combine the complete meristem set with the surviving cap labels.','Count each named region once.'),
      Q(i,'Does the edited picture prove that some tips lacked a cap?', 'No, cropping removed evidence.','Yes, every hidden part is absent.','Yes, a meristem is a substitute cap.','The edition is explicitly cropped.','Distinguish a feature from its label.'));
  },[[0,0],[1,0],[2,1],[0,1]]);

 install(32,'One cell, a long extension','Distinguish root hairs from side roots and interpret the surface represented in a drawing.',
  'Find the fine projections along this root.|They appear behind the protected tip.|Compare a projection with a side branch.|Which belongs to one surface cell?',
  ['What does one root hair represent here?', 'A projection of an epidermal cell','A whole lateral root','A miniature leaf','A root hair extends a surface cell.','Compare one cell with a multicellular organ.'],
  ['What does this shape add?', 'Surface for contact with surroundings','A new leaf-bearing node','A separate stem inside the root','Fine projections add surface area.','Follow the external contour.'],
  ctrl('pairs','Hair pairs shown','2','3','4'),ctrl('detail','View','Root zone','One surface cell'),
  rootNote+' Each hair is a projection of one epidermal cell. It enlarges contact surface. A side root is a multicellular organ with internal tissues. The close view represents just one existing hair, not an additional structure.',
  'Compare the mature zone with an enlarged view of one epidermal cell. Compare each hair with the separate, thicker side root. Count hair pairs separately from entire roots.',
  (a,b,p)=>{
    const n=2+a,g=b?path('M62 211L62 144H156Q176 142 174 111T208 81Q223 78 218 91Q190 97 195 121Q197 144 212 144H312V211Z',T,4,teal)+
      disk([117,177],17,purple,V,3)+repeat(n,j=>seg([71+50*j,247],[110+50*j,247],A,5))+sweep(63+242*p,84,130,p):rootTip(n,p,2)+
        path('M54 255Q78 252 107 266L102 281Q79 267 52 274Z',wood,2,bark)+
        path('M55 264Q81 260 104 274',leafTone,3)+label(173,274,'Side root',B,22);
    return device(b?'One cell enlarged':'Mature region',g+info(491,[['Full drawing',2*n+' hairs'],['Hair pairs',n]]),
      b?'One continuous outline':'Extensions behind the tip',rows([['View',b?'Enlarged cell':'Whole root'],['Pairs on root',n],['Hair count on root',2*n],['Extra hairs added by zoom',0],['Origin','Epidermis'],['Separate inset',b?'One cell':'Side root']]));
  },
  [count('Three pairs of root hairs and one enlarged inset of an existing hair. How many distinct hairs are marked?',6,'hairs','The inset repeats a hair.'),
   Q(1,'Which statement separates a hair from a lateral root?', 'The hair is an extension of one epidermal cell.','A hair has its own entire root system.','A lateral root is merely a surface projection of one cell.','The two structures operate at different levels of organization.','Compare the number of cells involved.')],
  i=>{
    const n=i+4,k=i%3+2;
    return work('A drawing labels '+n+' pairs of root hairs. It repeats '+k+' individual hairs as enlarged insets.',
      count('Number of distinct root hairs?',2*n,'hairs','The insets repeat existing structures.'),
      Q(i,'Which tissue system contains the hair-bearing cells?', 'Dermal','Vascular','A leaf midrib','The hairs extend epidermal cells.','Use the cell of origin.'));
  },
  i=>{
    const n=i+4,h=2+i%4;
    return work('An illustration contains '+(n+h)+' external projections. Exactly '+h+' are labeled whole lateral roots. Every remaining projection is a single root hair on a different surface cell.',
      cells('How many surface cells have a labeled hair?',n,'Remove the multicellular side roots from the projection count.','Each remaining structure represents one cell.'),
      Q(i,'Can the label count establish the actual amount of water absorbed?', 'No, the drawing provides no measured flux.','Yes, every hair has a fixed uptake.','Yes, surface area is identical to flow.','Structure suggests a role without supplying the amount transported.','Check whether water movement was measured.'));
  },[[0,0],[1,0],[2,0],[2,1]]);

 const rootRegions=['Epidermis','Cortex','Endodermis','Xylem'];
 function rootDisk(k,p,count=8){
   let g=disk([183,178],108,k===0?A:green,D,2)+disk([183,178],93,k===1?'#78633a':'#215748',K,2)+
     repeat(14,j=>group(183,178,disk([0,-74],14,'none',k===1?A:leafTone,1),1,j*360/14))+
     disk([183,178],54,k===2?'#513520':deep,k===2?A:wood,7);
   g+=repeat(count,j=>group(183,178,disk([0,-54],6,k===2?A:wood,K,1),1,j*360/count));
   g+=repeat(4,j=>group(183,178,disk([0,-22],13,k===3?A:T,marine,2)+disk([0,-22],7,K,T,1),1,j*90));
   return g+spot(183+[101,74,54,22][k],178,p);
 }
 const layerNote=fig+'From outside inward, the young root diagram shows epidermis, cortex and endodermis around the vascular cylinder. The endodermis is the innermost cortical layer. Its Casparian strip interrupts free passage along cell walls, so entry to the cylinder requires a membrane crossing somewhere along this simplified route. The xylem is inside the cylinder.';
 install(33,'A boundary within the root','Locate the endodermis and explain why an uninterrupted wall-only route is incomplete.',
  'Several layers surround the root center.|A ring marks the inner boundary.|Trace the gap between neighboring layers.|Which ring borders the vascular cylinder?',
  ['Which layer forms the inner boundary of the cortex?', 'Endodermis','Outermost epidermis','A leaf cuticle','The endodermis is the innermost cortical layer.','Look for the ring around the cylinder.'],
  ['Why is a continuous wall-only path incomplete in this model?', 'The Casparian strip interrupts it.','All plant walls are empty space.','The vascular cylinder is outside the root.','The strip restricts passage between endodermal cells.','Check the inner ring.'],
  ctrl('point','Ring','Outer surface','Cortex','Endodermis'),ctrl('marks','Ring marks','6','8','10'),
  layerNote+' Small ring marks are schematic landmarks. Their number is not a measure of permeability.',
  'Locate the boundary of the central cylinder. Compare the two surface names and see whether additional ring marks move the boundary.',
  (a,b,p)=>device('Root cross section',rootDisk(a,p,6+2*b)+info(490,[['Selected',rootRegions[a]],['Ring marks',6+2*b]]),
    'From the surface inward',rows([['Selected',rootRegions[a]],['Ring marks',6+2*b],['Cylinder boundary','Endodermis'],['Outside surface','Epidermis']])),
  [Q(1,'Which region surrounds the vascular cylinder at the inner edge of the cortex?', 'Endodermis','Epidermis','Root cap','The inner named boundary lies beside the vascular cylinder.','Compare the two similarly named layers.'),
   Q(1,'Which statement fits the Casparian strip?', 'It blocks an unrestricted wall-only path.','It stops all water transport.','It is a surface hair.','Membrane crossings allow a selective route.','Distinguish restricting one route from closing every route.')],
  i=>{
    const n=i+4,k=i%2;
    return work('An album contains '+n+' root sections. Each has an outer and an inner boundary label. The editor highlights '+(k?'the inner boundary of the cortex':'the outer surface of the organ')+'.',
      Q(i,'Which boundary is highlighted?',k?'Endodermis':'Epidermis',k?'Epidermis':'Endodermis','Stem node','The endodermis is the inner boundary and the epidermis the outside.','Check the direction from the center.'),
      marks('Boundary labels in the whole album?',2*n,'There are two labeled positions in every section.','Count both types.'));
  },
  i=>{
    const n=i+5,h=i%4+2;
    return work('A fictional root diagram numbers landmarks from outside inward. The endodermis is marked '+n+' and the first xylem landmark is '+(n+h)+'. Each integer denotes one position.',
      marks('Landmarks strictly between the indicated positions?',h-1,'Subtract the indices and exclude both endpoints.','Count only interior labels.'),
      N('Index immediately outside the endodermis?',n-1,'index','The numbering increases inward.','Move one position outward.'),
      Q(i,'Which model of entry is inconsistent with an intact Casparian strip?', 'An uninterrupted route along walls alone','A membrane crossing before the endodermis','A route through living cell interiors','The strip interrupts an entirely wall-based path.','Check whether the proposed route ever crosses a membrane.'));
  });

 install(34,'From surface to cylinder','Connect root hair, cortex, endodermis and xylem on a conceptual map of water transport.',
  'Start at the outer root surface.|The path crosses the broad cortex.|Look for the ring around the center.|Which pathway continues within the plant?',
  ['After passing the inner cortex, which conducting tissue carries water along the plant?', 'Xylem','Surface wax','Leaf epidermis','Xylem provides a water pathway within the cylinder.','Trace the connection into the stem.'],
  ['Does an anatomical route give the time taken by a water molecule?', 'No, the map is spatial.','Yes, one second per layer.','Yes, equal intervals mean equal travel times.','No travel measurements were supplied.','Look for a time axis.'],
  rangeControl('step','Selected landmark',...rootRegions),ctrl('view','Map label','Location','Meaning'),
  layerNote+' The four landmarks record the order of regions in a simplified inward map. They do not specify the path of a particular molecule or its speed. A root hair extends the epidermal surface.',
  'Follow the landmarks from the outer region into xylem. Change the caption to compare the role with its position.',
  (a,b,p)=>device('A conceptual water map',rootDisk(a,p)+arrow(337,178,-p*[53,80,100,132][a],0,W,3)+
      info(492,[['Step',a+1],['Label',b?['Surface','Interior','Boundary','Conductor'][a]:rootRegions[a]]]),
      b?'Function of the landmark':'Order from the surface',rows([['Position',a+1],['Landmark',rootRegions[a]],['Caption',b?'Meaning':'Location'],['Next region',rootRegions[a+1]||'Into the stem']])),
  [Q(1,'A route lists epidermis, cortex and xylem. Which named inner boundary was omitted?', 'Endodermis','Leaf blade','Root cap','The endodermis surrounds the cylinder.','Follow the root radius inward.'),
   Q(1,'Which conclusion can this map support?', 'Xylem lies inward of the endodermis.','All molecules move at the same speed.','A root hair is a separate lateral root.','Relative positions are depicted directly.','Read the order of the structures.')],
  i=>{
    const n=i+5,k=1+i%3;
    return work('A root drawing places the surface at index '+n+'. Cortex, endodermis and xylem follow in order at equal index steps of '+k+'.',
      N('Index of the endodermis?',n+2*k,'index','Move inward by two steps from the surface.','Count gaps between landmarks.'),
      Q(i,'Which named tissue follows the inner boundary here?', 'Xylem','Epidermis','A leaf stalk','The water-conducting tissue is inside the vascular cylinder.','Follow the stated order.'));
  },
  i=>{
    const n=i+4,h=1+i%4;
    return work('A four-landmark root map has equally spaced indices. The epidermis is '+n+' and xylem is '+(n+3*h)+'. The cortex landmark and then the endodermis come between them.',
      N('Index of the inner cortical boundary?',n+2*h,'index','Divide the span into three gaps and move two gaps inward.','The endodermis precedes xylem.'),
      Q(i,'What can be inferred about a wall-only line drawn through all four points?', 'It overlooks the barrier at the endodermis.','It proves the root has no living tissue.','It establishes a rate of water movement.','The conceptual sequence does not bypass the Casparian strip.','Distinguish drawing order from permitted movement.'));
  },[[0,0],[1,0],[2,1],[3,1]]);

 // Stem sections. A bundle count is a property of each illustration alone.
 const nodeQ=i=>Q(i,'What does the number of nodes tell us by itself?', 'How many attachment levels are marked','The exact age of the stem','The whole length without a scale','Node positions mark attachment levels. Internode lengths can vary.','Separate number from spacing.');
 install(41,'Between two nodes','Distinguish a leaf attachment level from the length of the internode between neighboring levels.',
  'Follow the points where leaves attach.|Several leaves share a single level.|Trace the stem between two levels.|How many gaps separate these landmarks?',
  ['A node marks which feature?', 'A leaf or branch attachment','A root cap','An air space inside the leaf','In this diagram each marked level bears leaves.','Look at the attachment levels.'],
  ['Four consecutive nodes span how many intervening internodes?', 'Three','Four','Eight','An internode is the region between consecutive nodes.','Count the gaps.'],
  ctrl('levels','Levels','3','4','5'),ctrl('leaves','Leaves at a node','1','2'),
  'A node is an attachment level. An internode lies between successive nodes. Here an amber line follows a single internode. Paired leaves share one level. Count only the complete internodes between the first and last marks.',
  'Compare a stem with one leaf per level to a paired drawing. Change the number of levels and compare the gap count.',
  (a,b,p)=>{
    const n=3+a,d=164/(n-1),g=seg([177,75],[177,282],leafTone,9)+repeat(n,j=>{
      const y=100+j*d;
      return repeat(b+1,k=>{
        const side=k===0?1:-1;return leaf(177+side*13,y-4,.68,-18,side,false,2);
      })+disk([177,y],7,W,K);
    })+seg([252,100],[278,100],A,3)+seg([265,100],[265,100+d*p],A,4)+seg([252,100+d],[278,100+d],A,3);
    return device('Attachment levels',g+info(490,[['Nodes',n],['Internodes',n-1]]),
      'Leaves drawn   '+n*(1+b),rows([['Nodes',n],['Leaves per node',1+b],['Leaves',n*(b+1)],['Internodes',n-1]]));
  },
  [count('A row of six marked nodes. Complete internodes between the outer marks?',5,'internodes','Count one fewer gap than marks.'),nodeQ(1)],
  i=>{
    const n=i+5,m=2+i%3;
    return work('An atlas strip shows '+n+' successive nodes. Every level bears '+m+' leaves. Only the span between the first and last nodes is counted.',
      count('Complete internodes?',n-1,'internodes','There is one gap between successive levels.'),
      count('Leaves shown?',n*m,'leaves','Each node bears its own set.'),nodeQ(i));
  },
  i=>{
    const n=i+3,m=i%3+2;
    return work('A stem strip has '+(n+1)*2+' leaves in opposite pairs, one pair per node. The distance from the first to last node is '+n*m+' drawing units.',
      count('Internodes in the marked span?',n,'internodes','The number of nodes is half the leaf count. The number of gaps is one less.'),
      units('Mean internode length?',m,'Divide the span by the number of gaps.'),
      Q(i,'Must every internode have the mean length?', 'No, individual intervals can vary.','Yes, every mean fixes every interval.','Yes, paired leaves require equal spacing.','Different sets of lengths can yield the same mean.','Look for evidence of actual spacing.'));
  },[[0,0],[0,1],[1,1],[2,0]]);

 function stemDisk(x,y,n,ring,p,size=1){
   const pos=[[38,-39],[-31,-55],[-3,6],[57,16],[-58,17],[21,59],[-37,58],[18,-76],[-75,-21],[76,-28]];
   return group(x,y,disk([0,0],105,deep,leafTone,5)+disk([0,0],95,'#1e524a',moss,2)+
     repeat(n,j=>{
       const a=2*Math.PI*j/n,X=ring?66*Math.sin(a):pos[j][0],Y=ring?-66*Math.cos(a):pos[j][1];
       return group(X,Y,bundle(0,0,p,-1,.44),1,Math.atan2(X,-Y)*180/Math.PI);
     })+oval(0,0,65+4*p,65+4*p,'#688f84',1),size);
 }
 const architecture=(i,ring)=>Q(i,'Which layout describes the bundle centers?',ring?'Ring':'Scattered',ring?'Scattered':'Ring','All at the center','A common radial distance gives a ring. Several distinct radii indicate a dispersed layout in these diagrams.','Compare the distances from the stem center.');
 install(42,'Bundles in a section','Compare vascular bundles arranged in a ring with a more dispersed layout.',
  'A circle marks the outer stem.|Each small oval contains two pathways.|Compare their distances from the center.|Does a common ring fit every bundle?',
  ['What makes the illustrated pattern a ring?', 'Bundle centers share a radius.','All bundles are in the middle.','Every opening is the same color.','A ring concerns position relative to the center.','Compare the radial distances.'],
  ['Can the number of bundles alone determine the layout?', 'No, equal counts can have different arrangements.','Yes, a larger number always makes a ring.','Yes, an even count must form a ring.','Arrangement depends on position as well as number.','Compare two drawings with the same count.'],
  ctrl('layout','Layout','Ring','Scattered'),ctrl('count','Bundles','6','8','10'),
  fig+'The repeated ovals are vascular bundles. The faint circular guide provides a common radius. Many young eudicot stems have bundles around a ring. Many monocot stems have more dispersed bundles. A single drawing is insufficient for a broad identity claim.',
  'Compare a ring with a dispersed layout at one count. Change the count while keeping the layout and identify the feature that stays the same.',
  (a,b,p)=>{
    const n=6+2*b;
    return device('Stem bundle map',stemDisk(181,179,n,!a,p)+info(490,[['Bundles',n],['Layout',a?'Scattered':'Ring']]),
      'Blue openings   '+n*2,rows([['Layout',a?'Scattered':'Ring'],['Bundles',n],['One radius?',yes(!a)],['Xylem symbols',2*n]]));
  },
  [Q(1,'Bundle centers lie at the same distance from the stem center around the section. Which layout?', 'Ring','Scattered','No vascular tissue','The same radius traces a ring.','Use the center of each bundle.'),
   Q(1,'What would help compare arrangements fairly?', 'Positions relative to each section center','The color of the label alone','The title length','The spatial claim refers to positions.','Check the geometric evidence.')],
  i=>{
    const n=i+5,d=n+i%2;
    return work('A circular drawing places bundle centers around the section at distances from '+n+' to '+d+' drawing units. The smallest and largest distances are exact. Use Ring only if all are equal.',
      architecture(i,n===d),units('Distance from the section center to the outermost bundle center?',d,'The largest stated radius is the outermost one.'));
  },
  i=>{
    const n=i+6,k=2+i%3;
    return work('In drawing A every bundle center lies at radius '+n+'. In B the radii range from '+(n-k)+' to '+(n+k)+'. Each drawing has eight bundles and the same mean radius.',
      units('Spread of radii in B, largest minus smallest?',2*k,'Subtract the endpoints.'),
      units('Smallest circle radius enclosing every bundle center in B about the stem center?',n+k,'The farthest bundle center sets the required radius.'),
      Q(i,'Can equal means establish matching layouts here?', 'No, the spread in B is different.','Yes, equal means imply equal positions.','Yes, eight bundles force equal spacing.','All positions in A share one radius while B has a range.','Compare variation as well as the center.'));
  },[[0,0],[0,2],[1,2],[1,1]]);

 const innerQ=(i,inner)=>Q(i,'Which tissue belongs to that side of the vascular cambium?',inner?'Secondary xylem':'Secondary phloem',inner?'Secondary phloem':'Secondary xylem','Root cap','Secondary xylem lies inward. Secondary phloem lies outward.','Orient the section from center to edge.');
 const cambiumNote='In the illustrated woody stem the vascular cambium is a lateral meristem between the two conducting tissues. Secondary xylem is added toward the center and secondary phloem to the outside. The diagram omits cork and other tissues. Its colored widths do not give calendar time.';
 function woodSection(x,y,outer,cambium,core,k,p,s=1){
   return group(x,y,disk([0,0],outer,k===2?'#965580':purple,V,3)+disk([0,0],cambium,'#8b543b',k===1?A:green,6)+
     repeat(3,j=>disk([0,0],core+(cambium-core)*(j+1)/4,'none',k===0?A:wood,2))+
     disk([0,0],core,'#553b39',wood,3)+repeat(8,j=>group(0,0,seg([0,core],[0,cambium-4],wood,1),1,j*45))+
     spot([cambium-14,cambium,(cambium+outer)/2][k],0,p),s);
 }
 install(43,'A narrow ring of new cells','Distinguish vascular cambium from the two secondary vascular tissues beside it.',
  'A narrow ring circles this stem.|Look inward toward the older wood.|Look outward toward another conducting tissue.|Which layer lies between the two?',
  ['Which region supplies new secondary vascular cells?', 'Vascular cambium','Surface wax','Root cap','The vascular cambium is a lateral meristem.','Find the narrow layer between conducting tissues.'],
  ['Which side of that ring contains secondary xylem?', 'The inward side','The outward side only','Neither side','Wood is secondary xylem in this stem.','Look toward the center.'],
  ctrl('region','Region','Xylem','Cambium','Phloem'),ctrl('frame','Drawing','A','B','C'),
  cambiumNote,'Compare the inner and outer regions relative to the highlighted ring. Compare the ring radius in two different drawings.',
  (a,b,p)=>{
    const c=57+12*b;
    return device('Woody stem   '+abc(b),woodSection(178,178,104,c,22,a,p)+info(490,[['Selected',['Xylem','Cambium','Phloem'][a]],['Ring radius',c]]),
      ['Toward center','Lateral meristem','Toward edge'][a],rows([['Drawing',abc(b)],['Region',['Xylem','Cambium','Phloem'][a]],['Core radius',22],['Cambium radius',c],['Width inside ring',c-22]]));
  },
  [Q(1,'What tissue is outside the vascular cambium in this diagram?', 'Secondary phloem','Secondary xylem','Pith only','Secondary phloem is added outward.','Check which side faces the edge.'),
   units('Inner core radius 22 and cambium radius 57. Width between them?',35,'Subtract the inner boundary from the outer one.')],
  i=>{
    const n=i+10,h=2+i%3,inner=i%2===0;
    return work('A labeled stem section places the vascular cambium at radius '+n+' drawing units and a secondary conducting tissue at radius '+(n+(inner?-h:h))+'.',
      innerQ(i,inner),units('Radius of the highlighted conducting region?',n+(inner?-h:h),'Use the location on the appropriate side of the cambium.'));
  },
  i=>{
    const n=i+5,h=3+i%4;
    return work('The center-to-cambium distance is '+(n+h)+' units in an ideal woody drawing. A central core extends to '+h+' units. Secondary xylem fills the region between them.',
      units('Diameter of the cambium ring?',2*(n+h),'A diameter spans two radii.'),
      units('Radial thickness of secondary xylem?',n,'Remove the core radius from the ring radius.'),
      Q(i,'What would the thickness alone leave unresolved?', 'The precise time taken to form it','Its radial width in drawing units','The presence of an inner boundary','A thickness measurement is not a calendar record.','Look for dates in the caption.'));
  });

 install(44,'Two stem portraits','Compare spatial layout and tissue organization across two sections without inferring age or ancestry.',
  'Two sections share the same scale.|The outer circles look nearly alike.|Inspect how each interior is organized.|Which differences can the drawings establish?',
  ['What does the outline of a circular stem section show on its own?', 'The outside shape in that view','The exact positions of all vascular bundles','Its calendar age','Several internal arrangements can share an outline.','Separate the boundary from the interior.'],
  ['What evidence supports a secondary vascular tissue interpretation here?', 'A continuous cambium between inner wood and outer phloem','Only a round edge','Only a larger picture','The relative positions and labels supply the evidence.','Use both neighboring tissues.'],
  ctrl('first','Section A','Ring','Scattered'),ctrl('second','Section B','Ring','Scattered','Cambium and wood'),
  cambiumNote+' Section A shows six discrete bundles. B shows eight bundles or a continuous cambium between wood and outer phloem. Do not count a continuous ring as a single discrete bundle. The drawings are separate specimens.',
  'Compare equal layouts with different bundle counts. Then inspect the continuous ring and distinguish it from a ring of separate bundles.',
  (a,b,p)=>{
    const g=stemDisk(162,174,6,!a,p,.9)+(b===2?woodSection(473,174,105,73,19,1,p,.9):stemDisk(473,174,8,!b,p,.9))+
      label(162,293,'A   ·   '+(a?'Scattered':'Ring'),W,22)+label(473,293,'B   ·   '+['Ring','Scattered','Wood'][b],W,22);
    return device('Two virtual stem sections',g,b===2?'B has a continuous cambium':a===b?'Same layout, different counts':'Different bundle layouts',
      rows([['A layout',a?'Scattered':'Ring'],['A bundles',6],['B layout',['Ring','Scattered','Continuous cambium'][b]],['B bundles',b===2?'Not shown as discrete':8],['Layout agrees?',yes(a===b)]]));
  },
  [Q(1,'Six separate bundles around a ring and eight arranged the same way. What agrees?', 'Their layout category','Their bundle counts','Their exact ages','The positions can follow a common pattern with different counts.','Compare the organization.'),
   Q(1,'What distinguishes a continuous cambium here?', 'The uninterrupted layer between wood and outer phloem','A circular outline by itself','A count of six discrete bundles','The tissue boundary is continuous in the illustrated woody section.','Look for the layer and its neighbors.')],
  i=>{
    const n=i+6,k=i%2;
    return work('A report covers '+n+' stem drawings, each with eight bundles. Their centers '+(k?'occupy several distinct radii':'follow a single radius around the section')+'. A separate woody section shows a continuous cambium.',
      architecture(i,!k),count('Discrete bundles in the first group?',8*n,'bundles','Only the first group lists discrete bundles.'),
      Q(i,'How should the continuous cambium enter that count?', 'Keep it separate from the discrete bundles.','Count it as one bundle.','Count it as eight because it is circular.','A continuous layer and separate bundles are different structures.','Check what the count represents.'));
  },
  i=>{
    const n=i+6,h=2+i%4;
    return work('Section A has '+n+' separate bundles at a common radius. B has '+(n+h)+' dispersed bundles. Both outer diameters are equal. A third drawing has a continuous cambium and an amber mark on its outer side in secondary conducting tissue.',
      count('Total discrete bundles in A and B?',2*n+h,'bundles','Combine the two declared counts.'),
      innerQ(i,false),
      Q(i,'Does equal outer diameter establish equal anatomy or age?', 'No, the layouts differ and dates are missing.','Yes, equal outlines imply identical interiors.','Yes, all stems widen at one rate.','The stated diameters do not fix the organization or elapsed time.','Distinguish size from history.'));
  },[[0,0],[1,1],[1,0],[1,2]]);

 // Leaf cross section. The illustrated leaf is one conventional terrestrial
 // example. A pore on its lower side is not a claim about every leaf.
 const leafNote='The fictional leaf has upper and lower epidermis, column-shaped palisade mesophyll above looser spongy mesophyll, and vascular tissue within veins. A lower-surface stoma links the interior air spaces to the exterior. Real leaves vary. ';
 function sectionLeaf(a,p,x=32,y=81,s=1){
   let g=rect(0,0,322,189,12,deep,D)+skin(0,0,7,46,23,false)+
     skin(0,165,2,40,24,false)+skin(149,165,4,43,24,false);
   g+=repeat(9,j=>{
     const u=6+j*35;
     return rect(u,27,30,58,11,a===1?'#795527':'#315f43',a===1?A:green,2)+
       repeat(3,k=>ellipse(u+8+12*(k%2),38+17*k,4,7,leafTone,deep,1));
   });
   for(const [cx,cy] of [[26,109],[67,126],[25,145],[113,105],[157,133],[193,107],[304,108],[287,145]]){
      g+=ellipse(cx,cy,18,12,a===2?'#726537':'#26514e',a===2?A:leafTone,2)+disk([cx-5,cy],4,green,K);
   }
   g+=group(242,123,bundle(0,0,p,a===3?0:a===4?1:-1,.91),1,180);
   g+=ellipse(95,176,12,9,green,leafTone)+ellipse(134,176,12,9,green,leafTone);
   if(a===0)g+=arrow(114,205,0,-67*p,T,5)+oval(114,176,37,13,A,3);
   return group(x,y,g,s);
 }
 const gasQ=i=>Q(i,'What can this pore connect when open?', 'Internal air spaces and outside air','Two sealed xylem conduits only','The root cap to soil directly','An open stoma connects leaf air spaces with the outside.','Identify the boundary on each side of the pore.');
 install(51,'Between two guard cells','Locate a stoma on a leaf surface and separate the pore from the guard cells around it.',
  'Find the gap in the leaf surface.|Two curved cells border that gap.|Switch from above to a side view.|Where does the opening lead?',
  ['Which two cells border a typical stoma?', 'Guard cells','Root hairs','Two complete veins','A pair of guard cells surrounds the pore.','Find the curved pair beside the opening.'],
  ['Does observing the shape of one pore give the total gas exchange of a leaf?', 'No, this is one anatomical view.','Yes, one pore fixes the entire flow.','Yes, a drawing measures every molecule.','A structural drawing gives no whole-leaf measurement.','Distinguish position from a rate.'],
  ctrl('frame','Illustrated pores','1','2','3'),ctrl('view','View','Surface','Side'),
  leafNote+'The two views refer to the same row of openings. An open pore lies between two guard cells. The side view shows the air space above each pore. The symbols carry no information about flow rates.',
  'Compare the pair of guard cells around a single opening in both views. Change the number of pores and compare the guard-cell count.',
  (a,b,p)=>{
    const n=a+1,g=repeat(n,j=>{
      const x=184+(j-(n-1)/2)*102;
      if(b)return rect(x-50,89,100,150,9,deep,moss)+ellipse(x,151,33,45,marine,D)+
        ellipse(x-24,224,15,12,green,T)+ellipse(x+24,224,15,12,green,T)+arrow(x,275,0,-107*p,T,3);
      return rect(x-49,91,98,168,12,deep,moss)+ellipse(x,171,9,35,K,B,1)+
        repeat(2,h=>group(x,171,path('M0 -48C-50 -48 -50 48 0 48Q8 40 -5 26Q-22 0 -5 -26Q8 -40 0 -48Z',T,2,moss)+
          repeat(3,k=>disk([-23,-21+21*k],4,green,K,1)),1,180*h))+disk([x,137+68*p],4,A,K);
    });
    return device(b?'Side view   ·   a route for gas':'Surface   ·   paired guard cells',g+info(489,[['Pores',n],['Guard cells',2*n]]),
      'Lower leaf surface',rows([['View',b?'Side':'Surface'],['Openings',n],['Guard cells',2*n],['Air space above each pore','Yes']]));
  },
  [cells('The picture shows three pores. Each has its own guard-cell pair. How many guard cells?',6,'Each opening has two bordering cells.','Count pairs.'),gasQ(1)],
  i=>{
    const n=i+4,k=2+i%3;
    return work('A leaf drawing shows '+n+' complete guard-cell pairs. A magnified panel repeats '+k+' of those pairs. Each pore has a separate pair.',
      cells('Distinct guard cells represented?',n*2,'Ignore repeated views and count two per original pair.','Use the complete drawing.'),gasQ(i));
  },
  i=>{
    const n=2*i+6,k=2+i%4;
    return work('A surface drawing shows '+2*n+' guard cells in complete pairs. A side panel repeats '+k+' of the corresponding pores with an internal space above them.',
      count('How many original pores are absent from the side panel?',n-k,'pores','Count the original pairs and remove the repeated subset.'),
      Q(i,'Which claim needs evidence beyond this panel?', 'The exact amount of gas exchanged per hour','The position of the repeated openings','The number of complete pairs','A picture has no time-resolved transfer data.','Check the units of the claim.'));
  },[[0,0],[1,0],[0,1],[2,1]]);

 const mesoNames=['Palisade','Spongy','Air gap'];
 const mesoQ=(i,k)=>pick(i,'Which feature is described?',mesoNames,k,'The palisade layer has close columns here. Spongy mesophyll contains more visible gaps. An air gap is a space between cells.','Distinguish internal cells from the spaces around them.');
 install(52,'A column and a gap','Compare the two mesophyll regions and identify spaces that allow gases to move among leaf cells.',
  'Tall cells line the upper interior.|Rounder neighbors leave gaps below.|Follow the spaces between those cells.|How might a gas reach them?',
  ['Which region has tightly arranged columns in this drawing?', 'Palisade mesophyll','The open pore','A stem node','These illustrated palisade cells form an upper row.','Inspect the shapes below the top epidermis.'],
  ['Are air spaces another type of leaf cell?', 'No, they are gaps between cells.','Yes, every outlined region is a cell.','Yes, they are special root hairs.','An intercellular space is outside cell interiors.','Check the outline of the neighboring cells.'],
  ctrl('focus','Feature',...mesoNames),ctrl('key','Caption','Position','Role'),
  leafNote+'Both mesophyll regions can contain chloroplasts. Air spaces are open regions between cells, especially visible in the spongy region. The drawing does not depict a universal number of cell layers.',
  'Compare the shape of the two cell groups. Locate an air gap and explain why the highlighted space is outside their interiors.',
  (a,b,p)=>{
    const g=sectionLeaf([1,2,0][a],p)+spot(...[[188,137],[99,207],[146,221]][a],p);
    return device('Inside one leaf',g+info(490,[['Selected',mesoNames[a]],['Caption',b?['Light use','Light use','Gas path'][a]:['Upper','Lower','Between'][a]]]),
      b?'Functions in this model':'Position in this drawing',rows([['Selected',mesoNames[a]],['Mode',b?'Role':'Position'],['Highlights cells?',yes(a<2)],['Location',['Upper mesophyll','Lower mesophyll','Between cells'][a]]]));
  },
  [Q(1,'Which illustrated region has larger gaps among its cells?', 'Spongy mesophyll','The solid wax coating','The midrib alone','The looser lower region has visible spaces.','Follow the outlines.'),
   Q(1,'Do both mesophyll types contain chloroplasts in this drawing?', 'Yes, both cell groups show them.','No, chloroplasts occur only in air.','No, neither contains living cells.','The green inclusions appear in both.','Look in the cells, not the gaps.')],
  i=>{
    const n=i+5,k=i%3;
    return work('In each of '+n+' fictional sections the highlighted item is '+['an upper group of tightly packed columns','a lower group of loosely arranged cells','an empty region between cell outlines'][k]+'. Each section also marks two other landmarks.',
      mesoQ(i,k),marks('Total highlighted and additional landmarks?',3*n,'Each drawing has one highlighted feature and two additional landmarks.','Count per section first.'));
  },
  i=>{
    const n=2*i+7,h=2+i%4,k=2+i%3;
    return work('An interior drawing marks '+n+' palisade cells, '+h+' spongy mesophyll cells and '+k+' intercellular air spaces. No other features are counted.',
      cells('Number of marked mesophyll cells?',n+h,'Only the first two groups are cells.','Exclude the gaps.'),
      Q(i,'What would adding air spaces to the cell count do?', 'Overstate the number of cells','Recover the missing epidermis','Give an exact photosynthetic rate','Spaces contain no additional cell centers in this key.','Read the classification of the third group.'));
  },[[0,0],[1,0],[2,0],[2,1]]);

 install(53,'A vein within the blade','Locate vascular tissues within leaf veins and distinguish water delivery from sugar transport.',
  'The midrib branches through the blade.|Focus on one vein in section.|Blue and violet pathways lie together.|How does this network join the stem?',
  ['Which conducting tissue brings water into the illustrated leaf?', 'Xylem','Pore alone','Palisade cells only','A leaf vein contains xylem linked to the stem.','Trace a water-carrying bundle.'],
  ['Which component can move sugars away from a source leaf?', 'Phloem','A pore between guard cells','The outer cuticle','Phloem connects sources and sinks.','Look for the second conducting tissue.'],
  ctrl('cargo','Cargo','Water','Sugars'),ctrl('view','Diagram','Leaf','Section'),
  leafNote+'The vein shown contains xylem on the upper side of the bundle and phloem below. A blue mark denotes xylem and violet phloem. Gold highlights the selected path. Sugar transport is considered for a source leaf.',
  'Locate the main vein on the blade and find the matching bundle in section. Compare the two highlighted pathways.',
  (a,b,p)=>{
    const g=b?sectionLeaf(a?4:3,p):leaf(89,169,2.56,0,1,false,5)+seg([50,169+(a?4:-4)],[50+266*p,169+(a?4:-4)],A,4);
    return device('Leaf vascular network',g+info(489,[['Tissue',a?'Phloem':'Xylem'],['View',b?'Section':'Blade']]),
      a?'Sugars from a source leaf':'Water supplied to the leaf',rows([['View',b?'Section':'Blade'],['Tissue',a?'Phloem':'Xylem'],['Cargo',a?'Sugars':'Water'],['Bundle position',a?'Lower':'Upper']]));
  },
  [Q(1,'What are veins in this model?', 'Vascular bundles in the leaf','A row of separate stomata','Only surface wax','A vein carries the conducting tissues.','Locate the cross section of the network.'),
   Q(1,'Which route connects the water supply to a leaf vein?', 'Stem xylem through the leaf stalk','Air directly through the coating','The pore as a separate root','The xylem pathway is continuous across these organs.','Trace the stalk to the stem.')],
  i=>{
    const n=i+4,x=i%2===0;
    return work('There are '+n+' leaf-vein sections. Each marks one water and one sugar pathway. The caption follows '+(x?'water supplied to leaf tissue':'sugars exported by a source leaf')+'.',
      channelQ(i,x),marks('Total marked pathways?',2*n,'Two pathways are marked per section.','Include both conducting labels.'));
  },
  i=>{
    const n=i+6,k=i%4+1;
    return work('The complete atlas has '+n+' bundles with one water label and one sugar label each. A cropped copy loses '+k+' of the sugar labels. Every water label remains visible.',
      marks('Total visible transport labels?',2*n-k,'Subtract only the lost sugar labels from twice the bundle count.','Each original bundle had both labels.'),
      Q(i,'Can the crop show whether those bundles stopped transporting sugars?', 'No, a missing label gives no activity measurement.','Yes, deleting a label stops transport.','Yes, water labels determine the sugar rate.','A record of annotation is not a measurement of activity.','Read the reason for missing information.'));
  },[[0,0],[0,1],[1,1],[1,0]]);

 const meeting=['Stoma','Mesophyll','Leaf vein'];
 const meetingQ=(i,k)=>pick(i,'Which leaf landmark matches the evidence?',meeting,k,'A stoma connects air paths. Mesophyll includes photosynthetic cells. A vein contains the vascular pathways.','Identify the role of the landmark.');
 const descriptions=['a pore between a pair of guard cells','photosynthetic cells inside the blade','a bundle containing the water pathway'];
 function linkedLeaf(a,b,p){
   const whole=b===0?group(4,38,plant(p,3,3,'Leaf'),.79):group(4,38,plant(p,3,3,'Stem'),.79);
   const point=[[458,221],[478,125],[559,168]][a];
   const g=whole+disk([191,158],18,'none',A,3)+seg([208,151],[364,77],B,2,'5 5')+
     seg([209,165],[364,244],B,2,'5 5')+sectionLeaf([0,1,3][a],p,368,82,.79)+spot(...point,p)+
     label(148,289,'Whole plant',B,22)+label(492,289,'Leaf section',B,22);
   return g;
 }
 install(54,'From the whole plant to a pore','Connect a leaf cross section to the whole plant and distinguish gas access from the water supply.',
  'A circle marks one leaf on the plant.|The same blade appears in section.|Trace the pore and the vein separately.|Where do their paths approach living cells?',
  ['Which structure connects outside air with internal leaf spaces?', 'An open stoma','A sealed vein alone','A root cap','An open pore allows gas exchange.','Find the opening in the surface.'],
  ['Which structure connects a root water pathway to the leaf interior?', 'Xylem in a vein','An intercellular air gap alone','A surface wax layer','The vascular system connects root, stem and leaf.','Follow the conducting pathway.'],
  ctrl('mark','Section landmark',...meeting),ctrl('anchor','Whole-plant highlight','Selected leaf region','Supporting stem'),
  leafNote+'The circle on the plant and the larger diagram refer to the same blade. Highlight the stem to follow water delivery into the vein. Gas can enter an open pore and reach internal air spaces. The drawing shows spatial relationships only.',
  'Compare the pore and the vascular bundle in the enlarged blade. Reconnect the bundle to the stem, then locate photosynthetic tissue near both routes.',
  (a,b,p)=>device('One leaf at two scales',linkedLeaf(a,b,p),meeting[a]+'    ·    '+(b?'Stem connection':'Leaf context'),
    rows([['Plant context',b?'Stem':'Selected blade'],['Section landmark',meeting[a]],['Evidence',descriptions[a]],['Relationship',['Air access','Gas and water use','Water delivery'][a]]])),
  [Q(1,'Which pathway can carry carbon dioxide from outside to intercellular air spaces?', 'Through an open stoma','Through the root cap only','Inside a closed sugar conduit only','The pore links air on both sides of the epidermis.','Locate the opening.'),
   Q(1,'What carries water along the stem into the marked leaf?', 'Xylem','An outer air gap alone','The cuticle','Water enters the vein through the vascular pathway.','Match the conducting tissue to its cargo.')],
  i=>{
    const n=i+5,k=i%3;
    return work('An illustrated album contains '+n+' enlarged leaf sections and one matching whole-plant drawing per section. Each pin shows '+descriptions[k]+'.',
      meetingQ(i,k),count('Total views, counting sections and whole plants?',2*n,'views','Each pair represents one selected leaf at two scales.'),
      Q(i,'Do two views of one blade represent two different leaves?', 'No, both views refer to the same leaf.','Yes, a zoom creates another leaf.','Yes, a section is a second plant.','The drawing and enlargement share one subject.','Read the view correspondence.'));
  },
  i=>{
    const n=i+4,h=i%4+1;
    return work('Across '+n+' section drawings each shows one vein and two guard-cell pairs. A crop removes '+h+' complete '+(h===1?'pair':'pairs')+' from view but leaves every vein visible.',
      count('How many pores still have a visible guard-cell pair?',2*n-h,'pores','Each complete pair corresponds to one illustrated pore.'),
      marks('Visible vein labels with one per vein?',n,'The crop leaves every vein visible.','Use the number of sections.'),
      Q(i,'What can explain the appearance of fewer gas-access landmarks without fewer veins?', 'The crop affects the two structures differently.','A vein must become a pore.','The stem stops supporting leaves.','An altered view can change one visible group while preserving another.','Check the omitted region.'));
  },[[0,0],[2,0],[2,1],[1,0]]);

 const forming=['Shoot tip','Root tip','Stem sides'];
 const axes=['Length','Length','Girth'];
 const axisQ=(i,k)=>pick(i,'Which region best matches the labeled meristem?',forming,k,'A shoot or root apex has an apical meristem. The lateral meristem in this stem section is vascular cambium.','Distinguish a tip from the sides of the stem.');
 install(61,'Two directions of growth','Relate the locations of apical and lateral meristems to the dimensions they can change.',
  'The illustration has several developing regions.|Follow the marker below the surface.|Compare the tips with the stem sides.|Which dimension could change there?',
  ['Where would you expect an apical meristem?', 'At a shoot tip or near a root tip','Only in an old leaf vein','In a detached coating','The term apical refers to a tip.','Look for the end of an axis.'],
  ['Which process can add wood to a woody stem?', 'Division in its vascular cambium','A pore opening at the leaf surface','Detachment of a root cap alone','This lateral meristem adds secondary xylem and phloem.','Separate radial growth from lengthening.'],
  ctrl('site','Meristem region',...forming),ctrl('overlay','Overlay','Landmark','Growth axis'),
  fig+'Meristems are regions where cells divide. Here shoot and root apical meristems contribute to lengthening. A root cap protects the root apex. Vascular cambium is a lateral meristem involved in thickening. The arrows are directions, not measured rates.',
  'Find both apical regions. Compare the root direction with the two outward arrows around the stem.',
  (a,b,p)=>{
    const y=[107,272,160][a],c=a===2?V:T;
    let g=plant(p,3,2,a===1?'Root':'Stem')+spot(178,y,p);
    if(b)g+=a===2?arrow(163,158,-57*p,0,c)+arrow(194,158,57*p,0,c):arrow(211,y,0,(a===1?22:-40)*p,c);
    return device('Meristems in a woody seedling',g+info(490,[['Region',forming[a]],['Feature',b?axes[a]:a===2?'Lateral':'Apical']]),
      b?'Direction of growth':'Meristem positions',rows([['Region',forming[a]],['Type',a===2?'Lateral':'Apical'],['Dimension',axes[a]],['Visible arrows',b?(a===2?2:1):0]]));
  },
  [{...axisQ(1,2),ask:'Which region of the model holds the lateral meristem?'},Q(1,'Which pair of meristems contributes to lengthening?', 'Shoot and root apical meristems','Root cap and cuticle','Xylem vessels and stomata','Both apical regions contain dividing cells.','Consider the two tips.')],
  i=>{
    const n=i+3,k=i%3;
    return work('Each of '+n+' illustrated plants marks both apical meristems and one lateral meristem. A separate callout repeats the one '+['above the newest leaves','just behind the protective root cap','along the sides of the stem'][k]+'.',
      axisQ(i,k),marks('Distinct apical marks in the original illustrations?',2*n,'There are two tips per plant. The callouts are copies.','Count the original apices.'));
  },
  i=>{
    const n=2*i+6,h=i%4+2;
    return work('The archive has '+n+' drawings of a woody seedling, each with a shoot tip, a root tip and a cambium label. In '+h+' drawings the root tip falls outside the frame. The other labels remain.',
      marks('How many apical regions are visible?',2*n-h,'Count all shoot tips and the root tips still in frame.','Lateral meristems do not count as apical ones.'),
      Q(i,'What can be inferred from the visible cambium labels?', 'They identify a region associated with thickening.','They measure the rate of root elongation.','They show the exact age of the plant.','A labeled position does not measure a rate or age.','Which dimension is associated with vascular cambium?'));
  },[[0,0],[1,0],[1,1],[2,1]]);

 // Each illustrated band is a dated interval. The pith has its own fixed radius.
 function bands(x,y,widths,step,p,index,scale=1){
   const radii=[11];
   for(const v of widths)radii.push(radii.at(-1)+v*step);
   const r=radii.at(-1);
   let g=disk([0,0],r+8,bark,wood,3)+disk([0,0],r+3,moss,green,1);
   for(let j=widths.length-1;j>=0;j--){
     g+=disk([0,0],radii[j+1],j===index?'#efc568':j%2?'#9a603a':'#b47741','#753a28',2);
     g+=disk([0,0],radii[j+1]-3,'none',j===index?W:'#e5a97a',1);
   }
   g+=repeat(11,k=>{
     const theta=k*Math.PI*2/11+.4;
     return seg([8*Math.cos(theta),8*Math.sin(theta)],[r*Math.cos(theta),r*Math.sin(theta)],'#7a482e',1.4);
   })+disk([0,0],11,'#754026',wood,2);
   const u=index<0?0:index,v=index<0?r:radii[u+1],d=radii[u];
   return group(x,y,g+beam(d,0,v-d,p,T),scale);
 }
 const dated='This archive labels consecutive intervals of secondary xylem. The inner bands are older. The widths are radial increments in drawing units, measured along the marked radius. The central pith and bark are excluded. No age in years is assigned. ';
 const radialQ=i=>Q(i,'What does the width of one labeled band measure here?', 'Radial wood added over its interval','The height of the shoot','The age of every root','Wood is laid down outside older wood in this cross section.','Follow the radius of the stem.');
 install(62,'Wood around the center','Read the sequence of secondary xylem in an illustrated section and distinguish radial addition from a change in diameter.',
  'The wood surrounds a central core.|Some bands occupy more space.|Follow the marker toward the outside.|What do the two boundaries enclose?',
  ['Which wood band lies nearest the vascular cambium here?', 'The most recently formed band','The first band around the central core','A band of cuticle','New wood is added just inside the cambium.','Find the outside of the existing wood.'],
  ['Do real ring counts always equal a whole tree’s age in years?', 'No, bands can be extra or missing.','Yes, every ring always records one year.','Yes, every section includes the entire life.','Annual increments are useful in some trees. Missing or extra rings and the section position matter.','Consider whether every visible boundary has an independent date.'],
  panel,ctrl('band','Interval','First','Second','Third'),
  dated+'For this symmetric model only, a radial increase corresponds to twice that increase in wood diameter. Real increments can differ around a stem. A visible band need not represent one year.',
  'Compare the first and last wood added in each section. Match the marked radial interval to the total across the three bands.',
  (a,b,p)=>{
    const ns=[[2,3,4],[4,3,2],[2,5,2]][a],n=ns[b];
    return device('Section '+abc(a)+'   ·   dated bands',bands(178,178,ns,10,p,b)+info(493,[['Interval',b+1],['Width',n]]),
      'Center to edge    '+ns.join('   ·   '),rows([['Section',abc(a)],['Widths from center',ns.join(', ')],['Interval',b+1],['Selected width',n],['Total radial addition',sum(ns)],['Diameter increase',2*sum(ns)]]));
  },
  [units('A circular wood disk gains 3 units of radius equally on every side. How much does its diameter increase?',6,'The diameter spans two radii.'),radialQ(1)],
  i=>{
    const h=i%4+2,k=i+5;
    return work('An atlas lists three dated wood widths from center to outside, '+textValues([h,3,k])+' drawing units. A marker falls on the band nearest the cambium.',
      units('Width of the marked band?',k,'The newest band is last in this center-outward list.'),radialQ(i));
  },
  i=>{
    const n=2*i+4,k=i%4+1;
    return work('A cross section starts at wood radius '+n+' and ends at radius '+(n+3+k)+' drawing units. The increase is identical on opposite sides. Two distinct band boundaries appear inside the newly added wood.',
      units('How much did the wood diameter increase?',2*(3+k),'Subtract the radii and double the result for two sides.'),
      units('What was the final diameter?',2*(n+k+3),'The final radius is half the final diameter.'),
      Q(i,'Do the internal boundaries establish elapsed calendar years?', 'No, the dates are missing.','Yes, each boundary proves a separate year.','Yes, radius equals age.','Visible boundaries can be extra or absent in a particular year.','Look for independent dates.'));
  });

 const ageQ=i=>Q(i,'Can node count alone establish exact age in these drawings?', 'No, the same age can have different counts.','Yes, each node proves one year.','Yes, every stem makes nodes at a fixed pace.','The archive contains different forms at the same dated stage.','Find plants with matching dates.');
 install(63,'Same date, different stems','Compare differences within a dated group with changes between groups and distinguish developmental stage from exact age.',
  'The archive shows three related plants.|Their newest leaves are marked.|Now compare the next dated group.|Do matching dates guarantee identical forms?',
  ['Can stems of the same age have different numbers of nodes?', 'Yes, development can vary.','No, age fixes every visible detail.','No, every node marks a calendar year.','Node count is a feature of development and can vary among individuals.','Look within an age group.'],
  ['What record would directly tell us these plants have matching ages?', 'Their dated ages in the archive','Their matching illustration colors','The number of hairs on one root','The archive supplies age independently of plant features.','Separate the recorded age from the feature being compared.'],
  ctrl('cohort','Recorded age group','Earlier','Later'),ctrl('view','Comparison','All stems','Fewest nodes','Most nodes'),
  fig+'The two groups contain different individuals. Within a group, the plants have equal recorded ages. Each leaf attachment is one node in this atlas. A difference between groups is not a record of any one plant’s change.',
  'Compare the extremes within one group. Compare the later group and identify a count that appears at both ages.',
  (a,b,p)=>{
    const ns=[2+a,3+a,4+a];
    const g=repeat(3,j=>{
      const x=45+j*111,k=ns[j],active=!b||j===(b===1?0:2),c=active?T:D;
      return seg([x+24,244],[x+24,235-31*k],c,5)+repeat(k,h=>{
        const y=230-h*31,s=h%2?-1:1;
        return leaf(x+24+7*s,y-2,.43,-16+Math.sin(p*4+h)*3,s,active&&h===k-1,2)+disk([x+24,y],5,c,K);
      })+label(x+24,282,k,active?T:B,24);
    });
    return device((a?'Later':'Earlier')+' age group',g+info(489,[['View',b?b===1?'Fewest':'Most':'All'],['Nodes',b?ns[b===1?0:2]:ns.join(' · ')]]),
      'Leaf attachments mark nodes',rows([['Age group',a?'Later':'Earlier'],['Counts in order',ns.join(', ')],['Highlighted',b?ns[b===1?0:2]:'All'],['Range',2]]));
  },
  [count('Three equal-age stems have 2, 3 and 4 nodes. What is the range, largest minus smallest?',2,'nodes','Subtract the smallest count from the largest.'),ageQ(1)],
  i=>{
    const n=i+3,k=i%4+1;
    return work('Three equal-age stems have node counts of '+textValues([n,n+k,n+k+1])+'. Two older stems have '+(n+k+1)+' and '+(n+k+2)+' nodes.',
      count('Which count appears at both ages?',n+k+1,'nodes','Match the largest younger count with the older records.'),ageQ(i));
  },
  i=>{
    const n=2*i+6,k=1+i%3;
    return work('The first dated group has node counts '+textValues([n-k,n,n+k])+'. A later group of different individuals has counts '+textValues([n,n+2,n+4])+'. All dates refer to ages in the atlas.',
      count('Range of node counts in the first group?',2*k,'nodes','Subtract the smallest from the largest.'),
      count('Median node count in the later group?',n+2,'nodes','Use the middle ordered value.'),
      Q(i,'What can a difference between the medians show?', 'A difference between the two groups','The change in every individual stem','The exact cause of an extra node','The groups do not track the same individuals.','Check the identity of the plants in each group.'));
  },[[0,0],[0,1],[1,1],[1,2]]);

 const causeQ=i=>Q(i,'Which claim needs independent evidence?', 'The width difference was caused by a dry spell.','A has different first and last widths.','A has three successive periods in its record.','A width difference has more than one possible explanation. The archive contains no weather measurements.','Identify the claim about a cause.');
 install(64,'The two wood archives','Reconstruct the order of wood additions, compare the histories they imply and reject an unsupported cause.',
  'Two stem sections share a scale.|Follow their bands from the center.|Compare one dated interval across sections.|What story can the wood support?',
  ['Could equal final radii conceal different histories?', 'Yes, different sequences can have equal totals.','No, width order is fixed by the sum.','No, every stem grows at a constant pace.','One total can come from multiple sequences of increments.','Consider two lists in reverse order.'],
  ['Does a narrow band prove a particular weather event?', 'No, the cause requires separate evidence.','Yes, weather is the only influence.','Yes, every narrow band proves drought.','A ring width is a record of a radial increment, with several possible influences.','Check whether weather itself was recorded.'],
  ctrl('pair','Archive pair','A and B','A and C','B and C'),ctrl('interval','Highlighted period','Earliest','Latest','All'),
  dated+'The sections share a scale and start with equal core radii. Each record covers the same three intervals. This archive contains no weather observations or shoot heights.',
  'Compare the same interval in two records. Read both histories in order and decide whether their totals alone reveal the earlier widths.',
  (a,b,p)=>{
    const db=[[2,3,5],[5,3,2],[3,2,4]],k=[0,0,1][a],m=[1,2,2][a],j=[0,2,-1][b];
    const g=[k,m].map((id,index)=>{
      const x=166+307*index,r=db[id];
      return bands(x,166,r,8,p,j)+label(x,291,abc(id)+'    '+r.join(' · '),W,23);
    }).join('');
    return device('Wood history   ·   same scale',g,['First interval','Last interval','All intervals'][b],rows([
      ['Pair',abc(k)+' and '+abc(m)],['Intervals shown',j<0?'All':j+1],
      ['Selected widths',[k,m].map(t=>j<0?sum(db[t]):db[t][j]).join(' and ')],['Total additions',sum(db[k])+' and '+sum(db[m])]]));
  },
  [Q(1,'A added 2, 3, 5 radial units in order. B added 5, 3, 2. Which gained more in the last interval?', 'A','B','Neither','Read the last entry in each ordered record.','The outermost band is newest.'),causeQ(1)],
  i=>{
    const n=2*i+5,k=i%3+1,h=n+k;
    return work('Two stems started with identical cores. Their wood widths, oldest to newest in drawing units, are A ('+textValues([n,2,h])+') and B ('+textValues([h,2,n])+'). Each list covers the same three periods.',
      units('How much radial wood did A add across the three periods?',n+h+2,'Add the widths in the first record.'),
      Q(i,'Which interpretation agrees with both records?', 'Equal totals with different histories','Equal totals with identical sequences','Only B formed wood in the first period','The first and last widths exchange positions. Each record totals the same amount.','Compare each interval as well as the sum.'),causeQ(i));
  },
  i=>{
    const n=i+6,h=1+i%3,flip=i%2,lo=n-h,hi=n+h;
    return work('Two records end together. From oldest to newest, A shows '+textValues([n,3,flip?hi:lo])+', while B shows '+textValues([n,3,flip?lo:hi])+' drawing units of radial addition. A separate label says both now have the same wood radius.',
      units('Total addition in A across the three periods?',n+3+(flip?hi:lo),'Sum the ordered radial additions for A.'),
      units('Absolute difference between their latest increments?',2*h,'Compare the last entries in the two records.'),
      Q(i,'Which stem must have begun with a smaller radius?',flip?'A':'B',flip?'B':'A','Their starting radii had to match.','With equal final radii the record with the greater total addition began smaller.','Subtract each total from the same final radius.'),
      Q(i,'Which conclusion about primary growth is defensible?', 'Shoot elongation is unmeasured.','Faster radial addition proves faster shoot elongation.','Matching final radii prove matching node counts.','The sections show secondary growth. They contain no length or node observations.','Find evidence from the shoot apex.'));
  },[[0,0],[0,1],[1,1],[0,2]]);
})(typeof window==='undefined'?globalThis:window);
