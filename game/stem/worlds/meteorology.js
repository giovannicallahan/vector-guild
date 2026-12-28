/* Meteorology • Synthetic observations and idealized weather. Classroom use only. Each mission is a deterministic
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
   const id='weatherLab'+key+f.beat+(f.intro?'i':'w');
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
   const id='U11-P02-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Meteorology',experiment,draw,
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

 const pass=v=>v?'Pass':'Miss',temp=v=>decimal(v,1)+' °C';
 const sat=t=>6.112*Math.exp(17.67*t/(243.5+t));
 const droplet=(x,y,c=Cyan)=>poly([[x,y-14],[x-9,y+3],[x-5,y+11],[x+5,y+11],[x+9,y+3]],c,Deep,2)+dot(x-3,y+2,2,White);
 function cloud(x,y,r=1){
   return '<g transform="translate('+x+' '+y+') scale('+r+')">'+
     dot(-37,2,26,'#a2bdcc')+dot(34,3,28,'#a2bdcc')+dot(0,-11,38,'#d7e8ef')+
     rect(-45,0,89,29,'#a2bdcc',13)+dot(-35,-5,20,'#c6dce8')+dot(25,-6,24,'#d7e8ef')+'</g>';
 }
 function ridges(s){
   return poly([[0,301],[117,167],[221,283],[345,131],[443,204],[481,155],[640,270],[711,232],[800,299],[800,390],[0,390]],'#21405d')+
     poly([[0,338],[102,245],[204,303],[310,227],[423,302],[594,205],[800,341],[800,390],[0,390]],'#102f49')+
     cloud(175+s.glide*40,143,.7);
 }
 function sensor(s,x,t){
   const y=287-4.5*t;
   return rect(x-25,92,50,211,Deep,24,Gray,4)+many(8,j=>line(x+28,113+j*24,x+53,113+j*24,Gray,3))+
     rect(x-11,y,22,321-y,Gold,10)+dot(x,305,29,Gold,Deep,5)+line(x-5,y+10,x-5,295,White,2);
 }
 function parcel(s,t,e,shade=false){
   const q=Math.min(1,e/sat(t)),n=Math.round(q*18);
   return sensor(s,156,t)+panel(266,95,411,240)+many(18,j=>{
     const x=315+55*(j%6)+s.glide*12,y=145+66*Math.floor(j/6);
     return j<n?droplet(x,y):dot(x,y,8,'none',Gray,2);
   })+(shade?cloud(466,203,1.1):'')+scan(212,360,407,s);
 }
 const cardinal=['North','East','South','West'];
 const top=(v=0)=>v===0?'Level':v>0?'Warmer':'Cooler';
 const wind=(x,y,b,len,s,c=Gold)=>{
   const a=b*Math.PI/2;return track(x,y,x+len*Math.sin(a),y-len*Math.cos(a),s,c);
 };
 const rule=(x,y,w,c=Gold)=>line(x,y,x+w,y,c,3)+many(11,j=>line(x+w*j/10,y-5,x+w*j/10,y+5,c,2));
 const degrees=(a,b,c)=>[a,b,c].map(x=>x+' °C');
 const choice=q=>q;

 const speech={
   11:'A station wakes before sunrise.|Two scales share one thermometer.|Follow the same column as sunlight returns.|How much did the air warm?',
   12:'The atmosphere presses on a station.|One display shows a longer number.|Change the unit beneath that reading.|Did the pressure itself change?',
   13:'The afternoon warms a sealed air sample.|Imagine keeping its pressure constant.|The water vapor amount stays fixed.|Watch the relative humidity reading.',
   14:'Three records arrive from the valley.|Check their clocks before comparing measurements.|A unit label changes between reports.|Which observations describe the same hour?',
   21:'A sample cools at steady pressure.|The vapor signal stays nearly level.|Follow the gap above its dew point.|When does that gap close?',
   22:'Cooling brings the sample to saturation.|Now continue lowering its temperature.|Some vapor joins tiny droplets.|Which part of the original vapor remains?',
   23:'Air moves toward a mountain ridge.|Watch it rise along the slope.|Cooling brings vapor closer to saturation.|Where might a cloud first appear?',
   24:'Track a parcel over the summit.|Clouds form along the rising path.|Imagine condensed water falling away immediately.|How warm is the air returning?',
   31:'A balloon climbs above the station.|Its sensor records the surrounding air.|Stack those readings against their heights.|Which layer cools faster with height?',
   32:'Two parcels share the same pressure.|One parcel warms above its surroundings.|Watch how their densities compare.|Which way does buoyancy act?',
   33:'Give a dry parcel a lift.|Compare it with the new surroundings.|Does buoyancy encourage the displacement?|Or does it pull the parcel back?',
   34:'The balloon reports several distinct layers.|Our parcel crosses its cloud base.|Its cooling rate changes during ascent.|Where is it warmer than surrounding air?',
   41:'Pressure changes along a measured route.|Compare the distances between equal steps.|A shorter crossing feels a steeper change.|Which way does the pressure force point?',
   42:'Follow moving air above a rotating planet.|Keep the initial direction in view.|Now cross into the other hemisphere.|Which side does the motion favor?',
   43:'Upper winds slide along pressure contours.|Near the ground, drag slows the flow.|A crosswise component now appears.|How directly does air approach lower pressure?',
   44:'Read the arrows at two heights.|Upper flow follows straight pressure contours.|Surface flow crosses them at an angle.|What changed in the balance of forces?',
   51:'Two broad regions approach the coast.|One arrived from an inland plain.|The other crossed a warm ocean.|Compare their temperature and moisture records.',
   52:'Cool air advances across the valley.|Watch a station ahead of the boundary.|Its wind and temperature begin to change.|Which air mass takes its place?',
   53:'Trace the contours around a pressure minimum.|Compare opposite sides of the low.|Surface winds curve toward the center.|Which way does circulation turn?',
   54:'Four stations transmit along a route.|One interval shows a sharp temperature drop.|Check the moisture and wind records too.|Which interval holds the strongest evidence?',
   61:'A narrow shower crosses the forecast grid.|Each cell reports an area average.|Change the spacing and compare the peaks.|What detail disappears inside larger cells?',
   62:'Several forecasts start from nearby states.|Follow their different paths toward the valley.|Some produce rain while others stay dry.|What fraction reaches the rainfall threshold?',
   63:'A probability forecast meets an actual event.|The distance between them becomes a score.|Compare many forecasts on matching dates.|Which system makes smaller squared errors?',
   64:'Sort the forecasts by stated probability.|Count events within each group separately.|Compare the observed rate with the forecast.|Where does confidence outrun the evidence?'
 };
 lessons(11,{
   title:'One thermometer, two scales',goal:'Distinguish absolute temperature conversion from conversion of a warming interval.',
   prediction:opts(2,'Two station temperatures differ by 5 °C. How large is that difference in kelvins?','5 K.|278.15 K.|9 K.', 'Celsius and kelvin scales have equal spacing. Their zero points differ.','Use a difference, not an absolute reading.'),
   reason:opts(1,'Why does a Celsius change convert to Fahrenheit without adding 32?','The same offset cancels between readings.|The offset changes every hour.|The scales have equal spacing.', 'Subtracting two absolute conversions removes the shared offset.','Convert both readings before subtracting.'),
   controls:[['Dawn temperature',degrees(5,10,15)],['Warming',degrees(2,5,8)]],trials,film,
   observe(a,b){const t=5+5*a,d=2+3*b;
     return state(a,b,[['Later temperature',temp(t+d)],['Later in Fahrenheit',decimal(32+1.8*(t+d))+' °F'],['Rise',decimal(1.8*d)+' °F'],['Kelvin change',d+' K']],'Fahrenheit is 32 plus 1.8 times Celsius. The interval uses only the factor 1.8. Celsius and kelvin intervals agree.','Shift the starting temperature and keep the same warming. Which changes stay fixed?',{t,d});},
   paint:({t,d},s)=>['Dawn '+temp(t)+'   •   rise '+temp(d),'Final reading '+decimal(32+1.8*(t+d))+' °F',ridges(s)+sensor(s,316,t+(s.intro?s.glide:1)*d)+chip(545,212,211,temp(t+d),Gold)],
   guide:guide('A station warms by 10 °C. What is the increase in °F?',18,'°F','Multiply the change by 1.8.','The 32-degree offset cancels.')
 },(i,rev)=>{const n=origin(i,rev,35,1)/10;
   return specimen('A station warms from 4 °C to '+decimal(4+n)+' °C. Use °F = 32 + 1.8 × °C.',
    number(rev?'What is the final Fahrenheit temperature?':'How large is the Fahrenheit rise?',decimal(1.8*n+(rev?39.2:0)),'°F','Apply the formula to the final reading or multiply the temperature change by 1.8.','An absolute temperature includes an offset.'),
    claim(i,'How does the numerical rise in kelvins compare with the rise in Celsius?','Same.|Larger.|Smaller.',0,'Only the zero points differ.','Compare tick spacing.'));
 });
 lessons(12,{
   title:'A longer pressure number',goal:'Normalize pressure units before comparing readings at one elevation.',
   prediction:opts(0,'A station reports 1000 hPa then 100000 Pa. What change is recorded?','None.|A hundredfold rise.|A hundredfold fall.', 'One hectopascal equals one hundred pascals.','Put both readings in Pa.'),
   reason:opts(1,'Why compare the same station or account for elevation?','Pressure generally decreases with height.|Units depend on latitude.|All stations have identical pressure.', 'Air above a higher location typically weighs less per unit area.','Imagine the overlying column.'),
   controls:[['Pressure in hPa',['990','1000','1010']],['Second display',['Pa','kPa','hPa']]],trials,film,
   observe(a,b){const p=990+10*a,q=p*[100,.1,1][b],u=['Pa','kPa','hPa'][b];
     return state(a,b,[['Station',p+' hPa'],['Second display',q+' '+u],['Same physical pressure','Yes']],'Pressure is force per area. One hPa is 100 Pa and one kPa is 1000 Pa. The gauge compares equivalent labels.','Convert the same reading three ways. Look for any motion of the needle.',{p,q,u});},
   paint:({a,p,q,u},s)=>['Station '+p+' hPa','Same pressure   •   '+q+' '+u,
     dot(400,222,124,Deep,Slate,6)+many(13,j=>{const t=radians(210+10*j);return line(400+90*Math.cos(t),222+90*Math.sin(t),400+110*Math.cos(t),222+110*Math.sin(t),White,3);})+
     arrow(400,222,400+(a-1)*71,131+26*(a-1)**2,Gold,8)+beacon(400,222)+tag(400,292,q+' '+u)+scan(126,355,545,s)],
   guide:guide('Convert 1008 hPa to Pa.',100800,'Pa','Multiply by one hundred.','Hecto means one hundred.')
 },(i,rev)=>{const n=origin(i,rev,30,1),k=i%2;
   return specimen('The same station changes from 1000 hPa to '+(100000+(k?-n:n))+' Pa. One hPa equals 100 Pa.',
    number(rev?'If the same signed change repeats, what is the next reading in hPa?':'Find the absolute size of the change in hPa.',rev?decimal(1000+(k?-1:1)*n/50):n/100,'hPa','Express the second pressure in hPa, then compare it with the first. A repeat continues in the same direction.','Keep the sign until you know the direction.'),
    claim(i,'Which trend occurred?','Rising.|Falling.|Steady.',k,'Compare after converting to common units.','Check the relative size of both pressures.'));
 });
 const eIndex=[5,8,10];
 lessons(13,{
   title:'A falling percentage',goal:'Relate vapor pressure to saturation at different temperatures.',
   prediction:opts(1,'Warm a parcel at fixed total pressure without changing its vapor content. What happens to relative humidity below saturation?','It falls.|It rises.|It must stay constant.', 'Saturation vapor pressure rises with temperature while the actual vapor pressure stays fixed here.','Which term in the fraction grows?'),
   reason:opts(0,'Can equal relative humidity at two temperatures imply different vapor pressures?','Yes.|No, the percentage fixes pressure.|Only if one temperature is negative.', 'The denominator changes with temperature.','Compare the saturation values.'),
   controls:[['Parcel temperature',degrees(10,20,30)],['Vapor pressure in hPa',['5','8','10']]],trials,film,
   observe(a,b){const t=10+10*a,e=eIndex[b],limit=sat(t),rh=100*e/limit;
     return state(a,b,[['Saturation over water',decimal(limit,2)+' hPa'],['Relative humidity',decimal(rh,1)+'%'],['Actual vapor pressure',e+' hPa']],'Relative humidity is 100 times actual vapor pressure divided by the saturation pressure over liquid water at this temperature. Symbols show the rounded fraction of saturation.','Hold vapor pressure fixed and warm the parcel. Does water have to leave for the percentage to fall?',{t,e,limit,rh});},
   paint:({t,e,rh},s)=>[temp(t)+'   •   vapor '+e+' hPa','Relative humidity '+decimal(rh,1)+'%',parcel(s,t,e)],
   guide:guide('Actual vapor pressure is 6 hPa and saturation pressure is 12 hPa. Find relative humidity.',50,'%','Six is half of twelve.','Multiply the fraction by one hundred.')
 },(i,rev)=>{const n=origin(i,rev,200,1);
   return specimen('A parcel holds vapor pressure '+decimal(n/25)+' hPa. As it warms at constant total pressure, saturation pressure grows from 20 to 40 hPa.',
     number(rev?'By how many percentage points does relative humidity fall?':'Find the initial relative humidity.',decimal(n/(rev?10:5)),rev?'percentage points':'%','Compute 100 times actual over saturation at each endpoint. Subtract the two percentages for the fall in points.','Actual vapor pressure is fixed.'),
     claim(i,'What does the decrease show?','A larger saturation pressure.|Vapor necessarily escaped.|A smaller saturation pressure.',0,'The same numerator is divided by a larger value.','Track the denominator.'));
 });
 const clock=h=>String(h).padStart(2,'0')+':00';
 lessons(14,{
   title:'Two clocks at the valley',goal:'Match a station record to a reference in time and pressure units.',
   prediction:opts(0,'A clock at UTC plus two hours shows 14:00. Which UTC report matches?','12:00.|14:00.|16:00.', 'The local clock runs two hours ahead.','Subtract the stated offset.'),
   reason:opts(2,'Can identical pressures alone identify simultaneous records?','No, a reading may recur.|Yes, pressure never repeats.|Yes, units determine time.', 'A matching value is compatible with many timestamps.','Check the clock independently.'),
   controls:[['Clock at UTC + 2',['13:00','14:00','15:00']],['Pressure in Pa',['100000','100200','100400']]],trials,film,
   observe(a,b){const hour=11+a,p=1000+2*b;
     return state(a,b,[['UTC',clock(hour)],['Normalized',p+' hPa'],['Matches both',pass(hour===12&&p===1002)]],'The reference station entry is 12:00 UTC and 1002 hPa. Subtract two hours from the local clock and divide Pa by 100. All reports are from one date and station.','Make one field agree, then both. Can the pressure match at the wrong hour?',{p,hour});},
   paint:({p,hour},s)=>['Reference   12:00 UTC   •   1002 hPa','Record   '+clock(hour)+' UTC   •   '+p+' hPa',
     dot(257,222,111,Deep,Slate,4)+many(12,j=>dot(257+90*Math.sin(j*Math.PI/6),222-90*Math.cos(j*Math.PI/6),6,White))+
     arrow(257,222,257+63*Math.sin(hour*Math.PI/6),222-63*Math.cos(hour*Math.PI/6),Gold,8)+chip(559,222,253,p+' hPa')+scan(122,355,556,s)],
   guide:guide('A gauge reads 100500 Pa. What is its value in hPa?',1005,'hPa','Divide pascals by one hundred.','Normalize the units.')
 },(i,rev)=>{const n=origin(i,rev,21,1),k=i%3;
   return specimen('A station reference says 12 UTC at '+decimal(990+n/20)+' hPa. A proposed copy on the same date reads '+(k===0?14:15)+' local at UTC + 2 and '+(99000+5*n+(k===2?0:n))+' Pa.',
     number(rev?'What is the pressure gap from the reference in hPa, as a magnitude?':'Convert the proposed pressure to hPa.',rev?(k===2?0:n/100):decimal(990+(k===2?5:6)*n/100),'hPa','Divide by 100 to convert pascals, then compare to the reference for the gap.','Use the same pressure units.'),
     claim(i,'Which fields disagree?','Pressure only.|Time and pressure.|Time only.',k,'The matching local hour is 14. Multiply the reference pressure by 100 before comparing pascals.','Convert each field independently.'));
 });
 const mix=t=>622*sat(t)/(1000-sat(t));
 function ridge(s,base,crest,both=false){
   const y=h=>323-70*h,f=s.intro?s.glide:1;
   const u=(both?2:1)*f,x=116+284*u,h=crest*(1-Math.abs(1-u));
   return many(4,j=>line(95,y(j),707,y(j),Slate,2,'5 8')+tag(60,y(j)+8,j,Gray))+
     poly([[116,323],[400,y(crest)],[684,323]],'#245264',Cyan,3)+
     poly([[400,y(crest)],[684,323],[400,323]],'#14263f')+
     (base<=crest?cloud(116+284*base/crest,y(base),.72):'')+
     beacon(x,y(h)-10,Gold)+tag(401,367,'Height in km',White);
 }
 lessons(21,{
   title:'The dew point gap',goal:'Estimate the cooling needed to reach saturation at fixed pressure and vapor content.',
   prediction:opts(0,'Air at 22 °C has a dew point of 15 °C. How much cooling at constant pressure reaches saturation?', '7 °C.|15 °C.|37 °C.','At fixed vapor content and pressure, cooling to the dew point reaches saturation.','Find the initial gap.'),
   reason:opts(1,'Why can the dew point stay fixed while this sample cools toward saturation?','Its vapor pressure stays fixed.|Its relative humidity stays fixed.|Its temperature cannot change.', 'The dew point is the temperature of saturation at that vapor pressure.','Consider the vapor amount and total pressure.'),
   controls:[['Dew point',degrees(8,12,16)],['Cooling',degrees(2,4,8)]],trials,film,
   observe(a,b){const d=8+4*a,t=24-[2,4,8][b],e=sat(d);
     return state(a,b,[['New temperature',temp(t)],['Remaining gap',temp(t-d)],['Relative humidity',decimal(100*e/sat(t),1)+'%']],'A sample starts at 24 °C and cools at constant pressure with no vapor loss up to saturation. At that point the temperature equals the dew point.','Find the combination with zero gap. Compare two other runs at the same temperature.',{t,d,e});},
   paint:({t,d,e},s)=>['Sample '+temp(t)+'   •   dew point '+temp(d),'Remaining gap '+temp(t-d),parcel(s,t,e)],
   guide:guide('At 20 °C with dew point 13 °C, what additional cooling reaches saturation?',7,'°C','Subtract dew point from air temperature.','Compare temperatures in the same units.')
 },(i,rev)=>{const gap=origin(i,rev,31,1)/10,k=i%2,drop=decimal(gap+(k?-1:1));
   return specimen('Air at 29 °C has a dew point of '+decimal(29-gap)+' °C. At fixed pressure, it cools '+drop+' °C with vapor initially unchanged.',
     number(rev?'Find the final air temperature after the stated cooling.':'How much cooling from the start first reaches saturation?',rev?decimal(29-drop):decimal(gap),'°C','Subtract the cooling from the starting value for the final temperature. The initial gap determines when saturation begins.','A prescribed final temperature may be below the original dew point.'),
     claim(i,'Is saturation reached along the path?','Yes.|No.|It starts saturated.',k,'Compare total cooling with the initial gap. Further cooling after saturation can condense vapor.','Look for crossing the dew point.'));
 });
 lessons(22,{
   title:'Water changes phase',goal:'Track vapor and condensed mass separately in a parcel cooled at fixed pressure.',
   prediction:opts(1,'Air is saturated over water. Cool it further at fixed pressure with droplets available. What happens at equilibrium?','Some vapor condenses.|The vapor mass must increase.|The dew point remains above the final temperature.', 'A lower saturation vapor pressure leaves less water in vapor form.','Which phase accepts the excess?'),
   reason:opts(2,'Why compare water mass per kilogram of dry air here?','Dry air mass is fixed while water changes phase.|The pressure unit is a mass.|Cooling destroys water.', 'Use one fixed reference mass throughout the parcel calculation.','Which component remains unchanged?'),
   controls:[['Initial dew point',degrees(12,16,20)],['Final temperature',degrees(8,12,16)]],trials,film,
   observe(a,b){const d=12+4*a,t=8+4*b,initial=mix(d),v=Math.min(initial,mix(t)),loss=initial-v;
     return state(a,b,[['Initial vapor',decimal(initial,2)+' g/kg'],['Remaining vapor',decimal(v,2)+' g/kg'],['Liquid formed',decimal(loss,2)+' g/kg']],'Cool a sample from 24 °C at 1000 hPa. Saturation mixing ratio over liquid water is 622 eₛ/(1000 − eₛ) g per kg dry air, with eₛ in hPa. Condensation takes only the excess. Values round independently.','Compare a final temperature above the original dew point, exactly equal to it, and below it.',{d,t,v,loss});},
   paint:({d,t,loss},s)=>['Dew point '+temp(d)+'   •   final '+temp(t),'Liquid '+decimal(loss,2)+' g per kg dry air',parcel(s,t,Math.min(sat(d),sat(t)),loss>0)],
   guide:guide('Initial vapor is 12 g/kg dry air. The final saturation limit is 9 g/kg. How much condenses?',3,'g/kg','Nine remain vapor and three become liquid.','Use the excess only.')
 },(i,rev)=>{const n=origin(i,rev,52,1)/10;
   return specimen('An ideal parcel has 2 kg of dry air with '+decimal(3+n)+' g/kg of vapor. Cooling lowers its saturation limit to 3 g/kg. The parcel retains all water.',
     number(rev?'Find the total liquid mass at equilibrium.':'Find the condensed amount per kilogram of dry air.',decimal(n*(rev?2:1)),rev?'g':'g/kg','Subtract the final saturation limit, then multiply by dry mass only for total liquid.','Watch the mass basis.'),
     claim(i,'What happened to total water mass?','It stayed fixed.|It rose.|It fell.',0,'Water changed phase without leaving.','Count both phases.'));
 });
 lessons(23,{
   title:'Cloud above the slope',goal:'Locate first saturation during an ideal unsaturated ascent.',
   prediction:opts(0,'A rising parcel cools 10 °C per km while its dew point falls 2 °C per km. What happens to their gap?','It narrows by 8 °C per km.|It grows by 12 °C per km.|It stays fixed.', 'The air temperature catches up with its more slowly falling dew point.','Find the difference between rates.'),
   reason:opts(2,'What does the first meeting of temperature and dew point indicate?','Saturation here.|Guaranteed rain at the ground.|All vapor has vanished.', 'Saturation permits cloud droplets. Rain requires additional growth and survival below cloud.','Separate the onset of saturation from precipitation.'),
   controls:[['Starting gap',degrees(8,16,24)],['Crest in km',['1','2','3']]],trials:[[1,0,'Below base'],[1,1,'At base'],[1,2,'Above base']],film,
   observe(a,b){const base=a+1,crest=b+1;
     return state(a,b,[['Estimated cloud base',base+' km'],['Crest reaches base',crest>=base?'Yes':'No'],['Ascent above base',Math.max(0,crest-base)+' km']],'For this approximate model only, unsaturated air cools 10 °C/km and its dew point falls 2 °C/km. Divide the starting gap by eight. The symbol marks the possible cloud base.','Move the crest through the estimated cloud base and distinguish touching from rising above it.',{base,crest});},
   paint:({base,crest},s)=>['Initial gap '+temp(8*base)+'   •   crest '+crest+' km',base<=crest?'Saturation at '+base+' km':'Base above this ridge',ridge(s,base,crest)],
   guide:guide('A 12 °C gap closes by 8 °C per km. Find the estimated base height.',1.5,'km','Divide twelve by eight.','Use the gap closure rate.')
 },(i,rev)=>{const h=origin(i,rev,65,1)/100,k=i%2;
   return specimen('During ascent, a gap of '+decimal(8*h)+' °C closes by 8 °C per km. A ridge rises '+decimal(h+(k?-.2:.2))+' km above the start.',
     number(rev?'If the initial gap halves, what is the new estimated base height?':'What is the estimated base height?',decimal(h/(rev?2:1)),'km','Divide the corresponding gap by the closure rate.','A smaller gap closes sooner.'),
     claim(i,'Can the original ascent reach saturation?','Yes.|No.|It starts saturated.',k,'The ridge must be at least as high as the original base.','Compare with the original estimate.'));
 });
 function crossing(a,b){
   const base=a+1,crest=b+1,wet=Math.max(0,crest-base),peak=32-10*crest+4*wet;
   return {base,crest,wet,peak,lee:peak+10*crest};
 }
 lessons(24,{
   title:'Across the mountain',goal:'Model changing temperature and moisture through ascent, cloud and descent.',
   prediction:opts(0,'In an ascent with condensation and immediate water removal, why can descending air return warmer?','It cooled more slowly while saturated.|It gained dry mass at the summit.|The descending height was zero.', 'Latent heat released during condensation reduces the cooling rate. The drier descent follows a different path.','Compare the two legs over the same height.'),
   reason:opts(1,'Why specify what happens to condensed water?','Retained droplets could evaporate and cool descending air.|Water has no energy effects.|A cloud guarantees the same descent.', 'Removing liquid prevents that evaporative cooling in this idealized descent.','Which phase is carried down?'),
   controls:[['Starting dew point',degrees(24,16,8)],['Crest in km',['1','2','3']]],trials:[[1,0,'Below base'],[1,1,'Just reaches base'],[0,2,'Water removed']],film,
   observe(a,b){const c=crossing(a,b);
     return state(a,b,[['Saturation height',c.base+' km'],['Crest temperature',temp(c.peak)],['Saturated ascent',c.wet+' km'],['Moisture loss',c.wet?'Some':'None'],['Leeward temperature',temp(c.lee)]],'Start at 32 °C. Before saturation, temperature and dew point fall by 10 and 2 °C/km. Above the base, use an illustrative 6 °C/km and remove condensate immediately. Descending air warms 10 °C/km. Real saturated rates vary.','Find a crest that reaches saturation with no further ascent. Compare its return with a taller crossing.',c);},
   paint:({base,crest,peak,lee},s)=>['Base '+base+' km   •   ridge '+crest+' km','Peak '+temp(peak)+'   •   return '+temp(lee),ridge(s,base,crest,true)],
   guide:guide('A parcel reaches a 2 km summit at 15 °C. It warms 10 °C/km all the way down. What is its return temperature?',35,'°C','Add twenty degrees on descent.','Use the height descended.')
 },(i,rev)=>{const h=origin(i,rev,64,1)/100,k=i%3,H=decimal(h+(k-1)*.25),peak=decimal(30-H*10+(k===2?1:0));
   return specimen('A parcel starts at 30 °C with gap '+decimal(8*h)+' °C. It rises '+H+' km. The gap closes by 8 °C/km. Cool by 10 °C/km before saturation and 6 °C/km after, removing condensate. Descend the same distance at 10 °C/km warming.',
     number(rev?'How much warming occurs during descent alone?':'Find the summit temperature.',rev?decimal(H*10):peak,'°C','Only the part above saturation cools more slowly. On descent apply the dry rate to the whole height.','Split ascent at the base if reached.'),
     claim(i,'Where is first saturation relative to the summit?','Above the summit if ascent continued.|Exactly at the summit.|Below the summit.',k,'Divide initial gap by closure rate and compare with ridge height.','Equality is a separate case.'));
 });
 function profile(s,air,parcel){
   const X=t=>191+13.6*t,Y=j=>327-70*j;
   return panel(88,78,624,288)+many(4,j=>line(176,Y(j),665,Y(j),Slate,2,'7 7')+tag(137,Y(j)+10,j,White))+
     [air,parcel].map((series,k)=>series?curve(series.map((v,j)=>[X(v),Y(j)]),k?Gold:Cyan,5)+
       series.map((v,j)=>k?diamond(X(v),Y(j),10,Gold):dot(X(v),Y(j),11,Deep,Cyan,3)).join(''):'').join('')+
     line(180,327-210*s.glide,673,327-210*s.glide,White,2)+tag(377,357,'Warmer →',White);
 }
 lessons(31,{
   title:'The balloon profile',goal:'Measure the environmental temperature lapse rate from two levels.',
   prediction:opts(1,'From 0 to 2 km, measured temperature drops 12 °C. What is the mean lapse rate?','6 °C/km.|12 °C/km.|24 °C/km.', 'Divide the temperature drop by the vertical interval.','Use the distance between the readings.'),
   reason:opts(0,'Can the mean over a deep layer conceal a local inversion?','Yes, a smaller layer can warm with height.|No, the mean fixes every layer.|Only if all readings are equal.', 'A mean describes two endpoints and can hide structure between them.','Check intermediate levels.'),
   controls:[['First km change',degrees(-8,-4,2)],['Second km change',degrees(-9,-5,-1)]],trials:[[0,1,'Cooling'],[2,1,'Inversion below'],[2,2,'Compare mean']],film,
   observe(a,b){const d=[-8,-4,2][a],e=-9+4*b,T=[27,27+d,27+d+e,21+d+e];
     return state(a,b,[['Readings at 0–3 km',T.join(', ')+' °C'],['First km lapse',-d+' °C/km'],['Mean over first 2 km',-(d+e)/2+' °C/km'],['First km inversion',d>0?'Yes':'No']],'Circles mark the environment every kilometre. A positive lapse rate means cooling upward. A layer that warms upward is an inversion. The third kilometre cools by 6 °C.','Create an inversion in the lowest layer while retaining net cooling across two kilometres.',{T});},
   paint:({T},s)=>['Environment   •   height in km','First two km   '+temp(T[0])+' to '+temp(T[2]),profile(s,T)],
   guide:guide('A layer cools by 15 °C in 3 km. What is its mean lapse rate?',5,'°C/km','Divide fifteen by three.','Use the layer thickness.')
 },(i,rev)=>{const n=origin(i,rev,400,1)/100,k=i%2;
   return specimen('A profile reads 20 °C near the surface, '+(k?22:18)+' °C at 1 km and '+decimal(20-2*n)+' °C at 2 km.',
    number(rev?'Find the lapse rate in the second kilometre.':'Find the mean lapse rate over both kilometres.',rev?decimal(2*n+(k?2:-2)):n,'°C/km','Subtract the upper temperature from the lower and divide by layer depth.','Locate both endpoints of the requested layer.'),
    claim(i,'Which layer, if any, has an inversion?','Neither.|First only.|Second only.',k,'An inversion means warming with height.','Compare adjacent readings.'));
 });
 lessons(32,{
   title:'Which parcel rises?',goal:'Predict buoyancy from temperature under the same pressure and composition.',
   prediction:opts(0,'At equal pressure and composition, how does a warmer parcel compare to its surroundings?','Less dense.|Denser.|Always equally dense.','Ideal gas density at fixed pressure varies inversely with absolute temperature.','Use kelvins.'),
   reason:opts(2,'Why specify the composition for this comparison?','Water vapor content can affect density.|All gases have identical density.|Humidity determines gravity.', 'The simple comparison assumes identical composition. Real air may require virtual temperatures.','Temperature is only one density factor.'),
   controls:[['Environment in K',['285','290','295']],['Parcel difference in K',['−3','0','+3']]],trials:[[0,0,'Cool parcel'],[0,1,'Neutral'],[0,2,'Warm parcel']],film,
   observe(a,b){const T=285+5*a,d=3*b-3,B=9.81*d/T;
     return state(a,b,[['Parcel',T+d+' K'],['Density relative to air',decimal(T/(T+d),4)],['Buoyancy estimate',signed(decimal(B,3))+' m/s²'],['Direction',['Down','Neutral','Up'][b]]],'For equal composition and pressure, parcel density divided by environmental density is Tair/Tparcel. Use B ≈ 9.81 times the temperature difference divided by Tair in kelvins, ignoring drag and mixing.','Compare a warmer parcel with a colder one at the same pressure.',{T,d});},
   paint:({T,d,b},s)=>['Air '+T+' K   •   parcel '+(T+d)+' K',['Downward','Neutral','Upward'][b]+' buoyancy estimate',ridges(s)+
     dot(402,222-d*19*s.glide,58,'#142b50ee',Cyan,4)+tag(402,232-d*19*s.glide,T+d,White)+arrow(526,222,526,222-d*31,Gold)],
   guide:opts(1,'The parcel and environment have equal temperature, pressure and composition. What is the ideal buoyancy?','Zero.|Upward.|Downward.', 'The densities match.','Compare equal volumes.')
 },(i,rev)=>{const n=origin(i,rev,40,1),k=i%2;
   return specimen('A parcel at '+decimal(300+(k?-1:1)*n/100)+' K is compared to 300 K air at the same pressure and composition. For an estimate use buoyancy = 10 × (parcel − air) / 300 in m/s².',
    number(rev?'If the temperature contrast doubles, what is the new buoyancy magnitude? Round to four decimals.':'Find the size of the temperature difference.',rev?decimal(n/1500):n/100,rev?'m/s²':'K','Use the absolute temperature difference. Double it only for the modified parcel, using the stated gravity estimate.','Magnitude is nonnegative.',.000051),
    claim(i,'Which way does the original buoyancy act?','Upward.|Downward.|No direction.',k,'At fixed composition the warmer parcel is lighter.','Compare with 300 K.'));
 });
 lessons(33,{
   title:'Push and release',goal:'Test static stability with a dry parcel displaced upward from equilibrium.',
   prediction:opts(2,'An unsaturated parcel starts in equilibrium, then cools faster than its surroundings on ascent. What buoyancy results?','Restoring, downward.|Upward.|Always neutral.', 'At the same height the lifted parcel is colder and denser in this dry model.','Compare both at their new height.'),
   reason:opts(0,'Why specify a dry parcel?','Condensation changes the cooling rate.|Saturation removes gravity.|All air cools at one fixed rate.', 'Latent heat changes the ascent of saturated air. This test compares only dry parcels.','What process is absent?'),
   controls:[['Environmental lapse in °C/km',['6','10','12']],['Displacement in km',['0.5','1','1.5']]],trials:[[0,1,'Stable'],[1,1,'Neutral'],[2,1,'Unstable']],film,
   observe(a,b){const rate=[6,10,12][a],z=(b+1)/2,air=30-rate*z,p=30-10*z,verdict=['Stable','Neutral','Unstable'][a];
     return state(a,b,[['Environment',temp(air)],['Dry parcel',temp(p)],['Parcel minus environment',signed(p-air)+' °C'],['Dry stability',verdict]],'Start both at 30 °C. A dry parcel cools at the rounded rate of 10 °C/km. A cooler lifted parcel tends to return, while a warmer parcel has buoyancy in the direction of the lift.','Find the environmental rate where a larger dry displacement leaves no contrast.',{z,air,p,verdict});},
   paint:({z,air,p,verdict},s)=>['After lifting '+z+' km   •   '+verdict,'Air '+temp(air)+'   •   parcel '+temp(p),
     ridges(s)+line(270,323-z*130,642,323-z*130,Gray,3,'6 9')+dot(385,323-z*130*s.glide,39,Deep,Gold,4)+
     chip(593,323-z*130,161,temp(air))+scan(153,359,492,s)],
   guide:opts(2,'A lifted dry parcel is 12 °C while the environment is 14 °C. What is the tendency?', 'Return downward.|Accelerate upward.|Neutral.', 'The lifted parcel is cooler.','Compare at the same height.')
 },(i,rev)=>{const h=origin(i,rev,35,1)/100,k=i%3,r=[7,10,11][k];
   return specimen('At the surface, dry air and parcel both start at 31 °C. The environment cools '+r+' °C/km. The dry parcel cools 10 °C/km. Lift it '+h+' km.',
    number(rev?'Find the environmental temperature at that height.':'Find the parcel temperature at that height.',decimal(31-h*(rev?r:10)),'°C','Subtract the appropriate rate times height from the initial reading.','Use the rate belonging to the requested air.'),
    claim(i,'How does this layer respond to the dry displacement?','Stable.|Neutral.|Unstable.',k,'A parcel that cools faster develops downward buoyancy.','Compare both lapse rates.'));
 });
 lessons(34,{
   title:'Beyond cloud base',goal:'Track a changing parcel lapse rate against an observed environmental profile.',
   prediction:opts(1,'Above cloud base a parcel cools 6 °C/km while the environment cools 8 °C/km. What happens to parcel minus air per kilometre?','It increases by 2 °C.|It decreases by 2 °C.|It becomes zero immediately.', 'The environment cools faster. The change in the difference does not determine the starting difference.','Subtract rates with their signs.'),
   reason:opts(2,'Does slower cooling aloft guarantee immediate positive temperature contrast?','No, a colder parcel may need to catch up.|Yes, it instantly becomes warmer.|Yes, at any starting temperature.', 'A previous temperature deficit may persist.','Check the numbers at the cloud base.'),
   controls:[['Base in km',['1','2','3']],['Profile',['Gentle','Steep','Layered']]],trials:[[0,0,'Gentle'],[0,1,'Steeper'],[1,2,'New base']],film,
   observe(a,b){const base=a+1,air=[[30,24,18,12],[30,21,12,3],[30,20,15,6]][b],p=seq(4,j=>30-10*j+4*Math.max(0,j-base));
     return state(a,b,[['Air from 0–3 km',air.join(', ')+' °C'],['Parcel from 0–3 km',p.join(', ')+' °C'],['Contrast at 3 km',signed(p[3]-air[3])+' °C'],['Parcel at 3 km',top(p[3]-air[3])]],'Cyan circles show the environmental readings. The amber parcel cools 10 °C/km to cloud base, then an illustrative 6 °C/km. Compare temperatures only. A full buoyancy test would also consider moisture and condensate.','Find a parcel colder than its surroundings at 1 km but warmer at 3 km.',{base,p,air});},
   paint:({p,air,base},s)=>['Profile in km   •   cloud base '+base+' km','At 3 km   •   parcel '+top(p[3]-air[3]).toLowerCase(),profile(s,air,p)],
   guide:guide('Air starts at 28 °C and cools 10 °C in the first km, then 6 °C in the second. What is the final temperature?',12,'°C','Subtract the two distinct layer changes.','Apply both cooling rates.')
 },(i,rev)=>{const h=origin(i,rev,41,1)/100,k=i%3,p=decimal(31-10*h-6);
   return specimen('A parcel at 31 °C rises '+h+' km to cloud base and then 1 km farther. It cools at 10 °C/km below base and 6 °C/km above. The top environmental temperature is '+decimal(p+k-1)+' °C.',
    number(rev?'If cloud base were 0.2 km lower at the same top height, find the new parcel temperature there.':'Find the original parcel temperature at the top.',decimal(p+(rev?.8:0)),'°C','Each kilometre shifted from dry to saturated ascent replaces 10 °C cooling with 6 °C. Keep total ascent fixed.','Split the total height into two stages.'),
    claim(i,'At the original top, how does the original parcel compare with the air?','Warmer.|Equal.|Cooler.',k,'Use the original cloud base to compare temperatures at the same height.','Do not infer full buoyancy from temperature alone.'));
 });
 function weatherChart(s,low,body,space=66){
   const rot=low*90;
   return panel(149,87,502,270)+'<g transform="rotate('+rot+' 400 222)">'+
     many(5,j=>line(253,222+space*(j-2),547,222+space*(j-2),'#768cae',3))+'</g>'+
     tag(400+301*Math.sin(rot*Math.PI/180),232-124*Math.cos(rot*Math.PI/180),'L',Cyan)+
     tag(400-301*Math.sin(rot*Math.PI/180),232+124*Math.cos(rot*Math.PI/180),'H',Gold)+body;
 }
 lessons(41,{
   title:'A steeper pressure field',goal:'Distinguish a pressure difference from a pressure change per distance.',
   prediction:opts(0,'The same pressure drop spans half the original distance. What happens to the gradient magnitude?','It doubles.|It halves.|It reverses sign.', 'Divide the difference by the distance.','Hold the numerator fixed.'),
   reason:opts(2,'Which way does the pressure-gradient force point?','Toward lower pressure.|Toward higher pressure.|Along each pressure contour.', 'Acceleration due to pressure points opposite to the pressure gradient. The total wind can differ.','Which side pushes harder?'),
   controls:[['Pressure drop in hPa',['2','4','6']],['Distance in km',['100','200','400']]],trials,film,
   observe(a,b){const d=2*(a+1),l=100*mark(b),g=100*d/l;
     return state(a,b,[['Difference',d+' hPa'],['Magnitude',g+' hPa per 100 km'],['Pressure force','Eastward']],'Pressure falls eastward between two points at the same height. Divide by separation and rescale to 100 km. The arrow represents the direction of pressure forcing, not a forecast wind.','Find two different pairs with the same gradient strength.',{d,l,g});},
   paint:({d,l,g},s)=>[d+' hPa over '+l+' km',g+' hPa per 100 km   •   force east',weatherChart(s,1,wind(343,224,1,56+g*16,s),66/(1+g/5))],
   guide:guide('Pressure falls 6 hPa over 300 km. What is the magnitude per 100 km?',2,'hPa per 100 km','Three equal intervals share the drop.','Divide by three.')
 },(i,rev)=>{const n=origin(i,rev,40,1)/20,k=i%2;
   return specimen('Over 200 km from west to east, pressure changes from 1000 hPa to '+decimal(1000+(k?n:-n))+' hPa at one height.',
    number(rev?'What pressure difference magnitude would this gradient give over 300 km?':'Find the gradient magnitude per 100 km.',decimal(n*(rev?1.5:.5)),rev?'hPa':'hPa per 100 km','Take the absolute drop divided by distance and multiply by the requested distance.','Separate magnitude and direction.'),
    claim(i,'Where does the pressure force point?','East.|West.|North.',k,'The force points from high to low pressure.','Look for the lower endpoint.'));
 });
 const hemis=['Northern','Southern','Equator'];
 lessons(42,{
   title:'Which side of the path?',goal:'Resolve the horizontal Coriolis contribution relative to air motion.',
   prediction:opts(1,'An air parcel moves north in the Northern Hemisphere. Where does its horizontal Coriolis acceleration point?','East.|West.|North.', 'Facing north, the right side is east.','Face the direction of travel.'),
   reason:opts(2,'Why can the ideal horizontal Coriolis term bend a path without changing speed by itself?','It is perpendicular to horizontal motion.|It is always opposite motion.|It creates drag.', 'A perpendicular acceleration has no component along the velocity.','Check the angle between the arrows.'),
   controls:[['Motion toward',cardinal],['Location',hemis]],trials:[[0,0,'Northward'],[1,0,'Eastward'],[1,1,'Cross hemispheres'],[1,2,'Equator']],film,
   observe(a,b){const sense=['Right','Left','Zero'][b],dir=b===2?'None':cardinal[(a+1+2*b)%4];
     return state(a,b,[['Moving toward',cardinal[a]],['Relative side',sense],['Horizontal acceleration toward',dir]],'Look along the direction of motion. The traditional horizontal Coriolis term points right in the Northern Hemisphere and left in the Southern. Its horizontal parameter vanishes at the equator.','Keep the same wind and switch hemisphere. Then reverse the motion.',{sense,dir});},
   paint:({a,b,dir},s)=>[hemis[b]+'   •   toward '+cardinal[a],'Coriolis   •   '+dir,dot(400,223,123,Deep,Slate,5)+tag(400,94,'N',White)+
     wind(400,223,a,101,s,Cyan)+(b===2?dot(400,223,11,Gold):wind(400,223,(a+1+2*b)%4,75,s))],
   guide:opts(1,'A parcel moves east in the Southern Hemisphere. Which direction is to its left?','North.|South.|West.', 'When facing east, left is north.','Use a north-up map.')
 },(i,rev)=>{const v=origin(i,rev,50,1)/10,k=i%2;
   return specimen('Air moves toward the east at '+v+' m/s in the '+(k?'Southern':'Northern')+' Hemisphere. Horizontal Coriolis acceleration magnitude equals speed times 0.1 when expressed in mm/s² here.',
    number(rev?'What magnitude would twice this speed give?':'Find the acceleration magnitude.',decimal(v*(rev?.2:.1)),'mm/s²','Use the given local factor and the specified speed. Direction depends on hemisphere.','Double speed only in the revised case.'),
    claim(i,'Where is the original horizontal Coriolis contribution directed?','South.|North.|East.',k,'Eastward motion has south on its right.','Face east before choosing a side.'));
 });
 // Local steady linear drag. Ratio r = drag coefficient divided by |f|.
 const dragRatios=[0,.5,1];
 function flow(G,r){const u=G/(1+r*r),v=u*r;return {u,v,speed:Math.hypot(u,v)};}
 lessons(43,{
   title:'Drag across the contours',goal:'Resolve wind along a contour and toward lower pressure in an ideal drag model.',
   prediction:opts(1,'Surface drag slows steady wind compared with the frictionless case. What can appear over straight contours?','Flow toward low pressure.|A pressure force toward high pressure.|No pressure gradient.', 'Less speed means a weaker Coriolis contribution. Steady frictional flow crosses toward the low.','Compare the component perpendicular to the contours.'),
   reason:opts(2,'Which part of direct drag opposes wind motion in this model?','All of it.|Only a northward part.|None of it.', 'Linear drag points opposite to velocity. The other forces also adjust.','Consider the direction of resistance.'),
   controls:[['Upper speed in m/s',['10','15','20']],['Drag ratio',['0','0.5','1']]],trials:[[1,0,'Frictionless'],[1,1,'Weak drag'],[1,2,'More drag']],film,
   observe(a,b){const G=10+5*a,r=dragRatios[b],m=flow(G,r);
     return state(a,b,[['Along to east',m.u+' m/s'],['Toward lower pressure',m.v+' m/s'],['Resulting speed',decimal(m.speed,2)+' m/s']],'North is up and the low lies north. With steady linear drag in the Northern Hemisphere, let r be the drag coefficient divided by the Coriolis parameter. Eastward speed is G/(1+r²) and northward speed is r times that value. G is the frictionless speed.','Fix G and increase drag. Compare total speed with northward speed.',{G,r,...m});},
   paint:({G,r,u,v},s)=>['Upper '+G+' m/s   •   drag ratio '+r,'Surface   '+u+' east   •   '+v+' north',weatherChart(s,0,
     line(310+u*8,225,310+u*8,225-v*8,Gray,3,'6 7')+track(310,225,310+u*8,225-v*8,s),45)],
   guide:guide('Upper speed is 12 m/s and drag ratio is one. Find the eastward speed.',6,'m/s','Divide twelve by one plus one squared.','Use the along-contour component.')
 },(i,rev)=>{const n=origin(i,rev,40,1)/10;
   return specimen('A steady drag model gives eastward speed U = G/(1+r²) and northward speed rU. The low is north. Let G = '+decimal(2*n)+' m/s with r = 0.5.',
    number(rev?'How much smaller is the eastward component than G?':'Find the northward component.',decimal(n*(rev?.4:.8)),'m/s','At this drag ratio the eastward part is four fifths of G. Compute its reduction or the northward part separately.','Do not subtract total wind speed from G.'),
    claim(i,'Which way does the crossing component point?','Toward lower pressure.|Toward higher pressure.|Along a pressure contour.',0,'The northern component crosses toward the low in this model.','Use the pressure map.'));
 });
 lessons(44,{
   title:'Two arrows, two heights',goal:'Explain upper and surface flow using pressure, rotation and drag.',
   prediction:opts(0,'In steady frictionless flow above straight contours away from the equator, which forces balance horizontally?','Pressure and Coriolis.|Gravity and drag.|Drag and Coriolis.', 'This geostrophic model assumes weak curvature, no acceleration and no drag.','One term acts from high to low.'),
   reason:opts(0,'How can surface and upper winds differ with the same pressure pattern?','Surface drag changes the force balance.|Pressure cannot act near the ground.|The hemisphere changes with height.', 'The surface balance also includes drag.','Look for an extra opposing force.'),
   controls:[['Lower pressure toward',cardinal],['Surface drag ratio',['0.25','0.5','1']]],trials,film,
   observe(a,b){const r=[.25,.5,1][b],G=20,m=flow(G,r),dir=cardinal[(a+1)%4];
     return state(a,b,[['Upper wind toward',dir],['Along contour',decimal(m.u,2)+' m/s'],['Across toward '+cardinal[a],decimal(m.v,2)+' m/s'],['Crossing angle',decimal(Math.atan(r)*180/Math.PI,1)+'°']],'Assume Northern Hemisphere, steady flow, north up and straight contours. The frictionless 20 m/s wind has low pressure on its left. The surface wind adds a component toward the low with across/along ratio r.','Rotate the pressure field. Which side of the upper arrow contains the low?',{r,dir,...m});},
   paint:({a,r,dir,u,v},s)=>{const p=a*Math.PI/2,dx=u*Math.cos(p)+v*Math.sin(p),dy=u*Math.sin(p)-v*Math.cos(p);
     return ['Low to '+cardinal[a]+'   •   drag '+r,'Cyan upper   •   amber surface',weatherChart(s,a,wind(400,222,a+1,94,s,Cyan)+track(400,222,400+dx*4.6,222+dy*4.6,s),46)];},
   guide:opts(0,'Northern Hemisphere upper wind goes east along straight isobars. Which side has lower pressure?','North.|South.|East.', 'Left of eastward motion lies north.','Face east.')
 },(i,rev)=>{const n=origin(i,rev,42,1)/10,k=i%2;
   return specimen('In the Northern Hemisphere, low pressure lies '+(k?'south':'north')+' of straight contours. Upper speed is '+decimal(2*n)+' m/s. Surface speed along contours is '+n+' m/s and across toward lower pressure is '+n+' m/s.',
     number(rev?'What is the magnitude of surface speed? Round to two decimals.':'Find the decrease in speed magnitude from upper to surface flow. Round to two decimals.',decimal((rev?Math.SQRT2:2-Math.SQRT2)*n,2),'m/s','Combine perpendicular components by the Pythagorean theorem. Use the resulting speed for a difference.','Magnitudes do not add directly.',.0051),
     claim(i,'Where does the frictionless upper arrow point?','East.|West.|Directly toward the low.',k,'The upper wind keeps low pressure on its left here.','Face along the contours.'));
 });
 const sourceRegions=['Inland plain','Open sea','Mixed path'];
 const airMarks=['Cold','Mild','Warm'];
 lessons(51,{
   title:'Two journeys to the coast',goal:'Use both thermal and moisture evidence to distinguish air masses.',
   prediction:opts(1,'Two air masses have equal temperature. Which measurement points to more water vapor at a common pressure?','Higher dew point.|Lower dew point.|Equal temperature alone.', 'Dew point tracks vapor pressure. Equal temperatures need not imply equal moisture.','Which reading measures saturation temperature?'),
   reason:opts(2,'Why keep the source region only as supporting evidence?','Travel over different surfaces can modify the air.|An ocean always produces identical air.|A source never influences moisture.', 'Air exchanges heat and moisture along its path. A source description cannot determine every final reading.','Trace the path after departure.'),
   controls:[['Source path',sourceRegions],['Initial condition',airMarks]],trials,film,
   observe(a,b){const t=[10,20,30][b],d=t-[14,2,8][a];
     return state(a,b,[['Air temperature',temp(t)],['Dew point',temp(d)],['Gap',temp(t-d)],['Relative humidity',decimal(100*sat(d)/sat(t),1)+'%']],'Each fictional record represents one broad air mass. At a given temperature, the smaller dew point gap indicates higher relative humidity over liquid water. The paths are examples and do not prescribe real observations.','Hold the temperature fixed. Which path has the greatest vapor pressure here?',{t,d});},
   paint:({a,t,d},s)=>[sourceRegions[a]+'   •   '+temp(t),'Dew point '+temp(d),ridges(s)+
     rect(390,280,410,92,'#1d5783',0)+many(5,j=>line(431+j*60,308+19*(j%2),469+j*60,308+19*(j%2),Cyan,4))+
     track([109,681,216][a],[279,261,196][a],389,144,s)+cloud(412,136,a===1?1:.68)],
   guide:opts(1,'Both stations read 20 °C. Dew points are 8 °C at A and 16 °C at B. Where is the vapor pressure higher?','B.|A.|They tie.', 'The higher dew point marks more vapor pressure.','Keep the air temperature fixed.')
 },(i,rev)=>{const n=origin(i,rev,45,1)/10,k=i%2;
   return specimen('Air masses A and B are both at 27 °C. Their dew points are '+decimal(k?25-n:25)+' °C and '+decimal(k?25:25-n)+' °C respectively.',
    number(rev?'Find the larger of the two dew point gaps.':'Find the difference between dew points, as a magnitude.',decimal(n+(rev?2:0)),'°C','The lower dew point has the larger gap to 27 °C. Compare the requested pair.','The two samples share the same temperature.'),
    claim(i,'Which mass is more humid at this temperature?','A.|B.|They tie.',k,'At equal temperature, higher dew point means higher relative humidity.','Compare dew points.'));
 });
 const fronts=['Cool advancing','Warm advancing','Stationary'];
 function boundary(s,a,b){
   const x=400+(b-1)*132+(s.intro&&a!==2?(s.glide-1)*(a===0?110:-110):0);
   return panel(82,97,636,237)+rect(93,110,x-93,209,'#174563')+rect(x,110,704-x,209,'#5a3640')+
     line(x,110,x,321,White,4)+many(3,j=>a===0||(a===2&&j%2===0)?poly([[x,124+67*j],[x+27,142+67*j],[x,161+67*j]],Cyan):dot(x-13,145+67*j,14,Gold))+
     tag(174,234,'Cool',Cyan)+tag(625,234,'Warm',Gold)+line(400,92,400,338,Violet,3,'6 7')+beacon(400,166,Violet)+scan(155,356,490,s);
 }
 lessons(52,{
   title:'The advancing boundary',goal:'Name a front by which air mass advances, then infer a station transition.',
   prediction:opts(1,'Cool air advances into an area of warmer air. Which boundary is advancing?','Cold front.|Warm front.|Stationary front.', 'Front type reflects the advancing air.','Identify what replaces the earlier air.'),
   reason:opts(0,'Why can a temperature contrast alone leave the type uncertain?','It does not give the direction of advance.|Both sides must have identical pressure.|All contrasts imply cold fronts.', 'One snapshot may locate a boundary without showing movement.','Which side is gaining ground?'),
   controls:[['Motion',fronts],['Front relative to station',['West','At station','East']]],trials,film,
   observe(a,b){const kind=['Cold','Warm','Stationary'][a],air=['Warm','Transition','Cool'][b];
     return state(a,b,[['Front type',kind],['Station now',air],['After complete passage',['Cool','Warm','No passage'][a]]],'The diagram has cool air west, warm air east, and a fixed station at the dashed line. A cold front moves east here. A warm front moves west. A stationary boundary has no advance.','Place the front west of the station. Which motion would replace the warm air there?',{kind,air});},
   paint:({a,b,kind,air},s)=>[kind+' front   •   north up','Station   •   '+air,boundary(s,a,b)],
   guide:opts(0,'Warm air displaces cooler air at the station. Name the advancing boundary.','Warm front.|Cold front.|Stationary front.', 'The advancing side is warm.','Which air arrived?')
 },(i,rev)=>{const n=origin(i,rev,30,1)/10,k=i%2;
   return specimen('A front travels at 20 km/h and is '+decimal(20*n)+' km from a station directly ahead. '+(k?'Warmer':'Colder')+' air advances. Assume steady motion along the route.',
     number(rev?'If its speed doubles starting now, how long to arrival?':'At the original speed, how long to arrival?',decimal(n/(rev?2:1)),'h','Divide distance by the applicable speed. The travel time is conditional on that speed.','Use speed along the route.'),
     claim(i,'How would you classify the front?','Cold.|Warm.|Stationary.',k,'Name it by the advancing air mass.','Distance alone does not classify a front.'));
 });
 function cyclone(s,a,b){
   const X=400,Y=223,ang=b*Math.PI/2;
   return [42,85,132].map(r=>dot(X,Y,r,'none',Slate,3)).join('')+tag(400,233,'L',White)+
     many(4,j=>{const t=j*Math.PI/2,x=X+95*Math.sin(t),y=Y-95*Math.cos(t),q=t+(a===0?-1:1)*Math.PI/2;
       return track(x,y,X+65*Math.sin(q),Y-65*Math.cos(q),s,j===b?Gold:Cyan);})+
     dot(X+95*Math.sin(ang),Y-95*Math.cos(ang),14,Gold,White,3);
 }
 lessons(53,{
   title:'Around the low',goal:'Combine hemisphere, circulation and inward surface flow at a pressure minimum.',
   prediction:opts(2,'Which way does near-surface air typically circulate around a broad Northern Hemisphere low?','Counterclockwise and inward.|Clockwise and outward.|Straight outward.', 'The circulation is counterclockwise. Drag permits inward crossing near the surface.','Think of the Northern Hemisphere low on the left of upper flow.'),
   reason:opts(1,'Why does the circulation reverse across hemispheres?','The Coriolis contribution changes sign.|Gravity changes direction.|The low turns into a high.', 'The side toward which rotation deflects horizontal motion reverses.','Keep the pressure pattern fixed.'),
   controls:[['Hemisphere',['Northern','Southern']],['Station on side',cardinal]],trials,film,
   observe(a,b){const rotation=a?'Clockwise':'Counterclockwise',along=cardinal[(b+(a?1:3))%4],inward=cardinal[(b+2)%4];
     return state(a,b,[['Rotation',rotation],['Tangential component toward',along],['Inward component toward',inward]],'Idealized surface flow spirals inward around this broad low away from the equator. Read each arrow as motion toward its tip. The amber dot marks the station. Arrow lengths are illustrative.','Keep the station fixed and cross hemispheres. Which component reverses?',{rotation,along,inward});},
   paint:({a,b,rotation},s)=>[hemis[a]+'   •   '+cardinal[b]+' side',rotation+' and inward',cyclone(s,a,b)],
   guide:opts(0,'On the east side of a low, in which direction is the inward component?','West.|East.|North.', 'The center lies west of the station.','Point toward the center.')
 },(i,rev)=>{const n=origin(i,rev,20,1),k=i%2;
   return specimen('A broad low has central pressure '+decimal(990-n/10)+' hPa. A station east of it reads 1000 hPa in the '+(k?'Southern':'Northern')+' Hemisphere. Assume usual inward surface circulation.',
     number(rev?'If only central pressure falls another 3 hPa, what is the new pressure difference?':'Find station minus central pressure.',decimal(10+n/10+(rev?3:0)),'hPa','Hold station pressure fixed when deepening the central low.','Subtract the lower pressure.'),
     claim(i,'Where is the tangential part directed on the east side?','North.|South.|West.',k,'On the east side counterclockwise motion points north, clockwise points south.','Separate inward from tangential components.'));
 });
 const gaps=['A–B','B–C','C–D'];
 lessons(54,{
   title:'A front between stations',goal:'Locate the best supported interval using temperature, moisture and wind shifts.',
   prediction:opts(1,'Which interval offers stronger evidence for a front in this synthetic map?','Temperature and dew point change sharply alongside a wind shift.|Only the station names change.|All readings are uniform.', 'Multiple independent measurements can support a coherent transition.','Look for neighboring changes.'),
   reason:opts(1,'Why report an interval instead of a precise location?','There are no observations between stations.|The boundary must lie at a station.|The exact midpoint was measured.', 'Neighboring measurements only bracket the change.','Check the sampling resolution.'),
   controls:[['Sharp transition',gaps],['Station spacing in km',['20','40','80']]],trials,film,
   observe(a,b){const spacing=20*mark(b),T=seq(4,j=>25-j-(j>a?8:0)),dew=seq(4,j=>18-j-(j>a?6:0)),winds=seq(4,j=>j>a?'W':'S');
     return state(a,b,[['A to D in °C',T.join(', ')],['Dew points in °C',dew.join(', ')],['Wind from',winds.join(', ')],['Best interval',gaps[a]],['Drop per 100 km',900/spacing+' °C']],'These equally spaced stations are simultaneous and at one height. Seek the steepest drop and check whether moisture and wind change in the same interval. A single map leaves motion uncertain.','Compare the same observed transition at two spacings. Does the gradient change?',{spacing,T,dew,winds});},
   paint:({a,spacing,T,dew,winds},s)=>['Stations '+spacing+' km apart   •   °C','Air above   •   dew point below',
     T.map((v,j)=>{const x=147+169*j;return card(x,210,150,235,j<=a?Gold:Cyan)+tag(x,138,'ABCD'[j],White)+tag(x,195,v,Gold)+tag(x,246,dew[j],Cyan)+tag(x,299,winds[j],White);}).join('')+scan(110,357,575,s)],
   guide:opts(0,'Readings are 22, 21, 12, 11 °C at equally spaced A, B, C, D. Which interval has the strongest temperature change?', 'B–C.|A–B.|C–D.', 'The middle interval drops nine degrees.','Compare adjacent differences.')
 },(i,rev)=>{const n=origin(i,rev,61,1),k=i%3,t=seq(4,j=>decimal(32-j-(j>k?n/10:0)));
   return specimen('Stations A through D are spaced 50 km apart. Temperatures are '+t.join(', ')+' °C. A dew point drop and a wind shift coincide with the largest temperature change.',
     number(rev?'Find the largest temperature drop per 100 km.':'Find the largest adjacent temperature drop.',decimal((1+n/10)*(rev?2:1)),rev?'°C per 100 km':'°C','Compare adjacent measurements. Rescale the largest change if the requested distance doubles.','Use the spacing of one interval.'),
     claim(i,'Which interval most likely brackets the front?','A–B.|B–C.|C–D.',k,'The strongest temperature contrast agrees with the wind and moisture evidence.','Do not infer the exact boundary position.'));
 });
 lessons(61,{
   title:'A shower between cells',goal:'Compare cell averages and the peak of a narrow rainfall strip.',
   prediction:opts(0,'A storm covers half a cell with 8 mm of rain. The rest stays dry. What cell mean is reported?','4 mm.|8 mm.|16 mm.', 'Equal areas contribute equally to the mean.','Include the dry area.'),
   reason:opts(2,'Why can a coarse grid miss a sharp peak while preserving the area mean?','Local extremes are averaged with neighboring values.|A coarse grid always creates more rain.|Every fine cell must be identical.', 'Averaging can smooth peaks. It need not change the total for equal area subdivisions.','Compare a peak with the area average.'),
   controls:[['Rain strip starts at cell',['1','3','4']],['Fine cells per group',['1','2','4']]],trials:[[1,0,'Fine grid'],[1,2,'Coarse grid'],[2,2,'Cross a boundary']],film,
   observe(a,b){const start=[0,2,3][a],k=mark(b),raw=seq(8,j=>j===start||j===start+1?12:0),avg=seq(8/k,j=>mean(raw.slice(j*k,j*k+k)));
     return state(a,b,[['Fine cells in mm',raw.join(', ')],['Group means in mm',avg.join(', ')],['Peak',Math.max(...avg)+' mm'],['Overall area mean',mean(avg)+' mm']],'Eight equal areas have two adjacent wet cells and six dry ones. Each displayed group averages its fine cells. This is a resolution illustration using a fixed field, not a weather solver.','Compare a rain strip inside one group with one across the boundary.',{raw,k,avg});},
   paint:({raw,k,avg},s)=>['Group size '+k+'   •   rainfall in mm','Group peak '+Math.max(...avg)+' mm',
     [raw,avg].map((row,i)=>row.map((v,j)=>{const w=640/row.length,x=80+j*w,y=116+i*132;
       return rect(x,y,w-4,87,'#15344e',8,Gray,2)+rect(x,y+85-7*v,w-4,7*v,'#24788b')+tag(x+w/2-2,y+55,v,White);}).join('')).join('')+scan(100,358,601,s)],
   guide:guide('One of four equal cells receives 20 mm. The other three get zero. Find the group mean.',5,'mm','Twenty divided by four is five.','Include dry cells.')
 },(i,rev)=>{const n=origin(i,rev,32,1)/10,k=i%2;
   return specimen('Of four equal grid cells, the first two receive '+decimal(2*n)+' mm each. The last two stay dry. A coarse product '+(k?'merges all four cells.':'groups the first pair and last pair separately.'),
    number(rev?'What would the full-area mean be if rain in one wet cell doubled?':'What is the original mean across the entire area?',decimal(n*(rev?1.5:1)),'mm','Add the four depths and divide by four. The hypothetical doubles just one wet cell.','Weight all four areas equally.'),
    claim(i,'What happens to the original peak after the stated grouping?','It stays unchanged.|It falls.|It doubles.',k,'A group containing only wet cells can retain the peak. Mixing dry cells lowers the group mean.','Use the original rainfall pattern.'));
 });
 const members=[0,1,3,4,5,5,7,8,10,13];
 lessons(62,{
   title:'Ten possible paths',goal:'Estimate an event fraction using a specified threshold and equal member weights.',
   prediction:opts(1,'Six of ten equally weighted forecasts reach the event threshold. What is the raw member fraction?', '60%.|6%.|100%.', 'Count qualifying members and divide by all members.','Keep all members in the denominator.'),
   reason:opts(2,'Why check a raw ensemble fraction against past outcomes?','Members can share errors.|All ensembles guarantee the exact odds.|Past outcomes count as members.', 'Members can share assumptions and biases. Reliability depends on how frequencies compare with forecasts.','Distinguish a sample of forecasts from validation.'),
   controls:[['Threshold in mm',['3','5','10']],['Shared forecast shift in mm',['0','1','2']]],trials,film,
   observe(a,b){const t=[3,5,10][a],v=members.map(x=>x+b),n=v.filter(x=>x>=t).length;
     return state(a,b,[['Member amounts in mm',v.join(', ')],['At least the threshold',n+' / 10'],['Raw event fraction',10*n+'%']],'Every diamond at or above the threshold represents a qualifying member. These ten synthetic forecasts receive equal weight. A shared shift illustrates sensitivity to a common change.','Set the threshold at 5 mm. Count the exact matches. Then apply the same change to every member.',{t,v,n});},
   paint:({v,n,t},s)=>['At least '+t+' mm   •   '+n+' of ten','Threshold includes exact matches',
     many(10,j=>{const x=112+64*j,y=302-12*v[j];return line(x,306,x,y,Slate,8)+(v[j]>=t?diamond(x,y,12,Gold):dot(x,y,10,Cyan))+tag(x,349,v[j],White);})+
     line(80,302-12*t,720,302-12*t,White,3,'6 7')+beacon(95+610*s.glide,302-12*t,Violet)],
   guide:guide('Seven of twenty members reach a threshold. Find their raw percentage.',35,'%','Seven divided by twenty times one hundred.','Include nonqualifying members in the total.')
 },(i,rev)=>{const n=origin(i,rev,43,1);
   return specimen('In 500 equally weighted synthetic runs, '+n+' exceed the threshold and 17 exactly equal it. The event means at least the threshold.',
    number(rev?'What percentage fall below the threshold?':'What percentage meet the event?',decimal((rev?483-n:n+17)/5),'%','Include ties for the event and exclude them for the counts below. Convert out of 500 to percent.','At least includes equality.'),
    claim(i,'Would switching to a strict exceedance change the fraction?','Yes, it would fall.|Yes, it would rise.|No.',0,'The exact matches would leave the event set.','Consider ties.'));
 });
 const square=(p,y)=>(p-y)**2;
 lessons(63,{
   title:'A cost for confidence',goal:'Score binary probabilities with mean squared error, known as the Brier score.',
   prediction:opts(1,'A forecast gives rain probability 0.8. Rain occurs. What is its squared error?', '0.04.|0.64.|0.2.', 'The outcome is one. Square the difference of 0.2.','Use one for an event.'),
   reason:opts(0,'Why compare two systems on the same set of dates?','Weather difficulty can differ across periods.|Every date has identical difficulty.|The score ignores observed outcomes.', 'Paired evaluation controls for the set of observed events. A small sample remains uncertain.','Hold the verifying outcomes fixed.'),
   controls:[['Forecast probability',['20%','50%','80%']],['Events in ten dates',['2','5','8']]],trials,film,
   observe(a,b){const p=.2+.3*a,y=2+3*b,score=decimal((y*square(p,1)+(10-y)*square(p,0))/10);
     return state(a,b,[['Event error squared',decimal(square(p,1))],['Dry error squared',decimal(square(p,0))],['Mean Brier score',score]],'Use p from zero to one. Subtract the observed outcome, one or zero, square and average across dates. Lower mean loss is better on the same outcomes. A single event cannot establish calibration.','Hold event count fixed and find the best of the three constant probabilities.',{p,y,score});},
   paint:({p,y,score},s)=>['Constant forecast '+Math.round(100*p)+'%   •   '+y+' wet','Mean squared error   '+score,
     many(10,j=>{const x=119+62*j,h=210*square(p,Number(j<y));return rect(x-19,274-h,38,h,j<y?Cyan:Gold)+(j<y?droplet(x,310):diamond(x,310,10,Gold));})+
     line(83,277,719,277,Gray,3)+scan(132,356,536,s)],
   guide:guide('A dry day follows a rain forecast of 0.3. Find the squared error.',.09,'score','Subtract zero and square 0.3.','Use outcome zero.')
 },(i,rev)=>{const n=origin(i,rev,41,1),k=i%2;
   return specimen('Two systems issue constant probabilities 0.2 and 0.8 on the same 500 dates. Rain occurs on '+(k?500-n:n)+' dates.',
     number(rev?'Compute the mean Brier score of the 0.8 forecast.':'Compute the mean Brier score of the 0.2 forecast.',decimal(k===Number(rev)?.04+.6*n/500:.64-.6*n/500,5),'score','Use squared errors 0.04 and 0.64 with their correct event and dry counts. Divide the weighted sum by 500.','The two forecasts swap their event and dry errors.'),
     claim(i,'Which forecast has smaller loss on this set?','The 0.2 forecast.|The 0.8 forecast.|Equal scores.',k,'The forecast closer to the observed fraction has the smaller squared error on average here.','Compare the observed fraction with one half.'));
 });
 lessons(64,{
   title:'A promise across many days',goal:'Read a reliability diagram and distinguish overforecasting from underforecasting.',
   prediction:opts(0,'Over 100 dates labeled 70%, the event occurs on 45. How does the forecast compare with the observed frequency?','Too high in this sample.|Too low in this sample.|Exactly equal.', 'Compare 70% with the event frequency of 45%.','Use the frequency within this forecast group.'),
   reason:opts(2,'Why qualify the interpretation with the words in this sample?','Sampling variation can shift observed frequencies.|A frequency can never be calculated.|Every observed difference proves permanent bias.', 'Reliability is a long-run property. Small groups can fluctuate even with good calibration.','What might change with more dates?'),
   controls:[['Forecast group',['20%','50%','80%']],['Events among twenty',['4','10','16']]],trials,film,
   observe(a,b){const p=20+30*a,f=20+30*b;
     return state(a,b,[['Forecast',p+'%'],['Observed',f+'%'],['Observed minus forecast',signed(f-p)+' percentage points'],['Sample result',f>p?'Forecast low':f<p?'Forecast high':'Match']],'The horizontal axis shows forecast percentage. The vertical axis shows observed event frequency within that group. Points on the diagonal agree exactly in this sample.','Move a group through both sides of the diagonal. Which side corresponds to overforecasting?',{p,f});},
   paint:({p,f},s)=>['Forecast '+p+'%   •   observed '+f+'%','Horizontal axis   •   forecast %',
     panel(243,80,367,281)+tag(126,213,'Observed',White)+tag(126,252,'%',White)+line(307,317,534,317,White)+line(307,317,307,90,White)+
     line(307,317,534,90,Slate,5,'8 7')+track(307,317-f*2.27,307+p*2.27,317-f*2.27,s,Cyan)+diamond(307+p*2.27,317-f*2.27,17,Gold)],
   guide:guide('Rain falls on 12 of 20 dates marked 50%. How many percentage points above the forecast is the observed rate?',10,'percentage points','Twelve out of twenty is sixty percent. Subtract fifty.','Use percentage points, not relative change.')
 },(i,rev)=>{const n=origin(i,rev,42,1),k=i%2;
   return specimen('Two nonoverlapping sets each contain 1000 dates forecast at 50%. The first records '+(500+(k?n:-n))+' events and the second '+(500+(k?-2*n:2*n))+' events.',
     number(rev?'After pooling the dates, find the absolute gap between forecast and observed frequency.':'For the first set, find the absolute gap between forecast and observed frequency.',n/(rev?20:10),'percentage points','Compute the frequency on the requested dates and compare with 50%. Pool counts before taking an absolute gap.','Signed differences can offset each other.'),
     claim(i,'How does the forecast compare with the first set alone?','Too high in this sample.|Too low in this sample.|Equal in this sample.',k,'The first set would match at five hundred events.','Use only the first group for direction.'));
 });
})(typeof window==='undefined'?globalThis:window);
