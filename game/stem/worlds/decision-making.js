/* Decision-Making · U13-P04. Authored choice examples. No compiler, code evaluation or external input. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'Three observation plans are available.|Two share a similar viewing time.|One needs extra storage space.|Which plans fit both limits?',
  12:'A survey depends on the weather.|Clear skies favor a longer exposure.|Clouds change what each option returns.|Which outcome belongs to each condition?',
  13:'Two crews value different survey features.|One checks detail before coverage.|The other reverses that priority.|Would both crews choose the same route?',
  14:'A route offers more detail.|Another covers a wider field.|Set a priority for each feature.|What makes a choice defensible here?',
  21:'Some weather records show clear skies.|Others show a closed cloud layer.|Each card has the same chance.|How likely is a usable exposure?',
  22:'Each survey plan has several outcomes.|Their chances can differ greatly.|Compare the weighted returns across plans.|Is the largest possible return enough?',
  23:'A crew values the first discovery highly.|Later discoveries still matter to them.|The value scale grows more slowly.|How does this change the comparison?',
  24:'One option guarantees a modest result.|The other depends on the weather.|Two crews apply different value scales.|Can both choices follow consistent rules?',
  31:'A survey flags unusual stars.|Most stars belong to ordinary classes.|Some ordinary stars also trigger flags.|What share of flags are unusual?',
  32:'Two reports describe the same survey.|One emphasizes the images retained.|Another counts the images lost.|Do the underlying outcomes differ?',
  33:'A quick rule checks one feature.|A second rule weighs two features.|Compare the choices on a new route.|Where might these rules disagree?',
  34:'The headline highlights a successful detector.|Its starting population matters too.|Arrange all flagged records by source.|What does the headline leave out?',
  41:'A weak signal comes in bursts.|Each observation favors a different direction.|Keep a running total of evidence.|Which side leads after the last sample?',
  42:'An evidence trace approaches a boundary.|The next sample can reverse direction.|Stop at the first crossing.|Which samples still influence the choice?',
  43:'The decision clock starts before sampling.|Each reading takes additional time.|A response follows the final reading.|Which interval changed the total?',
  44:'A noisy start favors one answer.|Later evidence points the other way.|Replay the trace with more caution.|When does the final choice change?',
  51:'Checking another feature takes effort.|The extra information can improve a choice.|Keep the costs and benefits separate.|When does another check pay off?',
  52:'A deadline cuts across the evidence trace.|The same samples arrive in order.|A new limit allows another observation.|What can we decide in time?',
  53:'A quick strategy completes more trials.|A careful strategy prevents some errors.|Compare them under one scoring rule.|Which result meets the stated goal?',
  54:'One group responds faster on average.|Its tasks also look easier.|Compare responses at the same difficulty.|What remains after matching the tasks?',
  61:'The previous choice can matter.|A repeated task follows one response.|A switch follows another.|Which sequence shows a different delay?',
  62:'Most responses arrive quite early.|A few take much longer.|Compare the middle with the average.|Which summary tracks the long tail?',
  63:'Two models predict faster responses.|One changes the evidence threshold.|Another shortens the response delay.|Which observation separates these accounts?',
  64:'A team claims a faster shortcut.|The new samples also carry stronger evidence.|Replay both conditions with matched signals.|Does the shortcut claim still hold?'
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
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','dm'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#dm'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U13-P04-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Decision-Making',lines:lines[n].split('|'),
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
   run(n,title,goal,pred,rule(1),controls,trials.map(([x,y,name])=>T(name,{a:x,b:y})),v=>{
     const a=v.a||0,b=v.b||0,[m,rows]=calculate(a,b);
     return lab({...m,a,b},rows,task,note);
   },guideQ,caseStudy,({intro,k,u,m})=>{
     const get=(a,b)=>({...calculate(a,b)[0],a,b});
     return paint(intro?get(...(k?trials[(k-1)%trials.length]:[0,0])):m,u,k,intro,get);
   },drag?({x})=>stepDrag('a',a.length-1,x):undefined);
 };


 // Small diagrams pair shape and color.
 const mint='#99f6be',gold=amber,lilac='#d5bdf9',steel='#153151';
 const show=(x,intro)=>intro?'?':x;
 const tag=(x,y,t,c=white)=>guide(x,y,t,c);
 const codeLine=(x,y,t,c=white)=>'<text x="'+x+'" y="'+y+'" font-family="monospace" font-size="30" text-anchor="middle" fill="'+c+'">'+clean(t)+'</text>';
 const bus=(a,b,t,c=amber)=>arrow(a,b,c,5)+glyph(...mix(a,b,t),8,white);
 const led=(p,u,c=amber)=>mark(p,c)+pulse(p,u,20,c);
 const tData=(a,b,x,c)=>[[1,0,a],[1,1,b],[x,1,c]];
 const path=(d,c=edge,fill='none',width=4)=>`<path d="${d}" stroke="${c}" fill="${fill}" stroke-width="${width}"/>`;
 const cap=t=>tag(400,45,t,ivory);
 const foot=(v,intro)=>tag(400,418,intro?'Follow the evidence':v,amber);
 const model='The records and preferences are fictional. ';
 const given=(s,q)=>({...q,ask:s+' '+q.ask});
 const pick=(i,q,x,n=['A','B','Tie'])=>choose(i,q,n,x>0?0:x<0?1:2,'Compare both records using the requested rule.','Check equality before selecting a winner.');
 const num=(q,x,unit,why,hint)=>N(q,fmt(x),unit,why,hint);
 const signed=(q,x,unit='points')=>num(q,x,unit,'Subtract in the stated order using matching units.','Keep the sign of the difference.');
 const ms=(q,x,why,hint)=>num(q,x,'ms',why,hint);
 const frac=(q,x)=>num(q,x,'%','Divide by the specified eligible total, then multiply by one hundred.','Choose the denominator first.');
 const idx=i=>i%3;
 const polarity=i=>i%2?1:-1;
 const ink='#173b59',ice='#9ad2ff',sand='#895330',copper='#ffad78',orchid='#bbade9',pine='#255351';
 const colors=[aqua,amber,orchid],fills=[ink,sand,pine],names=['A','B','C'];
 const tagBox=(x,y,w,h,t,j=0)=>panel(x,y,w,h,colors[j],fills[j],9)+tag(x+w/2,y+h/2+10,t);
 const dot=(p,j=0)=>j===0?point(p):j===1?mark(p):circle(p,12,orchid,pine);
 const follow=(arr,u,c=aqua)=>{const v=u*(arr.length-1),j=Math.min(arr.length-2,Math.floor(v));return path('M'+arr.map(p).join('L'),c,'none',5)+led(mix(arr[j],arr[j+1],v-j),u);};
 const strip=(x,y,w,f,u,j=0)=>panel(x,y,w,48,edge,ink,7)+(f?panel(x+3,y+3,Math.max(1,f*w-6),42,colors[j],colors[j],5):'')+
   pulse([x+w*f*u,y+24],u,14,white);
 const dual=(p,q,u,l='A',r='B')=>plate(55,94,690,260)+strip(230,142,474,p,u)+strip(230,253,474,q,u,1)+tag(145,176,l)+tag(145,287,r);
 const orbit=(x,y,u,n)=>circle([x,y],76,ice,ink)+path('M'+(x-69)+' '+(y-16)+'q69 38 138 0M'+(x-55)+' '+(y+42)+'q55 -18 110 0',sea,'none',7)+
   series(n,j=>{const a=u+2*j*Math.PI/n;return dot([x+93*Math.cos(a),y+93*Math.sin(a)],j%2);});
 const board=(a,b,aa,bb,u,l='A',r='B')=>plate(59,82,682,285)+[l,r].map((name,j)=>tag(143,191+107*j,name,colors[j])+
   tagBox(237,144+107*j,201,69,j?aa:a,j)+tagBox(477,144+107*j,201,69,j?bb:b,j)).join('')+
   line([219+474*u,231],[238+474*u,231],white,5);
 const trail=(x,y,v,u,c=amber)=>arrow([x,y],[x+v,y],c,6)+dot([x+u*v,y],1);

 // A feasible set places limits on the available actions. Outcomes depend on actions and states.
 const feasible=i=>Q(i,'Why filter plans before comparing their rewards?',
   'An infeasible plan cannot be chosen here','Any high score cancels a constraint','All plans meet every limit',
   'Hard resource limits define the available set before preference is applied.','Check time and storage separately.');
 const slots=x=>num('Number of feasible plans?',x,'plans','Count only options satisfying both inclusive limits.','Equality fits.');
 const menu=[[4,5],[6,3],[8,2]];
 plan(11,'Available windows','Filter feasible options under two constraints.',feasible,
   Q(0,'A plan exactly matches both inclusive limits. Is it feasible?','Yes','No, both limits must be missed','Only when both limits are exceeded','Neither requirement exceeds its allowance.','Check the meaning of inclusive.'),
   [['Minutes available',4,6,8],['Storage slots',3,5]],tData('Extend observing time.','Increase storage.',2,'Open the longest window.'),
   (a,b)=>{const x=4+2*a,y=3+2*b,v=menu.map(([t,m])=>t<=x&&m<=y);
     return [{x,y,v},[['Minutes and slots','A 4, 5 · B 6, 3 · C 8, 2'],['Eligible',names.filter((_,j)=>v[j]).join(', ')||'None'],['Count',v.filter(Boolean).length]]];},
   'Read each card as minutes then storage slots. Check both limits. A diamond marks an available option.',
   model+'The three plans are alternatives. Each must meet both hard limits on its own. The exercise does not combine plans.',
   given('Two plans need 3 minutes and 4 slots, or 5 minutes and 2 slots. Limits are 4 minutes and 4 slots.',slots(1)),
   (i,r)=>{const x=i+10,y=x+idx(i)-1,q=r?2:0;
    return story(`Limits are ${x+q} minutes and 4 slots. A needs ${y} minutes and 3 slots. B needs ${x-2} minutes and 4 slots. ${r?'Reserve 2 minutes first.':'No reserve.'} Limits are inclusive.`,
     slots(1+Number(y<=x)),signed('Minutes left after B?',2,'minutes'),num('Minutes available after reserves?',x,'minutes','Subtract any fixed reservation.','Start with the full limit.'),feasible(i));},
   ({x,y,v},u,k,intro)=>cap(x+' minutes   ·   '+y+' slots')+series(3,j=>{
    const x=163+j*237;
    return plate(x-93,101,186,237)+tag(x,154,names[j],colors[j])+tag(x,224,menu[j][0]+'  /  '+menu[j][1])+
       (v[j]?mark([x,286]):line([x-15,286],[x+15,286],ice,4));
   })+pulse([163+474*u,284],u)+foot(v.filter(Boolean).length+' feasible',intro));
 const condition=i=>Q(i,'Why separate the chosen plan from the weather?',
   'The same plan can lead to different outcomes','Choosing a plan controls the clouds','Cloud cover is a personal preference',
   'External states change which consequence is realized.','Hold the action fixed.');
 const images=x=>num('Images retained in the stated weather?',x,'images','Use only the outcome for the given plan and realized conditions.','Apply any quality exclusions.');
 plan(12,'A cloudy observation','Read consequences conditional on plan and weather.',condition,
   Q(0,'Does the highest clear-weather yield guarantee the most images on a cloudy night?',
    'No, check cloudy outcomes','Yes, every state is identical','Yes, a choice sets the weather','Consequences can reverse across weather states.','Find the matching column.'),
   [['Plan','A','B','C'],['Weather','Clear','Cloudy']],tData('Check plan B.','Bring in clouds.',2,'Try C under cloud.'),
   (a,b)=>{const v=[[10,1],[8,4],[6,5]][a];return [{v},[['Plan',names[a]],['If clear',v[0]],['If cloudy',v[1]],['Realized',v[b]]]];},
   'Each point represents one image from the selected plan. Compare the two possible outcomes before changing plans.',
   model+'Weather is supplied independently. Counts are deterministic within each fictional state. No probabilities have been supplied.',
   given('Plan B gives 8 images in clear weather and 4 when cloudy. The sky is cloudy.',images(4)),
   (i,r)=>{const x=i+7,b=i%2,k=r?2:0;
     return story(`Plan A yields ${x+4} clear or ${x} cloudy images. Plan B yields ${x+1} clear or ${x+2} cloudy. Conditions are ${b?'cloudy':'clear'}. ${r?'Both plans lose 2 images to review.':'Keep all images.'} Report A and compare both.`,
       images(x+(b?0:4)-k),pick(i,'Which plan retains more?',b?-2:3),condition(i));},
   ({v,a,b},u,k,intro)=>cap('Plan '+names[a]+'   ·   '+(b?'cloudy':'clear'))+orbit(400,222,u,v[b])+
      (b?series(4,j=>circle([305+j*50+20*u,189+j%2*18],41,white,'@metal')):'')+foot(v[b]+' images',intro));
 const lex=i=>Q(i,'When does the second priority decide a strict priority comparison?',
   'When the first scores tie','When the first scores differ','It always overrides the first',
   'A strict priority rule checks the next attribute only after a tie.','Compare the first attribute alone.');
 const winner=(i,x)=>pick(i,'Which option follows the stated priority?',x);
 plan(13,'Different priorities','Apply a lexicographic preference without silently adding scores.',lex,
   Q(0,'A crew always checks detail first. Can higher coverage alone overcome lower detail?',
    'No, detail is decisive here','Yes, coverage always overrides detail','Only if coverage is twice as large','The stated priority does not exchange detail for coverage.','Check whether detail tied.'),
   [['Detail for A',3,5,7],['First priority','Detail','Coverage']],tData('Tie on detail.','Check coverage first.',2,'Raise detail for A.'),
   (a,b)=>{const d=3+2*a;return [{d},[['A detail, coverage',d+', 4'],['B detail, coverage','5, 6'],['Preferred',b||d<=5?'B':'A']]];},
   'The first column is detail and the second is coverage. Prefer the higher first-priority score. Use the other only on a tie.',
   model+'Lexicographic order represents a particular preference. A weighted score is a different rule.',
   given('Detail first. A and B tie on detail. A covers 4 and B covers 6.',winner(0,-2)),
   (i,r)=>{const x=3*i+8,d=idx(i)-1,y=polarity(i);
     return story(`A has detail ${x+d} and coverage ${x+y}. B has detail ${x} and coverage ${x}. Prefer more. Compare ${r?'coverage first and detail only for ties':'detail first and coverage only for ties'}.`,
       winner(i,r?y:d||y),num('Winning detail score?',x+((r?y:d||y)>0?d:0),'points','Use the detail value of the preferred option.','Check which score is requested.'),lex(i));},
   ({d,b},u,k,intro)=>cap((b?'Coverage':'Detail')+' first   ·   detail | coverage')+board(d,4,5,6,u)+foot(b||d<=5?'Plan B':'Plan A',intro));
 const weights=i=>Q(i,'Why might two crews choose differently with the same scores?',
   'They can assign different weights','One score must be false','Every crew has identical priorities',
   'Weights encode how the crew trades detail against coverage.','Look at the preference rule.');
 const advantage=x=>signed('Weighted A minus weighted B?',x,'score units');
 plan(14,'A defensible choice','Explain a decision using explicit tradeoffs.',weights,
   Q(0,'A crew doubles its detail weight. What changed directly?','The scoring rule','The raw coverage','The physical weather','Weights encode priorities while the recorded outcomes remain fixed.','Separate scores and weights.'),
   [['Detail weight',1,2,3],['Coverage weight',1,2]],tData('Favor detail.','Increase coverage weight.',2,'Raise detail again.'),
   (a,b)=>{const x=a+1,y=b+1,p=7*x+3*y,q=5*x+7*y;return [{x,y,p,q},[['A detail, coverage','7, 3'],['B detail, coverage','5, 7'],['A weighted',p],['B weighted',q],['Preferred',p===q?'Tie':p>q?'A':'B']]];},
   'Keep the plans fixed. Compare weighted sums as crew priorities change. The bars use the same scale.',
   model+'Multiply detail by its weight and coverage by its own weight. Add each pair and choose the larger sum. Equal scores produce a tie.',
   given('A scores 18 after weighting. B scores 21.',advantage(-3)),
   (i,r)=>{const n=6+i,w=1+idx(i),v=r?2:1;
    return story(`A offers ${n+2*v} detail and ${n-4} coverage. B offers ${n} detail and ${n} coverage. Detail weight is ${w}, coverage weight ${v}. ${r?'The crew doubles both weights before scoring.':'Keep both weights.'} Prefer the larger weighted sum.`,
      num('A weighted score?',(w*(n+2*v)+v*(n-4))*(r?2:1),'score units','Sum the two weighted terms using the final weights.','Check both attributes.'),
      advantage((2*w*v-4*v)*(r?2:1)),winner(i,w-2),weights(i));},
   ({p,q,x,y},u,k,intro)=>cap('Weights   '+x+' detail   ·   '+y+' coverage')+dual(p/30,q/30,u)+foot('A '+p+'   ·   B '+q,intro));


 // The weather alternatives are exhaustive and mutually exclusive. Utility scales are supplied.
 const chance=i=>Q(i,'When can a fraction of cards represent the event probability?','Cards are equally likely','Only the clearest card is visible','Unlisted cards may also be drawn',
   'Count favorable cards within an exhaustive set of equally likely draws.','Check the sampling rule.');
 const clearChance=x=>frac('Probability of clear skies?',x);
 const cards=(n,m,u)=>series(n,j=>{const p=[120+62*(j%10),155+117*Math.floor(j/10)];
   return panel(p[0]-25,p[1]-35,50,73,j<m?amber:ice,j<m?sand:ink,7)+(j<m?mark(p):point(p,white));
 })+line([96+590*u,205],[96+590*u,224],white,5);
 plan(21,'Weather cards','Read a probability from equally likely scenarios.',chance,
   Q(0,'Two named weather classes contain different numbers of equally likely cards. Must both classes have equal chances?',
    'No, count the cards','Yes, there are two names','Only the labels matter','Outcomes need not have equal mass.','Think about what is selected uniformly.'),
   [['Clear cards',2,5,8],['Total cards',10,20]],tData('Mark five clear.','Add more cloudy cards.',2,'Increase clear records.'),
   (a,b)=>{const n=10+10*b,m=2+3*a;return [{n,m},[['Clear',m],['Cloudy',n-m],['Chance of clear',100*m/n+'%']]];},
   'Gold diamonds denote clear skies and circles denote clouds. One card is selected uniformly from the whole set.',
   model+'These chances follow from a finite card model. The cards are not a weather forecast.',
   given('Three of ten equally likely cards are clear.',clearChance(30)),
   (i,r)=>{const n=i+2,x=n*(3+idx(i)),k=r?n:0;
     return story(`A uniform draw uses ${10*n+k} cards with ${x} clear. ${r?`Remove ${k} cloudy cards before drawing.`:'Keep all cards.'} The rest are cloudy.`,
       clearChance(10*x/n),num('Cloudy cards available?',10*n-x,'cards','Subtract retained clear cards from the retained total.','Only cloudy cards can be removed.'),chance(i));},
   ({n,m},u,k,intro)=>cap(n+' possible draws')+cards(n,m,u)+foot(m+' clear',intro));
 const ev=i=>Q(i,'What does expected yield summarize?',
   'A probability-weighted average','The guaranteed outcome of the next choice','The largest possible outcome',
   'Across many comparable independent choices the mean can approach this expectation. One realized value can differ.','Weight each outcome by its chance.');
 const forecast=x=>num('Expected images?',x,'images','Multiply each possible yield by its probability, then add.','Include cloud as well as clear sky.');
 const branch=(x,y,u,v=0)=>tagBox(74,177,185,79,'Plan',v)+
    arrow([265,204],[444,133],aqua,6)+arrow([265,230],[444,317],amber,6)+
    tagBox(468,95,247,72,x)+tagBox(468,281,247,72,y,1)+
    pulse(mix([268,205],[438,135],u),u,10,white);
 plan(22,'Mean return','Weight possible yields by their stated probabilities.',ev,
   Q(0,'A plan sometimes returns zero and sometimes ten. Must a single run return its mean?',
    'No, the mean may be unattainable','Yes, the mean is always observed','Only the larger value counts','The average can lie between possible outcomes.','Compare a single outcome with a long-run average.'),
   [['Clear probability','25%','50%','75%'],['Cloudy yield',0,4]],tData('Balance the weather.','Enable cloudy images.',2,'Favor clear conditions.'),
   (a,b)=>{const x=25*(a+1),v=4*b,t=(x*12+(100-x)*v)/100;
    return [{x,v,t},[['Clear yield',12],['Cloudy yield',v],['Expected',t+' images']]];},
   'Read the chance and yield on each branch. The expectation combines both branches.',
   model+'There are two exclusive weather states. Expected images equal the sum of probability times image count across the states.',
   given('The two equally likely yields are 10 and 2 images.',forecast(6)),
   (i,r)=>{const n=4+i,x=25+25*idx(i),k=r?2:0;
     return story(`Clear skies occur ${x}% of the time. Clear yield is ${n+8} images and cloudy yield ${n} images. ${r?'Remove 2 images from every outcome.':'Use both listed yields.'}`,
      forecast(n+8*x/100-k),frac('Chance of clouds?',100-x),ev(i));},
   ({x,v,t},u,k,intro)=>cap('Chance   ·   yield')+branch(x+'%   ·   12',(100-x)+'%   ·   '+v,u)+foot(t+' expected',intro));
 const utility=i=>Q(i,'Why apply utility to each outcome before weighting it?',
    'The value scale can be nonlinear','Only the average outcome is possible','Every value scale is linear',
    'The average utility of outcomes can differ from the utility of their average.','Look for changing value increments.');
 const useful=x=>num('Expected utility?',x,'utility units','Look up the utility of each outcome first. Multiply by its probability and add.','Use the utility table directly.');
 plan(23,'The first discovery','Distinguish expected output from expected utility under an explicit scale.',utility,
   Q(0,'An extra image scores less when the archive is already large. What changes?',
    'The marginal utility falls','The image count cannot grow','The weather changes','A smaller additional gain expresses diminishing marginal utility.','Compare increments on the value scale.'),
   [['Maximum images',4,9,16],['Scale','Image count','Square root']],tData('Use a larger outcome.','Change the utility rule.',2,'Increase the maximum.'),
   (a,b)=>{const v=a+2,x=v*v,y=b?v:x;return [{x,y},[['Equally likely yields','0 and '+x],['Utilities','0 and '+y],['Expected yield',x/2],['Expected utility',y/2]]];},
   'The two strips compare expected image count with expected utility in their own units. Only the value scale changes between matched cases.',
   model+'Each outcome has probability one half. The first rule values one utility unit per image. The second assigns the square root of image count, illustrating diminishing increments.',
   given('Equally likely outcomes have utilities 2 and 6.',useful(4)),
   (i,r)=>{const x=10+i,v=2+idx(i),p=r?.25:.5;
    return story(`Low yield has utility ${x}. High yield has utility ${x+4*v}. Chance of high is ${p*100}%. ${r?'Low is the only other outcome.':'Both outcomes are equally likely.'}`,
       useful(x+4*v*p),signed('Utility gain from low to high?',4*v,'utility units'),utility(i));},
   ({x,y,b},u,k,intro)=>cap(b?'Square root':'Image count')+dual(x/16,y/16,u,'Yield','Utility')+foot('Expected utility   '+y/2,intro));
 const defend=i=>Q(i,'How can two choices both follow a clear decision rule?',
   'Different utilities can rank the same options differently','Any preference must maximize image count','Probabilities change with preference',
   'Common probabilities do not require identical utility functions.','Inspect the value scales.');
 plan(24,'Two defensible plans','Compare a guaranteed outcome with an uncertain one under two utilities.',defend,
   Q(0,'A certain outcome has probability one. How is its expected utility found?',
    'Use its assigned utility','Halve its assigned utility','Use another plan’s utility','There is only one possible outcome.','Multiply by one.'),
   [['High probability','50%','60%','80%'],['Value scale','Image count','Square root']],tData('Try the middle probability.','Change only the utility.',2,'Raise the chance again.'),
   (a,b)=>{const p=[50,60,80][a],x=b?3:9,y=p*(b?4:16)/100;return [{p,x,y},[['A certain','9 images'],['B possible','0 or 16 images'],['A value',x],['B expected',y],['Preferred',x>y?'A':'B']]];},
   'A is certain. B gets sixteen images on success and none otherwise. Compare expected utility under each scale.',
   model+'Under image count the values are 0, 9 and 16. The square-root scale gives 0, 3 and 4. Both use the same probabilities.',
   given('A offers utility 3. B yields utility 4 with probability 60% and zero otherwise.',pick(0,'Which has greater expected utility?',.6)),
   (i,r)=>{const x=i+2,p=[50,60,80][idx(i)],k=r?10:0;
    return story(`Plan A gives ${9*x} images for certain. B yields ${16*x} with probability ${p-k}% and zero otherwise. ${r?'Raise this chance by 10 percentage points.':'Keep the chance.'} A separate value table assigns A utility 3 and the high and low B outcomes 4 and 0.`,
     forecastForB(16*x*p/100),pick(i,'Which gives more expected images?',9-16*p/100),pick(i+1,'Which gives greater expected utility in the table?',3-4*p/100),defend(i));},
   ({x,y,b,p},u,k,intro)=>cap('High chance   '+p+'%')+dual(x/(b?4:16),y/(b?4:16),u)+foot('A '+x+'   ·   B '+y,intro));
 function forecastForB(t){return given('For plan B.',forecast(t));}


 // A flag is evidence about the item. Its meaning depends on the population under observation.
 const base=i=>Q(i,'Why can many flags come from ordinary stars?',
   'Ordinary stars may be much more common','Every flag is correct','Only unusual stars are checked',
   'Even a small flag rate in a large ordinary group can generate many flags.','Compare the group sizes.');
 const posterior=x=>frac('Unusual share among flagged stars?',x);
 const branches=(v,u)=>plate(55,90,690,273)+series(2,j=>{
   const [n,h]=v[j],y=130+j*120;
   return tagBox(89,y,234,77,n+(j?' ordinary':' unusual'),j)+trail(335,y+39,166,u,colors[j])+tagBox(518,y,185,77,h+' flags',j);
 });
 plan(31,'A catalog of stars','Distinguish the proportion detected from the composition of detections.',base,
   Q(0,'Which denominator gives the share of unusual stars among flags?',
     'All flagged stars','All unusual stars','Only unflagged stars','The question conditions on receiving a flag.','Find the group after the word among.'),
   [['Unusual stars',10,20,40],['Ordinary stars',100,200]],tData('Add unusual stars.','Increase the ordinary group.',2,'Compare a richer survey.'),
   (a,b)=>{const x=10*2**a,y=100*(b+1),h=x*.8,z=y*.1;return [{x,y,h,z},[['Flagged unusual',h],['Flagged ordinary',z],['All flags',h+z],['Unusual among flags',fmt(100*h/(h+z))+'%']]];},
   'Follow both groups into the set of flagged records. The unusual flag rate is 80% and the ordinary rate is 10%.',
   model+'Compare counts in the flagged subset. The observed proportion depends on the starting group sizes as well as both flag rates. Rounded percentages use four decimal places.',
   given('Four unusual and six ordinary stars are flagged.',posterior(40)),
   (i,r)=>{const n=2+i,h=1+idx(i),x=5*n*h,y=10*n*(4-h);
    return story(`Of ${x} unusual stars, ${r?'80%':4*n*h} are flagged. Of ${4*y} ordinary stars, ${r?'10%':4*n*(4-h)} are flagged. Count each star once.`,
       num('Total flags?',16*n,'flags','Add the flagged counts from both source groups.','Use the rate within each source group.'),posterior(25*h),base(i));},
   ({x,y,h,z},u,k,intro)=>cap('Source classes   ·   flagged subset')+branches([[x,h],[y,z]],u)+foot('Flags   '+(h+z),intro));
 const frame=i=>Q(i,'What must match for retained and discarded descriptions to be complements?',
    'The same starting set and exhaustive categories','Different denominators','The same wording',
    'Each item must end in exactly one of the categories within the same set.','Check totals and overlap first.');
 const kept=x=>num('Images retained?',x,'images','From the shared total subtract images lost.','Include all removals once.');
 plan(32,'Two headlines','Translate equivalent gain and loss frames into counts.',frame,
   Q(0,'Out of one hundred images, twenty are lost and the rest kept. What is the complementary description?',
    'Eighty are kept','Twenty are kept','One hundred are lost','The two categories partition the full set.','Subtract the losses.'),
   [['Lost images',10,20,30],['Frame','Retained','Lost']],tData('Increase losses.','Switch the wording.',2,'Lose another ten.'),
   (a,b)=>{const x=10*(a+1);return [{x},[['All images',100],['Retained',100-x],['Lost',x],['Headline',b?x+' lost':100-x+' kept']]];},
   'The block composition is fixed when the headline changes. Compare the stated categories on one shared denominator.',
   model+'A frame changes description. Whether it changes anyone’s choice would require behavioral evidence.',
   given('Of 100 images, 30 are lost.',kept(70)),
   (i,r)=>{const n=5+i,x=n*10,y=n*(2+idx(i)),k=r?n:0;
    return story(`There are ${x} images. Initially ${y} are lost. ${r?`Recover ${k} of those images.`:'No images return.'} The other headline claims ${x-y+k+idx(i)-1} are kept.`,
     kept(x-y+k),pick(i,'How does the claimed count compare with actual retention?',idx(i)-1,['Too high','Too low','Matches']),frame(i));},
   ({b,x},u,k,intro)=>cap((b?x+' lost':100-x+' kept')+'   ·   of 100')+cards(10,10-x/10,u)+
    tag(400,302,'◇ 10 kept     ○ 10 lost')+foot(100-x+' retained',intro));
 const fast=i=>Q(i,'What is gained and lost by checking only one cue?',
   'Less inspection can omit useful information','All choices become optimal','The ignored cue becomes constant',
   'A shortcut may work well in some settings and fail when a neglected cue matters.','Ask when the omitted cue could reverse a decision.');
 const compareRule=i=>Q(i,'Does matching a single choice prove the two rules are identical?',
   'No, distinct rules can agree on that case','Yes, one match proves general equality','Yes, agreement proves equal effort',
   'A test that gives different predictions can separate the rules.','Seek a disagreement case.');
 plan(33,'One cue or two?','Test a one-feature heuristic against an additive rule.',fast,
   Q(0,'A quick rule checks only sharpness. A coverage change alone affects its decision how?',
    'It cannot change the choice','It always reverses the choice','It makes both sharpness values equal','The altered cue is ignored by definition.','List the consulted cues.'),
   [['B coverage',2,4,6],['Rule','Sharpness only','Add both']],tData('Increase B coverage.','Use both attributes.',2,'Increase coverage again.'),
   (a,b)=>{const y=2+2*a,x=6+2*b,z=4+y*b;return [{x,y,z},[['A sharpness, coverage','6, 2'],['B sharpness, coverage','4, '+y],['A score',x],['B score',z],['Choice',x===z?'Tie':x>z?'A':'B']]];},
   'Compare one-cue scores with the sums. Both rules prefer the larger score.',
   model+'The heuristic uses only sharpness. The second rule sums two equally weighted features. Neither is assumed universally best.',
   given('A has sharpness 6 and coverage 2. B has 4 and 6.',pick(1,'Which has the higher sum?',-2)),
   (i,r)=>{const x=8+i,y=idx(i)+1,k=r?2:1;
    return story(`A has sharpness ${x+2*k}, coverage 4. B has sharpness ${x}, coverage ${4+y}. The quick rule takes greater sharpness. The slower rule adds sharpness to ${k} times coverage.`,
     pick(i,'Quick choice?',1),pick(i+1,'Slower choice?',2-y),num('Slower score for B?',x+k*(4+y),'points','Add sharpness to weighted coverage.','Use the stated weight.'),compareRule(i));},
   ({x,y,z,b},u,k,intro)=>cap((b?'Add both scores':'Sharpness only')+'  ·  B coverage '+y)+dual(x/10,z/10,u)+foot('A '+x+'   ·   B '+z,intro));
 const reverse=i=>Q(i,'Why is the fraction flagged among unusual stars not enough?',
   'It omits flags from the ordinary group','It already gives every denominator','It counts only missed stars',
   'The reverse conditional asks about the composition of all flags.','Write one count for each flagged group.');
 const ordinary=x=>num('Ordinary stars flagged?',x,'stars','Apply the ordinary flag rate to the ordinary total.','Remove unusual stars from the population first.');
 plan(34,'The missing denominator','Recast a conditional probability headline as counts from both groups.',reverse,
   Q(0,'A headline says nearly all unusual stars are flagged. Does this mean nearly all flags are unusual?',
    'No, ordinary flags also matter','Yes, the fractions are identical','Yes, all catalog classes have equal sizes','These statements use different denominators.','Draw both source groups.'),
   [['Ordinary flag rate','1%','2%','4%'],['Unusual stars',10,20]],tData('Double ordinary flag rate.','Add unusual stars.',2,'Raise ordinary rate again.'),
   (a,b)=>{const n=10+10*b,h=.9*n,y=2**a;return [{n,h,y},[['Ordinary stars',100],['Unusual flags',h],['Ordinary flags',y],['Unusual among flags',fmt(100*h/(h+y))+'%']]];},
   'Ninety percent of unusual stars receive a flag. Frequency counts on the right belong to the same flagged population.',
   model+'The headline describes detection among unusual stars. To reverse the question, combine both flagged groups and divide unusual flags by that total.',
   given('Of 120 stars, 20 are unusual. At 2% ordinary flag rate, use the remaining group.',ordinary(2)),
   (i,r)=>{const n=5+i,h=1+idx(i),x=10*n*h,y=40*n*(4-h),k=r?2*n:0;
    return story(`A catalog contains ${x+y} stars, including ${x} unusual. Flag 80% of unusual stars and 20% of ordinary stars. ${r?`Then remove ${k} ordinary flags on review.`:'Keep every flag.'} Round percentages to four decimal places.`,
       given('Before review.',ordinary(.2*y)),posterior(100*8*h*n/(32*n-k)),reverse(i));},
   ({n,h,y},u,k,intro)=>cap('Unusual detection   90%')+branches([[n,h],[100,y]],u)+foot((h+y)+' flags',intro));


 // A deterministic teaching walk. Stop on the first sample at either bound.
 const total=v=>v.reduce((a,b)=>a+b,0);
 const walk=(v,t=Infinity,limit=v.length)=>{
   const z=[0];
   for(const x of v.slice(0,limit)){
     z.push(z.at(-1)+x);
     if(Math.abs(z.at(-1))>=t)break;
   }
   const s=z.at(-1),j=z.length-1;
   return {v,z,j,s,t,limit,label:Math.abs(s)<t?'Open':s>0?'A':'B'};
 };
 const samples=[[-2,1,-1,1,1,1,2,1],[-2,1,1,1,1,1,1,1],[-2,1,2,2,1,2,1,1]];
 const level=['Weak','Middle','Strong'];
 const replay=(v,t,u,limit=v.length)=>{
   const q=walk(v,t,limit),step=610/v.length;
   const value=x=>221-x*27;
   const pts=q.z.map((x,j)=>[97+step*j,value(x)]);
   return plate(48,71,704,301)+line([97,221],[712,221],edge,3)+
    (Number.isFinite(t)?[1,-1].map((d,j)=>line([97,value(d*t)],[712,value(d*t)],colors[j],4,'8 8')+tag(73,value(d*t)+10,names[j],colors[j])).join(''):'')+
    series(v.length,j=>line([97+step*(j+1),215],[97+step*(j+1),227],ice,3))+
    (limit<v.length?line([97+step*limit,88],[97+step*limit,350],white,4,'5 8'):'')+
    follow(pts,u,white)+pts.map((v,j)=>dot(v,j===q.j?1:0)).join('');
 };
 const walkNote='A deterministic signed trace illustrates evidence accumulation. Begin at zero. Add one signed sample at a time. A positive boundary selects A and a negative boundary selects B. Stop at the first sample reaching or crossing either bound. Actual decisions need not follow this rule.';
 const noise=i=>Q(i,'Why can a single reading mislead?',
    'Individual samples can favor the other side','Each reading is the final outcome','Evidence cannot have a negative sign',
    'One sample can oppose the direction of most later evidence.','Compare the first step with the full path.');
 const sumQ=x=>num('Final net evidence?',x,'evidence units','Add the signed samples once in order.','Negative steps reduce the sum.');
 const leader=(i,x)=>pick(i,'Which side leads?',x,['A','B','Tie']);
 plan(41,'The noisy trace','Accumulate signed observations without a stopping rule.',noise,
   Q(0,'A positive step follows a negative step. Does it necessarily put A ahead?',
    'No, the cumulative sum matters','Yes, only the last sign counts','Yes, both become positive','The earlier evidence may still outweigh the latest increment.','Compare magnitudes.'),
   [['Later evidence','Weak','Middle','Strong'],['Samples',3,5]],tData('Use the middle signal.','Observe two more samples.',2,'Strengthen later evidence.'),
   (a,b)=>{const v=samples[a].slice(0,3+2*b),r=walk(v);return [{v,r},[['Signed readings',v.join(', ')],['Running sum',r.z.join(', ')],['Net',r.s],['Leader',r.s===0?'Tie':r.s>0?'A':'B']]];},
   'A rise favors A and a fall favors B. The horizontal center is zero. Follow every step in order.',
   model+'This first exercise has no stopping boundary. Sum every signed increment. The weak, middle and strong sequences are fixed examples, not fitted participant data.',
   given('Readings are −2, +1, +3.',sumQ(2)),
   (i,r)=>{const n=i+2,d=idx(i)-1,k=r?2:0;
    return story(`Starting at zero, add readings ${-n}, ${n+d}, ${n} and ${-n+k}. ${r?'Remove 2 units of positive bias from the last reading.':'Use the readings directly.'} Positive favors A and negative favors B.`,
      sumQ(d),leader(i,d),signed('Net after the first step?',-n,'evidence units'),noise(i));},
   ({v,r,a},u,k,intro)=>cap(level[a]+'   ·   '+v.length+' samples')+replay(v,Infinity,u)+foot('Net   '+r.s,intro));
 const stop=i=>Q(i,'Why ignore later readings after this model chooses?',
   'The first crossing ends the decision','Later readings are always zero','Only the final reading can count',
   'The accumulator commits at the first crossing. Later samples do not alter that trial.','Find the earliest qualifying sample.');
 const response=(i,s)=>pick(i,'Model choice?',s,['A','B','Open']);
 const indexQ=x=>num('First crossing sample?',x,'sample number','Read the first sum at or beyond either boundary.','The initial zero is before sample one.');
 const result=r=>[['Running sum',r.z.join(', ')],['Samples used',r.j],['Choice',r.label]];
 plan(42,'Stop on crossing','Apply symmetric boundaries to a running total.',stop,
   Q(1,'A bound is three. The sum jumps from two to four. Did it cross?',
    'Yes, crossing includes overshoot','No, it must equal three exactly','Only if later evidence agrees','The rule accepts values at or beyond the boundary.','Check the direction of the jump.'),
   [['Boundary magnitude',2,3,4],['Sequence','Middle','Strong']],tData('Require more evidence.','Change the sequence.',2,'Increase the bound.'),
   (a,b)=>{const v=samples[b+1],r=walk(v,a+2);return [{v,r},[['Bounds','±'+(a+2)],...result(r)]];},
   'The top dashed line selects A and the lower line selects B. Follow the white trace only to the first crossing.',walkNote,
   given('Bounds are ±3. Readings are +1, +2, −5.',indexQ(2)),
   (i,r)=>{const n=i+4,k=idx(i),v=polarity(i),xs=[v*(n-k),v,v,-v*n],t=n;
    return story(`Start at zero with bounds ±${t-(r?1:0)}. ${r?'Increase their magnitude by 1 before sampling.':'Keep the bounds.'} Steps in order are ${xs.join(', ')}. Positive selects A and negative selects B.`,
      indexQ(k+1),response(i,v),num('Magnitude of accumulated evidence at stopping?',n,'evidence units','Use the sum up to the first qualifying sample only.','Check for overshoot.'),stop(i));},
   ({v,r,b},u,k,intro)=>cap((b?'Strong':'Middle')+'   ·   bounds ±'+r.t)+replay(v,r.t,u)+foot(r.label+'   ·   sample '+r.j,intro));
 const latency=i=>Q(i,'Why can response time vary with the same evidence path?',
    'Encoding or response delays can change','Every time change implies a new strategy','The recorded samples must change',
    'Nondecision time is part of the recorded total.','Separate sampling from other intervals.');
 const duration=x=>ms('Total recorded response time?',x,'Add other delays to time per sample times the number used.','Count only included samples.');
 plan(43,'Three pieces of time','Separate sampling time from preparation and response delays.',latency,
   Q(0,'The response mechanism takes longer but all evidence and thresholds match. Which part changed?',
    'Nondecision time','Number of evidence samples','The winning side','The response delay occurs outside accumulation.','Locate the extra time.'),
   [['Samples used',2,4,6],['Final response in ms',40,100]],tData('Take four samples.','Add response delay.',2,'Take two more samples.'),
   (a,b)=>{const n=2+2*a,y=40+60*b,t=80+n*50+y;
    return [{n,y,t},[['Preparation','80 ms'],['Sampling',n*50+' ms'],['Responding',y+' ms'],['Recorded',t+' ms']]];},
   'The three strips represent preparation, evidence and response from left to right. Every sample takes fifty milliseconds.',
   model+'This simple clock adds consecutive intervals without overlap. It does not time any action by the player.',
   given('Prepare for 80 ms, sample three times at 50 ms each, then respond in 40 ms.',duration(270)),
   (i,r)=>{const x=i+60,n=idx(i)+3,y=r?80:40;
     return story(`Preparation takes ${x} ms. The model uses ${n} samples at 50 ms each. Response takes ${y} ms. ${r?'Preparation and sampling overlap by 20 ms. Count the overlap only once.':'No intervals overlap.'}`,
      duration(x+50*n+y-(r?20:0)),ms('Sampling interval alone?',50*n,'Count every included sample.','Exclude preparation and response.'),latency(i));},
   ({n,y,t},u,k,intro)=>cap('Prepare   ·   sample   ·   respond')+tagBox(76,171,105,98,80)+tagBox(181,171,n*65,98,n*50,1)+
    tagBox(181+n*65,171,y*1.3,98,y,2)+trail(76,303,t*1.3,u)+foot(t+' ms total',intro));
 const caution=i=>Q(i,'Does a more cautious threshold guarantee a correct response on every noisy trace?',
   'No, the evidence can still point the wrong way','Yes, any extra sample ensures correctness','Yes, a higher boundary changes the truth',
   'A threshold changes stopping. The available evidence may remain misleading or end too early.','Distinguish this trace from an average tendency.');
 plan(44,'A noisy start','Replay one trace under two stopping policies.',caution,
   Q(1,'Raise the symmetric bounds on the same sequence. Can a new crossing occur earlier?',
    'No, a farther crossing must reach the nearer bound first','Yes, farther always means faster','Only if the sequence starts later',
    'A step crossing the larger boundary would also cross the smaller one on that step or earlier.','Compare threshold magnitudes.'),
   [['Evidence','Weak','Middle','Strong'],['Boundary',2,4]],tData('Use the middle trace.','Raise the threshold.',2,'Try stronger evidence.'),
   (a,b)=>{const v=samples[a],r=walk(v,2+2*b);return [{v,r},[['Target','A'],...result(r),['Result',r.label==='Open'?'Unresolved':r.label==='A'?'Correct':'Incorrect']]];},
   'The true side for these artificial records is A. Hold the readings fixed, then compare the two bounds.',
   walkNote+' Open means evidence ended before either crossing. Do not count an unresolved trace as a correct choice.',
   given('A first reading is −2, with bounds ±2.',response(0,-2)),
   (i,r)=>{const x=i+5,d=polarity(i),h=x+2,y=r?2:1,s=[-d*x,d*x,d*(h-y),d,d];
    return story(`Start at zero. Steps are ${s.join(', ')}. Compare bounds ±${x} and ±${h}. Positive selects A, negative B. Each step takes ${r?40:50} ms. Stop at first crossing.`,
     pick(i,'Lower-bound choice?',-d,['A','B','Open']),pick(i+1,'Higher-bound choice?',d,['A','B','Open']),
     ms('Additional sampling time at the higher bound?',(2+y)*(r?40:50),'Subtract first stopping positions before multiplying by the sampling interval.','Replay from zero for each bound.'),
     num('Magnitude at the first lower-bound crossing?',x,'evidence units','The first qualifying reading is included.','Start from zero.'),caution(i));},
   ({a,v,r},u,k,intro)=>cap(level[a]+'   ·   bounds ±'+r.t)+replay(v,r.t,u)+foot(r.label+'   ·   '+r.j+' samples',intro));


 // One control changes the evidence and another the available time. No real clock is sampled.
 const effort=i=>Q(i,'Why might a useful extra cue still be skipped?',
   'Its benefit can be smaller than its effort cost','More information must always lower accuracy','Any information is free',
   'A decision rule can compare expected improvement with cost on a shared scale.','Check what the extra computation costs.');
 const net=x=>signed('Net improvement after cost?',x);
 plan(51,'One more check','Trade expected gains against effort in a common score.',effort,
   Q(0,'An extra check adds four points at cost four. What is its net effect?',
    'Zero','Positive','Negative','Equal gains and costs cancel.','Subtract cost from benefit.'),
   [['Gain in points',2,4,6],['Effort cost',3,4]],tData('Increase benefit.','Raise the inspection cost.',2,'Try a stronger cue.'),
   (a,b)=>{const x=2+2*a,y=3+b;return [{x,y},[['Expected gain',x],['Effort cost',y],['Net change',x-y],['Favors extra check',yesNo(x>y)]]];},
   'A longer benefit bar does not guarantee improvement. Compare it with the effort cost in the same point units.',
   model+'Net improvement is the expected increase in score minus the cost of acquiring the extra information. An equality is a tie.',
   given('Gain is 8 points and cost is 3 points.',net(5)),
   (i,r)=>{const x=i+6,y=x+idx(i)-1,k=r?2:0;
    return story(`An extra check gains ${x+k} expected points for ${y} points of effort. ${r?'Add 2 points of setup cost.':'There is no setup cost.'}`,
      net(x-y),pick(i,'Which option scores higher?',x-y,['Check','Skip','Tie']),
      num('Total cost?',y+k,'points','Add all stated effort components.','Include setup if present.'),effort(i));},
   ({x,y},u,k,intro)=>cap('Expected change   ·   points')+dual(x/6,y/6,u,'Benefit','Effort')+foot('Net   '+(x-y),intro));
 const deadline=i=>Q(i,'What happens when this model reaches its deadline without a crossing?',
   'The trace remains unresolved','A is automatically correct','The clock silently restarts',
   'No forced guess is used. A response requires enough evidence before or at the deadline.','Look at the stopping policy.');
 const finish=(i,v)=>choose(i,'Is a decision reached in time?',['Yes','No','No deadline is stated'],v?0:1,
   'Compare the first crossing time with the inclusive deadline. An incomplete final sample is ignored.','Count only completed samples.');
 const deadlineNote='Each complete sample takes fifty milliseconds. The deadline includes its endpoint. The dashed vertical line marks the final allowed sample. There is no forced guess or additional delay.';
 plan(52,'Beat the deadline','Replay weak and strong evidence under a fixed time budget.',deadline,
   Q(0,'A final required sample completes exactly at this inclusive deadline. Is it usable?',
    'Yes','No','Only if it is negative','The last instant counts.','Read the inclusion rule.'),
   [['Evidence','Weak','Middle','Strong'],['Deadline in ms',200,350]],tData('Strengthen the signal.','Allow three more steps.',2,'Strengthen evidence again.'),
   (a,b)=>{const v=samples[a],limit=4+3*b,r=walk(v,3,limit);return [{v,limit,r},[['Signal',level[a]],['Available steps',limit],...result(r),['Elapsed',r.j*50+' ms']]];},
   'Hold the deadline fixed while stepping from weak to strong evidence. Then hold evidence fixed and extend the deadline.',
   walkNote+' '+deadlineNote,given('The first crossing is at 250 ms. Deadline is 250 ms.',finish(0,true)),
   (i,r)=>{const x=i+4,n=50*x+(idx(i)-1)*5,b=r?20:0;
    return story(`A trace first reaches its boundary on sample ${x}. Each sample takes 50 ms. The inclusive deadline is ${n+b} ms. ${r?'Use 20 ms for preparation first.':'Begin sampling immediately.'}`,
       ms('Time needed for a decision including preparation?',50*x+b,'Add sample duration and any preparation.','Count samples through crossing.'),
       finish(i,n>=50*x),num('Complete samples the budget allows?',Math.floor(n/50),'samples','Remove any preparation time before dividing by sample duration. Round down.','A partial sample cannot be used.'),deadline(i));},
   ({a,v,limit,r},u,k,intro)=>cap(level[a]+'   ·   '+limit*50+' ms')+replay(v,3,u,limit)+foot(r.label+' after '+r.j*50+' ms',intro));
 const trade=i=>Q(i,'What evidence helps compare a fast strategy with a careful one?',
    'Both errors and completed work in a common interval','Only the fastest single time','Only the total number of responses',
    'A speed gain may trade against a higher error rate. Compare both under a stated objective.','Match the time available.');
 const score=x=>num('Net score for A?',x,'points','Subtract the penalty on errors from points earned for correct choices.','Compute error count from total trials.');
 plan(53,'The same minute','Compare output and errors under an explicit performance metric.',trade,
   Q(0,'Two plans finish at different speeds. Can response time alone tell which makes fewer mistakes?',
    'No, inspect accuracy too','Yes, faster always means better','Yes, slower always means better',
    'The timing alone gives no error count.','Find evidence about successful choices.'),
   [['Errors in A',2,4,6],['Penalty per error',1,2]],tData('Increase errors.','Raise their penalty.',2,'Compare more errors.'),
   (a,b)=>{const d=2+2*a,k=1+b,x=20-d-d*k,y=14-k;
    return [{d,k,x,y},[['A correct of 20',20-d],['B correct of 15',14],['A net',x],['B net',y]]];},
   'One point is earned per correct response. Subtract the selected penalty for each incorrect response in the same minute.',
   model+'A completes twenty trials and B completes fifteen. This score rewards throughput and charges for errors. Other objectives can select a different policy.',
   given('A gets 16 correct and 4 incorrect. Earn one per correct and lose two per error.',score(8)),
   (i,r)=>{const n=i+10,h=idx(i)+1,k=r?2:1,x=n+4-h*(k+1),y=n-k-1;
    return story(`In one matched interval A completes ${n+4} trials with ${h} error${h===1?'':'s'} and B completes ${n} with 1 error. Earn 1 per correct trial and lose ${k} per error.`,
     score(x),pick(i,'Higher net score?',x-y),num('Correct choices by B?',n-1,'trials','Remove B errors from B attempts.','Use the same interval.'),trade(i));},
   ({d,k,x,y},u,j,intro)=>cap('Errors A '+d+'   ·   penalty '+k)+dual(x/20,y/20,u)+foot('A '+x+'   ·   B '+y,intro));
 const match=i=>Q(i,'Why compare the same difficulty mix before inferring a strategy difference?',
   'Easier trials can shorten an overall mean','Difficulty always changes strategy','A mean time directly measures shortcuts',
   'The observed average combines within-condition effects and the proportions of trial types.','Keep task composition constant.');
 const balanced=x=>ms('Mean time for A with an equal mix?',x,'Use equal weights for the two difficulty groups.','Average the two group times.');
 const speedQ=(i,d)=>pick(i,'Which is faster in the matched comparison?',-d,['A','B','Tie']);
 plan(54,'A fair comparison','Remove a difficulty imbalance from an apparent speed advantage.',match,
   Q(0,'A team gets more easy trials and responds faster overall. What comparison is most informative?',
    'Check times within each difficulty','Compare only team labels','Ignore the different trial counts',
    'Differences can arise from the task mix alone.','Stratify by difficulty.'),
   [['Easy share in A','25%','50%','75%'],['A delay in ms',0,40]],tData('Balance easy and hard.','Add a fixed delay.',2,'Give A more easy trials.'),
   (a,b)=>{const x=600-100*(1+a)+40*b+100,y=500;
     return [{x,y},[['A easy, hard in ms',(300+40*b)+', '+(700+40*b)],['B easy, hard in ms','300, 700'],['Observed A mean',x+' ms'],['Observed B mean','500 ms'],['Equal mix A',500+40*b+' ms']]];},
   'B always sees equal numbers of easy and hard trials. Change A’s mix and add a delay independently.',
   model+'Easy trials take 300 ms and hard trials 700 ms before delay. The observed mean weights each time by its group share. The matched mean uses equal weights in both groups.',
   given('A averages 300 ms on easy and 700 ms on hard trials.',balanced(500)),
   (i,r)=>{const x=250+i,d=(idx(i)-1)*10,y=x+d,k=r?20:0;
    return story(`A gets 75% easy trials, B gets 25%. A times are ${y+k} and ${y+200+k} ms for easy and hard. B times are ${x} and ${x+200} ms. ${r?'Subtract 20 ms of logging delay from both A times.':'Use the recorded times.'} Match them at equal proportions.`,
      balanced(y+100),speedQ(i,d),ms('Mean for A at its original mix after any correction?',y+50,'Weight easy three times as much as hard.','Use corrected durations.'),match(i));},
   ({x,y,a,b},u,k,intro)=>cap((a+1)*25+'% easy   ·   delay '+40*b+' ms')+dual(x/750,y/750,u)+foot('A '+x+' ms   ·   B '+y+' ms',intro));

})(typeof window==='undefined'?globalThis:window);
