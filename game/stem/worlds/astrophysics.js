/* Astrophysics • Illustrated inverse problems with idealized astronomical data. Each mission is a deterministic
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
   const id='stellarLab'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="630" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#222951"/><stop offset=".62" stop-color="#121332"/><stop offset="1" stop-color="#080b18"/></radialGradient>
     <linearGradient id="${id}m" x2="0" y2="1"><stop stop-color="#bdced7"/><stop offset=".18" stop-color="#688796"/><stop offset=".55" stop-color="#29415b"/><stop offset="1" stop-color="#0b1729"/></linearGradient></defs>
     ${rect(0,0,800,450,'url(#'+id+'n)',0)}
     ${many(46,i=>dot((i*137+17)%800,65+(i*i*31+17*i)%300,i%5===0?1.8:.9,'#8addff99'))}
     ${many(9,i=>line(400+(i-4)*54,300,400+(i-4)*136,405,'#ba90f22c',2))}
     ${line(0,359,800,359,'#60789939',2)}
     ${body.replaceAll('@metal','url(#'+id+'m)')}
     ${rect(0,0,800,63,'#031125db',0)}${txt(400,43,title,White,36)}
     ${rect(0,385,800,65,'#041022ea',0)}${txt(400,429,bottom,Gold,34)}
   </svg>`;
 }


 const opts=(seed,ask,list,why,clue)=>pick(seed,ask,...list.split('|'),why,clue);
 function lesson(tag,m){
   const id='U09-P03-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Astrophysics',experiment,draw,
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
 const pos=(c,i)=>c[i];
 const ellipse=(x,y,u,v,fill,c='none',sw=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+u+'" ry="'+v+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+sw+'"/>';
 const radians=d=>d*Math.PI/180;
 function star(x,y,r,color=Gold){
   return dot(x,y,r*1.57,color+'13')+dot(x,y,r*1.31,color+'23')+dot(x,y,r*1.11,color+'49')+
     dot(x,y,r,color,White,1)+dot(x-r*.08,y-r*.1,r*.81,'#fff4e359')+dot(x-r*.2,y-r*.21,r*.43,'#ffffff48')+
     many(10,j=>dot(x+.58*r*Math.sin(50*j),y+.59*r*Math.cos(j*8),r*(.02+.05*(j%3)),j%2?'#ffffff28':'#5a291223'));
 }
 function ringDisk(x,y,r,ratio,s,arms=true,core=Gold){
   const k=Math.max(.045,ratio);
   return ellipse(x,y,r*1.07,r*k*1.07,'#436bb01f')+ellipse(x,y,r,r*k,'#3947845c',Slate,2)+
      (arms?many(3,j=>curve(seq(32,i=>{const a=j*2*Math.PI/3+i*.129-.2+s.glide*.11;
        return [x+(10+(r-12)*i/31)*Math.cos(a),y+(10+(r-12)*i/31)*k*Math.sin(a)];}),j===1?'#f8b47690':'#75d0ee8b',6)): '')+
      many(121,i=>{const d=r*Math.sqrt((i*83%127)/127),a=6.28318*(i*73%127)/127+s.glide*.11;
        return dot(x+d*Math.cos(a),y+k*d*Math.sin(a),i%9?.9:2.7,[Cyan,Gold,White][i%3]);})+
      star(x,y,Math.min(23,r*.19),core);
 }
 const inc=[0,30,60,90];
 const sini=i=>[0,.5,Math.sqrt(3)/2,1][i];
 const shape=(i)=>Math.cos(radians(inc[i]));
 function axes(pts,s,other=null){
   const body=panel(63,82,674,278)+many(5,k=>line(90,119+48*k,706,119+48*k,Slate,1,'6 8'));
   return body+(other?curve(other,Gold,4):'')+curve(pts,Cyan,6)+line(97+606*s.glide,109,97+606*s.glide,331,Violet,3);
 }
 const light=300000;
 const powers=[1,2,4];

 const speech={
 11:'Two stars occupy different distances from us.|Their disks appear similar through the telescope.|The same angle spans more space farther away.|Which star has the larger diameter?',
 12:'Our viewpoint shifts around the Sun.|A nearby star appears to move slightly.|The distant background provides a reference.|Which angle belongs in the distance estimate?',
 13:'A detector collects light throughout an exposure.|Some counts come from the surrounding sky.|A reference star supplies a known flux.|How bright is our target after calibration?',
 14:'An angle carries a measurement uncertainty.|The nearer and farther limits respond differently.|Follow each endpoint through the distance calculation.|Are the distance errors still symmetric?',
 21:'A hot surface emits across many wavelengths.|Our graph measures power per wavelength interval.|Watch the peak shift as temperature rises.|Which wavelength carries the peak now?',
 22:'Light enters a cloud of absorbing material.|Each layer removes part of what remains.|Compare one layer with several identical layers.|How much light leaves the far side?',
 23:'A cloud can contribute its own glow.|Background radiation also passes through the cloud.|Change the opacity and compare both contributions.|Which light dominates the final reading?',
 24:'An observer measures two bands of light.|Dust affects the two bands differently.|The original spectrum remains hidden behind it.|Could different stars share this observed color?',
 31:'A familiar spectral line appears displaced.|A laboratory reference marks its original wavelength.|The direction of movement carries a clue.|What speed does the shift constrain?',
 32:'Two stars orbit a common center.|A tilted orbit changes the measured speeds.|The line shifts alternate through each circuit.|Which motion disappears when viewed face on?',
 33:'A bound cluster holds many moving stars.|Gravity and motion shape its energy budget.|Our model averages over many crossing times.|Which energy balance signals equilibrium?',
 34:'Two velocity curves reveal a shared period.|A separate observation constrains the orbital tilt.|Combine both curves to estimate the separation.|Which mass remains possible at another tilt?',
 41:'A glowing disk channels matter inward.|Part of the available energy escapes.|The same inflow can produce different luminosities.|What does the observed power actually constrain?',
 42:'Two compact sources share a mass.|Their characteristic sizes are very different.|Compare each radius with a gravitational scale.|Which source is more compact?',
 43:'A faint source brightens between observations.|Light from different regions takes different paths.|A short change can constrain an emitting region.|Which assumptions make that comparison useful?',
 44:'A distant flare reaches our detector.|Cosmic expansion stretches the observed duration.|Estimate the time in the source frame.|What scale could vary together that quickly?',
 51:'A disk of stars turns toward us.|Its outline changes with viewing angle.|Spiral structure can become hard to recognize.|Which features survive this change in perspective?',
 52:'Gas circles a galaxy at several radii.|Our spectra see only projected motion.|Tip the disk without changing its mass.|How will the measured curve respond?',
 53:'A distant light bends around foreground mass.|Alignment turns its image into a ring.|The ring size depends on the geometry.|Which mass does this measurement constrain?',
 54:'The outer stars move surprisingly fast.|Visible matter supplies one estimate of mass.|Orbital motion supplies another under explicit assumptions.|What could explain a remaining difference?',
 61:'Some faint sources escape the survey.|Detection chances differ across brightness bands.|Compare the counts before and after correction.|Which populations were easiest to overlook?',
 62:'Two sources appear equally bright here.|Their distances and emitted powers may differ.|Vary both settings while keeping flux fixed.|Which quantity remains hidden from one measurement?',
 63:'Two models predict the same observations differently.|Each point has its own measurement uncertainty.|A small residual may carry extra weight.|Which model better matches these data?',
 64:'Our telescope records one unresolved source.|Two explanations match its measured flux.|We have time for another observation.|Which new measurement separates the predictions?'
 };

 lessons(11,{
   title:'One angle across space',goal:'Relate a small angular diameter to physical diameter at a known distance.',
   prediction:opts(1,'Two disks subtend the same small angle. Which is physically larger?','The farther one.|The nearer one.|Both must be equal.','For small angles, physical diameter is proportional to distance at fixed angle.','Compare the width between the same two rays farther out.'),
   reason:opts(0,'Why can an angular measurement alone leave diameter ambiguous?','Angle constrains diameter divided by distance.|All disks have identical sizes.|Angle measures temperature alone.','Different sizes can subtend the same angle at different distances.','What other quantity sets the physical scale?'),
   controls:[['Distance in pc',['1','2','4']],['Diameter in arcsec',['0.5','1','2']]],trials,film,
   observe(a,b){const d=mark(a),angle=mark(b)/2,x=d*angle;
     return state(a,b,[['Distance',d+' pc'],['Angle',angle+' arcsec'],['Physical diameter',x+' AU']],'In the small-angle approximation, diameter in astronomical units equals angular diameter in arcseconds times distance in parsecs. The ray diagram exaggerates angles.','Find two distance and angle settings with the same physical diameter.',{d,angle,x});},
   paint:({d,angle,x},s)=>{const u=112+d*135,h=11*x;return ['Distance '+d+' pc    •    '+angle+' arcsec','Physical diameter '+x+' AU',line(111,226,u,226,Gray,3,'7 9')+line(111,226,u,226-h,Cyan,4)+line(111,226,u,226+h,Cyan,4)+star(u,226,h)+porthole(105,226,s)+scan(115,362,560,s)];},
   guide:guide('A disk spans 2 arcsec at 3 pc. Find its diameter in AU.',6,'AU','Multiply the angular diameter by the distance in the stated units.','The given angle spans the whole disk.')
 },(i,rev)=>{const n=origin(i,rev,4),a=1+i%3;
   return specimen('At small angles, diameter in AU = angle in arcseconds × distance in pc. '+(rev?'A nebula is '+(a*n)+' AU across and spans '+a+' arcsec.':'A nebula spans '+a+' arcsec at '+n+' pc.'),
     number(rev?'What is the implied distance?':'What is its physical diameter?',rev?n:a*n,rev?'pc':'AU','Solve the stated size relation for the requested variable.','Check whether the unknown is the size or the distance.'),
     claim(i,'At twice this distance with the same physical diameter, the angle would do what?','Halve.|Double.|Remain unchanged.',0,'Angular diameter varies inversely with distance.','Keep the physical object fixed.'));
 });
 function porthole(x,y,s){return dot(x,y,33,'@metal',Cyan,3)+dot(x,y,22,Deep)+dot(x,y,13+4*s.glide,Cyan);}
 lessons(12,{
   title:'Across the orbit',goal:'Separate annual parallax from the full angular excursion between opposite observing positions.',
   prediction:opts(0,'At opposite extrema of the annual displacement, how does the full excursion compare with parallax p?','The full excursion is 2p.|It is p/2.|It always equals one arcsecond.','Annual parallax is the semi-amplitude for the full projected baseline.','Compare the radius with the diameter of an orbit.'),
   reason:opts(1,'Why does a nearby star show larger parallax?','The same baseline subtends a larger angle nearby.|Closer stars move intrinsically faster.|The reference stars become brighter.','For a fixed projected baseline the angle decreases with distance.','Imagine changing viewpoint past nearby and distant markers.'),
   controls:[['Parallax in mas',['50','100','200']],['View',['First extreme','Opposite extreme','Both views']]],trials,film,
   observe(a,b){const p=50*mark(a);
     return state(a,b,[['Semi-amplitude',p+' mas'],['Offsets shown',[p+' mas',-p+' mas','±'+p+' mas'][b]],['Full excursion',2*p+' mas'],['Geometric distance',1000/p+' pc']],'One arcsecond is 1,000 milliarcseconds. For a positive exact parallax, distance in pc is 1,000 divided by p in mas. The sketch shows opposite extrema with other motions removed.','Compare both extremes. Keep the parallax definition separate from the full span.',{p});},
   paint:({p,b},s)=>['Annual parallax '+p+' mas   •   view '+(b+1),'Geometric distance '+1000/p+' pc',ellipse(179,222,96,118,'none',Slate,3)+star(179,222,32)+
     [0,1].map(j=>{const y=222+(j?1:-1)*118,z=222+(j?-1:1)*p*.45;return b===j||b===2?line(179,y,678,z,j?Gold:Cyan,3)+dot(179,y,12,Cyan)+diamond(678,z,15,j?Gold:Cyan):'';}).join('')+star(179+499*118/(118+p*.45),222,24,White)+scan(306,355,394,s)],
   guide:guide('A full excursion of 100 mas is measured between opposite extrema. What is the annual parallax?',50,'mas','The semi-amplitude is half the complete span.','Separate the two endpoints.')
 },(i,rev)=>{const n=origin(i,rev,5,1),p=1000/n;
   return specimen('Distance in pc = 1,000 / p in mas. '+(rev?'The distance is '+n+' pc.':'At opposite extrema the angular excursion is '+(2*n)+' mas.')+' Round to two decimals.',
     number(rev?'What is the full angular excursion?':'What is the distance?',decimal(rev?2*p:p,2),rev?'mas':'pc','Parallax is half the excursion. Invert using 1,000 mas per arcsecond.','Identify whether the given number spans both extremes.',.0051),
     claim(i,'How would a smaller positive parallax change inferred distance?','Greater distance.|Smaller distance.|Identical distance.',0,'Parallax and distance are reciprocal in this ideal geometric case.','Keep the baseline fixed.'));
 });
 lessons(13,{
   title:'Sky inside the aperture',goal:'Calibrate a band flux from background-subtracted count rates using a reference source.',
   prediction:opts(1,'An exposure is doubled at steady brightness. Which measurement should stay fixed on a linear detector?','Net count rate.|Net count total.|Total sky counts.','Net counts accumulate with exposure time. Divide by the duration for a rate.','Which quantity is already per second?'),
   reason:opts(2,'Why subtract the sky inside the target aperture?','It contributes counts that do not belong to the source.|It removes the target itself.|It turns seconds into watts.','Background light enters the same aperture as the source. Calibration must use comparable net rates.','Consider what the detector collects.'),
   controls:[['Total counts',['100','160','220']],['Exposure in s',['2','4','8']]],trials,film,
   observe(a,b){const total=100+60*a,t=2*mark(b),net=total-5*t,r=net/t,f=r*2;
     return state(a,b,[['Sky in aperture',5*t+' counts'],['Net counts',net],['Source rate',r+' counts/s'],['Flux density',f+' mJy']],'Aperture sky adds 5 counts/s. A standard of 20 mJy yields 10 net counts/s. Assume linear response, matched band and observing conditions, and negligible calibration uncertainty.','Compare net rates after changing exposure and total counts.',{t,total,net,f});},
   paint:({total,t,net,f},s)=>['Aperture '+total+' counts    •    '+t+' s','Calibrated flux density '+f+' mJy',star(215,224,24+net*.16)+dot(215,224,111,'none',Cyan,4)+dot(215,224,130,'none',Slate,3)+chip(548,162,260,'Sky '+5*t,Gray)+chip(548,281,260,'Net '+net,Gold)+scan(421,347,255,s)],
   guide:guide('A target has 60 net counts over 3 s. The standard gives 10 net counts/s at 20 mJy. What is the target flux density?',40,'mJy','The target has twice the net rate of the standard.','Divide by exposure before comparing.')
 },(i,rev)=>{const n=origin(i,rev,4),t=2+i%3;
   return specimen('A standard gives 10 net counts/s at 20 mJy. Target exposure is '+t+' s with '+(t*(n+3))+' total counts. Sky adds 3 counts/s in the aperture. The response is linear in this shared band.',
     number(rev?'If exposure doubled at unchanged brightness and background rate, what net counts would be expected?':'What is the current target flux density?',rev?2*t*n:2*n,rev?'counts':'mJy','Subtract background over the full exposure. Flux density is twice the numerical net rate. Net counts scale with duration.','Do not subtract a rate from a count.'),
     claim(i,'Ignoring this positive sky contribution would do what to inferred flux?','Overestimate it.|Underestimate it.|Leave it unchanged.',0,'Sky counts would be credited to the source.','Keep counts from the target separate.'));
 });
 lessons(14,{
   title:'Uneven distance bars',goal:'Transform a positive geometric parallax interval into asymmetric distance bounds.',
   prediction:opts(2,'Which end of a positive parallax interval gives the largest inferred distance?','The smaller angle.|The larger angle.|Both give the same distance.', 'The inverse of a smaller positive value is larger.','Consider how p appears in the denominator.'),
   reason:opts(1,'Why do symmetric parallax bounds usually give unequal distance offsets?','The reciprocal transformation is nonlinear.|The reference stars must be moving.|The units change the star itself.','A fixed angle change has greater impact near zero.','Compare the two endpoint reciprocals with the center.'),
   controls:[['Central parallax in mas',['50','100','200']],['Half-width in mas',['5','10','20']]],trials,film,
   observe(a,b){const p=50*mark(a),h=5*mark(b),near=1000/(p+h),far=1000/(p-h),d=1000/p;
     return state(a,b,[['Allowed parallax',(p-h)+' to '+(p+h)+' mas'],['Near bound',decimal(near,3)+' pc'],['Central inversion',d+' pc'],['Far bound',decimal(far,3)+' pc']],'Treat these as allowed positive limits. Invert both endpoints using distance in pc = 1,000 / parallax in mas. This does not assign probabilities or handle a bound crossing zero.','Hold the center fixed. Compare how the two offsets grow as angle uncertainty increases.',{p,h,near,far,d});},
   paint:({p,h,near,far,d},s)=>{const pos=100+600*(d-near)/(far-near);
     return ['Parallax '+p+' ± '+h+' mas','Central estimate '+d+' pc',line(100,225,700,225,Cyan,7)+dot(100,225,15,White)+dot(700,225,15,White)+diamond(pos,225,19,Gold)+tag(144,152,decimal(near,2)+' pc')+tag(653,152,decimal(far,2)+' pc')+tag(pos,302,d+' pc',Gold)+scan(100,345,600,s)];},
   guide:guide('The parallax lies between 50 and 100 mas. What is the farthest allowed distance?',20,'pc','The smaller endpoint gives 1,000 / 50 parsecs.','Invert the lower angle.')
 },(i,rev)=>{const h=origin(i,rev,10,1),p=2*h;
   return specimen('A nearby star has an allowed parallax interval '+p+' ± '+h+' mas, entirely positive. Use d = 1,000 / p in pc. Round to two decimals.',
     number(rev?'How wide is the implied distance interval?':'What is the farthest distance?',decimal(1000/(p-h)-(rev?1000/(p+h):0),2),'pc','The far endpoint inverts the smaller angle. Subtract the near endpoint before rounding when calculating width.','Reverse the order after inversion.',.0051),
     claim(i,'Which offset from the central distance is larger?','Toward the far end.|Toward the near end.|Exactly equal.',0,'The reciprocal changes faster at smaller positive angles.','Compare both differences without rounding.'));
 });

 // Normalized B_lambda at a wavelength expressed relative to the peak.
 function planck(q){const a=4.965114231744276;return Math.expm1(a)/(q**5*Math.expm1(a/q));}
 lessons(21,{
   title:'A moving spectral peak',goal:'Use the wavelength form of Wien’s law and distinguish a normalized spectral shape from total power.',
   prediction:opts(1,'A blackbody becomes hotter. Where does its peak per unit wavelength move?','Toward shorter wavelengths.|Toward longer wavelengths.|To the same wavelength.','The wavelength of maximum spectral radiance is inversely proportional to temperature.','Keep wavelength times temperature fixed.'),
   reason:opts(0,'Why specify a spectrum per unit wavelength?','A spectrum per unit frequency peaks at a different converted location.|Frequency and wavelength are independent light sources.|A wavelength plot has no units.','Changing the spectral density variable changes the interval weighting and hence the peak.','A fixed interval in wavelength spans different frequency widths across the spectrum.'),
   controls:[['Temperature in K',['2898','5796','11592']],['Probe in μm',['0.25','0.5','1','1.5']]],trials:[[0,2,'Cooler surface'],[1,1,'Twice as hot'],[2,0,'Hotter still']],film:[[0,0],[0,2],[1,1],[2,0]],
   observe(a,b){const t=2898*mark(a),peak=1/mark(a),probe=[.25,.5,1,1.5][b],rel=planck(probe/peak);
     return state(a,b,[['Peak wavelength',peak+' μm'],['Probe / peak radiance',decimal(rel,4)],['Probe position',probe===peak?'Peak':probe<peak?'Shortward':'Longward']],'Use λpeak × T ≈ 2,898 μm K. Each Planck curve is normalized to its own wavelength peak. The diamond marks the probe. Heights across curves do not compare total power.','Find the wavelength of each peak and compare the normalized shapes.',{t,peak,probe,rel});},
   paint:({t,peak,probe,rel},s)=>['Blackbody '+t+' K   •   probe '+probe+' μm','Wavelength peak '+peak+' μm',axes(seq(161,j=>{const l=.1+.01*j;return [95+360*l,320-202*planck(l/peak)];}),s)+diamond(95+360*probe,320-202*rel,14,Gold)],
   guide:guide('At 5,796 K use λpeak T = 2,898 μm K. Where is the wavelength peak?',.5,'μm','Divide the constant by temperature.','The wavelength is in micrometres.')
 },(i,rev)=>{const n=origin(i,rev,10,1);
   return specimen('For a thermal spectrum per wavelength, take λpeak × T = 2,898,000 nm K. A source peaks at '+(8*n)+' nm. Round to two decimals.',
     number(rev?'What temperature would halve that peak wavelength?':'What is the inferred temperature?',decimal(2898000/(n*(rev?4:8)),2),'K','Divide the wavelength constant by the desired peak wavelength.','Keep the stated nanometre units.',.0051),
     claim(i,'At a longer wavelength peak, the temperature would be what?','Lower.|Higher.|Unchanged.',0,'Temperature and peak wavelength vary inversely for this model.','The product stays fixed.'));
 });
 function layers(s,k,source,out){
   const width=406/(k+1);
   return star(113,224,46)+many(k,i=>rect(191+width*(i+1),115,22,216,'#7195c58c',8,Cyan,2))+
     many(k+1,i=>{const x=174+width*i;return line(x+10,221,x+width+10,221,Gold,Math.max(2,19/2**i))+dot(x+16+s.glide*(width-11),221,7,White);})+
     chip(682,221,132,out,Gold)+tag(134,337,source+' in',Gold);
 }
 lessons(22,{
   title:'Layers of dust',goal:'Relate optical depth to multiplicative attenuation without confusing removed and transmitted fractions.',
   prediction:opts(2,'Each of two absorbing layers transmits half the incident intensity. What fraction passes both?','One quarter.|One half.|Zero.','The second layer acts on the remaining beam. Transmissions multiply.','Follow a beam of eight units.'),
   reason:opts(1,'Which quantity adds across the two absorbing layers?','Optical depth.|Transmission factors themselves.|The original intensity twice.','For pure attenuation, T = exp(−τ). Adding optical depths multiplies transmissions.','Use the product law of exponentials.'),
   controls:[['Half-transmitting layers',['0','1','2','3']],['Incident intensity',['8','16','32']]],trials,film,
   observe(a,b){const I=8*mark(b),out=I/2**a;
     return state(a,b,[['Optical depth',decimal(a*Math.log(2),3)],['Transmitted fraction',1/2**a],['Exiting intensity',out],['Removed intensity',I-out]],'In this band each layer has optical depth ln 2, so each transmits half of its incident beam. Ignore emission and scattering. Intensity is in common relative units.','Double the input and add one layer. Compare the emerging intensity.',{I,out});},
   paint:({a,I,out},s)=>[times(a,'layer','layers')+'   •   no emission','Transmitted '+100/2**a+'%',layers(s,a,I,out)],
   guide:guide('A beam enters with intensity 16. Three layers each transmit half. What intensity emerges?',2,'relative units','Halve the beam three times.','Apply each layer to the remaining intensity.')
 },(i,rev)=>{const n=origin(i,rev,5),k=i%3+1,I=n*2**k;
   return specimen('An input of '+I+' relative units passes through '+times(k,'layer','layers')+'. Each layer transmits one half, with no emission or scattering.',
     number(rev?'What total intensity is removed from the beam?':'What intensity emerges?',rev?I-n:n,'relative units','Apply a factor of one half per layer. Removed intensity is incident minus transmitted.','Distinguish absorbed and surviving light.'),
     claim(i,'A further identical layer does what to the emerging intensity?','Halves it.|Subtracts half the original input.|Leaves it unchanged.',0,'The new layer acts on the emerging beam.','Check what reaches that layer.'));
 });
 lessons(23,{
   title:'When a cloud glows',goal:'Separate background transmission and in-layer emission in a uniform non-scattering slab.',
   prediction:opts(0,'Can a more opaque slab raise the emerging intensity?','Yes, if its source function exceeds the background.|No, opacity always makes it darker.|Only when transmission exceeds one.','Increasing optical depth shifts the emerging intensity toward the slab source function.','Consider a glowing slab over a dark background.'),
   reason:opts(2,'Why is a source function needed in addition to opacity?','The slab can contribute radiation along the ray.|It determines the observer distance.|It eliminates absorption.','A radiating slab can replace some attenuated light with its own contribution.','What arrives from inside the slab?'),
   controls:[['Source function',['2','6','10']],['Transmission',['0.25','0.5','0.75']]],trials,film,
   observe(a,b){const S=2+4*a,T=(b+1)/4,back=6*T,own=S*(1-T),out=back+own;
     return state(a,b,[['Transmitted background',back],['Slab contribution',own],['Emerging intensity',out]],'For a uniform slab at one wavelength use Iout = 6T + S(1 − T). The background is 6, S is constant and T is transmission. Ignore scattering. All terms use relative intensity units.','Find the case where varying transmission leaves brightness unchanged.',{S,T,back,own,out});},
   paint:({S,T,back,own,out},s)=>['Source '+S+'   •   transmission '+T,'Emerging intensity '+out,bars(s,back,own,['Behind','Within'])],
   guide:guide('A background of 6 passes through a slab with S = 10 and T = 0.5. Find the emerging intensity.',8,'relative units','Half the background plus half the source gives eight.','Include both contributions.')
 },(i,rev)=>{const n=origin(i,rev,4),S=i%2?2*n:6*n;
   return specimen('A uniform slab has source function '+S+' and transmission 0.5. The background is '+4*n+'. Use Iout = background × T + S × (1 − T).',
     number(rev?'What intensity emerges if transmission falls to 0.25?':'What intensity emerges initially?',rev?n+.75*S:2*n+.5*S,'relative units','Weight the background by T and the source by the complementary fraction.','Use the transmission specified in the question.'),
     claim(i,'What happens as opacity increases further?','Brightness rises toward the source value.|Brightness falls toward the source value.|Brightness is independent of opacity.',i%2,'Lower transmission shifts the balance toward the constant source function.','Compare source and background.'));
 });
 lessons(24,{
   title:'Color behind a screen',goal:'Recover an intrinsic two-band flux ratio under a specified attenuation model.',
   prediction:opts(2,'A dust screen attenuates blue light more strongly than red. How does blue divided by red change?','The ratio falls.|The ratio rises.|It must stay fixed.','A smaller blue transmission multiplies the ratio by a factor below one.','Compare the two band transmissions.'),
   reason:opts(1,'Why can one observed color leave the intrinsic spectrum ambiguous?','The unknown dust and source color can compensate.|Dust cannot affect color.|Every star has the same intrinsic color.','Different intrinsic ratios can lead to the same observed ratio through different screens.','Ask which transmissions are known.'),
   controls:[['Blue before screen',['4','8','16']],['Transmission B, R',['1, 1','0.5, 1','0.25, 0.5']]],trials,film,
   observe(a,b){const x=4*mark(a),B=x/2**b,R=b===2?4:8;
     return state(a,b,[['Intrinsic blue / red',x/8],['Observed blue',B],['Observed red',R],['Observed blue / red',B/R]],'Red starts at eight. Multiply each band by its transmission. Color here means the blue-to-red flux ratio in matching units. Ignore emission and scattering.','Find identical observed colors from different intrinsic ratios and screen settings.',{x,B,R});},
   paint:({b,x,B,R},s)=>['Original blue '+x+'   •   screen '+(b+1),'Observed B / R = '+B/R,bars(s,B,R,['Blue','Red'])],
   guide:guide('True blue and red fluxes are both 10. Transmissions are 0.25 and 0.5. What is the observed blue-to-red ratio?',.5,'ratio','The surviving fluxes are 2.5 and 5. Divide in the requested order.','The common input cancels.')
 },(i,rev)=>{const n=origin(i,rev,4),B=n*2,R=8;
   return specimen('The measured blue and red fluxes are '+B+' and '+R+' in common units. A foreground screen transmits 0.25 in blue and 0.5 in red.',
     number(rev?'What was the combined intrinsic flux of both bands?':'What was the intrinsic blue-to-red ratio?',rev?B*4+R*2:n/2,rev?'flux units':'ratio','Undo attenuation by dividing each measured band by its transmission. Then combine the recovered values as requested.','Recover each band before taking a ratio or sum.'),
     claim(i,'With equal transmissions instead, how would the intrinsic and measured ratios compare?','They agree.|The measured ratio doubles.|The intrinsic ratio doubles.',0,'Any common positive transmission cancels in a ratio.','Use the same factor above and below.'));
 });

 function spectrum(s,shift){
   return panel(67,93,666,256)+many(2,j=>{
     const y=144+j*104,x=456+(j?shift:0);
     return tag(172,y+29,j?'Target':'Rest',White)+many(64,k=>rect(277+6.5*k,y-14,7,64,'hsl('+(267-4.14*k)+',75%,60%)',0))+
       many(3,k=>rect(x+[-48,0,79][k]-4,y-14,k===1?10:6,64,Deep,0));
   })+line(456,123,456,295,White,2,'6 5')+scan(267,323,427,s);
 }
 lessons(31,{
   title:'A displaced absorption line',goal:'Use the low-speed Doppler approximation for a signed line-of-sight velocity.',
   prediction:opts(1,'At low speed, a line shifts to longer wavelength due solely to motion. Which direction does that indicate?','Away along the line of sight.|Toward the observer.|Purely across the sky.','A positive wavelength shift in this approximation is a receding radial motion.','Locate the line relative to the rest wavelength.'),
   reason:opts(1,'Why might the true speed be larger than this estimate?','There can be transverse motion.|The wavelength directly measures mass.|Radial motion is always the full speed.','At first order only the component along the line of sight appears in this shift.','Resolve the velocity into two perpendicular components.'),
   controls:[['Displacement in nm',['−0.2','−0.1','0','0.1','0.2']],['Rest wavelength in nm',['500','600','750']]],trials:[[0,0,'Shorter'],[2,0,'No shift'],[4,0,'Longer']],film:[[0,0],[1,1],[3,1],[4,2]],
   observe(a,b){const shift=(a-2)/10,rest=[500,600,750][b],v=decimal(light*shift/rest);
     return state(a,b,[['Observed wavelength',(rest+shift)+' nm'],['Radial velocity',signed(v)+' km/s'],['Direction',v===0?'No radial shift':v<0?'Approaching':'Receding']],'Use v ≈ 300,000 × Δλ / λrest in km/s. Assume low speeds, removed observer motion and no other shifts. The displacement is exaggerated on a schematic spectrum.','Compare the same absolute shift at different rest wavelengths.',{shift,rest,v});},
   paint:({shift,rest,v},s)=>['Rest '+rest+' nm    •    shift '+signed(shift)+' nm','Radial velocity '+signed(v)+' km/s',spectrum(s,shift*360)],
   guide:guide('A 600 nm line shifts by +0.2 nm. With c = 300,000 km/s, what is the recession speed?',100,'km/s','Multiply the fractional wavelength change by the speed of light.','Divide by the rest wavelength.')
 },(i,rev)=>{const n=origin(i,rev,10,1),k=i%2,rest=600,observed=decimal(rest+(k?-1:1)*n/500,3);
   return specimen('A line at rest wavelength 600 nm is recorded at '+observed+' nm. The shift is purely kinematic. Use |v| ≈ 300,000 × |Δλ| / λrest in km/s.'+(rev?' The transverse speed is zero.':''),
     number(rev?'How far does the source move in 10 s at this steady radial speed?':'What is the radial speed magnitude?',rev?10*n:n,rev?'km':'km/s','Subtract the rest wavelength, take the magnitude and convert the fractional shift to speed. For distance multiply by duration.','Keep the sign separately for direction.'),
     claim(i,'Which motion fits the sign?','Receding.|Approaching.|No radial motion.',k,'Longer wavelength indicates recession and shorter indicates approach in this model.','Compare with the rest line.'));
 });
 function binary(s,i,angle){
   const k=shape(i),r=127,phase=radians(angle);
   const x=r*Math.cos(phase),y=r*k*Math.sin(phase);
   return ellipse(400,221,r,Math.max(2,r*k),'none',Slate,4)+ellipse(400,221,r/2,Math.max(1,r*k/2),'none',Gray,2)+
      line(400-x/2,221-y/2,400+x,221+y,Violet,3)+star(400-x/2,221-y/2,22,Gold)+star(400+x,221+y,15,Cyan)+diamond(400,221,8,White)+scan(135,367,530,s);
 }
 const inclinations=['0°','30°','60°','90°'];
 lessons(32,{
   title:'Orbit about a common center',goal:'Explain opposite radial shifts, orbital speed ratios and inclination in a circular binary.',
   prediction:opts(2,'In a circular binary viewed face on, how large are the orbital radial velocities after removing center motion?','Zero.|Equal to the true speeds.|Always increasing.','The orbital plane lies in the plane of the sky, so velocities have no line-of-sight component.','Look along the orbit axis.'),
   reason:opts(0,'Why does the less massive star move faster about the center of mass?','It follows a larger orbit in the same period.|It has a shorter period.|Both stars stay at the center.','Their opposing momenta balance. The two stars share the period.','Compare the distances traveled per orbit.'),
   controls:[['Inclination',inclinations],['Phase',['0°','60°','120°']]],trials:[[0,0,'Face on'],[1,0,'Tilted'],[3,0,'Edge on']],film:[[0,0],[1,0],[2,1],[3,2]],
   observe(a,b){const v=decimal(80*sini(a)*[1,.5,-.5][b],2);
     return state(a,b,[['Outer star',signed(v)+' km/s'],['Inner star',signed(decimal(-40*sini(a)*[1,.5,-.5][b],2))+' km/s'],['Outer semiamplitude',decimal(80*sini(a),2)+' km/s']],'For the outer star use v = 80 sin(i) cos(phase) km/s. The heavier inner star has twice its mass and half its speed in the opposite direction. Inclination zero means face on.','Hold phase fixed and tilt the orbit. Which component disappears?',{v});},
   paint:({a,b,v},s)=>['Tilt '+inc[a]+'°   •   phase '+b*60+'°','Outer radial velocity '+signed(v)+' km/s',binary(s,a,b*60)],
   guide:guide('A circular component moves at 80 km/s with sin(i) = 0.5. What radial semiamplitude is observed?',40,'km/s','Multiply true orbital speed by the sine of the inclination.','The semiamplitude is the peak departure from the center velocity.')
 },(i,rev)=>{const n=origin(i,rev,8,1);
   return specimen('A circular binary has inclination 30° with sin(i) = 0.5. One star has orbital speed '+(2*n)+' km/s. Its companion is twice as massive. Center motion is removed.',
     number(rev?'What is the heavier companion’s radial semiamplitude?':'What is the first star’s radial semiamplitude?',rev?n/2:n,'km/s','The heavier star has half the speed. Project the requested speed by sin(i).','Both stars have the same inclination.'),
     claim(i,'At maximum recession of one component, what is the other doing?','Approaching.|Receding as fast.|Stationary.',0,'The center-frame velocities point in opposite directions.','Balance the two momenta.'));
 });
 lessons(33,{
   title:'The cluster energy ledger',goal:'Evaluate the time-averaged virial relation under stated gravitational assumptions.',
   prediction:opts(1,'For an isolated gravitational cluster in long-term equilibrium, how does potential energy magnitude compare with kinetic energy?','Twice as large on average.|Always zero.|Equal at every instant.','The scalar virial relation is 2⟨K⟩ + ⟨U⟩ = 0 for this ideal isolated inverse-square model.','Potential energy is negative in this convention.'),
   reason:opts(2,'What limits a conclusion from one instantaneous imbalance?','The relation concerns an average under equilibrium assumptions.|Gravity stops whenever values differ.|Every snapshot must satisfy exact balance.','A snapshot may not represent the long-term average. External forces or expansion may matter.','Check the averaging interval.'),
   controls:[['Mean kinetic energy',['2','4','6']],['Mean potential magnitude',['4','8','12']]],trials,film,
   observe(a,b){const K=2*(a+1),U=-4*(b+1),gap=2*K+U;
     return state(a,b,[['Mean potential',U],['Mean total energy',K+U],['Virial residual',gap],['Matches relation?',gap?'No':'Yes']],'Use common energy units and zero potential at infinite separation. For an isolated stationary bound system governed by gravity, compare twice the mean kinetic energy with the magnitude of mean potential energy. Equality alone cannot prove equilibrium.','Find a negative total energy that still fails this balance check.',{K,U,gap});},
   paint:({K,U,gap},s)=>['Mean K '+K+'   •   mean U '+U,'Virial residual '+signed(gap),bars(s,2*K,-U,['Twice K','|U|'])],
   guide:guide('The mean gravitational potential energy is −18 units. For virial balance, what is the mean kinetic energy?',9,'energy units','Twice the mean kinetic energy must offset negative eighteen.','Use the magnitude of potential energy.')
 },(i,rev)=>{const n=origin(i,rev,5);
   return specimen('A bound isolated cluster is in virial equilibrium under inverse-square gravity. '+(rev?'Its mean potential energy is −'+(2*n):'Its mean kinetic energy is '+n)+' units. Use 2⟨K⟩ + ⟨U⟩ = 0.',
     number(rev?'What is the magnitude of its mean total energy?':'What is the magnitude of its mean gravitational potential energy?',rev?n:2*n,'energy units','Mean potential energy is negative twice the kinetic energy. Add the signed terms before taking total magnitude.','Keep the potential energy negative in the sum.'),
     claim(i,'Would one matching snapshot be conclusive evidence of equilibrium?','No, time behavior also matters.|Yes, equilibrium is guaranteed.|Yes, external forces cannot matter.',0,'One instant does not establish long-term balance.','Read the time-averaged assumption.'));
 });
 const tilts=[3,1,2];
 lessons(34,{
   title:'Mass from opposing curves',goal:'Infer a circular double-lined binary’s total mass from period, summed radial amplitudes and inclination.',
   prediction:opts(1,'A circular binary has measured radial amplitudes and period. Why does the mass still depend on inclination?','The observed orbital speeds are projected.|The period is always shortened by inclination.|Only one star is moving.','Dividing the amplitudes by sin(i) recovers the actual speeds. The relative orbit supplies a total mass.','What component of velocity is invisible?'),
   reason:opts(0,'Why add the two positive semiamplitudes?','Their orbital radii add to the separation.|Their velocities point in the same direction.|The sum removes all inclination dependence.', 'Both act about a common center, so relative orbital speed equals the sum of speed magnitudes in a circular orbit.','Think of opposite departures from the center velocity.'),
   controls:[['Inclination',['90°','30°','60°']],['Period in yr',['1','2','4']]],trials,film,
   observe(a,b){const i=tilts[a],P=mark(b),r=P/sini(i),mass=r**3/P**2;
     return state(a,b,[['(K₁ + K₂) / 2π','1 AU/yr'],['Projected separation',P+' AU'],['True separation',decimal(r,3)+' AU'],['Total mass',times(decimal(mass,3),'solar mass','solar masses')]],'Hold the measured velocity semiamplitudes fixed. Their sum divided by 2π is 1 AU/yr. For a circular orbit a = P / sin(i) AU with P in years. Kepler gives total solar masses ≈ a³/P². The curves cover one period.','Compare inferred mass at equal observed amplitudes but different tilts.',{P,mass});},
   paint:({a,P,mass},s)=>['Tilt '+inc[tilts[a]]+'°   •   period '+P+' yr','Total mass ≈ '+times(decimal(mass,2),'solar mass','solar masses'),axes(seq(65,k=>[97+606*k/64,222-93*Math.cos(k*Math.PI/32)]),s,seq(65,k=>[97+606*k/64,222+46.5*Math.cos(k*Math.PI/32)]))],
   guide:guide('A relative orbit has true semimajor axis 2 AU and period 1 yr. Use M ≈ a³/P². What is the total mass?',8,'solar masses','Cube two and divide by one squared.','Use the relative orbit.')
 },(i,rev)=>{const n=origin(i,rev,3,1),k=i%2;
   return specimen('A circular double-lined binary has period '+n+' yr. The measured semiamplitude sum divided by 2π equals 1 AU/yr. Use sin(i) = '+(k?1:.5)+'. Thus a = P × 1 / sin(i) AU and total solar masses ≈ a³/P².',
     number(rev?'How much larger is the mass at sin(i) = 0.5 than at sin(i) = 1 for these data?':'What mass follows at the given inclination?',rev?7*n:n*(k?1:8),'solar masses','At a fixed period, halving sin(i) doubles separation and multiplies the mass by eight. For a difference subtract the original mass.','Use the true separation in the cube.'),
     claim(i,'Which tilt gives the minimum mass at fixed measurements?','Edge on, sin(i) = 1.|Face on, sin(i) = 0.|Both imply equal masses.',0,'The largest sine requires the smallest true separation.','The measured semiamplitude sum is positive.'));
 });
 lessons(41,{
   title:'Energy from infall',goal:'Relate accretion luminosity to mass inflow and radiative efficiency in a steady toy model.',
   prediction:opts(0,'Which two properties can compensate to give the same luminosity in L = η ṁ c²?','Efficiency and mass inflow rate.|Color and sky position alone.|Exposure and calendar date.','A measured luminosity constrains the product of radiative efficiency and mass inflow in this model.','Keep the product constant.'),
   reason:opts(1,'What does the efficiency represent here?','Radiated fraction of the incoming rest-energy rate.|Fraction of detector pixels lit.|The orbital inclination in degrees.','Only a fraction of the incoming rest-energy budget emerges as radiation.','Compare power with rest energy per second.'),
   controls:[['Mass inflow in kg/s',['1','2','4']],['Radiative efficiency',['5%','10%','20%']]],trials,film,
   observe(a,b){const m=mark(a),eta=.05*mark(b),L=decimal(90*m*eta);
     return state(a,b,[['Rest-energy rate',90*m+' PW'],['Radiated power',L+' PW']], 'This scaled example uses c ≈ 3 × 10⁸ m/s and 1 petawatt = 10¹⁵ W. Luminosity is efficiency times inflow times c². Ignore outflows and time delays. The disk is schematic.','Find two distinct inflow and efficiency pairs with the same luminosity.',{m,eta,L});},
   paint:({m,eta,L},s)=>['Inflow '+m+' kg/s    •    efficiency '+100*eta+'%','Power '+L+' PW',ringDisk(400,222,242,.42,s,true,Gold)+ellipse(400,222,54+L,22+L*.4,'none',Gold,7)+dot(400,222,25,'#050411',White,2)+scan(134,361,532,s)],
   guide:guide('A source receives a rest-energy rate of 90 PW with efficiency 10%. What luminosity is radiated?',9,'PW','One tenth of ninety gives nine.','Convert the given percentage to a fraction.')
 },(i,rev)=>{const n=origin(i,rev,4);
   return specimen('Use L = efficiency × mass inflow × c² with c² = 90 PW per kg/s. Efficiency is 10%. '+(rev?'Power is '+(9*n)+' PW.':'Mass inflow is '+n+' kg/s.'),
     number(rev?'What mass inflow does this imply?':'What power is radiated?',rev?n:9*n,rev?'kg/s':'PW','At ten percent efficiency, each kg/s produces nine petawatts in this example.','Convert ten percent to a fraction.'),
     claim(i,'At fixed luminosity, doubling the assumed efficiency does what to inferred mass inflow?','Halves it.|Doubles it.|Leaves it unchanged.',0,'The product stays fixed.','Solve the expression for inflow.'));
 });
 lessons(42,{
   title:'The compactness scale',goal:'Compare a spherical source radius with the Schwarzschild length scale at the same mass.',
   prediction:opts(1,'At fixed mass, what makes a spherical source more compact?','A smaller radius.|A larger radius.|A smaller apparent angle alone.','Here compactness is the dimensionless ratio of Schwarzschild radius to physical radius.','Keep the numerator fixed.'),
   reason:opts(0,'Does a faint unresolved image alone prove the presence of a horizon?','No, angular resolution and distance also matter.|Yes, faintness is sufficient.|Yes, every small image is a black hole.','The image alone does not determine mass, true radius and the nature of the object.','Separate an angular bound from a physical classification.'),
   controls:[['Mass in solar masses',['1','2','4']],['Radius in km',['24','48','96']]],trials,film,
   observe(a,b){const m=mark(a),r=24*mark(b),rs=3*m;
     return state(a,b,[['Schwarzschild scale',rs+' km'],['Source radius',r+' km'],['Ratio Rs / R',rs/r]],'Use Rs = 2GM/c² ≈ 3 km per solar mass. This is a reference length for a spherical nonrotating mass. The models all have a larger outer radius. Outer disks are normalized to the same display size.','Keep the radius fixed and change mass, then compare equal ratios.',{m,r,rs});},
   paint:({m,r,rs},s)=>['Mass '+times(m,'Sun','Suns')+'    •    R = '+r+' km','Reference radius '+rs+' km   •   ratio '+rs/r,dot(400,223,130,'#4161a868',Cyan,4)+dot(400,223,130*rs/r,Gold)+line(400,223,529,223,Cyan)+line(400,223,400-130*rs/r,223,White)+scan(107,355,586,s)],
   guide:guide('Use Rs ≈ 3 km per solar mass. Find Rs for four solar masses.',12,'km','Multiply the mass in solar units by three.','This asks for the reference scale.')
 },(i,rev)=>{const n=origin(i,rev,3,1);
   return specimen('Use a Schwarzschild scale of 3 km per solar mass. '+(rev?'A spherical object has outer radius '+(12*n)+' km and ratio Rs/R = 0.25.':'A spherical object has mass '+n+' times the solar mass.'),
     number(rev?'What is the inferred mass?':'What is its reference Schwarzschild radius?',rev?n:3*n,rev?'solar masses':'km','Obtain Rs from the radius ratio if needed, then apply the length per unit mass.','Distinguish the outer radius and reference radius.'),
     claim(i,'At unchanged mass, doubling the outer radius does what to Rs/R?','Halves it.|Doubles it.|Makes it zero.',0,'The reference length depends on mass. Only the denominator changes.','Hold Rs fixed.'));
 });
 lessons(43,{
   title:'Between two exposures',goal:'Separate the observed sampling interval from an intrinsic variability time and its implied light-travel scale.',
   prediction:opts(2,'A rise occurs between two samples. Have we measured its exact duration?','No, it could be faster than the sampling interval.|Yes, the rise must fill the interval.|Yes, both measurements fix the shape.','Sparse sampling can miss rapid structure between measurements.','Consider when the change could have started.'),
   reason:opts(1,'Why can a rapid coherent change suggest a compact emitting region?','Light-travel delays can smear a widespread change.|Light crosses any distance instantly.|A faint signal always means small size.','A causally connected region changing together has a characteristic size limited by light travel during the intrinsic change.','Assume no strong beaming and an intrinsic event.'),
   controls:[['Sample spacing in s',['1','2','4']],['Intervals across rise',['1','2','3']]],trials,film,
   observe(a,b){const step=mark(a),span=step*(b+1),samples=seq(6,k=>1+Math.min(1,Math.max(0,(k-1)/(b+1))));
     return state(a,b,[['Rise bracket',span+' s'],['Light-travel scale',light*span+' km']],'For this nearby stationary toy source, assume an intrinsic coherent rise bracketed by the indicated observations. Compare c × bracket duration with c ≈ 300,000 km/s. The line connects samples only.','Hold spacing fixed. Compare the widest and narrowest sampled rise.',{step,span,samples});},
   paint:({step,span,samples},s)=>['Spacing '+step+' s    •    rise bracket '+span+' s','Light travels '+light*span+' km',axes(samples.map((v,k)=>[100+120*k,445-157*v]),s)+samples.map((v,k)=>dot(100+120*k,445-157*v,9,Gold,Deep,2)).join('')],
   guide:guide('At 300,000 km/s how far does light travel in 3 seconds?',900000,'km','Multiply speed by duration.','Check the time unit.')
 },(i,rev)=>{const n=origin(i,rev,4,1);
   return specimen('A nearby coherent intrinsic flare is bracketed by observations '+n+' seconds apart in its rest frame. Use 300,000 km/s.',
     number(rev?'If faster sampling narrows the bracket to half its duration, what light-travel scale results?':'What is the light-travel scale across the bracket?',light*n/(rev?2:1),'km','Multiply the relevant bracket duration by c. A narrower bracket tightens the scale.','Use the revised duration when supplied.'),
     claim(i,'Does this determine the exact diameter of the entire source?','No, it constrains a varying region under assumptions.|Yes, every part must vary together.|Yes, a cadence measures physical diameter directly.',0,'Only a component may vary and the true rise may be faster.','Keep a scale bound separate from a direct image.'));
 });
 lessons(44,{
   title:'A clock at redshift',goal:'Infer a rest-frame light-travel scale for an intrinsic flare and state limits on the interpretation.',
   prediction:opts(0,'For a stationary source at positive cosmological redshift, how do observed and rest-frame durations compare?','The observer sees a longer interval.|The observer sees a shorter interval.|They must be identical.','Cosmological time dilation gives observed duration = (1 + z) × rest duration.','Use the same stretching factor as a cosmological wavelength shift.'),
   reason:opts(1,'Which situation would undermine a simple intrinsic size estimate?','A strongly beamed moving source.|Known time units.|A measured cosmological redshift alone.','Bulk relativistic motion can introduce additional time compression. The simple calculation assumes no strong beaming.','Check whether the model treats the source as stationary in its host.'),
   controls:[['Observed time in s',['4','8','12']],['Redshift z',['0','1','3']]],trials,film,
   observe(a,b){const observed=4*(a+1),z=mark(b)-1,rest=observed/(1+z);
     return state(a,b,[['Rest-frame duration',rest+' s'],['Approximate size ceiling',light*rest+' km']],'For a coherent intrinsic variation assume no relativistic beaming or foreground variability. Divide observed time by 1 + z. A causal scale is at most about c times that duration. Geometry can introduce factors of order one.','Compare identical observed times at different redshifts.',{observed,z,rest});},
   paint:({observed,z,rest},s)=>['Redshift '+z+'   •   durations in seconds','Scale ≲ '+light*rest+' km',bars(s,observed,rest,['Observed','At source'])],
   guide:guide('The observed rise time is 12 s at z = 1. What is the source-frame duration?',6,'s','Divide twelve by one plus one.','Convert to the source clock first.')
 },(i,rev)=>{const n=origin(i,rev,4,1),z=1+i%3;
   return specimen('Assume a stationary coherent emitter at redshift '+z+' with no beaming. Observed change time is '+(n*(1+z))+' s. Divide by 1 + z to get source time. Use c ≈ 300,000 km/s.',
     number(rev?'How much larger would the scale be if the redshift correction were omitted?':'What is the corrected light-travel scale?',light*n*(rev?z:1),'km','The corrected estimate uses source time. The excess from ignoring redshift is c times the time difference.','Compare the two clocks before multiplying.'),
     claim(i,'Which claim is justified?','A conditional size scale for the changing region.|An exact horizon radius.|An exact mass independent of any model.',0,'A variability timescale alone does not determine the physical nature of the source.','Name the region and the assumptions.'));
 });
 lessons(51,{
   title:'A disk in projection',goal:'Distinguish apparent flattening caused by viewing angle from intrinsic structure.',
   prediction:opts(2,'Can a circular disk look elongated from Earth?','Yes, a tilted disk projects to an ellipse.|No, the outline must always be circular.|Only if the disk stops rotating.','Foreshortening reduces the apparent minor axis while leaving the major axis unchanged.','Consider a circular coin seen at a tilt.'),
   reason:opts(0,'Which assumption is needed for minor / major axis = cos(i)?','An intrinsically circular, very thin disk.|An arbitrary three-dimensional galaxy.|Unresolved light from a point.', 'Thickness and intrinsic ellipticity can complicate inclination estimates.','Check what shape is being projected.'),
   controls:[['Tilt',['0°','30°','60°']],['Disk pattern',['Smooth','Spiral','Bar and spiral']]],trials,film,
   observe(a,b){const q=shape(a);
     return state(a,b,[['Intrinsic pattern',['Smooth','Spiral','Bar and spiral'][b]],['Projected major diameter','20 kpc'],['Projected minor diameter',decimal(20*q,2)+' kpc'],['Projected axis ratio',decimal(q,3)]],'The outer boundary is a thin circular disk. Zero inclination is face on. The internal pattern changes independently of the projected outer axis ratio.','Find the same outer shape with different interior patterns.',{q});},
   paint:({a,b,q},s)=>[['Smooth','Spiral','Barred spiral'][b]+'   •   tilt '+inc[a]+'°','Minor / major = '+decimal(q,3),ringDisk(400,221,134,q,s,!!b)+
     (b===2?line(335,221+26*q,465,221-26*q,Gold,15)+star(400,221,19):'')+line(248,221,552,221,Gray,1,'6 6')+scan(134,368,532,s)],
   guide:guide('A thin circular disk has projected major diameter 12 kpc and cos(i) = 0.5. Find the minor diameter.',6,'kpc','Scale the major diameter by the cosine.','The minor diameter is foreshortened.')
 },(i,rev)=>{const major=2*origin(i,rev,4,1),tilt=2,factor=decimal(shape(tilt)),minor=major*factor;
   return specimen(`A thin circular disk has major diameter ${major} kpc. At this tilt, cos(${inc[tilt]}°) = ${factor}. Multiply the major diameter by that factor to get the projected minor diameter.`,
     number(rev?'What would the minor radius be in the tilted image?':'What is the projected minor diameter?',rev?minor/2:minor,'kpc',
       `The projected diameter is ${major} kpc × ${factor} = ${minor} kpc.`+(rev?` Half of that gives a radius of ${minor/2} kpc.`:''),'Check whether the question asks for a diameter or a radius.'),
     claim(i,'Could a different internal spiral pattern share this same outer ratio?','Yes, the outer geometry can agree.|No, the ratio counts arms.|No, the ratio measures their color.',0,'This ideal outer ratio depends on inclination and assumed disk geometry.','Treat the outline and interior separately.'));
 });
 const speeds=[[100,100,100],[100,50,25],[100,150,200]];
 const modelNames=['Flat','Keplerian','Rising'];
 lessons(52,{
   title:'Fit the tilted disk',goal:'Project circular speeds along the major axis and compare competing rotation curves with synthetic spectra.',
   prediction:opts(1,'A circular disk is tilted away from face on. What sets the radial speed along its projected major axis?','Circular speed times sin(i).|Circular speed divided by sin(i).|Circular speed times distance.','The observed radial component grows from zero face on toward the full speed edge on in this ideal model.','Start at zero inclination.'),
   reason:opts(2,'Why is a face-on curve insufficient to infer circular speed from radial motion?','Every circular speed projects to zero.|The disk has no gravitational attraction.|The spectrum measures distance instead.', 'Pure circular velocities are perpendicular to the sightline when the disk is face on.','Inspect the projection factor.'),
   controls:[['Curve family',modelNames],['Inclination',inclinations]],trials:[[0,0,'Face on'],[0,1,'Tilt to fit'],[1,1,'Falling model'],[2,1,'Rising model']],film:[[0,0],[0,1],[1,1],[2,2]],
   observe(a,b){const predicted=speeds[a].map(v=>v*sini(b)),mae=mean(predicted.map(v=>Math.abs(v-50)));
     return state(a,b,[['Radii in kpc','1, 4, 16'],['Circular speeds in km/s',speeds[a].join(', ')],['Predicted radial speeds',predicted.map(v=>decimal(v,2)).join(', ')],['Observed in km/s','50, 50, 50'],['Mean absolute residual',decimal(mae,3)+' km/s']],'On the receding major axis subtract systemic velocity and use vlos = vc sin(i). The points are spaced by equal factors of four in radius. The falling family follows a point-mass law. Ignore dispersion and projection overlap.','Change tilt and curve family to match all three measured speeds. Compare a face-on view.',{predicted,mae});},
   paint:({a,b,predicted,mae},s)=>{
     const pts=predicted.map((v,j)=>[404+149*j,312-v]);
     return [modelNames[a]+'   •   tilt '+inc[b]+'°','Mean absolute miss '+decimal(mae,2)+' km/s',ringDisk(186,223,128,shape(b),s)+panel(357,84,394,274)+
       many(3,j=>line(404+149*j,109,404+149*j,325,Gray,2,'6 8'))+curve(pts,Cyan,6)+pts.map(([x,y])=>dot(x,y,10,Cyan,Deep,2)+diamond(x,262,9,Gold)).join('')+
       tag(550,119,'◆ Measured',Gold)+scan(397,338,311,s)];
   },
   guide:guide('The measured speed is 75 km/s on the major axis and sin(i) = 0.5. What is the circular speed?',150,'km/s','Divide the measured component by the sine.','You are reversing a projection.')
 },(i,rev)=>{const n=origin(i,rev,20,1);
   return specimen('A tracer on the receding major axis has observed speed '+n+' km/s relative to the center. Use observed = circular × sin(i). The assumed sin(i) is '+(rev?'0.25':'0.5')+'.',
     number(rev?'How much higher is the inferred circular speed than an edge-on interpretation?':'What is the inferred circular speed?',rev?3*n:2*n,'km/s','Divide the observed speed by the assumed sine. Edge on, actual speed equals observed speed.','Compare the same spectrum at two inclinations.'),
     claim(i,'With no inclination information, what limit follows for circular speed?','It is at least the projected magnitude.|It cannot exceed the projected magnitude.|It must be zero.',0,'The sine cannot exceed one.','Assume pure circular motion and removed systemic velocity.'));
 });
 lessons(53,{
   title:'Mass inside the ring',goal:'Relate an ideal Einstein ring to projected enclosed mass at known lensing geometry.',
   prediction:opts(1,'At fixed geometry, doubling an Einstein ring radius requires what change in projected mass?','Four times as much.|Twice as much.|Half as much.','For a centered circular lens the projected enclosed mass scales with the squared angular Einstein radius at fixed distances.','Square the radius ratio.'),
   reason:opts(0,'Why must the distance geometry be known?','It affects the angle produced by a given mass.|It determines the number of stars exactly.|It makes lensing disappear.','The lens and source distances enter the angular scale. The ring alone does not identify all matter components.','Consider changing source distance at fixed lens.'),
   controls:[['Projected mass units',['1','4','9']],['Geometry factor',['0.25','1','4']]],trials,film,
   observe(a,b){const mass=(a+1)**2,factor=[.25,1,4][b],angle=Math.sqrt(mass*factor);
     return state(a,b,[['Projected mass',times(mass,'unit','units')],['Geometry factor',factor],['Ring radius',angle+' arcsec']],'Use a circular thin lens and perfect alignment. Scaled units absorb constants into a positive geometry factor. Radius in arcseconds = √(factor × projected enclosed mass). The diagram shows the sky image.','Find identical rings with unequal projected masses at different geometries.',{mass,factor,angle});},
   paint:({mass,factor,angle},s)=>{const r=19*angle;
     return ['Mass '+mass+'   •   geometry '+factor,'Einstein radius '+angle+' arcsec',star(400,220,Math.min(26,.48*r),Gold)+dot(400,220,r,'none','#93eaff3b',15)+dot(400,220,r,'none',Cyan,5)+dot(400+r*Math.cos(s.glide*3.8),220+r*Math.sin(s.glide*3.8),5,White)+line(400,220,400+r,220,Gold,3)+scan(125,361,550,s)];},
   guide:guide('The ring radius is 2 arcsec. In a scaled model, angle squared equals enclosed mass in model units. What is that mass?',4,'mass units','Square the radius for unit geometry.','The given quantity is a radius.')
 },(i,rev)=>{const n=origin(i,rev,5,1);
   return specimen('A centered thin lens makes an ideal ring of radius '+n+' in scaled angular units. Radius squared equals geometry factor × projected enclosed mass. The factor is 2.',
     number(rev?'What mass would fit this same radius if the geometry factor were 4?':'What is the inferred enclosed mass?',n*n/(rev?4:2),'mass units','Divide the square of the measured radius by the applicable geometry factor.','Keep the radius fixed for the alternative interpretation.'),
     claim(i,'Which mass is inferred in this circular lens model?','Projected mass inside the ring.|Only the luminous stars.|Total mass at every radius.',0,'A circular ring constrains projected mass within its aperture.','Identify the projection and boundary.'));
 });
 lessons(54,{
   title:'Beyond the luminous disk',goal:'Correct a projected circular velocity, estimate spherical enclosed mass and compare with a visible-matter estimate.',
   prediction:opts(0,'In a spherical circular-orbit estimate, doubling the true orbital speed at fixed radius changes the inferred mass how?','It becomes four times larger.|It becomes twice as large.|It is unchanged.','The enclosed mass approximation is rv²/G. A projection error enters quadratically.','Identify the power of speed.'),
   reason:opts(1,'Does a mass excess alone prove its exact composition?','No, also check geometry and visible-mass assumptions.|Yes, it determines every particle type.|Yes, inclination never matters.','A discrepancy can motivate additional mass or a review of assumptions. A flattened disk need not obey the exact spherical relation.','Which ingredients depend on assumptions?'),
   controls:[['Inclination',['90°','30°','60°']],['Visible mass in billions of Suns',['5','10','20']]],trials,film,
   observe(a,b){const v=100/sini(tilts[a]),m=4.3*v*v/4300,visible=5*mark(b);
     return state(a,b,[['Circular speed',decimal(v,2)+' km/s'],['Dynamical mass',decimal(m,3)+' billion solar masses'],['Visible inside same radius',visible+' billion solar masses'],['Dynamical / visible',decimal(m/visible,3)]],'At 4.3 kpc measure 100 km/s along the major axis. Divide by sin(i). Under spherical gravity M in billions of solar masses ≈ r v² / 4,300 for kpc and km/s. Treat the disk as a tracer.','Compare the same measured speed at different inclinations. Can an apparent discrepancy disappear?',{v,m,visible});},
   paint:({a,v,m,visible},s)=>['Tilt '+inc[tilts[a]]+'°    •    '+decimal(v,1)+' km/s','Masses in billions of Suns',bars(s,decimal(m,2),visible,['Dynamical','Visible'])],
   guide:guide('Use M = r v² / 4,300 in billions of solar masses. At 4.3 kpc and 100 km/s circular speed, what mass is inferred?',10,'billion solar masses','The squared speed is ten thousand. Multiply by radius then divide by 4,300.','This speed has already been deprojected.')
 },(i,rev)=>{const n=origin(i,rev,5,1),k=i%2,vis=k?n*5:n;
   return specimen('At '+decimal(.43*n,2)+' kpc, a tracer has major-axis projected speed 100 km/s and sin(i) = 0.5. Correct the speed, then use spherical M = r v² / 4,300 in billion solar masses. Visible mass in that radius is '+vis+' billion solar masses.',
     number(rev?'How much larger is the corrected mass than the estimate made with the uncorrected speed?':'What dynamical mass is inferred?',rev?3*n:4*n,'billion solar masses','The true speed is twice the projected speed. Keeping the radius fixed makes the corrected mass four times the uncorrected one.','Apply the correction before squaring.'),
     claim(i,'Under these assumptions, how does the corrected mass compare to the visible estimate?','It exceeds the visible estimate.|It is smaller.|They agree.',k,'Compare masses within the same radius and in the same units.','A discrepancy alone leaves composition uncertain.'));
 });
 lessons(61,{
   title:'The missing faint sources',goal:'Apply a known detection probability to expected counts and explain the limits of completeness corrections.',
   prediction:opts(2,'A catalog has fewer faint sources than bright ones. What should we check first?','Detection completeness across brightness.|Only the total exposure label.|Whether faint sources emit no light.', 'Detection probability may be lower in a faint bin. Observed counts combine abundance and selection.','Are all sources equally likely to enter the catalog?'),
   reason:opts(0,'Why can dividing a count by completeness fail when detection probability is zero?','The observations carry no count information for that bin.|Every missing source has been counted.|Zero detections always means zero population.', 'A detection count cannot identify a total if selection excludes every member.','What observation would distinguish different hidden totals?'),
   controls:[['True source count',['8','16','24']],['Detection probability',['0.25','0.5','1']]],trials,film,
   observe(a,b){const total=8*(a+1),p=[.25,.5,1][b],seen=total*p;
     return state(a,b,[['Expected detections',seen],['Expected missed',total-seen],['Expected count / probability',seen/p]],'Known equal detection probability inside a bin gives expected detections = true total × probability. The illustration shows that expectation, not a random catalog. A real corrected count has sampling uncertainty.','Find equal expected catalog counts from different underlying populations.',{total,p,seen});},
   paint:({total,p,seen},s)=>['Population '+total+'   •   completeness '+100*p+'%','Expected detections '+seen,many(total,j=>{const x=110+82*(j%8),y=136+87*Math.floor(j/8);return j<seen?star(x,y,13,Cyan):dot(x,y,13,'none',Gray,3);})+scan(115,365,570,s)],
   guide:guide('A bin has known completeness 0.5 and 12 observed detections. What count estimate is 12 divided by 0.5?',24,'sources','A half-complete bin is upweighted by two.','This is an estimate with potential sampling error.')
 },(i,rev)=>{const n=origin(i,rev,4),p=i%2?.5:.25;
   return specimen('A survey bin contains '+n+' detections. Use equal known detection probability '+p+' within this bin and no false detections.',
     number(rev?'Estimate how many sources were missed using the corrected total.':'What is the completeness-corrected total estimate?',n/p-(rev?n:0),'sources','Divide by the probability to estimate the full count. Subtract detections to estimate those missing.','Keep observed and estimated totals separate.'),
     claim(i,'Does the adjustment guarantee the exact population here?','No, actual detections can fluctuate.|Yes, known probability removes randomness.|Yes, a nonzero count guarantees it.',0,'The observed sample can fluctuate even with a known inclusion probability.','A correction addresses selection in expectation.'));
 });
 lessons(62,{
   title:'One flux, many sources',goal:'Identify the luminosity–distance degeneracy for an unresolved isotropic source.',
   prediction:opts(0,'A source is twice as far but has the same apparent flux. How luminous must it be?','Four times as luminous.|Twice as luminous.|Half as luminous.','Flux spreads over an area proportional to distance squared.','Hold the observed ratio fixed.'),
   reason:opts(1,'Which independent information helps separate luminosity and distance?','A geometric distance.|A second copy of the same exact flux.|The plotting color of the point.','At known distance, the flux scale determines luminosity in this ideal model.','Find a constraint on one unknown.'),
   controls:[['Luminosity units',['1','4','16']],['Distance units',['1','2','4']]],trials,film,
   observe(a,b){const L=4**a,d=mark(b),F=L/(d*d);
     return state(a,b,[['Relative luminosity',L],['Distance',d],['Relative flux',F]],'For isotropic nearby sources with no attenuation, flux = luminosity / (4πd²). The relative units absorb 4π so the displayed flux is L/d². The source icon is schematic.','Find three pairs with equal flux but different luminosities.',{L,d,F});},
   paint:({L,d,F},s)=>['Luminosity '+L+'   •   distance '+d,'Relative flux '+F,star(112,217,17+5*Math.sqrt(L))+many(4,k=>line(144,217,169+125*d,217+d*(k-1.5)*18,Gray,3))+rect(166+125*d,217-d*30,15,60*d,Cyan,7)+scan(170,354,125*d,s)],
   guide:guide('Use relative flux L/d² for L = 16 and d = 2. What flux results?',4,'relative flux units','Divide sixteen by the squared distance of four.','Square distance before dividing.')
 },(i,rev)=>{const n=origin(i,rev,4);
   return specimen('Use relative flux L/d². A source at distance 2 has luminosity '+4*n+'. A second source at distance 4 shows exactly the same flux.',
     number(rev?'What is the second luminosity?':'What is the common flux?',rev?16*n:n,rev?'luminosity units':'flux units','Divide the first luminosity by four to get the flux. Multiply by the square of the second distance for its luminosity.','The brighter intrinsic source may be farther away.'),
     claim(i,'If both emit isotropically and nothing absorbs the light, which source is intrinsically more luminous?','The second.|The first.|Neither, the luminosities tie.',0,'The farther source must supply more power for equal flux.','Separate observed flux and emitted power.'));
 });
 const residuals=[[1,3],[3,1],[2,2]];
 lessons(63,{
   title:'Residuals on equal terms',goal:'Compare two fixed predictions at known independent uncertainties using standardized residuals.',
   prediction:opts(1,'Equal absolute misses occur on two measurements. Which matters more in a squared standardized residual sum?','The one with smaller uncertainty.|The one with greater uncertainty.|Both contribute zero.','Dividing by the smaller standard deviation gives a larger standardized residual.','Compare a one-unit miss with two precision scales.'),
   reason:opts(2,'What can a lower χ² tell us for these two fixed predictions?','It gives the closer weighted fit on the supplied measurements.|It proves the underlying mechanism.|It eliminates all uncertainty.','At fixed known independent Gaussian errors, a lower sum means a higher likelihood for these fixed alternatives. Further models may also fit.','Restrict the claim to the given predictions and errors.'),
   controls:[['Candidate',ids],['Standard deviations',['1, 1','1, 2','2, 1']]],trials,film,
   observe(a,b){const [x,y]=residuals[a],sig=[[1,1],[1,2],[2,1]][b],terms=[(x/sig[0])**2,(y/sig[1])**2];
     return state(a,b,[['Measurements','10, 10'],['Fixed model',(10+x)+', '+(10-y)],['Squared contributions',terms.join(', ')],['χ²',sum(terms)]],'The fixed model is evaluated on the same two data with known independent Gaussian standard deviations. Divide each residual by its own uncertainty, square, then add. No free parameters are fitted here.','Change the precision pattern and compare the ranking of A and B.',{terms});},
   paint:({a,b,terms},s)=>['Model '+ids[a]+'    •    σ = '+['1, 1','1, 2','2, 1'][b],'χ² = '+sum(terms),bars(s,...terms,['First','Second'])],
   guide:guide('Residuals 2 and 3 have standard deviations 1 and 3. Find the sum of squared standardized residuals.',5,'dimensionless','The standardized residuals are two and one. Square and add.','Divide each residual by its own standard deviation.')
 },(i,rev)=>{const n=origin(i,rev,3,1),k=i%2;
   return specimen('A has residuals ('+n+', '+2*n+'). B has ('+2*n+', '+n+'). Known independent standard deviations are '+(k?'2 and 1':'1 and 2')+'. For χ² add squared residuals divided by their respective variances. Compare these fixed predictions.',
     number(rev?'What is the difference between the larger and smaller χ²?':'What is the smaller χ²?',n*n*(rev?2.25:2),'dimensionless','The better score is 2n² when n denotes the smaller absolute residual. The alternative gives 4.25n². Use each observation’s variance.','A standard deviation of two means variance four.'),
     claim(i,'Which fixed model has a closer weighted fit?','A.|B.|Tie.',k,'The smaller absolute miss on the more precise measurement determines this ranking.','Check which standard deviation is smaller.'));
 });
 const options=[[4,2],[16,4],[36,6]];
 lessons(64,{
   title:'Spend the next observation',goal:'Choose a follow-up observable that separates two source models matching the same flux.',
   prediction:opts(2,'Two models predict an identical flux. Where should a follow-up measurement focus?','An observable where the predictions differ by more than the measurement uncertainty.|Another identical exact flux measurement.|A model name.','A useful follow-up discriminates between predictions at achievable precision.','Compare expected differences with the available precision.'),
   reason:opts(1,'If two allowed measurement intervals overlap, what follows?','Some possible outcomes remain ambiguous.|The models are identical in every respect.|Every measurement will distinguish them.','A value in the overlap would be allowed by both models. Other values might still be informative.','Check the intersection.'),
   controls:[['Alternative distance in pc',['2','4','6']],['Parallax error bound in mas',['50','200','300','450']]],trials:[[0,0,'Precise'],[0,2,'Overlap'],[2,2,'Farther alternative']],film,
   observe(a,b){const [L,d]=options[a],margin=[50,200,300,450][b],p=1000/d,gap=1000-p;
     return state(a,b,[['Luminosities A and B','1, '+L],['Fluxes A and B','1, 1'],['Parallaxes in mas','1000, '+decimal(p,2)],['Separation in mas',decimal(gap,2)],['Allowed intervals',gap>2*margin?'Disjoint':'Overlap']],'Model A has distance 1 pc. Model B has a different distance and luminosity chosen for the same relative L/d². Predicted parallax = 1,000 / distance in mas. Treat ± error as a hard bound for each prediction. Touching counts as overlap.','Compare a repeated flux measurement and a parallax observation at several precisions.',{d,L,p,gap,margin});},
   paint:({d,p,gap,margin},s)=>{const X=u=>279+u*.305;
     return ['Alternative '+d+' pc   •   ±'+margin+' mas','Parallax ranges '+(gap>2*margin?'separate':'overlap'),[1000,p].map((v,k)=>{const y=150+k*131,c=k?Gold:Cyan;return tag(90,y+10,ids[k],c)+line(X(v-margin),y,X(v+margin),y,c,9)+diamond(X(v),y,16,White)+tag(X(v),y+53,decimal(v,1)+' mas',c);}).join('')+scan(132,360,606,s)];},
   guide:guide('Parallax predictions are 400 and 250 mas. Both allow ±50 mas. How large is the gap between the closest interval endpoints?',50,'mas','The first lower bound is 350 and the second upper bound is 300.','Remove both half-widths from the separation.')
 },(i,rev)=>{const n=origin(i,rev,6,1),h=2*n+(i%2?0:-1);
   return specimen('A and B have equal predicted flux. Their predicted parallaxes are '+(10*n)+' and '+(6*n)+' mas. Each observation can differ from its prediction by at most '+h+' mas. Treat the bounds as inclusive.',
     number(rev?'If the error bound on each were reduced by 1 mas, what would the new upper endpoint for B be?':'What is the absolute separation between the parallax predictions?',rev?6*n+h-1:4*n,'mas','Subtract centers for separation. The upper bound for B is its center plus the applicable positive allowance.','Check whether the bound has changed for this question.'),
     claim(i,'With the original precision, what can we conclude?','Parallax intervals are disjoint.|The intervals touch, so one outcome is ambiguous.|Repeating exact flux alone separates them.',i%2,'Compare the parallax separation with twice the original error bound. Equality leaves a common endpoint.','Which measurement has distinct predictions?'));
 });
})(typeof window==='undefined'?globalThis:window);
