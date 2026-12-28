/* Ecology • Passive observations from the fictional Mirror Valley. Each mission is a deterministic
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
   const id='ecol'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="650" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#37594b"/><stop offset=".62" stop-color="#152d36"/><stop offset="1" stop-color="#050914"/></radialGradient>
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
   const id='U04-P06-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Ecology',experiment,draw,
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

 const pct=(n,d)=>fix(100*n/d)+'%';
 function classify(i,ask,choices,k,why,hint){
   const parts=choices.split('|');
   return pick(i,ask,parts[k],...parts.filter((_,j)=>j!==k),why,hint);
 }
 const lessons=(id,m,caseStudy)=>run(id,{...m,transfer:i=>caseStudy(i,false),advanced:i=>caseStudy(i,true)});

 const signed=v=>v>0?'+'+fix(v):fix(v);
 const Moss='#bcdf92',Pool='#5cafcd';
 const tree=(x,y,h=84,c=Moss)=>line(x,y,x,y-h*.61,'#846348',9)+
   many(3,j=>poly([[x,y-h+h*j*.19],[x+h*(.23+j*.055),y-h*(.58-j*.18)],[x-h*(.23+j*.055),y-h*(.58-j*.18)]],j===1?'#4c8674':'#337464',c,2));
 function valley(s,wet=false){
   const hills=seq(21,j=>[40*j,178+30*Math.sin(j*.6)]);
   return dot(656,126,37,'#ffde965b')+dot(656,126,23,'#ffde96bf')+
     poly([...hills,[800,385],[0,385]],'#254950')+
     many(12,j=>tree(28+j*68,240+Math.sin(j*.9)*18,52+(j%3)*13,'#6c9784'))+
     poly([[0,263],[152,238],[409,266],[643,236],[800,268],[800,385],[0,385]],wet?'#20567a':'#40634e')+
     many(13,j=>line(48+j*56+s.glide*14,313+j%3*21,68+j*56+s.glide*16,313+j%3*21,wet?'#68a8bf':'#7bab715c',4));
 }
 function walker(x,y,r,k=0,move=0){
   const col=[Cyan,Gold,Violet,Rose][k],eyes=dot(38,-19,5,Deep)+dot(40,-21,2,White);
   return '<g transform="translate('+x+' '+y+') scale('+r+')">'+
     line(-17,11,-28-move,32,Deep,10)+line(10,13,20+move,33,Deep,10)+
     curve([[-27,3],[-54,-10],[-73,-4]],col,10)+
     '<ellipse rx="43" ry="22" fill="#193743" stroke="'+col+'" stroke-width="4"/>'+
     poly([[19,-20],[6,-48],[37,-32],[47,-45],[46,-23]],col)+
     shade(30,-13,22,col)+dot(52,-8,7,Deep)+eyes+
     (k%2?diamond(-9,0,14,col):dot(-9,0,9,Deep,col,4))+
     (k>1?line(-27,-16,-21,14,White,5):'')+'</g>';
 }
 const walk=(x,y,r,k,s)=>walker(x+11*s.glide,y,r,k,Math.sin(Math.PI*2*s.f)*7);
 const field=(n,k,s)=>many(n,j=>walk(156+128*(j%5),225+94*Math.floor(j/5),.69,j<k?1:0,s));
 const box=(x,y,text,col=Cyan)=>rect(x-72,y-29,144,58,Deep,16,col,3)+tag(x,y+10,text,col);
 const mark=(x,y,k)=>k?diamond(x,y,14,Gold):dot(x,y,10,Deep,Cyan,4);
 const pair=(x,y,k,s)=>walk(x,y,.83,k,s)+tree(x+70,y+23,92);
 const rate=(x,t)=>x/t;
 const compare=(i,ask,v,why,hint)=>classify(i,ask,'Higher.|Lower.|Equal.',v>0?0:v<0?1:2,why,hint);
 const tick=(x,y,s)=>dot(x,y,42,Deep,Gray,4)+many(12,j=>dot(x+34*Math.cos(j*Math.PI/6),y+34*Math.sin(j*Math.PI/6),2,Cyan))+line(x,y,x+26*Math.sin(s.f*6.28),y-26*Math.cos(s.f*6.28),Gold,5);
 const ledger=(x,y,name,value,col)=>panel(x-145,y-64,290,127)+tag(x,y-13,name,col)+txt(x,y+38,value,White,38);

 const speech={
   11:'A valley camera catches a little walker.|A second frame shows another sighting.|Check the mark on each animal.|How many individuals have appeared?',
   12:'Water borders a strip of woodland.|Some walkers visit both habitats.|One patch covers much more ground.|Which habitat has more sightings per area?',
   13:'A camera watches for one hour.|Another watches through the long afternoon.|Compare the time behind each count.|Did the busier camera see animals faster?',
   14:'Two survey windows cover different times.|Their counters finish at different totals.|Give both records a common unit.|Does that change the apparent ranking?',
   21:'One census opens the valley record.|New arrivals join the resident walkers.|A few depart before the next count.|What changed inside the boundary?',
   22:'A season brings fewer shelter sites.|A larger group shares the same valley.|Compare the resource with the census.|Can one count predict a permanent limit?',
   23:'Two valleys show the same numerical gain.|One began with many more residents.|Compare gain per original animal.|Which record suggests a density effect?',
   24:'Two curves fit the early census.|Their next predictions begin to separate.|Open the later record carefully.|Which curve survives this independent check?',
   31:'Two groups use the same shelter grove.|Another grove stands across the ridge.|Check what happens when space is scarce.|Does sharing always mean competition?',
   32:'A hunter follows a smaller animal.|The hunter gains from that encounter.|Trace the effect on each population.|Can an association establish the direct effect?',
   33:'A visitor finds food among the flowers.|The plant can benefit as well.|Two arrows record two separate outcomes.|When do both partners gain?',
   34:'One link connects hunters to grazers.|Another connects grazers to plants.|Follow the signs along the path.|Which indirect effect needs both links?',
   41:'Sunlight enters the meadow food web.|Only part becomes new plant material.|A smaller share reaches the next level.|Where does the rest go?',
   42:'The meadow stores carbon in several places.|A leaf falls onto the ground.|Other carbon returns to the atmosphere.|Which transfers cross our chosen boundary?',
   43:'Rain adds water to a basin.|A stream carries some away.|Water also returns to the air.|Does the stored amount stay constant?',
   44:'One energy budget covers this valley.|Several arrows lead to different consumers.|Follow each share through the next level.|Did the diagram count any energy twice?',
   51:'The same woodland appears on two maps.|A narrow gap divides one patch.|Some routes now require a detour.|Does equal area imply equal access?',
   52:'A walker leaves the western patch.|The next patch sits across a gap.|Compare the maps with different links.|Where do the recorded walkers end up?',
   53:'A clearing opens in the woodland.|Low plants appear in the next record.|A later view shows taller cover.|Must every patch follow this sequence?',
   54:'Two maps describe one wooded landscape.|Large squares hide some small breaks.|Inspect the paths at both scales.|Which apparent links survive closer inspection?',
   61:'A clearing improves the camera view.|More animals appear on the screen.|The full census is still hidden.|Could visibility explain the larger count?',
   62:'These two valleys share three species.|Their total counts also match.|One species dominates the second valley.|What information does richness leave out?',
   63:'A woodland count rises after restoration.|Nearby woodland changes during the same season.|Imagine the first valley without restoration.|Which comparison could inform that missing history?',
   64:'A restored patch gains several sightings.|A matched patch also changes.|Compare the two changes side by side.|How much evidence supports the restoration claim?'
 };

 // Field records. Every observation is supplied and synthetic.
 const compareRate=(i,x,y,what='How does B compare with A?')=>compare(i,what,y-x,
   'Compare rates in matching units. Raw totals can have different denominators.','Find each count per common unit.');
 lessons(11,{
   title:'Twice in the frame',goal:'Distinguish individual organisms from sightings by following persistent marks.',
   prediction:opts(0,'One walker appears in two frames. How many sightings and individuals are known?','Two sightings, one individual.|Two sightings, two individuals.|One sighting, two individuals.','A sighting is an observation. A walker can be observed repeatedly.','Trace the same individual.'),
   reason:opts(1,'What makes a persistent, unique mark useful here?','It connects records of the same individual.|It guarantees no animals were missed.|It always identifies a species.','In this imaginary set each walker has a unique mark across the entire series.','Compare marks before counting.'),
   controls:[['Record',['Twin visit','New neighbor','Returning trio']],['Frames seen',[1,2,3,4]]],
   trials:[[0,0,'Read the first frame.'],[0,1,'Read a return visit.'],[2,3,'Compare four sightings of the trio.']],
   film:[[0,0],[0,1],[1,2],[2,3]],
   observe(a,b){const ids=['AABB','ABBA','ABCA'][a].slice(0,b+1);
     return state(a,b,[['Visible IDs',ids.split('').join(' · ')],['Sightings',ids.length],['Individuals observed',new Set(ids).size]],
       'Each frame records exactly one walker. The letter identifies the animal across frames. Distinct photographed individuals give a minimum count for this valley. Some could remain unseen.','Compare a returning visitor with a first appearance.',{ids});},
   paint:({a,b,ids},s)=>[['Twin visit','New neighbor','Returning trio'][a],'Seen · '+ids.split('').join('   '),
     valley(s)+walk(374,249,1.58,'ABC'.indexOf(ids[b]),s)+box(600,145,'ID '+ids[b])+scan(127,345,546,s)],
   guide:number('Four sightings have IDs A, B, A and A. How many individuals are confirmed?',2,'walkers','Only two different IDs occur.','Count each ID once.')
 },(i,rev)=>{
   const n=4*i+12,k=i%3+1,h=rev?2+i%2:0;
   return specimen('A camera record contains '+n+' sightings. Exactly '+times(k,'walker appears','walkers appear')+' twice'+(rev?' and '+h+' appear three times':'')+'. All others appear once. Marks are unique and stable.',
     number('How many different walkers were seen?',n-k-2*h,'walkers','Count one first sighting per walker. Each double appearance supplies one extra record and each triple supplies two.','Subtract only repeat appearances.'),
     opts(i,rev?'Could the valley contain more walkers?':'Why separate sightings from walkers?',rev?'Yes, some may be unseen.|No, distinct IDs guarantee a complete census.|Only if a marked animal changes identity.':'A walker can be seen again.|Each frame proves a new individual.|Matching IDs prove different species.',
       'Identity resolves duplicates but leaves missed individuals unknown.','Check what a camera record contains.'));
 });
 lessons(12,{
   title:'Along the waterline',goal:'Compare observations across habitats of unequal area without claiming preference.',
   prediction:opts(1,'A larger patch has more sightings. Must it have more sightings per square?','No, patch area matters.|Yes, a larger total is enough.|Yes, if it borders water.','The larger area can account for the larger total.','Check the number of equal squares.'),
   reason:opts(2,'Why avoid inferring habitat preference from a single sighting map?','Visibility and habitat availability can differ.|All habitats are identical.|Each animal occupies only one habitat forever.','A map describes where observations occurred. Detection and use may differ.','Consider what can be seen.'),
   controls:[['Woodland squares',[1,2,3]],['Woodland sightings',[2,4,6]]],
   trials:[[0,0,'Compare equal areas.'],[2,1,'Inspect a larger woodland.'],[2,2,'Compare equal sighting densities.']],
   film:[[1,0],[0,1],[2,1],[2,2]],
   observe(a,b){const n=a+1,c=2+2*b;
     return state(a,b,[['Water margin','2 sightings / square'],['Woodland count',c],['Woodland per square',fix(c/n)]],
       'The blue margin covers one square. Green tiles are woodland of the same unit area. Observations span the same time. Sightings per area are encounter densities, which can differ from true animal density.','Compare totals and area-standardized counts.',{n,c});},
   paint:({n,c},s)=>['Two habitat types','Woodland '+c+' sightings in '+times(n,'square','squares'),
     rect(79,122,157,157,'#255f82',9,Pool)+walk(149,169,.49,1,s)+walk(149,234,.49,1,s)+
     many(n,j=>rect(247+j*157,122,157,157,'#325d4a',7,Moss)+tree(273+157*j,156,34))+
     many(c,j=>walk(329+(j%n)*157,149+Math.floor(j/n)*(126/Math.max(1,Math.ceil(c/n)-1)),.29,0,s))+tag(162,337,'Water')+tag(473,337,'Woodland',Moss)],
   guide:number('Six sightings across three equal squares. Find the mean sightings per square.',2,'sightings per square','Divide six by three.','Normalize by area.')
 },(i,rev)=>{
   const n=i+3,k=2+i%4,d=[1,0,-1][(i+Number(rev))%3],extra=rev?2:1;
   return specimen('During matched times, A has '+n*k+' sightings in '+n+' squares. B has '+(n+extra)*(k+d)+' across '+(n+extra)+' squares.'+(rev?' Visibility may differ.':''),
     number('What is the rate in patch B?',k+d,'sightings per square','Divide the sightings by the area for B.','Use equal squares.'),
     compareRate(i,k,k+d,'How does the B rate compare with A?'));
 });
 lessons(13,{
   title:'The survey clock',goal:'Normalize sightings by observation effort and recognize an unobserved interval.',
   prediction:opts(2,'A camera was off for an hour. Which entry belongs in its hourly sighting-rate column?','No observation.|A measured zero.|The previous count repeated.','Zero effort provides no defined rate.','Distinguish no camera time from camera time with no sightings.'),
   reason:opts(0,'What unit compares records of different duration?','Sightings per observation hour.|Total sightings only.|Number of calendar days since the camera was made.','Equal effort gives a common denominator. Differences in detection can remain.','Use active recording time.'),
   controls:[['Active hours',[0,1,2,4]],['Supplied record',['Quiet','Busy']]],
   trials:[[1,0,'Read one quiet hour.'],[3,0,'Compare four quiet hours.'],[0,0,'Inspect a camera with no active hours.']],
   film:[[1,0],[3,0],[2,1],[3,1]],
   observe(a,b){const h=[0,1,2,4][a],r=b?3:1;
     return state(a,b,[['Active hours',h],['Sightings',h?h*r:'No record'],['Per hour',h?r:'Undefined']],
       'One active camera for one hour contributes one camera-hour. The fictional quiet and busy records have different encounter rates. With zero active hours the quotient is undefined.','Hold the record type fixed while comparing durations.',{h,r});},
   paint:({h,r,b},s)=>[(b?'Busy':'Quiet')+' record',h?h*r+' sightings in '+times(h,'hour','hours'):'Camera off',
     tick(132,211,s)+many(4,j=>rect(225+j*122,102,108,218,j<h?'#295347':Deep,16,j<h?Cyan:Gray))+
     many(h,j=>many(r,k=>walker(279+j*122,150+k*61,.54,k)))+tag(449,361,'Active camera time')],
   guide:number('A record shows twelve sightings in four active hours. Find its hourly rate.',3,'sightings per hour','Divide by four hours of effort.','Use hours in the denominator.')
 },(i,rev)=>{
   const h=i+2,k=i%4+1,off=rev?1+i%3:0;
   return specimen('Over '+(h+off)+' hours a recorder logged '+h*k+' sightings.'+(rev?' It was off for '+times(off,'hour','hours')+'.':' It was active throughout.'),
     number('Mean sightings per active hour?',k,'sightings per hour','Divide by total time minus inactive time.','Remove hours without recording.'),
     opts(i,rev?'What can the inactive interval tell us?':'What does an active hour with zero sightings establish?',rev?'It supplies no observed encounter count.|It establishes absence.|It always has the same rate as active hours.':'No sightings in that hour.|No animals on the island.|No effort in that hour.',
       'No observation and observing no animals are distinct.','Identify what was recorded.'));
 });
 lessons(14,{
   title:'A fairer comparison',goal:'Compare survey windows using active camera-hours and pool records with the correct weights.',
   prediction:opts(0,'One camera runs two hours and a second runs three. How much recording effort is logged?','Five camera-hours.|Three camera-hours.|One camera-hour.','Add active recording time across cameras. Sightings may include repeats.','Use camera-hours.'),
   reason:opts(1,'How should unequal recording windows contribute to a pooled rate?','Divide total sightings by total effort.|Give each hourly rate equal weight automatically.|Use the longer record alone.','Each active hour has equal weight in the pooled result.','Combine raw totals before dividing.'),
   controls:[['B effort in hours',[1,3,6]],['B sightings',[3,6,12]]],
   trials:[[0,0,'Compare a short B record.'],[1,1,'Check the common rate.'],[2,1,'Change effort at fixed count.']],
   film:[[0,1],[2,2],[1,1],[2,1]],
   observe(a,b){const h=[1,3,6][a],n=3*2**b;
     return state(a,b,[['A','4 in 2 hours'],['B',n+' in '+times(h,'hour','hours')],['A / B per hour','2 / '+fix(n/h)],['Pooled per hour',fix((4+n)/(2+h))]],
       'The bars compare encounter rates over active windows. Pool by adding counts and dividing by summed camera-hours. Time standardization alone cannot correct unequal detection.','Find a larger raw count with a lower hourly rate.',{h,n});},
   paint:({h,n},s)=>['Sightings per active hour','B · '+n+' in '+times(h,'hour','hours'),
     panel(64,94,671,260)+[2,n/h].map((v,j)=>tag(114,166+j*103,'AB'[j])+rect(158,128+j*103,v*39,53,j?Gold:Cyan)+tag(668,165+j*103,fix(v))).join('')+scan(157,323,466,s)],
   guide:number('One camera sees two walkers in one hour. Another records ten sightings in three hours. Find the pooled hourly rate.',3,'sightings per hour','Twelve sightings divided by four hours.','Use the summed effort.')
 },(i,rev)=>{
   const n=i+3,k=2+i%4,d=[1,-1,0][(i+Number(rev))%3],m=n*(rev?3:2);
   return specimen('A has '+n*k+' sightings in '+n+' camera-hours. B has '+m*(k+d)+' sightings over '+(rev?'three cameras active for '+n+' hours each.':m+' camera-hours.'),
     number(rev?'What is the pooled encounter rate?':'What is the rate in B?',rev?k+d*.75:k+d,'sightings per camera-hour','Compute each effort first. For pooling add all sightings and divide by total camera-hours.','Equal hours carry equal weight.'),
     compareRate(i,k,k+d,'How does the B rate compare with A?'));
 });


 // Reading census histories without assuming a particular mechanism.
 const delta=(i,d)=>classify(i,'Which direction does the census show?','An increase.|A decrease.|No change.',d>0?0:d<0?1:2,'Compare the final and initial census in the same boundary.','Include departures as losses.');
 lessons(21,{
   title:'The valley boundary',goal:'Reconcile consecutive censuses by accounting for arrivals and departures as well as births and deaths.',
   prediction:opts(1,'Does every increase in a local census require more births than deaths?','No, arrivals can exceed departures.|Yes, no animal can enter a population.|Yes, births are the only addition.','Local membership can change through movement.','Look across the boundary.'),
   reason:opts(0,'Why hold the census boundary fixed?','Moving it could change who is counted.|Boundaries prevent all movement.|A new boundary guarantees an identical count.','The same population definition is needed to interpret change.','Compare like regions.'),
   controls:[['Arrivals',[0,2,4]],['Departures',[0,1,3]]],
   trials:[[0,0,'Read the record with no crossings.'],[1,0,'Include two arrivals.'],[1,2,'Compare three departures.']],
   film:[[0,0],[1,0],[2,2],[0,1]],
   observe(a,b){const enter=2*a,leave=[0,1,3][b],end=6+enter-leave;
     return state(a,b,[['Opening',5],['Births / deaths','2 / 1'],['Arrivals / departures',enter+' / '+leave],['Closing',end],['Net change',signed(end-5)]],
       'The supplied interval is a complete fictional census. Births and arrivals add members. Deaths and departures remove members. The closing count alone cannot separate these events.','Find a net gain with no arrivals and a net loss despite births.',{enter,leave,end});},
   paint:({enter,leave,end},s)=>['A fixed valley boundary','Opening 5 · closing '+end,
     panel(212,91,376,262)+many(end,j=>walk(268+64*(j%5),174+91*Math.floor(j/5),.37,0,s))+
     tag(133,168,enter+' in')+arrow(66,222,191,222)+tag(673,168,leave+' out',Gold)+arrow(609,222,734,222,Gold)],
   guide:number('Start at eight. Three arrivals, two births, one death and two departures. Find the closing census.',10,'animals','There are five additions and three losses.','Apply each change once.')
 },(i,rev)=>{
   const n=i+12,k=i%4+3,d=[-1,1,0][(i+Number(rev))%3];
   return specimen('A census opens at '+n+'. Births add four and deaths remove three. Arrivals total '+k+'. '+(rev?'The census closes at '+(n+d)+'.':'Departures total '+(1+k-d)+'.'),
     number(rev?'How many departed?':'What is the closing census?',rev?1+k-d:n+d,'animals','Opening plus births and arrivals equals closing plus deaths and departures.','Balance both sides.'),
     delta(i,d));
 });
 lessons(22,{
   title:'Shelters for a season',goal:'Distinguish a short-term resource constraint from a permanent population limit.',
   prediction:opts(0,'Shelter places are fewer than walkers. What follows in this diagram?','Some walkers cannot all occupy a place at once.|The population immediately equals the shelter count.|Every walker must leave.','One place fits one walker in this diagram. The shortage concerns simultaneous use.','Read the capacity of one place.'),
   reason:opts(2,'Why can a habitat’s carrying capacity change?','Resources and conditions can change.|It is always equal to a single count.|Every species needs exactly the same resources.','A sustainable abundance depends on many conditions over time.','Consider seasonal variation.'),
   controls:[['Shelter places',[3,5,7]],['Complete count',[4,6,8]]],
   trials:[[2,0,'Check spare places.'],[0,0,'Compare fewer shelters.'],[0,2,'Read the larger group.']],
   film:[[0,0],[0,2],[1,1],[2,2]],
   observe(a,b){const p=3+2*a,n=4+2*b;
     return state(a,b,[['Animals',n],['Places',p],['Shortfall',Math.max(0,n-p)],['Unused if filled',Math.max(0,p-n)]],
       'Each cartoon shelter has one place. This is a snapshot of a physical constraint. Carrying capacity is the population that conditions can sustain over time and depends on more than this one feature.','Compare the shortfall under different supplied seasonal records.',{p,n});},
   paint:({p,n},s)=>['One place per shelter','Places '+p+' · walkers '+n,
     valley(s)+many(p,j=>poly([[65+96*j,191],[103+96*j,134],[141+96*j,191]],Deep,Gold,4))+
     many(n,j=>walk(96+85*j,275,.43,0,s))],
   guide:number('Eight walkers and five separate places. How many lack a place if all seek one at once?',3,'walkers','At most five can occupy a place.','Subtract available places.')
 },(i,rev)=>{
   const n=i+7,k=i%4+1,t=rev?2:1,g=rev?3:0;
   return specimen('A valley record lists '+n+' shelters with '+times(t,'place','places')+' each. '+(rev?'Three places are unavailable. ':'')+'A census records '+(n*t+k-g)+' walkers.',
     number('How many cannot fit simultaneously?',k,'walkers','Subtract usable places from the total seeking shelter.','First count the usable places.'),
     opts(i,rev?'Does the shortage determine the next census?':'What does this shortage directly measure?',rev?'No, many other processes affect the next count.|Yes, the next count must equal all places.|Yes, every excess walker must die.':'A mismatch at this moment.|A fixed lifetime population limit.|An exact cause of a future decline.',
       'Short-term occupancy limits do not determine future abundance.','Check the time scale.'));
 });
 lessons(23,{
   title:'The same gain twice',goal:'Compare proportional change across starting densities and distinguish a pattern from proof of cause.',
   prediction:opts(1,'Both valleys gain four animals. Which has greater proportional growth?','The one with fewer animals at first.|The one with more animals at first.|The two fractions must match.','The same gain is a larger fraction of a smaller starting number.','Use the initial population as denominator.'),
   reason:opts(2,'Which pattern is consistent with negative density dependence, all else equal?','Smaller per-member gain at greater density.|Unchanged per-member gain at every density.|A larger map scale.','A negative relationship concerns the proportional response. A single comparison cannot establish causation.','Compare like areas and intervals.'),
   controls:[['B starting count',[4,8,16]],['B gain',[2,4,8]]],
   trials:[[0,1,'Compare matching starts and gains.'],[1,1,'Double only the B starting count.'],[1,2,'Compare matching proportional gains.']],
   film:[[1,1],[2,1],[1,0],[1,2]],
   observe(a,b){const n=4*2**a,g=2*2**b;
     return state(a,b,[['A start / gain','4 / 4'],['B start / gain',n+' / '+g],['A proportional gain','100%'],['B proportional gain',pct(g,n)]],
       'The records cover equal areas and times. Starting count therefore orders starting density. Dividing net gain by the starting number gives the proportional change. Other site differences could affect the pattern.','Check whether a higher starting density accompanies a lower proportional gain.',{n,g});},
   paint:({n,g},s)=>['Equal areas and intervals','Relative gains · 100% and '+pct(g,n),
     many(2,j=>{const v=j?n:4,d=j?g:4,y=154+j*116;return tag(110,y+12,'AB'[j])+rect(158,y-28,v*21,54,Cyan,4)+
       rect(158+v*21,y-28,d*21,54,Gold,4)+tag(718,y+12,'+'+d,Gold);})+scan(156,335,491,s)],
   guide:number('A census rises from eight to ten. What is the percentage gain?',25,'%','Two gained out of the original eight.','Use eight as the denominator.')
 },(i,rev)=>{
   const k=2+i%3,n=i+6,r=rev?3:2,d=[0,1,-1][(i+Number(rev))%3],g=k*r+d;
   return specimen('Over equal times in equal areas A starts with '+n+' and gains '+k+'. B starts with '+n*r+' and '+(rev?'ends with '+(n*r+g):'gains '+g)+'.',
     number('What B gain would match A proportionally?',k*r,'animals','Scale the gain by the ratio of starting counts.','B begins with more animals.'),
     compare(i,'How does B’s actual proportional gain compare with A?',d,'Compare the actual gain with the matching gain.','Subtract the starting count if given an endpoint.'));
 });
 const patterns=['Constant gain','Constant fraction','Slowing gain'];
 const projection=(start,t,type)=>[start*(1+t),start*2**t,start*(2-2**(1-t))+start][type];
 function curves(values,point,s,observed){
   const max=Math.max(...values.flat(),observed||0),X=i=>127+i*176,Y=v=>325-202*v/max;
   return panel(60,80,679,285)+many(4,j=>line(X(j),112,X(j),325,Gray,2,'5 12')+txt(X(j),354,j,Gray,28))+
     values.map((r,j)=>curve(r.map((v,t)=>[X(t),Y(v)]),[Cyan,Gold][j],6,j?'8 12':'')).join('')+
     (observed!=null?diamond(X(point),Y(observed),14,White):'')+tag(96,130,max)+scan(140,95,506,s);
 }
 lessons(24,{
   title:'A census under seal',goal:'Test candidate descriptions against an independent census rather than the points they already fit.',
   prediction:opts(0,'Two curves agree at both known points. Which observation can distinguish them?','A later count where predictions differ.|A copy of the starting count.|The same point drawn larger.','An independent reading can distinguish different predictions.','Look beyond the shared points.'),
   reason:opts(2,'Does one matching later count prove the true mechanism?','No, other explanations could fit.|Yes, all other models are impossible.|Yes, prediction and cause are identical.','This check compares the candidates provided.','Ask which alternatives were considered.'),
   controls:[['Candidate pair',['Gain vs fraction','Gain vs slowing','Fraction vs slowing']],['Later reading',['Sealed','11','16','32']]],
   trials:[[0,0,'Compare the first two curves.'],[0,2,'Reveal sixteen.'],[1,1,'Compare the slowing curve with eleven.']],
   film:[[0,0],[2,0],[1,1],[0,2]],
   observe(a,b){const models=[[0,1],[0,2],[1,2]][a],values=models.map(j=>seq(4,t=>projection(4,t,j))),observed=[null,11,16,32][b],win=values.findIndex(z=>z[3]===observed);
     return state(a,b,[['Solid · '+patterns[models[0]],values[0].join(' → ')],['Dashes · '+patterns[models[1]],values[1].join(' → ')],['Observed at 3',observed??'Sealed'],['Exact match',!b?'Unknown':win<0?'Neither':patterns[models[win]]]],
       'All candidates begin at four and then eight. Compare three hypothetical descriptions, adding four each step, doubling each step, or halving each successive gain. These are short fictional sequences with exact counts.','Compare only the held-out point marked by the diamond.',{values,observed});},
   paint:({values,observed},s)=>['Two possible histories',observed?'At time 3 · '+observed:'Later census sealed',curves(values,3,s,observed)],
   guide:number('A series starts at four, then eight. At a constant gain what is the count at the next step?',12,'animals','Add four again.','Find the difference.')
 },(i,rev)=>{
   const n=4*(i+2),t=rev?3:2,j=(i+Number(rev))%3,y=projection(n,t,j);
   return specimen('Two early censuses read '+n+' and '+2*n+'. Later, at index '+t+' counted from zero, a separate exact count is '+y+'. Compare adding the initial gain each step, doubling each step, or halving each new gain after the first.',
     number('At that index, by how many animals does the doubling prediction exceed the constant absolute gain prediction?',projection(n,t,1)-projection(n,t,0),'animals','A constant absolute increment adds the initial size at each step. A constant fraction here doubles the count.','Index zero is the first count.'),
     classify(i,'Which candidate matches?',patterns.join('|'),j,'The additions either stay fixed, double along with population or halve each time.','Compare the predicted values with the later count.'));
 });


 // Signed interaction records. The arrow points toward the recipient of an effect.
 const direction=d=>d>0?'Positive':d<0?'Negative':'No effect';
 const relation=(i,ask,d)=>classify(i,ask,'Positive.|Negative.|No effect on this path.',d>0?0:d<0?1:2,
   'Multiply signs along a path. If a required link is absent, that path contributes nothing.','Start at the source and follow only the named arrows.');
 function effect(x,y,h,v,d){
   const c=d>0?Cyan:d<0?Gold:Gray;
   return (d?arrow(x,y,h,v,c,6):line(x,y,h,v,c,4,'6 10'))+
     dot((x+h)/2,(y+v)/2,21,Deep,c,3)+txt((x+h)/2,(y+v)/2+11,d>0?'+':d<0?'−':'0',c);
 }
 lessons(31,{
   title:'Room in the grove',goal:'Distinguish shared resource use from evidence of competition.',
   prediction:opts(0,'Two groups use the same grove. Is this alone evidence that both are harmed by sharing?','No, shelter could be plentiful.|Yes, sharing is always harmful.|Yes, even without any limitation.','Overlapping use and a negative effect are different observations.','Check whether suitable space runs short.'),
   reason:opts(1,'What defines competition in the simplified interaction map?','Each group negatively affects the other through a shared resource.|Both gain from the other.|Only one group is present.','Competition entails negative effects on both parties relative to the alternative.','Follow the two arrows.'),
   controls:[['Shelter places',[6,8,10]],['Groups',['Separate groves','Shared grove']]],
   trials:[[0,0,'Inspect separate groves.'],[0,1,'Inspect one shared grove.'],[2,1,'Read a larger shared grove.']],
   film:[[1,1],[0,0],[0,1],[2,1]],
   observe(a,b){const p=6+2*a,open=b?p:2*p;
     return state(a,b,[['Animals seeking places','4 + 5'],['Total accessible places',open],['Shortfall',Math.max(9-open,0)],['Constraint',open<9?'Potential competition':'No shortage shown']],
       'Each group uses only its own grove in the separate record. Each grove contains at least five places. In the shared record all nine seek one place each in a single grove. A shortage suggests competition, without showing how losses are divided.','Compare overlap with a genuine shortfall.',{p});},
   paint:({p,b},s)=>[b?'One shared grove':'Separate groves',times(p,'place','places')+' per grove',
     valley(s)+many(p,j=>dot(117+j*62,135,11,Deep,Gold,3))+pair(176,279,0,s)+pair(502,279,1,s)+
     (b?'':line(400,158,400,351,White,4,'7 10'))],
   guide:number('A shared grove has eight places for eleven animals. What is the shortfall?',3,'places','Eleven requests exceed eight places by three.','Count unmet requests.')
 },(i,rev)=>{
   const n=i+8,k=i%4+1,d=rev?i%3+1:0;
   return specimen('A fictional grove has '+n+' places. Two groups seek '+(n-2)+' and '+(k+2+d)+' places.'+(rev?' Another '+times(d,'place is','places are')+' available outside the shared area to the second group.':''),
     number('What is the minimum number without places?',k,'animals','Subtract all available places from the combined need.','Separate additional places from additional demand.'),
     opts(i,rev?'Does that total specify the losses of each group?':'Does the observed shortfall suggest a limiting resource?',rev?'No, several allocations are possible.|Yes, only the larger group loses.|Yes, both groups lose exactly half.':'Yes, not every request can be met.|No, all requests fit.|Only if the groups are different colors.',
       'The joint limit constrains the total. It cannot identify individual outcomes.','Check the combined demand.'));
 });
 lessons(32,{
   title:'Follow the effect',goal:'Read direct predation effects separately from the direction of energy transfer.',
   prediction:opts(1,'In a simple hunter–prey diagram, what direct effect does consumption have on prey abundance?','Negative.|Positive.|Always none.','Consumption removes prey from that group. Other processes can still raise total abundance.','Focus on one direct link.'),
   reason:opts(0,'Why can counts of hunter and prey rise together despite that negative link?','A shared favorable season can affect both.|Positive correlation removes all predation.|Every animal is counted twice.','Observed changes combine many effects.','Separate a direct interaction from a total trend.'),
   controls:[['Inspect',['Hunter on prey','Prey on hunter']],['Record',['Direct effect','Both counts rise','Both counts fall']]],
   trials:[[0,0,'Trace the hunter’s effect.'],[1,0,'Reverse the direction.'],[0,1,'Compare the direct link with a joint rise.']],
   film:[[0,1],[1,0],[0,0],[1,2]],
   observe:(a,b)=>state(a,b,[['Direct link',a?'Food supports hunter':'Consumption removes prey'],['Sign',a?'Positive':'Negative'],['Joint count record',['Unreported','Both rise','Both fall'][b]]],
     'The gold walker is the hunter in this story. Each arrow denotes a direct effect with other conditions held fixed. A separate count record can reflect weather, movement or other interactions.','Compare signs while changing the supplied count record.'),
   paint:({a,b},s)=>[a?'Prey → hunter':'Hunter → prey',['Isolated effect','Both counts rise','Both counts fall'][b],
     valley(s)+walk(163,231,1.25,1,s)+walk(626,231,.92,0,s)+effect(a?515:279,196,a?279:515,196,a?1:-1)+
     (b?many(2,j=>arrow(154+j*483,b===1?345:292,154+j*483,b===1?292:345,White)):'' )],
   guide:opts(2,'A positive arrow points from prey to hunter. What does the arrow denote?','Food availability can support the hunter.|The hunter benefits the prey.|All observed counts must rise.','Read the arrow toward its recipient.','Start with the source label.')
 },(i,rev)=>{
   const j=(i+Number(rev))%2,n=i+9,k=i%4+2;
   return specimen('A census moves from '+n+' to '+(n+k)+' prey despite '+k+' recorded losses to consumption. '+(rev?'There were also two departures. ':'')+'All other changes are arrivals. Food directly supports the hunter.',
     number('How many prey arrivals are consistent with the record?',2*k+(rev?2:0),'arrivals','Replace all recorded losses first, then account for the gain.','Include departures if listed.'),
     relation(i,j?'Direct effect of prey availability on hunters?':'Direct effect of consumption on prey?',j?1:-1));
 });
 function flower(x,y,s){
   return line(x,y+6,x,y+82,Moss,8)+many(6,j=>shade(x+31*Math.cos(j*Math.PI/3),y+31*Math.sin(j*Math.PI/3),22,Rose))+shade(x,y,23,Gold);
 }
 lessons(33,{
   title:'Both sides of a visit',goal:'Classify an interaction from its separate effects on each participant.',
   prediction:opts(2,'Which pair of direct consequences defines mutualism?','Both partners benefit.|Only one benefits and the other is harmed.|Both are harmed.','Mutualism describes positive effects on each participant.','Check both effects.'),
   reason:opts(1,'Why is observing a visitor at a flower insufficient by itself?','The net effect on the plant is unknown.|Every visit must benefit the flower.|Visitors never gain anything.','A photograph can record contact without measuring outcomes.','Identify which evidence is missing.'),
   controls:[['Plant effect',['Benefit','No effect','Cost']],['Visitor effect',['Benefit','Cost']]],
   trials:[[0,0,'Find two benefits.'],[1,0,'Compare a neutral plant outcome.'],[2,1,'Inspect two costs.']],
   film:[[1,0],[0,0],[2,0],[0,1]],
   observe(a,b){const x=1-a,y=b?-1:1;
     return state(a,b,[['Effect on plant',direction(x)],['Effect on visitor',direction(y)],['Mutualism?',x>0&&y>0?'Yes':'No']],
       'The signs are supplied fictional comparisons with the same conditions in the absence of the interaction. The benefit or cost to one side alone cannot classify both sides.','Find the case with two positive arrows.',{x,y});},
   paint:({x,y},s)=>['A flower and visitor','Plant '+signed(x)+' · visitor '+signed(y),
     valley(s)+flower(157,212,s)+walk(611,234,1.04,1,s)+effect(252,167,508,167,y)+effect(508,264,252,264,x)],
   guide:opts(1,'The visitor benefits and the plant is unaffected. Is that mutualism?','No.|Yes.|Only if a visit is repeated.','Both partners must benefit.','Check the plant.')
 },(i,rev)=>{
   const n=i+7,k=i%3+1,j=(i+Number(rev))%3,p=n+1-j;
   return specimen('In an exact fictional comparison the plant score is '+n+' without the visit and '+p+' with it. The visitor gains '+times(k,'point','points')+'. '+(rev?'Higher scores are preferable. Add two points to both plant records to recalibrate.':'Higher scores are preferable.'),
     classify(i,'What is the plant effect?','Benefit.|No effect.|Cost.',j,'Subtract the baseline from the score with the visit. A common offset cancels.','Compare the two plant scores.'),
     classify(i,'How should both outcomes be described?','Mutual benefit.|Visitor benefit only with no plant effect.|Visitor benefit with plant cost.',j,'Combine the visitor gain with the plant comparison.','Check both signs.'));
 });
 const links=['Both present','No hunter link','No grazer link'];
 lessons(34,{
   title:'The missing link',goal:'Predict a signed indirect effect and distinguish a broken pathway from a complete ecosystem forecast.',
   prediction:opts(0,'Hunters reduce grazers and grazers reduce leaves. What is the hunter’s indirect effect on leaves along this path?','Positive.|Negative.|No path exists.','Reducing a negative influence gives a positive indirect effect.','Combine the two negative signs.'),
   reason:opts(2,'Why does one missing link matter?','The given path no longer transmits the effect.|The broken link must become positive.|The entire ecosystem loses every interaction.','A path needs its entire chain. Other paths could still act.','Identify the particular route.'),
   controls:[['Network',links],['Hunter change',['Increase','Decrease']]],
   trials:[[0,0,'Trace a rise through two negative links.'],[0,1,'Reverse the starting change.'],[2,1,'Read a map without the second link.']],
   film:[[2,0],[0,0],[0,1],[1,1]],
   observe(a,b){const start=b?-1:1,next=a===1?0:-start,end=a===2?0:-next;
     return state(a,b,[['Hunter change',direction(start)],['Grazer response',direction(next)],['Plant response on path',direction(end)]],
       'Only direct effects on the named linear path are included. Each minus sign reverses a change. A missing link contributes zero on this path. These are qualitative directions with no prediction about net real abundance.','Follow the change one edge at a time.',{next,end});},
   paint:({a,b},s)=>[links[a],'Hunter '+(b?'decrease':'increase'),
     valley(s)+walk(119,231,.95,1,s)+walk(389,231,.87,0,s)+tree(672,280,115)+
     effect(211,209,303,209,a===1?0:-1)+effect(473,209,585,209,a===2?0:-1)+
     arrow(129,b?295:347,129,b?347:295,White)],
   guide:opts(1,'The grazer-to-plant edge is absent. What response is carried by this two-link route?','None on that route.|Always positive.|Always negative.','The route cannot transmit an effect beyond the gap.','Inspect both arrows.')
 },(i,rev)=>{
   const k=(i+Number(rev))%3,h=i%2?1:-1,u=rev?1:-1,v=k===2?0:k===1?1:-1;
   return specimen('In a signed comparison A '+(h>0?'rises':'falls')+' by '+(i+2)+' points. A has a '+(u>0?'positive':'negative')+' effect on B. The B to C link is '+['negative','positive','absent'][k]+'. '+(rev?'C has a negative effect on D. ':'')+'Use only the stated path.',
     relation(i,'Direction of the change in B?',h*u),
     relation(i+1,rev?'Direction in D on this path?':'Direction in C on this path?',h*u*v*(rev?-1:1)));
 });

 // Whole-region stocks and flows use distinct units in each accounting exercise.
 const transfer=(x,y,label,value,c,s)=>box(x,y,label,c)+tag(x,y+71,value,c)+dot(x,145+22*s.glide,7,c);
 lessons(41,{
   title:'How far does sunlight travel?',goal:'Separate incoming energy, plant production and energy passed to a consumer.',
   prediction:opts(2,'Is all sunlight arriving at a meadow retained as plant production?','No, only a fraction is retained.|Yes, the entire input becomes new growth.|Only energy eaten by grazers reaches the meadow.','Some light leaves or heats the surroundings. Some captured energy supports plant respiration.','Identify the measured production term.'),
   reason:opts(1,'Why can less energy be retained at a higher feeding level?','Only part is consumed and retained.|Energy is created at every level.|Heat always returns as food.','Material left behind and energy transferred as heat can account for the difference.','Follow what each arrow measures.'),
   controls:[['Plant production in kJ',[20,40,60]],['Consumer share',['10%','20%','25%']]],
   trials:[[0,0,'Inspect the first production record.'],[2,0,'Compare larger plant production.'],[2,2,'Read a different retained fraction.']],
   film:[[1,0],[2,1],[2,0],[0,2]],
   observe(a,b){const p=20+20*a,q=p*[10,20,25][b]/100;
     return state(a,b,[['Incoming', '1,000 kJ'],['Net plant production',p+' kJ'],['Consumer production',q+' kJ'],['Plant production outside that share',(p-q)+' kJ']],
       'All values cover one fictional plot and interval. The stipulated consumer share is of net plant production. The missing share includes uneaten material, wastes and respiration. Transfer fractions vary.','Check the denominator before applying a percentage.',{p,q});},
   paint:({p,q},s)=>['Energy in one interval','Plant '+p+' kJ · consumer '+q+' kJ',
     valley(s)+dot(106,139,41,Gold)+tree(383,283,142)+walk(653,227,1.18,0,s)+
     arrow(173,147,307,206,Gold,12)+arrow(473,217,538,217,Cyan,4+q*.5)],
   guide:number('Net plant production is forty kJ and a consumer retains one quarter. Find consumer production.',10,'kJ','One quarter of forty is ten.','Use the plant production.')
 },(i,rev)=>{
   const n=i+5,t=i%3+2,h=rev?2:1;
   return specimen('A meadow record has '+(n*t*h)+' kJ of net plant production. One consumer retains one part in '+t+'. '+(rev?'A second level retains half that consumer production.':'There is no other measured level.'),
     number('What is retained at the final measured level?',n,'kJ','Apply each fraction to the preceding level.','Follow the sequence in order.'),
     opts(i,rev?'Could the remaining energy all be assigned to heat from the second consumer?':'Does this establish a universal transfer fraction?',rev?'No, several stages and unconsumed material are involved.|Yes, every difference comes from one consumer.|Yes, production is a heat measurement.':'No, this fraction belongs to one record.|Yes, every web must match.|Only when the total is large.',
       'A particular record does not specify every pathway elsewhere.','Read the boundary of the comparison.'));
 });
 lessons(42,{
   title:'A leaf changes address',goal:'Distinguish internal carbon transfers from exchanges across a boundary.',
   prediction:opts(1,'A leaf moves from a plant to soil within a plot. Does the move alone remove its carbon from that whole plot?','No, it moves between included stores.|Yes, all fallen leaves leave the plot.|Yes, carbon turns into energy.','The chosen region contains both stores.','Trace the border.'),
   reason:opts(0,'Which event moves carbon outside a plant-plus-soil region?','Carbon dioxide moves into the atmosphere.|A leaf falls onto the soil.|A root grows inside the region.','The atmosphere is outside the chosen boundary.','List included stores.'),
   controls:[['Boundary',['Plants only','Plants and soil']],['Leaf carbon in kg',[1,2,3]]],
   trials:[[0,0,'Read the plant store alone.'],[1,0,'Include the soil.'],[1,2,'Compare a larger internal transfer.']],
   film:[[1,0],[0,1],[0,2],[1,1]],
   observe(a,b){const f=1+b;
     return state(a,b,[['Air to plants','5 kg C'],['Plants to soil',f+' kg C'],['Soil to air','2 kg C'],['Selected stock change',signed(5-(a?2:f))+' kg C']],
       'All records refer to kilograms of carbon over one interval. The drawn border defines what is counted. A fallen leaf exports carbon from the plant store but stays inside a larger plant and soil boundary.','Read which arrows cross the selected boundary.',{f});},
   paint:({a,f},s)=>[a?'Plants and soil':'Plants alone','Air in 5 · leaf '+f+' · air out 2',
     rect(223,100,356,a?257:153,'#194839',16,Moss,5)+tree(383,238,119)+rect(247,286,307,51,'#846046',12,Gold)+
     arrow(91,159,274,159)+arrow(524,314,694,170,Gold)+diamond(454,176+131*s.glide,9+3*f,Moss)],
   guide:number('Five kg of carbon enter a plot, two leave and one moves between stores inside. Find the plot gain.',3,'kg C','Only crossings count toward the combined change.','Exclude internal transfers.')
 },(i,rev)=>{
   const n=2*i+9,k=i%4+2,f=i%3+1;
   return specimen('During one interval plants take in '+n+' kg C from air, pass '+f+' kg C to soil, and soil sends '+k+' kg C to air. No other transfers. '+(rev?'Include both stores.':'Count plants alone.'),
     number('What carbon gain belongs to the selected region?',n-(rev?k:f),'kg C','Subtract only arrows leaving the chosen region.','Decide if soil belongs inside.'),
     classify(i,'Does leaf transfer cross that boundary?','Yes, as export.|No, it is internal.|Yes, as input.',+rev,'Plant to soil leaves only the plant-only region.','Check the endpoints.'));
 });
 function waterPlot(s,d){
   return poly([[87,160],[294,292],[510,302],[694,132],[694,346],[87,346]],'#655647',Moss,4)+
     poly([[206-d*4,236-d*2],[574+d*3,236-d*2],[510,295],[294,287]],'#3583aa',Pool,3)+
     many(9,j=>line(181+j*33,104+51*s.glide,173+j*33,133+51*s.glide,Pool,6))+
     arrow(421,266,675,266,Cyan)+arrow(493,217,493,95,Gold);
 }
 lessons(43,{
   title:'Where the rain went',goal:'Reconcile rainfall, outflow, evaporation and storage in a basin.',
   prediction:opts(0,'A basin receives rain. Must its stored water increase?','No, outputs could match or exceed it.|Yes, rainfall always raises storage.|Only if the stream is visible.','Storage change depends on input minus all outputs.','Trace both outgoing paths.'),
   reason:opts(2,'Why include evaporation?','Water crosses the boundary as vapor.|Water becomes energy and disappears.|Evaporation supplies more rain to this same account.','Vapor leaving the basin removes stored water.','Check whether all exits are liquid.'),
   controls:[['Rainfall in m³',[6,10,14]],['Vapor loss in m³',[2,6,8]]],
   trials:[[1,1,'Find a balance.'],[0,1,'Read a loss from storage.'],[2,0,'Compare a gain.']],
   film:[[2,0],[1,0],[1,2],[1,1]],
   observe(a,b){const rain=6+4*a,v=[2,6,8][b],d=rain-v-4;
     return state(a,b,[['Start','20 m³'],['Rain',rain+' m³'],['Stream / vapor','4 / '+v+' m³'],['End',(20+d)+' m³'],['Storage change',signed(d)+' m³']],
       'The plot starts with twenty cubic metres. All figures are water-equivalent volumes over one interval. The only outputs are streamflow and vapor loss. No groundwater terms occur in this fictional record.','Check the storage change against all three transfers.',{rain,v,d});},
   paint:({rain,v,d},s)=>['Basin · '+rain+' m³ rain','Stream 4 · vapor '+v+' · end '+(20+d),waterPlot(s,d)],
   guide:number('A basin starts with twenty, gets six and loses two as vapor and four in a stream. Find the final volume.',20,'m³','Input matches combined output.','Keep the initial stock.')
 },(i,rev)=>{
   const n=i+9,k=i%4+2,d=[1,0,-1][(i+Number(rev))%3],v=n-k-d;
   return specimen('A basin starts with '+n+' m³. Rain adds '+n+' m³. Stream output is '+k+' m³.'+(rev?' Storage ends at '+(n+d)+' m³.':' Vapor output is '+v+' m³.')+' No other transfers.',
     number(rev?'Find evaporation.':'Find final storage.',rev?v:n+d,'m³','Opening storage and rain must equal final storage and both outputs.','Balance the same units.'),
     compare(i,'How does final storage compare with the opening volume?',d,'The sign of supply minus losses gives the direction.','Compare total output with rain.'));
 });
 lessons(44,{
   title:'The second tally',goal:'Balance food-web energy while keeping internal transfers out of the final sum.',
   prediction:opts(2,'A grazer receives energy and passes some to a hunter. Can both the entire grazer receipt and the hunter receipt be added as separate final destinations?','No, the passed share would count twice.|Yes, all arrows are final.|Only if the units are kJ.','A downstream receipt has already crossed the upstream link.','Follow the same share through both arrows.'),
   reason:opts(0,'What makes a complete final ledger?','Disjoint stores and outputs covering the input.|Every arrow regardless of overlap.|The number of species.','Each portion needs exactly one destination over the interval.','Avoid intermediate subtotals.'),
   controls:[['Grazer receipt in kJ',[30,45,60]],['Passed to hunter in kJ',[5,10,20]]],
   trials:[[0,0,'Read the first grazer split.'],[0,2,'Compare a larger onward transfer.'],[2,2,'Read a different upstream share.']],
   film:[[1,0],[2,0],[1,1],[0,2]],
   observe(a,b){const g=30+15*a,h=[5,10,20][b];
     return state(a,b,[['Input','100 kJ'],['Bypass',100-g+' kJ'],['Retained or dispersed by grazer',g-h+' kJ'],['Hunter share',h+' kJ'],['Sum of destinations','100 kJ']],
       'Of one hundred energy units, the portion bypassing the grazer remains in other stores or outputs. The grazer passes a specified portion onward. The remaining portion includes its own retained energy and losses as heat. Stop the account at the hunter receipt.','Compare the final buckets with the intermediate grazer total.',{g,h});},
   paint:({g,h},s)=>['Food web · 100 kJ in','Grazer passes '+h+' of '+g+' kJ',
     transfer(155,213,'Bypass',100-g,Cyan,s)+transfer(400,213,'Grazer',g-h,Gold,s)+transfer(645,213,'Hunter',h,Violet,s)+
     line(155,103,400,103,Gray,4)+arrow(155,103,155,166,Cyan)+arrow(400,103,400,166,Gold)+arrow(485,211,556,211,Violet)],
   guide:number('A grazer receives forty kJ and passes ten to a hunter. How much remains outside the hunter in this branch?',30,'kJ','Subtract the share passed onward.','Do not add the two receipts.')
 },(i,rev)=>{
   const h=i+6,r=(rev?4:3)+i%4,q=i%3+2,g=h*r,n=g-h;
   return specimen('A web receives '+(2*n+h)+' kJ. A grazer receives '+g+' kJ from this input and passes one part in '+r+' of its receipt to a hunter. '+(rev?'Of the grazer remainder, '+q+' kJ leaves as heat and all else stays with the grazer.':'The rest of that branch stays with the grazer.')+' The bypass never enters the branch.',
     number('What stays with the grazer?',n-(rev?q:0),'kJ','Subtract onward transfer and any stated heat from the grazer receipt.','Only use the grazer branch.'),
     number('If the full grazer receipt, hunter receipt and bypass are added, how much excess is counted?',h,'kJ','The hunter receipt is the grazer receipt divided by the stated number of parts. That energy has already passed through the grazer account.','Follow the internal transfer.'));
 });


 // Landscape maps. Empty cells separate adjacent patches in a one-dimensional transect.
 const blocks=bits=>(bits.match(/1+/g)||[]).length;
 const coarser=bits=>bits.match(/../g).map(v=>v.includes('1')?'1':'0').join('');
 const tiles=(bits,y,s)=>{
   const w=648/bits.length;
   return [...bits].map((on,j)=>{
     const x=76+w*j;
     return rect(x,y,w-5,78,on==='1'?'#2d5a4a':'#3f4151',9,on==='1'?Moss:Gray)+
       (on==='1'?tree(x+w*.48,y+66,54+3*s.glide):line(x+w*.35,y+51,x+w*.61,y+26,Gray,5));
   }).join('');
 };
 const woods=['11110000','11001100','10101010'];
 lessons(51,{
   title:'Woodland in pieces',goal:'Distinguish habitat area from fragmentation under a named adjacency rule.',
   prediction:opts(0,'A strip still has four wooded cells. Must they form a single continuous patch?','No, gaps can separate them.|Yes, four always connect.|Only the leaf color matters.','Area counts cells. Connectivity depends on their arrangement.','Locate the gaps.'),
   reason:opts(2,'Why state how cells connect?','A route depends on what counts as adjacent.|Every animal can cross any distance.|Counting cells determines every route.','The model assumes only uninterrupted side-by-side woodland.','Check the movement rule.'),
   controls:[['Map',['Single block','Two blocks','Four blocks']],['Inspection',['Area','Patches']]],
   trials:[[0,0,'Count the large block.'],[2,0,'Count the separated woodland.'],[2,1,'Inspect the gaps.']],
   film:[[0,0],[1,0],[2,1],[1,1]],
   observe(a,b){const v=woods[a];
     return state(a,b,[['Wooded cells',4],['Distinct patches',blocks(v)],['Largest patch',Math.max(...v.split('0').map(p=>p.length))],['Inspection',b?'Patch starts':'All occupied cells']],
       'The strip is one cell wide with no link between ends. Only immediately neighboring wooded cells connect. Each uninterrupted run is one patch. Real connectivity also depends on the animal and the surrounding landscape.','Count tree tiles first, then runs of neighboring trees.',{v});},
   paint:({v,b},s)=>[b?'Start of each patch':'Each wooded cell','One straight strip · no wrap',
     tiles(v,162,s)+many(8,j=>v[j]==='1'&&(!b||v[j-1]!=='1')?mark(114+81*j,277,b):'')+scan(99,331,592,s)],
   guide:number('Four trees occur in two adjacent pairs separated by a gap. How many patches?',2,'patches','Each pair is one run.','Look for uninterrupted runs.')
 },(i,rev)=>{
   const n=i+4,g=i%3+1,p=rev?g+2:g+1;
   return specimen('A linear strip has '+p+' separate runs of '+n+' wooded cells each. Gaps are open land. '+(rev?'A second record joins just the first two runs by adding one wooded cell between them.':'The ends do not connect.'),
     number('Wooded cells in the final record?',p*n+(rev?1:0),'cells','Add all wooded runs and any extra cell.','Area includes every occupied cell.'),
     number('How many connected patches remain?',p-(rev?1:0),'patches','Joining exactly two existing runs reduces their count by one.','Count separate stretches.'));
 });
 const routes=['No links','West to center','Both links'];
 function routesAt(a,b){
   let v=[8,0,0];
   for(let t=0;t<b;t++){
     const w=a>0?Math.min(2,v[0]):0,e=a===2?Math.min(1,v[1]):0;
     v=[v[0]-w,v[1]+w-e,v[2]+e];
   }
   return v;
 }
 lessons(52,{
   title:'The missing crossing',goal:'Compare local counts under alternate corridor maps with the same number of fictional walkers.',
   prediction:opts(2,'Does a connected map guarantee that every patch is occupied right away?','No, movement takes place over time.|Yes, all walkers arrive together.|Yes, a drawn line creates walkers.','A route permits movement without making it immediate.','Check the starting locations.'),
   reason:opts(1,'How could a local count rise without any valley-wide growth?','Walkers arrive from another patch.|Every walker is counted twice.|A link creates energy.','Transfers redistribute individuals within a closed map.','Add the patch counts.'),
   controls:[['Crossings',routes],['Frame',[0,1,2,3,4]]],
   trials:[[0,2,'Read the disconnected map at frame two.'],[1,2,'Compare a single crossing.'],[2,2,'Read the linked route.'],[2,4,'Advance the record.']],
   film:[[1,1],[1,2],[2,2],[2,4]],
   observe(a,b){const v=routesAt(a,b);
     return state(a,b,[['West / center / east',v.join(' / ')],['Valley total',v.reduce((x,y)=>x+y)],['Frame',b]],
       'This fictional movement game starts with eight walkers in the west. At each frame, up to two from the west and one from the center follow available links to the right. Both moves use the previous locations. No one crosses two links in one frame. No births, deaths or detection error occur.','Compare the maps at matching frames. Find when the east first becomes occupied.',{v});},
   paint:({a,b,v},s)=>[routes[a],'Frame '+b+' · '+v.join(' / '),
     many(3,j=>rect(47+j*252,126,198,183,'#245443',25,Moss)+tag(145+j*252,108,['West','Center','East'][j],Moss)+
       many(v[j],k=>walker(79+j*252+43*(k%4),180+74*Math.floor(k/4),.28,k%2)))+
     many(2,j=>a>j?arrow(244+j*252,216,297+j*252,216,Gold,9):tag(271+j*252,225,'×',Rose))+scan(110,345,580,s)],
   guide:number('In a closed valley of eight, west holds four and center holds three. How many are in the east?',1,'walker','Subtract both known patch counts from eight.','Each walker appears in one patch.')
 },(i,rev)=>{
   const n=2*i+9,w=i%4+3,e=1+i%2,z=rev?i%3+1:0;
   return specimen('A closed valley opens with '+n+' walkers in west, '+(e+3)+' in center and none in east. During the record '+w+' go west to center, '+times(e,'goes','go')+' center to east'+(rev?' and '+times(z,'returns','return')+' from center to west':'')+'. No other changes occur.',
     number('Find the final center count.',3+w-z,'walkers','Add incoming walkers to the initial center count and subtract every outgoing movement.','Check both borders of the center.'),
     number('Find the final valley total.',n+e+3,'walkers','Local moves leave the regional total unchanged.','Count initial animals once.'));
 });
 const cover=[[10,5],[55,10],[25,65],[65,15]];
 lessons(53,{
   title:'After a clearing',goal:'Read a changing vegetation community as a historical sequence with more than one possible trajectory.',
   prediction:opts(0,'A later photograph shows taller cover. What can this record establish?','Cover changed between recorded dates.|Every patch must follow this sequence.|The cause is known exactly.','A sequence can describe change without explaining every cause.','Separate observed events from universal claims.'),
   reason:opts(1,'Why keep the older and younger views on the same ground area?','Different sites can begin with different conditions.|It guarantees a single endpoint.|The dates become unimportant.','Repeated observations of the same patch track a time series.','Identify what is held fixed.'),
   controls:[['Record',['Opening','Later','Last']],['Patch',['A','B']]],
   trials:[[0,0,'Read the first opening.'],[2,0,'Compare the last A view.'],[2,1,'Check the same date in B.']],
   film:[[0,0],[1,0],[2,0],[2,1]],
   observe(a,b){const [low,tall]=cover[a+(a===2?b:0)];
     return state(a,b,[['Low plants',low+'%'],['Tall cover',tall+'%'],['Other ground',100-low-tall+'%']],
       'These are fictional successive photographs of two cleared patches with soil remaining. Every ground point has one assigned cover class. A later difference illustrates alternative paths after disturbance. It does not establish why they diverged.','Read change through time, then compare two patches at the same date.',{low,tall});},
   paint:({a,b,low,tall},s)=>['Patch '+'AB'[b]+' · '+['opening','later','last'][a],'Low '+low+'% · tall '+tall+'%',
     valley(s)+many(tall/5,j=>tree(149+j*43,262,109+j%3*21))+many(low/5,j=>tree(123+41*j,333,34,Moss))],
   guide:number('Exclusive cover is fifty percent low plants and twenty percent taller plants. What percentage remains?',30,'%','Subtract both shares from the full area.','Each point belongs to one class.')
 },(i,rev)=>{
   const n=i+10,z=i%3,k=(z-1)*(rev?3:2);
   return specimen('Cover records track the same patch of '+3*n+' tiles. Tall plants occur on '+n+' tiles at first. '+(rev?'In the last image '+(2*n-k)+' tiles lack tall cover.':'Later '+(n+k)+' tiles have tall cover.'),
     number(rev?'How many tiles have tall cover in the last image?':'How many tiles lack tall cover in the last image?',rev?n+k:2*n-k,'tiles','Where absence is recorded, subtract absent tiles from the patch total.','Use the same ground area.'),
     compare(i,'How does the final tall-cover share compare with the first?',k,'The denominator stays fixed, so comparing occupied counts suffices.','Compare the same patch over time.'));
 });
 const strips=['10110101','11000011','01111110'];
 lessons(54,{
   title:'A bridge made of pixels',goal:'Explain why a coarse habitat map can hide a gap visible at fine scale.',
   prediction:opts(2,'A coarse map marks a pair of tiles green when either contains trees. Can a gap disappear?','Yes, a green coarse cell can include bare ground.|No, every coarse cell is entirely wooded.|Only if no trees exist.','Combining two cells can hide an unoccupied member.','Check the aggregation rule.'),
   reason:opts(1,'Which record can establish continuous woodland at the finer scale?','The individual fine cells along the route.|Only the total coarse area.|A larger label font.','Connectivity depends on adjacent occupancy. Aggregation discards some information.','Inspect the path for gaps.'),
   controls:[['Strip',['A','B','C']],['Resolution',['Fine','Coarse','Overlay']]],
   trials:[[0,1,'Read A using the coarse view.'],[0,2,'Compare both scales.'],[1,2,'Read B at the same scales.']],
   film:[[2,0],[0,1],[0,2],[1,2]],
   observe(a,b){const fine=strips[a],wide=coarser(fine);
     return state(a,b,[['Visible resolution',['Fine','Coarse','Both'][b]],['Fine cells',b===1?'Hidden':fine],['Coarse cells',b===0?'Hidden':wide],['Separate patches',b===2?blocks(fine)+' fine / '+blocks(wide)+' coarse':blocks(b?wide:fine)]],
       'One means wooded and zero means bare. Combine adjacent pairs from the left without overlap. A coarse cell is wooded if either member is wooded. Patches are runs of adjacent wooded cells on the displayed strip.','Find a single coarse run hiding separate fine patches.',{fine,wide});},
   paint:({a,b,fine,wide},s)=>['Strip '+'ABC'[a],['Fine cells','Coarse cells','Fine above · coarse below'][b],
     (b!==1?tiles(fine,b===2?104:180,s):'')+(b!==0?tiles(wide,b===2?241:180,s):'')+scan(156,349,488,s)],
   guide:number('Fine cells read 10 01 11 00. Using any-tree pairs, how many coarse cells show trees?',3,'cells','Only the last pair lacks trees.','Group adjacent positions from the left.')
 },(i,rev)=>{
   const n=i+3,p=rev?'1001':'10',r=rev?n+1:n;
   return specimen('A straight strip repeats the block '+p+' exactly '+n+' times with no other gaps. One means trees. Pair from the left and mark a coarse cell green if either member is green.',
     number('How many separate fine patches?',r,'patches','For 10 each occupied cell stands alone. For 1001 the adjoining ends of consecutive blocks meet. Count runs, including the ends.','Write two consecutive blocks first.'),
     number('How many green coarse cells?',rev?2*n:n,'cells','Every two-cell pair has at least one tree here.','Count pairs, not runs.'));
 });
 // Imperfect detection, composition and a fictional matched comparison.
 const lens=(x,y,s)=>dot(x,y,87,'#071321c7',Gray,5)+dot(x,y,72,'#60dcee29',Cyan,3)+
    line(x+59,y+65,x+107,y+111,Gray,20)+line(x-58,y-41+82*s.glide,x+58,y-41+82*s.glide,Gold,4);
 lessons(61,{
   title:'More walkers or clearer views?',goal:'Use detection probability to distinguish expected sightings from abundance.',
   prediction:opts(1,'A camera sees twice as many walkers as before. Must abundance have doubled?','No, detection could have improved.|Yes, every animal is seen.|Yes, a record cannot change otherwise.','Counts depend on both the number present and the chance of detection.','Think about what can remain unseen.'),
   reason:opts(0,'Why call this a predicted average?','Individual observations can vary around it.|The model always returns an exact census.|The predicted number is a guaranteed minimum.','Expected counts average over many comparable observations. A particular count may differ.','Separate an expectation from an outcome.'),
   controls:[['Animals present',[4,8,12]],['Detection chance',['25%','50%','75%']]],
   trials:[[1,0,'Read eight walkers at low visibility.'],[1,1,'Improve only visibility.'],[2,0,'Compare a larger group in poorer view.']],
   film:[[1,0],[1,1],[2,1],[2,0]],
   observe(a,b){const n=4+4*a,p=(1+b)/4;
     return state(a,b,[['Actual population',n],['Detection chance',pct(p,1)],['Expected count',n*p],['Expected missed',n*(1-p)]],
       'Each animal can appear at most once in this fictional interval. Use the same detection probability for every walker and no false positives. Expected count equals abundance times detection probability. The illuminated icons illustrate this average.','Match one expected count using two combinations of population and detection.',{n,p});},
   paint:({n,p},s)=>['Expected sightings',n+' walkers · '+pct(p,1)+' chance',
     valley(s)+many(n,j=>'<g opacity="'+(j<n*p?1:.24)+'">'+walker(137+90*(j%4),143+76*Math.floor(j/4),.52,j<n*p?1:0)+'</g>')+lens(598,208,s)],
   guide:number('Eight walkers each have a one-quarter chance of appearing. Find the expected count.',2,'walkers','Multiply eight by one quarter.','Use probability as a fraction.')
 },(i,rev)=>{
   const n=4*(i+3),p=i%3+1,q=(i+1)%3+1;
   return specimen('Each animal can appear once. '+(rev?'The expected count is '+n*p/4+' with detection '+25*p+'%.':'There are '+n+' walkers.')+' Under a different light, detection is '+25*q+'%. Abundance is unchanged.',
     number('Expected count under the different light?',n*q/4,'walkers','Recover abundance by dividing an expected count by its detection fraction if needed. Then apply the different fraction.','The same animals remain.'),
     opts(i,rev?'Would one observed count divided by detection be an exact census?':'Does an improved view always mean a larger population?',rev?'No, a single observed count can fluctuate.|Yes, detection removes all uncertainty.|Yes, if detection is below one.':'No, the population can stay fixed.|Yes, clearer views create animals.|Only if every animal is marked.',
       'The relationship describes an expectation. Realized counts can vary.','Ask whether a mean or one observation is given.'));
 });
 const sets=[[4,2,2],[6,1,1],[4,4,0]];
 const distinct=v=>1-v.reduce((z,n)=>z+n*n,0)/v.reduce((a,b)=>a+b)**2;
 lessons(62,{
   title:'Beyond the species list',goal:'Distinguish richness from evenness using an explicit diversity index.',
   prediction:opts(2,'Two valleys each contain three species. Must their relative abundances be equal?','No, the same species count can hide unequal shares.|Yes, every species must be equally common.|Only if they are in one valley.','Richness counts represented species and leaves their abundances unspecified.','Compare the largest shares.'),
   reason:opts(0,'Why does a dominant species make repeated independent draws more likely to match?','A large share contributes a large squared probability.|All species have the same probability.|Rare species count more than common ones by definition.','With replacement each species contributes its squared share to the match probability.','Think of two independent draws.'),
   controls:[['Valley',['A','B','C']],['Measure',['Richness','Different-species chance']]],
   trials:[[0,0,'Count species in A.'],[1,0,'Compare richness in B.'],[1,1,'Read the different-species chance.'],[0,1,'Compare A under the same index.']],
   film:[[0,0],[1,0],[1,1],[0,1]],
   observe(a,b){const v=sets[a],r=v.filter(Boolean).length,D=distinct(v);
     return state(a,b,[['Species counts',v.join(' / ')],['Richness',r],['Selected measure',b?D:r],['Different-species chance',pct(D,1)]],
       'Each symbol type identifies a species in a complete census. Richness is the count of positive categories. For two independent draws with replacement, the Gini–Simpson index is one minus the sum of squared species shares. It gives the chance of different species.','Compare A and B, then inspect the missing category in C.',{v,r,D});},
   paint:({a,b,v,r,D},s)=>['Valley '+'ABC'[a],b?'Different species · '+pct(D,1):'Richness · '+r,
     valley(s)+v.map((n,j)=>many(n,i=>walk(136+95*i,125+j*91,.55,j,s))).join('')+
       v.map((n,j)=>box(681,116+j*91,n,[Cyan,Gold,Violet][j])).join('')],
   guide:number('A complete census lists four, four and zero animals across three named categories. Find richness.',2,'species','Only two species are present.','Exclude zero counts.')
 },(i,rev)=>{
   const n=i+2,k=(i+Number(rev))%3,v=[[2*n,n,n],[n,3*n,0],[n,0,n]][k];
   return specimen('A complete census has counts '+v.join(', ')+'. Draw twice independently with replacement. Use one minus the sum of squared shares for the probability of different species.',
     number('Find richness.',v.filter(Boolean).length,'species','Count only represented categories.','Check for zero entries.'),
     number(rev?'Probability that both draws match?':'Probability of different species?',rev?1-distinct(v):distinct(v),'probability','The match probability is the sum of squared shares. Its complement means different species.','Check which event was requested.'));
 });
 const match=(R,C,unc=0)=>({raw:R[1]-R[0],base:C[1]-C[0],expected:R[0]+C[1]-C[0],contrast:R[1]-R[0]-C[1]+C[0],unc});
 const comparison=(R,C,s,e=0)=>{
   const yy=v=>330-v*9;
   return panel(78,79,644,289)+tag(247,358,'Before')+tag(520,358,'After')+
      [R,C].map(([start,end],j)=>{
        const c=j?Gold:Cyan,x=215+j*32,z=511+j*32;
        const error=(x,y)=>e?line(x,y-e*9,x,y+e*9,c,4)+[-1,1].map(k=>line(x-15,y+k*9*e,x+15,y+k*9*e,c,4)).join(''):'';
        return line(x,yy(start),z,yy(end),c,6,j?'10 8':'')+error(x,yy(start))+error(z,yy(end))+mark(x,yy(start),j)+mark(z,yy(end),j)+
         tag(x-64+j*112,yy(start)+9,start,c)+tag(z-64+j*112,yy(end)+9,end,c);
      }).join('')+scan(203,99,380,s);
 };
 lessons(63,{
   title:'The missing season',goal:'Use a matched reference to describe a counterfactual while stating its assumption.',
   prediction:opts(1,'A count rises after a change to a patch. What is the missing comparison?','The same patch at that time without the change.|Its original name.|Only the final count.','We cannot directly observe both histories of the same patch.','Imagine the alternative season.'),
   reason:opts(2,'When can a nearby site help estimate that alternative?','When it plausibly reflects the change that would have happened anyway.|Whenever it has a larger count.|Only if its final count is zero.','A reference needs a credible common trend absent the change. Nearby location alone cannot establish one.','Check conditions and effort.'),
   controls:[['Restored after',[12,16,20]],['Reference after',[8,12,16]]],
   trials:[[1,0,'Check a stable reference.'],[1,1,'Inspect a rising reference.'],[1,2,'Compare an even larger reference rise.']],
   film:[[1,0],[1,2],[2,1],[0,1]],
   observe(a,b){const R=[10,12+4*a],C=[8,8+4*b],z=match(R,C);
     return state(a,b,[['Restored',R.join(' → ')],['Reference',C.join(' → ')],['Assumed shared change',signed(z.base)],['Counterfactual after',z.expected],['Observed minus counterfactual',signed(z.contrast)]],
       'Assume comparable detection and effort. Suppose that without the change the restored patch would have followed the reference’s absolute change. Add that change to the restored starting count. This counterfactual is an estimate.','Hold the restored record fixed while changing the reference.',{R,C});},
   paint:({R,C},s)=>['Two possible trajectories','Circle restored · diamond reference',comparison(R,C,s)],
   guide:number('A site starts at ten. Its reference rises by three. Under a shared additive trend, find the predicted site count without the change.',13,'sightings','Add three to the starting count.','Use the reference change.')
 },(i,rev)=>{
   const n=i+9,k=i%4+1,d=[-1,1,0][(i+Number(rev))%3],m=rev?-k:k;
   return specimen('A restored site moves from '+n+' to '+(n+m+d)+'. Its reference moves from '+(n+3)+' to '+(n+3+m)+'. Assume matched observation and a common additive trend without restoration.',
     number('Estimate the restored site’s final count without restoration.',n+m,'sightings','Add the reference change to the restored start.','Use a difference before adding.'),
     compare(i,'How is the observed endpoint relative to that estimate?',d,'The comparison asks whether the site exceeded the shared trend.','Use the restored endpoint.'));
 });
 lessons(64,{
   title:'Is the gain convincing?',goal:'Evaluate a matched before-and-after contrast against a stated error bound.',
   prediction:opts(2,'Both sites gain six sightings. What is the matched difference in changes?','Zero.|Six.|Twelve.','The same rise occurs at the comparison patch.','Subtract the two changes.'),
   reason:opts(1,'A positive contrast has a possible range including zero. Which interpretation fits the stated bounds?','Strictly positive change is unresolved.|A benefit is guaranteed.|A loss is guaranteed.','The bound still allows no difference. It is a range of possible values under assumptions.','Inspect the lower endpoint.'),
   controls:[['Reference after',[8,12,16,20]],['Each count uncertain by',[0,1,2]]],
   trials:[[0,0,'Inspect a stable reference.'],[1,1,'Allow one unit of error per count.'],[2,1,'Check equal changes.'],[3,0,'Read a larger reference rise.']],
   film:[[0,0],[1,0],[2,1],[1,2]],
   observe(a,b){const R=[12,20],C=[8,8+4*a],z=match(R,C,4*b),lo=z.contrast-z.unc,hi=z.contrast+z.unc;
     return state(a,b,[['Restored',R.join(' → ')],['Reference',C.join(' → ')],['Contrast',signed(z.contrast)],['Possible interval',signed(lo)+' to '+signed(hi)],['Strict direction',lo>0?'Positive':hi<0?'Negative':'Unresolved']],
       'Subtract reference change from restored change. The four count errors can each reach either extreme independently. Their absolute bounds add. This worst-case interval carries no probability level. Equal observation effort, comparable detection and a credible common trend are assumed.','Find where a nominal rise fails to establish a positive contrast.',{R,C,lo,hi});},
   paint:({R,C,b},s)=>['Error per count · ±'+b,'Circle restored · diamond reference',comparison(R,C,s,b)],
   guide:number('Each of four counts has absolute error at most two. Find the largest possible error in their signed contrast.',8,'sightings','All four errors may align after accounting for their signs.','Add absolute bounds.')
 },(i,rev)=>{
   const n=i+18,k=i%3+1,w=(rev?4:2)*k,j=(i+Number(rev))%3,d=[w+1,-w-1,w][j];
   return specimen('Restored counts go from '+n+' to '+(n+4+d)+'. Reference counts go from '+(n-2)+' to '+(n+2)+'. '+(rev?'Each count':'Each site’s change')+' has absolute error at most '+k+'. Allow simultaneous extremes. Subtract reference change from restored change. Assume comparable detection and trends.',
     number('Magnitude of the nominal contrast?',Math.abs(d),'sightings','Subtract the two gains and use the absolute value.','Do not discard signs before subtraction.'),
     classify(i,'Which direction survives every allowed error?','Strictly positive.|Strictly negative.|Neither strict direction.',j,
       'Add the individual error limits. An interval touching zero does not guarantee a strict sign.','Check how many terms carry the stated error.'));
 });
})(typeof window==='undefined'?globalThis:window);
