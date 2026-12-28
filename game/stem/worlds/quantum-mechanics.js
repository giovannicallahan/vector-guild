/* Quantum Mechanics • Observatory instruments. Each mission is a deterministic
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
 const Cyan='#62f0ff',Gold='#ffc575',White='#eef9ff',Gray='#91acc9',Rose='#ffa095';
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
   const id='quanta'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="650" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#30376b"/><stop offset=".62" stop-color="#0d1f36"/><stop offset="1" stop-color="#050914"/></radialGradient>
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
   const id='U02-P06-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Quantum Mechanics',experiment,draw,
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i))};
 }

 function arrow(x,y,u,v,col=Cyan,width=5){
   const length=Math.hypot(u-x,v-y);
   if(length<1)return dot(x,y,4,col);
   const a=(u-x)/length,b=(v-y)/length,h=Math.min(14,.38*length);
   return line(x,y,u-a*h*.6,v-b*h*.6,col,width)+poly([[u,v],[u-h*a+.55*h*b,v-h*b-.55*h*a],[u-h*a-.55*h*b,v-h*b+.55*h*a]],col);
 }


 const pi=Math.PI,tau=2*pi,sq=x=>x*x,snap=x=>Math.abs(x)<1e-12?0:x;
 const pct=x=>fix(100*x)+'%';
 const dial=(x,y,r,theta,f=1,col=Gold)=>{
   const p=t=>[x+r*t*Math.cos(theta),y-r*t*Math.sin(theta)];
   return dot(x,y,r,'#0c1732',Gray,3)+many(12,j=>line(x+.89*r*Math.cos(j*pi/6),y+.89*r*Math.sin(j*pi/6),x+r*Math.cos(j*pi/6),y+r*Math.sin(j*pi/6),Gray,3))+
     line(x-r-10,y,x+r+10,y,'#657795',2)+line(x,y-r-10,x,y+r+10,'#657795',2)+arrow(x,y,...p(f),col,6)+dot(x,y,6,White);
 };
 function pulse(x,y,u,v,s,col=Cyan,w=5){
   const g=.04+.92*s.glide;
   return line(x,y,u,v,col+'3e',w+8)+line(x,y,u,v,col,w)+beacon(x+(u-x)*g,y+(v-y)*g,col);
 }
 function bars(x,y,w,l,r,n='A',m='B'){
   return txt(x-31,y+10,n,Cyan,31)+txt(x-31,y+77,m,Gold,31)+
     rect(x,y-16,w,32,'#0e1729',6,Gray)+rect(x,y+51,w,32,'#0e1729',6,Gray)+
     rect(x,y-16,w*l,32,Cyan,6)+rect(x,y+51,w*r,32,Gold,6)+
     txt(x+w+76,y+10,pct(l),Cyan,28)+txt(x+w+76,y+77,pct(r),Gold,28);
 }
 const probeBody=(x,y,w,h,c)=>rect(x,y,w,h,'@metal',12,Gray,3)+rect(x+9,y+9,w-18,h-18,'#0b1931',7,c,2);
 const detector=(x,y,name,c)=>probeBody(x-42,y-34,84,68,c)+txt(x,y+11,name,c,32);
 const wave=(x,y,u,v,f,phase=0,c=Cyan,cycles=5,amp=8)=>{
   const r=Math.hypot(u-x,v-y);
   return curve(seq(100,j=>{const z=j/99,d=amp*Math.sin(phase+tau*(z*cycles-f));return [x+z*(u-x)-(v-y)*d/r,y+z*(v-y)+(u-x)*d/r];}),c,4);
 };

 const decimal=(ask,value,unit,why,clue)=>number(ask+' Round to 0.01 if needed.',value,unit,why,clue,.00501);
 function drawClicks(n,p,seed=71){
   let state=seed;
   return seq(n,()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296<p?1:0;});
 }
 const countA=bits=>bits.reduce((a,b)=>a+b,0);
 const phase=x=>['0','π/4','π/2','3π/4','π','5π/4','3π/2','7π/4','2π'][x];

 // 01 • Quanta
 function tube(E,n,free,s){
   const lanes=n<=12?1:n<=24?2:3,cols=E<2.2?Gold:Cyan;
   return panel(55,91,691,254)+probeBody(81,163,103,114,cols)+dot(160,220,15,cols,White)+
     many(lanes,j=>wave(187,220+(j-(lanes-1)/2)*37,391,220+(j-(lanes-1)/2)*37,s.f,j,cols,2*E,11))+
     rect(394,120,31,197,'@metal',5,White,3)+many(5,j=>dot(411,144+j*37,6,Gold))+
     rect(657,125,25,189,'@metal',6,Gray,3)+
     (free?many(lanes,j=>{const t=(s.glide+j/lanes)%1;
       return dot(436+205*t,221+(j-(lanes-1)/2)*53,10,Cyan,White,2);}):line(454,220,620,220,Gray,3,'9 8'));
 }
 lesson('11',{
   title:'One photon at a time',goal:'Separate photon energy from arrival rate when predicting photoelectric emission.',
   lines:['Light strikes a clean metal surface.','Each photon carries a particular energy.','A collector waits for escaping electrons.','What changes when more photons arrive?'],
   prediction:opts(2,'In a weak single-photon exposure, what if every photon is below the metal’s work function and we double their number?','Still no photoemission.|Electrons leave with twice the energy.|The work function halves.','A single absorbed photon must supply the escape energy in this regime.','Compare the energy of one photon with the threshold.'),
   reason:opts(1,'Above threshold, which quantity determines the maximum kinetic energy at fixed work function?','Energy per photon.|Exposure duration alone.|Detector area alone.','Only the excess photon energy is available for kinetic energy.','Separate photon energy from photon count.'),
   controls:[['Photon energy in eV',[1.8,2.4,3,3.6]],['Photons per exposure',[12,24,48]]],
   trials:[probe('Send 12 photons at 1.8 eV.',0,0),probe('Increase to 48 at the same energy.',0,2),probe('Keep 48 and raise each to 3 eV.',2,2)],
   observe(a,b){
     const E=[1.8,2.4,3,3.6][a],n=12*2**b,K=E>2.1?E-2.1:null,count=K===null?0:n/2;
     return result({E,n,K,count},[['Work function','2.1 eV'],['Incident photons',n],['Maximum kinetic energy',K===null?'No emission':fix(K)+' eV'],['Expected collector count',count]],
       'Use a weak monochromatic beam. Each photon has energy E = hf. Above threshold the fastest electron carries E minus the work function. The teaching model assigns one detected electron with probability 0.5 per above-threshold photon. Multiphoton absorption and background are absent.','Change photon number alone, then energy alone. Separate the maximum energy from the expected count.');
   },
   film:[[0,0],[1,0],[2,1],[2,2]],
   paint:({E,n,K},s)=>[n+' photons · '+E+' eV each',s.intro?'Source · metal · collector':K===null?'No emission':'Maximum '+fix(K)+' eV',tube(E,n,K!==null,s)],
   guide:[number('At 3 eV per photon, how much kinetic energy can the fastest emitted electron have?',.9,'eV','Subtract the 2.1 eV escape cost.','Use the energy of one photon.')],
   transfer(i){
     const n=i+5,W=2+i%3,K=i%7+1;
     return specimen('Each of '+2*n+' photons carries '+(K+W)+' eV. The surface work function is '+W+' eV. Each above-threshold photon has a one-half chance of a detected electron.',
       number('Find the maximum kinetic energy.',K,'eV','Energy left after escape sets the maximum.','Subtract the work function once.'),
       number('How many detections are expected?',n,'electrons','Multiply incident count by the detection probability.','An expectation describes many repeated exposures.'));
   },
   advanced(i){
     const x=i+2,W=2+i%3,K=i%4+1;
     return specimen('Two weak exposures use the same metal. The first sends '+2*x+' photons at '+(K+W)+' eV each. A stopping potential of '+K+' V just blocks even the fastest electrons. The second uses the same total energy but twice the photon energy.',
       number('Infer the work function.',W,'eV','One electron stopped by a volt loses one electronvolt. Subtract that maximum kinetic energy from the first photon energy.','Convert stopping voltage into energy per electron.'),
       number('What maximum kinetic energy can the second exposure produce?',2*K+W,'eV','The photon energy doubles, but the escape cost stays fixed.','Apply the threshold separately to the new photon energy.'));
   }
 });
 lesson('12',{
   title:'Lines from a ladder',goal:'Infer the energy of an emitted photon from the difference between two discrete atomic levels.',
   lines:['An atom begins on an upper level.','A lower level becomes available.','A photon leaves during the transition.','Where will its spectral line appear?'],
   prediction:opts(1,'Which allowed downward transition gives a shorter wavelength in vacuum?','The one with the larger energy gap.|The one with the higher final energy regardless of start.|Every transition has the same wavelength.','Photon energy is the level difference. Vacuum wavelength is inversely proportional to it.','Compare the gaps before comparing wavelengths.'),
   reason:opts(0,'Would adding the same constant to every level shift the emitted lines?','No, the differences stay fixed.|Yes, all wavelengths increase.|Yes, transitions become continuous.','The arbitrary reference energy cancels.','Subtract the two shifted levels.'),
   controls:[['Upper level in eV',[2,3,4]],['Lower level in eV',[0,1]]],
   trials:[probe('Drop from 2 to 0 eV.',0,0),probe('Try 3 to 1 eV.',1,1),probe('Move up to 4 eV and keep the lower level.',2,1)],
   observe(a,b){
     const u=2+a,l=b,gap=u-l,wavelength=1240/gap;
     return result({u,l,gap,wavelength},[['Energy released',gap+' eV'],['Vacuum wavelength',fix(wavelength)+' nm'],['Process','Emission']],
       'The example levels are hypothetical and all selected transitions are allowed. Use E = Eupper − Elower = hc/λ with hc ≈ 1240 eV nm. The single line marks a wavelength, with no claim to show its visible color. Ignore recoil and broadening.','Look for two different transitions that land on the same wavelength. The detector spans 300 to 1300 nm.');
   },
   film:[[0,0],[1,0],[1,1],[2,1]],
   paint:({u,l,gap,wavelength},s)=>{
     const y=i=>322-51*i,x=420+(wavelength-300)*.29;
     return [u+' → '+l+' eV',s.intro?'Vacuum spectrum':fix(wavelength)+' nm',
       panel(43,84,292,282)+many(5,i=>line(119,y(i),300,y(i),i===u?Gold:i===l?Cyan:Gray,4)+txt(81,y(i)+10,i,White,28))+
       arrow(229,y(u),229,y(l),White,5)+beacon(229,y(u)+(y(l)-y(u))*s.glide,Gold)+
       panel(376,85,368,280)+wave(421,147,707,147,s.f,0,Cyan,2*gap,22)+rect(412,203,306,97,'#050e1e',5,Gray)+
       line(x,208,x,294,Gold,6)+txt(431,340,'300',Gray,29)+txt(682,340,'1300',Gray,29)];
   },
   guide:[number('What wavelength follows a drop from 4 eV to 0 eV? Use hc ≈ 1240 eV nm.',310,'nm','Divide 1240 eV nm by the four-electronvolt gap.','The level difference is the photon energy.')],
   transfer(i){
     const l=i+1,g=2+i%4;
     return specimen('An allowed transition goes from '+(l+g)+' eV down to '+l+' eV. Use hc ≈ 1240 eV nm.',
       decimal('Find the vacuum wavelength.',1240/g,'nm','Divide hc by the level difference.','Use the energy released.'),
       opts(i,'What reverses this transition between the same levels?','Absorption of a matching photon.|Emission of another identical photon.|Absorption of any lower photon energy.','The upward jump needs the same energy.','Apply conservation to the reverse transition.'));
   },
   advanced(i){
     const n=i+3,g=1+i%4;
     return specimen('A cascade releases a '+n+' eV photon followed by a '+g+' eV photon. A direct transition between the same initial and final levels is also allowed. Ignore recoil.',
       number('Find the photon energy for the direct transition.',n+g,'eV','The two drops add to the total gap.','Track energy across both transitions.'),
       opts(i,'How does the direct wavelength compare with each cascade line?','Shorter than either.|Longer than both.|It is their arithmetic mean.','The highest photon energy has the shortest wavelength.','Add energies before converting to wavelength.'));
   }
 });
 lesson('13',{
   title:'A grating for particles',goal:'Relate momentum to wavelength and the position of a matter-wave diffraction maximum.',
   lines:['A particle beam meets a grating.','Repeated arrivals build a diffraction pattern.','Change momentum while keeping the spacing.','Where will the first maximum move?'],
   prediction:opts(1,'A particle beam doubles its momentum at fixed grating spacing. Where does the first-order maximum move?','Closer to the center.|Farther from the center.|It stays fixed.','The wavelength halves, so the sine of the diffraction angle halves.','Use the inverse dependence on momentum.'),
   reason:opts(2,'Why use many detections to see the pattern?','Each event is localized, while the distribution emerges across repeats.|Each particle marks the whole screen.|Only overlapping particles can diffract.','The diffraction law describes probable arrival positions.','Distinguish one detection from many.'),
   controls:[['Momentum in h/nm',[1,2,3,4]],['Grating period in nm',[2,3,4]]],
   trials:[probe('Use momentum 1 with a 2 nm grating.',0,0),probe('Double momentum alone.',1,0),probe('Double grating period as well.',1,2)],
   observe(a,b){
     const p=a+1,d=b+2,L=1/p,theta=Math.asin(L/d);
     return result({p,d,L,theta},[['Matter wavelength',fix(L)+' nm'],['First-order sine',fix(L/d)],['Angle from normal',fix(theta*180/pi)+'°']],
       'A momentum of one h/nm means Planck’s constant divided by a nanometre. Use λ = h/p. At normal incidence, the first grating maxima satisfy d sin θ = λ. The illustration locates the central and two first-order directions. It omits higher orders and intensities.','Change momentum, then vary the spacing independently. Compare the sines rather than assuming angles scale linearly.');
   },
   film:[[0,0],[1,1],[2,1],[3,1]],
   paint:({p,d,theta},s)=>{
     const dy=409*Math.tan(theta)*.55;
     return ['Grating '+d+' nm · p = '+p+' h/nm',s.intro?'First orders · compressed view':fix(theta*180/pi)+'° from normal',
       wave(58,221,258,221,s.f,0,Gold,2*p,18)+many(6,j=>rect(253,213+(j-2.5)*(24+3*d),16,16,'@metal',3,White))+
       rect(652,75,31,304,'@metal',8,Cyan)+many(3,j=>{const y=221+(j-1)*dy;return line(270,221,659,y,j===1?Gray:Cyan,3,'10 7')+
         many(6,k=>dot(688+(k%3)*16,y+8*Math.sin(2*k+j+s.f*5),5,j===1?White:Gold));})];
   },
   guide:[number('For momentum 2 h/nm, what is the matter wavelength?',.5,'nm','Planck’s constant cancels, leaving half a nanometre.','Invert the momentum expressed in h/nm.')],
   transfer(i){
     const p=i+2,k=i%4+2;
     return specimen('A beam’s initial momentum is '+p+' h/nm. It increases by a factor of '+k+' at the same grating.',
       number('Find the final momentum.',p*k,'h/nm','Multiply the original momentum by the factor.','Track the beam setting.'),
       number('By what factor is the initial wavelength larger than the final one?',k,'times','Wavelength is inversely proportional to momentum.','Take the initial-to-final wavelength ratio.'));
   },
   advanced(i){
     const d=2+i*.002,k=i%3+2;
     return specimen('The first-order maximum has sine 1/'+k+' at a grating with period '+fix(d)+' nm. Change only the momentum to halve that sine.',
       decimal('What was the original wavelength?',d/k,'nm','Multiply the period by the sine.','Use the first-order condition.'),
       decimal('What final momentum is required in h/nm?',2*k/d,'h/nm','The final wavelength is half the original. Divide h by that new wavelength.','Find the final wavelength before inverting.'));
   }
 });
 lesson('14',{
   title:'Equal doses, different readings',goal:'Use matched exposures to discriminate between a photon threshold and a total-energy-only response.',
   lines:['Two beams deliver equal total energy.','Their photons carry different individual energies.','A counter logs each exposure separately.','Which model survives that comparison?'],
   prediction:opts(2,'What would challenge a deterministic detector model using only total incident energy?','Different mean responses at equal total energy under controlled conditions.|Two readings from different unknown doses.|One reading without a control.','The proposed model assigns the same response to both matched inputs.','Change the distribution of energy while holding the sum fixed.'),
   reason:opts(1,'Why compare mean counts across repeated exposures?','Individual counts may fluctuate even at fixed settings.|A single event fixes the exact probability.|A detector always counts every photon.','Repeatability helps separate a systematic difference from sampling variation.','Distinguish a mean response from one outcome.'),
   controls:[['Energy per photon in eV',[1.5,2,3,4]],['Total dose in eV',[24,48,96]]],
   trials:[probe('Send 24 eV in 1.5 eV photons.',0,0),probe('Match 24 eV with 3 eV photons.',2,0),probe('Double the total at 3 eV per photon.',2,1)],
   observe(a,b){
     const E=[1.5,2,3,4][a],dose=24*2**b,n=dose/E,counts=[[0,0,4,3],[0,0,8,6],[0,0,16,12]][b][a],bulk=dose/6;
     return result({E,dose,n,counts,bulk},[['Photon count',n],['Idealized measured mean',counts+' electrons'],['Dose-only prediction',bulk+' electrons'],['Photon prediction',E>2.5?n/2:0]],
       'These exact synthetic means compare two specified models. One predicts dose divided by 6 eV per electron. The other uses a 2.5 eV work function and detects half the above-threshold photons on average. Assume weak light and identical detector settings.','Compare two doses with equal total energy first. Agreement at one setting alone cannot validate a model.');
   },
   film:[[0,0],[2,0],[3,1],[1,1]],
   paint:({E,dose,n,counts},s)=>[dose+' eV · '+n+' photons',s.intro?'Compare equal total energies':'Mean '+counts+' electrons',
      tube(E,n,counts>0,s)+txt(244,139,E+' eV',White,28)],
   guide:[number('At a 24 eV total, how many more electrons on average does the 3 eV beam produce than the 1.5 eV beam?',4,'electrons','The means are four and zero at the same dose.','Subtract the matched measurements.')],
   transfer(i){
     const n=i+2,a=i%3+2;
     return specimen('Two beams deliver '+6*n*a+' eV each using either 1.5 eV or 3 eV photons. The work function is 2 eV. At weak light, each above-threshold photon has detection probability 1/'+a+'.',
       number('Find the expected count for the 3 eV beam.',2*n,'electrons','Divide dose by photon energy, then apply the yield.','Use the count of above-threshold photons.'),
       opts(i,'What does this model predict for the other beam?','No electrons.|An equal count.|Double the count.','No single photon in the lower-energy beam can overcome the threshold.','Compare photon energy with the work function.'));
   },
   advanced(i){
     const n=i+2,w=i%4+2;
     return specimen('Under weak light, photons at '+(w+1)+' eV give a stopping voltage of 1 V. Photons at '+(w+3)+' eV give 3 V. At the second energy '+4*n+' incident photons yield a mean '+n+' counts. Assume one-photon escape.',
       number('What common work function fits both stopping observations?',w,'eV','Subtract the fastest electron energy in eV from each photon energy.','A stopping volt corresponds to one eV per electron.'),
       opts(i,'Does the count alone determine this threshold?','No, the count also depends on yield.|Yes, each count measures the work function.|Yes, the incident number fixes the threshold.','The counted fraction measures detection efficiency above threshold.','Distinguish a voltage measurement from yield.'));
   }
 });

 // 02 • Amplitudes. A balanced, lossless two-port convention assigns
 // (1 + exp(iφ))/2 to A and (1 − exp(iφ))/2 to B.
 const phaseSteps=seq(9,phase);
 const bright=t=>snap((1+Math.cos(t))/2);
 lesson('21',{
   title:'An arrow in the complex plane',goal:'Separate amplitude magnitude, phase and the probability tied to one detector channel.',
   lines:['This arrow represents a detection amplitude.','Its direction records a phase.','Its length sets the magnitude.','Which property affects this single probability?'],
   prediction:opts(1,'Rotate one isolated detector amplitude by a quarter turn without changing its length. What happens to its probability?','The probability is unchanged.|The probability becomes negative.|The probability always doubles.','For one specified amplitude the squared magnitude depends on its length.','Think about what rotation preserves.'),
   reason:opts(0,'What makes relative phase important when another coherent alternative is added?','It changes the length of the vector sum.|Only the arrow colors change.|Probabilities cease to be real.','Add complex amplitudes before taking the squared length.','Compare aligned and opposing arrows.'),
   controls:[['Magnitude',[.25,.5,.75,1]],['Phase in radians',['0','π/2','π','3π/2']]],
   trials:[probe('Set magnitude 0.5 and phase zero.',1,0),probe('Rotate by a quarter turn.',1,1),probe('Double the magnitude without changing phase.',3,1)],
   observe(a,b){
     const r=(a+1)/4,t=b*pi/2,x=snap(r*Math.cos(t)),y=snap(r*Math.sin(t)),p=x*x+y*y;
     return result({r,t,x,y,p,b},[['Real part',fix(x)],['Imaginary part',fix(y)],['Probability',pct(p)],['All other outcomes',pct(1-p)]],
       'An amplitude x + iy is drawn on a plane, real to the right and imaginary upward. Its modulus squared is x² + y². These controls specify a final detector amplitude, with the remaining probability assigned to other outcomes.','Turn the arrow through several quadrants. Compare the individual components with their squared sum.');
   },
   film:[[2,0],[2,1],[1,2],[3,3]],
   paint:({r,t,p,b},s)=>['Magnitude '+r+' · phase '+phase(2*b),s.intro?'Real →   imaginary ↑':'Probability '+pct(p),
     dial(220,221,119,t,r*(s.intro?.3+.7*s.glide:1))+panel(417,106,290,228)+
     rect(473,155,185,123,'#0a1833',2,Gray)+rect(473,155+123*(1-p),185,123*p,Cyan,2)+txt(565,319,'Length²',White,30)],
   guide:[number('An amplitude is 0.5i. What probability in percent does it predict?',25,'%','The squared magnitude is 0.25. Convert to percent.','Imaginary components contribute positively to the squared magnitude.')],
   transfer(i){
     const n=i+3,f=2+i%4;
     return specimen('A final amplitude is the imaginary number '+n+'i/'+n*f+'. Other output channels complete the normalized state.',
       decimal('What probability does this channel have in percent?',100/(f*f),'%','Square the magnitude and convert to percent.','Cancel any common coefficient first.'),
       opts(i,'What if the imaginary sign flips in this channel alone and we measure in this same basis?','Its probability stays fixed.|Its probability changes sign.|It becomes certain.','The magnitude is unchanged. Other measurement bases can reveal relative phase.','Use the original detector basis.'));
   },
   advanced(i){
     const n=i+2,f=i%3+2;
     return specimen('A detector amplitude has real part '+3*n+'/'+5*n*f+' and imaginary part '+4*n+'/'+5*n*f+'. A second detector accounts for all remaining probability.',
       decimal('Find the first probability as a percent.',100/(f*f),'%','Square both components before adding.','The component lengths form a scaled three-four-five triangle.'),
       decimal('Find the second probability as a percent.',100-100/(f*f),'%','Exhaustive outcomes have total probability one.','Use the complement.'));
   }
 });
 function splitter(x,y){
   return poly([[x,y-28],[x+28,y],[x,y+28],[x-28,y]],'#31527b',White,3)+line(x-18,y+15,x+18,y-15,White,5);
 }
 function interferometer(t,tag,s){
   const f=s.f,mirror=(x,y)=>line(x-22,y+22,x+22,y-22,Gray,13)+line(x-22,y+21,x+22,y-23,White,4);
   return detector(95,309,'S',White)+pulse(139,309,208,309,s,White,3)+
     wave(209,309,209,198,f,0,Cyan,2)+wave(209,198,503,198,f,0,Cyan,6)+
     wave(209,309,356,309,f,0,Gold,3)+wave(356,309,503,309,f,t,Gold,3)+wave(503,309,503,198,f,t,Gold,2)+
     mirror(209,198)+mirror(503,309)+splitter(209,309)+splitter(503,198)+
     line(531,198,639,198,Cyan,4)+line(503,171,503,137,Gold,4)+
     detector(683,198,'A',Cyan)+detector(503,104,'B',Gold)+
     (tag?rect(338,176,36,44,'#102742',2,Cyan)+diamond(356,198,11,Cyan):'')+
     dot(356,309,23,'#0c1832',Gold)+arrow(356,309,356+18*Math.cos(t),309-18*Math.sin(t),Gold,4);
 }
 lesson('22',{
   title:'Meet at the second splitter',goal:'Use relative phase and path distinguishability to predict the two outputs of an interferometer.',
   lines:['A splitter opens two possible paths.','A phase plate delays one contribution.','Both paths meet a second splitter.','Which detector will receive more clicks?'],
   prediction:opts(2,'Two equal contributions to one detector differ by half a turn. What happens if their paths are coherent and indistinguishable?','They cancel at that detector.|They must add as probabilities.|They double every detector count.','Opposing complex vectors sum to zero. Probability appears at the other port.','Place the arrows tip to tail.'),
   reason:opts(2,'What removes the cross term when paths have perfectly distinguishable tags?','The tags are orthogonal, so the alternatives do not interfere in the port totals.|A person must watch every event.|One detector must be broken.','The outputs include mutually orthogonal tag states even when no tag is read.','Ask whether both alternatives end in the same total state.'),
   controls:[['Relative phase in radians',phaseSteps],['Path information',['Indistinguishable','Orthogonal tags']]],
   trials:[probe('Use phase zero with no tags.',0,0),probe('Turn by π.',4,0),probe('Attach orthogonal tags at π.',4,1)],
   observe(a,b){
     const t=a*pi/4,A=b?.5:bright(t);
     return result({a,b,t,A},[['Phase',phase(a)+' rad'],['A probability',pct(A)],['B probability',pct(1-A)],['Total','100%']],
       'Two balanced splitters send one photon to one of two ideal detectors. With indistinguishable paths the amplitude at A is (1 + exp(iφ))/2, so PA = (1 + cos φ)/2. B gets the complement. Perfect path tags remove the cosine term when only ports are counted. Rays represent alternatives, not separate photons.','Sweep phase before and after tagging the paths. The gold dial marks the phase on the lower arm.');
   },
   film:[[0,0],[1,0],[2,0],[3,0]],
   paint:({a,b,t,A},s)=>['Phase '+phase(a)+(b?' · tagged':' · coherent'),s.intro?'Two paths · two ports':'A '+pct(A)+'    B '+pct(1-A),interferometer(t,b,s)],
   guide:[number('In the untagged setup the phase is π/2. What percentage reaches A?',50,'%','The cosine is zero, giving equal output probabilities.','Insert the phase in the port formula.')],
   transfer(i){
     const c=[1,0,-1,-.5,.5][i%5],n=(i+2)*4;
     return specimen('A balanced coherent interferometer has cos φ = '+fix(c)+' and sends '+n+' single photons. The chosen output follows PA = (1 + cos φ)/2.',
       number('What mean A count is predicted?',n*(1+c)/2,'clicks','Multiply the normalized port probability by the number sent.','Compute probability first.'),
       number('How many A counts would be expected with perfectly distinguishing tags?',n/2,'clicks','Balanced alternatives then contribute incoherently.','Remove only the interference term.'));
   },
   advanced(i){
     const k=1+i%4,n=i+3;
     return specimen('For an ideal coherent interferometer, A registered '+n*k+' of '+5*n+' arrivals. Use PA = (1 + cos φ)/2 and fit probability by observed fraction.',
       decimal('What is the fitted magnitude of cos φ?',Math.abs(2*k/5-1),'magnitude','Twice the observed fraction minus one estimates the cosine. Take its absolute value.','Invert the normalized expression.'),
       opts(i,'Does this establish a unique phase in one full turn?','No, opposite phase angles share a cosine and counts fluctuate.|Yes, the fraction fixes a unique signed angle.|Yes, a count is an exact probability.','A cosine alone has a reflection ambiguity. The empirical fraction also has statistical uncertainty.','Compare φ with one turn minus φ.'));
   }
 });
 lesson('23',{
   title:'Before the probabilities add up',goal:'Normalize complex weights in orthogonal detector channels before applying the Born rule.',
   lines:['Two channels carry different amplitude weights.','Some components have an imaginary part.','Both channels share one normalization.','How often should each detector fire?'],
   prediction:opts(0,'Raw weights of two orthogonal outcomes are 1 and 2i. Which gets the larger probability?','The second.|The first because it is real.|Both are equal.','Squared magnitudes are one and four, even though the second weight is imaginary.','Square lengths, not complex numbers directly.'),
   reason:opts(1,'What quantity must equal one after normalization?','The sum of squared magnitudes.|The sum of raw components.|The difference between magnitudes.','The two detector outcomes are mutually exclusive and exhaustive.','Check total probability.'),
   controls:[['First raw weight',[1,2,3,4]],['Second raw weight',['1','2i','−3']]],
   trials:[probe('Use weights 1 and 1.',0,0),probe('Keep 1 and change the second to 2i.',0,1),probe('Compare 2 with 2i.',1,1)],
   observe(a,b){
     const x=a+1,y=b+1,total=x*x+y*y,p=x*x/total;
     return result({x,y,b,total,p},[['Raw squared norm',total],['Divide amplitudes by',fix(Math.sqrt(total))],['A probability',pct(p)],['B probability',pct(1-p)]],
       'The weights belong to distinct orthogonal outputs. Divide each by the square root of the total squared norm. For weights u and v, PA = |u|²/(|u|² + |v|²). Do not add these separate outcomes as if they were two paths to one detector.','Follow each amplitude’s length through normalization. Compare a real and imaginary weight of equal magnitude.');
   },
   film:[[0,0],[0,1],[1,1],[2,2]],
   paint:({x,y,b,total,p},s)=>{
     const f=s.intro?.25+.75*s.glide:1;
     return ['Weights '+x+' and '+['1','2i','−3'][b],s.intro?'Separate detector channels':'A '+pct(p)+'    B '+pct(1-p),
       dial(205,222,118,0,f*x/Math.sqrt(total),Cyan)+dial(587,222,118,b*pi/2,f*y/Math.sqrt(total),Gold)+txt(205,367,'A',Cyan,29)+txt(587,367,'B',Gold,29)];
   },
   guide:[number('For weights 1 and 2i, what is A’s probability in percent?',20,'%','One out of five total squared-weight units belongs to A.','The imaginary channel has squared length four.')],
   transfer(i){
     const n=i+1,m=i%4+2;
     return specimen('Orthogonal channels A and B have raw weights '+n+' and −'+n*m+'i. A total of '+n*(1+m*m)+' systems is prepared independently.',
       number('Find the raw squared norm.',n*n*(1+m*m),'squared units','Add both squared magnitudes.','The negative imaginary sign does not make its squared length negative.'),
       number('What is the expected number at A?',n,'counts','Multiply the number prepared by the normalized weight of A.','Divide the squared A weight by the raw squared norm.'));
   },
   advanced(i){
     const n=i+2,k=i%3+2;
     return specimen('Two orthogonal outcomes have probability odds A to B of '+k*k+' to one. The magnitude of the raw B amplitude is '+n+'.',
       number('Find the magnitude of the raw A amplitude.',k*n,'amplitude units','The amplitude magnitude ratio is the square root of the probability ratio.','The common normalization cancels.'),
       opts(i,'Can these odds determine the relative phase?','No, this basis measures only squared lengths.|Yes, the ratio determines both components.|Yes, real probabilities force real amplitudes.','Different relative phases can give the same probabilities in this basis.','What information is lost on taking a modulus?'));
   }
 });
 lesson('24',{
   title:'Sweep the interferometer',goal:'Normalize two coherent outputs and compare their phase-dependent predictions with simulated observed frequencies.',
   lines:['Turn the phase dial in steps.','Record one detector for each photon.','Compare the points with the prediction.','Would more trials remove every discrepancy?'],
   prediction:opts(2,'For a fixed phase with both ports possible, must doubling the number of photons halve the observed frequency error?','No, the error varies across samples.|Yes, exactly every time.|Yes, phase makes counts deterministic.','Independent samples fluctuate. Typical frequency spread falls like the inverse square root of the sample size.','Distinguish a particular run from a spread across runs.'),
   reason:opts(1,'Why record both detector counts?','Their sum provides the exposure and checks normalization.|Both counts should equal the number sent.|The larger count alone fixes both amplitudes.','Every ideal trial ends at one of the two ports.','Account for all photons, even at the dim port.'),
   controls:[['Phase in radians',phaseSteps],['Photons per phase',[16,64,256]]],
   trials:[probe('Try π/2 with 16 photons.',2,0),probe('Keep that phase and use 256 photons.',2,2),probe('Rotate to π at the same exposure.',4,2)],
   observe(a,b){
     const n=16*4**b,points=seq(9,j=>{
       const t=j*pi/4,prob=bright(t),count=countA(drawClicks(n,prob,131+337*j));
       return {prob,count,rate:count/n};
     });
     const {prob,count,rate}=points[a];
     return result({a,n,points,prob,count,rate},[['Predicted A share',pct(prob)],['A clicks',count],['B clicks',n-count],['Measured A share',pct(rate)],['Difference from model',fix(100*(rate-prob))+' percentage points']],
       'Ideal amplitudes at A and B are (1 ± exp(iφ))/2. Squared lengths add to one. The smooth line shows the probability at A. Diamonds are simulated relative frequencies from a fixed pseudorandom record per phase. Larger exposures include the earlier draws.','Read A percent vertically against phase in degrees. Compare the selected point to the line. The mark at half a turn should always give zero A counts.');
   },
   film:[[0,0],[2,0],[3,1],[6,2]],
   paint:({a,n,points,count},s)=>{
     const p=grid(360,100),x=360*s.glide;
     return ['Phase '+phase(a)+' · N = '+n,s.intro?'A percent vs phase in degrees':'A '+count+'    B '+(n-count)+' clicks',
       p.chart+plot(p,t=>100*bright(t*pi/180),0,360,Cyan,5)+
       many(9,i=>diamond(...p.pos(i*45,100*points[i].rate),10,Gold))+
       (s.intro?beacon(...p.pos(x,100*bright(x*pi/180)),White):dot(...p.pos(45*a,100*points[a].rate),18,'none',White,4))];
   },
   guide:[number('At phase π/2, what is the expected A count for 64 photons?',32,'clicks','The model assigns half the photons to A on average.','Use the line, not a sample diamond.')],
   transfer(i){
     const n=i+3,m=i%3+1;
     return specimen('At one phase the raw squared weights for A and B are '+m+' and '+(4-m)+'. A simulation with '+4*n+' photons produces '+(n*m+1)+' clicks at A.',
       number('How many clicks at A were expected?',n*m,'clicks','Normalize by the sum of raw squared weights and multiply by exposure.','These inputs are already squared.'),
       number('How many clicks were actually recorded at B?',n*(4-m)-1,'clicks','Subtract the observed A count from the total trial count.','Keep the simulated observation separate from its expectation.'));
   },
   advanced(i){
     const n=i+3,m=i%3+1;
     return specimen('A balanced phase scan uses '+4*n*n+' photons per setting. At a quarter turn the predicted A fraction is one half. A records '+(2*n*n+m*n)+' photons. The count spread is √(Np(1 − p)).',
       number('How large is the predicted count standard deviation?',n,'clicks','With p = 0.5 take the square root of one quarter of the exposure.','Use the model fraction in the variance.'),
       number('How many count standard deviations above the mean was A?',m,'standard deviations','Subtract half the exposure and divide by the count spread.','Center and scale the same count.'));
   }
 });

 // 03 • States, observables and independently rotated measurement bases.
 lesson('31',{
   title:'Two components, one state',goal:'Normalize a two-component state and distinguish relative phase from a common sign.',
   lines:['Each component belongs to a basis state.','Together they form a state vector.','Try changing only the second component.','What can this detector basis reveal?'],
   prediction:opts(1,'Negate only the second component of a normalized pair. What changes in the original basis probabilities?','Neither probability changes.|The second probability becomes negative.|The first doubles.','The magnitudes are unchanged. Relative signs can be revealed in another basis.','Square each magnitude separately.'),
   reason:opts(0,'Which change is a global phase for any pair?','Multiplying both components by i.|Multiplying only the first by i.|Swapping their positions.','Every projection gains the same factor of unit magnitude.','Compare how both components transform.'),
   controls:[['First raw component',[1,2,3]],['Second raw component',['1','−1','i']]],
   trials:[probe('Compare equal positive components.',0,0),probe('Flip only the second sign.',0,1),probe('Set the second component to i.',0,2)],
   observe(a,b){
     const x=a+1,r=[1,-1,0][b],j=b===2?1:0,n=Math.sqrt(x*x+1),first=x*x/(n*n),plus=((x+r)**2+j*j)/(2*n*n);
     return result({x,r,j,n,b,first,plus},[['Normalization divisor',fix(n)],['First basis probability',pct(first)],['Equal-sum projection',pct(plus)]],
       'The two basis states are orthonormal. Divide raw components u and v by N = √(|u|² + |v|²). A different detector projects onto the equal sum of the basis states, giving |u + v|²/(2N²). The two displayed probabilities refer to alternative experiments.','Change the relative sign while holding both lengths fixed. Compare the original and equal-sum readouts.');
   },
   film:[[0,0],[1,0],[1,1],[1,2]],
   paint:({x,n,r,j,b},s)=>{
     const f=s.intro?.4+.6*s.glide:1;
     return ['Raw pair ('+x+', '+['1','−1','i'][b]+')',s.intro?'Normalize the pair':'Divide by '+fix(n),
       panel(87,94,623,260)+dial(244,212,86,0,f*x/n,Cyan)+dial(552,212,86,Math.atan2(j,r),f/n,Gold)+
       txt(244,336,'First',Cyan,30)+txt(552,336,'Second',Gold,30)];
   },
   guide:[number('For raw components (1, −1), what percent reaches the equal-sum detector?',0,'%','The two contributions cancel in that projection.','Add first, then square the magnitude.')],
   transfer(i){
     const n=i+2,m=i%4+1;
     return specimen('Prepare raw components ('+n+', '+m*n+'i) in an orthonormal basis. Multiply the entire state by −1 after normalization.',
       decimal('Find the first original-basis probability as a percent.',100/(1+m*m),'%','Divide the first squared magnitude by the total.','Cancel the common scale.'),
       opts(i,'Could this global sign alone alter another basis measurement?','No, every projection changes sign together.|Yes, all channels swap.|Yes, total probability drops.','The squared modulus ignores an overall phase.','Check a general projection.'));
   },
   advanced(i){
     const n=i+1,m=i%4+1;
     return specimen('Raw real weights are ('+n+', −'+m*n+'). Compare two detectors projecting onto the normalized sum and difference of the original two basis states.',
       decimal('What percent reaches the sum channel?',50*sq(1-m)/(1+m*m),'%','Add the components, square and divide by twice the raw squared norm.','Keep the minus sign until after summing.'),
       decimal('What percent reaches the difference channel?',50*sq(1+m)/(1+m*m),'%','The projection subtracts a negative component.','The two orthogonal channels exhaust the outcomes.'));
   }
 });
 const opPairs=[[1,0],[0,1],[.6,.8]],ops=['X','Z','D'];
 lesson('32',{
   title:'The observable transforms a vector',goal:'Apply a Hermitian operator and separate its action from preparation or measurement.',
   lines:['An operator acts on both components.','Some operators exchange the entries.','Others change their signs or lengths.','Is the result always a normalized state?'],
   prediction:opts(2,'Does applying a general observable matrix to a normalized vector guarantee a normalized result?','No, its length can change.|Yes, all observables are rotations.|Yes, a measurement always returns that vector.','A Hermitian observable need not be unitary. Acting with a matrix is distinct from measuring it.','Try a diagonal entry greater than one.'),
   reason:opts(0,'How is the expectation of a real symmetric matrix computed for a normalized real vector?','Dot the input with the matrix output.|Add the output entries.|Measure the length of the output alone.','The real case of the inner product with the operator gives the expectation.','Use the original vector as well as its image.'),
   controls:[['Input vector',['(1, 0)','(0, 1)','(0.6, 0.8)']],['Observable',['X · swap','Z · flip second sign','D · scale by 2 and −1']]],
   trials:[probe('Apply X to (1, 0).',0,0),probe('Use D on that input.',0,2),probe('Apply D to (0.6, 0.8).',2,2)],
   observe(a,b){
     const [x,y]=opPairs[a],[u,v]=[[y,x],[x,-y],[2*x,-y]][b],norm=Math.hypot(u,v),avg=x*u+y*v;
     return result({x,y,u,v,norm,avg,b},[['Output vector','('+fix(u)+', '+fix(v)+')'],['Output norm',fix(norm)],['Expectation',fix(avg)]],
       'All three real symmetric matrices are observables in dimensionless units. X maps (x,y) to (y,x), Z to (x,−y), and D to (2x,−y). This operation displays the matrix product, not a post-measurement state. Dot the input with the output for the expectation.','Both dial rims have radius two. Compare lengths and signs. Which inputs stay on the original line?');
   },
   film:[[2,0],[0,0],[2,1],[0,2]],
   paint:({x,y,u,v,norm,b},s)=>['Operator '+ops[b],s.intro?'Input and matrix product':'Result ('+fix(u)+', '+fix(v)+')',
     dial(189,218,110,Math.atan2(y,x),.5,Cyan)+pulse(332,218,469,218,s)+dial(611,218,110,Math.atan2(v,u),norm/2,Gold)],
   guide:[number('What is the norm after D acts on (1, 0)?',2,'units','The result is (2, 0).','Find the Euclidean length of the product.')],
   transfer(i){
     const f=i+2;
     return specimen('The real diagonal observable multiplies the first component by '+f+' and the second by −1. The normalized input is (0.6, 0.8).',
       number('What is the first output component?',.6*f,'units','The first row multiplies 0.6 by the specified factor.','Use matrix multiplication.'),
       number('What is the expectation?',(36*f-64)/100,'units','Dot the input with the image. The second term is negative.','Square each input entry and weight by its diagonal value.'));
   },
   advanced(i){
     const n=i+2,m=i%3+3;
     return specimen('A diagonal observable has distinct positive entries '+n+' and '+(n+m)+'. A normalized real state gives expectation '+(n+m/2)+'.',
       number('Find the expectation of the squared observable.',(n*n+sq(n+m))/2,'squared units','A midpoint mean gives equal weights. Average the squared entries.','Find the two probabilities before squaring eigenvalues.'),
       opts(i,'Does this force the signs of the input components?','No, diagonal averages use squared lengths.|Yes, both must be positive.|Yes, the second must be negative.','The same populations allow different relative phases.','Which terms include signs?'));
   }
 });
 const states=['First','Second','Sum','Difference'];
 lesson('33',{
   title:'When repetition is certain',goal:'Recognize eigenstates and distinguish a single outcome from an expectation across preparations.',
   lines:['An analyzer has two possible readings.','Some preparations give the same reading.','Others give a distribution across repetitions.','Can their average appear by itself?'],
   prediction:opts(1,'An observable has readings +1 and −1. Its expectation is zero. What can one ideal measurement return?','Only +1 or −1.|Always zero.|Any value between the endpoints.','The mean can lie between the allowed eigenvalues.','Distinguish a mean from the spectrum.'),
   reason:opts(1,'Why does an eigenstate give a certain result?','It lies completely in one eigenspace.|It has zero length.|Every eigenvalue must be positive.','Projection onto that eigenspace has unit probability.','Ask where the normalized state lies.'),
   controls:[['Preparation',states],['Analyzer',['Z · original','X · sum and difference']]],
   trials:[probe('Use First with Z.',0,0),probe('Rotate to X.',0,1),probe('Select Sum with X.',2,1)],
   observe(a,b){
     const plus=Math.floor(a/2)===b?(a%2?0:1):.5,mean=2*plus-1;
     return result({a,b,plus,mean},[['Probability of +1',pct(plus)],['Probability of −1',pct(1-plus)],['Expectation',fix(mean)],['Eigenstate here?',plus===.5?'No':'Yes']],
       'First and Second are the +1 and −1 eigenstates of Z. Sum and Difference are their normalized combinations with relative sign plus or minus, and are +1 and −1 eigenstates of X. Each trial starts with a fresh copy.','Switch analyzer without changing preparation. Then change preparation to recover a definite outcome.');
   },
   film:[[0,0],[1,0],[1,1],[3,1]],
   paint:({a,b,plus,mean},s)=>[states[a]+' → '+ops[1-b],s.intro?'Possible values +1 and −1':'Expectation '+fix(mean),
     pulse(59,219,203,219,s)+detector(247,219,ops[1-b],White)+line(290,219,364,186,Cyan)+line(290,219,364,253,Gold)+
     bars(439,186,171,plus,1-plus,'+1','−1')],
   guide:[number('For Sum prepared and X measured, what percent gives +1?',100,'%','Sum is the positive eigenstate of X.','Check the preparation in the selected basis.')],
   transfer(i){
     const k=i%4+1,n=5*(i+2);
     return specimen('An analyzer returns +1 with probability '+k+'/5 and −1 otherwise. Make '+n+' independent preparations.',
       number('How many positive results are expected?',n*k/5,'outcomes','Multiply the number prepared by the positive probability.','Use the positive branch.'),
       opts(i,'Can the exact ensemble mean occur in one measurement?','No, both outcomes have nonzero probability and the mean lies between them.|Yes, the mean is a third reading.|Yes, all trials must give the mean.','Only the two eigenvalues are allowed.','Look at the possible readings.'));
   },
   advanced(i){
     const n=i+3,k=i%3+1;
     return specimen('A projective measurement of X on '+4*n+' fresh states gives '+k*n+' positive results. Immediately repeat X only on that selected positive subensemble with no disturbance or evolution.',
       number('How many positive readings must the repeat give ideally?',k*n,'outcomes','Selection prepares the positive X eigenstate.','Use the number selected, not the original ensemble.'),
       decimal('How many positive readings would be expected if Z replaced the repeat?',k*n/2,'outcomes','The selected sum state has equal original-basis weights.','The new analyzer is incompatible with the first one.'));
   }
 });
 lesson('34',{
   title:'Turn the polarization analyzer',goal:'Project a photon polarization onto an independently rotated orthonormal basis.',
   lines:['The source sets a linear polarization.','A second dial rotates the analyzer.','Two ports record orthogonal components.','Which angle controls their probabilities?'],
   prediction:opts(2,'Rotate a linear photon polarization and its analyzer together by the same angle. What happens to ideal port probabilities?','They stay fixed.|They become equal.|The ports must swap.','The difference between the two angles is unchanged.','Compare their axes relative to each other.'),
   reason:opts(1,'Why square the cosine of the relative angle?','The cosine is the projection amplitude.|The cosine is already a probability.|The detector measures a signed probability.','A projection gives the amplitude. The Born rule takes its squared magnitude.','Separate projection and detection.'),
   controls:[['Source direction in degrees',[0,30,45,60,90]],['Analyzer axis in degrees',[0,30,45,60,90]]],
   trials:[probe('Align source and analyzer at zero.',0,0),probe('Rotate only the analyzer to 60°.',0,3),probe('Match the source at 60°.',3,3)],
   observe(a,b){
     const A=[0,30,45,60,90][a],B=[0,30,45,60,90][b],p=snap(sq(Math.cos((A-B)*pi/180)));
     return result({A,B,p},[['Axis separation',Math.abs(A-B)+'°'],['Aligned port',pct(p)],['Perpendicular port',pct(1-p)],['Mean aligned in 100',fix(100*p)]],
       'Treat the incident polarization as a unit vector in the plane. The analyzer defines an orthonormal pair of linear polarizations. The aligned port receives probability cos²(source angle − analyzer angle). Its partner gets the complement. No losses are modeled.','Compare different absolute angles at equal separation. The line through the ring marks the analyzer axis.');
   },
   film:[[0,0],[0,1],[2,1],[3,2]],
   paint:({A,B,p},s)=>{
     const t=B*pi/180,dx=99*Math.cos(t),dy=99*Math.sin(t);
     return [A+'° source · '+B+'° analyzer',s.intro?'Linear polarization':'Aligned port '+pct(p),
       dial(197,224,105,A*pi/180,1,Cyan)+pulse(326,224,466,224,s,White)+dot(601,224,106,'@metal',White,4)+dot(601,224,97,'#0a1c38')+
       line(601-dx,224+dy,601+dx,224-dy,Gold,7)+line(601-dy,224-dx,601+dy,224+dx,Gray,3,'10 7')];
   },
   guide:[number('At an axis separation of 60°, what percent reaches the aligned port?',25,'%','The cosine is one half. Its square is one quarter.','Use the squared projection.')],
   transfer(i){
     const k=i%3+1,n=4*(i+3),angle=[60,45,30][k-1];
     return specimen('A linear analyzer is set at '+angle+'° relative to a source. It receives '+n+' independently prepared photons. Use ideal lossless optics.',
       number('Find the expected aligned count.',n*k/4,'photons','Multiply exposure by the squared cosine of the stated angle.','This is a linear polarization, with no half angle.'),
       number('Find the expected perpendicular count.',n*(4-k)/4,'photons','The ports exhaust all outcomes.','Use the complementary probability.'));
   },
   advanced(i){
     const n=i+2,k=i%3+1;
     return specimen('A new orthonormal basis has first axis (3/5, 4/5). Prepare '+25*n+' photons along '+['the original first axis','the original second axis','that new first axis'][k-1]+'.',
       number('What is the expected count on the new first axis?',n*[9,16,25][k-1],'photons','Square the dot product with the prepared unit vector.','Use the appropriate component, or the whole overlap if the axes coincide.'),
       opts(i,'Could reversing the sign of the entire first basis vector change those counts?','No, its projection changes sign but the square stays fixed.|Yes, the two outputs swap.|Yes, the probability becomes negative.','The same one-dimensional projector describes both signs.','Compare magnitudes of opposite projections.'));
   }
 });

 // 04 • Dynamics
 lesson('41',{
   title:'A clock made of phase',goal:'Use a time-independent Hamiltonian to evolve an equal superposition and distinguish two measurement bases.',
   lines:['Two energy components begin in step.','Their phases evolve at different rates.','A second analyzer recombines the components.','Which probabilities can change with time?'],
   prediction:opts(1,'An isolated system starts in one energy eigenstate of a fixed Hamiltonian. What happens to its energy measurement probabilities?','They remain unchanged.|They oscillate between all energies.|They decay to zero.','The eigenstate acquires a common phase. Its squared projections do not change.','Inspect the magnitude of the time factor.'),
   reason:opts(0,'What can produce oscillating probabilities in another basis for a superposition?','Different energies cause relative phase evolution.|The wave function loses normalization.|Energy measurements change their units.','The components acquire different phase factors and can interfere on recombination.','Compare phase rates rather than absolute phase.'),
   controls:[['Energy gap divided by h in Hz',[1,2,3]],['Evolution time in seconds',[0,.125,.25,.375,.5]]],
   trials:[probe('Use 1 Hz at time zero.',0,0),probe('Advance to half a second.',0,4),probe('Keep the time and double the gap.',1,4)],
   observe(a,b){
     const f=1+a,t=b/8,angle=-tau*f*t,p=bright(angle);
     return result({f,t,angle,p},[['Each energy probability','50%'],['Relative phase',fix(angle/pi)+'π rad'],['Sum analyzer',pct(p)],['Difference analyzer',pct(1-p)]],
       'Start in an equal positive superposition of two energy states. For a fixed Hamiltonian, iℏ dψ/dt = Hψ gives each component the factor exp(−iEt/ℏ). Relative phase is −2πft with f = ΔE/h. The sum port has probability (1 + cos(2πft))/2.','Compare energy probabilities with the sum port on separately prepared samples. The dials suppress a common phase.');
   },
   film:[[0,1],[1,1],[1,2],[2,4]],
   paint:({f,t,angle,p},s)=>[f+' Hz · '+t+' s',s.intro?'Energy component phases':'Sum port '+pct(p),
     dial(205,220,110,0,.7071,Cyan)+dial(583,220,110,angle*(s.intro?s.glide:1),.7071,Gold)+
     txt(205,361,'Lower',Cyan,30)+txt(583,361,'Upper',Gold,30)],
   guide:[number('For 1 Hz and half a second, what percent reaches the sum analyzer?',0,'%','A half-turn makes the two contributions opposite.','Evaluate the cosine at π.')],
   transfer(i){
     const f=i%4+1,n=i+3;
     return specimen('An isolated equal superposition has gap ΔE/h = '+f+' Hz. It evolves for '+n+' s under the same Hamiltonian.',
       number('How many complete relative phase turns occur?',n*f,'turns','Each hertz gives one turn per second.','Use the magnitude of the phase difference.'),
       opts(i,'What happens if both energies rise by the same constant throughout?','No relative-phase change from the shift.|The gap must double.|The amplitudes become unequal.','A common energy shift gives a global phase.','Subtract the shifted energies.'));
   },
   advanced(i){
     const f=i+3,n=i%5+2;
     return specimen('An equal two-energy superposition completes '+3*f+' relative phase turns in three seconds. It starts with aligned components.',
       number('What is the energy gap divided by h?',f,'Hz','Frequency counts turns per second.','Divide the turns by the measured time.'),
       number('How many destructive sum-port minima occur during the next '+n+' full seconds?',n*f,'minima','There is one minimum at each odd half-turn.','Count full cycles first.'));
   }
 });
 function well(x,y,w,h,n,c,s){
   const f=s.intro?s.glide:1,Y=t=>y+h-17-(h-33)*sq(Math.sin(n*pi*t));
   return rect(x-15,y,16,h,'@metal',2,Gray)+rect(x+w,y,16,h,'@metal',2,Gray)+line(x,y+h-17,x+w,y+h-17,Gray)+
     poly([[x,y+h-17],...seq(97,j=>[x+w*j/96,Y(j/96)]),[x+w,y+h-17]],c+'32')+
     curve(seq(97,j=>[x+w*j/96,Y(j/96)]),c,5)+many(n-1,j=>diamond(x+w*(j+1)/n,y+h-17,7,White))+
     (s.intro?line(x+w*f,y+5,x+w*f,y+h-8,White,3,'7 6'):'');
 }
 lesson('42',{
   title:'Inside the infinite well',goal:'Connect boundary conditions to allowed energies, stationary densities and interior nodes.',
   lines:['Two walls confine a quantum particle.','Only certain standing waves can fit.','A scan reveals gaps between peaks.','What changes as the walls separate?'],
   prediction:opts(1,'Why is the zero index excluded for the sine modes in an infinite well?','It would give the zero function everywhere.|It would make energy infinite.|It would produce a uniform normalized density.','The zero vector cannot describe a normalized particle state.','Evaluate sin(0) throughout the well.'),
   reason:opts(1,'What remains fixed for a stationary energy eigenstate?','The position probability density.|The exact result of each position measurement.|Every complex phase.','Only an overall phase changes with time, so density stays fixed.','Compare a distribution with a single sampled position.'),
   controls:[['Mode index',[1,2,3,4]],['Well width in nm',[1,2,3]]],
   trials:[probe('Use mode one at 1 nm.',0,0),probe('Move to mode three.',2,0),probe('Double the width at that mode.',2,1)],
   observe(a,b){
     const n=a+1,L=b+1,E=sq(n/L),prob=.25-Math.sin(n*pi/2)/(2*n*pi);
     return result({n,L,E,prob},[['Energy in reference units',fix(E)],['Interior nodes',n-1],['Density peaks',n],['Probability in first quarter',pct(prob)]],
       'The infinite one-dimensional well runs from 0 to L. Mode n has density (2/L) sin²(nπx/L) and energy n²h²/(8mL²). The reference energy is the lowest value at 1 nm for this mass. The displayed height is relative to peak density. A scanning line samples a stationary curve.','Count only nodes between the walls. Compare the first-quarter probability at the same mode for different widths.');
   },
   film:[[0,0],[1,0],[2,0],[2,2]],
   paint:({n,L},s)=>{
     const w=180*L;
     return ['Mode '+n+' · '+L+' nm',s.intro?'Relative probability density':(n-1)+' interior '+(n===2?'node':'nodes'),
       panel(57,86,686,275)+rect(400-w/2,122,w/4,191,'#607e9b45',2)+well(400-w/2,120,w,209,n,Cyan,s)];
   },
   guide:[number('How many interior nodes does mode four have?',3,'nodes','There is one interior node between neighboring density peaks.','Exclude the two walls.')],
   transfer(i){
     const n=i+2,f=i%3+2;
     return specimen('A particle in mode '+n+' of an infinite well is compared with the same mode in a well '+f+' times as wide. Mass is unchanged.',
       number('How many interior nodes appear in either density?',n-1,'nodes','Mode index minus one counts the interior zeros.','Include none of the wall zeros.'),
       number('Find the ratio of narrow-well energy to wide-well energy.',f*f,'ratio','At fixed mode, energy scales as inverse width squared.','Square the width ratio.'));
   },
   advanced(i){
     const n=i+1,f=i%4+2;
     return specimen('Two infinite wells for the same particle have widths L and '+f+'L. The narrow well is in mode '+n+'. Seek an equal energy in the wider well.',
       number('What mode must the wider well use?',n*f,'index','Equality of positive n²/L² requires equal index per width.','Scale the mode with the width.'),
       number('How many additional interior nodes does the wider state have?',n*(f-1),'nodes','Subtract the two interior node counts.','The wall corrections cancel.'));
   }
 });
 lesson('43',{
   title:'Through a finite barrier',goal:'Distinguish evanescent amplitude from transmission probability for elastic scattering below a barrier.',
   lines:['A beam meets a finite barrier.','Its energy lies below the top.','A detector waits beyond the barrier.','What happens as the barrier widens?'],
   prediction:opts(0,'For an isolated rectangular barrier with identical free regions, what happens to below-barrier transmission as its width increases?','It decreases.|It becomes exactly zero at every positive width.|It oscillates between zero and one.','For E below the top the attenuation parameter is real and the hyperbolic sine grows with width.','Follow transmission at fixed energy and height.'),
   reason:opts(0,'What energy does a transmitted particle have in this static elastic model?','The original energy.|It has spent energy inside the barrier.|It gains the barrier height.','A static potential conserves energy. The probability changes, not the energy of the transmitted component.','Separate amplitude attenuation from energy loss.'),
   controls:[['Energy divided by barrier height',[.25,.5,.75]],['Width in decay lengths',[.5,1,2,3]]],
   trials:[probe('Set half height and one decay length.',1,1),probe('Double the width.',1,2),probe('Try quarter height at two decay lengths.',0,2)],
   observe(a,b){
     const r=[.25,.5,.75][a],w=[.5,1,2,3][b],T=1/(1+sq(Math.sinh(w))/(4*r*(1-r)));
     return result({r,w,T},[['Transmission',pct(T)],['Reflection',pct(1-T)],['Expected through per 1000',fix(1000*T)],['Total probability','1']],
       'A rectangular barrier of height V has 0 < E < V, ratio r = E/V and scaled width w = κL. Here κ = √(2m(V − E))/ℏ. The exact transmission is 1/[1 + sinh²(w)/(4r(1 − r))]. Holding w fixed while changing r adjusts physical width too. The diagram shows potential and energy, not a particle path.','Keep r fixed while varying width. Compare transmitted and reflected fractions, which exhaust the incident flux.');
   },
   film:[[0,0],[1,0],[1,1],[1,3]],
   paint:({r,w,T},s)=>{
     const y=302-174*r,L=70*w;
     return ['E/V = '+r+' · κL = '+w,s.intro?'Barrier and incident energy':'Transmission '+pct(T),
       panel(58,84,684,278)+rect(278,128,L,174,'#ef975838',0)+curve([[95,302],[278,302],[278,128],[278+L,128],[278+L,302],[700,302]],Gold,6)+
       line(95,y,700,y,Cyan,4,'10 8')+pulse(104,y,268,y,s,Cyan,3)+arrow(507,y,668,y,Cyan,3+9*T)+
       arrow(266,330,104,330,White,3+9*(1-T))];
   },
   guide:[opts(0,'At half the barrier height, which gives greater transmission?','One decay length.|Three decay lengths.|Both are identical.','The larger scaled thickness suppresses the transmitted fraction.','Compare at fixed energy ratio.')],
   transfer(i){
     const n=i+2,k=i%4+1;
     return specimen('In a lossless static barrier model, '+n*k+' out of '+10*n+' detections occur beyond the barrier. Every remaining detection is reflected.',
       number('Find the observed reflected count.',n*(10-k),'counts','Subtract transmitted counts from total detections.','Every detected particle is accounted for.'),
       opts(i,'Do the transmitted particles lose energy merely because transmission is rare?','No, elastic scattering conserves energy.|Yes, probability is the retained energy fraction.|Yes, energy pays for the barrier.','The relative number of transmitted events does not determine the energy of an event.','Separate a count ratio from a single energy.'));
   },
   advanced(i){
     const r=i%4+2,n=i+2;
     return specimen('For two sufficiently wide barriers at fixed height and energy, use the asymptotic model T ≈ C exp(−2κL). Increasing width by ΔL gives exp(κΔL) = '+r+'. Initially the expected count is '+n*r*r+' at fixed exposure.',
       number('Under this approximation, what count is now expected?',n,'counts','The exponential probability ratio is the inverse square of the given factor.','Cancel the common prefactor.'),
       opts(i,'Why limit this approximation to thick barriers?','It drops terms that matter at small κL.|It assumes the particle loses energy.|It forbids reflection.','The large-argument form of the hyperbolic sine omits a second exponential.','Look at the assumed limit.'));
   }
 });
 lesson('44',{
   title:'Two wells, two spectra',goal:'Compare adjacent energy spacings in infinite wells of different widths at fixed particle mass.',
   lines:['Two traps hold the same particle species.','The second trap is wider.','Select the same neighboring energy levels.','Do both transitions release matching photons?'],
   prediction:opts(0,'Between the same adjacent modes, which infinite well has the larger gap?','The narrower well.|The wider well.|Width changes all energies equally.','Every energy and each difference scales as one divided by width squared.','Compare levels of the same index.'),
   reason:opts(2,'Are consecutive gaps equally spaced within one infinite well?','No, gaps grow with the lower index.|Yes, all standing waves cost the same.|No, gaps shrink to zero.','Subtract n² from (n + 1)² to obtain 2n + 1.','Take a difference of squared indices.'),
   controls:[['Lower mode',[1,2,3]],['Width B divided by width A',[1,1.5,2,3]]],
   trials:[probe('Compare equal widths at mode one.',0,0),probe('Double width B.',0,2),probe('Choose mode three at that ratio.',2,2)],
   observe(a,b){
     const n=a+1,r=[1,1.5,2,3][b],A=2*n+1,B=A/(r*r);
     return result({n,r,A,B},[['Gap A',A+' units'],['Gap B',fix(B)+' units'],['A divided by B',fix(A/B)],['Photon frequency ratio',fix(A/B)]],
       'One reference unit is the ground energy of A. For equal masses, level n has energy n² in A and n²/r² in B, where r = LB/LA. Compare adjacent transitions assuming emission is allowed. Frequency is the gap divided by h. Each inset rescales position and peak height.','Compare widths at fixed index before changing the chosen pair. The bars use a common energy scale.');
   },
   film:[[0,0],[0,1],[1,1],[2,2]],
   paint:({n,r,A,B},s)=>['Modes '+n+' and '+(n+1)+' · ratio '+r,s.intro?'Compare the gaps':'Gap ratio '+fix(A/B),
     well(155,112,89,104,n,Cyan,s)+well(411,112,89*r,104,n,Gold,s)+
     txt(109,264,'A',Cyan)+txt(109,332,'B',Gold)+rect(161,239,72*A,29,Cyan)+rect(161,307,72*B,29,Gold)],
   guide:[number('If well B is twice as wide, how many times larger is the gap in A for the same transition?',4,'times','Every energy in B is reduced by the square of the width ratio.','Hold mode indices fixed.')],
   transfer(i){
     const n=i+1,f=i%3+2;
     return specimen('Well B is '+f+' times as wide as A. The ground energy of A is '+f*f+' meV. In each trap compare modes '+n+' and '+(n+1)+' of the same particle.',
       number('Find the transition energy in A.',(2*n+1)*f*f,'meV','Multiply the difference of squared mode indices by ground energy.','Subtract neighboring squares.'),
       number('Find the transition energy in B.',2*n+1,'meV','Divide the A gap by the squared width ratio.','Apply the width scaling once.'));
   },
   advanced(i){
     const n=i+1,m=i%4+1;
     return specimen('A spectrometer resolves successive gaps of '+(2*n+1)*m+' and '+(2*n+3)*m+' meV for an infinite well with levels Eₙ = gn². These are adjacent-mode gaps in increasing order.',
       number('Infer the ground energy g.',m,'meV','The difference of successive gaps is twice g.','Compare the two gaps before finding n.'),
       number('Find the lower index of the first transition.',n,'index','Set the first gap equal to g(2n + 1).','Divide by g and remove the offset.'));
   }
 });

 // 05 • Spin one-half. X, Y and Z are Pauli observables in units of ℏ/2.
 const angles=[0,60,90,120,180];
 function magnet(x,y,c,up){
   const d=up?1:-1;
   return poly([[x-56,y-21*d],[x+56,y-21*d],[x+17,y+22*d],[x-17,y+22*d]],'@metal',c,3)+
     line(x-11,y+22*d,x+11,y+22*d,White,3);
 }
 function analyzer(x,y,t,s){
   const dx=49*Math.sin(t),dy=49*Math.cos(t);
   return dot(x,y,91,'#091c33',Gray,3)+
     '<g transform="rotate('+fix(t*180/pi)+' '+x+' '+y+')">'+magnet(x,y-49,Gold,true)+magnet(x,y+49,Cyan,false)+'</g>'+
     line(x-dx,y+dy,x+dx,y-dy,White,3,'7 7')+dot(x+dx,y-dy,8,Gold)+
     dot(x,y,9+5*s.glide,White);
 }
 lesson('51',{
   title:'Tilt a spin analyzer',goal:'Predict the two ideal projections of spin one-half along a rotated measurement axis.',
   lines:['A source prepares identical spins.','An analyzer separates two possible projections.','Tilt the axis and count again.','Does each spot move continuously between them?'],
   prediction:opts(0,'A spin-half particle prepared up along z enters an analyzer along x. What outcomes occur?','Two projections with equal probability.|A single zero projection.|Every intermediate value.','Perpendicular axes give equal probabilities while the two spin projections remain discrete.','Distinguish the analyzer orientation from the possible readouts.'),
   reason:opts(0,'How do spin-half and linear polarization predictions differ?','Spin uses a half angle in the amplitude.|Both always use the same full angle.|Spin probabilities can be negative.','For spin up and axis separation θ, the aligned probability is cos²(θ/2).','Check what happens when the analyzer axis reverses.'),
   controls:[['Analyzer tilt from z in degrees',angles],['Prepared along z',['Up','Down']]],
   trials:[probe('Analyze up along z.',0,0),probe('Turn to 90°.',2,0),probe('Keep 90° but prepare down.',2,1)],
   observe(a,b){
     const deg=angles[a],p=snap((1+(b?-1:1)*Math.cos(deg*pi/180))/2);
     return result({deg,b,p},[['Positive projection',pct(p)],['Negative projection',pct(1-p)],['Possible values','+ℏ/2 and −ℏ/2'],['Expectation in units of ℏ/2',fix(2*p-1)]],
       'An ideal Stern–Gerlach analyzer for neutral spin-half particles separates projections along its own axis. For preparation up along z, P(+) = cos²(θ/2). For down it is the complement. The right-hand counters label channels, not literal screen positions.','Rotate only the analyzer. Compare the probabilities at 0°, 90° and 180°. The dot marks the positive end of the analyzer axis.');
   },
   film:[[0,0],[1,0],[2,0],[3,0]],
   paint:({deg,b,p},s)=>['Prepared '+(b?'down':'up')+' · '+deg+'°',s.intro?'Count both projections':'Positive '+pct(p),
     pulse(62,223,157,223,s)+analyzer(250,223,deg*pi/180,s)+bars(422,187,170,p,1-p,'+','−')],
   guide:[number('Prepared up, measured at 120°. What percent gives the positive projection?',25,'%','The half angle is 60°. Its cosine squared is one quarter.','Use half of the separation before squaring.')],
   transfer(i){
     const n=i+2,k=i%3+1;
     return specimen('Prepare '+4*n+' particles up along z. Analyze at '+[120,90,60][k-1]+'° to z with ideal efficiency.',
       number('Find the expected positive count.',n*k,'particles','Use cos² of half the analyzer tilt.','Multiply the spin probability by exposure.'),
       number('How many negative results are expected?',n*(4-k),'particles','Subtract the positive expectation from the total.','Only two results are possible.'));
   },
   advanced(i){
     const n=i+2,k=i%3+1;
     return specimen('A mixture has '+k*n+' particles prepared up along z and '+(4-k)*n+' down. Measure each along a direction 60° from z.',
       decimal('Find the expected number of positive results.',n*(1+.5*k),'particles','Up contributes with probability three quarters and down with one quarter.','Weight the two preparations separately.'),
       opts(i,'Can a single positive outcome identify the initial preparation?','No, both preparations can give it.|Yes, it proves up.|Yes, it proves down.','Neither preparation is excluded by that result.','Check both conditional probabilities.'));
   }
 });
 const matrices=['X','Z'];
 const apply=(j,x,y)=>j?[x,-y]:[y,x];
 const pair=([a,b])=>'('+fix(a)+', '+fix(b)+')';
 lesson('52',{
   title:'Reverse the operator order',goal:'Evaluate the action of a commutator without confusing matrix multiplication with sequential measurement.',
   lines:['Two operators act on a vector.','Now reverse their order and compare.','Subtract the results component by component.','Does the difference vanish for every input?'],
   prediction:opts(1,'What proves two operators do not commute?','One vector with different products in opposite orders.|One vector on which both products agree.|Identical matrix sizes.','Commutation requires equality on every input. A counterexample suffices.','Ask whether one unequal product is enough.'),
   reason:opts(1,'Can a global minus sign between two final state vectors alone change their measurement statistics?','No, it preserves all projection magnitudes.|Yes, it makes probabilities negative.|Yes, it always swaps the spin outcomes.','Products can represent different linear maps while their final states differ only by global phase.','Compare the sign of a vector with the squared projection.'),
   controls:[['Input vector',['(1, 0)','(0, 1)','(0.6, 0.8)']],['Operators A and B',['X and Z','Z and X','X and X']]],
   trials:[probe('Apply X and Z to the first basis vector.',0,0),probe('Reverse the order.',0,1),probe('Compare X with itself.',0,2)],
   observe(a,b){
     const input=opPairs[a],[A,B]=[[0,1],[1,0],[0,0]][b],ab=apply(A,...apply(B,...input)),ba=apply(B,...apply(A,...input)),diff=ab.map((x,j)=>x-ba[j]);
     return result({a,b,A,B,input,ab,ba,diff},[['AB acting on input',pair(ab)],['BA acting on input',pair(ba)],['Difference AB − BA',pair(diff)],['Difference norm',fix(Math.hypot(...diff))]],
       'X swaps entries. Z changes the sign of the second entry. AB applies B first. The commutator [A,B] = AB − BA compares linear operators on the same vector. These products omit projective measurements. Opposite vectors describe the same physical pure state.','Read left to right along each circuit, with the first operator encountered acting first. Compare both products and the difference.');
   },
   film:[[0,0],[0,1],[1,0],[2,2]],
   paint:({A,B,input,ab,ba},s)=>['Input '+pair(input),s.intro?'Compare both orders':'Upper AB · lower BA',
     many(2,j=>{const y=145+154*j,z=j?ba:ab;
       return pulse(63,y,508,y,s,j?Gold:Cyan)+detector(196,y,matrices[j?A:B],White)+detector(388,y,matrices[j?B:A],White)+
         dial(623,y,57,Math.atan2(z[1],z[0]),.96,j?Gold:Cyan);})],
   guide:[number('For X and Z on (1,0), what is the length of the commutator output?',2,'units','XZ gives (0,1), ZX gives (0,−1), and the difference has length two.','Apply the rightmost matrix first.')],
   transfer(i){
     const a=i+2,b=i%4+2;
     return specimen('X swaps entries and Z flips the second sign. A = '+a+'X and B = '+b+'Z act on (1,0). No measurement is made.',
       number('What is the norm of (AB − BA) acting on the input?',2*a*b,'units','The products have opposite second entries of magnitude equal to the two scale factors multiplied.','Subtract the products before measuring length.'),
       opts(i,'What conclusion follows?','The operators do not commute.|Their matrices must coincide.|The input is the zero vector.','The commutator acts nontrivially on this input.','A single counterexample is enough.'));
   },
   advanced(i){
     const n=i+3,k=i%4+2;
     return specimen('Suppose [A,B] has output norm '+n+' on a chosen unit vector. Let C = '+k+'A + '+(i+1)+'I with identity I. Compare C and B on the same vector.',
       number('What is the norm of the new commutator output?',n*k,'units','The identity commutes with B. Only the scaled original commutator survives.','Expand CB − BC.'),
       opts(i,'Would adding another scalar multiple of the identity to B change that result?','No, all identity commutators vanish.|Yes, every added term contributes.|Yes, the norm becomes zero.','The commutator is linear and the new identity terms commute.','Apply distributivity to both products.'));
   }
 });
 lesson('53',{
   title:'Two spreads and a bound',goal:'Calculate spin variances on separate preparations and test the state-dependent uncertainty relation.',
   lines:['Separate ensembles share the same preparation.','Each analyzer measures a different component.','Both sets show a measurable spread.','How tight is their uncertainty bound?'],
   prediction:opts(2,'If the uncertainty lower bound is zero, must the product of the two spreads be zero?','No, it may exceed the lower bound.|Yes, the bound fixes the exact product.|Yes, both measurements are certain.','The relation is an inequality. A zero bound may give little information.','Distinguish a floor from a measured value.'),
   reason:opts(1,'Why use fresh preparations for each component?','To compare spreads in the same initial state.|To avoid any need for repeated observations.|To force the two operators to commute.','The first projective measurement could change the statistics of the second.','Keep preparation fixed, then choose the measurement.'),
   controls:[['Angle in xz plane in degrees',[0,30,60,90]],['Mean Y',[0,.6,.8]]],
   trials:[probe('Select angle zero and mean Y zero.',0,0),probe('Rotate to 30° with mean Y held fixed.',1,0),probe('Keep 30° and set mean Y to 0.8.',1,2)],
   observe(a,b){
     const deg=30*a,y=[0,.6,.8][b],r=Math.sqrt(1-y*y),x=r*Math.cos(deg*pi/180),z=r*Math.sin(deg*pi/180);
     const dx=Math.sqrt(Math.max(0,1-x*x)),dz=Math.sqrt(Math.max(0,1-z*z)),product=dx*dz;
     return result({deg,x,y,z,dx,dz,product},[['Mean X',fix(x)],['Mean Z',fix(z)],['Spread X',fix(dx)],['Spread Z',fix(dz)],['Product',fix(product)],['Lower bound',y]],
       'In units of ℏ/2 each Pauli observable has outcomes ±1. The state has means (x,y,z) of unit length. The dial rotates its xz projection from x toward z. Standard deviations are √(1 − x²) and √(1 − z²). The commutator inequality gives ΔX ΔZ ≥ |y|.','Try holding the lower bound fixed while varying the product. These are intrinsic spreads of outcomes, not equipment tolerances.');
   },
   film:[[0,0],[1,0],[1,1],[2,2]],
   paint:({deg,y,product},s)=>[deg+'° · mean Y = '+y,s.intro?'Spread product and floor':'Product '+fix(product)+' ≥ '+y,
     panel(58,101,684,246)+many(2,j=>{
       const a=j?y:product,x=282+398*a*(s.intro?s.glide:1),y0=177+98*j;
       return txt(165,y0+10,j?'Floor':'Product',j?Gold:Cyan,31)+line(282,y0,680,y0,Gray,6)+
         line(282,y0,x,y0,j?Gold:Cyan,14)+diamond(x,y0,13,White);
     })+dot(282+398*s.glide,313,6,White)],
   guide:[number('A normalized spin observable has outcomes ±1 and mean 0.6. What is its standard deviation?',.8,'units','Its second moment is one. Subtract 0.6 squared and take the square root.','Compute variance before spread.')],
   transfer(i){
     const n=i+1,k=[6,8,0][i%3];
     return specimen('A theoretical ensemble has mean X = '+k/10+' and mean Y = 0. A batch contains '+10*n+' identically prepared systems for the X analyzer. Outcomes are ±1.',
       number('What is the predicted X standard deviation?',Math.sqrt(1-sq(k/10)),'units','Use X² = 1 for every outcome.','Subtract the squared mean from one.'),
       number('What positive count is expected?',n*(10+k)/2,'outcomes','Since the mean is 2p − 1, the positive fraction is one half of one plus the mean.','Invert the mean relation.'));
   },
   advanced(i){
     const a=i+2,b=i%4+2;
     return specimen('For a mixed spin state, mean X and mean Z are zero while mean Y is 0.6. Rescale the observables to '+a+'X and '+b+'Z. Use ΔX ΔZ ≥ |mean Y| before rescaling.',
       number('Find the product of actual rescaled spreads.',a*b,'squared units','Each original spread is one. Spread scales by the magnitude of the multiplier.','Compute the unscaled variances first.'),
       number('Find the rescaled commutator bound.',a*b*.6,'squared units','Multiply the original bound by both scale factors.','The scaling applies to the bound as well as the product.'));
   }
 });
 lesson('54',{
   title:'A second analyzer in the middle',goal:'Distinguish selected outcomes from the total population after an unread intermediate spin measurement.',
   lines:['Prepare every spin pointing up.','A tilted analyzer separates two branches.','One final analyzer measures vertical spin.','What if both branches are retained?'],
   prediction:opts(1,'Start in z up, measure x and ignore its result, then measure z. Is the last positive result still certain?','No, the last results split equally.|Yes, ignoring the record undoes the measurement.|No, every spin flips.','The intermediate measurement leaves an equal mixture of X eigenstates. Each gives both Z outcomes with equal chance.','Ignoring a measurement is different from skipping it.'),
   reason:opts(1,'How do we combine the two recorded intermediate branches when keeping all outcomes?','Add their joint probabilities.|Add their amplitudes coherently.|Keep only the larger probability.','The intermediate alternatives have distinct measurement records. Weight conditional probabilities by branch probabilities.','Use the law of total probability.'),
   controls:[['Intermediate tilt in degrees',[0,60,90,120]],['Protocol',['Measure both branches','Select positive','Skip intermediate']]],
   trials:[probe('Skip at 90°.',2,2),probe('Measure at 90° and retain both.',2,0),probe('Turn to 60° and select only positive.',1,1)],
   observe(a,b){
     const deg=angles[a],p=bright(deg*pi/180),keep=b===1?p:1,joint=b===2?1:p*p+(b===1?0:sq(1-p)),conditional=joint/keep;
     return result({deg,b,p,keep,joint,conditional},[['Retained fraction',pct(keep)],['Final up among retained',pct(conditional)],['Final up per initial',pct(joint)]],
       'Prepare z up. For the intermediate analyzer p = cos²(θ/2) gives positive. The positive and negative branches give final up with probabilities p and 1 − p respectively. Measuring and keeping both gives p² + (1 − p)². Selecting positive gives p² per input, while skipping gives certainty.','At the same angle compare all protocols. Selection changes the denominator. The skipped analyzer dial shows an unused setting.');
   },
   film:[[0,0],[1,0],[2,1],[3,0]],
   paint:({deg,b,joint},s)=>[deg+'° · '+['both branches','positive only','skipped'][b],s.intro?'Follow the retained records':'Up per input '+pct(joint),
      detector(88,220,'Z+',White)+pulse(131,220,215,220,s)+analyzer(309,220,deg*pi/180,s)+
      (b===2?line(240,147,378,294,Rose,7)+line(403,220,622,220,White,5,'10 7'):
        curve([[402,213],[485,144],[589,144],[627,213]],Cyan,5)+
        (b?line(403,226,491,296,Gray,4)+line(475,311,507,279,Rose,7):curve([[403,226],[485,296],[589,296],[627,226]],Gold,5)))+
      detector(669,220,'Z',White)],
   guide:[number('At 60°, keep both measured branches. What percent of all inputs finish up?',62.5,'%','The two positive contributions are 0.75² and 0.25².','Include the negative intermediate branch as well.')],
   transfer(i){
     const n=i+2,k=i%3+1;
     return specimen('Prepare '+16*n+' z-up spins. The tilted intermediate measurement has positive probability '+k+'/4. The chance of returning up is the same fraction after positive, or its complement after negative.',
       number('How many up outcomes are expected if both measured branches are retained?',n*(k*k+sq(4-k)),'outcomes','Multiply each branch count by its conditional up fraction and add.','Keep both mutually exclusive records.'),
       number('How many up outcomes are expected from the positive branch alone?',n*k*k,'outcomes','Count the joint probability of positive then up.','Apply the positive fraction twice.'));
   },
   advanced(i){
     const n=i+3,k=i%3+1;
     return specimen('Only positive intermediate records were retained. Their expected number is '+4*k*n+'. An independent calibration puts the intermediate positive probability at '+k+'/4 and final up given positive at the same value.',
       number('Infer the initial exposure corresponding to this expectation.',16*n,'inputs','Divide the retained mean by the selection probability.','Recover the missing denominator.'),
       number('How many retained records should finish up on average?',k*k*n,'outcomes','Multiply retained count by the conditional probability.','Use only the retained set for the final measurement.'));
   }
 });

 // 06 • Composite systems. In the tables the row labels belong to A and
 // column labels to B. Equal single-system distributions need not fix pairs.
 function jointTable(cells,s,counts=false){
   return panel(143,76,514,296)+txt(341,121,'B+',Cyan,29)+txt(524,121,'B−',Gold,29)+
     txt(207,197,'A+',Cyan,29)+txt(207,303,'A−',Gold,29)+
     many(4,i=>{
       const x=341+183*(i%2),y=185+106*Math.floor(i/2),col=i===0||i===3?Cyan:Gold;
       return rect(x-79,y-43,158,86,'#08152b',9,col,2)+txt(x,y+7,counts?cells[i]:pct(cells[i]),White,28)+
         rect(x-63,y+22,126*(counts?cells[i]/64:cells[i]),7,col,2);
     })+line(265,354,603,354,Gray,2)+dot(265+338*s.glide,354,6,White);
 }
 function marginal(cells){
   const [a,b,c]=cells;
   return {left:a+b,right:a+c,match:a+cells[3]};
 }
 lesson('61',{
   title:'Four joint outcomes',goal:'Build a tensor-product state from two independently prepared two-state systems.',
   lines:['Prepare two devices independently of each other.','Each device has two possible readings.','Pair the records from equal trials.','How should the four probabilities combine?'],
   prediction:opts(1,'How many joint basis states do two distinguishable two-state systems have?','Four.|Two.|Eight.','Each of the two options on one side pairs with two on the other.','List the ordered pairs.'),
   reason:opts(2,'When do joint probabilities factor into products of marginal probabilities?','For statistically independent results.|Always, even for correlated records.|Only if every outcome is certain.','Independence is the condition that the joint distribution factorizes.','Compare the full table with separate single-system counts.'),
   controls:[['A positive probability',[.25,.5,.75]],['B positive probability',[.25,.5,.75]]],
   trials:[probe('Give both sides equal odds.',1,1),probe('Raise A to 0.75.',2,1),probe('Lower only B to 0.25.',2,0)],
   observe(a,b){
     const p=(1+a)/4,q=(1+b)/4,cells=[p*q,p*(1-q),(1-p)*q,(1-p)*(1-q)];
     return result({p,q,cells},[['Positive pair amplitude',fix(Math.sqrt(p*q))],['Both positive',pct(cells[0])],['A positive only',pct(cells[1])],['B positive only',pct(cells[2])],['Both negative',pct(cells[3])]],
       'With real positive amplitudes, prepare A as (√p, √(1−p)) and B as (√q, √(1−q)). Their tensor product contains the four pairwise products in row order. Squaring gives the joint probabilities. Row and column sums recover the original distributions.','Read A down the rows and B across the columns. Change one side and check which marginal stays fixed.');
   },
   film:[[0,0],[1,0],[1,1],[2,1]],
   paint:({p,q,cells},s)=>['Product preparation',s.intro?'Match each row with a column':'A+ '+pct(p)+'    B+ '+pct(q),jointTable(cells,s)],
   guide:[number('With A positive probability 0.75 and independent B positive probability 0.5, what percent give two positives?',37.5,'%','Multiply the two marginal probabilities.','This pair is independently prepared.')],
   transfer(i){
     const n=i+2,k=i%3+1;
     return specimen('Prepare '+16*n+' independent pairs. Within each pair A is positive with probability '+k+'/4 and B is positive independently with probability 1/4.',
       number('Find the expected number of positive pairs.',k*n,'pairs','Multiply the independent probabilities before applying the exposure.','Use both marginal probabilities.'),
       number('How many pairs should give A positive but B negative?',3*k*n,'pairs','The negative B probability is three quarters.','Replace the B probability with its complement.'));
   },
   advanced(i){
     const n=i+2,f=i%3+2;
     return specimen('In a proposed independent model for '+4*n*f+' trials, the exact mean A-positive count is '+2*n*f+' and the exact mean B-positive count is '+4*n+'. A report claims '+(2*n+1)+' positive pairs on average.',
       number('What is the joint positive mean under independence?',2*n,'pairs','Multiply the marginal means and divide by total exposure.','Convert counts into probabilities first.'),
       opts(i,'Is the reported exact mean consistent with independence?','No, the exact joint mean differs.|Yes, any joint value fits.|Yes, fluctuations change an exact model mean.','The claim concerns exact expectations. Sample counts would require an uncertainty analysis.','Check whether these numbers are exact means or one realization.'));
   }
 });
 lesson('62',{
   title:'A pure pair or a product?',goal:'Diagnose entanglement for a specified pure two-system state while respecting what a single measurement table can establish.',
   lines:['A source prepares a pure pair.','Two joint components can carry weight.','Try factoring the complete amplitude table.','When must that attempt fail?'],
   prediction:opts(2,'For a pure pair, only the two diagonal amplitudes are nonzero. Can it be a product of separate state vectors?','No, the amplitude matrix has rank two.|Yes, because each amplitude is real.|Yes, every pair factorizes.','A product gives a rank-one matrix. Two nonzero diagonal entries and zero off-diagonal entries give a nonzero determinant.','Try an outer product and inspect the missing entries.'),
   reason:opts(0,'Can correlation in one observed basis alone establish entanglement without a purity assumption?','No, a classical mixture can reproduce that table.|Yes, any correlation is enough.|Yes, whenever single-system counts are equal.','An incoherent mixture can have identical joint populations in this basis.','Ask whether phases are constrained by these counts.'),
   controls:[['Weight of A positive pair',[0,.25,.5,.75,1]],['Pair pattern',['Same signs','Opposite signs']]],
   trials:[probe('Use same signs with weight zero.',0,0),probe('Share weight equally.',2,0),probe('Keep equal weights but switch the pairing.',2,1)],
   observe(a,b){
     const p=a/4,cells=b?[0,p,1-p,0]:[p,0,0,1-p],purity=p*p+sq(1-p),det=Math.sqrt(p*(1-p));
     return result({p,b,cells,purity,det},[['Absolute determinant',fix(det)],['Reduced purity',fix(purity)],['State given pure input',det===0?'Product':'Entangled'],['A positive',pct(p)]],
       'The source is specified to be pure with real nonnegative amplitudes. The two allowed pairs have amplitudes √p and √(1 − p). A pure product has a rank-one amplitude table and zero determinant. Here the reduced state has purity p² + (1 − p)². A mixed source would require another test.','The diagram gives probabilities. Take square roots for this specified positive-amplitude model. Compare the endpoints with the midpoint.');
   },
   film:[[4,0],[3,0],[2,0],[2,1]],
   paint:({p,b,cells,purity},s)=>[b?'Opposite signs':'Same signs',s.intro?'Probability table':'Reduced purity '+fix(purity),jointTable(cells,s)],
   guide:[number('At equal weights in this pure pair, what is the reduced purity?',.5,'ratio','Two squared halves add to one half.','Use p² + (1 − p)².')],
   transfer(i){
     const n=i+2,k=i%4+1;
     return specimen('A pure source has two nonzero diagonal amplitudes. The probability weights have ratio '+n+' to '+k*n+'. The off-diagonal amplitudes vanish.',
       decimal('Find the reduced purity.',(1+k*k)/sq(1+k),'ratio','Normalize both probabilities and sum their squares.','The supplied ratio is for probabilities, not amplitude magnitudes.'),
       opts(i,'Can this specified pure pair factorize?','No, the determinant is nonzero.|Yes, the two weights need not match.|Yes, all diagonal states factorize.','A diagonal two-by-two amplitude table with both entries nonzero has rank two.','Use the pure-state criterion.'));
   },
   advanced(i){
     const n=i+2,k=i%3+2;
     return specimen('A pure pair has a raw amplitude matrix with rows ('+n+', '+k*n+') and (1, '+k+'). Divide by the raw norm before predicting probabilities.',
       number('What is the raw squared norm?',(n*n+1)*(k*k+1),'squared units','Add the four squared entries.','Normalization uses the whole matrix.'),
       opts(i,'What does the amplitude matrix imply?','It factors because one row is a multiple of the other.|It is entangled because all entries are nonzero.|It cannot be normalized.','The two rows are proportional. The nonzero matrix has rank one even after normalization.','Compare row ratios instead of counting nonzero entries.'));
   }
 });
 lesson('63',{
   title:'The unobserved record',goal:'Model loss of interference when path information spreads into an unmeasured environment.',
   lines:['Each path leaves an environmental record.','Sometimes the records are nearly identical.','Sometimes they distinguish the paths perfectly.','Follow the interference contrast as they separate.'],
   prediction:opts(1,'A balanced superposition leaves orthogonal records in an environment we do not measure. What happens to port interference?','The interference term vanishes.|One path is physically removed.|Both output counters must stay dark.','Tracing over orthogonal records removes the cross term in the detector probability.','Consider the overlap of the two records.'),
   reason:opts(1,'Does a flat phase scan alone prove that the environment recorded the path?','No, uncontrolled phase averaging can also flatten the scan.|Yes, every flat trace uniquely identifies the environment.|Yes, phase instability creates only perfect fringes.','Different physical mechanisms can give identical reduced statistics.','Consider an alternative explanation for lost contrast.'),
   controls:[['Environment overlap',[0,.25,.5,.75,1]],['Relative phase',['0','π/2','π','3π/2']]],
   trials:[probe('Use identical records at zero phase.',4,0),probe('Reduce overlap to 0.5.',2,0),probe('Keep overlap fixed and reverse the phase.',2,2)],
   observe(a,b){
     const g=a/4,t=b*pi/2,p=(1+g*Math.cos(t))/2,purity=(1+g*g)/2;
     return result({g,t,p,b,purity},[['Each path population','50%'],['Off-diagonal magnitude',g/2],['Port A',pct(p)],['Reduced purity',fix(purity)],['Visibility',g]],
       'For equal path amplitudes and a real record overlap g from 0 to 1, tracing out the records multiplies the off-diagonal magnitude by g. PA = (1 + g cos φ)/2, while each path population stays one half. In this model visibility equals g.','Watch the phase response contract around half. Compare a change of phase at fixed overlap with a change of overlap alone.');
   },
   film:[[4,0],[3,1],[1,2],[0,3]],
   paint:({g,t,p,b},s)=>{
     const p0=grid(360,100),X=360*s.glide;
     return ['Overlap '+g+' · phase '+phase(2*b),s.intro?'Port A percent vs degrees':'Port A '+pct(p),
       p0.chart+plot(p0,x=>100*bright(x*pi/180),0,360,Gray,3,'10 6')+
       plot(p0,x=>50*(1+g*Math.cos(x*pi/180)),0,360,Cyan,6)+
       (s.intro?beacon(...p0.pos(X,50*(1+g*Math.cos(X*pi/180))),Gold):diamond(...p0.pos(90*b,100*p),13,Gold))];
   },
   guide:[number('With overlap 0.5 and relative phase zero, what percent is predicted at A?',75,'%','At zero phase the cosine is one. Half of 1.5 is 0.75.','Use the overlap only on the cosine term.')],
   transfer(i){
     const n=i+2,k=i%4+1;
     return specimen('A balanced apparatus has real record overlap '+k+'/4 and receives '+8*n+' photons per setting. Use PA = (1 + g cos φ)/2.',
       number('Find the expected A count at phase zero.',n*(4+k),'clicks','The cosine equals one at this setting.','Multiply the probability by one exposure.'),
       number('Find the expected A count at phase π.',n*(4-k),'clicks','The cosine changes sign at half a turn.','Keep the overlap fixed.'));
   },
   advanced(i){
     const n=i+2,k=i%3+1;
     return specimen('At equal exposures, exact mean counts in a balanced scan are '+n*(4+k)+' at maximum and '+n*(4-k)+' at minimum. Assume the only imperfection is path recording with real overlap g. Visibility = (maximum − minimum)/(maximum + minimum).',
       number('Infer the record overlap.',k/4,'ratio','In this model visibility is exactly the overlap.','Form the contrast from the two counts.'),
       number('Infer the reduced purity.',(1+sq(k/4))/2,'ratio','For equal populations the purity is (1 + g²)/2.','Square the overlap before averaging with one.'));
   }
 });
 const preparations=['Coherent sum','Coherent difference','Equal mixture'];
 const analyzers=['Z and Z','X and X','Z and X'];
 lesson('64',{
   title:'A pattern only pairs reveal',goal:'Distinguish coherent and mixed preparations with identical individual statistics by comparing joint detections in two bases.',
   lines:['Each local counter looks evenly split.','Keep the partners linked by trial.','Change both analyzers to another basis.','Which preparation fits the paired records?'],
   prediction:opts(2,'Can identical individual probabilities hide different joint predictions?','Yes, the correlation can differ.|No, the marginals fix every pair.|No, each particle knows the other detector setting.','Many joint tables share the same row and column sums.','Imagine equal local results paired in opposite ways.'),
   reason:opts(1,'Why compare a second measurement basis?','The first can miss a relative phase between joint components.|It forces every result to agree.|It turns a mixed source into a pure one.','The sum and difference states have the same original-basis populations. Another basis reveals interference between the pair amplitudes.','Check whether the candidate predictions differ in the chosen basis.'),
   controls:[['Source preparation',preparations],['Analyzer pair',analyzers]],
   trials:[probe('Measure the coherent sum in Z and Z.',0,0),probe('Switch both analyzers to X.',0,1),probe('Test the mixture in X and X.',2,1),probe('Try the coherent difference there.',1,1)],
   observe(a,b){
     // Change bases on both factors. The mixed source sums probabilities,
     // whereas a pure superposition sums the two branch amplitudes first.
     const H=Math.SQRT1_2,z=[[1,0],[0,1]],x=[[H,H],[H,-H]],A=b===1?x:z,B=b===0?z:x;
     const expected=seq(4,j=>{
       const u=A[j>>1][0]*B[j%2][0],v=A[j>>1][1]*B[j%2][1];
       return a===2?(u*u+v*v)/2:sq(u+(a?-v:v))/2;
     });
     const coins=drawClicks(64,.5,510+a*9+b),flips=drawClicks(64,marginal(expected).match,11039+a*71+b);
     const {left,right,match}=marginal(expected),cells=[0,0,0,0];
     coins.forEach((_,j)=>{
       const first=coins[j],same=Boolean(flips[j]);
       cells[2*first+(same?first:1-first)]++;
     });
     const agree=marginal(cells).match;
     return result({a,b,expected,cells,left,right,match,agree},[['Predicted A positive',pct(left)],['Predicted B positive',pct(right)],['Predicted agreement',pct(match)],['Measured agreement',agree+' of 64'],['A+ B+ / A+ B−',cells[0]+' / '+cells[1]],['A− B+ / A− B−',cells[2]+' / '+cells[3]]],
       'The pure sources are the normalized sum or difference of the Z pairs ++ and −−. The mixture chooses one pair at random with equal probability. X projects each site onto the normalized sum or difference of its Z states. The table shows fixed simulated counts for 64 fresh pairs. Compare candidate predictions, not just a finite discrepancy.','Read A down the rows and B across the columns. Which settings distinguish the sources despite equal local probabilities?');
   },
   film:[[0,0],[0,2],[1,1],[2,1]],
   paint:({a,b,cells,agree},s)=>[preparations[a]+' · '+analyzers[b],s.intro?'Joint counts · 64 trials':agree+' matching pairs of 64',jointTable(cells,s,true)],
   guide:[number('For the equal mixture measured in X and X, what percent of pairs should agree on average?',50,'%','Each Z product branch gives independent fair X results. Two of the four equally likely pairs agree.','Compare the diagonal cells in the expected table.')],
   transfer(i){
     const n=i+2,k=i%3+1;
     return specimen('Two candidate sources give fair local counts. In the X basis one always gives matching pairs. The other matches with probability one half. A run of '+4*n+' pairs contains '+k*n+' mismatches. Assume perfect detectors and exact candidate predictions.',
       number('How many matches were observed?',n*(4-k),'pairs','Subtract mismatches from the total.','Use the observed records.'),
       opts(i,'Which inference is justified among these two models?','The always-matching model is excluded.|Both are excluded by any mismatch.|The always-matching model is confirmed.','An impossible result rejects the first model. The second assigns nonzero probability to this finite record.','Distinguish impossible from unexpected.'));
   },
   advanced(i){
     const n=i+2,k=i%3+1;
     return specimen('An ideal source mixes a coherent sum and a coherent difference. In X and X the sum always matches while the difference always disagrees. An exact mean of '+k*n+' matching pairs is observed per '+4*n+' trials. Both preparations always match in Z and Z.',
       number('Infer the coherent-sum share in percent.',25*k,'%','The X agreement probability is the fraction prepared as the coherent sum.','Weight the two conditional agreement probabilities.'),
       opts(i,'Could Z agreement alone identify that share?','No, both components predict identical Z agreement.|Yes, it identifies the coherent sum.|Yes, every Z mismatch marks the difference.','In the original basis both components have the same probabilities.','Look for a measurement distinguishing their relative phase.'));
   }
 });
})(typeof window==='undefined'?globalThis:window);
