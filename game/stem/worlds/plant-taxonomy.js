/* Plant Taxonomy • Fictional illustrated flora for the Starfall Isles. Each mission is a deterministic
   transform of its indexed controls and playback clock. No remote data. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const round=x=>Number.isSafeInteger(x)&&x>=0?x%192:0;
 const fix=n=>String(+n.toFixed(4)).replace('-','−');
 const ctl=(id,label,values,type='select')=>({id,label,options:values.map(String),initial:0,type});
 const probe=(label,a,b)=>({label,values:{a,b}});
 const specimen=(scene,...questions)=>({scene,questions});
 const number=(ask,number,unit,why,clue,numericTolerance=1e-6)=>({ask,number,unit,why,clue,numericTolerance});
 function pick(seed,ask,key,b,c,why,clue){
   const answer=(seed+ask.length)%3,options=seed%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const result=(model,rows,note,task)=>({model,rows:rows.map(([a,b])=>[a,String(b)]),note,task,ready:true});
 const Cyan='#8ce4c8',Gold='#ffca7c',White='#eef9ff',Gray='#91acc9',Rose='#ffa095';
 const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
 const rect=(x,y,width,height,fill,rx=7,stroke='none',sw=2)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const line=(x,y,u,v,color=Gray,sw=4,dash='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
 const dot=(x,y,r,color=Cyan,rim='none',sw=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${rim}" stroke-width="${sw}"/>`;
 const poly=(pts,fill,stroke='none',sw=2)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
 const curve=(pts,col=Cyan,width=6,dash='')=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
 const txt=(x,y,value,color=White,size=34)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}">${esc(value)}</text>`;
 const many=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
 const diamond=(x,y,s,col)=>poly([[x,y-s],[x+s,y],[x,y+s],[x-s,y]],col,'#142138',2);
 const beacon=(x,y,c=Cyan)=>dot(x,y,19,'none',c,2)+dot(x,y,10,c,'#061628',3)+dot(x-2,y-3,3,'white');
 const panel=(x,y,w,h)=>rect(x,y+5,w,h,'#041021',21)+rect(x,y,w,h,'#0c2037',21,'#38546f',3);
 function frame(key,title,bottom,body,f){
   const id='flor'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="650" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#33574d"/><stop offset=".62" stop-color="#163135"/><stop offset="1" stop-color="#050914"/></radialGradient>
     <linearGradient id="${id}m" x2="0" y2="1"><stop stop-color="#bdced7"/><stop offset=".18" stop-color="#688796"/><stop offset=".55" stop-color="#29415b"/><stop offset="1" stop-color="#0b1729"/></linearGradient></defs>
     ${rect(0,0,800,450,'url(#'+id+'n)',0)}
     ${many(46,i=>dot((i*137+17)%800,65+(i*i*31+17*i)%300,i%5===0?1.8:.9,'#d0eaff73'))}
     ${many(9,i=>line(400+(i-4)*54,300,400+(i-4)*136,405,'#91ba9640',2))}
     ${line(0,359,800,359,'#60789939',2)}
     ${body.replaceAll('@metal','url(#'+id+'m)')}
     ${rect(0,0,800,63,'#031125db',0)}${txt(400,43,title,White,36)}
     ${rect(0,385,800,65,'#041022ea',0)}${txt(400,429,bottom,Gold,34)}
   </svg>`;
 }

 const seq=(n,fn)=>Array.from({length:n},(_,j)=>fn(j));

 const opts=(seed,ask,list,why,clue)=>pick(seed,ask,...list.split('|'),why,clue);
 function lesson(tag,m){
   const id='U05-P03-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
   const {film,paint,observe,transfer,advanced,controls,...lesson}=m;
   const channels=controls.map(([label,values],j)=>ctl(j?'b':'a',label,values,values.length>3?'range':'select'));
   const experiment=values=>observe(...channels.map(c=>{
     const n=values?.[c.id];
     return Number.isInteger(n)&&n>=0&&n<c.options.length?n:0;
   }));
   const draw=({time=0,mode='intro',values={},data,motion=true}={})=>{
     const intro=mode==='intro',t=Math.max(0,Math.min(16,+time||0));
     const beat=intro?Math.min(3,Math.floor(t/4)):3;
     const f=intro&&motion?(t-beat*4)/4:.75;
     const state={beat,intro,f,glide:.5-.5*Math.cos(Math.PI*f)};
     const [a,b]=film[beat];
     const d=intro?experiment({a,b}):data?.model?data:experiment(values);
     const [title,footer,body]=paint(d.model,state);
     return frame(tag,title,footer,body,state);
   };
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Plant Taxonomy',experiment,draw,
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i))};
 }

 function arrow(x,y,u,v,col=Cyan,width=5){
   const length=Math.hypot(u-x,v-y);
   if(length<1)return dot(x,y,4,col);
   const a=(u-x)/length,b=(v-y)/length,h=Math.min(14,.38*length);
   return line(x,y,u-a*h*.6,v-b*h*.6,col,width)+poly([[u,v],[u-h*a+.55*h*b,v-h*b-.55*h*a],[u-h*a-.55*h*b,v-h*b+.55*h*a]],col);
 }




 const Violet='#bfacff',Deep='#071a2b';
 const scan=(x,y,w,s,c=Cyan)=>line(x,y,x+w,y,Gray,3)+beacon(x+s.glide*w,y,c);
 const shade=(x,y,r,c=Cyan)=>dot(x,y,r,Deep,c,3)+dot(x-1,y-1,.9*r,c+'8c')+dot(x-.14*r,y-.17*r,.7*r,c+'9a')+dot(x-.37*r,y-.47*r,.26*r,White+'b8');
 const tag=(x,y,value,c=Cyan)=>txt(x,y,value,c,30);
 const intro=(s,t,u)=>s.intro?t:u;
 const times=(count,one,many)=>count+' '+(count===1?one:many);
 const run=(tag,m)=>lesson(String(tag),{...m,lines:speech[tag].split('|'),guide:[m.guide],trials:m.trials.map(([a,b,label])=>probe(label,a,b))});
 const state=(a,b,rows,note,task,details={})=>result({a,b,...details},rows,note,task);

 function classify(i,ask,choices,k,why,hint){
   const parts=choices.split('|');
   return pick(i,ask,parts[k],...parts.filter((_,j)=>j!==k),why,hint);
 }
 const lessons=(id,m,caseStudy)=>run(id,{...m,transfer:i=>caseStudy(i,false),advanced:i=>caseStudy(i,true)});


 const Moss='#bcdf92',Sage='#b8e9a3',Leaf='#397969',Slate='#34576c',Ivory='#ebdfb2';
 const board=(x,y,w,h)=>rect(x+4,y+6,w,h,'#041820',17)+rect(x,y,w,h,'#103138',15,'#739886',3)+
    [[x+13,y+13],[x+w-13,y+h-13]].map(p=>dot(...p,4,Gold)).join('');
 const labels=['Ember','Moss','Halo','Tide'];
 const options=(i,ask,list,right,why,hint)=>{
   const other=list.filter(x=>x!==right);
   return pick(i,ask,right,other[i%other.length],other[(i+1)%other.length],why,hint);
 };
 function leaf(x,y,L,angle,edge=0,vein=0,c=Sage){
   const W=t=>.26*L*Math.sin(Math.PI*t)**.82;
   const side=(j,k)=>{const t=j/48;
     const f=edge===1?(j%4===0?1.09:j%4===1?.83:.95):edge===2?.76+.29*Math.cos(8*Math.PI*t):1;
     return [k*W(t)*f,-L*t];
   };
   const veins=[-1,1].map(k=>vein?
     many(3,j=>curve(seq(21,i=>{const t=.03+.047*i;return [k*W(t)*(.23+.21*j),-t*L];}),'#d0f7bbad',L*.009)):
     many(5,j=>{const t=.16+j*.135,r=W(t+.103)*k*(edge===2?.48:.73);
       return line(0,-t*L,r,-L*(t+.103),'#d0f7bbac',L*.011)+
         line(r*.57,-L*(t+.06),r*.56,-L*(t+.185),'#d0f7bb84',L*.006);
     })).join('');
   return '<g transform="translate('+x+' '+y+') rotate('+angle+')">'+
     poly([...seq(49,j=>side(j,-1)),...seq(49,j=>side(48-j,1))],edge===2?'#3f7868':Leaf,c,Math.max(1,L*.011))+
     poly(seq(49,j=>side(j,1)),'#19494483')+(vein===2?'':veins+line(0,0,0,-L,Ivory,Math.max(1.2,L*.014)))+'</g>';
 }
 function sprig(x,y,arr,edge,vein,s,dots=false){
   const nodes=[y-46,y-115,y-184],r=1.6*Math.sin(2*Math.PI*s.f);
   return line(x,y,x,y-216,'#a6b886',8)+leaf(x,y-210,49,r,edge,vein)+
     nodes.map((h,j)=>{
       const angles=arr===0?[j%2?-66:66]:arr===1?[-66,66]:[-72,72,j%2?27:-27];
       return angles.map(t=>leaf(x,h,Math.abs(t)<40?58:97,t+r,edge,vein)).join('')+(dots?dot(x,h,8,Gold,Deep,2):'');
     }).join('');
 }
 function sample(x,y,k,s){
   return board(x-120,y-129,240,265)+sprig(x,y+127,k>>1,k%2,0,s,true);
 }
 const icon=(x,y,on,c=Cyan)=>on?diamond(x,y,14,c):dot(x,y,12,Deep,Gray,4);
 const ribbon=(x,y,w,label,c=Cyan)=>rect(x-w/2,y-31,w,55,Deep,11,c,2)+tag(x,y+8,label,c);
 const record=(x,y,slug,code,c)=>board(x-125,y-46,250,92)+tag(x,y-8,slug,c)+txt(x,y+30,code,White,29);
 const claim=(i,q,list,k,why,hint)=>classify(i,q,list,k,why,hint);
 const unique=(i,n,a,b)=>number(i,n,a,b,'Use each recorded character once.');
 const nCount=(i,q,v,unit,why,hint)=>number(q,v,unit,why,hint);

 const speech={
   11:'Follow the stem from the base.|The gold points mark the nodes.|Count leaves attached at one point.|Which arrangement repeats up the stem?',
   12:'Trace the border of this leaf.|Some edges have many tiny teeth.|Other cuts reach deeper into the blade.|Which edge appears in the second drawing?',
   13:'A bright vein follows the blade.|Smaller veins cross toward the sides.|Compare that network with parallel tracks.|What feature should the observer record?',
   14:'Two specimens share a similar outline.|Look at their nodes and margins.|Follow the veins inside each blade.|Can another observer repeat your description?',
   21:'A tiny plant fills the drawing.|Height alone tells us little.|Open the archive of transport characters.|What does a missing record mean?',
   22:'A branching silhouette fills the frame.|The archive marks specialized conducting tissues.|Look for separate evidence about seeds.|Which broad group fits both observations?',
   23:'Two groups share the seed character.|One drawing shows exposed seeds.|The other encloses seeds inside fruit.|Which character separates these two groups?',
   24:'Three island records have different histories.|Each record uses the same characters.|Compare transport tissue and seed evidence.|Which group fits each complete record?',
   31:'One record belongs inside several groups.|A species sits within a genus.|A family can hold several genera.|Which labels describe the same rank?',
   32:'This species label has two parts.|The first gives its genus.|Two species can share that first word.|What does the second word add?',
   33:'A label points to an archive record.|A second drawing carries similar markings.|A reference anchors the use of a name.|Must it represent every possible form?',
   34:'Two old labels sit beside a drawing.|The words differ across editions.|Follow the stable reference on each label.|Are both pointing to one record?',
   41:'A key begins with two alternatives.|Follow one path from this junction.|The next choice concerns the leaf edge.|Which label waits at the end?',
   42:'An observer can see the veins.|The edge lies behind the frame.|A blank entry can mean unknown.|Can we record absence from that view?',
   43:'The leaf tip is missing here.|Several records share the visible features.|Reveal one character at a time.|When does the match become unique?',
   44:'Three archive cards describe possible matches.|A damaged margin hides one distinction.|Check what the remaining observations exclude.|Is there enough evidence for one name?',
   51:'These outlines look different at first.|Follow the marked structure through both drawings.|Older records connect their positions.|Which evidence supports a shared origin?',
   52:'The same narrow outline appears twice.|Nearby relatives have broader blades.|Trace the shape back through the tree.|Could similar conditions favor independent origins?',
   53:'Start at a single branch point.|Trace every path toward its tips.|One proposed group drops a descendant.|Does the proposed group form a clade?',
   54:'The archive supplies an independent family tree.|A new character appears in two records.|Compare a single origin with separate changes.|Which placement requires fewer events?',
   61:'Two names lead to one accepted entry.|The older labels remain in the archive.|Another edition draws a different boundary.|Which names belong together in this account?',
   62:'Two editors read the same record set.|One recognizes a broad group.|The other separates two smaller groups.|Which observations changed during the revision?',
   63:'One old record lacks a visible edge.|A possible match seems close.|Compare the evidence with every candidate.|Which uncertainty belongs in the catalog?',
   64:'A new account revises the island flora.|Some names now point elsewhere.|Check each original record before counting.|Which links can the evidence support?'
 };

 // Observation language. The cards describe fictional silhouettes.
 const positions=['Alternate','Opposite','Whorled'],edges=['Entire','Toothed','Lobed'],veins=['Net','Parallel'];
 const arrangement=(i,k)=>claim(i,'Which arrangement fits?',positions.join('|'),k,
   'Here alternate means one simple leaf per node, opposite means two across from each other, and the whorl has three.','Check where each leaf starts.');
 lessons(11,{
   title:'At the same node',goal:'Describe leaf arrangement by attachment at nodes on an illustrated stem.',
   prediction:opts(0,'At each marked node two simple leaves face each other. Which arrangement fits?','Opposite.|Alternate.|One leaf per node.','Opposite leaves attach as a pair at the same node.','Check shared attachment points.'),
   reason:opts(2,'Why mark the nodes?','Overlapping blades may attach at different heights.|A blade tip is always a node.|Leaf color determines the node.','Attachment position is the relevant observation.','Follow the base of a blade.'),
   controls:[['Arrangement',positions],['Nodes',['Unmarked','Gold dots']]],
   trials:[[0,1,'Read the marked alternate stem.'],[1,1,'Compare opposite leaves.'],[2,1,'Inspect a whorl of three.']],
   film:[[0,0],[0,1],[1,1],[2,1]],
   observe:(a,b)=>state(a,b,[['Gold nodes',b?3:0],['Leaves per selected node',a+1],['At three nodes',3*(a+1)]],
     'Use the three lateral nodes only. The small terminal bud is outside the count. In this atlas, alternate leaves attach singly, opposite leaves attach in pairs and a whorl has three or more. All illustrated leaves are simple.','Follow attachments rather than overlapping outlines.'),
   paint:({a,b},s)=>['Three lateral nodes',intro(s,'Trace the attachment',positions[a]),
     board(229,84,342,285)+sprig(400,357,a,0,0,s,b)+many(3,j=>line(129,311-69*j,224,311-69*j,Gold,4,'5 9'))],
   guide:number('Four opposite nodes each carry two leaves. Count lateral leaves.',8,'leaves','There are two blades at each of four nodes.','Exclude the terminal bud.')
 },(i,rev)=>{
   const n=i+4,k=(i+Number(rev))%3,r=rev?2:1;
   return specimen('An archive shows '+times(r,'drawn stem','drawn stems')+' with '+n+' lateral nodes per stem. All nodes carry the same count. There are '+n*r*(k+1)+' simple leaves in total. Any pairs are opposite.',
     arrangement(i,k),number('How many leaves attach across two lateral nodes?',2*(k+1),'leaves','Divide the leaf total by the full node count, then multiply by two.','Include every drawn stem.'));
 });
 const marginHint='An entire margin is uninterrupted. Teeth are small edge projections. The deep divisions in this atlas indicate lobes.';
 lessons(12,{
   title:'Read the contour',goal:'Distinguish an entire margin, small teeth and deeper lobes in an intact drawing.',
   prediction:opts(1,'What does an entire leaf margin mean here?','A smooth uninterrupted edge.|An extra large blade.|A perfect circle.','Entire describes an edge without teeth or lobes.','Look along the edge.'),
   reason:opts(0,'Why keep a damaged edge separate from a toothed margin?','A tear can imitate a projection or notch.|Every damaged leaf has teeth.|The blade would stop having veins.','A missing region can hide the original contour.','Compare intact edges first.'),
   controls:[['Margin',edges],['Orientation',['Upright','Tilted']]],
   trials:[[0,0,'Inspect a smooth margin.'],[1,0,'Compare small teeth.'],[2,1,'Trace deep lobes on a tilted leaf.']],
   film:[[0,0],[1,0],[2,0],[1,1]],
   observe:(a,b)=>state(a,b,[['Edge feature',['Smooth','Small repeated teeth','Deep rounded cuts'][a]],['Margin',edges[a]],['Orientation',b?'Tilted':'Upright']],
     marginHint+' These are deliberately distinct silhouettes. The illustrations exclude mixed margins. Rotating the drawing does not change the recorded margin.','Compare the cuts with the width of the blade.'),
   paint:({a,b},s)=>['Leaf margin',intro(s,'Examine the edge',edges[a]),board(205,77,390,292)+leaf(b?322:400,349,252,b?35:0,a)+scan(218,358,364,s)],
   guide:opts(1,'Which term fits a blade with small repeated teeth?', 'Toothed.|Entire.|Missing.',marginHint,'Check that the edge is intact.')
 },(i,rev)=>{
   const j=(i+Number(rev))%3,n=i+5;
   return specimen('A gallery has '+n+' intact blades with '+['smooth uninterrupted edges','small repeated edge projections','deep rounded divisions'][j]+'. '+(rev?'Another '+(n-2)+' damaged edges were left unknown.':'Their outlines are drawn at different scales.'),
     claim(i,'Which term belongs to the intact set?',edges.join('|'),j,marginHint,'Read the intact margin.'),
     opts(i,rev?'What can be concluded about the damaged edges?':'What remains unchanged if only the drawing is enlarged?',rev?'Their original state is unresolved.|They count as entire.|They all belong to a separate species.':'The margin category.|The printed width in millimetres.|The number of visible pixels.',
       'Visibility limits what can be scored. Magnification alone does not alter the character.','Separate missing information from an observed state.'));
 });
 lessons(13,{
   title:'Tracks inside the blade',goal:'Recognize venation as an independent descriptive character.',
   prediction:opts(2,'A repeated branching mesh covers the blade. Which descriptor fits?','Net venation.|Parallel venation.|Opposite arrangement.','The mapped veins form a branching network.','Read the interior.'),
   reason:opts(1,'What can a drawing of one separated blade fail to show?','How leaves attach at stem nodes.|Its own visible edge.|Its own drawn veins.','A detached illustration loses attachment context.','Identify the missing organ.'),
   controls:[['Veins',veins],['Margin',['Entire','Toothed']]],
   trials:[[0,0,'Read the branching network.'],[1,0,'Compare parallel tracks.'],[1,1,'Keep the tracks and change the edge.']],
   film:[[0,0],[0,1],[1,0],[1,1]],
   observe:(a,b)=>state(a,b,[['Major veins',veins[a]],['Margin',edges[b]],['Node arrangement','Not shown']],
     'The major side veins in one model branch into a mesh. Those in the other run side by side along the blade. Real venation can include smaller cross-connections. Neither illustration establishes a taxon on its own.','Compare internal structure at a fixed edge.'),
   paint:({a,b},s)=>['Major vein pattern',intro(s,'Follow the central line',veins[a]+' veins · '+edges[b]+' edge'),
     leaf(394,356,265,-21,b,a)+leaf(467,352,248,20,b,a)+scan(218,365,364,s)],
   guide:opts(2,'Which record describes venation?','Side veins form a mesh.|Two leaves at a node.|Small teeth along the edge.','Only the internal vein network describes venation.','Look inside the outline.')
 },(i,rev)=>{
   const n=2*i+6,h=i%3+1,k=(i+Number(rev))%2;
   return specimen('Of '+n+' detached diagrams, '+times(h,'hides','hide')+' all interior detail. The rest show major veins '+(k?'running alongside each other':'branching into a mesh')+'.'+(rev?' Four more diagrams show edges only.':''),
     number(rev?'How many have unknown venation?':'How many show a usable vein pattern?',rev?4+h:n-h,'diagrams','Count diagrams with visible interiors separately from the incomplete records.','Include any additional edge-only drawings.'),
     claim(i,'What pattern is documented?', 'Net.|Parallel.|Unknown for every diagram.',k,'Follow visible major veins rather than guessing from edge shape.','Only score the complete interiors.'));
 });
 const samples=[[0,0,1],[1,1,0],[2,2,1]];
 lessons(14,{
   title:'A repeatable description',goal:'Combine three independently observed characters while preserving unknowns.',
   prediction:opts(2,'Which field is unresolved by a detached blade without any stem record?','Arrangement at nodes.|An intact margin.|Visible major veins.','The stem is needed for the node observation.','Check the location of each feature.'),
   reason:opts(1,'Why record separate fields?','Another reader can verify each observation.|One observation determines the whole plant.|Every leaf is identical.','An accurate margin entry remains useful when attachment evidence is missing.','Keep known and unknown separate.'),
   controls:[['Plate',['A','B','C']],['View',['Plant and leaf','Detached only']]],
   trials:[[0,0,'Inspect plate A.'],[1,0,'Compare plate B.'],[1,1,'Hide the stem evidence.']],
   film:[[0,0],[1,0],[2,1],[1,1]],
   observe(a,b){const [p,e,v]=samples[a];
     return state(a,b,[['Arrangement',b?'Unknown':positions[p]],['Margin',edges[e]],['Venation',veins[v]]],
       'Each plate shows one specimen. The enlarged blade supplies the margin and major veins. Arrangement requires visible stem attachments. A character record is a description. A species assignment would also require an appropriate comparison.','Compare the complete and detached plates.',{p,e,v});},
   paint:({a,b,p,e,v},s)=>['Plate '+'ABC'[a],b?'Blade only':'Attachment and blade',
     (b?ribbon(232,226,277,'Stem unseen',Gray):sprig(232,353,p,e,v,s,true))+leaf(569,343,249,0,e,v)+scan(438,361,249,s)],
   guide:opts(0,'A drawing shows two opposite leaves at each node, smooth margins and a vein mesh. Which record fits?','Opposite, entire, net.|Alternate, toothed, parallel.|Whorled, lobed, net.','Match all three independent observations.','Read the stem, edge and interior.')
 },(i,rev)=>{
   const n=2*i+5,j=(i+Number(rev))%3,h=1+i%3;
   return specimen('The catalog has '+n+' drawings. The number lacking stem evidence is '+h+'. All blades show '+['smooth edges','small teeth','deep rounded lobes'][j]+'. '+(rev?'Each remaining sheet shows six leaves at three equally occupied lateral nodes, paired across the stem.':'All intact stems have one leaf per node.'),
     number('How many complete arrangement records are possible?',n-h,'records','Only sheets including a visible stem can supply arrangement.','Subtract records lacking stem evidence.'),
     claim(i,'What fits a complete sheet?',edges.map(e=>(rev?'Opposite':'Alternate')+' · '+e).join('|'),j,marginHint,'Check the edge as well as the node.'));
 });


 // Broad classroom groups refer to supplied lineage traits.
 const classes=['Nonvascular','Seedless vascular','Seed plant'];
 const archive=(j,b)=>[
   ['True xylem and phloem',j?'Present':'Absent'],
   ['Seed character',b?j===2?'Present':'Absent':'Unknown']
 ];
 const plants=(j,s)=>{
   const stems=j===0?many(6,k=>leaf(185+(k%3)*47,301,79+30*(k%2),-41+18*k,0,0)):
    j===1?line(228,302,228,106,Moss,8)+many(7,k=>[-1,1].map(d=>leaf(228,284-k*25,94-k*8,d*63,1,0)).join('')):
    sprig(228,342,1,0,0,s);
   return stems+scan(109,357,238,s);
 };
 const status=(j,b,s)=>plants(j,s)+ribbon(557,151,319,j?'Vascular':'Nonvascular',Cyan)+ribbon(557,258,319,b?j===2?'Seeds present':'No seeds':'Seeds unknown',Gold);
 const classClaim=(i,j)=>claim(i,'Which broad group fits?',classes.join('|'),j,
   'Nonvascular lineages lack true xylem and phloem. Vascular lineages here split according to whether they produce seeds.','Read both supplied characters.');
 lessons(21,{
   title:'A question of transport',goal:'Use confirmed absence of true vascular tissue separately from an unknown record.',
   prediction:opts(0,'Is small size alone enough to classify an illustration as nonvascular?','No, size is insufficient.|Yes, every small plant is nonvascular.|Only if the picture is magnified.','A scale drawing does not establish internal transport structures.','Check what the record states.'),
   reason:opts(1,'Which record supports the nonvascular category in this atlas?','Confirmed lack of true xylem and phloem.|A missing transport card.|No visible seeds in one view.','Absence requires evidence about the character itself.','Separate blanks from negative observations.'),
   controls:[['Archive',['Absent','Present','Missing']],['Magnification',['Smaller','Larger']]],
   trials:[[0,0,'Read a confirmed absence.'],[0,1,'Change only the picture scale.'],[2,1,'Read an incomplete card.']],
   film:[[2,0],[2,1],[1,1],[0,0]],
   observe:(a,b)=>state(a,b,[['True vascular tissue',['Absent','Present','Unknown'][a]],['Conclusion',['Nonvascular','Vascular','Unresolved'][a]]],
     'In this illustrated land-plant comparison, vascular tissue means true xylem and phloem. Some nonvascular plants can still conduct water in simpler ways. The thumbnail alone is not diagnostic.','Check which field can change the conclusion.'),
   paint:({a,b},s)=>['Transport archive',['Confirmed absence','Documented tissue','Record missing'][a],
     many(5,j=>leaf(211,317,(b?168:81)+5*j,-45+22*j))+ribbon(565,220,292,['Absent','Present','Unknown'][a])+scan(427,300,256,s)],
   guide:opts(1,'A small drawing has no transport record. Which classification follows?','Unresolved.|Definitely nonvascular.|Definitely vascular.','No observation is recorded.','Use positive or negative evidence only.')
 },(i,rev)=>{
   const n=i*2+9,h=i%3+1,j=rev?3:2;
   return specimen('A fictional archive lists '+n+' lineages. True vascular tissue is confirmed in '+j+'. The number of missing entries is '+h+'. All other records confirm absence.',
     number('How many are confirmed nonvascular?',n-j-h,'records','Exclude both documented positives and unknowns.','Count the three categories separately.'),
     opts(i,rev?'Could a missing entry later prove vascular?':'What does a confirmed absence establish?',rev?'Yes, missing leaves both possibilities open.|No, blank always means absent.|Only the thumbnail height can decide.':'This lineage fits the nonvascular category.|The species name is known.|Water cannot move in the plant.',
       'These categories are broad and use the supplied tissue record.','Keep each conclusion within its evidence.'));
 });
 lessons(22,{
   title:'A vascular lineage without seeds',goal:'Distinguish seedless vascular plants from nonvascular and seed-producing groups.',
   prediction:opts(1,'A lineage lacks seeds. Must it lack true vascular tissue?','No, seedless vascular groups exist.|Yes, the characters are equivalent.|Only if its leaves are flat.','Some vascular groups lack seeds.','Look for the independent transport record.'),
   reason:opts(0,'Why ask for lineage evidence about seeds?','A temporary drawing without seeds is inconclusive.|An empty drawing always proves seedlessness.|A leaf replaces the seed record.','Absence in one frame does not establish the character of a lineage.','Check what the record covers.'),
   controls:[['Lineage',['P','Q','R']],['Archive',['Transport only','Both records']]],
   trials:[[1,0,'Read Q with only transport.'],[1,1,'Reveal Q’s seed record.'],[2,1,'Compare R.']],
   film:[[1,0],[2,0],[1,1],[0,1]],
   observe:(a,b)=>state(a,b,[...archive(a,b),['Group',!b&&a?'Vascular, subtype unresolved':classes[a]]],
     'Vascular land plants with a confirmed absence of seed production are grouped here as seedless vascular plants. These are teaching categories, and the outline is illustrative.','Find which additional character separates Q and R.'),
   paint:({a,b},s)=>['Lineage '+'PQR'[a],b?'Both characters':'Transport record only',status(a,b,s)],
   guide:opts(1,'True vascular tissue is present and the lineage does not produce seeds. Which group fits?','Seedless vascular.|Seed plant.|Nonvascular.','Both records agree with the middle group.','Use both characters.')
 },(i,rev)=>{
   const n=i+4,j=(i+Number(rev))%3;
   return specimen('All '+n+' plates show a single fictional lineage. '+['It lacks true vascular tissue and never forms seeds.','It has true vascular tissue but never forms seeds.','It has true vascular tissue and forms seeds.'][j]+(rev?' None of these drawings happens to show a seed.':''),
     classClaim(i,j),opts(i,rev?'Can the drawings override the complete lineage record?':'Which evidence determined the category?',rev?'No, a limited view can omit structures.|Yes, the thumbnail always decides.|Yes, most drawings lack labels.':'The documented structural characters.|The page count.|The size of the printing.',
       'A drawing can be incomplete.','Separate a historical character from a single picture.'));
 });
 lessons(23,{
   title:'Inside the fruit boundary',goal:'Distinguish seed plants by evidence of ovary enclosure and fruit formation.',
   prediction:opts(0,'Which character do gymnosperms and flowering plants share?','Seeds.|Fruits enclosing seeds.|Flowers in every drawing.','Both groups produce seeds. A fruit is a flowering-plant feature.','Look for the shared character.'),
   reason:opts(1,'Which record supports a flowering plant among these seed plants?','Seeds enclosed in a fruit.|The number of leaves.|A key with no endpoint.','Flowering plants have ovules within an ovary and seeds that develop within a fruit.','Compare the boundary around the seeds.'),
   controls:[['Archive',['Outside an ovary','Inside an ovary']],['View',['Masked','Boundary shown']]],
   trials:[[0,0,'Read the shared seed character.'],[0,1,'Reveal the absence of ovary enclosure.'],[1,1,'Compare the enclosed record.']],
   film:[[0,0],[0,1],[1,1],[1,0]],
   observe:(a,b)=>state(a,b,[['Seeds','Confirmed'],['Ovary around ovules',b?a?'Yes':'No':'Unknown'],['Group',b?a?'Angiosperm':'Gymnosperm':'Seed plant, unresolved']],
     'The archive states whether the ovules were enclosed by an ovary. Gymnosperm seeds can have coverings even though an ovary did not enclose the ovules. The mature boundary here is a schematic fruit wall.','Use the enclosure card, independent of visible seed count.'),
   paint:({a,b},s)=>['Seed plant card '+'AB'[a],!b?'Ovary history hidden':a?'Fruit wall':'No enclosing fruit',
     (b?(a?dot(400,224,126,'#28543d',Moss,10):curve([[260,278],[391,299],[526,278]],Moss,14)):rect(245,101,309,225,'#172c3b',41,Gray,4))+
     many(3,j=>shade(337+j*63,219+12*(j%2),25,Gold))+(b?'':tag(400,146,'?',Gray))+scan(263,364,274,s)],
   guide:opts(0,'Which broad category fits a seed lineage with ovules enclosed in an ovary?','Angiosperms.|Gymnosperms.|Seedless vascular plants.','The supplied enclosure record distinguishes the seed subgroups.','Read the ovary field.')
 },(i,rev)=>{
   const n=2*i+7,k=i%3+1,j=rev?3:2;
   return specimen('All '+n+' records are seed plants. The number missing an ovary history is '+k+'. Exactly '+j+' records confirm exposed ovules without an ovary. The rest confirm enclosure.',
     number('How many records confirm flowering plants?',n-k-j,'records','Count only confirmed enclosure.','Set aside unknown records.'),
     number('What is the most flowering plants possible if missing histories support them?',n-j,'records','In the largest compatible count only exposed-ovule records are excluded.','Treat unknowns as possibilities.'));
 });
 lessons(24,{
   title:'Three branches in the archive',goal:'Place three supplied lineage records into broad classes and flag insufficient evidence.',
   prediction:opts(2,'True vascular tissue is confirmed. The seed character is missing. Which result is supported?','Vascular, subtype unresolved.|Definitely a seed plant.|Definitely seedless.','The known field eliminates only the nonvascular category.','Which two categories remain?'),
   reason:opts(1,'Why call these broad teaching groups?','They do not specify a species or a complete family tree.|Each group is exactly one species.|Each silhouette guarantees a genus.','The classification is limited by the selected characters.','Think about how many records could share them.'),
   controls:[['Record',['A','B','C']],['Detail',['Both fields','Hide seed history']]],
   trials:[[0,0,'Read A.'],[1,0,'Read B.'],[2,0,'Read C.'],[2,1,'Inspect incomplete evidence.']],
   film:[[0,0],[1,0],[2,0],[2,1]],
   observe:(a,b)=>state(a,b,[...archive(a,!b),['Result',b&&a?'Vascular only':classes[a]]],
     'Use the record independently for each plate. In this restricted set seed plants are vascular. A confirmed absence of vascular tissue is enough for the first category. Other cases require the second character.','Compare each complete record before hiding a field.'),
   paint:({a,b},s)=>['Plate '+'ABC'[a],b?'Partial record':'Full record',status(a,!b,s)],
   guide:opts(2,'Which record is a seedless vascular plant?','True vascular tissue with seed production confirmed absent.|True vascular tissue with seed history missing.|True vascular tissue absent.','Both criteria must be established.','Unknown is a third evidence state.')
 },(i,rev)=>{
   const n=i+5,j=(i+Number(rev))%3,t=rev?1+i%3:0;
   return specimen('A reference set holds '+(n+2+t)+' records. One lacks true vascular tissue. One is vascular and confirmed seedless. '+(rev?times(t,'vascular record lacks','vascular records lack')+' seed history. ':'')+'All others form seeds. Focus on '+['the record without true vascular tissues','the entry known to have conducting tissues and no seeds','one of the remaining complete entries'][j]+'.',
     classClaim(i,j),number('How many confirmed seed-producing records are there?',n,'records','Remove both non-seed records and any incomplete vascular entries.','Count confirmed records alone.'));
 });


 // Names, ranks and record identity. Every taxon and catalog code is invented.
 const genera=['Miraluma','Orivela','Zorimera'],epithets=['velis','lumi','naros'];
 const bin=(a,b)=>genera[a]+' '+epithets[b];
 const rankNames=['Family','Genus','Species'];
 const nameText=(x,y,v,c=Ivory)=>'<g font-style="italic">'+tag(x,y,v,c)+'</g>';
 lessons(31,{
   title:'A stack of nested labels',goal:'Read family, genus and species as nested ranks in a stated classification.',
   prediction:opts(1,'Within a single classification, what follows if two species share a genus?','They share its family.|Their specific epithets must match.|They are one species.','The genus sits within a family in this hierarchy.','Trace the containing group.'),
   reason:opts(0,'Why can two species in one family still belong to different genera?','A family can include several genera.|A genus contains many families.|Each family is a single species.','Containment in the broader group leaves multiple lower groups possible.','Check which rank is broader.'),
   controls:[['Highlight',rankNames],['Genus',genera.slice(0,2)]],
   trials:[[0,0,'Read the family bracket.'],[1,1,'Inspect the second genus.'],[2,1,'Read its species entry.']],
   film:[[2,0],[1,0],[0,1],[2,1]],
   observe:(a,b)=>state(a,b,[['Family','F1'],['Genus',genera[b]],['Species',bin(b,b)],['Selected rank',rankNames[a]]],
     'In this fictional classification a species belongs to a genus and a genus to a family. Several additional botanical ranks are omitted. A rank names a level, while a taxon is a particular group.','Read outward from the selected record.'),
   paint:({a,b},s)=>['One classification',rankNames[a],
     board(81,78,638,293)+ribbon(400,132,282,'Family F1',a===0?Gold:Gray)+
     many(2,j=>{const x=249+302*j;return line(400,161,x,194,j===b?Cyan:Gray,4)+line(x,231,x,279,j===b?Cyan:Gray,4)+
       ribbon(x,215,235,genera[j],a===1&&b===j?Gold:Gray)+nameText(x,313,bin(j,j),a===2&&b===j?Gold:b===j?White:Gray);})+scan(177,346,448,s)],
   guide:opts(1,'Which rank lies between family and species in this short list?','Genus.|A sheet number.|A specific epithet.','The diagram nests species inside genus inside family.','Look for the middle group.')
 },(i,rev)=>{
   const n=i+3,k=2+i%3,t=rev?2+i%2:1;
   return specimen('A fictional register holds '+times(t,'family','families')+'. Each family has '+n+' genera and each genus has '+k+' species. Each species appears once.',
     number('How many species are represented?',t*n*k,'species','Count all genera first, then species per genus.','Use the hierarchy.'),
     opts(i,rev?'If two entries are in separate families, can they share a genus within this register?':'Do two members of one genus share a higher rank here?',rev?'No, each genus belongs to one family.|Yes, each genus belongs to all families.|Only when both epithets match.':'Yes, both are in the same family.|No, genera contain families.|Only if they are one species.',
       'Use the single stated classification.','Follow the nested brackets.'));
 });
 lessons(32,{
   title:'Two words on the label',goal:'Read a botanical species name as a genus name plus a specific epithet.',
   prediction:opts(2,'Two different genus names are followed by the same epithet. Are the two written binomials identical?','No, the genus is part of the binomial.|Yes, the epithet is sufficient.|Only if the typeface matches.','Compare both parts of a name.','Read the first word.'),
   reason:opts(0,'Which element starts with a capital in the usual displayed binomial?','Genus name.|Specific epithet.|Both words always.','The scientific genus name is capitalized and the epithet lowercase. Both are normally italicized.','Compare the word positions.'),
   controls:[['Genus',genera],['Epithet',epithets]],
   trials:[[0,0,'Read the first label.'],[1,0,'Keep the epithet but change genus.'],[1,1,'Keep the genus but change epithet.']],
   film:[[0,0],[1,0],[1,1],[2,2]],
   observe:(a,b)=>state(a,b,[['Genus',genera[a]],['Specific epithet',epithets[b]],['Fictional binomial',bin(a,b)]],
     'The two-word label identifies a species name in this imaginary index. An epithet alone is incomplete. Authority citations and other naming details are outside this example. Distinct names need not mean distinct accepted taxa.','Compare the two words separately.'),
   paint:({a,b},s)=>['Fictional index','Genus + specific epithet',board(96,99,608,240)+
     nameText(400,208,bin(a,b))+tag(246,278,'Genus')+tag(553,278,'Epithet',Gold)+scan(217,313,366,s)],
   guide:opts(1,'Which spelling follows the convention in this invented flora?','Miraluma velis.|miraluma Velis.|Miraluma Velis.','The first letter of the genus is uppercase.','Check both initials.')
 },(i,rev)=>{
   const a=i%3,b=(i+1)%3,c=(i+2)%3,d=rev?b:c;
   return specimen('In a drawer of '+(i+4)+' sheets compare '+bin(a,b)+' with '+bin(d,rev?c:b)+'. Both entries retain their printed spelling.',
     claim(i,'Which genus appears on the second label?',genera.join('|'),d,'Read the first word of the second name.','Do not use its epithet.'),
     claim(i,'What do these two printed names share?','Only the epithet.|Neither word in its corresponding position.|Both words.',+rev,'Compare genus with genus and epithet with epithet.','Ignore the drawer size.'));
 });
 lessons(33,{
   title:'The name-bearing reference',goal:'Understand the role of a designated botanical type and its distinction from other records.',
   prediction:opts(1,'What role does a designated name-bearing type play here?','It anchors the application of a name.|It must be the largest specimen.|It describes every variant.','The type connects a name to a reference.','Separate identity from typical appearance.'),
   reason:opts(0,'Why can other records look different from the type?','A taxon can include variation.|All variants require new scientific names.|A type is always a statistical average.','The reference does not define the full range of a taxon’s features.','Consider the purpose of a name-bearing reference.'),
   controls:[['Sheet',['S10','S11','S12']],['View',['Silhouette','Reference index']]],
   trials:[[0,0,'Inspect a silhouette.'],[1,0,'Compare the similar outline.'],[1,1,'Check the designated reference.']],
   film:[[1,1],[0,0],[1,0],[2,1]],
   observe:(a,b)=>state(a,b,[['Accession','S'+(10+a)],['Reference role',b?a===1?'Designated type':'Comparison only':'Not shown']],
     'In this fictional index the designated type for Miraluma velis is S11. Other sheets are comparison material. An illustration or specimen can serve as a type under applicable naming rules. The label does not measure typicality.','Use the explicit reference entry instead of choosing the closest outline.'),
   paint:({a,b},s)=>['Archive S'+(10+a),b?a===1?'Designated type':'Comparison only':'No status on image',
     board(122,89,251,276)+leaf(249,346,229,0,a===2?1:0,a===0?1:0)+record(561,204,'Reference',b?'S11':'?',b?Gold:Gray)+scan(442,305,236,s)],
   guide:opts(0,'S11 is designated for a name. S10 looks similar. Which anchors that name in this record?','S11.|S10.|Both by appearance.','Use the explicit designation.','Visual resemblance is insufficient.')
 },(i,rev)=>{
   const n=i+14,j=(i+Number(rev))%3,ids=seq(3,k=>'F'+(n+k));
   return specimen('The reference index links name N to '+(rev?'drawing D'+n+', whose catalog code is ':'')+ids[j]+'. Comparison sheets may look more typical.',
     claim(i,'Which code anchors N in this example?',ids.join('|'),j,'Trace the designated reference through any drawing alias.','Use the reference index.'),
     opts(i,rev?'Does copying the drawing create another name-bearing object here?':'Must the reference be the average specimen?',rev?'No, the copy points back to that reference.|Yes, every duplicate is newly designated.|Only when the copy is larger.':'No, the designation anchors a name.|Yes, it is an average by definition.|Only if it is a pressed sheet.',
       'A record of a reference and its designation have distinct roles.','Check what is actually designated.'));
 });
 const aliases=[['Old A','New P','S21','S21'],['Old A','New Q','S21','S34'],['Old B','New Q','S34','S34']];
 lessons(34,{
   title:'One sheet, two labels',goal:'Distinguish a stable specimen identifier from a name string or a taxonomic conclusion.',
   prediction:opts(1,'Two labels differ but display one identical permanent accession. How many sheets are represented in this catalog?','One.|Two.|No record.','Each accession identifies one sheet in this index.','Count unique identifiers.'),
   reason:opts(0,'Can shared reference to one ordinary sheet prove two names are formal synonyms?','No, a determination may have changed.|Yes, every old label is a synonym.|Only if their color matches.','A sheet can be redetermined. A synonym decision needs additional taxonomic evidence.','Separate sheet identity from accepted taxonomy.'),
   controls:[['Label pair',['A with P','A with Q','B with Q']],['Evidence',['Text','Include accessions']]],
   trials:[[0,0,'Compare the first labels.'],[0,1,'Reveal their accession links.'],[1,1,'Compare an unmatched pair.']],
   film:[[1,0],[2,0],[0,1],[1,1]],
   observe(a,b){const [l,r,x,y]=aliases[a];return state(a,b,[['Earlier',l],['Later',r],['Accessions',b?x+' / '+y:'Hidden'],['Sheets represented',b?new Set([x,y]).size:'Unknown']],
     'The archive gives each sheet exactly one stable accession. Labels and identifications may change as evidence is reviewed. Keep the earlier reading with its provenance.','Compare identity using accession links.',{l,r,x,y});},
   paint:({l,r,x,y,b},s)=>['Two editions',b?'Permanent accessions':'Text alone',
     record(218,206,l,b?x:'?',Cyan)+record(581,206,r,b?y:'?',Gold)+scan(149,328,502,s)],
   guide:number('Label references S21, S34 and S21 occur on three cards. Count distinct sheets.',2,'sheets','Two cards point to S21.','Count each accession once.')
 },(i,rev)=>{
   const n=i+8,k=i%3+1,h=rev?2:1,alt=i%2,z=n*3;
   return specimen('A box contains '+3*n+' labels. '+times(k,'accession appears','accessions appear')+' twice. '+times(h,'other accession appears','other accessions appear')+' three times. All others occur once. Separately, alias K points to S'+z+' and L points to S'+(z+alt)+'.',
     number('How many distinct sheets are represented in the box?',3*n-k-2*h,'sheets','A repeated pair contributes one excess label and a triple contributes two.','Exclude the separate alias question.'),
     claim(i,'Do K and L refer to the same sheet?','Yes, one accession.|No, distinct accessions.|The names alone settle their taxonomic status.',alt,'Compare the stable codes after following both aliases.','An accession identifies a sheet here.'));
 });

 // The key is an index to four invented illustrations. Its endpoint is local.
 const indexNotes='Ember and Moss have alternate leaves. Halo and Tide have opposite leaves. Within each pair the first card has an entire edge and the second has teeth. These labels apply only to the four fictional drawings.';
 const keyPath=(x,y,k,d,s)=>line(x,y,x+90,y,Gray,5)+
   many(2,j=>{const v=y+(j?70:-70),active=j===k;
     return line(x+90,y,x+90,v,active?Gold:Gray,4)+line(x+90,v,x+148,v,active?Gold:Gray,5)+
       ribbon(x+246,v,184,d[j],active?Gold:Gray);})+beacon(x+90*s.glide,y,Cyan);
 const candidates=(a,b)=>labels.filter((_,j)=>(a===2||a===(j>>1))&&(b===2||b===j%2));
 const obs=[['Attachment',['Alternate','Opposite','Unknown']],['Margin',['Entire','Toothed','Unknown']]];
 const identify=(i,j)=>options(i,'Which archive card matches?',labels,labels[j],
   'Follow arrangement first and then the margin within its pair. This lookup applies only to this atlas.','Do not infer ancestry from the key.');
 lessons(41,{
   title:'Two choices at a time',goal:'Follow a branching identification key without mistaking its order for ancestry.',
   prediction:opts(1,'What does a dichotomous key offer at a junction?','Two contrasting alternatives.|Every possible name at once.|A measurement of time.','Each couplet separates two states within its scope.','Count the branches.'),
   reason:opts(2,'Why can changing the first question leave the endpoint unchanged?','Different question orders can separate the same cards.|The first question always identifies ancestry.|One question always suffices.','A key is an identification aid. Its branches need not represent evolutionary splits.','Track the combination of observed states.'),
   controls:[['Attachment',positions.slice(0,2)],['Edge',edges.slice(0,2)]],
   trials:[[0,0,'Read the first pair.'],[0,1,'Change only the edge.'],[1,1,'Change only the attachment.']],
   film:[[0,0],[1,0],[0,1],[1,1]],
   observe:(a,b)=>state(a,b,[['First decision',positions[a]],['Second decision',edges[b]],['Endpoint',labels[2*a+b]]],
     indexNotes,'Try all four paths and read both steps.'),
   paint:({a,b},s)=>[positions[a]+' · '+edges[b],intro(s,'Take one branch at each step',labels[2*a+b]),
     sprig(163,348,a,b,0,s,true)+keyPath(348,221,b,labels.slice(2*a,2*a+2),s)],
   guide:opts(0,'Ember and Moss are alternate, first entire and second toothed. Which fits an alternate toothed card?','Moss.|Ember.|Neither.','A toothed edge picks the second card.','Read the pair in order.')
 },(i,rev)=>{
   const n=i+5,j=(i+(rev?2:0))%4;
   return specimen(indexNotes+' A drawing has '+n+' lateral nodes and '+n*(1+(j>>1))+' leaves evenly attached. Any pairs are opposite. '+(j%2?'The edge is toothed.':'The edge is entire.')+(rev?' This index asks about the edge first.':''),
     identify(i,j),opts(i,rev?'Does reversing the order change this match?':'What has the key established?',rev?'No, the same two states are used.|Yes, a new order changes the leaf.|Yes, a key sets ancestry.':'A match within these four drawings.|A new species worldwide.|A complete history of the specimen.',
       'A restricted lookup is independent of branch order when all characters are tested.','Check the scope.'));
 });
 lessons(42,{
   title:'The hidden edge',goal:'Record observed presence, observed absence and unavailable information as distinct states.',
   prediction:opts(2,'The frame hides the entire edge. Which tooth state belongs in the record?','Unknown.|Teeth absent.|Teeth present.','An unavailable character cannot be scored from this view.','Check the visible region.'),
   reason:opts(0,'What is required for a reliable absence entry here?','A complete clear view of the edge.|An empty label field.|A similar drawing elsewhere.','The defined feature must be observable.','Ask whether the drawing could reveal it.'),
   controls:[['Plate',['A','B']],['View',['Interior only','Complete margin','Margin and veins']]],
   trials:[[0,0,'Read a hidden edge.'],[0,1,'Check the complete edge.'],[1,2,'Compare the toothed plate.']],
   film:[[1,2],[0,0],[1,0],[0,1]],
   observe:(a,b)=>state(a,b,[['Teeth',b?a?'Present':'Absent':'Unknown'],['Complete margin',b?'Yes':'No'],['Venation',b===1?'Masked':'Net']],
     'A card with an unreadable margin stays unknown even when other characters are visible. The teaching plates deliberately separate the visible interior from the outer edge.','Restore visibility and compare the new evidence.'),
   paint:({a,b},s)=>['Plate '+'AB'[a],['Interior only','Edge only','Both visible'][b],
     (b===0?board(296,94,208,250)+line(400,307,400,126,Cyan,5)+many(4,j=>curve([[334,158+j*39],[400,191+j*39],[466,158+j*39]],Sage,6)):
       leaf(401,342,243,0,a,b===1?2:0))+scan(238,365,324,s)],
   guide:opts(2,'Every part of the edge is clear, with no tooth visible. Which tooth entry fits?','Absent.|Present.|Unknown.','Confirmed absence differs from missing evidence.','Read the visibility condition.')
 },(i,rev)=>{
   const n=5*i+12,k=i%3+1,h=3*i+2;
   return specimen('A series contains '+n+' plates. The number with hidden margins is '+k+'. Exactly '+h+' clearly show teeth. The remaining margins are known entire.',
     number(rev?'Largest possible number with teeth?':'How many confirmed entire margins?',rev?h+k:n-k-h,'plates','Hidden states remain possible either way. Exclude them from confirmed totals.','Separate unknown from absent.'),
     opts(i,'How should an unreadable tooth state be recorded?','Unknown.|Absent.|Present by default.','Keep the missing evidence visible.','Check whether the edge is observable.'));
 });
 lessons(43,{
   title:'Keep every compatible card',goal:'Retain every key endpoint consistent with incomplete evidence.',
   prediction:opts(0,'Two possible cards differ only in an unreadable character. How many should remain under consideration?','Both.|The alphabetically first one.|Neither.','No visible evidence excludes either card.','Retain every possible branch.'),
   reason:opts(1,'Why does a covered feature leave more possible endpoints?','It cannot eliminate an incompatible state yet.|It always counts as the first choice.|It makes an opposite leaf alternate.','A missing decision leaves both alternatives open.','Trace every permitted path.'),
   controls:obs,trials:[[2,2,'Start with both characters missing.'],[0,2,'Add an alternate attachment.'],[0,1,'Reveal edge teeth.']],
   film:[[2,2],[1,2],[2,0],[1,1]],
   observe(a,b){const kept=candidates(a,b);return state(a,b,[['Candidates',kept.join(', ')],['Number compatible',kept.length],['Unique?',kept.length===1?'Yes':'No']],
     indexNotes+' Unknown accepts both possible values.','Try restoring each field separately.',{kept});},
   paint:({a,b,kept},s)=>[obs[0][1][a]+' · '+obs[1][1][b],kept.length+' compatible',
     labels.map((l,j)=>ribbon(227+340*(j%2),163+105*Math.floor(j/2),246,l,kept.includes(l)?Gold:Gray)+
       icon(139+340*(j%2),161+105*Math.floor(j/2),kept.includes(l),Gold)).join('')+scan(189,348,424,s)],
   guide:number('An atlas has four cards, one per combination of two binary characters. One character is known, the other unreadable. Count possible cards.',2,'cards','Both states of the missing character remain possible.','Hold the known field fixed.')
 },(i,rev)=>{
   const n=i+4,k=i%3+1,h=rev?i%2+1:0;
   return specimen('An illustrated index starts with '+(n+k+h)+' candidates. One observed character excludes '+k+'. '+(rev?'A second excludes '+times(h,'additional card','additional cards')+'. ':'')+'Another character is hidden.',
     number('How many compatible cards remain?',n,'cards','Subtract only the distinct exclusions.','A hidden field removes no cards.'),
     opts(i,rev?'Would the hidden character necessarily separate all survivors?':'What can a hidden character exclude?',rev?'No, survivors might share its state.|Yes, it always identifies one.|Yes, every survivor must differ.':'Nothing yet.|Every card.|Only the first card.',
       'Unseen evidence cannot be assumed to discriminate.','Check the compatible set.'));
 });
 const trio=['Ember','Moss','Halo'];
 lessons(44,{
   title:'When the key must stop',goal:'Justify an unresolved, unique or incompatible result from a limited illustrated catalog.',
   prediction:opts(1,'Two entries fit all visible characters. What is defensible?','Leave the match unresolved.|Pick the more attractive drawing.|Assign a new species.','The available evidence does not yet discriminate.','Count the survivors.'),
   reason:opts(2,'No entry matches the observed combination. What follows?','This key has no matching entry.|The plant cannot exist.|The first label must be correct.','A key can be incomplete or the observation may need review.','Check the key’s scope.'),
   controls:obs,trials:[[0,2,'Inspect a missing edge.'],[0,1,'Add the toothed state.'],[1,1,'Try an absent combination.']],
   film:[[2,2],[0,2],[1,2],[1,1]],
   observe(a,b){const v=candidates(a,b).filter(x=>trio.includes(x));return state(a,b,[['Compatible',v.join(', ')||'None'],['Decision',v.length===1?'Unique within key':v.length?'Unresolved':'No matching entry']],
     'This shortened key contains only Ember, Moss and Halo. Ember is alternate and entire. Moss is alternate and toothed. Halo is opposite and entire. A missing field permits either state.','Compare an ambiguous observation with an incompatible one.',{v});},
   paint:({a,b,v},s)=>[obs[0][1][a]+' · '+obs[1][1][b],intro(s,'Three entries in this key',v.length+' compatible'),
     trio.map((l,j)=>'<g opacity="'+(v.includes(l)?1:.36)+'">'+sprig(165+235*j,330,j>>1,j%2,0,s,true)+tag(165+235*j,365,l,White)+'</g>').join('')],
   guide:opts(1,'Only alternate plants occur in this short key. A clear opposite arrangement is documented. What result fits?','No match.|Unique match.|All entries remain possible.','The observed state conflicts with every entry.','Compare all listed alternatives.')
 },(i,rev)=>{
   const k=(i+Number(rev))%3,n=i+6,l=rev?2:1;
   return specimen('Of '+n+' candidates the attachment field excludes '+(n-k-l)+'. The edge excludes '+l+' more among the survivors. Venation is unknown.',
     number('How many candidates remain?',k,'cards','Subtract each new exclusion once.','Missing venation excludes none.'),
     claim(i,'Which label belongs in the report?','No compatible entry.|One match within the key.|Unresolved among several.',k,
       'A unique local match needs exactly one survivor. With no survivors, check the key and the evidence.','Use the number remaining.'));
 });
 // Character hypotheses on fictional branches. Topology and ancestral records are supplied.
 const trees=['ABCD','ACBD','ADBC'];
 const pairs=['AB','AC','AD'];
 const members=['AB','AC','ABC','ABCD'];
 const twig=(x,y,narrow,shade=Sage,kind=0)=>'<g transform="translate('+x+' '+y+') scale(1 '+(narrow?.38:1)+')">'+leaf(0,0,82,90,kind,0,shade)+'</g>';
 function ancestry(order,group,s,mode=0){
   const root=mode===2||group==='ABCD',c=root?Gold:Slate;
   return line(87,222,182,222,c,7)+
     many(2,j=>{
       const h=150+144*j,ch=order.slice(2*j,2*j+2),both=[...ch].every(t=>group.includes(t));
       const col=both?Gold:Gray;
       return curve([[182,222],[182,h],[371,h]],col,6)+
         many(2,k=>{
           const v=h-36+72*k,on=group.includes(ch[k]),t=on?Gold:Gray;
           return curve([[371,h],[371,v],[567,v]],t,6)+(mode===3?dot(567,v,9,t):icon(567,v,on,t))+
             tag(610,v+11,ch[k],on?Gold:White)+twig(648,v,mode!==0&&on,on?Gold:Sage,k)+
             (mode===3&&on&&!both?diamond(466,v,14,Gold):'');
         })+dot(371,h,9,Deep,col,4)+(mode===3&&both?diamond(278,h,14,Gold):mode===1?twig(232,h,both,both?Gold:Sage):'');
     })+dot(182,222,11,Deep,White,4)+beacon(90+80*s.glide,222,Cyan);
 }
 const pairText=(t)=>t.slice(0,2)+' and '+t.slice(2);
 const match=(a,b)=>a===b;
 const origin=['Shared leaf origin','Different organs','Unresolved'];
 lessons(51,{
   title:'Compare origins, then outlines',goal:'Evaluate a hypothesis of homology using supplied records about corresponding structures.',
   prediction:opts(2,'Does a difference in blade shape rule out a shared leaf origin?','No, homologous parts can change shape.|Yes, they must look identical.|Yes, all broad leaves have one origin.','Homology concerns shared ancestry of a structure.','Look for a link through earlier forms.'),
   reason:opts(1,'Which evidence supports homology more directly than matching color?','Tracing both structures to a corresponding ancestral part.|Seeing the same color twice.|Using equal image sizes.','A shared position can guide a comparison, and a well supported ancestral history strengthens it.','Compare origin rather than appearance alone.'),
   controls:[['Second outline',['Broad','Narrow','Lobed']],['History',['No record','Both from a leaf','Leaf and stem']]],
   trials:[[0,0,'Compare outlines alone.'],[1,1,'Reveal a common leaf origin.'],[0,2,'Try a similar outline with different origins.']],
   film:[[1,0],[2,0],[2,1],[0,2]],
   observe:(a,b)=>state(a,b,[['First structure','Leaf'],['Outline match',a?'No':'Yes'],['Evidence',origin[[2,0,1][b]]]],
     'The fictional history traces specific organs, not just species. A leaf and a flattened stem can share an outline. Shared leaf origin can persist despite different margins.','Vary the outline without changing the ancestry record.'),
   paint:({a,b},s)=>['A · B',intro(s,'Trace the gold attachment points',['History unknown','Both traced to one leaf','Leaf and stem'][b]),
     many(2,j=>{const x=228+344*j;
       return board(x-121,84,242,284)+'<g transform="translate('+x+' 284) scale('+(j&&a===1?.42:1)+' 1)">'+
         leaf(0,0,178,0,j&&a===2?2:0,0,j?Cyan:Sage)+'</g>'+line(x,283,x,322,Ivory,6)+
         tag(x,351,b?j&&b===2?'Stem':'Leaf':'?',Gold)+beacon(x,319-35*s.glide,Gold);
     })],
   guide:opts(0,'Two very different outlines trace to the same ancestral leaf structure. Which claim fits?','The structures are homologous.|They cannot be homologous.|Different edges prove unrelated origins.','The historical evidence supports correspondence by descent.','The outline can change.')
 },(i,rev)=>{
   const k=(i+(rev?1:0))%3,n=i+5;
   const evidence=['Both trace to corresponding leaves in a shared ancestor.','One traces to a leaf, the other to a flattened stem.','There is no record of position or ancestry.'][k];
   return specimen('In '+n+' paired illustrations the two outlines '+(rev?'differ. ':'match. ')+evidence,
     claim(i,'Which interpretation best fits the organs in this comparison?',origin.join('|'),k,
       'Shared leaf origin requires corresponding ancestral parts. Similarity alone cannot decide.','Use the history provided.'),
     opts(i,rev?'Would the different contours alone settle the ancestry question?':'Would more matching outlines alone settle the ancestry question?',
       'No, independent historical evidence matters.|Yes, once five pairs are available.|Yes, matching shape defines homology.',
       'Repeated appearance does not establish the origin of a structure.','Separate the observations from the inference.'));
 });
 const shapeControls=[['Sister pairs',trees.map(pairText)],['Narrow blades',pairs]];
 lessons(52,{
   title:'Narrow blades on separate branches',goal:'Recognize convergence while keeping the proposed environmental explanation tentative.',
   prediction:opts(0,'Which observation would support independent origins of a narrow blade?','Each narrow tip has a different broad parent.|Both narrow tips inherit a narrow blade from one parent.|Both drawings use green ink.','Two changes from separately documented broad ancestors support convergence.','Trace each narrow tip to its parent.'),
   reason:opts(1,'Does a shared dry setting by itself prove that dryness caused a change in shape?','No, it suggests a possible explanation.|Yes, there can be no other cause.|Yes, a shared habitat is a shared ancestor.','Evidence for a pattern and evidence for its cause differ.','Consider other explanations.'),
   controls:shapeControls,trials:[[0,0,'Start with sister tips.'],[0,1,'Move one narrow outline to another branch.'],[1,1,'Change the supplied tree.']],
   film:[[0,1],[0,2],[1,0],[1,2]],
   observe:(a,b)=>state(a,b,[['Narrow tips',pairs[b]],['Their immediate parents',match(a,b)?'One narrow parent':'Two broad parents'],['History',match(a,b)?'Shared inheritance':'Separate gains']],
     'The root was broad. In this archive a parent with two narrow descendants was narrow, and all other immediate parents were broad. Count only direct transitions shown by these records. The diagrams cannot establish why a change happened.','Compare the shape history on two different trees.'),
   paint:({a,b},s)=>['Narrow · '+pairs[b],intro(s,'Trace the blades to their parents',match(a,b)?'Shared inheritance':'Independent changes'),ancestry(trees[a],pairs[b],s,1)],
   guide:opts(2,'Two separate broad parents each have one narrow descendant. What is supported?','Convergence of the narrow form.|One inherited narrow form with no change.|Proof of a particular climate.','The archive requires a separate change in each branch.','Locate the two transitions.')
 },(i,rev)=>{
   const total=3*i+12,other=i+3,k=i%3+1;
   return specimen('In a fictional forest history, '+total+' sister pairs have confirmed broad parents. '+other+' pairs stay entirely broad. Each other pair has just one narrow tip. '+(rev?'A separate narrow parent passes its blade shape to '+times(k+1,'tip','tips')+'. ':'')+'All transitions are direct.',
     number('Count the independent broad to narrow changes.',total-other,'changes','A change starts once per broad parent with one narrow descendant. Direct inheritance from a narrow parent adds no change.','Separate gains from inheritance.'),
     opts(i,rev?'Do all narrow tips represent separate changes?':'Do the records identify the cause of narrowing?',rev?'No, some inherited the narrow state.|Yes, every tip is a change.|No, every tip has one narrow parent.':'No, the history supports a pattern only.|Yes, climate alone is proven.|Yes, similar outlines imply a common cause.',
       'A transition history and its cause are different claims.','Check which parent states were supplied.'));
 });
 lessons(53,{
   title:'The missing descendant',goal:'Check whether a proposed group contains all descendants of its most recent common ancestor.',
   prediction:opts(1,'A group includes an ancestor but omits one of its descendants. Is it a clade?','No, a clade includes all descendants.|Yes, if the members look similar.|Yes, if most descendants remain.','A clade is closed over all descendants of its root.','Follow every outgoing branch.'),
   reason:opts(2,'Why can rotating a fork preserve a clade?','The same ancestor still connects the same descendants.|Horizontal distance defines a clade.|Rotation changes the descendants.','The branching connections determine membership.','Check the links rather than page order.'),
   controls:[['Supplied tree',['AB and CD','AC and BD','BA and DC']],['Group',members]],
   trials:[[0,0,'Inspect a complete pair.'],[0,2,'Keep three tips.'],[2,2,'Rotate both forks and compare.']],
   film:[[0,3],[1,1],[1,2],[2,2]],
   observe(a,b){const clade=b===3||(b<2&&b===a%2),n=clade?members[b].length:4;
     return state(a,b,[['Selected',members[b]],['Descendants at common root',n],['Missing tips',n-members[b].length],['Clade?',clade?'Yes':'No']],
       'A selected set of tips represents a clade when its most recent common ancestor has no other descendants in this tree. Turning a branch changes its position on the page only.','Rotate the sisters and count omitted tips.',{clade});},
   paint:({a,b,clade},s)=>['Selected · '+members[b],intro(s,'Follow the selected branches',clade?'Complete clade':'Descendants omitted'),ancestry([trees[0],trees[1],'BADC'][a],members[b],s)],
   guide:number('The least inclusive branch containing a group has eight tips. The group selects six of them. Count the omitted descendants.',2,'tips','Subtract the selected tips from all descendants.','Count the entire branch.')
 },(i,rev)=>{
   const x=i+4,y=2*i+5,k=(i+(rev?1:0))%3;
   return specimen('At a fork, '+x+' tips descend on the left and '+y+' on the right. A proposed group includes every left tip and '+(y-k)+' right tips.'+(rev?' The diagram is redrawn with the children reversed.':''),
     number('How many omitted tips descend from the group’s most recent common ancestor?',k,'tips','The group spans both children. Subtract selected tips from all descendants.','Count across both sides of the fork.'),
     claim(i,'Does this group form a clade?','Yes, every descendant is represented.|No, at least one descendant is missing.|Impossible to decide from the tip counts.',Number(k>0),
       'The common ancestor is the fork because both branches are represented. Rotation has no effect.','Ask whether every descendant is present.'));
 });
 lessons(54,{
   title:'One origin or two',goal:'Compare the minimum number of gains of a character on independent supplied trees under a no-loss model.',
   prediction:opts(2,'A trait is absent at the root. Under a no-loss model, which observation allows a single gain?','All and only the descendants of one branch have it.|Two tips have it but each has a sister without it.|Every branch with the trait has lost it.','One gain must account for all and only the positive tips.','Check the complete descendant set.'),
   reason:opts(0,'Why use an independently supplied tree?','The character can be compared with separate relationship evidence.|A key always gives the correct tree.|Fewer changes prove the tree is true.','Counting gains evaluates a pattern under a model. It cannot prove a tree.','Avoid using a shape to prove its own grouping.'),
   controls:shapeControls,trials:[[0,0,'Mark a gain on the shared branch.'],[0,1,'Separate the narrow tips.'],[2,1,'Compare an alternative topology.']],
   film:[[2,1],[0,0],[1,2],[1,1]],
   observe:(a,b)=>state(a,b,[['Branches',pairText(trees[a])],['Narrow blades',pairs[b]],['Minimum gains',match(a,b)?1:2],['Losses allowed','No']],
     'The root is broad, with no later losses of the narrow state. Gold diamonds on branches mark one minimum assignment. Sister tips can inherit one gain. Across the two main branches each narrow tip needs a separate gain.','Compare the number of events for the same tips on different trees.'),
   paint:({a,b},s)=>['Narrow · '+pairs[b],intro(s,'Locate each gain','Minimum gains · '+(match(a,b)?1:2)),ancestry(trees[a],pairs[b],s,3)],
   guide:number('A and B are sisters, as are C and D. Only A and C have the trait. Root absent, no losses. How many gains are necessary?',2,'gains','A single gain would include a tip missing the character.','Trace the two different parent branches.')
 },(i,rev)=>{
   const a=i%3,b=(a+1)%3,k=(Math.floor(i/3)+Number(rev))%3,n=2*i+3;
   return specimen('After '+n+' independently documented gains elsewhere, one separate four-tip subtree remains. Its root lacks the trait and losses are forbidden. Only '+pairs[k]+' show it. Tree X pairs '+pairText(trees[a])+'. Tree Y pairs '+pairText(trees[b])+'.',
     number('Minimum gains across the whole history using tree '+(rev?'Y':'X')+'?',n+(k===(rev?b:a)?1:2),'gains','Add one if the positive tips are sisters in this tree. Otherwise add two.','Include the gains elsewhere.'),
     claim(i,'Which tree requires fewer gains?','Tree X.|Tree Y.|They tie.',k===a?0:k===b?1:2,
       'Under this model one shared gain reaches both affected sisters. Neither topology is proved by this one character.','Compare sister pairs.'));
 });
 // A published treatment is an input. A changed treatment never erases a historical record.
 const editions=['First','Second','Third'];
 const codes=['K','L','M'];
 const redirect=[['K','K','M'],['K','L','L'],['M','L','M']];
 const mapping=(a,b)=>redirect[a].map((n,j)=>n===redirect[a][b]?codes[j]:'').join('');
 const editionWords='The first account groups K and L under K. The second groups L and M under L. The third groups K and M under M. The remaining name is accepted separately.';
 lessons(61,{
   title:'Which name is accepted here?',goal:'Follow a synonym to its accepted entry within a specified treatment.',
   prediction:opts(2,'In one treatment two names refer to one accepted taxon. How many accepted taxa does this link represent?','One.|Two.|None.','The treatment links the names to the same accepted entry.','Count the entry rather than the labels.'),
   reason:opts(1,'Why keep the original name on an old record?','It preserves the history of the determination.|It forces every later account to agree.|It automatically wins under every revision.','Name use and taxon boundaries may change. Preserve the original determination and how it was interpreted.','Consider how an earlier edition could be reconstructed.'),
   controls:[['Account',editions],['Source name',codes]],trials:[[0,1,'Trace L in the first account.'],[1,1,'Switch editions.'],[1,2,'Compare the two source names.']],
   film:[[0,0],[0,1],[1,1],[2,0]],
   observe:(a,b)=>state(a,b,[['Source code',codes[b]],['Accepted code',redirect[a][b]],['Linked codes',mapping(a,b)],['Status of source',codes[b]===redirect[a][b]?'Accepted':'Synonym']],
     'Letters abbreviate different fictional botanical names. '+editionWords+' This is an index to those specific taxonomic views, not a general priority rule.','Track one original label across accounts.'),
   paint:({a,b},s)=>[editions[a]+' account','Original  →  Accepted',
     many(3,j=>{const x=151+249*j,on=b===j,z=codes.indexOf(redirect[a][j]),u=151+249*z;
       return ribbon(x,124,154,codes[j],on?Gold:Gray)+arrow(x,161,u,287,on?Gold:Gray,5)+
         (z===j?ribbon(u,333,181,redirect[a][j],Cyan):'')+
         (on?beacon(x+(u-x)*s.glide,161+126*s.glide,Gold):'');
     })],
   guide:opts(2,'L is listed as a synonym of K in this edition. Which code indexes both records here?','K.|L.|A new code.','Use the accepted code named in the treatment.','Find the direction of the link.')
 },(i,rev)=>{
   const a=(i+(rev?1:0))%3,b=rev?2:1,n=i+6,extra=i+2;
   return specimen(editionWords+' The '+editions[a].toLowerCase()+' edition lists '+n+' distinct taxa with accepted names plus one synonym per taxon. '+(rev?'An addendum includes '+extra+' additional, distinct synonyms. ':'')+'Focus on source '+codes[b]+'.',
     number(rev?'How many names are indexed if all accepted names and all synonyms are distinct?':'How many indexed names are there, including one distinct synonym per taxon?',2*n+(rev?extra:0),'names','Count each accepted name and its distinct synonym, including additional entries if given. Synonyms do not increase the taxon count.','Start with two names per accepted entry, then check for additions.'),
     claim(i,rev?'Which name indexes the source in this edition, ignoring earlier links?':'What is its accepted code here?',codes.join('|'),codes.indexOf(redirect[a][b]),
       'Follow the link for the named account. An unlinked code remains accepted.','Check which edition is in use.'));
 });
 const sets=['All records','Entire edge','Toothed edge'];
 const plates=(x,y,n,kind,c)=>many(n,j=>board(x+94*(j%3),y+114*Math.floor(j/3),76,98)+leaf(x+38+94*(j%3),y+87+114*Math.floor(j/3),72,0,kind,0,c));
 lessons(62,{
   title:'One flora, two treatments',goal:'Separate changes in a classification from changes to the records themselves.',
   prediction:opts(0,'A later treatment splits one group into two without new observations. Which total stays fixed?','The number of original records.|The number of accepted groups.|The number of names used in each edition.','Redrawing group boundaries can leave the underlying records unchanged.','Focus on individual accessions.'),
   reason:opts(2,'What is needed to move a record into a narrower group?','Evidence for the distinguishing character.|A newer date alone.|More copies of its old name.','A broad label alone need not identify the narrower taxon.','Find the distinguishing criterion.'),
   controls:[['Treatment',['Combined','Separate']],['Filter',sets]],
   trials:[[0,0,'Count records under one label.'],[1,0,'Split by edge.'],[1,1,'Keep only the entire edges.']],
   film:[[0,0],[0,1],[1,0],[1,2]],
   observe:(a,b)=>state(a,b,[['Selected records',[9,5,4][b]],['Represented groups',a&&!b?2:1],['Archive total',9]],
     'Nine distinct plates retain their original numbers. The combined account groups them as X. The split account distinguishes entire edges as Y and toothed edges as Z. Filtering changes what is visible, not the archive.','Vary the account while holding the filter fixed.'),
   paint:({a,b},s)=>[sets[b],a?'Separate treatment':'Combined treatment',
     (a?panel(63,81,328,282)+panel(409,81,328,282):panel(63,81,674,282))+
       many(2,j=>'<g opacity="'+(b&&b!==j+1?.18:1)+'">'+tag(226+j*346,116,a?'YZ'[j]:'X',a&&j?Gold:Cyan)+plates(94+j*346,132,5-j,j,a&&j?Gold:Sage)+'</g>')+scan(145,375,510,s)],
   guide:number('Twelve records in one group become two groups after a split. Seven are assigned to the first, and all are placed exactly once. Count the second group.',5,'records','A disjoint split preserves the archive total.','Use the complement.')
 },(i,rev)=>{
   const old=5*i+7,joins=1+(i%3),newGroups=2+((i+1)%4),total=7*i+72;
   return specimen('A catalog recognizes '+old+' groups across '+total+' distinct records. It splits one group into '+newGroups+' groups.'+(rev?' Separately, '+(joins+1)+' other groups merge into one.':'')+' No records are added or lost.',
     number('How many groups does the new treatment recognize?',old+newGroups-1-(rev?joins:0),'groups','Replace the old split group rather than adding all the new groups outright. A merge replaces its inputs with one group.','Track net changes in group count.'),
     opts(i,'What changed about the records themselves?','The grouping changed but the record total stayed fixed.|The split created new records.|Every old observation became invalid.','Count observations separately from recognized groups.','Read the record constraint.'));
 });
 const uncertainties=['A only','A or B','B only'];
 lessons(63,{
   title:'Keep the unresolved records',goal:'Bound a count when a character required by the current classification is missing.',
   prediction:opts(1,'An unreadable margin is the only distinction between two possible groups. What should the current catalog show?','An unresolved record with both candidates.|An automatic assignment to the first group.|A record of a smooth edge.','The observation cannot discriminate between the two candidates.','Do not equate missing with absent.'),
   reason:opts(0,'Why give an interval for the number in group A?','Unresolved records may or may not belong to A.|An interval guarantees equal numbers in each group.|The midpoint must be the true count.','The endpoints describe possibilities allowed by the evidence.','Try both extreme assignments.'),
   controls:[['Previously hidden edge',['Entire','Hidden','Toothed']],['Uncertain batch',['One plate','Two plates','Three plates']]],
   trials:[[1,0,'Leave a single record unresolved.'],[1,2,'Expand the ambiguous batch.'],[2,2,'Reveal toothed edges on all three.']],
   film:[[1,0],[0,0],[2,1],[1,2]],
   observe(a,b){const k=b+1,min=3+(a===0?k:0),max=3+(a===2?0:k);
     return state(a,b,[['New evidence',uncertainties[a]],['Minimum A',min],['Maximum A',max],['Unresolved',max-min]],
       'Three confirmed A plates are already filed. The current account assigns entire margins to A and toothed margins to B. The extra batch has the indicated visibility on every plate. The interval gives feasible counts, not probabilities.','Compare the lower and upper limits before and after the evidence changes.',{min,max});},
   paint:({a,b,min,max},s)=>['Three confirmed in A',intro(s,'Assess the additional plates','Possible A · '+min+' to '+max),
     many(b+1,j=>{const x=400+(j-b/2)*213;return board(x-90,85,180,223)+
       (a===1?rect(x-50,119,100,148,Deep,24,Gray,4)+tag(x,202,'?',White):leaf(x,280,166,0,a===2?1:0))+
       tag(x,352,uncertainties[a],Gold);})+scan(106,371,588,s)],
   guide:number('Five records definitely belong to A and three could belong to A or B. How many at most belong to A?',8,'records','The upper bound includes every still-compatible record.','Try assigning every unresolved record to A.')
 },(i,rev)=>{
   const n=5*i+19,h=i+3,k=2*i+6,r=i+2;
   return specimen(n+' original observations include '+h+' confirmed B records and '+k+' records unresolved between A and B. All others are confirmed A.'+(rev?' Later, '+r+' of the unresolved records are confirmed B.':''),
     number(rev?'Largest count of A still possible?':'Smallest possible count of A?',rev?n-h-r:n-h-k,'records','The lower bound uses confirmed A only. The upper bound excludes every now-confirmed B.','Consider both extreme assignments.'),
     opts(i,rev?'Does the narrower interval imply an equal chance for each total?':'Does the midpoint have to be the true total?',
       'No, the interval has no probability model.|Yes, the endpoints dictate the probability.|Yes, uncertainty is shared equally.',
       'These are logical bounds. They assign no likelihood to intermediate counts.','Distinguish feasibility from probability.'));
 });
 const newStatus=['Unresolved','Group Y','Group Z'];
 lessons(64,{
   title:'A revised island checklist',goal:'Apply a new treatment, reconcile duplicate labels and retain uncertain assignments with their history.',
   prediction:opts(1,'Two name slips point to the same accession. How many records should enter the revised tally?','One record with both slips preserved.|Two records, one per name.|None, because the names differ.','The accession indexes a single item even when its name changed.','Distinguish labels from accessions.'),
   reason:opts(0,'After a split, why preserve the earlier broad assignment on an unresolved record?','It records the supported history without inventing a narrower match.|It proves the record belongs to both new groups.|It replaces the missing observation.','The old label remains valuable as provenance. Mark the modern uncertainty explicitly.','Keep old evidence separate from a new interpretation.'),
   controls:[['Account',['Archive','Revised']],['Third accession',['Edge hidden','Entire edge','Toothed edge']]],
   trials:[[0,0,'Trace the four old slips.'],[1,0,'Revise with missing evidence.'],[1,2,'Add the observed toothed edge.']],
   film:[[0,2],[1,1],[0,0],[1,0]],
   observe:(a,b)=>state(a,b,[['Original slips',4],['Distinct accessions',3],['Record S3',a?newStatus[b]:'Group X'],['Assigned in selected account',a&&!b?2:3]],
     'Original slips K and L both point to S1. S2 and S3 each have one slip. They all previously belonged to X. The revision splits X by edge, with entire S1 assigned to Y and toothed S2 to Z. Missing evidence leaves S3 unresolved in the new account.','Keep each accession once and document the evidence for its new label.'),
   paint:({a,b},s)=>[a?'Revised account':'Archive account','S1 has two original labels',
     many(3,j=>{const x=161+j*239,e=j<2?j+1:b;
       return board(x-104,78,208,275)+tag(x,121,['S1 · K + L','S2 · K','S3 · L'][j],White)+
         (e?leaf(x,267,126,0,e-1):rect(x-41,145,82,110,Deep,14,Gray,3)+tag(x,214,'?',Gold))+
         tag(x,328,a?newStatus[e]:'Group X',a&&e===0?Gold:Cyan);
     })+scan(108,369,584,s)],
   guide:number('An old group has eleven slips. Two accessions have two slips each. Every other accession has one. After the split one accession is unresolved. How many receive definite new assignments?',8,'records','Remove one duplicate per pair and exclude the unresolved accession from definite assignments.','First count distinct accessions.')
 },(i,rev)=>{
   const total=7*i+28,d=i+3,h=2*i+4,n=i+5,r=i+2;
   return specimen('One archive group has '+total+' slips. '+d+' accessions have two slips each, the rest one each. The new treatment assigns entire edges to Y and toothed to Z. Of the distinct accessions, '+h+' are toothed, '+n+' have hidden edges and the rest are entire.'+(rev?' An addendum confirms entire edges on '+r+' of the hidden records.':''),
     number('How many definite Y accessions are there'+(rev?' after the addendum':'')+'?',total-d-h-n+(rev?r:0),'accessions',
       'Subtract one duplicate slip per pair, then remove the confirmed Z and still-hidden records.','Update the unresolved count before taking the complement.'),
     opts(i,'What should happen to the still-unresolved records?','Preserve the old group and flag both candidates.|Remove the slips permanently.|Assign all records to the majority.',
       'The evidence supports the older group and two possibilities in the new treatment.','Check which margins remain hidden.'));
 });
})(typeof window==='undefined'?globalThis:window);
