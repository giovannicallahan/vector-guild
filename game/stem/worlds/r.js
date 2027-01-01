/* R · U06-P05. Authored weather station examples. No compiler, code evaluation or external input. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'The weather station mixes two inputs.|One records whether a sensor answered.|Another stores the reading itself.|What type will their vector keep?',
  12:'Four readings arrive before sunrise.|The log records their original order.|A report requests a smaller selection.|Which positions survive each index?',
  13:'One sensor falls silent overnight.|Another records exactly zero degrees.|Watch both readings reach the summary.|What does the average represent?',
  14:'A chilly ridge needs a report.|Its log contains two unusual entries.|Try two rules for keeping observations.|Which rule preserves every measured temperature?',
  21:'A fresh station log arrives.|The first column carries station labels.|One temperature uses a special symbol.|How should the reader interpret it?',
  22:'Two station codes look like numbers.|Their leading zeros distinguish the sites.|Follow both through the import process.|Could a conversion erase that distinction?',
  23:'Cloud cover comes in named categories.|The chart assigns each a position.|Now change the order of levels.|Which observation changes its internal code?',
  24:'An elevation chart looks out of order.|Each ridge still owns its measurements.|Rebuild the axis from explicit levels.|Did any observation change groups?',
  31:'Locate one reading in the table.|Watch its point on the chart.|Move the threshold past that reading.|Which sites still contribute evidence?',
  32:'Two sites report different sample sizes.|Summarize their observations separately.|Now imagine pooling the original records.|Which site carries more weight?',
  33:'Each row holds two seasonal measurements.|The report needs one reading per row.|Follow a value through the pivot.|Which labels still identify its source?',
  34:'A converted table awaits inspection.|Compare the totals across both layouts.|Two seasonal labels might have switched.|What else should the audit verify?',
  41:'Each observation supplies a chart position.|Two stations share this sky.|Symbols can carry a station label.|What changes when every symbol matches?',
  42:'Two sites share a timeline.|Separate their records into panels.|Follow one point across the divide.|Which panel receives each observation?',
  43:'A plotted reading almost reaches the ceiling.|The scale extends above it.|Now change only that upper limit.|Does the temperature change too?',
  44:'Two hills report different temperature ranges.|Place their charts side by side.|Compare the units and tick spacing.|When can heights be compared directly?',
  51:'An analyst repeats one conversion.|A function gives that step a name.|Follow an argument into its calculation.|Which value returns to the caller?',
  52:'Multiple stations need the same summary.|A function visits each group.|The caller expects one number back.|What happens if a group returns two?',
  53:'A report expects one row per station.|A duplicate slips into the log.|Place an assertion before analysis.|Which records should stop the report?',
  54:'An import contains several questionable rows.|Read the promises for each column.|Locate the first broken rule.|Which message helps repair that record?',
  61:'Does altitude help describe these temperatures?|The formula assigns each variable a role.|Follow the fitted line across elevations.|What does its slope measure?',
  62:'A fitted line crosses the observations.|Watch the gap at each position.|Transfer those gaps to another chart.|What pattern might the line miss?',
  63:'A weather bulletin needs revision.|The source readings have changed.|One version still displays yesterday’s summary.|Which steps must run again?',
  64:'A colleague opens a clean session.|The original measurements are available.|Rebuild the model before reporting it.|Which evidence makes the result reproducible?'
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
 const fade=(body,f)=>`<g opacity="${fmt(f)}">${body}</g>`;
 const point=(a,c=aqua)=>circle(a,11,c)+circle(a,6,c,c,2);
 const mark=(a,c=amber)=>region([[-12,0],[0,12],[12,0],[0,-12]].map(t=>add(t,a)),c,navy)+circle(a,3,c,c);
 function arrow(a,b,c=aqua,width=6){
   const d=add(b,mul(a,-1)),length=Math.hypot(...d);
   if(length<5)return point(b,c);
   const v=mul(d,Math.min(20,length*.55)/length),base=add(b,mul(v,-1)),n=mul([-v[1],v[0]],.47);
   return line(a,base,c,width)+region([b,add(base,n),add(base,mul(n,-1))],c,c,2);
 }
 const graph=(pts,c=aqua,d=5,dash='none')=>`<polyline points="${pts.map(p).join(' ')}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 const axes=(x,y,width,height)=>line([x,y-height],[x,y],white,3)+line([x,y],[x+width,y],white,3)+
   seq(3).map(i=>line([x,y-(i+1)*height/4],[x+width,y-(i+1)*height/4],edge,1.6,'4 8')).join('');
 const two=x=>Math.round(x*100+1e-10)/100;
 function stage(id,body){
   const defs=`<radialGradient id="!sky" cx=".49" cy=".34" r=".79"><stop stop-color="#133e63"/><stop offset="1" stop-color="#08152c"/></radialGradient>
    <linearGradient id="!pane" x2=".29" y2="1"><stop stop-color="#6effe4" stop-opacity=".73"/><stop offset="1" stop-color="#2b879a" stop-opacity=".22"/></linearGradient>
    <linearGradient id="!metal" x2=".08" y2="1"><stop stop-color="#e7f7ff"/><stop offset=".48" stop-color="#547d95"/><stop offset="1" stop-color="#0b2345"/></linearGradient>
    <linearGradient id="!brass" x2=".83" y2="1"><stop stop-color="#fff9ca"/><stop offset=".45" stop-color="#f3ab50"/><stop offset="1" stop-color="#8e431c"/></linearGradient>
    <pattern id="!stars" width="103" height="119" patternUnits="userSpaceOnUse"><circle cx="12" cy="4" r="1.6" fill="#b8d6fa" opacity=".35"/><circle cx="78" cy="52" r="1" fill="#95ccef" opacity=".46"/></pattern>`;
   const field=`<rect width="800" height="450" fill="@sky"/><rect width="800" height="450" fill="@stars"/>`+
     fade([322,336,369].map(r=>circle([400,230],r,edge,'none',1)).join(''),.22);
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','rv'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#rv'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U06-P05-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'R',lines:lines[n].split('|'),
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i)),
     draw({time=0,mode='intro',values={},data,motion=true}={}){
       const t=Math.min(16,Math.max(0,time)),k=Math.min(3,Math.floor(t/4)),intro=mode==='intro';
       const u=intro&&motion?Math.min(1,(t-k*4)/4):1;
       return stage(n,paint({intro,k,u,m:(data||mission.experiment(values)).model}));
     }};
 }

 const run=(n,title,goal,prediction,reason,controls,trials,experiment,guide,caseStudy,paint,drag)=>{
   city(n,{title,goal,prediction,reason,controls,trials,experiment,guide:[guide],
     transfer:i=>caseStudy(i,false),advanced:i=>caseStudy(i,true),paint,...(drag?{drag}:{})});
 };
 const stepDrag=(id,len,x,from=.1,to=.9)=>({id,value:Math.max(0,Math.min(len-1,Math.round((x-from)/(to-from)*(len-1))))});

 const badge=([x,y],name,c=white,r=26)=>circle([x,y],r,c,navy)+label(x,y+10,name,c,30);

 const select=(i,ask,key,keys,why,clue)=>Q(i,ask,key,...keys.filter(k=>k!==key),why,clue);
 const glyph=(x,y,r,c=aqua)=>circle([x,y],r,c,c,2)+fade(circle([x+r*.06,y+r*.15],r*.79,navy,navy,0),.32)+
   fade(circle([x-r*.28,y-r*.34],r*.39,white,white,0),.65)+circle([x-r*.45,y-r*.42],r*.13,white,white,0);
 const plate=(x,y,w,h,c=edge)=>panel(x,y,w,h,c,'#081d32',20)+fade(panel(x+6,y+8,w-12,h-16,white,'none',14),.17);
 const guide=(x,y,t,c=white)=>label(x,y,t,c,29);


 const series=(n,f)=>seq(n).map(f).join('');
 const ivory='#ffe5b9';
 const pulse=(p,t,r=22,c=amber)=>fade(circle(p,r+12*t,c,'none',4),1-.64*t);

 const yesNo=x=>x?'Yes':'No';
 const choose=(i,prompt,keys,q,why,clue)=>select(i,prompt,keys[q],keys,why,clue);
 const plan=(n,title,goal,rule,pred,axes,trials,calculate,task,note,guideQ,caseStudy,paint,drag=false)=>{
   const [a,b]=axes;
   const controls=[range('a',a[0],a.slice(1)),sel('b',b[0],b.slice(1))];
   run(n,title,goal,pred,rule(1),controls,trials.map(([x,y,name])=>T(name,{a:x,b:y})),v=>{
     const a=v.a||0,b=v.b||0,[m,rows]=calculate(a,b);
     return lab({...m,a,b},rows,task,note);
   },guideQ,caseStudy,({intro,k,u,m})=>{
     const get=(a,b)=>({...calculate(a,b)[0],a,b});
     return paint(intro?get(...(k?trials[(k-1)%trials.length]:[0,0])):m,u,k,intro,get);
   },drag?({x})=>stepDrag('a',a.length-1,x):undefined);
 };


 // Glyphs depict data movement. Annotate state with text as well as color.
 const mint='#99f6be',steel='#153151';
 const show=(x,intro)=>intro?'?':x;
 const tag=(x,y,t,c=white)=>guide(x,y,t,c);
 const codeLine=(x,y,t,c=white)=>'<text x="'+x+'" y="'+y+'" font-family="monospace" font-size="30" text-anchor="middle" fill="'+c+'">'+clean(t)+'</text>';
 const deck=(t,y=34,x=400,w=708,c=aqua)=>plate(x-w/2,y,w,70,c)+codeLine(x,y+46,t,c);
 const slot=(x,y,name,value,c=aqua,width=178)=>plate(x-width/2,y-58,width,116,c)+tag(x,y-15,name,c)+codeLine(x,y+30,value);
 const bus=(a,b,t,c=amber)=>arrow(a,b,c,5)+glyph(...mix(a,b,t),8,white);
 const wire=(pts,t,c=aqua)=>{
   const d=(pts.length-1)*Math.min(t,.999),j=Math.floor(d);
   return graph(pts.slice(0,-1),c,5)+arrow(pts.at(-2),pts.at(-1),c,5)+glyph(...mix(pts[j],pts[j+1],d-j),7,white);
 };
 const led=(p,u,c=amber)=>mark(p,c)+pulse(p,u,20,c);
 const tData=(a,b,x,c)=>[[1,0,a],[1,1,b],[x,1,c]];
 const sum=x=>x.reduce((n,v)=>n+v,0);
 const mean=x=>sum(x)/x.length;
 const vec=arr=>'c('+arr.join(', ')+')';
 const na=v=>v==null?'NA':String(v);
 const vector=(values,u,focus=-1,y=204,mask=null)=>{
   const w=Math.min(174,685/values.length);
   return series(values.length,j=>{
     const x=400+w*(j-(values.length-1)/2);
     return slot(x,y,'['+(j+1)+']',na(values[j]),mask?mask[j]?mint:rose:focus===j?amber:aqua,w-12)+
       (mask?codeLine(x,y+102,mask[j]?'TRUE':'FALSE',mask[j]?mint:rose):'');
   })+led([400+w*(u-.5)*(values.length-1),y-83],u);
 };
 const typeRule=i=>Q(i,'Why can one text label change the type of a whole vector made by c()?',
   'An atomic vector has one common type','R creates one named column per value','Index one alone sets every type',
   'The default c() combines these plain scalars by coercing to a common type. A character argument brings the others to character.','Contrast one atomic vector with separate data frame columns.');
 const assign=(i,ask,key,w,h)=>Q(i,ask,yesNo(key),yesNo(!key),'The required measurements are missing',w,h);
 const table=(cols,rows,at=-1,options={})=>{
   const {left=58,top=71,width=684,step=55,selected=-1}=options;
   const w=width/cols.length;
   return [cols,...rows].map((row,i)=>row.map((text,j)=>{
     const x=left+j*w,y=top+i*step,c=i===0?ivory:i-1===at||j===selected?amber:aqua;
     return panel(x,y,w-6,step-5,c,i?navy:steel,8)+codeLine(x+w/2-3,y+step/2+7,na(text),c);
   }).join('')).join('');
 };
 const symbol=(x,y,j,c=j?amber:aqua,r=12)=>j?region([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],c,navy,5):circle([x,y],r,c,navy,5);
 const output=(x,intro)=>tag(400,407,show(x,intro),amber);
 const track=(y,u)=>line([85,y],[715,y],edge,3)+led([85+630*u,y],u);


 // 1 · Atomic values and position masks. A null in the model stands for an R missing value.
 const types=['integer','double','character'];
 const modes=['TRUE','2L','2.5','"2"'];
 const combine=(x,y)=>Math.max(x,y)-1;
 plan(11,'A common type','Predict coercion when c() combines plain logical, integer, double and text values.',typeRule,
   choose(2,'What does typeof(c(TRUE, 4L)) return?',types,0,'TRUE converts to an integer one when combined with 4L.','The capital L marks an integer literal.'),
   [['First value',...modes.slice(1)],['Second value','TRUE','"2"']],tData('Try an ordinary decimal.','Add text instead of TRUE.',0,'Compare an integer with text.'),
   (a,b)=>{const args=[modes[a+1],modes[b?3:0]],z=types[combine(a+1,b?3:0)];
     return [{args,z},[['Expression','x <- '+vec(args)],['typeof(x)',z],['Second element',b?'"2"':'1'],['length(x)',2]]];},
   'Compare the same first element with a logical value and with quoted text.',
   'These are ordinary atomic vectors. TRUE can become one. With these inputs, character takes precedence over double, which takes precedence over integer and logical. The suffix L marks an integer constant. A numeric literal such as 2 without L is double.',
   choose(1,'What is typeof(c(2L, 4))?',types,1,'The second literal is double and both entries adopt that type.','Check which number has an L suffix.'),
   (i,r)=>{const a=12+i,j=(i+Number(r))%3,x=[a+'L',String(a),'"'+a+'"'][j],args=r?['FALSE',x,'5L']:[x,'TRUE'];
     return story(`x <- ${vec(args)}. Read typeof(x) and inspect ${r?'x[2]':'x[1]'}. Use ordinary base R scalars.`,
       choose(i,'Common type?',types,j,'A logical value widens to numeric or character. Any quoted argument here selects character.','Inspect numeric suffixes and quotes.'),
       N('What is the numeric value after applying as.numeric to the indicated entry?',a,'units','These character cases contain unambiguous decimal text. The other entries are already numbers.','Count positions from one.'),typeRule(i));},
   ({args,z},u,k,intro)=>deck(vec(args))+slot(151,201,'First',args[0],aqua,218)+slot(649,201,'Second',args[1],ivory,218)+
     bus([203,270],[263,303],u)+bus([597,270],[537,303],u)+slot(400,356,'typeof',show(z,intro),mint,272));
 const indexRule=i=>Q(i,'What do negative whole-number indices do in x[c(-1, -3)]?',
   'Exclude positions one and three','Reverse the order of all entries','Select two positions counted from the end',
   'Negative subscripts here denote positions to omit. Remaining entries retain their order.','First list positions one to length(x).');
 plan(12,'The selected records','Follow positive and negative vector indices and preserve ordering.',indexRule,
   Q(2,'x <- c(4, 7, 6). Which entry does x[1] return?','4','7','No entry','Ordinary positive positions start at one.','Look at the first slot.'),
   [['Position pair','1 and 4','2 and 3','4 and 1'],['Sign','Positive','Negative']],tData('Select the middle pair.','Omit the same pair.',2,'Omit the ends in reverse order.'),
   (a,b)=>{const x=[0,4,6,9],at=[[1,4],[2,3],[4,1]][a],idx=at.map(n=>b?-n:n),keep=b?[1,2,3,4].filter(n=>!at.includes(n)):at;
     return [{x,idx,keep},[['Vector','x <- '+vec(x)],['Selection','x['+vec(idx)+']'],['Selected positions',keep.join(', ')],['Result',vec(keep.map(n=>x[n-1]))]]];},
   'Compare order with positive and negative selectors. Position one contains a measured zero.',
   'Positive subscripts return positions in the requested order, including repeats. Negative ones omit positions. The examples never mix negative and positive indices.',
   N('x <- c(4, 9, 2). First element of x[-1]?',9,'units','The first position is omitted.','Keep the surviving entries in their original order.'),
   (i,r)=>{const n=7+5*i,x=[n+2,n,n+1,n+3],j=i%2+1,idx=r?[-j,-4]:[4,j,j],z=r?x.filter((v,k)=>![j,4].includes(k+1)):idx.map(k=>x[k-1]);
     return story(`x <- ${vec(x)}. Set y <- x[${vec(idx)}]. Inspect the new vector.`,
       N('First element of y?',z[0],'units','Use the requested positive order or omit the negative positions.','Apply the sign rule before reading the array.'),
       N('Last element of y?',z.at(-1),'units','A repeated positive index can select the same value twice.','Trace the surviving order.'),indexRule(i));},
   ({x,idx,keep},u,k,intro)=>deck('x['+vec(idx)+']',18)+vector(x,u,-1,205)+series(2,j=>{
     const from=400+(keep[j]-2.5)*171.25,to=260+280*j;
     return intro?point([to,357],amber):bus([from,271],[to,317],u)+badge([to,359],x[keep[j]-1],amber,31);
   }),true);
 const missing=i=>Q(i,'How can a numeric vector mark missing entries without discarding zeros?',
   'is.na(x)','x == NA','x == 0',
   'is.na checks missingness. A comparison with NA here yields an unknown logical result.','A measured zero has a known value.');
 plan(13,'The silent sensor','Evaluate missingness and compare mean(x) with mean(x, na.rm = TRUE).',missing,
   Q(2,'Which result should mean(c(0, NA, 8)) return by default?','NA','4','8','One observation is missing and the default keeps it in the computation.','Check the default for na.rm.'),
   [['Middle entry','NA','0','4'],['Remove missing','No','Yes']],[[0,1,'Remove unavailable readings.'],[1,1,'Replace the unavailable record with a real zero.'],[2,1,'Compare a positive reading.']],
   (a,b)=>{const x=[0,[null,0,4][a],12],ok=x.filter(v=>v!==null),avg=!b&&!a?'NA':mean(ok);
     return [{x,avg},[['Vector','x <- '+vec(x.map(na))],['Calculation',b?'mean(x, na.rm = TRUE)':'mean(x)'],['Observed readings',ok.length],['Mean (°C)',avg]]];},
   'Follow the middle record. Compare omitting it with filling it using a measured zero.',
   'NA denotes an unavailable measurement. A zero contributes to the denominator of an observed mean. Removing missing values changes which records are summarized and cannot establish why data are missing.',
   N('mean(c(0, NA, 10), na.rm = TRUE) gives what temperature?',5,'°C','The two measured entries are zero and ten.','Count only the observed temperatures.'),
   (i,r)=>{const a=6+6*i,x=r?[0,null,a,3,null]:[0,null,a],j=r?3:2;
     return story(`Temperatures in °C are x <- ${vec(x.map(na))}. First apply mean(x), then mean(x, na.rm = TRUE).`,
       Q(i,'Default mean result?','NA','Zero','The largest value','At least one NA remains.','Check the first call for missing-data instructions.'),
       N('Mean from the second call?',(a+(r?3:0))/j,'°C','Average every observed value including zero.','Count observed values before dividing.'),
       N('How many measured entries support that estimate?',j,'readings','Only NA entries are removed.','Zero is a recorded temperature.'),missing(i));},
   ({x,avg,b},u,k,intro)=>deck(b?'mean(x, na.rm = TRUE)':'mean(x)',17)+vector(x,u,-1,216)+
     series(3,j=>line([400+(j-1)*174,279],[400,344],b&&x[j]===null?rose:edge,5,b&&x[j]===null?'8 13':'none'))+
     output('Mean   '+avg+(avg==='NA'?'':' °C'),intro));
 const validRule=i=>Q(i,'Which filter keeps every measured temperature, including zeros and negative values?',
   'x[!is.na(x)]','x[x > 0]','x[x != 0]',
   'Negating is.na includes all observed entries regardless of sign. Neither a positivity nor a nonzero test specifies availability.','Separate an unavailable reading from a cold one.');
 plan(14,'Keep the freezing point','Design a logical selection that retains zero, negative and positive observations.',validRule,
   Q(0,'A record at 0 °C has a valid timestamp and value. Does an observed-only filter keep it?',
     'Yes','No','Only in summer','Zero is a measured value on this scale.','Ask whether the sensor supplied a number.'),
   [['Station','Ridge','Lake','Valley'],['Rule','Observed','Observed and positive']],tData('Inspect a second site.','Filter positive values only.',2,'Check the loss at the third site.'),
   (a,b)=>{const x=[[-2,0,null,6],[0,null,0,8],[-4,null,0,1]][a],mask=x.map(v=>v!==null&&(!b||v>0)),ok=x.filter((v,j)=>mask[j]);
     return [{x,mask},[['Temperatures (°C)','x <- '+vec(x.map(na))],['Selection',b?'x[!is.na(x) & x > 0]':'x[!is.na(x)]'],['Result (°C)',vec(ok)],['Records kept',ok.length],['Mean (°C)',two(mean(ok))]]];},
   'Record a site under both rules. Compare the retained sample and its average.',
   'Every nonmissing reading in this log is valid. A positive-only rule answers a different question. Logical & compares the corresponding entries of its two arguments. A false and unknown pair yields FALSE here. Displayed means round to two decimals.',
   N('How many observed values are in c(0, -2, NA, 4)?',3,'readings','Three entries have measured values.','Exclude only missing readings.'),
   (i,r)=>{const a=12+12*i,z=1+i%2,x=r?[-4,0,null,a+4,...(z===2?[0]:[])]:[0,a,null,...(z===2?[0]:[])];
     return story(`x <- ${vec(x.map(na))} gives temperatures in °C. Compare y <- x[!is.na(x)] with z <- x[!is.na(x) & x > 0]. Treat every measurement as valid.`,
       N('Count in y?',z+1+Number(r),'readings','Every observed value contributes once.','Scan the vector for known entries.'),
       N('Average in y?',a/(z+1+Number(r)),'°C','Include negatives and zeros when summing and counting.','Use the observed sample size.'),
       N('How many measurements are lost from y to z?',z+Number(r),'readings','The measured nonpositive entries fail the second filter.','Locate each measured zero and negative entry.'),validRule(i));},
   ({x,mask,b},u,k,intro)=>deck(b?'!is.na(x) & x > 0':'!is.na(x)',14)+vector(x,u,-1,220,intro?null:mask)+
     output('Selected   '+x.filter((v,j)=>mask[j]).join('   ')+' °C',intro));


 // 2 · CSV records and explicit category metadata.
 const importRule=i=>Q(i,'Which read.csv argument identifies a special token for missing data?',
   'na.strings','header','sep',
   'na.strings specifies missing tokens such as M. header indicates a name row and sep separates fields.','Which argument is about missing values?');
 const fileTokens=['M','0','NA'];
 plan(21,'Read the station log','Use a header and explicit missing-value tokens to read a small CSV record.',importRule,
   Q(0,'A CSV file has a name row followed by three complete data lines. With header = TRUE, how many data rows?',
     '3','4','2','The first row supplies column names.','Separate names from observations.'),
   [['Second temperature',...fileTokens],['Missing tokens','NA only','NA and M']],tData('Read a recorded zero.','Use two missing tokens.',0,'Interpret the M token.'),
   (a,b)=>{const v=fileTokens[a],missing=a===2||a===0&&b;
     return [{v,missing},[['CSV rows','site,temp / A,5 / B,'+v],['Call','read.csv(text = log, header = TRUE, na.strings = '+(b?'c("NA","M")':'"NA"')+', stringsAsFactors = FALSE)'],['Data rows',2],['B temperature',missing?'NA':a===0?'"M"':0],['Temperature type',!a&&!b?'character':'integer']]];},
   'Check the second temperature and the type inferred for its entire column. The slashes in the row summary represent line breaks.',
   'The simulated input has no blanks or quoted commas. M left as ordinary text leads to a character column. With the missing tokens declared, all remaining values fit integer storage. The byte content of the source file never changes.',
   N('A file has a header and five data rows. One row contains an NA temperature. How many data rows does read.csv return?',5,'rows','A missing field does not remove its row.','Track records before filtering.'),
   (i,r)=>{const n=5+3*i,j=1+i%2,na=i%2===0;
     return story(`A CSV log has one header line, ${n} lines with integer temperatures and ${j} ${j===1?'line':'lines'} with temperature M. ${r?'It also has 2 lines with temperature NA.':'No other rows occur.'} Every site field is present. Read with header = TRUE, stringsAsFactors = FALSE and na.strings = ${na?'c("NA","M")':'"NA"'}.`,
       N('How many data rows enter the frame?',n+j+(r?2:0),'rows','These missing-value rules mark cells. They do not remove rows.','Exclude the header.'),
       N('How many temperature entries does is.na identify?',(na?j:0)+(r?2:0),'entries','Only declared missing tokens are read as NA.','Check whether M is declared.'),
       Q(i,'Type inferred for temp in these small integers or text?',na?'integer':'character',na?'character':'integer','logical','An unhandled M forces ordinary text storage. Other available inputs here are integer fields.','Check whether any unrecognized word remains.'),importRule(i));},
   ({v,missing,b},u,k,intro)=>tag(400,51,'CSV   ·   temperature log',ivory)+table(['site','temp'],[['A',5],['B',v]],1,{left:45,width:315,top:106,step:70})+
     bus([373,220],[462,220],u)+slot(611,220,'B',show(missing?'NA':v,intro),aqua,232)+tag(400,399,b?'Missing tokens   NA, M':'Missing token   NA'));
 const classRule=i=>Q(i,'Which declaration preserves leading zeros in ID text on import?',
   'colClasses = c(id = "character")','colClasses = c(id = "integer")','header = FALSE',
   'A numeric ID loses distinctions carried only by leading zeros. Declare id as character before conversion.','Which storage mode keeps the original tokens?');
 plan(22,'Station labels','Select column types deliberately to preserve identifiers while summarizing measurements.',classRule,
   Q(0,'Do text labels "08" and "8" necessarily identify the same site?',
     'No, the zero may be part of the ID','Yes, they are equal text','Yes, all IDs must be integers',
     'These labels differ as text and the catalog may distinguish them.','Check the data dictionary.'),
   [['Label pair','07 and 7','010 and 10','31 and 32'],['ID type','integer','character']],tData('Inspect a longer padded code.','Keep that code as text.',2,'Compare two unpadded labels.'),
   (a,b)=>{const x=[['07','7'],['010','10'],['31','32']][a],parsed=x.map(v=>b?v:Number(v));
     return [{x,parsed},[['Original IDs',x.join(', ')],['Import','read.csv(text = log, colClasses = c(id = "'+(b?'character':'integer')+'"))'],['Stored IDs',parsed.join(', ')],['Unique IDs',new Set(parsed).size]]];},
   'Treat IDs as labels. Compare a conversion before any join or grouping.',
   'The log uses decimal integers and literal character identifiers. Equal stored values still occupy separate rows. Converting a number back to text cannot recover which leading zeros appeared in the source.',
   N('Reading "03", "3" and "4" as decimal integers leaves how many distinct IDs?',2,'IDs','Two of the three strings produce the same numeric label.','Compare stored integer values.'),
   (i,r)=>{const n=4+i,text=i%2===0,added=r?2:1,total=n+added;
     return story(`A table has ${n} rows, each with a different positive integer ID written in decimal without leading zeros. The IDs include 7 and 8. Add ${r?'two rows with IDs "07" and "008"':'one row with ID "07"'}. Import the ID column as ${text?'character':'integer'}. All integers fit exactly.`,
       N('Distinct stored IDs?',text?total:n,'IDs',text?'Text preserves the leading zeros, so all '+total+' IDs are distinct.':'Integer conversion drops the leading zeros. The original '+n+' distinct IDs remain.','Compare each new label with the original after conversion.'),
       N('Total rows after import?',total,'rows','Each record keeps its row even if IDs match. '+n+' + '+added+' = '+total+'.','Count original rows and appended rows.'),classRule(i));},
   ({x,parsed,b},u,k,intro)=>deck('colClasses   '+(b?'character':'integer'),22)+series(2,j=>{
     const y=189+j*155;return slot(175,y,'Source',x[j],ivory,222)+bus([310,y],[494,y],u)+slot(628,y,'Stored',show(parsed[j],intro),aqua,231);
   }));
 const cloud=['Low','Mid','High'];
 const levels=b=>b?cloud:cloud.slice().reverse();
 const asText=a=>vec(a.map(t=>'"'+t+'"'));
 const levelRule=i=>Q(i,'What does as.integer(f) return for a factor with no missing values?',
   'One-based positions in its levels','The original numeric measurements','Alphabetical ranks independent of the levels',
   'A factor stores positive integer codes into an explicit level vector. Those codes depend on level order.','Locate each label in levels(f).');
 plan(23,'Codes behind labels','Separate a categorical label from its internal level code.',levelRule,
   Q(0,'A factor has levels c("Low","Mid","High"). What code is stored for "High"?',
     '3','1','0','High occupies the third position.','Level positions start at one.'),
   [['Observed label',...cloud],['Level order','High to Low','Low to High']],[[2,0,'Inspect High in the first ordering.'],[2,1,'Reverse the levels.'],[0,1,'Compare Low.']],
   (a,b)=>{const order=levels(b),n=order.indexOf(cloud[a])+1;
     return [{order,n},[['Expression','f <- factor("'+cloud[a]+'", levels = '+asText(order)+')'],['as.character(f)',cloud[a]],['as.integer(f)',n]]];},
   'Select one observation and change only the levels. Compare its label and code.',
   'All observed labels occur in the supplied levels. Their order controls the codes and common default discrete axes. These examples use ordinary, unordered factors. An ordered factor would additionally express a ranking.',
   N('Levels are c("Mid","Low","High"). Code for Low?',2,'code','Low is in position two.','Read the supplied level vector.'),
   (i,r)=>{const order=i%2?cloud:cloud.slice().reverse(),z=3+i,x=r?'Low':'High';
     return story(`f <- factor(c(rep("${x}", ${z}), "Mid"), levels = ${asText(order)}). ${r?'Then set f <- factor(f, levels = rev(levels(f))).':'Use the declared order.'} rep repeats its value the specified number of times.`,
       N('Internal code of f[1] after all steps?',(r?order.slice().reverse():order).indexOf(x)+1,'code','Find the first label in the final level list.','If the levels reverse, recompute the position.'),
       N('How many observations have this first label?',z,'observations','Changing the level order re-encodes the repeated labels.','Count all copies of the first category.'),levelRule(i));},
   ({a,n,order},u,k,intro)=>deck('factor("'+cloud[a]+'", ...)',22)+series(3,j=>slot(177+223*j,205,'Level '+(j+1),order[j],j===n-1&&!intro?amber:aqua,190))+
     bus([400,277],[intro?400:177+223*(n-1),331],u)+output('Code   '+n,intro));
 const axisRule=i=>Q(i,'How can an unordered factor follow a chosen physical sequence on its default discrete axis?',
   'Rebuild with explicit levels in that sequence','Sort the measurement values','Replace category labels with the row numbers',
   'Set the factor level order to match the category sequence. Reordering measured values alone cannot express that metadata.','Choose a change to the categories themselves.');
 plan(24,'Climb the ridge','Set a category axis to increasing elevation and verify that group counts follow their labels.',axisRule,
   Q(0,'Does rebuilding an unordered factor with the same levels in another order necessarily change group sizes?',
     'No, each label can keep the same records','Yes, the labels move to new observations','Yes, the last group disappears',
     'Rebuilding by label preserves membership if all levels are included.','Distinguish location on the axis from group membership.'),
   [['Entry added','Low','Mid','High'],['Axis','Mid, High, Low','Low, Mid, High']],tData('Add another Mid reading.','Apply elevation order.',2,'Add a High reading instead.'),
   (a,b)=>{const order=b?cloud:['Mid','High','Low'],counts=order.map(x=>cloud.indexOf(x)+1+Number(x===cloud[a]));
     return [{order,counts},[['Base counts','Low 1, Mid 2, High 3'],['Additional observation',cloud[a]],['Axis','factor(site, levels = '+asText(order)+')'],['Counts by level',order.map((x,i)=>x+' '+counts[i]).join(', ')],['Rows',sum(counts)]]];},
   'Use the physical order Low, Mid, High. Check each site’s count in both arrangements.',
   'The default discrete axis uses factor order and all groups are present. We reconstruct the factor from original text. Directly renaming levels by position could instead attach different labels to the same records.',
   Q(1,'With levels c("Low","Mid","High"), which label is second?','Mid','High','Low','Mid follows Low in the supplied vector.','Read the levels from the left.'),
   (i,r)=>{const n=4+3*i,count=[n,n+2,n+1],order=r?cloud.slice().reverse():cloud,j=i%2===0?0:2;
     return story(`The input uses levels Mid, High, Low with counts ${count[1]}, ${count[2]}, ${count[0]} in that order. Rebuild from the original labels with levels = ${asText(order)}. Inspect the ${j?'last':'first'} displayed group. All levels are present.`,
       select(i,'Label at that position?',order[j],cloud,'Read the revised level order.','Start from the requested edge.'),
       N('Number of original records in that group?',count[cloud.indexOf(order[j])],'records','Link the revised label back to its original count.','Keep count and label together.'),
       N('Total count after rebuilding?',sum(count),'records','Regrouping these complete labels preserves every row.','Sum the original frequencies.'),axisRule(i));},
   ({order,counts,a},u,k,intro)=>tag(400,47,'Readings   ·   added '+cloud[a],ivory)+line([82,350],[718,350],edge)+series(3,j=>{
     const h=counts[j]*57*(intro?.5+u/2:1),x=184+j*216,c=order[j]===cloud[a]?amber:aqua;
     return panel(x-55,350-h,110,h,c,glass)+tag(x,331-h,show(counts[j],intro),c)+tag(x,407,order[j]);
   }));


 // 3 · Synchronized rows and points. Each plotting symbol keeps its site identity.
 const dfRule=i=>Q(i,'What happens to a row with temp = NA in subset(d, temp >= 2)?',
   'The row is omitted','It counts as zero','It is copied into every group',
   'subset keeps rows where the condition is true and treats missing conditions as false. Bare bracket indexing with an NA logical value behaves differently.','Check the specific selection function.');
 const samples=[['A',2],['B',7],['A',5],['B',4]];
 const chartKey=(x,y)=>symbol(x,y,0)+tag(x+40,y+10,'A',aqua)+symbol(x+97,y,1)+tag(x+139,y+10,'B',amber);
 function linked({mask,v},u,k,intro){
   const j=intro?k:v,on=j=>intro||mask[j],X=j=>448+88*j,Y=j=>344-33*samples[j][1];
   return tag(192,46,'Record log',ivory)+table(['#','Site','°C'],samples.map(([site,t],i)=>[i+1,site,t]),j,{left:27,top:86,width:324,step:58})+
     axes(398,344,359,278)+tag(474,42,'°C')+chartKey(580,31)+
     series(4,i=>fade(symbol(X(i),Y(i),+(samples[i][0]==='B'))+codeLine(X(i),390,i+1),on(i)?1:.24))+
     wire([[349,86+58*(j+1.5)],[374,86+58*(j+1.5)],[374,Y(j)],[X(j)-20,Y(j)]],u,ivory)+
     (on(j)?pulse([X(j),Y(j)],u,19,white):mark([X(j),Y(j)],rose))+tag(188,420,intro?'Follow the record':on(j)?'Kept':'Excluded',ivory);
 }
 plan(31,'Follow one point','Link a source row to a plotted value, then inspect which sites survive a filter.',dfRule,
   Q(0,'A record at 4 °C meets which rule?','temp >= 4','temp > 4','temp < 4','Equality is included by >=.','Look at the boundary.'),
   [['Record',1,2,3,4],['Keep temperatures','At least 4 °C','At least 6 °C']],[[2,0,'Locate record three.'],[2,1,'Raise the threshold.'],[1,1,'Compare record two.']],
   (a,b)=>{const limit=b?6:4,mask=samples.map(s=>s[1]>=limit),kept=samples.filter((s,i)=>mask[i]);
     return [{mask,v:a},[['Input (°C)','1 A 2, 2 B 7, 3 A 5, 4 B 4'],['Filter','subset(d, temp >= '+limit+')'],['Selected record',a+1],['Outcome',mask[a]?'Kept':'Excluded'],['Retained IDs',mask.map((t,j)=>t?j+1:null).filter(Boolean).join(', ')],['Counts','A '+kept.filter(s=>s[0]==='A').length+', B '+kept.filter(s=>s[0]==='B').length]]];},
   'Compare sites A (circles) and B (diamonds). Follow the highlighted row. Faded points retain context and are excluded from the filtered table.',
   'Horizontal positions show original record numbers. The vertical scale is temperature in degrees Celsius. Filtering preserves IDs, so selected rows can be traced to the source.',
   N('How many of c(2, 4, NA, 5) remain with subset(d, temp >= 4)?',2,'rows','Four and five meet the threshold.','Only true comparisons remain.'),
   (i,r)=>{const n=3+4*i,x=[n,n+1,n+2,n+3,null],j=i%2+1;
     return story(`A data frame d has site = c("A","B","A","B","A") and tick = ${vec(x.map(na))}. Run subset(d, tick ${r?'>':'>='} ${x[j]}). Track each retained tick back to its site.`,
       N('Count at A?',j===2&&r?0:1,'rows','Only the third record can meet the criterion at A.','Unknown tick comparisons do not enter subset.'),
       N('Count at B?',j===1&&!r?2:1,'rows','The final observed tick always meets this filter. Test the earlier B record too.','Read the strictness of the boundary.'),
       N('Lowest retained tick?',x[j+Number(r)],'ticks','The strict operator excludes the boundary.','Read the earliest surviving row.'),dfRule(i));},
   linked);
 const pooling=i=>Q(i,'When do group means need weighting by group sizes to reconstruct the mean of the original records?',
   'When pooling groups of unequal sizes in general','Only when every group has one record','Never, averaging the means always works',
   'Weighting by each observed count gives every original record equal weight. An ordinary average of group means gives each group equal weight.','Compare what receives one vote.');
 plan(32,'The weight of a station','Compare grouped and pooled averages for unequal numbers of observations.',pooling,
   Q(1,'Site A has one reading and B has three. In a pooled mean of the four records, which site carries more weight?',
     'B','A','Both always have equal weight','B contributes three of four observations.','Count readings per site.'),
   [['Readings at B',1,2,3],['Reported mean','All readings','Equal sites']],tData('Give B another record.','Give each site equal weight.',2,'Add a third B reading.'),
   (a,b)=>{const x=[2],y=Array(a+1).fill(14),avg=b?mean([mean(x),mean(y)]):mean(x.concat(y));
     return [{x,y,avg},[['Input (°C)','A 2, B '+y.join(', ')],['Group means','aggregate(temp ~ site, d, mean)'],['Means (°C)','A 2, B 14'],['Calculation',b?'mean(aggregate(temp ~ site, d, mean)$temp)':'mean(d$temp)'],['Result (°C)',avg]]];},
   'Compare two legitimate questions. Does each reading count once, or should each site contribute equally?',
   'The records are complete. The groups are disjoint. The formula places temp on the left and grouping site on the right. Independent site weights need a reason and should be reported.',
   N('A station records 2 once and another records 10 three times. Pooled mean?',8,'°C','The sum of all four readings is 32.','Divide by the number of observations.'),
   (i,r)=>{const n=2+i*6,c=2+i%2,b=n+12;
     return story(`A complete file contains 1 reading of ${n} ticks at A and ${c} readings of ${b} ticks at B. Use aggregate(tick ~ site, d, mean). ${r?'A second reading of '+n+' ticks is then added to A. Recompute.':'All records stand.'} The two means represent different groups.`,
       N('Mean across records?',n+12*c/(c+1+Number(r)),'ticks','Pool every reading once, including any new reading.','Count how many times each value enters.'),
       N('Mean across the two site means?',n+6,'ticks','A repeated identical observation does not change its own site mean.','Give one vote to each site.'),pooling(i));},
   ({x,y,b,avg},u,k,intro)=>tag(400,51,b?'Equal sites':'Equal observations',ivory)+[x,y].map((arr,j)=>{
     const Y=149+j*126,c=j?amber:aqua;
     return tag(78,Y+10,j?'B':'A',c)+series(arr.length,h=>badge([166+h*102,Y],arr[h],c,34))+
       bus([436,Y],[575,Y],u,c)+badge([664,Y],b?1:arr.length,c,38);
   }).join('')+tag(648,357,'Weight',ivory)+output('Mean   '+two(avg)+' °C',intro));
 const pivot=i=>Q(i,'What identifies one temperature after the table is changed to long form?',
   'Station and season together','Only the row number','Only the temperature',
   'Each station reports once per season here. That pair follows the value across table layouts.','Which labels locate both its row and its measurement column?');
 const longCode='reshape(d, varying = c("dry","wet"), v.names = "temp", timevar = "season", times = c("dry","wet"), idvar = "site", direction = "long")';
 const wide=[['A',2,5],['B',4,7]];
 const longRows=[['A','dry',2],['B','dry',4],['A','wet',5],['B','wet',7]];
 const pivotView=({a,b},u)=>tag(399,44,'One temperature per site and season',ivory)+
   table(['Site','Dry','Wet'],wide,b,{left:20,top:126,width:309,step:68})+
   table(['Site','Time','°C'],longRows,b+2*a,{left:446,top:84,width:337,step:62})+
   bus([333,226+68*b],[436,174+62*(b+2*a)],u)+tag(173,375,a?'Wet season':'Dry season',amber);
 plan(33,'Two seasons per station','Reshape wide measurements to long records with a composite key.',pivot,
   Q(1,'Two sites have two seasons each. With complete records, how many rows in long form?',
     '4','2','1','Each distinct pair has one row.','Follow each column separately.'),
   [['Season','Dry','Wet'],['Site','A','B']],tData('Trace the wet value at A.','Trace the same season at B.',0,'Find the dry value at B.'),
   (a,b)=>[{a,b},[['Wide input','A 2,5 and B 4,7 (dry, wet °C)'],['R expression',longCode],['Selected long row',longRows[b+2*a].join(' / ')],['Number of long rows',4]]],
   'Follow one source measurement from a named wide column into the long table. Identify it by site and season.',
   'Each site is a unique ID in the wide frame. Every season becomes a value of the season column in the long frame. The output has columns site, season and temp. This example has complete records.',
   N('Four sites each report two seasons. Long rows with all records retained?',8,'rows','There is a record for each site and season pair.','Count the complete pairs.'),
   (i,r)=>{const n=7+i,s=2+i%2;
     return story(`A wide file has ${n} distinct station rows and ${s} season columns of temperatures besides its site ID. ${r?'One measurement is NA. Keep its placeholder row when reshaping.':'Every reading is present.'} Pivot to site, season, temp.`,
       N('Number of rows in long form?',n*s,'rows','A retained NA cell also has a station and season.','Count the full set of pairs.'),
       N('Number of observed temperature values?',n*s-Number(r),'values','Remove unavailable temperatures only when counting actual measurements.','Locate any placeholder.'),
       pivot(i));},pivotView);
 const audit=i=>Q(i,'Which check can detect a swap of values between two season labels even when the total agrees?',
   'Compare values at each site and season key','Check only the sum','Check only the row count',
   'A permutation preserves both count and sum. Compare each key and value and verify unique keys.','Preserve identity as well as totals.');
 const variants=['Faithful','Swapped','Changed'];
 plan(34,'The pivot audit','Use record counts, totals and key-by-key evidence to verify a reshaped table.',audit,
   Q(1,'A pivot preserves four records and the sum. Can two season labels still be mixed up?',
     'Yes','No','Only for missing data','A swap changes assignment without changing a sum.','Try exchanging two values.'),
   [['Proposed pivot',...variants],['Site to audit','A','B']],tData('Check a label swap at A.','Move the swap to B.',2,'Change one measurement instead.'),
   (a,b)=>{const y=longRows.map(r=>r.slice());if(a===1)[y[b][2],y[b+2][2]]=[y[b+2][2],y[b][2]];if(a===2)y[b][2]++;
     return [{y},[['Reference','A dry 2, B dry 4, A wet 5, B wet 7'],['Candidate',y.map(r=>r.join(' ')).join(', ')],['Totals in °C','Before 18, after '+sum(y.map(r=>r[2]))],['Check','!anyDuplicated(y[c("site","season")]) && all(y$temp == ref$temp)'],['Mismatched cells',y.filter((r,j)=>r[2]!==longRows[j][2]).length]]];},
   'Inspect the proposal at the chosen site. Compare the displayed sum and each measurement against the original table.',
   'Both tables are already aligned to the same site and season keys, with no missing entries. An arbitrary file also needs matching key sets and ordering before the displayed check. Temperatures are summed only as a bookkeeping check.',
   N('The two seasonal readings 3 and 8 trade places in one row. At how many keys is the value now wrong?',2,'keys','Both original labels now identify the other value.','Check both cells.'),
   (i,r)=>{const a=2+4*i,b=a+3,c=a+1,d=a+4,j=i%3,x=[a,b,c,d],y=x.slice();if(j===1)[y[0],y[r?3:1]]=[y[r?3:1],y[0]];if(j===2)y[r?3:2]+=r?-2:1;
     return story(`Compare ${r?'a revised export':'a pilot export'} to its original. Aligned keys are A dry, A wet, B dry, B wet. Original values in ticks are ${vec(x)}. Export values are ${vec(y)}.`,
       N('Export sum?',sum(y),'ticks','Sum all exported values.','Use the candidate vector.'),
       N('How many site and season pairs have changed values?',[0,2,1][j],'pairs','Compare the corresponding entries in order.','Count mismatches, including both sides of a swap.'),
       assign(i,'Does the export match the original at every key?',j===0,'Agreement requires equal values at every key.','Inspect each pair.'),audit(i));},
   ({a,b,y},u,k,intro)=>tag(400,48,'Candidate export   ·   '+(b?'B':'A'),ivory)+table(['Site','Time','Ref °C','New °C'],y.map((r,j)=>[r[0],r[1],longRows[j][2],r[2]]),b,{top:81,step:57})+
     track(390,u));


 // 4 · ggplot2 concepts. Axes use unexpanded limits within the studied range.
 const dataA=[2,5,4],dataB=[8,10,12];
 const siteRead='Days 1,2,3. A 2,5,4 and B 8,10,12 °C';
 const stationRule=i=>Q(i,'Which ggplot2 expression maps point shape to a categorical station column?',
   'geom_point(aes(shape = site))','geom_point(shape = 16)','geom_point(size = 4)',
   'Inside aes, the site column supplies different categories. Static arguments outside aes set a constant here.','Locate the expression that reads a variable.');
 function panelPlot(x,y,w,h,ys,top,unit,u,focus,labels=true){
   const X=i=>x+39+(w-78)*i/2,Y=v=>y-h*v/top;
   return axes(x,y,w,h)+tag(x-37,y-h+11,top)+tag(x-37,y+9,0)+
     series(3,i=>tag(X(i),y+43,i+1,ivory))+
     (labels?tag(x+w/2,y-h-31,unit,ivory):'')+
     ys.map(([j,row,mapped=true])=>row.map((v,i)=>{
       const c=mapped?(j?amber:aqua):white,id=j*3+i;
       return symbol(X(i),Y(v),mapped?j:0,c)+
         (id===focus?pulse([X(i),Y(v)],u,18,ivory):'');
     }).join('')).join('');
 }
 const mainPlot=(a,b,u,top=15)=>panelPlot(146,328,515,220,[[0,dataA,!b],[1,dataB,!b]],top,'Temperature   °C',u,a)+tag(401,424,'Observation day',ivory);
 plan(41,'Marks with meaning','Compare an aesthetic mapping to a fixed symbol assigned outside aes.',stationRule,
   Q(1,'Does geom_point(shape = 16) alone encode station identity?','No','Yes','Only for the first row',
     'It assigns one shape to every point.','Look for an aesthetic mapping to a data column.'),
   [['Highlighted record','A1','A2','A3','B1','B2','B3'],['Encoding','Map site','Fixed symbol']],[[4,0,'Follow day two at B.'],[4,1,'Use one symbol for both sites.'],[1,1,'Trace day two at A.']],
   (a,b)=>{const site=a<3?'A':'B',day=a%3+1;
     return [{},[['Input',siteRead],['Layer','ggplot(d, aes(day, temp)) + '+(b?'geom_point(shape = 16)':'geom_point(aes(shape = site, colour = site))')],['Selected',site+' day '+day],['Temperature (°C)',(a<3?dataA:dataB)[day-1]],['Shape key',b?'One fixed symbol':'A circle, B diamond']]];},
   'Track one ringed record through a style change. Compare the x and y coordinates before and after.',
   'The display uses circle and diamond symbols for categorical site with a redundant color cue. It illustrates the mapping and chooses its own accessible palette. Fixed shape and color remove site information from these marks.',
   Q(2,'Which expression maps temperature to height?','aes(y = temp)','aes(x = temp)','aes(shape = site)','The y position represents height.','Look for the vertical coordinate.'),
   (i,r)=>{const n=i+7,v=n+3,j=i%2;
     return story(`One row has day = ${n} and temp = ${v}. The layer uses ggplot(d, aes(${r?'temp, day':'day, temp'})) + geom_point(${j?'shape = 16':'aes(shape = site)'}). site is a two-level factor and both levels occur.`,
       N('Vertical coordinate of this row?',r?n:v,r?'day':'°C','The second unnamed position in aes is y.','Read the mapping before the values.'),
       N('How many different point shapes across this layer?',j?1:2,'shapes','A two-level mapping gives distinct shapes. A fixed shape applies to every row.','Inspect the layer setting.'),stationRule(i));},
   ({a,b},u)=>mainPlot(a,b,u)+(b?tag(678,42,'Fixed',ivory):chartKey(607,30)),true);
 const facetRule=i=>Q(i,'How does facet_wrap(vars(site)) assign complete point records when site occurs in every layer?',
   'Each observed site gets its own panel','Every row becomes a separate panel','Each temperature becomes a new scale',
   'Rows are grouped into panels by the faceting variable. Scales remain fixed by default.','Identify the column inside vars.');
 function pairView(a,b,u,unit='°C',free=false){
   const hiA=free?6:15,hiB=free?12:15;
   return [dataA,dataB].map((row,j)=>{
     const max=j?hiB:hiA,mult=unit==='m°C'?1000:1;
     return panelPlot(86+j*395,332,265,215,[[j,row.map(x=>x*mult)]],max*mult,(j?'B':'A')+'   '+unit,u,a+3*b);
   }).join('')+tag(404,425,'Observation day',ivory);
 }
 plan(42,'One panel per site','Use a facet variable to partition observations without changing their positions on fixed scales.',facetRule,
   Q(0,'A data frame has two observed sites with three readings each. With one panel per site, how many panels?',
     '2','3','6','The named site values determine the panels.','Separate number of sites from number of observations.'),
   [['Day',1,2,3],['Site','A','B']],tData('Locate the middle day at A.','Trace the same day at B.',2,'Compare the last record.'),
   (a,b)=>[{},[['Input',siteRead],['Layer','ggplot(d, aes(day, temp)) + geom_point() + facet_wrap(vars(site))'],['Panel',b?'B':'A'],['Observation day',a+1],['Temperature (°C)',(b?dataB:dataA)[a]]]],
   'Change the site while keeping the day fixed. The outlined symbol marks one row.',
   'These are two observed site values and the point layer includes site. The examples use default fixed scales and drop unused levels. Distinct days identify all the records within a site.',
   N('With four observed sites and six rows each, how many panels from facet_wrap(vars(site))?',4,'panels','The panel key is site.','Count observed sites.'),
   (i,r)=>{const n=i+5,j=i%2+2;
     return story(`Each of ${n} observed sites contributes one row on each of ${j} common days. A factor has 1 extra unused site level. The only layer is geom_point() with both variables present. Use facet_wrap(vars(${r?'day':'site'})) and the default drop = TRUE. Every position is unique within a panel.`,
       N('How many panels appear?',r?j:n,'panels','Unused levels are dropped under this setting.','Identify the active facet.'),
       N('How many point records per panel?',r?n:j,'records','Each panel holds every observed value of the other variable.','Read one row of the site-by-day grid.'),facetRule(i));},
   ({a,b},u)=>pairView(a,b,u),true);
 const scaleRule=i=>Q(i,'With a wider linear y range and the same plot height, what happens to a fixed vertical data difference?',
   'It spans fewer pixels','It spans more pixels','Its numerical value in the data changes',
   'The same data interval occupies a smaller fraction of a larger range.','Keep the physical height fixed.');
 plan(43,'The moving ceiling','Measure how a continuous scale maps a temperature to a displayed height.',scaleRule,
   Q(0,'A reading of 5 °C lies halfway up which linear range?','0 to 10 °C','0 to 20 °C','0 to 5 °C','Half the span from zero to ten is five.','Use the scale limits.'),
   [['Day at site B',1,2,3],['Y limit','15 °C','20 °C']],tData('Locate ten degrees.','Expand the scale.',2,'Inspect the highest point.'),
   (a,b)=>{const top=b?20:15;
     return [{top},[['Input',siteRead],['Scale','scale_y_continuous(limits = c(0, '+top+'), expand = expansion(0))'],['Temperature (°C)',dataB[a]],['Height above zero (%)',two(100*dataB[a]/top)]]];},
   'Choose a point at B, then change the scale without editing the data.',
   'These linear scales have no expansion. Every point lies within the limits. The position is measured from the lower end of the plotting area. Displayed percentages round to two decimals.',
   N('A 6 °C point on a 0 to 24 °C linear range is what percent of the way up?',25,'%','Six is a quarter of the displayed range.','Divide position by total span.'),
   (i,r)=>{const x=i+3,lo=r?x:0,span=x*4,at=lo+x*(i%3+1);
     return story(`A linear y scale without expansion runs from ${lo} to ${lo+span} units. The dot records ${at} units. The plotting panel is ${x*12} pixels tall.`,
       N('Height above the lower limit as a percent of the span?',100*(at-lo)/span,'%','Subtract the baseline from the point and the upper limit before dividing.','Which value is at the bottom?'),
       N('Pixel distance above that limit?',3*(at-lo),'pixels','Scale the displacement to the full panel height.','Convert your fraction to a pixel distance.'),scaleRule(i));},
   ({a,top},u)=>mainPlot(a+3,false,u,top)+chartKey(607,31),true);
 const compareRule=i=>Q(i,'What is required to compare absolute heights above zero directly across linear plots?',
   'Equal pixels per common unit and aligned zeros','Identical colors only','The same number of observations',
   'A height is a distance on a particular scale. Equal units, scale factors and baselines give that distance the same meaning.','Read the axis bounds and the plot dimensions.');
 plan(44,'A fair comparison','Build side-by-side site panels with units and comparable vertical scales.',compareRule,
   Q(1,'Two equally tall panels start at zero and reach 6 °C and 12 °C. At equal pixel heights do they always show the same temperature?',
     'No','Yes','Only if the symbols change','The second panel shows twice the value at any matching positive height.','Compare the top ticks.'),
   [['Day',1,2,3],['Linear scales','Local limits','Common limits']],tData('Compare the second day.','Apply identical limits.',2,'Compare the final day.'),
   (a,b)=>[{},[['Input',siteRead],['Temperatures (°C)','A '+dataA[a]+', B '+dataB[a]],['Panel ranges (°C)',b?'Both 0 to 15':'A 0 to 6, B 0 to 12'],['Comparison',b?'Equal distances encode equal differences':'Panel B has twice the span'],['Code for shared limits','facet_wrap(vars(site), scales = "fixed") + scale_y_continuous(limits = c(0, 15), expand = expansion(0), name = "Temperature (°C)")']]],
   'Check the middle day under both views. Compare the readings and the apparent height of the highlighted markers.',
   'Both panels are the same size. The local view uses deliberately chosen limits in separate charts. Fixed facets with common limits and units make the vertical distances comparable. Matching limits are one part of this design.',
   N('Equal-size panels with limits 0 to 16 °C both show a dot at half height. What temperature?',8,'°C','The common midpoint corresponds to the same value.','Check the shared range.'),
   (i,r)=>{const n=4+2*i,a=n*2,b=i%2?a:2*a;
     return story(`Two equal-height linear panels start at zero with no expansion. A reaches ${a} seconds. B reaches ${r?1000*b:b} ${r?'milliseconds':'seconds'}. A point is halfway up each. ${r?'Use 1000 milliseconds per second.':'Compare both points in seconds.'}`,
       N('Value at A?',a/2,'seconds','Take half the range of A.','Start at zero.'),
       N('Value at B after unit alignment?',b/2,'seconds','Convert the B span to seconds and halve it.','Compare units before distances.'),
       assign(i,'Do equal pixel heights represent equal durations here?',a===b,'Compare the two physical scale factors after converting units.','Numerical bounds alone can be misleading.'),compareRule(i));},
   ({a,b},u)=>pairView(a,0,u,'°C',!b)+pulse([86+395+132.5+(a-1)*93.5,332-215*dataB[a]/(b?15:12)],u,18,ivory),true);


 // 5 · Functions with local arguments, return contracts and informative checks.
 const functionRule=i=>Q(i,'What does a function defined as function(x) x + 2 return for a numeric vector?',
   'The vector with two added to each entry','Only its first value','The number of entries',
   'Numeric addition is vectorized and the scalar is reused for each element. This one-expression function returns its value.','Follow the expression for each input.');
 plan(51,'The conversion desk','Pass a vector to a function and distinguish a default argument from an explicit one.',functionRule,
   Q(0,'f <- function(x, by = 2) x + by. What is f(4)?','6','4','2','The omitted by argument uses its default.','Look inside the formal argument list.'),
   [['Input pair','0, 2','2, 5','5, 8'],['Adjustment','Default +2','Explicit −1']],tData('Send a second pair.','Supply by explicitly.',0,'Include an original zero.'),
   (a,b)=>{const x=[[0,2],[2,5],[5,8]][a],out=x.map(v=>v+(b?-1:2));
     return [{x,out},[['Definition','f <- function(x, by = 2) x + by'],['Call','f('+vec(x)+(b?', by = -1':'')+')'],['Result',vec(out)],['Original argument',vec(x)]]];},
   'Trace both entries through the same expression. Switch the optional argument and compare the new return vector.',
   'In these calls both components are observed numeric values. The function uses elementwise addition and leaves its input binding unchanged. Each returned vector is displayed separately.',
   N('With f <- function(x, by = 2) x + by, what is f(3, by = -1)?',2,'units','The explicit by replaces the default.','Apply the supplied adjustment.'),
   (i,r)=>{const n=i*6+4,by=i%2?-1:2,scale=r?3:1;
     return story(`f <- function(x, by = 2) x + by. Set z <- ${vec([n,n+3])} and y <- ${r?'3 * ':''}f(z${i%2?', by = -1':''}).`,
       N('Second entry of y?',scale*(n+3+by),'units','Apply the function before any outer multiplication.','Start from z[2].'),
       N('First entry of z after the call?',n,'units','The expression produces a value without assigning to z.','Find the assignment target.'),functionRule(i));},
   ({x,out,b},u,k,intro)=>deck(b?'f(x, by = -1)':'f(x)')+series(2,j=>{
     const y=190+157*j;return badge([135,y],x[j],aqua,37)+bus([190,y],[288,y],u)+slot(400,y,'by',b?'−1':'+2',ivory,178)+
       bus([518,y],[610,y],u)+badge([668,y],show(out[j],intro),mint,37);
   }));
 const returnRule=i=>Q(i,'What does numeric(1) specify in vapply(groups, mean, numeric(1))?',
   'Each result should be one compatible number','Each input must have exactly one value','The groups must all have size one',
   'This template constrains the shape and type of each return value. Integer output can be promoted to double here.','Read the third argument as a return template.');
 const checks=['Complete','Length mismatch','Uncaught missing value'];
 plan(52,'One value per visit','Use vapply to enforce the expected shape of results from iterating over a list.',returnRule,
   Q(1,'A group has three readings. Can mean return one number from it?','Yes','No','Only if all are identical','The input size and the result length can differ.','Ask what mean summarizes.'),
   [['Group B','4','4, 6','4, 6, 8'],['Function','mean','identity']],tData('Add a second B value.','Return every element unchanged.',0,'Test two single-element groups.'),
   (a,b)=>{const x=[4,6,8].slice(0,a+1),ok=!b||!a;
     return [{x,ok},[['Groups','g <- list(A = 2, B = '+vec(x)+')'],['Call','vapply(g, '+(b?'identity':'mean')+', numeric(1))'],['B output length',b?x.length:1],['Outcome',ok?'A 2, B '+mean(x):'Error. B returns more than one value']]];},
   'Trace A and B separately. Only the return value must match the one-number template.',
   'identity returns its argument unchanged. vapply checks the length and compatible type of each result. All inputs here are ordinary numeric values and all groups are nonempty.',
   choose(1,'vapply(list(4, c(5,6)), identity, numeric(1)) gives which outcome?',checks,1,
     'The second group returns two values into a one-number template.','Check each output length.'),
   (i,r)=>{const n=6+i,f=i%2?'mean':'identity',b=seq(r?3:2).map(j=>n+2*j);
     const size=f==='mean'?1:b.length;
     return story(`g <- list(A = ${n}, B = ${vec(b)}). Evaluate vapply(g, ${f}, numeric(1)). Also inspect mean(g$B) separately.`,
       choose(i,'Outcome of vapply?',checks,size===1?0:1,size===1?'The mean of each group fits the one-number template.':'The unchanged B vector is too long for the one-number template.','Compare each return value with numeric(1).'),
       N('Value of the separate B mean?',mean(b),'units','The mean of B is ('+b.join(' + ')+') ÷ '+b.length+' = '+mean(b)+'.','Use only B.'),
       N('How many entries does '+f+'(g$B) return before vapply checks the result?',size,'entries',f==='mean'?'mean returns one number for the group.':'identity keeps all '+size+' entries of B.','Apply '+f+' to the B vector on its own.'),returnRule(i));},
   ({x,ok,b},u,k,intro)=>deck('vapply(g, '+(b?'identity':'mean')+', numeric(1))',19)+series(2,j=>{
     const y=173+j*151,values=j?x:[2];return tag(79,y+9,j?'B':'A',ivory)+series(values.length,h=>badge([172+h*98,y],values[h],aqua,30))+
       bus([435,y],[526,y],u)+slot(646,y,'Length',show(b?values.length:1,intro),intro||!j||ok?mint:rose,187);
   }));
 const uniqueRule=i=>Q(i,'Which check enforces unique station IDs in an otherwise complete character column id?',
   'stopifnot(!anyDuplicated(id))','stopifnot(length(id) > 0)','stopifnot(is.character(id))',
   'anyDuplicated returns zero when no later entry repeats a prior label. Negation turns that result into TRUE.','Length and type permit repeated IDs.');
 const stopCheck=(x,j)=>x.findIndex((v,i)=>j?x.indexOf(v)<i:v==null);
 plan(53,'Stop before reporting','Interpret a duplicate-ID assertion and identify the first offending row.',uniqueRule,
   Q(1,'If stopifnot receives FALSE, what happens in this uncaught script?',
     'Evaluation stops with an error','The duplicate is automatically removed','The script silently continues',
     'The failed assertion raises an error, leaving the repair to the author.','A check is not a cleaning operation.'),
   [['Last ID','D','A','B'],['Third ID','C','B']],tData('Repeat the first ID at the end.','Also repeat B earlier.',0,'Keep only the earlier duplicate.'),
   (a,b)=>{const x=['A','B',b?'B':'C','DAB'[a]],j=stopCheck(x,1);
     return [{x,j},[['Station IDs',vec(x.map(v=>'"'+v+'"'))],['anyDuplicated(id)',j+1],['Check','stopifnot(!anyDuplicated(id))'],['Outcome',j<0?'Continue':'Stop at the assertion']]];},
   'Follow each repeated identifier to its original. Compare the first duplicate position with the index of the original.',
   'Every value is present. For a plain character vector, anyDuplicated returns the index of the first duplicate, or zero. With this predicate stopifnot halts a noninteractive script on failure.',
   N('What does anyDuplicated(c("A","B","A")) return?',3,'index','The repeated A occupies position three.','Do not report the original occurrence.'),
   (i,r)=>{const n=4+i,p=i%2===0;
     return story(`id starts with ${n} distinct labels including A and B. Append ${p?'A':'a new label'}${r?', then B':''}. Run stopifnot(!anyDuplicated(id)) with no error handler.`,
       N('Result of anyDuplicated(id)?',p?n+1:r?n+2:0,'index or zero','Locate the earliest appended duplicate, returning zero if absent.','Check the first appended value before the second.'),
       N('Total length after appending?',n+1+Number(r),'labels','Testing does not edit the vector.','Count appends.'),
       Q(i,'Script behavior?',p||r?'Stops':'Continues',p||r?'Continues':'Stops','Drops the duplicate and continues','The assertion requires unique labels.','Negate the duplicate index as a logical value.'),uniqueRule(i));},
   ({x,j},u,k,intro)=>deck('stopifnot(!anyDuplicated(id))',18)+vector(x,u,intro?-1:j,209)+
     (!intro&&j>=0?wire([[400+171.25*(j-1.5),275],[400+171.25*(j-1.5),318],[400+171.25*(x.indexOf(x[j])-1.5),318],[400+171.25*(x.indexOf(x[j])-1.5),275]],u):'')+
     output(j<0?'Continue':'Repeated at '+(j+1),intro));
 const issue=i=>Q(i,'Which error helps repair the source record most directly?',
   'Report the row, field and violated rule','Print only the word error','Replace the record with a zero',
   'An actionable message locates the broken promise without silently altering the data.','What does an editor need to find the problem?');
 const problems=['Duplicate ID','Missing tick','No violation'];
 plan(54,'A useful error','Validate each row and return the earliest failure with a specific repair message.',issue,
   Q(1,'The file requires a recorded numeric tick. Does an observed zero violate that condition?',
     'No','Yes','Only at the second station','Zero is an observed number.','Distinguish absent and measured.'),
   [['Third ID','C','A','B'],['Second tick','0','NA']],tData('Repeat A on row three.','Introduce an earlier missing tick.',0,'Keep only the missing tick.'),
   (a,b)=>{const x=[['A',5],['B',b?null:0],['CAB'[a],8]],j=b?2:a?3:0;
     return [{x,j},[['Input',x.map(r=>r.map(na).join(' ')).join(', ')],['Failure scan','bad <- which(duplicated(id) | is.na(tick))'],['First issue',j?'Row '+j+(b?' tick must be present':' id must be unique'):'No violation'],['Report',j?'Stop before fitting':'Continue']]];},
   'Read the earliest failing row. Check both duplicate IDs and missing tick values.',
   'The IDs are complete strings. Ticks are numeric with NA allowed at import only. which returns the positions of TRUE entries. A nonempty bad vector should trigger stop with a message. No repair is applied automatically.',
   choose(0,'Rows are (A, 5), (B, NA), (A, 0). Which violation appears first?',problems,1,'Row two fails before the duplicate on row three.','Follow record order.'),
   (i,r)=>{const n=i+5,j=i%3,one=['(A, 5)','(X, NA)','(X, 0)'][j],two=r?'(B, 9)':'(Y, 3)',k=j===2?(r?0:2):j;
     return story(`There are ${n} unique valid rows including IDs A and B. X and Y are new. Append ${one} then ${two}. Columns are (id, tick). Run bad <- which(duplicated(id) | is.na(tick)). Report only the earliest violation.`,
       choose(i,'Issue to report?',problems,k,'The first appended row is checked before the second. A measured zero is valid.','Look for a repeated label or unavailable tick.'),
       N('First failing row, or zero if none?',j===2?r?n+2:0:n+1,'row or zero','Count valid rows before the offending append.','Check both appends in order.'),
       N('Total number of rows available for verification?',n+2,'rows','Both appended records are present before verification.','A failed validation does not drop a record.'),issue(i));},
   ({x,j},u,k,intro)=>tag(400,48,'First failed record',ivory)+table(['#','ID','Tick'],x.map((r,t)=>[t+1,...r]),intro?-1:j-1,{top:78,step:59})+
     track(342,u)+output(j?'Issue at row '+j:'Checks passed',intro));


 // 6 · Ordinary least squares for one predictor and an intercept.
 function fit(x,y){
   const mx=mean(x),my=mean(y),dx=x.map(v=>v-mx),sxx=sum(dx.map(v=>v*v));
   const slope=sum(dx.map((v,j)=>v*(y[j]-my)))/sxx;
   const at=z=>my+slope*(z-mx);
   return {slope,intercept:at(0),fitted:x.map(at),resid:y.map((v,j)=>v-at(x[j]))};
 }
 const modelRule=i=>Q(i,'In lm(temp ~ height, data = d), which variable is the response?',
   'temp','height','d',
   'The response appears on the left of the formula. The right side specifies the predictor and an intercept is included by default.','Look to the left of the tilde.');
 const slopes=[-2,-1,1];
 const triple=(m,c)=>[c,c+m,c+2*m];
 function fitPlot({x,y,fitted,a,b},u,k,intro){
   const X=v=>144+50*v,Y=v=>341-v*25;
   return tag(401,45,b?'Height ~ temperature':'Temperature ~ height',ivory)+axes(144,341,525,253)+
     tag(102,102,10)+tag(100,351,0)+tag(643,385,10)+tag(148,385,0)+
     (!intro?line([X(x[0]),Y(fitted[0])],[X(x[2]),Y(fitted[2])],ivory):'')+
     series(3,j=>symbol(X(x[j]),Y(y[j]),0))+pulse([X(x[1]),Y(y[1])],u,19)+tag(403,426,b?'Input   °C':'Input   km');
 }
 plan(61,'Which way is the slope?','Read a model formula and determine the units and direction of a fitted relationship.',modelRule,
   Q(0,'What does a slope of −2 °C per km describe in a fitted line?',
     'Two degrees lower per additional kilometer','Two kilometers lower per additional degree','The starting height',
     'The slope relates fitted response change to one predictor unit.','Read the response units first.'),
   [['Temperature pattern','8,6,4','8,7,6','8,9,10'],['Response','Temperature','Height']],tData('Try a gentler temperature change.','Exchange variable roles.',0,'Compare the steeper pattern.'),
   (a,b)=>{const h=[0,1,2],t=triple(slopes[a],8),x=b?t:h,y=b?h:t,f=fit(x,y);
     return [{x,y,...f},[['Height (km)',vec(h)],['Temperature (°C)',vec(t)],['Fit',b?'lm(height ~ temp, data = d)':'lm(temp ~ height, data = d)'],['Slope',f.slope+(b?' km/°C':' °C/km')],['Response units',b?'km':'°C']]];},
   'Compare two formula directions. The same complete measurements put different variables on the horizontal axis.',
   'These three points are exactly collinear, so interchanging the variables happens to give reciprocal slopes here. In noisy data the two fitted lines generally differ. These fitted associations alone establish no cause.',
   N('Temperatures at heights 0, 1, 2 km are 8, 6, 4 °C. Slope in lm(temp ~ height)?',-2,'°C/km','A two-degree fall accompanies each kilometer.','Use a signed change.'),
   (i,r)=>{const m=(i%2?-1:1)*(i+2),x=r?[1,3,5]:[0,1,2],y=x.map(v=>4+v*m);
     return story(`A synthetic calibration has x <- ${vec(x)} and y <- ${vec(y)}. Fit lm(y ~ x) to these exactly collinear points. Predict at x = ${r?2:1}.`,
       N('Fitted slope?',m,'y units per x unit','Divide a signed difference in y by its corresponding difference in x.','Check the spacing of the x values.'),
       N('Fitted y at the requested x?',4+(r?2:1)*m,'y units','Use the value on the fitted line. With equal spacing the midpoint prediction is the average of the surrounding responses.','Locate the target between the known x values.'),modelRule(i));},
   fitPlot);
 const residualRule=i=>Q(i,'How does a raw residual in this ordinary linear model relate to its observation?',
   'Observed response minus fitted response','Fitted response minus observed response','Absolute distance from the predictor mean',
   'The signed error uses the measured y first. A point above its fitted line has positive residual.','Which difference is positive above the line?');
 const diagX=[0,1,2,3,4],diagnostics=[7,5,4,5,7];
 function diagPlot({fitted,y,resid,a,b},u,k,intro){
   const X=i=>143+129*i,Y=v=>b?215-48*v:340-27*v;
   return tag(400,44,b?'Raw residual vs day':'Values and fitted line',ivory)+
     axes(103,350,608,281)+line([103,Y(0)],[711,Y(0)],ivory,3)+tag(65,Y(0)+10,0)+
     (!b?line([X(0),Y(fitted[0])],[X(4),Y(fitted[4])],amber,4):'')+
     series(5,j=>{const v=b?resid[j]:y[j],q=[X(j),Y(v)];
       return line(q,[X(j),Y(b?0:fitted[j])],edge,4,'6 6')+symbol(...q,0)+(j===a?pulse(q,u,20):'')+codeLine(X(j),397,j);
     });
 }
 plan(62,'A curve in the gaps','Follow raw residuals from observed points to a diagnostic plot and inspect a curved pattern.',residualRule,
   Q(1,'The fitted value is 6 and the observation is 4. Which residual is correct?',
     '−2','2','10','The observation is two units below its prediction.','Retain the sign.'),
   [['Day',0,1,2,3,4],['View','Fit','Residuals']],[[2,0,'Inspect the center of the line.'],[2,1,'Find its raw residual.'],[4,1,'Compare the right endpoint.']],
   (a,b)=>{const y=diagnostics,f=fit(diagX,y);return [{...f,y},[['Days','0, 1, 2, 3, 4'],['Temperature (°C)',vec(y)],['Model','m <- lm(temp ~ day, data = d)'],['Selected value (°C)',y[a]],['Fitted (°C)',two(f.fitted[a])],['residuals(m) at day '+a,two(f.resid[a])+' °C']]];},
   'Compare the outer and middle measurements. Follow the selected day into the raw residual plot.',
   'These points are symmetric. The fitted line is horizontal. Positive residuals at both ends with negative ones near the center suggest a possible nonlinear pattern. The plot uses day as the horizontal coordinate and raw residuals, distinct from standardized diagnostic values. Five observations are limited evidence.',
   N('Observation 8 and fitted value 6. Raw residual?',2,'units','Eight minus six is positive two.','Observed minus fitted.'),
   (i,r)=>{const n=5+i,err=i%2?-n:n,y=[n+2+err,n+2-2*err,n+2+err],h=r?1:0;
     return story(`For days 0, 1, 2, responses are ${vec(y)}. An ordinary least-squares line with intercept is fitted. ${r?'The symmetric endpoints imply a horizontal line through the mean.':'All fitted values are '+(n+2)+'.'} Inspect day ${h}.`,
       N('Raw residual at the selected day?',h?-2*err:err,'units','Subtract the common fitted mean from the selected response.','Count days from zero.'),
       Q(i,'Does the selected observation lie above or below the fitted line?',err*(h?-1:1)>0?'Above':'Below',err*(h?-1:1)>0?'Below':'Above','Exactly on the line',
         'A positive residual means above. A negative one means below.','Compare values at the same day.'),residualRule(i));},
   diagPlot,true);
 const renderRule=i=>Q(i,'What should a reproducible R report preserve alongside its final graphic?',
   'Input versions, analysis code and software versions','Only an image of the plot','Only the fitted object in the current session',
   'The sources and environment allow an independent rebuild. A rendered graphic alone cannot explain all transformations.','What would a colleague need on another machine?');
 plan(63,'Yesterday’s bulletin','Find a stale summary and rerun an ordered report from its inputs.',renderRule,
   Q(1,'Source values changed after a frozen report was created. Is the displayed answer guaranteed current?',
     'No','Yes','Only if a plot is visible','An unchanged rendered result may still reflect old inputs.','Separate the saved file from the steps that made it.'),
   [['Latest observation',5,7,9],['Report','Frozen snapshot','Recompute']],tData('Change the input only.','Recompute the whole report.',2,'Use another revision.'),
   (a,b)=>{const value=5+2*a,shown=b?mean([3,value]):4;
     return [{value,shown},[['Saved source','3 and 5 °C'],['Current source','3 and '+value+' °C'],['Calculation','mean(temp)'],['Displayed summary (°C)',shown],['Equal to current mean?',yesNo(shown===mean([3,value]))]]];},
   'Inspect the saved snapshot after changing a source value. Switch to recomputation with unchanged inputs.',
   'This is a dependency model of a rendered R document. A reused snapshot returns its last result. The fresh version reloads inputs and executes the code. Coincidentally equal numbers alone cannot prove that a document was rebuilt.',
   N('After changing observations to 4 and 8, what does a fresh mean report?',6,'°C','The updated sum is twelve for two readings.','Use current inputs.'),
   (i,r)=>{const n=4+i*4,x=r?[n,n+3,n+6]:[n,n+2],y=x.slice();y[0]+=i%2?0:6;
     return story(`A report displays mean(tick) from the previous file ${vec(x)}. The current file is ${vec(y)}. The old snapshot was reused with no execution. Compare a full rerun.`,
       N('Result in the old snapshot?',mean(x),'ticks','Use the earlier file for the snapshot.','Identify the source version.'),
       N('Result after recomputation?',mean(y),'ticks','Use only current file values.','Reload the source before averaging.'),
       assign(i,'Do these numerical results agree?',mean(x)===mean(y),'The results can agree even if the build history differs.','Compare the two means.'),renderRule(i));},
   ({value,shown,b},u,k,intro)=>tag(400,55,b?'Recompute from input':'Reuse stored result',ivory)+
     slot(137,213,'Now','3, '+value,aqua,188)+slot(400,213,'Script','mean',mint,180)+slot(663,213,'Output',show(shown,intro),amber,192)+
     (b?bus([238,213],[300,213],u)+bus([500,213],[556,213],u):wire([[395,338],[663,338],[663,284]],u))+
     tag(269,354,'Saved mean',ivory));
 const rebuildRule=i=>Q(i,'A colleague lacks the original session. Which report can they rebuild from the supplied files?',
   'A script reading declared data and fitting its own model','A script requiring a fit object left in memory','A plot copied from an earlier document',
   'A clean rebuild must define every input and transformation it needs, with compatible software available.','Start with no preexisting objects.');
 const pipelines=['Read then fit','Use saved fit','Skip input'];
 plan(64,'A clean reconstruction','Rebuild a model report from original observations, diagnose a hidden dependency and verify a prediction.',rebuildRule,
   Q(1,'When a script starts by calling predict(fit) with no fit object available, what happens?',
     'An object lookup fails','The data are read automatically','R infers the original fit from the filename',
     'The referenced fit must exist before prediction.','Trace the order of object creation.'),
   [['Workflow',...pipelines],['Session','Previous fit in memory','Clean']],tData('Reuse the earlier model.','Start with no fit object.',0,'Load current data and fit before predicting.'),
   (a,b)=>{const y=[4,6,8],ok=!a||!b&&a===1,p=!ok?'Unavailable':a===1?8:10;
     return [{ok,p},[['Current data','day 0, 1, 2 and ticks '+vec(y)],['Previous model','tick = 5 + day'],['Steps',!a?'d <- read.csv("ticks.csv") then fit <- lm(tick ~ day, data = d)':a===1?'Use fit from memory':'fit <- lm(tick ~ day, data = d) without creating d'],['Final call','predict(fit, newdata = data.frame(day = 3))'],['Outcome',ok?p+' ticks':'Object '+(a===1?'fit':'d')+' absent']]];},
   'Rebuild the day-three estimate. Change the initial session while holding the current file constant.',
   'This model simulates ordinary base and stats calls using fixed data. The old session contains only an earlier fit, with no d. The current file is available in either session. No files are opened. Extrapolation verifies a computation in this synthetic example and carries no forecast guarantee.',
   N('A freshly fitted line is tick = 3 + 2 × day. What is its predicted tick at day 3?',9,'ticks','Add three steps of two ticks to the intercept.','Use the newly fitted equation.'),
   (i,r)=>{const n=7+i*4,m=1+i%2,y=triple(m,n),j=i%3,x=r?4:3;
     return story(`A clean session provides only a CSV file with columns day = c(0,1,2) and tick = ${vec(y)}. The proposed script ${j===0?'reads it into d, fits lm(tick ~ day, data = d) into fit, then predicts.':j===1?'reads d but tries predict(fit) without fitting.':'fits lm(tick ~ day, data = d) without creating d.'} Diagnose the first missing dependency. Then rebuild correctly from the file and predict for day ${x}. ${r?'Also inspect the raw residual at day one.':'Verify the fitted trend.'}`,
       choose(i,'First missing object?', ['None','fit','d'],j,'A model needs its input frame. Prediction then needs a fit.','Trace the proposed script before repairing it.'),
       N('Rebuilt slope?',m,'ticks per day','Each day contributes an equal change.','Compare consecutive values.'),
       N('Rebuilt prediction?',n+m*x,'ticks','Use the original intercept and fitted daily change.','Start from day zero.'),
       ...(r?[N('Raw residual at day one?',0,'ticks','All three observations lie exactly on the fitted line.','Compare day one to the line.')]:[]),rebuildRule(i),renderRule(i));},
   ({a,b,ok,p},u,k,intro)=>tag(400,57,b?'Clean session':'Earlier fit available',ivory)+
     [0,1,2].map(j=>slot(142+258*j,199,['Data','Model','Report'][j],show([!a?'read':'—',a===1?'reuse':'fit',ok?p:'—'][j],intro),j===a?amber:aqua,194)).join('')+
     bus([244,199],[296,199],u)+bus([502,199],[555,199],u)+track(310,u)+tag(400,396,pipelines[a],ivory));

})(typeof window==='undefined'?globalThis:window);
