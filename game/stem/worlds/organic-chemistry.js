/* Organic Chemistry · A molecular atlas. All records are simulated.
   Standard valence, neutral closed shells and the explicit exceptions given. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'Start with a single carbon atom.|A neighboring atom shares a bond.|Now switch to a double bond.|How many hydrogen atoms still fit?',
  12:'The drawing hides several atom labels.|Follow one chain from its endpoint.|Check each corner and each branch.|How many carbons does it contain?',
  13:'Two structures contain the same elements.|Look closely at the oxygen atom.|Trace the bonds on each side.|Which functional group do they suggest?',
  14:'A sketch arrives without its formula.|Count the carbon framework first.|Check the oxygen and its neighbors.|Can you recover the missing hydrogens?',
  21:'Two models share one molecular formula.|Follow the longest carbon chain.|Now check every branching point.|Can a different viewpoint explain the difference?',
  22:'Look down the central carbon bond.|The back group can turn independently.|Watch the front and back bonds align.|Did the atoms change their neighbors?',
  23:'A carbon chain closes into a ring.|Small rings constrain the bond angles.|Larger rings can bend out of plane.|Can angles alone explain ring strain?',
  24:'The atlas contains two unfamiliar drawings.|Turn one drawing and follow its bonds.|Check how many neighbors each carbon has.|Are these drawings the same structure?',
  31:'A carbon carries four attachments.|Its reflection appears on the right.|One model turns toward the other.|Can all four labels line up?',
  32:'A ranking marks the four attachments.|Place the lowest priority behind the center.|Follow the other three in order.|Which direction does the sequence turn?',
  33:'This chain has two stereocenters.|Compare their labels one by one.|Only one center has changed here.|Is the second structure a mirror image?',
  34:'Two molecular models face the viewer.|Rotate the model on the right.|Check the order around the central carbon.|Does rotation ever reverse its handedness?',
  41:'Two drawings represent one charged group.|Trace the bond marks around carbon.|The oxygen atoms keep their places.|Where does the negative charge belong?',
  42:'A nearby group attracts electron density.|Trace the connecting single bonds.|Move the group farther along the chain.|How might distance affect its influence?',
  43:'Two acids share the same surroundings.|Compare their equilibrium measurements.|Now shift the acidity of the solution.|Which form becomes more abundant?',
  44:'Three records describe related acid groups.|One spreads charge over two oxygens.|Another has a nearby electron withdrawer.|Which comparison isolates that extra influence?',
  51:'An infrared trace records molecular vibrations.|Some features are broad and rounded.|Others form sharp valleys.|Which bonds fit these clues?',
  52:'A spectrum separates different hydrogen environments.|One signal contains several lines.|Compare the areas beneath the signals.|What do the areas tell us?',
  53:'A detector separates ions by mass and charge.|The tallest signal catches our eye.|Another marker identifies the intact ion.|Which reading gives the molecular mass?',
  54:'Two candidate structures share a formula.|Compare their predicted infrared features.|Now read the hydrogen signal areas.|Which candidate satisfies both records?',
  61:'Follow the neighboring orbitals along this chain.|Rotate one end around a single bond.|Watch what happens to their alignment.|Can electrons spread across the entire chain?',
  62:'A ring drawing shows alternating bonds.|Check for orbitals around the whole loop.|Then count the participating electrons.|Does this ring meet the aromaticity rule?',
  63:'Two mirror images enter the archive.|Their ordinary spectra look remarkably similar.|Try comparing them in another setting.|Which observation could distinguish the pair?',
  64:'A final record tests our assignment.|One clue rules out a different skeleton.|Two mirror images still fit.|What evidence would settle their identity?'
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
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','oc'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#oc'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U03-P02-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Organic Chemistry',lines:lines[n].split('|'),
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
 const H=i=>['','H','H₂','H₃','H₄'][i];
 const digits=x=>String(x).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
 const formula=(C,H,O=0)=>'C'+(C===1?'':digits(C))+'H'+(H===1?'':digits(H))+(O?'O'+(O>1?digits(O):''):'');
 const strut=(a,b,c=aqua,n=1)=>{
   const v=add(b,mul(a,-1)),offset=mul([-v[1],v[0]],8/Math.hypot(...v));
   return n===1?line(a,b,c,7):line(add(a,offset),add(b,offset),c,5)+line(add(a,mul(offset,-1)),add(b,mul(offset,-1)),c,5);
 };
 const wire=(p,c=aqua)=>p.slice(1).map((b,i)=>strut(p[i],b,c)).join('');
 const chain=(n,x=400,y=215,d=96)=>seq(n).map(i=>[x+(i-(n-1)/2)*d,y+(i%2?1:-1)*d*.28]);
 const polygon=(n,x=400,y=214,r=126)=>seq(n).map(i=>rotation([x,y],-90+i*360/n,r));
 const loop=(p,c=aqua)=>wire(p.concat([p[0]]),c);
 const notify=(k,u,pts)=>fade(circle(pts[k%pts.length],42+12*u,amber,'none',5),1-.45*u);
 const marked=(pts,t,c=amber)=>{
   const j=Math.min(pts.length-2,Math.floor(t*(pts.length-1)));
   return point(mix(pts[j],pts[j+1],t*(pts.length-1)-j),c);
 };
 const labels=()=>sel('labels','Carbon labels',['Skeletal','Carbon dots','Hydrogen counts']);
 function skeleton(nodes,edges,mode,order,special){
   const tally=nodes.map(()=>0);
   const body=edges.map(([a,b,n=1])=>{tally[a]+=n;tally[b]+=n;return strut(nodes[a],nodes[b],aqua,n);}).join('');
   const names=nodes.map((p,i)=>{
     if(special?.[i])return badge(p,special[i],ruby,special[i].length>1?34:26);
     return mode===0?'':mode===1?circle(p,12,white,glass,4):badge(p,'C'+H(4-tally[i]),amber,34);
   }).join('');
   return body+names+(order!==undefined?marked(nodes,order):'');
 }
 const links=n=>seq(n-1).map(i=>[i,i+1]);
 const select=(i,ask,key,keys,why,clue)=>Q(i,ask,key,...keys.filter(k=>k!==key),why,clue);
 const boolean=(i,ask,ok,why,clue)=>Q(i,ask,ok?'Yes':'No',ok?'No':'Yes','Insufficient evidence',why,clue);
 const valence=i=>Q(i,'How is the remaining hydrogen count found for a normal neutral carbon?',
   'Subtract its other bond orders from four.','Subtract only the number of drawn lines from eight.','Give every carbon four hydrogens.',
   'A double bond occupies two of the four ordinary bonding units of carbon.','Count shared pairs, including multiple bonds.');
 const notation=i=>Q(i,'Which marks normally stand for unlabeled carbon atoms?',
   'Vertices and line ends','Only horizontal segments','All empty spaces near the chain',
   'Each unlabeled corner or end is carbon. Labels for other elements replace an implicit carbon at that position.','Trace the path one vertex at a time.');
 run(11,'A carbon in close view','Use ordinary neutral valence to infer hydrogens at a marked carbon.',
   Q(1,'Replace a single carbon bond by a double bond. How many fewer hydrogens fit at each end?',
     'One','Two','None','One extra shared pair occupies one more bond at each end.','Check each end separately.'),valence(0),
   [range('sites','Carbon neighbors',['One','Two','Three']),sel('order','Right bond',['Single','Double'])],
   [T('Give the center two single bonds to carbon.',{sites:1,order:0}),T('Double the right bond.',{sites:1,order:1}),T('Add another carbon neighbor.',{sites:2,order:1})],
   v=>{const d=1+(v.sites||0),o=v.order?2:1,h=5-d-o;
     return lab({d,o,h},[['Carbon neighbors',d],['Order sum without H',d+o-1],['Hydrogens at center',h]],
       'Trace the bonds around the highlighted carbon.','Use neutral, closed-shell carbon with ordinary valence four. An attached hydrogen contributes one bond. This is a connectivity drawing, with angles chosen for legibility.');},
   N('One double bond and one single bond to carbon. How many hydrogens remain at that center?',1,'H atoms','The bond orders sum to three.','Subtract from four.'),
   (i,rev)=>{const n=4+i,d=1+i%3,o=rev?2:1;
     return story(`A neutral open chain has ${n} carbon atoms. A marked carbon has ${d} carbon ${d===1?'neighbor':'neighbors'}. ${rev?'Exactly one bond there is double. The rest are single.':'All carbon bonds are single.'} Only hydrogen fills unused valences.`,
       N('Hydrogens on the marked carbon?',5-d-o,'H atoms','Subtract the carbon bond orders from four.','Include both units of any double bond.'),
       N('How many hydrogens would the whole acyclic molecule have if all bonds were single?',2*n+2,'H atoms','An acyclic saturated hydrocarbon has 2n + 2 hydrogens.','Count the entire framework in the hypothetical saturated case.'),valence(i));},
   ({intro,k,u,m})=>{
     const d=intro?[0,1,1,2][k]:m.d,o=intro?k>=2?2:1:m.o,h=5-d-o,center=[400,210];
     const C=seq(d).map(j=>rotation(center,[0,218,142][j],166)),hydrogen=seq(h).map(j=>rotation(center,d===0?45+90*j:
       d===1?[270,90,180][j]:d===2?[90,288][j]:270,123));
     return C.map((p,j)=>strut(center,p,aqua,j===0?o:1)+badge(p,j===0&&o===2?'CH₂':'CH₃',aqua,41)).join('')+
       hydrogen.map(p=>line(center,p,white,5)+badge(p,'H')).join('')+badge(center,'C',amber,35)+
       (intro?fade(circle(center,38+23*u,amber,'none',4),1-u):'')+label(400,417,'Marked carbon',amber);
   });
 function branched(n,branch){
   const points=chain(n),edges=links(n);
   for(let j=0;j<branch;j++){
     const base=j===0?1:n-2;
     edges.push([base,points.length]);
     points.push(add(points[base],[0,base%2?99:-99]));
   }
   return {points,edges};
 }
 run(12,'The missing labels','Read branches, endpoints and implicit carbons in a line drawing.',
   Q(0,'Three connected straight segments in a zigzag have how many carbon vertices including ends?','Four','Three','Two',
     'There are two ends and two corners.','Count endpoints too.'),notation(1),
   [range('span','Main chain',['4 carbons','5 carbons','6 carbons']),sel('branches','One-carbon branches',['None','One','Two']),labels()],
   [T('Put two branches on the four-carbon chain.',{span:0,branches:2,labels:0}),T('Reveal the carbon dots.',{span:0,branches:2,labels:1}),T('Check the implicit hydrogens.',{span:0,branches:2,labels:2})],
   v=>{const n=4+(v.span||0),b=v.branches||0;
     return lab({n,b,L:v.labels||0},[['Main path',n],['Extra end carbons',b],['Total carbon atoms',n+b],['Formula',formula(n+b,2*(n+b)+2)]],
       'Hide labels, follow the zigzag and verify each branch.','An open chain with no loops has one more carbon than carbon-carbon connections. Saturated acyclic hydrocarbons have 2n + 2 hydrogens for n carbons.');},
   N('A five-carbon chain has two extra one-carbon branches. Carbon count?',7,'atoms','Each branch adds its own end.','Count branch points only once.'),
   (i,rev)=>{const a=4+i,b=1+i%2,n=a+1+b;
     return story(`A saturated open-chain carbon sketch has ${a} segments on its main path plus ${b} extra single-segment carbon ${b===1?'branch':'branches'}. ${rev?'An artist redraws the same chain with its endpoints reversed.':''}`,
       N(rev?'Total implied hydrogens?':'Total carbon count?',rev?2*n+2:n,'atoms','Add both main endpoints and all interior corners, then include the branches. An open saturated framework has 2n + 2 hydrogens.','Identify the atom count before filling valences.'),notation(i));},
   ({intro,k,u,m})=>{const n=intro?5:m.n,b=intro?2:m.b,{points:p,edges:e}=branched(n,b);
     return skeleton(p,e,intro?[0,0,1,2][k]:m.L)+(intro?notify(k,u,[p[0],p[2],p[5],p[6]]):'')+label(400,427,intro?'Carbon framework':'Main chain '+n+'   ·   branches '+b,amber);});
 const functions=['Alcohol','Ether','Ketone'];
 const groupRule=i=>Q(i,'What distinguishes an alcohol from an ether in these saturated samples?',
   'An alcohol oxygen has a hydrogen attached.','Every oxygen must carry a double bond.','Only the carbon count matters.',
   'An alcohol has C–O–H. A simple ether has C–O–C.','Inspect both neighbors of the oxygen.');
 function fragment(j,L,u){
   const p=chain(4,400,190,126);
   const q=j===2?[p[0],p[1],p[2],add(p[1],[0,111])]:p;
   return skeleton(q,j===2?[[0,1],[1,2],[1,3,2]]:links(4),L,undefined,{[j===1?2:3]:j===0?'OH':'O'})+
     (u===undefined?'':notify(j===1?2:3,u,q));
 }
 run(13,'Follow the oxygen','Distinguish alcohol, ether and ketone groups by local bonding.',
   Q(1,'What does an oxygen joined by single bonds to two saturated carbons suggest here?','Ether','Ketone','Alcohol',
     'The oxygen bridges two carbon groups.','Inspect the two single bonds.'),groupRule(1),
   [sel('group','Sample',['A','B','C']),labels()],
   [T('Reveal all carbon groups in A.',{group:0,labels:2}),T('Compare B.',{group:1,labels:2}),T('Compare C.',{group:2,labels:2})],
   v=>{const j=v.group||0;return lab({j,L:v.labels||0},[['Oxygen pattern',['C–O–H','C–O–C','C=O between carbons'][j]],['Family',functions[j]],['Formula',j===2?'C₃H₆O':'C₃H₈O']],
     'Compare A and B before examining the double bond in C.','These neutral compounds contain one oxygen. A ketone has a carbonyl carbon bonded to two other carbons. The ketone oxygen itself has only one carbon neighbor.');},
   Q(1,'Which group has a carbonyl carbon with two carbon neighbors?','Ketone','Alcohol','Ether','A ketone contains C=O.','Inspect the atom attached to oxygen.'),
   (i,rev)=>{const j=(i+Number(rev))%3,n=3+i;
     return story(`A chain has ${n} carbons and one oxygen. ${rev?['O has one hydrogen and one saturated carbon neighbor.','O has two saturated carbon neighbors and no hydrogen.','O has one double bond to an interior carbon.'][j]:['The local drawing is C–O–H on saturated carbon.','The saturated fragment is C–O–C.','The local drawing is C–C(=O)–C.'][j]}`,
       select(i,'Which family fits?',functions[j],functions,'Use both oxygen bond order and neighboring atoms.','Distinguish an O–H group from a bridge.'),groupRule(i));},
   ({intro,k,u,m})=>fragment(intro?[0,1,2,1][k]:m.j,intro?k<2?0:2:m.L,intro?u:undefined)+label(400,422,intro?'Oxygen neighborhood':'Sample '+'ABC'[m.j]));
 run(14,'The missing inventory','Compute hydrogen counts for an oxygen-containing graph with a ring or double bond.',
   Q(2,'Close an open saturated carbon chain with one more carbon bond. How many hydrogens are displaced?','Two','One','None',
     'Both connected ends use one more bond.','Check the valence at each end.'),valence(2),
   [range('size','Carbon atoms',['3','4','5']),sel('form','Drawing',['Open alcohol','Terminal carbonyl','Oxygen in ring']),labels()],
   [T('Inspect an open four-carbon alcohol.',{size:1,form:0,labels:0}),T('Add the terminal carbonyl instead.',{size:1,form:1,labels:0}),T('Compare the oxygen ring with labels.',{size:1,form:2,labels:2})],
   v=>{const n=3+(v.size||0),j=v.form||0,h=2*n+(j?0:2);
     return lab({n,j,L:v.labels||0},[['C and O counts',n+' and 1'],['Hydrogens on oxygen',j?0:1],['Hydrogens on carbon',h-(j?0:1)],['Formula',formula(n,h,1)]],
       'Compare the carbonyl with the ring at fixed carbon count.','In these connected neutral structures, carbon contributes four available bonds and oxygen two. Each unit of bond order between non-hydrogen atoms uses two of these. Hydrogen fills the remainder.');},
   N('Four carbons, one oxygen and five single bonds between these atoms. Hydrogen count?',8,'H atoms','Eighteen available units minus ten leaves eight.','Each heavy-atom bond uses two units.'),
   (i,rev)=>{const c=4+i,o=1+i%3,j=1+i%2,b=c+o-1+j;
     return story(rev?`A connected neutral molecule contains ${c} carbons, ${o} oxygen ${o===1?'atom':'atoms'} and ${2*c+2-2*j} hydrogens. Use ordinary valences.`:
       `A neutral framework has ${c} carbons and ${o} oxygen ${o===1?'atom':'atoms'}. The bond-order sum between these atoms is ${b}. Only hydrogen is missing.`,
       N(rev?'Bond-order sum excluding bonds to H?':'Total hydrogen atoms?',rev?b:2*c+2-2*j,rev?'bond units':'H atoms','The hydrogen count equals four times C plus twice O minus twice the heavy-atom bond-order sum.','Count both ends of every bond.'),notation(i));},
   ({intro,k,u,m})=>{const n=intro?4:m.n,j=intro?[0,0,1,2][k]:m.j,p=j===2?polygon(n+1):chain(n+1),e=links(n+1);
     if(j===2)e.push([n,0]);else if(j===1)e[n-1].push(2);
     return skeleton(p,e,intro?k<2?0:2:m.L,undefined,{[n]:j===0?'OH':'O'})+
       (intro?notify(k,u,p):'')+label(400,425,'One oxygen',amber);
   });

 // 2 · Compare connectivity with rotation about a single bond.
 const connection=i=>Q(i,'Which observation establishes different connectivity?',
   'A carbon has three carbon neighbors only in one drawing.','One chain points left.','The page was turned over.',
   'Rigid motion preserves which vertices are bonded and their numbers of neighbors.','Ignore the orientation of the page.');
 const degree=(n,b)=>b===0?2:b===1?3:4;
 function isomer(j,n,x,t=0){
   const p=chain(n-j,x,219,56),e=links(n-j);
   for(let k=0;k<j;k++){e.push([1,p.length]);p.push(add(p[1],[0,k?-93:93]));}
   return group(skeleton(p,e,1),pos(x,219,t)+' translate('+(-x)+' -219)');
 }
 run(21,'The branch point','Distinguish a shared molecular formula from a shared carbon skeleton.',
   Q(0,'Two open saturated structures have five carbons. Must they be identical?','No, they can branch differently.','Yes, their carbon counts agree.','Only if all labels are hidden.',
     'Different connections can give the same atom counts.','Locate each branch point.'),connection(1),
   [sel('sample','Second skeleton',['Straight','One branch','Two at one site']),range('n','Total carbons',['5','6'])],
   [T('Compare one branch at five carbons.',{sample:1,n:0}),T('Put both branches at one carbon.',{sample:2,n:0}),T('Keep that pattern with six carbons.',{sample:2,n:1})],
   v=>{const j=v.sample||0,n=5+(v.n||0);
     return lab({n,j},[['Both formulas',formula(n,2*n+2)],['Longest paths',n+' and '+(n-j)],['Highest carbon degrees','2 and '+degree(n,j)],['Relation',j?'Constitutional isomers':'Same skeleton']],
       'Follow the longest uninterrupted carbon path in each drawing.','Dots represent carbon. The degree counts directly bonded carbon neighbors. Constitutional isomers have the same formula but different connections.');},
   N('A center holds four terminal methyl groups. How many carbon atoms?',5,'C atoms','Count the center too.','One central carbon plus all four ends.'),
   (i,rev)=>{const n=5+i,b=i%2+1;
     return story(`Two saturated acyclic hydrocarbons each have ${n} carbons. The first is straight. The second has a chain of ${n-b} with ${b} methyl ${b===1?'branch':'branches'} at its second carbon. ${rev?'A drawing of the second chain is reversed.':''}`,
       N(rev?'Number of terminal carbons in the second?':'Maximum carbon degree of the second?',2+b,rev?'C atoms':'neighbors','The branch site has two chain neighbors plus its branches. Each added branch supplies a terminal carbon.','Start with the original two ends.'),
       Q(i,'How are the pair related?','Constitutional isomers','One structure viewed from opposite ends','Different formulas',
         'The total counts agree but branching differs.','Reversal preserves the neighbor graph.'));},
   ({intro,k,u,m})=>{
     const n=intro?5:m.n,j=intro?[0,1,2,1][k]:m.j;
     return isomer(0,n,205)+isomer(j,n,595,intro?25*sin(u*180):0)+label(205,83,'Reference')+label(595,83,'Comparison',amber)+label(400,424,formula(n,2*n+2));
   });
 const spinRule=i=>Q(i,'What survives a rotation about this carbon single bond?',
   'The complete connectivity','Every dihedral angle','Only the number of carbons',
   'A conformational change keeps the bonds and changes the spatial arrangement.','Distinguish a twist from moving a substituent to another carbon.');
 const rotamer=a=>a%120===0?'Eclipsed':a%60===0?'Staggered':'Intermediate';
 function newman(a,turn){
   const p=[400,212],draw=(r,t,c,front)=>seq(3).map(i=>{
     const b=rotation(p,t+120*i,r);
     return line(front?p:rotation(p,t+120*i,80),b,c,7)+(front?point(b,c):mark(b,c));}).join('');
   return circle(p,82,amber,navy,5)+draw(150,a+turn,amber,false)+draw(109,turn,aqua,true)+point(p,white);
 }
 run(22,'Down the bond','Identify eclipsed and staggered ethane conformations in a Newman projection.',
   Q(3,'When the back bonds align behind the front ones, which conformation is shown?','Eclipsed','Staggered','A different carbon skeleton',
     'In an eclipsed Newman projection the projected bond directions coincide.','Look for overlapping directions.'),spinRule(0),
   [range('twist','Back rotation',['0°','30°','60°','90°','120°','180°']),sel('turn','Camera rotation',['0°','45°'])],
   [T('Turn the back group by 60°.',{twist:2,turn:0}),T('Rotate the whole view.',{twist:2,turn:1}),T('Turn the back group to 120°.',{twist:4,turn:1})],
   v=>{const a=pick(v,'twist',[0,30,60,90,120,180]),t=v.turn?45:0;
     return lab({a,t},[['From an eclipsed start',a+'°'],['Arrangement',rotamer(a)],['Connectivity','Ethane throughout']],
       'Front hydrogens have dots. Back hydrogens have diamonds. The first back hydrogen is tagged.',
       'View along the C–C axis. Each carbon carries three equally spaced hydrogen directions in this projection. Eclipsed directions repeat every 120°. A 60° offset gives the lowest-energy staggered arrangement of isolated ethane.');},
   N('Starting eclipsed, smallest positive turn to staggered ethane?',60,'°','Move halfway to the next eclipsed alignment.','One full repeat is 120°.'),
   (i,rev)=>{const a=30*(1+i),b=rev?30*(1+i%4):0,x=a+b;
     return story(`In ethane, start eclipsed and rotate the rear group ${a}° relative to the front. ${rev?'Add a further '+b+'° in the same direction.':'Turn the whole page by 30°.'}`,
       N('Final offset reduced to [0°, 120°)?',x%120,'°','Discard whole 120° repeats of the ethane geometry.','Ignore a rotation of the page.'),
       select(i,'Final arrangement?',rotamer(x),['Eclipsed','Staggered','Intermediate'],'Zero gives alignment, sixty degrees gives maximum staggering.','Inspect the reduced angle.'),spinRule(i));},
   ({intro,k,u,m})=>{const a=intro?(k+u)*60:m.a,t=intro?0:m.t;
     return newman(a,t)+circle(rotation([400,212],a+t,150),20,white,'none')+label(112,165,'Front',aqua)+label(692,165,'Back',amber)+label(400,431,intro?'Along C–C':'Back '+a+'°');});
 const ringRule=i=>Q(i,'Why can angle deviation alone miss ring strain?',
   'Torsional and close-contact effects also matter.','All rings are flat.','Bond angles have no energetic effect.',
   'A ring can reduce eclipsing by puckering, sometimes at an angle cost.','Compare more than the polygon interior angles.');
 const chair=n=>n===6?'Six-membered chair':'Planar sketch';
 run(23,'A ring in perspective','Compare ideal polygon angles with a puckered six-membered chair model.',
   Q(1,'Does a flat regular hexagon give the ideal tetrahedral angle?','No, its interior angle is 120°.','Yes, all six-membered rings are planar.','No, it has ninety-degree corners.',
     'The ideal tetrahedral angle is about 109.47°.','Consider the corners of a regular hexagon.'),ringRule(1),
   [sel('ring','Idealized ring',['Flat three','Flat four','Flat five','Flat six','Chair six']),range('camera','Tilt',['20°','45°','65°'])],
   [T('Inspect the flat six-membered ring.',{ring:3,camera:0}),T('Compare the chair.',{ring:4,camera:0}),T('Tilt to see the pucker.',{ring:4,camera:2})],
   v=>{const j=v.ring||0,n=Math.min(6,j+3),angle=j===4?deg(Math.acos(-1/3)):180-360/n,tilt=pick(v,'camera',[20,45,65]);
     return lab({j,n,tilt},[['Carbon count',n],['Interior bond angle',two(angle)+'°'],['Absolute deviation',two(Math.abs(angle-deg(Math.acos(-1/3))))+'°']],
       'Compare the flat reference with the chair while keeping the carbon count fixed.',
       'Flat regular polygons are reference geometries. Real four- and five-membered rings generally pucker. A regular hexagon with alternating heights ±radius/√32 models an ideal tetrahedral chair. Angle deviation is only one source of strain.');},
   N('A planar equilateral triangle has what interior angle?',60,'°','Divide 180° equally by three.','Use the angle sum.'),
   (i,rev)=>{const a=two(65+i*.05),b=rev?two(120+i%4):109.5;
     return story(`An idealized ring model gives a local C–C–C angle of ${a}°. Use a 109.5° tetrahedral reference. ${rev?'A second model gives '+b+'°. Compare only angle deviations.':''}`,
       N(rev?'Absolute deviation of the second model?':'Absolute deviation of the first model?',two(Math.abs((rev?b:a)-109.5)),'°','Measure unsigned distance from the reference angle.','Use absolute difference.'),ringRule(i));},
   ({intro,k,u,m})=>{
     const n=intro?[3,4,6,6][k]:m.n,tilt=intro?20+40*u:m.tilt,seat=intro?k>=2:m.j===4;
     const p=seq(n).map(j=>{
       const a=360*j/n+23,h=seat?(j%2?1:-1)*141/Math.sqrt(32):0;
       return [400+141*cos(a),220+141*sin(a)*cos(tilt)-h*sin(tilt)];
     });
     return loop(p)+p.map((v,j)=>circle(v,19,seat&&j%2?amber:aqua,seat&&j%2?'@brass':glass)).join('')+
       label(400,54,seat?chair(n):'Planar reference')+label(400,430,n+' carbons  ·  tilt '+tenth(tilt)+'°',amber);
   });
 const identity=i=>Q(i,'What is a conclusive test for the same carbon skeleton?',
   'A one-to-one atom matching that preserves every edge.','Equal molecular formulas alone.','Equal counts of the busiest carbon alone.',
   'Check every neighbor relation. Equal degrees alone can occur in different graphs.','Try a full relabeling.');
 function branchDrawing(x,site,t){
   const p=chain(6,0,0,54),e=links(6);
   e.push([site,p.length]);p.push(add(p[site],[0,site%2?87:-87]));
   return group(skeleton(p,e,1),pos(x,211,t));
 }
 run(24,'Match the frameworks','Test equivalent drawings by reversing a chain and matching every neighbor.',
   Q(2,'Is a branch on carbon two of a six-carbon path equivalent to a branch on carbon five?', 'Yes, number from the opposite end.','No, numbers always distinguish structures.','Only if a bond is broken.',
     'Path reversal maps two to five.','Count steps from the nearer end.'),identity(0),
   [sel('site','Branch on right path',['Carbon 2','Carbon 3','Carbon 4','Carbon 5']),range('view','Page rotation',['0°','90°','180°'])],
   [T('Attach the branch to carbon five.',{site:3,view:0}),T('Turn that drawing halfway.',{site:3,view:2}),T('Move the branch to carbon four.',{site:2,view:2})],
   v=>{const site=1+(v.site||0),t=90*(v.view||0),near=Math.min(site,5-site);
     return lab({site,t},[['Both formulas','C₇H₁₆'],['Left branch to nearer end','1 bond'],['Right branch to nearer end',near+(near===1?' bond':' bonds')],['Relation',near===1?'Same connectivity':'Different connectivity']],
       'Find a rotation that overlays both frameworks. Compare the lengths of the three arms.','Each tree has one branch point, one single-carbon branch and a path of six. Match the three arm lengths up to reordering. A complete match gives the same graph.');},
   N('On a six-carbon path, what is carbon two called from the other end?',5,'position','A reversed position is length plus one minus the original position.','The original first becomes sixth.'),
   (i,rev)=>{const n=i+7,p=rev?3:2,q=n+1-p-(i%2);
     return story(`Each structure has a path of ${n} carbons plus a methyl branch. Drawing A attaches it at carbon ${p}, and drawing B at carbon ${q}. ${rev?'The page holding B is also rotated.':''}`,
       N('Position in A counted from the other end?',n+1-p,'position','Reverse the numbering along the same path.','The two indices add to path length plus one.'),
       boolean(i,'Do the carbon skeletons match?',q===n+1-p,'The three branch arms must match after relabeling. A page rotation preserves arm lengths.','Compare position under both possible numberings.'),identity(i));},
   ({intro,k,u,m})=>branchDrawing(198,1,0)+branchDrawing(600,intro?k===2?3:4:m.site,intro?(k+u)*90:m.t)+
     label(198,53,'Path A')+label(600,53,'Path B',amber)+label(400,428,intro?'Match every bond':'Right branch at carbon '+(m.site+1)));

 // 3 · In the right-handed world x points right, y up, z toward the eye.
 // With ligand 4 behind the center, 1→2→3 is clockwise for R.
 const tetra=[0,1,2].map(i=>[Math.sqrt(8/9)*sin(120*i),Math.sqrt(8/9)*cos(120*i),1/3]).concat([[0,0,-1]]);
 function rotate([x,y,z],yaw,tilt,roll){
   const X=x*cos(yaw)+z*sin(yaw),Z=z*cos(yaw)-x*sin(yaw);
   const Y=y*cos(tilt)-Z*sin(tilt),q=Z*cos(tilt)+y*sin(tilt);
   return [X*cos(roll)-Y*sin(roll),Y*cos(roll)+X*sin(roll),q];
 }
 const oriented=(hand,yaw,tilt,roll)=>[0,hand==='R'?1:2,hand==='R'?2:1,3].map(i=>rotate(tetra[i],yaw,tilt,roll));
 function sphere([x,y],r,c){
   return circle([x,y],r,white,c,1.5)+circle([x+.05*r,y+.15*r],r*.82,c,navy,0).replace('<circle ','<circle opacity=".21" ')+
     fade(circle([x-.26*r,y-.29*r],r*.47,white,white,0),.32)+circle([x-.37*r,y-.37*r],r*.19,white,white,0);
 }
 const permutations=xs=>xs.length===1?[xs]:xs.flatMap(x=>permutations(xs.filter(y=>y!==x)).map(row=>[x,...row]));
 const seats=permutations([0,1,2,3]);
 function model3(x,v,names){
   const center=[x,218],pal=[ruby,names[1]==='Me'?amber:aqua,amber,white],anchors=[[0,-138],[129,0],[0,138],[-129,0]].map(a=>add(a,center));
   const pts=v.map(([a,b,d],j)=>({p:add(center,mul([a,-b],88/(1-.12*d))),d,j}));
   let map,score=Infinity;
   for(const a of seats){
     const cost=pts.reduce((s,{p},i)=>s+Math.hypot(...add(p,mul(anchors[a[i]],-1)))**2,0);
     if(cost<score){score=cost;map=a;}
   }
   const atoms=pts.slice().sort((a,b)=>a.d-b.d);
   const draw=({p,d,j})=>line(center,p,d<0?edge:white,d<0?8:12,d<0?'8 6':'none')+
     line(center,p,pal[j],4,d<0?'8 6':'none')+sphere(p,15+3*d,pal[j]);
   const labels=pts.map(({p,j})=>{
     const [a,b]=anchors[map[j]],width=names[j].length>2?90:63;
     const c=names[j]==='Me'?amber:pal[j];
     return line(p,[a,b],c,2.5,'4 5')+panel(a-width/2,b-21,width,43,c,navy)+label(a,b+10,names[j],white,28);
   }).join('');
   return circle(center,115,edge,'none',2)+atoms.filter(a=>a.d<0).map(draw).join('')+sphere(center,21,lilac)+
     atoms.filter(a=>a.d>=0).map(draw).join('')+labels;
 }
 const mirrorRule=i=>Q(i,'What can ordinary rotation change about a rigid tetrahedral model?',
   'The viewing direction only','Which groups are attached','Handedness at a fixed stereocenter',
   'Every proper rigid rotation preserves the oriented volume of four distinct labeled sites.','Compare a turn with a reflection.');
 const tetraNames=[['OH','Et','Me','H'],['OH','Me','Me','H'],['OH','CO₂H','Me','H']];
 const turns=()=>range('turn','Right model rotation',seq(13).map(i=>30*i+'°'));
 const turnDrag=({x,y})=>x>=.5&&y>.08&&y<.9?stepDrag('turn',13,x,.53,.97):null;
 function twins({intro,k,u,m},hand,example=0){
   const yaw=intro?90*(k+u):m.turn,names=tetraNames[intro?example:m.j];
   const A=oriented('R',18,20,9),B=oriented(hand,18+yaw,20,9);
   return model3(203,A,names)+model3(597,B,names)+line([400,47],[400,390],edge,2,'7 7')+
     label(202,426,'Reference',aqua)+label(599,426,'Turn '+tenth(yaw)+'°',amber);
 }
 const tetNote='Me means methyl and Et means ethyl. Solid bonds point toward you and dashed bonds recede. Dotted leaders connect labels. The groups are collapsed into labeled sites. ';
 run(31,'Four neighbors','Use distinct substituents to test a single tetrahedral center for chirality.',
   Q(1,'A saturated carbon has two identical methyl groups. Is it a chirality center in this model?','No','Yes','Only if viewed from below',
     'Swapping identical attachments creates no distinct configuration.','Check every attached group.'),mirrorRule(0),
   [sel('site','Center',['Butan-2-ol','Propan-2-ol','Lactic acid']),turns()],
   [T('Turn the butan-2-ol reflection 120°.',{site:0,turn:4}),T('Use propan-2-ol at that angle.',{site:1,turn:4}),T('Rotate it back to zero.',{site:1,turn:0})],
   v=>{const j=v.site||0,turn=30*(v.turn||0);
     return lab({j,turn,vertices:oriented('S',18+turn,20,9)},[['Attachments',tetraNames[j].join(', ')],['Distinct groups',j===1?3:4],['Superposable mirror',j===1?'Yes':'No']],
       'Drag horizontally across the right model or use the rotation control. Find the repeated group.',
       tetNote+'There is only one potential center here. With four different groups, the mirror image cannot be superposed by rigid motion. With two identical groups the mirror can match.');},
   N('A carbon has H, OH, methyl and methyl. How many distinct groups?',3,'groups','Both methyl groups count as one kind.','Compare entire attachments.'),
   (i,rev)=>{const a=2+i,b=a+Number(i%2===0);
     return story(`A tetrahedral carbon bears H, OH and two unbranched alkyl groups attached through their ends. They have ${a} and ${b} carbon atoms. ${rev?'The entire drawing is viewed from behind.':''}`,
       N('Distinct groups at the center?',a===b?3:4,'groups','Unbranched groups of equal length attached identically are identical.','Compare both complete chains.'),
       boolean(i,rev?'Is this model superposable on its mirror?':'Is this carbon a chirality center?',rev?a===b:a!==b,
         'A tetrahedral carbon with four different substituents is stereogenic here. No other stereochemical features are present.','Changing the view leaves group identity intact.'),mirrorRule(i));},
   data=>twins(data,'S'),turnDrag);
 const ranking=i=>Q(i,'Once priorities are assigned, which group should point away for direct reading?',
   'Priority four','Priority one','Whichever group looks largest on the screen',
   'With priority four behind, a clockwise 1→2→3 is R and a counterclockwise turn is S. Reverse the visual answer if four points toward you.','Rank runs from highest one to lowest four.');
 const rankCase=(i,rev)=>{
   const start=(47*i)%360,s=i%2?1:-1,front=rev;
   const angles=[0,1,2].map(j=>(start+360+j*120*s)%360);
   return story(`Priority four points ${front?'toward':'away from'} you. Clockwise bearings from twelve o’clock for priorities one, two and three are ${angles.join('°, ')}° in that order.`,
     Q(i,'Configuration?',(s>0)!==front?'R':'S',(s>0)!==front?'S':'R','Neither',
       'Trace one to two to three across the circular scale. Reverse the reading only when four faces you.','Crossing zero on a circular scale does not reverse direction.'),ranking(i));};
 run(32,'Read the handedness','Assign R or S from given priorities and check the direction of the lowest group.',
   Q(1,'Priority four points away. A clockwise turn from one through three means which label?','R','S','Neither',
     'The direct convention applies when the last group points away.','Check the viewing side.'),ranking(1),
   [sel('hand','Configuration',['A','B']),sel('side','Priority four',['Away','Toward']),range('roll','Page turn',['0°','60°','120°','180°'])],
   [T('View A with four toward you.',{hand:0,side:1,roll:0}),T('Rotate the page by 120°.',{hand:0,side:1,roll:2}),T('Compare B from the same side.',{hand:1,side:1,roll:2})],
   v=>{const hand=v.hand?'S':'R',side=!!v.side,roll=60*(v.roll||0),vtx=oriented(hand,side?180:0,0,-roll);
     return lab({hand,side,roll,vtx},[['Visible 1 → 2 → 3',(hand==='R')!==side?'Clockwise':'Counterclockwise'],['Priority four',side?'Toward':'Away'],['Configuration',hand]],
       'Turn the page, then view from the opposite side. Follow the numbered positions.',
       'The four labels are already ranked. In butan-2-ol, OH outranks ethyl, then methyl, then H. Oxygen beats carbon, and ethyl beats methyl at the next carbon comparison. With four away, clockwise is R. With four toward, reverse that rule.');},
   Q(0,'The sequence looks clockwise and four points toward you. Label?','S','R','Unassigned',
     'Reverse the apparent R because four faces you.','Use the viewing side.'),
   rankCase,({intro,k,u,m})=>{
     const side=intro?k===0:m.side,v=intro?oriented('R',side?180:0,0,-(k+u)*35):m.vtx,p=[400,207];
     const pts=v.slice(0,3).map(([x,y])=>add(p,[148*x,-148*y]));
     return circle(p,139,edge,'none',3)+pts.map((q,j)=>strut(p,q,j===0?ruby:aqua)+badge(q,j+1,j===0?ruby:aqua)).join('')+
       badge(p,4,amber)+label(400,426,side?'4 toward you':'4 away',amber);
   });
 const relationship=(left,right)=>left===right?'Identical':left[0]!==right[0]&&left[1]!==right[1]?'Enantiomers':'Diastereomers';
 const allPairs=['RR','RS','SR','SS'];
 const relationQ=(i,x,y)=>select(i,'How are the two configurations related?',relationship(x,y),['Identical','Enantiomers','Diastereomers'],
   'With unequal ends and fixed positions, reversing both centers gives the enantiomer. Reversing just one gives a diastereomer.','Compare corresponding centers in the same atom order.');
 const doubleRule=i=>Q(i,'Why specify that the two ends are different?',
   'It prevents end-for-end symmetry from identifying labels.','It forces a ring.','It makes all centers achiral.',
   'Symmetric structures can be achiral even with several stereocenters. These asymmetric chains avoid that ambiguity.','Align the two distinct ends first.');
 function fischer(x,code){
   const row=(j,y)=>{
     const left=code[j]===(j===0?'R':'S');
     return line([x-81,y],[x+81,y],aqua,9)+circle([x,y],8,white,navy)+
       label(x-119,y+11,left?'OH':'H',left?ruby:white)+label(x+119,y+11,left?'H':'OH',left?white:ruby);
   };
   return line([x,89],[x,340],edge,7)+label(x,76,'Me')+label(x,378,'Et')+row(0,155)+row(1,266);
 }
 run(33,'Two marked centers','Distinguish enantiomers from diastereomers in an asymmetric two-center chain.',
   Q(1,'In a chain with two independent stereocenters and unequal ends, only one center reverses. What results?','Diastereomers','Enantiomers','Identical structures',
     'The mirror operation reverses both centers in this example.','Compare one site at a time.'),doubleRule(1),
   [sel('top','Right drawing, upper center',['R','S']),sel('base','Right drawing, lower center',['R','S'])],
   [T('Reverse only the upper center.',{top:1,base:0}),T('Also reverse the lower center.',{top:1,base:1}),T('Restore the upper center alone.',{top:0,base:1})],
   v=>{const code=(v.top?'S':'R')+(v.base?'S':'R');
     return lab({code},[['Left, top to bottom','R, R'],['Right, top to bottom',code.split('').join(', ')],['Relation',relationship('RR',code)]],
       'Compare each cross with the same row on the other side. Me is methyl. Et is ethyl.',
       'These are Fischer projections of pentane-2,3-diol. Horizontal bonds face you. Vertical bonds recede. At each center OH ranks first and H last. The carbon leading to the other OH-bearing center ranks above the outer alkyl group. The unequal ends remove internal end-for-end symmetry.');},
   relationQ(1,'RR','SS'),
   (i,rev)=>{const left=allPairs[Math.floor(i/4)%4],y=allPairs[i%4],right=rev?y[1]+y[0]:y;
     return story(`A chain has two adjacent OH-bearing stereocenters with methyl and ${2+i}-carbon straight alkyl ends. From the methyl end A reads ${left}. From the ${rev?'longer':'methyl'} end B reads ${y}. Both codes use absolute configurations.`,
       relationQ(i,left,right),doubleRule(i));},
   ({intro,k,u,m})=>{
     const code=intro?['RR','RS','SR','SS'][k]:m.code;
     return fischer(204,'RR')+fischer(595,code)+line([400,72],[400,372],edge,3,'6 8')+
       (intro?fade(circle([595,k%2?266:155],34+34*u,amber,'none',4),1-u):'')+label(400,429,'Fischer projections',amber);
   });
 run(34,'The mirror archive','Compare two rotatable four-site models and distinguish a reflection from a proper rotation.',
   Q(0,'Does exchanging exactly two distinct groups at one tetrahedral center preserve its configuration?','No','Yes','Only if the page also turns',
     'Exchanging one pair reverses the orientation. A rigid rotation preserves it.','Try matching all four labels.'),mirrorRule(1),
   [sel('relation','Right record',['A','B']),sel('site','Model',['Butan-2-ol','Lactic acid']),turns()],
   [T('Rotate A halfway.',{relation:0,site:0,turn:6}),T('Rotate A back.',{relation:0,site:0,turn:0}),T('View B without the turn.',{relation:1,site:0,turn:0}),T('Turn B through 180°.',{relation:1,site:0,turn:6})],
   v=>{const hand=v.relation?'S':'R',j=v.site?2:0,turn=30*(v.turn||0);
     return lab({hand,j,turn,vertices:oriented(hand,18+turn,20,9)},[['Left configuration','R'],['Right configuration',hand],['Relation',hand==='R'?'Identical':'Enantiomers']],
       'Drag the right model horizontally. Check all four labels at the reference view.',
       tetNote+'The two records have the same connections. The four groups are different. A and B differ by exchanging one pair of groups. That comparison describes distinct records, without changing any bond during rotation.');},
   Q(0,'Two otherwise identical single-center records have opposite handedness. Relation?','Enantiomers','Conformers','Different molecular formulas',
     'Their four distinct groups correspond by reflection.','Match all group labels.'),
   (i,rev)=>{const angle=(71*i+10)%360,odd=(i%3===0)!==rev;
     return story(`One single-center record has four distinct groups. A second drawing rotates it ${angle}° on the page ${odd?'and exchanges one pair of positions':'and exchanges two pairs in succession'}. ${rev?'The viewer then turns the intact model to see the back.':''}`,
       boolean(i,'Can a proper rotation match the labeled records?',!odd,'Each pair exchange reverses handedness. Two reversals cancel. Turning an intact model never changes it.','Count the exchanges independently of the camera angle.'),mirrorRule(i));},
   data=>twins(data,data.intro?'S':data.m.hand,2),turnDrag);

 // Equivalent contributors of acetate retain the same nuclei. One and a half
 // is a formal resonance-bookkeeping average, not a measured bond order.
 const resonance=i=>Q(i,'Which feature is fixed between resonance contributors?',
   'Positions of nuclei and their connectivity','Where the formal negative charge is drawn','The location of every drawn electron pair',
   'Only the electron bookkeeping changes. Both drawings describe a single delocalized species.','Check the framework of atom sites.');
 function carboxy(x,y,form,g='Me',stretch=133){
   const C=[x,y],groupAt=[x,y+stretch],o=[[-1,-1],[1,-1]].map(([s])=>[x+s*stretch*.866,y-.5*stretch]);
   const arms=o.map((p,j)=>{
     const shift=[j?7:-7,12];
     const order=form===2?1.5:form===j?1:2;
     return (order===1.5?strut(C,p)+line(add(C,shift),add(p,shift),amber,5,'12 11'):strut(C,p,aqua,order))+
       badge(p,order===1?'O⁻':'O',ruby,32);
   }).join('');
   return strut(C,groupAt)+arms+badge(C,'C')+badge(groupAt,g,amber,g.length>2?52:34);
 }
 run(41,'One ion, two drawings','Keep the acetate skeleton fixed as a formal electron pair changes position on paper.',
   Q(0,'A lone pair and a double bond are redrawn in acetate. Are there two kinds of acetate ion?',
     'No, these are two contributors.','Yes, the atoms exchange places.','Yes, they always interconvert rapidly.',
     'Resonance drawings supply complementary descriptions of one ion.','Look for any nuclear movement.'),resonance(0),
   [sel('record','Representation',['Left charge','Right charge','Hybrid']),sel('key','Trace',['Bond orders','Charge accounting'])],
   [T('Move the formal charge to the right drawing.',{record:1,key:0}),T('Compare the hybrid.',{record:2,key:0}),T('Check the charge accounting.',{record:2,key:1})],
   v=>{const j=v.record||0,order=j===2?[1.5,1.5]:[1+j,2-j],charge=order.map(n=>n-2);
     return lab({j,order,charge,key:v.key||0},[['C–O orders, left to right',order.join(' and ')],['Charge shares, left to right',charge.join(' and ')],['Total charge','−1']],
       'Compare the two drawings. Check the total again in the hybrid.',
       'Me means methyl. Each equivalent contributor gives one single C–O bond to a formally negative oxygen. Dashes denote the shared additional bond in a symmetric bookkeeping average. The average shares are schematic, rather than measured partial charges. The ion has equivalent bonds.');},
   N('Average the C–O orders one and two for a single site. What is its formal average?',1.5,'bond order','Equivalent contributors have equal weights here.','Average the entries for one site.'),
   (i,rev)=>{const n=8+2*i,side=i%2?'right':'left',doubles=rev?n/2+(i%3)-1:n/2;
     return story(`A notebook copies equivalent acetate contributors ${n} times. ${doubles} sketches put the double bond on the ${side}. The others put it opposite. ${rev?'Check the possible copying bias.':'Inspect the individual drawings.'}`,
       N(`How many drawings put the formal negative charge on the ${side}?`,n-doubles,'drawings',
         'The formally negative oxygen carries the single bond.','Exclude each drawing with the double bond on the target side.'),
       rev?boolean(i,'Do the copies give equal counts to the two contributors?',doubles*2===n,'Counting sheets can expose sampling bias. Copies never change the ion itself.','Compare the two counts.'):resonance(i),
       Q(i,'For the physical ion, what follows about its two C–O bonds?','Equivalent','Only the more copied bond is shorter.','One single and one double, permanently',
         'The oxygens are equivalent regardless of copying frequency.','Use the symmetry of acetate.'));},
   ({intro,k,u,m})=>{
     if(intro)return [199,601].map((x,j)=>carboxy(x,218,j)+label(x,56,'Drawing '+(j?'B':'A'),aqua)+
       (k===1?marked([[x-115,152],[x,218],[x+115,152]],u):notify((j+k)%2,u,[[x-115,152],[x+115,152]]))).join('')+label(400,425,'One acetate ion',amber);
     const data=m.key?m.charge:m.order;
     return carboxy(400,218,m.j)+label(400,56,m.key?'Charge shares':'Bond orders',aqua)+
       [139,661].map((x,j)=>label(x,166,data[j],amber,40)).join('')+label(400,426,m.j===2?'Hybrid   ·   total −1':'Contributor   ·   total −1');
   });

 const induction=i=>Q(i,'How is the withdrawing influence modeled along this saturated chain?',
   'Polarization through single bonds','Motion of oxygen along the chain','A single shared π bond along the entire chain',
   'Electronegativity polarizes sigma bonds. In this comparison the effect weakens with distance.','Check the bonds connecting the sites.');
 const distanceLabels=['Adjacent carbon','One carbon farther','Two carbons farther','Three carbons farther'];
 function polarChain(n,d,t,show){
   const pts=chain(n+1,364,235,109),p=pts[d],q=add(p,[0,p[1]>235?95:-95]);
   return wire(pts)+strut(p,q,amber)+pts.map((a,j)=>j?circle(a,13,aqua,glass):badge(a,'CO₂⁻',ruby,50)).join('')+
     badge(q,show?'OH':'H',amber,35)+marked(pts.slice(0,d+1),t,white)+
     (show?arrow(add(p,[45,0]),add(q,[45,0]),amber):'')+label(400,429,'Backbone links    '+d,aqua);
 }
 run(42,'A distant influence','Locate an OH substituent on a saturated chain and reason about inductive withdrawal.',
   Q(0,'Two otherwise matched groups withdraw through single bonds. Which is generally felt more strongly at a charged end?',
     'The nearer one','The farther one','Distance cannot matter',
     'The inductive influence weakens along the chain, with other factors fixed.','Follow the shortest bond path.'),induction(1),
   [range('site','Position from carboxyl carbon',distanceLabels),sel('tag','Selected hydrogen site',['OH in its place','H retained'])],
   [T('Inspect the second carbon from the carboxyl carbon.',{site:1,tag:0}),T('Move OH to the fourth carbon.',{site:3,tag:0}),T('Compare the unmodified chain there.',{site:3,tag:1})],
   v=>{const d=1+(v.site||0),show=!v.tag;
     return lab({d,show},[['Backbone C–C links',d],['Substituent',show?'OH':'H'],['Extra withdrawal',show?['Greatest here','Weaker','Weaker still','Least here'][d-1]:'Baseline']],
       'Drag along the chain to change the selected site. Compare only the extra inductive influence of OH.',
       'The arrow shows bond polarization toward electronegative oxygen. This comparison changes structures between records. It models only a qualitative through-bond trend with other factors held fixed, excluding hydrogen bonding, conformation and solvent changes.');},
   Q(0,'Same withdrawing group, at one or three backbone links. Which position gives the stronger inductive stabilization here?',
     'One link','Three links','Equal by definition','The nearby group draws electron density more effectively.','Compare positions within this model.'),
   (i,rev)=>{const a=2+i%3,b=a+[-1,0,1][Math.floor(i/3)%3],n=7+i;
     return story(`Two ${n}-carbon saturated chains end in a carboxylate at carbon 1. Each has one OH. ${rev?'Number from the opposite end instead. The OH-bearing carbons then have numbers '+(n-a)+' and '+(n-b):'From the carboxylate end the OH-bearing carbons are numbered '+(a+1)+' and '+(b+1)} for A and B. Model through-bond withdrawal alone.`,
       N('Backbone links from the carboxyl carbon to the OH-bearing carbon in A?',a,'links',
         'Take the difference between carbon positions using one consistent numbering direction.','The first link joins neighboring carbons.'),
       select(i,'Stronger OH influence at the carboxylate?',a===b?'Tie':a<b?'A':'B',['A','B','Tie'],
         'Equal distances give equal influence here. Otherwise the nearer substituent dominates.','Compare backbone links.'),induction(i));},
   ({intro,k,u,m})=>{
     const d=intro?[1,1,3,4][k]:m.d,show=intro||m.show;
     return label(400,58,show?'Selected group    OH':'Selected site    H',amber)+polarChain(5,d,intro?u:1,show);
   },({x,y})=>y>.2&&y<.84?stepDrag('site',4,x,.25,.66):null);

 const speciation=i=>Q(i,'What does increasing pH favor for a single weak acid HA?',
   'The deprotonated form A⁻','The neutral form HA','A larger number of acid molecules created',
   'In the dilute ideal model, A⁻ divided by HA equals ten raised to pH minus pKₐ.','Compare pH with pKₐ.');
 const acidRows=[['Acetic acid',4.76],['Glycolic acid',3.83]];
 const acidLabel=['HA dominates','Equal amounts','A⁻ dominates'];
 run(43,'An acid census','Compare the distribution of a single acidic proton between two forms as pH changes.',
   Q(1,'At a pH equal to pKₐ, what does the dilute single-acid model predict?','Equal amounts of HA and A⁻','HA only','A⁻ only',
     'The ratio is ten to the power zero.','Use the ratio of forms.'),speciation(0),
   [range('ph','pH',['3','3.83','4.76','5','6']),sel('acid','Acid pair',acidRows.map(a=>a[0]))],
   [T('Set acetic acid to pH 4.76.',{ph:2,acid:0}),T('Switch to glycolic acid at that pH.',{ph:2,acid:1}),T('Set glycolic acid to pH 3.83.',{ph:1,acid:1})],
   v=>{const pH=pick(v,'ph',[3,3.83,4.76,5,6]),j=v.acid||0,[name,pKa]=acidRows[j],ratio=10**(pH-pKa),f=ratio/(1+ratio);
     return lab({pH,pKa,j,f},[['Acid',name],['pKₐ',pKa],['A⁻ per HA',fmt(ratio)],['Fraction in A⁻ form',two(f*100)+'%']],
       'Set pH to the marked pKₐ for each acid. Compare the same pH for both.',
       'Assume dilute aqueous conditions and ideal concentration ratios. For one dissociation, [A⁻]/[HA] = 10^(pH − pKₐ). The A⁻ fraction is the ratio divided by one plus the ratio. The display rounds to 100 symbols. Values are approximate textbook pKₐ data.');},
   N('In the ideal model, pH exceeds pKₐ by one. What is [A⁻]/[HA]?',10,'ratio','Ten raised to one equals ten.','Find the pH difference.'),
   (i,rev)=>{const a=fmt(3+i/200),d=[-1,0,1,2][i%4],pH=fmt(a+d),ratio=10**d;
     return story(`A virtual one-proton acid has pKₐ ${a}. ${rev?'A sensor reports an A⁻ to HA ratio of '+ratio+'.':'Its environment has pH '+pH+'.'} Assume ideal dilute behavior.`,
       rev?N('What pH fits the sensor?',pH,'pH','Add log base ten of the ratio to pKₐ.','Which power of ten gives this ratio?'):
         N('What is [A⁻]/[HA]?',ratio,'ratio','Raise ten to the difference pH minus pKₐ.','The neutral form is in the denominator.'),
       select(i,'Which distribution follows?',acidLabel[Math.sign(d)+1],acidLabel,
         'A ratio above one favors A⁻, below one favors HA, and one gives equal amounts.','Compare the ratio to one.'),speciation(i));},
   ({intro,k,u,m})=>{
     const j=intro?k%2:m.j,pKa=acidRows[j][1],pH=intro?k<2?4.1:lerp(3,6,k===2?u:1-u):m.pH;
     const fraction=intro?1/(1+10**(pKa-pH)):m.f;
     const count=Math.round(100*fraction);
     const particles=seq(100).map(i=>{const q=[113+(i%20)*30,127+Math.floor(i/20)*46];
       return i<count?mark(q,amber):circle(q,11,aqua,glass);}).join('');
     return label(400,55,acidRows[j][0])+label(400,99,'pH '+two(pH)+'    ·    pKₐ '+pKa,amber)+
       panel(76,103,648,242,edge,'none')+fade(particles,intro&&k<2?.35+.65*u:1)+label(240,406,'○  HA',aqua)+label(554,406,'◇  A⁻',amber);
   },({x})=>stepDrag('ph',5,x));
 const chargeLogic=i=>Q(i,'Which comparison best isolates additional inductive withdrawal?',
   'Two matched carboxylates differing only by an adjacent OH','An alcohol versus a carboxylic acid','Two drawings of one carboxylate',
   'Both carboxylates already share the resonance feature. Compare the extra substituent in the controlled model.','Keep charge sharing fixed.');
 const acidSet=['Alkoxide','Acetate','Glycolate'];
 run(44,'The charge ledger','Separate resonance from an added inductive influence when comparing anionic structures.',
   Q(0,'In an idealized comparison with an added withdrawing group, which features can help stabilize a conjugate base?',
     'Resonance and nearby withdrawal','More ink on a structural drawing','A longer name for the ion',
     'Both delocalization and inductive withdrawal can stabilize a negative ion.','Trace where electron density can spread.'),chargeLogic(0),
   [sel('anion','Record',acidSet),sel('focus','Examine',['Oxygen sites','Adjacent group'])],
   [T('Compare acetate with the initial alkoxide.',{anion:1,focus:0}),T('Compare glycolate with acetate.',{anion:2,focus:0}),T('Inspect the adjacent group on glycolate.',{anion:2,focus:1})],
   v=>{const j=v.anion||0,focus=v.focus||0;
     return lab({j,focus},[['Structure',acidSet[j]],['Resonance sharing',j?'Two equivalent oxygens':'Absent'],['OH on adjacent carbon',j===2?'Yes':'No'],['Selected feature',focus?'Adjacent group':'Oxygen sites']],
       'Trace charge sharing first, then isolate the effect of an extra OH.',
       'Compare an ethoxide ion, acetate and glycolate. Count only equivalent carboxylate sharing and extra OH withdrawal in this qualitative model. Both support stabilization. Acetate and glycolate share delocalization. Glycolate adds nearby withdrawal. Real acidity also depends on neutral forms, solvent and other effects.');},
   Q(1,'In this two-feature model, which has both stabilizing features?',acidSet[2],acidSet[0],acidSet[1],
     'Glycolate combines carboxylate sharing with the withdrawing effect of a nearby OH.','Keep track of both columns.'),
   (i,rev)=>{const tags=['P','Q','R'],order=seats.filter(p=>p[3]===3)[i%6].slice(0,3),extra=two(3.1+.01*i);
     const clues=['localized charge','resonance sharing alone','resonance sharing with an adjacent electron withdrawer'];
     return story(`For a simplified comparison, each stabilizing feature lowers pKₐ and all other effects are fixed. ${tags.map((t,j)=>t+' has '+(rev?'pKₐ '+two(extra+[6,1,0][order[j]]):clues[order[j]])).join('. ')}. ${rev?'The largest drop comes from resonance, with a smaller additional inductive drop.':'The lowest simulated pKₐ is '+extra+'.'}`,
       select(i,'Which record has both features?',tags[order.indexOf(2)],tags,'The most stabilized base in this model corresponds to the lowest pKₐ.','Track the two effects separately.'),
       select(i,'Which record would you pair with it to isolate extra withdrawal?',tags[order.indexOf(1)],tags,
         'Use the resonance-only record. The localized comparison would change two features at once.','Hold resonance fixed.'),
       Q(i,'How far can the ranking be generalized?','It follows under the stated controls.','pKₐ always measures oxygen charge directly.','All inductive effects are identical.',
         'A real acidity measurement depends on the acid and base, solvent and conditions.','Identify the simplifying controls.'));},
   ({intro,k,u,m})=>{
     const j=intro?Math.min(2,k):m.j,focus=intro?k>1:m.focus,p=focus?[400,344]:j?[285,152]:[400,117];
     const ion=j?carboxy(400,218,2,j===1?'Me':'CH₂OH'):strut([400,117],[400,245])+badge([400,117],'O⁻',ruby,34)+badge([400,245],'Et',amber,36);
     return label(400,55,acidSet[j],aqua)+ion+circle(j||!focus?p:[400,245],65+(intro?20*u:0),amber,'none',4)+
       (!focus&&j?circle([515,152],65+(intro?20*u:0),amber,'none',4):'')+label(676,252,'−1',white,39);
   });


 // Synthetic evidence. Use descending wavenumber and chemical shift,
 // increasing m/z, and normalized line areas for the ideal proton signals.
 const exp=Math.exp;
 const hx=(x,a,width)=>exp(-.5*((x-a)/width)**2);
 const irNames=['Alcohol','Ketone','Ether'];
 const irBand=(j,x)=>.07+.23*hx(x,2950,29)+.13*hx(x,2880,22)+.12*hx(x,1460,20)+
   (j===0?.58*hx(x,3340,145):j===1?.73*hx(x,1715,23):0)+(j===1?0:.48*hx(x,1100,29));
 const irX=nu=>77+(4000-nu)*657/3000;
 const trans=(j,x)=>100+irBand(j,x)*226;
 function irTrace(j,x,t=1){
   const loc=irX(x),y=trans(j,x);
   return axes(77,324,657,229)+curve(240,f=>{
     const nu=4000-3000*f*t;return [irX(nu),trans(j,nu)];
   },aqua,5)+(x?line([loc,96],[loc,324],amber,3,'8 7')+mark([loc,y]):'')+
     [4000,3000,2000,1000].map(nu=>label(irX(nu),364,nu,white,28)).join('')+label(400,425,'Wavenumber   ·   cm⁻¹',amber);
 }
 const irRule=i=>Q(i,'What creates a downward band in this infrared transmittance plot?',
   'Absorption by a vibration that changes the molecular dipole','More light transmitted at that position','A count of oxygen atoms',
   'Absorbing at a vibrational frequency reduces the transmitted light. A changing dipole makes a mode IR active.','Read the direction of transmittance.');
 function irCase(i,rev){
   const j=(i+(rev?1:0))%3,oh=3260+i%157,co=1708+i%17,ch=2879+i%101;
   return story(`A complete synthetic infrared record shows C–H near ${ch} cm⁻¹. A broad feature near ${oh} cm⁻¹ is ${j===0?'present':'absent'}. A strong sharp feature near ${co} cm⁻¹ is ${j===1?'present':'absent'}. ${rev?'Compare only propanone, methoxyethane and propan-1-ol.':'Compare only a simple saturated alcohol, ketone and ether.'} All diagnostic bands would be detectable.`,
     rev?select(i,'Which candidate fits?',['Propan-1-ol','Propanone','Methoxyethane'][j],['Propan-1-ol','Propanone','Methoxyethane'],
       'Propanone has C=O. Propan-1-ol has OH. Methoxyethane has neither of those features.','Assign the diagnostic bonds before naming a structure.'):
     select(i,'Which class fits?',irNames[j],irNames,'The broad band indicates hydrogen-bonded OH. The sharp band near 1715 indicates C=O. Only the ether lacks both here.','Match both observations.'),
     boolean(i,'Can the C–H band by itself separate these candidates?',false,'Every candidate has C–H bonds.','Look for a feature that differs.'),irRule(i));
 }
 run(51,'Valleys of light','Read a synthetic infrared transmittance plot and distinguish an O–H stretch from a C=O stretch.',
   Q(0,'A broad band at 3340 cm⁻¹ appears in a simple alcohol. Which bond is most likely responsible?',
     'O–H','C=O','C–C','Hydrogen bonding broadens this O–H stretch.','Examine the shape as well as its position.'),irRule(0),
   [sel('record','Reference trace',irNames),range('probe','Probe, cm⁻¹',[3340,2950,1715,1100])],
   [T('Check the alcohol at 1715.',{record:0,probe:2}),T('Compare the ketone at 1715.',{record:1,probe:2}),T('Compare the ether at 3340.',{record:2,probe:0})],
   v=>{const j=v.record||0,x=pick(v,'probe',[3340,2950,1715,1100]),y=irBand(j,x);
     return lab({j,x},[['Class',irNames[j]],['Probe',x+' cm⁻¹'],['Model transmittance',tenth(100*(1-y))+'%'],['Band at probe',y<.1?'No modeled band':v.probe===0?'O–H, broad':v.probe===1?'C–H':v.probe===2?'C=O, sharp':'C–O']],
       'Drag from high to low wavenumber or choose a probe. Compare like positions.',
       'Synthetic transmittance traces show selected absorptions only. Increasing absorption gives a deeper valley. Look for broad, hydrogen-bonded O–H around 3300 cm⁻¹ and a strong ketone C=O near 1715 cm⁻¹. Many groups share bands, so limit conclusions to the stated candidates.');},
   Q(1,'An ideal simple ketone has a sharp valley near 1715 cm⁻¹. Which stretch?',
     'Carbonyl C=O','Alcohol O–H','Alkane C–H','A saturated ketone carbonyl commonly absorbs in this region.','Match the class to the bond.'),
   irCase,({intro,k,u,m})=>{
     const j=intro?[0,0,1,1][k]:m.j,x=intro?4000-3000*u:m.x;
     return label(400,57,'Transmittance   ↑',aqua)+irTrace(j,x,intro&&k===0?u:1);
   },({x})=>({id:'probe',value:[3340,2950,1715,1100].reduce((best,n,j,ns)=>Math.abs(irX(n)-800*x)<Math.abs(irX(ns[best])-800*x)?j:best,0)}));

 const nmrRule=i=>Q(i,'What does the integrated area of a resolved proton signal measure here?',
   'Relative number of contributing protons','Number of neighboring groups','Height of just the tallest line',
   'With complete relaxation, the entire multiplet area tracks the number of contributing protons.','Sum every line of that signal.');
 const shift=delta=>93+614*(5-delta)/5;
 const ethyl=[{d:4.1,n:2,lines:[1,3,3,1]},{d:1.25,n:3,lines:[1,2,1]}];
 const shape=(x,a,w,n)=>{
   const row=a.lines,step=w*4.4;
   return n*row.reduce((sum,b,j)=>sum+b*hx(x,shift(a.d)+(j-(row.length-1)/2)*step,w),0)/row.reduce((a,b)=>a+b);
 };
 function multiplets(pick,t,area){
   let body=axes(93,329,614,214)+seq(6).map(i=>label(shift(i),366,i,white,28)).join('');
   for(const [j,a] of ethyl.entries()){
     const center=shift(a.d);
     const integral=seq(181).map(i=>shape(center-90+i,a,5,a.n));
     const heights=integral.reduce((sum,z)=>{sum.push(sum.at(-1)+z);return sum},[0]);
     const length=Math.round(t*180);
     body+=graph(seq(length+1).map(i=>[center-90+i,329-101*integral[i]]),j===pick?amber:aqua,4);
     if(area)body+=graph(seq(length+1).map(i=>[center-90+i,154-59*heights[i]/heights.at(-1)*a.n/3]),white,4,'9 6');
     body+=label(center,76,j?'B':'A',j===pick?amber:aqua,36);
   }
   return body+label(400,427,'Chemical shift   ·   ppm',aqua);
 }
 run(52,'Read the whole signal','Separate area from splitting in a simulated, isolated first-order ethyl pattern.',
   Q(0,'Three lines form one multiplet. Do they necessarily mean three contributing protons?',
     'No','Yes','Only when the center line is tallest',
     'Splitting and area encode different properties. A triplet can correspond to many different equivalent proton counts.','Inspect the integration step.'),nmrRule(0),
   [sel('group','Inspect',['Signal A','Signal B']),sel('trace','Overlay',['Lines','Integrated area'])],
   [T('Inspect the other signal.',{group:1,trace:0}),T('Integrate B.',{group:1,trace:1}),T('Integrate A.',{group:0,trace:1})],
   v=>{const j=v.group||0,a=ethyl[j],trace=v.trace||0;
     return lab({j,trace},[['Selected group',j?'CH₃':'CH₂'],['Equivalent neighbors',a.lines.length-1],['Lines',a.lines.length],['Group integral',trace?a.n+' relative units':'Overlay hidden']],
       'Switch on the dashed integrals. Compare step height with the number of lines.',
       'Only an isolated CH₃–CH₂ fragment is displayed. The first-order model assumes equivalent spin-half neighbors, free rotation and no other resolved couplings. A group with n such neighbors splits into n + 1 lines. Area tracks its own proton count. The two shifts are illustrative.');},
   N('A methyl group has two equivalent neighboring protons and no other resolved coupling. How many lines?',3,'lines',
     'In this model two plus one gives a triplet.','Use n + 1 with neighbors only.'),
   (i,rev)=>{const j=i%2,n=2+j,scale=10+i;
     return story(`Only an isolated ethyl fragment contributes to this ideal first-order proton spectrum. The total integral is ${5*scale} units. ${rev?'The other signal has integral '+(5-n)*scale:'The target has integral '+n*scale} units. Coupling is only to equivalent neighbors on the other carbon.`,
       N('Protons contributing to the target?',n,'protons','The integral fraction times five gives the target proton count.','Check which signal the given area belongs to.'),
       N('Lines in the target multiplet?',6-n,'lines','The remaining protons are its mutually equivalent neighbors. Add one to their count.','Area counts contributing protons. Splitting counts neighbors plus one.'),nmrRule(i));},
   ({intro,k,u,m})=>multiplets(intro?k%2:m.j,intro?u:1,intro?k>=2:m.trace));

 const ionRule=i=>Q(i,'What makes a peak the base peak in this mass spectrum?',
   'Greatest relative intensity','Largest mass-to-charge ratio','Membership in the intact molecule',
   'The base peak sets the relative intensity scale to 100. It may be a fragment.','Compare heights.');
 const mainIon=i=>Q(i,'Why use a designated singly charged molecular ion here?',
   'It represents the intact molecule without an added proton.','It must be the tallest.','Fragments always have the same mass as the parent.',
   'For the nominal singly charged molecular radical cation, m/z has the numerical value of the intact nominal mass.','Distinguish intact ions from fragments.');
 const ionFiles=[['Ethanol',2,6,31,29],['Propanone',3,6,43,15],['Propan-1-ol',3,8,31,42]];
 function peaks(mass,base,other,sel,t){
   const xs=m=>85+9*m,marks=[[other,24],[base,100],[mass,43]];
   return axes(85,322,630,231)+marks.map(([m,h],i)=>{
     const a=[xs(m),322],b=[xs(m),322-2.02*h*t],c=sel===i?amber:aqua;
     return line(a,b,c,9)+(sel===i?mark(b):'');
   }).join('')+[0,20,40,60].map(m=>label(xs(m),365,m,white,28)).join('')+
     label(400,425,'m/z',aqua);
 }
 run(53,'The intact ion','Distinguish a molecular ion from a more intense fragment and check nominal mass against composition.',
   Q(0,'Which peak can support a nominal molecular mass when its charge is known?',
     'Identified intact radical cation','Tallest fragment by definition','Smallest visible fragment',
     'A known intact ion preserves the atom inventory. Fragments have lost part of it.','Check what each peak represents.'),ionRule(1),
   [sel('record','Ion file',ionFiles.map(f=>f[0])),sel('peak','Inspect',['Base peak','Molecular ion'])],
   [T('Check the intact ethanol ion.',{record:0,peak:1}),T('Compare the intact ion of propanone.',{record:1,peak:1}),T('Find the propanone base peak.',{record:1,peak:0})],
   v=>{const j=v.record||0,[name,C,H,b,o]=ionFiles[j],mass=12*C+H+16,peak=1+(v.peak||0);
     return lab({mass,b,o,peak},[['Formula',formula(C,H,1)],['Signal',peak===1?'Fragment':'Molecular radical cation'],['Selected m/z',peak===1?b:mass],['Intensity',peak===1?'100%':'43%']],
       'Switch between the base peak and the marked molecular ion. Compare with the nominal formula mass.',
       'These are synthetic stick plots, with only selected fragments and no isotope peaks. Each ion has charge +1. Use nominal masses of 12 for carbon, 1 for hydrogen and 16 for oxygen in unified atomic mass units. An intact ion can be weak or absent in real spectra.');},
   N('Nominal mass of C₃H₈O using 12, 1 and 16?',60,'u','Three carbons contribute 36, hydrogens 8 and oxygen 16.','Include every element once per atom.'),
   (i,rev)=>{const c=6+i%19,h=2*c+2,o=1+Math.floor(i/19)%6,mass=12*c+h+16*o,diff=i%3===1?2:0;
     return story(`An idealized record lists ${c} carbons, ${h} hydrogens and ${o} oxygen ${o===1?'atom':'atoms'}. Use nominal masses 12, 1 and 16 respectively. The tallest peak is a fragment at m/z ${15+(i%2)*14}. ${rev?'An intact radical cation at m/z '+(mass-diff)+' carries one positive charge.':'The molecular ion is separately marked as intact with one positive charge.'}`,
       N('Expected nominal mass of this inventory?',mass,'u','Add the carbon, hydrogen and oxygen contributions.','Do not use the height or mass of a fragment.'),
       rev?boolean(i,'Is the stated intact ion consistent with that inventory?',!diff,'With charge +1 the intact radical cation must match nominal mass here.','Compare m/z with the calculated mass.'):mainIon(i),ionRule(i));},
   ({intro,k,u,m})=>{
     const [,C,H,b,o]=ionFiles[1],mass=intro?12*C+H+16:m.mass;
     const which=intro?k?Math.min(k,2):0:m.peak;
     return label(400,56,intro?['Ion signals','Base peak','Intact ion','Compare peaks'][k]:(which===1?'Fragment':'Intact ion')+'   ·   m/z '+(which===1?m.b:m.mass),amber)+
       peaks(mass,intro?b:m.b,intro?o:m.o,which,intro?.15+.85*u:1);
   });

 const compounds=['Propan-1-ol','Propan-2-ol','Methoxyethane'];
 const areas=[[3,2,2],[6,1],[3,2,3]];
 const specRule=i=>Q(i,'Why must these assignments stay within the candidate list?',
   'Other structures could share diagnostic features.','A spectrum identifies every structure uniquely.','Equal formulas require equal spectra.',
   'Features constrain a structure. Uniqueness within a short list does not establish global uniqueness.','Check what the alternatives exclude.');
 const spectralBars=(a,t=1)=>{
   const x=j=>400+197*(j-(a.length-1)/2);
   return axes(99,327,602,223)+a.map((v,j)=>panel(x(j)-50,327-v*35*t,100,Math.max(.1,v*35*t),j%2?amber:aqua,j%2?'@brass':'@pane')+
     label(x(j),369,'Group '+(j+1),white,28)).join('')+label(400,426,'Relative proton areas',amber);
 };
 run(54,'Intersect two records','Exclude C₃H₈O candidates using infrared evidence and distinct proton environments together.',
   Q(0,'A broad OH band fits two proposed alcohols equally. What should you do next?',
     'Check an independent feature.','Select the first alcohol.','Conclude the structures are identical.',
     'A shared feature cannot separate the remaining alternatives.','Which evidence differs between the candidates?'),specRule(0),
   [sel('record','Structure',compounds),sel('trace','Evidence',['Infrared','Proton integrals'])],
   [T('Read the first integral pattern.',{record:0,trace:1}),T('Compare propan-2-ol.',{record:1,trace:1}),T('Check the ether infrared trace.',{record:2,trace:0}),T('Inspect its proton areas.',{record:2,trace:1})],
   v=>{const j=v.record||0,trace=v.trace||0;
     return lab({j,trace},[['Formula','C₃H₈O'],['Broad O–H band',j===2?'Absent':'Present'],['Nonexchangeable groups',areas[j].length],['Relative areas',areas[j].join(' ∶ ')]],
       'Compare structures first with infrared evidence, then with proton areas. Look for an ambiguous observation.',
       'Ideal achiral spectra assume fast rotation, resolved signals, full integration and no accidental overlap. Ignore exchangeable OH protons. Propan-1-ol has two distinct CH₂ groups and one CH₃. Propan-2-ol has equivalent methyl groups and one CH. Methoxyethane has two different methyl groups and one CH₂. Bars show total group areas, with no shift scale.');},
   Q(0,'Broad OH and two nonexchangeable groups in a 6 to 1 ratio. Which C₃H₈O candidate?',
     compounds[1],compounds[2],compounds[0],'The two methyl groups of propan-2-ol are equivalent.','Combine methyl groups only when equivalent.'),
   (i,rev)=>{const j=(i+(rev?1:0))%3,scale=i+2;
     return story(`Choose among propan-1-ol, propan-2-ol and methoxyethane. A complete model trace ${j===2?'lacks':'shows'} a broad OH band. ${rev?'Resolved nonexchangeable proton areas are '+areas[j].map(a=>a*scale).join(', ')+' in arbitrary units.':'There are '+areas[j].length+' distinct nonexchangeable proton groups, with a combined area of '+areas[j].reduce((a,b)=>a+b)*scale+' units.'} No accidental overlap. Ignore exchangeable protons.`,
       select(i,'Which candidate fits both observations?',compounds[j],compounds,
         'The ether lacks OH. Of the two alcohols, only propan-2-ol combines its two methyl groups into one signal.','Filter by OH, then count distinct environments.'),
       rev?N('How many area units represent one nonexchangeable proton?',scale,'area units','Divide total area by the number of carbon-bound protons in the selected structure.','The ether has no exchangeable proton here.'):
       boolean(i,'Would the OH result alone separate this candidate from both others?',j===2,'Only one candidate lacks OH, but both alcohols have it.','Count the alcohols in the list.'),specRule(i));},
   ({intro,k,u,m})=>{
     const j=intro?k%2:m.j,trace=intro?k>=2:m.trace;
     return label(400,55,compounds[j],aqua)+(trace?spectralBars(areas[j],u):irTrace(j===2?2:0,intro?4000-3000*u:3340));
   });


 // 6 · Structural evidence. The p lobes are orientation glyphs. The second
 // view looks along the middle single bond to show the angle unambiguously.
 const conjugation=i=>Q(i,'What does extended π conjugation require here?',
   'A connected path of neighboring p orbitals with overlap','Only an even number of carbon atoms','A fixed number of hydrogen labels',
   'An interruption or an orthogonal link can block extended overlap in this idealized picture.','Follow the entire path.');
 const twistLevels=[0,30,45,60,90];
 function orbital(x,y,degrees,s,c){
   const body=[-1,1].map(a=>region([[0,0],[13,23],[18,51],[12,71],[0,78],[-12,71],[-18,51],[-13,23]]
     .map(([dx,dy])=>[dx*s,dy*s*a]),c,a===-1?'@pane':'none',3)).join('');
   return group(body,pos(x,y,degrees));
 }
 function piSketch(d,gap){
   const pts=chain(gap?5:4,273,218,gap?97:119);
   const arms=pts.map(([x,y],i)=>i===2&&gap?badge([x,y],'CH₂',white,36):
     orbital(x,y,0,i<2?1:Math.max(.1,cos(d)),i<2?aqua:amber)+sphere([x,y],16,i<2?aqua:amber)).join('');
   const o=[656,217];
   return pts.slice(1).map((q,j)=>strut(pts[j],q,white,j===0||j===pts.length-2?2:1)).join('')+arms+
     line([544,84],[544,356],edge,3,'8 7')+circle(o,96,edge,'none')+
     orbital(...o,0,1,aqua)+orbital(...o,d,.85,amber)+circle(o,10,white,navy)+
     label(270,64,gap?'Saturated gap':'Four p sites',aqua)+label(656,64,'End view',white,28)+
     label(400,421,'Plane angle    '+tenth(d)+'°',amber);
 }
 run(61,'Orbitals in line','Test alignment across the middle bond of a diene and contrast it with a saturated interruption.',
   Q(2,'Two neighboring p orbitals meet at right angles. Does the simple model give through-bond π overlap?',
     'No','Yes, maximally','Only when more atoms are labeled',
     'Perpendicular p orbitals have zero net side-on overlap here.','Inspect the end view.'),conjugation(0),
   [range('twist','Plane angle',twistLevels.map(d=>d+'°')),sel('path','Framework',['Consecutive p sites','CH₂ interruption'])],
   [T('Turn the second pair 60°.',{twist:3,path:0}),T('Turn it to 90°.',{twist:4,path:0}),T('Compare a saturated gap with aligned planes.',{twist:0,path:1})],
   v=>{const d=twistLevels[v.twist||0],gap=!!v.path;
     return lab({d,gap},[['p sites',gap?'Two pairs separated':'Four consecutive'],['Plane angle',d+'°'],['Alignment proxy',gap?'Path interrupted':fmt(cos(d)**2)],['Overlap across both pairs',!gap&&d<90?'Allowed':'Blocked here']],
       'Drag horizontally to turn the second plane. Compare the side and end views.',
       'Compare buta-1,3-diene with penta-1,4-diene. The end view superposes directions, even for separated pairs. Where p sites are consecutive, use cos²(angle) only as a normalized alignment indicator. It is neither an energy nor a bond order. A saturated CH₂ gap has no connecting p orbital. Lobe size shows projected alignment.');},
   N('Consecutive sites at sixty degrees have cosine 0.5. What is the squared alignment indicator?',.25,'index',
     'Square the given cosine.','Use the factor twice.'),
   (i,rev)=>{const a=(i*17)%91,b=(i*37)%89+1,gap=rev&&i%3===0,d=i%9===0?90:a;
     return story(`Two pairs of p orbitals have a final plane angle of ${d}° after a camera rotation of ${b}°. ${rev?(gap?'A saturated CH₂ interrupts the pairs.':'The four sites are consecutive and no site is missing.'):'All four sites are consecutive.'} For the planes alone use cosine ${fmt(cos(d))}.`,
       N('Squared plane alignment, rounded to two decimals?',two(fmt(cos(d))**2),'index','Square the displayed cosine, independent of the camera view.','The angle between planes survives camera movement.'),
       boolean(i,'Does this model allow π overlap across the whole framework?',!gap&&d!==90,'Both continuity and a nonzero alignment matter. A displayed index can round to zero near ninety degrees.','Use the exact angle and check for a missing orbital.'),conjugation(i));},
   ({intro,k,u,m})=>piSketch(intro?[0,90*u,90-60*u,30+60*u][k]:m.d,intro?false:m.gap)+
     (intro&&k===0?marked(chain(4,273,218,119),u):''),({x})=>stepDrag('twist',5,x));

 const aromatic=i=>Q(i,'Which gate comes before testing a π-electron count?',
   'A planar, fully conjugated ring','A drawing with any even number of sides','A chain containing any double bond',
   'The simple Hückel classification used here assumes one planar loop of overlapping p orbitals.','Trace an unbroken circuit.');
 const categories=['Aromatic','Antiaromatic','Nonaromatic'];
 const classify=(e,continuous)=>categories[continuous?(e%4===2?0:1):2];
 function ringOrbitals(n,j,t){
   const pts=polygon(n,400,222,136),side=j===1;
   if(side)pts.forEach((p,k)=>p[1]=221+(p[1]-221)*.47+29*(k%2?1:-1));
   const bonds=pts.map((a,k)=>strut(a,pts[(k+1)%n],aqua,j!==2&&k%2===0?2:1)).join('');
   const marks=pts.map((a,k)=>j===2&&k===0?badge(a,'sp³',white,31):
      circle(a,16,amber,'@brass')+circle(a,5,navy,navy,1)).join('');
   return bonds+marks+marked(pts.concat([pts[0]]),t,white);
 }
 run(62,'Close the loop','Apply the simple Hückel rule only after verifying a continuous planar circuit.',
   Q(0,'Does counting six π electrons always establish aromaticity?',
     'No, the geometric conditions matter.','Yes, even on separate chains.','Yes, if two atoms have the same label.',
     'Isolated double bonds can also contain six π electrons in total.','Trace the ring first.'),aromatic(1),
   [range('sites','Ring positions',['4','6','8','10']),sel('circuit','Geometry',['Planar and continuous','Strongly puckered, no circuit','Saturated break'])],
   [T('Compare a six-site planar loop.',{sites:1,circuit:0}),T('Check the eight-site planar idealization.',{sites:2,circuit:0}),T('Break planarity enough to lose the circuit.',{sites:2,circuit:1})],
   v=>{const n=4+2*(v.sites||0),j=v.circuit||0;
     return lab({n,j},[['Ring sites',n],['Continuous planar circuit',j?'No':'Yes'],['Electrons in closed π circuit',j?'No closed circuit':n],['Classification',classify(n,!j)]],
       'Trace the sites around a single loop. Change its geometry before applying a count.',
       'Idealized rings only. Assume one electron per p site for the complete planar ring. A planar continuous circuit with 4n + 2 π electrons is aromatic here. With 4n it is antiaromatic. A saturated interruption or strong loss of overlap prevents either classification. The drawings do not predict which shapes are stable.');},
   Q(0,'Eight π electrons in a constrained, fully conjugated planar monocycle?',categories[1],categories[0],categories[2],
     'Eight is four times two in a continuous planar ring.','First verify the geometry.'),
   (i,rev)=>{const pairs=2+i%8,tilt=rev?i%3!==0:i%4===0,j=tilt?1+i%2:0,t=(47*i)%360;
     return story(`A model monocycle is drawn at a page rotation of ${t}°. It has ${rev?pairs+' pairs of π electrons':2*pairs+' π electrons'}. ${['The ring is planar with a p orbital on every site.','Strong puckering blocks a continuous circuit.','A saturated site interrupts the p path.'][j]}`,
       rev?N('How many π electrons were reported in total?',2*pairs,'electrons','Each pair supplies two electrons. This count alone cannot establish a circuit.','Include the electrons even if there is a break.'):aromatic(i),
       select(i,'Classification under the simple ring model?',classify(2*pairs,!j),categories,
         'An interrupted path is nonaromatic. For a planar conjugated ring, distinguish 4n from 4n + 2.','Page rotation changes neither geometry nor count.'),
       ...(rev?[aromatic(i)]:[]));},
   ({intro,k,u,m})=>{
     const n=intro?6:m.n,j=intro?0:m.j;
     return label(400,51,['Planar loop','Puckered','Saturated site'][j])+ringOrbitals(n,j,u)+label(400,430,n+' ring positions',amber);
   },({x})=>stepDrag('sites',4,x));

 const chiralRule=i=>Q(i,'Can an R or S label alone predict the sign of optical rotation?',
   'No, a comparison or measurement is needed.','Yes, R always gives a positive sign.','Yes, S always gives a positive sign.',
   'Configuration and measured optical rotation are different properties. Compare an identified standard under matched conditions.','Separate the geometry convention from the rotation sign.');
 function polarimeter(x,angle,t,c){
   const o=[x,222],a=angle*t;
   return circle(o,112,c,navy,4)+seq(24).map(k=>line(rotation(o,k*15,95),rotation(o,k*15,106),k%6?edge:white,k%6?2:5)).join('')+
     guideLine(rotation(o,-90,89),rotation(o,90,89))+line(rotation(o,a-90,89),rotation(o,a+90,89),c,9)+
     sweep(o,61,-90,a-90,white)+point(o,white);
 }
 const signed=x=>(x>0?'+':'')+x+'°';
 const opposite=i=>Q(i,'Why compare pure samples under the same conditions?',
   'Concentration, path length and wavelength affect the reading.','An ordinary spectrum proves handedness.','A zero reading always means one pure configuration.',
   'Opposite nonzero rotations compare enantiomers only when conditions and sample identity are controlled. Mixtures can mask rotation.','Check the assumptions behind the comparison.');
 run(63,'The matching spectra','Distinguish what ordinary spectra and optical rotation tell us about two enantiomers.',
   Q(1,'Two pure enantiomers have identical proton spectra in an achiral environment. Does that prove they are the same configuration?',
     'No','Yes','Only for a single stereocenter',
     'Their proton environments are equivalent to a probe that cannot distinguish handedness.','Check the measurement environment.'),chiralRule(0),
   [sel('test','Comparison',['Achiral infrared','Optical rotation']),range('amount','Relative concentration',['One unit','Two units','Three units'])],
   [T('Double the concentration in the infrared comparison.',{test:0,amount:1}),T('Compare rotation at those settings.',{test:1,amount:1}),T('Compare rotation at one unit.',{test:1,amount:0})],
   v=>{const j=v.test||0,c=1+(v.amount||0),angle=12*c;
     return lab({j,c,angle},[['Two pure enantiomers','A and B'],['A',j?signed(angle):'Alcohol pattern × '+c],['B',j?signed(-angle):'Alcohol pattern × '+c],['Distinguishable?',j?'Yes':'No']],
       'Keep concentration matched between the two records. Compare ordinary infrared absorption with rotation.',
       'Synthetic enantiomer records have identical infrared absorbance shapes in an achiral environment. Absorbance and optical rotation scale linearly with concentration in this dilute model. Pure enantiomers rotate polarized light by equal, opposite amounts under matched conditions. Signs here are illustrative.');},
   N('A pure enantiomer gives +15°. Expected reading for its pure mirror under identical conditions?',-15,'°',
     'The sign reverses.','Hold the magnitude fixed.'),
   (i,rev)=>{const a=(i%2?1:-1)*two(3+i*.03),c=rev?2+i%2:1;
     return story(`A pure sample gives ${signed(a)}. Its mirror is measured ${rev?'at '+c+' times the original concentration':'at equal concentration'}. Same wavelength, temperature, path length and solvent. Assume dilute linear behavior.`,
       N('Expected signed reading of the pure mirror?',two(-a*c),'°','Reverse the sign, then apply the concentration factor.','Equal magnitude requires matched concentration.'),
       chiralRule(i),opposite(i));},
   ({intro,k,u,m})=>{
     const test=intro?k>=2:m.j,c=intro?1:m.c,angle=12*c;
     return [206,594].map((x,j)=>{
       const clr=j?amber:aqua,a=j?-angle:angle;
       return label(x,59,'Sample '+(j?'B':'A'),clr)+(test?polarimeter(x,a,u,clr):
         axes(x-154,340,308,212)+curve(140,t=>[x-154+308*t*u,340-irBand(0,4000-3000*t*u)*95*c],clr,5))+
         label(x,419,test?(intro?'Rotation':signed(a)):'Absorbance',clr);
     }).join('');
   });

 const suspects=['Butan-1-ol','R butan-2-ol','S butan-2-ol'];
 const unknowns=[...suspects.slice(1),'Both mirror candidates remain'];
 const unknownLogic=i=>Q(i,'What resolves the two pure mirror candidates under the stated assumptions?',
   'Matched optical rotation against an identified pure standard','A second copy of the same ordinary proton spectrum','Only the total molecular mass',
   'The mass and ordinary spectra agree for mirror images in an achiral environment. A matched nonzero rotation standard adds independent evidence.','Which comparison is sensitive to handedness?');
 run(64,'The final structure file','Use an attached-proton count to locate OH, then decide whether handedness is resolved.',
   Q(0,'A proton signal for one CH carrying OH rules out a terminal CH₂OH group. What remains uncertain?',
     'The handedness of a single chiral carbon','The existence of any carbon','Whether the signal has any area',
     'The number of attached protons constrains connectivity. Enantiomers still give the same ordinary spectrum.','Separate constitution from configuration.'),unknownLogic(1),
   [sel('sample','Candidate',suspects),sel('view','Record',['O-bearing carbon','Optical rotation'])],
   [T('Compare the R candidate.',{sample:1,view:0}),T('Change to the S candidate.',{sample:2,view:0}),T('Read its rotation.',{sample:2,view:1}),T('Read the R standard.',{sample:1,view:1})],
   v=>{const j=v.sample||0,view=v.view||0,angle=[0,-18,18][j];
     return lab({j,view,angle},[['Candidate',suspects[j]],['Protons at carbon bearing OH',j?1:2],['Simulated rotation',view?signed(angle):'Record hidden'],['Reference',view?'R standard −18°':'Ordinary proton assignment']],
       'Check the oxygen-bearing site first. Compare rotations only after identifying its connectivity.',
       'All three candidates have formula C₄H₁₀O. The assigned C–H area at the OH-bearing carbon separates primary from secondary alcohols here. A pure R standard anchors the rotation sign at matched conditions. The simulated numbers illustrate the comparison, without asserting an empirical sign for butan-2-ol.');},
   Q(1,'The OH-bearing carbon gives one proton. No chiral evidence is available. What fits?',unknowns[2],unknowns[0],unknowns[1],
     'Both configurations give a CH at that position.','Avoid assigning handedness from an ordinary spectrum.'),
   (i,rev)=>{const k=(i+(rev?1:0))%3,r=(rev?1:-1)*two(4+i*.017),n=rev?2:1;
     return story(`Compare pure butan-1-ol and both pure configurations of butan-2-ol. The oxygen-bearing carbon carries ${rev?'an integral of '+(i+2)+' units against '+(i+2)*9+' units for all carbon-bound protons':'one assigned proton'}. A virtual, pure ${rev?'S':'R'} standard gives ${signed(r)}. ${k===2?'The unknown rotation is unavailable.':'The unknown gives '+signed(k===n-1?r:-r)+'.'} Match concentration, path, wavelength, solvent and temperature. All signs are simulated.`,
       Q(i,'Which candidate can be excluded from the assigned proton evidence?',suspects[0],'Only '+suspects[1],'Only '+suspects[2],
         'Butan-1-ol has two protons at the oxygen-bearing carbon. Each remaining candidate has one.','Count nine carbon-bound protons per molecule.'),
       select(i,'Which assignment is justified after all available evidence?',unknowns[k],unknowns,'A matched sign gives the standard. An opposite sign gives its mirror. Without a rotation measurement both remain.','Identify the reference configuration first.'),unknownLogic(i));},
   ({intro,k,u,m})=>{
     const j=intro?[0,1,2,1][k]:m.j,show=intro?k===3:m.view;
     if(show)return label(400,56,intro?'An independent test':suspects[j],aqua)+polarimeter(400,intro?-18:m.angle,u,amber)+
       label(400,422,intro?'Optical rotation':signed(m.angle)+'   ·   R standard −18°');
     if(intro&&k===2)return twins({intro,k,u,m},'S');
     const pts=chain(4,400,230,134),index=j?1:0,oh=add(pts[index],[0,j?85:-86]);
     const body=skeleton(pts,links(4),1)+strut(pts[index],oh,ruby)+badge(oh,'OH',ruby,33)+badge(pts[index],j?'CH':'CH₂',amber,35);
     return label(400,53,intro?'Assigned site':suspects[j])+body+
       (intro?notify(index,u,pts):label(400,428,'Connectivity only',aqua));
   });

})(typeof window==='undefined'?globalThis:window);
