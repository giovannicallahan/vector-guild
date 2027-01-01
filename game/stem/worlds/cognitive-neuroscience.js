/* Cognitive Neuroscience · U08-P03. Authored fictional behavioral examples. No compiler, code evaluation or external input. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A symbol flashes above the console.|Two tasks use the same symbol.|Switch from judging shape to brightness.|What does subtracting these scores tell us?',
  12:'A pilot sorts a stream of signals.|One round looks much faster.|Check the missed signals as well.|Did both measures improve together?',
  13:'A bright target needs a response.|The comparison screen looks almost empty.|Bring back the same lights and buttons.|Which differences still need explaining?',
  14:'A memory task changes several things.|A new picture and button appear together.|Add a comparison that matches both.|Which contrast best addresses the question?',
  21:'A light appears at a known moment.|An electrical trace follows the event.|Slide the clock to that instant.|How long until the peak?',
  22:'The same flash has another trace.|This signal reflects blood oxygen changes.|Watch it rise over several seconds.|Which part of the delay matters?',
  23:'Two bright sites lie close together.|The map stores one value per cell.|Widen the cells and compare the readings.|What spatial detail can disappear?',
  24:'Two events happen close together.|Electrical peaks rise along one timeline.|The slower response spreads across both.|Which trace best separates their timing?',
  31:'Hold the center of the map steady.|A beacon moves across the scene.|Its position has a cortical counterpart.|Which relationships survive in this map?',
  32:'One question asks where to reach.|Another asks which object appeared.|Two visual routes share an origin.|How do their response patterns differ?',
  33:'An unfamiliar vessel turns in the light.|Details shift across the image.|Look for its distinctive arrangement of parts.|Which changes preserve the same object?',
  34:'Two imaginary circuits face two tasks.|One task tests identity across views.|The other tests a spatial judgment.|Do their strengths change places?',
  41:'An arrow points toward a possible target.|Sometimes the target appears elsewhere.|Compare both with a neutral cue.|Where does the timing difference arise?',
  42:'Only the center arrow matters.|Neighbors can point the other way.|Compare response times across both patterns.|What else should you check?',
  43:'Two shapes compete for attention.|Each produces a different response alone.|Now direct attention toward one shape.|Which response does the pair resemble?',
  44:'A cue seems to speed detection.|It also predicts the response hand.|Break the link between location and button.|Does the advantage remain?',
  51:'A crew studies a set of pictures.|Some will be remembered much later.|Sort the earlier signals by later success.|What can that comparison establish?',
  52:'Old and new pictures appear together.|A familiar object earns a response.|A new object can fool us too.|How often does each get called old?',
  53:'Two regions change across remembered scenes.|Some events involve both regions.|Compare the overlap across several scenes.|Does overlap reveal which region led?',
  54:'A memory headline compares old with new.|Novelty also differs between those groups.|Separate remembered and missed old pictures.|Which comparison better controls prior exposure?',
  61:'A map lights up during recall.|Other tasks can produce that pattern.|Collect every occasion with that response.|How often did recall actually occur?',
  62:'Many regions enter the same search.|One result seems to stand out.|A stricter rule covers the whole family.|Does that result still qualify?',
  63:'Two methods examine the same contrast.|One tracks rapid changes over time.|The other offers a regional comparison.|What can their agreement support?',
  64:'A headline claims to read thoughts.|Trace the measurements behind that claim.|Check other tasks and repeated comparisons.|Which revised headline respects the evidence?'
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
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','cog'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#cog'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U08-P03-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Cognitive Neuroscience',lines:lines[n].split('|'),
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


 const select=(i,ask,key,keys,why,clue)=>Q(i,ask,key,...keys.filter(k=>k!==key),why,clue);
 const plate=(x,y,w,h,c=edge)=>panel(x,y,w,h,c,'#081d32',18)+panel(x+6,y+7,w-12,h-14,'#24425b','none',12);
 const guide=(x,y,t,c=white)=>label(x,y,t,c,29);


 const series=(n,f)=>seq(n).map(f).join('');
 const ivory='#ffe5b9';
 const pulse=(p,t,r=22,c=amber)=>circle(p,r+10*t,c,'none',3);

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
 const tag=(x,y,t,c=white)=>guide(x,y,t,c);
 const led=(p,u,c=amber)=>mark(p,c)+pulse(p,u,20,c);
 const tData=(a,b,x,c)=>[[1,0,a],[1,1,b],[x,1,c]];

 const path=(d,c=edge,fill='none',width=4)=>`<path d="${d}" stroke="${c}" fill="${fill}" stroke-width="${width}"/>`;
 const at=(x,y,k,shape,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})">${shape}</g>`;
 const cap=t=>tag(400,47,t,ivory);
 const foot=(t,intro)=>tag(400,417,intro?'Compare the records':t,amber);
 const ms=(ask,n,why,hint)=>N(ask,n,'ms',why,hint);
 const timing=(n,ask='Elapsed time?',reason='Subtract event time from the later timestamp.')=>ms(ask,n,reason,'Align the times to the same clock.');
 const diff=(n,ask,unit='signal units')=>N(ask,n,unit,'Subtract the comparison reading from the first named reading.','Keep the requested order. A negative result is possible.');
 const count=(n,ask)=>N(ask,n,'events','Account for the full set of events and their categories.','Count each qualifying event once.');
 const percent=(n,ask,why='Use only events in the requested group as the denominator.')=>N(ask,n,'%',why,'Divide the qualifying count by the appropriate total and multiply by one hundred.');
 const change=['Higher','Lower','Equal'];
 const compare=(i,ask,x,y)=>choose(i,ask,change,x>y?0:x<y?1:2,'Compare the named values on one scale. Higher means numerically greater, including for times.','Check the first quantity against the second.');
 const dm=i=>i%2?1:-1;
 const scale=i=>i+2;
 const sim='These are fictional group summaries. Differences are descriptive. No individual is tested. ';
 const hold='Use identical events and the same response mapping to avoid extra changes.';
 const blue='#164568',wine='#542c53',slate='#12304c';
 const center=(x,y,d,u,c)=>line([x-d,y],[x+d,y],c,4)+line([x,y-d],[x,y+d],c,4)+pulse([x,y],u,d+3,c);
 const sign=(x,y,j,u,c=aqua,h=1)=>at(x,y,h,
   (j===0?region([[0,-58],[-58,43],[58,43]],c,glass,6):j===1?circle([0,0],51,c,glass,6):panel(-46,-46,92,92,c,glass,8))+
   series(3,k=>circle([(k-1)*17,12],4,c,c,2))+pulse([0,0],u,69,c));
 const beam=(x,y,w,pct,c=aqua)=>panel(x,y,w,25,edge,navy,9)+panel(x,y,Math.max(3,w*pct/100),25,c,c===aqua?'@pane':'@brass',7);
 const chart=(x,y,w,head,p,t,c,u)=>tag(x+w/2,y,head,c)+beam(x,y+24,w,p*u,c)+tag(x+w/2,y+99,t);
 const keyPad=(x,y,name,c)=>panel(x-52,y-31,104,63,c,slate)+tag(x,y+10,name,c);
 const display=(x,y,w,h)=>plate(x-w/2,y-h/2,w,h);
 const twin=(a,b,u,labels=['A','B'],unit='')=>chart(113,112,574,labels[0],100*a/Math.max(1,a,b),a+unit,aqua,u)+chart(113,267,574,labels[1],100*b/Math.max(1,a,b),b+unit,amber,u);
 const points=(n,j,u,origin,cols=5)=>series(n,i=>{
   const p=add(origin,[37*(i%cols),37*Math.floor(i/cols)]);
   return i<j?circle(p,12,aqua,'@pane',4):mark(p,rose);
 });
 const clock=(q,t,max=1000)=>{
   const a=t*2*Math.PI*q/max;
   return circle([0,0],85,edge,slate)+series(12,i=>{const x=i*Math.PI/6;return line(mul([Math.sin(x),-Math.cos(x)],68),mul([Math.sin(x),-Math.cos(x)],79),ivory,4);})+
      arrow([0,0],[63*Math.sin(a),-63*Math.cos(a)],amber,6)+circle([0,0],7,white,navy);
 };


 const contrastRule=i=>Q(i,'What can a task contrast alone support?',
   'A difference between the conditions','Proof of one unique thought','Proof that one region caused the behavior',
   'Other operations can change with the task. A difference is evidence about the conditions under comparison.','Check which measurements were actually compared.');
 const contrasts=['Shape','Brightness'];
 plan(11,'Two questions, one signal','Compute an ordered task contrast and state what it measures.',contrastRule,
   Q(0,'Shape gives 8 signal units and brightness gives 5. What happens if you reverse the subtraction?',
    'The sign reverses','The difference doubles','The response must disappear','Eight minus five and five minus eight have opposite signs.','Keep both inputs fixed.'),
   [['Symbol','Triangle','Circle','Square'],['First term',...contrasts]],tData('Try a circle.','Reverse the subtraction.',2,'Try the third symbol.'),
   (a,b)=>{const x=[8,6,5][a],y=[5,6,9][a],d=b?y-x:x-y;
     return [{x,y,d},[['Shape',x],['Brightness',y],['Order',contrasts[b]+' minus '+contrasts[1-b]],['Contrast',d+' units']]];},
   'Read each task score for one symbol. Reverse the comparison before changing the picture.',
   sim+'Both conditions show the same symbol. The requested judgment changes. A difference can reflect several processes, including difficulty and response strategy.',
   diff(-3,'With shape 5 and brightness 8, what is shape minus brightness?'),
   (i,r)=>{const d=scale(i),x=3*d,y=x+dm(i)*d;
     return story(`For the same pictures, shape averages ${x} signal units and brightness averages ${y}. ${r?'Subtract 1 baseline unit from shape and 3 from brightness first. Then use brightness minus shape.':'Use shape minus brightness.'}`,diff(r?y-x-2:x-y,'Ordered task contrast?'),contrastRule(i));},
   ({x,y,d,a,b},u,k,intro)=>cap(contrasts[b]+' minus '+contrasts[1-b])+display(175,222,249,274)+sign(175,222,a,u)+
     chart(403,119,308,'Shape',x*10,x,aqua,u)+chart(403,263,308,'Brightness',y*10,y,amber,u)+foot('Difference   '+d,intro));
 const trade=i=>Q(i,'Why inspect both response time and accuracy?',
   'Faster answers can come with more errors','Speed guarantees accuracy','Only slow answers can be correct',
   'A quicker choice may sacrifice accuracy. The two measures describe different outcomes.','Compare mistakes as well as time.');
 const outcomes=['Faster with fewer errors','Faster with more errors','Slower with fewer errors'];
 const speedEvidence=(i,x,y)=>choose(i,'What changed on the second run?',outcomes,x>0?2:y<0?0:1,
   'Less time is faster. Fewer errors improve accuracy on equally sized sets.','Check the two differences independently.');
 plan(12,'The speed record','Read a timing improvement alongside changes in error rate.',trade,
   Q(1,'A pilot responds faster with twice the errors on equal trials. Did both measures improve?',
    'No, errors rose','Yes, speed is enough','Yes, error rate fell','A faster response can cost accuracy.','Compare equal trial counts.'),
   [['Round','Steady','Quick','Careful'],['Measure','Both','Errors']],tData('Compare the quick run.','Inspect only its errors.',2,'Review the careful run.'),
   (a,b)=>{const t=[520,390,630][a],h=[18,15,19][a];
      return [{t,h},[['Trials',20],['Mean correct response',t+' ms'],['Correct',h],['Errors',20-h],['Accuracy',5*h+'%'],['Display',b?'Error emphasis':'Time and score']]];},
   'Boxes represent the same number of attempts. Count diamonds as errors. Turn on error emphasis to compare error counts directly.',
   sim+'Times average correct responses only. Accuracy is the proportion correct over all attempts. Round labels describe examples. A fast response does not always cost accuracy.',
   percent(85,'What percent is correct if 3 of 20 answers are wrong?'),
   (i,r)=>{const n=10*scale(i),x=350+2*i,t=i%3===2?x+40:x-30,e=scale(i),h=i%3===1?2*e:e-1;
     return story(`Each run includes ${n} responses. Mean correct times are ${x} then ${t} ms. ${r?'Correct counts are '+(n-e)+' then '+(n-h)+'.':'Error counts are '+e+' then '+h+'.'}`,speedEvidence(i,t-x,h-e),count(h,'Second-run errors?'),diff(t-x,'Time change, second minus first?','ms'));},
   ({t,h,b},u,k,intro)=>cap(b?'Errors   ·   diamond marks':'Timing and accuracy')+
     (b?at(214,217,1.46,mark([0,0],rose)+pulse([0,0],u,33,rose)):at(214,217,1,clock(t,u)))+
     points(20,h,u,[464,158])+tag(215,349,b?20-h+(h===19?' error':' errors'):t+' ms',amber)+tag(540,349,'20 trials',aqua)+foot(h*5+'% correct',intro));
 const controlRule=i=>Q(i,'How can a task comparison hold sensory and motor demands closer?',
   'Use matching displays and button demands','Remove every stimulus and button','Change task, images and keys at once',hold,'Which option changes fewer other demands?');
 const nuisance=['Picture only','Button only','Both'];
 const extraKey=(i,j)=>choose(i,'Which additional differences remain besides the judgment?',nuisance,j,
   'Compare the picture and required button separately. A mismatch in either can contribute to the contrast.','Ignore the target judgment and inspect the two other columns.');
 const pairRows=(a,b)=>{
   const p=a===0,button=!b;
   return [{p,button},[['Study','Triangle, left key'],['Comparison picture',p?'Circle':'Triangle'],['Comparison key',button?'Right':'Left'],['Extra differences',Number(p)+Number(button)]]];
 };
 const pairArt=({p,button},u)=>[0,1].map(j=>{const x=209+382*j;
   return display(x,221,302,272)+sign(x,175,j&&p?1:0,u,aqua,.83)+keyPad(x,300,j&&button?'R':'L',amber);}).join('');
 plan(13,'Match the controls','Identify stimulus and button mismatches that complicate a comparison.',controlRule,
   Q(0,'The image stays fixed, but the required button changes. What could influence the result?',
    'The motor response','A change in color','An increase in picture size','The button demand changes with the task.','Find what varied.'),
   [['Comparison picture','Circle','Triangle'],['Comparison key','Right','Left']],tData('Match the picture.','Match the button too.',0,'Change only the picture.'),pairRows,
   'The left panel is the study. In the comparison panel, try to match both the shape and the key label.',
   sim+'Study and comparison have different judgments by design. Each mismatched picture or key adds a possible alternative explanation. Matching these does not guarantee equal difficulty.',
   N('The same picture needs the opposite key. How many of the two nuisance features differ?',1,'features','Only the key differs.','Check picture and button separately.'),
   (i,r)=>{const j=i%3,n=i+4,p=j!==1,k=j!==0;
     return story(`On each of ${n} pairs the study shows a star with a left key. The comparison shows a ${p?'ring':'star'} with a ${k?'right':'left'} key. ${r?'Exclude the last pair before scoring.':'Use all pairs.'} Count picture and key mismatches separately.`,extraKey(i,j),N('Total feature mismatches over retained pairs?',(n-Number(r))*(Number(p)+Number(k)),'mismatches','Count each differing feature on every retained pair.','Multiply retained pairs by mismatches per pair.'));},
   (m,u,k,intro)=>cap('Study      ·      comparison')+pairArt(m,u)+foot((+m.p+Number(m.button))+(m.p!==m.button?' extra difference':' extra differences'),intro));
 const controlsRule=i=>Q(i,'Why prefer a matched active control over rest for isolating a memory demand?',
    'It can hold picture and button demands closer','Rest perfectly matches a decision','Only a rest comparison includes a button',
    'An active control can preserve seeing and responding while changing the memory requirement.','Which comparison retains other parts of the activity?');
 const matchNames=['Same image and key','Blank screen, no key','New image, opposite key'];
 const matched=i=>choose(i,'Which nonmemory comparison best matches the other demands?',matchNames,0,hold,'Match both visible features and the response.');
 plan(14,'The missing comparison','Choose a matched comparison and interpret a memory contrast cautiously.',controlsRule,
   Q(0,'Memory is compared only against rest. Which change also affects the contrast?',
     'Seeing the pictures','Only memory changes','Rest requires matching keys','The task includes visual and response demands absent at rest.','List what happens during rest.'),
   [['Comparison','Blank rest','New image','Matched task'],['Study key','Left','Right']],tData('Show an alternative picture.','Switch study key.',2,'Match both features.'),
   (a,b)=>{const score=[1,9,6][a]+b;
     return [{score},[['Study','Triangle, '+(b?'right':'left')+' key'],['Study signal',10+b],['Comparison',matchNames[[1,2,0][a]]],['Comparison signal',score],['Difference',10+b-score]]];},
   'Compare each alternative with a memory judgment. Keep the button and picture the same when possible.',
   sim+'The matched task judges the current picture without a memory requirement. A smaller contrast after matching still need not measure memory alone. Strategy and difficulty can differ.',
   diff(3,'Memory scores 10 and a matched judgment scores 7. Memory minus matched?'),
   (i,r)=>{const x=i+5;
      return story(`Memory uses a star and a left key. Mean scores are memory ${x*3}, same-image same-key shape judgment ${x*2}, rest ${x}, in signal units. ${r?'The matched shape mean needs a correction of plus 2.':'Use the recorded means.'}`,matched(i),diff(x-(r?2:0),'Memory minus the best matched shape judgment?'),contrastRule(i));},
   ({a,b,score},u,k,intro)=>cap('Memory     ·     alternative')+display(211,221,291,277)+display(587,221,291,277)+sign(211,169,0,u,aqua,.84)+
    keyPad(211,300,b?'R':'L',amber)+(a?sign(587,169,a===1?1:0,u,aqua,.84)+keyPad(587,300,Boolean(b)!==(a===1)?'R':'L',amber):center(587,222,21,u,white))+foot('Difference   '+(10+b-score),intro));

 // Signals share a known trigger. Vertical offsets and response kernels are illustrative.
 const spike=x=>(1-(x/35)**2)*Math.exp(-.5*(x/35)**2);
 const slow=x=>x>0?Math.pow(x,5)*Math.exp(5*(1-x)):0;
 const wave=(f,x0,y,w,h,c,u,n=180)=>{
   const pts=seq(n+1).map(i=>[x0+w*i/n,y-h*f(i/n)]);
   return path('M'+pts.map(p).join('L'),c,'none',5)+point(pts[Math.floor(n*u)],ivory);
 };
 const plotSignal=(t,delay,max,unit,u,k,intro,fast)=>{
   const x=p=>101+598*p/max;
   return cap(fast?'Electrical peak   ·   ms':'Blood oxygen response   ·   s')+display(400,219,721,268)+
    line([101,255],[699,255],edge,3)+line([x(t),105],[x(t),302],rose,4,'5 8')+
    wave(z=>fast?(z*max<t?0:spike((z*max-t-delay)*1.17)):slow((z*max-t)/delay),101,255,598,111,aqua,u)+
    series(5,j=>tag(x(j*max/4),334,j*max/4))+
    (!intro?led([x(t+delay),144],u)+line([x(t),114],[x(t+delay),114],amber,4):'')+foot('Event '+t+unit+'   ·   peak '+(t+delay)+unit,intro);
 };
 const electrical=i=>Q(i,'Which comparison isolates electrical peak latency relative to a task?',
   'Peak time minus event time','Peak voltage minus reaction time','Peak time plus event time',
   'Latency is elapsed time from the event used as zero.','Use timestamps in the same units.');
 const fastNote='EEG reflects scalp electrical potentials with fine time resolution. This idealized event-related trace represents an average aligned to a known event. Its peak is a timing marker. It does not pinpoint an exact source or thought.';
 const slowNote='The BOLD signal in functional imaging is an indirect blood oxygen measure. This smooth teaching response rises and falls over seconds. Peak delay is a model input, with no universal delay assumed. Signal height is schematic.';
 const methodRule=i=>Q(i,'Which measurement is usually more useful for separating events tens of milliseconds apart?',
   'Time-locked electrical records','The delayed blood oxygen peak alone','One image averaged over a minute',
   'Electrical measures can capture rapid changes. Blood oxygen responses typically spread over several seconds.','Compare the time scales.');
 plan(21,'A clock at the flash','Align a simulated EEG response to its event and measure peak latency.',electrical,
   Q(0,'A flash and its electrical peak both move 100 ms later. What happens to their separation?',
     'It stays the same','It grows by 100 ms','It falls by 100 ms','The same offset cancels in subtraction.','Subtract the flash time from the peak time.'),
   [['Event time in ms',100,200,300],['Peak delay in ms',100,200]],tData('Shift the flash.','Change the delay.',2,'Move the flash again.'),
   (a,b)=>{const t=100+100*a,d=100*(1+b);
     return [{t,d},[['Flash',t+' ms'],['Electrical peak',t+d+' ms'],['Aligned latency',d+' ms']]];},
   'Find the dashed trigger. Compare its position with the diamond on the positive peak. Shift one setting at a time.',fastNote,
   timing(140,'A flash occurs at 350 ms and the peak at 490 ms. Latency?'),
   (i,r)=>{const x=70+(i%23)*5,d=95+i;
     return story(`A fictional EEG event is logged at ${x} ms. The positive peak appears at ${x+d} ms. ${r?'Only the event timestamp needs correction. Move it 12 ms later.':'Both times share a clock.'}`,timing(d-(r?12:0),'Peak latency after any correction?'),methodRule(i));},
   ({t,d},u,k,intro)=>plotSignal(t,d,800,' ms',u,k,intro,true));
 const indirect=i=>Q(i,'What does a BOLD peak directly describe?',
   'A peak in a blood oxygen dependent signal','An exact timestamp of one neuron firing','One identifiable thought',
   'BOLD depends on vascular and oxygenation changes. A peak time includes those dynamics.','Check what the scanner measures.');
 plan(22,'A slower echo','Distinguish the peak time of a blood oxygen signal from event timing.',indirect,
   Q(0,'A BOLD trace peaks several seconds after a flash. Does this establish the exact onset of neural activity?',
     'No, vascular dynamics shape the delay','Yes, the peak is neural onset','Yes, it must equal response time','The delay is part of the measurement response.','The signal is indirect.'),
   [['Flash time in seconds',1,2,3],['Response delay in seconds',4,6]],tData('Move the event to two seconds.','Slow the response.',2,'Move the trigger later.'),
   (a,b)=>{const t=a+1,d=b?6:4;
     return [{t,d},[['Event',t+' s'],['Response peak',t+d+' s'],['Peak delay',d+' s']]];},
   'Read the seconds along the axis. Compare two model delays for one flash. Notice the broad rise and fall.',slowNote,
   diff(5,'A flash is marked at 2 s. The BOLD peak is at 7 s. Peak minus flash?','s'),
   (i,r)=>{const x=2+3*i,d=i%3+4;
     return story(`A fictional clock marks a flash at ${x} seconds. This model adds a peak delay of ${d} seconds. ${r?'The clock reads 2 seconds ahead of real time. Report the corrected peak.':'Use the clock as recorded.'}`,N('Peak timestamp?',x+d-(r?2:0),'s','Adjust the event time for any stated clock offset. Then add the delay.','Check whether the clock runs ahead.'),indirect(i));},
   ({t,d},u,k,intro)=>plotSignal(t,d,12,' s',u,k,intro,false));
 const pooling=i=>Q(i,'What can be lost when a region stores only one average?',
   'The arrangement of values inside it','The fact that an average was recorded','The units of measurement',
   'Different spatial patterns can have the same mean.','Imagine swapping two sites within the same cell.');
 const poolSample=(a,b)=>{
   const n=[1,2,4][a],x=b?[0,8,0,8,0,0,0,0]:[0,8,8,0,0,0,0,0];
   const y=seq(8/n).map(j=>x.slice(j*n,j*n+n).reduce((s,v)=>s+v)/n);
   return [{n,x,y},[['Original',x.join(' ')],['Cell width',n],['Cell means',y.join(' ')],['Nonzero cells',y.filter(v=>v>0).length]]];
 };
 const cells=(arr,y,u,show)=>arr.map((a,j)=>{
   const w=608/arr.length,x=96+w*j;
   return panel(x+3,y,w-6,81,white,a?blue:navy,6)+panel(x+6,y+75-8*a*u,w-12,Math.max(1,8*a*u),a?amber:edge,'@brass',3)+(show?tag(x+w/2,y+51,a):'');
 }).join('');
 plan(23,'When two lights merge','Test how spatial pooling can hide local variation.',pooling,
   Q(0,'If two hot spots occupy one averaged cell, how many separate positions does that one value specify?',
   'It gives only the cell mean','It identifies both exact positions','It provides a direction of travel','Individual positions are discarded when only the cell mean remains.','Imagine exchanging positions.'),
   [['Samples per cell',1,2,4],['Pattern','Adjacent','Separated']],tData('Pair adjacent samples.','Move one source.',2,'Aggregate four samples.'),
   poolSample,'The top strip shows eight samples. Each lower cell stores the mean of the samples above it. Change width without changing the source.',
   'The one-dimensional map simplifies spatial averaging. Cell width and alignment both matter. Real imaging also includes other limits on spatial detail.',
   N('Average the four samples 8, 0, 0 and 0.',2,'signal units','The signal is shared across four slots.','Divide the sum by four.'),
   (i,r)=>{const h=4*scale(i);
     return story(`Four adjacent signal samples read ${h}, 0, ${h/2}, 0. ${r?'Store a single average of all four positions.':'Store the average of the first two positions.'}`,N('Stored value?',r?3*h/8:h/2,'signal units','Sum only the sites pooled into this cell. Divide by their count.','Identify the included positions.'),pooling(i));},
   ({x,y,n},u,k,intro)=>cap('Sites   →   pooled cells')+cells(x,109,u,true)+cells(y,266,u,!intro)+series(8/n,j=>arrow([96+(j+.5)*76*n,203],[96+(j+.5)*76*n,249],ivory,4))+foot(n+' per cell',intro));
 const scaleQ=i=>Q(i,'Why can two flashes yield one broad blood oxygen rise?',
   'The delayed responses overlap in time','The flashes always happened simultaneously','The electrical peaks are impossible',
   'Slow responses may add even when two events are distinct.','Compare the delay with the event separation.');
 const pairedTrace=(gap,delay,u)=>cap('Same events   ·   different scales')+tag(102,148,'ms',aqua)+tag(102,310,'s',amber)+
    [0,1].map(j=>{const y=161+159*j,w=j?12000:800,events=[100,100+gap];
      return line([171,y],[702,y],edge,4)+events.map(t=>line([171+530*t/w,y-71],[171+530*t/w,y+29],rose,3,'5 7')).join('')+
        wave(x=>events.reduce((s,v)=>s+(j?slow((w*x-v)/(delay*1000))/2:(w*x<v?0:spike(w*x-v-110))),0),171,y,530,73,j?amber:aqua,u)+
        tag(171,y+56,0)+tag(701,y+56,w/(j?1000:1));
    }).join('');
 plan(24,'Two flashes, two clocks','Identify an appropriate method for a fast timing question and compare delays.',methodRule,
   Q(1,'Are two visible electrical peaks ruled out by one broad BOLD response?',
    'No, slow overlapping responses may merge','Yes, the traces must match point for point','Yes, each electrical peak needs its own BOLD maximum','A broad response can combine neighboring events.','Check the axis units.'),
   [['Flash gap in ms',100,200,300],['Blood oxygen delay in seconds',4,6]],tData('Spread the flashes.','Slow the lower response.',2,'Increase the gap.'),
   (a,b)=>{const g=(a+1)*100,d=b?6:4;
     return [{g,d},[['Flash times','100 and '+(100+g)+' ms'],['Electrical markers','210 and '+(210+g)+' ms'],['Gap',g+' ms'],['Single-event BOLD delay',d+' s']]];},
   'Match dashed event lines between the two axes. The upper axis covers 800 milliseconds. The lower one covers twelve seconds.',
   fastNote+' '+slowNote+' The lower curve averages two delayed model responses. Single-event electrical markers refer to the component centers. Nearby peaks in the sum can shift slightly.',
   timing(200,'Flashes occur at 100 and 300 ms. Their gap?'),
   (i,r)=>{const t=2+i,g=60+i%90;
     return story(`Flash one occurs at ${t} seconds. Flash two follows ${g} milliseconds later. The model assigns each an electrical peak delay of 120 ms and a blood oxygen peak delay of 5 s. ${r?'Use the second flash as your reference event.':'Use the first flash as your reference event.'} Use a common millisecond clock.`,
       ms('Absolute time of the selected electrical peak?',1000*t+(r?g:0)+120,'Convert seconds to milliseconds and add delay to the requested flash.','Determine the reference event first.'),
       ms('Absolute time of its isolated blood oxygen peak?',1000*t+(r?g:0)+5000,'Add the single-event delay in milliseconds.','The peak of a combined trace can differ.'),methodRule(i),scaleQ(i));},
   ({g,d},u,k,intro)=>pairedTrace(g,d,u)+foot('Flash gap   '+g+' ms',intro));

 // The retinotopic example represents left and right visual hemifields at fixed gaze.
 const hemis=['Left','Right','Both equally'];
 const visionRule=i=>Q(i,'What does a retinotopic map preserve?',
    'Order of nearby visual positions','Exact identity of the object','Exact distances everywhere',
    'Neighboring positions can map to neighboring cortical locations even when the scale changes.','Compare position with object identity.');
 const opposite=(i,r)=>choose(i,'Which primary visual hemisphere mainly represents this hemifield?',hemis,r?0:1,
   'Left visual field maps mainly to right primary visual cortex and right field to left.','Use position relative to fixation, independent of eye.');
 plan(31,'Beacon and fixation','Distinguish a visual hemifield from an eye and locate the opposite cortical side.',visionRule,
   choose(0,'Under central fixation, which primary visual hemisphere mainly represents the left visual field?',hemis,1,'Early visual representations are predominantly contralateral.','Both eyes contribute information.'),
   [['Distance from center',1,2,3],['Visual field','Left','Right']],tData('Move farther out.','Cross fixation.',2,'Inspect the third site.'),
   (a,b)=>[{dx:(1+a)*(b?1:-1)},[['Distance from fixation',a+1],['Field',hemis[b]],['Primary visual side',hemis[1-b]],['Map position',a+1]]],
   'Keep the cross fixed on the left panel. The right panel displays two stylized cortical maps from behind. Follow the marker as the visual field changes.',
   'The example uses locations away from the vertical meridian. Each hemifield projects mainly to the opposite primary visual cortex. The three positions show preserved neighborhood order. Their spacing is illustrative.',
   choose(0,'A beacon lies to the right of fixation. Select the main primary visual side.',hemis,0,'Right field maps to left cortex.','Use the hemifield.'),
   (i,r)=>{const f=i+6,d=i+2,x=f+dm(i)*d;
      return story(`A horizontal display increases rightward. Fixation is at ${f} and a beacon sits at ${x} display units. ${r?'Reflect the beacon across fixation.':'Keep the location fixed.'}`,opposite(i,(x>f)!==r),N('Final separation from fixation?',d,'display units','A reflection preserves distance to its axis.','Take the absolute difference.'));},
   ({dx,b,a},u,k,intro)=>cap('Visual field     ·     cortical map')+display(196,224,327,257)+center(196,224,16,u,ivory)+
     series(7,j=>circle([61+45*j,224],7,j===3?navy:edge))+led([196+45*dx,224],u)+
     series(2,j=>at(526+146*j,223,1,path('M-58 50Q-73 -117 0 -110Q82 -103 48 78Q-7 152 -58 50Z',aqua,glass)+
       series(3,v=>circle([0,55-v*53],13,white,navy))+(j===1-b?led([0,55-a*53],u):''))+tag(526+146*j,369,hemis[j])));
 const streamRule=i=>Q(i,'What does a task preference in one visual pathway imply?',
    'A relative response under those conditions','Complete specialization for a single thought','Independence of both pathways',
    'Broad visual stream differences coexist with shared inputs and interactions. A preference need not be exclusive.','Compare activity in both tasks.');
 const streams=['Ventral','Dorsal','Equal'];
 const streamQ=(i,j)=>choose(i,'Which stream has the higher score for the specified task?',streams,j,
    'Compare the two responses on the same task. A tie would mean equal values.','Read both measurements from the requested task.');
 const streamNote='The ventral visual stream contributes to object identity. The dorsal stream contributes to spatial and action-related processing. Both are broad interacting networks. These sample responses are fictional.';
 const streamPlot=(v,d,u,b)=>cap(b?'Dorsal focus':'Ventral focus')+
    path('M161 229 Q387 37 548 147 M161 229 Q331 398 548 301',edge,'none',21)+
    circle([156,226],50,white,glass)+center(156,226,16,u,ivory)+
    tag(346,89,'Dorsal',aqua)+tag(346,377,'Ventral',rose)+
    line([558,147],[681,147],edge,4)+line([558,301],[681,301],edge,4)+
    circle([571,147],13+2*d,aqua,'@pane',5)+circle([571,301],13+2*v,rose,wine,5)+
    tag(706,158,d,aqua)+tag(706,312,v,rose)+pulse([571,b?147:301],u,38,amber);
 const taskNames=['Object identity','Reach location','Shared cue'];
 plan(32,'Shared input, two routes','Compare relative visual responses for recognition and spatial tasks.',streamRule,
   choose(0,'Which stream is broadly associated with object identification?',streams,0,'Ventral processing contributes to recognizing objects across views.','Consider the object identity question.'),
   [['Question',...taskNames],['Focus','Ventral','Dorsal']],tData('Choose the reach task.','Inspect its dorsal response.',2,'Try the common cue.'),
   (a,b)=>{const v=[9,5,6][a],d=[4,8,6][a];
     return [{v,d},[['Question',taskNames[a]],['Ventral',v],['Dorsal',d],['Highlighted',b?d:v]]];},
   'Read both response scores. Compare object and reach tasks before inspecting the shared cue. Circles encode response size.',streamNote,
   diff(4,'Dorsal 9 and ventral 5 on a reach task. Dorsal minus ventral?'),
   (i,r)=>{const z=scale(i),d=dm(i)*z,v=3*z;
      return story(`In a fictional identity task a ventral score is ${v} and a dorsal score is ${v-d}. ${r?'A spatial task instead scores '+(v-d)+' ventral and '+v+' dorsal. Use that second task.':'Use the identity task.'}`,streamQ(i,(r?-d:d)>0?0:1),diff(r?-d:d,'Selected ventral minus dorsal?'),streamRule(i));},
   ({v,d,b,a},u,k,intro)=>streamPlot(v,d,u,b)+foot(taskNames[a],intro));
 const ship=(x,y,angle,kind,u)=>at(x,y,.89,
    region([[-103,57],[-73,-41],[0,-98],[73,-41],[103,57],[0,81]],white,glass,6)+
    path('M0 -98V82 M-103 57L0 29L103 57',navy,'none',6)+panel(-58,-40,116,62,white,slate,27)+
    circle([-29,-8],13,aqua,'@pane')+circle([29,-8],13,aqua,'@pane')+(kind?mark([0,50],amber):circle([0,50],13,amber,'@brass'))+
    series(3,j=>line([-39+39*j,80],[-39+39*j,89+u*17],amber,8)),angle);
 const identityRule=i=>Q(i,'How would you test whether recognition transfers to new views?',
    'Use previously unseen views of the objects','Repeat the exact same frame only','Supply the correct identity with every test image',
    'A new viewpoint tests whether the same identity can be recognized despite image changes.','Keep the object and vary the view.');
 const symbolQ=(i,same)=>Q(i,'Under this catalog rule, do the identities match?',yesNo(same),yesNo(!same),'The emblem is missing',
   'The catalog identifies each vessel by its emblem. Turning the picture keeps that mark.','Read the emblem independently of orientation.');
 plan(33,'A vessel turns','Test identity across rotations with an explicit distinguishing feature.',identityRule,
   Q(2,'A picture rotates without changing the vessel. What necessarily changes for this asymmetric picture?',
    'The screen positions of some parts','The number of windows','The catalog identity','A rotation affects location while preserving the components.','Check the parts before and after.'),
   [['Turn in degrees',0,90,180],['Emblem','Circle','Diamond']],tData('Turn the vessel.','Switch the emblem.',2,'Turn it farther.'),
   (a,b)=>[{angle:a*90},[['Reference','Circle emblem'],['Test emblem',b?'Diamond':'Circle'],['Rotation',90*a+' degrees'],['Same identity',yesNo(!b)]]],
   'Inspect the tail emblem even when the ship turns. Compare that evidence with the overall silhouette.',
   'The fictional catalog uses two classes distinguished by tail emblems. A turn in the image plane changes the view without altering class. Real recognition often uses several features.',
   Q(1,'Two catalog views show the circle emblem at different angles. Do they match?','Yes','No','The emblem is missing','The emblem fixes this catalog identity.','Ignore angle.'),
   (i,r)=>{const d=i+4,h=i%2;
     return story(`Identity depends only on a circle or diamond emblem. The reference is a circle. The test shows a ${h?'diamond':'circle'} after rotation. On ${d} new views, a system identifies ${d-2} correctly. ${r?'A second set adds '+d+' views with '+(d-1)+' correct. Pool both sets.':'Only one set is available.'}`,symbolQ(i,!h),count((d-2)+(r?d-1:0),'Total correctly identified views?'),identityRule(i));},
   ({angle,b},u,k,intro)=>cap('Reference     ·     turn '+angle+'°')+display(205,225,304,288)+display(595,225,304,288)+ship(205,225,0,0,u)+ship(595,225,angle*(.63+.37*u),b,u)+foot(b?'Diamond':'Circle',intro));
 const crossover=i=>Q(i,'What can a crossover between task preferences support?',
   'Different relative sensitivities in this comparison','Proof that networks never interact','One location for every visual function',
   'A crossover is descriptive evidence about relative selectivity. Difficulty, reliability and scale still matter.','Avoid inferring that either network acts alone.');
 const pref=(i,cross)=>Q(i,'Does the higher-scoring network switch across tasks?',yesNo(cross),yesNo(!cross),'One task is missing','Compare A and B within each task before comparing the winners.','Read one pair at a time.');
 const matrix=(rows,labels,active,u)=>cap('Scores   ·   A and B')+tag(463,102,'A',aqua)+tag(656,102,'B',amber)+
    rows.map((row,j)=>tag(178,190+142*j,labels[j])+row.map((x,l)=>{
       const y=181+142*j,c=l?amber:aqua;
       return circle([463+193*l,y],24+22*(x/10),c,j===active?glass:slate,4)+tag(463+193*l,y+10,x)+
         (j===active?pulse([463+193*l,y],u,50,ivory):'');
    }).join('')).join('');
 plan(34,'A change of leader','Test whether two modeled network preferences reverse across tasks.',crossover,
   Q(0,'Network A exceeds B on both tasks. Does that show opposite preferences between the networks on a common scale?',
    'No, the higher-scoring network stays the same','Yes, because two networks were measured','Yes, only the top score matters','A crossover needs the relative ordering to reverse.','Check the winner within each task.'),
   [['Report','Crossed','Aligned','Tied'],['Highlight','Identity','Spatial']],tData('Open the aligned report.','Inspect the spatial task.',2,'Compare a tie.'),
   (a,b)=>{const x=[[9,5],[[4,8],[7,5],[6,6]][a]];
     return [{x},[['Identity A, B','9, 5'],['Spatial A, B',x[1].join(', ')],['Selected A minus B',x[b][0]-x[b][1]],['Order reverses',yesNo(!a)]]];},
   'Read each task in its own row. Check which network has the higher score and whether the preferred network changes.',
   sim+'The same signal scale is used in the four cells. A tie does not count as a reversal. Different response patterns can motivate further investigation. The comparison alone does not isolate a function.',
   diff(-4,'On the spatial task A scores 4 and B scores 8. A minus B?'),
   (i,r)=>{const d=scale(i),m=d*3,b=i%2?m+d:m-d;
    return story(`Same units throughout. On identity, network A scores ${m+d} and B scores ${m}. On location, A scores ${m} and B scores ${b}. ${r?'A second equally weighted location report gives A '+m+' and B '+(2*b-m)+'. Use mean location scores.':'Use the single location report.'}`,
      diff(r?m-(3*b-m)/2:m-b,'Location A minus B?'),pref(i,b>m),crossover(i));},
   ({x,b},u,k,intro)=>matrix(x,['Identity','Location'],b,u)+foot(b?'Location':'Identity',intro));

 const cueNames=['Valid','Neutral','Invalid'];
 const cueRule=i=>Q(i,'Why include a neutral cue?',
   'It separates benefit from cost against a reference','It forces a slower response','It guarantees equal accuracy',
   'A valid-to-invalid difference alone combines a benefit and a cost relative to neutral.','A neutral condition anchors both comparisons.');
 const cuePic=(a,b,u,k,intro,time)=>{
   const x=b?636:164,s=b?1:-1,z=a===2?-s:s;
   return cap(cueNames[a]+' cue')+display(400,210,693,221)+
       circle([164,210],61,edge,navy)+circle([636,210],61,edge,navy)+
       (a===1?center(400,210,21,u,white):arrow([400-41*z,210],[400+41*z,210],white,9))+
       mark([x,210],amber)+pulse([x,210],u,29)+tag(400,368,'Target   '+(b?'right':'left'),ivory)+foot(time+' ms',intro);
 };
 plan(41,'An arrow before the target','Compare valid and invalid cues with a neutral reference.',cueRule,
   Q(1,'Neutral trials average 400 ms and valid trials average 360 ms. What is the benefit?',
     '40 ms','760 ms','360 ms','Subtract valid time from neutral time.','Less time means faster responding.'),
   [['Cue',...cueNames],['Target','Left','Right']],tData('Try a neutral cue.','Move the target.',2,'Point away from it.'),
   (a,b)=>{const x=[360,400,465][a]+10*b;
     return [{x},[['Target',b?'Right':'Left'],['Trial',cueNames[a]],['Correct response',x+' ms'],['Versus neutral',x-400-10*b+' ms']]];},
   'Compare arrow direction and the actual target. Use a neutral cross for your reference on the same side.',
   sim+'All three group summaries have equal accuracy. A valid cue points toward the target. Neutral gives no location. Invalid points away. Benefit is neutral minus valid. Cost is invalid minus neutral.',
   timing(55,'Invalid time 460 ms, neutral time 405 ms. Cost?','Cost is invalid minus neutral.'),
   (i,r)=>{const x=340+i,d=scale(i);
    return story(`Equal accuracy. Mean correct times are valid ${x-d}, neutral ${x}, invalid ${x+d+10} ms. ${r?'Only the neutral timestamp is 5 ms too high. Correct it.':'Use the recorded times.'}`,diff(d-(r?5:0),'Neutral minus valid?','ms'),diff(d+10+(r?5:0),'Invalid minus neutral?','ms'),cueRule(i));},
   ({a,b,x},u,k,intro)=>cuePic(a,b,u,k,intro,x));
 const flankRule=i=>Q(i,'Why track errors in the flanker comparison?',
   'A time difference can coincide with a change in accuracy','Incompatible arrows must always be slower','Every error has a known neural cause',
   'Reporting timing and mistakes together helps evaluate a possible speed and accuracy tradeoff.','Compare what each measure can miss.');
 const conflict=['Compatible','Opposed','Neutral'];
 const arrowRow=(a,b,u)=>cap('Respond to the center')+series(5,j=>{
   const x=126+137*j,d=(b?1:-1)*(j!==2&&a===1?-1:1);
   return (a===2&&j!==2?line([x,171],[x,243],ivory,11):arrow([x-39*d,209],[x+39*d,209],j===2?amber:white,11))+
     (j===2?pulse([x,209],u,57):'');
 })+tag(400,334,conflict[a],ivory);
 plan(42,'Only the middle arrow','Distinguish a flanker interference effect from a speed and accuracy tradeoff.',flankRule,
   Q(2,'The center arrow points right and all four neighbors point left. Which response counts as correct?',
     'Right','Left','Both responses','The rule is to report only the middle arrow.','Locate the amber arrow.'),
   [['Neighbors',...conflict],['Center arrow','Left','Right']],tData('Introduce conflict.','Reverse the middle arrow.',2,'Try neutral neighbors.'),
   (a,b)=>{const x=[412,458,430][a]+b*5,e=[3,8,4][a];
     return [{x,e},[['Correct key',b?'Right':'Left'],['Mean correct response',x+' ms'],['Errors per 100',e],['Relative to compatible',x-412-5*b+' ms']]];},
   'Read the middle arrow and check whether flankers favor its response. Compare timing and errors for the same center direction.',
   sim+'Compatible flankers point with the target. Opposed flankers suggest a competing response. A response time difference measures their effect here. It cannot reveal a unique mechanism.',
   diff(42,'Opposed mean 451 ms, compatible 409 ms. Opposed minus compatible?','ms'),
   (i,r)=>{const x=400+i,y=x+i+2,e=i%2?4:2,rise=6;
     const opposed=r?(y+y+rise)/2:y;
     const second=`In the second block, the opposed mean is ${rise} ms higher than in the first. The compatible mean and both error counts stay the same. Give the blocks equal weight.`;
     return story(`Equal trial counts. ${r?'In the first block, the':'The'} compatible mean is ${x} ms with 3 errors. The opposed mean is ${y} ms with ${e} errors.${r?' '+second:''}`,
       N('Opposed minus compatible mean time?',opposed-x,'ms',
         r?`The opposed mean across blocks is (${y} + ${y+rise}) ÷ 2 = ${opposed} ms. Subtract ${x} ms to get ${opposed-x} ms.`:
           `The time difference is ${y} − ${x} = ${y-x} ms.`,
         r?'Find the mean for each condition across both blocks before comparing them.':'Subtract the compatible mean from the opposed mean.'),
       compare(i,'Opposed errors versus compatible errors?',e,3),flankRule(i));},
   ({a,b,x,e},u,k,intro)=>arrowRow(a,b,u)+foot(x+' ms   ·   '+e+' errors',intro));
 const competitionRule=i=>Q(i,'What would support a bias toward the attended item?',
   'The pair response moves closer to that item’s solo response','A different stimulus appears in every condition','The response is missing on paired trials',
   'Keep both items present, change only the cue and compare with the two single-item reference values.','Use proximity to the isolated scores.');
 const closer=(i,a,b,x)=>choose(i,'Which solo response is closer to the paired score?',['Circle','Triangle','Equal distance'],Math.abs(x-a)===Math.abs(x-b)?2:Math.abs(x-a)<Math.abs(x-b)?0:1,'Use absolute distances, not the sign of a difference.','Subtract each single response from the paired score.');
 plan(43,'Two shapes compete','Compare a paired response with each single-item reference.',competitionRule,
   choose(1,'The paired response is 7. Circle alone gives 8 and triangle alone gives 2. Which is closer?', ['Circle','Triangle','Equal distance'],0,'One unit separates the circle and pair. Five separate the triangle and pair.','Compare absolute distances.'),
   [['Attend to','Circle','Neither','Triangle'],['Solo scores','8 and 2','4 and 10']],tData('Balance the two signals.','Change the reference pair.',2,'Select the triangle.'),
   (a,b)=>{const c=b?4:8,t=b?10:2,x=c+(t-c)*[1,3,5][a]/6;
     return [{c,t,x},[['Circle',c],['Triangle',t],['Pair',x],['Circle weight',[5,3,1][a]+' of 6']]];},
   'Compare the diamond with the two reference rings. Keep the pair visible while changing the focus.',
   'A toy weighted mean illustrates attention biases in some competition models. The two weights sum to one. This linear rule expresses a teaching assumption and cannot establish the mechanism of an actual brain.',
   diff(4,'Circle alone 8, paired score 4. Circle minus pair?'),
   (i,r)=>{const d=scale(i),c=d,t=5*d,x=i%2?2*d:4*d;
     return story(`Circle alone gives ${c}. Triangle alone gives ${t}. ${r?'Two equally weighted pair scores are '+(x+1)+' and '+(x-1)+'. Use the average.':'The pair gives '+x+'.'} All scores use the same units.`,closer(i,c,t,x),diff(x-c,'Pair minus circle?'),competitionRule(i));},
   ({a,b,c,t,x},u,k,intro)=>cap('Focus   ·   '+['circle','neither','triangle'][a])+sign(219,170,1,u,a===0?amber:aqua,.72)+sign(580,170,0,u,a===2?amber:aqua,.72)+
     line([100,302],[700,302],edge,4)+circle([100+60*c,302],17,white)+region([[100+60*t,284],[84+60*t,317],[116+60*t,317]],rose,navy)+
     led([100+60*x,302],u)+tag(100+60*c,367,c)+tag(100+60*t,367,t)+foot('Pair   '+x,intro));
 const motorRule=i=>Q(i,'How can response preparation complicate a cue comparison?',
   'A location cue might also predict which key to press','It makes all responses impossible','A cue never changes expectations',
   'If location predicts the key, an advantage may involve response preparation. Balance key frequencies at each location to weaken that explanation.','Ask what else the cue predicts.');
 const remaining=(i,x)=>Q(i,'After balancing keys, is there a positive valid-cue advantage?',yesNo(x>0),yesNo(x<=0),'The balanced records are absent','Positive benefit means that valid responses are faster than neutral responses after balancing.','Subtract balanced valid from balanced neutral.');
 plan(44,'An alternative explanation','Assess a cue benefit after separating target location from the required key.',motorRule,
   Q(0,'Left targets always require the left key. What else might a valid left cue prepare?',
    'A left-hand response','The wrong display color','A fixed delay in blood oxygen','The cue reveals both location and the correct response.','Consider the button rule.'),
   [['Target location','Left','Right'],['Button rule','Follows location','Balanced']],tData('Switch location.','Balance responses.',0,'Check the other side.'),
   (a,b)=>{const n=430+a*8,v=n-(b?12:36);
     return [{n,v},[['Location',a?'Right':'Left'],['Left key per 10',b?5:a?0:10],['Neutral time',n+' ms'],['Valid time',v+' ms'],['Benefit',n-v+' ms']]];},
   'Find which key is predictable from the target. Balance both keys at each location. Check how much benefit remains.',
   sim+'In balanced blocks each location requires each key equally often, including within cue conditions. Accuracy is held fixed. A residual cue benefit weakens an account based entirely on knowing the key. Other explanations remain.',
   diff(12,'Balanced neutral 430 ms and valid 418 ms. Benefit in milliseconds?','ms'),
   (i,r)=>{const n=414+3*i,d=i+12,x=i%2?0:scale(i);
     return story(`Neutral is ${n} ms throughout. Valid time with predictable keys is ${n-d} ms. With balanced keys it is ${n-x} ms. ${r?'A second balanced block with equal weight has valid time '+(n-x+2)+' ms. Use the pooled balanced result.':'Use that balanced block.'} Accuracy matches.`,
       diff(d-x+(r?1:0),'Predictable benefit minus balanced benefit?','ms'),remaining(i,x-(r?1:0)),motorRule(i));},
   ({a,b,n,v},u,k,intro)=>cap('Target   ·   '+(a?'right':'left'))+sign(a?573:227,140,1,u,aqua,.76)+
    keyPad(226,288,'Left',ivory)+keyPad(574,288,'Right',ivory)+
    [0,1].map(j=>!b&&j!==a?'':arrow([a?573:227,204],[226+j*348,249],amber,4)).join('')+tag(400,364,b?'Balanced':'Predictable',white)+foot('Benefit   '+(n-v)+' ms',intro));

 const encodingRule=i=>Q(i,'What does a difference in study activity grouped by later memory show?',
   'An association with later success','Proof of the cause of remembering','The content of each later thought',
   'Grouping earlier signals by later performance reveals an association. Attention and item properties could matter.','Check whether study activity was directly manipulated.');
 const memoryGroups=['Later hit','Later miss'];
 const cards=(ids,selected,u,mode)=>ids.map((s,j)=>{
   const x=111+144*j;
   return display(x,209,121,158)+sign(x,192,j%3,u,j===selected?amber:aqua,.46)+tag(x,270,s)+
     (selected===-1||j===selected?(mode[j]?circle([x,339],15,aqua,glass):mark([x,339],rose)):'');
 }).join('');
 plan(51,'Sort by later memory','Separate activity at study from later memory performance.',encodingRule,
   Q(1,'Which records provide an encoding comparison by later success?',
    'Study responses for later hits versus later misses','Only test responses to new items','Only the last item remembered',
    'The signals come from study. A later memory judgment supplies the grouping.','Identify the time of measurement.'),
   [['Record','A','B','C'],['Group','Later hits','Later misses']],tData('Open record B.','Inspect its misses.',2,'Check misses in C.'),
   (a,b)=>{const yes=[true,false,true,false,true],x=[[4,3,6,5,8],[3,6,5,8,7],[6,5,4,7,8]][a],m=b?(x[1]+x[3])/2:(x[0]+x[2]+x[4])/3;
     return [{x,yes},[['Study scores',x.join(', ')],['Later outcomes','Hit, miss, hit, miss, hit'],['Selected',memoryGroups[b]],['Mean',m]]];},
   'Each card displays its earlier signal. Compare groups defined by later performance. Circles identify hits and diamonds identify misses.',
   sim+'During the later test, a hit is an old item labeled old. A miss is an old item labeled new. The comparison uses study scores only. Groups can have different sizes.',
   diff(2,'Mean study scores are 6 for later hits and 4 for misses. Hits minus misses?'),
   (i,r)=>{const d=scale(i),x=3*d,y=x+dm(i)*d;
     return story(`Study scores for later hits are ${x-2} and ${x+2}. Scores for later misses are ${y-1} and ${y+1}. ${r?'A third later hit has study score '+(x+3)+'. Include it.':'Use the two groups as shown.'}`,
       diff(x+Number(r)-y,'Mean study score for later hits minus mean for later misses?'),encodingRule(i));},
   ({a,b,x,yes},u,k,intro)=>cap('Study record '+['A','B','C'][a]+'   ·   '+memoryGroups[b])+
     cards(x,-1,u,yes)+series(5,j=>yes[j]!==Boolean(b)?line([83+144*j,367],[139+144*j,367],amber,5):'')+foot('○ hit     ◇ miss',intro));
 const retrievalRule=i=>Q(i,'Why inspect false alarms as well as hits?',
   'A tendency to answer old can raise both','False alarms are successful recognitions','Hit rate already measures every new item',
   'A hit requires an old item. A false alarm is an old response to a new item. A liberal response rule can increase both.','Compare the denominator for each rate.');
 plan(52,'Familiar or new?','Separate the hit rate from the false alarm rate in a recognition task.',retrievalRule,
   Q(0,'A new picture is called old. How is that response scored?',
   'False alarm','Miss','Hit','The item was new and the response claimed it was old.','Check the true item type.'),
   [['Response rule','Strict','Moderate','Liberal'],['True group','Old','New']],tData('Relax the response rule.','Inspect new pictures.',2,'Check liberal responses.'),
   (a,b)=>{const h=[5,8,10][a],f=[1,2,6][a];
     return [{h,f},[['Old items',10],['New items',10],['Hits',h],['False alarms',f],['Inspected rate',(b?f:h)*10+'%']]];},
   'The circles show old responses, diamonds show new responses. Inspect each row against its true item status.',
   sim+'A row of ten old pictures gives the hit rate. Ten new pictures supply the false alarm rate. The records illustrate a shift in the response rule.',
   percent(20,'Two false alarms among ten new items. False alarm rate?'),
   (i,r)=>{const d=scale(i),h=(i%2?7:8)*d,f=(r?3:2)*d;
     return story(`Among ${10*d} old items, ${h} get an old response. Among ${(r?15:10)*d} new items, ${f} get an old response. Calculate each rate with its own denominator.`,
       count(10*d-h,'Misses among old items?'),percent(10*h/d,'Hit rate?'),percent(100*f/((r?15:10)*d),'False alarm rate?'),retrievalRule(i));},
   ({h,f,b},u,k,intro)=>cap('Which pictures were called old?')+series(2,j=>tag(161,174+129*j,j?'New':'Old',j===b?amber:white)+
      at(312,146+129*j,1.03,points(10,j?f:h,u,[0,0]))+(j===b?pulse([161,164+129*j],u,52):''))+foot((b?'False alarm':'Hit')+' rate   '+10*(b?f:h)+'%',intro));
 const together=i=>Q(i,'Two regions exceed a threshold on some of the same events. What follows?',
   'Some recorded responses co-occur','One necessarily triggered the other','A direct structural link is proven',
   'Shared events give no timing order here. Common inputs could drive both responses.','Which measurements distinguish alternatives?');
 const sets=(a,b)=>{
   const h=[1,2,4,6],c=[[0,1,3,5],[0,1,4,5],[1,2,4,5]][a],both=h.filter(x=>c.includes(x));
   return [{h,c,both},[['Hippocampal flags',h.map(x=>x+1).join(', ')],['Cortical flags',c.map(x=>x+1).join(', ')],['Both',both.length],['Either or both',8-both.length],['Focus',b?'Either':'Both']]];
 };
 const intersection=(x)=>count(x,'Number of events flagged by both regions?');
 plan(53,'Shared scenes','Count overlapping events and evaluate claims about systems interactions.',together,
   Q(0,'Can two flags on one picture identify which signal came first?','No, each records only presence','Yes, the upper row led','Yes, the lower row led','The row order is a display choice.','Look for time within the event.'),
   [['Record','Sparse','Partial','Frequent'],['Highlight','Both','Either or both']],tData('Open the partial overlap.','Inspect the union.',2,'Compare frequent overlap.'),sets,
   'Each column is an event. A circle marks a hippocampal response, a diamond a cortical one. Compare common columns with the union.',
   sim+'The two records are thresholded responses during memory judgments. Shared columns establish co-occurrence in the same event. Thresholding discards response strength and timing.',
   count(3,'Two regions each flag 5 events. Exactly 7 are flagged by either or both. How many shared events?'),
   (i,r)=>{const d=scale(i),x=4*d,y=3*d,h=i%2?d:2*d;
     return story(`One response is flagged on ${x} events and the other on ${y}. ${r?'There are '+(9*d)+' events in total, of which '+(2*d+h)+' have neither flag.':'Exactly '+(x+y-h)+' events have at least one flag.'}`,intersection(h),count(x-h,'First region alone?'),together(i));},
   ({h,c,both,b},u,k,intro)=>cap('Event flags   ·   '+(b?'either':'both'))+tag(110,183,'H')+tag(110,290,'C')+series(7,j=>{
      const x=206+79*j,yes=b?h.includes(j)||c.includes(j):both.includes(j);
      return panel(x-31,115,62,220,yes?amber:edge,yes?blue:navy,15)+tag(x,98,j+1)+
       (h.includes(j)?circle([x,173],16,aqua,'@pane'):'')+(c.includes(j)?mark([x,280],rose):'')+
       (yes?line([x-21,354],[x-18+40*u,354],amber,6):'');
   })+foot((b?'Either   ':'Both   ')+(b?8-both.length:both.length),intro));
 const novelty=i=>Q(i,'Which comparison keeps prior exposure the same?',
    'Old hits versus old misses','Old hits versus new correct rejections','All old items versus all new items',
    'Both old groups were shown before. Other differences such as confidence and response still require care.','Match whether the picture appeared at study.');
 const caveat=i=>Q(i,'Why can the hit and miss comparison still be ambiguous?',
   'Confidence and response demands can differ','The old items were never shown before','The group names guarantee causality',
   'Holding exposure fixed removes one difference. Reported confidence, decisions and difficulty can still vary.','Consider differences besides prior exposure.');
 plan(54,'A novelty confound','Replace an old-new contrast with one matched on prior exposure.',novelty,
   Q(1,'A remembered old image is compared with a new image. Which attribute also differs?',
    'Prior exposure','Which display is used by definition','Whether any picture is shown','Only one image has appeared before.','Check the study set.'),
   [['Comparison','Old miss','New rejection','Old hit'],['Record','A','B']],tData('Include a new picture.','Open the next record.',0,'Return to an old miss.'),
   (a,b)=>{const y=[5,3,8][a]+b,x=8+b;
     return [{x,y},[['Old-hit signal',x],['Other signal',y],['Exposure matched',yesNo(a!==1)],['Contrast',x-y],['Different outcome',yesNo(a!==2)]]];},
   'Use a comparison that keeps prior exposure fixed but changes recognition outcome. Compare with the new-picture contrast.',
   sim+'Hits and misses both come from previously studied pictures. Correct rejections are new pictures correctly labeled new. A hit compared with itself supplies no outcome difference.',
   diff(3,'Old hits score 8. Old misses score 5. Exposure-matched hit minus miss?'),
   (i,r)=>{const d=scale(i),x=3*d,m=x+dm(i)*d;
     return story(`Test signals are old hits ${x}, old misses ${m}, new correct rejections ${d}. ${r?'A second equal block has the same signals except that the old-miss score rises by 2. Average the blocks.':'Use this single block.'}`,novelty(i),diff(x-m-Number(r),'Old hit minus old miss?'),caveat(i));},
   ({a,b,x,y},u,k,intro)=>cap('Test record   '+(b?'B':'A'))+twin(x,y,u,['Old hit',['Old miss','New rejection','Old hit'][a]])+foot('Difference   '+(x-y),intro));

 // Evidence audit. Conditional frequencies use the displayed synthetic task mix.
 const reverseRule=i=>Q(i,'Does one active region alone establish a unique thought?',
   'No, other tasks can produce similar responses','Yes, a single peak names the thought','Yes, group averages identify individual memories',
   'A frequent response during a task can also occur in other tasks. The task mix and selectivity matter.','Reverse the conditioning carefully.');
 const reverseQ=(n)=>percent(n,'Among all flagged events, what percent are recall trials?','Use the total flagged count across both tasks as the denominator. Only flagged recall events enter the numerator.');
 plan(61,'Turn the question around','Distinguish activity given recall from recall given activity.',reverseRule,
   Q(1,'A region responds on every recall trial. What else is needed to interpret a response?',
    'How often other tasks also produce it and the task mix','Only the brightest example','The scanner image size','Responses in other tasks and task frequencies affect the converse probability.','Count all occasions with that response.'),
   [['Other task flags',2,5,8],['Recall flags',8,5]],tData('Add other flagged events.','Reduce flagged recall events.',2,'Add still more other events.'),
   (a,b)=>{const h=b?5:8,f=2+3*a;
     return [{h,f},[['Recall trials',10],['Other trials',10],['Flagged recall',h],['Flagged other',f],['Flag given recall',h*10+'%'],['Recall given flag',Math.round(1000*h/(h+f))/10+'%']]];},
   'Each row has ten trials. Rings are flagged events and diamonds are unflagged. Compare the two denominators.',
   sim+'The flag indicates a signal above a chosen threshold. Divide flagged recall trials by all recall trials for one question and by all flagged trials for its converse. The table rounds to a tenth of a percent.',
   percent(60,'Of ten flagged trials, six are recall. What percent of flagged trials are recall?'),
   (i,r)=>{const d=scale(i),h=i%2?7*d:4*d,f=10*d-h;
     return story(`There are ${10*d} recall trials and ${20*d} other trials. The signal flags ${h} recall trials. ${r?'Among the others, '+(20*d-f)+' are unflagged.':'It also flags '+f+' other trials.'}`,count(h+f,'How many trials are flagged across tasks?'),reverseQ(10*h/d),reverseRule(i));},
   ({a,b,h,f},u,k,intro)=>cap('Threshold flags   ·   two tasks')+series(2,j=>tag(158,182+132*j,j?'Other':'Recall',j?amber:aqua)+
     at(319,153+132*j,1.05,points(10,j?f:h,u,[0,0]))+pulse([666,172+132*j],u,30,j?amber:aqua)+tag(666,182+132*j,j?f:h))+foot('Flagged   '+(h+f),intro));
 const familyRule=i=>Q(i,'Why define the test family before seeing the results?',
   'More tests create more opportunities for false flags','Each extra test guarantees a real effect','The smallest result is always conclusive',
   'A family-wise rule aims to control the chance of any false rejection in the defined family under valid tests.','Think about how many comparisons had a chance to stand out.');
 const corrected=(i,ok)=>Q(i,'Does the chosen result meet the family rule?',yesNo(ok),yesNo(!ok),'The family size is missing',
   'Multiply the unadjusted value by the number of tests. Compare with the family threshold, allowing equality.','Keep the values on the same scale.');
 const bonf='For valid p-values, a Bonferroni rule divides the chosen family error level by the number of tests. Equivalently, multiply the selected p-value by the number of tests and compare with the family level. This is a conservative rule in many settings. A result meeting the threshold need not be important or causal.';
 const decimals=x=>x.toFixed(4);
 plan(62,'One bright result among many','Apply a stated Bonferroni family rule and interpret a threshold cautiously.',familyRule,
   Q(0,'At a fixed family level, what happens to the Bonferroni cutoff when the number of tests doubles?',
     'It halves','It doubles','It stays fixed','The family level is divided by the test count.','Identify the denominator.'),
   [['Tests',5,10,20],['Selected p-value','0.004','0.008']],tData('Double the test count.','Change the candidate.',2,'Double the count again.'),
   (a,b)=>{const n=5*2**a,v=(b+1)*.004;
     return [{n,v},[['Tests',n],['Family level','0.05'],['Per-test cutoff',decimals(.05/n)],['Selected p',decimals(v)],['Meets cutoff',yesNo(v*n<=.05)]]];},
   'The diamond marks the selected result within a family. Compare the selected p-value with each per-test threshold.',bonf,
   N('Family level 0.05 with 10 tests. What is the per-test cutoff?',.005,'p-value','Divide 0.05 by ten.','Keep the leading zero.'),
   (i,r)=>{const n=5*scale(i),p=Math.round((i%2?65000:33000)/n);
     return story(`One family contains ${r?n-5:n} region tests${r?' plus 5 additional planned contrasts':''}. A selected p-value is ${p} millionths. The rule requires test count times p to be at most 50000 millionths.`,
       N('Test count times selected p?',n*p,'millionths','Include every planned comparison in the family.','Use the full count before multiplying.'),corrected(i,n*p<=50000),familyRule(i));},
   ({n,v},u,k,intro)=>cap('Family   ·   '+n+' tests')+series(n,j=>{
      const p=[175+(j%5)*112,117+Math.floor(j/5)*62];
      return j?circle(p,17,edge,glass):led(p,u);
   })+tag(400,363,'Selected p   '+decimals(v))+foot('Cutoff   '+decimals(.05/n),intro));
 const converge=i=>Q(i,'What do aligned electrical and regional effects add?',
   'Complementary timing and regional evidence','Proof of a unique thought','A guaranteed direction of causation',
   'Complementary methods can support a description of the same contrast. Both can still share a confound.','Ask what each measurement contributes.');
 const agreement=(i,pair)=>Q(i,'Do both displayed contrasts have the same sign?',yesNo(pair),yesNo(!pair),'A measurement is absent',
   'Take the sign of each contrast separately. The measurements have different units.','Compare directions, not raw magnitudes.');
 const unitRule='Both methods use condition A minus B. The electrical score is a voltage contrast in one fixed time window. The independent regional score is a BOLD amplitude contrast in arbitrary units. Equal signs are a descriptive criterion here. The magnitudes cannot be pooled across units and signs need not agree in general.';
 plan(63,'Two witnesses','Compare the direction of one task contrast across two measurements.',converge,
   Q(0,'Electrical and regional measurements agree on a task comparison. What might still explain both?',
     'A difference in task difficulty','Only one possible neural cause','Measurement units becoming identical','A shared design issue can affect independent types of records.','Inspect the task conditions.'),
   [['Data','Same sign','Opposite','Both negative'],['Order','A minus B','B minus A']],tData('Inspect opposite signs.','Reverse both contrasts.',2,'Compare another pair.'),
   (a,b)=>{const e=[4,4,-4][a]*(b?-1:1),v=[3,-3,-3][a]*(b?-1:1);
      return [{e,v},[['Electrical amplitude',e+' μV'],['Regional BOLD',v+' units'],['Order',b?'B minus A':'A minus B'],['Same sign',yesNo(e*v>0)]]];},
   'Check the signed electrical trace on the left and regional symbol on the right. Reverse both comparisons together.',sim+unitRule.replace('Both methods use','The starting order uses'),
   diff(3,'Regional means A = 7 and B = 4. A minus B?'),
   (i,r)=>{const d=scale(i),e=dm(i)*d;
     return story(`Electrical means are A ${2*d+e}, B ${2*d} microvolts. Regional means are A ${2*d} and B ${d} signal units. ${r?'Use B minus A for both contrasts.':'Use A minus B throughout.'}`,
       diff(r?-e:e,'Electrical contrast?','microvolts'),diff(r?-d:d,'Regional contrast?'),agreement(i,e>0),converge(i));},
   ({e,v,b},u,k,intro)=>cap(b?'B minus A':'A minus B')+display(199,205,315,214)+display(601,205,315,214)+
      line([69,206],[327,206],edge)+wave(x=>Math.sign(e)*spike(250*(x-.5)),70,206,256,73,aqua,u)+
      circle([601,205],71,edge,glass)+arrow([601,205+41*Math.sign(v)],[601,205-41*Math.sign(v)],amber,10)+
      tag(199,364,e+' μV',aqua)+tag(601,364,v+' units',amber)+foot('Contrast signs',intro));
 const headline=(i,ok)=>Q(i,'Which headline fits the stated comparison?',
    ok?'Reported contrast meets the planned family rule':'Reported contrast falls short of the planned family rule',
    ok?'Reported contrast falls short of the planned family rule':'Reported contrast meets the planned family rule',
    'A regional response reveals an exact private thought','A threshold result describes this task comparison. It cannot identify a private thought.','Check the family criterion before choosing a claim.');
 const limits=i=>Q(i,'Which caution must remain in the report?',
   'The flag also occurs during other tasks','Group scores disclose an individual memory','Correction proves a causal circuit',
   'The same flag occurs outside recall. Multiple comparisons and response selectivity address different questions.','Look for alternative tasks with this flag.');
 plan(64,'Rewrite the headline','Audit regional evidence against both a family rule and responses on other tasks.',reverseRule,
   Q(1,'A task comparison survives correction. Does this show what a particular person thought?',
     'No, a group contrast does not reveal private content','Yes, every person thought exactly the same thing','Yes, the signal is mind reading','A group comparison alone cannot identify a thought.','Read the unit of analysis.'),
   [['Tests',5,10,20],['Other flags',4,8]],tData('Audit ten tests.','Increase other flags.',2,'Review twenty tests.'),
   (a,b)=>{const n=5*2**a,f=b?8:4;
     return [{n,f},[['Tests',n],['Selected p','0.004'],['Bonferroni cutoff',decimals(.05/n)],['Recall flags',8],['Other flags',f],['Meets cutoff',yesNo(n*.004<=.05)]]];},
   'Compare the family rule with a separate count of flagged events. Treat both as evidence when revising the headline.',
   sim+bonf+' Event flags come from another descriptive record of two tasks. A contrast can meet a family rule even when the flag also occurs outside recall.',
   percent(50,'Of twelve flagged events, six are recall. What percent are recall?'),
   (i,r)=>{const d=scale(i),n=i%2?20:5,p=r?.003:.004,h=(r?7:6)*d,f=10*d-h;
      return story(`A group contrast has p = ${p} in a family of ${n} tests. Use Bonferroni with family level 0.05 and allow equality. A separate report shows ${h} flagged recall trials and ${r?'two other tasks with '+(f-d)+' and '+d+' flags':'another task with '+f+' flags'}. No trial appears twice.`,
       count(10*d,'Total flagged events?'),reverseQ(10*h/d),headline(i,p*n<=.05),limits(i));},
   ({n,f},u,k,intro)=>cap('Claim   ·   evidence check')+display(212,220,323,249)+tag(212,158,'p   0.0040',white)+tag(212,222,n+' tests',aqua)+
     tag(212,285,'α   0.05',ivory)+tag(575,108,'Flags')+chart(459,164,232,'Recall',80,8,aqua,u)+
     beam(459,319,232,10*f*u,amber)+tag(575,300,'Other',amber)+tag(575,382,f)+foot('Review both records',intro));
})(typeof window==='undefined'?globalThis:window);
