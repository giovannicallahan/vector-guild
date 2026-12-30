/* Statistical Modeling • Synthetic station records, explicit targets and deterministic diagnostics. Each mission is a deterministic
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
   const id='stationLab'+key+f.beat+(f.intro?'i':'w');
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
   const id='U12-P03-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Statistical Modeling',experiment,draw,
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
 function mast(x,y,s,c){
   return poly([[x-18,y],[x,y-108],[x+18,y]],'#304469',Gray,3)+line(x-25,y-78,x+25,y-78,White,4)+
    dot(x,y-108,14,Deep,c,4)+dot(x,y-108,4,c)+
    many(2,j=>curve(seq(8,k=>{const a=(k-3.5)*.26,r=22+12*j+8*s.glide;return [x+r*Math.cos(a),y-108+r*Math.sin(a)];}),c,3));
 }
 function network(s,counts,labels){
   return poly([[0,260],[150,182],[375,276],[614,190],[800,257],[800,390],[0,390]],'#14394d')+
     counts.map((n,j)=>{const x=245+305*j,c=j?Gold:Cyan;
       return mast(x,234,s,c)+tag(x,284,labels[j],White)+
       many(n,k=>rect(x-(n-1)*11+22*k-8,306,16,25,c,4));}).join('')+scan(147,357,506,s);
 }
 function plot(s,series,x0=0,x1=4,y0=0,y1=16){
   const X=x=>142+(x-x0)*520/(x1-x0),Y=y=>310-(y-y0)*190/(y1-y0);
   return panel(77,81,646,282)+axis(125,325,558,225)+
     series.map(([pts,c,style])=>{const ps=pts.map(([x,y])=>[X(x),Y(y)]);
       return (style!=='points'?curve(ps,c,4):'')+(style!=='line'?ps.map(([x,y])=>c===Gold?diamond(x,y,12,c):dot(x,y,12,c,Deep,2)).join(''):'');}).join('')+
     line(142+s.glide*520,105,142+s.glide*520,319,'#eeeefc66',3)+tag(400,355,'Index →',White);
 }
 function regress(xs,ys){
   const x=mean(xs),y=mean(ys),ss=sum(xs.map(v=>(v-x)**2));
   const slope=sum(xs.map((v,j)=>(v-x)*(ys[j]-y)))/ss;
   return {slope,base:y-slope*x};
 }
 function fitted(s,xs,ys,r,ylim=22){
   const last=xs[xs.length-1];
   return plot(s,[[[[0,r.base],[last,r.base+r.slope*last]],Gold,'line'],[xs.map((x,j)=>[x,ys[j]]),Cyan,'points']],0,last,-3,ylim);
 }
 const solve=(q,v,u,w,h,d=2)=>number(q,decimal(v,d),u,w,h,d===3?.00051:.0051);

 const speech={
   11:'Two stations report from different landscapes.|One sends many more readings.|Which population should this map describe?|Look at who receives each vote.',
   12:'Both gauges report days with rain.|Their observation windows have different lengths.|Choose a count or a daily fraction.|Which outcome answers the planning question?',
   13:'A planner compares two monitoring periods.|Put the earlier period on the left.|Now reverse the direction of comparison.|What happens to the reported change?',
   14:'The council asks about a typical station.|Reports arrive unevenly across the network.|Try assigning weight to each station.|Then let every observation vote instead.',
   21:'Two station reports arrive in one file.|Their averages reflect different sample sizes.|Recover the totals behind those summaries.|Which average describes the combined records?',
   22:'A model gives one station a baseline.|Another station adds an offset.|Swap which station sets the reference.|Do the fitted values move?',
   23:'Three observations suggest a rising line.|Slide the last point upward.|Now change only the middle observation.|Which part of the fitted line moves?',
   24:'A model predicts two station readings.|Read the shared part first.|Then follow each indicator into the prediction.|Which terms survive the comparison?',
   31:'The line makes a prediction.|A measurement appears just above it.|Trace the vertical gap between them.|Which sign belongs to the residual?',
   32:'A distant reading joins the record.|The fitted line begins to turn.|Move the point onto the original trend.|Does distance alone force a change?',
   33:'The same errors return in different orders.|Some alternate above and below zero.|Others linger together on one side.|What does the time order reveal?',
   34:'One reading seems to drive the trend.|Hide each observation in turn.|Refit the line after every omission.|Which change deserves the closest inspection?',
   41:'Two stations start at different levels.|Their trends may also differ.|Compare the gap now and later.|When does the gap itself change?',
   42:'A curved trend passes through the observations.|Take equal steps along the time axis.|Read the change over each step.|Can one slope describe both intervals?',
   43:'A station logs events over time.|A second station operates twice as long.|Compare event counts with observation time.|Which model respects a changing exposure?',
   44:'Choose a model for each monitoring brief.|Some records count repeated events.|Others record a fraction or continuous temperature.|What values could each outcome take?',
   51:'Several observations come from one station.|A new sample draws station labels.|Each selected label brings its readings along.|What happens when one label repeats?',
   52:'A disputed record enters the analysis.|Compare two documented inclusion rules.|Check both against the same decision threshold.|When does the conclusion depend on inclusion?',
   53:'The line estimates a mean response.|One future observation adds another uncertainty.|Compare the two intervals at one point.|Which prediction needs room for individual variation?',
   54:'Stations share information within their own records.|Replay every possible pair of station draws.|Now pretend the individual rows are independent.|How does the spread compare?',
   61:'A result travels without its original script.|Which stations and dates were included?|Which weights and units were chosen?|Rebuild the record behind the number.',
   62:'Stations differ in both elevation and exposure.|An adjustment compares more similar settings.|What other differences might remain?|Decide how far the evidence reaches.',
   63:'Another analyst reruns the same calculation.|An early rounding step changes the result.|Trace each intermediate value in order.|Where do the calculations first diverge?',
   64:'Each station shows a rising signal.|The network changes between observation periods.|Compare pooled records with fixed station weights.|Can both trends describe the same archive?'
 };
 lessons(11,{
   title:'Who gets a vote?',goal:'Identify the population and unit a summary represents.',
   prediction:opts(0,'The question concerns an equally likely station. A sends ninety records and B sends ten. Which stations get equal total weight?','A and B.|Only A counts.|A gets nine times the weight.', 'The unit selected at random is a station. More rows do not buy more station weight.','What is selected?'),
   reason:opts(1,'Could adding a thousand readings at A establish the average for all unobserved stations?','No, coverage would still be incomplete.|Yes, a large file guarantees representation.|Yes, all locations share one value.', 'More records at one site cannot describe sites that were never sampled without additional assumptions.','Distinguish record count from coverage.'),
   controls:[['Ridge reports',['2','4','6']],['Valley reports',['2','4','6']]],trials,film,
   observe(a,b){const n=2+2*a,m=2+2*b;
     return state(a,b,[['Ridge share of records',decimal(100*n/(n+m),1)+'%'],['Ridge share of stations','50%'],['Represented stations','2']],'An estimand is the quantity a question targets. Draw one of two stations uniformly or one record uniformly. The two selections need not give the same station weights.','Find one allocation where both choices agree and one where they differ.',{n,m});},
   paint:({n,m},s)=>['Records   •   '+n+' at Ridge, '+m+' at Valley','Two stations   •   unequal counts allowed',network(s,[n,m],sites)],
   guide:guide('Ridge supplies nine of twelve reports. What percentage belongs to Ridge if one report is chosen uniformly?',75,'%','Nine divided by twelve gives three quarters.','Use reports in the denominator.')
 },(i,rev)=>{const n=origin(i,rev,40,1);
   return specimen('Two stations contribute 500 reports together. A sends '+n+' reports. Each report belongs to one site.',
     number(rev?'How far below equal station weighting is the report share of A?':'What percentage of reports comes from B?',rev?decimal(50-n/5):decimal(100-n/5),rev?'percentage points':'%','Find A’s fraction of the records. Compare it with 50% or take the complement.','Two equal station shares would each be one half.'),
     claim(i,'Which choice targets the typical station by design?','Give each station equal weight.|Choose a report uniformly.|Always choose the busiest station.',0,'The unit of comparison is the station.','Count units of the requested type.'));
 });
 lessons(12,{
   title:'Rainy days or daily chance?',goal:'Define a count or proportion with a meaningful observation window.',
   prediction:opts(1,'A sees six rainy days out of ten. B sees eight out of twenty. Which has the larger observed rainy-day fraction?','A.|B.|They tie.', 'Compare six tenths with eight twentieths. Exposure differs.','Use each station’s observed days.'),
   reason:opts(0,'Why keep days without a reading out of an observed-day denominator?','Their rain status is unknown.|Every missing day is dry.|Every missing day is wet.', 'Observed frequency conditions on observed days. Extending it to all days requires assumptions.','What was actually measured?'),
   controls:[['Rainy days',['2','4','6']],['Observed days',['8','10','20']]],trials,film,
   observe(a,b){const wet=2+2*a,n=[8,10,20][b];
     return state(a,b,[['Rain count',wet],['Dry count',n-wet],['Wet share',100*wet/n+'%']],'Each observed day has one binary outcome. Counts describe how many events occurred. Fractions compare occurrence relative to the available days.','Hold the wet count fixed and change the length of the record.',{wet,n});},
   paint:({wet,n},s)=>[wet+' rainy days out of '+n,'Diamonds mark observed rainy days',
     many(n,j=>{const x=129+j%10*60,y=166+98*Math.floor(j/10);
       return card(x,y,49,61,Gray)+(j<wet?diamond(x,y,13,Gold):dot(x,y,9,Cyan));})+scan(100,354,600,s)],
   guide:guide('A station records five wet days out of twenty observed. Find the percentage wet.',25,'%','Five of twenty is one quarter.','Use the observed denominator.')
 },(i,rev)=>{const n=origin(i,rev,55,1);
   return specimen('A monitoring period has 400 days including 100 with no reading. Of the observed days, '+n+' were wet.',
     number(rev?'What is the greatest possible number of wet days across all days?':'How many observed days were dry?',rev?n+100:300-n,'days','There are 300 observed days. For the upper bound all 100 missing days could have been wet.','Separate missing days from known dry days.'),
     claim(i,'Which wet count is known exactly?','The count among observed days.|The count among missing days.|The total across all days.',0,'Only observed labels are available.','What information did the station report?'));
 });
 lessons(13,{
   title:'Which way is the contrast?',goal:'State a difference with its reference, direction and units.',
   prediction:opts(1,'A measure rises from 12 to 15 mm. What is later minus earlier?', '+3 mm.|−3 mm.|27 mm.','Take the later value first.','Read the stated order.'),
   reason:opts(1,'How does reversing subtraction affect a nonzero contrast?','The sign flips and magnitude stays fixed.|The units disappear.|Both values must rise.', 'A − B equals the negative of B − A.','Think about a directed distance.'),
   controls:[['Earlier in mm',['8','10','12']],['Later in mm',['8','10','12']]],trials,film,
   observe(a,b){const x=8+2*a,y=8+2*b;
     return state(a,b,[['Later minus earlier',signed(y-x)+' mm'],['Earlier minus later',signed(x-y)+' mm'],['Later relative to earlier',signText(y-x)]],'A signed difference in the original unit uses subtraction. A relative percentage change would also divide by a specified nonzero reference.','Reverse the two values. Check both direction and magnitude.',{x,y});},
   paint:({x,y},s)=>['Earlier '+x+' mm   •   later '+y+' mm','Later minus earlier   '+signed(y-x)+' mm',
     summary(s,[['Earlier',x],['Later',y],['Change',signed(y-x)]])],
   guide:guide('A gauge falls from 18 mm to 12 mm. How large is the fall?',6,'mm','Use the magnitude of the change.','Subtract the smaller reading from the larger.')
 },(i,rev)=>{const n=origin(i,rev,31,1),k=i%2;
   return specimen('A period total of 500 mm changes to '+(500+(k?-n:n))+' mm. Define the contrast as later minus earlier.',
    number(rev?'By what percentage of the earlier total did it change, as a magnitude?':'Find the size of this difference.',rev?n/5:n,rev?'%':'mm','Subtract in the specified order. Divide by the original total and multiply by 100 for a relative percentage.','Report size separately from sign.'),
    claim(i,'Which sign belongs to the defined contrast?','Positive.|Negative.|Zero.',k,'A rise has positive sign for later minus earlier.','Check which period is the reference.'));
 });
 lessons(14,{
   title:'Write the council’s question',goal:'Match a decision about a typical station to its explicit target mean.',
   prediction:opts(2,'The council asks for mean reading at an equally selected station, using each site’s own average. Which target fits?','Average the station means equally.|Average all reports regardless of site.|Pick the largest recorded value.', 'The selection gives each site the same vote.','Choose the station before reading its mean.'),
   reason:opts(1,'When can pooled rows disagree with equal-site weighting?','Reporting volumes differ and site means differ.|The two sites have identical means.|Both sites have equal counts.', 'For two sites, unequal weights matter only when the two values being weighted differ.','Inspect both counts and means.'),
   controls:[['Ridge mean in mm',['2','4','6']],['Ridge reports',['2','4','6']]],trials,film,
   observe(a,b){const x=2+2*a,n=2+2*b,pool=(x*n+16)/(n+2);
     return state(a,b,[['Valley mean','8 mm over 2 reports'],['Equal-station mean',(x+8)/2+' mm'],['Pooled record mean',decimal(pool,2)+' mm']],'A uniform station draw gives equal weight to Ridge and Valley. A uniform report draw gives each record equal weight, so multiply each mean by its count before combining.','Hold both station means constant while varying only the number of Ridge reports.',{x,n,pool});},
   paint:({x,n,pool},s)=>['Ridge '+n+' reports   •   Valley two','Pooled reading '+decimal(pool,2)+' mm',network(s,[n,2],[x+' mm','8 mm'])],
   guide:guide('Station means are 3 mm and 9 mm. Find the equal-station target.',6,'mm','Each station has weight one half.','Ignore differences in reporting volume.')
 },(i,rev)=>{const n=mag(i,rev,42),k=i%2;
   return specimen('A council wants the mean for a uniformly chosen station. Ridge has '+(k?3:1)+' report'+(k?'s':'')+' averaging '+decimal(n)+' mm. Valley has '+(k?1:3)+' report'+(k?'':'s')+' averaging '+decimal(n+4)+' mm.',
    number(rev?'What mean would a uniformly chosen report target instead?':'What mean answers the council’s question?',decimal(n+(rev?(k?1:3):2)),'mm','Average station means equally for the council. For the other target, weight each by report count.','Decide what gets one vote.'),
    claim(i,'How does pooling reports compare with the council target?','Higher.|Lower.|Equal.',k,'The larger group gets more weight in the pooled result.','Which site has the larger mean?'));
 });
 lessons(21,{
   title:'Recover the station totals',goal:'Reconstruct a pooled record mean from nonoverlapping group summaries.',
   prediction:opts(0,'Groups contain two and eight records. Their means differ. Can averaging the means equally reproduce the pooled record mean?','No.|Always.|Only if the means are positive.', 'The record counts are unequal, so the group weights differ.','Each report contributes equally to a pooled record mean.'),
   reason:opts(0,'What does count times group mean recover?','The group sum.|The group variance.|The largest value.', 'The arithmetic mean divides the sum by the count.','Undo the division.'),
   controls:[['Ridge reports',['2','4','6']],['Valley reports',['2','4','6']]],trials,film,
   observe(a,b){const n=2*a+2,m=2*b+2,p=(3*n+9*m)/(n+m);
     return state(a,b,[['Ridge sum',3*n+' mm'],['Valley sum',9*m+' mm'],['Reports',n+m],['Pooled mean',decimal(p,2)+' mm']],'Ridge averages 3 mm and Valley 9 mm. Each report belongs to one group. Add group sums and divide by the combined record count.','Find two count combinations that yield the same pooled mean.',{n,m,p});},
   paint:({n,m,p},s)=>['Ridge '+n+'   •   Valley '+m+' reports','Pooled '+decimal(p,2)+' mm',network(s,[n,m],[3*n+' mm sum',9*m+' mm sum'])],
   guide:guide('Two observations average 4 mm. Three more average 9 mm. Find the pooled mean.',7,'mm','The sums are eight and twenty-seven, giving 35 across five records.','Use both group sizes.')
 },(i,rev)=>{const n=mag(i,rev,50),k=i%2;
   return specimen('Two readings average '+decimal(n)+' mm. Six others average '+decimal(n+(k?-4:4))+' mm. The groups do not overlap.',
     number(rev?'If two new readings equal the first group mean, find the updated pooled mean.':'Find the original pooled mean.',decimal(n+(k?-1:1)*(rev?2.4:3)),'mm','Reconstruct each total. The six readings contribute six eighths originally or six tenths after adding two more.','Update both numerator and denominator.'),
     claim(i,'Relative to the first group, the pooled mean is…','Higher.|Lower.|Unchanged.',k,'A weighted average lies between distinct means with positive weights.','Look at the second group.'));
 });
 lessons(22,{
   title:'Choose a reference station',goal:'Decode an indicator coefficient and change the reference without changing predictions.',
   prediction:opts(1,'Mean = 6 + 3I, where I equals one at Valley and zero at Ridge. What is fitted at Ridge?','6.|9.|3.', 'The indicator vanishes at the reference.','Use zero in the formula.'),
   reason:opts(1,'Why can changing the reference flip a coefficient sign?','It reverses the comparison.|The measured data change.|The fitted gap must double.', 'With two levels the difference changes order. The fitted values can remain identical.','Write both subtractions.'),
   controls:[['Valley mean in mm',['4','6','8']],['Reference',['Ridge','Valley']]],trials,film,
   observe(a,b){const y=4+2*a,base=b?y:6,coef=(b?-1:1)*(y-6);
     return state(a,b,[['Reference',sites[b]],['Intercept',base+' mm'],['Other minus reference',signed(coef)+' mm'],['Fitted Ridge and Valley','6, '+y+' mm']],'Use baseline plus coefficient times an indicator for the other station. The baseline changes when you switch reference. The same two means must be recovered.','Reverse the reference without changing the means. Check the new coefficient.',{base,coef});},
   paint:({b,base,coef},s)=>['Reference   •   '+sites[b],'Add offset for the other station',summary(s,[['Base',base],['Offset',signed(coef)],['Other',base+coef]])],
   guide:guide('Ridge is the reference at 7 mm and the Valley coefficient is +4 mm. What is fitted at Valley?',11,'mm','Add the coefficient once.','Valley has indicator one.')
 },(i,rev)=>{const n=mag(i,rev,40),k=i%2;
   return specimen('In millimetres, the fitted value is 30 '+(k?'−':'+')+' '+decimal(n)+' times the indicator for Valley, using Ridge as reference.',
     number(rev?'After recoding, what is the equally weighted mean of both fitted station values?':'Find the fitted mean at Valley.',decimal(30+(k?-n:n)/(rev?2:1)),'mm','Set the Valley indicator to one. This becomes the new baseline when Valley is the reference. For an equal-site mean average this with the original baseline.','A recoding does not alter the underlying means.'),
     claim(i,'With Valley as reference, the Ridge coefficient is…','Negative.|Positive.|Zero.',k,'It is Ridge minus Valley after recoding.','Order matters.'));
 });
 lessons(23,{
   title:'The center and the slope',goal:'Separate slope and intercept in an ordinary least-squares line.',
   prediction:opts(2,'Three equally spaced points sit at indices 0, 1, 2. Raise only the middle reading. With an intercept, what happens to the fitted line slope?','It stays fixed.|It always doubles.|It becomes negative.', 'The centered index for the middle point is zero, so the slope numerator is unchanged.','Compare the two endpoints.'),
   reason:opts(0,'Where must the least-squares line with an intercept pass?','Through the mean index and mean reading.|Through the origin.|Through the first point.', 'The fitted value at the mean index equals the mean response.','This fit minimizes the sum of squared vertical residuals.'),
   controls:[['Middle reading',['5','8','11']],['Last reading',['8','10','12']]],trials,film,
   observe(a,b){const x=[0,1,2],y=[4,5+3*a,8+2*b],r=regress(x,y);
     return state(a,b,[['Readings',y.join(', ')],['Slope per step',r.slope],['Intercept',n3(r.base)],['At index one',n3(mean(y))]],'With three equally spaced indices 0, 1 and 2 the least-squares slope is the endpoint difference divided by two. Anchor the line at the mean reading at index one.','Move only the middle point. Compare the change in fitted height with the change in slope.',{x,y,r});},
   paint:({x,y,r},s)=>['Readings   '+y.join('   •   '),'Fitted slope '+r.slope+' per step',fitted(s,x,y,r,14)],
   guide:guide('At indices 0, 1, 2 the readings are 3, 9, 11. Find the fitted slope with an intercept.',4,'units per step','Endpoint difference is eight over two steps.','This shortcut holds at these three equally spaced indices.')
 },(i,rev)=>{const n=mag(i,rev,24),k=i%2;
   return specimen('For indices 0, 1, 2 the readings are 8, '+decimal(8+n+(k?-3:3))+' and '+decimal(8+2*n)+'. Fit an ordinary least-squares line with an intercept.',
    number(rev?'Find the fitted value at index one.':'Find the slope per step.',decimal(n+(rev?(k?7:9):0)),rev?'units':'units per step','At index one, use the mean reading. For the slope, take half the endpoint difference.','Use the centered index.'),
    claim(i,'The actual middle point is…','Above the fitted line.|Below the fitted line.|Exactly on the fitted line.',k,'The fitted center is the average of the three readings.','Compare the middle with the mean.'));
 });
 lessons(24,{
   title:'Rebuild the fitted contrast',goal:'Recover two predictions and compare them on the same time basis.',
   prediction:opts(0,'A shared trend is added to both station predictions. At the same date, how does that term affect their difference?','It cancels.|It doubles.|It becomes the entire contrast.', 'Subtracting two predictions at the same date removes the shared contribution.','Write out both predictions.'),
   reason:opts(2,'When could different dates matter for a comparison even with a shared slope?','The time terms would differ.|Both time terms vanish automatically.|Site differences are always zero.', 'A between-site comparison at unequal times also includes temporal change.','Check whether dates agree.'),
   controls:[['Valley offset in mm',['−3','0','+3']],['Valley index',['0','2','4']]],trials,film,
   observe(a,b){const offset=3*a-3,t=2*b,R=12,V=8+2*t+offset;
     return state(a,b,[['Ridge at index 2',R+' mm'],['Valley at selected index',V+' mm'],['Selected Valley minus Ridge',signed(V-R)+' mm'],['Same-date contrast',signed(offset)+' mm']],'Fit = 8 mm plus 2 mm per index and the stated offset only for Valley. Ridge uses index 2. Compare the chosen dates, then compare at a common date.','Find a positive selected contrast even with a negative station offset.',{offset,t,R,V});},
   paint:({t,R,V,offset},s)=>['Valley index '+t+'   •   offset '+signed(offset),'Selected values in mm',summary(s,[['Ridge',R],['Valley',V],['V − R',signed(V-R)]])],
   guide:guide('Mean = 5 + 2t + 3I, with I = 1 only at Valley. Predict Valley at t = 4.',16,'mm','Add the base, time contribution and site term.','Substitute both values.')
 },(i,rev)=>{const n=mag(i,rev,35),k=i%2;
   return specimen('Fit in mm = 7 + '+decimal(n)+' times index + 4 times the Valley indicator. Compare Ridge at index 2 with Valley at index '+(k?0:5)+'.',
     number(rev?'Find the absolute difference between the selected signed contrast and the signed contrast at a common date.':'Find the absolute gap between the selected predictions.',decimal(rev?(k?2:3)*n:Math.abs(4+(k?-2:3)*n)),'mm','Use the actual index and indicator for each prediction, then apply the requested comparison.','Ridge has indicator zero.'),
     claim(i,'Compared with the same-date Valley-minus-Ridge contrast, the selected contrast is…','Larger.|Smaller.|Equal.',k,'The station offset is the same at any date. The selected contrast also contains the signed time difference times a positive slope.','Does Valley occur earlier or later?'));
 });
 lessons(31,{
   title:'Above the amber line',goal:'Read a residual as observed minus fitted at the same predictor value.',
   prediction:opts(1,'A gauge records 12 mm. Its fitted reading is 9 mm. What is the residual?','+3 mm.|−3 mm.|21 mm.', 'Observed minus fitted is positive when the point lies above the fit.','Start with the observation.'),
   reason:opts(2,'Why measure the vertical gap here?','The response is on the vertical axis.|The fitted line is always horizontal.|Residuals use perpendicular distance by definition.', 'Ordinary least squares models the response at fixed predictor values.','Keep the same index.'),
   controls:[['Index',['1','2','3']],['Observation in mm',['5','8','11']]],trials,film,
   observe(a,b){const x=a+1,y=5+3*b,yhat=4+2*x;
     return state(a,b,[['Fitted',yhat+' mm'],['Residual',signed(y-yhat)+' mm'],['Squared error',(y-yhat)**2+' mm²']],'The amber line is a fixed prediction of 4 + 2 times index in mm. The raw residual is signed and the squared residual is nonnegative.','Find a zero residual. Move the observation equally far above and below and compare squared errors.',{x,y,yhat});},
   paint:({x,y,yhat},s)=>['Observed '+y+' mm   •   fitted '+yhat+' mm','Residual '+signed(y-yhat)+' mm',
     plot(s,[[[[0,4],[4,12]],Gold,'line'],[[[x,y],[x,yhat]],White,'line'],[[[x,y]],Cyan,'points']])],
   guide:guide('A fitted value is 9 and the observation is 6. What is the squared residual?',9,'units²','The residual is negative three, whose square is nine.','Square the vertical gap.')
 },(i,rev)=>{const n=mag(i,rev,22),k=i%2;
   return specimen('A fixed prediction is 30 mm. The observation is '+decimal(30+(k?-n:n))+' mm.',
    number(rev?'Find the squared residual.':'Find the absolute residual.',decimal(rev?n*n:n),rev?'mm²':'mm','Subtract the prediction and apply the requested transformation.','Squaring changes the units.'),
    claim(i,'The signed residual is…','Positive.|Negative.|Zero.',k,'A point above its prediction has a positive residual.','Use observed minus fitted.'));
 });
 lessons(32,{
   title:'One distant point',goal:'Distinguish an unusual predictor from a case that changes a fitted trend.',
   prediction:opts(0,'A faraway point falls exactly on an existing least-squares line. Must it change the fitted slope?','No.|Yes, distance always changes slope.|Yes, all slopes become zero.', 'The same fit still minimizes the sum with zero extra error at that point.','What error would the old line make there?'),
   reason:opts(2,'What does leverage measure in a line with an intercept?','How unusual the predictor position is within the design.|How large the observed response is by itself.|A confirmed recording error.', 'Leverage depends on predictor positions. Influence on estimates also depends on the response.','Compare points with the same horizontal coordinate.'),
   controls:[['Added index',['3','4','6']],['Offset from old line',['0','2','4']]],trials:[[0,0,'Nearby'],[2,0,'Far but aligned'],[2,2,'Change response']],film,
   observe(a,b){const x=[0,1,2,[3,4,6][a]],y=x.map((t,j)=>4+2*t+(j===3?2*b:0)),r=regress(x,y);
     return state(a,b,[['Added point',x[3]+', '+y[3]],['Original slope',2],['Refit slope',n3(r.slope)],['Change',n3(r.slope-2)]],'The first three readings lie on 4 + 2x. Fit all four with an intercept. Slope is the sum of centered x times centered y divided by the sum of squared centered x. Compare changes before deciding what to check.','Keep the last index far away and move its reading off the old line.',{x,y,r});},
   paint:({x,y,r},s)=>['Extra point   ('+x[3]+', '+y[3]+')','New slope '+n3(r.slope),fitted(s,x,y,r)],
   guide:opts(2,'A distant point changes slope by zero when included. What is supported?','No observed slope influence.|It must be a recording error.|No possible leverage.', 'The observed slope did not move. Leverage can still be high.','Keep the two concepts separate.')
 },(i,rev)=>{const n=mag(i,rev,26),k=i%2;
   return specimen('A fixed set of three readings gives slope 30. With an extra reading, the slope becomes '+decimal(30+(k?-n:n))+'. In a separate refit with a different extra reading it is 31.',
    number(rev?'How far apart are the two refitted slopes?':'How much did the first extra reading change slope, as a magnitude?',decimal(n+(rev?(k?1:-1):0)),'units per step','Read each refit against the same baseline, or compare the two refits for the requested gap.','Use the specified pair.'),
    claim(i,'Which extra reading changes the baseline slope more?','The first.|The second.|They tie.',0,'Absolute slope shifts measure sensitivity here. They do not prove an observation is wrong.','Compare each with 30.'));
 });
 const sequences=[[1,-1,1,-1,1,-1],[1,1,1,-1,-1,-1],[1,1,-1,-1,1,-1]];
 lessons(33,{
   title:'Order of the errors',goal:'Inspect temporal clustering in residuals with identical means and spreads.',
   prediction:opts(1,'Two sets contain exactly the same residuals in different orders. Which diagnostic can distinguish them?','A time plot.|Their mean.|Their sum of squares.', 'A time plot keeps adjacency information. The two summary statistics ignore order.','Which representation preserves dates?'),
   reason:opts(0,'Does a long run of positive residuals prove dependence?','No, it is a reason to investigate.|Yes, chance can never create runs.|No, order can never matter.', 'A run is a clue. A small example alone does not establish a process.','Distinguish a diagnostic from a proof.'),
   controls:[['Sequence',['Alternating','Blocks','Mixed']],['Residual size',['1','2','3']]],trials,film,
   observe(a,b){const v=sequences[a].map(x=>x*(b+1)),changes=v.slice(1).filter((x,j)=>x*v[j]<0).length;
     return state(a,b,[['Ordered residuals',v.join(', ')],['Mean',mean(v)],['Sign changes',changes],['Runs',1+changes]],'A run is a consecutive section of one sign. Count the first block and add one whenever the sign changes. No zeros occur here.','Keep size fixed and compare runs. Then rescale every residual without changing order.',{v,changes});},
   paint:({v,changes},s)=>['Size '+Math.abs(v[0])+'   •   '+(changes+1)+' runs','Residual order in time',plot(s,[[[[0,0],[5,0]],Gold,'line'],[v.map((x,i)=>[i,x]),Cyan]],0,5,-4,4)],
   guide:guide('Residual signs in order are +, +, −, −, +. Count the runs.',3,'runs','Three blocks are separated by two changes.','Start by counting the first sign block.')
 },(i,rev)=>{const n=origin(i,rev,7,1);
   return specimen('A residual sequence repeats the four signs +, +, −, − exactly '+n+' times without gaps.',
    number(rev?'How many transitions between adjacent signs change sign?':'How many sign runs appear?',2*n-Number(rev),rev?'changes':'runs','Each repetition adds a positive and negative block. There is one fewer transition than blocks.','Check the join between repetitions.'),
    claim(i,'Could the same sign totals also come from a single positive block followed by one negative block?','Yes.|No.|Only if there were zeros.',0,'Reordering preserves totals and can change time dependence diagnostics.','The counts do not specify order.'));
 });
 function omit(xs,ys){
   const full=regress(xs,ys),slopes=xs.map((_,j)=>regress(xs.filter((_,k)=>k!==j),ys.filter((_,k)=>k!==j)).slope);
   const changes=slopes.map(x=>Math.abs(full.slope-x));
   return {full,slopes,changes,big:changes.indexOf(Math.max(...changes))};
 }
 lessons(34,{
   title:'Refit without one reading',goal:'Identify the observation whose omission most changes a fitted slope.',
   prediction:opts(2,'A trend changes most when one observation is hidden. What does this show?','The trend is sensitive to that observation.|The observation must be false.|It should be discarded without review.', 'Influence motivates a data and model review. It does not establish measurement error.','Distinguish consequence from cause.'),
   reason:opts(1,'Why refit after each omission?','All remaining readings determine the new trend.|Only the omitted residual matters.|The slope is fixed before any data arrive.', 'The least-squares means and centered sums can all change.','Recompute the fit using the remaining points.'),
   controls:[['Raised endpoint',['Index 0','Index 3']],['Extra reading units',['2','4','6']]],trials,film,
   observe(a,b){const x=[0,1,2,3],y=x.map(t=>8+2*t+(t===3*a?2*(1+b):0)),m=omit(x,y);
     return state(a,b,[['Readings at 0–3',y.join(', ')],['Full slope',n3(m.full.slope)],['Slopes omitting 0–3',m.slopes.map(n3).join(', ')],['Largest shift at index',m.big]],'Each refit hides one point, then fits an intercept and slope to the rest. Compare the absolute change from the full slope, not the steepest refitted line. No source data is removed.','Switch which endpoint is raised. Does the largest shift move to the other end?',{x,y,...m});},
   paint:({x,y,full,big},s)=>['Readings   '+y.join('   •   '),'Largest slope shift at index '+big,fitted(s,x,y,full)],
   guide:opts(1,'A full slope of 4 becomes 1 without A or 6 without B. Which omission changes it more?','A.|B.|They tie.', 'The absolute changes are three and two.','Use absolute shifts.')
 },(i,rev)=>{const n=mag(i,rev,31),k=i%2;
   return specimen('The full slope is 30. Refits omitting A, B or C separately give '+decimal(30+(k?1:n))+', '+decimal(30-(k?n:1))+' and 32 respectively.',
     number(rev?'Find the range of the three refitted slopes.':'What is the largest absolute shift from the full slope?',decimal(n+(rev?(k?2:1):0)),'units per step','Compare all refits to 30 for influence. Subtract minimum from maximum for the range.','A refit below the original can dominate.'),
     claim(i,'Which observation deserves review for the greatest slope sensitivity?','A.|B.|C.',k,'The largest absolute shift flags a record for inspection.','Do not assume the record is wrong.'));
 });
 lessons(41,{
   title:'When the gap grows',goal:'Interpret a station-by-time interaction as a difference of slopes.',
   prediction:opts(2,'Station lines are parallel with different intercepts. Is a slope interaction needed to describe this exact pair?','No.|Yes, any gap means an interaction.|Only if both rise.', 'Parallel lines have the same slope. A station offset can describe the vertical gap.','Check whether the gap changes over time.'),
   reason:opts(0,'Why report the time index with a station contrast when slopes differ?','The contrast varies with time.|The fitted slopes vanish.|Time changes the units.', 'A station-by-time term contributes a different amount at every index.','Compare two dates.'),
   controls:[['Second slope',['1','2','3']],['Index',['0','2','4']]],trials,film,
   observe(a,b){const s2=a+1,t=2*b,d=2+(s2-2)*t;
     return state(a,b,[['Ridge',4+2*t],['Valley',6+s2*t],['Valley minus Ridge',signed(d)],['Interaction',signed(s2-2)+' per step']],'Ridge starts at four and gains two per step. Valley starts at six. The interaction is Valley slope minus Ridge slope. Add its contribution to the initial gap of two.','Find parallel lines, then try a pair whose ordering reverses.',{s2,t,d});},
   paint:({s2,t,d},s)=>['Slopes   2 and '+s2+'   •   index '+t,'Valley minus Ridge   '+signed(d),
     plot(s,[[[[0,4],[4,12]],Cyan],[[[0,6],[4,6+4*s2]],Gold],[[[t,4+2*t],[t,6+s2*t]],White,'line']],0,4,0,20)],
   guide:guide('A increases by 2 units per step and B by 5. By how much does B minus A increase each step?',3,'units per step','Subtract the slopes.','The starting gap does not affect this rate.')
 },(i,rev)=>{const n=mag(i,rev,25),k=i%2;
   return specimen('A starts at 2 and B at 6. Their per-step slopes are '+decimal(k?2+n:2)+' and '+decimal(k?2:2+n)+' respectively.',
     number(rev?'What is the magnitude of the change in B minus A over three steps?':'Find the absolute difference in slopes.',decimal(n*(rev?3:1)),rev?'units':'units per step','The signed gap changes by the slope difference each step.','Use the magnitude of the change, not the final gap.'),
     claim(i,'How does signed B minus A change over time?','It increases.|It decreases.|It stays fixed.',k,'The slope of B minus A is slope B minus slope A.','Which slope is larger?'));
 });
 lessons(42,{
   title:'Equal steps on a curve',goal:'Recognize curvature by comparing changes over equal intervals.',
   prediction:opts(1,'At equally spaced indices, fitted readings are 1, 4, 9. Can one straight line match all three exactly?','No.|Yes.|Only with a larger intercept.', 'Adjacent changes are three and five. One line requires the same change at equal spacing.','Compare increments.'),
   reason:opts(1,'Why be cautious about projecting a fitted curve far outside the observed range?','Its shape there is an untested assumption.|A perfect short fit guarantees distant values.|A curve is always linear outside.', 'Data in one range do not establish the behavior beyond it.','Locate where observations exist.'),
   controls:[['Quadratic coefficient',['0','0.5','1']],['Starting index',['0','1','2']]],trials,film,
   observe(a,b){const q=a/2,y=seq(5,t=>2+t+q*t*t),first=y[b+1]-y[b],second=y[b+2]-y[b+1];
     return state(a,b,[['Fitted sequence',y.join(', ')],['First step',first],['Second step',second],['Difference of changes',second-first]],'The curve is 2 + t + qt². Each pair of unit steps has a second difference of 2q. A constant slope gives zero.','Change the starting index and check which difference stays fixed.',{q,y,first,second});},
   paint:({q,b,first,second},s)=>['Curve coefficient '+q+'   •   start '+b,'Changes   '+first+' then '+second,
     plot(s,[[seq(41,j=>[j/10,2+j/10+q*j*j/100]),Cyan,'line'],[seq(3,j=>[b+j,2+b+j+q*(b+j)**2]),Gold,'points']],0,4,0,23)],
   guide:guide('Fitted values are 2, 6, 14 at three successive indices. What is the second difference?',4,'units','Changes are four and eight, differing by four.','Subtract the first step from the second.')
 },(i,rev)=>{const n=mag(i,rev,22),k=i%2;
   return specimen('Readings at equal steps are 10, 60 and '+decimal(110+(k?-n:n))+'.',
     number(rev?'Find the predicted next increment if the same second difference persists.':'Find the magnitude of the second difference.',decimal(rev?50+(k?-2:2)*n:n),rev?'units per step':'units','Subtract the two increments. A continuation with constant second difference adds that signed change to the latest increment.','The extrapolation is conditional.'),
     claim(i,'Which pattern is present?','Increasing increments.|Decreasing increments.|Constant increments.',k,'Compare adjacent changes, independent of the starting level.','The readings can increase even while increments shrink.'));
 });
 lessons(43,{
   title:'More time, more events',goal:'Model expected counts with exposure and a positive rate.',
   prediction:opts(1,'A counter runs twice as long at the same event rate. What happens to its expected count?','It doubles.|It halves.|It cannot exceed one.', 'Expected count equals rate times exposure.','Separate counts from rates.'),
   reason:opts(1,'Why might a Poisson model need revision?','Count variation may exceed the modeled mean.|It requires all counts to be fractions.|Positive expectation forbids zero observations.', 'Conditional mean equals variance under a Poisson law. Extra variation calls for checks.','Inspect variation at comparable rates and exposures.'),
   controls:[['Expected events per hour',['0.5','1','2']],['Exposure in hours',['2','4','8']]],trials,film,
   observe(a,b){const rate=mark(a)/2,h=mark(b)*2,v=rate*h;
     return state(a,b,[['Expected count',v],['Poisson variance',v],['Expected rate',rate+' per hour']],'A Poisson count model can use log expected count = log exposure + log rate. The exposure offset has coefficient one. Observed counts may differ from their expectations.','Compare cases with equal expected counts but different exposure and rate.',{rate,h,v});},
   paint:({rate,h,v},s)=>[rate+' per hour   •   '+h+' hours','Expected events   '+v,
     many(v,j=>diamond(176+j%8*64,176+Math.floor(j/8)*76,17,Gold))+track(150,321,150+60*h,321,s)],
   guide:guide('The fitted rate is 1.5 events per hour for four hours. Find expected events.',6,'events','Multiply rate and exposure.','The hour units cancel.')
 },(i,rev)=>{const n=origin(i,rev,40,1);
   return specimen('An exposure model predicts '+n+' events in 10 hours. A second window lasts 15 hours at the same rate.',
     number(rev?'What is the expected count across both windows?':'Find the expected hourly rate.',decimal(n*(rev?2.5:.1)),rev?'events':'events per hour','Divide by ten to find the fitted rate. For a combined count multiply by total hours.','Expected counts need not be integers.'),
     claim(i,'How should duration enter a log-rate count model for expected counts?','Use log duration as an offset.|Ignore it.|Use the raw count as duration.',0,'Log exposure adds with fixed coefficient one.','The original scale multiplies exposure by rate.'));
 });
 const families=['Count','Binary','Continuous'];
 lessons(44,{
   title:'Match the outcome scale',goal:'Choose a candidate model and name the assumptions still to be checked.',
   prediction:opts(0,'One yes or no report per station visit gives which outcome type for a visit?','Binary.|Unbounded repeated count.|Continuous height.', 'Each visit yields exactly one of two values.','What can one row contain?'),
   reason:opts(2,'Why inspect the data after choosing a family?','Outcome scale alone cannot establish independence or fit.|The family guarantees correct results.|The choice proves causation.', 'Repeated observations, extra variation or misspecified trends may still matter.','Which assumptions remain untested?'),
   controls:[['Question',['Events in a day','Any event per day','Mean daily temperature']],['Observed days',['4','8','12']]],trials,film,
   observe(a,b){const n=4+4*b,kinds=['Poisson rate','Bernoulli logit','Linear mean'];
     return state(a,b,[['Outcome type',families[a]],['Candidate',kinds[a]],['Observed rows',n],['Illustrative fitted mean', [2.5,.75,14.6][a]]],'A nonnegative event count, a binary response and a continuous measurement need different assumptions. The proposed families are starting points. Check dependence and residual behavior in each case.','Change the number of observed days while preserving the outcome definition. What should guide the family?',{n});},
   paint:({a,n},s)=>[families[a]+' outcomes   •   '+n+' days','Example daily records',
     many(n,j=>{const x=150+100*(j%6),y=167+111*Math.floor(j/6);
       return card(x,y,86,75,Gray)+tag(x,y+10,[1+j%4,j%2,13.5+j/5][a],a?Cyan:Gold);})+scan(126,351,548,s)],
   guide:opts(2,'A station logs the number of distinct showers each hour. Which candidate directly represents this count?','Poisson count model.|Bernoulli for one yes or no only.|A fixed temperature scale.', 'Several events can occur during any hour.','Consider the range of one observation.')
 },(i,rev)=>{const n=origin(i,rev,35,1),k=i%3;
   const scenes=['A count model expects '+n+' events in 10 hours. Predict over 20 hours at the same rate.',
     'There are '+n+' yes outcomes among 500 binary visits. Use the observed fraction for 100 new visits.',
     'The temperature model predicts '+decimal(n/10)+' °C and '+decimal(n/10+4)+' °C at two sites. A common shift adds 3 °C at both.'];
   const asks=rev?['How many events are expected in both windows together?','How many no outcomes are expected on the new visits?','What is the new mean across the two sites?']:['How many events are expected in the new window?','How many yes outcomes are expected on the new visits?','Find the original equally weighted mean.'];
   return specimen(scenes[k],
     number(asks[k],decimal([n*(rev?3:2),rev?100-n/5:n/5,n/10+(rev?5:2)][k]),['events','visits','°C'][k],'Match count to exposure, binary expectation to probability times visits, or an additive change to a continuous mean.','Identify the measurement first.'),
     claim(i,'Which candidate matches the individual outcome scale?','A count model with exposure.|A binary probability model.|A continuous mean model.',k,'Repeated events have count support. A single yes or no is binary. Temperature is continuous.','Read what one observation records.'));
 });
 lessons(51,{
   title:'Bring the whole station',goal:'Resample stations with replacement and preserve records within each selected station.',
   prediction:opts(2,'A station is selected twice in a cluster bootstrap draw. How many copies of its whole record belong in that resample?','Two.|One.|None.', 'Drawing with replacement preserves multiplicity. Each copy includes all records from that station.','Count the selections.'),
   reason:opts(0,'Why draw whole independent stations rather than treating every row as independent?','Observations within a station may be related.|Every station must have identical temperatures.|Repeating a station adds new evidence.', 'The resample retains the observed within-station structure. It relies on an appropriate independent sampling unit.','Which observations travel together?'),
   controls:[['First station',sites],['Second station',sites]],trials,film,
   observe(a,b){const counts=[2,3,5],means=[4,7,10],N=counts[a]+counts[b],v=(means[a]+means[b])/2;
     return state(a,b,[['Original row counts','2, 3, 5'],['Original means','4, 7, 10'],['Rows in partial draw',N],['Mean of selected means',v]],'These are the first two draws with replacement from Ridge, Valley and Coast. The target weights each selected station equally, even with unequal row counts. A complete resample for three stations would draw a third.','Select the same station twice and check how many original rows appear with multiplicity.',{counts,N,v});},
   paint:({a,b,counts,N},s)=>['First two draws   •   '+N+' rows','Each draw carries a whole history',network(s,[counts[a],counts[b]],[sites[a],sites[b]])],
   guide:guide('A station with six rows is drawn twice in a bootstrap sample. How many rows does it contribute?',12,'rows','Both copies count.','Multiply rows per station by selections.')
 },(i,rev)=>{const n=origin(i,rev,8,1);
   return specimen('Station A has '+n+' rows and B has '+(n+3)+' rows. A two-station resample draws B twice.',
    number(rev?'How many rows would two independent repeats of this same B,B draw contain in total?':'How many rows are in this resample?',(n+3)*(rev?4:2),'rows','Both draws select all B rows. Duplicate draws duplicate the cluster as a unit.','Follow B only.'),
    claim(i,'Does drawing B twice create two newly observed stations?','No, these are copies.|Yes, fully new sites.|Only if B is larger.',0,'Resampling explores sampling variation using the observed stations.','Separate simulated draws from field observations.'));
 });
 lessons(52,{
   title:'A disputed reading',goal:'Test a conclusion under two documented inclusion choices.',
   prediction:opts(0,'A mean crosses a planning threshold only when a disputed reading is included. How should the finding be described?','Sensitive to inclusion.|Unchanged under both rules.|Proof the reading is false.', 'The decision varies under plausible specifications. It does not establish why the reading differs.','Compare decisions under both rules.'),
   reason:opts(1,'Why record the inclusion rule before comparing outcomes?','To reduce choosing the rule for a preferred answer.|To force every estimate to agree.|To guarantee the data are perfect.', 'A documented rule makes the decision auditable. Sensitivity analysis still compares alternatives.','Which choice could bias reporting?'),
   controls:[['Disputed reading',['8','12','16']],['Planning threshold',['9','10','11']]],trials,film,
   observe(a,b){const x=8+4*a,t=9+b,m=(24+x)/4;
     return state(a,b,[['Mean of three accepted readings',8],['Including disputed',m],['Action at or above threshold',t],['Decision changes',m>=t?'Yes':'No']],'Three accepted values are 6, 8 and 10. Compare the mean with and without one disputed value. An action occurs when the mean reaches or exceeds the chosen threshold.','Find a case where equality changes the decision and another where both rules agree.',{x,t,m});},
   paint:({t,x,m},s)=>['Extra '+x+'   •   threshold '+t,'Two prespecified inclusion rules',summary(s,[['Without',8],['With',m],['Action',m>=t?'Changes':'Same']])],
   guide:guide('Two accepted readings average 5. Adding a reading of 11 produces what mean?',7,'units','The sum is twenty-one over three readings.','Recover the original sum first.')
 },(i,rev)=>{const n=mag(i,rev,30),k=i%2;
   return specimen('Three accepted readings average 20 units. One additional disputed reading is '+decimal(20+4*n)+'. The action threshold is at least '+decimal(20+n+(k?1:-1))+' units.',
    number(rev?'How much does inclusion change the estimate?':'Find the mean with the additional reading.',decimal(n+(rev?0:20)),'units','The disputed value receives one quarter of the combined weight. Compare the result with the original mean.','The original sum covers three readings.'),
    claim(i,'Does inclusion change the action?','Yes.|No.|The two means are identical.',k,'Apply the stated lower threshold separately to the original and combined means.','Count equality as meeting the rule.'));
 });
 lessons(53,{
   title:'A mean or a future reading?',goal:'Distinguish an interval for a fitted mean from an interval for a new response.',
   prediction:opts(0,'With independent new noise of positive variance, which usual linear-model interval is wider at the same index and level?','A prediction interval for one new reading.|A confidence interval for the mean.|Always equal.', 'Individual prediction adds the variation of a new observation to uncertainty in the fitted mean.','What uncertainty does an individual add?'),
   reason:opts(1,'Why add variance terms in this example?','The two error sources are independent.|Their standard deviations always add directly.|Prediction has no new noise.', 'Independent errors have zero covariance, so their variances add.','Square each standard deviation first.'),
   controls:[['Mean standard error',['1','2','3']],['New noise standard deviation',['2','3','4']]],trials,film,
   observe(a,b){const se=a+1,s=b+2,m=2*se,p=2*Math.hypot(se,s);
     return state(a,b,[['Fitted center',20],['Mean half-width',m],['Prediction half-width',n3(p)],['Prediction range',n3(20-p)+' to '+n3(20+p)]],'Both intervals use a supplied illustrative multiplier of two. For prediction take the square root of the sum of independent variances before multiplying. Exact coverage depends on model assumptions.','Hold mean error fixed and change future noise. Which interval stays the same?',{m,p});},
   paint:({m,p},s)=>['Two intervals centered on 20','Half-widths   '+m+' and '+n3(p),
     [m,p].map((w,j)=>{const y=158+j*118,c=j?Gold:Cyan;
       return tag(127,y+9,j?'New':'Mean',White)+line(455-23*w,y,455+23*w,y,c,9)+dot(455,y,10,White)+
       diamond(455-23*w,y,13,c)+diamond(455+23*w,y,13,c);}).join('')+scan(188,354,496,s)],
   guide:guide('Independent standard deviations are 3 and 4 units. What is the combined standard deviation?',5,'units','The variances sum to twenty-five.','Take the square root after adding squares.')
 },(i,rev)=>{const n=mag(i,rev,12);
   return specimen('A fitted mean has standard error '+decimal(3*n)+' units. Independent future noise has standard deviation '+decimal(4*n)+' units. Use multiplier two.',
    number(rev?'How much wider is the full individual prediction interval than the full mean interval?':'Find the individual prediction half-width.',decimal(n*(rev?8:10)),'units','Combine squared errors for the prediction. Double each half-width to compare full widths.','The supplied multiplier already produces a half-width.'),
    claim(i,'What would make the two widths equal in this model?','Zero future noise.|More future noise.|A different fitted center alone.',0,'Only the added future variance separates these widths.','Inspect the variance terms.'));
 });
 function draws(x,y){
   const means=[x,(x+y)/2,(x+y)/2,y],center=mean(means);
   return {means,center,spread:Math.sqrt(mean(means.map(m=>(m-center)**2)))};
 }
 lessons(54,{
   title:'Every possible station pair',goal:'Compare exact station bootstrap variation with a row-independent calculation.',
   prediction:opts(1,'Two stations each repeat a station-specific value twice. Which resampling keeps that shared structure?','Draw stations and retain both rows each time.|Mix four individual rows independently.|Use only the first station.', 'Within a site both identical records travel together.','What is the independent unit?'),
   reason:opts(2,'Why treat this two-site result only as a demonstration?','Two stations provide little evidence about broader variability.|All possible populations are known.|Copies add independent field sites.', 'Enumeration removes simulation error for this example, but the original sample remains tiny.','Distinguish resampling uncertainty from limited coverage.'),
   controls:[['Ridge reading twice',['2','3','4']],['Valley reading twice',['6','8','10']]],trials,film,
   observe(a,b){const x=2+a,y=6+2*b,d=draws(x,y);
     return state(a,b,[['Means AA, AB, BA, BB',d.means.join(', ')],['Mean of draws',d.center],['Station bootstrap SD',n3(d.spread)],['Independent row bootstrap SD',(y-x)/4]],'A and B are the two station labels. Draw two stations with replacement. Take the standard deviation over the four equally likely means using divisor four. Drawing four rows independently instead divides the individual row spread by two.','Compare how the two spreads change with a larger station gap.',{x,y,...d});},
   paint:({x,y,means,spread},s)=>['Two stations   •   '+x+' and '+y,'Station spread '+n3(spread),
     means.map((m,j)=>chip(163+j*158,226,128,m,j===0||j===3?Gold:Cyan)+tag(163+j*158,154,['AA','AB','BA','BB'][j],White)).join('')+scan(154,340,492,s)],
   guide:guide('Four equally likely resample means are 2, 4, 4 and 6. Find their variance using divisor four.',2,'units²','Squared deviations sum to eight.','Use four equally likely draws.')
 },(i,rev)=>{const n=mag(i,rev,18);
   return specimen('Ridge reports '+decimal(n)+' units twice. Valley reports '+decimal(5*n)+' units twice. Enumerate all ordered pairs of station draws with replacement. Use the full probability distribution.',
    number(rev?'Find the variance of the four means minus the variance from independently drawing four rows with replacement.':'Find the variance of the four equally likely station means.',decimal(n*n*(rev?1:2)),'units²','The variance of an average of independent draws equals the variance of one draw divided by draw count. Station draws count two. Row draws count four.','One draw has two possible values with equal chance.'),
    claim(i,'What explains the smaller row calculation here?','It treats duplicate rows as independent draws.|It creates new stations.|Its input values are less spread out.',0,'The empirical values have the same one-draw spread but the assumed independent sample sizes differ.','Inspect the number of draws.'));
 });
 lessons(61,{
   title:'The missing specification',goal:'Record the data version, eligibility window, weights and units needed for a rerun.',
   prediction:opts(2,'A report gives one network mean and no weighting rule. Which detail can change the result?','How stations with different record counts are weighted.|The report filename alone.|Whether the table has a border.', 'The target may weight stations equally or weight all reports equally.','Which choice changes numerical contributions?'),
   reason:opts(2,'Why preserve a data version along with a model description?','A later correction can alter identical calculations.|A version guarantees no bias.|The input never matters.', 'The same procedure can yield different values on revised inputs.','Separate data changes from method changes.'),
   controls:[['Archive version',['Original','Updated','Later correction']],['Weighting',['Equal stations','Equal rows']]],trials,film,
   observe(a,b){const x=[4,6,8][a],est=b?(x+30)/4:(x+10)/2;
     return state(a,b,[['Ridge, one report',x+' mm'],['Valley, three reports','10 mm each'],['Window','Same four reports'],['Estimate',est+' mm']],'A version changes the single Ridge reading. Equal stations average both site means. Equal rows average all four measurements. A reproducible record includes version, selection, weighting and units.','Change the version without changing weights. Then isolate a change in weights.',{x,est});},
   paint:({a,b,x,est},s)=>['Version '+(a+1)+'   •   '+(b?'equal rows':'equal sites'),'Reported '+est+' mm',network(s,[1,3],[x+' mm','10 mm'])],
   guide:opts(2,'Two reports use different date windows. What should the rerun record?','Exact dates and inclusion boundaries.|Only the larger result.|Only the output unit.', 'A selection rule is part of the calculation.','What determines which rows enter?')
 },(i,rev)=>{const n=mag(i,rev,25);
   return specimen('One station contributes a single '+decimal(n)+' mm reading. Another contributes three readings of '+decimal(n+8)+' mm each. The intended target gives equal weight to stations.',
    number(rev?'An analyst weights rows equally instead. Find that result.':'Find the intended result.',decimal(n+(rev?6:4)),'mm','Write the station means first. Apply either equal station weights or weights proportional to counts.','Do not change the target silently.'),
    claim(i,'Which additional item makes a numerical rerun more traceable?','Exact input archive version.|Only a chart color.|A rounded result alone.',0,'The version identifies which observations were used.','A result alone does not identify the inputs.'));
 });
 lessons(62,{
   title:'What adjustment cannot show',goal:'Separate adjusted association from an intervention claim.',
   prediction:opts(0,'A station difference remains after adjustment for elevation. Does this alone prove that changing the site type would cause that difference?','No.|Yes, adjustment proves causality.|Yes, any difference is causal.', 'Other systematic differences and model assumptions can matter. Adjustment alone cannot identify a causal effect.','Was the exposure assigned as an intervention?'),
   reason:opts(1,'Why compare stations at a common elevation?','It removes the modeled elevation contribution from that comparison.|It controls every possible difference.|It reveals the true causal mechanism.', 'An additive fit holds the included covariate fixed. Other covariates can remain unaccounted for.','Identify which factor appears in the fit.'),
   controls:[['Station gap in units',['2','4','6']],['Modeled elevation contribution',['1','3','5']]],trials,film,
   observe(a,b){const raw=2+2*a,adj=1+2*b;
     return state(a,b,[['Observed gap',raw],['Modeled elevation term',adj],['Adjusted gap',signed(raw-adj)],['Inference','Association only']],'This synthetic additive decomposition writes the observed gap as a fitted station contrast plus an elevation contribution. Subtract the modeled term. An unmeasured difference could remain.','Find an adjustment that reverses the sign. What evidence about causation is still missing?',{raw,adj});},
   paint:({raw,adj},s)=>['Adjusted association only','Other differences can remain',summary(s,[['Raw',raw],['Elevation',adj],['Adjusted',signed(raw-adj)]])],
   guide:guide('A raw contrast of 9 contains a modeled contribution of 5 from elevation. Find the remaining contrast.',4,'units','Subtract five from nine.','Use the additive model.')
 },(i,rev)=>{const n=mag(i,rev,27),k=i%2;
   return specimen('An observational station contrast is 30 units. The fitted elevation contribution is '+decimal(30+(k?n:-n))+' units. A second adjustment would add another 1 unit to that contribution.',
    number(rev?'Find the magnitude of the remaining contrast with the second adjustment.':'Find the magnitude after the first adjustment.',decimal(n+(rev?(k?1:-1):0)),'units','Subtract the contribution from the observed gap, then take its magnitude.','A negative adjusted value still has a positive magnitude.'),
    claim(i,'What conclusion is justified by either adjusted comparison?','An association under the fitted model.|A guaranteed effect of changing the site.|Proof no omitted factors matter.',0,'No causal design or sufficient identification assumptions were given.','What was observed rather than assigned?'));
 });
 lessons(63,{
   title:'A rounding disagreement',goal:'Reproduce a calculation and locate a discrepancy introduced by premature rounding.',
   prediction:opts(1,'Two reruns use identical observations but one rounds every input before averaging. Must the final means agree?','No.|Yes, averaging undoes rounding.|Yes, whenever sample sizes agree.', 'Rounding changes inputs. Errors may reinforce or cancel.','Which values enter the sum?'),
   reason:opts(2,'Why compare intermediate values when reruns differ?','The first divergence identifies a step to inspect.|Only the final rounded output matters.|Matching inputs proves all steps match.', 'A pre-specified rule for precision makes numerical comparisons interpretable.','Trace one step at a time.'),
   controls:[['First reading',['3.1','3.3','3.7']],['Second reading',['4.1','4.3','4.7']]],trials,film,
   observe(a,b){const x=[31,33,37][a]/10,y=[41,43,47][b]/10,p=(Math.round(x)+Math.round(y))/2,q=decimal((x+y)/2);
     return state(a,b,[['Original inputs',x+', '+y],['Exact input mean',q],['Whole inputs mean',p],['Rounded path minus original',signed(decimal(p-q))]],'One analyst averages the supplied decimals. The other rounds each to the nearest whole unit first. Both display the unrounded resulting mean. There are no halfway inputs.','Find two readings whose input errors cancel. Then find two whose errors reinforce.',{x,y,p,q});},
   paint:({x,y,p,q},s)=>['Readings   '+x+' and '+y,'Compare both paths before display',summary(s,[['Original',q],['Rounded',p],['Gap',decimal(Math.abs(p-q))]])],
   guide:guide('Round 3.1 and 5.3 to the nearest whole units first. Find their mean.',4,'units','They become three and five.','Round each input separately.')
 },(i,rev)=>{const n=origin(i,rev,7,1),k=i%2;
   return specimen('Readings are '+decimal(n+.2)+' and '+decimal(n+4+(k?.2:.8))+'. One rerun rounds both inputs to the nearest integer before averaging. The other averages the supplied decimals.',
    number(rev?'Find the mean after rounding the inputs.':'Find the mean using the original inputs.',decimal(n+(k?(rev?2:2.2):2.5)),'units','Compute the path requested. The two rounding errors can cancel when they have opposite signs.','Check whether rounding occurs before averaging.'),
    claim(i,'Do the two unrounded final means agree?','Yes.|No, the rounded-input path is lower.|No, the rounded-input path is higher.',k,'Compare the two input rounding errors together.','Both paths report their means without further rounding.'));
 });
 lessons(64,{
   title:'Two trends, one archive',goal:'Explain a pooled reversal using changing station representation and within-site changes.',
   prediction:opts(1,'Both station means rise, but reports shift toward the cooler site. Could the pooled mean fall?', 'Yes.|No, pooling preserves both signs.|No, each site always has equal weight.', 'A change in composition can outweigh both within-station increases.','Which station now supplies more records?'),
   reason:opts(2,'Why can both reported trends be defensible?', 'They summarize different target populations.|A discrepancy proves one calculation failed.|Every trend is caused by station coverage.', 'Fixed weights compare a stable mix. The pooled report mean follows the records actually present.','Specify what the word typical refers to.'),
   controls:[['Increase at both sites in °C',['1','2','3']],['Late Valley reports in four',['1','2','3']]],trials:[[0,0,'Composition shift'],[0,2,'Stable mix'],[2,1,'Larger warming']],film,
   observe(a,b){const rise=a+1,n=b+1,early=16,late=10+rise+2*n;
     return state(a,b,[['Early means, Ridge and Valley','10 °C and 18 °C'],['Late means',(10+rise)+' °C and '+(18+rise)+' °C'],['Pooled early and late',early+' °C and '+late+' °C'],['Pooled change',signed(late-early)+' °C'],['Fixed-site change','+'+rise+' °C']],'Initially one of four reports comes from Ridge and three from Valley. Both stations warm equally. Later reports use the selected Valley count, with the rest from Ridge. Circles show the pooled means and diamonds show equal-station means. This is an association.','Find opposite trend signs. Restore the original mix and compare the slopes again.',{rise,n,early,late});},
   paint:({rise,n,early,late},s)=>['Late Valley share   '+n+' of four','Pooled '+signed(late-early)+' °C   •   fixed +'+rise+' °C',
     plot(s,[[[[0,early],[1,late]],Cyan],[[[0,14],[1,14+rise]],Gold]],0,1,9,21)],
   guide:guide('Two station means change from 10 and 20 to 12 and 22. With fixed equal station weights, find the increase.',2,'°C','Both stations gain two degrees with unchanged weights.','Compare the two equal-site averages.')
 },(i,rev)=>{const n=mag(i,rev,21),k=i%2;
   return specimen('Early means are 4 mm at A and '+decimal(4+6*n)+' mm at B. Each rises by '+n+' mm. Out of four reports per period, B provides '+(k?1:3)+' early and '+(k?3:1)+' late. All others come from A.',
    number(rev?'Find the absolute difference between pooled and equal-site signed changes.':'Find the magnitude of the pooled mean change.',decimal(n*(rev?3:(k?4:2))),'mm','Weight the two period means separately by record counts. Subtract early from late. The equal-site change is the common within-station rise.','Keep the signs before comparing trends.'),
    claim(i,'Which description fits these changes?','Pooled falls while both sites rise.|Pooled rises faster than either site.|Pooled stays fixed.',k,'A changing mixture can amplify or reverse the within-site change.','Which way did the reporting mix shift?'));
 });
})(typeof window==='undefined'?globalThis:window);
