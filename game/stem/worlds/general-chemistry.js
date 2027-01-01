/* General Chemistry · U03-P01. Finite examples use synthetic data. Every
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
   const id='U03-P01-C0'+String(code)[0]+'-'+(code%10===4?'CAP':'T0'+code%10);
   const controls=[u,v],lines=cues.split('|');
   const pairs=vals=>controls.map(c=>Number.isInteger(vals?.[c.id])&&c.options[vals[c.id]]!==undefined?vals[c.id]:0);
   const trials=sequence.slice(1).map(([a,b])=>({values:{[u.id]:a,[v.id]:b},label:u.label+' · '+u.options[a]+' / '+v.label+' · '+v.options[b]}));
   const base='chem'+code;
   const panel='<defs><radialGradient id="'+base+'" cx="22%" cy="21%" r="92%"><stop stop-color="#203f54"/><stop offset=".65" stop-color="#101832"/><stop offset="1" stop-color="#050e24"/></radialGradient></defs>'+
     path('M0 0H640V360H0Z',K,1,'url(#'+base+')')+
     '<g opacity=".44">'+repeat(29,i=>disk([5+(193*i)%624,60+(137*i)%231],i%5===0?2:1,B,'none'))+'</g>'+
     seg([23,53],[617,53],D,2)+seg([23,303],[617,303],D,2);
   const index=i=>Number.isSafeInteger(i)&&i>=0?i%180:0;
   bank[id]={id,city:id,title,goal,subject:'General Chemistry',lines,controls,trials,
    prediction:Q(code,...predict),reason:Q(code+1,...reason),guide,
    transfer:i=>transfer(index(i)),advanced:i=>advanced(index(i)),
    experiment(values){
      const [a,b]=pairs(values),d=visual(a,b,1);
      return {rows:d.rows,ready:true,task,note,model:{a,b}};
    },
    draw({mode='intro',values={},time=0,motion=true}={}){
      const intro=mode==='intro',t=Number.isFinite(time)?Math.min(15.999,Math.max(time,0)):0,j=Math.floor(t/4),p=intro&&motion?t%4/4:1;
      const [a,b]=intro?sequence[j]:pairs(values),d=visual(a,b,p,intro,j);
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


 const count=(ask,n,why,clue)=>N(ask,n,'atoms',why,clue);
 const howMany=(ask,n,why,clue)=>N(ask,n,'molecules',why,clue);
 const pct=(ask,n,why,clue)=>N(ask,n,'%',why,clue);
 const sample=ctrl('population','Sample size','4 particles','6 particles','8 particles');
 const specimen='All pictures are schematic. Round cyan A and gold diamond B represent different elements. A line between symbols represents a bond. ';
 const stamp=(x,y,b,r=15)=>{
   const g=b?path('M'+xy([x,y-r*1.2])+'l'+xy([r*1.2,r*1.2])+' '+xy([-r*1.2,r*1.2])+' '+xy([-r*1.2,-r*1.2])+'Z',A,2,'#905528'):
      disk([x,y],r,'#17646a',T,2);
   return g+disk([x-r*.25,y-r*.36],r*.23,W,'none');
 };
 const group=(x,y,formula,r=13)=>{
   const dx=2.75*r,h=.5*(formula.length-1)*dx;
   return (h?seg([x-h,y],[x+h,y],W,3):'')+repeat(formula.length,k=>stamp(x-h+dx*k,y,formula[k]==='B',r));
 };
 const tray=(n,f,p,x=34,y=84,w=326,h=179,scale=13)=>slab(x,y,w,h,'#10273e',B)+repeat(n,j=>{
   const nx=Math.min(n,4),ny=Math.ceil(n/nx),k=Math.floor(j/nx),col=j%nx;
   return group(x+(col+.5)*w/nx+3*Math.cos(8*j+6*p),y+(k+.5)*h/ny+4*Math.sin(4*j+6*p),f(j),scale);
 });
 const atom=(x,y,s,c=T,r=26)=>disk([x,y],r+6,'none',D,2)+disk([x,y],r,c===A?'#65371e':c===V?'#342451':'#124155',c,3)+
   label(x,y+8,s,W,Math.min(26,r));
 const classification=(i,kind)=>Q(i,'Which description fits the whole sample?',kind,...['One element','One compound','A mixture'].filter(s=>s!==kind),'Count distinct species first. A single species can contain several elements.','Look at both connectivity and element identity.');
 const many=ctrl('copies','Number of copies','2','4','6');

 // Matter and particle evidence.
 install(11,'A moving collection','Use motion, spacing and order to distinguish three idealized states of matter.',
  'Watch one collection of identical particles.|Each scene changes how they move.|Look for neighbors that stay together.|What could make the collection flow?',
  ['Which pattern best models a crystalline solid?','Particles vibrating near ordered sites','Stationary particles without motion','Particles spreading across a mostly empty box','Particles can vibrate in an ordered solid.','Look for persistent neighbors.'],
  ['How can a liquid flow and still occupy a definite volume?','Close neighbors can rearrange.','Its particles disappear.','Each particle expands to fill the container.','Liquid particles remain close while changing neighbors.','Separate the sample shape from particle identity.'],
  ctrl('phase','State','Crystalline solid','Liquid','Dilute gas'),sample,
  'These are schematic views of the same particle type. Crystalline solids have persistent ordered sites, liquids have mobile close neighbors, and a dilute gas spreads through the available volume. Motion is illustrative. The particle symbols retain their size.',
  'Compare the three states at fixed count. Then change the number of tracked particles.',
  (a,b,p)=>{
    const n=4+2*b,mode=['Ordered sites','Close and mobile','Widely spaced'][a];
    const g=slab(43,79,328,195,'#112238',B)+repeat(n,j=>{
      const t=j*2.4+p*2*Math.PI,col=j%4,k=Math.floor(j/4);
      const x=[147+39*col+3*Math.sin(t),143+41*col+12*Math.cos(t*.8),85+76*col+21*Math.sin(t)][a];
      const y=[240-39*k+3*Math.cos(t),234-37*k+9*Math.sin(t),130+82*k+26*Math.cos(t)][a];
      return stamp(x,y,false);
    })+info(498,[['Tracked',n],['State',['Solid','Liquid','Gas'][a]]]);
    return device('Same particle type',g,mode,rows([['State',['Crystalline solid','Liquid','Dilute gas'][a]],['Tracked particles',n],['Arrangement',mode],['Fixed sites?',yes(a===0)]]));
  },
  [N('The sealed view tracks eight particles through melting. How many remain?',8,'particles','The tracked identities persist.','No particles leave.'),
   Q(2,'Which observation distinguishes this liquid from the crystal?','Neighbors rearrange.','The particles become a new element.','All motion stops.','Motion among neighbors allows flow.','Check whether particles occupy fixed sites.')],
  i=>{
    const n=8+i;
    return work('A sealed animation has '+n+' identical markers. They remain close, exchange neighbors and take the shape of the lower part of the container.',
      N('Tracked count if the whole sample freezes without loss?',n,'particles','Changing phase keeps the same tracked particles.','Count the original markers.'),
      Q(i,'What best describes the initial sample?','Liquid','Ordered crystal','Dilute gas','The close arrangement and exchange distinguish a liquid.','Check spacing and mobility together.'));
  },
  i=>{
    const n=12+i;
    return work('A dilute gas model has '+2*n+' unbonded markers. A partition opens into an equal empty chamber. The gas spreads uniformly with no losses.',
      N('Expected count on the original side after mixing?',n,'particles','Equal volumes have equal expected counts in a uniform gas.','Find half the total.'),
      Q(i,'Why could one frame show a different count?','Individual particles cross randomly.','Uniformity fixes every instantaneous position.','A partition creates new gas.','A mean count describes many observations.','Distinguish one snapshot from a long-run average.'));
  },[[0,0],[1,0],[2,0],[2,2]]);
 install(12,'Two kinds of evidence','Distinguish a pure element, a pure compound and a mixture by species and bonding.',
  'Read each particle as a small diagram.|A line connects atoms that are bonded.|Different shapes mark different elements.|Does every sample contain one chemical species?',
  ['A sample contains identical A–B molecules only. Which description applies?','One compound','A mixture','One element','Each molecule contains both elements in one fixed composition.','Count different species first.'],
  ['Why can a two-atom molecule still be an element?','Both atoms can have the same proton count.','A bond changes the number of protons.','Each molecule must contain two elements.','Bonded identical atoms can form an elemental substance.','Compare the two symbols.'],
  ctrl('type','Contents','Only A₂','Only AB','A₂ and AB equally'),sample,specimen+'One kind of molecule can represent an element or a compound. Two distinct molecular species here make a mixture. Counts refer to the whole pictured collection.',
  'Keep the particle total fixed. Compare number of molecular species with number of elements.',
  (a,b,p)=>{
    const n=4+2*b,k=[0,n,n/2][a];
    return device('Pairs in the sample',tray(n,j=>j<k?'AB':'AA',p)+info(483,[['A₂ pairs',n-k],['AB pairs',k]]),['One element','One compound','A mixture'][a],
      rows([['A₂ molecules',n-k],['AB molecules',k],['Element types',k?2:1],['Species',a===2?2:1],['Atoms',2*n]]));
  },
  [count('Four A₂ and two AB molecules contain how many A atoms?',10,'Each A₂ supplies two A atoms. Each AB supplies one.','Read subscripts before summing.'),
   Q(2,'Two elements are present. What additional evidence proves this sample is a mixture?','There are two distinct molecular species.','The symbols have two colors.','The molecules move.','A single compound can contain two elements.','Compare molecules, not colors alone.')],
  i=>{
    const n=i+4,k=i%2?1+i%5:0;
    return work('A view contains '+n+' AB molecules and '+k+' A₂ molecules, with no other species. A and B are different elements.',
      count('Count the A atoms.',n+2*k,'Add one per AB and two per A₂.','Include both species when present.'),classification(i,k?'A mixture':'One compound'));
  },
  i=>{
    const n=i+4;
    return work('A sample of pure A₂B molecules contains '+2*n+' A atoms and '+n+' B atoms. Another sample has the same totals as unbonded A and B.',
      howMany('Number of A₂B molecules in the first sample?',n,'Every molecule requires one B and two A.','Start with the B count.'),
      Q(i,'Can element totals alone distinguish these samples?','No, the bonding evidence differs.','Yes, they have different totals.','Yes, only compounds have atoms.','An inventory can match while chemical species differ.','Inspect how the atoms are grouped.'));
  });
 install(13,'After the ice melts','Identify a physical change by checking which molecules survive.',
  'A crystal loses its ordered shape.|Trace one paired symbol through the change.|Now compare a rearranged set of bonds.|Which model preserves every original molecule?',
  ['Intact AB molecules move from an ordered solid into a liquid. Which kind of change is shown?','Physical','Chemical reaction','Change of element','The same molecules persist in a different arrangement.','Follow the bond within each molecule.'],
  ['Is an unchanged atom inventory enough to prove a physical change?','No, reactions can conserve every atom too.','Yes, reactions destroy atoms.','Only if the sample is small.','A chemical change can rearrange bonds while conserving atoms.','Compare identities before and after.'],
  ctrl('change','Model transformation','Change arrangement','Separate into two groups','Rearrange bonds'),many,
  specimen+'Begin with AB pairs. A physical rearrangement keeps those pairs intact. The symbolic reaction replaces each two AB with A₂ and B₂. This model tests identity separately from conservation.',
  'Compare the pair identities before and after each change. Keep the same atom total.',
  (a,b,p)=>{
    const n=2+2*b;
    const after=tray(n,j=>a!==2?'AB':j%2?'BB':'AA',p,353,104,250,152,10);
    const g=tray(n,()=> 'AB',0,36,104,250,152,10)+arrow(296,178,46,0,T)+after+
     (a===1?seg([478,108],[478,253],B,3,'4 6'):'')+label(160,90,'Start',B,22)+label(478,90,'Finish',B,22);
    return device('Follow the bonds',g,['Moved pairs','Grouped pairs','New pairs'][a],rows([['AB at start',n],['AB at finish',a===2?0:n],['A₂ at finish',a===2?n/2:0],['B₂ at finish',a===2?n/2:0],['Change',['Rearranged positions','Physical separation','Bond rearrangement'][a]]]));
  },
  [howMany('Six AB molecules melt without a reaction. How many AB molecules survive?',6,'Each internal bond survives.','Count molecules across the phase change.'),
   Q(1,'What proves the other model changes chemical identity?','New A₂ and B₂ molecules appear.','The particles move.','Total atoms stay fixed.','New pairings are different chemical species.','Read the links.')],
  i=>{
    const n=2*i+4;
    return work('A virtual crystal contains '+n+' AB pairs. After warming, each pair is still bonded internally but moves freely among neighboring pairs.',
      count('Total number of atoms after the change?',2*n,'Every AB contains two atoms.','Distinguish pairs from individual atoms.'),
      Q(i,'What does the unchanged pairing support?','A physical phase change','An exchange of A and B identities','Proof that no motion occurred','Molecular identity is retained.','Look inside each pair.'));
  },
  i=>{
    const n=i+3;
    return work('A model begins with '+2*n+' AB molecules. Every bond is replaced, giving only A₂ and B₂. No atoms enter or leave.',
      howMany('How many B₂ molecules result?',n,'Every pair of B atoms now shares one molecule.','Count B before regrouping.'),
      Q(i,'Why is this chemical even though atom totals match?','The set of molecular species changed.','Any movement is chemical.','The atoms escaped.','Conservation allows rearrangement.','Compare species as well as atoms.'));
  });
 install(14,'The museum cabinet','Classify an unknown using stoichiometry and particle-level evidence together.',
  'Two displays report matching atom counts.|Inspect the bonds in each display.|Compare identical pairs with separate species.|Which label belongs on the cabinet?',
  ['Only separate A and B atoms occur, both present. Is the sample a pure compound?','No','Yes','Only for equal counts','The different species coexist without forming AB.','Check for shared particles.'],
  ['What information distinguishes pure AB from separate A₂ and B₂ with the same totals?','Which atoms are bonded together','Total number of atoms alone','Volume of the display alone','Connectivity distinguishes the species.','Compare each molecular diagram.'],
  ctrl('kind','Particle grouping','A₂ only','AB only','A₂ with B₂'),many,
  specimen+'The number of copies counts molecules. Equal A and B totals can come from AB molecules alone or from an equal mixture of A₂ and B₂. Inspect connectivity before assigning a class.',
  'Find two cabinets with the same element totals and different molecular identities.',
  (a,b,p)=>{
    const n=2+2*b,x=a? n:2*n,y=a?n:0;
    const g=tray(n,j=>['AA','AB',j%2?'AA':'BB'][a],p)+info(489,[['A atoms',x],['B atoms',y]]);
    return device('The specimen record',g,['Element','Compound','Mixture'][a],rows([['A atoms',x],['B atoms',y],['Molecular types',a===2?2:1],['Contents',['A₂','AB','A₂ and B₂'][a]]]));
  },
  [howMany('A tray has three A₂ and three B₂ molecules. How many AB molecules are present?',0,'Counting equal A and B gives no AB bonds.','Read the stated species.'),classification(1,'A mixture')],
  i=>{
    const n=i+3,kind=i%3;
    return work('An entire sample consists of '+[2*n+' A₂ molecules',2*n+' AB molecules',n+' A₂ and '+n+' B₂ molecules'][kind]+'. A and B are distinct elements.',
      count('A atoms?',kind===0?4*n:2*n,'Count A within each species.','Read the subscripts.'),
      count('B atoms?',kind===0?0:2*n,'Only symbols B contribute.','Distinguish B₂ from AB.'),
      classification(i,['One element','One compound','A mixture'][kind]));
  },
  i=>{
    const n=i+3,a=2+i%4;
    return work('A sealed tray has '+(2*n+a)+' A atoms and the same number of B atoms. Exactly '+a+' AB molecules are observed. All remaining particles must be A₂ or B₂.',
      howMany('A₂ molecules?',n,'Remove the A atoms accounted for by AB, then pair the remaining A.','Each A₂ requires two A.'),
      Q(i,'Can the tray be pure AB?','No, the remaining elements form distinct molecular species.','Yes, the element totals match.','Yes, every molecule has two atoms.','The count of AB falls short of accounting for every atom.','Test how many atoms AB actually accounts for.'));
  });


 // Isotope identities. Counts represent discrete particles in schematic views.
 const elements=['Carbon','Nitrogen','Oxygen'],symbols=['C','N','O'];
 const atomMenu=ctrl('element','Protons per nucleus','6','7','8');
 const key='The museum key assigns 6 protons to carbon, 7 to nitrogen and 8 to oxygen. ';
 const nameQ=(i,z)=>Q(i,'Which element is it?',elements[z-6],...elements.filter((_,k)=>k!==z-6),'Atomic number counts protons in one nucleus.','Use the element key for one atom.');
 const particles=(ask,n,why,clue)=>N(ask,n,'particles',why,clue);
 function nuclear(x,y,z,n,p){
   const all=z+n;
   let g=disk([x,y],80,'#10233b',D,2);
   for(let j=0;j<all;j++){
     const t=(j<7?j/6:(j-7)/10)*Math.PI*2+.08*Math.sin(p*Math.PI*2),r=j===0?0:j<7?32:63;
     const u=x+r*Math.cos(t),v=y+r*Math.sin(t);
     g+=disk([u,v],13,j<z?'#855025':'#284a61',j<z?A:B,2);
     if(j<z)g+=seg([u-5,v],[u+5,v],W,2)+seg([u,v-5],[u,v+5],W,2);
   }
   return g;
 }
 const isotopePair=(a,b,p)=>{
   const z=6+a,n=b?z+1:z;
   return nuclear(180,178,z,n,p)+label(180,76,symbols[a]+'−'+(n+z),W,22);
 };
 install(21,'The proton signature','Identify an element from the proton count of one atom and separate identity from ion charge.',
  'Open the catalog of atomic identities.|Count the plus signs inside each nucleus.|Now change the number of electrons.|Which label still names the element?',
  ['An atom loses one electron. What happens to its atomic number?','It stays fixed.','It falls by one.','It rises by one.','Electron counts affect charge. The proton count defines the element.','Check which particles are counted.'],
  ['Why count protons per nucleus?','A sample can contain many atoms.','Every sample is a single atom.','Electrons set the proton count.','A bulk total combines all the nuclei.','Look for one particle’s identity.'],
  atomMenu,ctrl('electrons','Electron count relative to protons','Equal','One fewer','One extra'),
  key+'The atomic number Z counts protons per nucleus. Gold plus signs are protons and unmarked beads are neutrons. Electron data give the formal charge in units of positive e. These bookkeeping examples make no stability prediction.',
  'Change the element, then change only the electron count. Compare the catalog name with formal charge.',
  (a,b,p)=>{
    const z=6+a,e=z+[0,-1,1][b];
    return device('Atomic catalog',nuclear(169,178,z,z,p)+info(482,[['Protons',z],['Electrons',e]]),elements[a]+'   ·   '+sign(z-e)+' e',
      rows([['Element',elements[a]],['Protons',z],['Electrons',e],['Atomic number',z],['Charge (e)',z-e]]));
  },
  [N('A particle has six protons and five electrons. Its atomic number?',6,'protons','The element is set by the six protons.','Ignore electrons for this label.'),nameQ(0,6)],
  i=>{
    const z=6+i%3,n=i+2;
    return work(key+'An exhibit has '+n+' identical nuclei, each containing '+z+' protons.',
      N('Protons in the entire exhibit?',n*z,'protons','Count all nuclei for a total.','Multiply the number of nuclei by Z.'),nameQ(i,z));
  },
  i=>{
    const z=6+i%3,n=i+3;
    return work(key+'A collection of '+n+' identical neutral atoms contains '+z*n+' electrons altogether.',
      N('Atomic number of each atom?',z,'protons','A neutral atom has as many protons as electrons. Divide the total among identical atoms.','Use neutrality only after finding the per-atom count.'),nameQ(i,z),
      N('If each atom then loses one electron, what is the combined positive charge?',n,'e','Each new positive ion contributes one unit of charge.','Count the atoms, one transfer each.'));
  });
 install(22,'Neighbors on the mass trace','Use neutron differences and abundance to interpret an isotope distribution.',
  'The detector separates two nearby groups.|Both groups have the same proton count.|Change the fraction in each group.|Where should their average marker fall?',
  ['Two nuclei have the same protons but different neutrons. They are…','isotopes of one element.','different elements.','necessarily ions.','Isotopes differ in mass number while retaining atomic number.','Compare nuclear counts.'],
  ['Why can the mean mass number be fractional?','It averages a population of whole-number counts.','An atom has half a neutron.','Each nucleus contains the mean.','A mean summarizes the mixture.','Imagine equal numbers of two adjacent masses.'],
  atomMenu,rangeControl('heavy','Heavier fraction','25%','50%','75%'),
  key+'Mass number is the whole number of protons plus neutrons. Each pair here has mass numbers 2Z and 2Z + 1. Bar heights are synthetic number fractions. The diamond shows the mean mass number. Actual isotope masses differ from exact integer multiples of the atomic mass unit.',
  'Hold the element fixed and change the abundance. Follow the mean between the two integer mass numbers.',
  (a,b,p)=>{
    const z=6+a,m=2*z,f=(b+1)/4;
    const g=seg([52,248],[349,248],B,3)+[1-f,f].map((v,j)=>slab(80+j*180,247-176*v*p,61,176*v*p,j?'#916132':'#16756e',j?A:T)+label(110+180*j,282,m+j)).join('')+
      diamond([110+180*f,87],V)+info(486,[['Heavier',100*f+'%'],['Mean',m+f]]);
    return device(elements[a]+' isotope peaks',g,'Mass numbers   '+m+' and '+(m+1),rows([['Element',elements[a]],['Lower mass number',m],['Higher mass number',m+1],['Higher share (%)',100*f],['Mean mass number',m+f]]));
  },
  [N('Carbon has six protons. How many neutrons are in carbon thirteen?',7,'neutrons','Thirteen minus six gives seven.','Subtract protons from mass number.'),
   Q(1,'Which property is identical for carbon twelve and thirteen?','Atomic number','Neutron count','Mass number','Both have six protons.','Which count defines carbon?')],
  i=>{
    const z=6+i%3,n=i+3;
    return work('Each of '+n+' identical nuclei has atomic number '+z+' and mass number '+(2*z+1)+'.',
      N('Total neutrons in these nuclei?',n*(z+1),'neutrons','Subtract protons from the mass number, then count all nuclei.','Compute one nucleus first.'),
      Q(i,'A nucleus with one fewer neutron but the same Z would be…','another isotope of the same element.','a different element.','an electron.','Protons determine element identity.','Only one nuclear count changed.'));
  },
  i=>{
    const n=i+3,k=1+i%3;
    return work('A synthetic count has '+4*n+' carbon atoms. Of these, '+k*n+' are carbon thirteen and the rest carbon twelve. Use mass numbers as labels.',
      count('How many atoms are carbon twelve?',n*(4-k),'Subtract the heavier count from the total.','There are only two isotopes here.'),
      N('Mean mass number?',12+k/4,'mass-number units','Each heavier atom adds one to the total above a baseline of twelve per atom.','Find the heavier number fraction.'),
      Q(i,'Does the mean give an exact atomic mass in u?','No, mass numbers are integer labels.','Yes, binding never affects mass.','Yes, every isotope has exactly that mass.','A physical mass average needs measured isotope masses.','Separate a count from a mass measurement.'));
  });
 const IE=[['Li','Be',5.39,9.32],['Be','B',9.32,8.30],['N','O',14.53,13.62]];
 install(23,'Exceptions in a row','Compare first ionization energies across a period and explain why simple monotonic rules fail.',
  'An electron leaves a neutral atom.|Compare the energy threshold across a row.|Two neighbors challenge the general trend.|What changed in their outer electrons?',
  ['First ionization energy concerns which process?','Removing one electron from a neutral isolated gaseous atom','Adding a neutron','Breaking a molecular bond','The first step removes one electron from the gas-phase neutral atom.','Start with one isolated atom.'],
  ['Does every adjacent step across a period raise first ionization energy?','No, subshell and pairing effects matter.','Yes, without exception.','No, proton number stays constant.','Increasing effective nuclear attraction gives a trend with exceptions.','Inspect the individual measurements.'],
  ctrl('pair','Neighboring atoms','Li to Be','Be to B','N to O'),ctrl('copies','Independent atoms of each','1','2','3'),
  'First ionization energies in eV per isolated neutral atom use NIST values rounded to hundredths. The broad rise across period two reflects stronger effective attraction. Boron starts a higher 2p subshell after beryllium. Oxygen pairs electrons in a 2p orbital after nitrogen’s singly occupied set. Both comparisons interrupt a simple rise.',
  'Compare one rising pair with each exception. Check how totals change when the number of independent atoms changes.',
  (a,b,p)=>{
    const [x,y,r,s]=IE[a],n=b+1;
    const g=[r,s].map((v,j)=>slab(69+141*j,240-10*v*p,84,10*v*p,j?'#8c552c':'#135960',j?A:T)+label(111+141*j,274,j?y:x)).join('')+
      info(481,[[x+' · eV',r],[y+' · eV',s]]);
    return device('First ionization per atom',g,n+' per group   ·   Difference '+sign(n*(s-r))+' eV',rows([['First',x],['Second',y],['Atoms of each',n],['First total (eV)',r*n],['Second total (eV)',s*n],['Second minus first (eV)',(s-r)*n]]));
  },
  [N('Be needs 9.32 eV and B needs 8.30 eV. Signed B minus Be?',-1.02,'eV','Boron’s threshold is lower by 1.02.','Take second minus first.'),
   Q(1,'What helps explain this drop?','Boron’s first removed electron occupies 2p.','Boron has fewer protons.','Boron has an empty outer shell.','Its first 2p electron is less tightly held than a filled 2s electron in Be.','Look at which subshell loses the electron.')],
  i=>{
    const [x,y,r,s]=IE[i%3],n=i+2;
    return work('First ionization thresholds for '+x+' and '+y+' are '+r+' and '+s+' eV. Compare groups of '+n+' independent neutral atoms of each kind using those rounded values.',
      N('Total for the second group?',s*n,'eV','Use one first ionization per atom.','Multiply the second threshold by its count.'),
      Q(i,'Does this pair follow the broad increasing trend?',s>r?'Yes':'No',s>r?'No':'Yes','Only the number of atoms matters.','Check the sign of the difference per atom.','Compare the two given thresholds.'));
  },
  i=>{
    const n=i+3;
    return work('Nitrogen and oxygen have rounded first ionization energies of 14.53 and 13.62 eV. Compare '+n+' independent neutral atoms of each.',
      N('Signed oxygen group total minus nitrogen group total?',-.91*n,'eV','Multiply the signed per-atom difference by the common atom count.','Oxygen’s first threshold is lower.'),
      Q(i,'Which feature helps explain this local decrease?','Pairing in one oxygen 2p orbital','A smaller oxygen nuclear charge','Removal of a proton','Repulsion within a paired orbital helps make one oxygen electron easier to remove.','Compare the 2p occupations.'));
  });
 install(24,'Two masses, one name','Identify a shared element and reconstruct its isotope counts from two mass peaks.',
  'Two mass labels appear in one exhibit.|Examine each nucleus behind the labels.|Match the protons to an element.|What accounts for the mass difference?',
  ['Two atoms have eight protons and different neutron counts. How many elements are represented?','One','Two','It depends on their electron counts.','Both proton counts are eight.','Compare their atomic numbers.'],
  ['Which observation would instead establish different elements?','Unequal proton numbers','Unequal neutron numbers alone','Unequal numbers of atoms in the sample','Each element has its own atomic number.','Identify the nuclear signature.'],
  atomMenu,ctrl('selection','Nucleus to inspect','Lower mass','Higher mass','Compare both'),
  key+'The lighter nucleus has Z neutrons and the heavier has Z + 1. Gold plus signs mark protons. Unmarked blue beads are neutrons. The drawing arranges them for counting without claiming a physical internal geometry.',
  'Inspect the lighter and heavier nuclei for the same proton count. Compare both labels.',
  (a,b,p)=>{
    const z=6+a,m=z*2;
    const g=b===2?nuclear(154,179,z,z,p)+nuclear(481,179,z,z+1,p)+label(154,286,'A = '+m)+label(481,286,'A = '+(m+1)):
     isotopePair(a,b,p)+info(480,[['Protons',z],['Neutrons',z+b]]);
    return device(elements[a]+'   ·   Z = '+z,g,b===2?'Same element   ·   two isotopes':'Mass number   '+(m+b),rows([['Element',elements[a]],['Protons per atom',z],['Neutrons',b===2?z+' and '+(z+1):z+b],['Mass numbers',b===2?m+' and '+(m+1):m+b]]));
  },
  [N('An oxygen nucleus has eight protons and mass number seventeen. Neutron count?',9,'neutrons','Subtract eight from seventeen.','Use A − Z.'),nameQ(1,8)],
  i=>{
    const z=6+i%3,n=i+4;
    return work(key+'Each nucleus has '+z+' protons. A collection contains '+n+' nuclei of mass number '+2*z+' and one of mass number '+(2*z+1)+'.',
      nameQ(i,z),N('Total neutrons in this collection?',z*n+z+1,'neutrons','Each lighter nucleus contains Z neutrons and the heavy one has one extra.','Subtract Z from each mass label.'),
      Q(i+1,'What explains the two labels?','A one-neutron difference','Two proton numbers','Electron charge alone','Mass number counts nucleons.','Track neutrons separately.'));
  },
  i=>{
    const z=6+i%3,n=2*i+5,k=i+2;
    return work(key+'A group of '+n+' atoms has '+n*z+' protons and '+(n*z+k)+' neutrons. Each atom has the same Z. Its two possible neutron counts are Z and Z + 1.',
      nameQ(i,z),count('How many heavier atoms?',k,'Each heavier nucleus adds one neutron above the baseline of one per proton.','Subtract total protons from total neutrons.'),
      Q(i+1,'Would removing an electron change either nuclear label?','No, neither proton nor neutron count changes.','Yes, it changes mass number.','Yes, it changes Z.','An ion and a neutral atom can have the same nucleus.','Separate electrons from nucleons.'));
  });

 // Electron counting and geometry. Bond arrows are a molecular dipole model.
 const ions='A and B are model ions. A formula unit of a neutral ionic substance uses the smallest positive whole-number ratio for which all signed charges add to zero. These are charge balances, not predictions of isolated molecule shapes. ';
 install(31,'A neutral lattice','Predict the ion ratio that balances positive and negative charges.',
  'A display holds two kinds of ions.|Their numbers can change independently.|Read the sign on each particle.|Which arrangement has no net charge?',
  ['A neutral atom loses two electrons. Its formal charge is…','+2 e','−2 e','Zero','Removing two negative units leaves a positive imbalance.','Track the sign of what leaves.'],
  ['Do opposite signs guarantee zero total charge?','No, both counts and magnitudes matter.','Yes, for any ratio.','Yes, whenever there are two ions.','One doubly charged ion balances two opposite single charges.','Sum the signed contributions.'],
  ctrl('positive','Positive ion','A⁺','A²⁺','A³⁺'),rangeControl('negative','Number of B⁻','1','2','3'),
  ions+'There is one A ion. Each B has one excess electron and charge −e. Vary the valence of A and count how many B ions balance it.',
  'Find two different neutral combinations. Compare with a group containing too few negative ions.',
  (a,b,p)=>{
    const z=a+1,n=b+1;
    const g=atom(109,175,'+'+z,A,34)+repeat(n,j=>atom(248+7*Math.sin(p*6),177+73*(j-(n-1)/2),'−',T,24))+
     info(478,[['Positive','+'+z+' e'],['Negative','−'+n+' e']]);
    return device('Ionic charge balance',g,'Net   '+sign(z-n)+' e',rows([['Positive charge (e)',z],['B ions',n],['Net charge (e)',z-n],['Neutral?',yes(z===n)]]));
  },
  [N('How many B⁻ ions balance two A³⁺ ions?',6,'ions','Two positive triples require six negative singles.','Add the positive charge.'),
   Q(1,'What is the simplest neutral formula with A³⁺ and B⁻?','AB₃','A₃B','AB','Divide both counts by their common factor.','Start with one A.')],
  i=>{
    const n=i+2,z=1+i%3;
    return work('A group contains '+n+' model ions of charge +'+z+' e. Only ions of charge −1 e can be added to the ledger.',
      N('Negative ions needed for neutrality?',n*z,'ions','Each negative ion cancels one positive unit.','Find the positive subtotal.'),
      Q(i,'What changes when an atom loses electrons to form a positive ion?','Its charge','Its proton number','Its element name','The nucleus is unchanged.','Identify the removed particles.'));
  },
  i=>{
    const n=2*(i+3);
    return work('A neutral model lattice has '+n+' ions of charge +3 e and only one other type, of charge −2 e.',
      N('Count of the second ion?',3*n/2,'ions','Divide total positive charge by two.','One negative ion carries two units.'),
      Q(i,'What is the smallest ratio of positive to negative ions?','Two to three','Three to two','One to one','Two triples balance three doubles.','Reduce both counts together.'));
  });
 const partners=['H','O','N'],bonds=['Single','Double','Triple'];
 install(32,'Sharing a pair','Distinguish covalent bond order from the number of bonded atoms.',
  'Two atoms appear in each panel.|Zoom in on the connecting marks.|Each line stands for shared electrons.|What does an extra line represent?',
  ['Two lines between the same atoms represent…','two shared electron pairs.','two extra atoms.','one missing proton.','In a Lewis structure each bond line represents two shared electrons.','Count the lines between the symbols.'],
  ['Does a triple bond mean three separate molecules?','No, it joins one pair of atoms.','Yes, one for each line.','Only when both symbols match.','Bond order counts shared pairs between the same two atoms.','Count endpoints separately.'],
  ctrl('bond','Diatomic molecule','H₂','O₂','N₂'),ctrl('style','Representation','Bond lines','Shared electron dots','Lines and lone pairs'),
  'These neutral diatomic Lewis models use one shared pair in H₂, two in O₂ and three in N₂. Hydrogen needs a duet. The drawn oxygen and nitrogen atoms have octets. Dots outside the bond are unshared pairs. This representation omits orbital and spin detail.',
  'Compare bond lines with electron dots for one pair. Then reveal the unshared pairs.',
  (a,b,p)=>{
    const m=a+1,s=partners[a],n=[0,2,1][a];
    let g=atom(97,176,s)+atom(303,176,s);
    g+=repeat(m,j=>{
      const y=176+(j-(m-1)/2)*29;
      return b===1?disk([186+4*p,y],7,A,K)+disk([214-4*p,y],7,A,K):seg([133,y],[267,y],A,5)+diamond([155+86*p,y],W);
    });
    if(b===2)g+=repeat(2,k=>repeat(n,j=>[0,1].map(t=>disk([89+206*k+16*t,j===0?112:241],6,V,K)).join('')));
    g+=info(493,[['Bond',bonds[a]],['Shared',m*2+' e⁻']]);
    return device('Lewis model   ·   '+s+'₂',g,['Shared pairs','Bond electrons','Including lone pairs'][b],
      rows([['Molecule',s+'₂'],['View',['Lines','Dots','Full Lewis'][b]],['Shared pairs',m],['Shared electrons',2*m],['Unshared pairs per atom',n]]));
  },
  [N('How many shared electrons are in one N₂ triple bond?',6,'electrons','Three shared pairs contain six electrons.','Each pair contains two.'),
   Q(1,'What does a lone pair represent in this drawing?','Two unshared electrons on one atom','Two more bonded atoms','An empty shell','Lone pairs sit outside the bond.','Look for paired dots beside an atom.')],
  i=>{
    const n=i+3,m=i%3+1;
    return work('A diagram shows '+n+' identical molecules, each made of two atoms joined by '+m+' Lewis bond line'+(m===1?'':'s')+'.',
      N('Total shared electrons?',2*n*m,'electrons','Count two electrons for each bond line.','Count all bond lines first.'),
      Q(i,'Does one extra line between the same endpoints add an atom?','No, it adds a shared pair to the model.','Yes, a new atom appears.','Yes, a new nucleus forms.','Endpoints and shared pairs encode different information.','Look at the atom symbols.'));
  },
  i=>{
    const n=i+3;
    return work('A set of '+n+' neutral O₂ Lewis diagrams has two shared pairs per molecule and two unshared pairs per oxygen atom.',
      N('Total valence electrons shown, including shared and unshared?',12*n,'electrons','Each molecule has two shared pairs plus four unshared pairs.','Count shared pairs once per molecule.'),
      Q(i,'What would counting each shared pair once for each atom do to the inventory?','Overcount each shared pair','Miss all lone pairs','Leave the total unchanged','Both atoms use the same pair.','Distinguish counting toward an octet from counting particles.'));
  });
 const shapes=['Tetrahedral','Trigonal pyramidal','Bent'];
 const shapeQ=(i,n)=>Q(i,'Name the molecular shape.',shapes[n],...shapes.filter((_,j)=>j!==n),'Four domains have tetrahedral electron geometry. Naming the molecular shape uses only the bonded atoms.','Count the bonded neighbors and lone pairs separately.');
 // Four unit directions of a regular tetrahedron. Orthographic camera orbit.
 const vertices=[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]];
 function tetra(n,theta){
   const project=([x,y,z])=>{
     const u=x*Math.cos(theta)-z*Math.sin(theta),v=x*Math.sin(theta)+z*Math.cos(theta);
     return {x:186+69*u,y:177+68*(.9*y-.43589*v),depth:.43589*y+.9*v};
   };
   const sites=vertices.map((v,j)=>({...project(v),lone:j>=4-n})).sort((u,v)=>u.depth-v.depth);
   const render=s=>s.lone?disk([s.x-7,s.y],6,V,K)+disk([s.x+7,s.y],6,V,K):disk([s.x,s.y],15+s.depth*2,T,K,3);
   const arms=sites.map(s=>seg([186,177],[s.x,s.y],s.lone?V:s.depth>0?W:B,s.depth>0?6:3,s.lone?'3 7':'')).join('');
   return arms+sites.filter(s=>s.depth<0).map(render).join('')+atom(186,177,'X',A,23)+sites.filter(s=>s.depth>=0).map(render).join('');
 }
 install(33,'Around the center','Predict molecular shape from a tetrahedral set of four electron domains.',
  'Four electron groups surround the center.|Turn the model to inspect the depth.|Some groups become unshared pairs.|Which atoms define the visible shape?',
  ['A central atom has four single bonds and no lone pairs. Ideal arrangement?','Tetrahedral','Linear','Square planar','Four equivalent domains spread in three dimensions in this simple model.','Look for a three-dimensional arrangement.'],
  ['Do lone pairs count when naming the molecular shape?','They influence positions but are not atoms.','They count as extra bonded atoms.','They always leave the shape unchanged.','Electron geometry includes lone pairs. A molecular shape traces atomic positions.','Count neighbors separately from electron groups.'],
  ctrl('lone','Central lone pairs','0','1','2'),rangeControl('view','View angle','0°','25°','70°'),
  'Four electron domains surround X. Solid arms end in atoms. Dotted arms lead to a lone pair. The illustration projects an ideal tetrahedron onto the screen. Lone pairs can shift actual bond angles. This model predicts broad shapes without fitting exact angles.',
  'Replace a neighbor with a lone pair. Rotate the same configuration before deciding whether its shape changed.',
  (a,b,p)=>{
    const view=[0,25,70][b];
    const g=tetra(a,(view-16*(1-p))*Math.PI/180)+info(482,[['Neighbors',4-a],['Lone pairs',a]]);
    return device('Four domains   ·   '+view+'°',g,shapes[a],rows([['View (°)',view],['Bonded neighbors',4-a],['Lone pairs',a],['Electron geometry','Tetrahedral'],['Molecular shape',shapes[a]]]));
  },
  [N('Two bonded neighbors and two central lone pairs. Total electron domains?',4,'domains','Each bond and each lone pair counts once in this model.','Sum both kinds of group.'),shapeQ(1,2)],
  i=>{
    const n=i+3,j=i%3;
    return work('A tray has '+n+' identical models. Each central atom has four electron domains including '+j+' lone pair'+(j===1?'':'s')+'. Every remaining domain is a single bond to a distinct terminal atom.',
      count('Terminal atoms in all models?',n*(4-j),'Subtract lone pairs before multiplying by the model count.','Count only bonded neighbors.'),shapeQ(i,j));
  },
  i=>{
    const n=i+4,j=1+i%2;
    return work('A projection of '+n+' identical molecules shows '+n*(4-j)+' terminal atoms total. Each center has four domains and only single bonds plus lone pairs.',
      N('Total central lone pairs?',n*j,'pairs','Subtract terminal bonds from total domains.','Each terminal atom uses one domain.'),shapeQ(i,j));
  });
 install(34,'Which arrows cancel','Predict molecular polarity by adding idealized bond dipole vectors.',
  'Two bonds pull in different directions.|Compare their strengths and their angle.|Place the arrows head to tail.|When can the entire dipole vanish?',
  ['Two equal bond dipoles point in opposite directions. Their vector sum is…','zero.','twice one magnitude.','one magnitude.','Opposite equal vectors cancel.','Compare direction as well as magnitude.'],
  ['Why can a bent molecule with two equal polar bonds have a net dipole?','The arrows need not point in opposite directions.','Bending adds a proton.','Equal arrows always cancel.','The components along the bisector can reinforce.','Project both arrows onto the middle direction.'],
  ctrl('angle','Bond angle','180°','120°','90°'),ctrl('size','Bond strengths','1 and 1','1 and 2','2 and 2'),
  'This ideal two-vector model ignores other dipole contributions. The gold center connects to two atoms. Cyan arrows have the indicated relative magnitudes. The violet resultant sums their components. Equal opposite dipoles cancel. A bent pair can reinforce along the bisector.',
  'Find a zero resultant, then break cancellation by changing angle alone or strength alone.',
  (a,b,p)=>{
    const degrees=[180,120,90][a],u=degrees*Math.PI/360,x=[1,1,2][b],y=[1,2,2][b],dx=(y-x)*Math.sin(u),dy=(x+y)*Math.cos(u),m=Math.hypot(dx,dy);
    let g='';
    for(const [s,n] of [[-1,x],[1,y]]){
      const r=s*Math.sin(u),t=-Math.cos(u);
      g+=seg([183,198],[183+130*r,198+130*t],B,3)+disk([183+130*r,198+130*t],14,T,K)+arrow(183+23*r,198+23*t,43*n*r,43*n*t,T);
    }
    g+=atom(183,198,'X',A,18)+arrow(357,251,39*dx*p,-39*dy*p,V,6)+info(480,[['Angle',degrees+'°'],['Strengths',x+' and '+y]]);
    return device('Bond dipoles   ·   relative units',g,'Net   '+format(m)+'   ·   '+(m<1e-8?'Nonpolar':'Polar'),rows([['Angle (°)',degrees],['First strength',x],['Second strength',y],['Net magnitude',m],['Model polarity',m<1e-8?'Nonpolar':'Polar']]));
  },
  [N('Two components point right with strength three and left with strength one. Net magnitude?',2,'relative units','The opposing components subtract.','Keep the arrows signed.'),
   Q(1,'Do identical polar bonds alone guarantee a nonpolar molecule?','No, the geometry also matters.','Yes, equal strengths cancel at any angle.','Yes, because each bond is polar.','Nonopposing vectors can reinforce.','Compare bent and linear arrangements.')],
  i=>{
    const n=i+2,k=i%2?i+1:0;
    return work('A linear model has opposite bond dipoles with relative strengths '+n+' and '+(n+k)+'. No other contributions act.',
      N('Net magnitude?',k,'relative units','Subtract opposing arrow lengths.','Take the absolute difference.'),
      Q(i,'How is this model classified?',k?'Polar':'Nonpolar',k?'Nonpolar':'Polar','Always ionic','Only a zero resultant is nonpolar in this model.','Check whether cancellation is exact.'));
  },
  i=>{
    const n=i+3;
    return work('Two equal bond vectors have relative magnitude '+n+' each and a 120° included angle. Each projects half its magnitude along the bisector, with cancelling sideways components.',
      N('Net magnitude?',n,'relative units','Two equal half-magnitudes add along the bisector.','Keep only the uncancelled components.'),
      Q(i,'Which single geometric change would eliminate this result?','Open the angle to 180°.','Close it to 90°.','Rotate the whole molecule.','Equal vectors cancel when antiparallel.','Change relative orientation, not the viewing direction.'));
  },[[0,0],[0,1],[1,0],[2,2]]);

 // Quantities. Symbolic A and B records do not specify physical procedures.
 const mole=(ask,n,why,clue)=>N(ask,n,'mol',why,clue);
 const groupCount=(x,y,formula,total,p)=>slab(x,y,158,150,'#10273e',B)+repeat(total,j=>{
   const cols=total===1?1:2,k=Math.ceil(total/cols);
   return group(x+(j%cols+.5)*158/cols,y+(Math.floor(j/cols)+.5)*150/k+3*Math.sin(6*p+j),formula,formula.length>2?8:10);
 });
 const balance='A₂ + B₂ → 2AB is an abstract particle ledger. One A₂ and one B₂ can form two AB. Coefficients count molecules while subscripts count atoms within each molecule. ';
 const supplyA=ctrl('availableA','Initial A₂','1 molecule','2 molecules','3 molecules');
 const supplyB=ctrl('availableB','Initial B₂','1 molecule','2 molecules','3 molecules');
 function reactionView(x,y,z,p,formula='AB'){
   return groupCount(27,102,'AA',x,0)+groupCount(201,102,'BB',y,0)+arrow(368,179,58,0,T)+groupCount(444,102,formula,z,p)+
     label(107,88,x+' A₂',T,22)+label(280,88,y+' B₂',A,22)+label(522,88,z+' '+(formula==='AB'?'AB':'A₂B'),W,22);
 }
 install(41,'Counting by the mole','Name the counted entity before converting between molecules and their constituent atoms.',
  'A tiny symbol represents many molecules.|The count depends on what you name.|Zoom from molecules to individual atoms.|Which quantity should the label report?',
  ['A mole of AB molecules contains how many moles of atoms in total?','Two','One','Half','Each molecule contains two atoms.','Name the entity taken as a unit.'],
  ['Do equal moles of different molecules imply equal masses?','No, masses per molecule can differ.','Yes, equal counts fix mass.','Only when the colors match.','A mole fixes a count. Mass also depends on the entity.','Compare a count with a mass.'],
  ctrl('formula','Formula','A₂','AB','A₂B'),ctrl('amount','Molecule amount','1 mol','2 mol','3 mol'),
  specimen+'One mole contains exactly 6.02214076 × 10²³ specified entities. Each pictured molecular icon represents one mole of that molecule. The atom totals count the atoms it contains and do not imply free atoms.',
  'Keep molecular amount fixed and change the formula. Compare the amounts of A atoms, B atoms and all atoms.',
  (a,b,p)=>{
    const n=b+1,f=['AA','AB','AAB'][a],x=n*(f.split('A').length-1),y=n*f.length-x;
    return device('One icon   ·   one mole',tray(n,()=>f,p,30,96,328,157,11)+info(491,[['A atoms',x+' mol'],['B atoms',y+' mol']]),
      'All atoms   '+(x+y)+' mol',rows([['Formula',['A₂','AB','A₂B'][a]],['Molecules (mol)',n],['A atoms (mol)',x],['B atoms (mol)',y],['All atoms (mol)',x+y]]));
  },
  [mole('Three moles of A₂B molecules contain how many moles of A atoms?',6,'There are two A atoms per molecule.','Read the subscript on A.'),
   Q(1,'Which count must be stated when naming a mole?','The type of entity','The color of the sample','The container volume','Atoms, molecules and ions are different entities.','Ask what one unit represents.')],
  i=>{
    const n=i+2;
    return work('A model contains '+n+' mol of A₂B molecules.',
      mole('Moles of all constituent atoms?',3*n,'There are three atoms per molecule.','Include both elements.'),
      Q(i,'Which sample has the same number of molecules?','The same amount in moles of AB','The same mass of any substance','The same number of moles of individual atoms','Equal amounts of specified molecules give equal molecule counts.','Keep the entity type consistent.'));
  },
  i=>{
    const n=i+3;
    return work('A mixture contains '+n+' mol AB molecules and '+2*n+' mol A₂ molecules.',
      mole('Moles of A atoms?',5*n,'Count one A in each AB and two in each A₂.','Add the contributions by species.'),
      Q(i,'Could equal total moles of molecules guarantee the same atom count for any mixture?','No, molecular formulas matter.','Yes, atoms and molecules always coincide.','Only if the containers match.','The number of atoms per molecule can vary.','Replace a diatomic species by a triatomic one.'));
  });
 install(42,'An equation audit','Balance atom inventories by changing coefficients while retaining chemical identities.',
  'Each formula names one particle type.|Change how many copies appear.|Compare each element across the arrow.|Which adjustment keeps every atom accounted for?',
  ['Why change the coefficient instead of the subscript?','A subscript can change the substance.','Coefficients alter individual atoms.','Subscripts never affect composition.','The coefficient scales the number of intact particles.','Keep each formula unchanged.'],
  ['Is an equal total number of atoms enough to balance an equation?','No, each element must balance.','Yes, any atom can replace another.','Yes, only the total count matters.','A valid rearrangement preserves each element separately.','Keep a separate ledger for A and B.'],
  ctrl('sets','A₂ and B₂ copies each','1','2','3'),rangeControl('product','Proposed AB copies','2','4','6'),
  balance+'Change only the number of complete copies. A proposed equation can be invalid. The difference counts missing or extra product atoms of each element.',
  'Compare a balanced equation with a surplus on one side. Restore balance using whole molecules.',
  (a,b,p)=>{
    const n=a+1,z=2*(b+1);
    return device('Proposed particle ledger',reactionView(n,n,z,p),2*n===z?'Balanced':'Check both elements',
      rows([['A₂ and B₂ each',n],['AB proposed',z],['A before and after',2*n+' → '+z],['B before and after',2*n+' → '+z],['Balanced?',yes(2*n===z)]]));
  },
  [howMany('Two A₂ and two B₂ molecules rearrange completely into AB. How many AB molecules?',4,'Both starting species contain four atoms of their own element.','Count either element.'),
   Q(2,'Would changing AB to A₂B simply increase the amount of AB?','No, it changes the formula.','Yes, the same substance remains.','Only for large numbers.','Subscripts describe composition within a particle.','Compare the atoms in a single particle.')],
  i=>{
    const n=i+2;
    return work('A symbolic record has '+n+' A₂ and '+n+' B₂ molecules on the left. AB is the only species on the right. No atoms escape.',
      howMany('Required AB coefficient?',2*n,'Each reactant contributes twice its count in atoms.','Match A first, then B.'),
      Q(i,'Which is the simplest whole-number coefficient ratio A₂ to B₂ to AB?','One to one to two','One to two to one','Two to two to one','Divide every coefficient by the same common factor.','Check both atom ledgers.'));
  },
  i=>{
    const n=i+2;
    return work('A proposal shows '+2*n+' A₂ plus '+n+' B₂ yielding only '+3*n+' AB. The total atom count happens to agree.',
      count('A atoms missing from the proposed right side?',n,'The left has twice the A₂ count in A atoms. Each AB contains one A.','Subtract the proposed A inventory from the original.'),
      Q(i,'What is the defect in the proposal?','It replaces some A atoms with B atoms.','No defect, the grand total agrees.','It changes the meaning of every coefficient.','Surplus B exactly hides the missing A in the combined count.','Compare each element separately.'));
  });
 install(43,'The first empty bin','Use complete reaction groups to determine the limiting amount and leftovers.',
  'Two bins hold different molecular pairs.|Each group needs both particle types.|Watch the unused particles after rearrangement.|Which bin limits the product count?',
  ['If two A₂ and five B₂ follow A₂ + B₂ → 2AB to completion, which runs out first?','A₂','B₂','Both together','One of each is used per group.','Count the number of complete groups.'],
  ['Can you always choose the smaller raw count as limiting?','No, the coefficients also matter.','Yes, regardless of the equation.','Only larger molecules can limit.','An equation can use several of one particle per group.','Compare available count divided by required count.'],
  supplyA,supplyB,balance+'This ideal model continues until no complete reaction group remains. Unused starting molecules stay in the ledger. Side reactions and rates are outside this count model.',
  'Make A₂ limiting, then B₂ limiting. Compare with exact matching amounts.',
  (a,b,p)=>{
    const x=a+1,y=b+1,g=Math.min(x,y);
    return device('Count complete groups',reactionView(x,y,2*g,p),x===y?'Both used up':(x<y?'A₂':'B₂')+' limits',
      rows([['A₂ before',x],['B₂ before',y],['AB formed',2*g],['A₂ unused',x-g],['B₂ unused',y-g]]));
  },
  [howMany('Two A₂ and three B₂ follow the one-to-one reaction. How many AB form?',4,'Two complete groups produce two AB each.','Use the limiting count.'),
   Q(1,'Which molecules remain unused?','One B₂','One A₂','None','There was one more B₂ than needed.','Subtract complete groups from each initial count.')],
  i=>{
    const n=i+2,x=n+(i%2),y=n+1-(i%2);
    return work('A₂ + B₂ → 2AB starts with '+x+' A₂ and '+y+' B₂. Count all possible complete groups.',
      howMany('Maximum AB count?',2*n,'Each complete group makes two molecules.','Use the smaller count in this one-to-one case.'),
      Q(i,'Which species limits?',x<y?'A₂':'B₂',x<y?'B₂':'A₂','Neither','The first empty bin stops further complete groups.','Compare both starting counts.'));
  },
  i=>{
    const n=i+2;
    return work('An abstract reaction 2A + B → A₂B begins with '+(2*n+1)+' A atoms and '+(n+2)+' B atoms. Count whole particles only.',
      howMany('Maximum A₂B molecules?',n,'Every group requires two A atoms. A lone extra A cannot complete another group.','Use whole pairs.'),
      Q(i,'Why can the larger raw bin still limit?','A is consumed twice per group.','B never participates.','Each B creates extra A.','The stoichiometric demand determines capacity.','Compare available groups per bin.'));
  },[[0,0],[0,1],[1,0],[2,2]]);
 install(44,'Every atom returns','Reconcile a product record with both unused reactants and indivisible reaction groups.',
  'One record lists only the new molecules.|The second record includes unused material.|Audit the atoms before and after.|Can both records describe the same collection?',
  ['In 2A₂ + B₂ → 2A₂B, how many A atoms enter one group?','Four','Two','One','Multiply the coefficient by the subscript.','Count A₂ pairs.'],
  ['Why retain the unused molecules in the final inventory?','Their atoms still belong to the system.','They turn into energy.','Only unused atoms count.','The closed-system comparison includes all species on each side.','Trace every atom across the boundary.'],
  ctrl('availableA','Initial A₂','2 molecules','3 molecules','4 molecules'),supplyB,
  'The symbolic rule 2A₂ + B₂ → 2A₂B consumes two A₂ and one B₂ per complete group. The diagram highlights the product. The table also includes unused molecules. Total atoms of each kind include both product and unused molecules.',
  'Try an odd A₂ count and look for a remainder. Then supply enough for two complete groups.',
  (a,b,p)=>{
    const x=a+2,y=b+1,n=Math.min(Math.floor(x/2),y),z=2*n;
    return device('Product and remainders',reactionView(x,y,z,p,'AAB'),'Unused   '+(x-z)+' A₂   ·   '+(y-n)+' B₂',
      rows([['Initial A₂',x],['Initial B₂',y],['Product A₂B',z],['Unused A₂',x-z],['Unused B₂',y-n],['All final A atoms',2*z+2*(x-z)],['All final B atoms',z+2*(y-n)]]));
  },
  [howMany('Under 2A₂ + B₂ → 2A₂B, start with three A₂ and two B₂. How many A₂B can form?',2,'Only one complete group fits.','Two A₂ are required per group.'),
   Q(1,'Which molecules remain after that group?', 'One A₂ and one B₂','Only one A₂','Neither reactant remains','The group uses two A₂ and one B₂.','Subtract both consumed quantities.')],
  i=>{
    const n=i+3,x=2*n+1,y=n+2;
    return work('For 2A₂ + B₂ → 2A₂B, start with '+x+' A₂ and '+y+' B₂. Allow complete groups only until none remain.',
      howMany('Maximum product count?',2*n,'Each complete group gives two products.','Check each bin against its required count.'),
      count('Total final A atoms, including unused A₂?',2*x,'No A atoms were lost. Include the unpaired A₂ molecule.','Audit product and remainder.'),
      Q(i,'A product-only report misses which material?','One A₂ and two B₂','No material','Only two A₂','Both bins retain molecules after whole groups are removed.','Subtract actual consumption.'));
  },
  i=>{
    const n=i+2,y=1+i%4;
    return work('The only allowed forward rule is 2A₂ + B₂ → 2A₂B. There was no product initially. A final collection contains '+2*n+' A₂B, one A₂ and '+y+' B₂.',
      howMany('Initial B₂ count?',n+y,'Each product holds one B atom. Add the unused pairs.','Reverse the group ledger.'),
      howMany('Initial A₂ count?',2*n+1,'Each product accounts for one original A₂.','Remember the unused pair.'),
      Q(i,'Can another complete forward group form?','No, only one A₂ remains.','Yes, any B₂ is enough.','Yes, leftover atoms always react.','The rule requires two A₂ molecules at once.','Compare the leftovers with one group.'));
  });

 // Solutions. The model holds total liquid volume separately from dye amount.
 const ml=(ask,n,why,clue)=>N(ask,n,'mL',why,clue);
 const tracer=(ask,n,why,clue)=>N(ask,n,'dye units',why,clue);
 const concentration=(ask,n,why,clue)=>N(ask,n,'units per 100 mL',why,clue);
 const blue='A marker represents one equal dye unit. The liquid is uniform, volumes add, and no dye escapes except in the measured transfer. Concentration here is 100 times dye units divided by mL, reported per 100 mL. ';
 function reservoir(x,w,v,m,cap,p){
   const depth=180*v/cap,top=257-depth,k=Math.max(1,Math.ceil(m/6));
   const tint=m/v>.12?'#115996':m/v>.075?'#1a74a9':m/v>0?'#3087aa':'#345877';
   let g=path('M'+x+' 72v190h'+w+'V72',B,5)+repeat(3,j=>seg([x,212-j*45],[x+13,212-j*45],W,2));
   if(v===0)return g;
   g+=path('M'+(x+5)+' '+top+'h'+(w-10)+'v'+depth+'h'+(10-w)+'Z','none',0,tint)+seg([x+6,top],[x+w-6,top],T,3);
   g+=repeat(m,j=>{
     const row=Math.floor(j/6),n=Math.min(6,m-6*row),u=(j%6+.5)/n;
     return disk([x+12+(w-24)*u+2*Math.sin(j+6*p),top+depth*(row+.5)/k+2*Math.cos(7*j+p*6)],7,A,K,2);
   });
   return g;
 }
 install(51,'Same tint, different amounts','Compare dye quantities at equal volume and concentrations at unequal volume.',
  'Two liquid records show a blue tint.|Count the gold dye markers inside.|Now compare equal volumes from each sample.|What does a concentration reading measure?',
  ['Twice the dye in twice the volume gives…','the same concentration.','twice the concentration.','half the concentration.','Equal scaling preserves a ratio.','Compare equal sample volumes.'],
  ['Why is color alone a weak comparison?','Lighting and path length can differ.','Tint determines total volume.','Every sample has identical concentration.','A calibrated amount per volume is more direct than appearance.','Identify changes in viewing conditions.'],
  ctrl('amount','Dye units','4','8','12'),rangeControl('volume','Volume','50 mL','100 mL','200 mL'),
  blue+'Each setting selects a separate virtual sample. The tint is illustrative. Use the marker count and volume reading for exact comparisons.',
  'Double both readings and compare concentration. Now hold amount fixed and vary only volume.',
  (a,b,p)=>{
    const m=4*(a+1),v=50*2**b,c=m*100/v;
    return device('Dye density',reservoir(68,258,v,m,200,p)+info(476,[['Dye units',m],['Volume',v+' mL']]),c+' units per 100 mL',
      rows([['Dye units',m],['Volume (mL)',v],['Units per 100 mL',c]]));
  },
  [concentration('Eight dye units in 200 mL. How many per 100 mL?',4,'Half the volume contains half the dye.','Use an equal 100 mL portion.'),
   Q(2,'Which reading has the same concentration?','Two units in 50 mL','Eight units in 100 mL','Four units in 200 mL','Two units in fifty scale to four per hundred.','Scale both quantities together.')],
  i=>{
    const n=i+2,k=2+i%4;
    return work('A virtual sample contains '+n*k+' uniform dye units in '+100*k+' mL.',
      concentration('Dye concentration?',n,'Divide by the number of hundred-millilitre portions.','Find the amount in an equal reference volume.'),
      Q(i,'What happens if a second identical sample is combined with this one?','Amount doubles while concentration stays fixed.','Concentration doubles while volume stays fixed.','Amount stays fixed while concentration halves.','Both extensive quantities double.','Compare the new ratio.'));
  },
  i=>{
    const n=2*(i+3);
    return work('One sample holds '+n+' units per 100 mL in 200 mL. Another holds '+2*n+' units per 100 mL in 100 mL. Combine them in a virtual vessel with additive volume.',
      tracer('Total dye units?',4*n,'Recover each amount by multiplying concentration by its volume in hundreds of mL.','Add amounts first.'),
      Q(i,'Why does the simple average of the two concentrations fail?','Their volumes differ.','The dyes must escape.','A mixture has no concentration.','Each concentration contributes in proportion to volume.','Which sample supplies more liquid?'));
  },[[0,0],[1,1],[2,1],[2,2]]);
 install(52,'The returning blue','Predict whether a refill restores concentration by tracking which dye markers return.',
  'Ten markers color the museum display.|Half the liquid moves into storage.|Compare equal portions from both chambers.|What if only water returns?',
  ['A uniform 100 mL sample loses half its liquid, then returns to 100 mL with pure water. Final fraction of starting concentration?','One half','All','One quarter','Half the original dye remains in the original volume.','Identify which markers return.'],
  ['Why might removing half alone leave concentration unchanged?','Dye and liquid leave in proportion.','No dye leaves.','The liquid volume stays fixed.','Both concentration inputs shrink in the same ratio.','Compare equal portions in each chamber.'],
  ctrl('removed','Portion moved aside','50 mL','20 mL','40 mL'),ctrl('refill','What returns?','Nothing yet','Original portion','Equal volume of water'),
  blue+'The museum begins with ten dye units in 100 mL. The side chamber holds the removed solution unless it returns. Pure water contains no dye. Track both chambers so that every marker is accounted for.',
  'Move aside half. Return that portion, then compare with an equal-volume refill of pure water.',
  (a,b,p,intro,cue)=>{
    const d=[50,20,40][a],w=d/10,side=b===1?0:w,m=10-side,v=b===0?100-d:100;
    const j=intro?cue:-1,vol=j===0?100:j>0?50:v,dye=j===0?10:j>0?5:m,stored=j===0?0:j>0?5:side;
    const g=reservoir(58,212,vol,dye,100,p)+reservoir(370,212,10*stored,stored,100,p)+
     label(164,292,vol+' mL',T,22)+label(476,292,10*stored+' mL',T,22)+
     (j===3?label(476,114,'Water?',B,23):j===0?'':arrow(b===1&&!intro?355:285,178,b===1&&!intro?-70:70,0,A));
    return device(intro?'Display   ·   side chamber':'Moved aside   ·   '+d+' mL',g,format(100*m/v)+' units per 100 mL',
      rows([['Portion removed (mL)',d],['Refill',['None','Original','Water'][b]],['Display (mL)',v],['Display dye',m],['Side dye',side],['Units per 100 mL',100*m/v]]));
  },
  [tracer('With 50 mL moved aside and pure water restoring the display to 100 mL, how much dye is in the display?',5,'Five units leave and none return.','Count what remains in storage.'),
   Q(1,'Which refill restores all ten dye units?','Return the original portion.','Add pure water.','Leave the sample aside.','Only the removed solution contains the other five markers.','Follow the side chamber.')],
  i=>{
    const n=2*(i+3);
    return work('An animation starts with '+n+' dye units in 100 mL. Half the uniform liquid leaves. Pure water restores 100 mL. A virtual sieve later removes only inert flecks, retaining no dye or liquid.',
      concentration('Final dye concentration?',n/2,'Half the markers remain in the original volume. The sieve does not retain dye.','Separate the two interventions.'),
      Q(i,'Which intervention changed concentration?','The pure-water refill','Only the sieve','Only removal of the mixed sample','The refill adds solvent without solute.','Trace amount and volume together.'));
  },
  i=>{
    const n=i+3;
    return work('A virtual display contains '+4*n+' units in 200 mL. One quarter of the uniform liquid goes to storage. The display returns to 200 mL with pure water.',
      tracer('Dye units still in storage?',n,'Storage receives the same fraction of the dye as of the liquid.','Compute the removed share.'),
      concentration('Final display concentration?',1.5*n,'Three quarters of the original amount now occupy 200 mL.','Divide the display amount by two.'),
      Q(i,'Could returning the original portion instead produce this lower concentration?','No, that restores the original ratio.','Yes, either refill is identical.','Yes, storage removes dye permanently.','The original portion carries dissolved dye.','Compare the two possible refills.'));
  },[[0,0],[0,1],[0,0],[0,2]]);
 install(53,'A logarithmic scale','Interpret pH as a logarithmic measure and distinguish acidity from total amount.',
  'A virtual probe reports an acidity index.|Each step changes a concentration ratio.|Compare equal readings at different volumes.|What does the instrument actually measure?',
  ['Which ideal aqueous sample has greater hydronium concentration, pH five or six?','pH five','pH six','Both match','A decrease by one pH unit increases hydronium activity tenfold.','Use the negative logarithm.'],
  ['What describes a Brønsted acid in a proton-transfer model?','A proton donor','Only an electron counter','A proton acceptor','An acid donates a proton to a base.','Track the transferred proton.'],
  rangeControl('ph','Simulated pH','5','6','7','8','9'),ctrl('volume','Sample volume','100 mL','200 mL','300 mL'),
  'For this ideal dilute water model at 25 °C, use [H₃O⁺] ≈ 10⁻ᵖᴴ mol/L and pH + pOH ≈ 14. Neutral means equal hydronium and hydroxide activities. A Brønsted acid donates a proton and a base accepts it. The volume selector compares separate samples at the same pH.',
  'Compare two adjacent pH levels at fixed volume. Then compare equal pH at different sample volumes.',
  (a,b,p)=>{
    const ph=5+a,v=100*(b+1),nm=10**(9-ph)*v/1000;
    const g=repeat(5,j=>slab(40+j*61,132,51,68,['#80423d','#75582b','#245b4d','#174559','#2e3a70'][j],j===a?W:D)+label(66+j*61,176,5+j))+
     arrow(66+61*a,82+8*p,0,37,0===a?A:T)+info(489,[['Volume',v+' mL'],['H₃O⁺',format(nm)+' nmol']]);
    return device('Ideal water model   ·   25 °C',g,'pH '+ph+'   ·   pOH '+(14-ph),rows([['pH',ph],['pOH',14-ph],['Volume (mL)',v],['Hydronium (nmol)',nm],['Class',ph<7?'Acidic':ph>7?'Basic':'Neutral']]));
  },
  [N('At 25 °C, moving from pH 7 to pH 5 multiplies model hydronium concentration by what factor?',100,'times','Every downward step multiplies by ten.','Count two logarithmic steps.'),
   Q(0,'What happens to concentration if another identical sample is combined with the first?','It stays fixed.','It doubles.','It must become neutral.','Identical uniform samples have the same composition.','Compare concentration with total amount.')],
  i=>{
    const v=100*(i+2),ph=5+i%5;
    return work('An ideal sample at 25 °C has pH '+ph+' and volume '+v+' mL. Use pH + pOH = 14 and hydronium concentration 10 raised to negative pH in mol/L.',
      N('pOH?',14-ph,'pOH units','Subtract pH from fourteen.','Use the stated temperature model.'),
      N('Hydronium amount in nanomoles?',10**(9-ph)*v/1000,'nmol','Multiply concentration by litres, then convert moles to nanomoles.','One mole equals one billion nanomoles.'),
      Q(i,'Does volume alone classify the sample as acidic or basic?','No, compare the ion concentrations.','Yes, small volumes are always acidic.','Yes, large volumes are neutral.','Concentration and amount play different roles.','Inspect the measured pH.'));
  },
  i=>{
    const n=i+3;
    return work('An ideal probe records pH 6 for '+n+' mL and pH 7 for '+n*10+' mL in two separate aqueous samples at 25 °C.',
      N('Hydronium amount in the first, in nanomoles?',n,'nmol','At pH six the model gives one micromole per litre, equal to one nanomole per mL.','Convert volume before multiplying.'),
      Q(i,'Which contains the greater total amount of hydronium?','The amounts match.','The first.','The second.','The tenfold volume offsets a tenfold concentration difference.','Compare concentration times volume.'));
  },[[2,0],[1,0],[0,0],[0,2]]);
 install(54,'Two changes, one reading','Audit dilution followed by removal of a well-mixed portion.',
  'Water enters a virtual dye chamber.|The display now contains more liquid.|Move a mixed portion into storage.|Which reading survives the second change?',
  ['A uniform sample is diluted, then half of that mixture leaves. Which step lowers concentration?','Adding pure water','Taking half of the uniform mixture','Both steps lower it equally','Only adding water changes the ratio in this model.','Track both dye amount and volume after each step.'],
  ['What justifies assigning equal concentrations to the two portions?','The mixture is uniform before the split.','The portions must be the same size.','A marker cannot move.','Every representative portion contains proportional amounts of dye and solvent.','Test the mixing assumption.'],
  rangeControl('water','Water added to 100 mL','0 mL','50 mL','100 mL'),ctrl('share','Mixed portion moved','None','One quarter','Half'),
  blue+'The display starts with twelve units in 100 mL. Choose a water addition, mix uniformly, then move the selected fraction to storage. The two vessels share a volume scale. This uses an ideal uniform split and ignores sticking and evaporation.',
  'Add 100 mL of water and compare the reading before and after half moves aside. Then vary the water addition.',
  (a,b,p)=>{
    const x=100+50*a,f=[0,.25,.5][b],m=12*(1-f),v=x*(1-f),c=100*m/v;
    const g=reservoir(55,224,v,m,200,p)+reservoir(361,224,x-v,12-m,200,p)+
      label(166,291,format(v)+' mL',B,22)+label(475,291,format(x-v)+' mL',B,22)+(b?arrow(289,176,62,0,T):'');
    return device('Display   ·   storage',g,format(c)+' units per 100 mL',rows([['Water added (mL)',x-100],['Mixed volume (mL)',x],['Display (mL)',v],['Display dye',m],['Stored dye',12-m],['Units per 100 mL',c]]));
  },
  [tracer('Start with twelve units in 100 mL. Add 100 mL of water and move half the mixed solution aside. Dye remaining?',6,'Adding water keeps all twelve. Removing half takes six.','Follow amount through both stages.'),
   Q(1,'After the split, what concentration stays in the display?','Six units per 100 mL','Three units per 100 mL','Twelve units per 100 mL','The remaining six units occupy 100 mL.','Use the remaining volume too.')],
  i=>{
    const n=2*(i+4),a=1+i%3;
    return work('Start with '+n*(a+1)+' dye units in 100 mL. Add '+100*a+' mL of pure water. Mix uniformly and transfer half of the mixture to storage.',
      ml('Remaining volume?',50*(a+1),'Halve the combined volume.','Add water first.'),
      tracer('Dye remaining?',n*(a+1)/2,'The water brings no dye. Removing half of the uniform mixture takes half of the original dye.','Count dye at the mixing step.'),
      concentration('Remaining concentration?',n,'Scale remaining dye to 100 mL.','Uniform removal preserves the post-dilution concentration.'),
      Q(i,'Which measurement distinguishes the split from dilution alone?','Total dye left in the display','Concentration alone after mixing','The color of a label','A uniform split affects amount without changing concentration.','Compare the two histories after mixing.'));
  },
  i=>{
    const n=i+3,start=200,end=200,mixed=2*end;
    return work('A display begins with '+4*n+' dye units in '+start+' mL and ends with '+2*n+' dye units in '+end+' mL. A log claims only one pure-water addition took place. Assume no leaks.',
      ml('Test another explanation. Add pure water, mix thoroughly, then remove half of that mixture. How much water was added if '+end+' mL remains?',mixed-start,'Before the split there were '+mixed+' mL. Subtract the starting '+start+' mL to find the '+(mixed-start)+' mL of added water.','Work back from the volume left after the split.'),
      tracer('How much dye left the display?',2*n,'Subtract final dye from initial dye.','Water addition accounts for no dye loss.'),
      Q(i,'Can the claimed single addition explain both final readings?','No, an addition alone would retain all dye.','Yes, concentration fell.','Yes, provided the water was pure.','The dye balance rules out that proposed history. Other histories may still fit.','Check total amount separately from concentration.'));
  },[[0,0],[2,0],[2,2],[1,2]]);

 // Change. All traces use invented reversible species with no physical recipe.
 const heat=(ask,n,why,clue)=>N(ask,n,'kJ/mol',why,clue);
 const amount=(ask,n,why,clue)=>N(ask,n,'mmol/L',why,clue);
 const rate=(ask,n,why,clue)=>N(ask,n,'mmol/L/s',why,clue);
 const traceGrid=seg([58,79],[58,256],B,2)+seg([58,256],[352,256],B,2)+label(205,288,'Time',B,21)+repeat(3,j=>seg([58,112+48*j],[352,112+48*j],D,1,'5 5'));
 function curves(f,h,p,max,jump){
   let g=traceGrid;
   for(const [fn,c,d] of [[f,T,''],[h,A,'7 5']]){
     if(!fn)continue;
     const at=t=>[jump?112+230*t:65+277*t,256-161*fn(t)/max];
     if(jump){
       const val=c===T?jump[0]:jump[1],y=256-161*val/max;
       g+=seg([60,y],[112,y],c,3,d)+seg([112,y],at(0),c,3,d);
     }
     g+=plot(at,96,c,4,d)+(d?diamond(at(p),c):pin(at(p),c));
   }
   return g;
 }
 install(61,'Where the energy goes','Separate the enthalpy change of a transformation from its activation barrier.',
  'Trace a pathway between two energy levels.|Mark the summit and both endpoints.|A second pathway crosses a lower summit.|Which energy difference actually changes?',
  ['Products have lower enthalpy than reactants. The transformation is…','exothermic.','endothermic.','necessarily instantaneous.','The signed enthalpy change is negative.','Compare final and initial levels.'],
  ['What can a catalyst change without moving the endpoints?','Activation barrier','Initial and final chemical identities by definition','The enthalpy difference for the same net change','An alternative pathway can have a lower barrier.','Inspect the summit separately.'],
  ctrl('final','Product level','10 kJ/mol','30 kJ/mol','50 kJ/mol'),ctrl('peak','Path maximum','60 kJ/mol','70 kJ/mol','80 kJ/mol'),
  'The initial molar enthalpy is 30 kJ/mol on an arbitrary reference. ΔH is product minus reactant. Heights above each endpoint are idealized activation enthalpies. At constant pressure with only expansion work, heat exchanged by the system equals its enthalpy change. The path axis shows progress, not elapsed time.',
  'Move the summit at fixed endpoints. Change one endpoint and compare both activation barriers.',
  (a,b,p)=>{
    const v=10+20*a,h=60+10*b;
    const at=t=>[51+289*t,267-2.3*(t<.5?30+(h-30)*Math.sin(Math.PI*t)**2:v+(h-v)*Math.sin(Math.PI*t)**2)];
    const g=plot(at,80,T,5)+seg([50,198],[343,198],D,2,'4 8')+pin(at(p),A)+label(195,286,'Progress',B,22)+info(491,[['Product',v+' kJ/mol'],['Peak',h+' kJ/mol']]);
    return device('One energy pathway',g,'ΔH   '+sign(v-30)+' kJ/mol',rows([['Product (kJ/mol)',v],['Peak (kJ/mol)',h],['ΔH (kJ/mol)',v-30],['Forward barrier (kJ/mol)',h-30],['Reverse barrier (kJ/mol)',h-v]]));
  },
  [heat('Reactant level 30, product level 10 and peak 60 kJ/mol. Signed ΔH?',-20,'Subtract the initial level from the final one.','Keep the peak out of this difference.'),
   Q(1,'Does a negative ΔH alone establish a fast reaction?','No, activation barriers matter.','Yes, energy release fixes the rate.','Yes, all barriers vanish.','Heat exchange and reaction speed answer different questions.','Check the path maximum.')],
  i=>{
    const x=i+8,y=2*x,h=3*x;
    return work('An abstract profile starts at '+x+' kJ/mol, reaches '+h+' kJ/mol and ends at '+y+' kJ/mol.',
      heat('Signed ΔH?',y-x,'Compare the endpoints.','Product minus reactant.'),
      heat('Forward barrier?',h-x,'Compare the summit with the starting state.','Subtract the initial level.'),
      Q(i,'Which classification applies?','Endothermic','Exothermic','No net enthalpy change','The endpoint is higher in enthalpy.','Check the sign of ΔH.'));
  },
  i=>{
    const x=i+3,y=1+i%3;
    return work('A symbolic transformation has ΔH = −'+x+' kJ/mol and a forward barrier of '+2*x+' kJ/mol. A second path lowers the summit by '+y+' kJ/mol without moving either endpoint.',
      heat('New reverse barrier?',3*x-y,'The reverse barrier is the forward barrier minus ΔH.','Lower the summit first.'),
      Q(i,'Which feature survives the new path?','The enthalpy of the net change','The original forward barrier','The summit height','The reaction endpoints stay fixed.','Compare start and finish only.'));
  });
 install(62,'How fast is change','Infer a rate from concentration readings and separate an average from an instantaneous rate.',
  'Watch the concentration trace fall.|Choose two times on the record.|Compare the early and late slopes.|Does one average describe every moment?',
  ['A trace falls from 8 to 4 mmol/L in 2 s. Average disappearance rate?', '2 mmol/L/s','4 mmol/L/s','−2 mmol/L/s','Disappearance is the positive decrease per time.','Subtract the later concentration from the earlier one.'],
  ['Why can two intervals have different rates?','A changing concentration can change the rate.','A clock creates reactants.','An average always fixes every later slope.','The slope can vary along the trace.','Inspect its curvature.'],
  ctrl('start','Initial concentration','4 mmol/L','8 mmol/L','12 mmol/L'),rangeControl('window','Window from start','1 s','2 s','3 s'),
  'A synthetic first-order decay halves once per second, so A(t) = A(0) × 2⁻ᵗ with t in seconds. The reported disappearance rate averages the decrease from zero to the selected time. The instantaneous rate depends on the current amount per volume. Here mM means mmol/L.',
  'Lengthen the interval at one starting concentration. Then compare the same interval after doubling the start.',
  (a,b,p)=>{
    const x=4*(a+1),t=b+1,y=x/2**t;
    return device('Concentration of A',curves(u=>x/2**(u*t),null,p,12)+info(493,[['Elapsed',t+' s'],['Final',format(y)+' mM']]),
      'Average   '+format((x-y)/t)+' mmol/L/s',rows([['Initial (mmol/L)',x],['Elapsed (s)',t],['Final (mmol/L)',y],['Average loss (mmol/L/s)',(x-y)/t]]));
  },
  [rate('Concentration falls from 12 to 3 mmol/L in 2 s. Average disappearance rate?',4.5,'Nine units of concentration disappear over two seconds.','Use the full interval.'),
   Q(1,'Does this require the trace to be straight?','No, the average uses endpoints.','Yes, a rate is always constant.','Only if the trace falls.','Different paths can share endpoints.','Distinguish an average from a local slope.')],
  i=>{
    const t=1+i%4,d=i+3,y=2+i%3;
    return work('A tracer declines from '+(t*d+y)+' to '+y+' mmol/L in '+t+' s.',
      rate('Average disappearance rate?',d,'Divide concentration lost by elapsed time.','Report a positive rate for disappearance.'),
      Q(i,'Can these two data alone distinguish a straight decline from a curved one?','No, an intermediate reading would help.','Yes, all falling traces are linear.','Yes, units fix the curve.','The two observations set the average only.','Compare candidate traces with the same endpoints.'));
  },
  i=>{
    const n=i+2;
    return work('A first-order concentration record begins at '+8*n+' mmol/L and halves each second. Compare the second one-second interval with the first.',
      rate('Average disappearance rate from second one to second two?',2*n,'Take half of the amount remaining at one second and divide by one second.','Compute both endpoints of the second interval.'),
      Q(i,'Why is this lower than during the first interval?','The same fraction acts on a smaller concentration.','The half-life doubled.','The first reading was zero.','The fractional decay remains unchanged.','Compare fractional and absolute losses.'));
  });
 const reversible='A and B interconvert one to one in an ideal closed fixed-volume model. Forward rate is kf[A] and reverse rate is kr[B]. Equilibrium requires equal rates, so [B]/[A] = kf/kr. Equal concentrations occur only when the two constants match. ';
 const equilibriumQ=i=>Q(i,'What continues at dynamic equilibrium?','Equal nonzero opposing rates','Only forward conversion','No microscopic exchange','The populations stay constant while both directions continue.','Compare opposing rates, not just totals.');
 install(63,'Balanced traffic','Test for dynamic equilibrium using opposing rates and a conserved total.',
  'Particles exchange between two labeled states.|Watch the opposing transfer arrows.|A steady reading can hide ongoing motion.|What makes the net change vanish?',
  ['At dynamic equilibrium in this closed model, which must match?','Forward and reverse rates','The two concentrations in every case','The two species identities','Equal opposing conversion rates keep the populations steady.','Check gains and losses per time.'],
  ['Can concentrations differ while the rates match?','Yes, the rate constants can differ.','No, concentration alone sets each rate.','Only when both concentrations are zero.','The concentration is multiplied by its own rate constant.','Compare both factors.'],
  ctrl('forward','Forward coefficient','1 per s','2 per s','3 per s'),ctrl('split','Current A and B','6 and 6','4 and 8','3 and 9'),
  reversible+'Concentrations are in mmol/L. The reverse coefficient is 1 per second. Arrows represent instantaneous rates at the selected state. This snapshot is not a time integration.',
  'Choose a faster forward coefficient and find unequal concentrations with exactly balanced rates.',
  (a,b,p)=>{
    const x=[6,4,3][b],y=12-x,f=(a+1)*x;
    const g=atom(71,174,'A',T)+atom(331,174,'B',A)+arrow(111,139,9*f,0,T)+arrow(291,210,-9*y,0,A)+
      pin([111+p*9*f,139],T)+diamond([291-p*9*y,210],A)+info(494,[['Forward',f],['Reverse',y]]);
    return device('Rates   ·   mmol/L/s',g,f===y?'Dynamic equilibrium':f>y?'B increases':'A increases',
      rows([['Forward coefficient (per s)',a+1],['A (mmol/L)',x],['B (mmol/L)',y],['Forward rate',f],['Reverse rate',y],['Net B rate',f-y]]));
  },
  [rate('A = 4 mmol/L and B = 8 mmol/L with kf = 2 and kr = 1 per second. Net B rate?',0,'Forward and reverse rates are both eight.','Subtract reverse from forward.'),equilibriumQ(1)],
  i=>{
    const n=i+2,k=2+i%3;
    return work('In A ⇌ B the forward coefficient is '+k+' per second and reverse is 1 per second. A is '+n+' mmol/L at equilibrium. Each rate is its coefficient times its own reactant concentration.',
      amount('Equilibrium B?',k*n,'Match the two rates.','Set forward equal to reverse.'),equilibriumQ(i));
  },
  i=>{
    const n=i+4,k=2+i%3;
    return work('A ⇌ B conserves a total concentration of '+n*(k+1)+' mmol/L. At equilibrium the ratio B divided by A is '+k+'.',
      amount('Equilibrium A?',n,'The total contains one A share and the stated number of B shares.','Divide by one plus the ratio.'),
      Q(i,'If a catalyst multiplies both opposing coefficients by the same factor, which quantity remains fixed?','The equilibrium ratio','Both individual rates at a fixed composition','The time to approach equilibrium','The coefficient ratio is unchanged.','Compare the two multipliers.'));
  });
 install(64,'The sudden jump','Interpret a disturbance from an immediate jump followed by relaxation toward equilibrium.',
  'Two traces begin at equal levels.|One reading changes in an instant.|Follow the slower response that follows.|Which quantity did the disturbance change?',
  ['Only A jumps upward while B initially stays fixed. What fits a fixed-volume model?','A was added.','Only B was added.','The volume instantly doubled.','A direct addition can change only the targeted species at that instant.','Separate the jump from the later response.'],
  ['What does the slower approach to steady readings represent?','A net conversion restoring rate balance','An instant change in the time unit','The disappearance of all molecules','The perturbed mixture adjusts while the new total remains fixed.','Compare opposing rates.'],
  ctrl('pulse','Disturbance','Add A','Add B','Remove A'),rangeControl('interval','After the jump','0 s','1 s','2 s','4 s'),
  reversible+'Both coefficients equal ln(2)/2 per second. Initially each concentration is 4 mmol/L. The instantaneous disturbance changes one by 2 mmol/L. Then the model closes again and the A minus B difference halves every second. The solid line follows A and the dashed line follows B. The vertical guide selects the reading time on the four-second trace.',
  'Compare the instant of a pulse with later readings. Change which quantity jumps and predict the new long-run level.',
  (a,b,p)=>{
    const x=[6,4,2][a],y=[4,6,4][a],t=[0,1,2,4][b],m=(x+y)/2;
    const state=s=>m+(x-m)*2**(-s),f=u=>state(4*u),g=u=>2*m-f(u),u=t/4;
    const graph=curves(f,g,p*u,7,[4,4])+seg([112+230*u,78],[112+230*u,258],W,2,'2 5')+
      info(497,[['A',format(f(u))],['B',format(g(u))]]);
    return device('After the pulse   ·   '+t+' s',graph,'Total   '+2*m+' mmol/L',
      rows([['Pulse',['Add A','Add B','Remove A'][a]],['Elapsed (s)',t],['A (mmol/L)',f(u)],['B (mmol/L)',g(u)],['Total (mmol/L)',2*m],['Final equilibrium each (mmol/L)',m]]));
  },
  [amount('After the jump A = 6 and B = 4 mmol/L. Equal coefficients and no further losses. Long-run A?',5,'The conserved total ten is split equally.','Find the new total after the pulse.'),
   Q(2,'What is true one second after that jump?','A is still greater than B.','All exchange has stopped.','B must already exceed A.','The initial difference halves to one and remains positive.','Check the sign of the difference.')],
  i=>{
    const n=i+3,x=2*(1+i%3),add=i%2===0;
    return work('A ⇌ B begins with '+n+' mmol/L of each at fixed volume. An instant pulse raises only '+(add?'A':'B')+' by '+x+' mmol/L. Equal rate coefficients then halve the concentration difference each second. No further matter enters or leaves.',
      amount('Long-run concentration of each?',n+x/2,'Divide the new total equally because the rate constants match.','Include the pulse in the inventory.'),
      amount('Absolute difference after 2 s?',x/4,'Halve the initial difference twice.','Track the difference rather than either total.'),
      Q(i,'Which net conversion occurs just after the pulse?',add?'A to B':'B to A',add?'B to A':'A to B','Neither','The more abundant species has the larger conversion rate in this equal-coefficient model.','Identify the species that jumped.'));
  },
  i=>{
    const n=i+4,k=i+1;
    return work('An equal-coefficient A ⇌ B system at fixed volume begins at equilibrium with '+n+' mmol/L of each. It receives one unobserved pulse of either A or B. The system then closes and relaxes at fixed temperature and volume. Both approach '+(n+k)+' mmol/L.',
      amount('Increase in the combined concentration?',2*k,'Both final levels rise by the same amount.','Compare totals before and after.'),
      Q(i,'Do the final levels reveal which species was added?','No, either addition could produce this total.','Yes, A must have been added.','Yes, B must have been added.','The final equilibrium erases information about the initial split. Inspect an immediate post-disturbance reading.','Compare two possible initial jumps.'));
  },[[0,0],[0,1],[1,0],[2,2]]);
})(typeof window==='undefined'?globalThis:window);
