/* Thermodynamics • Observatory instruments. Each mission is a deterministic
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
 const Cyan='#73f1df',Gold='#ffca73',White='#eef9ff',Gray='#91acc9',Rose='#ffa095';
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
   const id='thermal'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="650" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#354568"/><stop offset=".62" stop-color="#19213c"/><stop offset="1" stop-color="#050914"/></radialGradient>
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
   const id='U02-P02-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Thermodynamics',experiment,draw,
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i))};
 }

 function arrow(x,y,u,v,col=Cyan,width=5){
   const length=Math.hypot(u-x,v-y);
   if(length<1)return dot(x,y,4,col);
   const a=(u-x)/length,b=(v-y)/length,h=Math.min(14,.38*length);
   return line(x,y,u-a*h*.6,v-b*h*.6,col,width)+poly([[u,v],[u-h*a+.55*h*b,v-h*b-.55*h*a],[u-h*a-.55*h*b,v-h*b+.55*h*a]],col);
 }

 const gasR=8.314, sigma=5.670374419e-8;
 const temp=(x,y,T,scale,hot=true)=>{
   const color=hot?Gold:Cyan,h=scale*140;
   return rect(x-17,y,34,177,'@metal',16,White)+rect(x-8,y+11,16,155,'#061120',7)+
     rect(x-7,y+160-h,14,h+10,color,6)+dot(x,y+172,25,'@metal',White)+dot(x,y+172,17,color)+
     many(6,j=>line(x+24,y+20+28*j,x+40,y+20+28*j,Gray,3))+txt(x,y+237,T,color,30);
 };
 function block(x,y,w,h,color){
   return poly([[x,y],[x+17,y-14],[x+w+17,y-14],[x+w,y]],'@metal',color)+
     poly([[x+w,y],[x+w+17,y-14],[x+w+17,y+h-14],[x+w,y+h]],'#0a1d33',color)+
     rect(x,y,w,h,'@metal',4,color,4)+rect(x+8,y+8,w-16,h-16,color+'28',2)+
     many(2,i=>dot(x+17+i*(w-34),y+17,5,'#071729',White,1)+dot(x+17+i*(w-34),y+h-17,5,'#071729',White,1));
 }
 function particles(x,y,w,h,n,T,s){
   // Representative dots reflect from the illustration boundary. Their speed
   // only encodes relative thermal agitation, not a molecular trajectory.
   const reflect=t=>1-Math.abs(1-((t%2+2)%2)),t=s.intro?s.f*Math.sqrt(T/300):0;
   return many(n,j=>{
     const a=x+12+(w-24)*reflect(.21+.63*j+.55*t*Math.cos(2.4*j)),
       b=y+12+(h-24)*reflect(.71+.33*j+.76*t*Math.sin(2.4*j+.3));
     return dot(a,b,7,T>320?Gold:Cyan,'#12223c',2)+dot(a-2,b-2,2,White);
   });
 }
 function heatArrow(x,y,u,col,s){
   return arrow(x,y,u,y,col,7)+dot(x+(u-x)*(.12+.7*s.glide),y,8,White);
 }
 // 01 • Thermometry
 lesson('11',{
   title:'The same thermometer',goal:'Distinguish an intensive temperature from a total internal energy using a monatomic ideal gas.',
   lines:['Two chambers show the same temperature.','One contains twice as much gas.','Watch the particles inside each chamber.','Must their total energies also match?'],
   prediction:opts(0,'Two samples of the same monatomic ideal gas have the same temperature. B has twice as many atoms. Which has greater thermal internal energy?','B.|A.|They must be equal.','The average translational energy per atom is identical, but B contains twice as many atoms.','Compare an average with a total.'),
   reason:opts(2,'Which temperature belongs in the ideal-gas energy formula?','Absolute temperature in kelvin.|Degrees Celsius counted from freezing.|A temperature difference from room temperature.','The model is proportional to thermodynamic temperature with its zero at absolute zero.','Check the reference zero of the scale.'),
   controls:[['Temperature in kelvin',[250,300,350,400]],['Amount in B, mol',[1,2,3]]],
   trials:[probe('Use 300 K and equal amounts.',1,0),probe('Double B at the same temperature.',1,1),probe('Keep B at two moles and raise both to 400 K.',3,1)],
   observe(a,b){
     const T=250+50*a,n=b+1,U=1.5*gasR*T;
     return result({T,n,U},[['Common temperature',T+' K or '+fix(T-273.15)+' °C'],['A · one mole',fix(U)+' J'],['B · '+n+' mol',fix(n*U)+' J'],['B divided by A',n]],
       'For a classical dilute monatomic gas, model the translational internal energy as U = 3nRT/2, using R ≈ 8.314 J/(mol K). The dots stand for equal amounts of gas. The chambers are held at the same temperature.','Vary the amount independently of the temperature. Compare total energy and energy per mole.');
   },
   film:[[1,0],[1,1],[2,1],[0,1]],
   paint:({T,n,U},s)=>['Both chambers · '+T+' K',s.intro?'Compare the particle counts':'A  '+fix(U/1000)+' kJ    B  '+fix(n*U/1000)+' kJ',
      panel(68,98,302,244)+panel(430,98,302,244)+particles(78,112,282,155,10,T,s)+particles(440,112,282,155,n*10,T,s)+
      txt(219,316,'A · 1 mol',Cyan)+txt(581,316,'B · '+n+' mol',Gold)],
   guide:[number('At the same temperature, how many times the internal energy of A does three-mole B contain?',3,'times','The shared factor 3RT/2 cancels in the ratio.','Compare the amounts directly.')],
   transfer(i){
     const n=i+2,u=3+i%4;
     return specimen('One mole of a monatomic ideal gas contains '+u+' kJ of translational energy. Another sample of '+n+' mol is at the same temperature.',
       number('What is its translational energy?',n*u,'kJ','Every mole contributes the same thermal energy.','Scale the one-mole value by amount.'),
       opts(i,'How do the mean kinetic energies per atom compare?','Equal.|Higher in the larger sample.|Higher in the smaller sample.','The mean depends on the common absolute temperature.','Consider a single atom on average.'));
   },
   advanced(i){
     const n=i%3+2,T=250+i,f=i%4+1;
     return specimen('For the same monatomic ideal gas, compare one mole at '+T*n*f+' K with '+n+' mol at '+T+' K. Use the ideal model throughout.',
       number('Find the ratio of the first total thermal energy to the second.',f,'ratio','Total energy follows the product of amount and absolute temperature.','Compare products nT.'),
       number('Find the ratio of their mean translational energies per atom in the same order.',n*f,'ratio','Mean translational energy is proportional to T.','Leave amount out of the per-atom ratio.'));
   }
 });
 lesson('12',{
   title:'The contact switch',goal:'Distinguish thermal equilibrium from equal readings caused by a disconnected path or inadequate observation time.',
   lines:['A warm block faces a cooler block.','An insulating gap keeps them apart.','Close the link and follow both readings.','When will net heat transfer vanish?'],
   prediction:opts(2,'Two insulated blocks at different temperatures exchange no heat across an ideal barrier. Does that prove thermal equilibrium with each other?','No, the barrier prevents a test.|Yes, no transfer always means equilibrium.|Yes, both temperatures must match.','Allow thermal contact. A temperature difference then drives net transfer.','Distinguish equal temperatures from blocked exchange.'),
   reason:opts(1,'For two bodies in passive thermal contact, what stops the net heat flow at equilibrium?','Their temperatures agree.|Their masses agree.|Their internal energies both vanish.','Microscopic exchanges can continue while the net transfer is zero.','Look at the temperature difference.'),
   controls:[['Thermal link',['Open circuit','1 W/K','2 W/K']],['Elapsed seconds',[0,25,50,100]]],
   trials:[probe('Wait fifty seconds without contact.',0,2),probe('Connect at one watt per kelvin.',1,2),probe('Double the link strength.',2,2)],
   observe(a,b){
     const t=[0,25,50,100][b],gap=60*Math.exp(-2*a*t/100),A=50+gap/2,B=50-gap/2;
     return result({g:a,t,A,B,gap},[['First block',fix(A)+' °C'],['Second block',fix(B)+' °C'],['Temperature gap',fix(gap)+' K'],['Net power A to B',fix(a*gap)+' W']],
       'Two blocks with heat capacities 100 J/K start at 80 and 20 °C. The pair is insulated from outside. For conductance G the gap decays as 60 exp(−2Gt/100) kelvin. Exact equality is approached asymptotically for positive G.','Separate the effect of elapsed time from the strength of the link.');
   },
   film:[[0,0],[0,1],[1,2],[2,3]],
   paint:({g,t,A,B},s)=>{
     const d=s.intro?30*Math.exp(-2*g*t*s.glide/100):A-50;
     return ['Link '+g+' W/K · time '+t+' s',s.intro?'Watch both temperatures':'A '+fix(A)+' °C   B '+fix(B)+' °C',
       block(83,154,187,147,Gold)+block(511,154,187,147,Cyan)+
       rect(279,217,228,22,g?'@metal':'#031021',6,Gray)+(g?heatArrow(302,227,488,Gold,s):line(364,206,426,247,Rose,6))+
       rect(113,276-(30+d),126,30+d,Gold,3)+rect(542,276-(30-d),126,30-d,Cyan,3)+
       (s.intro?line(92,106,92+595*s.glide,106,White,4):'')];
   },
   guide:[number('With contact maintained, what common temperature do these equal-capacity blocks approach?',50,'°C','Equal heat capacities make the equilibrium temperature their average.','The total energy stays fixed.')],
   transfer(i){
     const c=10+i,h=c+20+2*(i%4);
     return specimen('Two equal heat capacities at '+h+' and '+c+' °C are connected inside a perfectly insulated shell.',
       number('What temperature do they approach?',(h+c)/2,'°C','Energy lost by the warmer block equals energy gained by the cooler one.','Use the midpoint for equal heat capacities.'),
       opts(i,'What changes if the link conductance doubles?','The approach is faster with the same endpoint.|The final temperature doubles.|The initial temperature gap doubles.','Conductance changes the exchange rate without adding energy.','Compare rate with the conserved total.'));
   },
   advanced(i){
     const n=i+2;
     return specimen('A link between identical blocks halves their temperature difference every '+n+' seconds. The initial difference is 48 K.',
       number('When does the difference reach 6 K?',3*n,'s','Three halvings reduce 48 to 6.','Apply the half-time to the difference.'),
       opts(i,'Does this model reach zero difference at any finite time?','No, the exponential multiplier remains positive.|Yes, immediately after another half-time.|Yes, whenever the display rounds to zero.','Finite precision can mask a nonzero remainder.','Distinguish the recorded digits from the model.'));
   }
 });
 lesson('13',{
   title:'Equal heater pulses',goal:'Relate a measured temperature change to supplied heat, mass and specific heat capacity.',
   lines:['A heater sends identical energy pulses.','Change the mass inside the cup.','Try a material with greater heat capacity.','Which sample warms by fewer degrees?'],
   prediction:opts(1,'Give equal heat to two equal masses with no losses or phase change. Which warms less?','The higher specific heat sample.|The lower specific heat sample.|Both always warm equally.','In ΔT = Q/(mc), increasing c reduces the rise.','Separate supplied energy from temperature response.'),
   reason:opts(1,'Which quantity describes heat capacity per kilogram?','Specific heat capacity.|Temperature.|Heating power.','Specific heat has units J/(kg K). Multiplying by mass gives heat capacity in J/K.','Check what is measured per unit mass.'),
   controls:[['Sample mass in kg',[.25,.5,1]],['Specific heat in J/(kg K)',[400,800,1600]]],
   trials:[probe('Use half a kilogram at 400.',1,0),probe('Double the specific heat.',1,1),probe('Double the mass too.',2,1)],
   observe(a,b){
     const m=2**a/4,c=400*2**b,C=m*c,rise=2000/C;
     return result({m,c,C,rise},[['Heater pulse','2,000 J'],['Sample heat capacity',C+' J/K'],['Rise',rise+' K'],['From 20 °C',20+rise+' °C']],
       'Each simulated sample absorbs the entire 2,000 J pulse. The cup has negligible heat capacity and the material has constant c with no phase change. Under these conditions Q = mcΔT. A kelvin of change equals one Celsius degree of change.','Change only mass, then only specific heat. Find two combinations with equal heat capacity.');
   },
   film:[[0,0],[1,0],[1,1],[2,2]],
   paint:({m,c,C,rise},s)=>{
     const h=36+142*m,d=rise*(s.intro?s.glide:1);
     return ['Mass '+m+' kg · c = '+c,s.intro?'Equal pulses · compare rises':'Capacity '+C+' J/K · rise '+rise+' K',
       panel(154,101,289,230)+rect(173,307-h,251,h,'#22596c',6,Cyan)+
       curve(seq(24,j=>[179+10*j,287+(j%2?10:-10)]),Gold,7)+
       many(5,j=>dot(196+49*j,278-(h-28)*((s.glide+j*.2)%1),5,Gold))+
       temp(572,112,fix(20+d)+' °C',(20+d)/42)];
   },
   guide:[number('For half a kilogram at 800 J/(kg K), find the temperature rise.',5,'K','Heat capacity is 400 J/K, so 2,000 joules raises it by five kelvin.','Multiply mass and specific heat first.')],
   transfer(i){
     const n=i+2,c=300+50*(i%5);
     return specimen('A two-kilogram sample with specific heat '+c+' J/(kg K) absorbs '+2*c*n+' J with negligible losses and no phase change.',
       number('What is its temperature rise?',n,'K','Divide absorbed heat by total heat capacity.','Use both kilograms.'),
       opts(i,'If half the energy heats the cup instead, what happens?','The sample rise halves.|The sample rise doubles.|The sample rise is unchanged.','Only energy reaching this sample contributes to its rise.','Draw the sample boundary.'));
   },
   advanced(i){
     const c=400+10*i,h=100+20*(i%4);
     return specimen('A sample of 0.5 kg and a cup of heat capacity '+h+' J/K warm together by 4 K after absorbing '+4*(c/2+h)+' J. No other losses occur.',
       number('Find the sample specific heat.',c,'J/(kg K)','First infer the combined heat capacity. Subtract the cup capacity, then divide by sample mass.','Separate the cup contribution.'),
       opts(i,'What bias results from ignoring the cup?','The inferred specific heat is too high.|It is too low.|The estimate is unchanged.','Attributing the cup energy to the sample inflates its apparent heat requirement.','Compare the sample energy with the supplied energy.'));
   }
 });
 lesson('14',{
   title:'Calorimeter rendezvous',goal:'Predict the common temperature of unequal heat capacities and verify energy conservation.',
   lines:['Two samples share an insulated chamber.','The warm one gives up energy.','The cooler one gains that energy.','Where should their readings finally meet?'],
   prediction:opts(2,'A warm block has three times the heat capacity of the cool block. Which starting temperature is closer to their final equilibrium?','The warm starting temperature.|The cool starting temperature.|Both are equally close.','The larger heat capacity changes temperature less for the same transferred energy.','Use equal magnitudes of heat exchanged.'),
   reason:opts(0,'What makes the weighted equilibrium calculation valid here?','The pair exchanges no energy with the room.|Both blocks have the same mass.|The warm block keeps its initial temperature.','For an isolated pair without work, the energy changes add to zero.','Identify where energy could cross the boundary.'),
   controls:[['Warm capacity in J/K',[100,200,300]],['Cool capacity in J/K',[100,200,300]]],
   trials:[probe('Double the warm capacity only.',1,0),probe('Double the cool capacity too.',1,1),probe('Keep the warm at 200 and raise the cool to 300.',1,2)],
   observe(a,b){
     const A=100*(a+1),B=100*(b+1),T=(80*A+20*B)/(A+B),q=A*(80-T);
     return result({A,B,T,q},[['Equilibrium',fix(T)+' °C'],['Warm block change',fix(-q)+' J'],['Cool block change',fix(B*(T-20))+' J'],['Net change','0 J']],
       'The warm block starts at 80 °C and the cool one at 20 °C. With constant heat capacities and no external heat, work or phase change, A(80 − T) = B(T − 20). Solve for T as a capacity-weighted mean.','Try the heavier thermal load on each side. Verify the opposite signed energies.');
   },
   film:[[0,0],[1,0],[1,1],[2,1]],
   paint:({A,B,T,q},s)=>{
     const f=s.intro ? .8*s.glide : 1;
     return ['Capacities '+A+' and '+B+' J/K',s.intro?'Follow equal energy transfers':'Meet at '+fix(T)+' °C · '+fix(q)+' J',
       block(126,172,125,128,Gold)+block(532,172,125,128,Cyan)+
       many(A/100,i=>line(156+i*35,204,156+i*35,270,Gold,12))+many(B/100,i=>line(562+i*35,204,562+i*35,270,Cyan,12))+
       heatArrow(284,232,516,Gold,s)+txt(184,128,fix(80+(T-80)*f)+' °C',Gold,30)+txt(603,128,fix(20+(T-20)*f)+' °C',Cyan,30)];
   },
   guide:[number('With warm capacity 200 and cool capacity 100 J/K, what is the equilibrium?',60,'°C','The weighted mean is (200 × 80 + 100 × 20)/300.','Balance energy lost and gained.')],
   transfer(i){
     const c=i+10,n=i%3+2,t=c+12*(n+1);
     return specimen('An isolated pair starts at '+t+' °C for the warm sample and '+c+' °C for the cooler one. The warm capacity is '+n+' times the cool one. Both are constant.',
       number('Find the final equilibrium temperature.',c+12*n,'°C','With relative capacities '+n+' and 1, weight each initial temperature before dividing by their sum.','The warmer sample changes less.'),
       opts(i,'Which energy statement is required?','Energy changes have equal magnitude and opposite signs.|Temperature changes always match.|The two samples must have identical internal energies.','Energy is redistributed inside an isolated pair.','Compare both energy changes, not just temperature changes.'));
   },
   advanced(i){
     const n=2+i%4,A=100+10*i;
     return specimen('A '+A+' J/K block at 80 °C and an unknown block at 20 °C reach '+(80-60/(n+1))+' °C in isolation.',
       number('Find the capacity of the initially cool block. Round to 0.01 if needed.',A/n,'J/K','Equate the heat lost and gained, then divide by the cool block rise.','Write each temperature change with the correct sign.',.005),
       opts(i,'What if the warm block also heats the chamber?','Ignoring that loss overestimates the cool capacity.|It underestimates the cool capacity.|No bias is possible.','The warmer block supplied energy to two destinations. Assigning all of it to one inflates that capacity.','Consider how much heat actually entered the cooler block.'));
   }
 });

 // 02 • Transfer. Rates in this set are positive outward.
 const radiate=(T,E=1,A=1,S=300)=>E*sigma*A*(T**4-S**4);
 function rotor(x,y,angle){
   return dot(x,y,63,'@metal',Gray,4)+dot(x,y,53,'#0a1c31')+many(5,j=>{
     const a=angle+j*2*Math.PI/5,pt=(r,t)=>[x+r*Math.cos(a+t),y+r*Math.sin(a+t)];
     return poly([pt(9,0),pt(48,0),pt(45,.48),pt(18,.68)],Cyan,White);
   })+dot(x,y,12,'@metal',Gold);
 }
 lesson('21',{
   title:'The conducting bridge',goal:'Predict a steady conduction rate from geometry and temperature difference.',
   lines:['Two reservoirs hold fixed temperatures.','A metal bridge carries energy between them.','Try a longer path through the metal.','How does thickness change the transfer rate?'],
   prediction:opts(2,'Under fixed endpoint temperatures, double the length of a uniform conducting rod. What happens to its steady heat current?','It halves.|It doubles.|It stays fixed.','The same temperature drop over twice the length halves the gradient.','Compare drop per metre at fixed cross section.'),
   reason:opts(1,'Why can a larger cross section increase the heat current?','It provides more parallel paths.|It increases the path length.|It creates energy.','Sections in parallel carry heat across the same temperature difference.','Picture two identical rods side by side.'),
   controls:[['Rod length in centimetres',[10,20,40]],['Cross section in cm²',[5,10,20]]],
   trials:[probe('Try 20 cm and 5 cm².',1,0),probe('Double the cross section.',1,1),probe('Double the length too.',2,1)],
   observe(a,b){
     const L=10*2**a,A=5*2**b,P=100*A*1e-4*40/(L*.01);
     return result({L,A,P},[['Endpoint difference','40 K'],['Conductance',fix(P/40)+' W/K'],['Heat current',fix(P)+' W']],
       'The uniform rod has conductivity 100 W/(m K). With insulated sides, negligible contact resistance and steady conditions, P = kAΔT/L. One square centimetre equals 0.0001 m².','Try doubling area, then doubling length. Check the ratio A/L.');
   },
   film:[[0,0],[1,0],[2,0],[2,2]],
   paint:({L,A,P},s)=>{
     const width=144+L*7,h=26+2*A,x=400-width/2;
     return ['Length '+L+' cm · area '+A+' cm²',s.intro?'Fixed temperature drop':'Heat current '+fix(P)+' W',
       block(x-96,144,90,170,Gold)+block(x+width,144,90,170,Cyan)+rect(x,228-h/2,width,h,'@metal',4,White,3)+
       heatArrow(x+10,228,x+width-10,Gold,s)+txt(x-49,111,'60 °C',Gold,29)+txt(x+50+width,111,'20 °C',Cyan,29)];
   },
   guide:[number('At 20 cm length and 10 cm² area, what is the heat current?',20,'W','Use 0.2 m and 0.001 m² in the steady formula.','Convert the length and area separately.')],
   transfer(i){
     const n=i+2,k=20+i%5;
     return specimen('A slab has conductivity '+k+' W/(m K), area '+n+' m², thickness 0.5 m and fixed drop 10 K.',
       number('What is its steady heat transfer rate?',20*k*n,'W','Multiply conductivity, area and temperature drop. Divide by thickness.','Use Fourier conduction for a uniform slab.'),
       opts(i,'What if thickness and area are both tripled?','The rate stays fixed.|It triples.|It falls to one third.','The ratio of area to length is unchanged.','Track numerator and denominator together.'));
   },
   advanced(i){
     const r=i+2,k=i%3+1,watts=i%4+2;
     return specimen('Two layers in series have thermal resistances '+r+' and '+k+' K/W. A fixed temperature difference of '+watts*(r+k)+' K spans both.',
       number('What steady power passes through both?',watts,'W','Series resistances add and share one heat current.','Divide the total drop by the total resistance.'),
       number('How much of the drop belongs to the first layer?',watts*r,'K','Multiply common power by the first resistance.','Use the thermal analogue of a series circuit.'));
   }
 });
 lesson('22',{
   title:'The wind tunnel',goal:'Use a measured convection coefficient to predict heat transfer to a moving fluid.',
   lines:['Air sweeps across a warm panel.','The moving fluid carries energy away.','Change the airflow without changing area.','How does the initial cooling rate respond?'],
   prediction:opts(0,'At fixed area and temperature difference, what happens when the convection coefficient doubles?','The initial heat current doubles.|The panel temperature doubles instantly.|The fluid stops exchanging energy.','P = hAΔT is proportional to h for fixed A and ΔT.','Separate the current from the stored energy.'),
   reason:opts(2,'Why specify the bulk fluid temperature?','It sets the driving temperature difference.|It sets the material mass.|It removes the need for a surface area.','Convection depends on surface temperature relative to the fluid away from the boundary.','Which two temperatures differ?'),
   controls:[['Measured h in W/(m² K)',[5,15,30]],['Panel temperature in °C',[20,40,60,80]]],
   trials:[probe('Use h = 5 at 60 °C.',0,2),probe('Raise h to 30 at 60 °C.',2,2),probe('Keep h = 30 and match room temperature.',2,0)],
   observe(a,b){
     const h=[5,15,30][a],T=20+20*b,P=h*.2*(T-20);
     return result({h,T,P},[['Bulk air','20 °C'],['Surface area','0.2 m²'],['Initial convective power',P+' W'],['Initial cooling magnitude',fix(P/600)+' K/s']],
       'The panel has heat capacity 600 J/K and a uniform temperature. The fitted convection coefficient h accounts for the flow and surface conditions. The model isolates convection and uses P = hA(T − Tair).','Change h at fixed temperature. Then hold h fixed and remove the temperature difference.');
   },
   film:[[0,2],[1,2],[2,2],[2,1]],
   paint:({h,T,P},s)=>['Panel '+T+' °C · h = '+h,s.intro?'Follow the airflow':'Convective power '+P+' W',
     rotor(136,213,s.glide*h/3)+block(249,270,417,67,T===20?Cyan:Gold)+
     many(3,j=>line(226,141+j*46,712,141+j*46,Gray,2,'10 8')+
       many(h===5?2:h===15?4:6,k=>diamond(228+480*((s.glide+j*.25+k/(h===5?2:h===15?4:6))%1),141+j*46,9,Cyan)))],
   guide:[number('At h = 30 with panel at 60 °C and air at 20 °C, find the initial power.',240,'W','30 × 0.2 × 40 = 240.','Use the surface to air difference.')],
   transfer(i){
     const k=i+8,n=2+i%4;
     return specimen('A panel of area '+n+' m² is ten kelvin above the moving fluid. The measured coefficient is '+k+' W/(m² K).',
       number('Find heat transfer per second.',10*k*n,'W','Multiply h, area and the ten-kelvin difference.','The coefficient applies to each square metre.'),
       opts(i,'Can this coefficient be reused for any other fluid without evidence?','No, flow and fluid properties affect it.|Yes, only the panel matters.|Yes, it is a universal constant.','The coefficient summarizes transport under specific conditions.','Identify which conditions were calibrated.'));
   },
   advanced(i){
     const k=i+5,c=i%3+2;
     return specimen('A body of heat capacity '+100*c+' J/K cools at '+k+' K/min in a convection-only model. Its area is 1 m² and it is 10 K above the air.',
       number('Infer h. Round to two decimals if needed.',c*k/6,'W/(m² K)','Convert kelvin per minute to kelvin per second. Multiply by heat capacity and divide by ten.','Power is measured per second.',.005),
       opts(i,'What if some cooling was actually radiative?','This procedure overestimates h.|It underestimates h.|The estimate is unaffected.','Assigning all observed loss to convection exaggerates its share.','Separate the pathways.'));
   }
 });
 lesson('23',{
   title:'Exchange across a vacuum',goal:'Distinguish thermal emission from net radiative exchange with the surroundings.',
   lines:['A hot surface faces a cold enclosure.','Even the enclosure radiates back.','Remove every gas particle between them.','Which transfer mechanism can still operate?'],
   prediction:opts(0,'Which process can transfer energy across a vacuum between separated surfaces?','Thermal radiation.|Convection through air.|Conduction along a connecting solid.','Electromagnetic radiation needs no intervening matter.','The surfaces have no contact.'),
   reason:opts(2,'At equal nonzero temperatures, what happens to radiative exchange?','Emission continues with zero net transfer.|Both bodies stop emitting.|Only the larger body emits.','In thermal equilibrium the absorbed and emitted powers match.','Compare both directions of transfer.'),
   controls:[['Surface in kelvin',[250,300,350,400]],['Emissivity',[.2,.5,1]]],
   trials:[probe('Use an ideal black surface at 300 K.',1,2),probe('Raise it to 400 K.',3,2),probe('Keep 400 K and halve emissivity.',3,1)],
   observe(a,b){
     const T=250+50*a,e=[.2,.5,1][b],P=radiate(T,e),out=e*sigma*T**4;
     return result({T,e,P},[['Emitted',fix(out)+' W'],['Absorbed',fix(out-P)+' W'],['Net outward',fix(P)+' W']],
       'A one-square-metre gray surface faces a large black enclosure at 300 K. With unit view factor, P = εσA(T⁴ − 300⁴) for absolute temperatures. Use σ ≈ 5.6704 × 10⁻⁸ W/(m² K⁴). Negative net power means absorption wins.','Compare both powers at equal temperature, then change only the emissivity.');
   },
   film:[[3,2],[2,1],[1,2],[3,0]],
   paint:({T,e,P},s)=>['Surface '+T+' K · ε = '+e,s.intro?'Exchange in both directions':'Net outward '+fix(P)+' W',
     block(89,132,97,193,Gold)+block(594,132,97,193,Cyan)+
     many(2,j=>{const y=173+j*95,col=j?Cyan:Gold,amp=6+e*8*(j?1:(T/300)**2);
       return curve(seq(101,i=>[210+i*3.72,y+amp*Math.sin(i*.34+(j?1:-1)*Math.PI*2*s.f)]),col,5)+
         arrow(j?440:357,y+38,j?357:440,y+38,col);
     })],
   guide:[number('At fixed temperatures, what fraction of the black surface net power remains when emissivity is 0.5?',.5,'fraction','The net expression is proportional to emissivity.','Keep both temperatures fixed.')],
   transfer(i){
     const n=i%3+2,A=1+i;
     return specimen('A gray surface of area '+A+' m² increases from 300 K to '+300*n+' K at fixed emissivity. Consider emitted power only.',
       number('By what factor does emission increase?',n**4,'times','Raise the ratio of absolute temperatures to the fourth power.','Use kelvin and keep area and emissivity fixed.'),
       opts(i,'Does the same factor generally apply to net power in a warm enclosure?','No, incoming radiation also contributes.|Yes, the surroundings never radiate.|Yes, the net equals emission.','Net power subtracts the absorbed contribution.','Separate outgoing from net power.'));
   },
   advanced(i){
     const n=i+3;
     return specimen('At fixed temperatures a gray panel of area '+2*n+' m² and emissivity 0.25 loses the same net power as another of emissivity 0.5. Use identical large enclosures and a positive temperature difference.',
       number('Find the second area.',n,'m²','Equal power implies equal products of area and emissivity.','Cancel the identical temperature factor.'),
       opts(i,'Could one net power reading identify both area and emissivity without further data?','No, many products agree.|Yes, the fourth power separates them.|Yes, all surfaces are black.','Area and emissivity appear as one product.','Look for independent equations.'));
   }
 });
 // RK4 with a 2 s bound. Reuse the common 300 s cooling trace while scrubbing.
 const coolingTable=[400];
 function radiativeStep(T,h){
   const rate=v=>-radiate(v,1,.5)/1000;
   const a=rate(T),b=rate(T+h*a/2),c=rate(T+h*b/2),d=rate(T+h*c);
   return T+h*(a+2*b+2*c+d)/6;
 }
 function cool(mode,test,seconds){
   if(mode!==2){
     const G=mode===0?2:[2,4,0][test];
     return 300+100*Math.exp(-G*seconds/1000);
   }
   const n=Math.floor(seconds/2);
   for(let j=coolingTable.length;j<=n;j++)coolingTable.push(radiativeStep(coolingTable[j-1],2));
   return radiativeStep(coolingTable[n],seconds-2*n);
 }
 lesson('24',{
   title:'Which path cooled it?',goal:'Use controlled changes to distinguish mechanisms when baseline cooling curves coincide.',
   lines:['Two cooling traces overlap almost perfectly.','One rig has a conducting link.','Another loses energy through moving gas.','Which intervention could separate those explanations?'],
   prediction:opts(0,'Can an exponential cooling trace alone identify convection uniquely?','No, a linear conducting link can match it.|Yes, all exponentials prove convection.|Yes, radiation always has that exact form.','A constant conductance and a fixed convection coefficient can give identical rates.','Compare the equations before naming a mechanism.'),
   reason:opts(0,'Which change selectively tests the modeled gas pathway?','Change gas flow while preserving the solid link.|Heat every sample by a different amount.|Use unrelated materials.','Vary one mechanism at a time.','Keep all other parameters fixed.'),
   controls:[['Isolated pathway',['Solid link','Gas only','Radiation only']],['Test',['Baseline','Fan doubles h','Remove gas']]],
   trials:[probe('View the gas baseline.',1,0),probe('Double the gas coefficient.',1,1),probe('Keep the fan but switch to the solid link.',0,1),probe('Remove the gas in radiation mode.',2,2)],
   observe(a,b){
     const T=cool(a,b,300),base=cool(a,0,300);
     return result({a,b,T,base},[['Initial body','400 K'],['Surroundings','300 K'],['After 300 s',fix(T)+' K'],['Change vs baseline',fix(T-base)+' K']],
       'Each rig has heat capacity 1,000 J/K and only the named loss. Solid and baseline gas conductance are 2 W/K. The fan doubles only the gas coefficient. Vacuum removes that term. A black patch of 0.5 m² models radiation by fourth-power exchange. Real rigs may combine losses.','Compare identical baselines before intervening. Which curve responds to the fan?');
   },
   film:[[0,0],[0,1],[1,1],[2,2]],
   paint:({a,b,T},s)=>{
     const p=grid(300,400,0,290),fn=t=>cool(a,b,t),x=s.intro?300*s.glide:300;
     return [['Solid','Gas','Radiation'][a]+' · '+['baseline','fan','vacuum'][b],s.intro?'Time (s) → temperature (K)':'At 300 s · '+fix(T)+' K',
       p.chart+plot(p,t=>cool(a,0,t),0,300,Cyan,8)+plot(p,fn,0,300,Gold,5,'13 9')+p.mark(x,fn(x),White,'box')];
   },
   guide:[opts(1,'Which isolated pathway changes when the fan doubles h?','Gas only.|Solid only.|Radiation only.','Only the gas coefficient responds in these controlled models.','Compare each fan run with its own baseline.')],
   transfer(i){
     const a=i+3,b=2+i%4;
     return specimen('With a fixed temperature difference, a rod and gas together remove '+(a+b)+' W. Doubling only the gas coefficient raises this to '+(a+2*b)+' W. No other paths exist.',
       number('Find the original gas contribution.',b,'W','The extra power is one copy of the original gas term.','Subtract the readings.'),
       number('What was conducted through the rod?',a,'W','Remove that original gas contribution from the first total.','Use the unchanged part of the balance.'));
   },
   advanced(i){
     const a=i+2,b=3+i%3,c=4+i%4;
     return specimen('A rig loses heat through a solid, gas and radiation at fixed temperatures. Total loss is '+(a+b+c)+' W. Removing gas leaves '+(a+c)+' W. Then halving emissivity leaves '+(a+c/2)+' W. Other conditions stay fixed.',
       number('What was the initial radiative loss?',c,'W','The second drop is half of the original radiative term.','Compare the last two readings.'),
       number('What is the unchanged solid contribution?',a,'W','Subtract the full radiative term from the vacuum reading before the coating change.','Eliminate paths one at a time.'));
   }
 });

 // 03 • States. A sealed cylinder and a hypothetical phase-change fluid.
 function piston(x,y,w,h,V,T,s){
   const len=(w-18)*V,head=x+9+len;
   return rect(x,y,w,h,'#0c243a',10,Gray,4)+rect(x+8,y+8,len,h-16,'#184764',4)+
     particles(x+8,y+8,len,h-16,16,T,s)+rect(head,y+1,16,h-2,'@metal',2,White,2)+
     rect(head+17,y+h/2-9,w+x-head+5,18,'@metal',4,Gray)+many(8,j=>line(x+9+(w-18)*j/8,y-12,x+9+(w-18)*j/8,y-5,Gray,3));
 }
 lesson('31',{
   title:'Pressure behind the piston',goal:'Use absolute temperature, gas amount and volume to predict the pressure of an ideal gas.',
   lines:['A sealed piston traps a gas.','Pull back to enlarge its chamber.','A heater changes the temperature independently.','Which settings could restore the pressure?'],
   prediction:opts(1,'One mole occupies twice its original volume at unchanged absolute temperature. What happens to ideal gas pressure?','It halves.|It doubles.|It stays fixed.','At fixed amount and temperature, PV is constant.','Track the product of pressure and volume.'),
   reason:opts(0,'Why use kelvin in this equation?','Temperature ratios must reference absolute zero.|Kelvin and Celsius ratios are identical.|Pressure is measured in degrees.','The ideal gas law uses thermodynamic temperature.','Think of moving the scale zero.'),
   controls:[['Gas temperature in K',[250,300,400,500]],['Volume in litres',[10,20,30]]],
   trials:[probe('Set 250 K and 10 L.',0,0),probe('Double the volume.',0,1),probe('Double the temperature as well.',3,1)],
   observe(a,b){
     const T=[250,300,400,500][a],V=10+10*b,P=gasR*T/V;
     return result({T,V,P},[['Sealed amount','1 mol'],['Volume',V+' L'],['Absolute pressure',fix(P)+' kPa'],['Product PV',fix(P*V)+' J']],
       'For a dilute gas in equilibrium use PV = nRT. With R = 8.314 J/(mol K), one kPa times one litre equals one joule. Each setting is an equilibrium state. The dots are illustrative.','Find two states with different volume and temperature but the same pressure.');
   },
   film:[[0,0],[0,2],[2,2],[3,1]],
   paint:({T,V,P},s)=>['One mole · '+V+' L · '+T+' K',s.intro?'Gas cylinder':'Pressure '+fix(P)+' kPa',
     piston(67,147,482,156,V/33,T,s)+temp(664,100,T+' K',(T-200)/300,T>300)],
   guide:[number('At 300 K in 10 L with one mole and R = 8.314 J/(mol K), what is the pressure?',249.42,'kPa','Divide nRT by the volume in litres for kPa.','Use the absolute temperature.')],
   transfer(i){
     const P=90+i,f=2+i%3;
     return specimen('An ideal gas at '+P+' kPa expands from 2 L to '+2*f+' L at constant temperature in a sealed chamber.',
       number('What final pressure follows? Round to 0.01 if needed.',P/f,'kPa','The pressure changes inversely with volume.','Compute the initial PV, then divide by the final volume.',.00501),
       opts(i,'What happens to the mean translational energy?','Unchanged.|It falls with pressure.|It increases with volume.','The molecular mean tracks temperature.','Which variable is controlled?'));
   },
   advanced(i){
     const f=2+i%3,T=225+i,n=i%4+2;
     return specimen('A vessel contains '+n+' mol at '+T+' K. Gas flows out until a fraction 1/'+f+' of the original amount remains. The volume and absolute pressure are restored to their original values. Assume ideal behavior.',
       number('What final temperature is required?',f*T,'K','With PV fixed, nT is constant.','Find the factor compensating for the smaller amount.'),
       number('How many moles escaped? Round to 0.01 if needed.',n*(1-1/f),'mol','Subtract the remaining amount from the initial amount.','The fraction refers to what remains.',.00501));
   }
 });
 const clamp=x=>Math.max(0,Math.min(1,x));
 lesson('32',{
   title:'Energy in the melt',goal:'Account separately for warming a pure material and changing its phase at fixed pressure.',
   lines:['A heater warms a crystalline sample.','The first liquid pockets begin forming.','More energy enters through the base.','What could a steady thermometer conceal?'],
   prediction:opts(1,'A pure solid and its liquid coexist in equilibrium at fixed pressure. What does gentle heating do first?','Melt more solid at constant temperature.|Raise temperature while preserving the mixture.|Lower temperature until all liquid freezes.','The latent energy changes phase proportions at the melting point.','Track the mass in each phase.'),
   reason:opts(2,'Why can equal temperatures hide different energy contents?','The phases can have different specific enthalpies.|The sample must have no mass.|The material destroys the added energy.','At a given pressure the liquid carries the extra enthalpy of fusion.','Consider the energy needed to melt one kilogram.'),
   controls:[['Heat added in kJ',[20,40,90,140,180]],['Mass in kg',[1,2]]],
   trials:[probe('Warm one kilogram with 40 kJ.',1,0),probe('Use 90 kJ on the same mass.',2,0),probe('Double the mass at 90 kJ.',2,1)],
   observe(a,b){
     const Q=[20,40,90,140,180][a],m=b+1,q=Q/m,T=q<40?280+q/2:300+Math.max(0,q-140)/4,x=clamp((q-40)/100);
     return result({Q,m,T,x},[['Energy per mass',q+' kJ/kg'],['Temperature',fix(T)+' K'],['Liquid mass',fix(m*x)+' kg'],['Solid mass',fix(m*(1-x))+' kg']],
       'At 100 kPa our model solid starts at 280 K. It takes 2 kJ/(kg K) to warm to 300 K, 100 kJ/kg to melt, then 4 kJ/(kg K) to warm the liquid. Heating is slow with no losses. The diagram shows a representative fraction by mass.','Find the energy needed before melting begins. Use only the remaining energy for fusion.');
   },
   film:[[0,0],[1,0],[2,0],[3,0]],
   paint:({Q,m,T,x},s)=>{
     const edge=312-182*x;
     return ['Sample '+m+' kg · heat '+Q+' kJ',s.intro?'Track the phase boundary':'Liquid mass '+fix(x*m)+' kg',
       panel(105,99,364,237)+rect(130,130,314,182,'#172a42')+rect(130,edge,314,182*x,'#2b9eaf91',1)+
       many(6,k=>many(9,j=>{const y=146+29*k,liquid=y>=edge;
         return diamond(147+j*35+(liquid?7*Math.sin(s.f*6+k*j+1):0),y+(liquid?6*Math.cos(s.f*7+j):0),10,liquid?Cyan:White);}))+
       line(130,edge,444,edge,Gold,4)+rect(121,343,332,14,Gold,6)+beacon(143+286*s.glide,351,Gold)+temp(615,97,T+' K',(T-270)/50)];
   },
   guide:[number('After adding 90 kJ to one kilogram starting at 280 K, how many kilograms have melted?',.5,'kg','Warming costs 40 kJ. The remaining 50 kJ melts half a kilogram.','Budget the sensible heat first.')],
   transfer(i){
     const m=2+i,L=50+5*(i%5);
     return specimen('A pure solid of '+m+' kg is already at its melting point. Latent heat of fusion is '+L+' kJ/kg. Supply '+m*L/2+' kJ slowly at constant pressure.',
       number('What liquid mass forms?',m/2,'kg','All the added heat goes to fusion until melting finishes.','Use Q divided by latent heat per kilogram.'),
       opts(i,'What happens to the temperature during this interval?','It stays at the melting point.|It doubles.|It falls because solid remains.','Both phases coexist at the specified pressure.','Separate temperature from phase fraction.'));
   },
   advanced(i){
     const m=i+2,L=60+i%9,dt=i%4+3;
     return specimen('A '+m+' kg solid starts 10 K below melting. It absorbs '+m*(20+L+4*dt)+' kJ and ends entirely liquid '+dt+' K above melting. Heat capacities per kilogram are 2 kJ/K for solid and 4 kJ/K for liquid. Neglect losses at fixed pressure.',
       number('Find the heat of fusion per kilogram.',L,'kJ/kg','Remove both warming contributions from total heat per mass.','Account for both temperature intervals.'),
       number('How much energy went into warming the liquid alone?',4*m*dt,'kJ','The liquid warms after fusion is complete.','Use the liquid capacity and its own temperature interval.'));
   }
 });
 // Hypothetical local boundaries, deliberately schematic rather than water.
 const melt=P=>300+.01*(P-100),boil=P=>400+.25*(P-100);
 lesson('33',{
   title:'Two boundaries',goal:'Read pressure and temperature together to infer phase regions and possible coexistence.',
   lines:['A dot marks pressure and temperature.','Two curves divide this fluid map.','Now change only the pressure.','Can that move cross a boundary?'],
   prediction:opts(1,'A pure substance lies exactly on its liquid–vapor coexistence curve. What do temperature and pressure alone establish?','Coexistence is possible, but fractions remain unknown.|Exactly half the mass is liquid.|Only vapor can exist there.','A mixture can share a single pressure and temperature across many fractions.','Look for an independent energy or volume measurement.'),
   reason:opts(0,'Why stop extrapolating a local phase diagram?','Other boundaries and critical points may lie outside it.|All boundaries extend as straight lines forever.|Temperature loses its units outside the picture.','This model describes a limited region.','Check the domain of the supplied data.'),
   controls:[['Temperature in K',[290,300,350,400,430]],['Pressure in kPa',[50,100,150,200]]],
   trials:[probe('Find 400 K at 100 kPa.',3,1),probe('Raise pressure to 200 kPa.',3,3),probe('Keep 400 K but reduce pressure to 50 kPa.',3,0)],
   observe(a,b){
     const T=[290,300,350,400,430][a],P=50+50*b,Tm=melt(P),Tb=boil(P);
     const phase=T<Tm?'Solid':T===Tm?'Fusion boundary':T<Tb?'Liquid':T===Tb?'Boiling boundary':'Vapor';
     return result({T,P,Tm,Tb,phase},[['Melting point',Tm+' K'],['Boiling point',Tb+' K'],['Local equilibrium',phase]],
       'This fictional substance has melting point 300 + 0.01(P − 100) K and boiling point 400 + 0.25(P − 100) K with P in kPa. Read temperature horizontally and pressure vertically. The dashed line marks boiling. Use only the displayed domain.','Hold temperature fixed while moving up or down. A boundary is a set of possible coexistence states.');
   },
   film:[[0,0],[2,2],[3,3],[3,0]],
   paint:({T,P,phase},s)=>{
     const p=grid(450,200,280,50),band=(l,r,c)=>poly([p.pos(l(50),50),p.pos(r(50),50),p.pos(r(200),200),p.pos(l(200),200)],c);
     return ['Pressure vs temperature',s.intro?T+' K · '+P+' kPa':phase+' · '+P+' kPa',
       p.chart+band(()=>280,melt,'#bddaff38')+band(melt,boil,'#43e1d024')+band(boil,()=>450,'#ffb96135')+
       p.trace([[melt(50),50],[melt(200),200]],Cyan)+p.trace([[boil(50),50],[boil(200),200]],Gold,6,'12 7')+
       p.trace([[280,P],[T,P],[T,50]],Gray,3,'5 5')+dot(...p.pos(T,P),14+9*s.glide,'none',White,2)+diamond(...p.pos(T,P),14,White)];
   },
   guide:[opts(1,'At 400 K and 200 kPa, what is the phase in our map?','Liquid.|Vapor.|On the boiling curve.','400 K is between the two boundaries at this pressure.','Use the 200 kPa values.')],
   transfer(i){
     const P=60+i*.001,Tb=400+.25*(P-100),delta=(i%3-1)*5;
     return specimen('A pure fluid has boiling point 400 + 0.25(P − 100) K, with P in kPa. At '+fix(P)+' kPa the sample is at '+Number((Tb+delta).toFixed(5))+' K, above the melting point. Treat readings within 0.001 K as equal.',
       number('Find the boiling point within 0.001 K.',Tb,'K','Scale the pressure increment above 100 kPa.','Use the difference from the reference pressure.',.001),
       pick(i,'Where is the sample?',['Liquid','Boiling boundary','Vapor'][i%3],['Vapor','Liquid','Boiling boundary'][i%3],['Boiling boundary','Vapor','Liquid'][i%3],'Below boiling the stable phase here is liquid. Above it the phase is vapor.','Compare to the calculated boiling point.'));
   },
   advanced(i){
     const P=60+i*.001,d=i%4+2;
     return specimen('Two local measurements put the boiling point at 380 K at '+fix(P)+' kPa and '+(380+d)+' K at '+fix(P+20)+' kPa. Interpolate linearly to locate the 381 K boundary.',
       number('Find the local slope in kelvin per kilopascal.',d/20,'K/kPa','Divide the temperature rise by the pressure rise.','Use the differences between both readings.'),
       number('At what pressure is the boundary? Round to 0.01 if needed.',P+20/d,'kPa','Add the pressure needed for a one-kelvin rise to the starting pressure.','Invert the slope before adding the baseline.',.00501));
   }
 });
 lesson('34',{
   title:'The long flat stretch',goal:'Trace a constant-pressure path from liquid through partial vaporization into superheated vapor.',
   lines:['Start with a warm liquid sample.','Heat enters under a weighted piston.','The boiling point depends on pressure.','Watch where the heating curve flattens.'],
   prediction:opts(2,'In this model, higher pressure raises boiling temperature. Starting with identical warm liquid, when does boiling begin at higher pressure?','After more heat has entered.|At the same added heat.|Before any heat enters.','The liquid has farther to warm with the same specific heat.','Compare the initial temperature with each boiling point.'),
   reason:opts(2,'What is the length of a boiling plateau on a heat-input axis?','Mass times latent heat of vaporization.|The boiling temperature alone.|The gas pressure alone.','The horizontal interval measures the heat needed for complete vaporization.','Check the horizontal units.'),
   controls:[['Added heat in kJ',[100,200,350,700,800]],['Constant pressure in kPa',[100,150,200]]],
   trials:[probe('Supply 200 kJ at 100 kPa.',1,0),probe('Repeat at 200 kPa.',1,2),probe('Supply 700 kJ at that pressure.',3,2)],
   observe(a,b){
     const P=100+50*b,Q=[100,200,350,700,800][a],Tb=boil(P),start=4*(Tb-350),x=clamp((Q-start)/500),T=Q<start?350+Q/4:Tb+Math.max(0,Q-start-500)/2;
     return result({P,Q,Tb,start,x,T},[['Boiling point',Tb+' K'],['Heat to begin',start+' kJ'],['Heat to finish',start+500+' kJ'],['Temperature',T+' K'],['Vapor mass',fix(x)+' kg']],
       'One kilogram starts liquid at 350 K. Use the local boiling curve, 400 + 0.25(P − 100) K. Model specific heats as 4 for liquid and 2 for vapor in kJ/(kg K). Use a constant vaporization enthalpy of 500 kJ/kg. Ignore losses.','Read temperature vertically against heat horizontally. Locate both ends of the plateau, then place the current sample.');
   },
   film:[[0,0],[1,0],[2,2],[3,2]],
   paint:({P,Q,Tb,start,x,T},s)=>{
     const p=grid(800,460,0,340),q=Q*s.glide;
     return ['Heating at '+P+' kPa',s.intro?'Temperature K vs heat kJ':fix(T)+' K · vapor '+fix(100*x)+'%',
       p.chart+p.trace([[0,350],[start,Tb],[start+500,Tb],[800,Tb+(300-start)/2]],Cyan)+p.trace([[start,Tb],[start+500,Tb]],Gold,7,'14 7')+
       p.mark(start,Tb,Gold,'box')+p.mark(start+500,Tb,Gold,'box')+p.trace([[Q,340],[Q,T]],White,3,'7 5')+
       beacon(...p.pos(s.intro?q:Q,s.intro?Math.min(Tb,350+q/4)+Math.max(0,q-start-500)/2:T),White)];
   },
   guide:[number('How many kilograms are vapor after 700 kJ at 200 kPa?',.8,'kg','The first 300 kJ warms the liquid and the next 400 kJ vaporizes 0.8 kg.','Subtract the heat to begin boiling.')],
   transfer(i){
     const m=i+1,d=10+i%6;
     return specimen('A liquid of '+m+' kg starts '+d+' K below boiling at fixed pressure. Its specific heat is 3 kJ/(kg K) and its latent heat is 200 kJ/kg. Supply '+(3*d+50)*m+' kJ.',
       number('At what heat input does boiling start?',3*d*m,'kJ','Warm the liquid through the stated temperature difference.','Multiply mass, specific heat and temperature rise.'),
       number('What mass vaporizes?',m/4,'kg','Only the remaining heat pays for vaporization.','Deduct the warm-up interval first.'));
   },
   advanced(i){
     const m=i+1,dt=1+i%5;
     return specimen('A liquid has specific heat 4 kJ/(kg K). At a higher pressure its boiling point rises by '+dt+' K. Latent heat stays 200 kJ/kg. At the original pressure a fixed input vaporized exactly half the '+m+' kg charge after warming. Keep input and starting temperature unchanged.',
       number('How much extra heat is spent reaching the new boiling point?',4*m*dt,'kJ','The higher temperature costs mc times the extra interval.','Compare two identical samples.'),
       number('How much mass now vaporizes?',m*(.5-dt/50),'kg','Subtract the additional warming cost from the previous vaporization budget.','Divide the lost vaporization heat by latent heat per kilogram.'));
   }
 });

 // 04 • Accounting. Heat into a closed system and work by it are positive.
 function balance(Q,W,s){
   return block(266,132,254,175,White)+txt(391,213,'Stored',White,36)+txt(391,262,'energy',Cyan)+
     (Q>0?heatArrow(66,212,247,Gold,s):Q<0?heatArrow(247,212,66,Gold,s):line(66,212,247,212,Gray,3,'6 10'))+
     (W>0?heatArrow(554,212,730,Cyan,s):W<0?heatArrow(730,212,554,Cyan,s):line(554,212,730,212,Gray,3,'6 10'))+
     txt(154,155,'Heat',Gold)+txt(646,155,'Work',Cyan)+txt(154,285,fix(Q)+' J',Gold)+txt(646,285,fix(W)+' J',Cyan);
 }
 lesson('41',{
   title:'A signed energy ledger',goal:'Relate the heat and work crossing a closed boundary to the change in internal energy.',
   lines:['Energy crosses a sealed chamber boundary.','Heat can flow in either direction.','A moving piston can transfer work.','Which transfers increase the stored energy?'],
   prediction:opts(2,'A thermally insulated gas is compressed. Neglect bulk motion and height changes. What happens to its internal energy?','It increases.|It decreases.|Insulation keeps it constant.','Compression transfers energy into the gas as work. Insulation only blocks heat.','Follow the moving boundary.'),
   reason:opts(2,'With work by the gas positive, what sign describes work done on the gas?','Negative work by the gas.|Positive work by the gas.|Zero work in either direction.','Work on and work by have opposite signs for the same transfer.','Choose a single system boundary.'),
   controls:[['Net heat into gas in J',[-60,0,60,120]],['Work by gas in J',[-40,0,40,80]]],
   trials:[probe('Insulate the chamber and compress by 40 J.',1,0),probe('Keep compression and add 60 J.',2,0),probe('Keep heating but deliver 40 J of work.',2,2)],
   observe(a,b){
     const Q=60*(a-1),W=40*(b-1),dU=Q-W;
     return result({Q,W,dU},[['Signed heat Q',fix(Q)+' J'],['Signed work W',fix(W)+' J'],['Internal energy change',fix(dU)+' J']],
       'No mass crosses the boundary. With negligible bulk kinetic and potential changes, ΔU = Q − W. Positive heat enters the chamber and positive work leaves. A negative transfer reverses its arrow.','Compare compression and expansion while holding heat fixed. A dashed link means no transfer.');
   },
   film:[[2,1],[0,1],[1,2],[3,0]],
   paint:({Q,W,dU},s)=>['Closed chamber',s.intro?'Heat in · work out':'Internal change '+fix(dU)+' J',balance(Q,W,s)],
   guide:[number('The gas absorbs 60 J and does 40 J of work. What is its internal energy increase?',20,'J','Subtract the work delivered from the heat received.','Track each arrow relative to the gas.')],
   transfer(i){
     const q=i+3,c=2+i%5;
     return specimen('A closed sample absorbs '+q+' J of heat while a paddle delivers '+c+' J of work to it. Neglect changes in position and bulk motion.',
       number('How large is the internal energy increase?',q+c,'J','Both transfers enter the chosen sample.','Write work by the sample with the right sign.'),
       opts(i,'Can a closed sample receive work this way?','Yes, energy may cross without mass.|No, closed means isolated.|Only when heat is zero.','A closed boundary excludes mass transfer, not energy transfer.','Distinguish a sealed boundary from an isolated one.'));
   },
   advanced(i){
     const x=i+8,r=3+i%5;
     return specimen('A closed gas loses '+x+' J of internal energy and does '+(x+r)+' J of work. No other stored energy changes.',
       number('What magnitude of heat crosses the boundary?',r,'J','Solve for Q as ΔU + W.','Give the decrease a negative sign.'),
       opts(i,'In which direction does that heat flow?','Into the gas.|Out of the gas.|No net heat.','The delivered work exceeds the internal energy lost.','Where does the remaining work energy come from?'));
   }
 });
 function leg(path,k){
   // Four increments, two per leg. Straight segments are quasistatic.
   const v=path?Math.max(0,k-2):Math.min(k,2),p=path?Math.min(k,2):Math.max(0,k-2);
   const V=4-v,P=100+50*p,W=v?-(path?200:100)*v:0,dU=1.5*(P*V-400);
   return {V,P,W,dU,Q:dU+W};
 }
 function pvChart(path,k,s,showBoth){
   const p=grid(5,250),outline=j=>seq(5,z=>{const u=leg(j,z);return [u.V,u.P];});
   const u=leg(path,s.intro?k*s.glide:k),d=outline(path),color=path?Gold:Cyan;
   return p.chart+poly([p.pos(2,0),p.pos(2,path?200:100),p.pos(4,path?200:100),p.pos(4,0)],color+'20')+
     (showBoth?p.trace(outline(1-path),path?Cyan:Gold,5,'11 9'):'')+
     p.trace(d,color)+p.mark(4,100,White,'box')+p.mark(2,200,White,'open')+beacon(...p.pos(u.V,u.P),color);
 }
 lesson('42',{
   title:'Two ways to compress',goal:'Compare boundary work along two quasistatic paths sharing identical equilibrium endpoints.',
   lines:['Both runs start from this state.','One piston moves under light pressure.','The other moves under heavier pressure.','Their final states match exactly.'],
   prediction:opts(2,'Two gases undergo the same volume decrease at different constant pressures. Which compression needs greater work input?','The higher pressure path.|The lower pressure path.|The endpoint volumes determine identical work.','Work input during compression increases with the pressure opposing that volume change.','Compare areas under the horizontal segments.'),
   reason:opts(1,'Why can a vertical segment change pressure without boundary work?','The volume is fixed.|Pressure must be zero.|Heat must be zero.','No volume change means no pressure–volume work.','Find the horizontal displacement.'),
   controls:[['Operation order',['Compress first','Raise pressure first']],['Progress',['Half of first leg','First leg complete','Half of second leg','Both complete']]],
   trials:[probe('Finish the compression-first path.',0,3),probe('Finish the pressure-first path.',1,3),probe('Rewind the second path to the bend.',1,1)],
   observe(a,b){
     const k=b+1,d=leg(a,k);
     return result({...d,path:a,k},[['Volume',d.V+' L'],['Pressure',d.P+' kPa'],['Work by gas',fix(d.W)+' J'],['Change in U',fix(d.dU)+' J'],['Heat into gas',fix(d.Q)+' J']],
       'A fixed amount of monatomic ideal gas starts at 4 L and 100 kPa, ending at 2 L and 200 kPa. Read pressure vertically against volume. W = ∫P dV and 1 kPa L = 1 J. The shaded strip shows the full compression magnitude. U = 1.5 PV and Q = ΔU + W.','Compare both finishes. The dashed line shows the other route. Track the moving marker along the solid route.');
   },
   film:[[0,1],[0,2],[1,3],[0,3]],
   paint:({path,k,W},s)=>[path?'Raise pressure first':'Compress first',s.intro?'Pressure kPa vs volume L':'Work by gas '+fix(W)+' J',pvChart(path,k,s,true)],
   guide:[number('Compare the two completed paths. How much more work input is needed at higher pressure?',200,'J','The extra area is 2 L times 100 kPa.','Compare positive compression magnitudes.')],
   transfer(i){
     const p=100+i,d=2+i%4;
     return specimen('A sealed cylinder compresses from '+(5+d)+' L to 5 L at '+p+' kPa. A subsequent vertical step on its pressure–volume plot triples pressure at fixed volume.',
       number('Find the total work input magnitude.',p*d,'J','Multiply the horizontal change by the pressure during that change.','Ignore vertical travel when integrating work.'),
       opts(i,'What if the pressure tripled before the compression instead?','The work magnitude would triple.|It would stay fixed.|It would fall to one third.','All displacement would occur at the higher pressure.','Compare the two rectangle heights.'));
   },
   advanced(i){
     const p=100+i,q=p+2*(10+i%5),d=2+i%4;
     return specimen('Compress a gas quasistatically by '+d+' L. Pressure rises linearly with volume lost from '+p+' to '+q+' kPa. Compare another route that raises pressure first at fixed volume and then compresses at '+q+' kPa.',
       number('What work input does the sloping path require?',d*(p+q)/2,'J','Integrate the straight pressure ramp using its mean height.','The area is a trapezoid.'),
       number('How much extra work input does the second route need?',d*(q-p)/2,'J','The gap between paths is a triangle.','Subtract the trapezoid from the upper rectangle.'));
   }
 });
 lesson('43',{
   title:'Energy carried by a stream',goal:'Add flow work to internal energy, then apply a steady one-stream enthalpy balance.',
   lines:['Fluid enters a steady flow chamber.','Pressure pushes it through the inlet.','A shaft carries mechanical work away.','Track energy per kilogram across both ports.'],
   prediction:opts(1,'Which quantity combines specific internal energy with the flow work needed to push a stream across a boundary?','Specific enthalpy h = u + Pv.|Temperature alone.|Specific internal energy minus Pv.','Pressure times specific volume accounts for flow work per kilogram.','Check the product of pressure and volume per unit mass.'),
   reason:opts(1,'What distinguishes shaft work from the flow work already counted in h?','A shaft transfers mechanical energy separately.|A shaft is another mass inlet.|Both should be added twice.','Flow work is packaged into the stream term. Shaft work crosses independently.','Draw the shaft outside the stream arrows.'),
   controls:[['Mass flow in kg/s',[1,2,4]],['Specific internal energy rise in kJ/kg',[10,20,40]]],
   trials:[probe('Select 1 kg/s and 20 kJ/kg.',0,1),probe('Double the mass flow.',1,1),probe('At 2 kg/s double the internal energy rise.',1,2)],
   observe(a,b){
     const m=2**a,du=10*2**b,dh=du+20,W=10*m,Q=m*dh+W;
     return result({m,du,dh,W,Q},[['Inlet Pv','100 kJ/kg'],['Outlet Pv','120 kJ/kg'],['Specific enthalpy rise',dh+' kJ/kg'],['Shaft power out',W+' kW'],['Heating power in',Q+' kW']],
       'The steady inlet and outlet carry equal mass flow. Enthalpy h = u + Pv includes pressure times specific volume. With negligible speed and height changes, heat rate in minus shaft power out equals mass flow times Δh. Output is 10 kJ of shaft work per kilogram.','Keep energy per kilogram separate from power. Find how a change in mass flow affects each.');
   },
   film:[[0,0],[1,0],[1,1],[2,2]],
   paint:({m,du,W,Q},s)=>{
     const h=22+9*m;
     return ['Flow '+m+' kg/s · rise '+du+' kJ/kg',s.intro?'Steady inlet and outlet':'Heat in '+Q+' kW · shaft '+W+' kW',
       rect(62,229-h/2,676,h,'@metal',6,Gray)+heatArrow(81,229,264,Cyan,s)+heatArrow(530,229,717,Gold,s)+
       block(278,149,232,161,Cyan)+rect(382,82,24,71,'@metal',4,Gray)+
       dot(394,226,62,'#091629',White,5)+many(6,j=>{const a=(j+s.glide)*Math.PI/3;return line(394,226,394+50*Math.cos(a),226+50*Math.sin(a),Gold,12);})+
       dot(394,226,15,'@metal',White)+txt(165,158,'In',Cyan)+txt(632,158,'Out',Gold)+arrow(394,366,394,322,Gold,8)];
   },
   guide:[number('For a 20 kJ/kg rise in u at 2 kg/s, what is the heat input rate? Use the lab ports and shaft.',100,'kW','The rise in h is 40 kJ/kg. Add 20 kW shaft output to 80 kW carried by the stream.','Include the change in Pv once.')],
   transfer(i){
     const m=i+1,dh=12+i%5;
     return specimen('A steady heater has no shaft and negligible speed and height changes. Each kilogram gains '+(dh-5)+' kJ of internal energy and its Pv rises by 5 kJ/kg. Flow is '+m+' kg/s.',
       number('Find the specific enthalpy rise.',dh,'kJ/kg','Add the two specific changes.','Enthalpy includes flow work.'),
       number('Find the heating power.',m*dh,'kW','Mass flow converts specific change into power.','Cancel kilograms between the two factors.'));
   },
   advanced(i){
     const m=i+2,h=80+i%8,l=i%6+3;
     return specimen('A steady turbine at '+m+' kg/s has a specific enthalpy drop of '+h+' kJ/kg. It loses '+m*l+' kW as heat to the room. Changes of height and speed are negligible.',
       number('Find its shaft power delivered.',m*(h-l),'kW','The released stream energy supplies both heat loss and shaft output.','Do not add heat lost to available work.'),
       number('How much work is delivered per kilogram?',h-l,'kJ/kg','Divide shaft power by mass flow.','Work per unit mass is smaller than the enthalpy drop.'));
   }
 });
 lesson('44',{
   title:'The meter that disagreed',goal:'Reconcile signed heat, work and stored energy against a measured pair of endpoints.',
   lines:['The same cylinder returns for inspection.','Two routes join the chosen states.','A heat meter records each run.','Does its reading balance the ledger?'],
   prediction:opts(1,'Two routes connect identical initial and final states. Which change must agree in both runs?','Change in internal energy.|Total heat alone.|Total boundary work alone.','Internal energy is a state property while work and heat depend on the path.','Look for a difference determined by endpoints.'),
   reason:opts(1,'Which residual vanishes for a complete closed-system balance? Use heat in and work by as positive.','Q − W − ΔU.|Q + W − ΔU.|Q + W + ΔU.','Subtract both delivered work and the increase in stored energy from incoming heat.','Start from ΔU = Q − W.'),
   controls:[['Compression',['Low pressure','High pressure']],['Heat meter in J',[-400,-300,-200,200]]],
   trials:[probe('Check −200 J on the low path.',0,2),probe('Keep that reading on the high path.',1,2),probe('Try −400 J on the high path.',1,0)],
   observe(a,b){
     const d=leg(a,4),Q=[-400,-300,-200,200][b],error=Q-d.W-d.dU;
     return result({path:a,W:d.W,Q,error},[['Endpoint product PV','400 J at both ends'],['Change in U','0 J'],['Work by gas',fix(d.W)+' J'],['Heat meter',fix(Q)+' J'],['Residual',fix(error)+' J']],
       'Compression goes from 4 L at 100 kPa to 2 L at 200 kPa. Change pressure at fixed volume before or after the squeeze. U = 1.5 PV for this monatomic ideal gas. Treat work and endpoints as exact. Q enters and W leaves, so Q − W − ΔU must vanish.','Which meter readings fit each route? A mismatch flags an inconsistent claim under the stated model.');
   },
   film:[[0,2],[1,2],[1,0],[0,1]],
   paint:({path,W,Q,error},s)=>[path?'High pressure route':'Low pressure route',s.intro?'Check heat and work':'Residual '+fix(error)+' J',balance(Q,W,s)],
   guide:[number('How large is the residual if the high-pressure path reports −200 J of heat?',200,'J','The work by the gas is −400 J and ΔU is zero.','Subtract signed work from the reading.')],
   transfer(i){
     const u=i+3,x=i%5+1;
     return specimen('Two routes each increase internal energy by '+u+' J. In A the gas delivers '+x+' J of work. In B compression delivers '+x+' J to the gas. There are no other energy changes.',
       number('What heat enters on A?',u+x,'J','Add delivered work to the stored increase.','Choose work by the gas positive.'),
       number('By how much does heat on A exceed heat on B?',2*x,'J','The signed work changes from positive to negative.','The stored increase cancels in the difference.'));
   },
   advanced(i){
     const p=i+100,d=i%4+2,z=i%3+5;
     return specimen('At constant '+p+' kPa a monatomic ideal gas expands by '+d+' L. Use U = 1.5 PV. The heat meter reports '+(2.5*p*d+z)+' J entering. Assume only pressure work, with pressure and volume exact.',
       number('What heat input is required by the states?',2.5*p*d,'J','Add PΔV of work to 1.5 PΔV of stored energy.','Use kPa litres as joules.'),
       number('By how much does the meter overstate the input?',z,'J','Subtract the required heat from the measured amount.','Check the residual after both terms.'));
   }
 });

 // 05 • Limits. Heat flows are magnitudes when marked as input or rejection.
 lesson('51',{
   title:'An irreversible bridge',goal:'Distinguish transfer of energy from production of entropy using two thermal reservoirs.',
   lines:['Heat leaves a large warm reservoir.','The cooler reservoir receives that energy.','Each reservoir stays at its temperature.','Do their entropy changes also cancel?'],
   prediction:opts(1,'Heat flows directly from a hotter to a colder reservoir without work. How does the combined entropy change?','It increases.|It vanishes because energy balances.|It decreases.','The cooler reservoir gains more entropy per joule than the hotter reservoir loses.','Compare the reciprocals of the two absolute temperatures.'),
   reason:opts(1,'Why use Q divided by T for each ideal reservoir?','Its temperature is constant, and its entropy change can be evaluated along a reversible path.|Every irreversible system always satisfies ΔS = Q/T.|Entropy has units of joules.','Entropy is a state function. The bridge need not be reversible.','Think of a separate reversible evaluation for each reservoir.'),
   controls:[['Hot reservoir in K',[400,500,600]],['Energy transferred in J',[300,600,900,1200]]],
   trials:[probe('Send 600 J from 400 K.',0,1),probe('Use a hotter reservoir at 600 K.',2,1),probe('Double the transfer at 600 K.',2,3)],
   observe(a,b){
     const H=400+100*a,Q=300*(b+1),hot=-Q/H,cold=Q/300,total=cold+hot;
     return result({H,Q,hot,cold,total},[['Hot change',fix(hot)+' J/K'],['Cold change',fix(cold)+' J/K'],['Entropy produced',fix(total)+' J/K'],['Energy imbalance','0 J']],
       'Two ideal reservoirs exchange heat through a link with no storage or outside exchanges. The cold side stays at 300 K. Hot entropy changes by −Q/Th and cold by Q/Tc. Their sum is the total production in this isolated pair.','Hold heat fixed and change the temperature gap. Compare the entropy gain and loss per joule.');
   },
   film:[[0,0],[0,1],[1,1],[2,2]],
   paint:({H,Q,total},s)=>['Transfer '+Q+' J',s.intro?'An isolated pair':'Entropy rise '+fix(total)+' J/K',
     block(72,133,186,177,Gold)+block(529,133,186,177,Cyan)+heatArrow(294,215,513,Gold,s)+
     txt(164,236,H+' K',Gold,36)+txt(621,236,'300 K',Cyan,36)+many(Q/300,i=>diamond(351+33*i,269,11,Gold))],
   guide:[number('Transfer 600 J from 600 K to 300 K. What is the combined entropy increase?',1,'J/K','The hot side loses 1 J/K and the cold side gains 2 J/K.','Subtract the hot loss from the cold gain.')],
   transfer(i){
     const n=i+1,f=i%3+2;
     return specimen('A reservoir at '+300*f+' K sends '+300*f*n+' J to a 300 K reservoir through an isolated link with no storage.',
       number('Find the magnitude of entropy lost by the hot reservoir.',n,'J/K','Divide the transferred energy by the hot temperature.','Use the magnitude of the energy loss.'),
       number('What entropy is generated in the pair?',(f-1)*n,'J/K','Subtract the hot loss from the larger cold gain.','Calculate the cold entropy change separately.'));
   },
   advanced(i){
     const n=i+3,r=i%4+1;
     return specimen('A cyclic engine draws '+600*n+' J from a 600 K source, gives '+300*(n+r)+' J to a 300 K sink, and exchanges only work with a weight. Include the weight and reservoirs in the isolated whole. The device returns to its starting state.',
       number('Find the whole system’s entropy increase.',r,'J/K','The cyclic device has zero entropy change and the ideal weight stores work without entropy. Add the two reservoir changes.','Use the signed changes of the reservoirs.'),
       opts(i,'Could this process be reversible?','No, entropy is generated.|Yes, returning to the initial state guarantees it.|Yes, because work carries entropy away.','A reversible process has zero total production.','Check the whole system, not just the working fluid.'));
   }
 });
 lesson('52',{
   title:'A loop on the pressure map',goal:'Connect the oriented area of a cycle with its net work, heat and zero change in stored energy.',
   lines:['A piston follows four distinct stages.','The gas expands at high pressure.','It returns under a smaller load.','Look inside the completed loop.'],
   prediction:opts(1,'A gas expands at high pressure and compresses at lower pressure, with constant-volume steps completing the cycle. What is its net work?','Positive work delivered.|Zero because volume returns.|Negative work delivered.','The expansion area exceeds the compression magnitude.','Compare the pressures during movement.'),
   reason:opts(1,'Why is net heat input equal to net work output for a complete closed cycle?','Internal energy returns to its initial value.|All heat is always converted to work.|There is no rejected heat.','The first law applies over the cycle with zero change in stored energy.','Use net heat after subtracting the heat rejected.'),
   controls:[['Upper pressure in kPa',[140,180,220]],['Volume swing in L',[1,2,3]]],
   trials:[probe('Trace a loop at 140 kPa with a 1 L swing.',0,0),probe('Double the swing to 2 L.',0,1),probe('Double the pressure gap at that swing.',1,1)],
   observe(a,b){
     const P=140+40*a,V=b+1,work=(P-100)*V,Qin=1.5*(P-100)+2.5*P*V,Qout=Qin-work;
     return result({P,V,work,Qin,Qout},[['Stored change','0 J'],['Heat absorbed',Qin+' J'],['Heat rejected',Qout+' J'],['Net work out',work+' J'],['Thermal efficiency',fix(100*work/Qin)+'%']],
       'Start at 1 L and 100 kPa. Increase pressure at fixed volume, expand at upper pressure, reduce pressure at fixed volume, then compress. For a monatomic ideal gas, each leg has ΔU = 1.5 Δ(PV) and Q = ΔU + W. Heat absorbed sums only the positive legs. Efficiency is net work divided by heat absorbed.','Read pressure vertically and volume horizontally. Compare rectangle area with heat absorbed minus heat rejected.');
   },
   film:[[0,0],[1,1],[1,2],[2,2]],
   paint:({P,V,work},s)=>{
     const p=grid(5,250),corners=[[1,100],[1,P],[1+V,P],[1+V,100],[1,100]],k=s.intro?s.beat:3;
     const pts=corners.map(pt=>p.pos(...pt)),[x,y]=pts[k],[u,v]=pts[k+1];
     return ['Clockwise cycle',s.intro?'Pressure kPa vs volume L':'Net work '+work+' J',
       p.chart+poly(pts,'#45c1c21f',Cyan,5)+arrow(p.X(1+.26*V),p.Y(P),p.X(1+.74*V),p.Y(P),Gold,7)+
       arrow(p.X(1+.74*V),p.Y(100),p.X(1+.26*V),p.Y(100),White,7)+beacon(x+(u-x)*s.glide,y+(v-y)*s.glide,Gold)];
   },
   guide:[number('With upper pressure 180 kPa, lower pressure 100 kPa and a 2 L swing, what is the net work output?',160,'J','Multiply the 80 kPa pressure difference by the two-litre swing.','Use absolute upper pressure 180 kPa and subtract the lower one.')],
   transfer(i){
     const q=i+5,f=i%3+2;
     return specimen('A cyclic engine delivers '+q+' J of net work and rejects '+f*q+' J to a sink. Its only input is heat from a hot reservoir.',
       number('How much heat was absorbed?',q*(f+1),'J','Net work plus rejected heat equals absorbed heat.','Stored energy returns to its initial value.'),
       number('What is its efficiency as a percent? Round to 0.01 if needed.',100/(f+1),'%','Divide net work by gross input, then convert to percent.','Use heat absorbed rather than heat rejected.',.00501));
   },
   advanced(i){
     const p=i+100,v=i%5+2;
     return specimen('A clockwise rectangular cycle has volume swing '+v+' L and pressure gap '+p+' kPa. Reverse the cycle exactly while preserving all state points.',
       number('How much net work must now be supplied per cycle?',p*v,'J','Reversing traversal flips signed work without changing the area.','The area unit kPa L equals a joule.'),
       opts(i,'What direction does the net heat transfer take after reversal?','Out of the working fluid.|Into the working fluid.|Zero in both directions.','The fluid returns to its starting energy while receiving work.','Use the signed first law over the whole cycle.'));
   }
 });
 function engine(H,C,Q,W,s){
   const reject=Q-W;
   return rect(105,86,299,56,'#523930',10,Gold,3)+txt(255,125,H+' K',Gold)+
     rect(105,306,299,56,'#0c394f',10,Cyan,3)+txt(255,345,C+' K',Cyan)+
     arrow(254,143,254,183,Gold,8)+arrow(254,263,254,305,Cyan,8)+
     dot(254,223,43,'@metal',White,4)+many(5,j=>{const a=2*Math.PI*(j+s.glide)/5;return line(254,223,254+31*Math.cos(a),223+31*Math.sin(a),Gold,8);})+
     dot(254,223,9,'#071427',White)+heatArrow(307,223,466,White,s)+
     txt(554,130,Q+' J in',Gold)+txt(589,235,fix(W)+' J',White)+txt(579,347,fix(reject)+' J out',Cyan);
 }
 lesson('53',{
   title:'A reversible ceiling',goal:'Set the maximum possible heat-engine efficiency from two reservoir temperatures in kelvin.',
   lines:['A hot source feeds an engine.','Some energy reaches the cold sink.','The shaft delivers the remaining work.','How small could rejection ever become?'],
   prediction:opts(1,'For a two-reservoir engine at fixed hot temperature, what raises its ideal efficiency limit?','Lowering the sink temperature.|Raising the sink temperature.|Adding more heat at the same temperatures.','The upper bound is one minus the cold-to-hot absolute temperature ratio.','Which change reduces that ratio?'),
   reason:opts(1,'Why is the Carnot value a ceiling?','Any smaller rejection would imply negative total entropy production.|It assumes unavoidable friction.|It ignores the cold reservoir.','A reversible engine has zero total entropy production. Irreversibility requires additional rejection for the same heat input.','Compare Qc/Tc with Qh/Th.'),
   controls:[['Hot temperature in K',[500,600,750]],['Cold temperature in K',[250,300,375]]],
   trials:[probe('Use 600 K and 300 K.',1,1),probe('Keep 600 K and raise the sink to 375 K.',1,2),probe('Raise the source to 750 K.',2,2)],
   observe(a,b){
     const H=[500,600,750][a],C=[250,300,375][b],limit=1-C/H,Q=3000,W=Q*limit;
     return result({H,C,limit,Q,W},[['Heat input','3000 J'],['Reversible ceiling',fix(100*limit)+'%'],['Maximum work',fix(W)+' J'],['Minimum rejection',fix(Q-W)+' J']],
       'A cyclic engine between exactly two reservoirs satisfies W/Qh ≤ 1 − Tc/Th. Reversible operation reaches equality. This idealized ceiling says nothing about the actual power at a finite cycle speed.','Use absolute temperatures. Compare two different pairs with the same temperature ratio.');
   },
   film:[[0,0],[0,2],[1,2],[2,1]],
   paint:({H,C,Q,W,limit},s)=>['Reversible engine',s.intro?'Two fixed reservoirs':'Maximum efficiency '+fix(100*limit)+'%',engine(H,C,Q,W,s)],
   guide:[number('For a source at 600 K and a sink at 300 K, what is the reversible efficiency in percent?',50,'%','One minus 300/600 is 0.5. Convert the fraction to percent.','Use absolute temperatures.')],
   transfer(i){
     const n=i+1,f=2+i%3;
     return specimen('A reversible engine draws '+n*f+' kJ at '+300*f+' K from a hot reservoir and rejects heat at 300 K.',
       number('What heat does it reject?',n,'kJ','A reversible transfer has Qc/Qh = Tc/Th.','Use the cold-to-hot temperature ratio.'),
       number('What net work does it deliver?',n*(f-1),'kJ','Subtract rejection from input.','Apply cycle energy conservation.'));
   },
   advanced(i){
     const f=2+i%3,C=250+i;
     return specimen('A reversible refrigerator draws heat at '+C+' K and delivers it at '+f*C+' K. In this ideal model, heat magnitudes obey Qh/Qc = Th/Tc. Cooling demand is '+(i+4)+' W.',
       number('What minimum input power is required?',(i+4)*(f-1),'W','The work input supplies the excess of hot-side output over cooling.','Use the heat ratio before subtracting cooling.'),
       number('Find cooling power divided by work input. Round to 0.01 if needed.',1/(f-1),'ratio','Refrigerator performance uses the cooling effect as the numerator.','Do not use the hot-side output as the cooling effect.',.00501));
   }
 });
 lesson('54',{
   title:'A claim too good to run',goal:'Test heat-engine claims against both energy conservation and the entropy inequality.',
   lines:['A builder submits an engine claim.','The energy ledger appears to balance.','Now inspect the reservoir temperatures.','Could this machine actually run?'],
   prediction:opts(2,'An engine reports a balanced energy ledger. Does that alone prove its claimed efficiency is possible?','No, the entropy balance might forbid it.|Yes, energy balance is the only rule.|Yes, if the work output is positive.','Some energy-balanced claims violate the second law.','Compare the claim against the temperature limit.'),
   reason:opts(1,'What definitely rules out such a two-reservoir cycle?','Negative combined reservoir entropy change.|Positive combined reservoir entropy change.|Positive heat rejection alone.','Cyclic working fluid has no net entropy change. The reservoirs together cannot lose entropy in this setup.','Check the sign of entropy production.'),
   controls:[['Cold sink in K',[300,360,420]],['Claimed net work in J',[250,300,400,500,600]]],
   trials:[probe('Test 500 J with a 300 K sink.',0,3),probe('Retain 500 J but raise the sink to 420 K.',2,3),probe('Reduce the claim to 250 J.',2,0)],
   observe(a,b){
     const C=300+60*a,W=[250,300,400,500,600][b],max=1000*(600-C)/600,S=(1000-W)/C-1000/600;
     const verdict=W>max?'Forbidden':W===max?'Reversible limit':'Within bound';
     return result({C,W,max,S,verdict},[['Heat from 600 K source','1000 J'],['Rejection',1000-W+' J'],['Claimed efficiency',W/10+'%'],['Maximum efficiency',max/10+'%'],['Entropy change',fix(S)+' J/K'],['Claim',verdict]],
       'Use only two reservoirs and a cyclic working fluid. A work claim W requires rejection 1000 − W joules. Add the reservoir entropy changes, (1000 − W)/Tc − 1000/600 J/K. The diagram shows a proposed budget. Passing a bound alone does not verify a design.','Check a claim at the limit, then change temperatures while holding the claimed output fixed.');
   },
   film:[[0,1],[1,2],[2,2],[2,3]],
   paint:({C,W,verdict},s)=>['Proposed engine',s.intro?'Audit the proposed transfers':verdict,engine(600,C,1000,W,s)],
   guide:[number('A proposed engine takes 1000 J at 600 K and exhausts to 420 K. How far above the limit is a 500 J work claim?',200,'J','A 30% ceiling gives 300 J of work. The claim exceeds that by 200 J.','Compute the maximum work before subtracting.')],
   transfer(i){
     const n=i+2,w=[4,5,6][i%3];
     return specimen('An engine between 600 K and 300 K receives '+10*n+' J and claims '+n*w+' J of net work per cycle. Only these two reservoirs exchange heat.',
       number('What energy must be rejected for the claim to balance?',n*(10-w),'J','Subtract the claimed output from the input.','Use the first law, before testing feasibility.'),
       pick(i,'Classify the efficiency.',['Below the bound.','At the reversible limit.','Above the bound.'][i%3],['Above the bound.','Below the bound.','At the reversible limit.'][i%3],['At the reversible limit.','Above the bound.','Below the bound.'][i%3],'The upper limit is one minus the cold-to-hot temperature ratio.','Compare work divided by heat input with the limit.'));
   },
   advanced(i){
     const C=i+240,f=i%3+2;
     return specimen('An engine requires '+(f-1)+' J of net work per '+f+' J absorbed. The only sink is at '+C+' K. Find the lowest possible source temperature and consider any internal friction.',
       number('What source temperature would just meet the claim reversibly?',C*f,'K','Set the required efficiency equal to 1 − Tc/Th and solve.','The rejected fraction would equal the absolute temperature ratio.'),
       opts(i,'Could a frictional engine attain that claim at exactly that source temperature?','No, it would need a hotter source or colder sink.|Yes, friction increases maximum work.|Yes, if heat input is doubled.','At equality no irreversibility is allowed.','Inspect the equality condition.'));
   }
 });

 // 06 • Ensembles. The microscopic models are finite and noninteracting.
 function choose(n,k){
   let x=1;
   for(let j=1;j<=k;j++)x=x*(n-j+1)/j;
   return x;
 }
 function slots(N,k,s){
   const set=seq(2**N,n=>n.toString(2).padStart(N,'0')).filter(x=>x.split('1').length===k+1);
   const bits=set[Math.min(set.length-1,Math.floor(s.glide*set.length))];
   return panel(55,110,690,235)+many(N,j=>{
     const x=400+(j-(N-1)/2)*84,up=bits[j]==='1';
     return rect(x-32,145,64,154,'#061225',12,Gray)+line(x-19,222,x+19,222,Gray,3,'4 7')+
       (up?diamond(x,181,19,Gold):dot(x,263,16,Cyan,White,2));
   })+line(99,321,701,321,Gray,3)+dot(99+602*s.glide,321,9,White);
 }
 lesson('61',{
   title:'Which sites are excited?',goal:'Count microscopic arrangements sharing one macroscopic excitation count.',
   lines:['Each site has two possible states.','Look for diamonds in the upper row.','Move them without changing their number.','How many distinct arrangements fit?'],
   prediction:opts(1,'In four labeled two-state sites, what is specified by saying exactly two are excited?','A macrostate containing several arrangements.|One uniquely determined arrangement.|The excitation of every site.','The count is known but the excited sites can be chosen in different ways.','Swap the occupied sites.'),
   reason:opts(2,'Why divide an ordered choice of two excited sites by two?','Exchanging their order represents the same arrangement.|Each site is only half present.|The sites lose their labels.','The occupied pair has no internal ordering.','Compare selecting A then B with B then A.'),
   controls:[['Labeled sites',[4,6,8]],['Upper states occupied',[0,1,2,3,4]]],
   trials:[probe('Excite one of four sites.',0,1),probe('Excite two of four.',0,2),probe('Use two of eight sites.',2,2)],
   observe(a,b){
     const N=4+2*a,k=b,ways=choose(N,k),p=ways/2**N;
     return result({N,k,ways,p},[['One site','Two possible states'],['All arrangements',2**N],['Matching arrangements',ways],['Share if equally likely',fix(100*p)+'%']],
       'Each labeled site can be low or high. For exactly k high among N sites, count the choices with N! divided by k! and (N − k)!. The diagram shows an example. Dividing by all arrangements gives a probability only if all are equally likely.','Compare the multiplicity of different excitation counts at fixed N. Then change the number of labeled sites.');
   },
   film:[[0,0],[0,1],[1,2],[2,3]],
   paint:({N,k,ways},s)=>[N+' sites · '+k+' excited',s.intro?'One microscopic arrangement':ways+(ways===1?' arrangement':' arrangements'),slots(N,k,s)],
   guide:[number('How many arrangements have exactly two of four labeled sites high?',6,'ways','Four choices for the first and three for the second count each pair twice.','Choose the pair without ordering it.')],
   transfer(i){
     const n=i+5;
     return specimen('There are '+n+' labeled two-state sites. Exactly two sites must be high.',
       number('How many microscopic arrangements fit?',n*(n-1)/2,'ways','Choose two different sites and remove double counting.','Use the product of consecutive counts divided by two.'),
       opts(i,'If all but two sites were high, how would the count change?','It would be identical.|It would always double.|It would always halve.','Choosing two low sites gives the same number of possibilities.','Pair each arrangement with its complement.'));
   },
   advanced(i){
     const n=2*i+5;
     return specimen('For '+n+' labeled two-state sites, all complete arrangements have equal probability. Compare exactly two high sites with exactly one high site.',
       number('Find the probability ratio, two high divided by one high.',(n-1)/2,'ratio','Each complete arrangement has equal weight. Divide the two-site multiplicity by the one-site count.','The common normalization cancels.'),
       opts(i,'If arrangements have unequal weights, what else is needed?','Weights summed over each macrostate.|Only the total site count.|Only the larger multiplicity.','Probability depends on both count and weight.','Distinguish number of ways from chance per way.'));
   }
 });
 lesson('62',{
   title:'Weight before counting',goal:'Combine a Boltzmann factor with the number of microscopic states and normalize.',
   lines:['One ground state sits below a gap.','Several states may share the upper energy.','Each carries a smaller thermal weight.','Which level holds the larger population?'],
   prediction:opts(2,'At positive temperature an upper microstate has smaller Boltzmann weight. Can the entire upper level still be more populated?','Yes, if enough states share its energy.|No, only the gap matters.|No, the two levels must tie.','A level receives the sum of the weights of all its microstates.','Count the distinct states at each energy.'),
   reason:opts(1,'How is upper-level weight converted to probability?','Divide by the sum of all weights.|Divide by the energy gap.|Use it unchanged even if greater than one.','Normalization makes probabilities sum to one.','Include the ground state in the total.'),
   controls:[['Gap divided by kT',['ln 2','ln 4','ln 8']],['Upper states at that energy',[1,2,4]]],
   trials:[probe('Use gap ln 2 and one upper state.',0,0),probe('Double the number of upper states.',0,1),probe('Raise it to four at the same gap.',0,2)],
   observe(a,b){
     const r=2**(a+1),g=2**b,single=1/r,upper=g*single,p=upper/(1+upper);
     return result({r,g,single,upper,p},[['Ground weight','1'],['Each upper state',single],['All upper states',upper],['Upper probability',fix(100*p)+'%']],
       'At thermal equilibrium with a bath, a microstate at energy E has relative weight exp(−E/kT), where k is Boltzmann’s constant. For a gap of kT ln r, each upper state has weight 1/r relative to the single ground state. Sum equal-energy weights before normalizing.','Compare the heights of the energy levels with the number of states on each. A diamond marks one upper state.');
   },
   film:[[0,0],[0,2],[1,2],[2,2]],
   paint:({r,g,p},s)=>{
     const y=264-45*Math.log2(r);
     return ['Energy gap · kT ln '+r,s.intro?'Count states at each level':'Upper population '+fix(100*p)+'%',
       panel(82,88,636,269)+line(170,302,635,302,Cyan,5)+dot(400,302,16,Cyan,White,2)+
       line(170,y,635,y,Gold,5,'11 7')+many(g,j=>diamond(400+(j-(g-1)/2)*112,y,20,Gold))+
       arrow(135,302,135,y,White,5)+dot(135,302-(302-y)*s.glide,8,Gold)+txt(620,342,'E = 0',Cyan,28)];
   },
   guide:[number('A single ground state has weight 1. Two upper states each have weight 0.5. What percent occupies the upper level?',50,'%','The combined upper weight is one out of two total weight units.','Sum the two upper contributions first.')],
   transfer(i){
     const r=i+2,g=r*(1+i%3);
     return specimen('An equilibrium model has one ground state with unit weight and '+g+' upper states at gap kT ln '+r+'. Each upper state has relative weight 1/'+r+'.',
       number('What is the combined upper weight?',g/r,'weight units','Multiply the single-state weight by the number of states.','First sum over the upper level.'),
       number('What percent occupies that level? Round to 0.01 if needed.',100*g/(r+g),'%','Divide by the sum of ground and upper weights.','Normalization includes one ground state.',.00501));
   },
   advanced(i){
     const r=i+2,f=i%3+2;
     return specimen('A two-level system has one ground state. The gap is kT ln '+r+'. Measurements give upper-to-ground population odds of '+f+' to one. At this temperature each upper microstate has relative weight 1/'+r+'.',
       number('How many upper microstates are required?',r*f,'states','The level odds equal multiplicity times the single-state weight.','Invert the per-state factor.'),
       opts(i,'At the same physical gap and unchanged multiplicities, how would heating affect upper occupancy?','It increases.|It decreases.|It stays fixed.','The ratio of the energy gap to kT falls, so the suppression weakens.','Hold the gap in joules fixed, not the gap divided by kT.'));
   }
 });
 lesson('63',{
   title:'The width of the cloud',goal:'Distinguish count fluctuations from fraction fluctuations across independent equilibrium draws.',
   lines:['Each sample counts the excited sites.','The count varies between repeated samples.','Now enlarge every sample equally.','Watch counts and fractions separately.'],
   prediction:opts(2,'For independent sites with fixed excitation probability between zero and one, what happens when sample size quadruples?','Count spread doubles and fraction spread halves.|Both spreads double.|Count spread halves while fraction spread doubles.','The count standard deviation scales with the square root of sample size. Dividing by sample size reverses that scaling.','Distinguish the count from the fraction.'),
   reason:opts(1,'Why specify independent sites?','Correlated sites can change the variance of the sum.|All probabilities equal one under independence.|Independent sites always produce the same count.','Independence removes covariance terms in this variance calculation.','Consider neighboring sites switching together.'),
   controls:[['Independent sites',[16,64,256]],['Excitation probability',[.25,.5,.75]]],
   trials:[probe('Use 16 sites with probability 0.5.',0,1),probe('Increase to 64 sites.',1,1),probe('Repeat at 256 sites.',2,1)],
   observe(a,b){
     const N=16*4**a,p=(1+b)/4,mean=N*p,sd=Math.sqrt(N*p*(1-p)),percent=100*sd/N;
     return result({N,p,mean,sd,percent},[['Mean count',mean],['Count standard deviation',fix(sd)+' sites'],['Mean fraction',p],['Fraction standard deviation',fix(percent)+' percentage points']],
       'Independent sites with the same probability p give a binomial count. Its variance is Np(1 − p). Divide its standard deviation by N for the fraction. Bars span one standard deviation on either side of the mean, not guaranteed bounds or confidence intervals.','Track the widths on two fixed scales. The count scale spans 0 to 256 and the fraction scale spans 0 to 100 percent.');
   },
   film:[[0,0],[0,1],[1,1],[2,1]],
   paint:({N,p,mean,sd},s)=>{
     const ruler=(y,label,value,error,col)=>{
       const x=239+435*value,width=435*error;
       return txt(128,y+10,label,col,31)+line(239,y,674,y,Gray,4)+many(5,j=>line(239+108.75*j,y-13,239+108.75*j,y+13,Gray,3))+
         line(x-width,y,x+width,y,col,13)+line(x-width,y-21,x-width,y+21,col,4)+line(x+width,y-21,x+width,y+21,col,4)+
         diamond(x,y,8,White)+dot(x-width+2*width*s.glide,y-32,6,col);
     };
     return ['N = '+N+' · p = '+p,s.intro?'One standard deviation':'Fraction spread '+fix(100*sd/N)+' pp',
       panel(42,95,712,259)+ruler(164,'Count',mean/256,sd/256,Gold)+ruler(288,'Share',p,sd/N,Cyan)+
       txt(239,213,'0',Gray,28)+txt(674,213,'256',Gray,28)+txt(239,339,'0%',Gray,28)+txt(674,339,'100%',Gray,28)];
   },
   guide:[number('Among 64 independent sites with p = 0.5, what is the standard deviation of the count?',4,'sites','Variance is 64 × 0.5 × 0.5 = 16. Its square root is 4.','Take the square root after computing variance.')],
   transfer(i){
     const s=i+3,N=4*s*s;
     return specimen('A sample has '+N+' independent sites, each excited with probability 0.5.',
       number('Find the expected count.',N/2,'sites','The mean of the count is Np.','Multiply sample size by probability.'),
       number('Find the standard deviation of the count.',s,'sites','For p = 0.5 take the square root of one quarter of N.','Compute the variance first.'));
   },
   advanced(i){
     const n=i+10,f=i%3+2;
     return specimen('A sensor uses '+n+' independent sites of fixed excitation probability. Reduce the standard deviation of the observed fraction to 1/'+f+' of its current value.',
       number('How many sites must the new sensor contain?',n*f*f,'sites','Fraction spread scales as one divided by the square root of sample size.','Square the improvement factor.'),
       number('By what factor will the standard deviation of the raw count grow?',f,'times','Count spread scales with the square root of the new-to-old sample size ratio.','Keep counts separate from fractions.'));
   }
 });
 // Fixed pseudorandom prefix for directly comparable finite-sample runs.
 function samples(N,p){
   let x=1739;
   return seq(N,()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296<p?1:0;});
 }
 lesson('64',{
   title:'A bath full of samples',goal:'Compare a simulated finite population with the normalized equilibrium weights and quantify sampling variation.',
   lines:['A thermal model predicts an excited fraction.','Draw a small sample of sites.','More observations reveal a longer record.','Must every sample match the prediction?'],
   prediction:opts(2,'The simulated fraction differs from the equilibrium probability. Does one discrepancy prove a faulty equilibrium model?','No, finite draws can fluctuate.|Yes, every sample must equal its expectation.|Yes, a larger sample always matches exactly.','A prediction is a probability, not a guaranteed observed frequency.','Consider the natural scale of sampling variation.'),
   reason:opts(1,'Why compare the discrepancy with a standard deviation?','The typical variation depends on sample size and probability.|It guarantees agreement on the next run.|It forces the observed fraction to equal the prediction.','The comparison puts differences on a common fluctuation scale.','Use the spread of a fraction, not the count spread.'),
   controls:[['Sites sampled',[16,64,256]],['Gap divided by kT',['ln 2','ln 3','ln 4']]],
   trials:[probe('Use the first 16 draws at ln 3.',0,1),probe('Include the first 64 at that gap.',1,1),probe('Expand to all 256 at the same gap.',2,1)],
   observe(a,b){
     const N=16*4**a,r=b+2,p=1/(r+1),bits=samples(N,p),count=bits.reduce((sum,j)=>sum+j,0),observed=count/N,sd=Math.sqrt(p*(1-p)/N),z=(observed-p)/sd;
     return result({N,r,p,bits,count,observed,sd,z},[['Predicted upper share',fix(p*100)+'%'],['Expected count',fix(N*p)],['Excited sites',count+' of '+N],['Observed share',fix(observed*100)+'%'],['Share spread',fix(100*sd)+' percentage points'],['Observed minus predicted',fix(z)+' standard deviations']],
       'One ground and one excited state have relative weights 1 and 1/r at gap kT ln r. Normalize to obtain p = 1/(1 + r). An independent-site model gives fraction spread √(p(1 − p)/N). The simulator reuses a fixed pseudorandom prefix for each run. Overlapping runs are not independent replications.','Compare observed and predicted shares. Diamonds mark excited sites. A larger sample has smaller theoretical spread, but its realized error need not decrease.');
   },
   film:[[0,0],[0,1],[1,1],[2,1]],
   paint:({N,r,p,bits,count,observed},s)=>{
     const n=Math.sqrt(N),cell=254/n,active=s.intro?Math.max(1,Math.ceil(N*s.glide)):N;
     const bars=(y,label,f,col)=>txt(555,y,label,col,32)+rect(412,y+23,283,19,'#23425e',6)+rect(412,y+23,283*f,19,col,6);
     return ['Gap kT ln '+r+' · '+N+' sites',s.intro?'A fixed record of draws':count+' of '+N+' excited',
       panel(64,77,290,287)+many(N,j=>{const x=82+(j%n+.5)*cell,y=94+(Math.floor(j/n)+.5)*cell;
         return j>=active?dot(x,y,3,Gray):bits[j]?diamond(x,y,cell*.44,Gold):dot(x,y,cell*.32,Cyan);})+
       bars(142,'Expected',p,White)+bars(266,'Observed',s.intro?bits.slice(0,active).reduce((x,b)=>x+b,0)/active:observed,Gold)+
       line(412+283*p,157,412+283*p,193,White,3)+line(412+283*p,280,412+283*p,316,White,3)+
       dot(412+283*s.glide,339,6,Cyan)];
   },
   guide:[number('At gap kT ln 3 with one state per level, how many excited sites are expected among 64?',16,'sites','Normalize the weights 1 and 1/3 to get one quarter. Then multiply by 64.','Use the prediction, not the observed tally.')],
   transfer(i){
     const n=i+3,r=2+i%3,k=i%2+1;
     return specimen('One state per level has weights 1 and 1/'+r+'. A sample of '+n*(r+1)+' independent sites contains '+(n+k)+' excited sites.',
       number('What count does equilibrium predict on average?',n,'sites','The upper probability is one divided by the sum of the weight ratio denominator and one.','Normalize the two weights and multiply by sample size.'),
       number('How far above expectation is the observation?',k,'sites','Subtract the mean from the observed count.','Compare counts in the same units.'));
   },
   advanced(i){
     const s=i+3,r=i%4+2,z=i%3+1,N=4*s*s;
     return specimen('One ground state has weight 1 and '+r+' upper states each have weight 1/'+r+'. Among '+N+' independent sites, '+(N/2+z*s)+' are excited. Compare with the normalized equilibrium prediction.',
       number('Find the standard deviation of the excited count.',s,'sites','Combined upper weight equals ground weight. The count spread is the square root of Np(1 − p).','Normalize after summing the upper states.'),
       number('How many count standard deviations above the mean is this observation?',z,'standard deviations','Subtract Np from the count and divide by the count spread.','Center the count before scaling it.'));
   }
 });
})(typeof window==='undefined'?globalThis:window);
