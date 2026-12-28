/* Inorganic Chemistry • Observatory instruments. Each mission is a deterministic
   transform of its indexed controls and playback clock. No remote data. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const round=x=>Number.isSafeInteger(x)&&x>=0?x%100003:0;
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
   const id='inorg'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="650" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#315467"/><stop offset=".62" stop-color="#142033"/><stop offset="1" stop-color="#050914"/></radialGradient>
     <linearGradient id="${id}m" x2="0" y2="1"><stop stop-color="#bdced7"/><stop offset=".18" stop-color="#688796"/><stop offset=".55" stop-color="#29415b"/><stop offset="1" stop-color="#0b1729"/></linearGradient></defs>
     ${rect(0,0,800,450,'url(#'+id+'n)',0)}
     ${many(46,i=>dot((i*137+17)%800,65+(i*i*31+17*i)%300,i%5===0?1.8:.9,'#d0eaff73'))}
     ${many(9,i=>line(400+(i-4)*54,300,400+(i-4)*136,405,'#42617d48',2))}
     ${line(0,359,800,359,'#60789939',2)}
     ${body.replaceAll('@metal','url(#'+id+'m)')}
     ${rect(0,0,800,63,'#031125db',0)}${txt(400,43,title,White,36)}
     ${rect(0,385,800,65,'#041022ea',0)}${txt(400,429,bottom,Gold,34)}
   </svg>`;
 }

 function grid(xmax,ymax,xmin=0,ymin=0){
   const X=x=>112+563*(x-xmin)/(xmax-xmin),Y=y=>321-209*(y-ymin)/(ymax-ymin);
   const pos=(x,y)=>[X(x),Y(y)],trace=(pts,col,width,dash)=>curve(pts.map(p=>pos(...p)),col,width,dash);
   const mark=(x,y,col=Cyan,shape='dot')=>shape==='box'?rect(X(x)-10,Y(y)-10,20,20,col,1,'#051529',3):
     shape==='open'?dot(X(x),Y(y),12,'#081527',col,5):dot(X(x),Y(y),11,col,'#051529',3);
   const chart=panel(29,74,742,297)+
     many(6,i=>line(112+i*112.6,112,112+i*112.6,321,'#344e65',2)+line(112,112+i*41.8,675,112+i*41.8,'#344e65',2))+
     (xmin<=0&&xmax>=0?line(X(0),102,X(0),325,Gray,3):'')+(ymin<=0&&ymax>=0?line(108,Y(0),683,Y(0),Gray,3):'')+
     txt(72,120,fix(ymax),Gray,28)+txt(72,329,fix(ymin),Gray,28)+txt(112,357,fix(xmin),Gray,28)+txt(675,357,xmax,Gray,28);
   return {X,Y,pos,trace,mark,chart};
 }

 const seq=(n,fn)=>Array.from({length:n},(_,j)=>fn(j));
 function plot(p,fn,x0,x1,col=Cyan,sw=6,dash=''){
   return p.trace(seq(81,j=>{const x=x0+j*(x1-x0)/80;return [x,fn(x)];}),col,sw,dash);
 }
 const opts=(seed,ask,list,why,clue)=>pick(seed,ask,...list.split('|'),why,clue);
 function lesson(tag,m){
   const id='U03-P03-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Inorganic Chemistry',experiment,draw,
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i))};
 }

 function arrow(x,y,u,v,col=Cyan,width=5){
   const length=Math.hypot(u-x,v-y);
   if(length<1)return dot(x,y,4,col);
   const a=(u-x)/length,b=(v-y)/length,h=Math.min(14,.38*length);
   return line(x,y,u-a*h*.6,v-b*h*.6,col,width)+poly([[u,v],[u-h*a+.55*h*b,v-h*b-.55*h*a],[u-h*a-.55*h*b,v-h*b+.55*h*a]],col);
 }



 const pi=Math.PI,deg=t=>t*pi/180,pct=x=>fix(100*x)+'%';
 const decimal=(ask,value,unit,why,clue)=>number(ask+' Round to 0.01 if needed.',value,unit,why,clue,.00501);
 const Violet='#ccadff';
 const label=(x,y,c,name)=>txt(x,y,name,c,30);
 const scan=(x,y,w,s,col=Cyan)=>line(x,y,x+w,y,Gray,3)+beacon(x+w*s.glide,y,col);
 function atom(x,y,r,c=Cyan){
   return dot(x+3,y+4,r,'#04192b76')+dot(x,y,r,'#0e1d31',c,2)+dot(x-1,y-2,.91*r,c+'68')+
     dot(x-.16*r,y-.19*r,.69*r,c+'b0')+dot(x-.32*r,y-.4*r,r*.29,'#ffffffb8');
 }
 const signs=[-1,1],dist=v=>Math.hypot(...v),unit=v=>v.map(x=>x/dist(v)),product=(a,b)=>a.reduce((z,x,j)=>z+x*b[j],0);
 const oct=[[1,0,0],[0,1,0],[-1,0,0],[0,-1,0],[0,0,1],[0,0,-1]];
 const square=oct.slice(0,4),ring=n=>seq(n,i=>[Math.cos(2*pi*i/n),Math.sin(2*pi*i/n),0]);
 const cube=signs.flatMap(x=>signs.flatMap(y=>signs.map(z=>[x,y,z])));
 const tetra=cube.filter(([x,y,z])=>x*y*z>0).map(unit);
 function camera(x,y,r,t=.56,u=.45){
   const c=Math.cos(t),d=Math.sin(t),a=Math.cos(u),b=Math.sin(u);
   return ([i,j,k])=>[x+r*(c*i-d*j),y+r*(b*(d*i+c*j)-a*k),a*(d*i+c*j)+b*k];
 }
 function cluster(coords,s,opts={}){
   const {x=400,y=225,r=117,colors=[],radius=19,front=false}=opts;
   const project=camera(x,y,r,front?0:.55+(s.intro?.19*(s.glide-.5):0),front?pi/2:.5);
   const points=coords.map((v,i)=>({p:project(v),color:colors[i]||Cyan,i})).sort((a,b)=>a.p[2]-b.p[2]);
   const rods=points.map(({p})=>line(x,y,p[0],p[1],'#12243e',12)+line(x,y,p[0],p[1],'#789ca9',6)).join('');
   const spheres=points.map(({p,color})=>atom(p[0],p[1],radius*(1+.08*p[2]),color)+(color===Gold?diamond(p[0],p[1],8,White):'')).join('');
   return rods+atom(x,y,26,Violet)+spheres;
 }
 const signed=n=>n>0?'+'+fix(n):fix(n);

 // 01 • Patterns. All ions, sites and measurements are virtual.
 const symbols=['Mg','Al','Si','P'];
 function orbital(x,y,n,s){
   return rect(x-28,y-31,56,62,'#091527',8,Gray)+
     (n?arrow(x-10,y+20,x-10,y-19,Cyan,4):'')+(n>1?arrow(x+10,y-20,x+10,y+19,Gold,4):'');
 }
 lesson('11',{
   title:'Beyond the neon core',goal:'Write main-group configurations for atoms and their positive ions using electron count and orbital occupancy.',
   lines:['Begin with a filled inner core.','Each box holds one spatial orbital.','Place the remaining electrons by energy.','Which electrons leave a positive ion behind?'],
   prediction:opts(1,'Remove one electron from neutral aluminum in its ground state. Which occupied subshell loses that electron?','The outer 3p subshell.|The inner 1s subshell.|The filled 2p subshell.','Neutral aluminum has an outer 3s pair and one 3p electron. The least tightly bound occupied subshell loses the electron first.','Locate the highest occupied subshell for this main-group atom.'),
   reason:opts(2,'Why show separate singly occupied boxes before pairing in a degenerate p set?','Hund’s rule favors parallel spins in separate orbitals first.|Each box is a different atomic nucleus.|The p subshell cannot contain any pairs.','The lowest arrangement within an equivalent set maximizes unpaired parallel spins before pairing.','Compare equal-energy orbitals.'),
   controls:[['Element',symbols],['Positive charge in e',[0,1,2]]],
   trials:[probe('Inspect neutral Al.',1,0),probe('Remove one electron from Al.',1,1),probe('Compare with neutral Mg.',0,0)],
   observe(a,b){
     const Z=12+a,total=Z-b,val=total-10,ns=Math.min(2,val),np=val-ns;
     return result({a,b,Z,total,ns,np},[['Protons',Z],['Electrons',total],['Configuration','[Ne] 3s'+ns+' 3p'+np],['Unpaired electrons',ns%2+np]],
       'For this main-group set, the neon core contains ten electrons. Fill 3s with at most two, then spread up to three remaining electrons across the three equivalent 3p orbitals. Positive charge counts electrons removed. The boxes show orbital occupancy, not paths.','Compare species with the same number of electrons but different nuclei. The example covers only Mg through P with up to two electrons removed.');
   },
   film:[[0,2],[0,0],[3,0],[2,1]],
   paint:({a,b,Z,total,ns,np},s)=>[symbols[a]+' · '+Z+' protons · '+total+' electrons',s.intro?'Fill the outer orbitals':'Charge '+signed(b)+' e',
     panel(67,95,666,251)+atom(171,208,54,Violet)+txt(171,304,'[Ne]',Violet)+orbital(332,238,ns,s)+txt(332,315,'3s',Cyan)+
     many(3,j=>orbital(458+j*87,165,j<np?1:0,s))+txt(545,246,'3p',Gold)+scan(410,300,268,s)],
   guide:[number('How many electrons remain after removing two from Mg, atomic number twelve?',10,'electrons','Positive ions have fewer electrons than protons.','Subtract the charge number.')],
   transfer(i){
     const n=i+2,z=12+i%4,q=i%2+1;
     return specimen('Inspect '+n+' independent virtual ions. Each nucleus has '+z+' protons and each ion has charge +'+q+' e.',
       number('How many electrons belong to one ion?',z-q,'electrons','Subtract the positive charge number from the proton count.','Count only one ion first.'),
       number('How many electrons in the whole set lie outside ten-electron cores?',n*(z-q-10),'electrons','Subtract the core per ion before summing.','Each ion retains its entire neon core.'));
   },
   advanced(i){
     const n=i+2,p=1+i%3;
     return specimen('A neutral main-group species in this model has [Ne] 3s² 3p'+p+'. Compare it with a sample of '+n+' identical singly positive ions of that species.',
       number('How many unpaired electrons remain across the ions?',n*(p-1),'electrons','Remove one p electron per atom, then occupy separate p orbitals.','The 3s pair remains.'),
       opts(i,'Why does ionization leave the element unchanged?','The nuclear proton count stays fixed.|All electron configurations stay fixed.|An extra proton enters each nucleus.','Element identity comes from the nucleus.','Separate ion charge from nuclear charge.'));
   }
 });
 const series=[['O²−',8],['F−',9],['Na+',11],['Mg²+',12],['Al³+',13]];
 function shell(x,[name,Z],s,c){
   const r=105-(Z-8)*8;
   return dot(x,211,r,c+'26',c,3)+dot(x,211,.78*r,'none',c+'66')+atom(x,211,26,c)+
     many(10,j=>dot(x+r*Math.cos(j*pi/5),211+r*Math.sin(j*pi/5),5,White))+
     dot(x,211,r*(.75+.23*s.glide),'none',White,2)+txt(x,357,name,c);
 }
 lesson('12',{
   title:'Ten electrons each',goal:'Compare the relative sizes of ions with identical electron counts and different nuclear charges.',
   lines:['Each ion carries the same electron count.','Now compare their different nuclei.','The outer clouds respond to attraction.','Which cloud should be more compact?'],
   prediction:opts(0,'Compare two ions in the same ten-electron series. Which is generally smaller under comparable conditions?','The one with more protons.|The one with fewer protons.|Their sizes must be equal.','With the same occupied shells, greater nuclear charge attracts the electrons more strongly.','Hold electron count fixed.'),
   reason:opts(1,'Why avoid using this shortcut across unrelated shells?','A newly occupied shell changes the radial extent and shielding.|Nuclei lose all charge in new rows.|Every element has ten electrons.','The fixed-configuration comparison controls an important source of size differences.','Identify what was held constant.'),
   controls:[['Ion A',['O²−','Na+','Al³+']],['Ion B',['F−','Mg²+']]],
   trials:[probe('Compare O²− with F−.',0,0),probe('Keep F− and replace A by Na+.',1,0),probe('Now compare Na+ with Mg²+.',1,1)],
   observe(a,b){
     const A=series[a*2],B=series[2*b+1],small=A[1]>B[1]?'A':'B';
     return result({A,B,small},[['Electrons in each','10'],['A protons',A[1]],['B protons',B[1]],['Expected smaller ion',small]],
       'All five species share the neon configuration. In this idealized size ranking more protons pull that electron cloud inward. Real ionic radii depend on coordination and how radius is defined. The cloud sizes show order only.','Choose an ion with the same number of electrons but a stronger nucleus. Compare size ranks rather than reading distances from the picture.');
   },
   film:[[0,0],[1,0],[1,1],[2,1]],
   paint:({A,B,small},s)=>['Ten electrons in each ion',s.intro?'Relative cloud sizes':'Smaller ion '+small,
      shell(216,A,s,Cyan)+shell(584,B,s,Gold)],
   guide:[opts(0,'Which member of this series has the strongest nuclear attraction for the same electron configuration?','Al³+.|O²−.|Na+.','Aluminum has the largest nuclear charge in this set.','Compare proton counts.')],
   transfer(i){
     const n=i+2,z=[8,9,11,12][i%4];
     return specimen('A model compares '+n+' pairs of ten-electron ions. One species has '+z+' protons and the other has thirteen.',
       number('How many additional protons occur across the second set?',n*(13-z),'protons','Compare nuclear charges pair by pair.','Electron counts are identical.'),
       opts(i,'Which member is predicted to be smaller within each pair?','The thirteen-proton member.|The other member.|No ordering within this series.','The stronger nucleus contracts the shared shell pattern.','Use fixed electron count.'));
   },
   advanced(i){
     const n=i+2,q=1+i%2;
     return specimen('In a model array of '+n+' pairs, both ions have ten electrons. Their charges are +'+q+' e and −'+q+' e.',
       number('How many more protons do all positive members have than all negative members?',2*n*q,'protons','At fixed electron number, a difference of two charge magnitudes is a proton difference.','Compare 10 + q with 10 − q.'),
       opts(i,'Could their radius ratio be determined from these counts alone?','No, size ordering does not specify a calibrated radius ratio.|Yes, use the ratio of charges as exact radii.|Yes, opposite charges imply equal sizes.','An ordering needs less information than numerical radii.','Look for an actual radius model.'));
   }
 });
 const minerals=[['MgO',1,1],['Al₂O₃',2,3],['SiO₂',1,2],['Fe₂O₃',2,3]];
 lesson('13',{
   title:'A number beside an atom',goal:'Distinguish an integer oxidation-state assignment from a model of partial atomic charge.',
   lines:['A mineral formula fixes the proportions.','Assign electrons by a formal rule.','Real electron density may be shared.','Does that change the oxidation assignment?'],
   prediction:opts(1,'Does oxidation state +3 guarantee a measured atomic charge of exactly +3 e inside a solid?','No, oxidation state is a formal assignment.|Yes, it measures a unique local charge.|Yes, every bond is completely ionic.','Oxidation state uses an ionic approximation. Electron density can be shared.','Separate an assignment convention from a population analysis.'),
   reason:opts(0,'Which constraint fixes the sum of oxidation states in a neutral formula unit?','The total must be zero.|Each atom must individually have assignment zero.|The total must equal the atom count.','Formal assignments must add to the overall charge.','Account for every subscript.'),
   controls:[['Neutral oxide',minerals.map(v=>v[0])],['Illustrative retained fraction',[0,.25,.5]]],
   trials:[probe('Read Al₂O₃ with zero retention.',1,0),probe('Keep the formula and retain half.',1,2),probe('At half retention compare SiO₂.',2,2)],
   observe(a,b){
     const [name,x,y]=minerals[a],ox=2*y/x,ret=b/4,q=ox*(1-ret),oxygen=-x*q/y;
     return result({name,x,y,ox,ret,q,oxygen},[['Oxygen assignment','−2 each'],['Other oxidation state',signed(ox)],['Illustrative site charge',signed(q)+' e'],['Illustrative oxygen charge',fix(oxygen)+' e']],
       'These are ordinary oxides with oxygen assigned −2. Charge balance fixes the partner oxidation state. The slider leaves a chosen fraction of the assigned transfer on the partner, then balances oxygen charges. This invented partial-charge model is neither a measured charge nor a Lewis formal charge.','Change the retention assumption without changing the formula. Which numbers follow the convention and which follow the model?');
   },
   film:[[0,0],[1,0],[1,1],[2,2]],
   paint:({name,x,y,ret,q},s)=>[name+' · retain '+pct(ret),s.intro?'A formal electron ledger':'Model site charge '+signed(q)+' e',
      panel(73,96,654,252)+many(x,i=>atom(215,220+(i-(x-1)/2)*104,39,Cyan))+
      many(y,i=>atom(598,220+(i-(y-1)/2)*77,31,Gold))+
      many(2*y,i=>{const u=280+(i%2)*52+172*(1-ret)*s.glide;return diamond(u,180+38*Math.floor(i/2),12,White);})],
   guide:[number('For Al₂O₃ with oxygen assigned −2, what positive oxidation state balances each Al?',3,'oxidation number','Three oxygens contribute −6, shared by two aluminum assignments.','Divide the needed positive sum between both Al atoms.')],
   transfer(i){
     const n=i+3,[name,x,y]=minerals[i%3];
     return specimen('Consider '+n+' neutral formula units of '+name+'. Assign oxygen −2 and use equivalent partner sites.',
       number('Find the oxidation state of each partner.',2*y/x,'oxidation number','Balance two negative units per oxygen.','Divide the magnitude of the oxygen sum by the partner count.'),
       number('What is the sum of all positive assignments?',2*n*y,'charge units','Add all partner contributions over the formula units.','Count oxygen sites across the whole sample.'));
   },
   advanced(i){
     const n=i+2,k=i%3+1;
     return specimen('In '+n+' units of neutral Al₂O₃, a toy population model assigns each oxygen a charge of −'+k/2+' e. Oxygen’s oxidation assignment remains −2.',
       number('What positive partial charge per Al balances the toy model?',3*k/4,'e','Split the magnitude of three oxygen partial charges over two Al.','Balance the toy charges separately.'),
       number('How much larger is the total positive oxidation assignment than the total modeled positive charge in units of e?',n*(6-1.5*k),'charge units','Compare six formal units per formula with the modeled total.','Count all formula units.'));
   }
 });
 lesson('14',{
   title:'The iron ledger',goal:'Audit the average oxidation state and a possible mixed assignment for an oxide composition.',
   lines:['Two mineral records share an element.','Combine the iron and oxygen totals.','A fractional average appears in the ledger.','Must every iron site carry that fraction?'],
   prediction:opts(2,'A mineral formula gives a fractional mean iron oxidation state. What can that mean?','Different integer assignments can share the average.|Each measured iron charge equals the average.|Neutrality must have failed.','The formal total can be divided among sites in different ways. A formula alone cannot localize the electrons.','Separate a mean from individual sites.'),
   reason:opts(0,'What assumption makes a count of Fe(II) and Fe(III) sites solvable by charge balance?','Only those two assignments occur and oxygen is −2.|All atoms have the same partial charge.|Oxygen is omitted from the balance.','The allowed assignments plus the site and charge sums form two independent constraints.','Count iron sites and required positive units.'),
   controls:[['FeO tally',[1,2,3]],['Fe₂O₃ tally',[0,1,2,3]]],
   trials:[probe('Use FeO alone.',0,0),probe('Combine one of each formula tally.',0,1),probe('Double only the FeO tally.',1,1)],
   observe(a,b){
     const Fe=1+a+2*b,O=1+a+3*b,three=2*O-2*Fe,two=Fe-three,avg=2*O/Fe;
     return result({Fe,O,three,two,avg},[['Iron sites',Fe],['Oxygen sites',O],['Required positive sum',2*O],['Mean iron assignment',fix(avg)],['Fe(II) / Fe(III)',two+' / '+three]],
       'This is a composition tally, not a reaction or a proposed crystal structure. Give every iron site +2 as a baseline. Each extra positive unit needed to balance oxygen marks one +3 assignment. The average is 2 times the oxygen count divided by iron count.','Look for the three-iron, four-oxygen ratio. Explain which assumption lets you split the average into counts.');
   },
   film:[[0,0],[1,0],[0,1],[0,2]],
   paint:({Fe,O,two,three,avg},s)=>['Fe '+Fe+' · O '+O,s.intro?'Two possible assignments':'Mean '+fix(avg),
      panel(56,95,688,258)+many(Fe,j=>atom(115+69*j,176,23,j<two?Cyan:Violet))+
      many(O,j=>diamond(104+53*j,273,14,Gold))+scan(98,321,604,s)],
   guide:[number('Restrict Fe₃O₄ to Fe(II), Fe(III) and oxygen −2. How many iron sites are assigned +3 per formula?',2,'sites','Three +2 assignments supply six of eight units. Two extra units require two +3 assignments.','Begin with every iron at +2.')],
   transfer(i){
     const n=i+3,m=i%4+1;
     return specimen('A neutral virtual mineral has '+(n+2*m)+' iron sites and '+(n+3*m)+' ordinary oxide sites (oxygen −2). Only Fe(II) and Fe(III) assignments are allowed.',
       number('Count the Fe(III) assignments.',2*m,'sites','Subtract twice the iron count from twice the oxygen count.','Each extra positive unit promotes one assignment.'),
       number('Count the Fe(II) assignments.',n,'sites','Subtract the Fe(III) count from all iron sites.','Check the total number of sites.'));
   },
   advanced(i){
     const n=i+2,k=i%3+1;
     return specimen('An archive lists '+(n+2*k)+' iron and '+(n+3*k)+' ordinary oxygen sites. A clerk labels every Fe site +3. Oxygen is −2. The tally should be neutral.',
       number('What is the size of the formal excess positive charge?',n,'charge units','Subtract the oxygen magnitude from three times the iron count.','Use the proposed all-positive-three model.'),
       opts(i,'Does a corrected formal count identify the precise electronic structure?','No, it cannot determine localization or individual partial charges.|Yes, it maps the exact density.|Yes, it fixes the positions in the lattice.','Composition and structure are different data.','Ask which information is absent from the tally.'));
   }
 });

 // 02 • Lattices. Project each three-dimensional position from the same
 // moving viewpoint, drawing farther sites before closer ones.
 const lattices=['Simple cubic','Body centered','Face centered'];
 const nearest=[oct,cube.map(unit),signs.flatMap(i=>signs.flatMap(j=>[[i,j,0],[i,0,j],[0,i,j]].map(unit)))];
 const edgeRatio=[1,Math.sqrt(3)/2,Math.SQRT1_2];
 function cell(s,body=false,faces=0,corners=true,r=83,site=13){
   const project=camera(387,220,r,.49+(s.intro?.42*s.glide:0),.42),nodes=cube.map(project);
   const lines=cube.map((p,i)=>cube.map((q,j)=>i<j&&product(p,q)===1?
     line(nodes[i][0],nodes[i][1],nodes[j][0],nodes[j][1],Gray,3):'').join('')).join('');
   const faceSites=[0,2,1,3,4,5].slice(0,2*faces).map(j=>oct[j]);
   const pts=[...(corners?cube.map(v=>[v,Cyan]):[]),...faceSites.map(v=>[v,Gold]),...(body?[[[0,0,0],Violet]]:[])];
   return lines+pts.map(([v,c])=>[project(v),c]).sort(([p],[q])=>p[2]-q[2]).map(([p,c])=>atom(p[0],p[1],site*(1+.07*p[2]),c)).join('');
 }
 lesson('21',{
   title:'A repeating cube',goal:'Translate a conventional cubic cell into the number of sites in a periodic sample.',
   lines:['One cube repeats throughout this crystal.','Several sites touch neighboring cubes.','Count only each cube’s own share.','What changes at a body center?'],
   prediction:opts(0,'How much of one corner site belongs to a single cubic cell in a periodic solid?','One eighth.|One half.|One whole site.','Eight neighboring cells meet at that corner.','Count the adjacent cubes in three dimensions.'),
   reason:opts(1,'Why does a body center count in full?','It lies strictly inside one cell.|Every body center belongs to two cells.|Its radius is larger.','Sharing depends on location.','Identify which boundaries cross its center.'),
   controls:[['Conventional cell',lattices],['Repeat count per edge',[1,2,3]]],
   trials:[probe('Use one simple cube.',0,0),probe('Choose a body center.',1,0),probe('Repeat that cell twice per edge.',1,1)],
   observe(a,b){
     const atoms=[1,2,4][a],n=b+1,total=n**3*atoms;
     return result({a,atoms,n,total},[['One cell',atoms+' sites'],['Periodic cells',n**3],['Effective sites',total]],
       'A conventional cell has eight shared corners. A body center belongs entirely to its cell. Each face center is shared by two cells. Count n³ cells in an n by n by n periodic array. No exposed surface correction applies.','The cube is one representative cell. Compare local occupancy with total occupancy in the repeated array.');
   },
   film:[[0,0],[2,0],[2,1],[1,1]],
   paint:({a,n,total},s)=>[lattices[a]+' · '+n+' per edge',s.intro?'One representative cell':total+' effective sites',cell(s,a===1,a===2?3:0)],
   guide:[number('How many sites belong to one body-centered conventional cell?',2,'sites','The corners add to one and the body adds one.','Count shares first.')],
   transfer(i){
     const n=i+2,k=i%3;
     return specimen('Count '+n+' conventional cells in a periodic cubic array of type '+lattices[k].toLowerCase()+'.',
       number('What is the effective number of occupied sites?',n*[1,2,4][k],'sites','Multiply the effective one-cell count by the given number of cells.','This is already a cell count.'),
       opts(i,'Would a finite free surface have to follow this exact counting rule?','No, the exposed boundary needs separate accounting.|Yes, surface termination never matters.|Only the atom color matters.','The sharing rule assumes neighbors across every boundary.','Distinguish periodic from exposed edges.'));
   },
   advanced(i){
     const n=i+2,k=i%2+1;
     return specimen('An unknown cubic periodic sample has '+n+' conventional cells and '+n*[1,2,4][k]+' equivalent occupied sites. Every corner is occupied. The only candidates are simple, body-centered and face-centered cubic.',
       number('How many sites beyond the corner contribution occur per cell?',[0,1,3][k],'sites','Divide by the number of cells and subtract the corner contribution.','All eight corners add to one.'),
       number('How many sites are contributed by the corners across this sample?',n,'sites','Each cell accounts for one effective corner site.','Use the periodic sharing rule.'));
   }
 });
 lesson('22',{
   title:'The first neighbor shell',goal:'Identify nearest neighbors by distance from a selected atom across cell boundaries.',
   lines:['Choose one atom deep inside.','Trace every nearest neighbor around it.','Some lie across the cell boundary.','Does stretching the whole crystal change coordination?'],
   prediction:opts(1,'What happens to coordination number when every distance scales by the same positive factor?','It stays fixed.|It doubles whenever the edge doubles.|It becomes the occupancy per cell.','Uniform scaling preserves every ordering of distances.','Count neighbors at the minimum nonzero distance.'),
   reason:opts(0,'Why look beyond a chosen cell?','Neighbors may be represented by translated copies.|Every atom must lie at a body center.|There is no nearest distance inside a periodic solid.','A cell boundary is a bookkeeping choice.','Picture a corner atom in adjacent cubes.'),
   controls:[['Cubic array',lattices],['Cell edge in pm',[300,400,500]]],
   trials:[probe('Use simple cubic at 300 pm.',0,0),probe('Change to face centered.',2,0),probe('Stretch that array to 500 pm.',2,2)],
   observe(a,b){
     const L=300+b*100,N=nearest[a].length,d=L*edgeRatio[a];
     return result({a,L,N,d},[['Coordination number',N],['Nearest distance',fix(d)+' pm'],['Distinct directions',N]],
       'One atom occupies each lattice site. Nearest distance is the edge in simple cubic, half the body diagonal in body-centered cubic and half the face diagonal in face-centered cubic. Only the first shell is drawn. Links indicate neighbors, not chemical bond order.','Check whether a shorter nearest distance at the same edge corresponds to more neighbors in these three examples.');
   },
   film:[[0,0],[1,0],[2,0],[2,2]],
   paint:({a,L,N,d},s)=>[lattices[a]+' · '+L+' pm',s.intro?'Nearest sites around one atom':N+' neighbors · '+fix(d)+' pm',
      cluster(nearest[a],s,{r:66+.11*d,radius:14})],
   guide:[number('How many nearest neighbors surround an atom in a bulk face-centered cubic array?',12,'neighbors','Four are in the same close-packed layer, four above and four below.','Count the first shell beyond one cell.')],
   transfer(i){
     const cells=i+3,j=i%3;
     return specimen('An interior sample contains '+cells+' marked centers in a '+lattices[j].toLowerCase()+' lattice. Count all nearest links leaving marked centers, allowing opposite directions separately.',
       number('How many directed neighbor links result?',cells*[6,8,12][j],'links','Multiply the number of marked centers by their coordination.','The requested directions count separately.'),
       opts(i,'Why can counting sites in a conventional cell give a different number?','It counts ownership rather than the nearest shell.|Coordination is always half the occupancy.|Only shared sites are nearest.','Cell membership and local distances answer different questions.','Center the shell on one site.'));
   },
   advanced(i){
     const n=i+3,j=i%3,N=[6,8,12][j];
     return specimen('A periodic graph of '+4*n+' sites has '+2*n*N+' unordered nearest pairs, with no self links. Every site has equal coordination.',
       number('Infer coordination.',N,'neighbors','Every unordered pair supplies two neighbor incidences.','Double the pair count before dividing.'),
       number('How many directed incidences disappear if one site is removed without reconnecting, counting both ends of each lost pair?',2*N,'incidences','Each lost pair deletes a direction from both endpoints.','Count the neighbors of only the removed site.'));
   }
 });
 lesson('23',{
   title:'Room between spheres',goal:'Find occupied volume in an equal hard-sphere model and distinguish packing from site count.',
   lines:['Fill each site with a sphere.','The nearest pair sets first contact.','Space remains between the touching surfaces.','Which arrangement leaves the smallest gaps?'],
   prediction:opts(1,'If identical spheres touch their nearest neighbors, must the entire crystal volume be filled?','No, interstitial space remains.|Yes, contact fills every void.|Only if each cell has one effective site.','Touching neighbors can leave space between clusters of spheres.','Consider the gaps between round surfaces.'),
   reason:opts(2,'Which radius avoids overlap at contact?','Half the shortest center distance.|One full cell edge for every array.|The entire face diagonal.','Two equal tangent spheres span one center-to-center distance.','Count both radii along the line of centers.'),
   controls:[['Cubic arrangement',lattices],['Radius as fraction of contact',[.8,.9,1]]],
   trials:[probe('Use simple cubic at contact.',0,2),probe('Switch to face centered.',2,2),probe('Reduce the radius fraction to 0.8.',2,0)],
   observe(a,b){
     const scale=[.8,.9,1][b],radius=scale*edgeRatio[a]/2,fill=[1,2,4][a]*(4*pi/3)*radius**3;
     return result({a,scale,radius,fill},[['Radius divided by edge',fix(radius)],['Occupied volume',pct(fill)],['Empty volume',pct(1-fill)]],
       'Use a unit edge and equal hard spheres. Divide the nearest distance by two for the contact radius. Multiply sphere volume 4πr³/3 by effective spheres per cell. The pair illustrates radius and spacing. Real charge density has no hard surface.','Compare arrangements at contact. Hold the lattice fixed while shrinking every sphere.');
   },
   film:[[0,0],[0,2],[1,2],[2,2]],
   paint:({a,scale,fill},s)=>{
     const d=219*edgeRatio[a],r=d*scale/2;
     return [lattices[a]+' · '+pct(scale),s.intro?'Nearest pair at fixed spacing':'Occupied '+pct(fill),
       atom(400-d/2,209,r,Cyan)+atom(400+d/2,209,r,Gold)+line(400-d/2,209,400+d/2,209,White,3,'9 7')+
       scan(400-d/2,352,d,s)];
   },
   guide:[decimal('At contact in a simple cubic cell, what percent is filled?',100*pi/6,'%','One sphere of radius half the edge occupies π/6 of the cell.','Use the total sphere count per cell.')],
   transfer(i){
     const n=i+2,f=i%4+2;
     return specimen('A fixed lattice contains '+n+' equal spheres per model region. Each sphere radius is reduced by a factor of '+f+' without changing the region.',
       number('By what factor does total occupied volume decrease?',f**3,'times','Sphere volume scales as radius cubed.','Scale all three dimensions.'),
       opts(i,'What changes about the fraction of occupied sites?','Nothing, all centers remain.|It falls by the volume factor.|It exceeds one.','Shrinking spheres changes volume without removing centers.','Distinguish site occupancy from volume fraction.'));
   },
   advanced(i){
     const n=2+i%5,m=i+4;
     return specimen('An ideal array occupies '+(n*10)+'% of an initial volume of '+m*1000+' nm³. Double all cell lengths while holding sphere radii and count fixed.',
       number('How much volume remains occupied?',m*n*100,'nm³','The spheres themselves have not changed.','Use the initial filling fraction.'),
       number('What is the new percentage filled?',n*10/8,'%','The available volume increases eightfold.','Cube the linear expansion factor.'));
   }
 });
 lesson('24',{
   title:'Face by face',goal:'Infer effective composition from corner, interior and shared face sites in a decorated periodic cube.',
   lines:['Different colors mark different site types.','The gold sites lie on faces.','Each face borders a second cell.','What composition belongs to this cube?'],
   prediction:opts(0,'Two occupied opposite face centers contribute how many effective sites in one periodic cell?','One.|Two.|One quarter.','Each face is shared by two cells.','Add two half contributions.'),
   reason:opts(1,'Does decorating only selected face pairs preserve every cubic rotation?','No, a rotation can exchange occupied and vacant sites.|Yes, any cubic outline guarantees cubic symmetry.|Yes, every face is identical by definition.','The motif matters along with the cell shape.','Rotate the site pattern as well as the box.'),
   controls:[['Non-face sites',['Corners','Corners and body','Body only']],['Occupied opposite face pairs',[1,2,3]]],
   trials:[probe('Use corners with one face pair.',0,0),probe('Fill every face.',0,2),probe('Add the body center as well.',1,2)],
   observe(a,b){
     const corners=a===2?0:1,body=a===0?0:1,faces=b+1,total=corners+body+faces;
     return result({corners,body,faces,total},[['Effective corner sites',corners],['Effective body sites',body],['Effective face sites',faces],['All sites',total],['Face share',pct(faces/total)]],
       'Cyan marks the corners, violet the interior and gold the selected face centers. Each opposite face pair repeats across the periodic array. Multiply raw counts by one eighth at corners, one half on faces and one in the interior.','Find two different motifs with the same effective site count. Check which site types differ.');
   },
   film:[[0,0],[0,1],[0,2],[1,2]],
   paint:({corners,body,faces,total},s)=>[2*faces+' occupied faces',s.intro?'Track the shared sites':total+' effective sites',cell(s,body,faces,corners,80,16)],
   guide:[number('All corners, all face centers and one interior site are occupied. How many effective sites are there?',5,'sites','The contributions are one, three and one.','Count each kind separately.')],
   transfer(i){
     const n=i+2,k=i%3+1;
     return specimen('Across '+n+' periodic cells, every corner and body center is occupied. Each cell has '+2*k+' occupied face centers in opposite pairs.',
       number('How many effective face sites occur?',n*k,'sites','Each face counts half.','Account for sharing across a face.'),
       number('How many effective sites occur in total?',n*(k+2),'sites','Add one corner share total and one interior site per cell.','Include the two non-face contributions.'));
   },
   advanced(i){
     const n=2*(i+2),k=i%3+1;
     return specimen('A periodic array of '+n+' cells has full corners, half occupancy of one body position on average, and '+n*(1.5+k)+' effective sites overall. The remaining sites occupy whole opposite face pairs uniformly.',
       number('How many face centers are physically marked per cell?',2*k,'marks','Remove the corner and partial interior contributions. Each remaining effective site needs two face marks.','Recover the raw count from the shared count.'),
       number('How many body positions are occupied on average across the array?',n/2,'sites','Multiply the cell count by the mean occupancy.','Keep mean occupancy separate from sharing.'));
   }
 });

 // 03 • Symmetry. Ideal sites carry explicit labels during each operation.
 const hues=bits=>bits.map(b=>b?Gold:Cyan);
 function motif(p,x,y,t,r=100){
   return many(p.length,i=>{
     const u=x+r*Math.cos(t+2*pi*i/p.length),v=y-r*Math.sin(t+2*pi*i/p.length);
     return line(x,y,u,v,Gray,5)+atom(u,v,19,p[i]?Gold:Cyan)+(p[i]?diamond(u,v,7,White):'');
   })+atom(x,y,22,Violet);
 }
 const same=(p,q)=>p.every((c,i)=>c===q[i]);
 lesson('31',{
   title:'Rotate the marked square',goal:'Test whether a symmetry operation maps every site onto the same chemical type.',
   lines:['A square carries four labeled neighbors.','Rotate the entire model about its center.','Compare each site with its starting label.','Does the pattern truly match?'],
   prediction:opts(1,'A square has one gold vertex and three cyan vertices. Does a 90° turn about its normal preserve this labeled model?','No, the gold vertex changes position.|Yes, the outline is square.|Yes, all four vertices remain occupied.','The site labels must also coincide.','Track the unique site.'),
   reason:opts(1,'Which permutations are allowed in a molecular symmetry operation?','Equivalent sites of the same type may exchange.|Any chemical types may exchange.|Every atom must stay individually fixed.','Indistinguishable equivalent atoms may trade positions under a symmetry.','Compare identities at the mapped points.'),
   controls:[['Gold pattern',['One site','Adjacent pair','Opposite pair','All sites']],['Turn in degrees',[90,180,270,360]]],
   trials:[probe('Turn an adjacent pair by 180°.',1,1),probe('Use an opposite pair instead.',2,1),probe('Try an opposite pair at 90°.',2,0)],
   observe(a,b){
     const p=[[1,0,0,0],[1,1,0,0],[1,0,1,0],[1,1,1,1]][a],n=b+1,q=p.map((_,i)=>p[(i-n+4)%4]),correct=p.filter((v,i)=>q[i]===v).length;
     return result({p,n,correct},[['Sites matching',correct+' of 4'],['Preserved?',same(p,q)?'Yes':'No']],
       'Rotate counterclockwise about the normal through the center. All distances and all chemical labels must coincide. Gold sites carry diamonds. A full turn restores every model.','Compare original on the left with the transformed pattern on the right.');
   },
   film:[[0,0],[1,1],[2,1],[2,2]],
   paint:({p,n,correct},s)=>['Turn '+90*n+'°',s.intro?'Original and rotated':'Matching sites '+correct+' of 4',
     motif(p,205,218,0)+motif(p,588,218,n*pi/2*(s.intro?s.glide:1))+arrow(364,218,431,218,White)],
   guide:[number('How many sites match after a half-turn of the opposite pair?',4,'sites','A half-turn exchanges each site with its matching opposite.','Check both colors.')],
   transfer(i){
     const n=i+2,k=i%2;
     return specimen('Rotate '+n+' identical square models, each with gold at opposite vertices, through '+(90+90*k)+'° about the normal.',
       number('Count all matched vertex labels across the models.',k*4*n,'sites','An odd quarter turn exchanges the two colors. A half-turn restores them.','Check the number of quarter turns.'),
       opts(i,'Does a shape match alone prove symmetry?','No, labels must coincide too.|Yes, chemically different vertices are equivalent.|Yes, angles are irrelevant.','The labeled structure defines the operation.','Track the species.'));
   },
   advanced(i){
     const n=2*(i+2);
     return specimen('A regular '+n+'-site ring alternates two distinct labels. Include the identity once and consider only rotations about the normal.',
       number('How many such operations preserve the ring?',n/2,'operations','Each rotation by an even number of positions restores both labels.','Count the even shifts including zero.'),
       number('How many normal-axis rotations are lost if just one site is marked instead of alternating?',n/2-1,'operations','Only the identity keeps the unique marked site fixed. Subtract it from the alternating count.','Follow that one mark.'));
   }
 });
 lesson('32',{
   title:'A family of flat rings',goal:'Relate the normal-axis rotation order to the full point group of ideal planar site models.',
   lines:['Compare three regular planar rings.','First leave every vertex identical.','Now distinguish just one vertex.','Which symmetry operations can still survive?'],
   prediction:opts(1,'A regular planar pentagon of identical sites has what rotation order about its normal?','Five.|Two.|One.','A one-step rotation by 72° works five times in a full turn.','Count identical angular positions.'),
   reason:opts(0,'Why does a normal-axis order alone rarely determine a full point group?','Mirrors and other axes matter as well.|All groups are rotations only.|Translation along the normal is required.','Point groups include all operations preserving a fixed center.','Check reflections and rotations about in-plane axes.'),
   controls:[['Regular ring',['Triangle','Square','Hexagon']],['Chemistry',['Identical','One distinguished site']]],
   trials:[probe('Use an unmarked square.',1,0),probe('Mark one square vertex.',1,1),probe('Replace it with an unmarked triangle.',0,0)],
   observe(a,b){
     const n=[3,4,6][a],order=b?1:n,group=b?'C₂ᵥ':['D₃ₕ','D₄ₕ','D₆ₕ'][a];
     return result({n,b,order,group},[['Normal rotation order',order],['Ring plane mirror','Yes'],['Inversion',!b&&n%2===0?'Yes':'No'],['Full family',group]],
       'Ideal regular planar rings with identical sites have group Dₙₕ. One unique site removes all nontrivial rotations around the normal but leaves a twofold axis through the center and that site, with two mirror planes. This gives C₂ᵥ in these examples.','The dashed line lies along an in-plane twofold axis. Distinguish it from the normal pointing out of the screen.');
   },
   film:[[0,0],[1,0],[1,1],[2,1]],
   paint:({n,b,group},s)=>[n+' positions · '+(b?'one marked':'identical'),s.intro?'Rotation and reflection':group,
      line(194,220,605,220,White,3,'9 6')+motif(seq(n,j=>b&&j===0),400,220,0,120)+scan(181,317,109,s)],
   guide:[opts(1,'What is the family of the ideal unmarked square model?','D₄ₕ.|C₂ᵥ.|Tetrahedral.','It has a fourfold normal, perpendicular twofold axes and a horizontal mirror.','Use the unmarked planar family.')],
   transfer(i){
     const n=i+3;
     return specimen('A regular planar ring has '+n+' identical sites. Count rotations about the normal, including identity once.',
       number('How many such rotations preserve it?',n,'operations','Every single-position shift is allowed.','Count shifts modulo the vertex count.'),
       opts(i,'Which mirror is guaranteed for this model?','The plane containing the ring.|No plane can be a mirror.|Only a plane missing the center.','Every point lies in the plane and stays fixed on reflection.','Reflect the planar coordinates.'));
   },
   advanced(i){
     const n=i+4;
     return specimen('An ideal regular '+n+'-site ring changes from identical vertices to one distinguished vertex. The other sites are unchanged.',
       number('How many normal-axis rotations have been lost?',n-1,'operations','The marked ring keeps only identity around the normal.','Subtract the surviving operations.'),
       opts(i,'Is every twofold rotation necessarily lost?','No, the in-plane axis through the mark survives.|Yes, a mark destroys every symmetry.|Yes, every remaining axis has order three.','A half-turn about that in-plane axis swaps the unmarked partners.','Check rotations within three-dimensional space.'));
   }
 });
 lesson('33',{
   title:'When lobes cancel',goal:'Use phase and reflection symmetry to decide whether a simple overlap is allowed or cancels.',
   lines:['Orbital lobes can have opposite signs.','Bring matching regions into contact.','Add both signed contributions to overlap.','Could strong local overlaps cancel completely?'],
   prediction:opts(0,'Two equivalent regions have overlap contributions +s and −s. What is their combined overlap?','Zero.|Twice the magnitude.|A positive value independent of sign.','The contributions to the signed integral cancel.','Add with signs before taking a magnitude.'),
   reason:opts(0,'Does nonzero symmetry-allowed overlap alone determine a bond strength?','No, energy matching and distances also matter.|Yes, all allowed overlaps have equal strength.|Yes, symmetry fixes the exact energy.','Symmetry can force cancellation, but compatibility is only one condition for mixing.','Distinguish allowed from energetically favorable.'),
   controls:[['Right lobe signs',['Both positive','Both negative','Positive then negative']],['Lower-region weight',[1,.5,.25]]],
   trials:[probe('Use two positive lobes and equal weights.',0,0),probe('Choose opposite right signs.',2,0),probe('Restore two positives and halve the lower weight.',0,1)],
   observe(a,b){
     const [top,bottom]=[[1,1],[-1,-1],[1,-1]][a],k=[1,.5,.25][b],S=(top-k*bottom)/2;
     return result({top,bottom,k,S},[['Upper contribution',fix(top/2)],['Lower contribution',fix(-k*bottom/2)],['Signed overlap',fix(S)]],
       'Left signs are positive above and negative below. Use two symbolic overlap contributions, each sign product times its nonnegative weight divided by two. Reversing all signs of one orbital reverses S while preserving its magnitude. This is a discrete model of cancellation.','With equal weights compare even and odd right patterns. Then break the reflection balance with unequal weights.');
   },
   film:[[0,0],[2,0],[1,1],[0,2]],
   paint:({top,bottom,k,S},s)=>['Lower weight '+k,s.intro?'Signs mark orbital phase':'Signed sum '+fix(S),
     many(2,j=>many(2,i=>{const v=j?(i?bottom:top):(i?-1:1),x=400+(2*j-1)*(s.intro?119-57*s.glide:63),y=148+i*145;
       return dot(x,y,i?46+16*k:62,v===1?'#397f87':'#846936',v===1?Cyan:Gold,3)+txt(x,y+12,v===1?'+':'−',White,39);}))+
       line(177,220,624,220,Gray,3,'6 7')],
   guide:[number('With identical positive signs on the right and a lower weight of 0.5, what signed sum results?',.25,'units','The contributions are +0.5 and −0.25.','Keep the left lower sign negative.')],
   transfer(i){
     const n=i+2,k=i%4+1;
     return specimen('A two-region model reports signed contributions of +'+(n+k)+' and −'+n+' in arbitrary units.',
       number('Find the total overlap magnitude.',k,'units','Add the signed contributions before taking the magnitude.','Cancellation is partial.'),
       opts(i,'Reverse the overall phase of one orbital. What happens?','The sign flips and the magnitude stays fixed.|The magnitude doubles.|The integral must become zero.','Each term changes sign together.','Flip both contributions.'));
   },
   advanced(i){
     const n=i+2,k=i%4+1;
     return specimen('Two equal but opposite contributions of magnitude '+n*k+' cancel. A distortion reduces only the negative magnitude by a fraction 1/'+(k+1)+'.',
       decimal('Find the residual magnitude.',n*k/(k+1),'units','The removed fraction leaves exactly that much unmatched positive contribution.','Start at exact cancellation.'),
       opts(i,'Does this identify a new bond energy?','No, it only removes this cancellation.|Yes, the energy equals the residual.|Yes, energy depends only on signs.','A real energy calculation needs matrix elements and orbital energies.','Check the units of the overlap model.'));
   }
 });
 const candidates=[tetra,oct,square,ring(3)],families=['Tetrahedral','Octahedral','Square planar','Trigonal planar'];
 lesson('34',{
   title:'The symmetry cabinet',goal:'Classify four ideal coordination shapes by combining inversion, rotation and planarity evidence.',
   lines:['A curator hides each geometry name.','Test the center for inversion.','Look for a quarter turn axis.','Which family fits all the evidence?'],
   prediction:opts(1,'Does a four-coordinate center force tetrahedral geometry?','No, square planar is another possibility.|Yes, four neighbors fix all angles.|Yes, the inversion test is irrelevant.','A coordination count does not specify three-dimensional directions.','Compare opposite ligand sites.'),
   reason:opts(1,'Which test separates a regular tetrahedron from a square plane of four identical neighbors?','Inversion through the central atom.|Counting only the four neighbors.|Checking whether all bonds are equal.','Inversion pairs opposite square sites. A tetrahedron has no opposite vertex.','Try replacing every position vector with its negative.'),
   controls:[['Specimen',['A','B','C','D']],['Test',['Inversion','Proper quarter turn','All sites coplanar']]],
   trials:[probe('Test A for inversion.',0,0),probe('Compare C under inversion.',2,0),probe('Test C for a proper quarter turn.',2,1),probe('Test B for planarity.',1,2)],
   observe(a,b){
     const matches=[[false,false,false],[true,true,false],[true,true,true],[false,false,true]][a],pass=matches[b];
     return result({a,b,pass},[['Neighbors',candidates[a].length],['Test result',pass?'Yes':'No'],['Ideal family',families[a]],['Point group',['Td','Oh','D4h','D3h'][a]]],
       'All neighbors are identical. A proper quarter turn leaves the model unchanged after exactly 90° around some axis without reflection. Inversion requires an opposite site for every neighbor. Coplanarity includes the center. The candidate list is restricted to the four displayed models.','Use more than one test. Compare specimens with four sites and specimens that share the same inversion result.');
   },
   film:[[0,0],[1,0],[2,1],[3,2]],
   paint:({a,b,pass},s)=>['ABCD'[a]+' · '+['inversion','quarter turn','coplanar'][b],s.intro?'All neighbors equivalent':families[a]+' · '+(pass?'yes':'no'),
      cluster(candidates[a],s,{front:a>1})+scan(99,335,92,s)],
   guide:[opts(1,'A specimen has four neighbors, inversion and a proper fourfold axis. Which candidate fits?','Square planar.|Tetrahedral.|Octahedral.','Four neighbors eliminate the octahedron. Inversion eliminates the tetrahedron.','Use both count and symmetry.')],
   transfer(i){
     const n=i+3,flat=i%2===0;
     return specimen('An archive has '+n+' ideal centers. Every site passes inversion and a proper 90° test. The ligand positions '+(flat?'are':'are not')+' all coplanar. Candidates are square planar or octahedral.',
       number('How many terminal ligand sites are present in all?',n*(flat?4:6),'sites','A planar result gives four per center and a nonplanar result six.','Assume no shared ligands.'),
       opts(i,'Why was inversion alone insufficient?','Both candidates have opposite partners.|Neither has a center.|Only planar sites can invert.','Both contain opposite pairs.','Reflect all coordinates through the center.'));
   },
   advanced(i){
     const n=i+2,k=i%4+1;
     return specimen('A collection has '+(n+k)+' four-coordinate centers. Each has identical ligands. The number lacking inversion is '+k+'. Only ideal square planes and tetrahedra occur.',
       number('Count all opposite ligand pairs across the collection.',2*n,'pairs','Each square has two opposite pairs while a tetrahedron has none.','First count the centrosymmetric centers.'),
       opts(i,'Would replacing one ligand type always preserve the point group?','No, matching coordinates also need matching labels.|Yes, geometry alone determines all operations.|Yes, inversion ignores labels.','Ligand identities constrain valid permutations.','Track both positions and types.'));
   }
 });

 // 04 • Complexes. Ligands are symbolic donor groups on ideal fixed sites.
 const chelates=[[0,1],[2,4],[3,5]];
 function bridges(k,s){
   const pts=oct.map(camera(400,225,117,.55+(s.intro?.19*(s.glide-.5):0),.5));
   return many(k,i=>{
     const [a,b]=chelates[i].map(j=>pts[j]);
     return curve([a.slice(0,2),[400+.63*(a[0]+b[0]-800),225+.63*(a[1]+b[1]-450)],b.slice(0,2)],Gold,7);
   });
 }
 lesson('41',{
   title:'A ligand with two contacts',goal:'Distinguish ligand count, occupied donor sites and overall charge in an ideal complex.',
   lines:['An ion has six donor positions.','One ligand can occupy two together.','Follow the gold bridge between them.','How many separate ligands now remain?'],
   prediction:opts(1,'Replace two single-site ligands by one ligand attached through two donors. What happens to the coordination number?','It stays fixed.|It falls by one.|It doubles.','The number of attached donor atoms stays the same.','Count occupied contacts rather than ligand molecules.'),
   reason:opts(1,'What does bidentate mean here?','One ligand binds through two donor atoms.|Two ligands bind the same atom once.|The ligand must have charge −2.','Denticity specifies attached donors, independently of net charge.','Follow a single connected ligand.'),
   controls:[['Neutral bidentate ligands',[0,1,2,3]],['Central oxidation state',[2,3]]],
   trials:[probe('Use zero bridges and +2.',0,0),probe('Add two bridges at +2.',2,0),probe('Fill all sites with bridges.',3,0)],
   observe(a,b){
     const mono=6-2*a,z=b+2,charge=z-mono;
     return result({a,z,mono,charge},[['Single-site anions',mono],['Ligand groups',mono+a],['Coordination number','6'],['Complex charge',signed(charge)+' e']],
       'The six octahedral positions each hold one donor atom. A neutral bidentate ligand occupies two neighboring positions. Each remaining position has a separate single-site ligand with charge −1. Add ligand charges to the central oxidation state.','Count gold bridges as ligands and their endpoints as donor atoms. Compare neutral groups with charged single donors.');
   },
   film:[[0,0],[1,0],[2,0],[3,0]],
   paint:({a,z,mono,charge},s)=>['Center +'+z+' · '+a+' bridges',s.intro?'Follow donor contacts':(mono+a)+' ligands · charge '+signed(charge),
      bridges(a,s)+cluster(oct,s,{colors:hues(oct.map((_,j)=>chelates.slice(0,a).flat().includes(j)))})],
   guide:[number('With two neutral bidentate ligands and all six contacts occupied, how many separate ligand groups are attached?',4,'ligands','Two bridges use four sites and two single donors fill the rest.','Count each bridge once.')],
   transfer(i){
     const n=i+2,k=i%4;
     return specimen('Each of '+n+' six-coordinate complexes contains '+k+' neutral bidentate ligands. Every remaining donor comes from a separate singly negative monodentate ligand.',
       number('How many ligand groups in total?',n*(6-k),'ligands','Each bridge replaces two singles with one group.','Reduce the group count by one per bridge.'),
       number('How many single-site anions in total?',n*(6-2*k),'anions','Remove two donor slots per bridge.','Count the remaining slots.'));
   },
   advanced(i){
     const n=i+2,k=i%3+1,z=2+i%2;
     return specimen('Each of '+n+' equal complexes has six donor contacts but '+(6-k)+' ligand groups. Bidentate ligands are neutral and single donors each carry −1. The overall charge of each complex is '+signed(z-(6-2*k))+' e.',
       number('How many bidentate ligand groups are present across all complexes?',n*k,'groups','Subtract the group count from the contact count per complex.','Each double attachment adds one contact.'),
       number('What is the central oxidation state?',z,'oxidation number','Add back the single-site anion count per complex to its net charge number.','Recover the number of single donors first.'));
   }
 });
 lesson('42',{
   title:'Angles around a metal',goal:'Use ligand–center–ligand angles and site counts together to distinguish ideal geometries.',
   lines:['A central ion anchors several ligands.','Select two highlighted donor positions.','Measure their angle at the center.','Could another geometry give that angle?'],
   prediction:opts(2,'Which ideal four-coordinate arrangement has opposite ligand pairs?','Square planar.|Tetrahedral.|Neither can have opposite sites.','The square contains two diameters. Tetrahedral site vectors all meet at approximately 109.47°.','Check for antiparallel vectors.'),
   reason:opts(2,'Can a single right angle distinguish a square plane from an octahedron?','No, both have right angles.|Yes, only octahedra have right angles.|Yes, only flat shapes can have right angles.','The two shapes share some pair angles. Their coordination numbers differ.','Combine independent features.'),
   controls:[['Ideal geometry',families.slice(0,3)],['Highlighted sites',['First and second','First and third','First and fourth']]],
   trials:[probe('Use the first and third square sites.',2,1),probe('Keep that pair in a tetrahedron.',0,1),probe('Compare the octahedron.',1,1)],
   observe(a,b){
     const v=candidates[a],theta=180*Math.acos(product(v[0],v[1+b]))/pi;
     return result({a,b,theta},[['Coordination',v.length],['Selected angle',fix(theta)+'°'],['Opposite pairs',a===0?0:v.length/2]],
       'Gold marks the two selected donors. The angle uses the dot product of their unit vectors in three dimensions. Drawing perspective can distort apparent angles. In the ideal tetrahedron every distinct pair has cosine −1/3.','Look for 180° first. Then count the donors before deciding between square and octahedron.');
   },
   film:[[1,0],[0,0],[1,1],[2,1]],
   paint:({a,b,theta},s)=>[families[a]+' · 1 and '+(2+b),s.intro?'Measure at the center':fix(theta)+'°',
      cluster(candidates[a],s,{front:a===2,colors:hues(candidates[a].map((_,j)=>j===0||j===b+1))})+scan(580,326,115,s)],
   guide:[number('How many distinct opposite pairs belong to one ideal octahedral set of six donors?',3,'pairs','Each donor has one opposite, counted twice if viewed from both ends.','Divide the donor count by two.')],
   transfer(i){
     const n=i+2,octa=i%2===0;
     return specimen('Each of '+n+' centers has '+(octa?6:4)+' equivalent donor contacts and at least one opposite pair. Use only square planar, tetrahedral or octahedral models.',
       number('Count opposite ligand pairs over all centers.',n*(octa?3:2),'pairs','Every donor has an opposite in the two allowed centrosymmetric geometries.','Count every pair once.'),
       opts(i,'What measurement rules out tetrahedral geometry directly?','An angle of 180°.|Equal bond lengths.|Identical ligand types.','No two tetrahedral vertices are opposite.','Test antiparallel directions.'));
   },
   advanced(i){
     const n=i+3,k=i%2;
     return specimen('Each of '+n+' ideal four-coordinate units has '+(k?'six equal angles':'two opposite pairs')+'. Count every unordered pair of different donor positions once.',
       number('How many distinct donor pairs are present in all?',6*n,'pairs','Four choices and three partners yield twelve ordered or six unordered pairs.','Remove double counting.'),
       number('How many of those pairs have a right angle?',k?0:4*n,'pairs','A tetrahedron has none. A square has four adjacent pairs.','Infer geometry before counting angles.'));
   }
 });
 lesson('43',{
   title:'Are these two drawings different?',goal:'Distinguish geometric isomers from rotated copies of square-planar arrangements.',
   lines:['Two ligand types occupy a square.','Hold one gold ligand in place.','Move its partner around the corners.','Which drawings are merely rotated copies?'],
   prediction:opts(1,'Two identical gold ligands occupy neighboring vertices of a square. Can rotating the entire square put them opposite?','No, rotation preserves their angle.|Yes, rotate by 90°.|Yes, rotate by 180°.','Changing the separation between ligands requires more than a rigid rotation.','Track the relative positions.'),
   reason:opts(1,'What identifies the trans form of square MA₂B₂?','The A sites are opposite.|Both A sites lie beside one another.|All sites have the same label.','Trans describes a 180° separation at the center.','Compare the two like donors.'),
   controls:[['Gold partner offset in steps',[1,2,3]],['Whole model turn in degrees',[0,90,180,270]]],
   trials:[probe('Start with one step and zero turn.',0,0),probe('Rotate the whole model by 90°.',0,1),probe('Move the partner to two steps away.',1,1)],
   observe(a,b){
     const trans=a===1,p=square.map((_,j)=>j===0||j===a+1);
     return result({a,b,trans,p},[['Gold angle',trans?'180°':'90°'],['Geometric isomer',trans?'Trans':'Cis'],['Rotation changes isomer?','No']],
       'In a square with two identical A and two identical B ligands, adjacent A sites give cis and opposite sites give trans. Rigid rotations preserve the pattern. Gold diamonds mark the two A positions.','Compare the reference on the left with its rotated copy. Compare offsets of one and three steps.');
   },
   film:[[0,0],[0,1],[1,1],[2,2]],
   paint:({a,b,p,trans},s)=>['Offset '+(a+1)+' · turn '+90*b+'°',s.intro?'Check the gold separation':trans?'Trans':'Cis',
      motif(p,201,219,0)+motif(p,590,219,b*pi/2*(s.intro?s.glide:1))+scan(354,220,92,s)],
   guide:[number('How many geometric isomers does this ideal square MA₂B₂ model permit?',2,'isomers','The like pair can be adjacent or opposite.','Collapse rigid rotations into one class.')],
   transfer(i){
     const n=i+2,k=i%3+1;
     return specimen('Inspect '+n+' square MA₂B₂ centers. Each has its A sites '+k+' quarter-turn steps apart around the square.',
       number('How many of the centers are trans?',k===2?n:0,'centers','Only a two-step separation is opposite.','Reduce the separation around a four-position ring.'),
       opts(i,'Would rotating all the labels together create another isomer?','No, the relative separation survives.|Yes, every orientation is new.|Only when a label points upward.','Orientation is not an internal arrangement.','Compare the pair angle.'));
   },
   advanced(i){
     const n=i+3;
     return specimen('Each of '+n+' printed sheets shows every unordered placement of the two A ligands among four square sites, with the remaining two sites B. Count drawings before merging rotations.',
       number('How many trans drawings are printed in all?',2*n,'drawings','Two diagonals are possible on each square.','Choose an opposite pair.'),
       number('How many cis drawings are printed in all?',4*n,'drawings','Four edges give four choices per sheet.','Choose an adjacent pair.'));
   }
 });
 lesson('44',{
   title:'One face or one meridian',goal:'Build octahedral MA₃B₃ arrangements and classify them by opposed pairs of equal ligands.',
   lines:['Place three gold donors around the center.','The remaining donors fill every gap.','Look for opposite gold partners.','Can all three share one face?'],
   prediction:opts(1,'What must hold for the three A sites of ideal octahedral MA₃B₃ to occupy a triangular face?','No two A sites can be opposite.|One pair must be opposite.|All three must lie along one axis.','Each face selects one vertex from each pair of opposite directions.','Count axes represented by the gold sites.'),
   reason:opts(1,'How can a meridional form be recognized?','Two A sites form a diameter.|All three A pairs meet at 90°.|The complex has only three donors.','A meridional plane through the center contains an opposed A pair and a third A.','Check for a 180° pair.'),
   controls:[['Second A after +x',['+y','−x']],['Third A',['+z','−z','−y']]],
   trials:[probe('Use +y and +z.',0,0),probe('Switch only the third site to −y.',0,2),probe('Use −x and +z.',1,0)],
   observe(a,b){
     const indices=[0,[1,2][a],[4,5,3][b]],pts=indices.map(j=>oct[j]),opp=pts.some(v=>pts.some(u=>product(u,v)===-1));
     return result({a,b,indices,opp},[['A sites','+x, '+['+y','−x'][a]+', '+['+z','−z','−y'][b]],['Opposite A pairs',opp?1:0],['Arrangement',opp?'Meridional':'Facial']],
       'One A stays at +x. The controls select distinct remaining A sites and all others become B. No opposite A pair gives a facial arrangement. One opposite pair gives a meridional arrangement. The controls show representatives of both forms, not every drawing.','Try to build both isomers by moving just one ligand choice. Compare gold links with the reported coordinate list.');
   },
   film:[[0,0],[0,1],[1,1],[0,2]],
   paint:({a,b,indices,opp},s)=>['A at +x, '+['+y','−x'][a]+', '+['+z','−z','−y'][b],s.intro?'Trace three gold sites':opp?'Meridional':'Facial',
     cluster(oct,s,{colors:hues(oct.map((_,i)=>indices.includes(i)))})],
   guide:[opts(0,'Gold A sites are +x, +y and −y. Which arrangement is this?','Meridional.|Facial.|Square planar.','The two y sites are opposite.','Inspect the signs on each axis.')],
   transfer(i){
     const n=i+2,k=i%3+1;
     return specimen('In '+(n+k)+' ideal octahedral MA₃B₃ models, '+n+' have an opposed A pair. All other models have A on three different axes.',
       number('Count the facial models.',k,'models','Only the three-axis arrangements are facial.','Subtract the models containing an opposed pair.'),
       number('Count the 90° A–center–A angles across the collection.',2*n+3*k,'angles','A facial form has three right angles. A meridional form has two.','Use unordered A pairs.'));
   },
   advanced(i){
     const n=i+2;
     return specimen('Each of '+n+' sheets lists all ways of choosing three gold positions among six fixed octahedral sites. Keep drawings in different orientations separate.',
       number('How many drawings are facial across all sheets?',8*n,'drawings','Choose one sign independently on each of three axes.','A face has no opposed pair.'),
       number('How many are meridional?',12*n,'drawings','Choose one full opposed axis in three ways, then any of the four remaining positions.','The opposite pair uniquely identifies its axis.'));
   }
 });

 // 05 • Electronic states. Orbitals are grouped by energy without implying
 // that their positions on the drawing are their positions in real space.
 function splitView(tet,D,s){
   const f=(s.intro?.35+.65*s.glide:1),lo=tet?2:3,hi=5-lo,dy=42+98*D/18000;
   const level=(n,y,col)=>many(n,j=>line(544+83*(j-(n-1)/2)-30,y,544+83*(j-(n-1)/2)+30,y,col,7));
   return cluster(tet?tetra:oct,s,{x:177,y:225,r:102,radius:15})+panel(363,82,363,289)+
     line(390,225,693,225,Gray,2,'6 7')+level(lo,225+hi*dy*f/5,Cyan)+level(hi,225-lo*dy*f/5,Gold)+
     txt(544,123,tet?'t₂':'eg',Gold,32)+txt(544,352,tet?'e':'t₂g',Cyan,32);
 }
 lesson('51',{
   title:'Reverse the orbital order',goal:'Switch ligand geometry, follow the d-orbital splitting and keep the energy center fixed.',
   lines:['Five orbitals begin at equal energy.','Six donors approach along the axes.','Now arrange four toward tetrahedral corners.','Which orbital set lies lower now?'],
   prediction:opts(0,'In an ideal octahedral field, which d orbitals are raised most by donors on the axes?','The two e_g orbitals pointing along axes.|All five shift identically.|The three t₂g orbitals pointing between axes.','In the electrostatic model, direct alignment increases repulsion most.','Compare where each orbital has large lobes.'),
   reason:opts(0,'Why are the octahedral shifts unequal in magnitude about the reference?','Three lower and two upper levels must balance in a weighted mean.|Every level moves up.|A pair always has greater degeneracy than a triplet.','The center of all five d levels defines zero. The three lower shifts balance the two larger upper shifts.','Weight by the number of orbitals.'),
   controls:[['Ligand geometry',['Octahedral','Tetrahedral']],['Reference Δo in cm⁻¹',[9000,13500,18000]]],
   trials:[probe('Select octahedral at 9000.',0,0),probe('Switch geometry at the same reference.',1,0),probe('Double the reference in tetrahedral geometry.',1,2)],
   observe(a,b){
     const ref=9000+4500*b,D=a?4*ref/9:ref,n=a?2:3,low=-(5-n)*D/5,high=n*D/5;
     return result({a,ref,D,n,low,high},[['Lower group',a?'e · 2':'t₂g · 3'],['Upper group',a?'t₂ · 3':'e_g · 2'],['Separation',D+' cm⁻¹'],['Lower shift',fix(low)+' cm⁻¹'],['Upper shift',fix(high)+' cm⁻¹']],
       'Use ideal electrostatic splitting. In an octahedron t₂g lies lower and e_g higher. Tetrahedral geometry reverses the order, without g labels. For comparable donors and distances approximate Δt by 4Δo/9. This ratio is not universal. The dashed line marks the five-orbital mean. Diagram spacing is schematic.','Switch geometry at fixed reference. Multiply each shift by its degeneracy and check that the total is zero.');
   },
   film:[[0,0],[0,2],[1,2],[1,1]],
   paint:({a,D},s)=>[a?'Tetrahedral field':'Octahedral field',s.intro?'Five d levels':'Splitting '+D+' cm⁻¹',splitView(a,D,s)],
   guide:[number('Approximate the tetrahedral splitting for Δo = 9000 cm⁻¹.',4000,'cm⁻¹','Use four ninths of the reference gap.','This is the comparable-donor approximation.')],
   transfer(i){
     const n=900+i;
     return specimen('An ideal octahedral model has a gap of '+5*n+' cm⁻¹. The three lower and two higher d orbitals have weighted mean zero.',
       number('Find the magnitude of the lower shift.',2*n,'cm⁻¹','The triplet moves down by two fifths of the gap.','Balance three lower contributions against two upper.'),
       number('Find the positive upper shift.',3*n,'cm⁻¹','The two magnitudes sum to the stated gap.','Subtract the magnitude already found.'));
   },
   advanced(i){
     const n=i+400;
     return specimen('A tetrahedral model has an upper t₂ triplet shifted by +'+8*n+' cm⁻¹ from the mean. The lower e level is doubly degenerate. Adopt Δt ≈ 4Δo/9.',
       number('Infer the tetrahedral gap.',20*n,'cm⁻¹','The triplet shift is two fifths of the gap.','Balance the lower pair against the upper triplet.'),
       number('Infer the comparable octahedral gap under this approximation.',45*n,'cm⁻¹','Invert the four-ninths estimate.','The reference gap is larger.'));
   }
 });
 function fill(d,strong){
   const slots=[0,0,0,0,0],order=strong?[0,1,2,0,1,2,3,4,3,4]:[0,1,2,3,4,0,1,2,3,4];
   for(let j=0;j<d;j++)slots[order[j]]++;
   const singles=slots.filter(n=>n===1).length,pairs=(d-singles)/2,upper=slots[3]+slots[4];
   return {d,strong,slots,singles,pairs,upper};
 }
 function boxes(d,strong,s){
   const state=fill(d,strong),y1=strong?139:184;
   return panel(105,84,590,279)+label(210,y1+9,'#ffd48a','eg')+label(210,305,Cyan,'t₂g')+
     many(5,j=>orbital(j<3?361+97*j:410+(j-3)*97,j<3?292:y1,state.slots[j],s))+
     arrow(289,289,289,y1,White,4)+dot(289,289-(289-y1)*s.glide,9,Gold);
 }
 const fields=['Weak · Δo below P','Strong · Δo above P'];
 lesson('52',{
   title:'Pair or climb?',goal:'Compare pairing cost with the cost of occupying the higher octahedral d orbitals.',
   lines:['The lower three orbitals fill first.','Another electron now faces a choice.','Pair below or occupy a higher orbital.','Which energy cost is smaller?'],
   prediction:opts(1,'For an octahedral d⁴ center with the gap smaller than the pairing cost, where does the fourth electron go in this model?','Into an upper orbital singly.|Into an already occupied lower orbital.|Outside the entire d set.','Promotion costs less than pairing, so the high-spin arrangement wins in this simplified comparison.','Compare Δo with P.'),
   reason:opts(0,'What does a larger octahedral gap favor for d⁴ through d⁷?','More pairing in the lower orbitals.|Splitting a pair between two upper orbitals first.|Changing the total electron count.','When the gap exceeds the pairing penalty, lower-level pairs cost less than promotion.','Keep the number of electrons fixed.'),
   controls:[['d electrons',[4,5,6,7]],['Field compared with pairing',fields]],
   trials:[probe('Use six electrons and a weak field.',2,0),probe('Keep six and strengthen the field.',2,1),probe('Try five in a strong field.',1,1)],
   observe(a,b){
     const d=fill(4+a,b),D=b?18000:6000,cost=D*d.upper+12000*d.pairs;
     return result({...d,D,cost},[['Upper electrons',d.upper],['Paired orbitals',d.pairs],['Unpaired electrons',d.singles],['Relative cost',cost+' cm⁻¹']],
       'Compare configurations at fixed d count and gap. Measure energy from the lower level. Each upper electron costs Δo, set to 6000 or 18000 cm⁻¹. Each pair costs P = 12000 cm⁻¹. Spread electrons singly within an equal-energy set first. Ignore finer interactions.','Compare a weak and strong field for the same d count. Read one arrow as one electron. Do not compare absolute binding energies between models.');
   },
   film:[[0,0],[1,0],[0,1],[2,1]],
   paint:({d,strong,singles},s)=>['d'+d+' · '+(strong?'strong':'weak')+' field',s.intro?'Upper pair and lower triplet':singles+' unpaired',boxes(d,strong,s)],
   guide:[number('How many unpaired electrons are present in strong-field octahedral d⁶?',0,'electrons','All six occupy the lower triplet in pairs.','Fill the lower set completely.')],
   transfer(i){
     const n=i+2,f=i%2;
     return specimen('For '+n+' separate octahedral d⁵ centers, Δo is '+(f?'greater':'smaller')+' than the pairing penalty. Assume the simple spin model.',
       number('Count the unpaired electrons in total.',n*(f?1:5),'electrons','High-spin d⁵ has five singles. Low-spin d⁵ has one.','Find one center before multiplying.'),
       number('How many upper-level electrons in total?',n*(f?0:2),'electrons','The low-spin arrangement fits in the lower triplet. The high-spin arrangement occupies both upper orbitals.','Count upper arrows, not unpaired arrows.'));
   },
   advanced(i){
     const P=i+8000,z=500+i%7*100;
     return specimen('For one octahedral d⁶ ion, use pairing cost '+P+' cm⁻¹ and gap '+(P+z)+' cm⁻¹. High spin uses two upper electrons and one pair. Low spin uses three pairs with no upper electrons.',
       number('By how much does high spin exceed low spin in this model?',2*z,'cm⁻¹','High costs twice the gap plus one pairing term. Subtract three pairing terms.','Cancel the common pair first.'),
       number('How much would the gap need to fall for a tie?',z,'cm⁻¹','The two configurations tie when Δo equals P.','Compare the current gap with the pairing term.'));
   }
 });
 function moment(singles){return Math.sqrt(singles*(singles+2));}
 lesson('53',{
   title:'From unpaired spins to a moment',goal:'Relate a spin-only magnetic moment to unpaired electrons and separate it from total susceptibility.',
   lines:['Unpaired spins contribute a magnetic response.','Compare separate identical magnetic centers.','The number of centers changes the signal.','Does each individual moment change too?'],
   prediction:opts(0,'How does doubling the number of identical noninteracting centers affect their spin-only moment per center?','It remains unchanged.|It doubles.|It becomes zero.','The individual moment follows the unpaired count on one center.','Separate an individual moment from the signal of a sample.'),
   reason:opts(0,'What can make an experimental moment depart from a spin-only estimate?','Orbital contributions or interactions between centers.|A change in how the formula is printed.|Using the same model twice.','Spin-only estimates omit orbital angular momentum and coupling corrections.','Identify a physical effect absent from the model.'),
   controls:[['Unpaired electrons per center',[0,1,2,3,4,5]],['Independent centers',[1,2,4]]],
   trials:[probe('Use two unpaired electrons and one center.',2,0),probe('Repeat with four centers.',2,2),probe('Keep four centers and pair all spins.',0,2)],
   observe(a,b){
     const N=2**b,mu=moment(a),signal=N*a*(a+2);
     return result({N,n:a,mu,signal},[['Spin-only moment per center',fix(mu)+' μB'],['Sum of moment squares',signal+' μB²'],['Unpaired contribution',a?'Paramagnetic':'Absent']],
       'For n parallel unpaired spins on each isolated center, the spin-only estimate is √(n(n + 2)) Bohr magnetons. At fixed temperature a simple independent-center susceptibility model scales with the sum of squared moments. A zero spin term does not exclude diamagnetic background.','Change the sample count alone. Compare the per-center moment with the sum of moment squares.');
   },
   film:[[1,0],[2,1],[2,2],[4,2]],
   paint:({N,n,mu},s)=>[N+' centers · '+n+' singles each',s.intro?'Independent spin contributions':fix(mu)+' μB per center',
     many(N,j=>{const x=400+(j-(N-1)/2)*173;
       return panel(x-71,117,142,194)+atom(x,252,29,Violet)+many(n,h=>arrow(x+(h-(n-1)/2)*21,198,x+(h-(n-1)/2)*21,145,Gold,4));})+
       scan(180,348,440,s)],
   guide:[number('For two unpaired electrons, find the spin-only moment squared in μB².',8,'μB²','Multiply two by four.','The square removes the square root.')],
   transfer(i){
     const n=1+i%5,N=i+2;
     return specimen('A virtual sample contains '+N+' identical independent centers. Each has '+n+' unpaired electrons. Neglect orbital contributions.',
       number('What is the squared moment per center?',n*(n+2),'μB²','Use n(n + 2).','Do not multiply by the sample count yet.'),
       number('Find the sum of the squared moments.',N*n*(n+2),'μB²','Add the independent contributions.','Multiply the per-center square by the number of centers.'));
   },
   advanced(i){
     const n=i%5+1,N=i+3;
     return specimen('A calibrated independent-center model gives a total of '+N*n*(n+2)+' μB² across '+N+' identical centers. Apply the spin-only approximation.',
       number('Infer the number of unpaired electrons on one center.',n,'electrons','Divide by the center count, then match the integer n satisfying n(n + 2).','Try zero through five unpaired spins.'),
       opts(i,'Does this identify a unique chemical species?','No, distinct centers can share a spin count.|Yes, every spin count identifies an element.|Yes, magnetic data give all ligand positions.','A magnetic moment alone constrains spin rather than elemental identity.','Consider other ions with the same number of singles.'));
   }
 });
 const ions=[['Mn(III)',7,3],['Fe(III)',8,3],['Fe(II)',8,2],['Co(II)',9,2],['Ni(II)',10,2]];
 lesson('54',{
   title:'Read the magnetic fingerprint',goal:'Derive d count from a formal metal assignment, choose the octahedral filling and test a magnetic prediction.',
   lines:['Start with the metal group number.','Use the recorded formal oxidation state.','Inspect the resulting orbital diagram.','Which magnetic signal fits this arrangement?'],
   prediction:opts(1,'Can the same formal d⁶ count in an octahedral field produce different spin-only estimates?','Yes, the gap can change the filling.|No, all six-electron systems have identical spin.|Only by changing the number of protons.','Both low-spin and high-spin d⁶ are possible in this model.','Compare the gap with the pairing penalty.'),
   reason:opts(2,'Why does octahedral d⁸ have the same filling here at either gap?','The lower triplet holds six and the two upper electrons separate.|All eight electrons fit below the gap.|Both upper electrons disappear at high field.','The lower set has capacity six. The equivalent upper pair of orbitals fills singly before pairing.','Count the available slots at each energy.'),
   controls:[['Virtual metal center',ions.map(i=>i[0])],['Octahedral splitting',fields]],
   trials:[probe('Check Fe(II) in a weak field.',2,0),probe('Strengthen the Fe(II) field.',2,1),probe('Compare strong-field Ni(II).',4,1)],
   observe(a,b){
     const [ion,group,z]=ions[a],state=fill(group-z,b);
     return result({...state,ion,group,z},[['Group',group],['Oxidation state',signed(z)],['Formal d count',state.d],['Unpaired electrons',state.singles],['Spin-only moment',fix(moment(state.singles))+' μB']],
       'For these transition-metal ions the formal d count is group number minus positive oxidation state. Place electrons into the ideal octahedral levels, then count singly occupied boxes. The spin-only estimate in μB is √(n(n + 2)).','Look for two centers with equal unpaired counts. Does equal magnetic response imply the same metal or field?');
   },
   film:[[1,0],[2,0],[2,1],[4,1]],
   paint:({ion,d,strong,singles},s)=>[ion+' · '+(strong?'strong':'weak')+' field',s.intro?'Count the single arrows':singles+' unpaired · '+fix(moment(singles))+' μB',boxes(d,strong,s)],
   guide:[number('For weak-field Fe(II), group eight, how many unpaired electrons are expected?',4,'electrons','The formal count is six. In a weak field that gives one pair and four singles.','Subtract two from the group number, then fill.')],
   transfer(i){
     const n=i+3,f=i%2,group=8+i%2;
     return specimen('Each of '+n+' equivalent virtual octahedral ions has group number '+group+' and oxidation state +2. The gap is smaller than the pairing cost.',
       number('Find the formal d count per ion.',group-2,'electrons','Subtract the oxidation number from the group.','Use the positive assignment.'),
       number('How many unpaired electrons occur across the sample?',n*(4-f),'electrons','With a weak field, six d electrons leave four singles and seven leave three.','Fill all five orbitals before pairing.'));
   },
   advanced(i){
     const n=i+2,f=i%2;
     return specimen('An ideal set of '+n+' octahedral d⁶ centers has a combined squared moment of '+n*f*24+' μB². Assume identical centers and the spin-only model with no background.',
       number('Infer unpaired electrons per center.',f*4,'electrons','Divide by the number of centers, then match n(n + 2).','The possible spin counts here are zero or four.'),
       number('How many occupied electron pairs occur across all centers?',n*(3-2*f),'pairs','Subtract the single electrons from the six on each center, then divide by two.','Distinguish electron pairs from electrons in pairs.'));
   }
 });

 // 06 • Materials. Synthetic records in idealized band and defect models.
 lesson('61',{
   title:'A gap between bands',goal:'Test whether a photon has enough energy for a direct transition across an ideal band gap.',
   lines:['A filled band holds many electrons.','An empty band lies above it.','The gap depends on the material.','Which photons could bridge that gap?'],
   prediction:opts(1,'In an ideal direct-gap model without defects, can a single photon below the gap promote a valence electron into the conduction band?','No, its energy is insufficient.|Yes, any visible photon can.|Only when the electron has no charge.','The gap sets a minimum energy for this process.','Compare incident energy with the separation.'),
   reason:opts(0,'Does meeting the energy threshold guarantee every photon is absorbed?','No, transition strength and path length still matter.|Yes, energy alone fixes all detection rates.|Yes, the material becomes a perfect mirror.','An allowed energy is a necessary condition in this model. It does not fix the probability.','Distinguish an allowed transition from its frequency.'),
   controls:[['Direct gap in eV',[1,1.5,2,2.5]],['Photon energy in eV',[1.2,1.8,2.4]]],
   trials:[probe('Use gap 1.5 and photon 1.2.',1,0),probe('Raise the photon energy to 1.8.',1,1),probe('Increase the gap to 2 at that energy.',2,1)],
   observe(a,b){
     const gap=1+a/2,E=[1.2,1.8,2.4][b],delta=E-gap;
     return result({gap,E,delta},[['Energy relative to edge',signed(delta)+' eV'],['Enough energy?',delta>=0?'Yes':'No'],['Threshold wavelength',fix(1240/gap)+' nm']],
       'Assume an ideal direct gap, no additional states inside the gap and weak light. One photon with energy at least the gap may excite an electron and leave a hole. Vacuum wavelength in nm is approximately 1240 divided by energy in eV.','Hold photon energy and vary the material. The arrow marks energy supplied, separate from whether a transition occurs.');
   },
   film:[[0,0],[2,0],[2,1],[2,2]],
   paint:({gap,E,delta},s)=>{
     const top=288-67*gap;
     return ['Gap '+gap+' eV · photon '+E+' eV',s.intro?'Energy increases upward':delta>=0?'Energetically allowed':'Below the gap',
       rect(113,288,574,64,'#245a70',6,Cyan)+rect(113,top-36,574,36,'#564936',6,Gold)+
       many(10,i=>dot(152+55*i,320,8,Cyan,White,1))+arrow(404,288,404,288-67*E,White,6)+
       dot(404,288-67*E*s.glide,9,White)+line(145,top,145,288,Gray,4,'8 6')];
   },
   guide:[number('A material has a 2 eV gap. Using 1240 eV nm, what is its threshold wavelength?',620,'nm','Divide 1240 by the energy gap.','Wavelength is inversely proportional to photon energy.')],
   transfer(i){
     const n=i+2,g=1+i%3;
     return specimen('An ideal material has a '+g+' eV gap. Consider '+n+' separate possible excitations from the valence edge, each exactly to the conduction edge.',
       number('What minimum total excitation energy is required?',n*g,'eV','Each electron needs the full gap energy.','The excitations are separate.'),
       opts(i,'What accompanies each promoted electron?','A hole in the valence band.|A new atomic nucleus.|A missing conduction state.','The valence electron leaves an unoccupied state.','Conserve the original electrons.'));
   },
   advanced(i){
     const n=300+i,g=i%3+2;
     return specimen('Two ideal direct-gap materials have absorption thresholds of '+n+' nm and '+g*n+' nm. Use photon energy proportional to reciprocal vacuum wavelength.',
       number('Find the first gap divided by the second.',g,'ratio','The shorter threshold wavelength corresponds to higher energy.','Invert the wavelength ratio.'),
       opts(i,'Does a larger gap by itself fix the measured conductivity?','No, mobile carrier density and mobility also matter.|Yes, the gap determines every transport coefficient.|Yes, all materials conduct equally.','Energy structure alone does not supply the full transport data.','Think of mobile charges and their motion.'));
   }
 });
 lesson('62',{
   title:'An empty lattice seat',goal:'Distinguish a paired vacancy from a displaced ion while conserving charge in a model ionic array.',
   lines:['Two ion types alternate across the lattice.','An empty site interrupts the pattern.','Check the spaces between regular sites.','Did a partner leave or move?'],
   prediction:opts(2,'A positive ion leaves its regular site but occupies an interstitial position in the same crystal. Which defect pair results?','A Frenkel pair.|A pair of opposite vacancies.|A complete new unit cell.','The vacancy and interstitial involve the same displaced species.','Check whether an extra ion appears between sites.'),
   reason:opts(0,'In an ideal monovalent MX crystal, why can equal cation and anion vacancies preserve neutrality?','Their charge changes cancel.|Every single missing ion is neutral.|Both missing ions carry the same charge.','One missing positive and one missing negative cancel in the charge ledger.','Compare the charges of the regular occupants.'),
   controls:[['Virtual defect',['Schottky pair','Cation Frenkel pair']],['Number of pairs',[1,2,3]]],
   trials:[probe('Inspect one paired vacancy.',0,0),probe('Switch to one displacement pair.',1,0),probe('Increase displacement pairs to three.',1,2)],
   observe(a,b){
     const k=b+1,vac=a?k:2*k,inter=a?k:0,total=24-vac+inter;
     return result({a,k,vac,inter,total},[['Regular vacancies',vac],['Interstitial ions',inter],['Total ions present',total],['Net charge','0']],
       'The projected reference patch has twelve positive and twelve negative regular sites. In the Schottky model a positive and a negative ion are absent from the patch per pair. In the Frenkel model a cation relocates to a gap. Hollow outlines mark vacancies.','Compare the displaced and missing populations. Preserve neutrality in each ledger.');
   },
   film:[[0,0],[0,1],[1,1],[1,2]],
   paint:({a,k,total},s)=>{
     return [a?'Cation Frenkel pairs':'Schottky pairs',s.intro?'Check the interstitial spaces':total+' ions present',
       many(24,j=>{const x=160+94*(j%6),y=119+64*Math.floor(j/6),positive=((j%6)+Math.floor(j/6))%2===0;
         const missing=j<2*k&&(positive||!a),c=positive?Gold:Cyan;
         return missing?dot(x,y,19,'none',c,3):positive?diamond(x,y,22,Gold):atom(x,y,17,Cyan);})+
       (a?many(k,j=>diamond(160+188*j+47*(s.intro?s.glide:1),119+32*(s.intro?s.glide:1),18,Gold)):'')+scan(203,357,395,s)];
   },
   guide:[number('Starting with 24 ions, how many remain in the model patch with three monovalent Schottky pairs?',18,'ions','Two ions per pair are absent from the patch.','Count both vacancies in a pair.')],
   transfer(i){
     const n=i+2,k=i%4+1;
     return specimen('A monovalent model patch has '+n+' cation Frenkel pairs and '+k+' Schottky pairs. All defects occupy different sites.',
       number('Count regular vacancies.',n+2*k,'vacancies','Each displacement leaves one vacancy. Each Schottky pair contributes two.','Separate vacancies from interstitial sites.'),
       number('Count the interstitial ions.',n,'ions','Only Frenkel pairs contribute interstitials in this model.','Count displaced ions.'));
   },
   advanced(i){
     const n=i+2,m=i%4+1;
     return specimen('A virtual ionic solid has formula MX₂ with formal M²+ and X⁻. A neutral vacancy population is missing '+n+' M ions. A separate set of '+m+' M ions has moved from lattice to interstitial positions.',
       number('How many X ions must be absent for vacancy neutrality?',2*n,'ions','Two monovalent anions compensate each missing divalent cation.','The displacement pairs retain their ions.'),
       number('Find all regular vacancies.',3*n+m,'vacancies','Add cation and anion absences and each displaced cation vacancy.','Count occupied interstitials separately.'));
   }
 });
 const energies=[1.25,1.75,2.25,2.75,3.25];
 lesson('63',{
   title:'An edge in the spectrum',goal:'Constrain an absorption threshold from finite energy samples and distinguish sample thickness from gap energy.',
   lines:['A spectrometer scans a virtual film.','Only selected photon energies are recorded.','A thicker film changes the intensity.','Can those readings locate the threshold exactly?'],
   prediction:opts(1,'A scan first detects absorption at one sampled energy. Must the true edge equal that exact value?','No, the edge may fall between samples.|Yes, measurements always find the exact boundary.|Yes, thickness removes sampling gaps.','Discrete samples usually bound an onset. The exact position requires additional information or a fitted model.','Compare the last dark and first responding settings.'),
   reason:opts(0,'Why compare different thicknesses of the same ideal film?','To isolate path length from the material threshold.|To change the chemical identity.|To erase the energy axis.','The optical path changes the absorbed fraction even at fixed gap.','Control the material while varying thickness.'),
   controls:[['Model edge in eV',[1.5,2,2.5]],['Thickness in μm',[.5,1,2]]],
   trials:[probe('Use a 2 eV edge and 0.5 μm film.',1,0),probe('Double the thickness.',1,1),probe('At fixed thickness shift the edge to 2.5 eV.',2,1)],
   observe(a,b){
     const gap=1.5+.5*a,L=[.5,1,2][b],values=energies.map(E=>1-Math.exp(-2*L*Math.sqrt(Math.max(0,E-gap)))),j=values.findIndex(v=>v>0);
     return result({a,gap,L,values,j},[...values.map((v,i)=>[energies[i]+' eV absorbed',pct(v)]),['Edge from detection alone',energies[j-1]+' ≤ gap < '+energies[j]+' eV']],
       'This synthetic curve has absorption coefficient α = 2√max(0, E − Eg) in inverse μm for energies entered in eV. The absorbed fraction is 1 − exp(−αL), with reflection and noise omitted. The edge itself gives zero in this chosen curve. The bracket uses only yes or no detection.','Read the five sampled energies left to right. Changing thickness can change bar heights without moving the first positive sample.');
   },
   film:[[0,0],[1,0],[1,1],[2,1]],
   paint:({gap,L,values},s)=>[gap+' eV · '+L+' μm',s.intro?'Five tested photon energies':'Absorbed fraction vs eV',
      panel(64,84,672,273)+many(5,j=>{const h=179*values[j];return rect(114+j*125,297-h,65,h,Cyan,5)+
        line(110+j*125,297,182+j*125,297,Gray,3)+txt(146+125*j,337,energies[j],White,28);})+line(99+606*s.glide,109,99+606*s.glide,291,Gold,3,'9 6')],
   guide:[number('At edge 2 eV, what is the first tested energy with positive absorption?',2.25,'eV','The sampled points just below and above are 1.75 and 2.25 eV.','Find the first nonzero row.')],
   transfer(i){
     const n=1000+i,k=i%4+1;
     return specimen('An ideal scanner observes zero absorption through '+n+' meV and a positive reading at '+(n+10*k)+' meV. Absorption starts strictly above the gap. Use only detection flags.',
       number('What is the width of the bracket on the gap?',10*k,'meV','Subtract the bounding sampled energies.','The sampling interval limits precision.'),
       opts(i,'Which endpoint is permitted?','The lower endpoint only.|The upper endpoint only.|Both endpoints.','At the gap the idealized signal remains zero. A positive reading requires strictly higher energy.','Check the equality condition.'));
   },
   advanced(i){
     const k=i%3+2,n=(i+2)*2**k;
     return specimen('An ideal film transmits one half of the incident photons on average at fixed energy. Stack '+k+' identical layers with no reflection. Send '+n+' photons.',
       number('How many photons should pass through every layer on average?',i+2,'photons','Each layer transmits half of the remaining beam.','Multiply transmission fractions.'),
       number('How many photons should be absorbed across the whole stack?',n-i-2,'photons','Subtract transmitted count from incident count.','No reflection or other losses occur.'));
   }
 });
 lesson('64',{
   title:'Why did conductivity change?',goal:'Use conductivity with an independent carrier-density estimate to distinguish density and mobility changes.',
   lines:['Two samples conduct equally well.','One may have more mobile carriers.','Another may let carriers drift faster.','Which second measurement separates these explanations?'],
   prediction:opts(1,'If a material’s conductivity doubles in a single-carrier model, must its mobile carrier density have doubled?','No, mobility could have doubled instead.|Yes, mobility never changes.|Yes, conductivity measures density directly.','The electrical signal depends on a product of density and mobility.','Identify both factors.'),
   reason:opts(1,'Why add an independent density estimate?','It allows mobility to be inferred from conductivity.|It guarantees every real material has one carrier type.|It changes the carrier charge.','Holding charge fixed leaves two unknown factors. A second independent quantity can separate them.','Count unknowns and measurements.'),
   controls:[['Material',['Specimen A','Specimen B','Specimen C']],['Readout',['Conductivity only','Include density estimate']]],
   trials:[probe('Test A with conductivity only.',0,0),probe('Compare B using the same readout.',1,0),probe('Add the density estimate for B.',1,1),probe('Return to A with both readings.',0,1)],
   observe(a,b){
     const n=[2,1,2][a],mu=[.05,.1,.025][a],sigma=160*n*mu;
     return result({a,b,n,mu,sigma},[['Reference conductivity','8 S/m'],['Measured conductivity',sigma+' S/m'],['Carrier density',b?n+' × 10²¹ m⁻³':'Unmeasured'],['Inferred mobility',b?mu+' m²/(V s)':'Undetermined']],
       'Use one carrier type and σ = n|q|μ. Assume |q| = 1.6 × 10⁻¹⁹ C. The reference has density 10²¹ m⁻³ and mobility 0.05 m²/(V s). The optional ideal density estimate comes from an independent Hall measurement. Real mixed-carrier materials may violate this simple inference.','Compare A with B, then C with the reference. Equal conductivity alone need not imply identical microscopic properties.');
   },
   film:[[0,0],[1,0],[0,1],[2,1]],
   paint:({a,b,n,mu,sigma},s)=>['Specimen '+'ABC'[a]+(b?' · two readings':' · one reading'),s.intro?'Compare the carrier models':'Conductivity '+sigma+' S/m',
     panel(76,102,648,233)+txt(185,178,'Signal',Cyan,32)+rect(293,150,sigma*22,32,Cyan)+txt(182,274,'Density',Gold,32)+
     (b?rect(293,247,176*n,32,Gold):txt(461,275,'?',White,36))+scan(294,307,351,s)],
   guide:[number('For specimen A at 16 S/m with density 2 × 10²¹ m⁻³, infer mobility using the lab charge.',.05,'m²/(V s)','Divide 16 by the product 2 × 10²¹ × 1.6 × 10⁻¹⁹.','Keep density and charge in SI units.')],
   transfer(i){
     const n=i+2,k=i%4+1,r=i%3+2;
     return specimen('A reference has conductivity '+n+' S/m. A sample has '+n*k*r+' S/m and an independently measured carrier density '+k+' times the reference density. Charge magnitude is fixed and one carrier type dominates.',
       number('Find the conductivity ratio, sample to reference.',k*r,'ratio','Divide sample conductivity by the reference value.','Compare identical units.'),
       number('What is the mobility ratio, sample to reference?',r,'ratio','Divide the measured conductivity ratio by the independently determined density ratio.','Use the product of density and mobility at fixed charge.'));
   },
   advanced(i){
     const n=i+2,k=i%4+2;
     return specimen('In a single-carrier sample the density ratio to a reference is bounded between '+k+' and '+(k+1)+'. Its conductivity ratio is exactly '+n*k*(k+1)+'. The same carrier charge applies. Find the possible mobility ratio interval.',
       number('Find the lowest compatible mobility ratio.',n*k,'ratio','For a fixed product, the largest density yields the smallest mobility.','Divide by the upper density bound.'),
       number('Find the highest compatible mobility ratio.',n*(k+1),'ratio','Use the smallest density in the denominator.','Keep the conductivity ratio fixed.'));
   }
 });
})(typeof window==='undefined'?globalThis:window);
