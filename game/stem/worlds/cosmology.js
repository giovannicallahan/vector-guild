/* Cosmology • Illustrated comparisons of bounded cosmological models. Each mission is a deterministic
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
   const id='cosmosLab'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="630" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#322652"/><stop offset=".62" stop-color="#0d1531"/><stop offset="1" stop-color="#080b18"/></radialGradient>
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
   const id='U09-P04-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Cosmology',experiment,draw,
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

 const H0=70,c=300000;
 const dec=(question,v,u,why,hint,k=2)=>number(question,decimal(v,k),u,why,hint,.51/10**k);
 const Hubble=H=>c/H;
 function plane(s,spacing,origin=0){
   const x0=400-spacing*origin;
   return many(7,k=>many(3,j=>{
     const x=x0+spacing*(k-3),y=220+spacing*(j-1);
     if(x<40||x>760||y<91||y>355)return '';
     const observer=k===3+origin&&j===1;
     return star(x,y,observer?14:7,observer?Gold:Cyan)+
       (observer?dot(x,y,21+4*s.glide,'none',Gold):'');
   }))+scan(130,360,540,s);
 }
 function timeline(s,points,start=0,end=1){
   const X=x=>108+(x-start)*584/(end-start);
   return panel(57,99,686,235)+line(99,220,701,220,Gray,5)+
     points.map(([x,name],j)=>{const u=X(x),c=j%2?Gold:Cyan;
       return line(u,183,u,257,c,4)+diamond(u,220,14,c)+tag(Math.max(145,Math.min(655,u)),j%2?305:161,name,c);
     }).join('')+scan(117,363,566,s);
 }
 const lightPath=(s,from,to)=>curve(seq(36,k=>[from+(to-from)*k/35,220+17*Math.sin(k*.94)]),Cyan,4)+beacon(from+(to-from)*s.glide,220,Gold);
 const rgb=(x,y,z)=>'rgb('+[x,y,z].map(t=>Math.round(t)).join(',')+')';
 const twoSeries=(s,series,width=580)=>{const hi=Math.max(1,...series.flat()),lo=Math.min(0,...series.flat());
   return panel(62,90,676,267)+many(5,k=>line(110,120+k*51,690,120+k*51,'#425577',2,'6 8'))+series.map((v,j)=>{
     const pts=v.map((z,k)=>[110+width*k/(v.length-1),324-200*(z-lo)/(hi-lo)]);
     return curve(pts,j?Gold:Cyan,6)+pts.map(([x,y],k)=>k%Math.ceil(v.length/8)===0?(j?diamond(x,y,10,Gold):dot(x,y,8,Cyan,Deep,3)):'').join('');
   }).join('')+line(110+s.glide*width,105,110+s.glide*width,343,White,2);
 };
 const quick='All numbers describe a teaching model.';

 const speech={
 11:'A distant star sends light toward us.|The signal needs time to cross space.|Move our observer along the same line.|Which moment does the arriving light reveal?',
 12:'A nearby star carries a measured distance.|Its brightness helps calibrate a matching source.|Each rung depends on an earlier measurement.|How does an error travel up the ladder?',
 13:'A clock marks the changing cosmic age.|The light we collect left long ago.|Compare the emission age with the present.|How much cosmic time has elapsed?',
 14:'An ancient image arrives at our telescope.|The light crossed a changing universe.|The source may have evolved since then.|What does this image directly record?',
 21:'A pattern of spectral lines shifts together.|Each wavelength grows by a common factor.|A laboratory reference anchors the comparison.|Which ratio describes the cosmic redshift?',
 22:'A grid of distant galaxies expands.|Observers at different points compare their neighbors.|Every separation follows the same scale factor.|Where would a center have to be?',
 23:'Nearby galaxies drift with cosmic expansion.|Local motions add to the measured velocities.|A short baseline magnifies their influence.|Which trend survives across many galaxies?',
 24:'Measured galaxies scatter around a line.|A slope summarizes their expansion trend.|Change one local motion and fit again.|Which distance gives that motion more influence?',
 31:'Three paths form a triangle in space.|Each follows the straightest available route.|Their angles can reveal intrinsic curvature.|Which comparison works without looking from outside?',
 32:'A distant object has a measured brightness.|Its apparent angular size supplies another clue.|These observations use different distance definitions.|When do the two definitions diverge?',
 33:'Imagine following light since the earliest moments.|Expansion stretches the space along its path.|A second scale comes from expansion today.|Must both boundaries coincide on our map?',
 34:'A calibrated candle reveals its received flux.|A standard ruler spans a measured angle.|Compare the distances each method supplies.|Can both describe the same distant source?',
 41:'A thermal glow fills the early universe.|Expansion stretches the wavelengths of that glow.|Its spectrum preserves a changing temperature.|What was the background like earlier?',
 42:'The early universe held protons and neutrons.|Some became part of helium nuclei.|Keep track of particles and their mass.|Why can those two fractions look different?',
 43:'Free electrons once scattered light frequently.|Neutral atoms formed as the universe cooled.|Many photons then traveled without further scattering.|Which era does this ancient light reveal?',
 44:'Different relics preserve different chapters of history.|Light nuclei formed before neutral atoms.|Later structures grew from small fluctuations.|Which evidence belongs to each epoch?',
 51:'Matter is spread unevenly across our map.|A density contrast compares each region fairly.|The reference density changes with cosmic time.|Which region lies furthest above average?',
 52:'A small excess attracts more matter.|The background universe keeps expanding around it.|Compare growth against the changing average.|How does the contrast evolve in our model?',
 53:'Dense knots mark a cosmic landscape.|Fainter filaments can connect distant regions.|Change which densities enter the map.|Do the same connections remain visible?',
 54:'Two histories begin with identical fluctuations.|Their growth laws predict different late patterns.|A separate observation checks those predictions.|Which model better follows the evidence?',
 61:'Two universes share an expansion rate today.|Their earlier expansion histories can still differ.|Follow both distance curves against redshift.|Where do their predictions start to separate?',
 62:'A sky map hides tiny temperature differences.|We subtract a common background first.|Colors stretch the small variations into view.|How large are those changes in reality?',
 63:'A standard candle has a calibrated luminosity.|Our telescope measures its received energy flux.|Calibration uncertainty shifts the inferred distance scale.|Which changes could mimic a dimmer candle?',
 64:'Two expansion models match one candle survey.|Their calibrations compensate for different expansion rates.|Add a ruler with an independent length.|Which hidden difference becomes observable?'
 };

 lessons(11,{
   title:'The light still in flight',goal:'Connect the light-year as a length with a travel time in an ideal local stationary frame.',
   prediction:opts(1,'What is a light-year?','A distance light travels in one year.|A unit of time alone.|A measure of stellar age.','It defines a length using the speed of light and one year.','Separate the clock reading from the path length.'),
   reason:opts(0,'Why does an image reveal an earlier state of a distant object?','The signal has a finite travel time.|The object must have stopped evolving.|The exposure makes all sources younger.','Information carried by light reaches the observer after emission.','Which event happens first?'),
   controls:[['Distance in light-years',['2','4','8']],['Arrival year on model clock',['10','15','20']]],trials,film,
   observe(a,b){const d=2*mark(a),now=10+5*b;
     return state(a,b,[['Travel time',d+' years'],['Emission year',now-d],['Arrival year',now]],'Use a stationary local model without significant expansion or motion. A light-year of path takes one year. This shortcut does not give the current distance to a high-redshift galaxy.','Keep the arrival year fixed and move the source farther away.',{d,now});},
   paint:({d,now},s)=>['Path '+d+' light-years   •   arrival '+now,'Signal emitted in year '+(now-d),star(95,220,31)+lightPath(s,134,132+65*d)+chip(202+65*d,220,130,'Here',Gold)+scan(131,331,523,s)],
   guide:guide('A stationary source is 6 light-years away. Light arrives in year 20. Which year did it leave?',14,'year','Subtract six years of travel.','Use the same local clock convention.')
 },(i,rev)=>{const n=origin(i,rev,7,1);
   return specimen('In a static local model, light from a source '+n+' light-years away arrives in model year 500.'+(rev?' A second signal left at the same moment from twice as far.':''),
     number(rev?'When does the second signal arrive?':'When was the received light emitted?',rev?500+n:500-n,'year','Find the emission year by subtracting the travel time. Each extra light-year adds a year here.','Arrival times need not match for simultaneous emission.'),
     claim(i,'Does this measure the source’s state at the instant of reception?','No, it samples an earlier state.|Yes, receipt and emission coincide.|Yes, exposure time cancels the delay.',0,'The photons preserve information from emission.','Compare the two events on the same clock.'));
 });
 lessons(12,{
   title:'Calibrating a second rung',goal:'Transfer a local distance calibration to a matched source using a flux ratio.',
   prediction:opts(2,'Two nearby objects have equal luminosity. The second is four times fainter in measured flux. How far is it relative to the first?','Twice as far.|Four times as far.|Half as far.','Flux falls with distance squared for a fixed isotropic luminosity.','Use the square root of the inverse flux ratio.'),
   reason:opts(1,'What makes the first object a calibration anchor here?','An independent distance estimate.|An assumption that both distances match.|Its catalog number.', 'A known distance and measured flux establish a common luminosity scale for matched candles.','What is known before comparing fluxes?'),
   controls:[['Anchor distance in pc',['10','20','40']],['Anchor / target flux',['1','4','9']]],trials,film,
   observe(a,b){const d=10*mark(a),ratio=(1+b)**2,target=d*(1+b);
     return state(a,b,[['Flux ratio',ratio],['Distance multiplier',1+b],['Target distance',target+' pc']],'Assume isotropic sources of identical bolometric luminosity, no attenuation and negligible redshift. Target distance equals anchor distance times the square root of anchor flux divided by target flux.','Change the anchor scale while keeping the observed flux ratio fixed.',{d,ratio,target});},
   paint:({d,ratio,target},s)=>plan('Equal luminosity   •   flux ratio '+ratio,['Anchor','Factor','Target'],[d+' pc','× '+Math.sqrt(ratio),target+' pc'],s,'One calibration shared across the ladder'),
   guide:guide('An anchor is 12 pc away. A matched target supplies one ninth of its flux. How far is the target?',36,'pc','The square root of nine is three. Scale the anchor by three.','Use a distance ratio before multiplying.')
 },(i,rev)=>{const n=origin(i,rev,10),r=2+i%3;
   return specimen('An anchor lies at '+n+' pc. For equal luminosity without attenuation the anchor flux is '+r*r+' times the target flux. The inferred distance multiplier is the square root of this ratio.',
     number(rev?'If the anchor is recalibrated 10% upward, what is the revised target distance?':'What target distance follows?',decimal(n*r*(rev?1.1:1)),'pc','Multiply the anchor by the square-root factor. The percentage calibration change propagates unchanged.','Keep the relative flux measurement fixed.'),
     claim(i,'Could the same fractional calibration error affect many targets together?','Yes, they share the anchor.|No, calibration errors average away automatically.|No, flux ratios eliminate the anchor.',0,'The common calibration sets the scale for all such targets.','Identify which measurement is shared.'));
 });
 lessons(13,{
   title:'Time since emission',goal:'Distinguish the age at emission from the duration between emission and observation.',
   prediction:opts(0,'What does lookback time measure?','Elapsed cosmic time since emission.|The age of the emitting star itself.|The galaxy’s present distance in parsecs.','Subtract the cosmic age at emission from the cosmic age at reception.','Name the two endpoints on the time axis.'),
   reason:opts(2,'Why can a larger lookback time correspond to a smaller cosmic age at emission?','Both intervals partition the same age at reception.|Early photons travel faster.|The emission event occurs after reception.','At fixed reception age, earlier emission allows more elapsed time.','Add the two intervals.'),
   controls:[['Cosmic age at emission in Gyr',['1','3','5']],['Age at reception in Gyr',['8','10','12']]],trials,film,
   observe(a,b){const from=1+2*a,to=8+2*b;
     return state(a,b,[['Emission age',from+' Gyr'],['Reception age',to+' Gyr'],['Lookback time',(to-from)+' Gyr']],'One Gyr is one billion years. These teaching clocks use cosmic time for observers moving with the expansion. An object can be much younger than the universe at emission.','Keep reception fixed and compare two emission ages.',{from,to});},
   paint:({from,to},s)=>['Cosmic time in billions of years','Lookback '+(to-from)+' Gyr',timeline(s,[[from,'Emit '+from],[to,'See '+to]],0,12)],
   guide:guide('Cosmic age is 13 Gyr at reception and 3 Gyr at emission. What is the lookback time?',10,'Gyr','The two times differ by ten billion years.','Subtract the earlier time.')
 },(i,rev)=>{const n=origin(i,rev,800,7);
   return specimen('An image is received at cosmic age 13,800 million years. '+(rev?'Its lookback time is '+(13800-n)+' million years.':'The source emitted these photons at cosmic age '+n+' million years.'),
     number(rev?'Find cosmic age at emission.':'Find the lookback time.',rev?n:13800-n,'million years','The age at emission plus lookback time equals the reception age.','Keep all time units consistent.'),
     claim(i,'Can a star have an age greater than the cosmic age at its emission in this model?','No, it formed after the cosmic clock began.|Yes, every distant star predates that clock.|Its brightness alone guarantees this.',0,'An object’s own age starts at formation.','Compare formation with the start of the model.'));
 });
 lessons(14,{
   title:'The ancient image',goal:'Reconstruct the age of a fictional source at emission and state what the received image can establish.',
   prediction:opts(1,'An image has a long lookback time. What does it directly show?','The source as it emitted the detected light.|The source exactly as it is now.|Every stage since emission.','The observation records a past stage. Later development requires additional evidence or assumptions.','When did these particular photons leave?'),
   reason:opts(2,'Why can cosmic age at emission exceed the age of the observed system?','The system formed after cosmic time began.|Lookback time must equal its age.|Every source formed at the same instant.','System age is measured from its own formation.','Identify the correct starting event.'),
   controls:[['Formation age in Gyr',['1','2','3']],['Lookback from age 14 Gyr',['4','7','10']]],trials,film,
   observe(a,b){const born=1+a,look=4+3*b,emit=14-look;
     return state(a,b,[['Formation age',born+' Gyr'],['Emission age',emit+' Gyr'],['System age in image',(emit-born)+' Gyr'],['Subsequent history','Unobserved in this image']],'The teaching universe is 14 Gyr old at reception. Subtract lookback to find emission age, then subtract formation age. The timeline uses cosmic time.','Hold formation fixed and compare how old the system looks.',{born,look,emit});},
   paint:({born,emit},s)=>['Source age in image '+(emit-born)+' Gyr','Cosmic ages in Gyr',timeline(s,[[born,'Form '+born],[emit,'Emit '+emit],[14,'See 14']],0,14)],
   guide:guide('Formation occurred at cosmic age 1 Gyr and emission at 4 Gyr. What age does the system have in the image?',3,'Gyr','Three billion years elapsed between formation and emission.','Use formation as the starting time.')
 },(i,rev)=>{const n=origin(i,rev,500,5),emit=2*n+300;
   return specimen('In a synthetic history a system forms at cosmic age '+n+' Myr. Its image reaches an observer at 14,000 Myr after a lookback of '+(14000-emit)+' Myr. Myr means million years.',
     number(rev?'A second image records light emitted 100 Myr later. How old was the system at that later emission?':'How old is the system in the first image?',emit-n+(rev?100:0),'Myr','Recover emission age from reception and lookback, then remove the time before formation. Include an additional delay only when requested.','There are three distinct cosmic ages.'),
     claim(i,'Can the first image alone establish what happened after emission?','No, later evolution is outside that record.|Yes, lookback reveals all subsequent events.|Yes, the system must remain unchanged.',0,'The image records a restricted time slice.','Look at which photons actually arrived.'));
 });

 lessons(21,{
   title:'One stretching pattern',goal:'Measure cosmological redshift using a ratio of measured and rest wavelengths.',
   prediction:opts(2,'A spectral feature is observed at twice its rest wavelength. What is its redshift z?','One.|Two.|One half.','The wavelength ratio is 1 + z. Subtract one to obtain z.','Compare the change with the original wavelength.'),
   reason:opts(2,'Why should several identified lines share a common redshift in this ideal spectrum?','Expansion multiplies wavelengths by the same factor.|It adds the same number of nanometres.|The rest lines all have the same wavelength.','The ratio is common while the absolute changes vary with wavelength.','Check ratios across two lines.'),
   controls:[['Rest wavelength in nm',['400','500','600']],['Wavelength ratio',['1.5','2','3']]],trials,film,
   observe(a,b){const rest=400+100*a,m=[1.5,2,3][b];
     return state(a,b,[['Rest line',rest+' nm'],['Observed line',rest*m+' nm'],['Redshift',m-1]],'Redshift z equals observed wavelength divided by rest wavelength minus one. Assume cosmological stretching only. The wavelength axis extends beyond the visible band.','Change the line while keeping the stretching ratio fixed.',{rest,m});},
   paint:({rest,m},s)=>['Rest '+rest+' nm    •    observed '+rest*m+' nm','Redshift z = '+(m-1),[rest,rest*m].map((v,k)=>{
     const y=140+k*149;return curve(seq(121,i=>[106+4.9*i,y+30*Math.cos(i*16*Math.PI*400/(120*v))]),k?Gold:Cyan,5);
   }).join('')+scan(116,351,566,s,Violet)],
   guide:guide('A spectral line moves from 400 nm to 600 nm. What redshift does that imply?',.5,'dimensionless','The fractional change is 200 divided by 400.','Subtract one from the wavelength ratio.')
 },(i,rev)=>{const n=origin(i,rev,20,1);
   return specimen('An emission line is observed at '+(500+n*5)+' nm. Its rest wavelength is 500 nm. All shift is cosmological.',
     number(rev?'At the same redshift, where does a 600 nm rest line appear?':'What is z?',rev?600+6*n:n/100,rev?'nm':'dimensionless','The observed to rest ratio applies to every line. Subtract one for z.','Compare the measured wavelength with the original.'),
     claim(i,'What happens to the wavelength interval between two lines in this observation?','It grows by the same factor.|It stays fixed.|It shrinks to zero.',0,'Both endpoints are multiplied by one positive factor larger than one.','Subtract the transformed endpoints.'));
 });
 lessons(22,{
   title:'Every observer sees expansion',goal:'Use a common scale factor to compare comoving separations without assuming a central galaxy.',
   prediction:opts(1,'On a uniformly expanding grid, which observer needs to be the physical center?','None, each sees the same scaling of separations.|Only the observer drawn in the middle.|The most distant observer.','A homogeneous expansion law acts on differences between positions and requires no privileged center within space.','Move the reference point and repeat the comparison.'),
   reason:opts(1,'Why can gravitationally bound systems behave differently from the large-scale grid?','Local dynamics can keep them bound.|Everything expands identically at every scale.|Bound systems have no distance.','The model follows ideal comoving tracers. Actual local dynamics need not follow cosmic expansion.','Look at the assumed motion of the markers.'),
   controls:[['Observer index',['0','1','2']],['Scale factor a',['0.5','0.75','1']]],trials,film,
   observe(a,b){const scale=.5+.25*b;
     return state(a,b,[['Reference marker',a],['Nearest comoving gap','4 Mpc'],['Physical gap',4*scale+' Mpc'],['Gap across two cells',8*scale+' Mpc']],'Comoving markers have fixed grid coordinates. Physical separation at a given cosmic time equals scale factor times comoving separation. The yellow observer is drawn centrally by a coordinate choice. The grid edges show a finite viewport.','Switch observers, then vary scale while following a neighboring pair.',{scale});},
   paint:({a,scale},s)=>['Observer '+a+'    •    scale '+scale,'Neighbor gap '+4*scale+' Mpc',plane(s,110*scale,a)],
   guide:guide('A comoving separation of 12 Mpc is viewed at a = 0.5. What is the physical separation then?',6,'Mpc','Multiply the comoving distance by the scale factor.','Apply the scale once.')
 },(i,rev)=>{const n=origin(i,rev,4);
   return specimen('Two comoving markers keep coordinate separation '+4*n+' Mpc. Use physical separation = a × comoving separation.',
     number(rev?'How much does their physical separation grow from a = 0.25 to a = 1?':'What is their physical separation at a = 0.5?',n*(rev?3:2),'Mpc','Compute each requested physical separation using the same coordinate gap. A change uses the difference in scale factors.','The coordinate separation stays fixed.'),
     claim(i,'Would relabeling another comoving marker as origin alter this pair’s separation?','No, differences are unchanged.|Yes, only a central marker can expand.|Yes, the pair becomes stationary in physical units.',0,'A coordinate translation moves both labels equally.','Track the same two markers.'));
 });
 lessons(23,{
   title:'Local motion on the trend',goal:'Separate low-redshift Hubble flow from line-of-sight peculiar velocity.',
   prediction:opts(0,'At fixed expansion rate, doubling distance does what to the ideal local Hubble-flow speed?','Doubles it.|Halves it.|Leaves it unchanged.','The local approximation v = H₀d is proportional to distance.','Keep H₀ fixed.'),
   reason:opts(1,'Why can two galaxies at similar distances have different observed radial velocities?','Local motions can add to or oppose the trend.|Every galaxy sets a different universal expansion rate.|Their distances have no influence.','Peculiar velocities are motions relative to the ideal expansion flow.','Consider a galaxy moving within a group.'),
   controls:[['Distance in Mpc',['10','20','40']],['Peculiar speed in km/s',['−200','0','200']]],trials,film,
   observe(a,b){const d=10*mark(a),u=200*(b-1),v=70*d+u;
     return state(a,b,[['Ideal flow',70*d+' km/s'],['Observed velocity',v+' km/s'],['Single-point v / d',v/d+' km/s/Mpc']],'For these nearby galaxies use v = 70d + u in km/s. Distance d is in Mpc and u is signed peculiar velocity. A one-point ratio can miss the input slope.','Use the same local motion at two distances. Which inferred slope changes more?',{d,u,v});},
   paint:({d,u,v},s)=>['Distance '+d+' Mpc    •    local '+signed(u)+' km/s','Observed '+v+' km/s    •    slope '+v/d,twoSeries(s,[[0,70*d],[0,v]])],
   guide:guide('At 20 Mpc use H₀ = 70 km/s/Mpc and a peculiar velocity of −100 km/s. What total velocity follows?',1300,'km/s','The expansion contributes 1,400 and the local motion subtracts 100.','Keep the peculiar term signed.')
 },(i,rev)=>{const n=origin(i,rev,12,1),d=10+i%10,v=70*d+(i%2?-n:n);
   return specimen('A nearby galaxy is '+d+' Mpc away. Adopt H₀ = 70 km/s/Mpc. Its observed radial velocity is '+v+' km/s.',
     number(rev?'Find the magnitude of the bias in the one-point slope v / d. Round to two decimals.':'What is the magnitude of the peculiar velocity?',rev?decimal(n/d,2):n,rev?'km/s/Mpc':'km/s','Compare the measured velocity against 70d. Divide the discrepancy by distance to express its effect on the slope.','A negative residual still has a positive magnitude.',rev?.0051:1e-6),
     claim(i,'Where does the observation lie relative to the pure expansion line?','Above.|Below.|On it.',i%2,'Use the signed difference between measurement and prediction.','Compare the two velocities.'));
 });
 lessons(24,{
   title:'Fit the nearby flow',goal:'Fit a zero-intercept velocity–distance law and explain the influence of local scatter.',
   prediction:opts(2,'For an unweighted least-squares fit through the origin, where does a fixed velocity offset affect the slope more?','At greater distance.|At zero distance.|Equally at every distance.','Its numerator contribution is distance times the offset, with the same denominator for a fixed sample.','Look at the leverage of the distance coordinate.'),
   reason:opts(0,'What assumption supports fitting a line through the origin here?','The ideal local expansion component vanishes at zero distance.|Every measured velocity must be positive.|No individual galaxy can have local motion.','The model assumes a proportional trend, with individual peculiar motions treated as residuals.','Separate the fitted relation from an individual observation.'),
   controls:[['Perturbed distance in Mpc',['10','20','30']],['Offset in km/s',['−140','0','140']]],trials:[[0,2,'Near point'],[2,2,'Far point'],[2,0,'Opposite sign']],film,
   observe(a,b){const d=[10,20,30],u=(b-1)*140,v=d.map((x,k)=>70*x+(k===a?u:0)),slope=sum(d.map((x,k)=>x*v[k]))/sum(d.map(x=>x*x));
     return state(a,b,[['Distances in Mpc',d.join(', ')],['Velocities in km/s',v.join(', ')],['Fitted H₀',slope+' km/s/Mpc'],['Change from 70',signed(slope-70)]],'Assume exact distances and equal velocity weights. Fit through zero with H = Σ(dv) / Σ(d²). One synthetic peculiar velocity is added to the 70 km/s/Mpc trend.','Swap the same offset between near and far galaxies.',{d,u,v,slope});},
   paint:({a,d,u,v,slope},s)=>['Offset '+signed(u)+' km/s at '+d[a]+' Mpc','Fitted slope '+slope+' km/s/Mpc',panel(68,85,662,275)+line(110,331,677,331+(-.101*30*slope),Cyan,5)+v.map((x,k)=>diamond(110+189*(k+1),331-.101*x,12,k===a?Gold:White)).join('')+scan(107,348,573,s)],
   guide:guide('Two distances are 1 and 2 Mpc. Velocities are 60 and 150 km/s. Find Σ(dv) / Σ(d²).',72,'km/s/Mpc','Divide 360 by 5.','Weight each velocity by its distance.')
 },(i,rev)=>{const n=origin(i,rev,12,1),H=60+i%7,k=i%2,v1=10*H+(k?-n:n),v2=20*H;
   return specimen('At distances 10 and 20 Mpc the velocities are '+v1+' and '+v2+' km/s. Their underlying flow was '+H+' km/s/Mpc. Only the near point has a peculiar velocity. Fit H = Σ(dv) / Σ(d²).',
     number(rev?'If that same signed offset moved to the farther point, what would the fitted slope become?':'What is the current best-fit slope through zero?',decimal(H+(k?-1:1)*n/(rev?25:50)),'km/s/Mpc','The denominator is 500. The numerator shift is the affected distance times the peculiar velocity. Remove it from the near point if moving it.','Recover the offset from the known flow.'),
     claim(i,'Where is the current fitted slope relative to the input flow?','Higher.|Lower.|Identical.',k,'The velocity offset at a positive distance shifts the fitted slope in the same direction.','Compare the near observation with its baseline.'));
 });

 lessons(31,{
   title:'A triangle without an outside',goal:'Use an intrinsic geodesic angle sum to distinguish constant-curvature surfaces.',
   prediction:opts(0,'In a standard geodesic triangle on a positively curved sphere, how does the angle sum compare with 180°?','It exceeds 180°.|It falls below 180°.|It always equals 180°.', 'For a simple convex spherical triangle, positive curvature gives angular excess. The sides follow great circles.','Imagine two meridians meeting the equator.'),
   reason:opts(1,'Why specify geodesic sides?','Otherwise arbitrary bends can change the angles even on a plane.|All geodesics are Euclidean line segments.|A sphere has no geodesics.','Geodesics are locally straight in the underlying geometry. A coordinate drawing can look curved.','Distinguish the surface from a drawing.'),
   controls:[['Surface',['Sphere','Plane','Hyperbolic']],['Relative area',['1','2','3']]],trials,film,
   observe(a,b){const excess=(1-a)*15*(1+b),total=180+excess;
     return state(a,b,[['Area in model units',b+1],['Angle sum',total+'°'],['Excess',signed(excess)+'°']],'For constant curvature, angular excess in radians is curvature times triangle area. The curved toy surfaces give ±15° per area unit. The meter shows the measured sum. This analogy alone cannot determine the universe’s topology.','Vary area first, then compare signs for the three geometries.',{total,excess});},
   paint:({a,b,total},s)=>{const t=radians(total);return [['Sphere','Plane','Hyperbolic'][a]+'    •    area '+(b+1),'Angle sum '+total+'°    •    diamond at 180°',
     curve(seq(91,k=>[400+109*Math.cos(t*k/90),224-109*Math.sin(t*k/90)]),Cyan,13)+line(400,224,509,224,Gray,3)+
     arrow(400,224,400+109*Math.cos(t),224-109*Math.sin(t),Gold,5)+diamond(291,224,10,White)+scan(130,358,540,s)];},
   guide:guide('A geodesic triangle has angles 90°, 90° and 30°. What is its angular excess over 180°?',30,'degrees','Subtract the plane total from the angle sum.','Add all three first.')
 },(i,rev)=>{const n=origin(i,rev,5,1)/10,k=i%2,theta=60+(k?-n:n);
   return specimen('A small geodesic triangle on a constant-curvature surface has angles 60°, 60° and '+decimal(theta)+'°. The magnitude of the excess or deficit scales with area.',
     number(rev?'For double the area at this curvature, how far from 180° would the sum lie?':'By how many degrees does the sum differ from 180°?',decimal((rev?2:1)*n),'degrees','Add the measured angles, subtract 180° and take the magnitude. Scale that gap with area.','Track the sign separately.'),
     claim(i,'Which curvature sign fits the original sum?','Positive.|Negative.|Zero.',k,'An excess indicates positive curvature and a deficit indicates negative curvature.','Compare the sum with a planar triangle.'));
 });
 const redshifts=[.5,1,2];
 lessons(32,{
   title:'Which distance?',goal:'Relate transverse comoving, angular diameter and luminosity distances under standard photon propagation.',
   prediction:opts(1,'Which distance converts a small observed angle into the object’s physical transverse size at emission?','Angular diameter distance.|Luminosity distance.|Lookback time.','By definition, size = angle in radians × angular diameter distance.','Identify whether the measurement uses a ruler or a candle.'),
   reason:opts(0,'Why can luminosity distance differ from angular diameter distance?','Flux includes redshift and photon arrival-rate effects.|They must have different length units.|Only one can apply to a galaxy.','The definitions encode different observables. With ordinary propagation their ratio is (1 + z)².','Consider how redshift affects energy and arrival intervals.'),
   controls:[['Transverse comoving in Mpc',['600','1200','2400']],['Redshift',['0.5','1','2']]],trials,film,
   observe(a,b){const M=600*mark(a),z=redshifts[b],A=M/(1+z),L=M*(1+z);
     return state(a,b,[['Angular diameter distance',A+' Mpc'],['Luminosity distance',L+' Mpc'],['Flux distance / ruler distance',L/A]],'Use Dₐ = Dₘ/(1 + z) and Dₗ = Dₘ(1 + z). Assume standard metric propagation and photon conservation. These pairs illustrate definitions across possible models.','At fixed transverse comoving distance, vary redshift and compare the ratio.',{M,z,A,L});},
   paint:({M,z,A,L},s)=>['Comoving '+M+' Mpc   •   z = '+z,'Distances in megaparsecs',bars(s,A,L,['Angular','Flux'])],
   guide:guide('At z = 1, transverse comoving distance is 800 Mpc. What is the angular diameter distance?',400,'Mpc','Divide by one plus the redshift.','Use the physical ruler definition.')
 },(i,rev)=>{const n=origin(i,rev,100,3),f=i%2?3:2;
   return specimen('At redshift '+(f-1)+' the angular diameter distance is '+n+' Mpc. Transverse comoving distance is (1 + z) times that, and luminosity distance is another factor (1 + z) larger.',
     number(rev?'What is the luminosity distance?':'What is the transverse comoving distance?',rev?n*f*f:n*f,'Mpc','Apply one factor from angular diameter to transverse comoving distance, then a second for luminosity distance.','Count the distance conversions.'),
     claim(i,'Which distance should enter the bolometric flux law?','Luminosity distance.|Angular diameter distance.|Light-travel time.',0,'Luminosity distance is defined so bolometric flux equals luminosity divided by four pi times that distance squared.','The observable is flux.'));
 });
 lessons(33,{
   title:'Two cosmic boundaries',goal:'Separate the current Hubble radius from the particle horizon in a specified matter-only example.',
   prediction:opts(0,'Must the present surface where recession equals c also be the particle horizon?','No, the particle horizon depends on the expansion history.|Yes, they are identical by definition.|Yes, every recession speed is below c.','The Hubble radius uses the current expansion rate. The particle horizon depends on how far light could travel through the evolving geometry.','Instantaneous scale and accumulated travel are different measurements.'),
   reason:opts(1,'Does a recession rate above c across a large proper distance mean a local observer measures a photon outrunning light?','No, local light speed remains c.|Yes, local photons accelerate.|Yes, every distant galaxy passes the observer locally.','Large-scale proper-distance rates are defined across space. A local light measurement remains c.','Distinguish local speed from the rate of change of a cosmological distance.'),
   controls:[['Hubble time in Gyr',['9','12','15']],['Present radius in Hubble units',['0.5','1.5','2.5']]],trials,film,
   observe(a,b){const T=9+3*a,r=T*(.5+b);
     return state(a,b,[['Cosmic age',2*T/3+' Gyr'],['Hubble radius',T+' Gly'],['Particle horizon',2*T+' Gly'],['Test radius',r+' Gly'],['Inside particle horizon?',b===2?'No':'Yes']],'In this flat matter-only model a(t) grows as t^(2/3). The age is 2/3 of the Hubble time. Integrating c dt/a gives a present particle horizon of twice the Hubble radius. Gly means billion light-years. The rings show these present scales.','Find a point beyond the Hubble radius but within the particle horizon.',{T,r});},
   paint:({T,r,b},s)=>['Hubble radius '+T+' Gly   •   horizon '+2*T+' Gly','Test radius '+r+' Gly',dot(400,220,107,'#182e51',Cyan,4)+dot(400,220,53.5,'#193f50',Gold,4)+star(400,220,9)+track(411,220,400+53.5*(.5+b),220,s,White)+diamond(400+53.5*(.5+b),220,11,White)+scan(136,361,528,s)],
   guide:guide('In this matter-only example, the particle horizon is twice the Hubble radius. If the latter is 14 Gly, find the horizon.',28,'Gly','Multiply the Hubble radius by two.','Use the supplied model relation.')
 },(i,rev)=>{const n=origin(i,rev,70,1)/10,k=i%2;
   return specimen('In a flat matter-only history, the present Hubble radius is '+n+' Gly. Its particle horizon is twice that. A test point is '+decimal(n*(k?2.5:1.5))+' Gly away today.',
     number(rev?'How far is the point from the particle horizon in absolute distance?':'What is the particle horizon radius?',decimal(n*(rev?.5:2)),'Gly','Double the Hubble scale to obtain the horizon, then take an absolute difference for the gap.','Express both present distances in Gly.'),
     claim(i,'Where is the point in this model?','Between Hubble radius and particle horizon.|Beyond the particle horizon.|Within the Hubble radius.',k,'Compare its present radius with both boundaries.','The Hubble radius here is the smaller one.'));
 });
 lessons(34,{
   title:'A ruler and a candle',goal:'Recover the physical length of a standard ruler from a flux distance, redshift and observed angle.',
   prediction:opts(2,'A luminosity distance is known from a calibrated candle. What else links it to angular diameter distance in a transparent universe?','The redshift.|The detector pixel count alone.|The calendar month.', 'Distance duality gives Dₗ = (1 + z)² Dₐ for standard photon propagation.','Which factor relates energy and arrival-rate changes?'),
   reason:opts(1,'A source size is inferred using an angle. Which size belongs in size = angle × Dₐ?','Physical transverse size at emission.|Present radial distance to the observer.|A lifetime.', 'The angular diameter relation uses a proper length at emission.','Identify the direction across the source.'),
   controls:[['Redshift',['0.5','1','2']],['Angle in milliradians',['1','2','3']]],trials,film,
   observe(a,b){const z=redshifts[a],D=3600/(1+z)**2,angle=b+1,length=D*angle;
     return state(a,b,[['Luminosity distance','3600 Mpc'],['Angular diameter distance',D+' Mpc'],['Physical size',length+' kpc']],'For a transparent metric model divide luminosity distance by (1 + z)². Small angle in milliradians times angular diameter distance in Mpc gives size in kpc.','Hold the angle fixed. How does the inferred size change across possible redshifts?',{z,D,angle,length});},
   paint:({z,D,angle,length},s)=>plan('z = '+z+'    •    '+angle+' mrad',['Flux Mpc','Ruler Mpc','Size kpc'],[3600,D,length],s,'Match the ruler to its distance'),
   guide:guide('A 2 mrad ruler has angular diameter distance 300 Mpc. How large is it in kpc?',600,'kpc','The two factors of one thousand cancel in the stated units.','Multiply the two displayed values.')
 },(i,rev)=>{const n=origin(i,rev,120,2),k=2+i%2,theta=1+i%3;
   return specimen('An object at z = '+(k-1)+' has a candle distance of '+n*k*k+' Mpc. Divide by (1 + z)² for its angular diameter distance. A ruler there spans '+theta+' mrad. Use size in kpc = angle in mrad × angular diameter distance in Mpc.',
     number(rev?'By how much would direct use of candle distance overestimate physical size?':'What is the physical ruler size?',n*theta*(rev?k*k-1:1),'kpc','First calculate the ruler distance. An overestimate is the incorrect larger result minus the corrected size.','Convert the candle distance before using the angle.'),
     claim(i,'Do different numerical candle and ruler distances imply conflicting measurements?','No, the definitions differ.|Yes, every distance must agree.|Yes, redshift has no role.',0,'The given model predicts a conversion between the two definitions.','Check which observable each distance describes.'));
 });
 lessons(41,{
   title:'The cooling background',goal:'Connect wavelength stretching to the thermal history of an ideal freely expanding blackbody field.',
   prediction:opts(0,'As the scale factor grows, what happens to the temperature of free thermal background radiation?','It falls.|It always rises.|It must remain unchanged.','Free expansion stretches photon wavelengths. A thermal spectrum keeps its shape with temperature proportional to 1/a.','Compare photon energy at a longer wavelength.'),
   reason:opts(0,'Why can this relation describe the background without fixing a star’s surface temperature?','Stars have their own local energy balance.|Stars cannot emit thermal radiation.|All matter has exactly the background temperature.', 'Freely propagating radiation and a local source need different physical models.','Check which radiation is being followed.'),
   controls:[['Earlier redshift',['1','4','9']],['Present reference in K',['2.725','3','4']]],trials,film,
   observe(a,b){const z=[1,4,9][a],T=[2.725,3,4][b],earlier=decimal((1+z)*T);
     return state(a,b,[['Scale at emission',1/(1+z)],['Earlier temperature',earlier+' K'],['Today',T+' K']],'Set a today to one. The thermal radiation temperature is T₀/a = T₀(1 + z). A present value of 2.725 K approximates the observed microwave background. The other reference settings are hypothetical.','Keep the reference fixed and compare the earlier temperatures.',{z,T,earlier});},
   paint:({z,T,earlier},s)=>['Redshift '+z+'    •    reference '+T+' K','Thermal radiation in kelvin',bars(s,earlier,T,['Earlier','Today'])],
   guide:guide('In a toy universe with present background 3 K, what was its temperature at z = 4?',15,'K','Multiply three by one plus four.','Use the temperature scaling law.')
 },(i,rev)=>{const n=origin(i,rev,5,1);
   return specimen('Assume a model background temperature of 3 K today. At redshift '+n+' use T = 3(1 + z) K.',
     number(rev?'How much warmer was it than a later epoch at redshift 2?':'What was the earlier temperature?',3*(n+(rev?-2:1)),'K','Evaluate the temperature at each requested redshift. A temperature difference subtracts the later value.','The later temperature is also found from the same law.'),
     claim(i,'As this radiation cools with expansion, what happens to characteristic wavelengths?','They stretch.|They shrink.|They become stationary in all coordinates.',0,'Wavelengths redshift with the growing scale factor.','Consider the thermal wavelength peak.'));
 });
 lessons(42,{
   title:'Counting light nuclei',goal:'Distinguish a fraction by number of nuclei from a baryonic mass fraction in a simplified primordial inventory.',
   prediction:opts(1,'A helium-four nucleus contains how many nucleons?','Four.|Two.|One.','Two protons and two neutrons contribute four nucleons to one nucleus.','Count both kinds of nucleon.'),
   reason:opts(1,'Why can helium’s mass share exceed its share by count of nuclei?','A helium-four nucleus is heavier than a hydrogen nucleus.|All nuclei have equal mass.|Number and mass shares are always identical.', 'One helium-four nucleus accounts for roughly four times the mass of one hydrogen nucleus.','Compare the mass per nucleus.'),
   controls:[['Initial neutron to proton ratio',['1 to 7','1 to 8','1 to 9']],['Neutrons in toy inventory',['2','4','6']]],trials,film,
   observe(a,b){const n=2*(1+b),p=n*(7+a),He=n/2,H=p-n;
     return state(a,b,[['Starting protons',p],['Helium nuclei',He],['Hydrogen nuclei',H],['Helium mass fraction',decimal(4*He/(p+n),4)],['Helium number fraction',decimal(He/(H+He),4)]],'For this simplified early-universe inventory, assign every neutron to helium-four and count leftover protons as hydrogen. Ignore trace nuclei, particle mass differences and binding energy. This is a bookkeeping model.','Change the inventory size at a fixed ratio, then change the ratio. Which fractions stay fixed?',{n,p,He,H});},
   paint:({n,p,He,H},s)=>['Inventory    •    '+n+' neutrons   '+p+' protons','Helium mass share '+decimal(100*4*He/(p+n),2)+'%',many(He,k=>many(4,j=>dot(126+65*k+(j%2)*22,174+Math.floor(j/2)*22,11,j<2?Cyan:Gold,White,1)))+tag(211,278,He+' He',Gold)+
      many(H,k=>dot(435+(k%9)*32,123+Math.floor(k/9)*29,8,Cyan,White,1))+tag(562,310,H+' H')+scan(112,348,576,s)],
   guide:guide('One helium-four nucleus and twelve ordinary hydrogen nuclei contain how many total nucleons?',16,'nucleons','Count four in the helium nucleus and twelve in hydrogen.','Do not treat each nucleus as one nucleon.')
 },(i,rev)=>{const n=origin(i,rev,3),p=14*n;
   return specimen('A synthetic primordial inventory holds '+(2*n)+' neutrons and '+p+' protons. Assign all neutrons to helium-four, using two neutrons and two protons per helium nucleus. All other protons count as hydrogen.',
     number(rev?'How many hydrogen nuclei remain?':'How many helium nuclei are represented?',rev?12*n:n,'nuclei','Each helium nucleus accounts for two neutrons and exactly as many protons. Remove those protons to count hydrogen.','Conserve each particle count.'),
     claim(i,'Which helium fraction is larger here?','Fraction of nucleon mass.|Fraction by nucleus count.|They are equal.',0,'A helium nucleus represents four nucleons, while an ordinary hydrogen nucleus represents one.','Weight each nucleus by its mass number.'));
 });
 lessons(43,{
   title:'The last scattering surface',goal:'Connect the fall in free-electron abundance during recombination with greater photon transmission.',
   prediction:opts(0,'What made long unscattered photon paths more likely during recombination?','Fewer free electrons scattered the photons.|All photons were created at that instant.|The speed of light suddenly increased.','Stable neutral atoms became common, sharply reducing scattering by free electrons.','What changed about the scattering medium?'),
   reason:opts(1,'What does the microwave background mainly image?','The epoch when these photons last scattered.|The exact beginning of time.|The first generation of stars.','The background was released from frequent scattering long before the first stars.','Distinguish first production from final scattering.'),
   controls:[['Scattering optical depth',['ln 4','ln 2','0']],['Incoming photon count',['8','16','24']]],trials,film,
   observe(a,b){const count=8*(1+b),T=[.25,.5,1][a],survive=count*T;
     return state(a,b,[['Chance of no scattering',T],['Expected straight paths',survive],['Expected scattered',count-survive]],'For a toy photon path the probability of no scattering is exp(−τ). A smaller scattering optical depth τ increases this probability. These are expected counts. Recombination and last scattering occur over an interval.','Keep the incoming count fixed and reduce optical depth.',{count,T,survive});},
   paint:({count,survive,T},s)=>['Unscattered chance '+T+'    •    '+count+' photons','Expected straight paths '+survive,many(count,k=>{
     const y=102+k*248/(count-1);
     return k<survive?line(104,y,685,y,Cyan,3)+dot(104+581*s.glide,y,5,White):curve([[104,y],[365,y],[478,y-60]],Gold,3)+dot(104+261*s.glide,y,4,Gold);
   })+scan(113,364,580,s,Violet)],
   guide:guide('A path has probability 0.25 of no scattering. Out of 40 incoming photons, what count of straight paths is expected?',10,'photons','Multiply the count by one quarter.','Expected counts can differ from realized counts.')
 },(i,rev)=>{const n=origin(i,rev,6),p=i%2?.25:.5;
   return specimen('Across '+(4*n)+' model paths, the probability of no scattering is '+p+'. Only scattering and continued free travel are tracked.',
     number(rev?'How many paths are expected to scatter at least once?':'How many paths are expected to remain unscattered?',4*n*(rev?1-p:p),'paths','Use the probability directly for unscattered paths and its complement for paths with at least one scattering.','One path may include more than one collision.'),
     claim(i,'What would lower optical depth do to straight-path probability?','Raise it.|Lower it.|Eliminate every photon.',0,'No-scattering probability increases as optical depth falls.','Use the direction of change of exp(−τ).'));
 });
 const epochs=['Light nuclei','Last scattering','Later galaxies'];
 lessons(44,{
   title:'Three records of cosmic history',goal:'Order early-universe evidence and connect each record to the epoch it constrains.',
   prediction:opts(1,'Which event came first in standard cosmic history?','Formation of primordial light nuclei.|Formation of stable neutral atoms in bulk.|Assembly of large galaxies.','Light nuclei formed during the early minutes. Neutral atoms became common hundreds of thousands of years later.','Distinguish nuclei from neutral atoms.'),
   reason:opts(2,'Why compare the light-element inventory with microwave background measurements?','They probe related physics at distinct epochs.|They are the same observation.|Both image the first galaxies directly.','Primordial abundance patterns and relic radiation supply complementary checks on early-universe models.','What physical process does each record trace?'),
   controls:[['First marker',epochs],['Next comparison',['One step forward','Two steps forward']]],trials,film,
   observe(a,b){const other=(a+b+1)%3,earlier=Math.min(a,other),later=Math.max(a,other);
     return state(a,b,[['First record',epochs[a]],['Comparison record',epochs[other]],['Earlier',epochs[earlier]],['Later',epochs[later]]],'The selector cycles through records. The timeline itself runs from early minutes to last scattering around 380,000 years and much later galaxies. Positions are ordered and spacing is schematic. Observations made today can probe distinct epochs.','Compare each pair. Which record falls between the other two?',{other,earlier,later});},
   paint:({a,other},s)=>['Compare '+(a+1)+' and '+(other+1),'Earlier    →    later',epochs.map((v,k)=>{const x=160+240*k,c=k===a?Cyan:k===other?Gold:Gray;
     return card(x,218,214,180,c)+tag(x,179,k+1,c)+tag(x,243,['Nuclei','Scattering','Galaxies'][k],c)+txt(x,287,['Minutes','380 kyr','Later'][k],White,28);
   }).join('')+scan(112,355,576,s)],
   guide:opts(0,'Which record probes an epoch after primordial nucleosynthesis but before the first stars?','The microwave background at last scattering.|The mature galaxy population.|The primordial helium inventory.', 'Last scattering followed early light-nucleus formation and preceded the stars.','Order the three records by the epoch traced.')
 },(i,rev)=>{const n=origin(i,rev,500,1),k=i%2;
   return specimen('A teaching timeline places primordial nucleosynthesis in the first minutes, last scattering at 0.38 million years and two galaxy snapshots at '+n+' and '+(3*n)+' million years.',
     number(rev?'How long after last scattering was the later galaxy snapshot?':'How far apart were the two galaxy snapshots?',rev?decimal(3*n-.38):2*n,'million years','Compare the two requested cosmic times in matching units.','Choose the requested endpoints.'),
     claim(i,'Which observation directly constrains '+(k?'last scattering?':'the early inventory of nuclei?'),'Primordial abundance ratios.|The microwave background map.|Only the present galaxy count.',k,'Abundance patterns constrain early nuclear history. Background photons trace their last-scattering epoch.','Separate the observation date from the epoch inferred.'));
 });
 lessons(51,{
   title:'Contrast against the mean',goal:'Compare overdensities across snapshots with different mean densities.',
   prediction:opts(0,'When is density contrast zero?','When local density equals the mean.|Only where no matter exists.|When density is twice the mean.','Contrast compares the excess over the mean with that same mean.','Check the numerator of the fractional difference.'),
   reason:opts(1,'Why compare contrast across epochs instead of absolute density alone?','The background density changes as the universe expands.|The mean always vanishes.|Every excess is constant.', 'A region can become more prominent relative to a falling mean while its physical density decreases.','Identify the background used in each comparison.'),
   controls:[['Local density',['2','4','8']],['Mean density',['2','4','8']]],trials,film,
   observe(a,b){const rho=2*mark(a),m=2*mark(b),d=(rho-m)/m;
     return state(a,b,[['Local density',rho],['Mean',m],['Contrast δ',signed(d)],['Region',d===0?'At mean':d>0?'Overdense':'Underdense']],'Use δ = (local − mean) / mean for equal density units. The background is positive. The contrast is dimensionless. A void can approach −1 but cannot go below it in this model.','Find a smaller absolute density with a larger relative excess.',{rho,m,d});},
   paint:({rho,m,d},s)=>['Density in equal-volume cells','Contrast δ = '+signed(d),[rho,m].map((v,k)=>{const x=227+346*k;return panel(x-140,99,280,233)+many(v,i=>star(x-89+60*(i%4),162+63*Math.floor(i/4),10,k?Gold:Cyan))+tag(x,296,(k?'Mean ':'Local ')+v);}).join('')+scan(156,358,484,s)],
   guide:guide('The local density is 6 and the background is 4. Find (local − mean) / mean.',.5,'dimensionless','The excess two is half the background four.','Divide by the reference density.')
 },(i,rev)=>{const n=origin(i,rev,5,1);
   return specimen('A simulated snapshot has mean density 500 and local density '+(500+n)+' in the same units. The contrast is (local − mean) / mean.',
     number(rev?'Later the mean halves. What local density would preserve exactly this contrast?':'What percentage above the mean is this region?',rev?(500+n)/2:n/5,rev?'density units':'percent','An unchanged contrast requires the same local-to-mean ratio. To express the excess as a percent, multiply its fraction by 100.','Use the mean for the relevant epoch.'),
     claim(i,'If both densities halve together, what happens to contrast?','It stays constant.|It doubles.|It changes sign.',0,'A common scale cancels from the ratio.','Factor out the same multiplier.'));
 });
 lessons(52,{
   title:'A growing perturbation',goal:'Use the growing-mode relation for a small matter perturbation during ideal matter domination.',
   prediction:opts(2,'In the growing mode δ proportional to a, what happens when the scale factor doubles?','The contrast doubles.|Physical density must double.|Contrast is unchanged.','The growing linear mode tracks the scale factor in the ideal matter-dominated example. It is a fractional excess.','Identify which quantity is proportional to a.'),
   reason:opts(1,'Why avoid extrapolating this simple rule into a collapsed object?','The linear approximation assumes small contrast.|Gravity always stops there.|Only redshift changes.','Large density perturbations need nonlinear treatment and can decouple from the simple growth law.','Check whether δ stays much smaller than one.'),
   controls:[['Initial contrast',['0.002','0.004','0.008']],['Final scale factor',['0.25','0.5','1']]],trials,film,
   observe(a,b){const start=.002*mark(a),at=mark(b)/4,d=start*at/.125;
     return state(a,b,[['Initial scale factor','0.125'],['Growth factor',at/.125],['Final δ',d],['Percent above mean',decimal(100*d)+'%']],'Use a pressureless, flat matter-only example with small subhorizon fluctuations in the growing mode. Here δ scales with a. This is a specified comparison history.','Hold the initial contrast fixed. Compare growth at two final epochs.',{start,at,d});},
   paint:({start,at,d},s)=>['Initial δ '+start+'    •    final a '+at,'Final contrast '+d,twoSeries(s,[seq(7,k=>start+(d-start)*k/6).map(x=>x*1000)])],
   guide:guide('A small initial contrast is 0.01. The scale factor triples in the model. What is the final contrast?',.03,'dimensionless','Multiply the small initial contrast by three.','This model uses linear growth in a.')
 },(i,rev)=>{const n=origin(i,rev,5,1);
   return specimen('An ideal small growing mode starts at '+n+' parts per million of density contrast at scale factor 0.1. Use δ proportional to a until a = 0.4.',
     number(rev?'How many parts per million were added during this interval?':'What is the final contrast in parts per million?',n*(rev?3:4),'ppm','The final scale factor is four times the initial one. Subtract the starting amplitude for the increase.','Keep units in parts per million.'),
     claim(i,'Does this law apply automatically to an already collapsed galaxy?','No, the linear assumptions can fail.|Yes, for every density.|Yes, because galaxies are visible.',0,'Large density perturbations need different modeling.','Check the size of the perturbation.'));
 });
 const webFields=[[8,4,3,4,8],[8,4,1,4,8],[8,6,5,6,8]];
 lessons(53,{
   title:'A bridge between knots',goal:'Distinguish a density field from structures selected by a threshold on a finite map.',
   prediction:opts(1,'A faint bridge disappears from a thresholded density map. What may have changed?','Only which cells are shown.|All physical matter between the knots vanished.|Gravity reversed direction.','A detection rule can hide a low-density bridge even when the underlying field is unchanged.','Compare the values before the rendering rule.'),
   reason:opts(2,'Why specify adjacency when checking connections?','It defines which retained cells can form a path.|It turns densities into distances.|It changes the true density at a cell.','A connectivity conclusion depends on the neighborhood and threshold definition.','Check which steps count as connected.'),
   controls:[['Toy filament',ids],['Display threshold',['1','3','5']]],trials,film,
   observe(a,b){const values=webFields[a],cut=1+2*b,keep=values.map(v=>v>=cut);
     return state(a,b,[['Cell densities',values.join(', ')],['Shown cells',keep.filter(Boolean).length],['Path between knots',keep.every(Boolean)?'Connected':'Interrupted']],'This one-dimensional slice links adjacent cells only. The endpoints are dense knots. Show a cell if its density meets the cutoff. A real three-dimensional survey may contain other paths.','Change only the cutoff. Which hidden cell interrupts an otherwise continuous chain?',{values,cut,keep});},
   paint:({a,values,cut,keep},s)=>['Filament '+ids[a]+'    •    cutoff '+cut,keep.every(Boolean)?'A visible link remains':'A break in the visible link',values.map((v,k)=>{const x=113+144*k;return (k&&keep[k-1]&&keep[k]?line(x-144,221,x,221,Violet,16):'')+(keep[k]?many(v*3,i=>dot(x+43*Math.cos(62*i)*Math.sin(3*i),219+46*Math.sin(i*5),2+i%3,Cyan))+star(x,221,5+2*v,Gold):dot(x,221,19,'none',Gray))+tag(x,329,v,keep[k]?Gold:Gray);}).join('')+scan(91,360,616,s)],
   guide:guide('Five adjacent cells have values 8, 4, 2, 4, 8. How many remain visible at a minimum of 4?',4,'cells','The middle cell alone falls below four.','Equality passes.')
 },(i,rev)=>{const n=origin(i,rev,4),mid=n+(i%2?-1:1);
   return specimen('Five adjacent cells have densities '+[2*n,n+2,mid,n+2,2*n].join(', ')+'. Only immediate neighbors connect. Display values at least '+n+'.',
     number(rev?'What is the highest cutoff that would still keep the whole chain connected?':'What is the sum of the two endpoint densities?',rev?mid:4*n,'density units','The endpoints are the first and last cells. A continuous chain needs the weakest cell to remain visible.','Read the minimum along the unique path.'),
     claim(i,'At the original cutoff, is the visible chain complete?','Yes.|No.|The cutoff cannot affect this map.',i%2,'Compare the minimum value to the cutoff using an inclusive comparison.','Check every connection.'));
 });
 lessons(54,{
   title:'Two growth histories',goal:'Compare two stated growth rules at the same early normalization and test a held-out late amplitude.',
   prediction:opts(1,'Why give both growth models the same initial contrast?','To isolate their different growth rules.|To force the same final amplitude.|To remove the need for data.','Changing the initial normalization and growth together can conceal the source of a difference.','Hold one factor fixed.'),
   reason:opts(0,'If a held-out value lies between both predictions, can one still be closer?','Yes, compare absolute residuals.|No, every intermediate value is a tie.|Only if there is no uncertainty.','Absolute differences identify the closer central prediction. Uncertainty affects how decisive that comparison is.','Which prediction has the smaller gap?'),
   controls:[['Initial ppm',['4','8','12']],['Late observed ppm',['12','24','36']]],trials,film,
   observe(a,b){const n=4*(a+1),obs=12*(b+1),A=n*4,B=n*2,eA=Math.abs(A-obs),eB=Math.abs(B-obs);
     return state(a,b,[['A, B final ppm',A+', '+B],['A, B absolute errors',eA+', '+eB],['Closer prediction',eA===eB?'Tie':eA<eB?'A':'B']],'For this illustrative comparison A grows as a and B as √a. Both start at the same contrast. The scale factor quadruples. Both are illustrative laws for this comparison.','Find a tied comparison and a case favoring each model.',{n,obs,A,B});},
   paint:({n,obs,A,B},s)=>['Start '+n+' ppm   •   measured '+obs+' ppm','● A '+A+' ppm    ◆ B '+B+' ppm',twoSeries(s,[seq(13,j=>n*(1+j/4)),seq(13,j=>n*Math.sqrt(1+j/4))])],
   guide:guide('Two final predictions are 16 and 8 ppm. The measurement is 14 ppm. What is the smaller absolute residual?',2,'ppm','The residual magnitudes are two and six.','Measure absolute gaps.')
 },(i,rev)=>{const n=origin(i,rev,6),k=i%3,obs=3*n+k-1;
   return specimen('Two models share starting contrast '+n+' ppm. A multiplies by four and B by two. A held-out observation is '+obs+' ppm.',
     number(rev?'What is the smaller absolute residual against the observation?':'What is the separation between the final predictions?',rev?n-Math.abs(k-1):2*n,'ppm','Calculate both final values, then compare their separation or their absolute distances from the observation.','Use the held-out value only for checking.'),
     claim(i,'Which central prediction comes closer?','B.|Tie.|A.',k,'The midpoint is three times the initial amplitude. Measurements below it are closer to B.','Compare the two residuals.'));
 });
 const expansion=(z,omega)=>Math.sqrt(omega*(1+z)**3+1-omega);
 function distance(z,omega,H){
   if(omega===1)return 2*c/H*(1-1/Math.sqrt(1+z));
   const h=z/128;
   let total=0;
   for(let k=0;k<=128;k++)total+=((k===0||k===128)?1:k%2?4:2)/expansion(h*k,omega);
   return c/H*h*total/3;
 }
 lessons(61,{
   title:'Same axes, two histories',goal:'Compare redshift and comoving distance for two flat expansion histories at a shared present expansion rate.',
   prediction:opts(0,'If two models agree on the expansion rate today, must they agree at earlier redshift?','No, the component densities can evolve differently.|Yes, H₀ fixes the entire history.|Only the units can differ.','The matter contribution grows as (1 + z)³. A cosmological constant contributes a constant term.','Compare a matter-only example with one containing vacuum energy.'),
   reason:opts(1,'Why does radial comoving distance involve an integral?','The expansion rate can change along the light path.|Distance equals the final redshift alone.|The same local velocity applies at every epoch.','Every interval in redshift contributes c dz/H(z). Sum the contributions to get radial comoving distance.','Which quantity varies with redshift?'),
   controls:[['Upper redshift',['0.5','1','2','3']],['H₀ in km/s/Mpc',['60','70','80']]],trials:[[0,1,'Nearby end'],[2,1,'Same H₀, higher z'],[2,2,'Change scale']],film,
   observe(a,b){const z=[.5,1,2,3][a],H=60+10*b,x=distance(z,1,H),y=distance(z,.3,H);
     return state(a,b,[['Matter only',decimal(x,2)+' Mpc'],['30% matter, 70% vacuum',decimal(y,2)+' Mpc'],['Difference',decimal(y-x,2)+' Mpc']],'Flat models use H(z) = H₀ √[Ωₘ(1 + z)³ + 1 − Ωₘ]. Neglect radiation over the displayed range. Integrate 300,000/H(z) from 0 to z. Both curves use the same redshift and distance axes, starting at zero.','Compare the endpoint gap at several redshifts. Hold z fixed and test how H₀ rescales both.',{z,H,x,y});},
   paint:({z,H,x,y},s)=>['0 ≤ z ≤ '+z+'    •    H₀ = '+H,'● Matter '+Math.round(x)+'    ◆ Mixed '+Math.round(y)+' Mpc',twoSeries(s,[1,.3].map(m=>seq(33,j=>distance(j*z/32,m,H))))],
   guide:guide('In a matter-only model H(z)/H₀ = √[(1 + z)³]. What is this ratio at z = 3?',8,'ratio','Four cubed is sixty-four. Take its square root.','Include one plus redshift.')
 },(i,rev)=>{const n=origin(i,rev,40,1);
   return specimen('In a synthetic flat matter-only model H₀ = '+n+' km/s/Mpc. At z = 3, H(z) = H₀ √[(1 + z)³] and radial comoving distance is (2c/H₀) × [1 − 1/√(1 + z)]. Use c = 300,000 km/s.',
     number(rev?'What is the comoving distance at z = 3? Round to two decimals.':'What is H(z) at z = 3?',rev?decimal(c/n,2):8*n,rev?'Mpc':'km/s/Mpc','At this redshift the expansion rate is eight times the present one. The distance bracket is one half.','Do not substitute the endpoint expansion rate for H₀.',rev?.0051:1e-6),
     claim(i,'At the same redshift, a larger H₀ with fixed fractions does what to distance?','Shortens it.|Lengthens it.|Leaves it unchanged.',0,'A common scale in H(z) appears in the denominator.','Check which factor multiplies the dimensionless integral.'));
 });
 const mapOffsets=[-70,-30,20,40,70,30,-20,-40];
 lessons(62,{
   title:'Subtle sky differences',goal:'Interpret a temperature residual map and separate a displayed color stretch from physical amplitude.',
   prediction:opts(1,'A microwave map has bright and dark patches after mean subtraction. Do dark patches have negative absolute temperature?','No, they are cooler than the reference.|Yes, darkness means below absolute zero.|All colors show identical temperature.','The displayed values are temperature differences about a positive background.','Identify the zero point on a residual map.'),
   reason:opts(2,'What does a larger display gain directly change?','Visual contrast.|The actual microwave photons.|The sky temperature.','A palette rescales measured differences for visibility. It cannot change the measured sky.','Compare numeric values before and after.'),
   controls:[['Sample patch',['Cool','Warm','Hotter']],['Display gain',['1','2','4']]],trials,film,
   observe(a,b){const k=[0,2,4][a],offset=mapOffsets[k],gain=mark(b);
     return state(a,b,[['Reference','2.725 K'],['Measured difference',signed(offset)+' μK'],['Absolute temperature',decimal(2.725+offset/1e6,6)+' K'],['Display gain',gain]],'This is an illustrative residual field, with no observed sky data. Add the microkelvin difference divided by one million to the reference in kelvin. Palette gain affects color only.','Hold a patch fixed. What stays unchanged as the display gain rises?',{k,gain,offset});},
   paint:({k,gain,offset},s)=>['Display gain ×'+gain+'    •    synthetic sky','Selected difference '+signed(offset)+' μK',many(8,j=>many(6,i=>{
     const u=(j+i*3)%8,v=mapOffsets[u]*gain/280,x=130+j*68,y=99+i*40;
     return rect(x,y,66,38,rgb(126+116*v,138+17*v,142-114*v),8,i===2&&u===k?White:Deep,i===2&&u===k?5:1);
   }))+scan(107,359,586,s)],
   guide:guide('A patch is 30 μK above the reference. By how many microkelvin does it differ from a patch 20 μK below?',50,'μK','The patches lie on opposite sides of the reference.','Subtract a negative offset.')
 },(i,rev)=>{const n=origin(i,rev,5,1),k=i%2;
   return specimen('Two model sky patches have residuals +'+n+' μK and −'+(2*n)+' μK. A palette magnifies both by '+(k?4:2)+' only for display.',
     number(rev?'What is the magnitude of their equally weighted mean residual?':'What is the physical temperature difference?',rev?n/2:3*n,'μK','For the difference subtract signed residuals. For the mean add both and halve before taking magnitude. Ignore palette gain.','A color scale is not a physical calibration.'),
     claim(i,'Which patch has the lower absolute temperature under the common reference?','The negative residual.|The positive residual.|Neither, they match.',0,'Both temperatures use the same reference.','Compare signs before any display scaling.'));
 });
 lessons(63,{
   title:'Calibrated cosmic candles',goal:'Infer luminosity distance in relative units and propagate a common calibration shift.',
   prediction:opts(0,'At fixed observed flux, what happens when calibrated luminosity increases by a factor of four?','Inferred distance doubles.|Inferred distance halves.|Inferred distance quadruples.', 'Luminosity distance scales as the square root of calibrated luminosity at fixed flux.','Keep the measurement fixed while varying the calibration.'),
   reason:opts(2,'Why might a dimmer candle fail to prove greater distance by itself?','Intrinsic power or attenuation could also differ.|A flux is already a direct distance.|Distance never affects measured flux.', 'A distance estimate needs a calibrated luminosity and an appropriate correction for attenuation.','Identify the assumptions of the candle model.'),
   controls:[['Luminosity units',['1','4','16']],['Relative flux',['1','0.25','0.0625']]],trials,film,
   observe(a,b){const L=4**a,F=4**(-b),D=Math.sqrt(L/F);
     return state(a,b,[['Calibrated luminosity',L],['Flux',F],['Luminosity distance',times(D,'unit','units')]],'Use bolometric flux in scaled units with 4π absorbed, F = L/Dₗ². Assume no attenuation. At cosmological distance this defines a flux distance, which can differ from the angular diameter distance.','Find pairs with equal flux distance but different assigned luminosities.',{L,F,D});},
   paint:({L,F,D},s)=>['Luminosity '+L+'    •    flux '+F,'Relative flux distance '+D,star(170,226,20+11*Math.sqrt(L),Gold)+lightPath(s,248,554)+star(630,226,12+48*Math.sqrt(F),Cyan)+scan(136,354,533,s)],
   guide:guide('For L = 9 and F = 0.25 in scaled units, find √(L/F).',6,'distance units','The squared distance is thirty-six.','Take the positive root.')
 },(i,rev)=>{const n=origin(i,rev,3,1),f=i%2?4:1;
   return specimen('Use F = L/Dₗ² in scaled units. A standard candle has calibrated luminosity '+(n*n*f)+' and measured flux '+f+'.',
     number(rev?'If recalibration raises L by a factor of nine, what is the revised distance?':'What luminosity distance follows?',rev?3*n:n,'distance units','Divide luminosity by flux before taking the square root. A ninefold luminosity change triples distance.','Use the revised calibration when asked.'),
     claim(i,'If uncorrected dust reduced the measured flux, the inferred distance would be what?','Too large.|Too small.|Unchanged.',0,'For the same assumed luminosity, smaller flux gives larger inferred distance.','Track the denominator.'));
 });
 lessons(64,{
   title:'One survey, two scales',goal:'Identify a calibration degeneracy at fixed redshift history and break it with an independent physical ruler.',
   prediction:opts(0,'A relative candle survey measures flux but lacks absolute luminosities. Can it always identify the absolute expansion scale?','No, calibration and scale can compensate.|Yes, flux alone fixes every parameter.|Only the number of stars matters.','For fixed normalized expansion history, distances scale as the inverse of H₀. The measured flux scale depends on L times H₀ squared.','Write the flux as luminosity divided by distance squared.'),
   reason:opts(2,'Why should a ruler have a length calibrated independently of those candles?','It adds information outside the same calibration uncertainty.|It makes the candle sample larger.|It assumes that both distance definitions are identical.', 'A known physical ruler provides an independent distance through an angular size.','Would a second unknown length uniquely fix scale?'),
   controls:[['H₀ multiplier',['1','1.25','2']],['Luminosity multiplier',['1','0.64','0.25']]],trials:[[0,0,'Reference'],[1,1,'Second fit'],[2,2,'Third fit']],film,
   observe(a,b){const h=[1,1.25,2][a],L=[1,.64,.25][b],f=decimal(h*h*L);
     return state(a,b,[['Relative distance',1/h],['Relative candle flux',f],['Relative ruler angle',h],['Matches reference flux?',f===1?'Yes':'No']],'At fixed z and fixed H(z)/H₀, both distance measures scale as 1/h where h is the H₀ multiplier. Candle flux scales as Lh². The angle of the same independently known physical ruler scales as h.','Match unit candle flux three ways. Which ruler predictions differ?',{h,L,f});},
   paint:({h,L,f},s)=>['Scale ×'+h+'   •   luminosity ×'+L,'Relative observations',bars(s,f,h,['Flux','Angle'])],
   guide:guide('At fixed redshift history the relative flux is Lh². If h doubles, what L keeps flux at one?',.25,'relative luminosity','The scale enters squared, so the luminosity must fall to a quarter.','Solve for L with flux held fixed.')
 },(i,rev)=>{const n=origin(i,rev,5,1),h=i%2?3:2;
   return specimen('Use relative flux = Lh² at fixed redshift and normalized expansion history. Model A has h = 1 and L = '+(n*h*h)+'. Model B has h = '+h+' and the same flux. A fixed physical ruler subtends '+(n+1)+' angular units in A. Its angle scales as h.',
     number(rev?'What angle does the calibrated ruler subtend in B?':'What luminosity is required in B?',rev?(n+1)*h:n,rev?'angular units':'relative luminosity','To match flux divide A’s luminosity by h squared. To predict angle multiply the reference angle by h.','Keep the independent ruler at its stated physical length.'),
     claim(i,'What distinguishes these models if measured precisely?','The independently calibrated ruler angle.|Another identical relative flux.|Neither observable differs.',0,'The models agree on candle flux but have different angular distances.','Which input has its own calibration?'));
 });
})(typeof window==='undefined'?globalThis:window);
