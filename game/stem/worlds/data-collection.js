/* Data Collection · U12-P01. Original interactive classroom models.
   Fictional scenarios and illustrative data. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 const value=(ask,n,why,clue='Use the stated reference units.')=>N(ask,n,'integer',why,clue);
 const count=(ask,n,unit,why,clue='Check the units and the stated assumptions.')=>N(ask,n,unit,why,clue);
 const make=(ask,correct,b,c,why,clue='Follow the rule shown in the workshop.')=>[ask,correct,b,c,why,clue];
 function Q(i,ask,key,b,c,why,clue='Track the names and values in the question.'){
   const answer=(i+ask.length)%3,options=i%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const work=(scene,...questions)=>({scene,questions});
 const ctrl=(label,...options)=>({label,options:options.map(String),initial:0});
 const step=(label,...args)=>({...ctrl(label,...args),type:'range'});
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const range=(n,f=j=>j)=>Array.from({length:n},(_,i)=>f(i));
 const round=x=>Number(x.toFixed(3));
 const T='#75f5e6',A='#ffd27e',V='#d0b5ff',B='#9fc2de',W='#f8fbff',D='#375f7e',K='#061426',P='#ff9890';
 const escape=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const xy=p=>p.map(round).join(' ');
 const path=(d,color=T,width=4,fill='none',dash='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const seg=(a,b,c,d,e)=>path('M'+xy(a)+'L'+xy(b),c,d,'none',e);
 const disk=([x,y],r,fill='none',s=D,k=2)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+round(r)+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const pin=(p,c=T)=>disk(p,12,'none',c,1)+disk(p,7,c,K)+disk([p[0]-2,p[1]-2],2,W,'none');
 const label=(x,y,s,c=W,sz=26)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+sz+'" font-weight="650">'+escape(s)+'</text>';
 const group=(x,y,g,s=1,a=0)=>'<g transform="translate('+xy([x,y])+') rotate('+round(a)+') scale('+s+')">'+g+'</g>';
 const rect=(x,y,width,height,r,fill,stroke='none',widthLine=2)=>'<rect x="'+round(x)+'" y="'+round(y)+'" width="'+round(width)+'" height="'+round(height)+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+widthLine+'"/>';
 const tick=(x,y,width,p,c=T)=>seg([x,y],[x+width,y],D,3)+seg([x,y],[x+width*p,y],c,4)+disk([x+width*p,y],4,W,K,1);

 const instrument=(title,graphic,reading,rows)=>({title,graphic,reading,rows});
 const bool=v=>v?'Yes':'No';
 const seq=[[0,0],[1,0],[1,1],[2,1]];
 const unique=xs=>new Set(xs).size;
 const sum=xs=>xs.reduce((x,y)=>x+y,0);
 const field=(x,y,name,v,c=T,width=217)=>rect(x-width/2,y-38,width,76,12,'#122a44',D)+label(x,y-7,name,B,21)+label(x,y+25,v,c,27);
 const status=(k,n,m,v,p)=>field(495,116,k,n)+field(495,239,m,v,A)+tick(425,177,140,p);
 const cycle=(c)=>Number.isSafeInteger(c)&&c>=0?c%180:0;
 function lesson(k,title,goal,cues,predict,justify,settings,seq,note,task,sim,guide,generate){
   const id='U12-P01-C0'+String(k)[0]+'-'+(k%10===4?'CAP':'T0'+k%10);
   const controls=settings.map((c,j)=>({...c,id:'abcd'[j]})),lines=cues.split('|');
   const values=indices=>Object.fromEntries(indices.map((n,j)=>[controls[j].id,n]));
   const trials=seq.slice(1).map(ns=>({values:values(ns),label:ns.map((n,j)=>controls[j].label+' '+controls[j].options[n]).join(' · ')}));
   const read=obj=>controls.map(c=>Number.isInteger(obj?.[c.id])&&c.options[obj[c.id]]!==undefined?obj[c.id]:0);
   const bg='dcpanel'+k;
   const panel='<defs><radialGradient id="'+bg+'" cx="80%" cy="25%" r="88%"><stop stop-color="#225866"/><stop offset=".57" stop-color="#103440"/><stop offset="1" stop-color="#071525"/></radialGradient></defs>'+
    rect(0,0,640,360,0,'url(#'+bg+')')+
    repeat(5,j=>path('M375 '+(147+29*j)+' Q535 '+(46+30*j)+' 637 '+(94+31*j),'#416a7549',1.5))+
    seg([21,52],[619,52],D,2)+seg([21,302],[619,302],D,2);
   bank[id]={id,city:id,title,goal,subject:'Data Collection',lines,controls,trials,
     prediction:Q(k,...predict),reason:Q(k+1,...justify),guide,
     transfer:i=>generate(cycle(i),false),advanced:i=>generate(cycle(i),true),
     experiment(values){
       const args=read(values),d=sim(...args,1);
       const rows=d.rows.map(([s,v])=>[s,String(v)]);
       return {rows,note,task,ready:true,model:{args}};
     },
     draw({mode='intro',values={},time=0,motion=true}={}){
       const intro=mode==='intro',t=Number.isFinite(time)?Math.min(15.999,Math.max(time,0)):0,j=Math.floor(t/4);
       const p=intro&&motion?t%4/4:1,d=sim(...(intro?seq[j]:read(values)),p);
       return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 640 360" font-family="system-ui,sans-serif">'+panel+
         label(320,37,d.title,W,28)+d.graphic+
         (intro?repeat(4,a=>seg([133+a*96,332],[203+a*96,332],a===j?T:D,6))+pin([133+j*96+70*p,332],W):label(320,340,d.reading,W,26))+'</svg>';
     }};
 }



 const list=xs=>xs.join(', ');
 const units=(ask,n,why)=>count(ask,n,'model units',why,'Use the sign and scale defined for this model.');

 const pi=Math.PI,rad=angle=>angle*pi/180;
 const pos=(x,y,r,a)=>[x+r*Math.cos(rad(a)),y-r*Math.sin(rad(a))];
 const mid=(y,s,c=W,size=23)=>label(320,y,s,c,size);
 const pct=(ask,n,why)=>count(ask,n,'%',why,'A percentage is one hundred times the fraction.');
 const deg=(ask,n,why)=>count(ask,n,'degrees',why,'Use a full circle of 360 degrees.');



 const model='Synthetic weather records only. ';
 const records=(ask,n,why)=>count(ask,n,'records',why,'Separate scheduled, observed and retained records.');
 const sites=(ask,n,why)=>count(ask,n,'stations',why,'Count distinct stations rather than repeated readings.');
 const temp=(ask,n,why)=>count(ask,n,'°C',why,'Use the signed Celsius values on the same scale.');
 const mm=(ask,n,why)=>count(ask,n,'mm',why,'Use rainfall depth in millimetres.');
 const fields=(ask,n,why)=>count(ask,n,'fields',why,'Check the purpose and permitted fields first.');
 const ratio=(ask,n,why)=>count(ask,n,'ratio',why,'Use the declared denominator.');
 const mean=xs=>sum(xs)/xs.length;
 const textList=xs=>xs.map(x=>x===null?'Missing':x).join(', ');
 const ridge=p=>rect(28,75,331,202,13,'#255678',D)+disk([286,118],22,A,'#ffd27e44',10)+
    repeat(2,j=>group(82+120*j+20*p,111-j*9,disk([0,0],13,'#e3f4ff77','none')+disk([14,4],10,'#e3f4ff77','none')+disk([-12,5],9,'#e3f4ff77','none')))+
    path('M28 197 L95 128 L161 186 L241 131 L359 209 V273 H28 Z',B,1,'#466778')+
    path('M28 195 Q119 229 206 182 L359 211 V275 H28 Z','#458878',1,'#2d776c')+
    path('M28 247 Q138 227 251 242 L359 228 V275 H28 Z','#477d78',1,'#22676b');
 const station=(x,y,p,s=1,c=W)=>group(x,y,seg([0,2],[0,-76],c,4)+seg([-14,0],[14,0],c,3)+
    rect(-19,-55,38,30,4,c,K,2)+repeat(3,j=>seg([-11,-47+j*7],[11,-47+j*7],D,2))+
    group(0,-76,repeat(3,j=>group(0,0,seg([0,0],[0,-15],A,3)+disk([0,-15],4,T,K,1),1,120*j)),1,p*180),s);
 const card=(x,y,s,c=T,w=78)=>rect(x-w/2,y-18,w,36,6,K,c,2)+label(x,y+7,s,c,20);
 const badges=(xs,flag,p)=>repeat(xs.length,j=>card(80+(j%3)*108,127+79*Math.floor(j/3),xs[j],flag(j)?T:B))+
   tick(92,264,180,p);
 const ruleQ=i=>Q(i,'Why state the decision threshold before counting?', 'It defines exactly which outcomes qualify.','It guarantees every station will qualify.','It ensures a survey has no missing stations.','A boundary value can change a decision. Record the comparison and the time unit.');
 const unitQ=i=>Q(i,'Why is a reading count different from a station count?', 'One station can contribute several readings.','A station must represent the whole region.','Repeats always add distinct stations.','A station, a station-day and a single reading can be different units of analysis.');
 const populationQ=i=>Q(i,'Which description fixes the target population?', 'Every eligible unit in the stated place and period','Only the rows easiest to reach','Only complete responses already on file','A target defines who or what a claim should describe before selecting observations.');
 const questionQ=i=>Q(i,'What makes a question measurable?', 'Specify the population, outcome, time and comparison rule.','Use words like unusual without defining them.','Choose a result first, then select a threshold.','A reproducible rule tells different readers what to count and what belongs in the denominator.');
 const gauge=[0,2,3,5,5,8],rainMarks=[2,3,5];
 function rainRule(a,b){
   const h=rainMarks[a],qual=x=>b?x>h:x>=h;
   return {h,qual,k:gauge.filter(qual).length};
 }
 lesson(11,'Define a rainy day','Connect a weather decision to a measurable rainfall rule, including equality at a threshold.',
  'A station records six daily totals.|Choose what the decision should count.|Move the boundary across those readings.|What happens to an exact match?',
  make('Can two reasonable definitions give different counts?', 'Yes, the thresholds or inclusivity may differ.','No, every definition must agree.','Only if a station changes location.','A measurement and a classification rule are distinct.'),
  make('Why keep the readings after assigning a label?', 'They let another reader check the decision.','A label contains every original detail.','To force all future decisions to agree.','A new threshold can be evaluated against the original observations.'),
  [step('Threshold mm',...rainMarks),ctrl('Comparison','At least','Above')],seq,
  model+'Six consecutive daily totals are shown in millimetres. Count qualifying days for a fictional rain exhibit. At least includes a reading equal to the threshold. Above excludes equality. The line marks the chosen threshold.',
  'At five millimetres, compare both definitions and identify the readings that change the count. Keep the six original amounts unchanged.',
  (a,b,p)=>{
    const {h,qual,k}=rainRule(a,b);
    const g=repeat(6,j=>rect(44+j*51,236-gauge[j]*17,31,Math.max(2,gauge[j]*17),3,qual(gauge[j])?T:D)+label(59+51*j,268,gauge[j],W,21))+
      seg([35,236-17*h],[347,236-17*h],A,3,'6 4');
    return instrument((b?'Above ':'At least ')+h+' mm',g+status('Eligible days',6,'Qualifying',k,p),'Daily totals in millimetres',
      [['Daily totals (mm)',list(gauge)],['Rule',(b?'Above ':'At least ')+h],['Qualifying days',k],['Excluded days',6-k]]);
  },
  [count('Daily totals zero, two, three, five, five and eight. Days at or above five?',3,'days','Two equal the boundary and one exceeds it.'),ruleQ(0)],
  (i,r)=>{
    const n=2*i+4,h=i%2+2;
    return work('A station log has '+n+' days above a fixed threshold, '+h+' exactly equal and '+2*h+' below.'+(r?' Compare inclusive and strict criteria.':''),
      count('Days meeting the inclusive rule?',n+h,'days','Include equality.'),...(r?[count('Days meeting the strict rule?',n,'days','Exclude equality.')]:[]),ruleQ(i));
  });
 // The six cylinders never change volume. Snap the rule to the same three
 // decisions as the evidence table, including when the line lands on water.
 bank['U12-P01-C01-T01'].instrument=({bar,picks,paint,set})=>{
   bar.innerHTML='<p>Slide the gold line up or down. Which days count?</p>'+
     picks('a',v=>v+' mm')+picks('b')+'<output></output>';
   const level=mm=>270-24*mm;
   let values,shown;
   function display(a){
     if(a===shown)return;
     shown=a;
     const b=values.b,{h,qual,k}=rainRule(a,b),y=level(h);
     const title=(b?'Above ':'At least ')+h+' mm',total=k+' of 6 days';
     const days=gauge.flatMap((x,j)=>x===h?[j+1]:[]);
     const note=(days.length>1?'Days ':'Day ')+days.join(' and ')+(days.length>1?' are ':' is ')+
       'exactly '+h+' mm '+(b?'and excluded.':'and counted.');
     const tubes=gauge.map((mm,j)=>{
       const x=56+j*86,top=level(mm),fill=qual(mm)?'url(#rain-water)':'#426583';
       return rect(x-27,67,54,206,8,'#081c2e','#58829a',2)+
         (mm?rect(x-23,top,46,270-top,4,fill)+seg([x-21,top],[x+21,top],W,3):'')+
         repeat(7,t=>seg([x-25,level(t+1)],[x-17,level(t+1)],'#add9e4',1.5))+
         (mm===h?rect(x-33,283,66,66,15,'none',A,3):'')+
         label(x,314,mm,W,30)+(qual(mm)?
           path('M'+(x-12)+' 332l8 8 16 -17',T,5):seg([x-9,333],[x+9,333],B,4));
     }).join('');
     const slider=seg([12,y],[587,y],K,8)+seg([12,y],[585,y],A,5,'12 6')+
       rect(551,y-31,72,62,15,A,K,3)+label(587,y+10,h,K,30)+
       path('M577 '+(y-41)+'l10 -9 10 9M577 '+(y+41)+'l10 9 10 -9',A,4);
     paint('<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif">'+
       '<defs><linearGradient id="rain-water" x2="0" y2="1"><stop stop-color="#68ffdf"/><stop offset="1" stop-color="#127899"/></linearGradient></defs>'+
       rect(0,0,640,360,0,'#092035')+label(142,43,title,W,34)+label(486,43,total,T,34)+tubes+slider+'</svg>',
       title+'. '+total+'. Daily totals in millimetres, '+list(gauge)+'. '+note,a===values.a?null:{a,b});
     bar.querySelector('output').textContent=note;
   }
   const nearest=({y})=>rainMarks.reduce((best,mm,i)=>
     Math.abs(level(mm)-360*y)<Math.abs(level(rainMarks[best])-360*y)?i:best,0);
   return {axis:'y',
     update(v){values=v;shown=null;display(v.a)},
     start(p){if(p.y<.15||p.y>.8)return false;display(nearest(p));return true},
     move(p){display(nearest(p))},
     end(p){if(p.x<0||p.x>1||p.y<0||p.y>1)display(values.a);else set('a',nearest(p))},
     cancel(){display(values.a)}
   };
 };
 lesson(12,'Rows or stations?','Distinguish units of observation in a repeated weather log.',
  'Two stations send their first records.|Read the day beside each value.|Add another reading at each station.|Did the station count change too?',
  make('Does a new row always represent a new station?', 'No, one station may report repeatedly.','Yes, rows and stations are interchangeable.','Only at a weather station.','Inspect the fields defining a unique observation.'),
  make('What key distinguishes repeating observations in this log?', 'Station, day and time slot together','Station name alone','Temperature alone','The same temperature can occur at different stations and times.'),
  [ctrl('Days',1,2,3),ctrl('Readings per day',1,2)],seq,
  model+'Two stations each report once or twice per day. A station-day combines one station and one calendar day. A row records one station at one time slot. No slots are missing.',
  'Compare the station count, station-days and rows. Find two settings with equal row counts but different numbers of days.',
  (a,b,p)=>{
    const d=a+1,k=b+1,n=2*d*k;
    const g=ridge(p)+station(101,206,p,.85)+station(257,209,p,.85)+
      repeat(n,j=>rect(45+153*(j%2)+Math.floor(j/2)*22,236,16,20,3,j%2?A:T,K,1));
    return instrument(d+(d===1?' day':' days')+'   ·   '+k+' per station daily',g+status('Stations',2,'Station-days',2*d,p),'Rows   ·   '+n,
      [['Stations',2],['Days',d],['Daily slots',k],['Station-days',2*d],['Rows',n]]);
  },
  [records('Two stations, three days and two times each day. Complete rows?',12,'Each station contributes six rows.'),unitQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A network has '+n+' stations across '+h+' days. Every station sends two readings per day.'+(r?' One extra slot is added at every station on the final day.':''),
      count('Distinct station-days?',n*h,'station-days','Count station and day combinations.'),...(r?[records('Total rows including the extra slot?',n*(2*h+1),'The extra slot contributes one more row per station.')]:[]),unitQ(i));
  });
 const regionNames=['West','Central','East'];
 const siteNames=['W1','W2','C1','C2','E1','E2'];
 const fieldMap=(p,show,select)=>ridge(p)+repeat(6,j=>{
   const x=81+107*Math.floor(j/2),y=157+j%2*90,c=select(j)?T:show(j)?W:B;
   return (show(j)?station(x-21,y,p,.48,c):seg([x-34,y-15],[x-8,y-15],B,3,'4 3'))+
      card(x+24,y-18,siteNames[j],c,48)+(select(j)?disk([x-21,y+6],5,A,K,1):'');
 });
 const scope=ctrl('Target','West','West and Central','All regions');
 lesson(13,'Draw the target','Define eligible sites and distinguish them from reporting stations.',
  'Six stations span three regions.|Set a boundary around the question.|A report has yet to arrive.|Does the missing station still belong?',
  make('Does a late report remove a station from the target?', 'No, eligibility follows the question.','Yes, any missing row changes the target automatically.','Only if it is the first station.','Eligibility and response are distinct.'),
  make('Which choice should guide the target boundary?', 'The geographical claim being made','The number of files already downloaded','The most interesting reading','A conclusion about all regions needs a target covering all regions.'),
  [scope,ctrl('Reports','Complete','W2 missing')],seq,
  model+'West, Central and East have two stations each. Letters W, C and E give regions. A dot marks an eligible location, a dash marks a missing report. Compare target counts with reports available inside the target.',
  'Keep the target fixed when W2 disappears. Then broaden the target. Identify whether the target count and available reports change for the same reason.',
  (a,b,p)=>{
    const n=2*(a+1),ids=siteNames.slice(0,n);
    return instrument('Reporting sites',fieldMap(p,j=>!b||j!==1,j=>j<n)+status('Target',n,'Reporting',n-b,p),'Eligible sites   ·   '+list(ids),
      [['Target sites',list(ids)],['Eligible',n],['Reports',n-b],['Missing',b?'W2':'None']]);
  },
  [sites('Three eligible regions have two sites each. One site is silent. How many still belong to the target?',6,'A missing report does not alter eligibility.'),populationQ(0)],
  (i,r)=>{
    const n=2*i+4,h=i%2+2;
    return work('The target is all '+n+' eligible stations inside a district. '+h+' did not report. Another '+2*h+' reporters are outside.'+(r?' Review the included reports as well.':''),
      sites('How many belong to the target?',n,'Reporting status does not change the target.'),...(r?[sites('Eligible stations that reported?',n-h,'Remove missing eligible reports and ignore outside ones.')]:[]),populationQ(i));
  });
 lesson(14,'Write the field question','Turn a vague rain comparison into a reproducible question about stations on a specified day.',
  'A report asks whether rain was common.|Name the stations the question covers.|Define what counts as rain.|Could another reader repeat that count?',
  make('Is “Was it rainy?” sufficient for a reproducible comparison?', 'No, it lacks a location, interval and criterion.','Yes, everyone uses the same definition.','Only if the answer is yes.','State what is counted and over which population.'),
  make('What should a station fraction use as its denominator here?', 'All eligible stations on the named day','Only rainy stations','The number of millimetres in the wettest gauge','The denominator follows the unit named in the question.'),
  [scope,ctrl('Threshold mm',2,5)],seq,
  model+'Build the question by setting its geographical target and inclusive daily threshold. On Day A the six totals in W1, W2, C1, C2, E1, E2 order are zero, two, three, five, five and eight millimetres. All six reports exist.',
  'Read the resulting question in the table. Change the target without changing the threshold. Then tighten the threshold and compare the numerator and denominator.',
  (a,b,p)=>{
    const n=2*(a+1),k=b?5:2,ids=siteNames.slice(0,n),v=gauge.slice(0,n).filter(y=>y>=k).length;
    return instrument('Day A   ·   at least '+k+' mm',fieldMap(p,j=>j<n,j=>j<n&&gauge[j]>=k)+status('Qualify',v,'Eligible',n,p),'Marked fraction   ·   '+v+' / '+n,
      [['Question','What fraction of '+list(ids)+' received at least '+k+' mm on Day A?'],['Totals (mm)',list(gauge.slice(0,n))],['Qualifying',v],['Eligible',n]]);
  },
  [Q(1,'Which wording supports a repeatable count?', 'How many West stations reached at least five millimetres on Day A?','Was it very wet lately?','Is rain common somewhere?','The first wording fixes place, unit, threshold and interval.'),questionQ(2)],
  (i,r)=>{
    const n=2*i+4,h=i%2+2;
    return work('A complete network log covers '+2*n+' stations on Day B. '+n+' are above a rainfall threshold of '+h+' mm and '+h+' equal it.'+(r?' Report the denominator as well.':''),
      sites('How many meet or exceed the threshold?',n+h,'Include exact matches.'),...(r?[sites('Denominator for the station fraction?',2*n,'Count all stations in the complete log.')]:[]),
      Q(i,'Which question matches this numerator?', 'How many network stations received at least '+h+' mm on Day B?','Which station is usually wettest?','Was Day B warmer than normal?','The count is for a specified network, criterion and date.'),questionQ(i));
  });


 const frameQ=i=>Q(i,'What happens if an eligible site is missing from the sampling frame?', 'It cannot be selected from that list.','Drawing more times automatically inserts it.','It becomes ineligible for the question.','A frame is a list used to select units. Coverage gaps can persist regardless of sample size.');
 const selectionQ=i=>Q(i,'Why can more noon readings keep the same bias?', 'They still exclude the cooler morning slots.','A larger sample guarantees a correct target mean.','Noon is statistically identical to every time.','More observations in an unrepresentative slice cannot by themselves restore coverage of missing times.');
 const responseQ=i=>Q(i,'When can nonresponse distort the observed mean?', 'When response differs with the measured outcome.','Only when exactly half are missing.','Never, any response rate ensures a fair mean.','A response count alone cannot reveal whether the missing values are systematically different.');
 const auditQ=i=>Q(i,'Why compare the sampling list with an independent target roster?', 'Rows from the excluded region cannot reveal their own absence.','The sample always contains the full target.','The largest observed value proves full coverage.','A roster can reveal missing eligible sites. Sampling more often from the same list leaves that gap.');
 const am=[8,10,12,14,16,18],days=[-1,1,-2,2];
 const slot=ctrl('Time','Morning','Noon','Both');
 const selectDays=ctrl('Days',2,4);
 const benchmark=model+'Six sites in west-to-east order have baseline morning readings of 8, 10, 12, 14, 16 and 18 °C. Noon is twelve degrees warmer at every site. Four successive day offsets are −1, +1, −2 and +2 °C. The target is the mean of the 48 station-time records, weighting both named slots equally. This does not estimate an entire 24-hour day. ';
 function weather(a,b,sites=6){
   const xs=[];
   for(const d of days.slice(0,2+2*b))for(const t of [0,1])if(a===2||a===t)for(const v of am.slice(0,sites))xs.push(v+d+12*t);
   return xs;
 }
 const sampleGraph=(a,b,p)=>{
   const xs=weather(a,b),avg=mean(xs);
   const y=t=>254-4.8*t;
   const marks=repeat(4,j=>repeat(2,t=>repeat(6,k=>{
     const x=48+j*76+k*10,h=y(am[k]+days[j]+12*t),sel=(a===2||a===t)&&j<2+2*b;
     return t?rect(x-4,h-4,8,8,1,sel?A:K,sel?W:D,1):disk([x,h],4,sel?T:K,sel?W:D,1);
   })));
   return rect(32,76,324,191,9,K,D)+marks+seg([39,y(19)],[344,y(19)],B,2,'4 4')+seg([39,y(avg)],[39+305*p,y(avg)],W,3)+
     repeat(4,j=>label(76+j*76,290,'Day '+(j+1),B,17));
 };
 const listChoice=ctrl('Roster','Full','No East','One per region');
 const rosters=[[0,1,2,3,4,5],[0,1,2,3],[0,2,4]];
 lesson(21,'The station list','Compare a sampling frame with an independent roster of eligible sites.',
  'Begin with every eligible station.|Open the list used for selection.|One region might have no entry.|Could repeated selections repair this gap?',
  make('Can choosing more rows from a list reach an omitted station?', 'No, it has no entry to choose.','Yes, repeated draws guarantee it.','Only if the station is far away.','The list defines which stations are available.'),
  make('What makes coverage measurable here?', 'A separate reference roster for the target','A count of observed rows only','A list of the warmest observations','Compare unique units against all eligible sites.'),
  [listChoice,ctrl('Visit count',1,4)],seq,
  model+'All six stations are eligible. A frame may include all, exclude East or list only the first station in each region. Gold markers show listed sites. Repeated visits add records for the same sites. The frame is not a random draw.',
  'Compare one and four visits to an incomplete frame. Inspect site coverage separately from row count. Identify when an entire region is absent.',
  (a,b,p)=>{
    const xs=rosters[a],k=1+3*b;
    return instrument('Selection frame   ·   '+k+(k===1?' visit':' visits'),fieldMap(p,()=>true,j=>xs.includes(j))+status('Sites listed',xs.length,'Rows',xs.length*k,p),'Stations missed   ·   '+(6-xs.length),
      [['Available',list(xs.map(j=>siteNames[j]))],['Missed',list(siteNames.filter((x,j)=>!xs.includes(j)))||'None'],['Visits',k],['Sites covered',xs.length],['Rows',xs.length*k]]);
  },
  [sites('Six eligible sites. West and Central each list two, East none. How many missing sites?',2,'Compare the list with the target roster.'),frameQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('There are '+3*n+' eligible sites but only '+2*n+' are listed.'+(r?' Each listed site reports '+h+' times.':''),
      sites('Eligible sites absent?',n,'Compare distinct site counts.'),...(r?[records('Rows after repeated reports?',2*n*h,'Use only the listed sites.')]:[]),frameQ(i));
  });
 lesson(22,'The noon-only trap','Toggle weather observation times and compare coverage, sample means and bias as the record count grows.',
  'A network reports at two times.|Highlight just the warmer observations.|Collect extra days at that time.|Will extra readings fix the comparison?',
  make('Does a larger sample always correct selection bias?', 'No, the missing time slots can stay missing.','Yes, sample size alone ensures fairness.','Only if the network uses degrees Celsius.','A larger sample helps only with some sources of error.'),
  make('Why compare with a complete fictional record?', 'It makes the omitted time slots and target mean known.','A real study always knows every missing reading.','It makes missing stations identical to observed stations.','A teaching population permits a direct comparison with the target.'),
  [slot,selectDays],[[0,0],[1,0],[1,1],[2,1]],
  benchmark+'Each circle is a morning reading. Squares mark noon. Filled symbols are in the sample. The solid line shows its mean, while the dashed line shows the full target at 19 °C. Signed error is sample minus target.',
  'Start at noon for two days and then four. Record the change in count and mean. Include both times and compare. Explain why extra days alone did not restore morning coverage.',
  (a,b,p)=>{
    const xs=weather(a,b),v=mean(xs);
    return instrument(slot.options[a]+'   ·   '+(2+2*b)+' days',sampleGraph(a,b,p)+status('Selected',xs.length,'Mean',v+' °C',p),'Sample minus target   ·   '+(v-19)+' °C',
      [['Time',slot.options[a]],['Days',2+2*b],['Selected',xs.length],['Sample mean (°C)',v],['Target mean (°C)',19],['Error (°C)',v-19]]);
  },
  [temp('Noon mean twenty-five and target nineteen. Signed error in Celsius?',6,'Noon is six degrees above the target.'),selectionQ(0)],
  (i,r)=>{
    const n=2*i+3,h=i%2+2;
    return work('Equal morning and noon groups have mean temperature indices '+n+' and '+(n+2*h)+'. A sample covers noon only.'+(r?' Repeating the same noon pattern doubles the rows.':''),
      count('Full two-slot mean?',n+h,'index units','Average the two equally weighted means.'),...(r?[count('Noon-only error after repetition?',h,'index units','The mean does not change when every observed value is repeated.')]:[]),selectionQ(i));
  });
 const responseModes=['All','East silent','West silent'];
 lesson(23,'An empty mailbox','Separate selection from response and compare the effect of two equally large gaps.',
  'Every listed station receives a request.|Some stations send nothing back.|Compare two equally large gaps.|Can their observed means still differ?',
  make('Do identical response rates imply identical estimates?', 'No, different sites may be absent.','Yes, only the count matters.','Only if all measurements differ.','The identity of absent sites can matter.'),
  make('Why distinguish nonresponse from undercoverage?', 'A listed station can be selected but fail to report.','An omitted site must have responded.','They are identical at every stage.','Locate the stage where the information was lost.'),
  [ctrl('Replies',...responseModes),ctrl('Time','Morning','Noon')],seq,
  model+'All six stations are selected. The complete fictional morning values are 8, 10, 12, 14, 16 and 18 °C, west to east. Noon adds twelve. A regional silence removes two replies. Estimate the mean from respondents only and compare to the complete value.',
  'Compare East silent and West silent at morning. Both have four replies. Compare signed errors and decide which stations are missing in each case.',
  (a,b,p)=>{
    const hit=j=>!a||(a===1?j<4:j>=2),xs=am.filter((_,j)=>hit(j)).map(x=>x+b*12),v=mean(xs);
    return instrument(responseModes[a]+'   ·   '+(b?'noon':'morning'),fieldMap(p,hit,hit)+status('Replies',xs.length,'Mean',v+' °C',p),'Error   ·   '+(v-13-12*b)+' °C',
      [['Pattern',responseModes[a]],['Time',b?'Noon':'Morning'],['Replies',xs.length],['Observed',list(xs)],['Complete mean (°C)',13+12*b],['Error (°C)',v-13-12*b]]);
  },
  [temp('An observed mean of eleven is compared to thirteen for all sites. Signed error?',-2,'The cooler respondents lower this mean.'),responseQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A complete frame selects '+4*n+' stations. '+n+' do not respond.'+(r?' The responders have mean index '+n+' and a fictional audit gives nonresponders mean '+(n+4*h)+'.':''),
      sites('How many respond?',3*n,'Separate selection from response.'),...(r?[count('All-site mean from both groups?',n+h,'index units','Give responders three quarters of the weight.')]:[]),responseQ(i));
  });
 lesson(24,'Find the missing region','Audit a station list for whole-region gaps before interpreting a time-specific summary.',
  'Read the target map before the chart.|Check which regions sent any records.|Now compare two observation schedules.|Which gap survives a longer schedule?',
  make('Can a station frame and a time schedule both cause bias?', 'Yes, either can exclude part of the target.','No, only one source can operate at once.','Only if all regions are present.','Audit both dimensions separately.'),
  make('What should accompany a chart from an incomplete frame?', 'The list of omitted regions and time slots','A claim of complete coverage','Only the largest recorded value','State the scope the records actually cover.'),
  [listChoice,ctrl('Times','Noon','Both')],[[0,0],[1,0],[1,1],[2,1]],
  benchmark+'Apply the station list and chosen times across all four days. W means West, C means Central and E means East. Both includes morning and noon. Gold markers mean listed. Check the regional roster before interpreting the selected mean.',
  'Find which roster omits all East sites. Add morning times without changing that list. Compare the selected mean to the full benchmark. Check whether one site per region restores every site.',
  (a,b,p)=>{
    const ids=rosters[a],xs=ids.flatMap(j=>b?[am[j],am[j]+12]:[am[j]+12]),v=mean(xs);
    return instrument('Roster   ·   '+(b?'both times':'noon'),fieldMap(p,()=>true,j=>ids.includes(j))+status('Records',xs.length*4,'Mean',v+' °C',p),'Region missing   ·   '+(a===1?'East':'None'),
      [['Listed',list(ids.map(k=>siteNames[k]))],['Missing region',a===1?'East':'None'],['Times',b?'Both':'Noon'],['Records',xs.length*4],['Mean (°C)',v],['Error (°C)',v-19]]);
  },
  [records('Four listed stations, four days and both time slots. How many rows?',32,'Multiply stations by days by slots.'),auditQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2,region=r?'North':'East';
    return work('The target covers West, North and East with '+n+' sites each. Only West and '+(r?'East':'North')+' appear on the list. Every listed site supplies '+h+' rows.'+(r?' A revised schedule repeats every listed record twice in total.':''),
      records('Initial row count?',2*n*h,'Two listed regions supply records.'),...(r?[records('Revised row count?',4*n*h,'Doubling the schedule does not add stations.')]:[]),
      Q(i,'Which region has no listed site?',region,r?'East':'North','West','Compare region names rather than the number of rows.'),auditQ(i));
  });

 const calibrationQ=i=>Q(i,'What makes a second independent reference useful?', 'It can reveal errors the first adjustment missed.','It proves no future drift is possible.','It forces the second reading to equal the first.','A constant offset is only one possible measurement error. Test the assumption with separate evidence.');
 const resolutionQ=i=>Q(i,'Does showing extra decimal places recover the original fine value?', 'No, rounding can map several inputs to one display value.','Yes, add trailing zeros.','Yes, if the unit is millimetres.','Resolution limits what the record distinguishes. Accuracy also depends on calibration.');
 const missingQ=i=>Q(i,'Why record the reason a reading is missing?', 'Some gaps can be related to the unobserved weather.','A missing value always means dry weather.','A reason automatically reconstructs the amount.','Known reasons help audit uncertainty. They do not supply an unobserved amount.');
 const zeroQ=i=>Q(i,'Why retain a measured zero in a mean?', 'It is a valid observation and counts in the denominator.','Every zero should count as a missing day.','A zero proves that all other days are dry.','A missing reading records no amount. A verified zero contributes a known amount of none.');
 const gaugePlot=(x,y,p)=>{
   const py=t=>245-6*t;
   return rect(53,84,25,169,12,K,B)+rect(58,py(x),15,249-py(x),7,A)+disk([65,249],15,A,K)+
     rect(243,84,25,169,12,K,B)+rect(248,py(y),15,249-py(y),7,T)+disk([255,249],15,T,K)+
     seg([79,py(x)],[239,py(y)],W,2,'5 4')+pin([79+160*p,py(x)*(1-p)+py(y)*p],W)+
     label(81,286,'Known',B,19)+label(251,286,'Sensor',B,19);
 };
 lesson(31,'A shifted instrument','Estimate a constant measurement offset and test it against an independent reference.',
  'Compare a sensor with a reference.|Notice the sign of their difference.|Apply one constant correction throughout.|Does a second reference agree?',
  make('Can a sensor consistently read too high?', 'Yes, it can have an offset.','No, errors must cancel every time.','Only if readings are missing.','A systematic difference can persist across readings.'),
  make('How can we test a constant-offset assumption?', 'Use a separate reference after correction.','Check only the same point used for fitting.','Print the reading to more places.','A separate check can reveal a changing response.'),
  [ctrl('Offset °C',-2,0,2),ctrl('Second check','Same offset','Extra degree')],seq,
  model+'Subtract the known reference from the first sensor reading to estimate an offset. Subtract that offset from a second reading. Compare the result to the second reference, which is twenty degrees Celsius. A remaining discrepancy tests the assumption of a constant offset.',
  'Compare both signs of the initial offset. Add a one-degree discrepancy only at the second reference and check the corrected value.',
  (a,b,p)=>{
    const e=2*a-2,y=20+e+b;
    return instrument('First reference   ·   10 °C',gaugePlot(10,10+e,p)+status('First sensor',10+e+' °C','Second raw',y+' °C',p),'Second corrected   ·   '+(y-e)+' °C',
      [['First reference (°C)',10],['First raw (°C)',10+e],['Offset (°C)',e],['Second reference (°C)',20],['Second raw (°C)',y],['Corrected (°C)',y-e],['Residual (°C)',b]]);
  },
  [temp('A reference at ten reads twelve. Correct a new raw reading of twenty-two by the same offset.',20,'Subtract the estimated positive bias of two.'),calibrationQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A simulated instrument reports arbitrary index units. A reference of '+n+' reads '+(n+h)+'. A new raw reading is '+(2*n+h)+'.'+(r?' The independent reference for that second case is '+(2*n-1)+'.':''),
      count('Corrected second value under the constant-offset model?',2*n,'index units','Subtract the first raw minus reference difference.'),...(r?[count('Corrected minus independent reference?',1,'index units','Check the sign of the residual.')]:[]),calibrationQ(i));
  });
 lesson(32,'Between the marks','Compare measurement resolution with accuracy by grouping distinct rainfall amounts on a rounded display.',
  'A gauge face has limited marks.|Move between two neighboring readings.|Switch to a coarser display.|Which original differences remain visible?',
  make('Could two distinct rainfall amounts share a displayed value?', 'Yes, with finite resolution.','No, every decimal must be unique.','Only for a broken sensor.','The display groups inputs around its marks.'),
  make('Does finer resolution guarantee accuracy?', 'No, a finely marked instrument can still be biased.','Yes, one more digit eliminates all error.','No, finer resolution always makes accuracy worse.','Distinguishable increments and closeness to a reference describe different properties.'),
  [ctrl('Reference mm',2.2,2.4,2.8),ctrl('Step mm',0.1,1)],seq,
  model+'A synthetic reference amount is rounded to the nearest display increment. No example falls exactly halfway between marks. Signed rounding error is displayed minus reference. This model isolates rounding, with all calibration effects excluded.',
  'Compare each reference at both increments. Find a pair that collapses to the same whole millimetre. Check which direction the rounding error goes.',
  (a,b,p)=>{
    const t=[22,24,28][a],v=b?Math.round(t/10)*10:t;
    const g=seg([48,173],[330,173],B,3)+repeat(11,j=>seg([49+28*j,173],[49+28*j,173+(j%10?(b?0:12):26)],B,3))+
      label(48,229,'2',B,22)+label(328,229,'3',B,22)+pin([49+28*(t-20),161],A)+pin([49+28*(v-20),191],T);
    return instrument('Display step   ·   '+(b?'1':'0.1')+' mm',g+status('Reference',t/10+' mm','Shown',v/10+' mm',p),'Signed error   ·   '+(v-t)/10+' mm',
      [['Reference (mm)',t/10],['Increment (mm)',b?1:.1],['Shown (mm)',v/10],['Error (mm)',(v-t)/10]]);
  },
  [mm('A reference of 2.4 mm is shown to the nearest whole millimetre. Displayed amount?',2,'The nearest integer is two.'),resolutionQ(0)],
  (i,r)=>{
    const n=i+2,d=r?7:3;
    return work('A simulated total of '+(n+d/10)+' mm is rounded to the nearest whole millimetre.'+(r?' Compare the display with the original value.':''),
      mm('Displayed amount?',n+Number(r),'Choose the closest whole mark.'),...(r?[mm('Signed display minus original?',.3,'The shown reading rounds upward.')]:[]),resolutionQ(i));
  });
 const rainList=[0,2,null,6,0,4];
 const missingModes=['Flagged','Assume zero','Drop zero too'];
 const rainGraph=(xs,b,p)=>{
   const g=repeat(xs.length,j=>{
     const k=xs[j],x=55+51*j;
     return (k===null?card(x,200,b===1?'0*':'–',V,37):k===0?disk([x,230],8,b===2?D:W,K):rect(x-14,230-13*k,28,13*k,4,T))+
       label(x,265,j+1,B,19);
   });
   return seg([35,230],[344,230],D,3)+g+tick(70,288,227,p);
 };
 const rainLog='Six daily rain amounts in mm are zero, two, missing, six, zero and four. Circles mark measured zeros. The dash is a gap. An asterisk marks an assumption. ';
 lesson(33,'A gap has a reason','Track missingness separately from recorded totals and recognize possible selection effects.',
  'One weather report is absent.|Read the context beside the gap.|Mark known values and unknown ones.|Could the gap depend on weather?',
  make('Does an absent report show that no rain fell?', 'No, the amount is unknown.','Yes, the amount must be zero.','Only for a short outage.','Represent missing data explicitly.'),
  make('Which pattern raises concern about informative missingness?', 'Failures concentrated during intense rain','Equal measured values at every site','A longer row label','Loss of wet readings can reduce the apparent total.'),
  [ctrl('Missing days',1,2,3),ctrl('Reason','Unknown','Storm outage')],seq,
  model+'The display starts with six fictional amounts including two verified zeros. A missing report is marked with a dash. A storm-related outage suggests possible dependence without providing the missing amount. Report the count and observed subtotal separately.',
  'Increase the gap count. Keep the same missing days and switch the reported cause. Compare the subtotal with what you can safely say about the complete interval.',
  (a,b,p)=>{
    const xs=rainList.map((x,j)=>j>=6-a?null:x),valid=xs.filter(x=>x!==null);
    return instrument(b?'Storm outage':'Unknown reason',rainGraph(xs,0,p)+status('Observed',valid.length,'Missing',1+a,p),'Observed subtotal   ·   '+sum(valid)+' mm',
      [['Reason',b?'Storm outage':'Unknown'],['Amounts (mm)',textList(xs)],['Observed',valid.length],['Missing',a+1],['Observed sum (mm)',sum(valid)]]);
  },
  [records('Six dates are expected, one is missing and two observed dates are zero. How many have observations?',5,'Both zeros remain observed.'),missingQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A schedule has '+(2*n+h)+' expected reports. '+h+' are absent. Of those received, '+n+' are measured zeros.'+(r?' Compare the positive count with the received count.':''),
      records('Received?',2*n,'Remove only absent records.'),...(r?[records('Received with positive amounts?',n,'Subtract measured zeros from received nonnegative values.')]:[]),missingQ(i));
  });
 lesson(34,'Keep the zeros','Compare valid-record means with two flawed alternatives and document which observations are absent.',
  'A rain gauge sometimes reads zero.|Another day has no record.|Try three ways to summarize them.|Which denominator matches the observed days?',
  make('Should a verified dry day enter a mean over observed days?', 'Yes, its amount is known.','No, only positive readings count.','Only if the missing amount is known.','A dry day is observed even when its amount is zero.'),
  make('Why separate an estimate from a measurement?', 'Assumptions should remain visible.','Filling a gap creates a new observation.','A missing record has a known zero value.','Recording an assumption as fact can hide uncertainty.'),
  [ctrl('Handling',...missingModes),ctrl('Log','Original','Double amounts')],seq,
  model+rainLog+'The target here is the mean over observed days. Flagged leaves the gap out. Assume zero includes a zero for the missing day. Drop zero too removes both the gap and measured zeros. The doubled example changes measured amounts only.',
  'Compare the denominators. Identify the method that keeps both measured zeros but does not invent a value. Distinguish its mean from the unknown complete-period mean.',
  (a,b,p)=>{
    const xs=rainList.map(x=>x===null?null:x*(b+1)),n=[5,6,3][a],total=sum(xs.filter(x=>x!==null));
    return instrument(missingModes[a],rainGraph(xs,a,p)+status('Divisor',n,'Mean',total/n+' mm',p),'Observed sum   ·   '+total+' mm',
      [['Original observations',textList(xs)],['Rule',missingModes[a]],['Sum (mm)',total],['Divisor',n],['Mean (mm)',total/n]]);
  },
  [mm('Five observed dates including two dry days total twelve millimetres. Observed-day mean?',2.4,'Divide by five observed dates.'),zeroQ(2)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('There are '+2*h+' measured dates including '+h+' zeros, plus '+h+' missing dates. Observed rain totals '+2*h*n+' mm.'+(r?' Compare the mean for positive days alone.':''),
      mm('Observed-day mean?',n,'Use all measured days.'),...(r?[mm('Mean over positive days alone?',2*n,'Only half the measured days were positive.')]:[]),zeroQ(i));
  });

 const typeQ=i=>Q(i,'Why keep a station identifier as text?', 'Leading zeros can be part of its identity.','Every sequence of digits is a measurement.','Text labels are direct rainfall measurements.','An identifier labels a unit. Its digits need not represent a quantity.');
 const unitsQ=i=>Q(i,'Why keep both the original unit and a conversion record?', 'A reader can reproduce and verify the change of scale.','A new unit label alone changes the number.','A plausible value always proves the right unit.','Compatible units need a declared conversion. Preserve the original value and its meaning.');
 const validationQ=i=>Q(i,'Does passing every declared rule prove a row accurate?', 'No, plausible values can still be wrong.','Yes, every accepted value is independently confirmed.','Yes, validation corrects every instrument.','Checks enforce specified constraints. A convincing but mistaken value may pass.');
 const rejectQ=i=>Q(i,'What is appropriate when a source changes units without reliable metadata?', 'Hold the affected entries and confirm the unit with the source.','Assume the previous unit forever.','Infer the unit from the largest reading alone.','A number alone may fit several units. A trustworthy agreement must state the intended scale.');
 const tokens=['01','1','02','2','03','3'];
 lesson(41,'Preserve the code','Select a column type that preserves station identity across records.',
  'Read each station code as printed.|Look for a leading zero.|Try a numerical interpretation instead.|Which station labels would become indistinguishable?',
  make('Should all digit-only fields be used as numbers?', 'No, some encode names or identifiers.','Yes, every digit can be averaged meaningfully.','Only if the file is small.','The role of a column guides its type.'),
  make('What can go wrong with automatic numeric conversion?', 'Distinct text labels may collapse to the same value.','Every measurement becomes more accurate.','Record count always doubles.','Compare the original labels after conversion.'),
  [ctrl('Code pairs',1,2,3),ctrl('Column','Text','Number')],seq,
  'A fictional registry treats 01 and 1 as different station codes, likewise 02 and 2, and 03 and 3. Conversion to numbers strips leading zeros. The display shows the stored codes. Compare row count with the count of distinct identities.',
  'Read the same source under text and number interpretations. Count how many distinct identities disappear. Keep the original codes available.',
  (a,b,p)=>{
    const xs=tokens.slice(0,2+2*a),stored=xs.map(x=>b?String(Number(x)):x);
    return instrument('Codes stored as '+(b?'numbers':'text'),badges(stored,j=>stored.indexOf(stored[j])===j,p)+status('Rows',xs.length,'Distinct',unique(stored),p),'Lost identities   ·   '+(xs.length-unique(stored)),
      [['Source',list(xs)],['Type',b?'Number':'Text'],['Stored',list(stored)],['Distinct',unique(stored)],['Lost',xs.length-unique(stored)]]);
  },
  [sites('Four codes 01, 1, 02 and 2 become numbers. How many distinct identifiers remain?',2,'Each pair merges.'),typeQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A registry has '+n+' disjoint pairs of text IDs. Each pair collapses into one numeric ID. '+h+' other codes stay distinct.'+(r?' Compare the source and converted counts.':''),
      sites('Number of identities lost?',n,'Each disjoint pair loses one identity.'),...(r?[sites('Distinct converted IDs?',n+h,'Add one survivor per pair and every unchanged code.')]:[]),typeQ(i));
  });
 lesson(42,'Record the unit','Normalize a precipitation column without losing the original value or unit.',
  'One depth comes in different units.|Read the unit beside each value.|Convert both to a common scale.|Which details belong in the record?',
  make('Can two records with the same number refer to different depths?', 'Yes, their units may differ.','No, the number tells the whole story.','Only if their dates differ.','A physical measurement includes a unit.'),
  make('What is the effect of simply changing a unit label?', 'It can misrepresent the original depth.','The numeric value adjusts itself automatically.','It guarantees comparability.','Apply a documented factor before labeling the normalized result.'),
  [ctrl('Source value',1,2,3),ctrl('Declared unit','mm','cm')],seq,
  model+'The target column is in millimetres. One centimetre is ten millimetres. Preserve the input pair and note the applied factor. The ruler spans thirty millimetres.',
  'Hold the number fixed and switch the declared unit. Compare the two converted lengths and identify which metadata allows a reviewer to reverse the calculation.',
  (a,b,p)=>{
    const x=a+1,k=b?10:1;
    const g=repeat(31,j=>seg([41+10*j,189],[41+10*j,j%10?200:213],B,2))+rect(41,151,x*k*10,32,4,T)+
      repeat(4,j=>label(41+j*100,239,j*10,B,20));
    return instrument('Depth in millimetres',g+status('Original',x+(b?' cm':' mm'),'Factor',k,p),'Normalized   ·   '+x*k+' mm',
      [['Original',x],['Original unit',b?'cm':'mm'],['Factor',k],['Normalized (mm)',x*k]]);
  },
  [mm('Three centimetres in millimetres?',30,'Each centimetre contributes ten millimetres.'),unitsQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A fictional report gives depth '+n+' cm. Use ten millimetres per centimetre.'+(r?' Another comparable interval adds '+h+' mm.':''),
      mm('First depth in the target unit?',10*n,'Convert before adding.'),...(r?[mm('Combined amount in millimetres?',10*n+h,'Both values must use the same unit.')]:[]),unitsQ(i));
  });
 const candidates=[[0,5,8],[-2,4,7],[1,null,11]];
 const decision=(x,k)=>x===null?'Missing':x<0||x>k?'Review':'Pass';
 lesson(43,'What a rule catches','Apply declared range and presence checks while preserving records for later review.',
  'Inspect a small batch of readings.|Check for missing and unexpected values.|Move the declared upper limit.|What might a valid value still hide?',
  make('Does a plausible number guarantee a correct observation?', 'No, an error can remain within range.','Yes, all errors fall outside the limits.','Only if it is exactly zero.','Validation tests only the stated rules.'),
  make('Why keep a reason when a value fails?', 'It helps distinguish missingness from a range conflict.','It proves a specific cause.','It automatically repairs the record.','A reason supports review without guessing a correction.'),
  [ctrl('Batch','A','B','C'),ctrl('Maximum mm',10,6)],seq,
  model+'The fictional display contract allows observed rainfall from zero through the selected maximum, inclusive. Missing entries are marked separately. Values beyond this artificial range await review. A flag is not proof the original weather event was impossible.',
  'Compare batches with a missing entry, a negative value and a high but valid reading. Tighten the upper limit and check which decisions change.',
  (a,b,p)=>{
    const xs=candidates[a],k=b?6:10,r=xs.map(x=>decision(x,k)),n=r.filter(x=>x==='Pass').length;
    const g=repeat(3,j=>card(84+j*108,130,xs[j]??'–',W)+label(84+j*108,194,r[j],r[j]==='Pass'?T:A,18));
    return instrument('Batch '+'ABC'[a]+'   ·   maximum '+k,g+status('Pass',n,'Unresolved',3-n,p),'Review count excludes missing entries',
      [['Batch','ABC'[a]],['Limit',k],['Readings (mm)',textList(xs)],['Decisions',list(r)],['Pass',n],['Review',r.filter(x=>x==='Review').length],['Missing',r.filter(x=>x==='Missing').length]]);
  },
  [records('Readings zero, five and eight. Allowed zero through six. How many pass?',2,'Zero and five are inside the interval.'),validationQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Of '+(2*n+h)+' records, '+n+' are missing. Another '+h+' are present but outside the declared range. All others pass.'+(r?' Review both unresolved groups.':''),
      records('How many pass?',n,'Remove both disjoint groups.'),...(r?[records('How many are missing or outside range?',n+h,'Combine unresolved groups.')]:[]),validationQ(i));
  });
 const declarations=['Matches','Conflict','Undeclared'];
 lesson(44,'A silent unit change','Detect an inconsistent unit declaration even when every number looks plausible.',
  'One instrument changes its reporting scale.|The column header has stayed unchanged.|Read the source record beside it.|Should this row enter the chart?',
  make('Can a unit problem slip through a range check?', 'Yes, both interpretations can look plausible.','No, the range always identifies the unit.','Only if the file is empty.','Validate the unit independently of the number.'),
  make('Why retain a blocked source row?', 'It can be checked against its provenance.','A blocked row should count as a dry day.','Removing its unit reveals the correct value.','Keep the original evidence separate from any corrected version.'),
  [ctrl('Value',1,2,3),ctrl('Source',...declarations)],[[0,0],[1,0],[1,1],[2,2]],
  model+'Each column header asserts millimetres. The source confirms millimetres, reports centimetres instead or has no unit record. The table may accept the row as presented only if the declarations agree. Conflicts and unknowns require review. All raw numbers pass a zero to thirty check.',
  'Keep the value fixed while changing the source declaration. Compare the raw range check and the unit check. Explain what is needed before any corrected version can be used.',
  (a,b,p)=>{
    const n=a+1,source=['mm','cm','?'][b];
    const g=card(186,115,'Column   '+n+' mm',B,238)+seg([186,134],[186,204],D,3,'5 5')+card(186,224,'Source   '+n+' '+source,b?A:T,238);
    return instrument('Unit agreement',g+status('Range','Pass','Accepted',b?'No':'Yes',p),b?'Hold for source review':'Confirmed millimetres',
      [['Value',n],['Header','mm'],['Source',source],['Range','Pass'],['Decision',b?'Hold':'Accept']]);
  },
  [Q(1,'Value two, column in millimetres, source in centimetres. What should happen to this row as presented?', 'Hold the row for correction and record the conflict.','Accept it as two millimetres.','Replace it with zero.','The units disagree even though the value looks plausible.'),rejectQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A column marked mm contains '+n+' confirmed mm records and '+h+' records marked cm at source. All numbers pass the range rule.'+(r?' Another '+h+' source records have unknown units.':''),
      records('Accepted unchanged?',n,'Accept only matching declarations.'),...(r?[records('Held for review?',2*h,'Include conflicting and missing declarations.')]:[]),
      Q(i,'Does a passed range check resolve the unit conflict?', 'No, confirm the source and document any conversion.','Yes, always accept the number.','Yes, interpret any unknowns as millimetres.','Interpretation depends on metadata.'),rejectQ(i));
  });

 const consentQ=i=>Q(i,'What can a purpose-specific permission establish under this exercise’s rule?', 'Only the uses explicitly covered and still active','Every possible future use','A right to share all associated data indefinitely','The fictional agreement requires an active match for the exact purpose. Real requirements depend on context.');
 const licenseQ=i=>Q(i,'Why preserve a documented source and reuse terms?', 'A later reader needs to check which uses and conditions apply.','Every downloadable item permits every reuse.','Naming the author automatically permits anything.','Credit and permission are different questions. Check the specific agreement.');
 const minimumQ=i=>Q(i,'Why leave out a field even when the exercise permits it?', 'It is unnecessary for the stated purpose.','Every extra field is always inaccurate.','Permission guarantees a need for the field.','Limit the working view to what the purpose actually needs.');
 const stewardQ=i=>Q(i,'What belongs in the accompanying use note?', 'Purpose, included fields, source, permission limits and unresolved restrictions','Only the file name','A promise of unrestricted reuse regardless of the source','A shorter table still needs a clear record of what its users may do.');
 const agreements='Fictional classroom agreement. All examples are synthetic. No actual participant data, permissions or publication actions are involved. ';
 const permit=['Class only','Class and exhibit','Withdrawn'];
 const use=ctrl('Use','Class','Exhibit');
 const passes=(a,b)=>a===1||(!a&&!b);
 const file=(p,k,labelText,sub)=>{
   const c=k?T:A;
   return path('M79 83 H242 L289 127 V268 H79 Z',B,2,K)+path('M242 83 V127 H289',B,2)+
     label(169,127,labelText,W,21)+repeat(3,j=>seg([101,154+j*17],[254-13*j,154+j*17],D,4))+
     card(185,229,sub,c,175)+tick(103,199,145,p,c);
 };
 lesson(51,'Which use was agreed?','Compare an explicitly listed purpose with the current status of a fictional permission record.',
  'A project lists two possible uses.|Open the permission for one contribution.|Check whether that permission still applies.|Which purpose does the record cover?',
  make('Does agreement to a class exercise necessarily cover a public exhibit?', 'No, compare the exact listed purposes.','Yes, every later use is included.','Only if the file is short.','A purpose boundary matters in this exercise.'),
  make('Why check the current status too?', 'The permission may no longer be active.','A dated record can never change.','The current request determines all earlier permissions.','A former agreement alone may not describe current permission.'),
  [ctrl('Permission',...permit),use],seq,
  agreements+'For new uses, this project requires an active entry for that exact use. Class only covers class analysis. Class and exhibit covers both. Withdrawn covers neither. A hold means the request does not meet this rule. These cards illustrate purpose checks.',
  'Compare class and exhibit requests against each card. Identify which status blocks both. Explain why the rule needs the exact purpose.',
  (a,b,p)=>{
    const ok=passes(a,b);
    return instrument(permit[a],file(p,ok,use.options[b],ok?'Covered':'Hold')+status('Active',bool(a!==2),'Use listed',bool(ok),p),'New use   ·   '+(ok?'covered':'hold'),
      [['Permission',permit[a]],['Requested use',use.options[b]],['Active',bool(a!==2)],['Covered',bool(ok)]]);
  },
  [Q(1,'A classroom-only agreement accompanies an exhibit request. Which action fits the exercise?', 'Hold the request.','Treat the two uses as identical.','Ignore the permission card.','The exhibit lies outside the stated purpose.'),consentQ(2)],
  (i,r)=>{
    const n=2*i+4,h=i%2+2,withdrawn=2*h;
    return work(`Each fictional record has one permission card. The cards fall into three separate groups. ${n} active cards cover class and exhibit. ${h} active cards cover class only. ${withdrawn} other cards are withdrawn. There are ${n+h+withdrawn} cards in all. Each new use needs matching active permission.${r?' Check class requests too.':''}`,
      N('How many records can the exhibit use?',n,'records','Only the active cards listing the exhibit cover this use.','Look for active permission for this exact use.'),
      ...(r?[N('How many records can the class use?',n+h,'records','Both active groups list class use.','Which active groups include class?')]:[]),consentQ(i));
  });
 const terms=['Credit needed','No adaptations','Unknown terms'];
 lesson(52,'The reuse card','Check whether fictional terms cover an adaptation and whether required credit is present.',
  'An atlas uses a source illustration.|Read its reuse card carefully.|Now compare an adapted version.|Would credit alone meet every condition?',
  make('Does a visible illustration guarantee permission to adapt it?', 'No, inspect the reuse terms.','Yes, visibility grants all uses.','Yes, if the title is short.','Visibility and permitted reuse differ.'),
  make('What should happen when the terms are missing in this project?', 'Hold the request for clarification.','Assume unrestricted permission.','Remove the source reference.','The fictional project requires a documented basis for reuse.'),
  [ctrl('Card',...terms),ctrl('Credit','Present','Absent')],seq,
  agreements+'Every request here is for an adaptation. Credit needed explicitly permits an adaptation with credit. No adaptations excludes it. Unknown terms require review. These invented cards simplify the exercise and do not describe any particular license.',
  'Check an adaptation with and without credit. Keep credit present and change the terms. Explain why credit and permission are two different tests.',
  (a,b,p)=>{
    const ok=!a&&!b;
    return instrument(terms[a],file(p,ok,'Adaptation',ok?'Covered':'Hold')+status('Credit',b?'Absent':'Present','Terms known',bool(a!==2),p),'Reuse check   ·   '+(ok?'covered':'hold'),
      [['Terms',terms[a]],['Credit',b?'Absent':'Present'],['Adaptation covered',bool(ok)]]);
  },
  [Q(1,'An illustration card forbids adaptations. Full credit is shown. Is an adaptation covered by the card?', 'No, the use itself is excluded.','Yes, credit overrides every term.','Yes, if only a small part is changed.','Check both the requested use and the conditions.'),licenseQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A fictional library has '+(n+h)+' cards explicitly allowing an adaptation with credit. Of those, '+h+' lack the required credit. Another '+n+' exclude adaptations entirely.'+(r?' All missing credits in the first group are supplied.':''),
      records('Covered initially?',n,'Remove those missing a condition from the allowed group.'),...(r?[records('Covered after credit is supplied?',n+h,'Only the first group permits adaptation.')]:[]),licenseQ(i));
  });
 const columns=['Region','Day','Depth','Site','Note','Alias'];
 const columnCard=(xs,p)=>badges(columns.map((x,j)=>xs.includes(j)?x:'–'),j=>xs.includes(j),p);
 const views=[[0,1,2],[0,1,2,3],[0,1,2,3,4,5]];
 const viewsCtrl=ctrl('Fields','Core','Add site','All');
 lesson(53,'The smallest useful view','Identify the minimum fields for a defined analysis and compare it with a broader working view.',
  'A weather table contains six fields.|Choose the question it must answer.|Hide columns the question never uses.|Can the remaining view still support it?',
  make('Does more available information always mean more should be included?', 'No, match fields to the purpose.','Yes, copy every available field.','Only if all fields have short names.','A working view should have a clear reason for each field.'),
  make('Why does a site-level question need a site key?', 'To group observations for the same station.','To reconstruct every possible personal detail','To remove the measurement unit','A relevant grouping key serves the specified analysis.'),
  [viewsCtrl,ctrl('Analysis','Regional','Site check')],seq,
  agreements+'Regional analysis needs just Region, Day and Depth. A site check also needs the anonymous Site code. Note and Alias are unnecessary in both tasks. The simulated view hides columns without altering any underlying data.',
  'Find the smallest complete view for each analysis. Compare absent required fields with included extras. Check what changes when the purpose changes.',
  (a,b,p)=>{
    const xs=views[a],n=3+b,extra=Math.max(0,xs.length-n),missing=Math.max(0,n-xs.length);
    return instrument(b?'Site check':'Regional summary',columnCard(xs,p)+status('Missing',missing,'Extra',extra,p),'Minimal and complete   ·   '+bool(!missing&&!extra),
      [['Visible',list(xs.map(j=>columns[j]))],['Required',list(columns.slice(0,n))],['Missing',missing],['Extra',extra],['Minimal and complete',bool(!missing&&!extra)]]);
  },
  [fields('Regional analysis needs three fields. All six are visible. How many are unnecessary?',3,'Six minus the required three.'),minimumQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A fictional table offers '+(n+h)+' fields. The stated purpose requires exactly '+h+' of them.'+(r?' A separate approved check also needs two additional fields.':''),
      fields('Extras for the original purpose?',n,'Compare available fields with those required.'),...(r?[fields('Smallest complete view for the second purpose?',h+2,'Include only the additional requirements.')]:[]),minimumQ(i));
  });
 lesson(54,'Prepare a permitted view','Choose a minimal working view and a use statement consistent with the fictional agreement.',
  'Prepare an analysis inside the classroom.|Check the columns in the view.|Read the proposed use note.|Which details should travel with this summary?',
  make('Does minimizing the table authorize a new use?', 'No, the permitted purpose still applies.','Yes, any smaller table is unrestricted.','Only if a source label is missing.','Minimization and permission are separate tests.'),
  make('Which note supports later review?', 'A record of source, purpose, fields and restrictions','A blank permission field','An unsupported claim that the data are public','A reader needs the conditions that govern the proposed use.'),
  [viewsCtrl,ctrl('Use note','Class only','Unrestricted')],[[2,0],[1,0],[0,0],[0,1]],
  agreements+'This regional classroom report requires only Region, Day and Depth. All three views retain those fields. The source card authorizes classroom analysis only. The proposed note must preserve that restriction. No publication occurs.',
  'Find a view with no unnecessary fields. Compare both use notes for that same view. Identify the source, purpose, selected fields and restriction a handoff should record.',
  (a,b,p)=>{
    const xs=views[a],n=xs.length-3;
    return instrument(b?'Unrestricted note':'Class-only note',columnCard(xs,p)+status('Extra fields',n,'Note fits',bool(!b),p),'Meets both checks   ·   '+bool(!n&&!b),
      [['Source','Synthetic classroom weather log'],['Visible',list(xs.map(j=>columns[j]))],['Extra fields',n],['Use note',b?'Unrestricted':'Class only'],['Meets checks',bool(!n&&!b)]]);
  },
  [fields('Core plus site includes four fields. The class report requires the first three only. How many extra fields?',1,'The Site code is unnecessary for this purpose.'),stewardQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('The fictional class-only report needs '+h+' fields. The initial view has all required fields plus '+n+' unnecessary ones. The accompanying note states '+(r?'unrestricted reuse.':'classroom analysis only.'),
      fields('How many fields should be omitted?',n,'Remove the unnecessary group from the view.'),...(r?[fields('How many remain?',h,'Retain the required group.')]:[]),
      Q(i,'Does the note match the stated purpose?',r?'No, it claims too much.':'Yes, it keeps the restriction.',r?'Yes, it keeps the restriction.':'No, it claims too much.','Only the column count matters.','Check the use note even after reducing the view.'),stewardQ(i));
  });

 const versionQ=i=>Q(i,'Why keep previous versions when a value is corrected?', 'A published summary may depend on an earlier version.','The newest file must give the same result.','A correction makes every earlier result impossible to check.','A specific version preserves the input needed to replay a result. Document what changed.');
 const lineageQ=i=>Q(i,'Why record the order of operations?', 'Filtering and transformation can depend on the units at that step.','Operations commute in every possible dataset.','The final number identifies every prior operation.','Keep the source, filter, units and sequence so another reader can reproduce the result.');
 const coverageQ=i=>Q(i,'Can a report with many rows still have a coverage gap?', 'Yes, repetition can leave whole sites or time slots absent.','No, a high count guarantees distinct target coverage.','Only when the missing sites are warmer.','Count distinct expected combinations. A duplicated key does not fill a missing one.');
 const reproduceQ=i=>Q(i,'Does reproducing a chart number make the coverage adequate?', 'No, the same restricted inputs can reproduce a biased summary.','Yes, exact reproduction guarantees all regions were included.','Yes, reproduction repairs missing values.','Reproducibility and coverage answer different questions. State the eligible frame and any exclusions.');
 const versions=[[0,2,4,6],[0,2,8,6],[0,2,8,10]];
 const rev=ctrl('Version','A','B','C');
 lesson(61,'Replay the published version','Use immutable snapshots and a correction log to reproduce an earlier total.',
  'An earlier chart cites one snapshot.|Read its values before the correction.|Move through two later versions.|Can you recover the first result?',
  make('Will a corrected file always reproduce the earlier total?', 'No, corrected inputs can change a summary.','Yes, the title forces the same result.','Only if the old version is unavailable.','Link the result to the precise input version.'),
  make('What should be documented with a correction?', 'The affected record, reason and version relationship','Only the new file color','A claim that every old value was identical','An audit trail connects the change to a reason and previous state.'),
  [rev,ctrl('Summary','Total','Mean')],seq,
  model+'A contains four daily depths. B corrects a transcription of day three from four to eight millimetres. C also corrects day four from six to ten. A prior exhibit cites A. Select the cited version rather than silently replacing its inputs.',
  'Reproduce the total for A. Compare it to C. Recalculate the mean on each version. Identify which two records account for the differences.',
  (a,b,p)=>{
    const xs=versions[a],v=b?mean(xs):sum(xs);
    const g=repeat(4,j=>card(71+80*j,142,xs[j],xs[j]===versions[0][j]?B:A,60)+label(71+80*j,193,'D'+(j+1),B,18))+tick(69,238,234,p);
    return instrument('Version '+rev.options[a],g+status('Summary',b?'Mean':'Total','Depth',v+' mm',p),'Changed days   ·   '+a,
      [['Version',rev.options[a]],['Depths (mm)',list(xs)],['Summary',b?'Mean':'Total'],['Result (mm)',v],['Changed since A',a]]);
  },
  [mm('Version A contains zero, two, four and six. Total?',12,'Use only the cited snapshot.'),versionQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A weather chart cites version A with a sum of '+2*n+' mm. Version B corrected one entry from '+h+' to '+(n+h)+' mm.'+(r?' Version C then adds a previously missing '+h+' mm record.':''),
      mm('Corrected total in B?',3*n,'Replace the original value once.'),...(r?[mm('Total in C?',3*n+h,'Add the newly included row once.')]:[]),versionQ(i));
  });
 const flowLog=(xs,p)=>repeat(3,j=>card(188,100+74*j,xs[j],j===2?T:B,274)+(j<2?seg([188,120+74*j],[188,152+74*j],D,3)+disk([188,120+74*j+p*30],4,A,K):''));
 lesson(62,'Trace each transformation','Reconstruct the source, conversion, filter and summary behind one displayed rainfall number.',
  'A chart shows one rainfall result.|Follow its input back to the log.|Check which units the filter expected.|Can you reproduce the entire sequence?',
  make('Does the final value alone identify every contributing observation?', 'No, different records can yield the same result.','Yes, any total preserves individual rows.','Only if the filter is missing.','An aggregate loses row-level detail.'),
  make('Which step matters before a threshold in millimetres?', 'Convert the readings or the threshold consistently.','Compare raw centimetres directly to the millimetre number.','Remove the original unit to avoid confusion.','Use a common scale before comparison.'),
  [ctrl('Threshold mm',10,20,30),ctrl('Source','A','B')],seq,
  model+'Source A lists one, two and three centimetres. B lists one, three and four. Convert all amounts to millimetres, keep readings at or above the chosen threshold and sum the remaining amounts. Each arrow marks a documented operation.',
  'Change the threshold without changing the source. Compare the kept values. Then change the version alone. Look for two thresholds giving the same total in source B.',
  (a,b,p)=>{
    const h=10+10*a,xs=b?[1,3,4]:[1,2,3],ys=xs.map(v=>v*10),kept=ys.filter(v=>v>=h);
    const g=flowLog([list(xs)+' cm',list(ys)+' mm',list(kept)+' mm'],p);
    return instrument('Source '+'AB'[b]+'   ·   at least '+h+' mm',g+status('Rows kept',kept.length,'Sum',sum(kept)+' mm',p),'Convert, filter, sum',
      [['Source','AB'[b]],['Original (cm)',list(xs)],['Converted (mm)',list(ys)],['Threshold (mm)',h],['Kept (mm)',list(kept)],['Sum (mm)',sum(kept)]]);
  },
  [mm('Amounts one, two and three centimetres. Sum those at or above twenty millimetres, in millimetres.',50,'Keep twenty and thirty after conversion.'),lineageQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A source has '+n+' entries of two centimetres and '+h+' entries of one centimetre. Convert by multiplying by ten, then retain values at least '+(r?10:20)+' mm.',
      records('Kept rows?',r?n+h:n,'Compare after unit conversion.'),mm('Sum of kept values?',r?20*n+10*h:20*n,'Count every kept amount once.'),lineageQ(i));
  });
 const duplicate=ctrl('Copies',1,2);
 lesson(63,'Audit the keys','Measure coverage using distinct station, day and time keys instead of raw row count.',
  'A report contains many repeated rows.|Check its distinct observation keys.|Look for missing time slots together.|Does the file cover its target?',
  make('Can a file have the expected row count and still miss keys?', 'Yes, repeats can hide gaps.','No, every row adds a new key.','Only when the schedule is unknown.','Count distinct scheduled station-time combinations.'),
  make('What belongs in the observation key?', 'Station, day and time slot','Only the measured temperature','Only the station’s region','The same value may be measured many times and at multiple sites.'),
  [slot,duplicate],seq,
  benchmark+'The target has 48 distinct station, day and slot combinations. Use four days. Two copies means each selected row is duplicated exactly once. These are repeated records, not new observations.',
  'Use noon only with two copies. Compare its row count and unique coverage with both slots at one copy. Identify which keys remain absent.',
  (a,b,p)=>{
    const k=weather(a,1).length,n=k*(1+b);
    return instrument(slot.options[a]+'   ·   '+(b?'two copies':'one copy'),sampleGraph(a,1,p)+status('Rows',n,'Distinct',k,p),'Missing target keys   ·   '+(48-k),
      [['Time',slot.options[a]],['Copies',1+b],['Rows',n],['Distinct',k],['Missing keys',48-k],['Coverage (%)',k*100/48]]);
  },
  [records('Twenty-four noon rows appear twice. How many distinct rows are present?',24,'The second copy adds no new observation keys.'),coverageQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('There are '+3*n+' expected keys. Only '+2*n+' distinct keys appear, each repeated in '+h+' copies total.'+(r?' Check raw file length too.':''),
      records('How many keys are absent?',n,'Compare distinct keys with expectations.'),...(r?[records('Raw file length?',2*n*h,'Count all copies, even repeated keys.')]:[]),coverageQ(i));
  });
 const sourceData=['Original','Corrected'];
 lesson(64,'Rebuild the station chart','Replay a versioned temperature summary and state site and time gaps even when the chart is reproducible.',
  'One weather chart needs a source trail.|Recover its version and station list.|Switch between the two daily slots.|Which limitations remain in the result?',
  make('Can the same chart mean arise from different station lists or times?', 'Yes, a mean does not identify the records.','No, the mean names every station.','Only if all stations have identical values.','Preserve the actual input keys and transformations.'),
  make('Why document the target as well as the recipe?', 'It reveals which records the recipe excludes.','It replaces source versioning.','It guarantees all stations responded.','A reproducible result can still describe only a subset.'),
  [slot,ctrl('Sites','All','No East'),ctrl('Source',...sourceData)],[[1,1,0],[1,1,1],[2,1,1],[2,0,1]],
  benchmark+'The corrected version uses those values. Original had an extra two degrees in every row because of a recorded conversion offset. All four days are used. Excluding East removes the two warmest sites. The recipe is version, sites, slots, arithmetic mean.',
  'Reconstruct the original noon-only, no-East mean. Apply the correction. Restore both slots and then all sites. Check the count against the target and state what the corrected summary describes.',
  (a,b,c,p)=>{
    const n=b?4:6,xs=weather(a,1,n).map(v=>v+(c?0:2)),v=mean(xs),name=sourceData[c];
    const g=flowLog([name,b?'West and Central':'All six stations',slot.options[a]],p);
    return instrument('Version to chart',g+status('Records',xs.length,'Mean',v+' °C',p),'Missing keys   ·   '+(48-xs.length),
      [['Version',name],['Sites',list(siteNames.slice(0,n))],['Times',slot.options[a]],['Records',xs.length],['Missing keys',48-xs.length],['Mean (°C)',v],['Corrected target (°C)',19]]);
  },
  [temp('Corrected noon-only no-East mean is twenty-three. Original was two degrees higher. Reproduce the original mean.',25,'Use the cited version to recover the older figure.'),reproduceQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A chart averages '+n+' noon records from a source with index sum '+n*(n+h)+'. A corrected version subtracts '+h+' from every record. The target also contains '+n+' morning records absent from both versions.'+(r?' Count missing keys too.':''),
      count('Original mean?',n+h,'index units','Divide the cited sum by its record count.'),count('Corrected noon mean?',n,'index units','The common offset shifts the mean equally.'),...(r?[records('Still missing?',n,'Neither version contains morning records.')]:[]),
      Q(i,'What can the corrected result describe directly?', 'The observed noon records only','All times without qualification','The missing morning records alone','Correction addresses the offset, not the absent time slot.'),reproduceQ(i));
  });
})(typeof window==='undefined'?globalThis:window);
