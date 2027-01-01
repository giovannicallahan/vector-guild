/* Computational Neuroscience • Illustrated discrete-time toy models with fictional observations. Each mission is a deterministic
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
   const id='compN'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="630" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#285363"/><stop offset=".62" stop-color="#1c1b42"/><stop offset="1" stop-color="#080b18"/></radialGradient>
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
   const id='U08-P04-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Computational Neuroscience',experiment,draw,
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
 const port=(x,y,v,c)=>dot(x,y,47,'@metal',Deep,3)+dot(x,y,39,Deep,c,4)+tag(x,y+10,v,c);
 function cell(x,y,s,c=Cyan){
   const branches=range(5).map(i=>{
     const d=(i-2)*34,p=[x-60,y+d],q=[x-80-Math.abs(d)/4,y+d*1.22];
     return curve([[x-13,y],[x-34,y+d*.64],p,q],c,5)+line(p[0],p[1],p[0]-14,p[1]+11,c,3)+dot(...q,6,Gold);
   }).join('');
   return branches+dot(x,y,30,'@metal',c,3)+dot(x,y,16,Deep,c,2)+dot(x-2,y,8+s.glide*5,Gold);
 }
 function trace(s,values,{reference=null,events=[],color=Cyan}={}){
   const lo=Math.min(...values,0),hi=Math.max(...values,reference||0,1);
   const X=j=>95+610*j/(values.length-1),Y=v=>313-(v-lo)*178/(hi-lo);
   return panel(50,86,700,274)+many(5,j=>line(96,135+j*44.5,704,135+j*44.5,'#425471',2,'8 7'))+
     line(95,Y(0),705,Y(0),Gray,3)+(reference!==null?line(95,Y(reference),705,Y(reference),Rose,4,'11 8'):'')+
     curve(values.map((v,k)=>[X(k),Y(v)]),color,6)+
     values.map((v,k)=>dot(X(k),Y(v),8,color,Deep,3)+(events.includes(k)?diamond(X(k),107,12,Gold):'')).join('')+
     line(95+s.glide*610,102,95+s.glide*610,342,Violet,3);
 }
 function raster(times,s,limit,edges=[],emphasize=[],offset=0){
   const X=v=>92+(v-offset)*616/limit;
   return panel(50,100,700,233)+edges.map((v,k)=>line(X(v),129,X(v),302,Violet,4,'10 8')).join('')+line(92,279,708,279,Gray,4)+
      times.map((t,i)=>line(X(t),162,X(t),279,emphasize.includes(i)?Gold:Cyan,8)+diamond(X(t),157,9,emphasize.includes(i)?Gold:Cyan)).join('')+scan(87,359,626,s);
 }
 const guide=(q,n,u,w,h)=>number(q,n,u,w,h);
 const rate=(n,t)=>1000*n/t;
 function feedback(s,x,g,next){
   return cell(226,219,s,Cyan)+track(255,219,507,219,s,Gold)+port(557,219,next,Gold)+
     tag(225,338,'Prior '+x,Cyan)+tag(562,338,'Next',Gold)+
     curve([[557,166],[557,118],[226,118],[226,143]],Violet,5)+arrow(226,142,226,177,Violet,6)+
     chip(394,118,194,'Gain '+g,Violet);
 }

 const speech={
 11:'Two model units receive identical signals.|One already carries an earlier response.|A hidden value connects successive moments.|What must we remember between frames?',
 12:'A clock divides our simulation into steps.|The same slope acts throughout this interval.|Change the spacing between adjacent samples.|Which features of the trace remain unchanged?',
 13:'This readout shows a changing voltage.|The clock below it uses milliseconds.|A second display measures time in seconds.|Can both describe the same slope?',
 14:'An earlier sample anchors our trace.|A drive term pushes the voltage upward.|A leak term pulls it back.|Can you reconstruct the missing point?',
 21:'A brief input leaves a voltage trace.|Afterward the stored signal begins to fade.|Some models retain more between steps.|Which trail reaches the next marker higher?',
 22:'A threshold runs across our voltage plot.|Small changes can move a crossing.|One sample lands exactly on the line.|What does our event rule record?',
 23:'A crossing leaves a mark above the trace.|The model then changes its stored value.|Adjust that reset and follow another step.|Which part shapes the next event?',
 24:'A hidden pattern produced these simulated events.|Our model receives a matching input sequence.|Compare its predicted times with the marks.|Can you explain the missed crossings?',
 31:'A line of marks records event times.|The gaps carry another kind of information.|Some events form closely spaced pairs.|How many intervals can you measure?',
 32:'A counting window slides over our record.|We can change how long it stays open.|A rate puts counts on common ground.|Which comparison accounts for the window length?',
 33:'Repeated trials receive the same description.|Their event counts still vary across runs.|Two collections can share one average.|What does the average leave out?',
 34:'A clock sorts events into bins.|Choose wider bins and repeat the count.|Two patterns now look much more alike.|Which differences can the record still reveal?',
 41:'Two upstream signals reach a model unit.|Each connection has a signed strength.|Their combined effect can shrink or grow.|Which input has the larger influence?',
 42:'A signal travels around a small loop.|Part of each response returns next time.|Change the returning fraction and watch again.|How long does the earlier signal matter?',
 43:'A small displacement starts our model.|Watch its distance from the resting state.|The sign may alternate between steps.|Does every oscillation grow over time?',
 44:'Two units exchange their previous responses.|A pattern moves back and forth.|Some copies shrink while others persist.|Which settings return the pair to rest?',
 51:'A dial turns through several directions.|Our model channel favors one direction.|Nearby angles produce different expected responses.|Can one reading identify the angle?',
 52:'Four channels point toward different directions.|Each response adds a weighted arrow.|Opposite arrows may partially cancel.|Where does their combined vector point?',
 53:'One collection teaches a decoding rule.|A separate collection checks its predictions.|The roles rotate across several folds.|Which examples stayed outside each fit?',
 54:'A new pattern reaches our decoder.|Individual trials favor different stimulus directions.|Combine their votes but keep the disagreements.|How certain is the winning direction?',
 61:'We know the hidden setting here.|A simulator produces several artificial readings.|Fit the setting from those readings alone.|Can the model recover what we chose?',
 62:'Two knobs shape the same response.|Different settings can produce identical readings.|Try another input and compare again.|Which combination can the evidence identify?',
 63:'Several curves match our familiar examples.|A new input tests their predictions.|The smallest training error can mislead us.|Which model travels beyond the fitted points?',
 64:'Two models agree across the original trace.|Their parameters encode different explanations.|A second readout offers a new clue.|Which measurement separates the competing accounts?'
 };

 lessons(11,{
   title:'Memory between frames',goal:'Distinguish a changing model state from its input and fixed parameters.',
   prediction:opts(1,'Must equal inputs produce the same next value in a model with memory?','No, the prior state can differ.|Yes, only the latest input matters.|Only the clock label matters.','The stored state carries forward the influence of earlier inputs.','Compare the starting values before the same input.'),
   reason:opts(2,'What makes a quantity a state variable in this model?','Its current value helps determine the next step.|It is a fixed unit conversion.|It is a plot color.','State participates in the update and can itself be updated.','Which value must be retained between frames?'),
   controls:[['Stored value',['0','4','8']],['Current contribution',['1','2','3']]],trials,film,
   observe(a,b){const x=a*4,v=x/2+b+1;
     return state(a,b,[['Old state',x],['Retained part',x/2],['Next state',v]],'This synthetic unit retains half its state and adds the new contribution. The retention factor is fixed. The state is carried between ticks.','Compare equal inputs from different starting values.',{x,v});},
   paint:({x,v,b},s)=>['Input '+signed(b+1)+'   •   old state '+x,'Half retained    •    next state '+v,feedback(s,x,.5,v)],
   guide:guide('Starting at 8, retain half and add 3. What state is stored next?',7,'model units','Keep four from the old state and add three.','Apply retention to the old state only.')
 },(i,rev)=>{const n=origin(i,rev,4),x=4*n,d=i%3+1;
   return specimen('A synthetic unit begins at '+x+'. Each tick halves the stored state and adds '+d+'.',
     number(rev?'What value is stored after two ticks?':'What value is stored after one tick?',rev?n+1.5*d:2*n+d,'model units','For each tick, halve the value stored after the preceding tick.','The next input arrives after the retained part.'),
     claim(i,'Which quantity changes as part of this recurrence?','Stored state.|Retention factor.|Input size.',0,'The simulation updates its state while the two specified settings stay fixed.','Read which quantity is assigned a new value.'));
 });
 lessons(12,{
   title:'A different clock',goal:'Distinguish a time step from elapsed time and sampled increments.',
   prediction:opts(2,'With constant slope and a fixed duration, what does a shorter step change?','There are more updates.|The duration automatically doubles.|The slope must become zero.','Time step times number of steps gives elapsed time.','Compare equal durations.'),
   reason:opts(0,'When does multiplying the starting slope by the step give the exact change?','When the slope is constant over the step.|Whenever a graph is smooth.|Only with one sample.','A changing slope generally makes this rule an approximation.','Think of the area under a constant rate.'),
   controls:[['Step in ms',['1','2','4']],['Slope in mV/ms',['1','2','3']]],trials,film,
   observe(a,b){const h=mark(a),m=b+1,trace0=seq(8/h+1,j=>m*h*j);
     return state(a,b,[['Updates in 8 ms',8/h],['Samples including start',trace0.length],['Change per step',h*m+' mV'],['Final value',m*8+' mV']],'This trace starts at zero and rises at a constant rate for 8 ms. The first point shows the starting value before any updates.','Keep slope fixed. Which numbers change with clock spacing?',{h,m,trace0});},
   paint:({h,m,trace0},s)=>['Step '+h+' ms    •    slope '+m+' mV/ms',trace0.length+' samples over 8 ms',trace(s,trace0)],
   guide:guide('How many samples, including both endpoints, cover 12 ms at equal steps of 3 ms?',5,'samples','Four intervals need five endpoints.','Count the starting point.')
 },(i,rev)=>{const n=origin(i,rev,4),h=mark(i%3),m=2+i%3;
   return specimen('A simulated trace rises at '+m+' mV/ms for '+(n*h)+' ms. Store both endpoints and sample every '+h+' ms.',
     number(rev?'What is the total voltage rise?':'How many samples are stored?',rev?m*n*h:n+1,rev?'mV':'samples','Multiply duration by slope to find the rise. Divide duration by step and include the start for sample count.','Do you need intervals, samples or voltage?'),
     claim(i,'If the sampling step halves at the same slope, how does the rise per step change?','It halves.|It doubles.|It stays the same.',0,'A constant slope accumulates proportionally to elapsed time.','The question concerns one interval.'));
 });
 lessons(13,{
   title:'Two clocks, one slope',goal:'Convert time units without changing a simulated voltage trajectory.',
   prediction:opts(0,'The same voltage change is measured per second instead of per millisecond. What happens to the numerical rate?','It becomes a thousand times larger.|It becomes a thousand times smaller.|It stays numerically identical.','Each second contains one thousand milliseconds.','Compare equal changes accumulated for different unit durations.'),
   reason:opts(2,'Which product has voltage units?','A rate in mV/ms times elapsed milliseconds.|Voltage times time.|Two rates multiplied together.','The matching time units cancel.','Write out the units before calculating.'),
   controls:[['Rise in mV',['2','4','8']],['Interval in ms',['1','2','4']]],trials,film,
   observe(a,b){const d=2*mark(a),h=mark(b),slope=d/h;
     return state(a,b,[['Elapsed time',h/1000+' s'],['Per millisecond',slope+' mV/ms'],['Per second',slope*1000+' mV/s']],'The same displacement divided by a shorter numerical duration in seconds gives a larger numerical rate in mV/s. The underlying trace is unchanged.','Find two settings that yield the same slope with different voltage changes.',{d,h,slope});},
   paint:({d,h,slope},s)=>plan('Rise '+d+' mV   •   '+h+' ms',['Time in s','mV/ms','mV/s'],[h/1000,slope,slope*1000],s,'One slope on two clocks'),
   guide:guide('A model rises by 3 mV over 2 ms. What is the average rate in mV/s?',1500,'mV/s','Divide three by 0.002 seconds.','Convert time before dividing.')
 },(i,rev)=>{const n=origin(i,rev,3),h=2+i%3;
   return specimen('A synthetic trace rises '+(h*n)+' mV over '+h+' ms. Its slope is constant.',
     number(rev?'How much rise occurs in a new 0.003 s interval?':'What is the rate in mV/s?',rev?3*n:1000*n,rev?'mV':'mV/s','Divide rise by duration to get mV/ms. A second contains 1,000 milliseconds.','Express a new interval in the same units as the rate.'),
     claim(i,'Which description preserves the physical slope?','Change both number and time unit consistently.|Relabel ms as seconds alone.|Change only the plotted voltage.',0,'Unit conversions must preserve the measured quantity.','The same trace has equivalent descriptions.'));
 });
 lessons(14,{
   title:'Rebuild the missing sample',goal:'Reconstruct a forward Euler voltage step with a leak toward zero and a constant drive.',
   prediction:opts(1,'Which voltage enters the leak term in an explicit forward Euler step?','The value at the start of this step.|The unknown next value.|The final value of the entire run.','Forward Euler uses the current state to estimate a change.','Identify the available sample.'),
   reason:opts(1,'Why multiply a net slope by the step duration?','To turn a rate into a voltage change.|To cancel the previous sample.|To make every integration exact.','The result has voltage units and is added to the old voltage.','Which units should the increment have?'),
   controls:[['Old offset in mV',['4','8','12']],['Step in ms',['1','2','4']]],trials,film,
   observe(a,b){const x=4*(a+1),h=mark(b),m=2-x/4,y=x+h*m;
     return state(a,b,[['Leak slope',-x/4+' mV/ms'],['Net slope',m+' mV/ms'],['Increment',h*m+' mV'],['New offset',y+' mV']],'Voltages are offsets from a zero reference. Net slope in mV/ms is 2 − V/4 for a 4 ms time constant. Forward Euler adds step × net slope. This is a discrete approximation.','Find an unchanged state and compare the sign of the increments on either side.',{x,h,y,m});},
   paint:({x,h,y,m},s)=>plan('Euler step   •   '+h+' ms',['Old mV','Change','New mV'],[x,signed(h*m),y],s,'Net slope '+signed(m)+' mV/ms'),
   guide:guide('An offset starts at 8 mV. Net slope is −1 mV/ms for a 2 ms Euler step. What is the next offset?',6,'mV','The step changes the offset by negative two millivolts.','Add a signed change.')
 },(i,rev)=>{const n=origin(i,rev,3),h=1+i%2,m=i%2?-1:1,drive=n+m,y=4*n+h*m;
   return specimen('Use one explicit step of '+h+' ms from '+(4*n)+' mV. The net slope in mV/ms is drive minus the starting offset divided by 4 ms. '+(rev?'The new offset is '+y+' mV.':'The drive is '+drive+' mV/ms.'),
     number(rev?'Recover the drive rate.':'What is the next offset?',rev?drive:y,rev?'mV/ms':'mV','The signed change equals duration times drive minus leak, with both rates inside the product. For recovery divide the change by time and add back the leak rate.','Use the old voltage for leak.'),
     claim(i,'Which direction is the net change?','Up.|Down.|Unchanged.',i%2,'The drive can fall below the loss rate even when it is positive.','Compare the two rates.'));
 });

 function pulses(r,d,q,reset,steps){
   let v=0;
   const prior=[0],raw=[0],events=[];
   for(let k=1;k<=steps;k++){
     const before=v*r+d;
     raw.push(before);
     if(before>=q){events.push(k);v=reset;}else v=before;
     prior.push(v);
   }
   return {raw,prior,events};
 }
 const ticks=events=>events.join(', ')||'None';
 const thresholdNote='At each tick add the drive after retaining a fraction of the previous state. Count one event if the result reaches or exceeds threshold. Store the reset value after an event.';
 lessons(21,{
   title:'A fading trace',goal:'Distinguish a retention fraction from the fraction lost each step.',
   prediction:opts(1,'After input ceases, what happens when a model retains half its offset on every tick?','The offset approaches zero.|It loses a fixed number of units each tick.|It increases by half each tick.','A constant fraction of the remaining offset is lost each time.','Compare consecutive ratios.'),
   reason:opts(0,'Which setting makes a positive trace decay more slowly?','A larger retained fraction below one.|A larger fraction lost per tick.|A smaller initial offset alone.','The retention factor determines the fractional decay.','Compare how much remains after one tick.'),
   controls:[['Retained fraction',['0.25','0.5','0.75']],['Initial offset',['4','8','16']]],trials,film,
   observe(a,b){const r=(a+1)/4,x=4*mark(b),values=seq(5,k=>x*r**k);
     return state(a,b,[['Lost per tick',(1-r)*100+'%'],['After one tick',values[1]],['After four ticks',values[4]]],'With no new input, multiply the prior offset by the retention fraction each tick. The reference is zero. These are idealized model units.','Hold the starting value fixed and compare the fraction remaining after four ticks.',{r,x,values});},
   paint:({r,x,values},s)=>['Start '+x+'    •    retain '+100*r+'%','Offset after four ticks   •   '+values[4],trace(s,values)],
   guide:guide('Start at 16 and retain half per tick with no drive. How much remains after two ticks?',4,'model units','Halve sixteen twice.','The second loss acts on the remaining state.')
 },(i,rev)=>{const n=origin(i,rev,6),r=i%2?.25:.5;
   return specimen('An offset starts at '+(16*n)+' units and retains '+r+' of the previous value each tick. No drive is added.',
     number(rev?'How much is lost over the first two ticks?':'What remains after two ticks?',16*n*(rev?1-r*r:r*r),'model units','Square the retained fraction for two ticks. Loss is the starting value minus what remains.','The retention fraction is applied repeatedly.'),
     claim(i,'How does the second loss compare to the first?','Smaller.|Larger.|Equal.',0,'A fixed fraction acts on a smaller positive state.','Compare the starting values of both ticks.'));
 });
 lessons(22,{
   title:'Touching the line',goal:'Apply an inclusive threshold rule to a discrete synthetic event trace.',
   prediction:opts(2,'A rule records a spike for values at least equal to the threshold. What if a sample lands exactly on the line?','It counts.|It is always discarded.|It counts twice.','Equality satisfies an inclusive comparison.','Read the threshold condition literally.'),
   reason:opts(1,'Does a large sample necessarily encode several events during one tick in this model?','No, the rule allows only one per tick.|Yes, count every threshold multiple.|Yes, an overshoot extends the clock.','A discrete rule can discard excess after reporting one crossing.','Which outcomes are allowed within a tick?'),
   controls:[['Threshold',['4','6','8']],['Drive per tick',['2','3','4']]],trials,film,
   observe(a,b){const q=4+2*a,d=b+2,log=pulses(1,d,q,0,6);
     return state(a,b,[['Inputs before reset',log.raw.slice(1).join(', ')],['Event ticks',ticks(log.events)],['Event count',log.events.length]],thresholdNote+' Retain all, reset to zero and begin at zero. Diamonds mark synthetic spikes.','Find equal event counts from an exact threshold hit and an overshoot.',{q,d,...log});},
   paint:({q,d,raw,events},s)=>['Threshold '+q+'   •   drive '+d,'Pre-reset values    ◆ '+times(events.length,'spike','spikes'),trace(s,raw,{reference:q,events})],
   guide:guide('Add 3 per tick from zero. The threshold is 6 inclusive. At which tick is the first spike?',2,'tick','Two additions reach six exactly.','A tie with the line counts.')
 },(i,rev)=>{const n=origin(i,rev,4),q=n*3-(i%2);
   return specimen('Start at zero and add 3 each tick. At or above '+q+' record a spike, then reset to zero. No leak.',
     number(rev?'At which tick does the second spike occur?':'At which tick does the first spike occur?',n*(rev?2:1),'tick','Round the threshold-to-drive ratio up for the first crossing. A zero reset repeats the interval.','Do not carry an overshoot across reset.'),
     claim(i,'How is the first threshold reached?','Exact hit.|Overshoot.|Never reached.',i%2,'Compare the first qualifying multiple of three with the threshold.','Check equality.'));
 });
 lessons(23,{
   title:'After the spike',goal:'Separate pre-reset value, event indicator and retained state.',
   prediction:opts(1,'Which value carries into the next update just after a spike here?','The specified reset value.|Always the peak before reset.|The event count.','This toy recurrence overwrites the state on a crossing.','Find the last operation in a tick.'),
   reason:opts(2,'Can changing only the reset alter the very first spike from a fixed start?','No, the first reset occurs after that spike.|Yes, reset is applied before every input.|Yes, reset changes the initial clock.','The first crossing is computed before any reset occurs.','Which earlier event could cause a reset?'),
   controls:[['Reset level',['0','2','4']],['Drive per tick',['2','3','4']]],trials:[[0,0,'Zero reset'],[1,0,'Keep two'],[2,0,'Keep four']],film,
   observe(a,b){const reset=2*a,d=2+b,log=pulses(1,d,6,reset,6);
     return state(a,b,[['Event ticks',ticks(log.events)],['Stored after each tick',log.prior.slice(1).join(', ')],['First to second gap',log.events[1]-log.events[0]]],thresholdNote+' Start at zero, retain all and use threshold 6. The graph shows stored values after reset.','Change the reset at fixed drive. Compare the first event time and the next interval.',{reset,d,...log});},
   paint:({reset,d,prior,events},s)=>['Reset '+reset+'   •   drive '+d,'Stored state    ◆ '+times(events.length,'spike','spikes'),trace(s,prior,{reference:6,events,color:Gold})],
   guide:guide('A spike leaves a stored state of 2. The next tick adds 3 with no leak and threshold 6. What state is then stored?',5,'model units','Five is below threshold, so the next update keeps it.','Begin at the reset value.')
 },(i,rev)=>{const n=origin(i,rev,3),reset=i%2?4:2;
   return specimen('A spike just reset the offset to '+reset+'. Every later tick adds 2. At or above '+(2*n+reset)+' a spike resets the offset to the same value. There is no leak.',
     number(rev?'How many further ticks until two more spikes have occurred?':'How many further ticks until the next spike?',n*(rev?2:1),'ticks','Subtract the reset from the threshold, then divide by the increment. Every later reset repeats the same interval.','The triggering spike has already happened.'),
     claim(i,'What would resetting to zero instead do to the next interval?','Lengthen it.|Shorten it.|Leave it unchanged.',0,'A lower reset leaves more distance to cover at this fixed increment.','Compare starting distances from threshold.'));
 });
 lessons(24,{
   title:'Predict the hidden train',goal:'Compare event times of a leaky discrete model with unseen synthetic observations.',
   prediction:opts(0,'What can two traces with the same spike count still disagree about?','The exact event times.|The number of clock ticks must differ.|Nothing, equal counts imply equal timing.','Even at a common duration, counts ignore where events occur.','Compare the event indices.'),
   reason:opts(0,'If two settings reproduce the same observed spike ticks, what follows?','The event record alone may not distinguish them.|Both must have the same internal trace.|One is proven to describe real neurons.', 'Different intermediate trajectories can have identical threshold outcomes.','Compare the stored values between events.'),
   controls:[['Retained fraction',['0.25','0.5','0.75']],['Drive per tick',['3','4','6']]],trials:[[0,1,'Test slow build'],[1,1,'Adjust leak'],[2,1,'Another retention']],film:[[0,1],[1,1],[2,0],[2,1]],
   observe(a,b){const r=(a+1)/4,d=[3,4,6][b],log=pulses(r,d,6,0,8),ref=[2,4,6,8],hits=log.events.filter(k=>ref.includes(k)).length;
     return state(a,b,[['Synthetic observations',ref.join(', ')],['Predicted ticks',ticks(log.events)],['Exact matches',hits],['Missed',ref.length-hits],['Extra',log.events.length-hits],['Value before first reset',log.events.length?show(log.raw[log.events[0]]):'No reset']],thresholdNote+' Start and reset at zero, threshold 6. Compare predicted and observed ticks exactly.','Find two exact event matches with different internal peaks.',{r,d,hits,...log});},
   paint:({r,d,events,hits},s)=>['Retain '+r+'   •   drive '+d,'Observed above    •    predicted below',panel(52,96,696,239)+many(8,i=>{const x=116+81*i;return line(x,127,x,307,Slate,2,'6 8')+(i%2?diamond(x,164,15,Gold):'')+(events.includes(i+1)?dot(x,259,12,Cyan):'')+tag(x,309,i+1,White);})+scan(109,358,582,s)],
   guide:guide('Observed spikes are at ticks 2, 4, 6, 8. Predicted ticks are 3 and 6. How many observed events were missed?',3,'events','Only tick six is a match. The other three observed ticks are missed.','Count the unmatched observations.')
 },(i,rev)=>{const n=origin(i,rev,4),d=2*n,q=3*n+(i%2);
   return specimen('A new model starts and resets at zero. On each tick halve the stored value, then add '+d+'. At or above '+q+' record one spike and reset. An observed event occurs at tick two.',
     number(rev?'What is the pre-reset value on tick three?':'What is the pre-reset value on tick two?',rev?(i%2?3.5*n:d):3*n,'model units','The second pre-reset value is one and a half times the drive. At the third tick use either the stored second value or its reset, as appropriate.','Check the inclusive threshold before carrying the state forward.'),
     claim(i,'Does the model match the observed tick-two event?','Yes, it reaches threshold.|No, it stays below.|No, it spikes at tick one.',i%2,'Compare the second pre-reset value with the stated threshold.','Start from zero.'));
 });

 const trains=[[1,4,7,10],[1,2,8,9],[2,5,6,10]];
 const gaps=values=>values.slice(1).map((v,j)=>v-values[j]);
 lessons(31,{
   title:'Spaces between marks',goal:'Derive consecutive interspike intervals from a sorted list of synthetic times.',
   prediction:opts(1,'Four spike times give how many complete gaps between consecutive spikes?','Three.|Four.|Five.','Each adjacent pair defines one interval. Boundary time before the first event has no previous spike here.','Count pairs sharing a middle mark.'),
   reason:opts(1,'Why can a common shift in all spike times preserve every interval?','Subtracting adjacent times cancels the shift.|A shift always erases one spike.|Intervals are the absolute times.','Adding the same constant to both endpoints does not change their difference.','Compare the shifted endpoints.'),
   controls:[['Synthetic trace',ids],['Gap',['First','Second','Third']]],trials,film,
   observe(a,b){const times=trains[a],intervals=gaps(times);
     return state(a,b,[['Spike times in ms',times.join(', ')],['Adjacent gaps in ms',intervals.join(', ')],['Selected gap',intervals[b]+' ms']],'An interspike interval is the later spike time minus the preceding one. The highlighted pair defines the selected gap.','Find a short pair separated from the next pair by a long interval.',{times,intervals});},
   paint:({a,b,times,intervals},s)=>['Trace '+ids[a]+'    •    gap '+(b+1),'Highlighted interval '+intervals[b]+' ms',raster(times,s,12,[],[b,b+1])],
   guide:guide('Spikes occur at 2, 7 and 11 ms. How long is the second interval?',4,'ms','Eleven minus seven gives four.','Use the last two events.')
 },(i,rev)=>{const n=origin(i,rev,3),times=[2,n+2,3*n+2,6*n+2];
   return specimen('Synthetic event times are '+times.join(', ')+' ms. Use complete intervals between consecutive events.',
     number(rev?'What is the mean interval?':'How long is the final interval?',rev?2*n:3*n,'ms','The three consecutive differences sum to the span from the first to the last event.','Count intervals before averaging.'),
     claim(i,'What if every time is shifted 7 ms later?','All gaps stay unchanged.|Every gap grows by 7 ms.|Only the final gap changes.',0,'A shared shift cancels in consecutive differences.','Both endpoints move.'));
 });
 const reportTimes=[50,180,250,320,500,620,710,950];
 lessons(32,{
   title:'The counting window',goal:'Estimate a mean firing rate from counts and elapsed seconds with an explicit boundary rule.',
   prediction:opts(0,'Can a shorter interval with fewer events have a higher firing rate?','Yes, the duration may shrink proportionally more.|No, counts always rank rates.|Only if all spikes are simultaneous.','Rate is count per unit time. Equal durations are needed for counts alone to compare rates.','Check the denominator.'),
   reason:opts(1,'Why use windows that include the left edge and exclude the right?','A boundary event belongs to one adjacent window.|Events on every boundary are counted twice.|The number of events must be even.','A shared boundary enters the later window only.','Trace an event at the join.'),
   controls:[['Start in ms',['0','250','500']],['Width in ms',['125','250','500']]],trials,film,
   observe(a,b){const start=250*a,t=125*mark(b),inside=reportTimes.map((v,k)=>v>=start&&v<start+t?k:-1).filter(k=>k>=0),v=rate(inside.length,t);
     return state(a,b,[['Spikes in ms',reportTimes.join(', ')],['Window','['+start+', '+(start+t)+') ms'],['Count',inside.length],['Estimated rate',v+' Hz']],'Include events at the start and exclude the end. Divide by the window duration in seconds to obtain spikes per second. The trace is synthetic.','Compare adjacent windows at the exact boundary of 250 ms.',{start,t,inside,v});},
   paint:({start,t,inside,v},s)=>['Window ['+start+', '+(start+t)+') ms','Count '+inside.length+'    •    rate '+v+' Hz',raster(reportTimes,s,1000,[start,start+t],inside)],
   guide:guide('A 250 ms window contains 4 spikes. What is the estimated firing rate?',16,'Hz','Four divided by a quarter of a second is sixteen.','Convert milliseconds to seconds.')
 },(i,rev)=>{const n=origin(i,rev,4);
   return specimen('A synthetic 500 ms window starts with one spike on its left edge. There are '+n+' more strictly inside and one exactly at the right edge. Use a left-inclusive and right-exclusive rule.',
     number(rev?'What rate would result over 1 s if a second adjacent 500 ms window contained exactly 3 spikes including that shared event?':'What is the rate in the first window?',rev?n+4:2*n+2,'Hz','Include the first spike and count the shared boundary only in the next interval. Divide by the relevant time in seconds.','The second count already includes the shared event.'),
     claim(i,'Which window owns the shared endpoint?','The later one.|The earlier one.|Both.',0,'The earlier window excludes its right edge.','Check the left edge of the later window.'));
 });
 const batches=[[4,4,4,4],[2,6,2,6],[0,8,0,8]];
 lessons(33,{
   title:'Repeats with the same mean',goal:'Compare spread across repeated trials of equal duration using an explicit variance convention.',
   prediction:opts(2,'What can differ across two groups of trials with the same mean count?','The spread of counts.|The mean itself.|The number of seconds in a fixed one-second window.','The same total can be shared evenly or unevenly across trials.','Compare distances from the mean.'),
   reason:opts(1,'Why square deviations in a variance calculation?','Opposing signs cannot cancel the spread.|It forces every variance to one.|It turns counts into time intervals.','Squared deviations contribute nonnegative terms. Equal and opposite errors both contribute.','What happens if signed deviations are simply added?'),
   controls:[['Trial group',ids],['Offset added to every count',['0','1','2']]],trials,film,
   observe(a,b){const values=batches[a].map(x=>x+b),m=mean(values),v=mean(values.map(x=>(x-m)**2));
     return state(a,b,[['Counts in four 1 s trials',values.join(', ')],['Mean count',m],['Descriptive variance',v+' counts²'],['Range',Math.max(...values)-Math.min(...values)]],'Compute the mean squared deviation across the four displayed trials, dividing by four. Adding the same constant shifts every count and its mean equally.','Hold the mean fixed while changing spread. Then shift all counts together.',{values,m,v});},
   paint:({a,b,values,m,v},s)=>['Group '+ids[a]+'   •   offset '+signed(b),'Mean '+m+'    •    variance '+v,row(values,s,values.map((x,k)=>x>m?k:-1),226,false)],
   guide:guide('Two displayed counts are 2 and 6. What is the mean squared deviation using divisor 2?',4,'counts²','Both counts are two from the mean, giving squared deviations of four.','Find the mean before squaring.')
 },(i,rev)=>{const n=origin(i,rev,3);
   return specimen('Four equal demonstration windows have event counts '+[n,3*n,3*n,n].join(', ')+'. Compute descriptive variance with divisor four.',
     number(rev?'What is the descriptive variance?':'What is the mean count?',rev?n*n:2*n,rev?'counts²':'counts','The mean is halfway between the two observed count levels. Square each distance from that mean to find variance.','All deviations have equal magnitude.'),
     claim(i,'Adding two to every count does what to variance?','Leaves it unchanged.|Raises it by two.|Doubles it.',0,'The mean rises by two as well. Deviations are unchanged.','Subtract the new mean.'));
 });
 const patterns=[[1,3,9,11],[2,4,10,12],[2,3,10,11]];
 function bin(times,width){return seq(16/width,j=>times.filter(t=>t>=width*j&&t<width*(j+1)).length);}
 lessons(34,{
   title:'Timing hidden by bins',goal:'Compare time bins and demonstrate how distinct event trains can yield the same binned counts.',
   prediction:opts(0,'If two spike trains have identical wide-bin counts, must their exact timings match?','No, events may move within bins.|Yes, the counts encode exact times.|Only if the bin width is printed.','Counting discards the order and positions of events within each bin.','Imagine moving one event without crossing an edge.'),
   reason:opts(1,'What tradeoff comes with a narrower bin?','Finer timing resolution with fewer events per bin on average.|Perfect knowledge of every event time.|A new event for each empty bin.','At fixed duration and total count, more bins reduce the average count per bin.','Compare a fixed record split into more windows.'),
   controls:[['Spike train',ids],['Bin width in ms',['2','4','8']]],trials:[[0,0,'Fine A'],[1,0,'Fine B'],[1,2,'Coarse B'],[0,2,'Coarse A']],film:[[0,0],[1,0],[1,2],[0,2]],
   observe(a,b){const h=2*mark(b),values=patterns[a],counts=bin(values,h),ref=bin(patterns[0],h);
     return state(a,b,[['Spike times in ms',values.join(', ')],['Counts',counts.join(', ')],['A at same width',ref.join(', ')],['Matches A bins?',String(counts)===String(ref)?'Yes':'No']],'Bin from zero to 16 ms, including each left edge and excluding its right edge. Matching counts need not preserve intervals or exact times.','Find the coarsest width where A and B still differ.',{values,h,counts});},
   paint:({a,h,values,counts},s)=>['Train '+ids[a]+'    •    width '+h+' ms','Counts   '+counts.join('  '),raster(values,s,16,range(16/h+1).map(k=>h*k))],
   guide:guide('Events occur at 1, 4, 5 and 7 ms. How many are in [4, 8) ms?',3,'events','Four is included along with five and seven.','The left boundary belongs to this bin.')
 },(i,rev)=>{const n=origin(i,rev,4),shift=i%2?2*n:n;
   return specimen('A synthetic trace lasts '+(4*n)+' ms. It has events at 1 and '+(3*n+1)+' ms. Move the first event to '+shift+' ms. Compare two bins of equal width starting at zero. Include the left edge only.',
     number(rev?'How far did that first event move?':'What is the width of each bin?',rev?shift-1:2*n,'ms','Halve the total duration for each bin. The displacement is the new time minus the original one.','The boundary belongs to the second bin.'),
     claim(i,'Are the two bin counts unchanged by this move?','Yes, the event stays in its bin.|No, the event enters the later bin.|Yes, every time shift preserves bins.',i%2,'A move within the first bin leaves counts intact. A move to its right edge changes both counts.','Compare the new event time with the midpoint.'));
 });
 lessons(41,{
   title:'Signals with opposite signs',goal:'Calculate a net signed input and distinguish upstream activity from the effect of a connection.',
   prediction:opts(2,'How can a stronger positive input lower the net drive?','Its connection has a negative weight.|Every active connection adds a positive amount.|A large signal always reverses its sign.','The sign of a connection determines how a positive activity contributes to this linear sum.','Track the sign of the product.'),
   reason:opts(0,'Why compare weighted contributions rather than raw input sizes?','Connections scale and sign the signals.|The largest raw input always dominates.|Weights affect time alone.','Multiply each input by its own coefficient before adding.','Check both the value and its multiplier.'),
   controls:[['Activity pair',['3, 1','1, 3','2, 2']],['Second weight',['−2','−1','1']]],trials,film,
   observe(a,b){const [x,y]=[[3,1],[1,3],[2,2]][a],w=[-2,-1,1][b],d=2*x+w*y;
     return state(a,b,[['First contribution',2*x],['Second contribution',w*y],['Net input',d]],'A linear toy network receives 2x + wy from two model sources. The sign refers to the effect in this equation. Inputs are arbitrary activity units.','Find a cancellation at nonzero activity.',{x,y,w,d});},
   paint:({x,y,w,d},s)=>['Activities '+x+', '+y+'    •    weights +2, '+signed(w),'Net input '+signed(d),cell(186,156,s)+cell(186,286,s,Gold)+track(220,156,576,218,s,Cyan)+track(220,286,576,235,s,w<0?Rose:Gold)+chip(363,139,125,signed(2*x))+chip(363,311,125,signed(y*w),Gold)+port(630,225,d,Gold)],
   guide:guide('Inputs 4 and 3 have weights +2 and −1. What net input arrives?',5,'model units','Eight and negative three sum to five.','Multiply before adding.')
 },(i,rev)=>{const n=origin(i,rev,4),v=n+2;
   return specimen('Activities '+n+' and '+v+' have connection weights +3 and −1. Their signed contributions are added.',
     number(rev?'What is the new net input if the second weight is set to zero?':'What is the original net input?',rev?3*n:3*n-v,'model units','Use three times the first activity and subtract the second only while its negative link is present.','Keep the sign attached to the connection.'),
     claim(i,'Which effect does the negative link have at the original input?','It reduces the total.|It increases the total.|It has no effect.',0,'The second activity is positive and the weight is negative.','Check the signs of the factors.'));
 });
 lessons(42,{
   title:'Echoes in a feedback loop',goal:'Trace a recurrence with a fixed external input and memory from the previous step.',
   prediction:opts(1,'Which feature makes this model recurrent?','Its earlier output returns as an input.|The plot repeats a color.|It must fire periodic spikes.','A recurrent connection carries information between successive states.','Identify the loop in the update.'),
   reason:opts(1,'Why can the response persist after external input vanishes?','The stored response feeds the next update.|All earlier inputs are replayed externally.|Persistence proves growth.','A nonzero state can continue through feedback even while it shrinks.','Set the new contribution to zero.'),
   controls:[['Feedback gain',['0','0.5','1']],['Drive each tick',['0','1','2']]],trials,film,
   observe(a,b){const g=a/2,x=[8];for(let k=0;k<4;k++)x.push(g*x[k]+b);
     return state(a,b,[['Starting value',8],['Values',chain(x)],['Final value',x[4]]],'At each tick multiply the previous value by the gain and add the fixed drive. The initial value is eight. There is no threshold or reset.','Find a persistent pattern with no drive, then add drive.',{x,g});},
   paint:({g,x,b},s)=>['Feedback '+g+'    •    drive '+b,'After four ticks   •   '+x[4],trace(s,x,{color:Violet})],
   guide:guide('Start at 8. Each tick retain half and add 1. What is the state after two ticks?',3.5,'model units','The first tick gives five and the second gives 3.5.','Carry the first result forward.')
 },(i,rev)=>{const n=origin(i,rev,3),d=i%2?2:1;
   return specimen('Starting state '+(8*n)+'. At each tick the next state is half its previous value plus '+d+'.',
     number(rev?'What remains after three ticks?':'What remains after two ticks?',rev?n+1.75*d:2*n+1.5*d,'model units','Propagate each earlier input through one additional factor of a half at the next tick.','Apply the drive at every tick.'),
     claim(i,'If two starting values differ by one unit, how does their gap change each tick?','It halves.|It doubles.|It gains the drive each time.',0,'The common drive cancels when subtracting the two recurrences.','Track only the difference.'));
 });
 const gains=[.5,-.5,-1,-1.5];
 lessons(43,{
   title:'Rest after a disturbance',goal:'Distinguish alternating sign from growth or decay of an isolated linear mode.',
   prediction:opts(0,'Does a sign change on every tick imply instability?','No, the magnitude might shrink.|Yes, every oscillation grows.|No, negative gains guarantee convergence.','The sign controls alternation. The multiplier magnitude controls decay or growth for this scalar model.','Compare successive absolute values.'),
   reason:opts(0,'Which condition makes every initial displacement approach zero here?','Absolute gain below one.|Any negative gain.|Gain exactly one.','A constant multiplier smaller than one in magnitude shrinks a nonzero displacement on every tick.','Separate bounded behavior from convergence.'),
   controls:[['Gain',['0.5','−0.5','−1','−1.5']],['Initial displacement',['1','2','4']]],trials:[[0,0,'Direct decay'],[1,0,'Alternating decay'],[3,0,'Growing oscillation']],film:[[0,0],[1,0],[2,0],[3,0]],
   observe(a,b){const g=gains[a],v=seq(5,j=>mark(b)*g**j);
     return state(a,b,[['Displacements',chain(v)],['Magnitude at tick four',Math.abs(v[4])],['Pattern',['Decays','Alternates and decays','Alternates at fixed size','Alternates and grows'][a]]],'One signed displacement is multiplied by a constant gain each tick. A gain of −1 stays bounded but does not return to rest for a nonzero start.','Compare two alternating traces with very different envelopes.',{g,v});},
   paint:({g,v},s)=>['Gain '+g+'    •    start '+v[0],'Final magnitude '+Math.abs(v[4]),trace(s,v,{color:g<0?Gold:Cyan})],
   guide:guide('A displacement starts at 8 and is multiplied by −0.5 twice. What is its final magnitude?',2,'model units','The values are eight, negative four and positive two.','The sign alternates twice.')
 },(i,rev)=>{const n=origin(i,rev,3),g=gains[i%3+1];
   return specimen('Start at displacement '+(4*n)+'. Multiply by '+g+' every tick. No other terms enter.',
     number(rev?'What is the magnitude after two ticks?':'What is the magnitude after one tick?',rev?4*n*g*g:4*n*Math.abs(g),'model units','Use the absolute multiplier for each step when tracking magnitude.','Two steps square the gain.'),
     claim(i,'Which pattern follows?','Alternating decay.|Constant-magnitude oscillation.|Growing oscillation.',i%3,'The gain is negative. Compare its magnitude with one.','A bounded oscillation need not approach zero.'));
 });
 const couplings=[.5,1,1.5];
 lessons(44,{
   title:'The exchanging pair',goal:'Check whether a two-unit recurrence decays, persists or grows while moving between channels.',
   prediction:opts(1,'A response moves from one channel to the other every tick. How can we test whether it tends to rest?','Track its magnitude across successive visits.|Observe only which channel is active.|Count the number of channels.','A moving response can decay, persist or grow. Its amplitude distinguishes these cases.','Compare the first channel after two ticks.'),
   reason:opts(1,'What keeps a simultaneous two-unit update correct?','Read both old states before writing either new one.|Pass the new first state immediately to the second.|Add both previous inputs to both units.','A sequential overwrite would change the intended map.','Which time index appears on the right side?'),
   controls:[['Shared gain',['0.5','1','1.5']],['Starting amplitude',['1','2','4']]],trials,film,
   observe(a,b){const g=couplings[a],pairs=[[mark(b),0]];
     for(let k=0;k<4;k++){const [x,y]=pairs[k];pairs.push([y*g,x*g]);}
     return state(a,b,[['First channel',chain(pairs.map(p=>p[0]))],['Second channel',chain(pairs.map(p=>p[1]))],['Two-tick multiplier',g*g],['Envelope',['Shrinks','Persists','Grows'][a]]],'Next A = gain × old B and next B = gain × old A. The active channel alternates. The amplitude after a round trip scales by gain squared. These are signed model activities.','Compare a decaying exchange with a persistent oscillation.',{pairs,g});},
   paint:({g,pairs},s)=>['Shared gain '+g+'   •   initial '+pairs[0][0],'A and B on ticks zero through four',pairs.map((p,k)=>{
     const x=158+121*k;
     return chip(x,152,111,p[0],p[0]?Cyan:Gray)+chip(x,289,111,p[1],p[1]?Gold:Gray)+(k?arrow(x-100,k%2?187:254,x-25,k%2?254:187,Violet,4):'');
   }).join('')+tag(62,162,'A')+tag(62,299,'B',Gold)+scan(146,355,480,s)],
   guide:guide('The active amplitude starts at 8 in A. Each swap multiplies by 0.5. What amplitude returns to A on tick two?',2,'model units','The first swap sends four to B and the second returns two to A.','Use both transfers.')
 },(i,rev)=>{const n=origin(i,rev,3),k=i%3,g=couplings[k];
   return specimen('At tick zero, A = '+(16*n)+' and B = 0. Each simultaneous update swaps A and B and multiplies each arriving signal by '+g+'. No drive or reset applies.',
     number(rev?'What is the amplitude in A on tick four?':'What is the amplitude in A on tick two?',16*n*g**(rev?4:2),'model units','The signal returns to A on each even tick, acquiring one multiplier on every transfer.','Count all transfers since tick zero.'),
     claim(i,'How does this exchange behave?','Returns toward zero.|Persists without decay.|Grows on each exchange.',k,'Compare the magnitude gained in one round trip with one.','Look past the alternating active channel.'));
 });
 const compass=['East','North','West','South'];
 const points=[[1,0],[0,1],[-1,0],[0,-1]];
 const heading=(x,y)=>x||y?decimal((Math.atan2(y,x)*180/Math.PI+360)%360,1)+'°':'Undefined';
 function dial(s,x,y,reference){
   const radius=109,norm=Math.hypot(x,y),scale=norm?radius/norm:0;
   return panel(131,84,538,279)+dot(400,223,radius,'#0a1225',Slate,4)+
     line(262,223,538,223,Gray,3)+line(400,106,400,340,Gray,3)+
     tag(220,234,'W')+tag(580,234,'E')+tag(400,109,'N')+tag(400,361,'S')+
     (reference===undefined?'':diamond(400+points[reference][0]*94,223-points[reference][1]*94,14,Gold))+
     (norm?track(400,223,400+x*scale,223-y*scale,s,Cyan):dot(400,223,16+s.glide*8,Deep,Rose,4));
 }
 lessons(51,{
   title:'The direction dial',goal:'Relate a channel’s preferred direction to a synthetic cosine tuning curve and ambiguous responses.',
   prediction:opts(1,'Can a single directional channel give the same expected response to different angles?','Yes, distinct directions may be equally far from its preference.|No, every response fixes one angle.|Only if the channel never responds.','A symmetric tuning curve gives equal readings on opposite sides of the preferred angle.','Compare north and south for an east preference.'),
   reason:opts(2,'What does a tuning curve describe here?','Expected activity as the stimulus direction changes.|Every individual spike time.|The order in which trials must run.','A mean response can vary systematically across stimuli while individual responses vary.','Which quantity appears on the response axis?'),
   controls:[['Preference',compass],['Stimulus',compass]],trials,film,
   observe(a,b){const k=(b-a+4)%4,v=4+4*[1,0,-1,0][k];
     return state(a,b,[['Smaller angle gap',[0,90,180,90][k]+'°'],['Expected rate',v+' Hz']],'In this toy channel the expected rate is 4 + 4 cos(angle gap) Hz. East is zero degrees and angles increase toward north. Gold marks preference. Cyan shows the stimulus.','Find two distinct stimuli with the same expected response.',{v});},
   paint:({a,b,v},s)=>[compass[a]+' preference   •   '+compass[b]+' cue','Expected rate '+v+' Hz',dial(s,...points[b],a)],
   guide:guide('An east-preferring channel follows 4 + 4 cos(gap) Hz. For a north cue, cos(90°) = 0. What rate is expected?',4,'Hz','The cosine term vanishes, leaving the baseline.','A right angle is one quarter turn.')
 },(i,rev)=>{const n=origin(i,rev,4);
   return specimen('An artificial east-preferring channel has expected count '+(3*n)+' + '+n+' cos(gap). For east, north and west the cosines are 1, 0 and −1 respectively. Include a fourth direction in the comparison. South lies 90° clockwise from east.',
     number(rev?'How far apart are the expected east and west counts?':'What is the expected east count?',rev?2*n:4*n,'events',
       rev?'East and west have opposite deviations from the same baseline.':'For east, the cosine is one. Add the full gain to the baseline.',
       rev?'Evaluate the cosine term for both directions.':'Use the cosine given for east.'),
     claim(i,'Which two directions give the same expected count?','North and south.|East and north.|East and west.',0,
       `North and south are both perpendicular to east. Each has cosine zero and an expected count of ${3*n}.`,
       'Compare the smaller angle from east to each of the four directions.'));
 });
 const vectors=[[6,1,2,1],[3,6,3,2],[5,5,1,1],[2,2,2,2]];
 lessons(52,{
   title:'Four weighted arrows',goal:'Combine directional responses as a vector and detect when its angle is undefined.',
   prediction:opts(0,'What happens when two equally weighted channels point in opposite directions?','Their vector contributions cancel.|They produce a double-length arrow.|They create a perpendicular arrow.','Opposite unit vectors sum to zero with equal weights.','Give one axis a positive and a negative direction.'),
   reason:opts(1,'Why can total activity be high but the direction undefined?','All directional components may cancel.|Every large activation points east.|A larger total forces a unique angle.','A zero resultant vector has no direction even when individual responses are positive.','Compare both opposing pairs.'),
   controls:[['Pattern',['East','North','Diagonal','Balanced']],['Extra east activity',['0','2','4']]],trials:[[3,0,'Cancellation'],[3,1,'Break tie'],[2,0,'Diagonal']],film,
   observe(a,b){const weights=[...vectors[a]];weights[0]+=2*b;
     const [e,n,w,s]=weights,x=e-w,y=n-s;
     return state(a,b,[['Weights E, N, W, S',weights.join(', ')],['Vector x, y',x+', '+y],['Decoded angle',heading(x,y)]],'Sum each cardinal unit vector times its response. East minus west gives x and north minus south gives y. The arrow displays direction at a fixed length. Angles are measured counterclockwise from east.','Find the zero vector and compare it with a small directed response.',{x,y});},
   paint:({a,b,x,y},s)=>['Pattern '+(a+1)+'   •   extra east '+2*b,'Vector ('+x+', '+y+')   •   '+(x||y?heading(x,y):'No direction'),dial(s,x,y)],
   guide:guide('If east and west have weights 7 and 2, what is the horizontal component?',5,'response units','Subtract west from east.','East is positive horizontal.')
 },(i,rev)=>{const n=origin(i,rev,3),k=i%3,x=(k===1?0:n),y=k?2*n:0;
   return specimen('A population gives east, north, west, south weights '+[x+2,y+1,2,1].join(', ')+' in that order. Sum the weighted cardinal unit vectors.',
     number(rev?'What is the squared vector length x² + y²?':'What is the sum of the two net components x + y?',rev?x*x+y*y:x+y,rev?'squared response units':'response units','Subtract opposite channels first. Square the resulting components only for squared length.','Compute horizontal and vertical components independently.'),
     claim(i,'Where does the resultant point?','East.|North.|Between east and north.',k,'One nonzero component gives an axis. Two positive components give the first quadrant.','Check which components vanish.'));
 });
 const folds=[
   [[2,6],[4,5],[1,4]],
   [[1,5],[3,7],[2,8]],
   [[1,3],[2,6],[4,5]]
 ];
 function cross(points,k){
   const training=points.filter((_,i)=>i!==k),t=mean(training.flat()),test=points[k];
   const correct=Number(test[0]<t)+Number(test[1]>=t);
   return {t,correct,test};
 }
 lessons(53,{
   title:'Hold out a pair',goal:'Fit a decision threshold from training pairs and evaluate on a separate fold.',
   prediction:opts(1,'Which examples must stay outside the fit for one validation fold?','The examples being scored in that fold.|Only examples predicted correctly.|Only examples from the first class.','For each fold, its held-out examples cannot inform the fitted rule.','Identify which examples mimic new observations.'),
   reason:opts(0,'Why fit a fresh threshold on each fold?','The training examples change.|The labels should determine the answers afterward.|The evaluation fold should train the rule first.','Rotating the holdout changes which measurements are available for training.','Keep validation data separate during fitting.'),
   controls:[['Data set',ids],['Held-out pair',['1','2','3']]],trials,film,
   observe(a,b){const data=folds[a],out=cross(data,b);
     return state(a,b,[['Pairs (west, east)',data.map(v=>'('+v.join(', ')+')').join(' ')],['Training threshold',out.t],['Held-out responses',out.test.join(', ')],['Correct in this fold',out.correct+' of 2']],'Each pair contains one west then one east response. Train on the other two pairs. Their four-number mean equals the midpoint of class means. Decode east at or above threshold, west below.','Keep the data fixed and rotate the holdout. Compare threshold and errors.',out);},
   paint:({a,b,t,correct},s)=>['Data '+ids[a]+'   •   held out '+(b+1),'Threshold '+t+'    •    '+correct+' correct of 2',folds[a].map((p,k)=>{const x=172+228*k;return tag(x,146,b===k?'Hold out':'Fit',k===b?Gold:Cyan)+chip(x,231,158,p.join(' , '),b===k?Gold:Cyan);}).join('')+scan(138,335,524,s)],
   guide:guide('The two training pairs are (1, 5) and (3, 7). Using their four-number mean, which threshold is fitted?',4,'response units','The four training values total sixteen.','Leave the held-out pair out of the sum.')
 },(i,rev)=>{const n=origin(i,rev,5),z=n+(i%2?1:-1);
   return specimen('Two training pairs are ('+(n-3)+', '+(n+2)+') and ('+(n-1)+', '+(n+2)+'). Use the mean of their four responses as threshold. On a separate trial the response is '+z+'. Predict east at or above threshold, west below.',
     number(rev?'What threshold would result if all training responses increased by 2?':'Which threshold is fitted?',n+(rev?2:0),'response units','The holdout is excluded. A common shift of the training values shifts their mean by the same amount.','Use the training pairs only.'),
     claim(i,'What does the original, unshifted rule predict?','West.|East.|Neither.',i%2,'Compare the held-out value with the original training threshold.','Apply the specified tie rule.'));
 });
 const pairedVotes=[[[5,2],[6,4],[2,3],[4,1]],[[2,5],[3,6],[2,4],[6,2]],[[6,2],[2,6],[4,1],[3,5]]];
 lessons(54,{
   title:'An unseen direction',goal:'Use a fixed binary decoder on repeated held-out observations and report disagreement.',
   prediction:opts(2,'Does a majority of four decoder votes establish the true stimulus direction with certainty?','No, the rule may be wrong.|Yes, a majority proves the stimulus.|Yes, if the counts are integers.','Agreement measures consistency of the predictions. It cannot confirm unknown labels.','What evidence would directly reveal correctness?'),
   reason:opts(0,'Why keep the individual votes?','The winning label hides disagreement.|One vote calibrates probability.|Every minority vote must be an error.','A narrow lead has less observed agreement than a unanimous vote. Neither directly gives a calibrated probability.','Compare a split decision with unanimity.'),
   controls:[['Unseen stimulus',ids],['Observed trials',['2','3','4']]],trials:[[2,0,'Tie'],[2,1,'One more vote'],[2,2,'Four votes']],film,
   observe(a,b){const xs=pairedVotes[a].slice(0,b+2),votes=xs.map(([e,w])=>e>w?'E':'W'),e=votes.filter(x=>x==='E').length,w=xs.length-e,decision=e===w?'Unresolved':e>w?'East':'West';
     return state(a,b,[['Held-out (east, west)',xs.map(p=>'('+p.join(', ')+')').join(' ')],['Votes',votes.join(', ')],['Decision',decision],['Minority count or tied side',Math.min(e,w)]],'The fixed decoder chooses the larger response on each trial. Only unequal pairs are shown. Count trial votes and withhold a decision on a tie. The vote fraction describes agreement only.','Find a case where a conclusion changes as more trials arrive.',{votes,e,w,decision});},
   paint:({a,b,votes,e,w,decision},s)=>['Stimulus '+ids[a]+'   •   '+(b+2)+' trials',decision+'   •   east '+e+'   west '+w,row(votes,s,votes.map((v,k)=>v==='E'?k:-1),221,false)],
   guide:guide('Decoder votes are east, west, east and east. How many votes disagree with the majority?',1,'vote','The single west vote differs from the majority.','Count votes for the other direction.')
 },(i,rev)=>{const n=origin(i,rev,4),k=i%3,e=n+(k===0?2:0),w=n+(k===1?2:0);
   return specimen('On held-out repeats a fixed two-channel decoder picks the larger response in each pair. East exceeds west on '+e+' trials and west exceeds east on '+w+'. No within-trial ties occur.',
     number(rev?'How many additional consecutive east votes are needed to lead by at least '+(2*n)+' votes?':'How many held-out trials were decoded?',rev?2*n+w-e:e+w,'trials','The total sums the two counts. A new east vote increases the signed east lead by one.','Start from the current difference when targeting a lead.'),
     claim(i,'What does the original vote report?','East majority, truth uncertain.|West majority, truth uncertain.|Tie, direction unresolved.',k,'Compare counts and report ties explicitly. Agreement cannot substitute for a known target.','Use only the original votes.'));
 });
 const evidence=(x,y)=>x.map((v,j)=>'('+v+', '+y[j]+')').join(' ');
 lessons(61,{
   title:'Recover a known gain',goal:'Verify a fitting rule on synthetic observations with a known generating parameter.',
   prediction:opts(1,'What makes a parameter recovery check possible here?','The simulator records the generating value.|Every fit must reproduce the truth.|No observations are needed.','A known simulation setting lets us compare an estimate against the value used to generate observations.','What is available in a synthetic example?'),
   reason:opts(2,'Can one perfect recovery establish reliability for all noise levels?','No, test other settings and observation errors.|Yes, one exact match proves it.|Only if there is one input.','Recovery depends on the model, design, noise and estimator.','Which situations were actually checked?'),
   controls:[['True gain',['1','2','3']],['Last reading error',['0','1','−1']]],trials,film,
   observe(a,b){const g=a+1,x=[1,2],y=[g,2*g+[0,1,-1][b]],fit=(y[0]+2*y[1])/5;
     return state(a,b,[['Input, response',evidence(x,y)],['Recovered gain',fit],['Absolute error',decimal(Math.abs(fit-g))]],'The simulator uses response = gain × input. We fit a line through zero by minimizing squared errors. For inputs 1 and 2, divide the first response plus twice the second by five.','Hold the true gain fixed and compare the effect of a known reading error.',{g,fit});},
   paint:({g,fit,b},s)=>['Last reading error '+signed([0,1,-1][b]),'Recovery error '+decimal(Math.abs(g-fit)),bars(s,g,fit,['Known','Fitted'])],
   guide:guide('For inputs 1 and 2 the responses are 3 and 6. Calculate (first + 2 × second) / 5.',3,'gain units','Fifteen divided by five recovers a gain of three.','Give the second reading double weight.')
 },(i,rev)=>{const n=origin(i,rev,4),d=(i%2?1:-1)*5;
   return specimen('A line through zero is fitted at inputs 1 and 2 using (first response + 2 × second response) / 5. Responses are '+n+' and '+(2*n+d)+'. Only the second reading was perturbed.',
     number(rev?'Using the fitted gain, what response is predicted at input 3?':'What is the fitted gain?',(rev?3:1)*(n+2*d/5),rev?'response units':'gain units','Combine the two responses with their stated weights and divide by five. Multiply the fit by a new input for its predicted response.','Separate the fitted gain from the generating value.'),
     claim(i,'Compared with the true gain, the fit is where?','Below.|Above.|Exact.',i%2,'The unperturbed response at input one reveals the true gain.','Compare the observed second response to twice the first.'));
 });
 const scales=[[1,6],[2,3],[3,2],[2,4]];
 lessons(62,{
   title:'Two gains, one curve',goal:'Identify a parameter combination even when the factors cannot be recovered separately.',
   prediction:opts(1,'Two unknown gains act in series without an offset. What can an ideal final readout identify from nonzero inputs?','Their product.|Each gain uniquely.|Their order from multiplication alone.','The final value is the product times input. Several factors can give that same product.','Swap two gains and compare the result.'),
   reason:opts(0,'Why can extra final measurements still fail to identify both gains?','All final predictions can depend only on the same product.|Extra data always fixes every ambiguity.|Input values are irrelevant to all models.','No amount of exact final-only data separates these equivalent parameter pairs.','Write the two stages as one expression.'),
   controls:[['Gains a, b',['1, 6','2, 3','3, 2','2, 4']],['Input x',['1','2','3']]],trials,film,
   observe(a,b){const [first,last]=scales[a],x=b+1,h=first*x,z=h*last;
     return state(a,b,[['Combined gain',first*last],['Intermediate h',h],['Final y',z]],'The model uses h = ax and y = bh. Only final y is observed in the original data. The simulator can also show h to illustrate the missing information.','Keep x fixed. Find two settings with the same final readout and different intermediate values.',{first,last,x,h,z});},
   paint:({first,last,x,h,z},s)=>plan('Gains '+first+' and '+last,['Input','Hidden','Final'],[x,h,z],s,'Series response    •    y = b × a × x'),
   guide:guide('The gains are 2 and 3. What final value follows for input 4?',24,'response units','Two times three times four gives twenty-four.','Use both gains.')
 },(i,rev)=>{const n=origin(i,rev,4);
   return specimen('Model A uses gains (2, '+n+'). Model B uses (1, '+(2*n)+'). In each, the first gain multiplies x, then the second multiplies that result. Input is '+n+'.',
     number(rev?'What is the absolute difference between the two intermediate results?':'What is their common final response?',rev?n:2*n*n,'response units','Intermediate results use only the first gain. Final results use the product.','Keep the two measurement locations separate.'),
     claim(i,'Would more exact final outputs at other x separate A and B?','No, their products agree.|Yes, any larger input separates them.|Yes, multiplication reveals order.',0,'The same product produces the same final response for every input.','Compare the combined coefficients.'));
 });
 const candidateFits=[[0,1],[1,1],[2,0]];
 lessons(63,{
   title:'Beyond the fitted point',goal:'Compare training error and held-out error on the same synthetic response scale.',
   prediction:opts(2,'Two models fit a single input perfectly. Must their predictions match elsewhere?','No, the fitted point may leave many possible curves.|Yes, any perfect fit fixes a line.|Only one model can have zero training error.','A single point cannot determine a line with an unknown slope and intercept.','Try different lines through that point.'),
   reason:opts(1,'Why keep the new point separate until evaluation?','To test predictions outside the fitted sample.|To make every training score worse.|To guarantee the selected model is true.','Tuning on a test point would compromise its role as independent evidence.','Which responses were used to fit?'),
   controls:[['Candidate',['y = x','y = 1 + x','y = 2']],['New input',['2','3','4']]],trials,film,
   observe(a,b){const [c,g]=candidateFits[a],x=b+2,train=Math.abs(c+g-2),pred=c+g*x,target=x+1,err=Math.abs(pred-target);
     return state(a,b,[['Training error',train],['Held-out prediction',pred],['Held-out observation',target],['Held-out error',err]],'The training point is (1, 2). Compare absolute errors on that point and on a separate input. These three candidate rules are fixed before inspection.','Find two equal training errors that diverge on the new point.',{x,train,pred,target,err});},
   paint:({a,x,train,pred,err},s)=>['Model '+ids[a]+'    •    new input '+x,'Held-out prediction '+pred,bars(s,train,err,['Training','Held out'])],
   guide:guide('A model forecasts 7 and a held-out observation is 4. What is the absolute error?',3,'response units','Take the magnitude of the three-unit difference.','Ignore the direction of the miss.')
 },(i,rev)=>{const n=origin(i,rev,4),x=n+1,y=i%2?2:2*x;
   return specimen('A predicts y = 2x. B predicts y = 2 for all x. Both fit (1, 2). At held-out input '+x+' the observed response is '+y+'.',
     number(rev?'What is the squared error of the worse candidate?':'How far apart are the two held-out predictions?',rev?4*n*n:2*n,rev?'squared response units':'response units','One candidate agrees exactly here. The other misses by the separation between predictions. Square the miss for squared error.','Evaluate both at the new input.'),
     claim(i,'Which model is closer on this observation?','A.|B.|Tie.',i%2,'Compare absolute errors at the held-out point. A single observation cannot establish the mechanism.','Use the new observation.'));
 });
 const pairs=[[[2,3],[1,6]],[[2,3],[3,2]],[[2,3],[2,4]]];
 lessons(64,{
   title:'Distinguish the hidden stages',goal:'Exhibit observationally equivalent parameter pairs and identify evidence that can distinguish them.',
   prediction:opts(1,'Two cascades give identical final outputs at every input. What evidence could separate them?','A hidden-stage readout where their predictions differ.|Repeating one identical final value forever.|More decimal places on already exact final values.','A useful comparison needs an observable on which the predictions differ.','Which stage might disagree?'),
   reason:opts(2,'What does an excellent fit to one observable establish?','Agreement on that observable under the tested conditions.|Proof of the unique hidden mechanism.|The absence of any competing model.','Agreement on final output does not identify every internal operation.','Which variables were actually compared?'),
   controls:[['Gain pairs',['(2,3) and (1,6)','(2,3) and (3,2)','(2,3) and (2,4)']],['Input',['1','2','4']]],trials,film,
   observe(a,b){const x=mark(b),h=pairs[a].map(([u])=>u*x),z=h.map((v,i)=>v*pairs[a][i][1]);
     return state(a,b,[['Intermediate A, B',h.join(', ')],['Final A, B',z.join(', ')],['Distinguishing readout',z[0]===z[1]?'Intermediate':'Final']],'Both models multiply input by a first gain, then multiply the hidden response by a second gain. Check whether the disagreement occurs at the hidden stage or only at the final stage.','Find two equivalent final curves. Change x and compare the hidden answers again.',{x,h,z});},
   paint:({a,x,h,z},s)=>['Comparison '+(a+1)+'    •    input '+x,'Hidden stage    →    final readout',h.map((v,k)=>{const y=155+133*k,c=k?Gold:Cyan;return tag(125,y+10,ids[k],c)+chip(271,y,138,v,c)+track(355,y,520,y,s,c)+chip(612,y,138,z[k],c);}).join('')],
   guide:guide('For input 3, two models start with gains 2 and 5. What is the absolute gap between their intermediate values?',9,'response units','The hidden responses are six and fifteen.','Compare the first stage only.')
 },(i,rev)=>{const n=origin(i,rev,4),k=i%2,other=k?[2,n+1]:[1,2*n];
   return specimen('A uses gains (2, '+n+'). B uses gains ('+other.join(', ')+'). Both compute hidden = first gain × input, then final = second gain × hidden. Use input '+n+'.',
     number(rev?'What is the absolute gap at the only stage where these predictions differ?':'What final value does A predict?',rev?n*(k?2:1):2*n*n,'response units','Compute hidden values first and then final values. Compare like stages across the models.','One stage agrees exactly in each case.'),
     claim(i,'Which observation distinguishes them here?','Intermediate response alone.|Final response alone.|Neither observation.',k,'Matching products conceal distinct intermediate gains. Matching first gains can instead conceal a later difference.','Compare the first gains and then their products.'));
 });
})(typeof window==='undefined'?globalThis:window);
