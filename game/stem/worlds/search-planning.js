/* Search and Planning · U07-P01. Authored search graph examples. No compiler, code evaluation or external input. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A courier reaches a mountain station.|One trip still carries a parcel.|Another has already delivered it.|Can these visits share one state?',
  12:'A courier waits at the junction.|Two paths leave the station.|The battery may limit the choice.|Which moves can the courier take?',
  13:'The courier arrives at the summit.|A deadline appears in the contract.|Arrival alone might miss a condition.|What should the goal test check?',
  14:'An observatory needs a new lens.|Two routes cross the mountain.|A limited charge must cover every leg.|Which journey meets the delivery contract?',
  21:'Two discoveries await exploration.|A search keeps both on its frontier.|Choose where the next state leaves.|How does that change the route?',
  22:'A path circles back to camp.|The search sees an old location.|One policy remembers its earlier visits.|Which branches will it explore again?',
  23:'An expensive shortcut reaches the summit.|Another route still has unexplored stations.|Watch the running cost at each step.|When should we accept the destination?',
  24:'An overnight storm changes the terrain.|The stations stay exactly where they were.|Replay three policies on the same map.|Which costs and expansion counts change?',
  31:'One station looks close to the summit.|Another takes a wider path.|A greedy search follows the estimate.|What cost might that estimate miss?',
  32:'Two routes compete for attention.|Each has already spent some energy.|Add an estimate for the remaining trip.|Which frontier entry comes first?',
  33:'A guide offers remaining cost estimates.|Compare each with the cheapest real journey.|Inspect the direction of every error.|When does an estimate overpromise?',
  34:'A route planner needs a reliable guide.|Trace every path backward from the summit.|Compare the estimate against exact costs.|Which guide passes at every station?',
  41:'Each telescope has an observing window.|A request needs one free slot.|Combine the timing rules before choosing.|Which possibilities remain in its domain?',
  42:'A tentative booking looks promising.|The next request finds no opening.|The scheduler returns to an earlier decision.|Which choice should it reconsider?',
  43:'Two observers need the same instrument.|One has a fixed appointment.|Follow the consequences into nearby schedules.|What happens when a domain empties?',
  44:'Two launches request the same telescope.|Their observations must occupy separate slots.|A window closes before scheduling ends.|Which complete assignments still work?',
  51:'A rival chooses the second move.|Every branch ends in a score.|Trace the responses after each opening.|How many final outcomes can follow?',
  52:'An opponent tries to lower your score.|Inspect the weakest response to each move.|Compare the resulting guarantees.|Which opening survives the toughest reply?',
  53:'The opponent follows a random policy.|Each reply has its own chance.|Combine the outcomes using those chances.|What score should repeated play average?',
  54:'A new opponent joins the match.|One chooses the most damaging reply.|Another follows a known distribution.|Should the opening move stay the same?',
  61:'Clouds may cover the next exposure.|A sensor signals a clear sky.|Some readings have been wrong before.|How much should that signal change belief?',
  62:'Two plans compete for telescope time.|Clear weather rewards the longer exposure.|Clouds can make that choice costly.|Which plan offers greater expected utility?',
  63:'The telescope is already in position.|A fresh forecast changes its chances.|Moving to another target has a cost.|Which costs still affect the decision?',
  64:'A sky sensor revises the forecast.|The report is useful but imperfect.|Compare the remaining plans after switching costs.|Should tonight’s schedule change?'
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
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','sp'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#sp'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U07-P01-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Search and Planning',lines:lines[n].split('|'),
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
 const steel='#153151';
 const show=(x,intro)=>intro?'?':x;
 const tag=(x,y,t,c=white)=>guide(x,y,t,c);
 const codeLine=(x,y,t,c=white)=>'<text x="'+x+'" y="'+y+'" font-family="monospace" font-size="30" text-anchor="middle" fill="'+c+'">'+clean(t)+'</text>';
 const bus=(a,b,t,c=amber)=>arrow(a,b,c,5)+glyph(...mix(a,b,t),8,white);
 const led=(p,u,c=amber)=>mark(p,c)+pulse(p,u,20,c);
 const tData=(a,b,x,c)=>[[1,0,a],[1,1,b],[x,1,c]];

 const seqText=x=>x.join(', ');
 const units=(a,u)=>a+' '+u+(a===1?'':'s');
 const route=arr=>arr.join(' → ')||'Empty';
 const markYes=(i,ask,ok,why,hint)=>Q(i,ask,yesNo(ok),yesNo(!ok),'The rule is unspecified',why,hint);
 const cap=(text,y=46)=>tag(400,y,text,ivory);
 const out=(t,intro)=>tag(400,416,show(t,intro),amber);
 const inset=(x,y,name,value,c=aqua,w=218)=>plate(x-w/2,y-50,w,100,c)+tag(x,y-10,name,c)+codeLine(x,y+31,value,white);
 const trace=(y,u)=>line([106,y],[694,y],edge,3)+led([106+588*u,y],u);
 const sum=a=>a.reduce((x,y)=>x+y,0);
 const compare=(a,b)=>a>b?0:b>a?1:2;
 const more=['A','B','Tie'];
 const bit=b=>Number(Boolean(b));
 const hillscape=()=>region([[0,207],[115,139],[160,174],[326,71],[411,140],[546,103],[638,149],[710,120],[800,171],[800,449],[0,449]],'#2d6785','#16385a',2)+
   region([[0,317],[141,298],[268,353],[409,285],[566,318],[737,252],[800,273],[800,450],[0,450]],'#294f68','#0f2d43',2)+
   region([[282,99],[326,71],[365,103],[342,98],[320,108],[311,92]],'#5085a0','#416e89',1);
 const station=[[94,224],[371,139],[288,312],[517,312],[698,224]],ids='SABCG';
 const landEdges=[[0,1],[0,2],[1,4],[2,3],[3,4]];
 const costs=[[1,1,1,1,1],[1,2,7,1,1]];
 const names=['Unit costs','Steep ascent'];
 const arrowPath=(a,b,c,u)=>{
   const d=add(b,mul(a,-1)),z=mul(d,43/Math.hypot(...d));
   return bus(add(a,z),add(b,mul(z,-1)),u,c);
 };
 function terrain(moving,weights,u,title,footer,overlay=null){
   return hillscape()+cap(title)+landEdges.map(([a,b],i)=>{
     const from=station[a],to=station[b],hot=moving.includes(ids[a]+ids[b]),c=hot?amber:edge,
       [x,y]=mix(from,to,.5),dy=i===0||i===2?-39:34;
     return arrowPath(from,to,c,u)+badge([x,y+dy],weights[i],hot?ivory:white,22);
   }).join('')+station.map((p,j)=>badge(p,ids[j],moving.includes(ids[j])?amber:aqua,36)).join('')+
     (overlay||'')+plate(65,383,670,57,edge)+tag(400,423,footer,ivory);
 }
 const graphGuide='Every arrow is one directed move. S is the start and G the summit. Edge labels give costs in energy units. The short route follows S, A, G and the long route follows S, B, C, G.';
 const terrainText=w=>'S to A '+w[0]+', S to B '+w[1]+', A to G '+w[2]+', B to C '+w[3]+', C to G '+w[4];
 const direct=w=>w[0]+w[2],scenic=w=>w[1]+w[3]+w[4];
 const via=['Via A','Via B','Tie'];
 const least=(a,b)=>compare(b,a);


 // 1 · Define states, legal actions and a measurable completion condition.
 const stateRule=i=>Q(i,'When must two visits to one location be represented as different states?',
   'When a difference changes future actions or goal status','Whenever the clock display changes color','Only when a route is longer',
   'A useful state contains what matters to future transitions and success. Purely decorative details need no separate state.','Can the same next choice lead to different results?');
 const parcel=['Carrying','Delivered'];
 plan(11,'The courier’s state','Distinguish a position from the information needed to continue a delivery.',stateRule,
   Q(0,'If the goal requires a delivered parcel, can position alone distinguish a courier who still holds it?',
     'No','Yes','Only at a large station','A flag recording delivery may vary at the same position.','Compare the two visits with identical locations.'),
   [['Location','S','A','G'],['Parcel',...parcel]],[[2,0,'Reach G carrying the lens.'],[2,1,'Record its delivery.'],[1,1,'Return to A after delivery.']],
   (a,b)=>{const p='SAG'[a];return [{p},[['Location',p],['Delivery flag',parcel[b]],['State','('+p+', '+parcel[b]+')'],['Goal met?',yesNo(p==='G'&&b)]]];},
   'Compare the two summit visits. Then move away with the delivered flag still set.',
   'A state is a snapshot containing what a decision needs. Here a courier may return after delivering. Goal status requires being at G with delivery recorded. The location control selects recorded snapshots and does not simulate a move.',
   N('Four locations each allow both delivery states. How many distinct location and delivery pairs?',8,'states','Each position has two possible flag values.','Pair every position with each flag.'),
   (i,r)=>{const n=4+i,k=i%2?3:2;
     return story(`A log contains every combination of ${n} locations and ${k} cargo states. ${r?'Each combination also has 2 distinct battery modes that change legal actions.':'The battery is fixed.'} The decorative border varies but has no effect. Goal tests use the cargo value.`,
       N('Distinct decision states needed?',n*k*(r?2:1),'states','Combine independent location, cargo and relevant battery values.','Keep only variables that change future behavior.'),
       N('How many such states collapse into one fixed location label?',k*(r?2:1),'states','Hold one location constant and vary the other relevant fields.','How many distinct records can share that site?'),stateRule(i));},
   ({a,b,p},u,k,intro)=>hillscape()+cap('One courier   ·   two fields')+line([146,199],[654,199],edge,6)+
     series(3,j=>badge([146+254*j,199],'SAG'[j],a===j?amber:aqua,39))+
     led([146+254*a,124],u)+inset(214,337,'Location',p,aqua,256)+inset(581,337,'Parcel',parcel[b],ivory,291));
 const actionRule=i=>Q(i,'What determines an allowed move in this directed battery model?',
   'An outgoing arrow whose cost fits the remaining charge','Either direction of every connection','The smallest label anywhere on the map',
   'The transition must start here, follow its arrow and leave nonnegative charge.','Check source, direction and charge.');
 plan(12,'The junction','Test a candidate action against direction and available battery charge.',actionRule,
   Q(0,'An outgoing leg costs 3 and the courier has exactly 3 units. Is it feasible when zero remaining is allowed?',
     'Yes','No','Only if the destination is a goal','The courier can spend exactly the charge it has.','Test whether the cost exceeds charge.'),
   [['Charge',1,2,4],['Proposed path','S to A','S to B']],tData('Choose A with two units.','Try B instead.',0,'Reduce the charge before B.'),
   (a,b)=>{const charge=[1,2,4][a],c=costs[1][b],ok=c<=charge;
     return [{charge,c,ok},[['Initial state','S, '+units(charge,'unit')],['Leg cost',c],['Legal?',yesNo(ok)],['Result',ok?'AB'[b]+', '+units(charge-c,'unit'):'Move unavailable. Still at S.']]];},
   'Select an outgoing leg and lower the battery. A rejected proposal leaves the state unchanged.',
   graphGuide+' The courier may spend the whole charge. A search chooses among legal actions. Here the control tests just one candidate.',
   N('Charge 8, legal leg costs 5. Charge afterward?',3,'units','The cost is subtracted once.','Use the charge before moving.'),
   (i,r)=>{const n=2*i+4,c=i%2+2,j=n+1;
     return story(`Start at S with ${n} units. The only arrows are S to A costing ${c}, S to B costing ${j} and G to S costing 1. ${r?'Receive 2 extra units before moving.':'No recharge is available.'} A move may spend all remaining charge.`,
       N('Number of legal outgoing actions at S?',r?2:1,'actions','An incoming leg is not an action from S. Test both outgoing costs against current charge.','Account for any recharge first.'),
       N('Charge after taking S to A?',n+(r?2:0)-c,'units','Use the updated charge, then the leg cost.','Which leg was actually taken?'),actionRule(i));},
   ({charge,b,ok},u,k,intro)=>terrain('S'+'AB'[b],costs[1],u,'Charge   '+charge,'Try S → '+'AB'[b]+(intro?'':ok?'   ·   available':'   ·   blocked')));
 const goalRule=i=>Q(i,'Which goal test checks both location and a deadline allowing arrival at the deadline?',
   'At G and arrival ≤ deadline','At G or arrival ≤ deadline','Arrival < deadline regardless of location',
   'Both conditions must hold in the same state. Equality is allowed.','Check a punctual arrival at the wrong station.');
 plan(13,'Arrival by dusk','Separate a goal predicate from the path cost and verify an inclusive deadline.',goalRule,
   Q(0,'The goal requires G by tick 6. Is arriving at A on tick 4 sufficient?',
     'No','Yes','Only with a shorter route','Time alone cannot establish the required station.','Read both parts of the goal.'),
   [['Arrival tick',4,6,8],['Arrival at','A','G']],tData('Reach A at the deadline.','Reach G at that same tick.',2,'Compare a late arrival.'),
   (a,b)=>{const tick=4+2*a,ok=b&&tick<=6;
     return [{tick,ok},[['Required','G at or before tick 6'],['At G?',yesNo(b)],['In time?',yesNo(tick<=6)],['Goal met?',yesNo(ok)]]];},
   'Compare arrivals at exactly the deadline, then check a later arrival without changing the endpoint.',
   'This contract tests one recorded arrival. A valid route need not be the cheapest route. If arrival time changes which states count as goals, include that time or an equivalent quantity in the state.',
   Q(2,'Goal G by tick 6, observed G on tick 6. Outcome?','Goal met','Too late','Wrong location','By includes the boundary here.','Compare with the inclusive deadline.'),
   (i,r)=>{const n=i+8,a=n+(i%3-1),j=i%2===0;
     return story(`Reach G ${r?'strictly before':'by and including'} tick ${n}. A courier arrives at ${j?'G':'A'} on tick ${a}. Ticks are integers and the endpoint matters.`,
       N('Latest acceptable tick at G?',n-bit(r),'tick','For a strict deadline the last acceptable integer is one less.','Check the boundary wording.'),
       markYes(i,'Does the recorded arrival pass?',j&&(r?a<n:a<=n),'Check site and time together.','A correct time cannot fix the wrong endpoint.'),goalRule(i));},
   ({tick,b,ok},u,k,intro)=>cap('Deadline   ·   G by tick 6')+line([84,206],[716,206],edge,5)+
     series(5,j=>badge([84+158*j,206],2*j,j===3?amber:aqua,35))+line([558,244],[558,294],amber,4,'8 8')+
     led([84+79*tick,139],u)+tag(400,333,'Arrival   '+'AG'[b]+' at '+tick)+out(ok?'Contract met':'Contract missed',intro));
 const budgetRule=i=>Q(i,'How can a planner test a battery budget for a complete route with no recharge?',
   'Sum its leg costs and compare with available energy','Count the states regardless of edge costs','Check only the cost of the final arrow',
   'The path cost here is additive and all legs are positive. If the total fits, every earlier prefix also fits.','Track the energy spent over the whole path.');
 plan(14,'Deliver the lens','Specify a start, directed legal moves, a summit goal and a finite energy budget.',budgetRule,
   Q(0,'Must the route with fewer edges consume less energy?',
     'No, one expensive edge may dominate','Yes, in every weighted graph','Yes, if both paths end at G','A route’s cost is the sum of its edge weights.','Compare leg prices with leg counts.'),
   [['Initial energy',3,4,8],['Candidate','Via A','Via B']],tData('Try the shorter path.','Replay the longer route.',2,'Raise the energy budget.'),
   (a,b)=>{const limit=[3,4,8][a],w=costs[1],p=b?'SBCG':'SAG',total=b?scenic(w):direct(w);
     return [{limit,p,total},[['Start','S, carrying the lens'],['Goal','Deliver at G without running out of charge'],['Proposed route',route([...p])],['Leg costs',b?'2, 1, 1':'1, 7'],['Total cost',total],['Delivery feasible?',yesNo(total<=limit)]]];},
   'Hold the energy budget fixed while changing route. A proposed route is shown even when its last leg would be blocked.',
   graphGuide+' The courier starts at S with the lens, may deliver immediately on reaching G, has no recharge and may spend the last unit on arrival.',
   N('A complete path costs 2, 1 and 1. Minimum initial energy to finish?',4,'units','The energy for every leg must be available.','Add each cost once.'),
   (i,r)=>{const n=5+3*i,x=[2,n],y=[1,2,n-2],limit=n+(i%2?2:1),s=sum(x),t=sum(y)+(r?2:0);
     return story(`From S to G the only paths are via A with leg costs ${seqText(x)}, or via B with leg costs ${seqText(y)}. ${r?'A delay adds 2 energy units to the final B leg.':'No delay applies.'} Start with ${limit} units. Spend up to that amount, with no recharge.`,
       N('Energy needed via A?',s,'units','Sum the A route.','Identify its two legs.'),
       N('Energy needed via B?',t,'units','Account for any delay once.','Check whether the B total changes.'),
       N('How many routes satisfy the battery constraint?',bit(s<=limit)+bit(t<=limit),'routes','Test each complete path against the budget, allowing equality.','Count the passing paths rather than choosing only one.'),budgetRule(i));},
   ({limit,p,total},u,k,intro)=>terrain(p,costs[1],u,'Energy   '+limit,route([...p])+(intro?'':'   ·   '+(total<=limit?'feasible':'blocked'))));


 // 2 · A small graph search records the actual frontier, including improved entries.
 const policies=['Breadth first','Depth first','Uniform cost','Greedy','A-star'];
 const frontierRule=i=>Q(i,'What does the frontier contain during search?',
   'Discovered candidates still waiting for selection','Only the final route','Every possible state, including unseen ones',
   'Expanding a state generates candidates. Selection removes a waiting entry for testing and possible expansion.','Distinguish waiting states from expanded ones.');
 const priority=(m,g,h,serial)=>[serial,-serial,g,h,g+h][m];
 function search(w,policy,estimate){
   if(policy>=3&&!estimate)throw new Error("A heuristic search requires the current estimate table.");
   let serial=0,peak=1;
   const frontier=[],best=new Map(),expanded=[],frames=[];
   const add=(v,g,p)=>{
     if(best.has(v)&&(policy===0||policy===1||policy===3||g>=best.get(v)))return;
     const previous=frontier.findIndex(x=>x.v===v);
     if(previous!==-1)frontier.splice(previous,1);
     best.set(v,g);
     frontier.push({v,g,route:p,rank:priority(policy,g,estimate?estimate[v]:0,serial),serial:serial++});
     frontier.sort((x,y)=>x.rank-y.rank||x.serial-y.serial);
     peak=Math.max(peak,frontier.length);
   };
   add(0,0,'S');
   while(frontier.length){
     const current=frontier[0];
     frames.push({frontier:frontier.map(x=>ids[x.v]),costs:frontier.map(x=>x.g),expanded:expanded.slice(),p:current.route});
     frontier.shift();
     if(current.v===4)return {p:current.route,g:current.g,expanded,frames,peak};
     expanded.push(ids[current.v]);
     landEdges.forEach(([v,to],j)=>{if(v===current.v)add(to,current.g+w[j],current.route+ids[to]);});
   }
 }
 const searchNote=graphGuide+' A is generated before B. Selection tests for G before expanding successors, so G is not counted as expanded. Priority ties use the earliest waiting insertion. The frontier holds at most one entry per state. Uniform cost and A-star replace costlier routes and can reopen a cheaper state. The other policies keep the first discovery.';
 const searchRows=(s,w)=>[['Edges',terrainText(w)],['Expanded in order',seqText(s.expanded)],['Non-goal expansions',s.expanded.length],['Peak waiting states',s.peak],['Waiting before each selection',s.frames.map(f=>'['+seqText(f.frontier)+']').join(' → ')],['Accepted route',route([...s.p])],['Route cost',s.g]];
 const frontDrawing=(f,u,title,intro)=>cap(title)+tag(400,111,'Frontier   ·   next at left',aqua)+
   f.frontier.map((s,j)=>inset(400+(j-(f.frontier.length-1)/2)*253,209,s,'cost '+f.costs[j],j===0?amber:aqua)).join('')+
   trace(315,u)+tag(400,395,intro?'Waiting for selection':'Expanded   '+(seqText(f.expanded)||'none'),ivory);
 plan(21,'The waiting frontier','Compare queue and stack selection after expanding the same state.',frontierRule,
   Q(0,'A enters a first-in, first-out frontier before B. Which waits at the front?',
     'A','B','The larger cost','A queue selects the earliest waiting item.','Use the insertion order.'),
   [['Expansions completed',0,1,2,3],['Take from','Queue','Stack']],[[1,0,'Expand S with a queue.'],[1,1,'Replay with a stack.'],[2,1,'Continue one stack expansion.']],
   (a,b)=>{const f=search(costs[0],b).frames[a];
     return [{f},[['Generated first','S adds A then B. A adds G, B adds C and C adds G.'],['Already expanded',seqText(f.expanded)||'None'],['Frontier next first',seqText(f.frontier)],['Waiting count',f.frontier.length]]];},
   'Pause after the same number of expansions and compare the next entry. Every leg costs one unit.',
   'Breadth first selects the earliest waiting entry. Depth first here selects the most recent. Each starts with S alone. '+searchNote,
   Q(2,'After S generates A then B onto an empty stack, which is popped next?','B','A','S','B was placed on top.','Take the last insertion.'),
   (i,r)=>{const n=i*5+3;
     return story(`A frontier contains IDs ${n}, ${n+1}, ${n+2} in insertion order. A ${r?'stack':'queue'} selects one. That expansion adds ${n+3} then ${n+4}, both unseen. No candidate is a goal yet.`,
       N('ID selected first?',r?n+2:n,'ID','A stack chooses the last inserted item. A queue chooses the oldest waiting one.','Use the named policy.'),
       N('Next ID after adding both successors?',r?n+4:n+1,'ID','The two new candidates are most recent. Earlier entries remain available.','Preserve the two waiting entries.'),
       N('Total candidates now waiting?',4,'states','One candidate left and two arrived.','Count the frontier, excluding the expanded item.'),frontierRule(i));},
   ({f,b},u,k,intro)=>frontDrawing(f,u,b?'Stack   ·   newest first':'Queue   ·   oldest first',intro),true);
 const seenRule=i=>Q(i,'When is a repeated location alone an unsafe reason to discard an arrival?',
   'When another state variable changes the available moves','When the name is short','Whenever the map uses numbers',
   'Two arrivals can support different futures if they carry different relevant information. Even equal states may need a cheaper route retained.','Check equivalence before suppressing a visit.');
 plan(22,'The return loop','Contrast full duplicate-state checks with a depth-limited walk around a cycle.',seenRule,
   Q(0,'S has only one successor A and A leads only to S. With S already seen, should A enqueue S again in an unweighted reachability search?',
     'No','Yes','Only if S is a letter','The original state has already been discovered.','No other state information changes.'),
   [['Maximum depth',1,2,3],['Repeat rule','Allow repeats','Remember states']],tData('Permit a return to S.','Remember S before the return.',2,'Raise the depth limit.'),
   (a,b)=>{const walk='SASA'.slice(0,b?2:a+2);
     return [{walk},[['Graph','S → A and A → S'],['Accepted discoveries',route([...walk])],['Count including start',walk.length],['Unique states',2]]];},
   'Count accepted entries through the chosen depth. A repeated S has exactly the same future here.',
   'Only location matters and there is no goal or resource cost in this cycle demonstration. The start at depth zero counts. Remembering discoveries suppresses repeats. Without that rule the depth limit is essential.',
   N('Traverse S → A → S with a seen set. How many distinct states?',2,'states','The second S names the original state.','Count distinct labels.'),
   (i,r)=>{const n=i+5;
     return story(`A directed ring of ${n} distinct states has exactly one successor per state. A single walk takes ${r?2:1} complete laps and then 2 more edges. Include the initial state. Compare with stopping before any repeated discovery.`,
       N('Entries counted when repeats are allowed?',n*(r?2:1)+3,'entries','A full lap has one edge per state. Include the starting position.','Count edges traversed, then the initial entry.'),
       N('Accepted states when repeats are suppressed?',n,'states','The first full lap returns to the start.','Which distinct states can occur?'),seenRule(i));},
   ({walk,a,b},u,k,intro)=>cap('Depth limit   '+(a+1)+'   ·   '+(b?'remember':'repeat'))+
     badge([182,209],'S',amber,59)+badge([618,209],'A',aqua,59)+bus([254,163],[542,163],u)+bus([542,257],[254,257],u,aqua)+
     tag(400,350,'Accepted entries',ivory)+out(route([...walk]),intro));
 const costRule=i=>Q(i,'When does uniform-cost search accept the goal on this finite graph with positive edges?',
   'When the goal is selected at minimum accumulated cost','When the first goal edge is generated','Only after expanding every reachable state',
   'An expensive goal can wait while cheaper paths are explored. Selecting the minimum-cost frontier entry finalizes its cost here.','Distinguish generating a goal from selecting it.');
 plan(23,'Wait for the cheaper route','Trace accumulated cost and replace an early goal proposal with a less expensive one.',costRule,
   Q(0,'A goal with cost 8 waits beside a candidate costing 2. What should uniform-cost search select next?',
     'The cost 2 candidate','The first goal','Neither until estimates arrive','This policy uses accumulated cost alone.','Choose the smallest waiting cost.'),
   [['Search point','After S','After A','At goal selection'],['Terrain',...names]],tData('Generate G from A.','Replay on a steep ascent.',2,'Wait for the final selection.'),
   (a,b)=>{const w=costs[b],s=search(w,2),f=s.frames[[1,2,s.frames.length-1][a]];
     return [{w,f},[['Edges',terrainText(w)],['Compared frontier',f.frontier.map((v,j)=>v+' '+f.costs[j]).join(', ')],['Next state',f.frontier[0]],['Selected cost',f.costs[0]],['Expanded',seqText(f.expanded)]]];},
   'Compare the price of G when first generated from A with the price when selected. The highlighted route reaches the next frontier entry.',
   searchNote,
   N('An existing goal costs 9. A waiting node at 3 reaches it for 2 more. Improved goal cost?',5,'energy units','The alternative costs three plus two.','Compare complete paths.'),
   (i,r)=>{const n=2+3*i,j=i%2?3:7,t=r?5:4;
     return story(`S has exactly two routes to G. Via A the first cost is ${n} and the final leg costs ${j}. Via B the first cost is ${n+1} and ${r?'two final legs cost 2 and 3':'the final leg costs 4'}. Uniform-cost search uses positive costs with goal test on selection.`,
       N('First generated goal cost?',n+j,'energy units','A is chosen before B because its initial accumulated cost is smaller.','Trace from S through A.'),
       N('Accepted goal cost?',n+Math.min(j,1+t),'energy units','The selection rule compares full route costs.','Compare both totals.'),
       choose(i,'Accepted route?',via,least(j,1+t),'The lower total identifies the cheaper available route.','Account for the S-to-B cost.'),costRule(i));},
   ({f,w,a,b},u,k,intro)=>terrain(f.p,w,u,names[b]+'   ·   '+['after S','after A','selection'][a],f.frontier.map((s,i)=>s+'   '+f.costs[i]).join('     /     ')));
 const expansionRule=i=>Q(i,'What does counting expanded non-goal states tell us?',
   'How often successors were generated before accepting the goal','Always the returned path cost','Only the number of stored goal states',
   'Search effort and returned path cost answer different questions. Selection of G ends these runs before generating successors.','Track work done outside the final route too.');
 plan(24,'After the storm','Replay breadth first, depth first and uniform cost under equal and unequal movement costs.',expansionRule,
   Q(2,'When every move has cost one, which search guarantees a fewest-leg route in this finite graph?',
     'Breadth first','Depth first for every order','The first path written down','Breadth first processes consecutive depths in order.','Look for a queue that respects depth.'),
   [['Policy',...policies.slice(0,3)],['Terrain',...names]],[[0,1,'Replay breadth first with unequal costs.'],[1,1,'Compare depth first.'],[2,1,'Compare uniform cost.']],
   (a,b)=>{const w=costs[b],s=search(w,a);return [{w,s},searchRows(s,w)];},
   'Pin one policy and compare route cost, peak waiting states and expansion count for identical terrain.',
   searchNote+' Breadth first uses a queue, depth first uses a stack and uniform cost selects the cheapest accumulated path. The maximum includes the starting frontier.',
   N('On S → A → G only, how many non-goal states are expanded before accepting G?',2,'states','Expand S and A, then select G.','Count only states used to generate successors.'),
   (i,r)=>{const n=5+2*i,w=[1,2,n,1,r?2:1],s=search(w,2),f=search(w,0),unit=search(costs[0],2);
     return story(`Only these edges exist. ${terrainText(w)}. Generate A before B. Select goals on removal. Count non-goal expansions only. Uniform cost replaces more expensive waiting paths and breaks ties by insertion. Breadth first keeps the first route to each state. Compare a replay setting every edge to 1.`,
       N('Breadth-first cost on the weighted map?',f.g,'energy units','The shorter route goes through A.','Queue order is determined by depth.'),
       N('Uniform-cost route cost on the weighted map?',s.g,'energy units','Follow accumulated costs and update G when a cheaper route appears.','Compare both complete totals.'),
       N('Weighted uniform-cost expansions?',s.expanded.length,'states','Count every selected state before the goal.','Include S and any branch explored before the final route.'),
       N('Unit-cost uniform-cost expansions?',unit.expanded.length,'states','The earlier G entry wins the equal-cost tie with C.','Trace S, then both depth-one nodes.'),expansionRule(i));},
   ({s,w,a,b},u,k,intro)=>terrain(intro?s.frames[Math.floor(u*(s.frames.length-1))].p:s.p,w,u,policies[a]+'   ·   '+names[b],intro?'Compare waiting states':s.g+' cost    /    '+s.expanded.length+' expanded'));


 // 3 · Heuristic priorities and an independent reverse-cost audit.
 const greedyRule=i=>Q(i,'What priority does greedy best-first search use?',
   'The estimated cost from this state to the goal','The cost already paid','The number of records in the frontier',
   'Greedy search minimizes the remaining estimate h. It can overlook an expensive route already taken.','Which part of total cost is missing?');
 const guides=[[2,1,2,1,0],[4,7,2,1,0],[4,7,5,1,0]];
 const estimates=h=>'S '+h[0]+', A '+h[1]+', B '+h[2]+', C '+h[3]+', G '+h[4];
 plan(31,'A tempting shortcut','Separate proximity estimates from accumulated energy in greedy search.',greedyRule,
   Q(1,'A has h = 1 and B has h = 3. Which has priority in greedy best-first search?',
     'A','B','Neither until g is supplied','A has the smaller remaining estimate.','Ignore the energy already spent.'),
   [['Estimate at A',1,2,6],['Estimate at B',2,1]],tData('Compare a tie at two.','Change B to one.',2,'Raise the A estimate.'),
   (a,b)=>{const h=[2,[1,2,6][a],b?1:2,1,0],w=costs[1],s=search(w,3,h);
     return [{h,w,s},[['Estimates',estimates(h)],...searchRows(s,w)]];},
   'Choose how close each branch looks before searching. Compare the resulting route and its actual cost.',
   searchNote+' Greedy selects minimum h and ignores cost already spent in its ranking. h(G) is zero. Equal estimates at A and B favor A because it arrives first.',
   Q(1,'A has cost 9 and h 2. B has cost 1 and h 5. Which does greedy choose?','A','B','Tie','A has the smaller remaining estimate.','Use h alone.'),
   (i,r)=>{const n=4+3*i,h=i%2?3:1,x=n+(r?2:0),y=n+1;
     return story(`The only waiting branches are A with paid cost ${x}, h = ${h}, and B with paid cost ${y}, h = 2. ${r?'A further 1 unit is added to the estimate at A before selection.':'No estimate changes.'} Greedy best first breaks ties in favor of A.`,
       Q(i,'Which branch comes first?',h===1?'A':'B',h===1?'B':'A','No branch can be chosen','Compare estimates and apply the tie rule.','Add any change to h before ranking.'),
       N('Paid cost attached to that selected branch?',h===1?x:y,'energy units','Retrieve g from the selected branch. It did not set the greedy priority.','Separate g from h.'),greedyRule(i));},
   ({s,h,w},u,k,intro)=>terrain(intro?'S':s.p,w,u,'Greedy   ·   A '+h[1]+'   /   B '+h[2],intro?'Compare estimates':'Cost   '+s.g));
 const astarRule=i=>Q(i,'Which quantity sets the priority of an A-star frontier entry?',
   'Paid cost g plus remaining estimate h','Only the estimate h','Paid cost g minus estimate h',
   'The total estimate f combines the price of reaching a state with an estimated remaining price.','Both terms have cost units.');
 plan(32,'What the detour costs','Compare the A-star total estimate with greedy and uniform-cost priorities.',astarRule,
   Q(0,'A cost 3 to reach and h is 4. What is A’s A-star priority?',
     '7','4','1','The two terms add.','One represents past cost and one estimates the future.'),
   [['Estimate at A',1,3,7],['Policy','Greedy','A-star']],tData('Set A to three.','Compare A-star on the same map.',2,'Use the exact A estimate.'),
   (a,b)=>{const w=costs[1],h=[2,[1,3,7][a],2,1,0],s=search(w,3+b,h),r=[h[1]+b,h[2]+2*b];
     return [{h,s,r},[['Estimates',estimates(h)],['First priorities','A '+r[0]+', B '+r[1]],...searchRows(s,w)]];},
   'Trace the two entries after expanding S. Compare the first priority order and total route energy.',
   searchNote+' Greedy uses h. A-star uses f = g + h, with g the paid path cost. These nonnegative estimates never exceed remaining cost. The final goal is accepted when selected, including after a cheaper replacement.',
   N('A has g = 3, h = 5 and B has g = 1, h = 6. What is the lowest f?',7,'energy units','The two totals are eight and seven.','Sum each pair before comparing.'),
   (i,r)=>{const n=3*i+5,h=i%3+1,g=n+2,x=n+h+(r?2:0),y=g+1;
     return story(`A has g = ${n} and h = ${h}. B has g = ${g} and h = 1. ${r?'A detour raises g at A by 2 before ranking.':'Use these values directly.'} Choose the smaller A-star priority or report a tie.`,
       N('Final f at A?',x,'energy units','Add the updated paid cost and remaining estimate.','Include any detour in g.'),
       N('Final f at B?',y,'energy units','Only B’s own costs count.','Compute both terms in the same units.'),
       choose(i,'Lower f?',more,least(x,y),'Rank by the two final sums.','Compare for equality too.'),astarRule(i));},
   ({h,r,b},u,k,intro)=>cap(b?'A-star   ·   g + h':'Greedy   ·   h')+series(2,j=>{
     const x=216+j*368;return inset(x,143,j?'B':'A','g '+(j+1)+'   h '+h[j+1],j?amber:aqua,284)+bus([x,204],[x,272],u)+
       inset(x,341,'Priority',show(r[j],intro),ivory);
   }));
 const admissibleRule=i=>Q(i,'When is a nonnegative cost estimate admissible in this finite route model?',
   'It never exceeds the cheapest remaining cost at any state','It is correct on average','It overestimates only on unlikely paths',
   'A single overestimate violates the lower-bound condition. The goal has no remaining cost and therefore requires zero.','Check every state including G.');
 const truth=w=>[Math.min(direct(w),scenic(w)),w[2],w[3]+w[4],w[4],0];
 const meter=(x,y,v,n,c)=>panel(x,y,388,58,edge,navy,9)+(v?panel(x,y,388*v/n,58,c,glass,9):'')+tag(x+445,y+40,v,c);
 plan(33,'An honest estimate','Audit a proposed lower bound against the true minimum remaining cost.',admissibleRule,
   Q(2,'At one state the cheapest completion costs 5. Does h = 6 satisfy the lower-bound requirement there?',
     'No','Yes','Only for a long route','The estimate exceeds the cheapest completion by one.','Compare to the cheapest remaining route.'),
   [['Check state','A','B','G'],['Guide','Exact','Add one here']],tData('Check B.','Raise just that estimate.',2,'Test the goal itself.'),
   (a,b)=>{const j=[1,2,4][a],actual=truth(costs[1])[j],guess=actual+b;
     return [{actual,guess,j},[['Edges',terrainText(costs[1])],['State',ids[j]],['Remaining cost',actual],['Estimate',guess],['Bound holds here?',yesNo(guess<=actual)]]];},
   'Compare the estimate to the minimum energy still needed. An admissible guide must pass everywhere.',
   graphGuide+' The goal itself has remaining cost zero. The displayed exact guide is computed by comparing the two possible continuations at S and summing the single available path at each other state.',
   N('An estimate at G must be nonnegative and at most the remaining goal cost. What value fits?',0,'energy units','No moves remain at a goal.','The allowed range has one value.'),
   (i,r)=>{const n=4*i+6,h=n+i%3-1,exact=n-bit(r);
     return story(`From X, one completion costs ${n} units and another costs ${n+3}. ${r?'A newly available third completion costs '+(n-1)+'.':'There are no other completions.'} The proposed estimate at X is ${h}.`,
       N('Cheapest remaining cost?',exact,'energy units','Include every available route.','Choose the least of the stated costs.'),
       N('Estimate minus exact cost?',h-exact,'energy units','A positive difference indicates an overestimate.','Subtract in the requested order.'),
       markYes(i,'Does the bound hold at X?',h<=exact,'Equality is allowed.','Compare the estimate with the updated minimum.'),admissibleRule(i));},
   ({j,b,actual,guess},u,k,intro)=>cap('At '+ids[j]+'   ·   '+(b?'extra unit':'exact guide'))+tag(151,172,'Exact',aqua)+tag(151,286,'Estimate',amber)+
     meter(258,132,actual,8,aqua)+meter(258,246,guess,8,amber)+trace(360,u)+out(guess<=actual?'Passes here':'Exceeds cost',intro));
 const allBounds=i=>Q(i,'Can one excessive estimate be ignored if the returned route happens to be optimal?',
   'No, admissibility still fails','Yes, any successful search proves the guarantee','Yes, except at the start',
   'A route can be optimal by coincidence. A guarantee on every state is stronger than one successful run.','Separate the result from the condition.');
 const guideTitles=['Loose guide','Tight guide','Raised B'];
 plan(34,'A guide for every station','Compare estimates against exact remaining costs and replay different selection policies.',allBounds,
   Q(2,'A proposed guide is exact everywhere except at one station where it is too high. Is it admissible?',
     'No','Yes','Only if h at the start is zero','It violates the condition at the station with an overestimate.','All states must pass.'),
   [['Guide',...guideTitles],['Search','Greedy','A-star']],[[0,1,'Replay A-star with the loose guide.'],[1,1,'Compare an exact guide.'],[2,1,'Inspect an overestimate at B.']],
   (a,b)=>{const h=guides[a],w=costs[1],exact=truth(w),s=search(w,b?4:3,h),bad=ids.split('').filter((_,j)=>h[j]>exact[j]);
     return [{s,h,w},[['Proposed h',estimates(h)],['Exact remaining',estimates(exact)],['Overestimates',seqText(bad)||'None'],...searchRows(s,w)]];},
   'Compare all five remaining costs. Then replay both search policies with no change to the arrows or weights.',
   searchNote+' The raised estimate at B exceeds the true cost there. An inadmissible guide removes an optimality guarantee even when this particular run remains optimal. A-star uses g + h. Greedy uses h only.',
   N('For S → G costing 9 or S → B → G costing 2 then 3, what is the largest admissible h at S?',5,'units','A lower bound cannot exceed the cheaper total of five.','Check both complete paths.'),
   (i,r)=>{const n=5+3*i,x=n+1,y=n+(r?3:0),b=y-2,hA=x+(i%2),hB=b+(r?i%2:0),bad=bit(hA>x)+bit(hB>b);
     return story(`Edges are S → A costing 1, A → G costing ${x}, S → B costing 3, B → G costing ${b}. Proposed h is S 0, A ${hA}, B ${hB}, G 0. Test every state and compare full routes.`,
       N('Cheapest cost from S?',Math.min(1+x,3+b),'units','Sum each full route before comparing.','Keep S-to-branch costs separate from the estimate there.'),
       N('Number of states with an overestimate?',bad,'states','Compare with the actual remaining cost at each state, excluding cost already paid.','Check A and B against their own final edges.'),
       markYes(i,'Is this guide admissible?',bad===0,'Every estimate must be a lower bound.','One failure is sufficient.'),allBounds(i));},
   ({s,w,a,b},u,k,intro)=>terrain(intro?'S':s.p,w,u,guideTitles[a]+'   ·   '+policies[b+3],intro?'Audit h at every site':'B estimate   '+guides[a][2]+'    /    exact   2'));


 // 4 · Domains are actual slot sets. Search records failed branches separately.
 const domainRule=i=>Q(i,'A request must satisfy two timing rules. Which slots can remain in its domain?',
   'Only slots allowed by both rules','Every slot allowed by either rule','Only slots that violate both rules',
   'A domain is a set of possible values. Each simultaneous requirement can remove candidates.','Use the intersection of the allowed sets.');
 const windowSlots=[1,2,3,4];
 function slotRow(name,y,allowed,u,active=false){
   return tag(108,y+10,name,ivory)+windowSlots.map((n,j)=>{
     const p=[249+j*142,y],on=allowed.includes(n);
     return badge(p,n,on?aqua:edge,37)+(on?line([p[0]-23,y+47],[p[0]+23,y+47],aqua,6):
       line([p[0]-22,y+47],[p[0]+22,y+47],rose,4,'5 6')+line([p[0]+31,y-38],[p[0]+46,y-22],rose,4)+line([p[0]+31,y-22],[p[0]+46,y-38],rose,4))+(active&&on?pulse(p,u,40):'');
   }).join('');
 }
 const fmtSet=x=>x.length?'{'+seqText(x)+'}':'Empty';
 plan(41,'The observing window','Filter possible telescope start times with simultaneous unary constraints.',domainRule,
   Q(0,'Allowed times are 1, 2 and 3. Only even times work. What remains?',
     'Slot 2','Slots 1 and 3','All three','Two is the only even number in the domain.','Keep candidates satisfying both requirements.'),
   [['Earliest slot',1,2,3],['Other rule','Even slots','Odd slots']],tData('Move the earliest start to two.','Apply odd slots instead.',2,'Advance the earliest start.'),
   (a,b)=>{const first=windowSlots.filter(k=>k>a),second=windowSlots.filter(k=>k%2===b),keep=first.filter(k=>second.includes(k));
     return [{first,second,keep},[['Earliest rule',fmtSet(first)],['Parity rule',fmtSet(second)],['Remaining domain',fmtSet(keep)],['Choices',keep.length]]];},
   'Compare the solid underlines in both rows. A cross beside a slot means it is unavailable under that rule.',
   'Each slot is one potential start for a single fixed-duration request. Meeting the earliest time is allowed. Even numbers divide into pairs with no remainder. Odd numbers do not.',
   N('Candidates 1 through 5. At least 2 and strictly before 4. How many remain?',2,'slots','Only two and three meet both conditions.','Test equality at each end.'),
   (i,r)=>{const n=5+i*3,k=3+i%2;
     return story(`Request A can use any integer slot from ${n} through ${n+k}, inclusive. It must also start ${r?'strictly after':'at or after'} slot ${n+1}.`,
       N('Earliest remaining slot?',n+1+bit(r),'slot','An exclusive lower boundary removes the boundary itself.','Which comparison is strict?'),
       N('Domain size?',k-bit(r),'slots','Count all integers in the intersection.','Include the final slot.'),domainRule(i));},
   ({first,second,keep},u,k,intro)=>cap('Available starts')+slotRow('Start',136,first,u,true)+slotRow('Parity',290,second,u)+out('Choices   '+fmtSet(keep),intro));
 const backRule=i=>Q(i,'A tentative choice leaves the next required variable with no possible value. What should simple backtracking do?',
   'Undo the tentative choice and try another','Accept the incomplete assignment','Remove the constraint permanently',
   'An empty domain rules out the current branch. Undo changes made for that branch before exploring an alternative.','What earlier choice could remove the conflict?');
 function backtrack(A,B){
   const tried=[];
   for(const a of A){
     tried.push(a);
     const b=B.find(x=>x!==a);
     if(b!==undefined)return {tried,pair:[a,b]};
   }
   return {tried,pair:null};
 }
 plan(42,'Undo a booking','Follow the first consistent assignment and count failed trials before backtracking.',backRule,
   Q(1,'A and B need different slots. A can use 1 or 2, B only 1. Can A stay in slot 1?',
     'No','Yes','Only if B is assigned second','A at one leaves B no alternative.','Check B’s domain.'),
   [['A trial order','1 then 2','2 then 1','1 only'],['Only slot for B',1,2]],tData('Try two before one.','Fix B at two.',2,'Allow A only one choice.'),
   (a,b)=>{const A=[[1,2],[2,1],[1]][a],B=[b+1],s=backtrack(A,B);
     return [{A,B,...s},[['A attempts',seqText(s.tried)],['B available',fmtSet(B)],['Rejected A choices',s.tried.length-bit(s.pair)],['First solution',s.pair?'A '+s.pair[0]+', B '+s.pair[1]:'None']]];},
   'Try A in the listed order. When B cannot be assigned, undo A before testing the next slot.',
   'The two requests are mandatory and cannot occupy the same slot. This example tries the first A candidate before checking B. It stops at the first complete assignment or after exhausting A.',
   N('Try A in order 2 then 4. B requires 2 and cannot overlap. Which slot finally works for A?',4,'slot','The first attempt conflicts. The next is distinct.','Undo the failed value.'),
   (i,r)=>{const n=i*4+5,A=[n,n+1,n+2],B=[i%2?n+1:n],blocked=r?n:-1,ok=A.find(x=>x!==blocked&&x!==B[0]);
     return story(`A tries slots ${seqText(A)} in order. B requires ${B[0]}. They must differ. ${r?'Slot '+blocked+' is also closed for A only. Test that closure after each attempted assignment.':'There are no closures.'} Count an A attempt whenever the next listed value is tried.`,
       N('First successful slot for A?',ok,'slot','Reject every closed or conflicting candidate before accepting a pair.','Try candidates in listed order.'),
       N('Failed A attempts before success?',A.indexOf(ok),'attempts','Count attempted values before the first successful one.','A candidate failing two checks is still one attempt.'),backRule(i));},
   ({A,B,pair},u,k,intro)=>cap('Try A   '+route(A))+slotRow('A',133,A,u,true)+slotRow('B',283,B,u)+out(pair?'First pair   '+seqText(pair):'No solution',intro));
 const propRule=i=>Q(i,'When does a value lose support under a binary constraint?',
   'No current value of the other variable is compatible','The other variable has more than one value','A larger value exists elsewhere',
   'A value remains supported if at least one compatible neighbor exists. Local support by itself does not guarantee a global solution.','Test every available partner before removing a value.');
 const propagate=(A,B,prior)=>A.filter(a=>B.some(b=>prior?a<b:a!==b));
 plan(43,'Follow the constraint','Remove unsupported values and distinguish local support from a complete solution.',propRule,
   Q(2,'A and B must differ. B is fixed at 2. Which value cannot stay in A’s domain?',
     '2','1','3','A at two has no compatible assignment to B.','Find the only forbidden equality.'),
   [['B availability','2 only','2 or 3','1 only'],['Constraint','A differs from B','A before B']],tData('Permit two alternatives for B.','Require A before B.',2,'Close the later B slots.'),
   (a,b)=>{const A=[1,2,3],B=[[2],[2,3],[1]][a],keep=propagate(A,B,b);
     return [{B,keep},[['Original A',fmtSet(A)],['Available B',fmtSet(B)],['A with support',fmtSet(keep)],['Values removed',A.length-keep.length],['Compatible pair exists?',yesNo(keep.length)]]];},
   'Apply one directed revision of A using all available B values. Check what happens when no candidate survives.',
   'Only A is revised here. “Before” is strictly earlier. With exactly two variables and this one constraint, a supported A value witnesses a feasible pair. Larger problems can require additional propagation or search.',
   N('A can be 1, 2 or 3. A must precede B, and B can be 2 or 3. How many A values survive?',2,'values','One has a supporting two or three. Two has a supporting three.','Try the latest allowed B.'),
   (i,r)=>{const n=5+4*i,m=i%2+1,A=[n,n+1,n+2,n+3],B=r?[n+m,n+m+1]:[n+m],left=propagate(A,B,true);
     return story(`A can be ${seqText(A)}. B can use ${seqText(B)}. Require A strictly before B. Revise A only, retaining each A that has some compatible B.`,
       N('Greatest supported A?',left.at(-1),'slot','An A must fit before at least one possible B.','Inspect the latest B value.'),
       N('Number of A values removed?',A.length-left.length,'values','Discard each candidate with no supporting B.','One compatible B is enough.'),propRule(i));},
   ({B,keep,b},u,k,intro)=>cap(b?'A must be earlier':'A must differ')+slotRow('B',136,B,u,true)+slotRow('A',282,intro?[1,2,3]:keep,u)+out('Survivors   '+fmtSet(keep),intro));
 const assignmentRule=i=>Q(i,'When are two mandatory observation requests on one telescope fully scheduled?',
   'Each has an allowed slot and the slots differ','At least one request has a slot','Both domains are nonempty even if identical singletons',
   'Both requests require a concrete assignment and the shared instrument cannot handle simultaneous use.','Check the individual window and pair constraint.');
 const pairs=(A,B)=>A.flatMap(a=>B.filter(b=>a!==b).map(b=>[a,b]));
 plan(44,'One instrument, two teams','Test window membership and prevent overlaps when enumerating complete schedules.',assignmentRule,
   Q(0,'A and B each require the only open slot 3. How many nonoverlapping schedules exist?',
     '0','1','2','Neither request has an alternative.','Both are mandatory.'),
   [['Window for A','1 and 2','2 and 3','2 only'],['Window for B','2 only','2 and 3']],tData('Use the later A window.','Open an extra B slot.',2,'Restrict A to one slot.'),
   (a,b)=>{const A=[[1,2],[2,3],[2]][a],B=b?[2,3]:[2],valid=pairs(A,B);
     return [{A,B,valid},[['A window',fmtSet(A)],['B window',fmtSet(B)],['Candidate pairs',A.length*B.length],['Allowed (A,B)',valid.map(p=>'('+seqText(p)+')').join(', ')||'None'],['Complete schedules',valid.length]]];},
   'Count ordered pairs, then discard pairs that assign the same slot. The rows refer to different requests.',
   'Both observations last one complete slot. No other constraints apply. A later start is distinct from an earlier one even if the two IDs use the same pair of slots in reverse.',
   N('A and B can each use 1 or 2. How many complete nonoverlapping assignments?',2,'schedules','One then two and two then one both work.','Identify the ordered pairs.'),
   (i,r)=>{const n=5+i*4,A=[n,n+1,n+2],B=[n+1,n+2+i%2],open=r?A.slice(1):A,ok=pairs(open,B);
     return story(`One telescope must serve both requests in distinct unit slots. A can use ${seqText(A)}. B can use ${seqText(B)}. ${r?'The earliest A slot closes before assignment.':'All listed slots remain open.'} Try slots in increasing order, A first then B.`,
       N('Number of complete schedules?',ok.length,'schedules','Exclude unavailable A slots and remove every equal pair from the remaining product.','Enumerate ordered pairs.'),
       N('A in the first solution?',ok[0][0],'slot','Try the earliest still-open A with a valid partner.','Process any closure first.'),
       N('B in that solution?',ok[0][1],'slot','Begin from the earliest B and skip a conflict.','Compare to the A already chosen.'),assignmentRule(i),propRule(i));},
   ({A,B,valid},u,k,intro)=>cap('One shared telescope')+slotRow('A',136,A,u,true)+slotRow('B',281,B,u,true)+out(units(valid.length,'schedule'),intro));


 // 5 · Two openings, two possible replies. All leaf scores are from the opener’s view.
 const branchRule=i=>Q(i,'What does a leaf in this complete two-move game tree represent?',
   'A terminal score after an opening and reply','The only move available at the root','A new decision before the opening',
   'A root-to-leaf path specifies both moves. Multiple leaves can carry the same score.','Trace from the decision to an endpoint.');
 const games=[[[2,10],[5,5]],[[6,8],[3,11]],[[2,8],[4,6]]];
 function gameView(scores,u,focus=null,title='Opening and reply',tags=null){
   const root=[400,116];
   return cap(title)+[0,1].map(j=>{
     const center=[207+386*j,224],c=focus===null||focus===j?amber:edge;
     return line(root,center,c,5)+
       [0,1].map(k=>{
         const end=[center[0]-98+196*k,343];
         return arrowPath(center,end,focus==null||focus===j?aqua:edge,u)+badge(end,scores[j][k],k?aqua:ivory,35);
       }).join('')+badge(center,'AB'[j],c,32)+(tags?tag(center[0],160,tags[j],ivory):'');
   }).join('')+badge(root,'Go',white,31);
 }
 const replyTypes=['Left','Right'];
 plan(51,'Path to a score','Map an opening and a response to a particular terminal value.',branchRule,
   Q(1,'Two openings each allow two replies. How many different complete paths?',
     '4','2','3','Each opening has a separate pair of replies.','Count leaves after both moves.'),
   [['Choice','A','B'],['Reply',...replyTypes]],tData('Trace B and its left reply.','Compare the right reply.',0,'Move back to A.'),
   (a,b)=>{const v=[[2,10],[5,3]],z=v[a][b];
     return [{v,z},[['After A','Left 2, right 10'],['After B','Left 5, right 3'],['Selected path','AB'[a]+' → '+replyTypes[b]],['Your terminal score',z]]];},
   'Follow a branch to an endpoint. The response choice applies only after the selected opening.',
   'This finite tree has no hidden state and no additional moves. Each leaf is the score for the opener. The first choice is made before knowing the reply.',
   N('Three openings, two possible replies per opening. Number of terminal paths?',6,'paths','Each of three openings contributes two leaves.','Count paths even if scores match.'),
   (i,r)=>{const n=5+i*4,v=[[n,n+2],[n+1,n+3]],a=i%2,b=bit(r);
     return story(`Opening A has left and right final scores ${seqText(v[0])}. B has scores ${seqText(v[1])}. Choose ${'AB'[a]} then the ${replyTypes[b].toLowerCase()} reply. ${r?'The other opening remains available for a counterfactual.':'Compare the unchosen opening under the same reply.'}`,
       N('Selected score?',v[a][b],'points','Follow the named opening first, then its reply.','The left reply is listed first.'),
       N('Score for the other opening with that same reply?',v[1-a][b],'points','The counterfactual changes only the opening.','Retain the chosen column.'),branchRule(i));},
   ({v,a,b,z},u,k,intro)=>gameView(v,u,a,'Opening '+'AB'[a]+'   ·   '+replyTypes[b])+out('Score   '+z,intro));
 const minimaxRule=i=>Q(i,'Why take a minimum at the opponent’s node in this two-player model?',
   'The opponent selects the smallest score available to you','The opponent always acts at random','Both players seek your largest score',
   'The model assumes an opponent minimizing your final score. You maximize the guaranteed result over the openings.','Whose preference acts at this node?');
 const guaranteed=m=>m.map(x=>Math.min(...x));
 plan(52,'Protect the guarantee','Compute each opening’s minimum payoff before maximizing over openings.',minimaxRule,
   Q(2,'If your opponent can choose between giving you 1 or 7 and minimizes your score, what is guaranteed?',
     '1','7','4','The minimizing player can choose the lower endpoint.','Avoid averaging an adversarial choice.'),
   [['Payoff table','First game','Rematch','Last game'],['Inspect','A','B']],tData('Check the rematch under A.','Compare B in that game.',2,'Change the payoff table.'),
   (a,b)=>{const z=games[a],v=guaranteed(z);
     return [{z,v},[['Scores at A',seqText(z[0])],['Scores at B',seqText(z[1])],['Selected guarantee',v[b]],['Best guaranteed score',Math.max(...v)],['Optimal opening',more[compare(...v)]]]];},
   'Read the smaller score in each pair. Then choose the opening with the larger guarantee.',
   'This is a deterministic two-player game with completely opposed preferences over the displayed scores. The opponent observes your opening. No chance probabilities are assumed.',
   N('A offers 2 and 9. B offers 5 and 6. Best guaranteed score?',5,'points','The opponent can force two for A and five for B.','Maximize the two minimum scores.'),
   (i,r)=>{const n=6*i+3,m=i%2?[[n+3,n+4],[n,n+6]]:[[n,n+7],[n+2,n+3]],v=guaranteed(m),fee=r?2:0;
     return story(`Your score pairs for left and right replies are A (${seqText(m[0])}) and B (${seqText(m[1])}). A minimizing opponent sees your choice. ${r?'An opening fee of 2 points applies to A only.':'No fee applies.'}`,
       N('Net guarantee at A?',v[0]-fee,'points','Subtract any fee once after taking the lower A outcome.','Every A reply pays the same fee.'),
       N('Net guarantee at B?',v[1],'points','Choose the smaller B score.','B has no opening fee.'),
       choose(i,'Opening with the larger guarantee?',more,compare(v[0]-fee,v[1]),'Pick the greater of the two net minimum payoffs.','Do not choose the largest leaf.'),minimaxRule(i));},
   ({z,v,b},u,k,intro)=>gameView(z,u,b,'Inspect '+'AB'[b]+'   ·   minimum')+out('Guarantee   '+v[b],intro));
 const chanceRule=i=>Q(i,'What value belongs at a chance node with known reply probabilities?',
   'The sum of probability times payoff over replies','The smallest possible payoff','The sum of all scores with no weights',
   'The expectation is a probability-weighted average. It can be a score never observed in one round.','Use each outcome and its probability exactly once.');
 const probs=[25,50,75],weighted=(pair,p)=>pair[0]*p/100+pair[1]*(100-p)/100;
 plan(53,'A random reply','Calculate expected payoff under a stated reply distribution.',chanceRule,
   Q(1,'The left and right scores 2 and 10 are equally likely. Expected score?',
     '6','2','10','Each contributes half its score.','Use the stated equal probabilities.'),
   [['Left chance','25%','50%','75%'],['Opening','A','B']],tData('Use equally likely replies.','Switch to B.',2,'Raise the left chance.'),
   (a,b)=>{const z=[[2,10],[8,4]],p=probs[a],expected=weighted(z[b],p);
     return [{z,p,expected},[['Selected scores',seqText(z[b])],['Left chance',p+'%'],['Right chance',100-p+'%'],['Expected score',expected]]];},
   'Change the probability with the same two outcomes. Check whether the expected score lies between them.',
   'Left and right exhaust the possibilities. Their probabilities sum to one. The two possible scores are displayed in left-to-right order. Each score is measured in points of utility.',
   N('Left score 4 with chance 25%, right score 8 with chance 75%. Expected score?',7,'points','The two weighted contributions are one and six.','Use decimal probabilities or divide the weighted total by one hundred.'),
   (i,r)=>{const n=12*i+5,p=probs[i%3],v=r?[n+8,n]:[n,n+8];
     return story(`A chance node has left payoff ${v[0]} and right payoff ${v[1]}. The ${r?'right':'left'} reply occurs with probability ${p}%. No other outcomes exist.`,
       N('Left probability as a percent?',r?100-p:p,'%','The two percentages sum to one hundred.','Identify which side was specified.'),
       N('Expected score?',weighted(v,r?100-p:p),'points','Weight by each reply probability and add.','Check that the result lies between the two payoffs.'),chanceRule(i));},
   ({z,p,b,expected},u,k,intro)=>gameView(z,u,b,'Left chance   '+p+'%   ·   '+'AB'[b])+out('Expected   '+expected,intro));
 const opponentRule=i=>Q(i,'Why can an optimal opening change when the opponent model changes?',
   'A guarantee and a probability-weighted average reward different payoff patterns','The written terminal scores must change','Averaging always selects the safest action',
   'A widely spread opening can have a large mean but a poor worst case. The decision should follow the stated behavior model.','Which rule combines the replies?');
 plan(54,'A different rival','Compare minimax and expectation on exactly the same payoff table.',opponentRule,
   Q(1,'A gives 0 or 12, B gives 5 under either reply. Which opening has the better guarantee?',
     'B','A','Tie','The lowest B outcome is five. A can fall to zero.','Focus on the worst reply in each branch.'),
   [['Left chance if random','25%','50%','75%'],['Opponent','Minimizes your score','Uses fixed chances']],tData('Check the guarantee.','Switch to equal chances.',2,'Raise the chance of a low A score.'),
   (a,b)=>{const z=games[0],p=probs[a],v=guaranteed(z),avg=z.map(x=>weighted(x,p));
     return [{z,p,v,avg},[['Payoffs','A 2 and 10, B 5 and 5'],['Minima',seqText(v)],['Expected values',seqText(avg)],['Best guarantee',more[compare(...v)]],['Best expectation',more[compare(...avg)]],['Active choice',more[compare(...(b?avg:v))]]]];},
   'Record the choice for a minimizing opponent. Replay the identical game with random replies and inspect when the choice changes.',
   'The minimizer sees the opening and chooses the lowest score. In the other model both openings face the stated left chance, independent of which one was chosen. Changing that chance affects only the comparison with random replies.',
   Q(2,'With equally likely replies and scores A 0 or 12, B 5 or 5, which maximizes expected score?',
     'A','B','Tie','The average A payoff is six and B gives five.','Use both equally weighted outcomes.'),
   (i,r)=>{const n=i*10+4,p=r?probs[i%3]:50,low=n+(i%2?5:3),A=[n,n+8],B=[low,low],v=weighted(A,p);
     return story(`Terminal payoffs are A (${seqText(A)}) and B (${seqText(B)}) for left and right replies. Compare a minimizing rival with a random rival choosing left ${p}% of the time. ${r?'Also quantify the expected advantage.':'Only the random rival uses this chance.'}`,
       N('Best guaranteed score under the minimizer?',low,'points','Compare minima across the two openings.','Use the lower payoff in each pair.'),
       N('Expected score at A against the random rival?',v,'points','Apply the stated chance to the left A outcome.','The right chance is the complement.'),
       choose(i,'Choice maximizing expectation?',more,compare(v,low),'Compare A’s weighted average with the constant B outcome.','Identify ties explicitly.'),
       ...(r?[N('Expected A minus expected B?',v-low,'points','B has the same payoff under either reply.','Keep the sign.')]:[]),opponentRule(i));},
   ({z,p,b,v,avg},u,k,intro)=>gameView(z,u,null,(b?'Random':'Minimizer')+'   ·   random left '+p+'%')+out('A   '+(b?avg:v)[0]+'   /   B   '+(b?avg:v)[1],intro));


 // 6 · Finite, fictional weather records. Condition on the observed signal before comparing utilities.
 const beliefRule=i=>Q(i,'A sensor says clear. Which records define the probability of clear weather given this signal?',
   'All records with that signal, including false alarms','Only days that were actually clear','All days regardless of the sensor',
   'Condition on what was observed. The fraction of truly clear days within that subset estimates reliability for that signal.','Which fact is already known?');
 const logs=[[8,2,2,8],[6,4,4,6],[3,7,7,3]];
 const updates=(a,b)=>{
   const x=logs[a],[c,d]=b?x.slice(2):x.slice(0,2);
   return {x,c,d,p:100*c/(c+d)};
 };
 const summary=({x,c,d,p},b)=>[['Clear signal','Clear '+x[0]+', cloudy '+x[1]],['Cloud signal','Clear '+x[2]+', cloudy '+x[3]],['Observed signal',b?'Cloud':'Clear'],['Matching cases',c+d],['Clear given signal',p+'%']];
 const weatherView=({c,d,b},u,k,intro)=>cap((b?'Cloud':'Clear')+' signal   ·   matching days')+
   series(10,j=>{
     const p=[143+128*(j%5),142+126*Math.floor(j/5)];
     return j<c?circle(p,29,amber,glass,4)+series(8,h=>{const d=Math.PI*h/4;
       return line(add(p,[37*Math.cos(d),37*Math.sin(d)]),add(p,[47*Math.cos(d),47*Math.sin(d)]),amber,4);
     }):circle([p[0]-23,p[1]+8],22,edge,steel)+circle([p[0]+18,p[1]+6],26,edge,steel)+circle(p,26,edge,steel);
   })+trace(343,u)+out(c+' clear   ·   '+d+' cloudy',intro);
 plan(61,'After the signal','Update a belief using only the records matching an imperfect sensor signal.',beliefRule,
   Q(2,'The sensor reports clear on ten days. Eight of those days really are clear. Clear given that signal?',
     '80%','20%','100%','Eight of the ten matching records have clear weather.','Focus on days with this signal.'),
   [['Archive','First','Second','Third'],['Signal','Clear','Cloud']],tData('Use a different archive.','Observe a cloud signal.',2,'Check the third archive.'),
   (a,b)=>{const m=updates(a,b);return [m,summary(m,b)];},
   'Select a signal. Count the actual clear days among the ten matching records. Suns and clouds show outcomes, not sensor words.',
   'Each fictional archive has twenty equally weighted records. Ten signal clear and ten signal cloud. The two sky outcomes are exclusive. These proportions are treated as the model probabilities, without a claim about real forecasting.',
   N('Among 20 matching signals, 5 are truly clear. Conditional clear percentage?',25,'%','Five of twenty is one quarter.','Count only matching records.'),
   (i,r)=>{const k=i+2,v=i%2?3:1,a=k*v,b=k*(4-v);
     return story(`All records have equal weight. A clear signal accompanies ${a} truly clear and ${b} cloudy days. A cloud signal accompanies ${b} truly clear and ${a} cloudy days. The observed signal is ${r?'cloud':'clear'}.`,
       N('Matching records?',a+b,'records','Use the two outcomes associated with the observed signal.','Read one signal group.'),
       N('Clear probability given that signal?',25*(r?4-v:v),'%','Divide true clear outcomes within that group by the group total.','Put the actual weather in the numerator.'),beliefRule(i));},
   weatherView);
 const utilityRule=i=>Q(i,'What does maximizing expected utility assume in these one-decision examples?',
   'The stated utility scale and outcome probabilities describe the objective','The most likely outcome must always be chosen','Expected utility guarantees the next payoff',
   'Compare a probability-weighted utility for each action under the same beliefs. One actual outcome can differ sharply.','Identify the modeled value of each consequence.');
 const choices=['Long','Short','Tie'];
 const opportunities=(p,fee=0)=>[weighted([10,-2],p)-fee,4];
 function utilityView(p,v,u,intro,caption,seriesNames=['Long','Short']){
   return cap(caption)+series(2,j=>{
     const n=v[j],y=136+124*j,dx=32*n*(.6+.4*u);
     return tag(124,y+23,seriesNames[j],j?amber:aqua)+line([219,y+12],[639,y+12],edge,4)+
       panel(302+Math.min(0,dx),y-11,Math.max(1,Math.abs(dx)),47,j?amber:aqua,glass,7)+codeLine(709,y+22,show(n,intro),ivory);
   })+line([302,91],[302,342],white,3)+tag(302,376,'0',white)+tag(447,421,'Utility points',ivory);
 }
 plan(62,'Clouds and payoffs','Compare a variable long exposure with a constant short exposure using expected utility.',utilityRule,
   Q(2,'A plan earns 10 in clear skies and −2 under clouds. What is the expected utility with equal chances?',
     '4','6','10','The two equally weighted utilities average to four.','Keep the negative sign.'),
   [['Clear chance','25%','50%','75%'],['Guaranteed short score',4,6]],tData('Give both skies equal chances.','Improve the short plan.',2,'Raise the clear probability.'),
   (a,b)=>{const p=probs[a],v=[weighted([10,-2],p),b?6:4];
     return [{p,v},[['Clear chance',p+'%'],['Long','Clear 10, cloudy −2'],['Short','Either sky '+v[1]],['Expected long',v[0]],['Expected short',v[1]],['Preferred plan',choices[compare(...v)]]]];},
   'Change the belief while keeping the two outcomes fixed. Compare expected utility with a guaranteed value.',
   'Utility is a supplied score. The objective here is maximum expectation. Cloudy is the complementary event to clear. Long and short are mutually exclusive and involve no switching cost at this stage.',
   N('Payoff 12 in clear skies and 0 otherwise. Clear chance 25%. Expected score?',3,'points','One quarter of twelve plus zero is three.','Weight by probability.'),
   (i,r)=>{const n=3*i+4,p=probs[i%3],hi=n+8,low=r?n-4:n,short=n+4,score=weighted([hi,low],p);
     return story(`Clear chance is ${p}%. Long earns ${hi} points in clear skies and ${low} under clouds. Short guarantees ${short} in both cases. Maximize expected utility.`,
       N('Expected long score?',score,'points','Use complementary probabilities for the two sky conditions.','Check that both outcomes are represented.'),
       choose(i,'Preferred plan?',choices,compare(score,short),'A guarantee has the same expectation as its constant score.','Compare before rounding.'),utilityRule(i));},
   ({p,v,b},u,k,intro)=>utilityView(p,v,u,intro,'Clear   '+p+'%   ·   short '+v[1]));
 const futureRule=i=>Q(i,'How should an unrecoverable cost already paid under either plan affect the comparison?',
   'Exclude it from the difference in future values','Charge it only to the alternative','Double it whenever the signal changes',
   'The same unavoidable past cost cancels between alternatives. A new switching cost matters only if it will actually be paid.','Separate shared history from future consequences.');
 const switchNames=['Switch','Stay','Tie'];
 plan(63,'A new target','Replan from the present using future rewards, a real switching cost and a sunk setup cost.',futureRule,
   Q(2,'Switching gains 3 future utility points before a new cost of 4. Is switching better?',
     'No','Yes','Only because setup was expensive','The net change is minus one.','Only the difference between future choices matters.'),
   [['Switch cost',0,2,4],['New forecast','Clear 50%','Clear 75%']],tData('Apply a switch cost.','Improve the forecast.',2,'Increase the switch cost.'),
   (a,b)=>{const p=b?75:50,fee=a*2,v=opportunities(p,fee);
     return [{p,fee,v},[['Already paid','3 setup points under either plan'],['Stay with short',4],['Long before cost',v[0]+fee],['Switch cost',fee],['Net switch value',v[0]],['Decision',switchNames[compare(...v)]]]];},
   'The telescope is set for Short. Compare staying with a switch to Long. The earlier setup payment cannot be recovered.',
   'Short earns four. Long earns ten in clear skies and minus two under clouds. The observed forecast already gives the updated probability. A switch cost applies exactly once to a change. Values shown are future utilities.',
   N('Switching has expected future utility 8 before a switch cost of 3. Net future utility?',5,'points','Subtract the new switching expense once.','Ignore any sunk cost.'),
   (i,r)=>{const n=4+3*i,fee=(i%3)+1,score=n+2-fee-(r?1:0);
     return story(`Setup already consumed 5 points that cannot be recovered. Staying earns ${n} future points. Switching earns ${n+2} before a switch charge of ${fee}. ${r?'A new alignment penalty costs another 1 if switching.':'No other costs apply.'}`,
       N('Net future switch value?',score,'points','Deduct only new expenses from switching.','The setup cost is shared history.'),
       N('Switch minus stay?',score-n,'points','Compare the net future values in that order.','Keep a negative difference if appropriate.'),
       choose(i,'Decision by expected utility?',switchNames,compare(score,n),'Choose the greater future utility and flag equality.','Do not penalize one option for a shared expense.'),futureRule(i));},
   ({p,fee,v},u,k,intro)=>utilityView(p,v,u,intro,'Clear   '+p+'%   ·   switch fee '+fee,['Switch','Stay']));
 const reviseRule=i=>Q(i,'Which sequence is valid after observing an imperfect signal?',
   'Update the belief, then compare feasible future utilities','Assume the signal is always correct','Reuse the prior even when the evidence is informative',
   'A condition on the signal changes the weights used to compare future consequences. Current commitments can add real switching costs.','Apply the evidence before evaluating the plans.');
 const clearDays=[4,6,8];
 plan(64,'Tonight’s revision','Condition on an unreliable sky report, recompute utilities and decide whether to change the schedule.',reviseRule,
   Q(1,'Can a clear signal still accompany a cloudy night?',
     'Yes, a false alarm is possible','No, a signal is a guarantee','Only without a forecast',
     'An imperfect sensor has some errors. The modeled archive tells us how many.','Check the cloudy cases within the signal group.'),
   [['Clear outcomes per ten clear signals',4,6,8],['Switch cost',0,2]],tData('Inspect the middle archive.','Charge for a change.',2,'Increase signal reliability.'),
   (a,b)=>{const c=clearDays[a],p=c*10,fee=b*2,v=opportunities(p,fee).map(x=>Math.round(x*10)/10);
     return [{c,p,v,fee},[['Observed signal','Clear'],['Matching archive',c+' clear, '+(10-c)+' cloudy'],['Updated clear chance',p+'%'],['Short already planned',4],['Switch to long, net',v[0]],['Decision',switchNames[compare(...v)]]]];},
   'Rebuild the decision after a clear signal. Compare the same archive with and without paying for a switch.',
   'Each of ten matching outcomes carries equal weight. Stay earns four. Long earns ten if clear and minus two if cloudy, then pays the listed switch cost once. The original plan is Short. Illustrations round utilities to one decimal. The archive is a fictional decision model.',
   N('Clear on 3 of 4 matching records. Long pays 10 or −2, with a switch cost of 1. Net expectation?',6,'points','Three quarters of ten plus one quarter of negative two gives seven before switching.','Condition on the matching signal records.'),
   (i,r)=>{const n=6*i+4,j=i%3+1,k=r?4-j:j,p=k*25,fee=r?2:1,score=n-4+3*k-fee;
     return story(`The current plan Short guarantees ${n} points. The clear signal group has ${j} clear and ${4-j} cloudy outcomes. The cloud signal group has ${4-j} clear and ${j} cloudy. All records are equally weighted. Observe the ${r?'cloud':'clear'} signal. Long earns ${n+8} if clear and ${n-4} if cloudy. Switching to Long costs ${fee} extra. No other costs remain.`,
       N('Updated probability of clear weather?',p,'%','Choose the four records matching the signal before taking a fraction.','Distinguish the forecast label from true weather.'),
       N('Net expected switch utility?',score,'points','Weight the clear and cloudy scores by the matching frequencies. Subtract the switch fee once.','Use the updated probability.'),
       choose(i,'Best decision?',switchNames,compare(score,n),'Compare the updated net switch value with the current plan.','Use the same future accounting for each choice.'),reviseRule(i),futureRule(i));},
   ({c,p,v,fee},u,k,intro)=>utilityView(p,v,u,intro,c+' clear out of 10   ·   fee '+fee,['Switch','Stay']));

})(typeof window==='undefined'?globalThis:window);
