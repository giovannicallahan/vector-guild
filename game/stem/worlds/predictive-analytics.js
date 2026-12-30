/* Predictive Analytics • Synthetic visitor counts and resource forecasts only. Each mission is a deterministic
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
   const id='forecastLab'+key+f.beat+(f.intro?'i':'w');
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
   const id='U12-P05-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Predictive Analytics',experiment,draw,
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

 const visits=[6,9,12,8,8,10,15,9,9,13,16,10,11,12,18,13];
 const at=d=>visits[d-1],meanAbs=(v,p)=>mean(v.map((x,j)=>Math.abs(x-p[j])));
 const ok=x=>x?'Yes':'No',hours=n=>times(n,'hour','hours');
 const units=n=>times(n,'unit','units');
 const flag=(x,y,c)=>line(x,y,x,y+38,c,4)+poly([[x,y],[x+32,y+8],[x,y+18]],c);
 function timeline(s,o,h,mark=0,pred=null,lookback=0){
   const X=d=>68+d*52,first=lookback?o-lookback+1:1;
   return panel(53,90,694,255)+line(95,284,709,284,Slate,3)+many(12,j=>{
     const d=j+1,x=X(d),selected=d===mark;
     const glyph=d<=o?rect(x-16,281-at(d)*6.2,32,at(d)*6.2,d<first?Slate:selected?Gold:Cyan,5):
       (pred!==null&&d===o+h?rect(x-16,281-pred*6.2,32,pred*6.2,Deep,7,Gold,4):tag(x,253,'?',Gray));
     return glyph+tag(x,323,d,d===o+h?Gold:d<=o?White:Gray)+(d===o+h?flag(x-11,111,Gold):'');
   })+line(X(o)+26,102,X(o)+26,333,White,3,'6 6')+scan(111,362,573,s);
 }
 function strips(s,rows,titleA='A',titleB='B'){
   const max=Math.max(1,...rows.flat());
   return rows.map((p,k)=>{const start=k?261:146,c=k?Gold:Cyan,w=490/p.length;
     return tag(119,start+14,k?titleB:titleA,c)+p.map((v,i)=>{const x=207+w/2+w*i;
       return rect(x-w*.38,start+25-68*v/max,w*.76,68*v/max,k?'#63442b':'#1e545a',7,c,2)+tag(x,start+7,v,White);}).join('');
   }).join('')+scan(170,343,533,s);
 }
 function event(s,x,y,n,total,k){
   return many(total,j=>{
     const u=x+j%10*50,v=y+Math.floor(j/10)*55;
     return j<n?(k?diamond(u,v,12,Gold):dot(u,v,12,Cyan)):dot(u,v,11,Deep,Slate,3);
   })+scan(x-15,349,486,s);
 }
 const solve=(q,v,u,w,h,d=2)=>number(q,decimal(v,d),u,w,h,d===3?.00051:.0051);

 const speech={
   11:'Tomorrow the observatory expects more visitors.|Today the planner must reserve space.|Slide the clock to the decision.|Which reports have arrived by then?',
   12:'A decision happens at one instant.|The demand belongs to another.|Move the flag along the calendar.|How far ahead must we predict?',
   13:'A reading carries two time stamps.|One marks when the observation happened.|Another marks when the report arrived.|Which time controls its availability?',
   14:'A forecast uses three possible clues.|Some clues travel through a delayed feed.|Check them against the planning deadline.|Which inputs could the planner actually see?',
   21:'Try the simplest possible forecast.|Repeat the latest observed visitor count.|Now move the prediction farther ahead.|When might that rule fall behind?',
   22:'The observatory repeats a program cycle.|Some sessions draw a larger crowd.|Find the matching session from last cycle.|Which count supplies the seasonal forecast?',
   23:'A rising trend crosses the calendar.|Measure the change between the endpoints.|Extend the average change one step.|How does that compare with persistence?',
   24:'Two simple forecasts enter a comparison.|Open the same dates for each.|Count the distance to each observation.|Which baseline makes the smaller errors?',
   31:'Begin with a short training window.|Mark a future date for scoring.|Advance the clock and fit again.|What information enters the next round?',
   32:'Visitor counts arrive from several halls.|The team wants a new location forecast.|Look for shared halls across the split.|What does this test actually measure?',
   33:'A feature seems to predict perfectly.|Trace the readings used to calculate it.|One arrives after the planning deadline.|How would an honest replay differ?',
   34:'A backtest reports surprisingly small errors.|Check where each training label came from.|Move the cutoff before the target.|Which predictions need a fresh evaluation?',
   41:'A crowd estimate misses the target.|Measure the size of each miss.|Keep both directions in the record.|What is the typical absolute error?',
   42:'A single large miss enters the log.|Squaring changes its share of the loss.|Now compare two different forecast patterns.|Which rule cares more about large misses?',
   43:'Empty seats and shortages carry different costs.|Move the forecast below the observation.|Then move it equally far above.|Which miss costs more this time?',
   44:'The hall pays for unused seats.|A shortage carries a different penalty.|Compare two candidate forecasts against both costs.|Which score matches the actual decision?',
   51:'A range accompanies the point forecast.|Some actual counts land beyond its edges.|Compare coverage with the width offered.|Would a wider range always help?',
   52:'A reserve room can open early.|Its cost is known before arrivals.|The benefit depends on uncertain demand.|When does opening justify its cost?',
   53:'Several halls request the same spare seats.|Some requests cannot all be filled.|Compare the value of each extra seat.|How should limited capacity be assigned?',
   54:'Possible crowd sizes carry different weights.|Each reservation level has a cost.|Check expected loss against the capacity limit.|Which feasible choice protects the plan?',
   61:'A familiar stream of inputs shifts.|The new visitors choose different sessions.|Compare that mix with earlier observations.|Can we tell whether forecasts worsened?',
   62:'A prediction enters the log today.|Its outcome arrives several days later.|Mark only the pairs ready for scoring.|Which dates still need their labels?',
   63:'An older forecast remains available for comparison.|A new method misses several counts.|Read the rule agreed before evaluation.|When should the older method return?',
   64:'The observer sees a shift in traffic.|Only some outcomes have been confirmed.|Compare both methods on those same dates.|Does the evidence meet the rollback rule?'
 };
 lessons(11,{
   title:'Freeze the planning clock',goal:'Identify the information set available when a visitor forecast is issued.',
   prediction:opts(1,'A plan is locked at noon. May the first forecast use counts first published at two that afternoon?','No.|Yes, the dates match.|Yes, if accuracy improves.', 'The forecast must be possible at noon. Publication occurred later.','Compare instants rather than dates.'),
   reason:opts(2,'Why save a snapshot of the original inputs?','A revised archive can contain later information.|A snapshot guarantees a perfect forecast.|Revisions are always available in advance.', 'A replay needs the versions available when the decision was made.','Which values were visible then?'),
   controls:[['Decision after day',['5','7','9']],['Report lag in days',['0','1','2']]],trials,film,
   observe(a,b){const o=5+2*a,c=o-b;
     return state(a,b,[['Decision day',o],['Latest available day',c],['Known visits',visits.slice(0,c).join(', ')],['Target day',o+1]],'Daily records start on day one. Every count arrives after the same reporting lag. The white line follows the last available count. The flag marks the day after the decision. All later observations stay hidden.','Hold the decision fixed and delay the feed. Which observed days disappear?',{o,c});},
   paint:({o,c},s)=>['Decision day '+o+'   •   issued after close','Known through day '+c+'   •   target '+(o+1),timeline(s,c,o+1-c)],
   guide:guide('The forecast is issued after day 12. Counts arrive two days late. Find the latest available day.',10,'day index','The day ten count arrives by the end of day twelve.','Subtract the lag.')
 },(i,rev)=>{const n=origin(i,rev,24,1),k=i%2;
   return specimen('The clock stops after day '+n+'. Every report takes three days to arrive. A proposed feature uses the count from day '+(n-(k?2:4))+'.',
     number(rev?'What is the latest visible day if the lag drops to one day?':'Find the latest visible day under the original lag.',n-(rev?1:3),'day index','Subtract the applicable publication lag from the decision day.','Count from the cutoff.'),
     claim(i,'Is the proposed feature ready under the original lag?','Yes.|No.|Only if tomorrow is dry.',k,'Add three days to the feature date and compare to the cutoff.','Use the original delay.'));
 });
 lessons(12,{
   title:'Where the flag lands',goal:'Distinguish the forecast horizon from window length and reporting lag.',
   prediction:opts(2,'A forecast issued after day six targets the count on day nine. What is its horizon in daily steps?','Three.|Four.|Nine.', 'Three daily steps separate the indices.','Subtract issue from target.'),
   reason:opts(0,'Why keep horizon fixed in a fair method comparison?','Different lead times define different tasks.|The horizon fixes the observed count.|More history always shortens the horizon.', 'A forecast for a more distant target has a different information gap.','Check how far ahead each prediction looks.'),
   controls:[['Issue day',['4','6','8']],['Days ahead',['1','2','4']]],trials,film,
   observe(a,b){const o=4+2*a,h=mark(b);
     return state(a,b,[['Daily history length',o],['Horizon',times(h,'day','days')],['Target day',o+h]],'Counts arrive immediately at each close. The horizon is the number of daily steps from issue to the target, even if the training window changes.','Shift the issue day while preserving the horizon. Then hold issue fixed and move the target.',{o,h});},
   paint:({o,h},s)=>['Issue '+o+'   •   horizon '+h,'Target day '+(o+h),timeline(s,o,h)],
   guide:guide('Issue is day 15 and horizon is four days. What is the target day?',19,'day index','Add four days to fifteen.','Count forward.')
 },(i,rev)=>{const n=origin(i,rev,8,1);
   return specimen('A long-range forecast issued after index 20 targets index '+(20+n)+'. A revision is issued four steps later for that same target.',
    number(rev?'How many steps remain at revision?':'Find the original horizon.',n-(rev?4:0),'steps','Subtract the relevant issue index from the target.','The revised issue is index 24.'),
    claim(i,'Can an accuracy comparison ignore the change in lead time?','No, the tasks differ.|Yes, the target alone defines the task.|Yes, all revisions use identical information.',0,'The revision can access newer information.','Which issue time had less history?'));
 });
 lessons(13,{
   title:'Two timestamps',goal:'Use availability time, including publication delays, to screen candidate features.',
   prediction:opts(0,'A reading is observed at 09:00 but arrives at 12:00. Can a plan locked at 11:00 use it?','No.|Yes, the reading predates the plan.|Yes, if the archive later contains it.', 'Observation and publication times are different.','Was it accessible when needed?'),
   reason:opts(2,'Could a known future event schedule be usable?','Yes, if that version was published before issue.|No future date is ever usable.|Only if actual attendance is known.', 'A preannounced schedule can be available while actual future attendance is hidden.','Separate the event date from the information date.'),
   controls:[['Observation hour',['8','10','12']],['Publication delay in hours',['0','2','4']]],trials,film,
   observe(a,b){const t=8+2*a,p=t+2*b;
     return state(a,b,[['Publication hour',p],['Decision hour',12],['Usable',ok(p<=12)],['Hours of margin',signed(12-p)]],'The cutoff includes any report received by exactly noon. All times share one clock. A negative margin indicates a report that arrives too late.','Find two ways to arrive at noon and one later arrival.',{t,p});},
   paint:({t,p},s)=>['Observed at '+t+'   •   decision at noon',p<=12?'Available at issue':'Arrives too late',summary(s,[['Observed',t],['Published',p],['Cutoff',12]])],
   guide:guide('A reading is observed at hour 7 and reaches the planner at hour 11. How long was the delay?',4,'hours','Subtract seven from eleven.','Use arrival minus observation.')
 },(i,rev)=>{const n=origin(i,rev,12,1),k=i%2;
   return specimen('A report refers to minute '+n+'. It arrives six minutes later. A locked plan is due at minute '+(n+(k?4:8))+'.',
    number(rev?'If the publication delay doubled, at which minute would the report arrive?':'At which minute does it arrive?',n+(rev?12:6),'minute index','Add the publication delay to the observation time.','The deadline does not change arrival.'),
    claim(i,'Can the original report enter the plan?','Yes.|No.|Availability never depends on time.',k,'Compare actual availability to the deadline.','Use the original delay.'));
 });
 lessons(14,{
   title:'Audit the planning file',goal:'Screen several inputs against a shared forecast deadline and horizon.',
   prediction:opts(1,'A playbill was published last week. The final ticket count arrives after tomorrow’s event. Which can inform today’s visitor forecast?', 'The published playbill.|The final count.|Both.', 'Only the earlier publication was available then.','Check availability for each field.'),
   reason:opts(1,'Why exclude the realized visitor total from its own earlier forecast?','It supplies the answer from the future.|It has the wrong unit.|Every number must be excluded.', 'The target was unknown at issue. Using it is leakage.','Could a live forecast retrieve it?'),
   controls:[['Issue hour',['10','12','14']],['Reading lag in hours',['1','3','5']]],trials,film,
   observe(a,b){const o=10+2*a,t=9+2*b+1;
     return state(a,b,[['Target hour',18],['Lead',hours(18-o)],['Schedule at 08:00','Use'],['Reading published at '+t,t<=o?'Use':'Hide'],['Final total at 18:00','Hide']],'A schedule arrives at hour eight. The recorded observation is from hour nine, with the selected delay. The final total arrives at hour eighteen. Inputs must be available no later than issue.','Move issue earlier until the reading becomes unavailable. What happens to the lead?',{o,t});},
   paint:({o,t},s)=>['Issue at '+o+'   •   target hour 18','Publication hours   •   '+(t<=o?'two ready':'one ready'),summary(s,[['Schedule',8],['Reading',t],['Outcome',18]])],
   guide:opts(2,'At a noon cutoff, which record is eligible?','The schedule published at noon.|A revision released at 13:00.|The final result at closing.', 'The cutoff is inclusive here.','Look for the first available version.')
 },(i,rev)=>{const n=origin(i,rev,24,1),k=i%3,T=n+12;
   return specimen('Issue at minute '+n+' forecasts attendance at minute '+T+'. The schedule arrives at minute '+(n+(k===0?1:-2))+'. A sensor reading at minute '+(n-4)+' arrives after '+(k===1?6:3)+' minutes. Final attendance is unknown before the target.',
    number(rev?'If sensor delay doubles, at what minute will the reading arrive?':'At what minute does the sensor reading become available?',rev?n+(k===1?8:2):n+(k===1?2:-1),'minute index','Add the applicable delay to the sensor reading minute. Double the delay only for the modified case.','Distinguish issue and arrival.'),
    claim(i,'Which inputs qualify at the original issue?','Sensor only.|Schedule only.|Schedule and sensor.',k,'Classify each by its arrival minute. The final attendance is always excluded.','The target cannot be used as an input.'));
 });
 lessons(21,{
   title:'Repeat the latest count',goal:'Construct a persistence benchmark using the latest observed value.',
   prediction:opts(2,'Confirmed counts are 7, 11 and 9. What does persistence forecast next?','9.|11.|The average of all three.', 'Persistence carries forward the latest available observation.','Follow the rightmost known value.'),
   reason:opts(0,'Why keep this simple benchmark?','A complex method should show what it improves.|It is guaranteed to win.|Persistence requires the target value.', 'It is cheap to compute and available at issue. Alternatives can be evaluated on the same cases.','Think about a reference forecast.'),
   controls:[['Issue day',['5','7','9']],['Horizon in days',['1','2','3']]],trials,film,
   observe(a,b){const o=5+2*a,h=b+1;
     return state(a,b,[['Known history',visits.slice(0,o).join(', ')],['Target day',o+h],['Forecast',at(o)+' visitors']],'Daily counts arrive immediately. Repeat the last observed count for every future step. The gold outline shows a forecast and never reveals the future observation.','Move the target while keeping issue fixed. Does persistence respond?',{o,h,v:at(o)});},
   paint:({o,h,v},s)=>['Issue day '+o+'   •   horizon '+h,'Persistence   '+v+' visitors',timeline(s,o,h,o,v)],
   guide:guide('Counts are 5, 8 and 13. Predict three steps ahead with persistence.',13,'visitors','Use the last value at every horizon.','Do not extend the trend.')
 },(i,rev)=>{const n=origin(i,rev,20,1),k=i%2;
   return specimen('The latest confirmed attendance is '+3*n+'. A report of '+4*n+' is still pending. After issue, the verified target is '+(k?1:5)*n+'.',
     number(rev?'What is the squared error of the original persistence forecast?':'What is its absolute error?',rev?4*n*n:2*n,rev?'visitors²':'visitors','Persistence carries the last confirmed value. Compare that forecast to the later outcome.','Ignore the pending report.'),
     claim(i,'Which direction was the persistence error?','Forecast too low.|Forecast too high.|Exact.',k,'Compare the confirmed last count with the actual target.','Do not substitute the pending report.'));
 });
 lessons(22,{
   title:'Find the matching session',goal:'Forecast each target using the latest observed matching seasonal position.',
   prediction:opts(0,'An event schedule repeats every four days. Which observed day matches day nine most recently when issued after day eight?','Day five.|Day eight.|Day six.', 'A matching phase is four daily steps earlier.','Subtract the cycle length.'),
   reason:opts(2,'Why stop stepping backward once a matching observed session is found?','The rule uses the most recent observed match.|The oldest observation is required.|A future observation is always available.', 'The seasonal naive forecast repeats the last observed cycle.','Check the issue cutoff.'),
   controls:[['Issue day',['5','6','8']],['Days ahead',['1','2','4']]],trials,film,
   observe(a,b){const o=[5,6,8][a],h=mark(b),j=o+h-4;
     return state(a,b,[['Target day',o+h],['Matching observed day',j],['Known history',visits.slice(0,o).join(', ')],['Seasonal forecast',at(j)]],'The schedule repeats every four days. Step back from the target by whole cycles until the matching day is observed. The highlighted old count is copied into a forecast outline.','Compare the source for a one-day and a full-cycle forecast at the same issue.',{o,h,j,v:at(j)});},
   paint:({o,h,j,v},s)=>['Target '+(o+h)+'   •   match '+j,'Seasonal forecast   '+v,timeline(s,o,h,j,v)],
   guide:guide('Issue after day ten, cycle length four. Which day supplies a forecast for day sixteen?',8,'day index','Day twelve is still in the future. Step back one more cycle.','The source must be observed.')
 },(i,rev)=>{const n=origin(i,rev,22,3),k=i%2;
   return specimen('Every five days the program repeats. Issue follows day '+n+'. Forecast for day '+(n+(k?7:3))+'. The latest matching count is 40 and the last observed daily count is 35.',
     number(rev?'If the issue shifts back five days for the same target, which observed day now supplies the seasonal forecast?':'Which day supplies the original seasonal forecast?',n-(k?3:2)-(rev?5:0),'day index','Step back from the target by complete cycles until the source is available. Moving the cutoff back a whole cycle moves its source back one cycle.','A matching future session is unavailable.'),
     claim(i,'How does the original seasonal forecast compare with persistence?','Higher.|Lower.|Equal.',0,'Seasonal uses forty. Persistence uses thirty-five.','Use only the original issue.'));
 });
 lessons(23,{
   title:'Continue a measured drift',goal:'Extrapolate the average change per step and state its assumption.',
   prediction:opts(1,'Counts move from 10 on day one to 16 on day four. What is the endpoint drift per day?','2.|1.5.|6.', 'There are three intervals between four daily positions.','Count steps rather than observations.'),
   reason:opts(0,'What assumption drives a drift extrapolation?','The average change remains a useful guide.|Every future change is known exactly.|A new program cannot matter.', 'The rule extends an estimated trend that may fail after a change in conditions.','What comes from past endpoints alone?'),
   controls:[['Issue day',['5','6','7']],['Horizon in days',['1','2','3']]],trials,film,
   observe(a,b){const o=5+a,h=1+b,d=(at(o)-at(1))/(o-1),p=at(o)+h*d;
     return state(a,b,[['First and last',[at(1),at(o)].join(', ')],['Daily drift',decimal(d,2)],['Persistence',at(o)],['Trend forecast',decimal(p,2)]],'Compute the endpoint change divided by the number of elapsed daily steps. Multiply by horizon and add to the last observation. Fractional predictions represent an estimated mean.','Keep issue fixed and move the target. Compare the drift forecast with the flat baseline.',{o,h,p});},
   paint:({o,h,p},s)=>['Issue '+o+'   •   horizon '+h,'Drift forecast   '+decimal(p,2),timeline(s,o,h,o,p)],
   guide:guide('A count rises from 20 at index 1 to 26 at index 4. Predict two steps ahead by drift.',30,'visitors','Two per step for two more steps adds four.','The starting point for extrapolation is 26.')
 },(i,rev)=>{const n=origin(i,rev,9,1),k=i%2;
   return specimen('There are six equally spaced observed days. The first has '+(k?10:5)*n+' visitors and the last '+(k?5:10)*n+'.',
     number(rev?'Find the three-step drift forecast.':'Find the magnitude of the daily drift.',rev?(k?2:13)*n:n,rev?'visitors':'visitors per day','Divide the endpoint change by five intervals. Extend that signed daily change from the last observation if forecasting.','Keep the direction when projecting.'),
     claim(i,'How does drift compare with persistence one step ahead?','Higher.|Lower.|Equal.',k,'Persistence stays at the latest count while drift follows the signed endpoint change.','Did the endpoint rise or fall?'));
 });
 const baselineLog=[[7,10,12],[8,9,15],[10,13,11]];
 lessons(24,{
   title:'Benchmarks on matching dates',goal:'Compare one-step baselines only after each observation is available.',
   prediction:opts(2,'How should two baselines be compared when one lacks forecasts for several dates?','Use the shared dates and disclose missing coverage.|Use only each method’s best dates.|Fill missing forecasts with actuals.', 'Date mix can change difficulty. Compare paired errors and disclose which dates were unavailable.','Which dates have two valid predictions?'),
   reason:opts(1,'Can a win on three dates establish the best method for every season?','No, evidence is limited.|Yes, any paired test proves that.|Only if errors are positive.', 'The observed comparison covers just those dates and conditions.','Consider the scope of the sample.'),
   controls:[['Verified set',['Early','Middle','Later']],['Displayed baseline',['Persistence','Seasonal']]],trials,film,
   observe(a,b){const y=baselineLog[a],p=b?[6,9,12]:[8,y[0],y[1]],e=meanAbs(y,p);
     return state(a,b,[['Verified counts',y.join(', ')],['Predictions',p.join(', ')],['Absolute errors',y.map((v,j)=>Math.abs(p[j]-v)).join(', ')],['Mean absolute error',n3(e)]],'Each independent replay begins after a cycle of 6, 9, 12, 8. Compare three successive one-day forecasts. Persistence updates after each new observation. Seasonal repeats the matching count from four days earlier.','Compare both rules on each verified set and check whether their ranking changes.',{y,p,e});},
   paint:({b,y,p,e},s)=>[(b?'Seasonal':'Persistence')+'   •   same three dates','Mean absolute error   '+n3(e),strips(s,[y,p],'Truth','Model')],
   guide:guide('Absolute errors on the same three days are 1, 2 and 6. Find their mean.',3,'visitors','Nine divided by three gives three.','Weight each date once.')
 },(i,rev)=>{const n=origin(i,rev,12,1),k=i%2;
   return specimen('On two verified days, persistence has absolute errors '+3*n+' and '+(k?11:7)*n+'. Seasonal has '+4*n+' and '+8*n+'. No dates are missing.',
     number(rev?'What is the absolute difference between the two mean errors?':'Find the mean absolute error of persistence.',rev?n:(k?7:5)*n,'visitors','Average each pair of absolute errors. Compare those means for the gap.','Use both forecasts on the same two dates.'),
     claim(i,'Which baseline has smaller mean absolute error here?','Persistence.|Seasonal.|They tie.',k,'Smaller paired loss wins on the stated window.','Do not generalize beyond the sample.'));
 });
 lessons(31,{
   title:'Slide the origin',goal:'Build a rolling-origin evaluation with a past-only training window.',
   prediction:opts(0,'The training window ends at day seven. What observation can first be used to score a two-day-ahead forecast from there?','Day nine.|Day seven.|Day eight.', 'The target lies two steps beyond the issue. Intervening outcomes are unavailable at issue.','Add the horizon to the cutoff.'),
   reason:opts(0,'Why advance the origin for another replay?','It tests the same horizon at another decision time.|It makes every error independent.|It reveals future values to earlier forecasts.', 'A sequence of origins tests different dates. Overlapping windows can produce dependent errors.','Hold lead time fixed.'),
   controls:[['Origin after day',['5','7','9']],['Training days',['2','3','5']]],trials,film,
   observe(a,b){const o=5+2*a,w=[2,3,5][b],history=visits.slice(o-w,o),p=mean(history);
     return state(a,b,[['Window',(o-w+1)+' through '+o],['Training counts',history.join(', ')],['Target day',o+2],['Window mean forecast',decimal(p,2)]],'Use only the latest selected days through issue and predict two days ahead by their mean. Gray bars are older history. All counts beyond issue are masked. A forecast outline at the target uses training counts only.','Move the origin by two steps. Check which former target can now enter the training set.',{o,w,p});},
   paint:({o,w,p},s)=>['Origin '+o+'   •   '+w+' training days','Target '+(o+2)+'   •   forecast '+decimal(p,2),timeline(s,o,2,0,p,w)],
   guide:guide('A four-day window ends on day nine. Which day is its first training observation?',6,'day index','Days six through nine give four rows.','Include the last day.')
 },(i,rev)=>{const n=origin(i,rev,21,1);
   return specimen('A window of seven daily observations ends at day '+n+'. Each forecast looks three days ahead. The next origin advances by two days.',
     number(rev?'What is the first training day of the next window?':'What is the current target day?',rev?n-4:n+3,'day index','Add three for the current target. At the new origin subtract six to find the first of seven observations.','Count the origin day itself.'),
     claim(i,'Is the first target available at the next origin with immediate daily reports?','No, it is still ahead.|Yes, every old target is visible.|Yes, because the windows overlap.',0,'The forecast horizon exceeds the origin advance.','Compare the two dates.'));
 });
 const halls=['East','West','North'];
 lessons(32,{
   title:'An unseen hall',goal:'Distinguish forecasting familiar groups from transfer to an unseen location.',
   prediction:opts(1,'The goal is transfer to a new hall. Can records from that hall be used to fit the tested model?','No.|Yes, any random split suffices.|Yes, if its dates are earlier.', 'For a fully unseen hall, its records must be excluded from fitting. Earlier dates address a separate time rule.','Which group must stay unseen?'),
   reason:opts(2,'Does a group split alone ensure a future-facing test?','No, training dates could still be later.|Yes, it always respects time.|Yes, if many groups exist.', 'Deployment may require both earlier dates and distinct groups.','Check both constraints.'),
   controls:[['Test hall',halls],['Hall excluded from training',halls]],trials,film,
   observe(a,b){const train=halls.filter((_,j)=>j!==b);
     return state(a,b,[['Training halls',train.join(', ')],['Test hall',halls[a]],['Unseen group test',ok(a===b)]],'Training dates are earlier than the test period. Each hall contributes four records. Remove the target hall entirely from fitting when evaluating transfer to a new hall.','Create overlap, then remove it. Keep the test hall fixed.',{train});},
   paint:({a,b,train},s)=>['Test hall   •   '+halls[a],a===b?'Held out across dates':'Training contains the test hall',
     summary(s,halls.map((l,j)=>[l,j===b?'Out':'Train']))],
   guide:opts(1,'The test hall is West and both East and West contributed training rows. Does this test transfer to an unseen location?','No.|Yes.|Only on rainy days.', 'West already contributed training data.','Inspect group membership.')
 },(i,rev)=>{const n=origin(i,rev,10,1),k=i%2;
   return specimen('A study contains '+5*n+' rows. The target hall supplies '+2*n+' rows. A proposed test holds out '+(k?1:2)*n+' of its rows and trains on every other row. The goal is an unseen hall.',
     number(rev?'How many training rows remain after holding out the whole target hall?':'How many training rows does the proposed split use?',rev?3*n:(k?4:3)*n,'rows','Subtract the proposed held-out count or the full target hall count, as requested.','Exclude all target rows for the corrected split.'),
     claim(i,'Does the proposed split keep the hall unseen?','Yes.|No.|Membership is unknown.',k,'If any of its records remain in training, the hall is familiar.','Compare held-out count with the hall total.'));
 });
 lessons(33,{
   title:'The centered window trap',goal:'Detect a feature constructed using observations after a historical cutoff.',
   prediction:opts(0,'A centered three-day mean for today includes tomorrow’s actual count. Can it be used after today’s close to predict tomorrow?','No.|Yes, the name says today.|Yes, smoothing removes leakage.', 'The calculation contains the unknown outcome. A time label alone cannot establish availability.','Inspect the final date in the calculation.'),
   reason:opts(1,'Why estimate preprocessing quantities inside each training window?','Future records would otherwise affect the inputs.|All transformations are invalid.|The test dates must enter fitting.', 'A future average or scale can reveal later distribution changes.','Which dates informed the transformation?'),
   controls:[['Decision day',['5','7','9']],['Three-day window',['Trailing','Centered','Forward']]],trials,film,
   observe(a,b){const o=5+2*a,end=o+b,start=end-2;
     return state(a,b,[['Window',start+' through '+end],['Later inputs',b],['Usable at cutoff',ok(!b)],['Accessible trailing mean',decimal(mean(visits.slice(o-3,o)),2)]],'Daily counts arrive at close. A three-day trailing mean ends at issue. Any group that reaches beyond issue is hidden and cannot be a live feature. The displayed alternative uses only the last three confirmed counts.','Try every window at one origin. Compare the latest required date with the white line.',{start,o,end});},
   paint:({o,start,end,b},s)=>['Feature days '+start+' to '+end,b?'Future observations required':'Past-only feature',timeline(s,o,1,0,null,3)+line(68+52*start,290,68+52*end,290,Violet,6)],
   guide:guide('A five-day centered window covers days 6 to 10. Issue is after day eight. How many inputs are still future?',2,'days','Days nine and ten are later.','Count strictly later dates.')
 },(i,rev)=>{const n=origin(i,rev,17,1),k=i%2;
   return specimen('Decision follows day '+n+'. A rolling feature uses seven daily counts through day '+(n+(k?1:-1))+'. Each appears at day end.',
    number(rev?'What is the earliest day of the latest legal seven-day window?':'What is the first day used in the proposed feature?',n-(rev?6:(k?5:7)),'day index','A seven-day window starts six steps before its end. The latest legal endpoint is issue itself.','Include the end day.'),
    claim(i,'Can the proposed feature be reconstructed at issue?','Yes.|No.|Only if the target is large.',k,'Check the last input timestamp.','The latest observation determines readiness.'));
 });
 lessons(34,{
   title:'Rebuild a backtest',goal:'Use label availability to set an honest training cutoff for a historical forecast.',
   prediction:opts(2,'A label is the visitor count three days after its feature day. At a day ten cutoff, what is the latest usable feature day with immediate labels?', 'Day seven.|Day ten.|Day thirteen.', 'The label for feature day seven arrives on day ten.','Trace the outcome time first.'),
   reason:opts(0,'Why rerun forecasts after finding future labels in training?','The old score used information unavailable at issue.|The score must be exactly zero.|A note alone repairs the fitted predictions.', 'Deleting a contaminated score from a summary cannot reconstruct the forecasts that would have been issued.','What model was available then?'),
   controls:[['Backtest origin',['6','7','8']],['Label horizon',['1','2','3']]],trials,film,
   observe(a,b){const o=6+a,h=1+b,last=o-h;
     return state(a,b,[['Training features','1 through '+last],['Last known label day',o],['Rows held back',h],['Future test target',o+h]],'One feature row exists each day. Its label is the count h days later, available immediately on that later day. Require feature day plus h no later than issue. The highlighted past day is the last feature with a known label.','Keep issue fixed and increase the horizon. How many recent feature rows now lack labels?',{o,h,last});},
   paint:({o,h,last},s)=>['Origin '+o+'   •   forecast lead '+h,'Last labeled feature day '+last,timeline(s,o,h,last)],
   guide:guide('At origin 12, labels arrive two days after features. Find the last labeled feature day.',10,'day index','Subtract the lead of two.','A label must have arrived by day twelve.')
 },(i,rev)=>{const n=origin(i,rev,22,1),k=i%3;
   return specimen('At origin '+n+', each feature predicts a count 3 days later, released 2 days after that. The proposed training set uses every feature through day '+(n-6+k)+'.',
     number(rev?'If publication lag falls to one day, find the latest labeled feature index.':'What is the latest labeled feature index under the original lag?',n-(rev?4:5),'day index','Subtract forecast lead and release delay from the origin.','The label time and release time both matter.'),
     claim(i,'How does the proposed cutoff compare with the original legal limit?','Earlier than needed.|Exactly at the limit.|Leaks a future label.',k,'Compute the last label publication day and compare with the origin.','Training may stop early without leaking.'));
 });
 lessons(41,{
   title:'How far off?',goal:'Distinguish mean absolute error from signed bias.',
   prediction:opts(1,'A forecast misses by two below on one day and two above on another. What is the mean absolute error?','2.|0.|4.', 'Both misses have size two. Direction disappears before averaging.','Take each magnitude first.'),
   reason:opts(0,'Can a signed average of zero hide large misses?','Yes, opposite errors can cancel.|No, every forecast was exact.|Only when there is one day.', 'Equal and opposite signed errors sum to zero. The magnitudes remain large.','Compare average size with average direction.'),
   controls:[['First error size',['1','3','5']],['Second error size',['1','3','5']]],trials,film,
   observe(a,b){const x=1+2*a,y=1+2*b;
     return state(a,b,[['Forecasts','10, 10'],['Outcomes',(10-x)+', '+(10+y)],['Mean signed error',(y-x)/2],['Mean absolute error',(x+y)/2]],'Error is actual minus forecast. One forecast is high, one low. MAE averages error sizes in the original unit. A signed mean instead diagnoses directional imbalance.','Find zero signed error with nonzero MAE. How large can that hidden miss be?',{x,y});},
   paint:({x,y},s)=>['Forecast ten on both days','Signed '+signed((y-x)/2)+'   •   MAE '+(x+y)/2,summary(s,[['First',-x],['Second','+'+y],['MAE',(x+y)/2]])],
   guide:guide('Errors are −2, 1 and 6. What is MAE?',3,'visitors','Magnitudes sum to nine over three dates.','Ignore direction when computing size.')
 },(i,rev)=>{const n=origin(i,rev,6,1),k=i%2;
   return specimen('One forecast is high by '+(k?3:1)*n+' seats and another low by '+(k?1:3)*n+'. Use actual minus forecast.',
    number(rev?'What is the MAE after adding six exact forecasts?':'Find the original MAE.',rev?n/2:2*n,'seats','Average absolute misses. Exact forecasts add zero to the total but increase the denominator.','Keep zero errors in the average.'),
    claim(i,'Which direction describes the original signed mean?','Positive.|Negative.|Zero.',k,'A low forecast has positive actual-minus-forecast error.','Compare the two magnitudes.'));
 });
 lessons(42,{
   title:'One expensive miss',goal:'Compare sensitivity of MAE and root mean squared error to a single outlying miss.',
   prediction:opts(0,'Which score penalizes doubling one miss by quadrupling that miss’s contribution before averaging?','Mean squared error.|Mean absolute error.|A count of forecasts.', 'The square of twice a value is four times the original square.','Look at the transformation before averaging.'),
   reason:opts(2,'Why take the square root after averaging squared errors?','It returns the score to the original unit.|It removes sensitivity to large misses.|It recovers the mean signed error.', 'RMSE is in visitor units while MSE is in squared visitor units.','Track the units.'),
   controls:[['One large miss',['4','6','8']],['Steady miss on every day',['2','3','4']]],trials,film,
   observe(a,b){const x=4+2*a,v=2+b;
     return state(a,b,[['A errors','0, 0, 0, '+x],['B errors','Four misses of '+v],['MAE of A and B',x/4+', '+v],['RMSE of A and B',x/2+', '+v]],'System A makes one miss in four. B misses equally on every date. Divide the sum of squares by four, then take its square root for RMSE.','Find a case where A wins by MAE but loses by RMSE.',{x,v});},
   paint:({x,v},s)=>['A has one miss   •   B has four','RMSE   '+x/2+' versus '+v,strips(s,[[0,0,0,x],[v,v,v,v]])],
   guide:guide('Absolute misses are 0, 0, 0 and 10. Find RMSE.',5,'visitors','The average square is twenty-five.','Take the final square root.')
 },(i,rev)=>{const n=origin(i,rev,5,1);
   return specimen('Over four dates, A has one miss of '+8*n+' and three exact forecasts. B misses by '+3*n+' on each date.',
    number(rev?'Find the MSE for A.':'Find the RMSE for A.',rev?16*n*n:4*n,rev?'visitors²':'visitors','Only one squared error contributes for A. Divide by four before taking a square root for RMSE.','Use all four dates.'),
    claim(i,'Which ranking follows?','A wins MAE and B wins RMSE.|A wins both.|B wins both.',0,'The single large error has a larger effect on RMSE than on MAE.','Compare both scores against the steady miss.'));
 });
 function pinball(t,y,q){return y>q?t*(y-q):(1-t)*(q-y);}
 lessons(43,{
   title:'Short of seats',goal:'Apply asymmetric quantile loss with an explicit scaling convention.',
   prediction:opts(1,'At quantile 0.8, which equal-sized error costs more under pinball loss?','A forecast below actual demand.|A forecast above demand.|Both cost the same.', 'The underforecast has weight 0.8 and the overforecast has weight 0.2.','Use actual minus forecast.'),
   reason:opts(2,'What happens at quantile 0.5?','Both directions receive equal weight.|Only shortages count.|Only unused seats count.', 'Under this convention, median loss is half absolute error.','Both weights become one half.'),
   controls:[['Quantile',['0.2','0.5','0.8']],['Seats forecast',['6','10','14']]],trials:[[2,0,'Short'],[2,2,'Extra'],[0,2,'Change loss']],film,
   observe(a,b){const t=[.2,.5,.8][a],q=6+4*b,loss=decimal(pinball(t,10,q));
     return state(a,b,[['Actual',10],['Actual minus forecast',signed(10-q)],['Shortage weight',t],['Surplus weight',decimal(1-t)],['Pinball loss',loss]],'For outcome y and forecast q, use τ(y−q) when q is low and (1−τ)(q−y) when q is high. This version omits any factor of two.','Reverse equal-sized misses at the same quantile. Then compare the result at the median.',{q,t,loss});},
   paint:({q,t,loss},s)=>['Quantile '+t+'   •   forecast '+q,'Loss '+loss,summary(s,[['Forecast',q],['Actual',10],['Error',signed(10-q)]])],
   guide:guide('Demand is 12 and forecast is 8. At quantile 0.75, find the pinball loss without doubling.',3,'loss units','Multiply the shortage of four by 0.75.','A low forecast uses the quantile weight.')
 },(i,rev)=>{const n=origin(i,rev,5,1),k=i%2;
   return specimen('Demand is '+8*n+'. Forecast is '+(k?12:4)*n+'. Use quantile 0.75 and the undoubled pinball loss. A second forecast is equally far on the opposite side.',
     number(rev?'What is the difference between the losses, as a magnitude?':'What is the loss for the first forecast?',rev?2*n:(k?1:3)*n,'loss units','Weight shortage by 0.75 and excess by 0.25. Apply each to the absolute miss before comparing.','Which side is the first forecast on?'),
     claim(i,'Which forecast has lower loss?','Second.|First.|They tie.',k,'An overforecast is cheaper here for equal miss sizes.','Identify the forecast above demand.'));
 });
 const seatCost=(q,y,short,extra=1)=>short*Math.max(0,y-q)+extra*Math.max(0,q-y);
 lessons(44,{
   title:'The price of an empty chair',goal:'Choose a score aligned with asymmetric shortage and surplus penalties.',
   prediction:opts(0,'A shortage costs four credits per seat and an empty chair costs one. Which score reflects the decision?','Four times shortages plus unused seats.|Count all misses equally.|Use only squared errors.', 'The cost rule specifies a linear but asymmetric penalty.','Attach each price to the right outcome.'),
   reason:opts(2,'Why could a lower absolute error be costlier?','It may fall on the expensive side.|Absolute errors include prices.|Smaller errors always cost less.', 'Costs depend on both size and direction.','Compare shortage against surplus.'),
   controls:[['Shortage price',['1','2','4']],['Unused seat price',['1','2','3']]],trials,film,
   observe(a,b){const c=mark(a),d=1+b,A=seatCost(8,10,c,d),B=seatCost(14,10,c,d);
     return state(a,b,[['Demand',10],['A reserves 8',A+' credits'],['B reserves 14',B+' credits'],['Lower cost',A===B?'Tie':A<B?'A':'B']],'Compare two reservations on the same demand. Shortage cost applies to unmet requests. Surplus cost applies to unused seats. Matching the realized winner once does not prove future performance.','Find a price pair where the larger absolute miss costs less and another where they tie.',{A,B,c,d});},
   paint:({A,B,c,d},s)=>['Shortage '+c+'   •   surplus '+d,'One observed day   •   credits',summary(s,[['A cost',A],['B cost',B],['Cheaper',A===B?'Tie':A<B?'A':'B']])],
   guide:guide('Five visitors lack seats at three credits per shortage. Find the cost.',15,'credits','Each unmet request adds three credits.','Use shortage count only.')
 },(i,rev)=>{const n=origin(i,rev,9,1),k=i%3;
   return specimen('A shortage costs '+[2,3,5][k]+' credits per seat and surplus costs 2. On a shared test, A has '+4*n+' shortages and no surplus. B has '+6*n+' unused seats and no shortage.',
     number(rev?'What is the combined cost of both logs?':'Find the cost of A.',n*([8,12,20][k]+(rev?12:0)),'credits','Multiply shortage count by shortage price for A. Multiply unused count by surplus price for B. Sum only if requested.','Keep the prices distinct.'),
     claim(i,'Which system costs less?','A.|They tie.|B.',k,'Compare totals using the given prices on matched dates.','The smaller miss need not be cheaper.'));
 });
 lessons(51,{
   title:'Inside the forecast range',goal:'Compare the empirical coverage and width of candidate prediction intervals.',
   prediction:opts(1,'Eight outcomes lie inside ten corresponding forecast intervals. What coverage was observed?','80%.|8%.|100%.', 'Count covered outcomes and divide by all evaluated intervals.','The denominator is ten.'),
   reason:opts(2,'Why also report interval width?','Very wide intervals can cover many outcomes yet lack precision.|Coverage uniquely determines width.|A narrower interval always wins.', 'The useful comparison considers both calibration and sharpness.','Could an interval covering every possible count still be unhelpful?'),
   controls:[['Half-width',['1','2','4']],['Center',['9','10','11']]],trials,film,
   observe(a,b){const p=9+b,w=mark(a),lo=p-w,hi=p+w,v=[6,8,9,10,10,11,11,12,12,14],n=v.filter(x=>x>=lo&&x<=hi).length;
     return state(a,b,[['Range',lo+' through '+hi],['Width',2*w],['Counts',v.join(', ')],['Observed coverage',n*10+'%']],'Each of ten dates shares the chosen interval. Both endpoints count as covered. Width is upper minus lower. Small-sample coverage cannot guarantee a future result.','Widen the interval and then shift its center. What happens to empirical coverage?',{lo,hi,v,n});},
   paint:({lo,hi,v,n},s)=>['Interval '+lo+' to '+hi,'Empirical coverage '+n*10+'%',rect(110+(lo-5)*58,107,(hi-lo)*58,199,'#23455b',11,Cyan,4)+
     v.map((x,j)=>diamond(110+(x-5)*58,154+(j%3)*53,12,x<lo||x>hi?Rose:Gold)).join('')+scan(105,346,588,s)],
   guide:guide('The interval is 6 through 14. What is the width?',8,'visitors','Subtract lower from upper.','Width differs from counting all allowed integers.')
 },(i,rev)=>{const n=origin(i,rev,40,1);
   return specimen('Of 500 prediction intervals labeled 90%, '+n+' missed the outcome. A wider alternative misses 20 on the same dates.',
    number(rev?'How many percentage points of coverage does widening add?':'Find original empirical coverage.',rev?(n-20)/5:100-n/5,rev?'percentage points':'%','Compute the original fraction covered. For the change use the reduction in misses divided by all 500 dates.','The label is a target.'),
    claim(i,'Does the wider interval automatically give a better decision?','No, compare width and decision costs too.|Yes, width has no cost.|Yes, extra coverage proves calibration.',0,'Wider forecasts can be less informative.','Separate coverage from precision.'));
 });
 lessons(52,{
   title:'Open the reserve room?',goal:'Compare a certain opening cost with an expected avoided loss.',
   prediction:opts(1,'Opening costs 6 credits and avoids 20 credits of loss if crowded. Chance of crowding is 50%. What is expected avoided loss?','10 credits.|20 credits.|6 credits.', 'Only half the modeled cases gain twenty.','Multiply the benefit by its probability.'),
   reason:opts(0,'Why might equal expected costs allow two choices in this model?','The stated objective ranks neither above the other.|One action has no uncertainty.|All outcomes are identical.', 'An expectation alone does not specify a tie breaker or attitude to risk.','The decision criterion is expected cost only.'),
   controls:[['Crowding probability',['25%','50%','75%']],['Opening cost',['5','10','15']]],trials,film,
   observe(a,b){const p=(a+1)/4,c=5*(b+1),loss=20*p;
     return state(a,b,[['Open now',c+' credits'],['Expected if closed',loss+' credits'],['Break-even chance',5*c+'%'],['Lower mean cost',c===loss?'Tie':c<loss?'Open':'Closed']],'Opening eliminates a loss of 20 credits that otherwise occurs only if crowded. Compare the sure cost to the probability times 20. Ignore all other effects in this synthetic choice.','Find the probability that makes the two expected costs equal at each opening price.',{p,c,loss});},
   paint:({p,c,loss},s)=>['Crowding chance '+p*100+'%','Expected costs in credits',summary(s,[['Open',c],['Closed',loss],['Gap',Math.abs(c-loss)]])],
   guide:guide('Opening costs 4 credits and prevents a loss of 20 in a crowded session. What crowding percentage makes the choices tie?',20,'%','Solve 20 times probability equals four.','Convert the fraction to percent.')
 },(i,rev)=>{const n=origin(i,rev,9,1),k=i%3;
   return specimen('Crowding occurs with probability 25%. A closed room loses '+12*n+' credits only if crowded. Opening prevents that loss for a fixed '+(2+k)*n+' credits.',
     number(rev?'At a revised chance of 50%, find expected closed-room loss.':'Find original expected closed-room loss.',n*(rev?6:3),'credits','Expected closed cost is the conditional loss times the applicable probability.','The fixed opening payment is a separate alternative.'),
     claim(i,'Which action has lower expected cost at the original probability?','Open.|Tie.|Stay closed.',k,'Compare the certain price with the original expected loss.','Use the original chance for this decision.'));
 });
 lessons(53,{
   title:'Share the spare seats',goal:'Allocate limited capacity using per-seat benefit and fixed demand ceilings.',
   prediction:opts(2,'Both halls need seats. Each seat averts five credits at East and two at West. With no other constraints, where should the first spare go?','East.|West.|Leave it empty.', 'The first available seat has the larger marginal benefit at East.','Compare one additional seat.'),
   reason:opts(0,'Why stop allocating to East when its need is filled?','Additional seats there no longer avoid loss.|The other hall stops needing seats.|Unused seats always gain value.', 'Marginal benefit falls to zero beyond the stated request.','Which requests remain?'),
   controls:[['Available seats',['4','7','10']],['East request',['3','5','8']]],trials,film,
   observe(a,b){const N=4+3*a,d=[3,5,8][b],x=Math.min(N,d),y=Math.min(N-x,5);
     return state(a,b,[['East allocation',x],['West allocation',y],['Seats unassigned',N-x-y],['Avoided cost',5*x+2*y+' credits']],'East requests the selected amount and West requests five. Each assigned seat saves five credits at East and two at West until each need is met. This illustration has no other objectives or constraints.','Find a case with unmet East demand and a case with spare capacity.',{N,d,x,y});},
   paint:({N,d,x,y},s)=>['Capacity '+N+'   •   East request '+d,'Filled seats   •   East and West',
     [[d,x],[5,y]].map(([n,t],j)=>tag(131,172+j*97,j?'West':'East')+many(n,k=>rect(208+63*k,138+j*97,49,46,k<t?(j?Gold:Cyan):Deep,6,Slate))).join('')+scan(141,349,528,s)],
   guide:guide('There are eight seats and East needs six. With East served first and West requesting five, how many go to West?',2,'seats','Six go to East, leaving two for West.','Respect the total capacity.')
 },(i,rev)=>{const n=origin(i,rev,7,1),k=i%2;
   return specimen('A and B each request '+3*n+' seats. Total capacity is '+5*n+'. Per-seat benefits are '+(k?2:4)+' credits at A and '+(k?4:2)+' at B, with no other constraints.',
    number(rev?'How many credits does the optimal allocation save?':'How many seats go to the lower benefit hall?',(rev?16:2)*n,rev?'credits':'seats','Allocate to the larger benefit first up to its request. Give remaining seats to the other hall. Multiply by the respective benefits for total savings.','A seat cannot serve both halls.'),
    claim(i,'Which hall is fully served?','A.|B.|Neither.',k,'The high-benefit request fits entirely.','Which saves more per seat?'));
 });
 function expected(q,c){
   const draws=[6,9,9,12];
   return mean(draws.map(y=>seatCost(q,y,c)));
 }
 lessons(54,{
   title:'Reserve under uncertainty',goal:'Minimize expected asymmetric loss subject to a real capacity ceiling in the simulation.',
   prediction:opts(0,'Two feasible choices have expected costs 4 and 7. An infeasible option would cost 2. Under expected-cost minimization, which cost is selected?','4.|2.|7.', 'Remove infeasible choices before comparing the remaining costs.','Check the ceiling.'),
   reason:opts(2,'Why need probabilities as well as possible crowd sizes?','Expected loss weights each consequence by its chance.|Only the highest demand matters.|Every distinct demand has equal probability by default.', 'Likelihood affects how often a cost is paid.','Count repeated scenarios.'),
   controls:[['Shortage cost',['1','2','4']],['Capacity',['6','9','12']]],trials:[[2,0,'Tight capacity'],[2,2,'All options'],[0,2,'Change prices']],film,
   observe(a,b){const c=mark(a),cap=6+3*b,levels=[6,9,12],loss=levels.map(q=>expected(q,c)),best=Math.min(...loss.slice(0,b+1));
     return state(a,b,[['Costs for 6, 9, 12',loss.join(', ')],['Feasible options',levels.slice(0,b+1).join(', ')],['Best reserve',levels[loss.indexOf(best)]],['Expected cost',best+' credits']],'Equally likely scenarios have demand 6, 9, 9 or 12. Each unused seat costs one credit. Price every shortage, average across the four scenarios, and compare only reserves within capacity.','Find where a higher shortage penalty changes the best reserve. Test when capacity prevents that choice.',{c,cap,loss});},
   paint:({c,cap,loss},s)=>['Shortage '+c+'   •   capacity '+cap,'Costs   •   locked means over capacity',
     summary(s,loss.map((v,j)=>[units(6+3*j),6+3*j<=cap?v:'Locked']))],
   guide:guide('For four equally likely cost outcomes of 0, 0, 4 and 8, find mean cost.',3,'credits','Twelve divided by four is three.','Count zero-cost outcomes too.')
 },(i,rev)=>{const n=origin(i,rev,8,1),k=i%3;
   return specimen('Four equally likely scenarios need '+n+', '+3*n+', '+3*n+' and '+5*n+' seats. The only options are '+3*n+' and '+5*n+'. Unused seats cost 1 credit each and shortages cost '+(k===0?2:4)+' each. Capacity is '+(k===2?4:6)*n+'.',
    number(rev?'Find the minimum feasible expected cost.':'Find expected cost at the smaller reserve.',decimal(n*(rev&&k===1?2:(k===0?1.5:2.5))),'credits','For each reserve sum scenario costs, including zeros, and divide by four. Exclude over-capacity options for a feasible minimum.','Demand in the middle occurs twice.'),
    claim(i,'Which decision follows?','Smaller reserve wins on cost.|Larger reserve wins on cost.|Larger reserve is unavailable.',k,'The expensive shortage favors the larger reserve only when it is feasible.','Screen capacity separately from cost.'));
 });
 lessons(61,{
   title:'A new session mix',goal:'Distinguish a shift in inputs from demonstrated performance deterioration.',
   prediction:opts(0,'Evening sessions become more common. What does that prove by itself?','The input mix changed.|Forecasts are less accurate.|Forecasts are more accurate.', 'The observed input proportions shifted. Evaluating errors also requires verified targets.','Which quantities were observed?'),
   reason:opts(1,'Why compare like periods when investigating drift?','Regular seasonality can shift the mix.|Matching periods eliminates every bias.|All changes are errors.', 'A recurring seasonal pattern may explain some variation. Compare appropriate contexts before attributing a change.','What other patterns could alter the input mix?'),
   controls:[['Earlier evenings in 20',['4','8','12']],['Recent evenings in 20',['4','8','12']]],trials,film,
   observe(a,b){const old=4+4*a,now=4+4*b;
     return state(a,b,[['Earlier',5*old+'%'],['Recent',5*now+'%'],['Recent minus earlier',signed(5*(now-old))+' percentage points'],['Error change','Unknown']],'Two samples of twenty sessions record only whether each was in the evening. A changed share is a descriptive signal. Even an unchanged share would not prove stable forecast performance.','Reverse the samples and inspect the signed difference. What else would you need to assess error?',{old,now});},
   paint:({old,now},s)=>['Evenings in two groups of twenty','Shift '+signed(5*(now-old))+' percentage points',strips(s,[[old,20-old],[now,20-now]],'Old','New')],
   guide:guide('The evening share rises from 20% to 35%. Find the increase in percentage points.',15,'percentage points','Subtract the two percentages.','Do not divide by the earlier share.')
 },(i,rev)=>{const n=origin(i,rev,30,1),k=i%2;
   return specimen('Of 500 earlier sessions, 250 were evenings. Of 500 later sessions, '+(250+(k?-n:n))+' were evenings. No outcomes have arrived.',
    number(rev?'Find the combined percentage of evening sessions.':'Find the size of the share change in percentage points.',decimal(rev?50+(k?-n:n)/10:n/5),rev?'%':'percentage points','For pooling use all 1000 sessions. For a change compare the original shares.','Distinguish the combined denominator from the two original denominators.'),
    claim(i,'What can be reported now?','An input shift with unknown impact on errors.|The new model has failed.|The forecast has certainly improved.',0,'The target outcomes are missing.','Which values would a forecast score need?'));
 });
 lessons(62,{
   title:'Wait for the outcome',goal:'Identify forecast and label pairs eligible for monitoring at a fixed cutoff.',
   prediction:opts(2,'A target on day eight is confirmed on day ten. Can its forecast error be scored after day nine?','No.|Yes, the target date passed.|Yes, replace it by zero.', 'The outcome is unavailable until its confirmation date.','Check the publication lag.'),
   reason:opts(0,'Why avoid treating pending labels as zero attendance?','Pending is an unknown result.|Every unconfirmed event was empty.|It forces a fair comparison.', 'Zero is a real observation and would fabricate an error for any pending case.','Has the outcome arrived?'),
   controls:[['Review day',['6','8','10']],['Delay after target',['1','2','3']]],trials,film,
   observe(a,b){const d=6+2*a,lag=1+b,ready=d-lag;
     return state(a,b,[['Scheduled targets','Days 1 through '+d],['Ready to score',ready],['Pending',lag],['Latest verified day',ready]],'One saved forecast targets each day through review. Confirmations arrive a fixed number of days after each target. Include outcomes arriving on the review day and leave all others pending.','Move the review later and note which additional pairs become eligible.',{d,ready});},
   paint:({d,ready},s)=>['Review day '+d+'   •   '+ready+' verified','Filled circles have confirmed results',event(s,179,218,ready,d,false)],
   guide:guide('Target days 1–12 have a lag of three days. How many are verified by day twelve?',9,'targets','Days one through nine have arrived.','Subtract the delay.')
 },(i,rev)=>{const n=origin(i,rev,17,1),k=i%2;
   return specimen('Daily forecasts target days 1 through '+n+'. Verification arrives four days after each target. Review occurs after day '+(n+(k?5:2))+'.',
     number(rev?'If verification took six days instead, how many targets would be ready?':'How many targets can be scored at review?',rev?n-(k?1:4):n-(k?0:2),'targets','Subtract delay from review day and cap at the last forecast target.','Do not invent forecasts beyond the stored series.'),
     claim(i,'With the original delay, are all targets verified?','No.|Yes.|The first day alone is missing.',k,'The last target is confirmed four days after its date.','Compare final availability and review.'));
 });
 const action=(n,delta)=>n<4?'Wait':delta>=1?'Use baseline':'Keep current';
 lessons(63,{
   title:'A reversible choice',goal:'Apply an agreed fallback rule to paired verified errors.',
   prediction:opts(0,'A simulation requires four paired outcomes before reversion. Only two have arrived. What does the rule prescribe?','Wait for more evidence.|Revert immediately.|Treat the missing two as failures.', 'The sample-size condition comes first.','Count paired verified dates.'),
   reason:opts(1,'Why keep evaluating the older method on the same dates?','It supplies a contemporaneous comparison.|It proves old models always win.|It removes all uncertainty.', 'Both methods face the same realized conditions. A historical score from different dates might mislead.','Which dates produced the comparison?'),
   controls:[['Verified dates',['3','4','5']],['Current daily absolute error',['2','3','4']]],trials,film,
   observe(a,b){const n=3+a,c=2+b,v=action(n,c-2);
     return state(a,b,[['Baseline MAE',2],['Current MAE',c],['Paired dates',n],['Simulated rule',v]],'This fictional policy waits for four paired dates, then uses the baseline when current MAE is at least one visitor worse. Each daily error is constant within this example. These controls only compare saved forecasts.','Find the exact boundary case and a case where the gap is large but too few dates are ready.',{n,c,v});},
   paint:({n,c,v},s)=>['Paired dates   '+n,v+' under the example policy',strips(s,[Array(n).fill(2),Array(n).fill(c)],'Old','New')],
   guide:opts(2,'Five dates are ready. Current MAE is 3 and baseline MAE is 2. Revert at a gap of at least one with four or more paired dates. What follows?', 'Use baseline.|Wait for more data.|Keep current.', 'Both inclusive thresholds are met.','The gap equals one.')
 },(i,rev)=>{const n=origin(i,rev,7,1),k=i%3;
   return specimen('The rule requires at least 5 paired dates, then reverts for a total absolute-error gap of at least '+2*n+' visitors against the current model. There are '+(k===2?4:6)+' pairs. Current total error is '+(k===1?6:8)*n+' and baseline total is '+5*n+'.',
     number(rev?'Find the sum of absolute errors across both methods.':'Find how much larger the current total is.',(rev?(k===1?11:13):(k===1?1:3))*n,'visitors','Use the requested sum or difference of the two total errors. The policy uses the difference.','Keep the sample-size condition separate.'),
     claim(i,'What does this simulation prescribe?','Use baseline.|Keep current.|Wait.',k,'Apply the minimum number of pairs first, then compare the error gap.','A large gap alone may be insufficient.'));
 });
 const monitor=[[4,5,3,4,5,3],[4,4,3,2,1,1],[1,1,2,2,2,2]];
 lessons(64,{
   title:'Decide with delayed evidence',goal:'Combine paired-date eligibility, drift evidence and an explicit review policy.',
   prediction:opts(1,'The input mix shifted, but paired errors still favor the current forecast. Should a rule based only on verified errors revert because of the shift?', 'No.|Yes, input drift proves failure.|Yes, every change requires rollback.', 'Investigate the input mix separately. This decision rule uses mature errors.','Which evidence activates this policy?'),
   reason:opts(0,'Why exclude dates missing the baseline forecast?','The policy requires a paired comparison.|A missing forecast is always perfect.|Only high errors matter.', 'Comparing different date sets could attribute an easier period to a better method.','Identify common verified dates.'),
   controls:[['Error record',['Sustained misses','Improving','Lower losses']],['Confirmed dates',['3','4','6']]],trials:[[0,0,'Too early'],[0,1,'Check action'],[1,2,'More evidence']],film,
   observe(a,b){const n=[3,4,6][b],data=monitor[a].slice(0,n),gap=mean(data)-2,v=action(n,gap);
     return state(a,b,[['Known current errors',data.join(', ')],['Baseline errors','2 on each verified date'],['Pending outcomes',6-n],['MAE gap',signed(n3(gap))],['Simulated action',v]],'The evening share has risen in every scenario. Six dates have paired forecasts but some outcomes are pending. Wait for four confirmed pairs, then temporarily use the baseline if current MAE exceeds baseline MAE by at least one. Keep monitoring.','Find a record where later labels change the action. Explain why the shift alone is insufficient.',{n,data,v});},
   paint:({n,data,v},s)=>[n+' confirmed   •   '+(6-n)+' pending',v+' using confirmed pairs',strips(s,[Array(n).fill(2),data],'Old','New')],
   guide:guide('A policy compares MAE on four verified dates. The current absolute errors sum to 16 and the baseline errors to 8. Find current MAE minus baseline MAE.',2,'visitors','The sum gap is eight across four paired dates.','Use only confirmed pairs.')
 },(i,rev)=>{const n=origin(i,rev,6,1),k=i%3,num=k===2?4:5,baseline=num*2*n,current=baseline+num*(k===1?n:3*n);
   return specimen('There are 8 paired forecasts and '+(8-num)+' pending labels. Confirmed total absolute errors are '+current+' for current and '+baseline+' for baseline. Wait for 5 verified pairs. Then use baseline if current MAE is at least '+2*n+' visitors worse. Input mix shifted.',
    number(rev?'What current total would just meet the error threshold on these confirmed dates, ignoring the sample-size rule?':'Find current MAE minus baseline MAE on verified dates.',rev?baseline+num*2*n:(k===1?n:3*n),'visitors','Subtract pending labels first. Divide the total error gap by paired count for MAE difference. At the threshold add the required gap per date to baseline total.','A drift signal does not supply missing labels.'),
    claim(i,'What action follows under the original policy?','Use baseline.|Keep current.|Wait.',k,'Check verified pair count before the MAE gap. The input shift is a separate finding.','Check both requirements.'));
 });
})(typeof window==='undefined'?globalThis:window);
