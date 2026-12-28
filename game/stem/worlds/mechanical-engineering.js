/* Mechanical Engineering • Idealized virtual mechanisms, no hardware control or design ratings. Each mission is a deterministic
   transform of its indexed controls and playback clock. No remote data. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const round=x=>Number.isSafeInteger(x)&&x>=0?x%192:0;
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
 const Cyan='#81ece2',Gold='#ffca7c',White='#eef9ff',Gray='#91acc9',Rose='#ffa095';
 const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
 const rect=(x,y,width,height,fill,rx=7,stroke='none',sw=2)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const line=(x,y,u,v,color=Gray,sw=4,dash='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
 const dot=(x,y,r,color=Cyan,rim='none',sw=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${rim}" stroke-width="${sw}"/>`;
 const poly=(pts,fill,stroke='none',sw=2)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
 const txt=(x,y,value,color=White,size=34)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}">${esc(value)}</text>`;
 const many=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
 const diamond=(x,y,s,col)=>poly([[x,y-s],[x+s,y],[x,y+s],[x-s,y]],col,'#142138',2);
 const beacon=(x,y,c=Cyan)=>dot(x,y,19,'none',c,2)+dot(x,y,10,c,'#061628',3)+dot(x-2,y-3,3,'white');
 const panel=(x,y,w,h)=>rect(x,y+5,w,h,'#041021',21)+rect(x,y,w,h,'#0c2037',21,'#38546f',3);
 function frame(key,title,bottom,body,f){
   const id='virtualMech'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="630" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#2b4864"/><stop offset=".62" stop-color="#161d33"/><stop offset="1" stop-color="#080b18"/></radialGradient>
     <linearGradient id="${id}m" x2="0" y2="1"><stop stop-color="#bdced7"/><stop offset=".18" stop-color="#688796"/><stop offset=".55" stop-color="#29415b"/><stop offset="1" stop-color="#0b1729"/></linearGradient></defs>
     ${rect(0,0,800,450,'url(#'+id+'n)',0)}
     ${many(46,i=>dot((i*137+17)%800,65+(i*i*31+17*i)%300,i%5===0?1.8:.9,'#8addff99'))}
     ${many(9,i=>line(400+(i-4)*54,300,400+(i-4)*136,405,'#75c1d427',2))}
     ${line(0,359,800,359,'#60789939',2)}
     ${body.replaceAll('@metal','url(#'+id+'m)')}
     ${rect(0,0,800,63,'#031125db',0)}${txt(400,43,title,White,36)}
     ${rect(0,385,800,65,'#041022ea',0)}${txt(400,429,bottom,Gold,34)}
   </svg>`;
 }


 const opts=(seed,ask,list,why,clue)=>pick(seed,ask,...list.split('|'),why,clue);
 function lesson(tag,m){
   const id='U10-P01-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Mechanical Engineering',experiment,draw,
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



 const claim=classify;
 const Mint='#80eabd',Slate='#667aab';
 const card=(x,y,w,h,c=Slate)=>rect(x-w/2+3,y-h/2+5,w,h,'#030c20',16)+rect(x-w/2,y-h/2,w,h,'#111733',15,c,3);
 const chip=(x,y,w,v,c=Cyan)=>card(x,y,w,63,c)+tag(x,y+10,v,c);

 const report=(i,ask,right,a,b,why,clue)=>pick(i,ask,String(right),String(a),String(b),why,clue);
 const origin=(i,rev,n,step=5)=>n+step*i+Number(rev);

 const sum=values=>values.reduce((a,b)=>a+b,0);
 const seq=(n,f)=>Array.from({length:n},(_,j)=>f(j));
 const range=(n,start=0)=>seq(n,i=>start+i);
 const chain=values=>values.length?values.join(' → '):'None';
 function row(values,s,mark=[],y=225,idx=true){
   const step=672/values.length;
   return values.map((value,j)=>{const x=400+step*(j-(values.length-1)/2),c=mark.includes(j)?Gold:Gray;
     return chip(x,y,step-14,value,c)+(idx?tag(x,y+79,j,Cyan):'')+
       (mark.includes(j)?diamond(x,y-54,10,c):'');
   }).join('')+scan(116,354,568,s);
 }
 function meter(x,y,count,limit,c){
   return many(limit,j=>rect(x+j*436/limit,y,436/limit-6,36,j<count?c:Slate,6));
 }
 function bars(s,a,b,names,units){
   const max=Math.max(a,b,1);
   return [a,b].map((v,j)=>{const y=133+j*126,c=j?Gold:Cyan;
     return tag(143,y+22,names[j],c)+rect(252,y-18,387,64,Deep,11)+rect(252,y-18,387*v/max,64,c,10)+tag(705,y+23,v,White);
   }).join('')+scan(252,342,387,s);
 }
 const track=(x,y,X,Y,s,c=Gold)=>arrow(x,y,X,Y,c)+beacon(x+(X-x)*s.glide,y+(Y-y)*s.glide,c);
 const plan=(title,labels,values,s,caption)=>[title,caption,labels.map((l,j)=>tag(400+(j-1)*235,147,l,White)+chip(400+(j-1)*235,240,186,values[j],j===1?Gold:Cyan)).join('')+scan(130,337,540,s)];

 const show=(x,places=6)=>String(+x.toPrecision(places));
 const curve=(pts,c=Cyan,w=4)=>'<polyline points="'+pts.map(([x,y])=>show(x)+','+show(y)).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 const decimal=(x,d=4)=>Number(x.toFixed(d));
 const ask=(q,v,unit,why,hint)=>number(q,decimal(v),unit,why,hint,.000051);
 const field=(x,y,count,cols,dx,dy,s,sel=()=>false)=>many(count,j=>{
   const u=x+j%cols*dx,v=y+Math.floor(j/cols)*dy,c=sel(j)?Gold:Cyan;
   return rect(u+3,v+3,dx-8,dy-8,sel(j)?'#603b2d':'#163456',7,c,2);
 });


 const mean=xs=>sum(xs)/xs.length;
 const signed=x=>x>0?'+'+x:String(x);
 const trials=[[0,0,'Reference'],[1,0,'Change one setting'],[1,1,'Adjust the second setting']];
 const film=[[0,0],[1,0],[0,1],[1,1]];
 const ids=['A','B','C'];
 const mark=x=>[1,2,4][x];

 const guide=(q,n,u,w,h)=>number(q,n,u,w,h);

 const dec=(q,n,u,w,h)=>number(q,decimal(n,2),u,w,h,.0051);
 const radians=d=>d*Math.PI/180;
 const pin=(x,y,c=Gold)=>dot(x,y,15,'@metal',Deep,3)+dot(x,y,9,Deep,c,2)+line(x-4,y-3,x+4,y+3,White,2);
 const L=(x,y,w,h)=>rect(x,y,w,h,'@metal',5,Deep,2);
 const bracket=(x,y)=>poly([[x-33,y+36],[x,y],[x+33,y+36]],'#49687b',Cyan,2)+L(x-40,y+35,80,13)+pin(x,y);
 const pass=b=>b?'Pass':'Miss';
 function ruler(s,x,y,length,v){
   return line(x,y,x+length,y,Gold,2)+many(11,j=>line(x+length*j/10,y-5-6*(j%5===0),x+length*j/10,y+5+6*(j%5===0),Gold,2))+
     tag(x+length/2,y+47,v,Gold)+beacon(x+s.glide*length,y,Cyan);
 }
 function lift(s,height,force){
   const y=261-height*(s.intro?s.glide:1);
   return L(222,320,357,31)+L(244,96,23,228)+L(538,96,23,228)+L(222,85,357,20)+
     line(401,105,401,y,Gold,6)+dot(401,100,19,'@metal',Slate,3)+pin(401,100)+
     L(272,y+37,261,16)+rect(316,y-12,172,49,'#493637',9,Gold,3)+tag(402,y+21,force+' N',Gold)+
     arrow(599,300,599,300-height,Cyan,5)+scan(126,358,555,s);
 }
 function support(s,loads,left,right){
   const x=t=>125+t*137.5;
   return L(85,216,630,22)+bracket(125,235)+bracket(675,235)+
     [left,right].map((f,k)=>arrow(125+550*k,350,125+550*k,287,Cyan,5)+tag(247+300*k,323,f+' N')).join('')+
     loads.map(([t,f])=>arrow(x(t),136,x(t),207,Gold,5)+tag(x(t),118,f+' N',Gold)).join('')+
     scan(179,360,442,s,Violet);
 }
 function wave(s,amplitude,cycles,damping=0){
   const pts=seq(101,k=>[101+k*5.98,218-94*amplitude*Math.exp(-damping*k/100)*Math.cos(k/100*cycles*2*Math.PI)]);
   const p=pts[Math.round(100*s.glide)];
   return panel(65,85,670,269)+line(100,218,701,218,Gray,3,'8 8')+curve(pts,Cyan,5)+beacon(...p,Gold);
 }

 const speech={
 11:'A parcel needs to reach another shelf.|The height matters alongside the load.|Different designs can serve the same need.|Which test would demonstrate a successful lift?',
 12:'The sketch records a distance in millimeters.|Our virtual timer records the travel time.|The speed display uses meters per second.|Will these readings describe the same journey?',
 13:'A small drawing represents a larger mechanism.|The scale connects paper and physical lengths.|A dimension label describes the intended part.|What changes when the drawing is resized?',
 14:'The parcel lift enters a simulated trial.|Our brief includes several measurable limits.|A fast run can miss another requirement.|Which evidence belongs in the acceptance decision?',
 21:'A beam rests on two supports.|A load travels toward the right end.|Both supports push upward against the load.|How does their share of the load change?',
 22:'A force acts beside a pivot.|Move its line of action farther away.|The force itself can remain unchanged.|What changes about its turning effect?',
 23:'Two forces point in opposite directions.|Their lines of action are separated.|Watch the tendency to rotate about the center.|Does force balance settle the question?',
 24:'Two parcels rest along a supported beam.|Their positions set the turning moments.|Find the support forces from this diagram.|Which second check catches a mistaken result?',
 31:'A virtual bar carries an axial load.|Cut across it to reveal the area.|Compare the extension with the original length.|Which measure describes relative stretch?',
 32:'Two bars share a material model.|Their lengths and cross sections can differ.|An equal force produces different extensions.|Which bar resists displacement more strongly?',
 33:'A repeating load traces a familiar cycle.|Its peak stays below a static limit.|Repeated cycles can still cause damage.|Which evidence addresses the intended lifetime?',
 34:'A lightweight link carries a virtual load.|The brief limits both stress and extension.|A strong candidate can still stretch too far.|Which choice meets both requirements?',
 41:'One gear drives its neighbor through contact.|The teeth pass at a shared rate.|A larger wheel needs more teeth per turn.|How do speed and torque change together?',
 42:'A rotating crank guides a sliding block.|A rigid link connects their moving pins.|The block slows near each turning point.|What sets the full travel distance?',
 43:'A shaft spins inside two supports.|A resisting moment opposes its rotation.|Even a small drag consumes power.|How does speed affect that loss?',
 44:'A motor turns the lift through gears.|A drum winds the virtual cable.|Change the reduction and trace the power.|Which setting meets speed and load requirements?',
 51:'A displaced mass moves toward equilibrium.|Its spring pulls harder with greater displacement.|Change the mass and watch another cycle.|What sets the natural frequency?',
 52:'A repeating force drives our virtual platform.|Slide its frequency toward the natural frequency.|The steady response builds into a peak.|How does damping shape that peak?',
 53:'The drive stops and the platform rings.|Each cycle loses some mechanical energy.|Trace the falling envelope around the motion.|What changes when damping is stronger?',
 54:'The platform must respond to a command.|It must also reject repeated vibration.|Several settings improve one measurement more.|Which balances both limits in our trials?',
 61:'A pin fits inside a wider slot.|Each dimension comes with allowed variation.|Combine opposite ends of the two ranges.|Where is the smallest clearance?',
 62:'A small dimension change enters our model.|One output follows a squared relationship.|Another changes in direct proportion.|Which output is more sensitive here?',
 63:'Two mechanisms have different starting costs.|A repeated service cost changes the comparison.|Choose a longer operating period and compare.|When does the preferred option switch?',
 64:'A nominal mechanism passes the simulated test.|Actual dimensions can occupy a permitted range.|Check both extremes against the operating limits.|Which edge exposes the hidden failure?'
 };

 lessons(11,{
   title:'From a need to a test',goal:'Turn a parcel delivery need into observable load and travel requirements.',
   prediction:opts(1,'Which statement can be checked directly in a virtual trial?','Lift a 6 N load through at least 300 mm.|Make the lift convenient.|Use a fashionable mechanism.','A stated load and a measurable travel threshold let us evaluate a trial.','Can two reviewers compare it with the same measurements?'),
   reason:opts(0,'Why keep a specific motor type out of the basic need?','Several designs may satisfy the same performance requirement.|Measurements depend only on motor color.|A motor name guarantees the required travel.','Separate the desired outcome from one possible way to achieve it.','What must the parcel actually do?'),
   controls:[['Demonstrated load in N',['4','6','8']],['Travel in mm',['200','300','400']]],trials,film,
   observe(a,b){const f=4+2*a,h=200+100*b;
     return state(a,b,[['Load ≥ 6 N',pass(f>=6)],['Travel ≥ 300 mm',pass(h>=300)],['Combined test',pass(f>=6&&h>=300)]],'In this virtual brief a qualifying demonstration carries at least 6 N through at least 300 mm. Both conditions must hold on that run. This single test does not establish durability.','Compare a run that meets one requirement with one that meets both.',{f,h});},
   paint:({f,h},s)=>['Trial load '+f+' N   •   travel '+h+' mm','Both lower bounds must be met',lift(s,h*.32,f)],
   guide:opts(1,'A trial lifts 8 N through 280 mm. The minimums are 6 N and 300 mm. Which condition fails?','Travel.|Load.|Neither.','The load is sufficient, but travel falls 20 mm short.','Check both measurements separately.')
 },(i,rev)=>{const n=origin(i,rev,15,1),k=i%2;
   return specimen('The virtual brief requires at least 8 N and '+(3*n)+' mm of travel on the same run. A trial moves '+(k?7:8)+' N through '+(4*n)+' mm.',
     number(rev?'If required travel doubles, how much additional travel beyond this trial is needed?':'How much travel margin does this run have over the original minimum?',rev?2*n:n,'mm','Subtract the shorter travel from the longer after applying the stated change.','Compare travel requirements with the same trial.'),
     claim(i,'What was the original trial verdict?','Both conditions pass.|Only load fails.|Only travel fails.',k,'Each lower bound includes equality. Both must pass.','Check the actual force as well as travel.'));
 });
 lessons(12,{
   title:'Across the unit boundary',goal:'Convert displacement and time to compatible units before comparing mean speeds.',
   prediction:opts(2,'A sketch specifies 250 mm of travel. How many metres is that?','0.25 m.|2.5 m.|250,000 m.','One metre contains 1,000 millimetres.','Divide a millimetre count by one thousand.'),
   reason:opts(2,'Why is a force in newtons different from a mass in kilograms?','Weight depends on both mass and gravitational acceleration.|Both are names for the same quantity.|A kilogram is one newton everywhere.','The weight magnitude is mass times local gravitational acceleration.','Check the quantity represented by each unit.'),
   controls:[['Travel in mm',['100','200','400']],['Travel time in s',['1','2','4']]],trials,film,
   observe(a,b){const h=100*mark(a),t=mark(b),speed=h/t;
     return state(a,b,[['Distance',h/1000+' m'],['Mean speed',speed+' mm/s'],['Same speed',speed/1000+' m/s']],'Divide one-way travel by elapsed time for mean speed. A metre per second equals 1,000 millimetres per second.','Find two different distance and time pairs with equal mean speed.',{h,t,speed});},
   paint:({h,t,speed},s)=>plan('One-way travel    •    '+t+' s',['mm','mm/s','m/s'],[h,speed,speed/1000],s,'One motion in two length units'),
   guide:guide('A platform travels 600 mm in 3 s. What is its mean speed in m/s?',.2,'m/s','Divide 0.6 m by three seconds.','Convert the travel to metres first.')
 },(i,rev)=>{const n=origin(i,rev,30,1),t=2+i%4;
   return specimen('The virtual carriage moves '+(t*n)+' mm in '+t+' s without reversing. One metre equals 1,000 mm.',
     number(rev?'How far in metres would it travel in 10 s at the same speed?':'What is the mean speed in m/s?',rev?n/100:n/1000,rev?'m':'m/s','Convert the travel to metres and divide by time. Use that speed to infer travel over a new interval.','Track time in seconds throughout.'),
     claim(i,'If the same distance takes twice as long, what happens to mean speed?','It halves.|It doubles.|It stays fixed.',0,'At fixed travel the duration is in the denominator.','Write distance over time.'));
 });
 lessons(13,{
   title:'Read the dimension line',goal:'Use drawing scale and dimension labels without confusing image size with intended dimensions.',
   prediction:opts(1,'A drawing at 1:4 scale has a 25 mm line. What length does it represent?','100 mm.|6.25 mm.|25 mm.','One drawing unit represents four part units.','Identify which side refers to the sketch.'),
   reason:opts(1,'If a screenshot is enlarged, what should govern the intended part length?','The explicit dimension annotation.|The displayed pixel width.|The screen diagonal.','Resizing changes visible length without changing the design dimension.','Look for the recorded nominal value.'),
   controls:[['Part length in mm',['80','120','160']],['Scale',['1:1','1:2','1:4']]],trials,film,
   observe(a,b){const part=80+40*a,k=mark(b),drawing=part/k;
     return state(a,b,[['Dimension label',part+' mm'],['Scale','1:'+k],['Length on original drawing',drawing+' mm']],'At scale 1:k, original drawing length is actual length divided by k. Dimension numbers give intended part lengths. Screen pixels are schematic.','Keep the part fixed while changing the scale. Does the dimension value change?',{part,k,drawing});},
   paint:({part,k,drawing},s)=>{const w=drawing*3.4,x=400-w/2;
     return ['Scale 1:'+k+'    •    drawn '+drawing+' mm','Annotation gives intended length',L(x,132,w,76)+pin(x+20,170)+pin(x+w-20,170)+
       line(x,220,x,287,Gray,2)+line(x+w,220,x+w,287,Gray,2)+ruler(s,x,272,w,part+' mm')];},
   guide:guide('A sketch at 1:5 shows 30 mm on paper. What is the intended part length?',150,'mm','Multiply by five.','One drawing unit represents five part units.')
 },(i,rev)=>{const n=origin(i,rev,12,1),k=3+i%3;
   return specimen('At 1:'+k+' scale, a line on an original drawing measures '+n+' mm. The copy is enlarged by a factor of two.',
     number(rev?'What would this line measure on a new 1:2 drawing of the same part?':'What part length is intended?',rev?n*k/2:n*k,'mm','Recover the true part length from the original scale. A new 1:2 drawing uses half the part length.','The enlarged copy does not alter the part.'),
     claim(i,'What should happen to the printed dimension value on a resized copy?','Keep the intended part length.|Double the stated length.|Replace it with screen pixels.',0,'The dimension records design intent.','Separate the copy size from the design.'));
 });
 const runs=[[6,300,3],[6,320,4],[5,340,2]];
 lessons(14,{
   title:'The acceptance sheet',goal:'Evaluate a virtual lift against a combined load, travel and maximum-time brief.',
   prediction:opts(0,'Which acceptance rule is unambiguous?','Lift at least 6 N at least 300 mm in at most 3 s.|Usually lift a large parcel quickly.|Use any design that feels fast.','The first rule gives units, bounds and an observable test outcome.','Look for limits on all three quantities.'),
   reason:opts(2,'Why can fast travel alone be insufficient?','The same run must also satisfy load and distance.|Speed guarantees every load.|A short run proves full travel.','A good result on one measure cannot replace another stated requirement.','Check each item in the brief.'),
   controls:[['Recorded trial',ids],['Time limit in s',['2','3','4']]],trials,film,
   observe(a,b){const [load,h,t]=runs[a],limit=b+2,ok=load>=6&&h>=300&&t<=limit;
     return state(a,b,[['Load',load+' N'],['Travel',h+' mm'],['Elapsed',t+' s'],['Verdict',pass(ok)]],'Require load ≥ 6 N, travel ≥ 300 mm and elapsed time ≤ the selected limit. All measurements must come from one trial. Equality passes.','Find a trial whose result changes when only the time limit changes.',{load,h,t,limit,ok});},
   paint:({a,load,h,t,limit,ok},s)=>plan('Trial '+ids[a]+'    •    limit '+limit+' s',['Load N','Lift mm','Time s'],[load,h,t],s,'Combined verdict    •    '+pass(ok)),
   guide:opts(2,'A 6 N trial reaches 300 mm in exactly 3 s. The brief says at least 6 N, at least 300 mm, at most 3 s. Does it pass?','Yes, all boundaries qualify.|No, the time must be less than 3.|No, all measurements must exceed the limits.','At least and at most include equality.','Inspect the boundary wording.')
 },(i,rev)=>{const n=origin(i,rev,20,1),k=i%3,t=3+Number(k===1);
   return specimen('Lift at least 6 N through at least '+(3*n)+' mm in at most 3 s. The virtual test carries '+(k===2?5:6)+' N through '+(t*n)+' mm in '+t+' s.',
     number(rev?'What travel would this speed deliver in two seconds?':'What mean speed was demonstrated?',rev?2*n:n,rev?'mm':'mm/s','Divide actual travel by actual elapsed time. Use that rate for any requested duration.','The required travel may differ from the measured travel.'),
     claim(i,'What verdict follows for the recorded run?','Passes all limits.|Misses only time.|Misses only load.',k,'Compare actual load, total travel and total duration separately.','Do not substitute average speed for the three limits.'));
 });

 lessons(21,{
   title:'Sharing a support load',goal:'Resolve vertical support reactions under a moving point load on a weightless virtual beam.',
   prediction:opts(0,'Move one downward load toward the right support. How does that support’s reaction change?','It rises.|It falls.|Both reactions stay equal.','The moment of the load about the left end increases. The right reaction must provide an equal opposing moment.','Measure the load position from the left support.'),
   reason:opts(2,'Why must both upward reactions still add to the load?','The beam has zero vertical acceleration and no other vertical loads.|The supports must always carry equal forces.|Moment balance alone guarantees every force balance.', 'With no beam weight, the net vertical force must vanish in equilibrium.','List all external vertical forces.'),
   controls:[['Load in N',['4','8','12']],['Position from left in m',['1','2','3']]],trials,film,
   observe(a,b){const W=4*(a+1),x=1+b,R=W*x/4,left=W-R;
     return state(a,b,[['Span','4 m'],['Left reaction',left+' N'],['Right reaction',R+' N'],['Upward sum',left+R+' N']],'The simply supported virtual beam has negligible weight. The load acts straight down. Taking moments about the left support gives 4R = Wx. The other reaction supplies the remaining force.','Move one load along the beam. Watch the reaction sum.',{W,x,R,left});},
   paint:({W,x,R,left},s)=>['Load at '+x+' m on a 4 m span','Upward reactions balance the load',support(s,[[x,W]],left,R)],
   guide:guide('A 12 N load acts 1 m from the left end of a weightless 4 m beam. What is the right reaction?',3,'N','Balance the 12 N·m moment with a 4 m lever arm.','The right support acts four metres from the left.')
 },(i,rev)=>{const n=origin(i,rev,3,1),x=1+i%3;
   return specimen('A weightless 4 m beam has simple supports at its ends. A downward point load of '+(4*n)+' N acts '+x+' m from the left support. The beam is in static equilibrium.',
     number(rev?'What is the left reaction?':'What is the right reaction?',n*(rev?4-x:x),'N','Take moments about the opposite support. Divide the load moment by the span.','Use the arm measured from the chosen pivot.'),
     claim(i,'Which reaction is larger?','Left.|They match.|Right.',i%3,'The nearer support carries more of this single load.','Compare the position to midspan.'));
 });
 lessons(22,{
   title:'The perpendicular arm',goal:'Use the perpendicular moment arm and name the direction of a turning tendency.',
   prediction:opts(2,'Which distance enters the magnitude of a force moment?','Perpendicular distance from pivot to the force line.|Any distance along the bar.|Only the total length of the bar.','Moment magnitude equals force times the shortest distance from the pivot to its line of action.','Imagine extending the force arrow to a straight line.'),
   reason:opts(0,'What happens if the force line passes through the pivot?','Its moment about that pivot vanishes.|Its force becomes zero.|The rotation must accelerate.', 'A nonzero force can have a zero lever arm about one chosen point.','Find the shortest separation.'),
   controls:[['Offset in m',['−1','0','1','2']],['Downward force in N',['2','4','6']]],trials:[[0,0,'Left'],[1,0,'Through pivot'],[2,0,'Right']],film,
   observe(a,b){const x=a-1,F=2*(b+1),M=-x*F;
     return state(a,b,[['Perpendicular arm',Math.abs(x)+' m'],['Signed moment',signed(M)+' N·m'],['Sense',M>0?'Counterclockwise':M<0?'Clockwise':'Zero']],'Signed offset is positive to the right. Counterclockwise moments count positive. A downward force F at offset x has moment −xF. The arm is measured horizontally.','Move the same downward force through the pivot. Track the sign.',{x,F,M});},
   paint:({x,F,M},s)=>['Offset '+signed(x)+' m   •   load '+F+' N','Moment '+signed(M)+' N·m',L(106,216,583,26)+bracket(342,239)+arrow(342+137*x,113,342+137*x,202,Gold,6)+line(342+137*x,201,342+137*x,301,Gold,2,'7 5')+scan(118,345,564,s)],
   guide:guide('A 5 N force has perpendicular arm 0.4 m. Find the moment magnitude.',2,'N·m','Multiply the force by its perpendicular arm.','Use the distance to the force line.')
 },(i,rev)=>{const n=origin(i,rev,5,1),k=i%2;
   return specimen('A downward force of '+n+' N acts on a horizontal lever, 0.5 m to the '+(k?'left':'right')+' of its pivot.',
     number(rev?'What force at a perpendicular arm of 0.25 m could balance its moment?':'What is its moment magnitude?',rev?2*n:n/2,rev?'N':'N·m','Find the original moment as force times 0.5 m. An opposing moment of equal size balances it.','A shorter balancing arm needs a larger force.'),
     claim(i,'Which sense does the original moment have?','Clockwise.|Counterclockwise.|Zero.',k,'A downward force to the right turns clockwise. Moving it left reverses the moment.','Locate the force relative to the pivot.'));
 });
 lessons(23,{
   title:'A pair of opposing forces',goal:'Test both translational and rotational equilibrium for two prescribed vertical forces.',
   prediction:opts(1,'Can equal and opposite forces have a nonzero total moment?','Yes, if their lines are separated.|No, force cancellation guarantees balance.|Only when both point upward.','Equal opposite forces on distinct parallel lines form a couple. The net force vanishes but a turning tendency remains.','Compare their lines of action.'),
   reason:opts(0,'What must vanish for a rigid body initially at rest to remain in static equilibrium?','Net force and net moment.|Only vertical force.|Only moment about one chosen point.', 'Translation and rotation have separate balance conditions.','Check what can still rotate.'),
   controls:[['Separation in m',['0','1','2']],['Force magnitude in N',['3','6','9']]],trials,film,
   observe(a,b){const F=3*(1+b),M=a*F;
     return state(a,b,[['Vertical resultant','0 N'],['Couple magnitude',M+' N·m'],['Balanced?',M?'No':'Yes']],'The left force acts down and the right force acts up. Each has the same magnitude. The net moment is their common force times the perpendicular separation. No other loads act.','Find a zero force sum with nonzero rotation tendency.',{F,M});},
   paint:({a,F,M},s)=>['Each force '+F+' N    •    gap '+a+' m','Couple magnitude '+M+' N·m',L(119,211,561,31)+
     arrow(400-112*a,104,400-112*a,201,Gold,6)+arrow(400+112*a,351,400+112*a,251,Cyan,6)+scan(126,368,545,s)],
   guide:guide('Two opposite parallel forces of 4 N each are 1.5 m apart. What is their couple magnitude?',6,'N·m','Use one force times the full separation.','Avoid using twice the force with the same separation.')
 },(i,rev)=>{const n=origin(i,rev,4,1);
   return specimen('A pair of equal and opposite vertical forces of '+n+' N acts along lines 2 m apart on a free rigid body. It starts at rest.',
     number(rev?'What opposite couple is needed after separation increases to 3 m?':'What is the original moment magnitude?',n*(rev?3:2),'N·m','Use a single force multiplied by the current separation. The balancing couple has the opposite sign.','The force sum remains zero.'),
     claim(i,'With the original forces alone, what is true?','Translation balances, rotation does not.|Both conditions balance.|The total force equals twice one force.',0,'A couple has a nonzero moment independent of the reference point.','Inspect the moment separately.'));
 });
 lessons(24,{
   title:'The two-parcel balance',goal:'Use a free-body diagram to balance forces and moments under two downward point loads.',
   prediction:opts(0,'For two downward loads between supports, how do their moments about the left end combine?','Add the two clockwise magnitudes.|Use the heavier load only.|Subtract because there are two forces.', 'Both are to the right of the pivot and point downward. Each turns the same way.','Keep a consistent pivot.'),
   reason:opts(1,'After solving for the right reaction, what checks the left one?','Their sum must equal the total downward force.|Both reactions must be identical.|Their difference always equals the beam length.', 'The other independent equation is vertical force balance.','The beam has negligible weight.'),
   controls:[['First load in N',['4','8','12']],['Second load in N',['4','8','12']]],trials,film,
   observe(a,b){const W=4*(a+1),P=4*(b+1),R=(W+3*P)/4,left=W+P-R;
     return state(a,b,[['Clockwise load moment',W+3*P+' N·m'],['Left reaction',left+' N'],['Right reaction',R+' N'],['Vertical residual',left+R-W-P+' N']],'On a weightless 4 m beam, the first parcel acts at 1 m and the second at 3 m from the left. The right reaction counters both clockwise moments. Check the vertical resultant independently.','Move weight between the two positions and compare reactions.',{W,P,R,left});},
   paint:({W,P,R,left},s)=>['Loads at 1 m and 3 m    •    span 4 m','Reactions '+left+' N and '+R+' N',support(s,[[1,W],[3,P]],left,R)],
   guide:guide('A 4 m beam carries 4 N at 1 m and 8 N at 3 m from its left support. What is the right reaction?',7,'N','The total clockwise moment is twenty-eight. Divide by the four-metre span.','Use both loads.')
 },(i,rev)=>{const n=origin(i,rev,4,1),k=i%2,x=4*n,y=x+(k?-4:4);
   return specimen('A weightless beam rests on end supports 4 m apart. Downward loads of '+x+' N and '+y+' N act at 1 m and 3 m from the left respectively.',
     number(rev?'What upward force is required at the left support?':'What upward force is required at the right support?',rev?(3*x+y)/4:(x+3*y)/4,'N','Take moments about the other end, or find the right reaction first and subtract from the total load.','When switching pivots, reverse the two arms.'),
     claim(i,'Which support carries more load?','Right.|Left.|They are equal.',k,'The larger load is closer to the support with the greater reaction.','Check the symmetry of the two positions.'));
 });

 function sampleBar(s,width,stretch){
   const y=211,x=248,u=553+stretch;
   return rect(x,y-width/2,u-x,width,'@metal',4,Cyan,3)+many(6,k=>line(x+41*k+35,y-width/2,x+41*k+35,y+width/2,Deep,1))+
     arrow(x-9,y,109,y,Gold,7)+arrow(u+9,y,704,y,Gold,7)+line(553,109,553,312,White,2,'7 8')+scan(188,341,422,s);
 }
 lessons(31,{
   title:'Inside the stretched link',goal:'Distinguish normal engineering stress from engineering strain in a uniform axial model.',
   prediction:opts(1,'At fixed axial force, what happens to average stress when original area doubles?','It halves.|It doubles.|It is unchanged.','Average engineering stress is force divided by original cross-sectional area.','Consider the load assigned per unit area.'),
   reason:opts(2,'Why is engineering strain dimensionless?','It divides length change by original length.|It measures force divided by area.|It counts elapsed seconds.','The length units cancel in the extension ratio.','Use equal units for both lengths.'),
   controls:[['Axial load in N',['40','80','120']],['Area in mm²',['4','8','12']]],trials,film,
   observe(a,b){const F=40*(a+1),A=4*(b+1),stress=F/A,strain=stress/1000;
     return state(a,b,[['Stress',decimal(stress,3)+' MPa'],['Strain',decimal(strain,6)],['Strain percent',decimal(100*strain,3)+'%']],'Uniform axial stress = F/A. One N/mm² is one MPa. Use an ideal linear modulus of 1,000 MPa so strain = stress / modulus. The drawing exaggerates stretch.','At fixed force double the area. Compare stress and strain.',{F,A,stress,strain});},
   paint:({F,A,stress,strain},s)=>['Force '+F+' N    •    area '+A+' mm²','Stress '+decimal(stress,2)+' MPa    •    '+decimal(100*strain,2)+'%',sampleBar(s,31+5*A,2000*strain)],
   guide:guide('A 60 N tension is spread across 12 mm². What is the average stress?',5,'MPa','Each square millimetre carries five newtons.','Divide force by area.')
 },(i,rev)=>{const n=origin(i,rev,4,1);
   return specimen('A uniform virtual link of area 10 mm² carries '+10*n+' N in axial tension. Its modulus is 10,000 MPa and original length is 100 mm. Use stress = force / area in MPa, and strain = stress / modulus.',
     number(rev?'How many millimetres does it lengthen in this linear model?':'What is the average stress?',rev?n/100:n,rev?'mm':'MPa','Compute stress from original area. For extension, multiply stress divided by modulus by the original length.','A strain is a length ratio.'),
     claim(i,'At the same force, how would doubling area change strain?','Halve it.|Double it.|No change.',0,'The material modulus stays fixed while stress halves.','Keep the material unchanged.'));
 });
 lessons(32,{
   title:'Shape sets stiffness',goal:'Separate Young’s modulus as a material property from the axial stiffness of a particular link.',
   prediction:opts(0,'If a uniform axial link doubles in length at fixed area and modulus, what happens to stiffness?','It halves.|It doubles.|Its modulus doubles.','Axial stiffness is EA/L. More length allows more extension under the same force.','Length appears in the denominator.'),
   reason:opts(1,'Why might two links made of one material have different stiffness?','Their geometry can differ.|Every link has the same stiffness.|Modulus depends on the drawing scale.','Modulus belongs to the material model while stiffness also includes length and section area.','Identify the two dimensions in EA/L.'),
   controls:[['Length in mm',['50','100','200']],['Area in mm²',['4','8','16']]],trials,film,
   observe(a,b){const length=50*mark(a),area=4*mark(b),k=1000*area/length,z=20/k;
     return state(a,b,[['Axial stiffness',k+' N/mm'],['Extension at 20 N',z+' mm']],'For a uniform linear bar use modulus E = 1,000 N/mm². Stiffness k = EA/L in N/mm and extension = force / k. Shape and motion are schematic.','Find two geometries with the same stiffness.',{length,area,k,z});},
   paint:({length,area,k,z},s)=>['Length '+length+' mm    •    area '+area+' mm²','Stiffness '+k+' N/mm    •    stretch '+z+' mm',sampleBar(s,20+5*area,64*z)],
   guide:guide('A link has stiffness 40 N/mm. How far does a 10 N force stretch it?',.25,'mm','Divide force by stiffness.','Use displacement = F/k.')
 },(i,rev)=>{const n=origin(i,rev,5,1);
   return specimen('A virtual link has E = 1,000 N/mm², area '+n+' mm² and length 100 mm. For axial stiffness use k = EA/L.',
     number(rev?'What force would produce 0.2 mm of extension?':'What axial stiffness follows?',rev?2*n:10*n,rev?'N':'N/mm','Find k using original geometry. Multiply k by extension for force.','Watch whether force or stiffness is requested.'),
     claim(i,'If both length and area double at the same modulus, what happens to k?','It stays fixed.|It quadruples.|It halves.',0,'The area-to-length ratio remains the same.','Compare numerator and denominator factors.'));
 });
 lessons(33,{
   title:'Beyond a static limit',goal:'Interpret cyclic trial evidence, failure counts and observations censored before failure.',
   prediction:opts(2,'Can repeated loading damage a virtual part even below its one-time strength?','Yes, cyclic damage can accumulate.|No, static strength answers every lifetime question.|Only if the mean load is zero.','Fatigue concerns repeated cycles. A single static threshold cannot determine fatigue life.','Consider the number of repeated loads.'),
   reason:opts(1,'One specimen completes 8,000 cycles without failure. What does that observation establish?','It survived at least that many cycles in this test.|Its life equals exactly 8,000 cycles.|It can never fail.','The record ends without an observed failure. The eventual lifetime remains unknown.','Distinguish a test cutoff from failure.'),
   controls:[['Stress amplitude in MPa',['3','6','9']],['Required cycles',['1000','5000','12000']]],trials,film,
   observe(a,b){const n=[10000,7000,2000][a],goal=[1000,5000,12000][b],verdict=goal<=n?'Observed through target':a?'Failed earlier':'Unknown beyond record';
     return state(a,b,[['Completed cycles',n],['Next event',a?'Failure on next cycle':'Observation ends'],['Evidence',verdict]],'These are fictional single-specimen traces at fixed mean stress, with amplitude measured from the mean. At 3 MPa the record ends before failure. Other traces fail on the next cycle. They give no population reliability guarantee.','Find a target beyond a censored observation and one beyond a known failure.',{n,goal,verdict});},
   paint:({a,goal,verdict},s)=>['Amplitude '+3*(a+1)+' MPa   •   need '+goal,verdict,wave(s,(a+1)/3,4)],
   guide:opts(2,'A specimen completes 5,000 cycles. Recording stops with no failure. Is a target of 6,000 demonstrated?','No, the remaining life is unknown.|Yes, survival proves infinite life.|No, failure at 5,001 is certain.', 'The observation supports only the demonstrated interval.','Was a failure actually observed?')
 },(i,rev)=>{const n=origin(i,rev,5,1),k=i%2;
   return specimen('A virtual specimen completes '+(100*n)+' cycles before '+(k?'failing on the next cycle.':'recording ends without failure.')+' The target is '+(120*n)+' complete cycles.',
     number(rev?'How many additional blocks of ten successful cycles separate the observation from the target?':'How many completed cycles separate the record from the target?',rev?2*n:20*n,rev?'blocks':'cycles','Subtract the completed count from the requirement. Divide by ten only for blocks.','The count gap makes no lifetime prediction.'),
     claim(i,'What does this run show?','The target outcome is unknown after the cutoff.|This specimen failed before the target.|Every specimen will meet the target.',k,'An observed failure and a test stopped before failure support different claims.','Read what ended the record.'));
 });
 const links=[[1000,15],[2500,8],[5000,12]];
 lessons(34,{
   title:'Strong enough, stiff enough',goal:'Check a virtual axial link against separate limits for average stress and extension.',
   prediction:opts(0,'A link passes its stress check. What still needs checking against the brief?','Extension under the same load.|Only its color.|Nothing, stress determines all performance.', 'A strong link may still be too flexible. Extension depends on modulus and geometry.','Identify the second limit.'),
   reason:opts(1,'At fixed axial load and geometry, what does a larger modulus directly reduce here?','Extension.|Applied force.|Average axial stress.', 'The stress is F/A at the imposed force. Extension is FL/(EA).','Which expression contains E?'),
   controls:[['Fictional candidate',ids],['Load in N',['50','100','150']]],trials:[[0,1,'Flexible'],[1,1,'Lower stress limit'],[2,1,'Check both']],film,
   observe(a,b){const [E,limit]=links[a],F=50*(b+1),stress=F/10,delta=stress*100/E;
     return state(a,b,[['Modulus',E+' MPa'],['Stress limit',limit+' MPa'],['Applied stress',stress+' MPa'],['Extension',delta+' mm'],['Both limits',pass(stress<=limit&&delta<=.5)]],'All candidates have length 100 mm and area 10 mm². Use stress F/A and extension = stress × length / modulus. Require stress at or below the stated cap and extension at most 0.5 mm. These are virtual ratings only.','Compare all three at 100 N. Which constraint rules out each failed design?',{E,F,limit,stress,delta});},
   paint:({a,F,stress,delta,limit},s)=>['Candidate '+ids[a]+'    •    '+F+' N','Fraction of limit    •    pass at or below 1',bars(s,decimal(stress/limit,2),decimal(delta/.5,2),['Stress','Stretch'])],
   guide:guide('A virtual bar has stress 10 MPa, length 100 mm and modulus 5,000 MPa. Find stress × length / modulus.',.2,'mm','Multiply ten by one hundred and divide by five thousand.','Use consistent stress and modulus units.')
 },(i,rev)=>{const n=origin(i,rev,5,1),k=i%3;
   return specimen('A 100 mm link has area 10 mm² and modulus 10,000 MPa. Load is '+10*n+' N. Require stress ≤ '+(n+(k===1?-1:1))+' MPa and extension ≤ '+decimal((n+(k===2?-1:1))/100)+' mm. Use stress F/A and extension = stress × length / modulus.',
     number(rev?'What is the extension?':'What is the average stress?',rev?n/100:n,rev?'mm':'MPa','Calculate stress before finding extension. Compare each measurement to its own limit.','Ten square millimetres is the area.'),
     claim(i,'Which verdict follows?','Both limits pass.|Only stress fails.|Only extension fails.',k,'Both measurements must be within their respective bounds.','Strength and stiffness answer distinct questions.'));
 });
 function wheel(x,y,n,angle,c){
   const r=3.5*n,R=r-7,p=(t,v)=>[x+v*Math.cos(angle+2*Math.PI*t/n),y+v*Math.sin(angle+2*Math.PI*t/n)];
   const rim=range(n).flatMap(k=>[p(k-.32,r-6),p(k-.18,r+5),p(k+.18,r+5),p(k+.32,r-6)]);
   return poly(rim,'@metal',c,2)+dot(x,y,R,Deep,c,2)+many(6,k=>line(x,y,...p(k*n/6,R-4),c,7))+dot(x,y,18,'@metal',Deep,3)+pin(x,y,c)+dot(...p(0,r-13),5,White);
 }
 function gearPair(s,out,rate=1){
   const q=12/out,t=s.glide*Math.PI*rate,offset=3.5*(out-12);
   return '<g transform="translate(400 222) scale('+Math.min(1,130/(3.5*out+6))+') translate(-400 -222)">'+wheel(400-offset/2-42,222,12,t,Cyan)+wheel(400+offset/2+42,222,out,Math.PI+Math.PI/out-t*q,Gold)+'</g>'+
     tag(95,206,'Drive',Cyan)+tag(95,252,12,Cyan)+tag(696,206,'Output',Gold)+tag(696,252,out,Gold);
 }
 lessons(41,{
   title:'Matching tooth rates',goal:'Relate tooth counts, opposite directions, angular speed and ideal torque for external gears.',
   prediction:opts(1,'A small external gear drives a larger one. How does the driven gear turn?','More slowly in the opposite direction.|Faster in the same direction.|At the same speed regardless of teeth.','External gears pass equal numbers of teeth per second at the contact point. A larger wheel has more teeth per turn.','Compare the teeth needed for each revolution.'),
   reason:opts(1,'Why does an ideal speed reduction permit greater output torque?','Equal power links torque and angular speed.|The gears create extra power.|The larger wheel turns faster.', 'For ideal steady transfer, input and output powers match. A slower angular speed supports a proportionally larger torque.','Use power = torque × angular speed.'),
   controls:[['Driven teeth',['12','24','36']],['Driver speed in rpm',['30','60','90']]],trials,film,
   observe(a,b){const N=12*(a+1),rpm=30*(b+1),out=rpm*12/N;
     return state(a,b,[['Reduction factor',N/12],['Driven rate',out+' rpm'],['Direction','Opposite driver'],['Ideal output torque',2*N/12+' N·m']],'The driver has 12 teeth and torque 2 N·m. Divide driver speed by the driven-to-driver tooth ratio and multiply torque by that same ratio. The drawing uses schematic external teeth with matching pitch.','Double the driven tooth count and compare speed and torque.',{N,rpm,out});},
   paint:({N,rpm,out},s)=>['Driver '+rpm+' rpm   •   driven '+out+' rpm','Ideal output torque '+N/6+' N·m',gearPair(s,N,rpm/30)],
   guide:guide('A 12-tooth driver at 60 rpm turns a 36-tooth gear. Find the output speed magnitude.',20,'rpm','The driven gear requires three driver revolutions per turn.','Use driven teeth in the denominator.')
 },(i,rev)=>{const n=origin(i,rev,6,1),r=2+i%3;
   return specimen('An ideal external pair has 12 driver teeth and '+12*r+' driven teeth. Driver speed is '+n*r+' rpm. Driver torque is '+(2*n+3)+' N·m.',
     number(rev?'What output torque magnitude follows?':'What is the output speed magnitude?',rev?r*(2*n+3):n,rev?'N·m':'rpm','The tooth ratio reduces speed and multiplies torque by reciprocal factors.','Count input turns per output revolution.'),
     claim(i,'How do the gears rotate relative to each other?','Opposite directions.|Same direction.|Driven gear remains still.',0,'There is one external mesh.','Follow the contact point.'));
 });
 function slider(r,theta){return r*Math.cos(theta)+Math.sqrt(80**2-(r*Math.sin(theta))**2);}
 const angles=[0,60,90,120,180];
 lessons(42,{
   title:'Follow the sliding pin',goal:'Resolve the position and travel extremes of an ideal in-line slider crank.',
   prediction:opts(2,'An in-line slider crank has crank radius r. What is its full stroke with a longer rigid connecting rod?','2r.|Only r.|Always the rod length.','The two collinear positions place the slider at rod length plus or minus the crank radius.','Compare the extreme pin positions.'),
   reason:opts(0,'Why is the slider at rest instantaneously at a turning point?','Its direction of travel reverses smoothly.|The crank must have stopped permanently.|The rod becomes shorter.','Position reaches a smooth extremum there, so the instantaneous slider velocity vanishes.','Watch the block just before and after reversal.'),
   controls:[['Crank radius in mm',['10','20','30']],['Crank angle',['0°','60°','90°','120°','180°']]],trials:[[1,0,'Outer extreme'],[1,2,'Quarter turn'],[1,4,'Inner extreme']],film:[[0,0],[1,1],[1,2],[1,4]],
   observe(a,b){const r=10*(1+a),theta=radians(angles[b]),x=slider(r,theta);
     return state(a,b,[['Rod length','80 mm'],['Pin from crank axis',decimal(x,2)+' mm'],['Full stroke',2*r+' mm']],'The rail passes through the crank axis. Add the crank horizontal projection to the rod horizontal projection. The latter is √(80² − (r sin θ)²) in mm. Use the right-hand slider position.','Compare full travel at two radii. Check whether the quarter turn is exactly halfway.',{r,theta,x});},
   paint:({b,r,theta,x},s)=>{const X=245+3.6*x,p=245+3.6*r*Math.cos(theta),q=219-3.6*r*Math.sin(theta);
     return ['Crank '+angles[b]+'   •   radius '+r+' mm','Slider position '+decimal(x,2)+' mm',L(382,172,340,16)+L(382,251,340,16)+
       dot(245,219,r*3.6,'none',Slate,3)+line(245,219,p,q,Cyan,15)+L(X-45,191,90,57)+line(p,q,X,219,Gold,13)+pin(245,219,Cyan)+pin(p,q)+pin(X,219)+scan(162,349,514,s)];},
   guide:guide('For an in-line crank radius of 15 mm, what is the stroke?',30,'mm','The two extremes differ by twice the radius.','Use the diameter of the crank circle.')
 },(i,rev)=>{const n=origin(i,rev,3,1),l=3*n;
   return specimen('An in-line slider crank has radius '+n+' mm and rod length '+l+' mm. The slider stays to the right of the crank axis and moves between L − r and L + r.',
     number(rev?'What is the largest pin distance from the axis?':'What is the full travel?',rev?4*n:2*n,'mm','Add the radius to the rod length for the outer extreme. Subtract the two extreme positions for the stroke.','Identify which length is requested.'),
     claim(i,'If the rod length doubles at fixed crank radius, what happens to stroke?','It stays fixed.|It doubles.|It halves.',0,'Both endpoints shift equally when changing rod length in this ideal in-line mechanism.','Subtract L − r from L + r.'));
 });
 lessons(43,{
   title:'Loss at the bearings',goal:'Compute power dissipated by a supplied opposing bearing torque at steady angular speed.',
   prediction:opts(0,'At a fixed opposing torque what happens to dissipated power when shaft speed doubles?','It doubles.|It halves.|It vanishes.', 'Power loss magnitude is the resisting moment times angular speed.','Think of the work lost per turn and turns per second.'),
   reason:opts(1,'Why specify that the bearing torque is a combined value?','It already covers both bearings.|It should be counted twice.|Each bearing creates energy.','An aggregate reading includes both resisting moments. Adding it twice would overstate losses.','Check which components the measurement covers.'),
   controls:[['Total drag in N·m',['0.1','0.2','0.4']],['Angular speed in rad/s',['2','4','8']]],trials,film,
   observe(a,b){const drag=.1*mark(a),speed=2*mark(b),power=decimal(drag*speed);
     return state(a,b,[['Power dissipated',power+' W'],['Loss over 10 s',decimal(10*power)+' J']],'Model the two bearings by a constant combined resisting torque opposing motion. Multiply its magnitude by angular speed in radians per second for power. Real drag can vary with speed, load and temperature.','Find two different torque and speed pairs with equal loss.',{drag,speed,power});},
   paint:({drag,speed,power},s)=>['Drag '+drag+' N·m    •    '+speed+' rad/s','Bearing loss '+power+' W',L(123,196,554,54)+[239,554].map(x=>L(x-50,151,100,145)+dot(x,221,48,Deep,Cyan,3)+many(9,k=>{const t=2*Math.PI*k/9-s.glide*speed/3;return dot(x+35*Math.cos(t),221+35*Math.sin(t),9,'@metal',Gold,2);})+pin(x,221)).join('')+scan(150,348,500,s)],
   guide:guide('Two bearings together oppose motion by 0.2 N·m at 5 rad/s. How much power is dissipated?',1,'W','Multiply the total drag by the shaft speed.','Use the combined torque once.')
 },(i,rev)=>{const n=origin(i,rev,5,1);
   return specimen('Combined steady bearing drag is 0.25 N·m. The shaft turns at '+4*n+' rad/s. Use loss power = opposing torque magnitude × angular speed.',
     number(rev?'How much energy is dissipated over six seconds?':'How much power is dissipated?',rev?6*n:n,rev?'J':'W','Obtain watts from torque and angular speed. Multiply by seconds for energy.','Separate an energy from its rate.'),
     claim(i,'What is the sign of the work the resisting moment does on the rotating shaft?','Negative.|Positive.|Always zero.',0,'The torque opposes angular displacement, removing mechanical energy.','Consider the two directions.'));
 });
 lessons(44,{
   title:'The lift’s power budget',goal:'Choose a reduction meeting both travel speed and torque limits, and account for losses.',
   prediction:opts(1,'A stronger reduction turns the drum more slowly. What can improve at the same input torque?','Available drum torque.|Power beyond the input.|Distance per drum turn.', 'Reduction multiplies torque while lowering angular speed. Losses reduce the delivered power.','Separate torque from power.'),
   reason:opts(2,'Why can a reduction that lifts the load still fail?','The platform may travel too slowly.|Every reduction increases speed.|Efficiency creates extra energy.', 'A qualified virtual lift must satisfy both the speed target and available torque.','Check both limits together.'),
   controls:[['Reduction R',['1','2','4']],['Load in N',['12','24','36']]],trials:[[0,1,'Check effort'],[1,1,'Both targets'],[2,1,'Check speed']],film,
   observe(a,b){const R=mark(a),W=12*(1+b),speed=.1/R,effort=W*.05/(.75*R),ok=speed>=.05&&effort<=1;
     return state(a,b,[['Requested line speed',speed+' m/s'],['Required motor torque',decimal(effort,3)+' N·m'],['Available lift force',15*R+' N'],['Loss per metre if supplied',W/3+' J'],['Both limits',pass(ok)]],'A 0.05 m drum turns at 2/R rad/s. Motor torque is limited to 1 N·m and efficiency is 75%. Required input torque = load × radius / (0.75R). Speed must reach 0.05 m/s. Loss per metre is input work minus load work at constant speed. Infeasible rows show requirements only.','Find a ratio that meets both limits at 24 N. What remains unchanged per metre?',{R,W,speed,effort,ok});},
   paint:({R,W,speed,ok},s)=>['Load '+W+' N    •    reduction '+R,'Target '+decimal(speed*1000)+' mm/s    •    '+pass(ok),gearPair(s,12*R,.5)],
   guide:guide('A motor supplies 1 N·m through a 2:1 reduction at 75% efficiency. What delivered torque is available?',1.5,'N·m','Multiply input torque by the ratio and efficiency.','Use 0.75 for efficiency.')
 },(i,rev)=>{const n=origin(i,rev,4,1),k=i%3,R=[1,2,4][k],W=n*2;
   return specimen('A virtual drum system at reduction '+R+' provides force capacity '+n*R+' N and line speed '+100/R+' mm/s. The brief requires '+W+' N and at least 50 mm/s. Efficiency is 0.8. Evaluate the required work even if the setting cannot supply it.',
     number(rev?'How much energy would be lost for a 2 m lift?':'How much useful work is required for a 2 m lift?',rev?n:4*n,'J','Required useful work is force times distance. Input work is useful work divided by efficiency. Loss is the difference.','Check the load specified in the brief.'),
     claim(i,'Which decision follows?','Insufficient force.|Both constraints met.|Insufficient speed.',k,'Compare force capacity to required force and line speed to the lower limit. Equality passes.','Check both independently.'));
 });
 lessons(51,{
   title:'Set the natural rhythm',goal:'Relate the natural angular frequency of an ideal linear oscillator to stiffness and mass.',
   prediction:opts(0,'At unchanged spring stiffness, what happens to natural angular frequency when mass quadruples?','It halves.|It drops to a quarter.|It doubles.', 'An undamped oscillator has angular frequency √(k/m). Mass appears beneath a square root in the denominator.','Look at the ratio before taking the root.'),
   reason:opts(1,'Why does angular frequency differ numerically from cycles per second?','One complete cycle spans 2π radians.|A hertz is a unit of length.|A radian is a whole turn.', 'Divide angular frequency by 2π for cycles per second.','Count radians in a full turn.'),
   controls:[['Mass in kg',['1','4','9']],['Stiffness in N/m',['4','16','36']]],trials,film,
   observe(a,b){const m=(a+1)**2,k=4*(b+1)**2,f=Math.sqrt(k/m);
     return state(a,b,[['Natural angular frequency',decimal(f,3)+' rad/s'],['Ordinary frequency',decimal(f/(2*Math.PI),3)+' Hz'],['Period',decimal(2*Math.PI/f,3)+' s']],'For a frictionless linear spring and mass, ωₙ = √(k/m). Displacement follows a cosine when released from rest. The plot spans 2π seconds in every run.','Keep stiffness fixed while varying mass. Which trace makes the most cycles?',{m,k,f});},
   paint:({m,k,f},s)=>['Mass '+m+' kg   •   stiffness '+k+' N/m','Angular frequency '+decimal(f,2)+' rad/s',wave(s,1,f)],
   guide:guide('For k = 36 N/m and m = 4 kg, find √(k/m).',3,'rad/s','Six squared over two squared has square root three.','Divide before taking the root.')
 },(i,rev)=>{const n=origin(i,rev,3,1);
   return specimen('A virtual spring has stiffness '+4*n*n+' N/m. A 4 kg mass oscillates without damping. Use angular frequency √(k/m).',
     number(rev?'What is the angular frequency after replacing the mass with 16 kg?':'What is the original angular frequency?',rev?n/2:n,'rad/s','Divide stiffness by the chosen mass. Take the positive square root.','The mass changes only in the replacement case.'),
     claim(i,'If mass and stiffness both double, what happens to the original period?','It stays fixed.|It doubles.|It halves.',0,'The stiffness-to-mass ratio remains fixed.','The period depends on the same ratio.'));
 });
 const mag=(ratio,zeta)=>1/Math.hypot(1-ratio*ratio,2*zeta*ratio);
 lessons(52,{
   title:'Driving near resonance',goal:'Inspect steady displacement amplification under harmonic forcing and viscous damping.',
   prediction:opts(1,'Near the natural frequency, what can weak damping allow?','A large steady displacement amplitude.|A guaranteed zero response.|A change in the applied force frequency itself.', 'A periodic input can build considerable response near resonance. Damping limits the steady amplitude.','Compare the driven amplitude with static deflection.'),
   reason:opts(2,'Why avoid claiming the displacement peak always lies exactly at the natural frequency?','Viscous damping can shift or suppress the peak.|Damping always shifts it to twice the frequency.|The drive frequency is undefined.', 'For fixed harmonic force, the displacement maximum can occur below the undamped natural frequency. Only a few sampled ratios are displayed here.','A sampled maximum need not be the continuous maximum.'),
   controls:[['Drive / natural frequency',['0.5','1','1.5','2']],['Damping ratio ζ',['0.1','0.2','0.4']]],trials:[[0,0,'Below'],[1,0,'Near'],[1,2,'More damping']],film,
   observe(a,b){const ratio=.5*(a+1),zeta=.1*mark(b),A=mag(ratio,zeta);
     return state(a,b,[['Frequency ratio r',ratio],['Amplitude / static',decimal(A,3)],['Amplitude for 1 mm static',decimal(A,3)+' mm']],'For a linear mass with viscous damping, steady amplification is 1 / √[(1 − r²)² + (2ζr)²]. The plot shows displacement alone over two natural periods. It omits the initial transient.','Compare damping settings at r = 1, then move away from it.',{ratio,zeta,A});},
   paint:({ratio,zeta,A},s)=>['Drive ratio '+ratio+'    •    damping '+zeta,'Steady amplitude '+decimal(A,2)+' mm',wave(s,A/5,2*ratio)],
   guide:guide('At r = 1, amplification is 1/(2ζ). What factor follows at ζ = 0.25?',2,'factor','Divide one by twice the damping ratio.','Use the matched frequency rule.')
 },(i,rev)=>{const n=origin(i,rev,4,1);
   return specimen('At drive ratio one, steady amplitude = static deflection / (2ζ). Static deflection is '+n+' μm. The initial damping ratio is 0.1.',
     number(rev?'How much amplitude is removed if damping increases to 0.25?':'What is the initial steady amplitude?',n*(rev?3:5),'μm','The two ratios give factors of five and two. A reduction is the difference between the amplitudes.','Apply each factor to the same static deflection.'),
     claim(i,'Does one sampled frequency prove where the absolute displacement peak lies?','No, nearby frequencies may differ.|Yes, it is always exactly here.|Yes, all amplitudes match.',0,'A continuous response curve can peak between sampled points.','Separate one reading from the whole curve.'));
 });
 lessons(53,{
   title:'A fading oscillation',goal:'Read an exponential decay envelope independently of the sign and instantaneous position.',
   prediction:opts(0,'What does a falling envelope represent?','A shrinking bound on the oscillation magnitude.|The instantaneous displacement at every time.|A constant growth rate of energy.', 'The signal can pass through zero even while its amplitude envelope is large.','Compare the crests to the center crossings.'),
   reason:opts(0,'Why can a single zero crossing fail to demonstrate settling?','The system can still be moving rapidly.|Displacement zero proves energy zero.|It must stay there afterward.', 'A moving oscillator passes through equilibrium during each cycle. Settling concerns subsequent motion too.','Ask what happens after the crossing.'),
   controls:[['Decay rate per s',['0.25','0.5','1']],['Elapsed seconds',['1','2','4']]],trials,film,
   observe(a,b){const decay=.25*mark(a),t=mark(b),bound=10*Math.exp(-decay*t);
     return state(a,b,[['Start envelope','10 mm'],['End envelope',decimal(bound,3)+' mm'],['Amplitude remaining',decimal(10*bound,2)+'%']],'The virtual free response is 10 exp(−αt) cos(2πt) mm. Decay rate α and damped frequency are specified independently for this family of models. The dashed envelope bounds the motion.','Use a fixed duration to compare the fraction of amplitude remaining.',{t,decay,bound});},
   paint:({t,decay,bound},s)=>['Decay '+decay+' per second    •    '+t+' s','Remaining envelope '+decimal(bound,2)+' mm',wave(s,1,t,decay*t)+[-1,1].map(sign=>'<g stroke-dasharray="6 7">'+curve(seq(51,j=>[101+11.96*j,218+sign*94*Math.exp(-decay*t*j/50)]),Gold,3)+'</g>').join('')],
   guide:guide('An envelope halves in each second. It starts at 12 mm. What is its size after two seconds?',3,'mm','Two halvings reduce twelve to three.','Apply each reduction to what remains.')
 },(i,rev)=>{const n=origin(i,rev,5,1);
   return specimen('The free vibration envelope is '+8*n+' μm initially and halves every two seconds. The signed displacement oscillates within that envelope.',
     number(rev?'How much amplitude is lost in six seconds?':'What envelope remains at four seconds?',rev?7*n:2*n,'μm','Four seconds spans two halvings and six seconds spans three. Subtract the residual envelope for amplitude lost.','Count the two-second intervals.'),
     claim(i,'Does the first instant at zero displacement prove lasting rest?','No, a later peak can remain.|Yes, every zero crossing is permanent.|Yes, the amplitude must also be zero.',0,'The envelope can remain nonzero at a crossing.','Compare the instantaneous value with the envelope.'));
 });
 const tests=[[1.5,.3],[1,.5],[.5,.8]],limits=[[1,.5],[1.5,.4],[.75,1]];
 lessons(54,{
   title:'A platform that settles',goal:'Select a virtual response setting by combining vibration and settling-time evidence.',
   prediction:opts(1,'Which evidence addresses vibration and response speed together?','Steady forced amplitude and settling time after a command.|Only the fastest initial movement.|Static weight alone.', 'These measurements address different demands. A low vibration reading need not imply a quick command response.','Check which signal each trial measures.'),
   reason:opts(0,'What should a settling-time test specify?','A tolerance band and how long it must stay within it.|Only a single center crossing.|The number of plot colors.', 'Entering the band once is insufficient when later oscillations can leave it.','Inspect the remainder of the record.'),
   controls:[['Virtual setting',ids],['Acceptance brief',['1 mm, 0.5 s','1.5 mm, 0.4 s','0.75 mm, 1 s']]],trials,film,
   observe(a,b){const [A,t]=tests[a],[cap,delay]=limits[b];
     return state(a,b,[['Forced amplitude',A+' mm'],['Settling time',t+' s'],['Amplitude limit',pass(A<=cap)],['Time limit',pass(t<=delay)],['Overall',pass(A<=cap&&t<=delay)]],'These are supplied measurements on fictional configurations. Use the same drive for vibration. The command test measures time to enter and stay within 2% of final position for the rest of a 2 s record. Both upper bounds include equality.','Find the passing setting under each brief. Does the lowest vibration always win?',{A,t,cap,delay});},
   paint:({a,b,A,t,cap,delay},s)=>['Setting '+ids[a]+'    •    brief '+(b+1),'Fraction of limit    •    pass at or below 1',bars(s,decimal(A/cap,2),decimal(t/delay,2),['Amplitude','Settle'])],
   guide:opts(0,'A setting gives 0.5 mm vibration and settles in 0.8 s. Limits are 1 mm and 0.5 s. Which result follows?','Time fails alone.|Vibration fails alone.|Both pass.', 'The amplitude passes but settling is too slow.','Compare like units.')
 },(i,rev)=>{const n=origin(i,rev,5,1),k=i%3,amp=2*n+(k===0?1:-1),time=4*n+(k===1?1:-1);
   return specimen('A platform may vibrate at most '+(2*n)+' μm and must settle within '+4*n+' ms. A trial reports '+amp+' μm and '+time+' ms. A proposed adjustment halves the measured vibration but doubles settling time.',
     number(rev?'What settling time would the proposed adjustment produce?':'What vibration amplitude would the proposed adjustment produce?',rev?time*2:amp/2,rev?'ms':'μm','Only the selected measurement changes by its stated factor. The original verdict uses the original figures.','Keep trial measurements separate from predictions.'),
     claim(i,'What is the verdict for the original trial?','Vibration alone fails.|Settling time alone fails.|Both pass.',k,'Compare two independent upper limits with their original readings.','Both conditions must hold together.'));
 });
 function fitImage(s,width,pinSize,selected=0){
   const k=15,left=400-k*width,right=400+k*width;
   return L(109,105,584,42)+L(109,141,left-109,170)+L(right,141,691-right,170)+
     rect(400-k*pinSize,160,k*2*pinSize,130,'#2c515e',14,Cyan,4)+tag(400,233,pinSize+' mm',White)+
     line(left,174,left,311,Gold,4)+line(right,174,right,311,Gold,4)+scan(149,347,502,s);
 }
 lessons(61,{
   title:'The narrowest gap',goal:'Use opposing size limits to derive minimum and maximum total clearance.',
   prediction:opts(2,'Which combination gives the least total clearance between a slot and a pin?','Narrowest slot and widest pin.|Widest slot and narrowest pin.|Both dimensions at their maximum.', 'Subtract the largest pin from the smallest slot. Independent limits allow the extremes to occur together.','Minimize the first term and maximize the subtracted term.'),
   reason:opts(2,'Does positive nominal clearance prove every allowed pair will fit?','No, the tolerances may consume the gap.|Yes, the limits can never overlap.|Only the nominal dimensions matter.', 'An edge combination may leave zero clearance or even a signed interference.','Test both ends of each allowed range.'),
   controls:[['Slot width in mm',['10.2','10.5','10.8']],['Pin diameter in mm',['9.8','10','10.2']]],trials:[[1,1,'Nominal'],[0,2,'Tightest'],[2,0,'Loosest']],film,
   observe(a,b){const slot=102+3*a,d=98+2*b,clearance=slot-d;
     return state(a,b,[['Slot width',slot/10+' mm'],['Pin diameter',d/10+' mm'],['Total clearance',clearance/10+' mm'],['Centered gap per side',clearance/20+' mm']],'The slot is 10.5 ± 0.3 mm. The pin is 10.0 ± 0.2 mm. Subtract the full pin diameter from the full slot width. The diagram shows an ideal centered cross section.','Visit the tightest and loosest allowed pairs and compare side gaps.',{slot,d,clearance});},
   paint:({slot,d,clearance},s)=>['Slot '+slot/10+' mm   •   pin '+d/10+' mm','Total clearance '+clearance/10+' mm',fitImage(s,slot/10,d/10)],
   guide:guide('The narrowest slot is 10.2 mm and the widest pin is 10.2 mm. What is the minimum total clearance?',0,'mm','The two dimensions are equal. No positive clearance remains at this edge.','Use the full dimensions.')
 },(i,rev)=>{const n=origin(i,rev,5,1);
   return specimen('A slot has nominal width '+(1000+6*n)+' μm with tolerance ±'+n+' μm. A pin is 1,000 ± '+(2*n)+' μm. Any pair of allowed sizes may coincide.',
     number(rev?'Find the maximum total clearance.':'Find the minimum total clearance.',rev?9*n:3*n,'μm','Nominal clearance is width minus diameter. Subtract both tolerances for the minimum, or add both for the maximum.','Combine opposite limits.'),
     claim(i,'What is the condition at the tightest limit?','Positive clearance.|Exactly zero gap.|Interference.',0,'The nominal difference exceeds the two tolerance magnitudes combined.','Compare the allowance to both tolerances together.'));
 });
 lessons(62,{
   title:'A small size change',goal:'Compare relative changes of a length and a squared section property.',
   prediction:opts(0,'A square side increases by 10%. What happens to its area?','It rises by 21%.|It rises by 10%.|It rises by exactly 20%.','The new area is multiplied by 1.1² = 1.21. The second-order term matters for an exact change.','Scale both dimensions.'),
   reason:opts(0,'Why compare fractional changes when length and area have different units?','They express change relative to each starting value.|Square millimetres are identical to millimetres.|The initial values can be ignored.', 'A dimensionless fractional comparison avoids combining unlike units.','Divide each change by its own reference.'),
   controls:[['Original side in mm',['10','20','40']],['Side change',['−10%','5%','10%']]],trials,film,
   observe(a,b){const x=10*mark(a),p=[-10,5,10][b],y=decimal(x*(1+p/100)),delta=decimal(100*(y*y/(x*x)-1));
     return state(a,b,[['New side',y+' mm'],['Original area',x*x+' mm²'],['New area',y*y+' mm²'],['Fractional change',signed(delta)+'%']],'For a square, side factor f produces area factor f². Compare the exact change f² − 1 with twice the small fractional length change. The two drawings share a scale within each pair.','Compare equal positive and negative percentage changes. Are the resulting area changes symmetric?',{x,y,delta});},
   paint:({x,y,delta},s)=>['Side '+x+' to '+y+' mm','Area change '+signed(delta)+'%',[x,y].map((v,j)=>{const w=v*148/x,u=234+334*j;return rect(u-w/2,204-w/2,w,w,j?'#503b32':'#1b4d5b',5,j?Gold:Cyan,4)+tag(u,326,v*v+' mm²',White);}).join('')+scan(150,360,500,s)],
   guide:guide('A square grows from side 4 mm to 5 mm. How many square millimetres of area were added?',9,'mm²','Subtract sixteen from twenty-five.','Calculate areas first.')
 },(i,rev)=>{const n=origin(i,rev,6,3),k=i%2;
   return specimen('A square section starts with side '+n+' mm. Consider increasing the side by 1 mm and, separately, reducing it by 1 mm. Focus on the '+(k?'decrease':'increase')+'.',
     number(rev?'What is the new area in that case?':'What is the magnitude of the area change?',rev?(n+(k?-1:1))**2:2*n+(k?-1:1),'mm²','Square each side length before taking a difference. A one-unit increase adds 2x + 1, while a decrease removes 2x − 1.','Read which direction is requested.'),
     claim(i,'Which of the two equal side changes has the greater absolute area effect?','The increase.|The decrease.|They tie.',0,'The square law gives a larger slope at the larger sizes.','Include the square of the change.'));
 });
 lessons(63,{
   title:'Costs across the service life',goal:'Compare initial cost and recurring charges over a shared virtual service horizon.',
   prediction:opts(1,'Will a smaller initial cost always imply a smaller total cost?','No, recurring costs may reverse the ranking.|Yes, future costs never count.|Only if time is ignored by the model.', 'A higher recurring charge accumulates over the service period and can erase an initial advantage.','Compare costs over equal use.'),
   reason:opts(0,'What should be held constant in a fair cost comparison?','Service delivered and comparison period.|Only the product name.|Only purchase cost.', 'Options providing different service or counted over different horizons are not directly comparable.','Check the common task and time window.'),
   controls:[['Service years',['2','4','6']],['B service credits per year',['5','10','15']]],trials,film,
   observe(a,b){const years=2*(a+1),fee=5*(1+b),A=40+20*years,B=80+fee*years;
     return state(a,b,[['A total',A+' credits'],['B total',B+' credits'],['Lower cost',A<B?'A':A>B?'B':'Tie']],'A starts at 40 credits plus 20 per year. B starts at 80 plus its chosen annual fee. Both deliver identical virtual service. Use simple totals with no discount, replacement or resale.','Find a tie and then extend the service period.',{years,fee,A,B});},
   paint:({years,fee,A,B},s)=>[years+' years    •    B fee '+fee+'/year','Undiscounted totals in game credits',bars(s,A,B,['A','B'])],
   guide:guide('A starts at 40 credits and costs 20 per year. What does four years cost?',120,'credits','Add eighty in service to the initial forty.','Count the initial cost once.')
 },(i,rev)=>{const n=origin(i,rev,4,1),k=i%3,years=n+k-1;
   return specimen('For identical virtual service A costs 40 credits plus 12 per year. B costs '+(40+4*n)+' credits plus 8 per year. Compare '+years+' years without discount or resale.',
     number(rev?'After how many years are the two totals equal?':'What is the total for A over the stated period?',rev?n:40+12*years,rev?'years':'credits','Add the starting charge to recurring fees. For a tie divide the initial cost gap by the annual savings.','B saves four credits each year after its higher start.'),
     claim(i,'Which costs less over the originally stated period?','A.|Tie.|B.',k,'Compare service duration with the break-even year.','Use the originally supplied horizon for the verdict.'));
 });
 lessons(64,{
   title:'The edge of the fit',goal:'Decide whether every allowed combination meets a two-sided clearance requirement and identify the failing edge.',
   prediction:opts(0,'A virtual guide requires a minimum gap and also limits play. Which clearances must pass?','Both minimum and maximum.|Only the nominal value.|Only the smallest.', 'Too little clearance can cause interference. Too much can violate the allowed play.','Test both ends of the operating band.'),
   reason:opts(1,'Why inspect the full independent tolerance range even when the nominal setting passes?','The extreme dimensions can combine in either direction.|Nominal dimensions are impossible.|Every tolerance forces a failure.', 'With independent bounded dimensions, both opposing combinations are allowed. A nominal pass alone cannot exclude an edge failure.','Use the smallest slot with the largest pin and vice versa.'),
   controls:[['Nominal slot in mm',['10.5','10.6','10.7']],['Pin tolerance in mm',['0.1','0.2','0.3']]],trials:[[1,0,'All pass'],[0,1,'Tight edge'],[2,1,'Loose edge'],[1,2,'Both fail']],film,
   observe(a,b){const nominal=5+a,spread=2+b,lo=nominal-spread,hi=nominal+spread,fail=(lo<3?1:0)+(hi>9?2:0);
     return state(a,b,[['Nominal clearance',nominal/10+' mm'],['Minimum',lo/10+' mm'],['Maximum',hi/10+' mm'],['Full-range test',['Pass','Tight edge fails','Loose edge fails','Both edges fail'][fail]]],'Slot tolerance is ±0.1 mm. Pin diameter is 10.0 mm plus or minus the selected tolerance. Accept every total clearance from 0.3 through 0.9 mm inclusive. Independent size bounds allow both extremes.','Find a nominal pass that fails both edges and two cases that fail only one.',{nominal,spread,lo,hi,fail});},
   paint:({a,b,lo,hi,fail},s)=>['Slot '+(105+a)/10+' mm    •    pin ±'+(b+1)/10+' mm',['Both edges pass','Too tight','Too loose','Both edges fail'][fail],
     line(226,233,574,233,Mint,27)+line(52+lo*58,233,52+hi*58,233,Violet,9)+
     diamond(52+lo*58,233,14,lo<3?Rose:White)+diamond(52+hi*58,233,14,hi>9?Rose:White)+tag(226,157,'0.3 mm')+tag(574,157,'0.9 mm')+
     tag(52+lo*58,301,lo/10,White)+tag(52+hi*58,301,hi/10,White)+scan(117,360,566,s)],
   guide:guide('Nominal clearance is 0.6 mm. The slot and pin tolerances are ±0.1 and ±0.2 mm. Find the minimum possible clearance.',.3,'mm','Subtract both tolerance magnitudes from the nominal gap.','Use the tightest possible combination.')
 },(i,rev)=>{const n=origin(i,rev,5,1),k=i%3,center=4*n+(k-1),lower=2*n,upper=6*n;
   return specimen('Independent slot and pin tolerances are each ±'+n+' μm. Their nominal total clearance is '+center+' μm. Accept every clearance from '+lower+' through '+upper+' μm inclusive.',
     number(rev?'What is the greatest possible clearance?':'What is the least possible clearance?',center+(rev?2*n:-2*n),'μm','Sum both independent half-widths. Add or subtract the sum at the two edges.','The two tolerances can work in the same direction on the gap.'),
     claim(i,'Which result describes the full range?','Only the tight edge fails.|Both edges meet the inclusive limits.|Only the loose edge fails.',k,'Test the minimum against the lower limit and the maximum against the upper limit.','Equality is within the band.'));
 });
})(typeof window==='undefined'?globalThis:window);
