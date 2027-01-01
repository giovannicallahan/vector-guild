/* Memory • Fictional behavioral records and explicit toy models. No personal profiling. Each mission is a deterministic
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
   const id='memoryLab'+key+f.beat+(f.intro?'i':'w');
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
   const id='U13-P03-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Memory',experiment,draw,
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

 const n3=(x)=>decimal(x,3),sites=['Ridge','Valley','Coast'];
 const axis=(x,y,w,h)=>line(x,y-h,x,y,Gray,3)+line(x,y,x+w,y,Gray,3)+many(4,j=>line(x,y-h*j/4,x+w,y-h*j/4,'#718abc4f',2));
 const mag=(i,rev,n=20,step=1)=>origin(i,rev,n,step)/10;
 const signText=x=>x>0?'Higher':x<0?'Lower':'Equal';
 function summary(s,entries){
   return entries.map(([l,v],j)=>{const x=171+229*j,c=j===2?Gold:Cyan;
     return card(x,210,211,198,c)+tag(x,168,l,White)+tag(x,239,v,c)+(j===2?diamond(x,275,10,c):dot(x,275,8,c));}).join('')+scan(119,348,562,s);
 }

 const wordMap=['Moon','Leaf','Kite','Pear','Bell','Fish'];
 const label=(s,a,b,c)=>summary(s,[a,b,c]);
 function tile(x,y,j,c=Cyan){
   const shape=[()=>dot(x,y,26,Gold)+dot(x+11,y-7,23,Deep),
    ()=>poly([[x-24,y-24],[x+13,y-18],[x+27,y+20],[x-16,y+12]],Mint)+line(x-22,y-22,x+25,y+24,Deep,4),
    ()=>diamond(x,y,28,Violet)+line(x,y+22,x+10,y+36,Violet,3),
    ()=>dot(x,y+8,19,Mint)+dot(x,y-7,12,Mint)+line(x,y-16,x+5,y-28,Gold,5),
    ()=>poly([[x-22,y+15],[x-15,y-18],[x,y-27],[x+15,y-18],[x+22,y+15]],Gold)+dot(x,y+21,6,Gold),
    ()=>poly([[x-28,y],[x,y-17],[x+20,y],[x+34,y-12],[x+34,y+12],[x+20,y],[x,y+17]],Cyan)+dot(x-11,y-4,3,Deep)];
   return rect(x-51,y-50,102,98,Deep,13,c,2)+shape[j]()+tag(x,y+89,wordMap[j],White);
 }
 function cards(s,js,active=-1){
   const dx=650/js.length;
   return js.map((j,k)=>tile(400+dx*(k-(js.length-1)/2),185-(s.intro&&k===active?s.glide*14:0),j,k===active?Gold:Cyan)).join('')+scan(126,344,548,s);
 }
 function panelPlot(s,ys,step=20){
   const X=j=>158+494*j/(ys[0].length-1),Y=y=>311-185*y/step;
   return panel(79,89,642,264)+[0,.5,1].map(q=>line(143,Y(step*q),675,Y(step*q),Slate,2,'6 7')+tag(110,Y(step*q)+8,q*step,Gray)).join('')+
     ys.map((v,k)=>curve(v.map((y,j)=>[X(j),Y(y)]),k?Gold:Cyan,5)+v.map((y,j)=>k?diamond(X(j),Y(y),10,Gold):dot(X(j),Y(y),11,Cyan,Deep,2)).join('')).join('')+
     line(X(0)+494*s.glide,113,X(0)+494*s.glide,327,White,2);
 }
 function counts(s,n,m,color=Cyan){
   return many(m,j=>{const x=135+58*(j%10),y=162+87*Math.floor(j/10);
     return j<n?diamond(x,y,17,color):dot(x,y,13,Deep,Slate,3);})+scan(117,339,569,s);
 }
 const findPercent=(x,n=20)=>decimal(100*x/n);
 const fmt=(n,word)=>times(n,word,word+'s');
 const askNum=(q,v,u,w,h)=>number(q,decimal(v,2),u,w,h,.0051);

 const speech={};
 Object.assign(speech,{
  11:'A moon appears beside a leaf.|One viewer notices only the shapes.|Another links them in a story.|Which details appear in later reports?',
  12:'A set of symbols disappears.|Recall is checked after different delays.|Fewer answers return on some trials.|What does a missing answer mean?',
  13:'A word stays out of reach.|A picture offers a new clue.|Some earlier misses now become hits.|What can that change tell us?',
  14:'An answer is missing from the record.|Did the viewer notice the item?|Could a different cue help now?|Compare explanations against the available evidence.'
 });
 const modes=['Shape','Story','Mixed'];
 lessons(11,{
   title:'What entered the story?',goal:'Distinguish the task at encoding from later evidence about remembered details.',
   prediction:opts(0,'During a display, a viewer links two pictures in a story. Which process does that activity illustrate?', 'Encoding.|Delayed recall.|Counting later misses.', 'Encoding includes organizing new information as it is encountered.','When does the activity take place?'),
   reason:opts(1,'Why separate a viewing instruction from a later test?', 'The test can ask for different information.|Viewing always guarantees recall.|All details are tested equally.', 'A later report depends on both what was encoded and what the question asks for.','Which detail did the viewer attend to?'),
   controls:[['Viewing task',modes],['Later question',['Outline','Story link']]],trials,film,
   observe(a,b){const n=[[17,8],[10,16],[13,13]][a][b];
     return state(a,b,[['Viewing task',modes[a]],['Correct reports',n+' / 20'],['Observed accuracy',5*n+'%']],'These fictional groups answer one question each about an outline or an association. Compare the same later question across groups. The counts illustrate task-specific performance and cannot establish a universal best method.','Find which group leads on each question. Does the ranking stay fixed?',{n});},
   paint:({a,b,n},s)=>[modes[a]+' task   •   '+(b?'story link':'outline'),n+' correct reports in twenty',cards(s,[0,1,2],a)],
   guide:opts(0,'A picture pair is given a memorable nickname during viewing. Which process is illustrated?', 'Encoding.|A delayed test.|A false alarm.', 'The link is formed when the item is encountered.','Look at timing.')
 },(i,rev)=>{const n=origin(i,rev,42,1),k=i%2;
   return specimen('Two fictional groups each complete 500 trials on the same story question. The shape task yields '+(250+(k?n:-n))+' correct reports. The story task yields 250.',
    number(rev?'Find the size of the accuracy gap in percentage points.':'Find the absolute gap in correct reports.',rev?n/5:n,rev?'percentage points':'reports','Subtract the counts first. Each group has 500 trials, so divide the count gap by five for percentage points.','Use one group denominator.'),
    claim(i,'Which task has more correct reports on this question?','Story.|Shape.|They tie.',k,'The result describes these groups and this particular test.','Compare counts on the same question.'));
 });
 lessons(12,{
   title:'What remains after a delay?',goal:'Interpret retention evidence without equating a failed response with an erased memory.',
   prediction:opts(0,'A symbol is missed at a later free recall test. Does that observation prove that its memory was erased?','No.|Yes.|Yes, if the delay was long.', 'A miss can reflect weak initial encoding, a change during retention or difficulty retrieving the item.','What does the test directly observe?'),
   reason:opts(0,'Why keep the same test format across delay groups?','To limit differences caused by the retrieval task.|To guarantee everyone remembers.|To turn recall into a direct storage measure.', 'Changing both delay and test type obscures what differs between groups.','Compare like questions.'),
   controls:[['Symbol list',['A','B','C']],['Delay',['Immediate','One day','One week']]],trials,film,
   observe(a,b){const v=[[18,14,10],[16,12,9],[17,15,11]][a],n=v[b];
     return state(a,b,[['Correct in 20',n],['Misses',20-n],['Difference from immediate',signed(n-v[0])]],'Separate matched fictional groups answer the same type of question at each delay. Scores measure performance under these conditions. They cannot count stored memories directly.','Keep the list fixed and compare two delays. Identify what remains unknown.',{n});},
   paint:({a,b,n},s)=>['List '+ids[a]+'   •   '+['now','one day','one week'][b],n+' correct   •   '+(20-n)+' misses',counts(s,n,20)],
   guide:guide('Matched groups each have twenty trials. Immediate recall gives 17 correct and delayed recall 12. Find the drop in correct answers.',5,'answers','Compare the two counts.','A drop in reports describes observed performance.')
 },(i,rev)=>{const trials=500,early=420,late=early-origin(i,rev,31,1),drop=100*(early-late)/trials;
   return specimen(`Matched groups complete ${trials} trials each. Correct responses fall from ${early} immediately to ${late} after a delay.`,
    rev?number('How many delayed trials were missed?',trials-late,'trials',
      `The delayed group missed ${trials} − ${late} = ${trials-late} trials.`,'Only the delayed group enters the miss count.'):
      number('Find the observed fall in percentage points.',drop,'percentage points',
      `The drop is (${early} − ${late}) ÷ ${trials} × 100 = ${drop} percentage points.`,
      `Compare the immediate and delayed success rates. Each group had ${trials} trials.`),
    claim(i,'Which conclusion follows?','Lower delayed performance in these groups.|Every missed item was erased.|Encoding was identical for every item.',0,'The observations do not isolate a single memory process.','Separate a recorded response from a hidden state.'));
 });
 lessons(13,{
   title:'The clue that helps',goal:'Interpret successful cued recall following a free recall miss.',
   prediction:opts(1,'A word is missed on free recall and then produced after a category cue. What is most directly observed?','Successful cued retrieval after a miss.|Proof the word was permanently lost.|Proof the first test was scored wrongly.', 'Access can depend on the cue. One trial does not reveal all underlying processes.','Compare the two retrieval conditions.'),
   reason:opts(1,'Why separate a useful cue from a displayed answer?','A displayed answer could allow copying.|The cue must always spell the answer.|Only copied answers count as recall.', 'The distinction helps interpret how an answer was generated.','What information did the test supply?'),
   controls:[['Free recall hits',['6','9','12']],['Additional cue hits',['1','3','5']]],trials,film,
   observe(a,b){const first=6+3*a,extra=1+2*b;
     return state(a,b,[['Free recall',first],['Recovered after cue',extra],['Still missing',20-first-extra]],'From twenty items, only free recall misses receive a category cue. Additional hits are distinct items. A gain is compatible with cue-dependent access. This sequence alone cannot exclude practice or guessing.','Compare equal cue gains after different starting scores. Which items entered the cued test?',{first,extra});},
   paint:({first,extra},s)=>['Twenty items   •   two stages','Count each item once',label(s,['Free',first],['Cue',extra],['Unrecalled',20-first-extra])],
   guide:guide('Twelve items were missed. A category cue recovers five. How many remain missing?',7,'items','Remove the five recovered items from the twelve misses.','The cue test uses misses only.')
 },(i,rev)=>{const n=origin(i,rev,33,1);
   return specimen('In 600 fictional item trials, 300 answers return freely. Only misses receive a cue. Another '+n+' distinct answers then return.',
    number(rev?'How many answers remain unrecalled?':'How many distinct answers have been produced?',rev?300-n:300+n,'answers','The cued hits are new. Add them to the free hits first.','Avoid double counting.'),
    claim(i,'What does the sequence support?','Some free misses can later be retrieved.|Every miss was permanently lost.|A cue guarantees recall.',0,'The later answers show recovery under new conditions.','Follow the same missing items.'));
 });
 lessons(14,{
   title:'A missing answer',goal:'Use the evidence available to compare encoding and retrieval explanations.',
   prediction:opts(1,'A correct name follows a hint after a free miss. Which claim is least consistent with that record?','No correct response occurred at either test.|The first attempt failed.|The hint may have helped access.', 'The record includes a correct response after the hint.','Read both stages.'),
   reason:opts(2,'Why inspect whether the item was even shown?','Unavailable input is a separate explanation.|Every displayed item is fully encoded.|Delays can be measured only by counting items.', 'A presentation log can reveal a missing opportunity. It cannot guarantee attention.','Distinguish display from encoding.'),
   controls:[['Exposure record',['Not displayed','Displayed','Unknown']],['Later test',['No hint','Hint and miss','Hint and hit']]],trials,film,
   observe(a,b){const v=a===0?'No display':b===2?'Later success':'Unresolved';
     return state(a,b,[['Free response','Miss'],['Opportunity',['Absent','Recorded','Unclear'][a]],['Follow-up',['None','Miss','Correct'][b]],['Strongest observation',v]],'All records start with a free miss. Check the presentation log first. A correct answer without display could involve a guess or previous knowledge. A verified display alone does not demonstrate encoding or storage.','Compare an absent display with a verified display and a later correct response.',{v});},
   paint:({a,b,v},s)=>['A free miss   •   follow the record',v,label(s,['Display',['No','Yes','?'][a]],['Free','Miss'],['Cued',['None','Miss','Hit'][b]])],
   guide:opts(0,'A confirmed display is followed by two misses. Which mechanism is established?', 'None uniquely.|Certain erasure.|Certain inattention.', 'The observations leave multiple possibilities.','Was attention recorded directly?')
 },(i,rev)=>{const n=origin(i,rev,42,1),k=i%2;
   return specimen('Of 500 free misses, 100 items were never displayed and 400 were displayed. Among displayed misses, '+n+' later succeed with a hint. All other displayed misses still fail. Inspect '+(k?'a displayed item that still failed':'one such later success')+'.',
    number(rev?'How many displayed misses still fail after the hint?':'How many of all free misses lack a later success if absent items remain untested?',(rev?400:500)-n,'items','Use the displayed subset for post-hint failures. Include untested items only for the broader count with no recorded success.','Unknown follow-up is different from observed failure.'),
    claim(i,'What can be said about the inspected item?','A later correct answer was recorded.|The misses leave the mechanism unresolved.|It was never displayed.',k,'A later hit is observable. Repeated misses alone cannot identify a cause.','Follow that item’s own record.'));
 });
 Object.assign(speech,{
  21:'A short sequence appears on screen.|A moment later the cards vanish.|Another task may fill the delay.|Compare which patterns return in order.',
  22:'Three symbols fill a moving window.|A new card joins the sequence.|The earliest card leaves the window.|Which symbols still belong in order?',
  23:'Six symbols arrive in a row.|A familiar pair can form one unit.|An unfamiliar pair may remain separate.|How many units does this model count?',
  24:'The same sequence receives different spacing.|Some viewers already know these pairs.|Others see unfamiliar combinations of symbols.|What would support a grouping advantage?'
 });
 lessons(21,{
   title:'Hold the sequence',goal:'Compare maintenance conditions while holding sequence length and delay fixed.',
   prediction:opts(0,'Which task specifically asks for short-term maintenance?', 'Keep the same sequence available for a brief delay.|Replace the oldest item repeatedly.|Learn a fact across several days.', 'The contents stay fixed through the delay.','Does the list change?'),
   reason:opts(1,'Why compare the same list length when investigating a delay task?', 'Changing length too would introduce another difference.|Length can never affect performance.|Every delay requires a different length.', 'A matched comparison keeps the nominal load constant.','Isolate the factor of interest.'),
   controls:[['List length',['3','4','5']],['Delay condition',['Quiet','Extra task']]],trials,film,
   observe(a,b){const n=[[18,15],[15,11],[11,7]][a][b];
     return state(a,b,[['Length',3+a],['Exact recalls',n+' / 20'],['Misses',20-n]],'Separate fictional groups recall the complete list in order after the same delay. The counts illustrate a change under a concurrent task. They cannot establish a universal memory limit.','Hold length fixed and change the delay condition.',{n});},
   paint:({a,b,n},s)=>[(b?'Extra task':'Quiet delay')+'   •   '+n+' exact','Recall all cards in order',cards(s,range(3+a),a)],
   guide:guide('A group reproduces 13 of 20 sequences exactly. How many fail the exact-order rule?',7,'sequences','Subtract exact matches.','Count each list once.')
 },(i,rev)=>{const n=origin(i,rev,35,1);
   return specimen('At the same delay and list length, separate groups complete 500 lists each. Quiet recall has 360 exact lists. The additional task group has '+(360-n)+'.',
    number(rev?'How many additional-task lists fail the exact-match rule?':'Find the gap in percentage points.',rev?140+n:n/5,rev?'lists':'percentage points','Use 500 per group. Subtract exact matches from attempts for missed lists.','Do not combine the two denominators.'),
    claim(i,'Which conclusion fits this record?','Fewer exact matches with the extra task.|An exact capacity was established.|Every missed list was forgotten completely.',0,'The result describes these groups under two conditions.','A list can fail from one misplaced item.'));
 });
 lessons(22,{
   title:'Keep the latest cards',goal:'Update an ordered sequence by replacing outdated items.',
   prediction:opts(1,'Keep only the last two symbols. The stream is moon, leaf, kite. What remains in order?', 'Leaf, kite.|Moon, leaf.|Kite, leaf.', 'Kite enters after leaf and moon leaves.','Remove the oldest card.'),
   reason:opts(0,'How does this rule differ from maintaining one list?', 'Each arrival can replace an older item.|Every item remains forever.|The order no longer matters.', 'Updating changes which items are relevant.','Track which card leaves.'),
   controls:[['Symbols received',['4','5','6']],['Keep latest',['2','3','4']]],trials,film,
   observe(a,b){const v=range(4+a).slice(-(b+2));
     return state(a,b,[['Arrivals',wordMap.slice(0,4+a).join(', ')],['Keep',v.map(j=>wordMap[j]).join(', ')],['Left behind',2+a-b]],'This explicit last-items rule models an updating task. It prescribes what should remain without predicting any learner’s capacity.','Keep the window size fixed and add one symbol. Identify the departing item.',{v});},
   paint:({a,b,v},s)=>['Received '+(4+a)+'   •   keep '+(b+2),'Latest items in arrival order',cards(s,v,v.length-1)],
   guide:guide('Keep the last three symbols after eight arrivals. How many have left the window?',5,'symbols','Only three remain.','Compare total with retained.')
 },(i,rev)=>{const n=origin(i,rev,12,1);
   return specimen('Numbered cards arrive in order from 1 through '+n+'. The screen keeps the last four cards in arrival order.',
     number(rev?'After two further numbered cards, what is the oldest retained number?':'What is the oldest retained number?',n-(rev?1:3),'card number','Count four positions ending at the newest number, including that number itself.','The first retained number is three below the latest.'),
     claim(i,'Which operation preserves this rule at the next arrival?','Drop the oldest and append the new card.|Remove the newest and prepend the oldest.|Keep every card.',0,'Make room by discarding the earliest member.','Preserve arrival order.'));
 });
 lessons(23,{
   title:'A pattern becomes one unit',goal:'Distinguish a recognized chunk from a visible separator.',
   prediction:opts(1,'Why can a familiar pair behave like one unit?', 'Its learned pattern can be retrieved together.|Two symbols physically disappear.|Any line break guarantees one memory unit.', 'Familiar structure may allow several elements to be handled together.','What is already known?'),
   reason:opts(0,'Does this classroom counting rule measure a person’s capacity?', 'No, it assumes which pairs are recognized.|Yes, it is a diagnostic.|Only if all cards have colors.', 'The rule illustrates representation and does not predict individual recall.','Which assumptions were supplied?'),
   controls:[['Presented pairs',['1','2','3']],['Recognized',['None','First only','All']]],trials,film,
   observe(a,b){const n=1+a,r=[0,1,n][b],u=2*n-r;
     return state(a,b,[['Symbols',2*n],['Recognized pairs',r],['Modeled units',u]],'Each recognized nonoverlapping pair counts as one modeled unit. Each remaining symbol counts separately. Pairing alone does not force recognition.','Compare identical symbols with different recognition assumptions.',{n,r,u});},
   paint:({n,r,u,b},s)=>[2*n+' symbols   •   '+['none known','first known','all known'][b],'Modeled units   '+u,cards(s,range(2*n))+
     many(r,j=>line(96+650*j/n,305,54+650*(j+1)/n,305,Gold,6))],
   guide:guide('Eight symbols contain three recognized nonoverlapping pairs. Count the modeled units.',5,'units','Three pairs and two single symbols count separately.','Each pair saves one unit.')
 },(i,rev)=>{const n=origin(i,rev,7,1);
   return specimen('A batch of separate lists contains '+6*n+' symbols altogether. Across these lists '+2*n+' disjoint pairs are familiar. Every other symbol counts alone.',
    number(rev?'How many units would remain if only half the familiar pairs were recognized?':'How many units under the stated rule?',n*(rev?5:4),'units','Subtract one unit per recognized pair from the original symbol count.','Do not subtract both symbols of a pair.'),
    claim(i,'Why state familiarity explicitly?','Grouping depends on a known pattern.|All adjacent symbols are one chunk.|Grouping proves unlimited recall.',0,'Recognition is a model assumption.','Which pairs are treated together?'));
 });
 lessons(24,{
   title:'Familiar or just adjacent?',goal:'Compare matched recall records under learned and unfamiliar grouping.',
   prediction:opts(1,'Which comparison best isolates a displayed grouping change?', 'Same learned patterns, same symbols, different separators.|Different list lengths and different delays.|A different task on a different day.', 'Hold the symbols and prior familiarity fixed.','Change one feature.'),
   reason:opts(1,'Can unfamiliar pairs be counted as single units merely because they are printed together?', 'No, familiarity must be established.|Always.|Only if there are six pairs.', 'The visual layout can help, but recognition is not guaranteed.','Distinguish arrangement from learned structure.'),
   controls:[['Pair familiarity',['New','Practiced']],['Layout',['Plain','Pair gaps']]],trials,film,
   observe(a,b){const correct=[[10,11],[12,17]][a][b];
     return state(a,b,[['Exact lists',correct+' / 20'],['Accuracy',5*correct+'%'],['Familiarity',a?'Practiced':'New']],'All fictional lists have six symbols and the same delay. Compare the effect of pair gaps separately for new and practiced pairs. A group result does not guarantee a particular person’s strategy.','Which group gains more exact lists with gaps?',{correct});},
   paint:({a,b,correct},s)=>[(a?'Practiced':'New')+' pairs   •   '+(b?'gaps':'plain'),correct+' exact lists in twenty',
     many(6,j=>tile(110+j*116+(b?14*(Math.floor(j/2)-1):0),196,j,j%2?Gold:Cyan))+scan(141,343,518,s)],
   guide:guide('Exact lists increase from 9 to 14 with grouping in one condition. Find the gain.',5,'lists','Compare the two counts within the condition.','Use grouped minus plain.')
 },(i,rev)=>{const n=origin(i,rev,21,1),k=i%2;
   return specimen('Each condition contains 500 lists. New pairs go from 200 exact lists to '+(200+(k?n:5))+' with gaps. Practiced pairs go from 200 to '+(200+(k?5:n))+' with gaps.',
     number(rev?'Find the difference in the two gains in percentage points, as a magnitude.':'Find the absolute gap between the two gains in exact lists.',rev?(n-5)/5:n-5,rev?'percentage points':'lists','Subtract the plain count from the gapped count separately for each condition. Compare the gains.','Both conditions share the same denominator.'),
     claim(i,'Which condition shows the larger observed gain?','Practiced pairs.|New pairs.|They tie.',k,'Compare within-condition changes without assuming a universal advantage.','The larger gain is specific to this batch.'));
 });
 Object.assign(speech,{
   31:'Mira remembers a kite at sunrise.|A second scene shows another object.|Ask where and when each appeared.|Which answer describes a particular episode?',
   32:'The moon belongs to a category.|You can know that general fact.|You might forget where you learned it.|Separate the fact from its source.',
   33:'A player repeats a control sequence.|Watch the time and error counts.|Now ask for a spoken description.|Does faster performance guarantee clearer explanations?',
   34:'Two players return to the console.|One can explain each movement.|Another performs the sequence more smoothly.|Which evidence answers each question?'
 });
 const moments=['Dawn','Noon','Dusk'],places=['Garden','Dock','Tower'];
 lessons(31,{
   title:'The kite at sunrise',goal:'Distinguish memory of a specific event from knowledge about the object.',
   prediction:opts(0,'Which report best illustrates an episodic memory?', 'I saw a kite at the dock yesterday.|Kites can fly.|I can tie a knot.', 'The first links a personal event with place and time.','Look for one experienced occasion.'),
   reason:opts(2,'Why record where an item appeared as well as its name?', 'Context can be lost even when the item is familiar.|Naming proves the exact setting.|All familiar objects appear in one place.', 'Identification and event context can differ.','Ask what the name alone tells you.'),
   controls:[['Episode',moments],['Reported place',places]],trials,film,
   observe(a,b){return state(a,b,[['Shown at',moments[a]+' · '+places[a]],['Item',wordMap[2-a]],['Reported place',places[b]],['Context match',a===b?'Yes':'No']],'The supplied episode log pairs dawn with the garden, noon with the dock, and dusk with the tower. The report names the right item each time. Score its place separately.','Find a report with a correct item but a mistaken location.');},
   paint:({a,b},s)=>[moments[a]+'   •   shown at '+places[a],'Reported at '+places[b],cards(s,[2-a],0)],
   guide:opts(1,'The item was seen at the tower. A report names the right item but says garden. What is incorrect?', 'Place.|Item identity.|Both.', 'The location differs from the log.','Check the source record.')
 },(i,rev)=>{const n=origin(i,rev,42,1);
   return specimen('Of 500 fictional events, 400 items are named correctly. Among those correct identifications, '+n+' have the wrong place. The remainder have the right place.',
     number(rev?'How many events lack a correct item and place combination?':'How many reports have both item and place correct?',rev?100+n:400-n,'events','Remove wrong-place reports from correct identifications. The full complement also includes wrong items.','Use the appropriate denominator.'),
     claim(i,'Which observation is supported?','An item can be correct while context is wrong.|All successful naming proves source memory.|No object was identified.',0,'The record explicitly separates these outcomes.','Find the mismatched place reports.'));
 });
 lessons(32,{
   title:'Facts without a scene',goal:'Distinguish general knowledge from remembering a learning occasion.',
   prediction:opts(1,'Which is primarily a semantic knowledge question?', 'Which planet does the Moon orbit?|Where were you when you read the fact?|How smoothly can you trace its shape?', 'It asks for general knowledge rather than an event or movement.','Find the factual question.'),
   reason:opts(0,'Can a correct fact be reported when the lesson location is forgotten?', 'Yes, these reports can differ.|No, every fact requires an exact location.|Only if no lesson occurred.', 'A fact can be accessible without recall of the specific learning context.','Separate what from when and where.'),
   controls:[['Correct facts in 20',['10','14','18']],['Also recall source',['2','5','8']]],trials,film,
   observe(a,b){const n=10+4*a,u=2+3*b;
     return state(a,b,[['Correct facts',n],['Fact and lesson location',u],['Correct fact without location',n-u]],'Each fictional trial first asks a general fact. For correct facts only, a second question asks where it was taught. The categories describe responses, not isolated brain systems.','Keep the number of facts fixed. Which other measure can still change?',{n,u});},
   paint:({n,u},s)=>['Fact and lesson location','Twenty fictional questions',label(s,['Facts',n],['Both',u],['Fact only',n-u])],
   guide:guide('Nine facts are correct. For four of these, the source is correct too. How many correct facts lack correct source recall?',5,'facts','Remove the overlapping correct-source group.','The source group is a subset.')
 },(i,rev)=>{const n=origin(i,rev,34,1);
   return specimen('A log has 500 fact questions. Exactly 400 answers are correct, and '+n+' of those also name the lesson location correctly.',
     number(rev?'Find the percentage of correct facts with correct source recall.':'How many correct facts lack a correct location?',rev?n/4:400-n,rev?'%':'facts','For the conditional share use 400 correct facts. For the count subtract the correct sources.','Choose the subset named by the question.'),
     claim(i,'Which measure directly probes semantic knowledge here?','The fact answer.|The lesson location.|The time needed to draw the page.',0,'The first question asks what is known.','Which measure asks for general information?'));
 });
 lessons(33,{
   title:'A practiced sequence',goal:'Distinguish improvements in skilled performance from a verbal explanation.',
   prediction:opts(1,'Which evidence most directly tracks skill on a practiced movement sequence?', 'Time and errors on the same sequence.|A list of facts about controls.|The date practice began.', 'Performance on the task measures speed and accuracy together.','Which result requires performing the skill?'),
   reason:opts(2,'Why track mistakes as well as speed?', 'A quicker run may sacrifice accuracy.|Time determines every error.|Practice always improves both measures.', 'A speed gain alone may reflect a different tradeoff.','Compare the same task under the same rule.'),
   controls:[['Later time in seconds',['8','10','12']],['Later errors',['0','1','3']]],trials,film,
   observe(a,b){const t=8+2*a,e=[0,1,3][b],ok=t<12&&e<=1;
     return state(a,b,[['Initial','12 s and one error'],['Later time',t+' s'],['Errors',e],['Faster, no extra errors',ok?'Yes':'No']],'The same virtual sequence is performed twice. A faster result with no more errors meets this classroom improvement rule. It says nothing directly about verbal recall.','Find one faster run that still fails the rule.',{t,e});},
   paint:({t,e},s)=>[t+' seconds   •   '+fmt(e,'error'),'Same sequence, later performance',cards(s,[1,0,2,3],e)],
   guide:opts(0,'A run is three seconds faster but has two extra errors. Does it meet a faster-without-extra-errors rule?', 'No.|Yes.|The time alone decides.', 'The second requirement fails.','Check accuracy as well as time.')
 },(i,rev)=>{const n=origin(i,rev,5,1),k=i%2;
   return specimen('A repeated control task takes '+5*n+' seconds initially and '+3*n+' seconds later. Errors go from 2 to '+(k?3:1)+'.',
     number(rev?'How many seconds would two identical later runs save against two initial runs?':'Find seconds saved in one run.',n*(rev?4:2),'s','Subtract later time from earlier time and scale by the requested number of runs.','Keep time and errors separate.'),
     claim(i,'Does the later run meet the faster-without-more-errors rule?','Yes.|No, errors rose.|No, time increased.',k,'The time improved, so inspect the error change.','Both conditions must hold.'));
 });
 lessons(34,{
   title:'Explain it or perform it?',goal:'Compare verbal and behavioral evidence for the same practiced task.',
   prediction:opts(1,'Explaining the sequence accurately establishes which result directly?', 'Correct explanation.|Fast execution.|Fewer execution errors.', 'Explanation is a verbal measure. Actual execution requires a performance test.','What was observed?'),
   reason:opts(2,'Can a single task recruit several forms of memory?', 'Yes, a person may use rules and practiced movements.|No, the measures can never interact.|No, verbal answers always replace movement.', 'These task labels describe different evidence without proving wholly separate processes.','Consider explaining a familiar skill while doing it.'),
   controls:[['Accurate explanations',['6','10','14']],['Successful runs',['8','10','12']]],trials,film,
   observe(a,b){const e=6+4*a,r=8+2*b;
     return state(a,b,[['Explanation passes',e],['Run passes',r],['Both at least',Math.max(0,e+r-20)],['Both at most',Math.min(e,r)]],'The same twenty fictional players are scored on two tasks. Without paired results, overlap can range from the excess above twenty to the smaller pass count, with a minimum of zero.','Find equal pass totals. Could different players have passed each task?',{e,r});},
   paint:({e,r},s)=>['Twenty players   •   two measures','Individual overlap is unreported',label(s,['Explain',e],['Perform',r],['Group',20])],
   guide:guide('Among twenty players, sixteen pass explanation and twelve pass execution. At least how many pass both?',8,'players','Twenty-eight passes across twenty players require at least eight overlaps.','Subtract the group size from total passes.')
 },(i,rev)=>{const n=origin(i,rev,23,1),k=i%2;
   return specimen('Of 500 players, '+(k?250:250+n)+' explain a control sequence correctly and '+(k?250+n:250)+' execute it successfully. Individual pairing is unavailable.',
     number(rev?'At most how many players passed exactly one of the two tests?':'At least how many passed both?',rev?500-n:n,'players','Minimum overlap is the sum of passes minus the group size here. To maximize one-test passes, subtract twice the minimum overlap from the total passes.','Count an overlapping person twice in the raw pass sum.'),
     claim(i,'Which task has more recorded successes?','Explanation.|Execution.|They tie.',k,'The totals support comparing counts but not identifying particular players.','Use the reported totals.'));
 });
 Object.assign(speech,{
   41:'One schedule packs practice together.|Another spreads it across several days.|Both offer the same practice time.|Follow their results across later tests.',
   42:'One group reads the list again.|Another tries to recall each answer.|Close the materials before the final test.|Which comparison isolates the practice activity?',
   43:'A learner attempts a difficult question.|A correction follows the first response.|Watch what happens on another attempt.|Which earlier mistakes have been corrected?',
   44:'The first test favors one schedule.|Now move to a later observation.|Compare the size of both declines.|Which schedule leads at each delay?'
 });
 const scheduleLabels=['Massed','Spaced'],delays=['Immediate','Day two','Day seven'];
 const recalls=[[[18,13,8],[16,15,13]],[[16,12,9],[15,13,11]],[[17,14,11],[16,14,10]]];
 function scheduleGraph(s,ys,b){
   return panelPlot(s,ys)+line(158+247*b,104,158+247*b,320,White,3,'5 7');
 }
 lessons(41,{
   title:'Same time, different gaps',goal:'Plot immediate and delayed recall after equal amounts of massed or spaced practice.',
   prediction:opts(1,'Which comparison changes spacing while holding practice time fixed?', 'Three equal sessions together versus three on different days.|Three sessions versus one.|A longer lesson versus a shorter one.', 'Use the same material and amount of practice on different schedules.','What changes besides the gap?'),
   reason:opts(2,'Why compare scores at a common time after the last practice?', 'To align the retention delay.|To make every score identical.|To prove a schedule works for every learner.', 'Time since last practice can affect later performance.','Choose the same delay for both schedules.'),
   controls:[['Practice schedule',scheduleLabels],['Test occasion',delays]],trials:[[0,0,'Massed now'],[1,0,'Spaced now'],[1,2,'Spaced later'],[0,2,'Massed later']],film,
   observe(a,b){const v=recalls[0][a];
     return state(a,b,[['Now, day 2, day 7',v.join(', ')],['Selected correct',v[b]+' / 20'],['Drop from immediate',v[0]-v[b]]],'Three ten-minute sessions occur together or across three days. Matched synthetic groups of twenty responses are tested immediately, two days or seven days after the last session. Equal plot steps represent test occasions. Circles show massed and diamonds spaced.','Read both curves immediately and on day seven. Does their ranking change?',{v});},
   paint:({a,b,v},s)=>[scheduleLabels[a]+'   •   '+delays[b]+'   •   '+v[b]+' hits','Circles massed   •   diamonds spaced',scheduleGraph(s,recalls[0],b)],
   guide:guide('At day seven, spaced practice has 13 correct responses and massed has eight. Out of twenty each, find the difference in percentage points.',25,'percentage points','Five more in twenty corresponds to twenty-five points.','Use a common denominator.')
 },(i,rev)=>{const n=origin(i,rev,35,1),k=i%2;
   return specimen('Each group has 500 delayed trials after equal practice. Massed gives 250 correct. Spaced gives '+(250+(k?-n:n))+' correct at the same delay.',
     number(rev?'Across both groups, how many delayed trials fail?':'Find the accuracy gap as a positive number of percentage points.',rev?500+(k?n:-n):n/5,rev?'trials':'percentage points','Compare each count against its group size or subtract both success counts from all one thousand attempts.','Use the requested denominator.'),
     claim(i,'Which schedule leads in this batch?','Spaced.|Massed.|They tie.',k,'Use the observed counts for this particular delay and sample.','Do not assume one ordering in every record.'));
 });
 lessons(42,{
   title:'Try before looking',goal:'Compare attempted retrieval with rereading under a matched later test.',
   prediction:opts(2,'Which activity asks for retrieval practice?', 'Answer from memory before revealing the card.|Read both sides without trying.|Copy a displayed response.', 'Retrieval practice asks for an attempted answer without seeing it.','When is the solution visible?'),
   reason:opts(1,'Why use a common later test for both practice groups?', 'Practice accuracy and later retention are different outcomes.|The later test removes every possible bias.|Rereading cannot affect a later test.', 'Performance when a solution is visible is not comparable to later unaided recall.','What measure do both groups share?'),
   controls:[['Practice',['Reread','Recall first']],['Matched batch',['A','B','C']]],trials,film,
   observe(a,b){const n=[[11,14,13],[15,16,12]][a][b];
     return state(a,b,[['Later correct',n+' / 20'],['Later accuracy',5*n+'%'],['Practice duration','Ten minutes']],'Groups use the same materials for ten minutes. One first attempts a retrieval before each review. All take the same delayed test without answers. These synthetic batches can vary.','Find a batch whose observed ordering differs from the others.',{n});},
   paint:({a,b,n},s)=>[(a?'Recall first':'Reread')+'   •   batch '+ids[b],n+' later hits in twenty',counts(s,n,20,a?Gold:Cyan)],
   guide:opts(1,'One group copies a visible answer. The second attempts recall before checking. Which group practiced retrieval as defined?', 'Second.|First only.|Neither.', 'The second had to generate a response first.','Look at the order.')
 },(i,rev)=>{const n=origin(i,rev,13,1),k=i%2;
   return specimen('At a matched later test of 500 items per condition, rereading yields 250 correct and prior retrieval attempts yield '+(250+(k?-n:n))+' correct.',
     number(rev?'Find the percentage correct in the prior retrieval condition.':'Find the absolute gap in correct counts.',rev?decimal(50+(k?-n:n)/5):n,rev?'%':'items','For a percentage divide the relevant count by five. Compare the two counts directly for a raw gap.','The later test is common to both conditions.'),
     claim(i,'Which condition has more delayed hits in this log?','Prior retrieval.|Rereading.|Neither.',k,'The result is a comparison of these observations.','Use later hits, not visible answers during review.'));
 });
 lessons(43,{
   title:'After a correction',goal:'Count corrected responses while distinguishing feedback effects from simple retesting.',
   prediction:opts(0,'A learner answers incorrectly before feedback and correctly on a later attempt. What is directly observed?', 'A corrected response.|Proof that feedback alone caused it.|A permanent change in memory.', 'The response changed. The cause requires a comparison.','Separate observation from causal explanation.'),
   reason:opts(1,'Why compare against a matched retest without the correction?', 'Another attempt can itself affect performance.|All feedback is equally useful.|The first attempt never matters.', 'Practice and repeated exposure can contribute to later success.','What else happened between answers?'),
   controls:[['Initial misses',['8','12','16']],['Later corrected',['2','4','6']]],trials,film,
   observe(a,b){const m=8+4*a,c=2+2*b;
     return state(a,b,[['Retested misses',m],['Later corrected',c],['Correction percentage',decimal(100*c/m,1)+'%'],['Still wrong',m-c]],'Only the initial misses receive a correction and a retest. The correction share uses those retested items. Without a comparison condition it remains descriptive.','Keep the correction count fixed while increasing the number of initial misses.',{m,c});},
   paint:({m,c},s)=>['Second attempt   •   earlier misses only','Observed recovery in this record',label(s,['Retested',m],['Corrected',c],['Missed',m-c])],
   guide:guide('Of ten initial misses, six are correct on retest. What percentage of the misses were corrected?',60,'%','Divide six by ten and express as a percentage.','Use only retested misses.')
 },(i,rev)=>{const n=origin(i,rev,63,1);
   return specimen('Of 500 initial misses, all receive feedback and another attempt. On retest '+n+' are correct. There is no separate comparison group.',
     number(rev?'How many are still wrong?':'Find the percentage of misses corrected.',rev?500-n:n/5,rev?'items':'%','Retest outcomes partition the initial misses.','The denominator is five hundred.'),
     claim(i,'What follows without a comparison group?','Some answers improved after feedback.|Feedback alone caused the improvement.|Corrections cannot fade.',0,'Timing supports a description, without isolating the effect of feedback.','Consider the additional retrieval attempt.'));
 });
 lessons(44,{
   title:'The lead changes hands',goal:'Compare changes in recall and rankings across immediate and delayed tests.',
   prediction:opts(0,'Do high scores immediately after practice guarantee the best delayed result?', 'No.|Always.|Yes, if the two tests use the same scale.', 'A different amount of decline can reverse the initial ranking.','Compare both time points.'),
   reason:opts(1,'Why keep a comparison of changes separate from the final gap?', 'Starting scores may differ.|Every comparison starts tied.|The final gap includes no information.', 'The change in a gap depends on both the initial and final gaps.','Compute the original difference first.'),
   controls:[['Record',['A','B','C']],['Test occasion',delays]],trials,film,
   observe(a,b){const [m,p]=recalls[a];
     return state(a,b,[['Massed counts',m.join(', ')],['Spaced counts',p.join(', ')],['Selected spaced minus massed',signed(p[b]-m[b])],['Change in gap',signed(p[b]-m[b]-p[0]+m[0])]],'Each fictional score is correct responses out of twenty at immediate, day two or day seven tests in matched groups. Subtract the original signed gap from the selected signed gap to compare changes.','Locate a change of leader and a later tie. Check whether the pattern is universal.',{m,p});},
   paint:({a,b,m,p},s)=>['Record '+ids[a]+'   •   '+delays[b],'Massed '+m[b]+'   •   spaced '+p[b],scheduleGraph(s,[m,p],b)],
   guide:guide('Massed leads by two initially. Spaced leads by four later. How far has the signed spaced-minus-massed gap moved?',6,'answers','The gap moved from negative two to positive four.','Subtract the starting gap from the ending gap.')
 },(i,rev)=>{const n=origin(i,rev,22,1),k=i%2;
   const massed=k?240+n:240,spaced=k?240:240+n,start=470-480,end=spaced-massed;
   return specimen(`Each test has 500 items per schedule. Immediate correct counts are 480 massed and 470 spaced. Delayed counts are ${massed} massed and ${spaced} spaced.`,
    rev?number('How far did the signed spaced-minus-massed gap move, as an absolute amount?',Math.abs(end-start),'answers',
      `The initial gap is ${start} and the delayed gap is ${end}. The change has size |${end} − (${start})| = ${Math.abs(end-start)} answers.`,
      'Keep the signs when subtracting the initial gap from the delayed gap. Take the absolute value last.'):
      number('What is the absolute difference between the delayed counts?',Math.abs(end),'answers',
      `Subtract the smaller delayed count from the larger, ${Math.max(massed,spaced)} − ${Math.min(massed,spaced)} = ${Math.abs(end)} answers.`,
      'Use only the two delayed counts. Which is larger?'),
    claim(i,'Which description matches the observed leaders?','Massed initially, spaced later.|Massed at both tests.|Spaced at both tests.',k,'Compare within each test before describing a reversal.','The immediate and delayed rankings may differ.'));
 });
 Object.assign(speech,{
   51:'Mira saw one symbol on paper.|Another appeared on the station display.|The symbol itself still seems familiar.|Which source does the record support?',
   52:'Two lists use the same cue.|Their paired answers differ across sessions.|An earlier answer returns during testing.|Which list was the target?',
   53:'Some test cards appeared during study.|Others resemble the earlier pictures.|Track old responses to both groups.|How many new cards seemed familiar?',
   54:'Three objects belong to one theme.|A related object appears during testing.|Compare the choice against the original list.|Which familiar detail was never shown?'
 });
 const sources=['Paper','Display','Audio'];
 lessons(51,{
   title:'Where did it appear?',goal:'Separate correct recognition of an item from correct attribution to its source.',
   prediction:opts(1,'A word is recognized correctly but assigned to the wrong speaker. What failed?', 'Source attribution.|Item recognition.|Both judgments were correct.', 'The item judgment can succeed while its context is misattributed.','Which part of the report disagrees?'),
   reason:opts(0,'Why compare an answer with the original presentation log?', 'Confidence alone cannot verify source.|The log measures confidence exactly.|A familiar word has only one possible source.', 'The log supplies an independent reference for the source label.','What evidence checks the report?'),
   controls:[['Studied item',['Moon','Leaf','Kite']],['Reported source',sources]],trials,film,
   observe(a,b){return state(a,b,[['Item',wordMap[a]],['Log',sources[a]],['Report',sources[b]],['Source',a===b?'Correct':'Mismatch']],'The moon appeared on paper, the leaf on a display, and the word kite in an audio clip. All three are correctly recognized as studied. The image is a reminder of the item.','Identify a correctly recognized item with a wrong source.');},
   paint:({a,b},s)=>['Studied via '+sources[a],'Reported source   •   '+sources[b],cards(s,[a],0)],
   guide:opts(1,'A word was read on paper but is attributed to a display. Which label applies?', 'Source mismatch.|Correct source.|An unseen lure.', 'The word was present but the medium differs.','Check the original medium.')
 },(i,rev)=>{const n=origin(i,rev,44,1);
   return specimen('Of 500 studied items, 400 are recognized correctly. Of those, '+n+' are attributed to the wrong source and the rest to the right source.',
     number(rev?'What percentage of correctly recognized items have a source mismatch?':'How many have both recognition and source correct?',rev?n/4:400-n,rev?'%':'items','The relevant denominator is four hundred recognized items. Subtract mismatches for joint successes.','Select the recognized subset.'),
     claim(i,'Which outcome is observed among these mismatches?','Correct item, mistaken source.|No item recognition.|Correct source, unseen item.',0,'The mismatch count comes entirely from correctly recognized items.','Read the nested groups.'));
 });
 lessons(52,{
   title:'Two lists, one cue',goal:'Distinguish earlier material intruding on newer recall from the reverse direction.',
   prediction:opts(0,'An earlier answer intrudes when a newer pairing is requested. Which direction does this suggest?', 'Proactive interference.|Retroactive interference.|A correct target response.', 'An earlier association is competing with later learning.','Which answer came first?'),
   reason:opts(2,'Why identify the requested list before labeling the intrusion?', 'The direction depends on target and competing answer.|Every wrong item is proactive.|The newer list is always the target.', 'Later material intruding on earlier recall suggests retroactive interference.','Which list was requested?'),
   controls:[['Requested list',['Earlier','Later']],['Answer',['Moon','Kite','Bell']]],trials,film,
   observe(a,b){const correct=b===a,type=correct?'Correct':b===2?'Unlisted':a?'Proactive pattern':'Retroactive pattern';
     return state(a,b,[['Earlier cue pair','Leaf → Moon'],['Later cue pair','Leaf → Kite'],['Response',wordMap[[0,2,4][b]]],['Classification',type]],'The same cue has two pairings. An earlier answer on a later test suggests proactive interference. The reverse suggests retroactive interference. An unlisted answer supports neither direction by itself.','Hold the response fixed while changing the requested list.',{type});},
   paint:({a,b,type},s)=>[(a?'Later':'Earlier')+' pairing requested',type,cards(s,[1,[0,2,4][b]],1)],
   guide:opts(2,'A newer pairing intrudes while the older one is requested. Which direction does that suggest?', 'Retroactive.|Proactive.|Correct retrieval.', 'The later association competes with the earlier target.','The target came first.')
 },(i,rev)=>{const n=origin(i,rev,32,1),k=i%2;
   return specimen('The target is the '+(k?'earlier':'later')+' pairing. In 500 trials, 250 responses are correct and '+n+' use the other list. Remaining responses are unlisted.',
     number(rev?'What percentage of all trials use the competing list?':'How many responses are unlisted?',rev?n/5:250-n,rev?'%':'responses','Subtract correct and competing responses from all trials. To report a competing fraction, use all trials.','There are three nonoverlapping groups.'),
     claim(i,'What direction do the competing responses suggest?','Proactive.|Retroactive.|Neither list was studied.',k,'An earlier competitor on a later target suggests proactive interference. The reverse suggests retroactive.','Track the order of target and competitor.'));
 });
 lessons(53,{
   title:'When a new card feels old',goal:'Separate hit rate from false alarm rate in recognition data.',
   prediction:opts(2,'A new item is called old on a recognition test. What is this?', 'False alarm.|Hit.|Correct rejection.', 'The item was not studied, so an old response is a false alarm.','Check the true status first.'),
   reason:opts(0,'Why inspect false alarms alongside hits?', 'Calling everything old would maximize hits and false alarms.|Only hits can vary.|False alarms use the studied denominator.', 'A tendency to say old changes both measures.','Consider a rule that always says old.'),
   controls:[['Hits in 20 studied',['10','15','20']],['False alarms in 20 new',['2','6','20']]],trials,film,
   observe(a,b){const hits=10+5*a,f=[2,6,20][b];
     return state(a,b,[['Hit rate',5*hits+'%'],['False alarm rate',5*f+'%'],['Correct rejections',20-f],['Total correct',(hits+20-f)+' / 40']],'A hit means an old response to a studied item. A false alarm means an old response to a new item. Each rate uses its own group.','Try calling every item old. Compare hit rate with overall accuracy.',{hits,f});},
   paint:({hits,f},s)=>['Studied and new   •   twenty each','Old responses by actual status',label(s,['Studied',hits],['New',f],['All old',hits+f])],
   guide:guide('Five of twenty new items receive old responses. What is the false alarm percentage?',25,'%','Divide five by twenty.','Use new items only.')
 },(i,rev)=>{const n=origin(i,rev,28,1);
   return specimen('A test includes 500 studied and 500 new items. There are 350 hits and '+n+' false alarms.',
    number(rev?'How many responses are correct across all trials?':'Find the false alarm percentage.',rev?850-n:n/5,rev?'responses':'%','Correct responses combine hits and correctly rejected new items. False alarms are counted among new items.','A new item can be correctly rejected.'),
    claim(i,'Which record contributes to false alarms?','A new item called old.|A studied item called new.|A new item called new.',0,'Both actual status and response define the category.','Start with items never studied.'));
 });
 const lists=[['star, planet, comet','Moon','Pear','Star'],['root, branch, bark','Leaf','Bell','Root'],['river, net, scales','Fish','Kite','Net']];
 lessons(54,{
   title:'Find the related lure',goal:'Use a studied list and a response log to distinguish related lures from targets.',
   prediction:opts(0,'The list is star, planet and comet. Which unlisted item shares the clear space theme?', 'Moon.|Planet.|Spoon.', 'Planet appeared. Moon is related but was absent.','Check membership before theme.'),
   reason:opts(1,'Why might a related word feel old?', 'It shares meaning with the studied set.|All related items were shown.|A yes response proves presentation.', 'Shared meaning can support familiarity without actual presentation. A specific response alone cannot identify its cause.','Compare the item with the exact list.'),
   controls:[['Study set',['Space','Tree','River']],['Probe',['Related new','Other new','Studied']]],trials,film,
   observe(a,b){const [list,...v]=lists[a],probe=v[b];
     return state(a,b,[['Study list',list],['Probe',probe],['Response','Old'],['Score',b===2?'Hit':'False alarm'],['Related new lure',b===0?'Yes':'No']],'The test response is always old. A studied probe yields a hit. A new probe yields a false alarm. Use the displayed theme to distinguish the intended related lure from another new word.','Locate a false alarm to a related probe. Contrast it with a hit.',{list,probe});},
   paint:({list,probe,b},s)=>['Study   •   '+list,'Probe   '+probe+'   •   response old',
     chip(269,216,223,'Study list')+track(400,216,482,216,s)+chip(605,216,201,probe,Gold)],
   guide:opts(2,'Study root, branch and bark. Which old response is a false alarm to a related tree word?', 'Leaf.|Root.|Bell.', 'Leaf fits the theme but was absent.','Compare each word with the original list.')
 },(i,rev)=>{const n=origin(i,rev,53,1),k=i%3,[list,lure,other,target]=lists[k];
   return specimen('Study list '+list+'. Probes include '+[lure,other,target].sort().join(', ')+'. Across other logs, 500 related new probes and 500 unrelated new probes yield '+(n+31)+' and 31 false alarms respectively.',
     number(rev?'How many of all new probes were correctly rejected in those logs?':'How many percentage points separate the two false alarm rates?',rev?938-n:n/5,rev?'probes':'percentage points','Use five hundred for each rate. For total correct rejections subtract both false alarm counts from one thousand.','The study list and the aggregate counts answer different questions.'),
     claim(i,'Which example probe is the intended related lure?',lure+'|'+other+'|'+target,0,'Choose the related item absent from the displayed list.','Exclude the actual studied word first.'));
 });
})(typeof window==='undefined'?globalThis:window);
