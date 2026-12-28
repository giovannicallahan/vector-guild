/* Evolution • A field atlas of imaginary gliders. Each mission is a deterministic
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
   const id='evol'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="650" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#325861"/><stop offset=".62" stop-color="#192941"/><stop offset="1" stop-color="#050914"/></radialGradient>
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
   const id='U04-P03-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Evolution',experiment,draw,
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
 const names='ABCD';

 function classify(i,ask,choices,k,why,hint){
   const parts=choices.split('|');
   return pick(i,ask,parts[k],...parts.filter((_,j)=>j!==k),why,hint);
 }

 const lessons=(id,m,caseStudy)=>run(id,{...m,transfer:i=>caseStudy(i,false),advanced:i=>caseStudy(i,true)});

 const shore=(x,y,r)=>{
   const band=seq(15,j=>[x-r+r*j/7,y-7-18*Math.sin(j*Math.PI/14)-7*Math.sin(j*1.9)]);
   return poly([...band,[x+.84*r,y+27],[x-.79*r,y+27]],'#5a5041')+curve(band,'#8ec99d',8)+
     many(3,j=>line(x-r+16*j,y+29+j*8,x+r-16*j,y+29+j*8,'#59aac8',3));
 };
 function animal(x,y,r,form=0,mark=false,wing=0){
   const tone=[Cyan,Gold,Violet,Rose][form],light=mark?Gold:White;
   return '<g transform="translate('+x+' '+y+') scale('+r+')">'+
     poly([[-52,-4],[-84,-12],[-95,5],[-54,17],[-15,4]],'#326678',tone,3)+
     poly([[-10,12],[-66,53],[-25,34],[13,18]],'#477084',tone,2)+
     '<ellipse rx="60" ry="27" fill="#233d50" stroke="'+tone+'" stroke-width="4"/>'+
     poly([[18,7],[-10,-28],[-62,-61-wing],[-54,-27],[-16,13]],'#294458',tone,4)+
     many(3,j=>line(-9+j*9,-2-j*6,-44+j*8,-31-j*6-wing*.53,tone,3))+
     poly([[42,-18],[77,-6],[48,5]],Gold)+dot(37,-13,25,tone,Deep,3)+dot(46,-20,9,Deep)+dot(49,-23,3,White)+
     (mark?diamond(5,7,14,light):dot(5,7,10,Deep,light,4))+
     (form===1?poly([[21,-31],[31,-55],[39,-35]],tone):form===2?line(44,-38,52,-59,tone,8):form===3?diamond(31,-40,9,Gold):'')+
     '</g>';
 }
 const glide=(x,y,r,s,form=0,mark=false)=>animal(x,y+4*Math.sin(2*Math.PI*s.f),r,form,mark,16*(s.glide-.5));
 const visitors=(x,y,n,k,s)=>many(n,j=>glide(x+(j%4)*72,y+Math.floor(j/4)*69,.36,s,j<k?1:0,j<k));
 const marker=(x,y,flag)=>flag?diamond(x,y,15,Gold):dot(x,y,10,Deep,Cyan,4);
 const tally=(x,y,n,k,dx=36)=>many(n,j=>marker(x+(j%6)*dx,y+Math.floor(j/6)*36,j<k));
 const clock=(x,y,s)=>dot(x,y,37,Deep,Gray,3)+many(12,j=>dot(x+30*Math.cos(j*Math.PI/6),y+30*Math.sin(j*Math.PI/6),2,White))+line(x,y,x+23*Math.sin(s.f*5),y-23*Math.cos(s.f*5),Gold,5)+dot(x,y,5,Cyan);

 const speech={
   11:'A thin line holds millions of years.|Today sits at the right edge.|Trace the older marks toward the left.|How much time lies between them?',
   12:'A cliff records layers of sediment.|The lower layer settled here first.|One layer is missing across the bay.|What part of the record survived?',
   13:'Two gliders share an unusual wing joint.|Look beneath the different feather patterns.|Their relatives carry clues about the past.|Does resemblance identify a direct ancestor?',
   14:'Two fossil dates arrive as ranges.|A point hides their uncertainty.|Lay both ranges on one timeline.|Can we tell which animal came first?',
   21:'Gliders gather on the same island.|Look at the marks on their wings.|Two observers see different parts.|Does one view capture all variation?',
   22:'A glider inherits a distinctive wing mark.|Dust can hide that mark from view.|Clear skies reveal the same animal again.|What could its offspring have inherited?',
   23:'Both groups appear in the first census.|A later generation has different proportions.|Compare descendants per original group member.|Did any individual choose its inherited mark?',
   24:'One animal changes its visible coat.|The rest of the island stays nearby.|Now look at the next generation.|Which record shows a population shift?',
   31:'Each marker represents one inherited copy.|The next generation draws by chance.|Watch how the proportions wander.|Would another history follow this path?',
   32:'A few gliders reach a new island.|Their marks reflect a small sample.|Compare them with the whole source population.|Was every variant bound to arrive?',
   33:'An island visitor crosses the water.|A visit alone leaves little evidence.|Look for inherited copies in later generations.|When does movement become gene flow?',
   34:'These islands start with equal frequencies.|One history rises while another falls.|Both follow the same chance rule.|What could the difference establish?',
   41:'A small crest marks two lineages.|Another feature appears in every relative.|Compare each with the ancestral drawing.|Which change groups a smaller branch?',
   42:'Trace two branches toward the root.|Their first meeting marks a shared ancestor.|Another pair meets farther back.|Which pair shares the younger branch point?',
   43:'A branch swings around its junction.|The order of tips now changes.|Follow each label back to its partner.|Has any relationship actually changed?',
   44:'Two trees share the same four labels.|The second drawing turns a branch.|Check every pair before deciding.|Which drawings tell the same history?',
   51:'Rising water separates two rocky shores.|Some gliders still cross the channel.|Compare visits with evidence of descendants.|Does distance prove complete isolation?',
   52:'Two groups meet after a long separation.|Their markings alone leave questions open.|Look at evidence of reproductive isolation.|What can this species concept conclude?',
   53:'Two distant branches have wide wings.|Each visits a windy cliff.|Older relatives lacked those wide wings.|Could the shape have appeared twice?',
   54:'Two gliders share a striking silhouette.|Their closest relatives look quite different.|Trace the trait on an independent tree.|Which similarities reflect a separate origin?',
   61:'One island shows a rising frequency.|Other histories include chance changes too.|Compare several independent island records.|Which explanation does this evidence challenge?',
   62:'Two marks often appear together here.|The island records were pooled.|Separate the observations by island.|Does the same pattern remain within each?',
   63:'The oldest branch has no surviving picture.|Two descendants show different states.|Try each state at the missing junction.|Can both histories fit equally well?',
   64:'A tree predicts a split between lineages.|A fossil adds a separate time limit.|Check which accounts fit both records.|What would change your conclusion?'
 };

 // One Ma is a million years before the present. Intervals are inclusive.
 const axis=(s,ma=12)=>{
   const px=t=>688-576*t/ma;
   return {px,body:line(110,314,690,314,White,5)+many(7,j=>line(112+j*96,304,112+j*96,325,Gray,4)+txt(112+j*96,360,ma*(6-j)/6,Gray,28))+scan(112,88,576,s)};
 };
 lessons(11,{
   title:'Across deep time',goal:'Use an age before present to order events and measure a duration.',
   prediction:opts(2,'Which fossil is older, five or eight million years before today?','Eight million years.|Five million years.|Both are the same age.','A larger age extends farther into the past.','Find the present first.'),
   reason:opts(1,'Why subtract the two ages to find the gap?','Both are measured back from the same present.|The older one is always exactly twice the younger.|The scale runs faster near today.','The two time spans overlap from the younger date to today.','Remove the shared span.'),
   controls:[['Fossil age in Ma',[5,7,9]],['Island age in Ma',[6,8,10]]],
   trials:[[0,0,'Compare five with six.'],[2,0,'Slide the fossil to nine.'],[2,2,'Check an older island.']],
   film:[[2,2],[0,2],[1,0],[2,0]],
   observe(a,b){const fossil=5+2*a,island=6+2*b;
     return state(a,b,[['Island formed',island+' Ma'],['Fossil age',fossil+' Ma'],['Gap',Math.abs(island-fossil)+' million years'],['Island already present?',island>fossil?'Yes':'No']],
       'Ma here means million years ago. Zero marks today. This fictional island first emerged at the stated time. An older fossil cannot record the animal living on that island before it existed.','Compare ages on one scale. Assume the fossil formed where the animal lived.',{fossil,island});},
   paint:({fossil,island},s)=>{const p=axis(s);
     return ['Millions of years ago',intro(s,'Past on left · present on right','Island '+island+' Ma · fossil '+fossil+' Ma'),
       p.body+line(p.px(island),155,p.px(island),306,Gold,3,'5 8')+shore(p.px(island),143,62)+
       line(p.px(fossil),250,p.px(fossil),306,Cyan,5)+animal(p.px(fossil),236,.53)];},
   guide:number('One record dates to nine Ma and another to four Ma. How long separates them?',5,'million years','Subtract four from nine.','Both use today as zero.')
 },(i,rev)=>{
   const n=i+7,k=i%3+(rev?3:1),early=(i+Number(rev))%2,F=early?n+k:n,B=early?n:n+k;
   return specimen('A glider fossil dates to '+F+' Ma. '+(rev?'The island rose '+(B-2)+' million years before an ash bed dated two Ma.':'The island first rose '+B+' Ma.')+' Assume the animal lived at this site.',
     number('Find the time between emergence and the fossil.',k,'million years','Find each age relative to today and take the absolute difference.','Older records have larger ages.'),
     classify(i,'Is the location chronologically possible?', 'Yes, the island already existed.|No, the fossil predates the island.|The dates cannot be compared.',F<B?0:1,
       'Being younger than the island is necessary for an original on-island record.','Compare the two events.'));
 });
 const cliff=(x,s,missing,focus)=>many(4,j=>{
   if(j===missing)return '';
   const y=138+62*(j-(j>missing&&missing>=0?1:0))+(missing>=0?62:0);
   const tone=['#436579','#635046','#4a736d','#584967'][j];
   return rect(x,y-39,256,58,tone,4,j===focus?Gold:Deep,4)+
     many(8,k=>line(x+65+k*21,y-26+j*3,x+77+k*21,y-27+j*3,Gray+'68',3))+
     tag(x+34,y+2,names[j],j===focus?Gold:White)+
     (j===focus?animal(x+151,y-6,.4,j):'');
 });
 lessons(12,{
   title:'A gap in the cliff',goal:'Read the sequence in an undisturbed stack and recognize missing evidence.',
   prediction:opts(0,'A stack of sedimentary layers is upright and undisturbed. Which layer was deposited first?','The lowest preserved layer.|The topmost layer.|The thinnest layer.','Later layers accumulated above earlier layers.','Check which material had to be present first.'),
   reason:opts(2,'A neighboring exposure lacks one layer. What could account for its absence?','Erosion or a gap in deposition.|Proof that no animals lived anywhere.|Time reversed on that shore.','A local rock record can have missing intervals.','Consider what was preserved.'),
   controls:[['Inspected bed',['A','B','C','D']],['Other shore',['Complete','Missing B','Missing C']]],
   trials:[[1,0,'Match B across the bay.'],[1,1,'Check a cliff without B.'],[2,1,'Compare the neighboring C beds.']],
   film:[[0,0],[3,0],[1,1],[2,2]],
   observe:(a,b)=>state(a,b,[['Oldest to youngest','D, C, B, A'],['Selected layer',names[a]],['Other shore',b&&a===b?'Missing':'Present']],
     'The strata are upright. Matching letters identify the same depositional interval. Assume no reworking of fossils. Thickness alone gives no exact duration. An absent layer leaves a gap in the local record.','Find which intervals have matching evidence.'),
   paint:({a,b},s)=>['Two preserved sections','Highlighted bed '+names[a],cliff(89,s,-1,a)+cliff(453,s,b||-1,a)+scan(132,362,536,s)],
   guide:opts(0,'From top to bottom the beds are A, B, C. Which is oldest in an upright stack?','C.|A.|All have equal age.','C is beneath both others.','Begin at the bottom.')
 },(i,rev)=>{
   const n=i+7,j=i%3+3,r=i%2?j+2:j-1;
   return specimen('Number '+n+' beds from youngest at the top to oldest at the bottom. A shell lies in bed '+j+' and a glider in '+r+'. No disturbance or reworking.'+(rev?' Bed one is absent across the channel.':''),
     number(rev?'At the second site, where does the same glider bed rank from the top?':'Where does the shell bed rank from the bottom?',rev?r-1:n+1-j,'rank','Removing a bed above shifts later ranks up one. Counting from the opposite end reverses the order.','Track positions, not thickness.'),
     classify(i,'Which fossil is older?','Shell.|Glider.|No ordering follows.',j>r?0:1,'A lower bed has a larger original top rank.','Use the complete section.'));
 });
 lessons(13,{
   title:'Beneath the wing pattern',goal:'Identify evidence for common ancestry and distinguish a relative from a direct ancestor.',
   prediction:opts(1,'Two living gliders share an unusual arrangement of wing bones. What could that support?','Inheritance from a shared ancestor.|Proof that one living species gave birth to the other.|A feature gained through effort.','Corresponding complex structures can be evidence of shared ancestry.','Compare underlying structures.'),
   reason:opts(0,'Why compare other relatives as well?','They help locate where a feature first appeared.|Every shared feature proves a direct ancestor.|More pictures eliminate every uncertainty.','A shared ancestral feature can be much older than a particular pair.','Look outside the pair.'),
   controls:[['Record',['Joint mark','Wing color']],['Third relative',['Different','Same joint','Same color']]],
   trials:[[0,0,'Inspect the joint mark.'],[0,1,'Find it in the third relative too.'],[1,2,'Compare wing color instead.']],
   film:[[0,0],[1,0],[0,1],[1,2]],
   observe:(a,b)=>state(a,b,[['A and B','Match in this record'],['Feature',a?'Wing color':'Joint mark'],['Also found in C?',b===a+1?'Yes':'No']],
     'A joint symbol stands for a hypothetical shared bone arrangement. Its appearance is inherited in this example. Similar color could arise separately. Even a shared joint cannot identify one living tip as another’s direct ancestor.','Check if the match is restricted to the pair.'),
   paint:({a,b},s)=>[a?'Compare wing color':'Compare the joint mark','Three living relatives',
     many(3,j=>glide(180+220*j,226,.91,s,j===2?(b===2?0:2):(a?0:j),j!==2||b===1)+tag(180+220*j,333,names[j]))+
     line(113,112,b===a+1?672:457,112,Gold,6)],
   guide:opts(1,'A wing feature occurs in all relatives including the root. Does it single out a pair?','No, it is shared more widely.|Yes, the leftmost pair.|Yes, the two youngest.','An ancestral feature can occur across the whole group.','Check the root state.')
 },ancestry);
 function ancestry(i,rev){
   const pair=['AB','BC','AC'][i%3],j=names.slice(0,3).split('').find(c=>!pair.includes(c));
   return specimen('In '+(i+3)+' illustrations of the same fossil collection, '+pair[0]+' and '+pair[1]+' share a derived joint. '+j+' and the root lack it. Assume one origin and no loss.'+(rev?' All three also share a stripe inherited from that root.':''),
     classify(i,'Which sister pair fits the joint?', 'A with B.|B with C.|A with C.',i%3,'A single gain explains the two marked descendants together.','Look for the shared derived feature.'),
     rev?opts(i,'Does the old stripe narrow this grouping further?','No, the root and all tips have it.|Yes, every stripe picks out a sister pair.|It proves all tips are direct ancestors.','An older shared character cannot distinguish the pair.','Compare the root.'):
       opts(i,'What is still unknown?','The exact time of the split.|Which records show the joint.|Whether the joint is in the root.','A relationship alone is not a date.','Check for a time scale.'));
 }
 const dateRange=(j,k)=>[j-k,j+k];
 const older=(a,b)=>a[0]>b[1]?0:b[0]>a[1]?1:2;
 const span=v=>v.join('–')+' Ma';
 lessons(14,{
   title:'Can we order the fossils?',goal:'Test a strict age ordering using the full uncertainty ranges of two fossil dates.',
   prediction:opts(1,'Two reported ages have different centers but overlapping ranges. Is strict order guaranteed?','No, compatible ages may coincide.|Yes, order the centers.|Yes, compare the range widths.','The whole possible range matters, including shared endpoints.','Try assigning the same date.'),
   reason:opts(0,'Which comparison proves A is strictly older?','The youngest possible A exceeds the oldest possible B in Ma.|Their ranges share a date.|A has the larger uncertainty.','Every age of A must exceed every age of B.','Look at the closest endpoints.'),
   controls:[['Center of A in Ma',[3,6,9]],['Half width in Ma',[1,2]]],
   trials:[[0,0,'Compare the separated intervals.'],[1,0,'Place the centers together.'],[2,1,'Inspect wide intervals.']],
   film:[[0,0],[2,0],[2,1],[1,1]],
   observe(a,b){const A=dateRange(3+3*a,b+1),B=dateRange(6,b+1);
     return state(a,b,[['A',span(A)],['B',span(B)],['Guaranteed order',['A older','B older','Unresolved'][older(A,B)]]],
       'Each horizontal bar is an inclusive interval of possible ages, with no additional probability model. Even touching at one endpoint allows equality. These fossils place animals in time without establishing a direct line of descent.','Find a setting that changes whether the strict order is known.',{A,B});},
   paint:({A,B},s)=>{const p=axis(s);return ['Possible ages in Ma','A '+span(A)+' · B '+span(B),
     p.body+[A,B].map((v,j)=>{const y=164+j*87,c=j?Gold:Cyan;return tag(64,y+10,names[j],c)+line(p.px(v[0]),y,p.px(v[1]),y,c,19)+diamond(p.px((v[1]+v[0])/2),y,17,White);}).join('')];},
   guide:opts(2,'A spans 7 to 9 Ma. B spans 5 to 7 Ma. Is A strictly older for every pair of possible dates?','No, both could be seven.|Yes, nine exceeds five.|Yes, the bars have equal widths.','Closed intervals include the common endpoint.','Test the shared date.')
 },(i,rev)=>{
   const n=i+12,j=(i+Number(rev))%3,k=i%4+(rev?2:1),h=rev?2:1,w=i%3+1,t=j===2?0:k,delta=w+h+t;
   const x=n+(j===1?-delta:delta),y=n,A=dateRange(x,w),B=dateRange(y,h);
   return specimen('Possible fossil ages in Ma are inclusive. '+(rev?'A has center '+x+' and half width '+w+'. B has center '+y+' and half width '+h+'.':'A spans '+A.join(' to ')+'. B spans '+B.join(' to ')+'.'),
     number('What is the smallest possible absolute gap?',t,'million years','Use the closest endpoints. A common date gives a gap of zero.','Build both intervals first.'),
     classify(i,'What is guaranteed?','A strictly older.|B strictly older.|Neither strict order.',older(A,B),'Strict ordering needs every possible pair to give the same comparison.','Larger ages are older.'));
 });


 // Wing marks and dust are fictional observations, never real trait data.
 const ledger=(s,n,k,l,m)=>{
   return panel(63,95,311,254)+panel(427,95,311,254)+tag(216,139,l)+tag(578,139,m,Gold)+
    visitors(115,207,8,n,s)+visitors(479,207,8,k,s);
 };
 const profile=(i,question,k)=>classify(i,question,'Higher.|Lower.|Equal.',k,
   'Compare each marked fraction after dividing by the total for its own group.','A larger count can come with a larger denominator.');
 const shift=(i,rev)=>{
   const n=i+5,k=1+i%3,j=i%3,r=rev?3:2,h=k*r+[1,-1,0][j];
   return specimen('In a complete census '+k+' of '+n+' fictional gliders carry an inherited mark. '+(rev?'In the next generation '+(n*r-h)+' of '+n*r+' lack it.':'In the next generation '+h+' of '+(n*r)+' carry it.')+' One older animal also darkened with age.',
     number('How many later carriers would preserve the earlier fraction?',k*r,'gliders','Apply the original fraction to the later group size.','Compare both generations at the later size.'),
     profile(i,'How is the actual later frequency relative to the original?',j));
 };
 lessons(21,{
   title:'A view from the headland',goal:'Tell variation in a population from the variation captured in a limited view.',
   prediction:opts(1,'A narrow view shows three animals with identical marks. Must every glider on the island match?','No, other animals may differ.|Yes, identical sightings guarantee uniformity.|Only if every animal is related.','A view can miss variants.','Which animals were outside the view?'),
   reason:opts(0,'Which observation establishes variation in the photographed group?','At least two different forms of the mark.|Repeated views of one individual.|Only the population size.','Different forms among individuals establish observed variation. They do not establish its cause.','Check the individuals separately.'),
   controls:[['Marked out of eight',[2,4,6]],['Window',['First four','Last four','All eight']]],
   trials:[[1,0,'Inspect the first four.'],[1,1,'Compare the last four.'],[1,2,'Open the complete record.']],
   film:[[0,2],[2,2],[1,0],[1,1]],
   observe(a,b){const m=2*(a+1),k=b===0?Math.min(m,4):b===1?Math.max(m-4,0):m,n=b===2?8:4;
     return state(a,b,[['Window count',n],['Marked in view',k],['Marked share',pct(k,n)],['Island share',pct(m,8)]],
       'The complete fictional census is sorted by mark. The two partial views are deliberately unrepresentative. Color plus a diamond identifies a marked glider. Differences can have inherited or environmental causes.','Check where a partial view hides variation.',{m,k,n});},
   paint:({b,m,k,n},s)=>['A sorted census',k+' marked in '+n+' visible',
     panel(92,87,616,270)+many(8,j=>glide(179+147*(j%4),162+126*Math.floor(j/4),.68,s,j<m?1:0,j<m))+
     (b===2?'':rect(101,b===0?225:95,598,122,'#081423f8',20,Gray)+tag(400,b===0?296:167,'Outside view',Gray))],
   guide:number('Two marked and six unmarked gliders appear. What percentage are marked?',25,'%','Two out of eight means one quarter.','Use the entire group.')
 },(i,rev)=>{
   const n=i+5,k=i%3+1,j=i%3+2;
   return specimen('Two nonoverlapping groups contain all island gliders. One has '+n+' animals with '+k+' marked. The other has '+(n+2)+' with '+(rev?n+2-j:j)+(rev?' unmarked.':' marked.'),
     number('How many are marked overall?',k+j,'gliders','Combine marked counts only. Convert unmarked to marked when necessary.','Use the total of each group.'),
     opts(i,rev?'Do two visible forms prove a genetic cause?':'Why check both groups?',rev?'No, surroundings can also affect appearance.|Yes, every visible difference is inherited.|Yes, every group must be uniform.':'Either view alone could miss variants.|Two observations eliminate all uncertainty.|One observation counts every animal.',
       'A census describes observed forms. It does not by itself separate inherited and environmental effects.','Ask what the observation measures.'));
 });
 lessons(22,{
   title:'Under the dust',goal:'Distinguish an inherited marker from a temporary change in appearance.',
   prediction:opts(1,'Dust hides a glider’s inherited mark. What follows about its inherited state in this story?','It still has the same state.|A new inherited variant must appear.|The mark became a different allele.','A covering can alter appearance while leaving the inherited state unchanged.','Look beneath the covering.'),
   reason:opts(0,'Can resemblance alone separate inheritance from a shared dusty habitat?','No, both could contribute.|Yes, relatives always match.|Yes, any covering must be inherited.','Shared conditions can produce a resemblance in the absence of a shared variant.','Separate what is seen from its cause.'),
   controls:[['Inherited mark',['Ring','Diamond']],['Surface',['Clear','Dusty','Clear again']]],
   trials:[[1,0,'Identify the uncovered mark.'],[1,1,'Inspect the same dusty animal.'],[1,2,'Read its original symbol again.']],
   film:[[1,0],[1,1],[1,2],[0,0]],
   observe:(a,b)=>state(a,b,[['Inherited symbol',a?'Diamond':'Ring'],['Visible symbol',b===1?'Hidden':a?'Diamond':'Ring'],['Same individual','Yes']],
     'The story supplies the inherited symbol independently. A dust patch affects only what an observer sees. Hiding a symbol neither changes an allele nor establishes what a real offspring would inherit.','Track a single glider through the three views.'),
   paint:({a,b},s)=>[['Before the dust','Dust cover','After the dust'][b],b===1?'Symbol obscured':'Mark visible',
     glide(408,244,2.04,s,0,a)+(b===1?many(41,j=>dot(416+Math.sin(j*3.7)*31,258+Math.cos(j*4.1)*29,16,'#a88963')):'')+clock(656,170,s)],
   guide:opts(2,'A temporary coat of mud makes the wings look dark. What has definitely changed?','Appearance.|Inherited state.|Species identity.','An observation about the surface alone concerns appearance.','Stick to what was observed.')
 },(i,rev)=>{
   const n=i*2+6,k=1+i%4,d=1+i%3;
   return specimen('Records confirm '+n+' inherited diamonds. '+k+' of those are hidden by dust.'+(rev?' A separate '+times(d,'ring carrier has','ring carriers have')+' a temporary painted diamond.':' The rest are visible.')+' No other diamond shapes appear.',
     number('How many diamond symbols are visible?',n-k+(rev?d:0),'symbols','Subtract hidden diamonds and count any visible lookalikes.','Count what the observer sees.'),
     opts(i,rev?'Which record separates lookalikes from inherited symbols?':'What persists through the dust event?',rev?'An independent record of inherited symbols.|Only the current surface image.|The total island area.':'The documented inherited state.|Visibility of every mark.|The original surface color everywhere.',
       'A temporary layer can conceal or imitate a visible mark.','Consider the source of the symbol.'));
 });
 lessons(23,{
   title:'A new generation',goal:'Connect differences in realized offspring numbers to representation in a later population.',
   prediction:opts(0,'Two groups start equally large. Their offspring inherit the family mark in this cartoon. Which group gains representation if all offspring belong to the later census?','The one with more offspring.|The one that wants the mark.|Neither, inherited shares can never change.','The later fraction follows the counted descendants.','Count the new generation.'),
   reason:opts(2,'Why compare descendants per original member when starting groups differ?','A larger group could have more descendants simply from its size.|All groups must be equal.|Only the largest individual matters.','Per-member averages compare groups on a common basis. A single observation can reflect chance.','Check the original group sizes.'),
   controls:[['Earlier diamonds',[2,4,6]],['Later diamonds',[2,4,6]]],
   trials:[[0,0,'Read matching shares.'],[0,1,'Inspect more marked descendants.'],[2,1,'Compare a different starting share.']],
   film:[[1,0],[1,2],[0,1],[2,1]],
   observe(a,b){const x=2+2*a,y=2+2*b;
     return state(a,b,[['Diamond descendants per parent',fix(y/x)],['Ring descendants per parent',fix((8-y)/(8-x))],['Diamond share',pct(x,8)+' → '+pct(y,8)]],
       'Each later icon copies one parental symbol without change. This is an abstract one-parent record of eight before and after. Unequal descendant counts can change representation without an individual acquiring a desired trait. One comparison cannot separate chance from systematic causes.','Compare the two descendant averages.',{x,y});},
   paint:({x,y},s)=>['Two censuses',pct(x,8)+' → '+pct(y,8),ledger(s,x,y,'Earlier','Later')],
   guide:number('Six marked descendants trace to three marked parents. Find their mean descendants per marked parent.',2,'per parent','Divide the marked descendant total by the original marked group size.','Use the relevant parent group.')
 },(i,rev)=>{
   const n=i+4,k=i%3+(rev?2:1),j=(i+Number(rev))%3,d=[1,-1,0][j],r=rev?2:1;
   return specimen('The one-parent record shows '+n+' diamond parents with '+n*(k+1)+' descendants and '+n*r+' ring parents with '+n*r*(k+1+d)+' descendants. Each descendant retains that parent’s symbol.',
     number('Find the mean ring descendants per ring parent.',k+1+d,'per parent','Use the ring group’s two counts.','Divide descendants by parents.'),
     profile(i,'How is the ring fraction among descendants compared with parents?',j));
 });
 lessons(24,{
   title:'A coat or a population?',goal:'Tell a temporary individual change from a shift in the frequency of an inherited variant.',
   prediction:opts(2,'One adult darkens during a season. Does that observation alone establish evolution of an inherited variant?','No, an individual change is insufficient.|Yes, every color change is evolution.|Yes, if the adult needs camouflage.','A frequency change across generations concerns a population.','Compare records at the same inherited marker.'),
   reason:opts(0,'Which evidence directly establishes a shift in inherited frequency here?','Different inherited proportions in complete successive generations.|One animal after a rainstorm.|A larger raw count with no totals.','Comparable proportions account for population size.','Use both the inherited counts and total copies.'),
   controls:[['Census',['Same adults','New generation','Larger generation']],['Surface',['Clear','Two symbols hidden']]],
   trials:[[0,0,'Read the original census.'],[0,1,'Hide two marks on the same adults.'],[2,1,'Compare a larger generation.'],[1,1,'Inspect a changed inherited share.']],
   film:[[0,0],[0,1],[2,0],[1,1]],
   observe(a,b){const n=[6,6,12][a],k=[3,5,6][a];
     return state(a,b,[['Original inherited share','3 of 6'],['Current inherited share',k+' of '+n],['Visible diamonds',k-2*b],['Inherited shift',a===1?'Yes':'No']],
       'Each glider represents one inherited copy in the story. Hidden symbols still count as inherited. Doubling both numerator and denominator preserves a fraction. Observing a shift alone does not identify its cause.','Track hidden and inherited symbols separately.',{n,k});},
   paint:({a,b,k,n},s)=>[['Same adults','New generation','Larger generation'][a],'Inherited '+k+' of '+n,
     glide(177,253,1.06,s,0,true)+tally(402,189,n,k,54)+(b?rect(377,159,100,58,'#9d8469',14)+tag(427,199,'?',White):'')+scan(364,300,334,s)],
   guide:opts(1,'A marked count changes from three of six to six of twelve. Has the inherited proportion changed?','No, both are one half.|Yes, it doubled.|Yes, it fell.','A larger raw count can leave the share unchanged.','Compare fractions.')
 },shift);


 // Four pre-drawn tapes permit exact offline replay. One digit indexes
 // one of eight copies in the previous frame, ordered diamonds first.
 const tapes=[["54710032","31310405","37031263","66055723","30734171"],["16375462","54243744","63750645","07614301","70027472"],["10252472","57656172","01540776","77623110","06610534"],["24600700","67272062","27725446","52056243","70031307"]];
 const history=index=>tapes[index].reduce((track,row)=>{
   const k=track.at(-1);
   return [...track,[...row].filter(c=>+c<k).length];
 },[4]);
 const generations=[0,1,2,3,4,5];
 const driftPlot=(A,B,j,s)=>{
   const x=i=>151+i*103,y=k=>316-k*25;
   const draw=(data,c,dash)=>data?curve(data.slice(0,j+1).map((v,i)=>[x(i),y(v)]),c,5,dash)+
     many(j+1,i=>dash?diamond(x(i),y(data[i]),10,c):dot(x(i),y(data[i]),9,c,Deep)):'';
   return panel(82,82,640,284)+many(5,i=>line(151,y(2*i),676,y(2*i),'#38516a',2))+
     tag(118,125,8)+tag(118,325,0)+many(6,i=>txt(x(i),353,i,Gray,28))+
     draw(A,Cyan,'')+draw(B,Gold,'9 8')+line(x(j),96,x(j),326,White,2,'6 11')+scan(158,91,490,s);
 };
 const replayNote='Each shape represents one inherited copy. Each generation samples eight copies with replacement from the previous eight. Every parental copy is equally likely on each draw. The four pre-drawn tapes were chosen to illustrate different histories. Replaying a tape repeats its evidence. These examples cannot estimate how often an outcome occurs.';
 lessons(31,{
   title:'The wandering mark',goal:'Replay neutral sampling and interpret genetic drift as a change in inherited frequencies by chance.',
   prediction:opts(1,'Every inherited copy has the same chance of being drawn. Must the next frequency match the current one?','No, a finite draw can differ.|Yes, fairness forces an exact split.|Yes, each parent must appear once.','Equal chances describe the rule. A finite result can fluctuate.','A copy may be drawn more than once.'),
   reason:opts(2,'Why does a rise in this neutral replay fail to establish an advantage?','All copies have the same drawing chance.|Only the diamond shape can be copied.|Animals chose the more useful shape.','The simulation includes chance alone. An increase in one history is consistent with that rule.','Read the sampling rule.'),
   controls:[['History',['A','B','C','D']],['Generation',generations]],
   trials:[[0,0,'Read the common starting share.'],[0,3,'Follow A through three generations.'],[1,3,'Replay B at generation three.']],
   film:[[0,0],[0,1],[0,3],[1,3]],
   observe(a,b){const v=history(a),k=v[b];
     return state(a,b,[['Generation',b],['Diamonds',k+' of 8'],['Frequency',pct(k,8)],['Counts so far',v.slice(0,b+1).join(' → ')]],
       replayNote,'Read generation horizontally and diamond count vertically. Replay from zero with another tape.',{v,k});},
   paint:({a,b,v,k},s)=>['Chance history '+names[a],'Generation '+b+' · '+k+' of 8',driftPlot(v,null,b,s)],
   guide:number('A fictional population has eight inherited copies, six of them diamonds. What percentage are diamonds?',75,'%','Six of eight is three quarters.','Use the whole generation as denominator.')
 },(i,rev)=>{
   const n=i+5,k=(rev?2:1)+i%3,d=(i+Number(rev))%2?1:-1;
   return specimen('A neutral replay starts with '+n+' diamonds among '+(2*n)+' copies. The next frame has '+(rev?n-d*k:n+d*k)+(rev?' rings.':' diamonds.')+' The total stays fixed.',
     number('How many copies separate the new diamond count from the starting count?',k,'copies','Recover the diamond count from the total when only rings are shown. Take the absolute change.','Use both frames.'),
     classify(i,'What does this one neutral history illustrate?','A chance rise.|A chance fall.|Evidence of deliberate change.',d>0?0:1,'Sampling alone can produce a change in either direction.','Identify which shape was counted.'));
 });
 lessons(32,{
   title:'The first landing',goal:'Compare a small founding group with the population it came from.',
   prediction:opts(0,'Half the source animals carry diamonds. Must a founding group of four include two?','No, a small group may differ.|Yes, every small group is exactly representative.|Yes, all groups must be identical.','Founders can carry an unrepresentative subset of variants.','Imagine four source animals with the same mark.'),
   reason:opts(1,'Why can a mark be absent at first landing?','None of the founders carried it.|The island removed every mark on arrival.|A founder intentionally changed it.','The founder effect concerns which inherited copies happened to reach the new population.','Inspect the gathered group.'),
   controls:[['Four founders',['Rings only','One diamond','Equal','Three diamonds']],['View',['Source and party','New island']]],
   trials:[[2,0,'Inspect a representative party.'],[0,0,'Compare a party lacking diamonds.'],[0,1,'Read the first island record.']],
   film:[[2,0],[1,1],[1,0],[0,1]],
   observe:(a,b)=>state(a,b,[['Source', '4 of 8'],['Founders',a+' of 4'],['Founding share',pct(a,4)],['Missing source variant',a?'None':'Diamond']],
     'A ring or diamond represents one copy in this story. The source census was taken before departure. The small group is a subset of distinct animals. The landing record is not a forecast of the island’s future.','Find a group that differs from the source even before a later generation.'),
   paint:({a,b},s)=>[b?'First island record':'Source and founders','Founding share '+pct(a,4),
     (b?glide(205,199,1.28,s,0,a>0):visitors(109,164,8,4,s))+shore(209,282,143)+
     visitors(471,208,4,a,s)+shore(579,282,146)+arrow(357,145,438,145,Gold)],
   guide:number('One of four founders carries a diamond. Find its frequency as a percentage.',25,'%','One quarter equals twenty-five percent.','Use only the founding party.')
 },(i,rev)=>{
   const n=i+20,k=i%3+1,j=i%3,g=k*2+[1,0,-1][j],m=n*4;
   return specimen('A source census has '+n+' marked among '+m+' animals. A party contains '+(rev?g*2:g)+' marked among '+(rev?16*k:8*k)+' founders.'+
      (rev?' The count includes all founders.':' No variants change at landing.'),
     number('How many marked founders would match the source fraction?',rev?4*k:2*k,'animals','The source is one quarter marked. Compare the party at its own size.','Use the source fraction.'),
     classify(i,'How does the founding fraction compare?','Higher.|Equal.|Lower.',j,'Compare the count present with the count expected for an exactly representative party.','The total differs between the two groups.'));
 });
 lessons(33,{
   title:'Beyond a visit',goal:'Use inherited contributions to distinguish a visitor from evidence of gene flow.',
   prediction:opts(2,'A visitor crosses a channel and returns. Does that sighting alone show that inherited variants entered the next generation?','No, crossing alone is insufficient.|Yes, movement always changes allele frequencies.|Yes, swimming changes the inherited symbol.','Migration and inherited contributions are different observations.','Check later inherited records.'),
   reason:opts(1,'Can gene flow occur while the total diamond fraction stays unchanged?','Yes, arrivals can have the same frequency as residents.|No, every entry must alter that fraction.|Only if variants have no names.','Contributions can change ancestry even when proportions match.','Distinguish origin from state.'),
   controls:[['Visitor symbols',['Two rings','Mixed','Two diamonds']],['Contribution',['Visit only','Inherited copies']]],
   trials:[[1,0,'Follow a visit with no contribution.'],[1,1,'Read matching inherited shares.'],[2,1,'Inspect a different visitor pair.']],
   film:[[0,0],[2,0],[1,1],[2,1]],
   observe(a,b){const n=b?8:6,k=b?3+a:3;return state(a,b,[['Local contribution','3 diamonds in 6'],['External inherited copies',b?2:0],['Later diamond share',pct(k,n)],['Gene flow shown?',b?'Yes':'No']],
     'The fictional later cohort has six local copies and either zero or two inherited copies from another island. A visit by itself contributes nothing in this record. The symbols identify variant state, while the separate outline identifies origin.','Compare an unchanged share with and without external ancestry.',{n,k});},
   paint:({a,b,k,n},s)=>[b?'Inherited contributions':'Visit only','Later share '+k+' of '+n,
     shore(182,269,127)+glide(112+26*s.glide,186,.57,s,1,a>0)+glide(213+26*s.glide,175,.57,s,0,a>1)+
     panel(352,118,352,220)+tally(397,184,6,3,50)+rect(438,233,179,65,Deep,10,b?Gold:Gray)+
     (b?tally(489,264,2,a,77):tag(527,275,'None',Gray))+arrow(286,206,330,206,Gold)],
   guide:number('Three of six local copies and one of two external copies are diamonds. Count diamonds in the combined group.',4,'copies','Add the diamond counts across origins.','Check which counts refer to diamonds.')
 },(i,rev)=>{
   const n=i+4,j=i%3,d=[0,1,-1][j],k=rev?3:2,v=k+d;
   return specimen('A later cohort has '+n+' local diamond copies and '+n+' local rings. It also has '+(2*k)+' inherited copies from elsewhere, including '+(rev?times(k-d,'ring','rings'):times(v,'diamond','diamonds'))+'.',
     number('How many diamonds are represented altogether?',n+v,'copies','Include both origins after identifying each state.','External rings and diamonds add to the external total.'),
     classify(i,'Which interpretation fits the original local half share?','Gene flow with unchanged share.|Gene flow with increased diamond share.|Gene flow with decreased diamond share.',j,
       'Outside contributions establish gene flow. Their composition determines the direction of change relative to half.','A matched share can hide an external contribution.'));
 });
 lessons(34,{
   title:'Across two islands',goal:'Compare distinct neutral histories while separating an endpoint difference from evidence of selection.',
   prediction:opts(0,'Two separate island replays share starting counts and a sampling rule. Must their endpoints match?','No, separate draws can differ.|Yes, the rule forces identical outcomes.|Yes, the islands must exchange copies.','Independent chance histories can diverge from identical starts.','Check which draws were shared.'),
   reason:opts(1,'Does a larger endpoint gap by itself prove different selective pressures?','No, chance alone can create a gap.|Yes, any gap proves selection.|Yes, every difference requires intention.','The supplied histories use a neutral model. Distinguishing explanations would require additional evidence.','Identify what the model allows.'),
   controls:[['Compare',['A and B','A and C','B and D']],['Generation',generations]],
   trials:[[0,0,'Read the shared start.'],[0,4,'Inspect A and B at frame four.'],[2,4,'Compare B and D there.']],
   film:[[0,0],[0,2],[2,4],[1,5]],
   observe(a,b){const [x,y]=[[0,1],[0,2],[1,3]][a],A=history(x),B=history(y);
     return state(a,b,[['Circles · '+names[x],A.slice(0,b+1).join(' → ')],['Diamonds · '+names[y],B.slice(0,b+1).join(' → ')],['Gap in percentage points',fix(12.5*Math.abs(A[b]-B[b]))]],
       replayNote+' In this graph circular points and diamond points distinguish traces. Both plot counts of the same inherited variant.','Compare intermediate histories even when endpoint counts agree.',{A,B,x,y});},
   paint:({A,B,x,y,b},s)=>['Island '+names[x]+' and '+names[y],'Frame '+b+' · '+A[b]+' vs '+B[b]+' copies',driftPlot(A,B,b,s)],
   guide:number('One island ends at six of eight and another at two of eight. Find the absolute gap in percentage points.',50,'percentage points','Subtract twenty-five percent from seventy-five percent.','Compare proportions before subtracting.')
 },(i,rev)=>{
   const n=i+6,k=(rev?3:1)+i%4,j=(i+2*Number(rev))%3,d=[1,-1,0][j],a=n+d*k,b=n*(rev?2:1);
   return specimen('Two chance histories start at half diamonds. A ends with '+a+' diamonds among '+2*n+' copies. B ends with '+b+(rev?' rings among ':' diamonds among ')+2*b+' copies.',
     number('How far is A from its own half-share count?',Math.abs(a-n),'copies','Compare the observed A count with half the A total.','Work within A first.'),
     classify(i,'Compare final diamond frequencies.','A is higher.|B is higher.|The frequencies match.',j,'Normalize counts by each island total. A single comparison does not establish selection.','Check the denominator and shape in each record.'));
 });

 // Each tree is rooted. Pairs sharing a node are sisters regardless of orientation.
 const topology=['ABCD','ACBD','ADBC'];
 const partner=(j,k)=>topology[j][topology[j].indexOf(k)^1];
 const rotate=(order,index)=>{
   const [a,b,c,d]=order;
   return [order,b+a+c+d,c+d+a+b,d+c+b+a][index];
 };
 const pairText=order=>order[0]+' + '+order[1]+'   ·   '+order[2]+' + '+order[3];
 function tree(order,s,x=93,w=440,high='',dates=null){
   const root=x+20,tip=x+w*.75,ys=[111,185,260,334],Y=[148,297];
   const nodes=dates?dates.map(t=>tip-(tip-root)*t/10):[x+w*.36,x+w*.36];
   return line(root,148,root,297,Gray,5)+line(x-31,222,root,222,Gray,6)+
     many(2,j=>{
       const n=nodes[j],y=Y[j],c=high.includes(order[2*j])&&high.includes(order[2*j+1])?Gold:Gray;
       return line(root,y,n,y,c,6)+line(n,ys[2*j],n,ys[2*j+1],c,6)+
         many(2,k=>{const i=2*j+k,label=order[i],color=high.includes(label)?Gold:Cyan;
          return line(n,ys[i],tip,ys[i],color,5)+dot(tip,ys[i],8,color)+
            tag(tip+34,ys[i]+10,label,color)+animal(tip+99,ys[i]+4,.39,names.indexOf(label),high.includes(label),j===0?12*s.glide:0);
         })+dot(n,y,dates?22:10,dates?Deep:c,c,3)+(dates?tag(n,y+11,dates[j],White):'');
     })+beacon(root,222,Violet)+dot(root,222,13+15*s.glide,'none',Violet,2);
 }
 lessons(41,{
   title:'A new crest',goal:'Compare a shared derived character with a feature already present in the ancestor.',
   prediction:opts(2,'A and B alone have a new inherited crest. The root lacked it. With one origin and no loss, what can the crest identify?','A branch containing A and B.|Which living animal is oldest.|An exact fossil age.','A change on the common stem can be inherited by both.','Find the descendants of the changed branch.'),
   reason:opts(1,'Why is an older feature found in every tip less informative about the closest pair?','It is compatible with every pairing.|It always selects the two left labels.|It means no divergence occurred.','Features inherited from the deeper root may occur throughout the group.','Compare presence across tips.'),
   controls:[['Derived crest',['A and B','A and C','A and D']],['Overlay',['Derived crest','Old stripe']]],
   trials:[[0,0,'Locate the crest on A and B.'],[0,1,'Compare the older stripe.'],[1,0,'Try an alternate history.']],
   film:[[0,0],[0,1],[1,1],[2,0]],
   observe(a,b){const group=b?'ABCD':topology[a].slice(0,2);
     return state(a,b,[['Root',b?'Present':'Absent'],['Marked tips',group],['Groups a specific pair?',b?'No':'Yes']],
       'The four fictional tips are living lineages. Diamonds indicate the chosen feature. Assume the derived crest arose once and was never lost. The older stripe predates the root and is retained throughout.','Trace the branch leading only to the marked tips.',{group});},
   paint:({a,b,group},s)=>[b?'An ancestral stripe':'A derived crest','Marked tips · '+group,tree(topology[a],s,164,524,group)],
   guide:opts(1,'Only C and D carry a derived mark that arose once without loss. Which pair belongs under that change?','C and D.|A and B.|A and D.','Follow the descendants of the change.','Identify the marked tips.')
 },(i,rev)=>{
   const j=i%3,xy=topology[j].slice(0,2),uv=topology[j].slice(2);
   return specimen('The root lacks a crest. Across '+(i+2)+' independent drawings of this same tree, '+(rev?uv+' are the only tips without it.':xy+' are the only tips with it.')+' Assume one gain, no losses and four tips A through D.',
     classify(i,'Which pair inherited the gain?','A and B.|A and C.|A and D.',j,'With a single change the marked tips share the changed branch.','Locate the two marked tips.'),
     opts(i,rev?'Could two independent gains weaken this grouping argument?':'Do repeated drawings provide independent evolutionary evidence?',rev?'Yes, similar marks could arise separately.|No, independent gains are one gain.|No, the older stripe proves the pair.':'No, they depict one history.|Yes, every copy is a new history.|Only if labels move.',
       'The interpretation depends on the history of the character and independence of the evidence.','Check the assumptions.'));
 });
 lessons(42,{
   title:'Where paths meet',goal:'Identify the most recent common ancestor on a time-labeled rooted tree.',
   prediction:opts(0,'Two paths from living tips join at four Ma and then meet a third at nine Ma. Which marks the first pair’s most recent common ancestor?','The four Ma junction.|The nine Ma junction.|The first tip itself.','Trace toward the past until the two paths first meet.','Start from the tips.'),
   reason:opts(2,'Why can the oldest common ancestor be the wrong answer?','The pair may share a more recent branch point.|All nodes are the same age.|Every living lineage is an ancestor.','Multiple ancestral nodes may be shared. The nearest one is most recent.','Follow both paths before choosing.'),
   controls:[['Trace pair',['A and B','A and C','C and D']],['A–B split in Ma',[2,4,6]]],
   trials:[[0,0,'Find the first A–B junction.'],[1,0,'Trace A and C back.'],[0,2,'Move the A–B split farther back.']],
   film:[[0,0],[0,1],[1,1],[2,2]],
   observe(a,b){const dates=[2+2*b,4],pair=['AB','AC','CD'][a],age=[dates[0],10,4][a];
     return state(a,b,[['Root age','10 Ma'],['A–B split',dates[0]+' Ma'],['C–D split','4 Ma'],['Selected common ancestor',age+' Ma']],
       'All tips are from today. Older nodes are leftward. The root joins the AB and CD groups ten million years ago. The first shared node is the most recent common ancestor of the two highlighted tips.','Hold a pair fixed while moving one node.',{dates,pair,age});},
   paint:({dates,pair,age},s)=>['Root 10 Ma · tips today',intro(s,'Trace '+pair,pair+' · common node '+age+' Ma'),tree('ABCD',s,109,676,pair,dates)],
   guide:number('The two sister lineages C and D split at four Ma, with the deeper root at ten Ma. Give their most recent shared age.',4,'Ma','Their paths join at the four Ma node.','Find their first meeting.')
 },(i,rev)=>{
   const j=i%3,t=i+5,m=['AB','AC','CD'][j],ages=[t,t+7,t+2];
   return specimen('The tree has sister pairs AB and CD. AB split '+t+' Ma. CD split '+(t+2)+' Ma. Their deeper root dates to '+(t+7)+' Ma. All tips are living.',
     number(rev?'With branch length in time, how many million years along the combined path between '+m[0]+' and '+m[1]+'?':'Find the age of the most recent common ancestor of '+m[0]+' and '+m[1]+'.',ages[j]*(rev?2:1),rev?'million years':'Ma',
       'Each living tip is one shared-node age away from the junction. A full tip-to-tip path traverses both sides.','Find their first shared node.'),
     classify(i,'Does this tip-to-tip path pass through the root?','No, their pair node suffices.|Yes, the path connects opposite root branches.|All paths always pass through the root.',Number(j===1),'Only paths joining different sister groups pass through the root.','Identify the two groups.'));
 });
 const rotations=['Original','Flip first pair','Swap main branches','Flip all'];
 const partners=(i,rev)=>{
   const j=i%3,base=topology[j],order=rotate(base,1+i%3),tip=rev?'C':'A',other=partner(j,tip);
   const choices=names.split('').filter(c=>c!==tip);
   return specimen('A museum has '+(i+3)+' drawings following repeated rotations of one four-tip tree. The current drawing shows paired branches '+pairText(order)+'. '+(rev?'Both pairs reverse and the two blocks exchange places.':'The root turns once.'),
     classify(i,'Which tip is still sister to '+tip+'?',choices.join('|'),choices.indexOf(other),'A rotation changes the embedding while preserving the paired branches.','Find the other label in the same pair.'),
     opts(i,rev?'What would genuinely change this topology?':'Can the first label change without altering the tree?',rev?'Moving one tip to a different sister pair.|Turning both junctions.|Redrawing with different colors.':'Yes, turning the root exchanges blocks.|No, the first tip fixes the root.|Only if a lineage disappears.',
       'Sister membership stays fixed under rotation.','Compare branch membership rather than page position.'));
 };
 lessons(43,{
   title:'Turn the junction',goal:'Rotate the branches while preserving their relationships.',
   prediction:opts(1,'A drawing flips the two descendants of a node. What happens to their shared ancestry?','It stays the same.|The top descendant becomes an ancestor.|A new lineage appears.','Turning a node swaps the order on the page.','Check the connections.'),
   reason:opts(2,'What should you compare across two rotated drawings?','Groups descended from the same nodes.|The label nearest the top margin.|Only the longest drawn segment.','Topology is defined by connections.','Trace each branch backward.'),
   controls:[['Rotation',rotations],['Follow tip',['A','C']]],
   trials:[[0,0,'Trace A from the original view.'],[1,0,'Flip the first pair.'],[2,0,'Exchange the two main branches.']],
   film:[[0,0],[1,0],[3,1],[2,1]],
   observe(a,b){const order=rotate('ABCD',a),k=b?'C':'A';
     return state(a,b,[['Top to bottom',order],['Follow',k],['Sister',partner(0,k)],['Groups','AB and CD']],
       'A rotation exchanges entire descendant branches without moving a tip across a junction. Each side of the root in this four-tip tree contains one sister pair. The lines do not encode time.','Find the same sister across all orientations.',{order,k});},
   paint:({order,k},s)=>['Follow '+k,order.split('').join(' · '),tree(order,s,159,518,k)],
   guide:opts(1,'AB and CD are sisters in pairs. A root flip places CD first. Which tip is sister to A?','B.|C.|D.','The flip keeps each pair together.','Track labels before and after.')
 },partners);
 lessons(44,{
   title:'Same tree, different order',goal:'Test equivalence by comparing all branches in two rooted four-tip trees.',
   prediction:opts(2,'Is a matching list of tip labels enough to establish equal relationships?','No, the connections must match.|Yes, names determine branching.|Yes, any four tips form one topology.','The same tips permit multiple branching arrangements.','Compare which tips share their nearest node.'),
   reason:opts(0,'For these balanced trees, why does a changed sister pair matter?','Rotation alone cannot change a sister pair.|All tips are direct ancestors.|Only line color matters.','A different sister identifies a different split.','Compare connections at the nearest node.'),
   controls:[['Candidate groups',['AB and CD','AC and BD','AD and BC']],['Right drawing',rotations]],
   trials:[[0,0,'Compare the same tree.'],[0,3,'Flip all right branches.'],[1,3,'Keep the turn and change one pairing.']],
   film:[[0,0],[0,3],[2,3],[1,0]],
   observe(a,b){const order=rotate(topology[a],b);
     return state(a,b,[['Left sisters','AB and CD'],['Right sisters',pairText(order)],['Same topology?',a?'No':'Yes']],
       'Each listed pair shares a recent node. AB and BA describe the same sister pair. In this restricted set of rooted trees two identical unordered pairs determine the same topology.','Follow A on each side and verify the remaining pair.',{order});},
   paint:({order},s)=>['Compare both drawings','Read branches from left to right',tree('ABCD',s,62,282,'A')+tree(order,s,448,282,'A')],
   guide:opts(0,'Are BA with DC and AB with CD the same paired tree?','Yes.|No.|Only if all tips have identical traits.','Both pairs are unchanged after reversing their order.','Ignore the order within pairs.')
 },(i,rev)=>{
   const k=i%3,q=(k+(i%2?1:0))%3,f=rotate(topology[k],i%4),g=rotate(topology[q],(i+1)%4),tip=rev?f[2]:'A';
   const options=[...names].filter(v=>v!==tip),t=partner(q,tip);
   return specimen('A collection contains '+(i+3)+' copies of the first paired tree, '+pairText(f)+'. The second shows '+pairText(g)+'. '+(rev?'Imagine reversing the order of every pair and swapping the two blocks.':'Each pair shares a node.'),
     classify(i,'Who is sister to '+tip+' in the second tree?',options.join('|'),options.indexOf(t),'Find the other tip at the nearest common node.','Track a named tip.'),
     classify(i,'Can rotation alone account for the difference?','Yes, both paired sets match.|No, the pairs differ.|The number of copies determines it.',k===q?0:1,'Compare both unordered sister sets. Copies do not add new relationships.','Ignore page order.'));
 });

 // Isolation and convergence through supplied records of fictional lineages.
 function strait(a,b,s){
   const gap=68+a*65;
   return poly([[0,357],[800,357],[800,258],[0,258]],'#205579')+shore(400-gap-63,252,113)+shore(400+gap+63,252,113)+
    glide(400-gap-56,181,.78,s,0,false)+glide(400+gap+62,181,.78,s,3,true)+
    (b?arrow(400-gap,133,400+gap,133,Gold,5)+beacon(400-gap+gap*2*s.glide,133):'')+
    many(4,j=>line(313+17*j+20*s.glide,304+j*16,406+17*j+20*s.glide,304+j*16,Gray,3));
 }
 lessons(51,{
   title:'Across the channel',goal:'Separate a physical barrier from evidence of interrupted gene flow.',
   prediction:opts(0,'A channel separates two islands. Does this map prove that no inherited copies cross between groups?','No, geography alone is insufficient.|Yes, water guarantees isolation.|Yes, both islands are small.','A barrier can limit movement without preventing all exchange.','Check the evidence about the animals.'),
   reason:opts(2,'Which evidence goes beyond a visit?','A later island copy inherited from a visitor.|A new line on the map.|A longer distance scale.','A contribution to the local inherited pool is evidence of gene flow.','Follow the inherited marker.'),
   controls:[['Channel',['Narrow','Wide','Wider']],['Evidence',['Map alone','Visits','External inheritance']]],
   trials:[[0,0,'View the map without records.'],[2,0,'Widen the channel.'],[2,1,'Reveal a visit.'],[2,2,'Check inherited contributions.']],
   film:[[0,0],[1,1],[2,1],[2,2]],
   observe:(a,b)=>state(a,b,[['Map gap',times(1+a,'unit','units')],['Visit evidence',b?'Yes':'Unknown'],['Evidence of gene flow',b===2?'Yes':'Insufficient']],
     'These archived observations are independent of the illustrated width. A lack of evidence for exchange is different from proof of no exchange. Physical separation can reduce contact and does not by itself establish separate species.','Hold the map fixed while changing the record.'),
   paint:({a,b},s)=>[['Map alone','A visit recorded','External ancestry'][b],b===2?'An inherited link':'Check the evidence',strait(a,b,s)+(b===2?diamond(448,319,22,Gold):'')],
   guide:opts(1,'A glider flew over an island. Nothing else is known. Has gene flow been established?','No, inherited contribution is unknown.|Yes, the flight is sufficient.|Yes, the two islands have the same name.','Movement by itself is insufficient.','Check for later inherited evidence.')
 },(i,rev)=>{
   const n=i+5,k=(i+Number(rev))%3,j=rev?n-k:k;
   return specimen('Across '+n+' separate channel records, the count with '+(rev?'visits only':'an inherited contribution')+' is '+j+'. The others show '+(rev?'inherited contributions.':'visits only.'),
     number('How many records document gene flow?',k,'records','Count confirmed inherited contributions only.','Visits do not settle the question.'),
     classify(i,'Does the evidence exclude complete isolation over these records?','Yes, an inherited contribution is documented.|No, exchange remains unresolved.|The channel alone proves complete isolation.',k?0:1,
       'One confirmed contribution excludes complete isolation during the period. No confirmation under limited observation leaves the issue unresolved.','Look for a counterexample.'));
 });
 lessons(52,{
   title:'A boundary between lineages',goal:'Use a specified species concept and acknowledge the limits of appearance and geography.',
   prediction:opts(2,'Two glider groups differ in color. Does color alone establish reproductive isolation?','No.|Yes.|Only on small islands.','A visible trait alone cannot establish isolation.','Distinguish form from reproductive exchange.'),
   reason:opts(0,'Which evidence bears directly on the biological species concept for these fictional sexual animals?','Reproductive isolation between populations.|A different island name.|A single wing measurement.','This concept emphasizes actual or potential interbreeding and isolation from other such groups.','Look for population-level evidence.'),
   controls:[['Appearance',['Similar','Different']],['Long-term record',['Incomplete','Persistent exchange','Complete reproductive barrier']]],
   trials:[[1,0,'Start with appearance alone.'],[1,1,'Read the exchange record.'],[0,2,'Compare similar groups with a documented barrier.']],
   film:[[1,0],[0,0],[1,2],[0,1]],
   observe:(a,b)=>state(a,b,[['Appearance',a?'Different':'Similar'],['Complete isolation',['Unknown','Contradicted','Supported'][b]]],
     'These are supplied conclusions from imaginary histories. Complete barrier means persistent reproductive isolation despite contact and free exchange within each group. Persistent exchange means ordinary interbreeding across the groups. Real species boundaries can be more complex, and this concept does not suit every case.','Change appearance without changing the exchange record.'),
   paint:({a,b},s)=>['Back in contact',['Record incomplete','Persistent exchange','Complete barrier'][b],
     shore(400,293,291)+glide(240,215,1.13,s)+glide(557,215,1.13,s,a?3:0,!!a)+
     (b===0?txt(400,213,'?',Gold,56):b===1?arrow(327,174,461,174)+arrow(461,228,327,228,Gold):line(400,115,400,279,Rose,13))],
   guide:opts(2,'A map shows separation, but no reproductive history is known. What follows?','Reproductive isolation is unresolved.|The groups must be separate species.|The groups must be one species.','A missing record cannot establish a barrier.','Restrict the conclusion to available evidence.')
 },(i,rev)=>{
   const j=(i+(rev?1:0))%3;
   return specimen('Two fictional sexual populations differed in '+(i+3)+' recorded features. '+['Only appearance and geography are known.','The long record shows ordinary interbreeding across both groups.','The record establishes a complete reproductive barrier despite contact, and exchange within each group.'][j]+(rev?' A new survey reports similar feeding habits.':''),
     classify(i,'Under the stated biological species concept, what does the record support?','No conclusion on the reproductive boundary.|A common reproductive population.|Two reproductively isolated populations.',j,
       'The stated history of exchange can address this criterion. Similar habits or distinct markings alone cannot.','Read the exchange record.'),
     opts(i,rev?'Why does the feeding observation have limited force here?':'Can a single appearance-based criterion settle every species boundary?',rev?'Similar habits can occur across a reproductive barrier.|Identical food guarantees a single species.|Feeding always erases inherited differences.':'No, reproductive history can differ from appearance.|Yes, count the colors.|Yes, if the animals have wings.',
       'The evidence needed depends on the species concept being used.','Separate the stated criterion from a correlated trait.'));
 });
 function originMap(order,marked,s){
   return tree(order,s,126,578,marked)+many(2,j=>{
     const x=130+j*108;
     return line(x,345,x+65,345,Gray,4)+line(x+12,361,x+48,361,Gray,3);
   });
 }
 const inherited=(i,rev)=>{
   const h=(i+Number(rev))%3,order=topology[h],same=(i+Number(rev))%2===1,group=order[0]+order[same?1:2];
   return specimen('An independent tree has sisters '+pairText(order)+'. Its root lacks a wide wing. Only '+group[0]+' and '+group[1]+' show wide wings in '+(i+2)+' repeated records. '+(rev?'The two wide forms occupy similar cliffs. ':'')+'Assume gains are possible and losses excluded. Minimize gains.',
     number('What is the fewest independent gains?',same?1:2,'gains','Sisters can inherit one gain. Wide tips in different pairs need separate gains because a deeper shared gain would also reach narrow tips.','Work from the known root.'),
     classify(i,'Which account uses the fewest changes?','One inherited origin.|Independent origins.|The animals chose a wider wing.',same?0:1,
       'Map the character to the tree. Ecological similarity alone cannot prove which environmental factors caused it.','Inspect both sister pairs.'));
 };
 lessons(53,{
   title:'Wings over windy cliffs',goal:'Recognize repeated origins as convergence and separate the pattern from a claim about its cause.',
   prediction:opts(1,'Two distant glider groups have similar wings. Must the wings trace to their most recent common ancestor?','No, similar forms can arise independently.|Yes, resemblance always proves a single origin.|Yes, the wind gave each animal a needed trait.','Convergence is independent evolution of similar features.','Check older relatives and the tree.'),
   reason:opts(0,'Why use a tree based on other characters?','It provides a comparison independent of the wing feature.|It forces every feature to have one origin.|It removes the need for ancestry.','Using the same feature to build and test the grouping can be circular.','Ask which observation built the tree.'),
   controls:[['Wide tips',['A and C','A and B','B and D']],['Evidence',['Present tips','Add known ancestors']]],
   trials:[[0,0,'Inspect A and C.'],[0,1,'Check the narrow ancestors.'],[1,1,'Compare a sister pair.']],
   film:[[0,0],[2,0],[0,1],[1,1]],
   observe(a,b){const marked=['AC','AB','BD'][a];
     return state(a,b,[['Wide tips',marked],['Ancestral evidence',b?(a===1?'Root narrow, AB node wide':'All internal nodes narrow'):'Not supplied'],['Independent origins shown',b?(a===1?1:2):'Unresolved']],
       'The diagram uses diamonds for wide wings. AB and CD are sisters in pairs. When ancestral records are given, assume a single change at most on a branch. Independent gains are consistent with convergence. The cartoon cannot establish what caused the gains.','Compare the internal and tip states.',{marked});},
   paint:({a,b,marked},s)=>['The wide wing mark',b?'Internal states recorded':'Tips alone',originMap('ABCD',marked,s)+
     (b?marker(146,222,false)+marker(334,148,a===1)+marker(334,297,false):'')],
   guide:number('The root and both pair ancestors lack a mark. Only A and C carry it. With no repeated branch changes, count gains.',2,'gains','Each marked tip acquires the character on its own branch.','Trace its direct ancestor.')
 },inherited);
 lessons(54,{
   title:'History or habitat?',goal:'Combine ecological observations and a separate relationship tree while distinguishing pattern from mechanism.',
   prediction:opts(0,'Two gliders use similar cliff habitats. What does this alone establish?','A habitat similarity.|A recent shared ancestor.|A particular selective cause.','A common environment is an observation. Its effect and ancestry require other evidence.','Separate observations from explanations.'),
   reason:opts(1,'Which observation most directly supports separate origins here?','Each marked tip has a known unmarked parent node on a different branch.|The names start with the same letter.|Both tips live on the island.','Different unmarked ancestors followed by marked descendants imply multiple origins.','Check states across each edge.'),
   controls:[['Independent tree',['AB and CD','AC and BD','AD and BC']],['Cliff records',['A and C','A alone']]],
   trials:[[0,0,'Inspect matching cliffs on separate branches.'],[1,0,'Move A and C into a sister group.'],[1,1,'Check a different habitat record on the same tree.']],
   film:[[2,0],[0,1],[0,0],[1,1]],
   observe(a,b){return state(a,b,[['Marked','A and C'],['Cliffs',b?'A only':'A and C'],['Sisters?',a===1?'Yes':'No'],['Minimum gains',a===1?1:2]],
     'Use an independent rooted tree with the feature absent at its root. This comparison assumes no losses and uses the fewest gains. Similar habitats motivate an ecological explanation but cannot demonstrate selection. Diamonds identify the trait. The footer identifies the habitat.','Test which record changes the minimum gain count.');},
   paint:({a,b},s)=>['The same trait in A and C',b?'Cliff habitat · A':'Cliff habitat · A and C',tree(topology[a],s,133,575,'AC')],
   guide:opts(1,'Two gains are supported. Does this prove the same cliff pressure caused both?','No, the cause remains open.|Yes, any convergence proves one cause.|Yes, if both tips have wings.','Counting changes and inferring causes need different evidence.','Ask what a tree measures.')
 },(i,rev)=>{
   const j=i%3,k=(i+((i+Number(rev))%2))%3,order=topology[j],pair=topology[k].slice(0,2),loss=(Math.floor(i/2)+Number(rev))%2;
   return specimen('Sister groups are '+pairText(order)+'. Root absent, losses excluded. The trait occurs only in '+pair[0]+' and '+pair[1]+'. The same '+(i+3)+' habitat surveys place '+(loss?'just one marked tip':'both marked tips')+' on cliffs.',
     number('How many gains are needed at minimum?',j===k?1:2,'gains','If marked tips are sisters a single shared gain works. A gain in separate groups must leave each unmarked sister unaffected.','Check the named pair against the tree.'),
     classify(i,'What is justified by the habitat evidence?', 'The two marked tips share cliff habitat in the surveys.|Cliff habitat is not shared by both marked tips.|The trait was gained intentionally.',loss,
       'A reported association does not identify the cause of a trait.','Read the habitat record separately.'));
 });

 // Evidence and its limits. Statistical comparisons are conditional on explicit toy models.
 const repeated=(i,rev)=>{
   const k=2+i%5,n=i+3,group=2**k;
   return specimen('Assume independent islands with equally likely rises or falls, no ties. Across '+(n*group)+' hypothetical sets of '+k+' islands each, count sets where '+(rev?'all match in either direction.':'all rise in a direction specified in advance.')+' Use expected counts.',
     number('How many such sets are expected?',rev?2*n:n,'sets','Each of the possible sign strings has the same probability. All rises is one string. Matching in either direction permits two.','There are two choices for every sign.'),
     opts(i,'Can a rare model outcome establish selection by itself?','No, shared history or model error could also matter.|Yes, rarity makes chance impossible.|Yes, direction establishes an intention.',
       'The assumed model is one explanation. Other departures from its assumptions can alter the probability.','Check independence before interpreting a pattern.'));
 };
 lessons(61,{
   title:'Against a chance model',goal:'Interpret repeated changes against an explicit neutral null while recognizing alternative explanations.',
   prediction:opts(1,'One island shows more diamonds in a later generation. Does this establish natural selection?','No, chance is possible.|Yes, increases only happen by selection.|Yes, the gliders chose their new trait.','A single observed shift does not identify its cause.','Recall the neutral replays.'),
   reason:opts(2,'Why distinguish independent islands from copies of one record?','A copied observation supplies no new independent sign.|Photocopies make the event rarer.|All islands necessarily have different signs.','Independent sign probabilities can be multiplied. A copy repeats the original result.','Count independent histories.'),
   controls:[['Rising traces shown',[1,2,4,6]],['Records',['Independent','Copies of one']]],
   trials:[[0,0,'Read a single rise.'],[2,0,'Compare four independent rises.'],[2,1,'Turn those into copies of one record.']],
   film:[[0,0],[1,1],[2,0],[3,0]],
   observe(a,b){const n=[1,2,4,6][a],d=b?1:n;
     return state(a,b,[['Displayed rises',n],['Independent signs',d],['Chance all rise','1 in '+2**d]],
       'Assume each independent island has equal chances of a rise or fall with ties excluded. The question asks for rises specified before observing the signs. This simplified sign model differs from the earlier count replays. A departure could reflect selection, dependence or another model error.','Count independent records and compare with copied records.',{n});},
   paint:({n,b},s)=>[b?'One history copied':'Independent histories','All rise · 1 in '+2**(b?1:n),
     many(n,j=>{const x=72+219*(j%3),y=96+137*Math.floor(j/3),p=b?0:j*6;
       return panel(x,y,196,112)+curve([[x+15,y+89],[x+70,y+42+p],[x+120,y+68-p],[x+174,y+18]],Cyan,5)+beacon(x+15+159*s.glide,y+98,Gold);})],
   guide:number('How many sign strings are possible for three independent islands with two directions and no ties?',8,'strings','Two choices for each of three signs gives eight strings.','Double the count once per sign.')
 },repeated);
 function paired(i,rev){
   const n=i+3,k=rev?3:2;
   return specimen('On one island '+(3*n*k)+' of '+(4*n*k)+' crested and '+(3*n)+' of '+(4*n)+' uncrested animals have spots. On the other, '+n+' of '+(4*n)+' crested and '+n*k+' of '+4*n*k+' uncrested have spots.'+(rev?' A new chart reverses the order of the islands.':''),
     number('Count spotted animals among all crested animals.',3*n*k+n,'animals','Combine only the two crested groups.','Keep the two traits distinct.'),
     opts(i,'Which pattern is supported?','Within each island the spot shares match.|The spot share is higher among crested animals on both islands.|The combined comparison proves a cause.',
       'Both groups on the first island have a three-quarter spot share. On the second both shares are one quarter. Pooling alters the mix of islands.','Compare each island separately.'));
 }
 lessons(62,{
   title:'When islands are pooled',goal:'Distinguish a pooled trait association from a within-island contrast.',
   prediction:opts(2,'Two marks appear together more often in combined records. Must one cause the other?','No, group composition can matter.|Yes, counts prove cause.|Only if both marks are inherited.','The island represented by an observation could be associated with both marks.','Separate the islands.'),
   reason:opts(0,'What does a within-island comparison hold fixed?','Which island supplied the records.|Every other possible influence.|The number of animals in each group.','Grouping by island removes differences in island composition within a comparison.','Check how the records are grouped.'),
   controls:[['Records',['Pooled','West','East']],['Mixture',['Unequal groups','Balanced groups']]],
   trials:[[0,0,'Inspect the pooled difference.'],[1,0,'Check the west alone.'],[2,0,'Check the east alone.'],[0,1,'Compare the balanced pooled record.']],
   film:[[0,0],[0,1],[1,0],[2,0]],
   observe(a,b){
     const k=b?2:3,A=[[3*k,4*k],[1,4]],B=[[3,4],[k,4*k]],get=r=>a?r[a-1]:[r[0][0]+r[1][0],r[0][1]+r[1][1]];
     if(b){A[1]=[2,8];B[0]=[6,8];}
     const x=get(A),y=get(B);
     return state(a,b,[['Spotted among crested',x.join(' of ')],['Spotted among plain',y.join(' of ')],['Spotted shares',pct(...x)+' vs '+pct(...y)]],
       'On each island separately the two groups have the same spot fraction. In the unequal case the groups contain different mixes of west and east animals. Pooling can produce an association even with equal shares within each island.','Compare each island before interpreting the pooled record.',{x,y});},
   paint:({a,b,x,y},s)=>[['Pooled','West','East'][a]+(b?' · balanced':' · unequal'),pct(...x)+' vs '+pct(...y),
     [x,y].map(([k,n],j)=>{const v=160+116*j,c=j?Gold:Cyan;return glide(143,v,.64,s,j?0:1)+
       rect(241,v-26,393,52,Deep)+rect(241,v-26,393*k/n,52,c)+tag(704,v+9,k+'/'+n,c);}).join('')],
   guide:opts(1,'Seven of ten versus fourteen of twenty. Which spotted fraction is higher?','They match.|The first.|The second.','Each share equals seven tenths.','Normalize by group size.')
 },paired);
 const costs=(states,root)=>[0,1].map(node=>Number(root!==states[2])+Number(root!==node)+Number(node!==states[0])+Number(node!==states[1]));
 const best=(states,r)=>Math.min(...costs(states,r));
 const uncertain=(i,rev)=>{
   const r=(i+Number(rev))%3,k=i+2,X=['001','010','101'][r];
   return specimen('Tips A and B are sisters. C joins at the root. Tip states A, B, C are '+[...X].join(', ')+'. Each changed edge costs '+k+' points. Try both internal states. '+(rev?'Fix the root at one.':'Fix the root at zero.'),
     number('Find the lowest possible total cost for the fixed root.',k*best([...X].map(Number),+rev),'points','Try both states at the AB junction. Count mismatches to A, B and the root, plus the root to C edge.','Remember the branch to C.'),
     classify(i,'Comparing both possible roots, what has lower cost?','Both tie.|Root zero.|Root one.',r,'For mixed sisters the third tip breaks the tie between root states. For identical sisters opposite C, either root can fit with one change.','Retest both roots.'));
 };
 lessons(63,{
   title:'The missing ancestor',goal:'Compare the fewest changes under both possible root states and identify ties.',
   prediction:opts(1,'Two different root states require the same minimum number of changes. Does this criterion identify a unique root?','No, the comparison ties.|Yes, always choose one.|Yes, always choose zero.','Parsimony cannot separate tied assignments.','Compare the two minimum costs.'),
   reason:opts(0,'Why also consider the unknown internal state leading to A and B?','It affects three neighboring edges.|The tip states can be ignored.|A and B have no shared node.','Each changed edge has a cost. The internal assignment can reduce the total.','Trace every edge touching that node.'),
   controls:[['States A B C',['0 0 1','0 1 0','1 0 1']],['Proposed root',[0,1]]],
   trials:[[0,0,'Try a zero root with matching sisters.'],[0,1,'Compare a one root.'],[1,1,'Change the tip pattern.']],
   film:[[0,0],[1,1],[2,0],[0,1]],
   observe(a,b){const v=[[0,0,1],[0,1,0],[1,0,1]][a],p=costs(v,b),h=p[0]<=p[1]?0:1;
     return state(a,b,[['AB node zero / one',p.join(' / ')],['Minimum changed edges',p[h]],['Displayed AB node',h],['Alternative root minimum',best(v,1-b)]],
       'Circles represent zero and diamonds one. A changed edge costs one in either direction. Find the least cost for each root by considering both states at the AB node. Parsimony alone cannot prove the actual ancestral state.','Trace the root-to-C edge as well as all three edges at the internal node.',{v,h,p});},
   paint:({v,h,b,p},s)=>{
     const pos=[[608,116],[608,211],[608,313],[354,163],[159,238]],states=[...v,h,b];
     return ['A and B share a node',intro(s,'Circle 0 · diamond 1','Minimum changes · '+p[h]),
       [3,3,4,4].map((j,i)=>line(...pos[j],...pos[i],states[i]===states[j]?Gray:Gold,5,states[i]===states[j]?'':'8 8')).join('')+
       many(5,j=>marker(...pos[j],states[j])+(j<3?tag(657,pos[j][1]+9,names[j]):''))+dot(159,238,28+s.glide*14,'none',Violet,3)];
   },
   guide:number('All three tips and both internal nodes are zero. Count changed edges.',0,'changes','Every connected pair has matching states.','Compare endpoints of each edge.')
 },uncertain);
 function evidence(i,rev){
   const age=i+6,j=i%3,low=i%2?age:age-1,high=age+2;
   const wrong=topology[j].slice(0,2),chosen=topology[(j+1)%3].slice(0,2);
   const target=rev?high:age,candidate=age-1-i%3;
   return specimen('Independent character evidence requires sisters '+chosen+'. A fossil definitely from a daughter lineage '+(rev?'has possible ages '+low+' to '+high+' Ma. Require compatibility with every possible age.':'is '+age+' Ma.')+' Compare the minimum split date with a proposed '+candidate+' Ma split joining '+wrong+'. Ages use whole Ma and allow equality at this resolution.',
     number('By how many million years must the proposed split age increase at minimum?',target-candidate,'million years','The split must be at least as old as the fossil. Use the oldest permitted endpoint and subtract the current proposal.','Larger ages are older.'),
     classify(i,'Which proposal satisfies both constraints?', chosen+' at '+(target+1)+' Ma.|'+wrong+' at '+(target+3)+' Ma.|'+chosen+' at '+(target-1)+' Ma.',0,
       'The date bound and required pair must both hold. A sufficiently old split can still join the wrong pair.','Check the grouping separately from age.'));
 }
 lessons(64,{
   title:'Two witnesses to a split',goal:'Defend or revise a proposed split using independent anatomical and fossil evidence.',
   prediction:opts(1,'A fossil belongs securely to one daughter lineage. Can its parent split be younger than that fossil?','No, the lineage must exist before its fossil.|Yes, if the fossil is rare.|Yes, if the other daughter lacks fossils.','A secure descendant imposes a minimum age on its ancestral split.','Trace from the root toward the fossil.'),
   reason:opts(2,'Why also compare a character record obtained independently of the fossil age?','It can test which lineages belong together.|An age fixes every relationship.|It replaces all uncertainty with certainty.','A date and a grouping can constrain different parts of a proposal.','Separate timing from relationships.'),
   controls:[['Candidate',['AB at 4 Ma','AB at 8 Ma','AC at 8 Ma']],['Descendant fossil',['3 Ma','6 Ma','9 Ma']]],
   trials:[[0,0,'Test the younger AB proposal.'],[0,1,'Revise the fossil date.'],[1,1,'Try the older AB split.'],[2,1,'Check a different pair.']],
   film:[[2,0],[0,1],[1,1],[1,2]],
   observe(a,b){const age=a?8:4,fossil=3+3*b,ok=age>=fossil&&a!==2;
     return state(a,b,[['Character evidence','A and B are sisters'],['Candidate pair',a===2?'AC':'AB'],['Minimum age of A split',fossil+' Ma'],['Age fits?',age>=fossil?'Yes':'No'],['Both constraints?',ok?'Yes':'No']],
       'An independent character record requires AB as sisters in this example. The fossil belongs to A after its nearest split. Dates are resolved only to whole Ma so equality is allowed. Fitting both conditions leaves other untested histories possible.','Test timing first and then inspect the proposed pairing.',{age,fossil});},
   paint:({a,age,fossil},s)=>['A lineage fossil · '+fossil+' Ma','Candidate '+(a===2?'AC':'AB')+' · '+age+' Ma',
     tree(topology[a===2?1:0],s,61,335,'A')+panel(480,111,249,222)+
     tag(605,154,'Ages in Ma')+tag(605,213,'Split '+age,Gold)+tag(605,269,'Fossil '+fossil)+scan(527,306,155,s)],
   guide:number('A secure fossil from the daughter lineage dates to five Ma. Give the minimum age of the split at whole-Ma resolution.',5,'Ma','The split must be at least as old as that record.','Use the fossil as a lower age bound.')
 },evidence);
})(typeof window==='undefined'?globalThis:window);
