/* Biomedical Engineering • Fictional interface studies only. No clinical predictions or device recommendations. Each mission is a deterministic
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
   const id='accessModel'+key+f.beat+(f.intro?'i':'w');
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
   const id='U10-P06-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Biomedical Engineering',experiment,draw,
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

 const pass=ok=>ok?'Pass':'Miss';
 const band=(x,y,v,t,c)=>rect(x,y,400,33,Deep)+rect(x,y,400*v/t,33,c)+line(x+400*v/t,y-3,x+400*v/t,y+36,White,2);
 function matrix(s,list,highlight){
   return list.map(([label,value],i)=>{
     const x=175+i*225,c=highlight(i)?Gold:Cyan;
     return card(x,212,202,210,c)+tag(x,162,label,c)+tag(x,237,value,White)+
       (highlight(i)?diamond(x,282,15,c):dot(x,282,11,'none',c,4));
   }).join('')+scan(123,355,554,s);
 }
 function target(s,width,offset){
   const r=width*2;
   return panel(90,80,620,274)+line(137,217,660,217,Slate,2,'9 8')+
     rect(400-r,217-r,2*r,2*r,'#184355',13,Cyan,4)+dot(400,217,6,White)+
     diamond(400+offset*4,217,16,Gold)+track(400-r,240+r,400+r,240+r,s);
 }
 function schematic(x,y,length,s,c=Cyan){
   return line(x,y,x+length,y,Slate,17)+line(x,y,x+length,y,c,4)+beacon(x+length*s.glide,y,Gold);
 }
 const options=(a,b,c)=>[a,b,c];

 const speech={
   11:'A tiny button keeps escaping Mira.|Listen for the barrier she describes.|Another account points to slow feedback.|Whose experience might the totals hide?',
   12:'A pointer lands beside its target.|Watch the distance from the center.|Widen the target around that same point.|Which positions now count as hits?',
   13:'A storyteller offers a private note.|Sharing a quote serves another purpose.|Watch the permission change over time.|Which uses remain within the agreement?',
   14:'Mira wants reliable choices without long waits.|Give each request a measurable limit.|Replay one setting against both requirements.|Where does the design still fall short?',
   21:'Two links meet at a hinge.|The base stays still during rotation.|Follow the tip across the grid.|How far does it reach horizontally?',
   22:'A virtual arm holds a weight.|Gravity pulls straight down through it.|Watch the gap from the pivot.|Which position creates the greater turning effect?',
   23:'Replay a reach several times.|The landing marks form a cluster.|Slide the center, then widen the cluster.|What can the average position miss?',
   24:'A cable steadies a hinged model.|The weight turns it one way.|Move the cable along the arm.|Which pulls can keep it level?',
   31:'A switch rests on a spring.|A push compresses the coils below.|Try another spring under equal force.|Which switch travels far enough?',
   32:'A slider rests on a pad.|A sideways pull challenges its grip.|Change the contact between the surfaces.|When does the slider start moving?',
   33:'A cover fits the virtual switch.|One report measures wear during use.|Another checks whether the cap still fits.|Which claim lacks its own evidence?',
   34:'Three pads compete for one switch.|Read the travel and grip measurements.|Now inspect each wear record.|Which decision can the evidence support?',
   41:'A sensor watches a moving marker.|First check the reading at rest.|Separate the baseline from the movement.|Which change survives a shifted baseline?',
   42:'A sudden spike crosses the trace.|A stationary reference records the same disturbance.|Compare the two channels together.|Which features belong to the motion?',
   43:'A marker returns to its stand.|The readings form a tight group.|Compare their center with the reference.|What can repeated readings still miss?',
   44:'Two traces follow a virtual movement.|A disturbance enters both channels together.|Compare the peaks after removing shared noise.|Which events still cross the threshold?',
   51:'A switch confirms a choice.|One room masks the sound.|Another player follows a visible symbol.|Which feedback still reaches each player?',
   52:'A selection starts a short journey.|Sensing takes time before processing begins.|The display waits for its update.|Which delay controls the final response?',
   53:'The pointer crosses a row of choices.|Sensitivity changes its speed and accuracy.|Watch each setting move across the plot.|Which trade fits the task?',
   54:'A quick interface wins many trials.|A smaller group encounters repeated misses.|Read both groups beside the total.|Which design serves the full brief?',
   61:'A missed selection costs another turn.|A lost draft costs much more.|Compare the frequency and consequence together.|Which risks deserve a separate review?',
   62:'A study starts with familiar controls.|Some players cannot use the entry screen.|Look beyond the completed attempts.|Whose experience could change the conclusion?',
   63:'Two sketches offer the same shortcut.|One stores every choice by default.|The other keeps only requested totals.|What information does this task require?',
   64:'Follow each invitation through the study.|Some players leave before the task.|Another group cannot reach the controls.|Which experiences remain outside the evidence?'
 };
 lessons(11,{
   title:'Whose button slips away?',goal:'Translate interview comments into observations, preserving overlapping reports.',
   prediction:opts(1,'“My pointer lands beside the button.” Which requirement best follows?','Measure how often selections miss.|Mandate a red button.|Assume delayed sound is the cause.','The comment describes missed selections. Other details need evidence.','What happened on screen?'),
   reason:opts(0,'Why keep a barrier mentioned by only one speaker?','It may block a task even if uncommon here.|It proves everyone faces it.|Frequency alone measures severity.','Account counts alone tell us neither severity nor population rates.','Could one person be completely blocked?'),
   controls:[['Accounts mentioning misses',['4','6','8']],['Accounts also mentioning delay',['0','1','2']]],trials,film,
   observe(a,b){const x=4+2*a,y=3,z=x+y-b;
     return state(a,b,[['Mentioned delay',y],['Mentioned both',b],['Either concern',z],['Neither of these',12-z]],'Twelve fictional accounts may mention more than one barrier. Subtract the overlap once to count unique speakers. No cause or population share follows.','Watch what happens to the unique count as overlap grows.',{x,y,z});},
   paint:({b,x,y,z},s)=>['Twelve accounts   •   two concerns','Unique speakers with concerns   '+z,
     matrix(s,[['Miss only',x-b],['Both',b],['Delay only',y-b]],j=>j===1)],
   guide:guide('Five accounts mention misses and four mention delay. Two appear in both lists. How many distinct accounts raised either concern?',7,'accounts','The sum counts two speakers twice.','Remove one copy of the shared accounts.')
 },(i,rev)=>{const n=origin(i,rev,4,1);
   return specimen('Of '+8*n+' fictional accounts, '+3*n+' mention misses and '+4*n+' mention delay. Exactly '+n+' mention both.',
    number(rev?'How many mention exactly one of these?':'How many mention either or both?',rev?5*n:6*n,'accounts','For either, subtract the overlap once from the sum. For exactly one, subtract it twice.','Draw one region for shared comments.'),
    claim(i,'What can the counts establish?','Concerns in this sample.|The cause of every miss.|A universal preference.',0,'The sample records experiences without identifying a cause.','Check who contributed.'));
 });
 lessons(12,{
   title:'The edge of a target',goal:'Relate a hit area to horizontal selection error in an ideal replay.',
   prediction:opts(2,'A point lands 13 pixels right of center. A square target is 24 pixels wide. The point is level with the center. What happens?','It misses.|It hits the center.|Its height guarantees a hit.','The right edge lies 12 pixels from center.','Locate the edge before testing the point.'),
   reason:opts(2,'Why can a larger hit area still leave a barrier?','Another input method may need keyboard access.|Every wider target blocks keyboard use.|Target size removes every obstacle.','A pointing model covers only one mode of access.','What if pointing is unavailable?'),
   controls:[['Square width in pixels',['20','30','40']],['Horizontal offset in pixels',['8','15','19']]],trials:[[0,1,'Small target'],[1,1,'On the edge'],[2,2,'Another replay']],film,
   observe(a,b){const w=20+10*a,d=[8,15,19][b];
     return state(a,b,[['Half width',w/2+' px'],['Margin to edge',signed(w/2-d)+' px'],['Result',d<=w/2?'Hit':'Miss']],'Points lie on the horizontal centerline. This replay counts the boundary as a hit. Its widths are examples, not accessibility standards.','Hold the replay fixed and expand the target until it includes the point.',{w,d});},
   paint:({w,d},s)=>['Width '+w+' px   •   offset '+d+' px','Diamond marks the landing point',target(s,w,d)],
   guide:guide('How far from center is either vertical edge of a 36 px square?',18,'px','Split the total width in half.','Use symmetry.')
 },(i,rev)=>{const n=origin(i,rev,6,1),k=i%2,d=(k?5:3)*n;
   return specimen('A square is '+8*n+' px across. A pointer lands '+d+' px to the right along the horizontal centerline. Include the boundary.',
     number(rev?'What minimum centered width would include this landing?':'How far is this point from the right edge, as a positive distance?',rev?2*d:n,'px','Compare offset with half the width. The smallest centered target has width twice the offset.','Measure from the center to one side.'),
     claim(i,'Does the original square contain the landing?','Inside.|Outside.|On the edge.',k,'A centered square extends half its width in each direction.','Keep the original width for this test.'));
 });
 lessons(13,{
   title:'Who may read the note?',goal:'Apply explicit permissions to distinct uses of fictional interview notes.',
   prediction:opts(0,'A storyteller allows private notes only. Can the team publish a direct quote under this agreement?','No.|Yes, if it is short.|Yes, after changing the font.','The permission specifies private use.','Look for the permitted audience.'),
   reason:opts(1,'Why check for withdrawal before a new use?','An earlier agreement may no longer apply.|Withdrawal always grants new access.|Time broadens the permission.','Permission is scoped and can change.','Read the latest decision.'),
   controls:[['Current permission',['Private notes','Notes and quotes','Withdrawn']],['Proposed use',['Private note','Public quote','New recording']]],trials:[[0,0,'Within scope'],[0,1,'Audience changes'],[1,1,'Explicit scope'],[2,1,'Withdrawal']],film,
   observe(a,b){const allowed=a<2&&b<=a;
     return state(a,b,[['Active scope',['Notes only','Notes and quotes','None'][a]],['Permitted now',allowed?'Yes':'No']],'For this fictional agreement a new recording requires separate permission. Withdrawal stops all new uses. No personal data is collected.','Compare the same proposed use before and after withdrawal.',{allowed});},
   paint:({a,b,allowed},s)=>[['Private notes','Notes and quotes','Withdrawn'][a],allowed?'Within this agreement':'Outside this agreement',matrix(s,['Notes','Quotes','Record'].map((l,j)=>[l,a<2&&j<=a?'Yes':'No']),j=>j===b)],
   guide:opts(1,'The agreement allows notes and quotes only. A new recording is proposed. Is it covered?','No.|Yes, as a note.|Yes, as a quote.','Recording is a separate use.','Check the stated scope.')
 },(i,rev)=>{const n=origin(i,rev,5,1);
   return specimen('Separate fictional groups allow notes only ('+3*n+') or notes and public quotes ('+5*n+'). Before new use, '+n+' in the second group withdraw all permission.',
    number(rev?'How many accounts still permit private notes?':'How many still permit public quotes?',rev?7*n:4*n,'accounts','Only active agreements count. The private use covers both remaining groups.','Remove withdrawals from the second group first.'),
    claim(i,'Can private permission alone justify public quotation?','No.|Yes, if popular.|Yes, for one line.',0,'The audience is part of the permission.','Check the permitted purpose.'));
 });
 lessons(14,{
   title:'A brief for Mira',goal:'Evaluate both reliability and delay against a fictional request.',
   prediction:opts(0,'Mira asks for reliable, prompt selection. Which virtual brief can test both?','At most two misses in ten and delay at most 90 ms.|Use bright keys.|Finish as quickly as possible.','Both conditions have observable limits.','Look for a count and a time.'),
   reason:opts(1,'Can a faster delay compensate for a failed miss limit when both are required?','No, both must pass.|Yes, add milliseconds to misses.|Yes, use only the faster measure.','These distinct requirements apply together.','Check each limit separately.'),
   controls:[['Misses per ten',['3','2','1']],['Response delay in ms',['110','90','70']]],trials,film,
   observe(a,b){const misses=3-a,delay=110-20*b,ok=misses<=2&&delay<=90;
     return state(a,b,[['Selections logged',10-misses+' / 10'],['Delay',delay+' ms'],['Both targets',pass(ok)]],'Mira asks for at least eight selections out of ten and a delay no greater than 90 ms. This is one fictional brief.','Compare a run on both boundaries with a faster run that misses the hit target.',{misses,delay,ok});},
   paint:({misses,delay,ok},s)=>['Can Mira select in time?',pass(ok)+' for this particular brief',matrix(s,[['Selected',(10-misses)+'/10'],['Delay',delay+' ms'],['Limit','90 ms']],j=>j===1)],
   guide:opts(2,'Nine selections out of ten and 94 ms. Require eight or more and at most 90 ms. Which fails?','Delay.|Selections.|Neither.','94 ms exceeds the time limit.','Check the upper bound.')
 },(i,rev)=>{const n=origin(i,rev,7,1),k=i%3,m=n+(k===1?1:-1),t=5*n+(k===2?1:-1);
   return specimen('A virtual brief requires at least '+9*n+' hits in '+10*n+' trials and delay ≤ '+5*n+' ms. The log shows '+m+' misses and delay '+t+' ms.',
     number(rev?'How many hits if the same log is replayed twice in total?':'How many hits in the log?',(10*n-m)*(rev?2:1),'hits','Subtract misses from attempts before combining replays.','Each trial gives one hit or miss.'),
     claim(i,'Which verdict fits one log?','Both pass.|Only hits fail.|Only delay fails.',k,'Check actual hits and delay against their separate limits.','An exact boundary passes.'));
 });
 function limb(s,r,angle,W=0,cable=0){
   const theta=radians(angle)*(s.intro?s.glide:1),x=303+r*30*Math.cos(theta),y=266-r*30*Math.sin(theta);
   return many(11,j=>line(106+53*j,90,106+53*j,329,'#829fc630',2))+
     L(98,253,205,26)+line(303,266,x,y,Deep,38)+line(303,266,x,y,'#527b9c',29)+line(303,266,x,y,Cyan,8)+pin(303,266)+pin(x,y)+
     (W?arrow(x,y+14,x,y+50+W*4,Gold)+tag(x+66,y+65,W+' N',Gold):'')+
     (cable?arrow(303+cable*30,250,303+cable*30,124)+tag(303+cable*30,102,'Pull'):line(x,y,x,318,Gold,3,'6 6')+arrow(303,318,x,318,Gold))+
     scan(126,358,548,s,Violet);
 }
 lessons(21,{
   title:'A hinge on a grid',goal:'Predict horizontal reach from the angle between two rigid virtual links.',
   prediction:opts(2,'A horizontal link stays fixed. Its forward extension turns straight upward at a hinge. What happens to the horizontal reach?','It decreases.|It doubles.|It stays fixed.','Part of the length now contributes to height.','Project the tip onto the horizontal axis.'),
   reason:opts(2,'What remains unchanged when a rigid link pivots?','Its own length.|Its horizontal projection.|The tip height.', 'Rotation preserves distance from the pivot.','Which quantity follows the link?'),
   controls:[['Moving link in cm',['2','4','6']],['Angle above horizontal',['0°','60°','90°']]],trials:[[0,0,'Straight'],[0,1,'Partly raised'],[0,2,'Vertical']],film,
   observe(a,b){const r=2*(a+1),angle=[0,60,90][b],x=r*[1,.5,0][b];
     return state(a,b,[['Moving horizontal part',x+' cm'],['Total reach',7+x+' cm'],['Tip height above hinge',decimal(r*Math.sin(radians(angle)),2)+' cm']],'The fixed link reaches 7 cm. Add the horizontal projection r cos θ. At 60° this is half the moving length. The ideal hinge represents no specific anatomy.','Compare the same rigid link flat, tilted and upright.',{r,angle});},
   paint:({r,angle},s)=>['Moving link '+r+' cm   •   '+angle+'°','Measure reach along the floor',limb(s,r,angle)],
   guide:guide('A 7 cm base has an upright 4 cm extension. Find horizontal reach.',7,'cm','An upright link contributes no horizontal distance.','Use the base alone.')
 },(i,rev)=>{const n=origin(i,rev,3,1);
   return specimen('A tabletop linkage begins with a horizontal '+3*n+' mm base. Its '+4*n+' mm extension starts straight ahead, then turns to 60° above horizontal. Use cos 60° = 0.5.',
    number(rev?'How much horizontal reach is lost?':'Find the final horizontal reach.',rev?2*n:5*n,'mm','The moving link contributes half its length at this angle. Compare with the straight configuration.','The base stays horizontal.'),
    claim(i,'Does the link itself get shorter?','No, only its projection shrinks.|Yes, its length halves.|Yes, both links contract.',0,'Rigid links keep their lengths.','Distinguish shape from projection.'));
 });
 lessons(22,{
   title:'A shorter turning arm',goal:'Use the perpendicular distance from a pivot to a vertical force.',
   prediction:opts(1,'A vertical force passes directly through a pivot. What is its turning effect about that pivot?','Zero.|Always maximal.|Equal to the force in newtons.','Its perpendicular distance is zero.','Trace the entire line of action.'),
   reason:opts(0,'Why use the horizontal gap for a vertical force?','That gap is perpendicular to the force.|All lines of action are horizontal.|Gravity changes direction at a hinge.','The moment arm is perpendicular to the line of force.','Draw a right angle.'),
   controls:[['Downward force in N',['2','4','6']],['Tilt above horizontal',['0°','60°','90°']]],trials:[[1,0,'Horizontal'],[1,1,'Inclined'],[1,2,'Vertical']],film,
   observe(a,b){const W=2*(a+1),angle=[0,60,90][b],d=[6,3,0][b];
     return state(a,b,[['Moment arm',d+' cm'],['Moment magnitude',W*d+' N·cm'],['Turning sense',d?'Clockwise':'None']],'This weightless 6 cm link pivots under a vertical end load. Moment magnitude is force times horizontal gap in N·cm.','Find a nonzero force with no moment about the hinge.',{W,angle});},
   paint:({W,angle},s)=>['Load '+W+' N   •   tilt '+angle+'°','Amber arrow follows the load',limb(s,6,angle,W)],
   guide:guide('A 5 N vertical load acts 4 cm horizontally from the pivot. Find the moment magnitude.',20,'N·cm','Multiply 5 N by 4 cm.','Use the perpendicular distance.')
 },(i,rev)=>{const n=origin(i,rev,5,1),k=i%2;
   return specimen('A downward '+n+' N force acts '+(k?'left':'right')+' of a joint with a perpendicular gap of 8 cm. Then the gap shrinks to 3 cm on the same side.',
    number(rev?'How much does moment magnitude decrease?':'Find the original moment magnitude.',(rev?5:8)*n,'N·cm','The force stays fixed while the perpendicular arm changes.','Use the original gap or the change requested.'),
    claim(i,'Which turning sense follows?','Clockwise.|Counterclockwise.|Neither.',k,'A downward force to the right turns clockwise and one to the left turns counterclockwise.','Imagine a clock hand at the load.'));
 });
 const land=(s,points,xmin,xmax)=>{
   const X=n=>400+n*48;
   return rect(X(xmin),117,X(xmax)-X(xmin),184,'#24616877',13,Cyan,3)+
     line(96,288,706,288,Gray,3)+many(11,j=>line(X(j-5),278,X(j-5),298,Gray,3))+
     points.map((v,j)=>line(90,151+j*56,X(v),151+j*56,Slate,3)+diamond(X(v),151+j*56,14,Gold)).join('')+
     scan(137,350,526,s);
 };
 lessons(23,{
   title:'Three landings',goal:'Distinguish changes in center from changes in spread across reaches.',
   prediction:opts(1,'Offsets are −4, 0 and +4 mm. Each hit needs an offset within ±2 mm. Is a centered average enough?','No, two trials miss.|Yes, every trial hits.|No, all three miss.','The two extremes lie outside the window.','Inspect individual attempts.'),
   reason:opts(1,'What can widening a symmetric group change while its mean stays fixed?','The range.|The number of measurements by definition.|The target midpoint by definition.','Distances between endpoints can change independently of the mean.','Compare the extremes.'),
   controls:[['Center in mm',['−2','0','+2']],['Spread on either side in mm',['1','2','3']]],trials,film,
   observe(a,b){const c=2*a-2,h=b+1,p=[c-h,c,c+h];
     return state(a,b,[['Offsets in mm',p.join(', ')],['Mean',mean(p)+' mm'],['Range',2*h+' mm'],['Within ±2 mm',p.filter(v=>Math.abs(v)<=2).length+' / 3']],'Each diamond marks one replay. Range is greatest minus least. The centered target includes both boundaries.','Find two settings with equal means and different hit counts.',{p});},
   paint:({p},s)=>['Three attempts   •   target ±2 mm','Offsets   '+p.join('   •   ')+' mm',land(s,p,-2,2)],
   guide:guide('Offsets are −3, +1 and +5 mm. What is their range?',8,'mm','The endpoints differ by eight.','Subtract the lowest signed reading.')
 },(i,rev)=>{const n=origin(i,rev,7,1),k=i%2,d=(k?3:2)*n;
   return specimen('Three positions on a virtual rail are '+4*n+', '+7*n+' and '+10*n+' mm. A hit must be within '+d+' mm of the middle reading, including the boundary.',
     number(rev?'What is the average absolute distance from the middle?':'What is the range?',rev?2*n:6*n,'mm','The two outer distances are equal. The middle contributes zero to the average distance.','Average all three distances for the second measure.'),
     claim(i,'Which readings hit?','Middle only.|All three.|Neither outer reading nor the middle.',k,'Each outer distance must be compared with the inclusive limit.','Use the middle reading as the center.'));
 });
 lessons(24,{
   title:'Cable at the hinge',goal:'Balance moments and then check vertical force on a virtual articulated limb.',
   prediction:opts(0,'Move a vertical support cable closer to the hinge while preserving the load. What pull balances it?','A greater pull.|A smaller pull.|The same pull at any gap.','A smaller arm requires more pull for equal moment.','Keep the balancing moment fixed.'),
   reason:opts(2,'Why can the hinge exert downward force on the link?','The balancing cable may pull up harder than the load pulls down.|The link must accelerate.|Every support reaction points upward.','A pinned support can supply either sense of force.','Sum vertical forces after moments.'),
   controls:[['Cable gap in cm',['2','3','6']],['Tip load in N',['2','4','6']]],trials,film,
   observe(a,b){const gap=[2,3,6][a],W=2*(b+1),pull=W*6/gap;
     return state(a,b,[['Load moment',6*W+' N·cm'],['Upward cable pull',pull+' N'],['Hinge force, upward positive',signed(W-pull)+' N']],'A weightless level 6 cm link is pinned at one end. A cable pulls vertically upward. Match moments about the hinge, then make all vertical forces sum to zero.','Find the cable position where no vertical hinge force remains.',{gap,W});},
   paint:({gap,W},s)=>['Cable gap '+gap+' cm   •   load '+W+' N','A level link in equilibrium',limb(s,6,0,W,gap)],
   guide:guide('A load creates 18 N·cm clockwise. A vertical cable acts 3 cm to the right of the pivot. Find the upward balancing pull.',6,'N','Divide required moment by arm.','Use N·cm divided by cm.')
 },(i,rev)=>{const n=origin(i,rev,4,1),k=i%3,gap=[2,6,12][k],pull=12*n/gap;
   return specimen('A weightless level link extends right from a pin. A load of '+2*n+' N acts downward at 6 cm. A cable pulls upward at '+gap+' cm. Only these forces and the pin reaction act. The link rests in balance.',
     number(rev?'Find the vertical pin force magnitude.':'Find the required cable pull.',rev?Math.abs(2*n-pull):pull,'N','Match cable and load moments, then subtract the cable pull from the load to get the signed pin force. Use its absolute value for magnitude.','The pin has zero moment about itself.'),
     claim(i,'Which vertical pin force direction follows?','Downward.|Zero force.|Upward.',k,'A shorter cable arm requires a larger pull, so the pin must then pull downward.','Compare cable and load gaps.'));
 });
 function spring(s,k,travel){
   const y=97+travel*(s.intro?s.glide:1)*13,count=10-2*k;
   return L(183,309,434,27)+L(207,107,30,201)+L(563,107,30,201)+
     L(240,y,320,27)+rect(299,y-18,202,26,'#484264',12,Violet)+
     curve(seq(count+1,j=>[j===0||j===count?400:j%2===0?345:455,y+27+(282-y)*j/count]),Cyan,7)+
     arrow(645,96,645,Math.max(100,y+15),Gold)+scan(152,355,496,s);
 }
 lessons(31,{
   title:'A spring under the key',goal:'Connect linear stiffness and applied force to switch travel.',
   prediction:opts(2,'Double the stiffness while keeping force fixed. What happens to travel in a linear spring model?','It halves.|It doubles.|It remains constant.','For a linear spring, force equals stiffness times travel.','Keep the product fixed.'),
   reason:opts(0,'Can measured switch stiffness alone identify the material?','No, geometry also matters.|Yes, it uniquely specifies the material.|Yes, travel equals material identity.','Different shapes and materials can produce similar stiffness.','Think of changing coil geometry.'),
   controls:[['Stiffness in N/mm',['1','2','4']],['Force in N',['2','4','6']]],trials,film,
   observe(a,b){const k=mark(a),F=2*(1+b),x=F/k;
     return state(a,b,[['Travel',x+' mm'],['Reaches 2 mm',x>=2?'Yes':'No']],'A linear switch returns to its initial position when unloaded. Divide force by stiffness to find travel. The coils are schematic. Travel is exaggerated.','Compare stiffness settings at the same load. Find the 2 mm threshold.',{k,F,x});},
   paint:({a,k,F,x},s)=>['Spring '+k+' N/mm   •   push '+F+' N','Predicted travel '+x+' mm',spring(s,a,x)],
   guide:guide('A 3 N/mm spring carries 6 N. How far does it compress?',2,'mm','Divide 6 N by 3 N/mm.','Use the given stiffness.')
 },(i,rev)=>{const n=origin(i,rev,3,1);
   return specimen('A linear virtual key travels 4 mm under '+8*n+' mN. A replacement doubles the stiffness.',
    number(rev?'What force gives the replacement 3 mm travel?':'Find the original stiffness.',rev?12*n:2*n,rev?'mN':'mN/mm','Divide original force by travel. Double that stiffness for the replacement before applying the new travel.','Use the original calibration.'),
    claim(i,'Which switch moves farther under equal force?','Original.|Replacement.|They tie.',0,'The original has lower stiffness.','Hold the applied force constant.'));
 });
 lessons(32,{
   title:'When the slider slips',goal:'Separate the available static friction limit from the friction needed at rest.',
   prediction:opts(0,'The friction limit is 4 N. A 1 N horizontal pull is the only other horizontal force on a resting slider. How large is static friction?','1 N.|4 N.|0 N.','Static friction balances the pull up to its limit.','Rest implies zero net horizontal force.'),
   reason:opts(1,'What does equality with the ideal static limit mean here?','Rest is still possible at the threshold.|Sliding is compulsory.|Static friction vanishes.','This ideal model permits equality.','Compare at and beyond the limit.'),
   controls:[['Static coefficient',['0.2','0.4','0.6']],['Horizontal pull in N',['1','3','5']]],trials:[[0,0,'Rest'],[0,1,'Limit exceeded'],[1,1,'Change pad']],film,
   observe(a,b){const limit=2*(a+1),F=1+2*b;
     return state(a,b,[['Maximum static friction',limit+' N'],['Rest possible',F<=limit?'Yes':'No'],['Static friction needed',F+' N']],'For this fictional pair of surfaces, the static limit is coefficient times 10 N normal force. A larger pull exceeds the available grip. Sliding friction is outside this model.','Find two pads that both hold the slider against the same pull.',{limit,F});},
   paint:({a,limit,F},s)=>{const x=381+(F>limit?68*s.glide:0);
     return ['Static limit '+limit+' N   •   pull '+F+' N',F>limit?'Slip begins':'Static balance possible',
       L(103,254,593,36)+many(12+4*a,j=>line(121+556*j/(11+4*a),253,127+556*j/(11+4*a),242,Cyan,4))+
       rect(x-74,169,148,74,'@metal',11,Deep,4)+arrow(x+78,205,x+93+F*26,205,Gold)+arrow(x,92,x,156)+scan(158,341,484,s)];},
   guide:guide('A static coefficient of 0.3 and a 20 N normal force give what limit?',6,'N','Multiply 0.3 by 20 N.','Use the normal force.')
 },(i,rev)=>{const n=origin(i,rev,6,1),k=i%2;
   return specimen('A virtual pad has coefficient 0.5 under '+8*n+' mN normal force. The sideways pull is '+(k?5:3)*n+' mN.',
     number(rev?'What minimum normal force could hold that pull at this coefficient?':'Find the maximum static friction.',(rev?(k?10:6):4)*n,'mN','Maximum static friction equals coefficient times normal force. Invert this for the smallest possible normal force.','Equality allows rest.'),
     claim(i,'What happens at the given normal force?','Rest possible.|Static limit exceeded.|Exactly at the limit.',k,'Compare required pull against the maximum available.','A limit can exceed the force actually used.'));
 });
 const checks=['Fit','Wear','Travel'];
 const evidence=['Fit only','Fit and wear','All three'];
 lessons(33,{
   title:'The missing evidence card',goal:'Limit compatibility claims to documented checks on a virtual cover and switch.',
   prediction:opts(1,'A cover fits a switch today. Which claim follows from fit alone?','Their dimensions permit this fit.|The cover will never wear.|Every input still registers.', 'Fit, durability and function require separate evidence.','Which property was observed?'),
   reason:opts(0,'How should a missing wear record be classified?','Unknown.|Passed.|Failed.', 'Lack of evidence leaves the result open.','Was wear evaluated?'),
   controls:[['Documented passes',evidence],['Claim to inspect',checks]],trials:[[0,1,'Missing wear'],[1,1,'Wear evidence'],[1,2,'Travel missing']],film,
   observe(a,b){const ok=b<=a;
     return state(a,b,[['Passed checks',a+1],['Unknown checks',2-a],['Selected claim',ok?'Supported':'Unknown']],'The cards concern only a simulated cap and switch. A blank means the corresponding property was not assessed. Even three passes support only the listed checks.','Find a card that supports wear but leaves travel uncertain.',{ok});},
   paint:({a,b,ok},s)=>['Claim under review   •   '+checks[b],ok?'Supported in the record':'No record for this claim',
     matrix(s,checks.map((l,j)=>[l,j<=a?'Pass':'?']),j=>j===b)],
   guide:opts(0,'A card reports fit and travel only. Is wear known?','Unknown.|Yes, passed.|Yes, failed.','No wear result appears on this card.','Look for the exact property.')
 },(i,rev)=>{const n=origin(i,rev,4,1);
   return specimen('All '+9*n+' virtual covers fit. Wear was checked on '+5*n+' of them and '+2*n+' failed that check. All others checked passed.',
    number(rev?'At most how many could pass wear if every unknown also passed?':'How many have documented passes for both fit and wear?',rev?7*n:3*n,'covers','Subtract recorded failures from checked covers for confirmed passes, or from all covers for the upper bound.','Separate unchecked from failed.'),
    claim(i,'How should unchecked wear be reported today?','Unknown.|Passed because fit passed.|Failed automatically.',0,'A fit result does not measure wear.','Keep each type of evidence separate.'));
 });
 const pads=[['Elm',2,5,'Pass'],['Ash',3,3,'Unknown'],['Yew',4,6,'Pass']];
 lessons(34,{
   title:'A cover for the switch',goal:'Compare motion, grip and evidence gaps without treating missing data as a pass.',
   prediction:opts(0,'A pad meets the travel and grip targets. Its mandatory wear check is missing. What can be concluded?','Evidence is incomplete.|All checks pass.|Wear definitely fails.', 'The wear outcome remains open.','Which check has no result?'),
   reason:opts(2,'Why keep a known failure separate from an unknown result?','They call for different evidence or redesign decisions.|Both prove failure.|Both imply approval.','A known miss rules out this configuration under the stated brief. A blank leaves a question.','Is there contrary evidence?'),
   controls:[['Virtual pad',['Elm','Ash','Yew']],['Required grip in N',['3','5','6']]],trials:[[0,0,'All checks present'],[1,0,'Look for gaps'],[2,1,'Check travel']],film,
   observe(a,b){const [name,x,g,w]=pads[a],need=[3,5,6][b],verdict=x>3||g<need?'Miss':w!=='Pass'?'Incomplete':'Pass';
     return state(a,b,[['Travel',x+' mm'],['Grip',g+' N'],['Wear',w],['Decision',verdict]],'Require travel at most 3 mm, grip at least as specified and a recorded wear pass. Any known miss settles the decision. Otherwise a missing check leaves it open.','Find when Ash changes from incomplete to a known miss.',{name,x,g,w,need,verdict});},
   paint:({name,x,g,w,need,verdict},s)=>[name+'   •   need '+need+' N grip',verdict+' under this virtual brief',matrix(s,[['Travel',x+' mm'],['Grip',g+' N'],['Wear',w]],j=>j===2)],
   guide:opts(1,'A pad travels 4 mm with a 3 mm maximum. Wear is unknown. Is the brief met?','No, travel fails.|Yes.|No decision is possible.','One mandatory condition already fails.','Find any definite miss.')
 },(i,rev)=>{const n=origin(i,rev,4,1),k=i%3,g=(k===1?3:5)*n;
   return specimen('The brief requires travel ≤ 3 mm, grip ≥ '+4*n+' mN and a wear pass. One cap travels 2 mm and holds '+g+' mN. Its wear entry is '+(k===2?'missing.':'a pass.'),
     number(rev?'If the grip requirement doubles, what shortfall results?':'How far apart are measured and required grip, as a positive magnitude?',rev?8*n-g:n,'mN','Compare measured grip with the requested limit. A doubled requirement changes the shortfall.','Use the limit named in the question.'),
     claim(i,'What follows under the original brief?','All three pass.|A definite grip failure.|Wear evidence missing.',k,'Treat a missing record separately from a known failure.','Check each property on its own.'));
 });
 function traces(s,rows,scale=12){
   const longest=Math.max(...rows.map(r=>r.length)),point=(v,j)=>[118+j*(558/(longest-1)),312-v*scale];
   return panel(76,81,648,282)+many(6,j=>line(109,112+j*40,697,112+j*40,'#7aafd53b',2))+
     rows.map((r,i)=>curve(r.map(point),[Cyan,Gold,Violet][i],6-i)+
       r.map((v,j)=>i===0?dot(...point(v,j),7,Cyan,Deep,2):diamond(...point(v,j),8,[Cyan,Gold,Violet][i])).join('')).join('')+
     line(118+s.glide*558,103,118+s.glide*558,336,White,2);
 }
 lessons(41,{
   title:'A moving baseline',goal:'Recover displacement from a baseline and a known linear sensor gain.',
   prediction:opts(1,'A marker sensor reads 8 counts at rest and 14 after motion. What is the signal change?','6 counts.|14 counts.|22 counts.','Subtract the resting baseline from the later reading.','The sensor can be offset at rest.'),
   reason:opts(0,'Which error cancels in the difference of two readings?','The same additive offset on both.|A changing offset on one reading.|An unknown gain.', 'Subtracting identical offsets gives zero. A scaling error survives.','Imagine shifting both readings up together.'),
   controls:[['Baseline in counts',['0','3','6']],['Displacement in mm',['1','2','3']]],trials,film,
   observe(a,b){const base=3*a,change=2*(b+1),level=base+change;
     return state(a,b,[['Later reading',level+' counts'],['Change',change+' counts'],['Recovered displacement',change/2+' mm']],'A virtual marker sensor adds two counts per millimetre to a fixed baseline. Subtract the baseline before dividing by gain.','Hold movement fixed while raising the baseline. Which value stays constant?',{base,level});},
   paint:({base,level},s)=>['Rest '+base+'   •   moved '+level+' counts','Flat segments show stable readings',traces(s,[[base,base,base,level,level,level]],16)],
   guide:guide('Rest is 5 counts and final is 13. With two counts per mm, find the displacement.',4,'mm','Divide the difference of eight by two.','Subtract first.')
 },(i,rev)=>{const n=origin(i,rev,3,1);
   return specimen('A virtual marker shifts the reading from '+3*n+' to '+11*n+' counts at a gain of 4 counts per mm. A second display would add a constant 7 counts to both readings.',
     number(rev?'What would the second display read at twice the original movement from rest?':'What is the original displacement?',rev?19*n+7:2*n,rev?'counts':'mm','The change is the difference. Double that change and add it to the new baseline for the second display.','The baseline does not double.'),
     claim(i,'What happens to the original change on the second display for the same movement?','Unchanged.|Seven counts higher.|Seven counts lower.',0,'The same additive shift cancels in a difference.','Subtract shifted readings.'));
 });
 lessons(42,{
   title:'The reference sees a spike',goal:'Recognize shared additive disturbances in simulated marker and reference readings.',
   prediction:opts(0,'A spike appears on a moving channel and an otherwise fixed reference. What deserves checking first?','A shared disturbance.|A certain jump of the marker alone.|A guaranteed gain change.', 'A common transient can affect both channels. Coincidence alone cannot prove cause.','Which channel should stay still?'),
   reason:opts(1,'When does reference subtraction remove a disturbance exactly?','Equal additive noise at the same instant.|Any two unrelated disturbances.|One channel recorded a minute later.', 'Matching additive contributions cancel sample by sample.','Check size and timing.'),
   controls:[['Movement in counts',['0','2','4']],['Disturbance in counts',['2','4','6']]],trials,film,
   observe(a,b){const m=2*a,d=2*(b+1);
     return state(a,b,[['Active peak',m+d],['Reference peak',d],['Corrected peak',m]],'The cyan moving channel and amber stationary channel contain exactly the same added spike at the center. Subtract aligned readings. This assumption is part of the simulation.','Compare a spike with no movement against one with a real change.',{m,d});},
   paint:({m,d},s)=>['Active '+(m+d)+'   •   reference '+d,'Circles active   •   diamonds reference',traces(s,[[0,0,m,m+d,m,0,0],[0,0,0,d,0,0,0]],18)],
   guide:guide('An active peak of 9 and a matching reference spike of 7 occur together. Find the corrected peak.',2,'counts','Subtract seven from nine.','Remove the shared part once.')
 },(i,rev)=>{const n=origin(i,rev,5,1),k=i%2;
   return specimen('A virtual active reading is '+10*n+' counts. The aligned reference is '+3*n+' counts. The shared contribution in the active channel is '+(rev?'twice':'exactly')+' the reference. A later unaligned reference reads '+(k?5:2)*n+' counts.',
     number('What remains after removing the modeled shared contribution?',(rev?4:7)*n,'counts','Scale the reference as specified and subtract it from the active reading.','Use the aligned sample.'),
     claim(i,'Using the later reference with the same scaling would make the corrected value…','Too high.|Too low.|Unchanged.',k,'Subtracting a smaller value inflates the result. A larger subtraction lowers it.','Compare the two reference readings.'));
 });
 lessons(43,{
   title:'A tight group off center',goal:'Distinguish a repeated spread from an average offset relative to a known position.',
   prediction:opts(2,'A stationary reference at 5 mm is reported as 7 mm every time. What do the readings show?','Repeatable with an offset.|Perfect agreement with the reference.|Large scatter.', 'No scatter is visible, yet every reading is 2 mm high.','Compare spread with reference agreement.'),
   reason:opts(2,'Why might averaging repetitions leave a systematic offset?','Each reading contains the same shift.|All random variation must be zero.|An average automatically calibrates the device.', 'A fixed shift carries into the mean.','Shift every value by one and average again.'),
   controls:[['Mean offset in mm',['−2','0','+2']],['Half range in mm',['0','1','2']]],trials:[[2,0,'Tight but high'],[1,0,'Centered'],[1,2,'Spread changes']],film,
   observe(a,b){const c=2*a-2,p=[c-b,c,c+b];
     return state(a,b,[['Readings in mm',p.map(v=>10+v).join(', ')],['Mean minus 10 mm',signed(c)+' mm'],['Range',2*b+' mm']],'A stationary reference sits at 10 mm. Compare the mean with that value, then measure scatter with the range. Three repeated observations cannot establish long-term performance.','Find a repeatable but shifted group, then a centered group with scatter.',{p,c});},
   paint:({p,c,b},s)=>['Reference at 10 mm   •   range '+2*b+' mm','Mean offset '+signed(c)+' mm',land(s,p,-.1,.1)],
   guide:guide('Repeated values are 7, 8, 9 mm for a 6 mm reference. What is the signed mean offset?',2,'mm','Mean eight minus reference six.','Use measured minus reference.')
 },(i,rev)=>{const n=origin(i,rev,4,1),k=i%2,c=(k?7:13)*n;
   return specimen('A reference at '+10*n+' μm yields readings of '+(c-n)+', '+c+' and '+(c+n)+' μm in identical conditions.',
     number(rev?'What is the magnitude of the shift needed to center the readings on the reference?':'What is the observed range?',rev?Math.abs(10*n-c):2*n,'μm','For the shift magnitude, take the absolute difference between reference and sample mean. For range, subtract the smallest reading from the largest.','Compare the mean with the reference.'),
     claim(i,'Where does the original mean fall?','Above the reference.|Below the reference.|Exactly on the reference.',k,'The middle of these equally spaced readings is their arithmetic mean.','Compare centers.'));
 });
 lessons(44,{
   title:'Which pulse counts?',goal:'Decide which events survive reference correction and a detection threshold.',
   prediction:opts(1,'A sensor flags raw values above 6. Can a shared disturbance create a flag with no actual movement?','Yes.|No, thresholds reject all noise.|Only if the reference vanishes.', 'A disturbance alone may exceed the threshold.','Try a large added signal.'),
   reason:opts(0,'Why correct the samples before counting events here?','The threshold is for movement alone.|All large peaks are movement.|The reference sets the time unit.', 'Raw peaks include a modeled disturbance that movement criteria exclude.','Identify which quantity the limit describes.'),
   controls:[['Middle spike in counts',['2','5','8']],['Strict threshold',['3','5','7']]],trials,film,
   observe(a,b){const d=2+3*a,t=3+2*b,active=[4,d,7],ref=[0,d,0],corrected=active.map((x,j)=>x-ref[j]),count=p=>p.filter(x=>x>t).length;
     return state(a,b,[['Raw peaks',active.join(', ')],['Reference',ref.join(', ')],['Raw flags',count(active)],['Corrected flags',count(corrected)]],'Three separate pulses share matched reference interference only at the middle pulse. Subtract the reference at each peak. A flag requires strictly more than the threshold.','Find a false flag and a corrected reading that exactly meets the threshold.',{d,t});},
   paint:({d,t},s)=>['Three pulses   •   threshold > '+t,'Shared middle spike   '+d+' counts',
     traces(s,[[0,4,0,d,0,7,0],[0,0,0,d,0,0,0]],22)+line(111,312-22*t,691,312-22*t,White,3,'8 7')],
   guide:guide('Corrected peak values are 4, 0 and 7. How many strictly exceed 4?',1,'event','The first equals the threshold, so only the last counts.','Equality does not pass.')
 },(i,rev)=>{const n=origin(i,rev,3,1),k=i%3;
   return specimen('Two aligned events give raw peaks '+9*n+' and '+(7+k)*n+' counts. Matching additive reference peaks are '+2*n+' and '+3*n+'. A corrected flag requires more than '+5*n+' counts.',
     number(rev?'What is the difference between the two corrected peaks, first minus second?':'Find the second corrected peak.',(rev?3-k:4+k)*n,'counts','Subtract the matching reference from each event before comparing the peaks.','Keep the channels aligned.'),
     claim(i,'Which events pass after correction?','First only.|Both.|Second only.',k===2?1:0,'Compare each corrected value to the strict threshold.','Exclude equality.'));
 });
 const modes=['Sound','Symbol','Both'],rooms=['Quiet','Sound masked','Screen hidden'];
 function feedback(s,a,b){
   const audio=a!==1&&b!==1,visual=a!==0&&b!==2;
   return panel(103,98,279,218)+panel(418,98,279,218)+
     poly([[153,156],[184,156],[222,128],[222,220],[184,193],[153,193]],a===1?Slate:'@metal')+
     many(3,i=>curve(seq(12,k=>{const phi=(k/11-.5)*1.4,r=42+26*i+13*s.glide;
       return [216+r*Math.cos(phi),175+r*Math.sin(phi)];}),audio?Cyan:Slate,6))+
     rect(487,127,141,98,Deep,12,visual?Cyan:Slate,4)+curve([[515,173],[543,199],[599,147]],visual?Gold:Slate,9)+
     tag(242,282,audio?'Heard':'Silent')+tag(557,282,visual?'Visible':'Unseen')+scan(119,350,563,s);
 }
 lessons(51,{
   title:'Can the message get through?',goal:'Design equivalent feedback that survives the loss of one channel.',
   prediction:opts(2,'A confirmation tone is entirely masked. Which addition can convey the same result without hearing?','A visible confirmation symbol.|A second masked tone.|A shorter masked tone.', 'An independent channel can convey the same information.','Which cue survives silence?'),
   reason:opts(0,'Why keep adjustable feedback options?','Useful cues vary with player and context.|One mode reaches everyone.|Every player wants more sound.', 'A second channel can help in one context and distract in another.','Consider different settings.'),
   controls:[['Confirmation',modes],['Environment',rooms]],trials:[[0,0,'Tone'],[0,1,'Mask sound'],[2,1,'Second channel'],[2,2,'Hide display']],film,
   observe(a,b){const heard=a!==1&&b!==1,seen=a!==0&&b!==2;
     return state(a,b,[['Tone',heard?'Heard':'Unavailable'],['Symbol',seen?'Visible':'Unavailable'],['Available channels',+heard+Number(seen)]],'The symbol and tone encode the same confirmation. Each is either fully available or absent here. A channel being available does not establish comprehension.','Find a setting that communicates through either single-channel outage.',{heard,seen});},
   paint:({a,b,heard,seen},s)=>[modes[a]+'   •   '+rooms[b],heard||seen?'A channel remains':'No channel remains',feedback(s,a,b)],
   guide:opts(0,'The screen is hidden and audio is available. What reaches the player if both cues are enabled?','Tone only.|Symbol only.|Both.', 'The hidden display removes the symbol.','Look for the remaining channel.')
 },(i,rev)=>{const n=origin(i,rev,4,1),k=i%2;
   return specimen('On '+10*n+' attempts both cues are enabled. Sound is unavailable on '+(k?6:4)*n+' attempts and the symbol on '+5*n+'. Both are unavailable on '+2*n+' attempts.',
     number(rev?'How many attempts have exactly one available cue?':'How many have at least one available cue?',rev?(k?7:5)*n:8*n,'attempts','Only joint outages remove both cues. For exactly one available, count single-channel outages and remove the overlap from both lists.','Separate the shared outages first.'),
     claim(i,'Which single channel would reach more attempts on its own?','Tone.|Symbol.|They tie.',k,'The channel with fewer outages is more often available.','Compare unavailable counts.'));
 });
 lessons(52,{
   title:'Where the delay goes',goal:'Budget end-to-end latency across serial input stages.',
   prediction:opts(1,'Sensing takes 20 ms and processing starts afterward for 30 ms. How long before both finish?','50 ms.|30 ms.|10 ms.', 'The two intervals occur in sequence.','Do the intervals overlap?'),
   reason:opts(1,'Could the same sum overstate a delay in a different system?','Yes, stages might overlap.|No, all pipelines are serial.|No, larger numbers always win.', 'Parallel work can share elapsed time. This model is deliberately serial.','Check when each stage starts.'),
   controls:[['Sensing in ms',['20','40','60']],['Display wait in ms',['10','30','50']]],trials,film,
   observe(a,b){const x=20+20*a,z=10+20*b,t=x+30+z;
     return state(a,b,[['Processing','30 ms'],['Total',t+' ms'],['Margin below 100 ms',signed(100-t)+' ms']],'Sensing, processing and display wait run consecutively. The virtual brief sets a 100 ms maximum. A negative margin means the response is late.','Find different combinations that exactly use the budget.',{x,z,t});},
   paint:({x,z,t},s)=>{let start=103;
     return ['Sensing, processing, display','Total '+t+' ms   •   limit 100 ms',
       [x,30,z].map((v,i)=>{const p=start;start+=4*v;return rect(p,183,v*4-2,77,[Cyan,Violet,Gold][i])+line(p+v*2,145,p+v*2,181,Gray,3)+tag(p+v*2,132,v,White);}).join('')+
       line(503,166,503,307,White,3,'8 7')+track(105,315,103+4*t,315,s)];},
   guide:guide('The response budget is 90 ms. Serial sensing and display take 40 ms and 20 ms. What is the largest processing time allowed?',30,'ms','Subtract both required stages.','Use the time left.')
 },(i,rev)=>{const n=origin(i,rev,5,1),k=i%2;
   return specimen('The serial stages take '+2*n+', '+3*n+' and '+4*n+' ms. The budget is '+(k?8:10)*n+' ms. A proposed change overlaps the first two completely, with the third still last.',
     number(rev?'What total delay follows after the proposed change?':'What is the original total delay?',(rev?7:9)*n,'ms','In the revised schedule both early stages start together, so the longer one sets the wait. Then add the last stage.','Follow the sequence named in the question.'),
     claim(i,'How does the original schedule compare with the budget?','Within it.|Too slow.|Exactly at the limit.',k,'The original stages happen in series.','Use the original total.'));
 });
 const patterns=['Steady','Variable','Short reach'];
 // Recorded (time in seconds, misses in 20) for three synthetic pointer traces.
 const logs=[[[12,1],[8,1],[5,3]],[[13,1],[9,2],[6,6]],[[14,5],[10,2],[7,1]]];
 function mapTrials(s,b,chosen){
   const X=t=>132+34*t,Y=n=>281-28*n,p=logs[b];
   return line(183,281,678,281,Gray,4)+line(183,282,183,97,Gray,4)+
     tag(76,151,'Misses')+tag(437,366,'Time in seconds',White)+
     [0,3,6].map(n=>tag(158,Y(n)+9,n,Gray)).join('')+
     [4,8,12].map(n=>tag(X(n),312,n,Gray)).join('')+
     p.map(([t,m],j)=>j===chosen?dot(X(t),Y(m),22+5*s.glide,'none',White)+diamond(X(t),Y(m),14,Gold):dot(X(t),Y(m),10,Cyan,Deep)).join('');
 }
 lessons(53,{
   title:'Race across the targets',goal:'Adjust sensitivity and read errors against completion time for different input traces.',
   prediction:opts(0,'Two settings take 6 s and 9 s. They have six and two misses respectively. At most two misses are allowed. Which qualifies?','The 9 s setting.|The 6 s setting.|Both.', 'Faster completion alone cannot establish the required accuracy.','Apply the error limit first.'),
   reason:opts(2,'Why replay several pointer patterns?','The same sensitivity can perform differently.|A fast average proves universal access.|A replay measures satisfaction exactly.', 'Observed time and misses depend on the motion pattern. Satisfaction needs separate evidence.','Consider the task and context.'),
   controls:[['Sensitivity',['Low','Medium','High']],['Virtual pattern',patterns]],trials:[[0,1,'Lower gain'],[2,1,'Higher gain'],[2,2,'Another pattern']],film,
   observe(a,b){const [t,m]=logs[b][a],best=Math.min(...logs[b].filter(p=>p[1]<=2).map(p=>p[0]));
     return state(a,b,[['Time',t+' s'],['Misses',m+' / 20'],['Fastest within two misses',best+' s'],['All low to high',logs[b].map(([x,y])=>x+' s, '+times(y,'miss','misses')).join(' · ')]],'Each point is one fictional replay of twenty selections. The amber diamond is selected. Compare horizontal time and vertical miss count. The fastest setting can depend on the pattern.','Find the fastest setting with at most two misses for each trace. Check whether one wins for every trace.',{t,m});},
   paint:({a,b,t,m},s)=>[patterns[b]+'   •   '+['low','medium','high'][a]+' gain',t+' s   •   '+times(m,'miss','misses')+' in twenty',mapTrials(s,b,a)],
   guide:guide('The points are (6 s, 4 misses), (9 s, 2 misses) and (11 s, 1 miss). What is the shortest time with at most two misses?',9,'s','The fastest point fails the error rule.','Filter before comparing time.')
 },(i,rev)=>{const n=origin(i,rev,5,1),k=i%2;
   return specimen('A replay permits at most two misses. Low takes '+7*n+' s with one miss. High takes '+4*n+' s with '+(k?'three':'two')+' misses. Each has twenty attempts.',
     number(rev?'How long for two identical runs of the fastest qualifying setting?':'How many seconds faster is high, ignoring misses?',rev?(k?14:8)*n:3*n,'s','Compare times directly for raw savings. To repeat a qualifying run, filter by misses before doubling its time.','Decide whether the miss limit applies to this calculation.'),
     claim(i,'Which setting is fastest among qualifying ones?','High.|Low.|Neither.',k,'Only runs within the miss ceiling qualify.','Exactly two is allowed.'));
 });
 const scores=[[90,2],[81,9],[80,10]];
 lessons(54,{
   title:'Ninety and ten',goal:'Compare a pooled success rate with two independent access targets.',
   prediction:opts(1,'A system succeeds on 92 of 100 trials. Can one small group still have a low success rate?','Yes.|No, every group must reach 92%.|No, counts force equal success.', 'The larger group may dominate the total.','Imagine most failures in one group.'),
   reason:opts(1,'Why keep each group denominator?','Each group needs its own success fraction.|A total is always a simple mean of percentages.|Fractions hide every difference.', 'A pooled rate weights group rates by their trial counts.','Compare hits with attempts in the same group.'),
   controls:[['Interface',['Orbit','Comet','Luna']],['Minimum per group',['80%','90%','95%']]],trials:[[0,1,'Strong total'],[1,1,'Balanced'],[2,1,'Check both groups']],film,
   observe(a,b){const [x,y]=scores[a],floor=[80,90,95][b],ok=100*x>=90*floor&&10*y>=floor;
     return state(a,b,[['Pattern A',x+'/90 · '+decimal(100*x/90,1)+'%'],['Pattern B',y+'/10 · '+10*y+'%'],['Pooled',(x+y)+'%'],['Both floors',pass(ok)]],'Ninety trials use pattern A and ten use B. The combined percentage is total hits out of one hundred. Apply the minimum separately to each group using exact counts.','Find a system that passes a pooled 90% target but misses a subgroup floor of 90%.',{x,y,floor,ok});},
   paint:({x,y,floor,ok},s)=>['Require '+floor+'% in each group',pass(ok)+' for this subgroup rule',
     matrix(s,[['A',x+'/90'],['B',y+'/10'],['Pooled',(x+y)+'%']],j=>j===1)],
   guide:guide('Pattern A has 90 successes in 90 trials. B has two in ten. What is the success percentage in B?',20,'%', 'Divide two by ten and convert to percent.','Use the denominator for B.')
 },(i,rev)=>{const n=origin(i,rev,4,1),k=i%3,x=[35,34,31][k]*n,y=[4,9,10][k]*n;
   return specimen('Pattern A records '+x+' hits in '+40*n+' attempts. B records '+y+' hits in '+10*n+'. Each needs at least 80%.',
     number(rev?'How many misses occurred in both logs combined?':'How many hits occurred in both logs combined?',rev?50*n-x-y:x+y,rev?'misses':'hits','Combine counts from the two nonoverlapping logs. For misses, subtract hits from all attempts.','Do not average percentages.'),
     claim(i,'Which group misses the floor?','Only B.|Neither.|Only A.',k,'Check whether at least four in every five attempts succeed in each group.','Use each denominator separately.'));
 });
 function risks(s,a,b){
   return many(3,i=>many(3,j=>{
     const x=300+118*i,y=294-79*j,chosen=i===a&&j===b;
     return rect(x-51,y-35,101,65,chosen?'#684332':'#18354f',9,chosen?Gold:Slate,2)+
       tag(x,y+8,[1,2,4][i]*[1,3,9][j],chosen?Gold:White)+
       (chosen?diamond(x-35,y-2,6+4*s.glide,Gold):'');
   }))+tag(123,210,'Loss ↑')+tag(420,366,'Count increases →');
 }
 lessons(61,{
   title:'Turns lost to errors',goal:'Separate expected loss from the severity of a single incident.',
   prediction:opts(1,'A rare lost draft can cost many turns. Is frequency alone enough to rank the two problems?','No, consequences matter.|Yes, rare always means negligible.|Yes, every incident costs the same.', 'The consequence can differ dramatically between incidents.','What happens after each event?'),
   reason:opts(1,'Why examine the largest loss even when average losses match?','One large incident can break a separate rule.|The average always equals the maximum.|The rarest problem is always worst.', 'An average can hide a large loss in one event.','Compare many small losses with a large one.'),
   controls:[['Incidents in 100 plays',['1','2','4']],['Turns lost per incident',['1','3','9']]],trials:[[2,0,'Frequent minor'],[0,2,'Rare costly'],[1,2,'Twice as often']],film,
   observe(a,b){const n=mark(a),cost=[1,3,9][b];
     return state(a,b,[['Total turns lost',n*cost],['Mean loss per play',n*cost/100],['Single loss over 5',cost>5?'Yes':'No']],'Each tile gives lost turns in one fictional block of 100 plays. Use the observed frequency to estimate mean loss under the same model. The team also flags any single loss above five turns.','Compare the four minor incidents with one major incident. Inspect the single-event rule.',{n,cost});},
   paint:({a,b,n,cost},s)=>[times(n,'incident','incidents')+'   •   '+cost+' each','Total lost turns in one hundred plays',risks(s,a,b)],
   guide:guide('Two incidents each cost seven turns in 100 plays. How many turns are lost in total?',14,'turns','Multiply incident count by cost per event.','Use the total, not the mean.')
 },(i,rev)=>{const n=origin(i,rev,4,1),k=i%2;
   return specimen('Two fictional games each log '+20*n+' plays. A logs '+4*n+' incidents costing 2 turns each. B logs '+n+' incidents costing '+(k?6:10)+' turns each.',
     number(rev?'What is the combined number of lost turns?':'What is the absolute difference in lost turns?',(rev?(k?14:18):2)*n,'turns','Calculate incident count times cost for each game before summing or comparing.','Each count has its own per-event cost.'),
     claim(i,'Which has the higher mean loss per play?','B.|A.|A tie.',k,'Equal play counts preserve the ranking by total loss.','Do not compare frequencies alone.'));
 });
 const pipeline=(s,n,start,finish)=>matrix(s,[['Eligible',n],['Entered',start],['Finished',finish]],j=>j===1);
 lessons(62,{
   title:'Before the first trial',goal:'Find how an entry barrier changes the scope of a reported success rate.',
   prediction:opts(0,'Every entrant completes a task. Half of eligible players could not enter. Does the reported entrant success rate describe everyone?','No.|Yes, entry never matters.|Yes, all eligible players completed.', 'The group with no accessible entry is missing from the task records.','Who could start?'),
   reason:opts(2,'Why might entry selection bias a usability claim?','The omitted group may have different outcomes.|A larger entrant sample always fixes it.|All missing outcomes equal failures by definition.', 'Task performance after accessible entry is unknown for those excluded.','Consider the direction of the barrier.'),
   controls:[['Blocked out of twenty',['0','5','10']],['Entrant failures',['0','2','4']]],trials:[[0,0,'Everyone starts'],[2,0,'Entry blocked'],[2,1,'Later misses']],film,
   observe(a,b){const start=20-5*a,done=start-2*b;
     return state(a,b,[['Entrants',start],['Entrant completion',decimal(100*done/start,1)+'%'],['End-to-end completion',done*5+'%'],['Blocked',5*a]],'All twenty simulated players attempt entry. The first rate is conditional on entry. The end-to-end rate counts full journeys among all twenty. The blocked players have no observed task result.','Keep entrant failures at zero and change the size of the blocked group.',{start,done});},
   paint:({start,done},s)=>['Who could start the trial?',done+' complete journeys out of twenty',pipeline(s,20,start,done)],
   guide:guide('Of 20 eligible players, 15 enter and 12 complete. What percentage of all eligible players complete?',60,'%', 'Twelve divided by twenty gives 60%.','Use everyone eligible.')
 },(i,rev)=>{const n=origin(i,rev,4,1);
   return specimen('A study invites '+9*n+' eligible players. Entry blocks '+2*n+'. All others start. Among starters, '+3*n+' do not finish.',
     number(rev?'How many eligible players lack a full journey?':'How many complete the entire journey?',(rev?5:4)*n,'players','The blocked and later unfinished groups do not overlap. Add them, then subtract from the eligible total to find completions.','Keep the two stages separate.'),
     claim(i,'What is unknown for those blocked?','Task performance if entry were accessible.|Whether they were invited.|The number blocked.',0,'No later task was observed for them.','Avoid treating unseen performance as a measured failure.'));
 });
 const logsAllowed=['Totals only','Totals and times','All fields'];
 lessons(63,{
   title:'The smallest useful log',goal:'Distinguish permitted information from information actually needed for a task.',
   prediction:opts(1,'A virtual scoreboard needs only a final count. Which record meets the need with the least information?','The total only.|Every pointer path plus the total.|The total and every timestamp.', 'A final count answers the question by itself.','Which extra fields change the answer?'),
   reason:opts(0,'Why distinguish permission from purpose?','A permitted field can still be unnecessary.|Permission requires storing every detail.|An optional record always improves access.', 'The classroom policy keeps only what the visible feature needs and allows.','Check both tests.'),
   controls:[['Permission',logsAllowed],['Feature needs',['Total','Total and times','All three fields']]],trials:[[2,0,'Extra permission'],[0,1,'Permission gap'],[1,1,'Exact match']],film,
   observe(a,b){const extra=Math.max(0,a-b),missing=Math.max(0,b-a);
     return state(a,b,[['Required fields',b+1],['Permitted but unnecessary',extra],['Required but unapproved',missing],['Feature in scope',missing?'No':'Yes']],'These fictional fields form nested sets of totals, times and paths. A feature may use only required and permitted fields. Any required gap leaves it unavailable under the current agreement. No real interaction is logged.','Find both an allowed surplus and a permission gap.',{extra,missing});},
   paint:({a,b,missing},s)=>['Permission '+(a+1)+'   •   need '+(b+1),missing?'Feature outside scope':'Feature in scope',
     matrix(s,['Totals','Times','Paths'].map((l,j)=>[l,j>b?'Skip':j>a?'Gap':'Use']),j=>j===b)],
   guide:opts(2,'A total is allowed, but times are required as well. Can this feature use both under the stated scope?','No.|Yes, because totals are allowed.|Yes, if times are brief.','The time field is outside scope.','Check the feature against the scope.')
 },(i,rev)=>{const n=origin(i,rev,4,1),k=i%2;
   return specimen('A fictional tool needs '+(k?6:4)*n+' fields. Permission covers '+5*n+' fields. The smaller set is entirely inside the larger one.',
     number(rev?'How many mismatched entries occur across three copies of this comparison?':'How many fields differ between the sets?',(rev?3:1)*n,rev?'entries':'fields','For nested sets, the difference in sizes gives unshared fields. Each copy contributes that same number of mismatched entries.','Do not count the overlap twice.'),
     claim(i,'What follows from the comparison?','The feature fits with extra permission.|Some required fields lack permission.|The sets match exactly.',k,'Compare the requested set with the permitted set.','Extra permission does not require extra logging.'));
 });
 lessons(64,{
   title:'Who is absent from the report?',goal:'Audit access across two input paths and bound claims to the observed journeys.',
   prediction:opts(2,'Only pointer users can open a study. Whose task outcomes are entirely missing?','Those requiring a switch to enter.|All pointer entrants.|Every invited player.', 'No switch-only player reaches the task through that entry.','Inspect entry before looking at completion.'),
   reason:opts(0,'Why report voluntary exits separately from inaccessible entry?','They reflect different reasons for missing evidence.|Both prove lack of interest.|An exit guarantees success.', 'The same missing count can arise through different mechanisms.','Where did each journey end?'),
   controls:[['Switch-only invitations',['4','8','12']],['Study entry',['Pointer only','Both methods','Switch only']]],trials:[[0,0,'Initial sample'],[2,0,'More switch users'],[2,1,'Open both routes']],film,
   observe(a,b){const sw=4+4*a,pt=20-sw,blocked=b===1?0:b===0?sw:pt,start=20-blocked,done=start-2;
     return state(a,b,[['Pointer only',pt],['Switch only',sw],['Blocked at entry',blocked],['Voluntary exits',2],['Completed',done],['Entirely excluded',b===1?'Neither':b===0?'Switch':'Pointer']],'Twenty fictional invitees each use only their stated input method. Those with a supported method enter. Exactly two entrants choose to leave. Everyone else finishes. Group totals for exits are unknown.','Find an entry rule that admits both groups. Can you identify the two exits by method?',{sw,pt,blocked,start,done});},
   paint:({sw,pt,b,start,done},s)=>['Pointer '+pt+'   •   switch '+sw,['Pointer entry only','Both routes open','Switch entry only'][b],pipeline(s,20,start,done)],
   guide:guide('Twenty players are invited. Four cannot use the entry method. Two more leave by choice. How many finish if the remainder completes?',14,'players','Subtract each disjoint group once.','Do not count blocked players as voluntary exits.')
 },(i,rev)=>{const n=origin(i,rev,6,1),k=i%3,blocked=[4,7,0][k]*n;
   return specimen('A study invites '+7*n+' pointer-only and '+4*n+' switch-only players. Entry supports '+['only pointers','only switches','both methods'][k]+'. Everyone with a supported method enters. Then '+n+' entrants choose to leave. All others finish.',
     number(rev?'How many are absent from the final task evidence?':'How many complete the task?',rev?blocked+n:10*n-blocked,'players','Identify the whole unsupported group first. Count voluntary exits only among entrants.','Blocked and voluntary exits are disjoint.'),
     claim(i,'Which group is entirely excluded at entry?','Switch only.|Pointer only.|Neither.',k,'Each person has exactly one method. Any unsupported method prevents entry.','Judge the entry rule independently of later exits.'));
 });
})(typeof window==='undefined'?globalThis:window);
