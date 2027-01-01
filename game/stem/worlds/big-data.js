/* Big Data · U12-P04. Authored archive examples. No compiler, code evaluation or external input. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A telescope streams records from several fields.|Some field names appear again.|Follow each label through the queue.|How many different fields arrived?',
  12:'The archive opens another data block.|Decoded rows need space in memory.|The reader also keeps a buffer.|How much space remains available?',
  13:'Readings pass through two busy stages.|One stage begins to fall behind.|Watch the queue between them grow.|Which stage limits the output?',
  14:'A reader requests a larger batch.|The data must share working memory.|A second buffer takes another slice.|Can the reader accept this batch?',
  21:'Our archive stores several sensor fields.|One report requests just a few.|Compare scattered rows with grouped columns.|Which bytes can the reader skip?',
  22:'A long run repeats one symbol.|The writer stores a count instead.|Now the sequence changes more often.|When does this encoding save space?',
  23:'Daily files sit in separate drawers.|The query covers a few dates.|Some drawers cross the requested boundary.|Which drawers must we open?',
  24:'Two maps organize the same archive.|One groups rows by observation date.|Another keeps similar fields together.|Which plan reads fewer bytes?',
  31:'A worker inspects each incoming row.|Some readings miss the reporting threshold.|Others leave with a field label.|Which records reach the next stage?',
  32:'Separate workers summarize two unequal groups.|Each sends a count and total.|We need one average for everyone.|How should those summaries combine?',
  33:'Several workers hold the same labels.|Each label belongs at one destination.|Trace the records crossing worker boundaries.|Which pairs stay on their worker?',
  34:'A report lists two reduced totals.|The source still holds every reading.|Follow each label through the shuffle.|Do both totals match their sources?',
  41:'A remote sensor records an event.|The signal reaches us much later.|Both clocks mark the same timeline.|Which timestamp describes the observation?',
  42:'A report closes at regular intervals.|Readings fall into neighboring windows.|One arrives exactly on the boundary.|Which window should contain that event?',
  43:'A progress marker advances through time.|An older event arrives behind it.|The report allows a short delay.|Can this reading still change it?',
  44:'A window already has a published total.|Another reading arrives from the past.|Trace its event time and deadline.|Which value belongs in the revised report?',
  51:'A delivery arrives at the archive.|The same delivery arrives again.|One receiver remembers each event identifier.|Which update survives the replay?',
  52:'The workers save a consistent snapshot.|More records arrive before a pause.|The reader resumes at a stored position.|Which records need processing again?',
  53:'Older files lack a new field.|The reader checks its declared schema.|Some versions supply a fallback value.|Which records can be interpreted safely?',
  54:'A partition stalls after sending results.|A snapshot restores the reader’s position.|Some results already reached the destination.|How can we avoid counting them twice?',
  61:'One field produces most incoming events.|Every key goes to one worker.|Add workers and trace the queues.|What happens to the busiest worker?',
  62:'A faster plan uses more machines.|Some finish while others keep running.|The reservation stays active throughout.|What does this save or cost?',
  63:'A compact summary gives a quick estimate.|A small reference gives the exact count.|Check the difference against a tolerance.|Would another scale change your judgment?',
  64:'A survey estimates a total from samples.|The full archive supplies a reference.|Measure the error and the work.|Which runs meet both requirements?'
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
 const mix=(a,b,u)=>add(mul(a,1-u),mul(b,u));
 const fmt=x=>Math.round(x*10000+1e-10)/10000;
 const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const aqua='#79fbeb',amber='#ffcc71',white='#f1fcff',rose='#ffacbb',edge='#5f92b2',navy='#021427',glass='@pane';
 const p=v=>v.map(fmt).join(',');
 const line=(a,b,c=aqua,d=5,dash='none')=>`<path d="M${p(a)} L${p(b)}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 const region=(points,c=aqua,fill=glass,d=4)=>`<path d="M${points.map(p).join(' L')} Z" fill="${fill}" stroke="${c}" stroke-width="${d}"/>`;
 const panel=(x,y,w,h,c=edge,fill=navy,r=13)=>`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="${fill}" stroke="${c}" stroke-width="3" rx="${r}"/>`;
 const circle=([x,y],r,c=aqua,fill=navy,d=3)=>`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" stroke="${c}" stroke-width="${d}" fill="${fill}"/>`;
 const label=(x,y,t,c=white,d=31)=>`<text x="${fmt(x)}" y="${fmt(y)}" font-size="${d}" fill="${c}" stroke="${navy}" stroke-width="5" paint-order="stroke" text-anchor="middle">${clean(t)}</text>`;
 const point=(a,c=aqua)=>circle(a,11,c)+circle(a,6,c,c,2);
 const mark=(a,c=amber)=>region([[-12,0],[0,12],[12,0],[0,-12]].map(t=>add(t,a)),c,navy)+circle(a,3,c,c);
 function arrow(a,b,c=aqua,width=6){
   const d=add(b,mul(a,-1)),length=Math.hypot(...d);
   if(length<5)return point(b,c);
   const v=mul(d,Math.min(20,length*.55)/length),base=add(b,mul(v,-1)),n=mul([-v[1],v[0]],.47);
   return line(a,base,c,width)+region([b,add(base,n),add(base,mul(n,-1))],c,c,2);
 }
 function stage(id,body){
   const defs=`<radialGradient id="!sky" cx=".49" cy=".34" r=".79"><stop stop-color="#133e63"/><stop offset="1" stop-color="#08152c"/></radialGradient>
    <linearGradient id="!pane" x2=".29" y2="1"><stop stop-color="#6effe4" stop-opacity=".73"/><stop offset="1" stop-color="#2b879a" stop-opacity=".22"/></linearGradient>
    <linearGradient id="!metal" x2=".08" y2="1"><stop stop-color="#e7f7ff"/><stop offset=".48" stop-color="#547d95"/><stop offset="1" stop-color="#0b2345"/></linearGradient>
    <linearGradient id="!brass" x2=".83" y2="1"><stop stop-color="#fff9ca"/><stop offset=".45" stop-color="#f3ab50"/><stop offset="1" stop-color="#8e431c"/></linearGradient>
    `;
   const field='<rect width="800" height="450" fill="@sky"/>'+
     '<path fill="none" stroke="#335778" stroke-width="2.4" d="'+
     seq(24).map(i=>'M'+(10+99*(i%8))+' '+(39+109*Math.floor(i/8))+'h.1m40 28h.1').join('')+'"/>';
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','bd'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#bd'+id+'$1)')}</svg>`;
 }
 const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
 function city(n,spec){
   const id='U12-P04-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   bank[id]={...mission,id,city:id,subject:'Big Data',lines:lines[n].split('|'),
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i)),
     draw({time=0,mode='intro',values={},data,motion=true}={}){
       const t=Math.min(16,Math.max(0,time)),k=Math.min(3,Math.floor(t/4)),intro=mode==='intro';
       const u=intro&&motion?Math.min(1,(t-k*4)/4):1;
       return stage(n,paint({intro,k,u,m:(data||mission.experiment(values)).model}));
     }};
   return bank[id];
 }

 const run=(n,title,goal,prediction,reason,controls,trials,experiment,guide,caseStudy,paint,drag)=>{
   return city(n,{title,goal,prediction,reason,controls,trials,experiment,guide:[guide],
     transfer:i=>caseStudy(i,false),advanced:i=>caseStudy(i,true),paint,...(drag?{drag}:{})});
 };
 const stepDrag=(id,len,x,from=.1,to=.9)=>({id,value:Math.max(0,Math.min(len-1,Math.round((x-from)/(to-from)*(len-1))))});


 const select=(i,ask,key,keys,why,clue)=>Q(i,ask,key,...keys.filter(k=>k!==key),why,clue);
 const glyph=(x,y,r,c=aqua)=>circle([x,y],r,c,navy,3)+circle([x,y],r*.55,c,c,1);
 const plate=(x,y,w,h,c=edge)=>panel(x,y,w,h,c,'#081d32',18)+panel(x+6,y+7,w-12,h-14,'#24425b','none',12);
 const guide=(x,y,t,c=white)=>label(x,y,t,c,29);


 const series=(n,f)=>seq(n).map(f).join('');
 const ivory='#ffe5b9',coral='#ff9882',violet='#ccaeff',jade='#89e5cc',sea='#48bee1';
 const pulse=(p,t,r=22,c=amber)=>circle(p,r+10*t,c,'none',3);

 const yesNo=x=>x?'Yes':'No';
 const choose=(i,prompt,keys,q,why,clue)=>select(i,prompt,keys[q],keys,why,clue);
 const plan=(n,title,goal,rule,pred,axes,trials,calculate,task,note,guideQ,caseStudy,paint,drag=false)=>{
   const [a,b]=axes;
   const controls=[range('a',a[0],a.slice(1)),sel('b',b[0],b.slice(1))];
   return run(n,title,goal,pred,rule(1),controls,trials.map(([x,y,name])=>T(name,{a:x,b:y})),v=>{
     const a=v.a||0,b=v.b||0,[m,rows]=calculate(a,b);
     return lab({...m,a,b},rows,task,note);
   },guideQ,caseStudy,({intro,k,u,m})=>{
     const get=(a,b)=>({...calculate(a,b)[0],a,b});
     return paint(intro?get(...(k?trials[(k-1)%trials.length]:[0,0])):m,u,k,intro,get);
   },drag?({x})=>stepDrag('a',a.length-1,x):undefined);
 };


 // Small diagrams pair shape and color.

 const tag=(x,y,t,c=white)=>guide(x,y,t,c);
 const led=(p,u,c=amber)=>mark(p,c)+pulse(p,u,20,c);
 const tData=(a,b,x,c)=>[[1,0,a],[1,1,b],[x,1,c]];
 const cap=t=>tag(400,45,t,ivory);
 const foot=(v,intro)=>tag(400,418,intro?'Trace the records':v,amber);
 const ice='#99cfff',steel='#183851',sand='#75432e',slate='#4c4a75',green='#b8efab';
 const markColor=[aqua,amber,violet],fillColor=[steel,sand,slate];
 const synthetic='This closed model uses invented records. ';
 const given=(scene,q)=>({...q,ask:scene+' '+q.ask});
 const rank=(i,ask,x,y,n=['A','B','Equal'])=>choose(i,ask,n,x>y?0:x<y?1:2,'Compare the two values in common units.','Account for equality.');
 const count=(ask,n,why,hint)=>N(ask,n,'records',why,hint);
 const bytes=(ask,n,why,hint)=>N(ask,n,'bytes',why,hint);
 const elapsed=(ask,n,why,hint)=>N(ask,n,'s',why,hint);
 const block=(x,y,w,h,t,j=0)=>panel(x,y,w,h,markColor[j],fillColor[j],9)+tag(x+w/2,y+h/2+10,t);
 const symbol=(v,j=0)=>j===0?circle(v,11,aqua,steel):j===1?mark(v):region([[-12,9],[0,-13],[12,9]].map(t=>add(t,v)),violet,slate);
 const card=(x,y,t,j=0,w=115)=>panel(x,y,w,52,markColor[j],fillColor[j],9)+symbol([x+22,y+26],j)+tag(x+w/2+13,y+36,t);
 const bankBox=(x,y,w,h)=>plate(x,y,w,h)+series(3,j=>circle([x+16+14*j,y+15],3,j?edge:green,j?edge:green));
 const tiles=(x,y,n,key,u)=>series(n,j=>card(x+j*105,y,'ABC'[key(j)],key(j),88))+pulse([x+22+105*(n-1)*u,y+26],u,17,white);
 const packet=(a,b,u,c=amber)=>arrow(a,b,c,5)+led(mix(a,b,u),u,c);
 const ticks=(x,y,w,n)=>series(n+1,j=>line([x+w*j/n,y-9],[x+w*j/n,y+9],ice,3));
 const idx=i=>i%3;
 const bias=i=>i%2?1:-1;
 const score=(i,v)=>choose(i,'How does the stated result compare with the reference?',['Too high','Too low','Matches'],v>0?0:v<0?1:2,'Subtract reference from reported value.','Check the sign.');
 const levels=(x,y,units,capacity,u,c=aqua,w=510)=>{
   const z=w*units/capacity;
   return panel(x,y,w,48,ice,steel,5)+(z?panel(x+2,y+2,Math.max(1,z-4),44,c,c,3):'')+pulse([x+z*u,y+24],u,16,white);
 };

 // Distinct labels, live bytes and steady rate are different notions of scale.
 const keys=i=>Q(i,'What does key cardinality count here?','Distinct field labels','Raw rows received','Bytes per label',
   'Repeated labels still identify a single field.','Collapse matching names.');
 const listCounts=(i,advanced)=>({n:8+i,m:6,k:(2*i)%3,z:advanced?2:0});
 function listEvidence(index,advanced){
   const {n,m,k,z}=listCounts(round(index),advanced);
   return '<strong>First list · '+n+' labels</strong><br><strong>Second list · '+m+' labels</strong>'+
     '<div>'+k+' shared '+(k===1?'label':'labels')+(z?' · '+z+' new labels outside both lists':'')+'</div>';
 }
 const skies=plan(11,'Repeated skies','Distinguish distinct key counts from the number of records.',keys,
   Q(1,'One more record repeats a known field. How does key cardinality change?','It stays fixed','It doubles','It falls by one','The set of observed names is unchanged.','Compare names before and after.'),
   [['Fields available',1,2,3],['Rows',4,6]],tData('Give the stream two names.','Add two more rows.',2,'Enable a third name.'),
   (a,b)=>{const n=4+2*b,v=seq(n).map(j=>j%(a+1));return [{n,v},[['Incoming',v.map(k=>'ABC'[k]).join(' ')],['Rows',n],['Key cardinality',new Set(v).size],['Beyond first occurrence',n-new Set(v).size]]];},
   'Match each incoming field symbol to its unique slot. The same label can occur on several rows.',
   synthetic+'Key cardinality refers to distinct values of one field. The number of rows in a table is a separate count.',
   given('The labels are A, B, A, C, B.',N('How many distinct labels are in this list?',3,'labels',
    'A, B and C each count once. Now combine that set with B and D. Only D is new. B appears in both sets, so the combined count is 3 + 2 − 1 = 4.',
    'Read from left to right. Count a label only the first time it appears.')),
   (i,r)=>{const {n,m,k,z}=listCounts(i,r);
    const total=n+m-k+z;
    return story(`Two lists contain ${n} and ${m} distinct labels, with ${k} ${k===1?'label':'labels'} shared. ${r?'Add 2 different labels absent from both lists.':'No new fields arrive.'}`,
     {...N('How many distinct labels are there altogether?',total,'labels',
       `Add the list sizes and subtract the overlap${z?' before counting the new labels':''}. ${n} + ${m} − ${k}${z?' + '+z:''} = ${total}.`,
       'Count each shared label only once.'),
       retry:`Add ${n} and ${m}. ${k?`Subtract ${k} shared ${k===1?'label':'labels'}.`:'The lists share 0 labels.'}${z?' Then add the 2 new labels.':''}`},
     {...N('Labels unique to the first original list?',n-k,'labels',
       `${k?'Remove the shared '+(k===1?'label':'labels')+' from the first list.':'The lists share no labels.'} ${n} − ${k} = ${n-k} labels appear only in the first list.`+(z?' Neither of the new labels was in the original list.':''),
       'Ignore later additions.'),
       retry:k?`Start with the first list’s ${n} labels. Remove ${k} shared ${k===1?'label':'labels'}.`:`The first list has ${n} labels. With 0 shared labels, which ones are unique?`},keys(i));},
   ({a,n,v},u,k,intro)=>cap(n+' observations')+tiles(400-(105*n-17)/2,103,n,j=>v[j],u)+
     series(a+1,j=>arrow([224+176*j,195],[224+176*j,249],markColor[j])+card(167+176*j,276,'ABC'[j],j))+
     foot(a+1+' unique',intro));
 skies.caseDiagram=index=>listEvidence(index,false);
 skies.reviewDiagram=index=>listEvidence(index,true);
 const memory=i=>Q(i,'Why can a small archive exceed working memory when opened?','Decoding and temporary structures use space','The row count always doubles','All disks have less space than memory',
   'Stored and in-memory sizes depend on representation. Add any simultaneous work buffers.','List the objects live at once.');
 const footprint=x=>bytes('Peak live memory?',x,'Multiply the decoded row width by the live row count and add fixed buffers.','Use simultaneous decoded sizes.');
 const memoryBar=(x,y,a,b,u,w=620)=>bankBox(x,y,w,108)+
   panel(x+18,y+31,a,57,aqua,steel,6)+panel(x+18+a,y+31,b,57,amber,sand,6)+
   line([x+18+(a+b)*u,y+22],[x+18+(a+b)*u,y+94],white,4);
 plan(12,'What is live?','Calculate simultaneous memory use after decoding.',memory,
   Q(1,'An archive stores 4 bytes per row but decoding expands each to 16. Which size describes decoded payload?',
     '16 bytes per row','4 bytes per row','Only the file name matters','The active objects are already expanded.','Choose the working representation.'),
   [['Live rows',3,6,9],['Buffer in bytes',48,96]],tData('Load six rows.','Reserve more scratch space.',2,'Open the largest set.'),
   (a,b)=>{const n=3*(a+1),s=48*(b+1);return [{n,s},[['Stored at 4 bytes each',4*n+' B'],['Decoded at 16 each',16*n+' B'],['Temporary buffer',s+' B'],['Peak live',16*n+s+' B']]];},
   'Compare the stored strip with the live row payload and amber buffer. The buffer stays live during this measurement.',
   synthetic+'All rows decode at once. There is one buffer. No extra overhead or simultaneous copy of stored bytes is included.',
   given('Five decoded rows of 16 bytes share memory with a 32 byte buffer.',footprint(112)),
   (i,r)=>{const n=20+i,w=16+idx(i)*8,s=r?64:0;
    return story(`A file stores ${n} rows at 4 bytes each. In memory each uses ${w} bytes. Keep a 32 byte buffer. ${r?'Also keep 64 bytes of metadata live.':'Nothing else is live.'}`,
     footprint(n*w+32+s),bytes('Stored row payload?',4*n,'Multiply by the stored width.','Ignore memory buffers here.'),memory(i));},
   ({n,s},u,k,intro)=>cap('Stored above   ·   live below')+levels(111,122,n*4,240,u,ice,480)+memoryBar(93,222,n*32,s*2,u)+foot((n*16+s)+' live bytes',intro));
 const steady=i=>Q(i,'What sets sustained output in this two-stage stream?','The slower stage','The sum of both rates','The storage capacity alone',
   'Each row passes both stages once. A faster upstream stage can build a queue.','Find the limiting rate.');
 const rate=x=>N('Sustained output?',x,'rows/s','The pipeline cannot sustain more than its slower stage supplies.','Compare the two rates.');
 plan(13,'Queue at the decoder','Find the bottleneck and measure backlog growth.',steady,
   Q(0,'Rows enter faster than the decoder can process them. What grows?','The unprocessed queue','The decoder speed automatically','The row width automatically','Excess arrivals wait.','Subtract completed work.'),
   [['Arrival rate',4,8,12],['Decoder rate',4,8]],tData('Speed up arrival.','Match the reader.',2,'Exceed capacity again.'),
   (a,b)=>{const x=4*(a+1),y=4*(b+1);return [{x,y},[['Input',x+' rows/s'],['Capacity',y+' rows/s'],['Output',Math.min(x,y)+' rows/s'],['Queue after 3 s',Math.max(0,x-y)*3+' rows']]];},
   'Trace arrivals to the decoder. Blocks mark groups of four waiting rows after three seconds.',
   synthetic+'The ideal stream starts empty, supports continuous flow and has unlimited waiting space. Ignore startup, transfer and scheduling costs.',
   given('Input is 40 rows/s and the decoder handles 30 rows/s.',rate(30)),
   (i,r)=>{const x=20+i,y=x+idx(i)-1,t=r?5:2;
    return story(`A steady source supplies ${x} rows/s. Capacity is ${r?y+3:y} rows/s. ${r?'Another stream uses 3 rows/s of that capacity.':'All capacity is available.'} An empty queue runs for ${t} seconds with no initial delay.`,
      rate(Math.min(x,y)),count('Rows still waiting?',Math.max(0,x-y)*t,'Accumulate excess arrivals only.','Unused capacity cannot create a negative queue.'),steady(i));},
   ({x,y},u,k,intro)=>cap('Input '+x+'  ·  capacity '+y+' rows/s')+block(52,166,133,93,'Read')+
    packet([191,212],[278,212],u)+bankBox(289,129,212,170)+
    series(Math.max(0,x-y)*3/4,j=>block(310+56*(j%3),161+59*Math.floor(j/3),50,53,4,1))+
    packet([511,212],[588,212],u)+block(599,166,148,93,'Decode',2)+foot(Math.min(x,y)+' rows/s out',intro));
 const fits=i=>Q(i,'What must fit simultaneously in this budget?','Live rows and reserved space','Only the compressed file','Only one field name',
   'Reservations reduce the space available for live rows.','Account for the complete working set.');
 const compare=(i,value)=>choose(i,'How does the batch fit?',['Room left','Exact fit','Over budget'],value>0?0:value<0?2:1,
   'A zero margin fits exactly. A negative one means the batch is too large.','Use capacity minus peak memory.');
 plan(14,'The batch gate','Decide whether all simultaneously live data fit the worker.',fits,
   Q(0,'A batch exactly fills a stated hard limit with no other memory needed. Does it fit?','Yes, exactly','No, equality exceeds it','Only when compressed again',
    'Equality satisfies an inclusive limit. Real jobs may need a safety margin.','Check whether the model adds overhead.'),
   [['Batch size',4,6,8],['Reserved in bytes',32,64]],tData('Load six rows.','Reserve another buffer.',2,'Increase the batch.'),
   (a,b)=>{const n=4+2*a,s=32*(1+b);return [{n,s},[['Limit','160 B'],['Rows at 16 bytes',n*16+' B'],['Reserved',s+' B'],['Free after request',160-s-16*n+' B'],['Fits',yesNo(s+16*n<=160)]]];},
   'A vertical line marks the 160 byte limit. Compare the combined row and buffer widths before accepting the batch.',
   synthetic+'Each row takes 16 bytes. Fixed reserves are additional. Ignore other allocations. A negative margin is a failed request.',
   given('A worker with 160 bytes reserves 32 and requests eight rows of 16 bytes.',compare(0,0)),
   (i,r)=>{const n=10+i,w=24,s=32+(r?16:0),m=n*w+s+(idx(i)-1)*8;
    return story(`A worker has ${m} bytes. It requests ${n} rows of 24 bytes and reserves 32 bytes. ${r?'A second buffer reserves 16 more bytes.':'No other reserve applies.'}`,
     footprint(n*w+s),compare(i,m-n*w-s),N('Maximum complete rows in this budget?',Math.floor((m-s)/w),'rows','Remove reserved bytes and round capacity down to whole rows.','Partial rows do not count.'),fits(i));},
   ({n,s},u,k,intro)=>cap(n+' rows  ·  '+s+' bytes reserved')+memoryBar(85,161,n*48,3*s,u)+
     line([583,111],[583,314],white,5,'10 8')+tag(583,355,'160 B')+foot((160-s-n*16)+' bytes free',intro));


 // Small exact layouts make scan accounting inspectable without any external data.
 const column=i=>Q(i,'What makes projection useful in a column layout?','Unrequested field chunks can be skipped','It removes duplicate values','It forces every query to read every field',
   'A projected column can be read separately when stored in its own contiguous chunk.','Look at fields the query never references.');
 const read=n=>bytes('Bytes read by this plan?',n,'Multiply the rows scanned by the stored width actually read.','Account for what can be skipped.');
 const page=(x,y,w,h,cols,rows,u,vertical=false)=>{
   const dx=w/4,dy=h/4;
   return bankBox(x-16,y-19,w+32,h+35)+series(16,j=>{
     const a=j%4,b=Math.floor(j/4),lit=a<cols&&b<rows;
     return panel(x+dx*a,y+dy*b,dx-6,dy-6,lit?ivory:edge,lit?fillColor[a%3]:navy,4)+
       (lit?symbol([x+dx*(a+.5)-3,y+dy*(b+.5)-3],a%3):'');
   })+(vertical?line([x+dx*cols*u,y],[x+dx*cols*u,y+h],aqua,4):line([x,y+dy*rows*u],[x+w,y+dy*rows*u],aqua,4));
 };
 const scan='Assume no compression, index or metadata reads. A row scan reads entire selected rows. Independent column chunks allow a projected scan to read only needed fields.';
 plan(21,'Fields on demand','Trace bytes read by a projected column scan.',column,
   Q(1,'Only one of four equal-width fields is requested. What fraction of payload could an ideal column scan read?','One quarter','One half','Four times the file','Only one column is needed.','Compare selected and total widths.'),
   [['Fields requested',1,2,3],['Layout','Rows','Columns']],tData('Request two fields.','Use column storage.',2,'Add another field.'),
   (a,b)=>{const c=b?a+1:4;return [{c},[['Records',4],['Width read per row',4*c+' B'],['Read',16*c+' B'],['Skipped',16*(4-c)+' B']]];},
   'The left shows requested data. The right shows scanned cells. Every cell holds four bytes.',scan,
   given('Only two 4 byte fields are read from each of 10 rows.',read(80)),
   (i,r)=>{const n=18+i,w=2+2*idx(i),k=r?4:0;
     return story(`There are ${n} rows of 16 bytes. Read a ${w} byte column. ${r?'A separate filter also requires a 4 byte column.':'No filter field is needed.'} All rows are scanned as separate columns.`,
       read(n*(w+k)),bytes('Bytes avoided compared with full rows?',n*(16-w-k),'Subtract projected scan from full payload.','Include the filter field if requested.'),column(i));},
   ({a,b,c},u,k,intro)=>cap('Requested   ·   '+(b?'column':'row')+' scan')+page(91,111,267,216,a+1,4,u,true)+page(446,111,267,216,c,4,u,b)+foot(16*c+' bytes read',intro));
 const runs=i=>Q(i,'When can run-length encoding work well?','Long adjacent repetitions','Many distinct symbols in alternation','Every value occurs once',
   'A run shares the cost of one symbol and its count across adjacent equal values.','Check the sequence order.');
 const encoded=(x,y)=>bytes('Encoded payload?',x*y,'Store one count and one symbol per run.','Count adjacent runs, including a partial last run.');
 plan(22,'Runs on tape','Compare fixed-width run encoding with the original sequence.',runs,
   Q(0,'Two equal values are separated by a different symbol. Can they form a single adjacent run?','No, the run ends','Yes, matching symbols always merge','Only the first value remains',
    'Run-length encoding preserves order.','Inspect the symbol between them.'),
   [['Symbols per run',1,2,6],['Bytes per count',1,2]],tData('Group pairs.','Widen the count field.',2,'Make one long run.'),
   (a,b)=>{const n=[1,2,6][a],h=6/n;return [{n,h},[['Raw','6 B'],['Runs',h],['Encoded',h*(2+b)+' B'],['Saved',6-h*(2+b)+' B']]];},
   'Symbols alternate by run. The lower cards show each run length. Each encoded card also carries the symbol.',
   synthetic+'Raw symbols use one byte each. Each run stores one symbol and a fixed-size count, ignoring headers. Short runs can expand the data.',
   given('Five adjacent runs use one byte per symbol and two per count.',encoded(5,3)),
   (i,r)=>{const n=5+i,w=1+idx(i),k=r?1:0;
    return story(`A stream has ${n} runs of length ${w} each. ${r?'An extra run holds 2 more symbols.':'The stream ends there.'} Each raw symbol needs 1 byte. Store one symbol and a 1 byte count per run.`,
      encoded(n+k,2),bytes('Raw minus encoded bytes?',n*w+2*k-2*(n+k),'Negative savings mean expansion.','Count original symbols before subtracting.'),runs(i));},
   ({n,h,b},u,k,intro)=>cap('Count field   '+(1+b)+' B')+tiles(93,119,6,j=>Math.floor(j/n)%2,u)+
     series(h,j=>card(400-h*52+104*j,274,n,j%2,90))+foot(h*(2+b)+' encoded bytes',intro));
 const prune=i=>Q(i,'When can a date partition be skipped safely here?','Its range cannot intersect the requested dates','It is the oldest partition','Its file name is short',
   'A known nonoverlapping range cannot contribute qualifying rows.','Test the ranges for overlap.');
 const blocks=(i,n)=>N('Partitions scanned?',n,'partitions','Include every partition touching at least one requested day.','Count distinct blocks touched.');
 const drawers=(k,b,u)=>series(4,j=>{
    const x=75+j*168,hit=Math.floor(k/(1+b))===j;
    return bankBox(x,123,145,198)+block(x+10,165,125,79,b?(2*j+1)+'–'+(2*j+2):j+1,hit?1:0)+
     (hit?led([x+73,276],u):line([x+45,276],[x+102,276],ice,5));
 });
 plan(23,'The date drawers','Use partition boundaries to prune a scan.',prune,
   Q(0,'A file holds days one and two. The query requests only day two. Is the file needed?',
    'Yes, it intersects the request','No, only the first day counts','No, only exact range matches count','The partition contains a requested day.','Check interval overlap.'),
   [['Requested day',1,2,3],['Days per file',1,2]],tData('Read day two.','Group two days per file.',2,'Read day three.'),
   (a,b)=>{const d=1+b,k=Math.floor(a/d);return [{d,k},[['File number',k+1],['First day',k*d+1],['Last day',(k+1)*d],['Days read',d]]];},
   'Each file is read in full when the requested day lies inside it. Four example drawers are shown.',
   synthetic+'Days begin at one. A day belongs to only one file. Coarser partitions may read rows that are later filtered out.',
   given('Days one and two share a file, days three and four another. Query days two and three.',blocks(0,2)),
   (i,r)=>{const start=2*i+1+idx(i),stop=start+(r?3:1),x=Math.ceil(stop/2)-Math.ceil(start/2)+1,y=12+i;
    return story(`Each file covers two consecutive days. The first covers days 1 and 2, the next covers the following two, and so on. Request days ${start} through ${stop} inclusive. Every day uses ${y} bytes. ${r?'The request covers four days.':'The request covers two days.'} Read matching files in full.`,
     blocks(i,x),read(2*x*y),prune(i));},
   ({a,b},u,k,intro)=>cap('Day '+(a+1)+'  ·  '+(b+1)+' per file')+drawers(a,b,u)+foot('File '+(Math.floor(a/(1+b))+1),intro));
 const layout=i=>Q(i,'Why might a date-partitioned row layout beat an unpartitioned column scan?',
   'A selective date filter can exclude most rows','Row layouts always read fewer fields','Partitioning always compresses each value',
   'Scanning fewer complete rows can outperform reading a narrow field over every row.','Compare actual bytes.');
 plan(24,'The competing scans','Compare projection and partition pruning on one query.',layout,
   Q(0,'Two layouts return the same records. Must their physical scans read equal bytes?','No, layouts can skip different data','Yes, result size fixes scan size','Yes, dates force equal widths',
    'The physical bytes read depend on layout and filters.','Separate output from work performed.'),
   [['Requested days',1,2,3],['Fields needed',1,2]],tData('Select two days.','Include another field.',2,'Widen the date range.'),
   (a,b)=>{const x=16*(1+a),y=16*(1+b);return [{x,y},[['Daily rows, A',x+' B'],['Full columns, B',y+' B'],['A minus B',x-y+' B']]];},
   'A reads every field on the requested days. B reads the specified fields on all days. Any filter field is included.',
   scan+' There are four days with one row each and four fields of four bytes each. Layout A groups by day. Layout B has no date pruning.',
   given('A reads 64 bytes. B reads 48.',rank(0,'Which scan reads fewer bytes?',48,64)),
   (i,r)=>{const n=i+3,v=idx(i)+1,k=r?3:2;
    return story(`Each of 4 days holds ${n} rows at 16 bytes per row. Plan A reads full rows for ${v} requested day${v===1?'':'s'}. Plan B reads ${k} fields of 4 bytes per row, including filters. ${r?'Plan B also skips one unneeded day by metadata.':'B has no pruning.'}`,
      bytes('Plan A reads?',16*n*v,'Use complete rows on qualifying days.','Count selected days.'),
      bytes('Plan B reads?',4*k*n*(r?3:4),'Use projected fields on scanned days.','Check for any skipped day.'),
      rank(i,'Which plan reads fewer bytes?',4*k*n*(r?3:4),16*n*v),layout(i));},
   ({a,b,x,y},u,k,intro)=>cap('A   ·   daily      B   ·   columns')+page(91,111,267,216,4,a+1,u)+page(446,111,267,216,b+1,4,u,true)+foot('A '+x+' B   ·   B '+y+' B',intro));


 // Follow exact values through map, combine and shuffle.
 const mapper=i=>Q(i,'What does this map stage emit?','A labeled pair for each qualifying row','One global total regardless of inputs','One result per distinct field only',
   'A mapper transforms individual rows. The grouping operation is separate.','Apply the rule to each row.');
 const emitted=x=>count('How many pairs leave the mapper?',x,'Include equality at the cutoff and reject lower readings.','Check each group independently.');
 const sum=x=>N('Sum of emitted readings?',x,'reading units','Add every qualifying reading, including repeated ones.','Multiply group size by value before summing.');
 const pairs=(arr,y,u)=>series(arr.length,j=>card(400-69*arr.length+j*138,y,arr[j],j%2,122))+pulse([400+(arr.length-1)*138*(u-.5),y+25],u,21,white);
 plan(31,'A mapper at work','Trace a threshold filter and labeled map outputs.',mapper,
   Q(0,'The rule keeps readings at least five. A reading of five is what?',
    'Kept','Discarded','Counted twice','At least includes the boundary.','Check equality.'),
   [['Cutoff',3,5,7],['Last reading',4,8]],tData('Raise the cutoff.','Change the final row.',2,'Raise the cutoff again.'),
   (a,b)=>{const v=[2,5,7,4+4*b],h=3+2*a,q=v.filter(x=>x>=h);
    return [{v,h},[['Threshold',h],['Input',v.join(', ')],['Output',v.flatMap((x,j)=>x>=h?['AB'[j%2]+' '+x]:[]).join(', ')],['Emitted',q.length]]];},
   'Circles label field A. Diamonds mark field B. Rows reaching the threshold or higher retain their original field and reading.',
   synthetic+'This specific mapper emits at most one pair per source record. More general mappers can emit zero, one or many pairs.',
   given('Inputs 3, 6, 6, 9 use a cutoff of 6.',emitted(3)),
   (i,r)=>{const n=i+3,h=5+idx(i),k=r?1:0;
     return story(`A supplies ${n} input readings of ${h}. B supplies 2 readings of ${h+3}. Keep values at least ${h}. ${r?'One A reading is corrected downward by 1 before selection.':'Readings are final.'}`,
       emitted(n+2-k),sum((n-k)*h+2*(h+3)),mapper(i));},
   ({v,h},u,k,intro)=>cap('Keep   ≥ '+h)+pairs(v,99,u)+
     v.map((x,j)=>{const z=185+138*j;return x>=h?arrow([z,172],[z,246],aqua)+card(z-61,263,x,j%2,122):line([z-20,212],[z+20,212],rose,6);}).join('')+
     foot(v.filter(x=>x>=h).length+' emitted',intro));
 const combine=i=>Q(i,'Why retain the counts beside group totals?','Groups may represent different numbers of rows','The counts encode timestamps','Totals alone always fix the mean',
   'The combined mean uses all observations as its denominator.','Compare group sizes.');
 const mean=x=>N('Overall mean?',fmt(x),'reading units','Add the partial sums and divide by the combined count.','Do not weight unequal groups equally.');
 const funnel=(x,y,u,t,j)=>block(99,y,260,72,t,j)+packet([370,y+36],[x,216],u,markColor[j]);
 plan(32,'One average','Combine group counts and sums without biasing the mean.',combine,
   Q(0,'Which summaries suffice for a combined arithmetic mean?','Sum and count for each group','Only the largest reading','Only two unequal group means without counts',
    'Add the group sums and counts separately before division.','Consider what the denominator needs.'),
   [['A count',1,2,4],['B count',1,2]],tData('Double group A.','Match group sizes.',2,'Add A records again.'),
   (a,b)=>{const x=2**a,y=1+b,v=(2*x+8*y)/(x+y);return [{x,y,v},[['A sum',2*x],['B sum',8*y],['Rows',x+y],['Mean',v]]];},
   'A records each have value two. B records each have value eight. Follow both counts and sums to one reducer.',
   synthetic+'The reducer needs a sum and count from every disjoint group. Here each source record belongs to exactly one group.',
   given('A contributes sum 8 over four rows. B contributes sum 16 over two rows.',mean(4)),
   (i,r)=>{const n=i+2,a=5+idx(i),b=a+6,y=r?2*n:n;
    return story(`A has ${n} rows with sum ${n*a}. B has ${y} rows with sum ${y*b}. ${r?'Combine the unequal groups.':'Combine the equal groups.'}`,
      mean((n*a+y*b)/(n+y)),count('Combined row count?',n+y,'The sources do not overlap.','Add their counts.'),combine(i));},
   ({x,y,v},u,k,intro)=>cap('Partial sums and counts')+funnel(493,99,u,'Sum '+2*x+'  ·  n '+x,0)+funnel(493,263,u,'Sum '+8*y+'  ·  n '+y,1)+
      block(509,174,203,86,(2*x+8*y)+' ÷ '+(x+y),2)+foot('Mean   '+v,intro));
 const shuffle=i=>Q(i,'Why route all pairs of one key to the same reducer here?','The reducer needs the entire group','Routing changes the value of each pair','It forces every worker to receive equal work',
   'Grouping places related records together. Some keys can still be much more common.','Track one label.');
 const moving=x=>count('How many pairs cross workers?',x,'Count pairs whose destination differs from their source.','Local transfers stay on their worker.');
 const routeDraw=(arr,u,swapped)=>{
   const crowded=[0,0];
   return series(2,j=>bankBox(71+j*476,79,184,295))+
     arr.map((k,j)=>{
       const s=103+j*72,t=104+140*(swapped?1-k:k)+57*crowded[k]++;
       return card(95,s,'AB'[k],k,133)+line([236,s+26],[562,t+26],markColor[k],4)+
         card(570,t,'AB'[k],k,133)+symbol(mix([238,s+26],[556,t+26],u),k);
     }).join('');
 };
 plan(33,'Across the shuffle','Count transfers by comparing source and target worker identities.',shuffle,
   Q(0,'An A pair starts on the A reducer’s worker. Must it cross workers?','No, it is local','Yes, all pairs cross','Only if its value is zero','The destination already matches the current worker.','Compare both worker labels.'),
   [['First worker labels','A A','A B','B A'],['Destination','Same letter','Opposite letter']],tData('Mix the source.','Swap both destinations.',2,'Swap the first order.'),
   (a,b)=>{const first=[[0,0],[0,1],[1,0]][a],other=first.map(x=>1-x),v=first.concat(other),n=v.filter((x,j)=>(b?1-x:x)!==Math.floor(j/2)).length;
     return [{v},[['Sources',v.map(z=>'AB'[z]).join(' ')],['Crossing',n],['Local',4-n]]];},
   'Top two source cards belong to worker A and bottom two to B. The upper output pair goes to worker A and the lower pair to worker B. Swapping destinations sends each key to the opposite worker.',
   synthetic+'The shuffle redistributes records by key. This trace counts records crossing worker boundaries, excluding local copies and protocol overhead.',
   given('Worker A starts with two B pairs. Worker B has one B pair. Route by letter.',moving(2)),
   (i,r)=>{const n=i+3,m=idx(i)+1;
     return story(`Worker A holds ${n} A pairs and ${m} B pair${m===1?'':'s'}. Worker B holds 2 A pairs and 4 B pairs. ${r?'Swap destinations so A keys go to B and B keys to A.':'Each key goes to the matching worker.'}`,
      moving(r?n+4:m+2),count('Local pairs?',r?m+2:n+4,'Only matching source and destination are local.','Count the other group at each worker.'),shuffle(i));},
   ({v,b},u,k,intro)=>cap(b?'A → B   ·   B → A':'A → A   ·   B → B')+routeDraw(v,u,b)+foot(v.filter((x,j)=>(b?1-x:x)!==Math.floor(j/2)).length+' crossing',intro));
 const audit=i=>Q(i,'Why check both keys as well as the grand total?','Opposite errors can cancel in the total','Each key always has the same total','The grand total fixes every group',
   'A transfer from one key to another can preserve the overall sum.','Imagine one mislabeled reading.');
 const reduceQ=(j,x)=>N('Correct total for '+j+'?',x,'reading units','Collect all values with the named key, then sum them.','A value can arrive from either worker.');
 plan(34,'The balanced mistake','Validate each reduced sum against the original labeled values.',audit,
   Q(0,'Moving one reading from A to B without changing its value preserves what?',
    'The grand total','Every key total','The number of A rows','Only the label changes, so the value is still included once overall.','Compare the set of values.'),
   [['Transferred value',2,4,6],['Report','Correct','Move it to B']],tData('Use a larger A reading.','Mislabel that reading.',2,'Compare the next error.'),
   (a,b)=>{const x=2*(a+1),y=4+(b?0:x),z=8+(b?x:0);
     return [{x,y,z},[['True A',4+x],['True B',8],['Reported A',y],['Reported B',z],['Grand total',x+12]]];},
   'A has four plus the selected value. B has eight. Follow the selected card into each report and compare both keys.',
   synthetic+'Every source value must contribute once to the correct group. The error scenario intentionally assigns one value to a different field.',
   given('Worker one has A 3 and B 4. Worker two has A 6.',reduceQ('A',9)),
   (i,r)=>{const n=i+5,b=4+idx(i),d=idx(i)-1,x=n+b+(r?1:0);
     return story(`First worker has A ${n} and B ${b}. Second has A ${b} and B 6. ${r?'A further A reading of 1 arrives.':'There are no more inputs.'} Reported A is ${x+d}.`,
       reduceQ('A',x),reduceQ('B',b+6),score(i,d),audit(i));},
   ({x,y,z,b},u,k,intro)=>cap('Source A   ·   4 + '+x+'      B   ·   8')+card(86,183,x,0,154)+
    packet([251,210],[495,b?302:137],u,b?amber:aqua)+card(509,112,'A '+y,0,211)+card(509,276,'B '+z,1,211)+foot('Total   '+(y+z),intro));


 // All times are seconds on the same synthetic clock. Half-open windows never double-count a boundary.
 const event=i=>Q(i,'Which timestamp groups readings by when the observation occurred?',
   'Event time','Processing time','File size','Event time stays with the observation when processing is delayed.','Identify the sensor clock.');
 const delay=d=>elapsed('Arrival delay?',d,'Subtract the corrected event timestamp from arrival time.','Match both clocks first.');
 const clock=(x,t,c,u)=>circle([x,216],101,c,steel,6)+series(12,j=>{
   const v=[Math.sin(j*Math.PI/6),-Math.cos(j*Math.PI/6)];
   return line(add([x,216],mul(v,84)),add([x,216],mul(v,94)),ice,3);
 })+arrow([x,216],[x+73*Math.sin(t*Math.PI/30),216-73*Math.cos(t*Math.PI/30)],c,5)+
    pulse([x,216],u,9)+tag(x,360,t+' s');
 plan(41,'Two clocks','Identify occurrence and receipt even when arrivals are out of order.',event,
   Q(0,'Does a longer transmission delay change the event timestamp?',
    'No, it changes arrival','Yes, it rewrites history','Yes, it forces a new unit','A timestamp captured at observation is independent of the subsequent delay.','Follow the original event.'),
   [['Event in s',5,15,25],['Delay in s',4,20]],tData('Advance the observation.','Delay the delivery.',2,'Observe again.'),
   (a,b)=>{const t=5+10*a,d=4+16*b;return [{t,d},[['Event',t+' s'],['Receipt',t+d+' s'],['Delay',d+' s']]];},
   'The left clock shows when the reading was taken. The right clock shows when it arrived. Both dials span one minute.',
   synthetic+'Assume synchronized clocks unless an explicit correction is supplied. Network delay can change arrival order without changing observation order.',
   given('An event occurs at 7 s and arrives at 18 s.',delay(11)),
   (i,r)=>{const t=20+3*i,d=4+idx(i)*4,k=r?2:0;
    return story(`A occurs at ${t+k} s on its sensor clock and arrives at ${t+d} s. ${r?'The sensor is 2 s fast.':'The clock is correct.'} B occurs at ${t+3} s and arrives at ${t+8} s on correct clocks.`,
     given('Consider event A.',delay(d)),rank(i,'Which arrives first?',8,d,['A','B','Together']),event(i));},
   ({t,d},u,k,intro)=>cap('Occurrence     ·     receipt')+clock(197,t,aqua,u)+clock(603,t+d,amber,u)+packet([311,216],[490,216],u)+foot('Delay   '+d+' s',intro));
 const windows=i=>Q(i,'Why include the start but exclude the end?',
   'Each boundary event belongs to just one adjacent window','It counts boundary events twice','It removes all events on the clock',
   'The next window owns the shared boundary.','Find the interval beginning at the boundary.');
 const start=t=>elapsed('Containing window starts when?',t,'Divide the event timestamp by width, take the whole quotient and multiply by width.','Use the earlier boundary or the exact matching start.');
 const timeline=(n,t,u,w=10)=>{
   const x=70+t*660/(w*3);
   return series(3,j=>block(66+j*221,187,217,85,'['+j*w+', '+(j+1)*w+')',j===n?1:0))+
    ticks(68,302,660,12)+line([68,302],[728,302],ice,3)+arrow([x,106],[x,173],white,5)+led([x,301],u);
 };
 plan(42,'The boundary second','Assign observations to half-open event-time intervals.',windows,
   Q(0,'A window includes its start and excludes its end. Which contains an event at ten seconds?',
    'The one from ten to twenty','The one from zero to ten','Both of those windows','Ten is the second start and the first excluded end.','Check the square bracket.'),
   [['Event in s',9,10,11],['Width in s',10,5]],tData('Land on a boundary.','Narrow the windows.',2,'Step beyond the boundary.'),
   (a,b)=>{const t=9+a,w=b?5:10,n=Math.floor(t/w);return [{t,w,n},[['Event',t+' s'],['Included start',n*w+' s'],['Excluded end',(n+1)*w+' s']]];},
   'The pointer marks event time. A square bracket admits the start. A round bracket excludes the end.',
   synthetic+'Windows begin at zero, have equal width and never overlap. They depend only on event time after any correction.',
   given('Ten-second windows begin at zero. An event occurs at 30 s.',start(30)),
   (i,r)=>{const w=10,t=(i+1)*w+idx(i)-1,k=r?1:0,s=Math.floor(t/w)*w;
    return story(`Windows start at 0 s every 10 s and exclude the end. Event time is ${t+k} s. ${r?'Subtract 1 s of clock bias first.':'No correction applies.'}`,
      start(s),elapsed('Seconds since the included start?',t-s,'Subtract the chosen window start from corrected event time.','An exact boundary gives zero.'),windows(i));},
   ({n,t,w},u,k,intro)=>cap('Event   '+t+' s')+timeline(n,t,u,w)+foot('Starts at   '+n*w+' s',intro));
 const late=i=>Q(i,'What decides whether this model can still revise a closed window?',
    'The progress marker compared with its retention deadline','Only the value of the reading','Only the file size',
    'The simulator retains a closed result up to its declared cutoff.','Separate event assignment from revision permission.');
 const revise=(i,t,h)=>choose(i,'What does this simulator do?',['Revise the result','Log separately','Discard the whole window'],t<=h?0:1,
    'This teaching policy allows revision at the deadline itself. Later arrivals go to a separate log.','Compare progress with end plus allowance.');
 const retention='A watermark is a progress estimate in event time. Our toy policy publishes at the end, accepts corrections while the watermark is at most end plus allowance, then logs later arrivals separately. This exact equality convention is specific to this model.';
 const marker=(t,h,u)=>line([87,227],[707,227],ice,6)+line([87,227],[87+55*h,227],aqua,12)+ticks(87,227,550,10)+
   arrow([87+55*t,114],[87+55*t,203],white)+led([87+55*t,227],u)+tag(87+55*h,313,'Cutoff',ivory);
 plan(43,'Room for late readings','Compare a watermark with a revision deadline.',late,
   Q(0,'A past event arrives while its result is retained. Which window is relevant?',
    'Its original event-time window','The next unused window','Every earlier window','Retention affects permission to revise, not the event timestamp.','Look at the original event.'),
   [['Watermark in s',12,14,16],['Allowance in s',2,4]],tData('Move beyond the first deadline.','Increase retention.',2,'Advance progress again.'),
   (a,b)=>{const t=12+2*a,h=12+2*b;return [{t,h},[['Window end','10 s'],['Watermark',t+' s'],['Deadline',h+' s'],['Revise',yesNo(t<=h)]]];},
   'The published window ends at ten seconds. The arrow shows progress along the clock after publication. The highlighted interval allows revision.',
   retention,given('A window ends at 20 s with 4 s allowance. Watermark is 24 s.',revise(0,24,24)),
   (i,r)=>{const x=10+i,h=x+4+(r?2:0),t=h+idx(i)-1;
    return story(`A published window ends at ${x} s with allowance 4 s. ${r?'Extend retention by 2 s before evaluating.':'Keep this allowance.'} A late member arrives at watermark ${t} s. The deadline is inclusive.`,
      elapsed('Revision deadline?',h,'Add the allowance to the window end.','Use the revised allowance.'),revise(i,t,h),late(i));},
   ({t,h},u,k,intro)=>cap('Watermark   '+t+' s')+marker(t-10,h-10,u)+foot('Deadline   '+h+' s',intro));
 const update=i=>Q(i,'Why replace a prior total when issuing a revised full total?',
   'Adding both totals counts earlier records twice','Replacement discards every late event','The prior total was never published',
   'A revised complete result already includes retained records.','Distinguish a full snapshot from a delta.');
 const report=x=>N('Latest published sum for the first window?',x,'reading units','Apply a new member only inside its original window and before the retention deadline.','Check membership and deadline separately.');
 plan(44,'An amended report','Update only the correct retained event-time window.',update,
   Q(0,'A window excludes its end. Does a reading exactly at that end belong in this report?',
    'No, it belongs to the next window','Yes, because the report is retained','Yes, both windows include it',
    'Keeping a result longer does not extend its event interval.','Check the original bounds.'),
   [['Event time in s',8,9,10],['Watermark in s',13,15]],tData('Use the last whole second inside.','Cross the deadline.',2,'Inspect the boundary.'),
   (a,b)=>{const t=8+a,m=13+2*b,x=25+(t<10&&m<=14?4:0);
    return [{t,m,x},[['Published','25 units'],['New event',t+' s'],['Watermark',m+' s'],['Replacement value',x+' units'],['Change',x-25]]];},
   'One new reading is worth four units. The report covers zero inclusive to ten exclusive with four seconds of allowance.',
   retention+' Each incoming event here is unique. Replace a stored total with the revised full total rather than adding both.',
   given('A retained window contains 20 units and receives one eligible new reading of 6.',report(26)),
   (i,r)=>{const x=30+i,t=idx(i)===2?10:9,m=idx(i)===1?15:14,h=r?3:0;
    return story(`The first window includes 0 s but excludes 10 s. Revision is allowed through watermark 14 s. Its sum is ${x}. A new reading of 5 at ${t} s arrives at watermark ${m} s. ${r?'Also process value 3 from time 7 s at that same watermark, applying the same rule.':'No other value arrives.'}`,
      report(x+(t<10&&m<=14?5:0)+(m<=14?h:0)),given('Use the reading of 5 in successive ten-second windows.',start(t<10?0:10)),update(i));},
   ({t,m,x},u,k,intro)=>cap('Event '+t+' s   ·   watermark '+m+' s')+timeline(t===10?1:0,t,u)+foot('Published   '+x,intro));


 // Source rewind is distinct from protecting writes that already reached an external receiver.
 const once=i=>Q(i,'What makes the modeled write idempotent?','Repeating the same write leaves the same stored state','It guarantees delivery happens once','It makes the input smaller',
   'An identical write under a stable unique key replaces the same value here. Retries can still occur.','Compare final states after repeats.');
 const saved=x=>N('Stored sum after all deliveries?',x,'reading units','Count each distinct identifier once on replacement, or every delivery on append.','Which write rule is active?');
 const same=(n,u,b)=>series(n,j=>card(98,88+71*j,'K  6',0,144)+
   packet([259,117+71*j],[500,b?217:117+71*j],u))+
   series(b?1:n,j=>card(531,b?191:88+71*j,'K  6',b?1:0,153));
 plan(51,'One key returns','Compare replay through append and keyed replacement.',once,
   Q(0,'A write is idempotent. Can the same event still arrive twice?',
    'Yes, delivery can repeat','No, the network cannot retry','No, all keys are deleted','The guarantee concerns the effect of repeated identical writes.','Separate delivery from state.'),
   [['Copies delivered',1,2,3],['Receiver','Append','Replace by ID']],tData('Replay once.','Use keyed replacement.',2,'Deliver another copy.'),
   (a,b)=>{const n=a+1,x=b?1:n;return [{n},[['ID','K'],['Value',6],['Stored rows',x],['Stored sum',6*x]]];},
   'Each card is the same event. Compare how many rows survive an append versus a write keyed by the identifier.',
   synthetic+'IDs are stable and unique to a logical reading. Repeats have identical payload. Keyed replacement is atomic and durable in this model. Conflicting payloads need their own resolution policy.',
   given('ID K has value 6. Three identical deliveries use keyed replacement.',saved(6)),
   (i,r)=>{const x=i+5,h=idx(i)+2,b=i%2===1;
     return story(`ID K carries ${x} units and arrives ${h} times. ${r?'ID L carries the same value once.':'No other IDs arrive.'} The receiver ${b?'replaces by ID':'appends each copy'}.`,
       saved(x*((b?1:h)+Number(r))),count('Distinct event count?',1+Number(r),'Different IDs are distinct even if values match.','Count identifiers, not values.'),once(i));},
   ({n,b},u,k,intro)=>cap(b?'Replace by ID':'Append every copy')+same(n,u,b)+foot((b?6:6*n)+' units stored',intro));
 const snap=i=>Q(i,'What must a consistent checkpoint associate?',
   'Saved state and the corresponding source positions','Only the wall clock','Only the largest key',
   'Positions must resume just after the records already incorporated in restored state.','Trace the saved prefix.');
 const replay=x=>count('Rows read after restoration?',x,'Start at the first row absent from the restored state. Include the last available row.','Subtract the saved prefix from total rows.');
 const reload=(x,y,u,n=8)=>series(n,j=>block(56+87*j,163,77,76,j+1,j<x?0:j<y?1:2))+
   arrow([56+87*x,127],[56+87*x,157],white,5)+
   packet([71+87*x,285],[734,285],u);
 plan(52,'Restore the reader','Recover source position and state from the same checkpoint.',snap,
   Q(0,'A snapshot already includes rows one through six. Which row is next?','Seven','Six','One',
     'The saved prefix ends with six, so resume immediately after it.','Use inclusive row numbering.'),
   [['Saved through row',2,4,6],['Reached before stop',6,7]],tData('Save through four.','Read further before stopping.',2,'Advance the checkpoint.'),
   (a,b)=>{const x=2+2*a,y=6+b;return [{x,y},[['Saved prefix',x],['First recovered row',x+1],['Repeated work',y-x],['Remaining input',8-x]]];},
   'Eight rows are available. Cyan rows belong to the snapshot, gold rows were processed after the save and purple rows are new.',
   synthetic+'Rows are numbered from one. Stop positions and saved prefixes are inclusive. The source can replay. Restoring internal state alone cannot roll back external writes.',
   given('There are 15 rows and the snapshot includes rows one through nine.',replay(6)),
   (i,r)=>{const n=i+17,x=i+4+idx(i),k=r?2:0,y=n-2;
     return story(`Input has ${n} rows numbered from 1. A checkpoint includes through row ${x}. ${r?'A later completed snapshot includes 2 additional rows.':'It is the latest snapshot.'} Work stopped after row ${y}. Restore the latest snapshot.`,
      replay(n-x-k),N('First row read after restoration?',x+k+1,'row number','Resume just after the last saved row.','Use the latest completed snapshot.'),snap(i));},
   ({x,y},u,k,intro)=>cap('Saved through '+x+'   ·   stop '+y)+reload(x,y,u)+foot('Resume at row '+(x+1),intro));
 const evolve=i=>Q(i,'What supplies a value when an older record lacks the new field here?',
   'A declared reader default','A random observed value','The last row from another source',
   'A declared default lets this reader resolve a missing field. An existing field keeps its stored value.','Separate absent from explicitly stored.');
 const schema=(i,j)=>choose(i,'How does this reader interpret an older missing field?',
    ['Use the declared default','Reject this record','Infer from its neighbor'],j,
    'The field is required by the reader. Without a declared default, an old record missing that field cannot be resolved.','Check the reader contract.');
 plan(53,'The absent field','Distinguish a missing field from an explicit value under schema evolution.',evolve,
   Q(0,'The stored reading has a field explicitly set to zero. The reader default is five. Which value is read?',
    'Zero','Five','Both added','An explicit compatible value wins over a default.','Is the field absent?'),
   [['Stored field','Absent','Zero','Seven'],['Reader','Required only','Default five']],tData('Read explicit zero.','Enable a default.',0,'Read a missing field.'),
   (a,b)=>{const z=a?a===1?0:7:b?5:'Reject';return [{z},[['Stored',['Absent','0','7'][a]],['Reader default',b?'5':'None'],['Result',z],['Used default',yesNo(!a&&b===1)]]];},
   'Follow the quality field from the file into a reader requiring a whole number. A short underline marks a missing field.',
   synthetic+'This limited reader follows the missing-field rule for a required integer in a compatible record schema. An absent field differs from an explicit zero. Nullability, aliases and type promotion are outside this exercise.',
   given('The reader has no default.',schema(1,1)),
   (i,r)=>{const n=i+3,x=2+idx(i),b=i%2===0;
     return story(`An archive contains ${n} older records missing a required integer and ${x} with explicit values. ${r?'Another 3 store explicit zero.':'There are no others.'} The reader ${b?'declares a default of 5':'has no default'} and handles each record separately.`,
      schema(i,b?0:1),count('Records read successfully?',(b?n:0)+x+(r?3:0),'All explicit values are compatible. Include older records only if resolvable.','A zero is present.'),evolve(i));},
   ({a,b,z},u,k,intro)=>cap(b?'Default   5':'Required   ·   no default')+
     block(76,163,200,104,['Missing',0,7][a])+(a?'':line([129,246],[222,246],rose,5))+
     packet([289,212],[500,212],u)+block(514,163,208,104,intro?'Read':z,b?1:2)+foot('Reader result   '+z,intro));
 const durable=i=>Q(i,'Why can a consistent checkpoint alone still leave duplicate output?',
   'External writes may survive the rewind','A checkpoint always erases every output','The first saved row must be corrupt',
   'A write after the checkpoint may already be durable at the receiver. Replaying it requires coordinated output or idempotence.','Which state actually rolls back?');
 const outputs=x=>count('Final rows at the receiver?',x,'The durable prefix remains. Append adds every replay. Keyed replacement overwrites matching IDs.','Count overlap once for replacement.');
 plan(54,'A stalled partition','Rewind a source without double-counting an external committed prefix.',durable,
   Q(0,'An event already written externally is replayed after a restore. Which avoids a second row here?',
    'Use the original event ID for keyed replacement','Append another copy','Assign a fresh ID to the copy',
    'A stable event identity lets the receiver update its earlier row.','The receiver keeps existing writes.'),
   [['Durable through row',3,5,7],['Sink','Append','Keyed replacement']],tData('Publish two beyond the save.','Change the receiver.',2,'Publish more before failure.'),
   (a,b)=>{const y=3+2*a;return [{y},[['Saved through',3],['Written before interruption',y],['Resent',y-3],['Final rows',b?8:y+5]]];},
   'The snapshot covers three of eight rows. Gold marks the records written externally after the snapshot. The lower arrow shows recovery.',
   synthetic+'Each input has a distinct stable ID. One durable sink survives the failure. Recovery sends every row after the saved prefix exactly once on this retry.',
   given('Eight source rows exist. Five are already durable. An append receiver gets rows four through eight again.',outputs(10)),
   (i,r)=>{const x=i+10,n=x+10,y=x+3+idx(i),b=i%2===0,k=r?2:0;
     return story(`There are ${n} unique IDs. Snapshot covers rows through ${x}. Sink already stores rows through ${y}. ${r?'A newer checkpoint covers 2 more rows without changing the sink.':'No newer save exists.'} Restore the latest save. The sink uses ${b?'keyed replacement':'append'}.`,
       replay(n-x-k),outputs(b?n:y+n-x-k),count('Resent IDs already present?',y-x-k,'Compare durable and restored prefixes.','Find their difference.'),durable(i));},
   ({b,y},u,k,intro)=>cap((b?'Keyed':'Append')+'   ·   written '+y)+reload(3,y,u)+foot((b?8:y+5)+' final rows',intro));


 // The hot key remains indivisible. A small census provides a real benchmark for the estimator.
 const skew=i=>Q(i,'Why might adding workers fail to shorten this job?',
   'One unsplit key still occupies one worker','The clock stops when a worker is added','A free worker must erase the queue',
   'The slowest worker determines completion. A key routed to only one worker cannot use extra workers directly.','Find the longest queue.');
 const slow=t=>elapsed('Completion time?',t,'Workers start together and each queue drains at its own rate. Wait for the last one.','Use the maximum, not the sum.');
 const queue=(x,j,n,u)=>bankBox(x,83,146,286)+tag(x+73,120,'W'+(j+1))+
    series(n,m=>panel(x+23+51*(m%2),322-23*Math.floor(m/2),46,19,markColor[j?0:1],fillColor[j?0:1],4))+
    line([x+14,335-n*10*u],[x+132,335-n*10*u],white,4);
 const hotNote='Each blue block is a separate cold key. All amber blocks share one key and stay on the first worker. Other workers divide the twelve cold records evenly. One row takes one second, queues drain in parallel, and startup and network costs are zero.';
 plan(61,'One heavy key','Partition records unevenly and trace the last worker to finish.',skew,
   Q(0,'One worker takes twelve seconds. All other workers finish in four. When does this simultaneous job finish?',
    'After twelve seconds','After four seconds','After their times are summed','Every result is required.','Find the last completion.'),
   [['Workers',2,3,4],['Hot rows',6,18]],tData('Spread the other keys.','Send more hot events.',2,'Add a fourth worker.'),
   (a,b)=>{const n=a+2,h=6+12*b,x=12/(n-1),q=[h,...seq(n-1).map(()=>x)],t=Math.max(...q);
    return [{n,h,x,t},[['Rows per worker',q.join(' / ')],['Last workers',q.flatMap((v,j)=>v===t?['W'+(j+1)]:[]).join(', ')],['Elapsed',t+' s'],['Total rows',12+h]]];},
   'Compare the queue heights before and after adding a worker. Gold records stay together. Follow which workers set the elapsed time.',
   synthetic+hotNote,given('Three simultaneous queues require 10, 4 and 4 seconds.',slow(10)),
   (i,r)=>{const n=r?4:3,x=i+5,h=x+idx(i)-1;
    return story(`Worker one owns ${h} records with one unsplit key. Divide ${x*(n-1)} other records equally among the remaining workers. Use ${n} workers in all. Each worker processes one row per second, starting together.`,
     slow(Math.max(h,x)),rank(i,'Which load sets the completion time?',h,x,['Hot key','Other workers','Both']),
     count('Rows on each remaining worker?',x,'Exclude the first worker from the split.','Divide only among the other workers.'),skew(i));},
   ({n,h,x,t},u,k,intro)=>cap('First key   ·   '+h+' rows')+series(n,j=>queue(400-88*n+15+176*j,j,j?x:h,u))+foot('Last finish   '+t+' s',intro));
 const reserve=i=>Q(i,'What does this fixed reservation charge for?',
    'Every reserved worker until job completion','Only the busiest worker','Only bytes in the result',
    'An idle reserved worker still consumes reserved time in this tariff.','Inspect the billing interval.');
 const billed=x=>N('Total reserved cost?',x,'credits','Multiply workers by billed seconds and the stated rate.','Account for billed time on idle workers.');
 plan(62,'Idle but reserved','Evaluate elapsed time and billed capacity separately.',reserve,
   Q(0,'Half the runtime with twice the workers at the same per-second tariff costs what?',
    'The same total','Half the total','Twice the total','The product of worker count and time is unchanged.','Use worker-seconds.'),
   [['Workers',2,3,4],['Tariff per worker-second',1,2]],tData('Reserve three workers.','Change the tariff.',2,'Measure four workers.'),
   (a,b)=>{const n=a+2,t=[12,10,10][a],x=n*t*(1+b);return [{n,t,x},[['Runtime',t+' s'],['Reserved time',n*t+' worker-seconds'],['Charge',x+' credits']]];},
   'Each horizontal strip shows a reservation for the entire run. Compare the recorded times with the number of strips.',
   synthetic+'Measured runtimes are supplied independently of the billing rule. Each reserved worker is billed until the last finishes. Credits are imaginary and there is no transaction.',
   given('Three workers run ten seconds at two credits per worker-second.',billed(60)),
   (i,r)=>{const n=2+idx(i),t=10+i,v=r?5:0,idle=2+idx(i);
     return story(`Reserve ${n} workers for a ${t} second job at 2 credits per worker-second. ${r?'An additional 5 seconds of setup are billed on every worker.':'Setup is free.'} One worker is idle for ${idle} seconds but remains reserved.`,
       billed(2*n*(t+v)),N('Billed idle cost?',2*idle,'credits','Multiply the idle time of the one reserved worker by the tariff.','Only the named idle interval is asked about.'),reserve(i));},
   ({b,n,t,x},u,k,intro)=>cap((1+b)+' credits per worker-second')+series(n,j=>levels(112,95+j*72,t,12,u,j?ice:amber,555))+foot(x+' credits',intro));
 const relative=i=>Q(i,'Why can the same absolute error matter more on a small reference?',
   'It is a larger fraction of the reference','The units must change','Small references have no true values',
   'Relative error divides by a positive reference size. An absolute error alone omits scale.','Hold the numerator fixed.');
 const err=x=>N('Absolute error?',x,'items','Take the nonnegative distance from estimate to reference.','Ignore the direction for this quantity.');
 const pct=x=>N('Absolute percentage error?',x,'%','Divide absolute error by the positive exact reference and multiply by one hundred.','Use the exact reference as denominator.');
 const qualifies=(i,q)=>choose(i,'Does this result satisfy the inclusive error limit?',['Yes','No','Reference unavailable'],q?0:1,'Equality satisfies the stated limit.','Compare the same type of error.');
 plan(63,'Same gap, different scale','Compare signed, absolute and relative approximation errors.',relative,
   Q(0,'An estimate is below the exact count. What sign does estimate minus exact have?','Negative','Positive','Always zero',
    'Subtracting a larger reference yields a negative error.','Use the given order.'),
   [['Estimated minus exact',-5,0,5],['Reference count',50,100]],tData('Match the reference.','Use a larger reference.',2,'Add the same absolute error.'),
   (a,b)=>{const d=(a-1)*5,x=50+50*b;return [{d,x},[['Exact',x],['Estimate',x+d],['Absolute error',Math.abs(d)],['Absolute percentage',Math.abs(d)*100/x+'%']]];},
   'The top strip gives the exact count. The second shows the estimate against the vertical reference marker.',
   synthetic+'These are benchmarked counts. An observed error is not a guarantee on future estimates. Relative error requires a nonzero reference.',
   given('An estimate is 55 against a reference of 50.',pct(10)),
   (i,r)=>{const n=i+2,x=100*n,e=n*(idx(i)+1),z=r?2:0;
     return story(`A reference has ${x} items. The estimate is ${x+bias(i)*e+z}. ${r?'Remove a known overcount of 2 from the estimate.':'Use it directly.'} The limit is 2 percent absolute error, inclusive.`,
      err(e),pct(e/n),qualifies(i,e<=2*n),relative(i));},
   ({d,x},u,k,intro)=>cap('Exact '+x+'   ·   estimate '+(x+d))+levels(113,124,x,110,u,aqua,572)+levels(113,261,x+d,110,u,amber,572)+
     line([113+5.2*x,96],[113+5.2*x,340],white,4,'8 7')+foot('Absolute error   '+Math.abs(d)*100/x+'%',intro));
 const benchmark=i=>Q(i,'Why repeat the benchmark on a different sample?',
   'An estimate can vary with the sample','One successful sample proves every future result','The exact reference depends on the chosen sample',
   'The same population admits many different sample compositions.','Inspect which items were selected.');
 const classify=(i,ok,cheap)=>choose(i,'Which limits does the sample plan meet?',['Both','Only the work limit','Only the error limit'],!ok?1:cheap?0:2,
   'Check absolute count error and number of records scanned separately. Both thresholds include equality.','Work is measured in inspected records.');
 const flags=[1,1,0,0,1,0,0,0,1,0,1,1];
 plan(64,'A census and a sample','Compare a supplied sample estimator to an exact count under work and accuracy limits.',benchmark,
   Q(0,'A fixed sample contains half the records. How do we scale its flag count here?',
    'Double the count','Halve the count','Keep only the first flag','This illustrative expansion multiplies by total size over sample size.','What fraction was inspected?'),
   [['Start row',1,3,5],['Sample length',3,6]],tData('Move the sample.','Read more rows.',2,'Try a later start.'),
   (a,b)=>{const start=2*a,n=3+3*b,k=flags.slice(start,start+n).reduce((p,q)=>p+q,0),x=k*12/n;
     return [{start,n,k,x},[['Exact scan','12 rows, 6 flags'],['Sample flags',k],['Scaled estimate',x],['Absolute error',Math.abs(x-6)],['Rows avoided',12-n]]];},
   'Diamonds mark flagged rows. The outline selects a consecutive sample. Check how much work the shorter scan saves.',
   synthetic+'Estimate total flags by multiplying sample flags by total rows divided by scanned rows. The deterministic contiguous sample may be biased. The full reference scan is a separate check, excluded from the work budget.',
   given('The sample scan uses 6 rows of a 6-row budget. Its error is 1 item with an inclusive limit of 1.',classify(0,true,true)),
   (i,r)=>{const n=10+i,x=n*2,h=idx(i)===1?n+2:n,y=r?5:4,e=idx(i)===1?3:1,z=idx(i)===2?x-1:x,t=y*n+e;
    return story(`A reference census found ${t} flagged items in ${y*x} rows. A supplied sample of ${x} rows contains ${h} flags. The work limit is ${z} sample rows. The error limit is ${r?'2 items':'1 item'}. Both are inclusive.`,
      N('Scaled count estimate?',h*y,'items','Multiply the sample count by total rows divided by sample rows.','Recover the expansion factor.'),err(Math.abs(t-h*y)),
      classify(i,Math.abs(t-h*y)<=(r?2:1),x<=z),benchmark(i));},
   ({start,n,x},u,k,intro)=>cap('Census   ·   twelve rows')+series(12,j=>block(49+59*j,160,54,91,flags[j]?'◆':'○',flags[j]?1:0))+
     panel(45+start*59,147,59*n+3,116,white,'none',7)+packet([70+59*start,317],[70+59*(start+n-1),317],u)+foot('Estimate   '+x+' flags',intro));

})(typeof window==='undefined'?globalThis:window);
