/* Civil Engineering · U10-P03. Authored virtual town examples. No compiler, code evaluation or external input. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A town wants a new library path.|Two neighborhoods face different obstacles.|Listen for a voice missing from planning.|Whose journey has been overlooked?',
  12:'The town shrinks onto a map.|Each square represents a ground distance.|A smaller print changes the scale.|Does the actual walk change too?',
  13:'Two paths climb toward the library.|One takes a shortcut over steps.|Trace a second route around the hill.|Which journey stays continuous without stairs?',
  14:'The library opens after dark.|A path across the square closes early.|Another path still has steps.|Who can reach the evening program?',
  21:'A cart rolls along a model bridge.|Both ends help carry its weight.|Move the cart toward one support.|How does each reaction change?',
  22:'Three bars form a rigid triangle.|A weight hangs from its highest joint.|Watch how the bars meet below.|Which parts pull and which push?',
  23:'A beam bends under a central weight.|The model exaggerates the movement.|Change the span and the stiffness.|Which change matters more here?',
  24:'A load reaches two triangular frames.|A cart shifts toward the far end.|Follow the force into each frame.|Which members carry the larger force?',
  31:'A model platform rests on soft ground.|Imagine identical springs under each tile.|Switch to a stiffer ground layer.|What happens to the movement?',
  32:'Two supports settle beneath a shared deck.|One end sinks farther than the other.|The deck begins to tilt.|Which reading captures that difference?',
  33:'A base spreads load across several tiles.|The total force stays the same.|Try a wider contact area.|How much reaches each tile?',
  34:'Two neighborhoods sit on different ground.|Their platforms carry the same weight.|Compare movement across both supports.|Does less settlement mean less tilt?',
  41:'Rain falls across a low ridge.|Drops on each side follow different slopes.|Move the divide across the map.|Which outlet receives each group?',
  42:'New paving covers a town square.|The next shower hits the same area.|Restore some ground that absorbs water.|How much reaches the drain?',
  43:'Water enters a small storage basin.|An outlet releases part of the flow.|The next shower arrives before it empties.|How much room remains?',
  44:'Two branches meet below the town.|A narrow passage limits the flow.|Move the restriction to another branch.|Where does the water wait now?',
  51:'Travelers arrive in uneven waves.|The town sums a whole morning.|Look closer at the busiest period.|When is demand most concentrated?',
  52:'Two gates serve a busy platform.|A queue forms at the exit.|Compare the gate and exit capacities.|Would another gate help here?',
  53:'The first shuttle leaves people waiting.|More passengers arrive before the next one.|Carry the waiting count forward.|When will the line finally clear?',
  54:'One route takes longer during the rush.|Most passengers travel in that period.|Compare the two periods by traveler count.|Whose time does the average represent?',
  61:'A single forecast hides other possibilities.|Demand can rise above the estimate.|Try a range of plausible conditions.|Which plan still meets its target?',
  62:'The cheapest path opens first.|Its surface needs frequent repairs.|Follow both plans through several seasons.|When does their cost ranking change?',
  63:'A faster town average sounds promising.|The two neighborhoods tell different stories.|Check who still faces a detour.|How evenly are the gains shared?',
  64:'The council must defend one plan.|Rain, access and upkeep all matter.|Test each promise across the town.|Which tradeoffs should the council disclose?'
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
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','civ'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#civ'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U10-P03-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Civil Engineering',lines:lines[n].split('|'),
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
 const at=(x,y,k,shape)=>`<g transform="translate(${x} ${y}) scale(${k})">${shape}</g>`;
 const display=(x,y,w,h)=>plate(x-w/2,y-h/2,w,h);
 const cap=t=>tag(400,46,t,ivory);
 const foot=(v,intro)=>tag(400,417,intro?'Follow the model':v,amber);
 const blue='#104678',grass='#145d56',clay='#6d4347',sand='#d69269',ink='#102940',ice='#76c9f8';
 const quantity=(v,name)=>v+' '+name+(v===1?'':'s');
 const only='This fictional town uses simplified teaching assumptions. ';
 const ideal='The ideal model ignores self-weight, friction and material limits. It does not assess real structures. ';
 const dx=i=>i%2?1:-1;
 const check=(i,ask,k,why,clue)=>Q(i,ask,yesNo(k),yesNo(!k),'A required record is missing',why,clue);
 const compare=(i,x,y,ask='Which value is greater?',names=['A','B','Equal'])=>choose(i,ask,names,x>y?0:y>x?1:2,'Compare like quantities using the same units. A tie means exactly equal values.','Check the two values separately.');
 const count=(n,ask,unit,why,hint)=>N(ask,n,unit,why,hint);
 const min= Math.min,max=Math.max;
 const segment=(path,u,c=amber,d=8)=>{
   const x=u*(path.length-1),i=min(path.length-2,Math.floor(x));
   return series(path.length-1,j=>line(path[j],path[j+1],c,d))+led(mix(path[i],path[i+1],x-i),u,c);
 };
 const block=(x,y,h=54,w=58,c=glass)=>at(x,y,1,
    region([[0,0],[w*.56,12],[w*.56,12-h],[0,-h]],edge,c,2)+region([[0,0],[-w*.56,12],[-w*.56,12-h],[0,-h]],edge,ink,2)+
    region([[-w*.56,12-h],[0,-h],[w*.56,12-h],[0,24-h]],white,c,2)+
    series(Math.floor((h-14)/14),j=>line([7,-h+24+j*14],[w*.43,-h+33+j*14],aqua,4)));
 const tree=(x,y,k=1)=>at(x,y,k,line([0,0],[0,-27],sand,7)+region([[-17,-10],[0,-53],[17,-10]],aqua,grass,3)+region([[-12,-26],[0,-55],[12,-26]],aqua,blue,2));
 const square=(green=0)=>plate(37,73,726,299)+panel(64,98,675,249,edge,grass,21)+
   series(5,j=>block(109+139*j,158,35+(j%2)*10,49))+series(4,j=>tree(186+140*j,147,.68))+
   series(10,j=>panel(94+j*62,203,56,53,edge,j<green?grass:ink,6)+(j<green?tree(122+j*62,251,.73):line([102+j*62,222],[137+j*62,239],ice,4)));
 const routeTrack=(j,u,on,steps,open=true)=>{
   const y=160+135*j,start=[150,227],end=[648,227],points=[start,[227,y],[563,y],end];
   return series(3,i=>line(points[i],points[i+1],ink,25))+(on?segment(points,u,amber):series(3,i=>line(points[i],points[i+1],edge,6,'6 11')))+
     (steps?at(389,y,1,panel(-38,-31,76,62,rose,navy)+path('M-25 17H-11V6H3V-5H17V-16H28',ivory,'none',5)):'')+
     (!open?at(518,y,1,circle([0,0],23,rose,navy)+line([-10,-10],[10,10],rose,6)+line([-10,10],[10,-10],rose,6)):'');
 };
 const trail=(a,b,u,top,lower)=>plate(34,85,732,282)+series(8,j=>tree(233+48*j,258,.62))+
    routeTrack(0,u,!a,top[0],top[1])+routeTrack(1,u,!!a,lower[0],lower[1])+
    block(114,236,59,64)+block(680,236,73,65,'@brass')+tag(114,323,'Home')+tag(683,323,'Books');
 const horizontal=(x,y,w,v,h,c=aqua)=>panel(x,y,w,h,edge,navy,8)+panel(x,y,max(2,w*v),h,c,c===aqua?'@pane':'@brass',8);


 // A route is usable in these cases only if it passes the explicitly named checks.
 const voiceRule=i=>Q(i,'Why ask people from both neighborhoods before choosing a route?',
   'They may face different barriers','One large group represents every need','A map measures every preference',
   'A general benefit can hide a barrier affecting one group. Affected people can identify missing constraints.','Compare who uses each route.');
 const districts=['North','South','Both'];
 const who=(i,n,s)=>choose(i,'Which district still lacks a direct representative?',districts,n===0?(s===0?2:0):1,'Zero direct representatives means that district’s perspective is absent from this panel.','Read the two counts after any replacement.');
 plan(11,'The council table','Identify whose experience is absent from a planning panel.',voiceRule,
   Q(0,'Only north residents were asked about a southern detour. Whom should the team also consult?',
     'Affected south residents','Only those already interviewed','Only the map illustrator','People experiencing a detour can describe constraints the map omits.','Find the affected group.'),
   [['Initial panel','North','South','Both'],['Add voices','None','Both districts']],tData('Try the southern panel.','Invite both districts.',2,'Broaden a mixed panel.'),
   (a,b)=>{const n=[4,0,2][a]+b,s=[0,4,2][a]+b;
     return [{n,s},[['North representatives',n],['South representatives',s],['Districts represented',Number(n>0)+Number(s>0)]]];},
   'Compare the two rows of seats. Add a representative from each district. Check for an empty row.',
   only+'A seat represents a person directly consulted. Presence alone cannot establish that all needs have been heard. Whether a route works still requires evidence and participation.',
   choose(0,'Three north residents and no south residents attend. Who is absent?',districts,1,'No southern resident has a seat.','Read the zero count.'),
   (i,r)=>{const n=i+4,b=i%2;
     return story(`North sends ${quantity(b?n:r?1:0,'representative')}. South sends ${quantity(b?r?1:0:n,'representative')}. ${r?'The sole representative of the smaller group leaves.':'Nobody leaves.'} The town wants at least two from each district.`,
       who(i,b?n:0,b?0:n),count(n,'How many people remain?','people','Add both groups and subtract departures.','Count people, not districts.'),voiceRule(i));},
   ({n,s},u,k,intro)=>cap('Invited residents')+plate(44,86,712,272)+[n,s].map((m,j)=>tag(158,182+103*j,districts[j])+series(5,l=>{
     const x=305+92*l,y=173+103*j;
     return circle([x,y],32,edge,ink)+(l<m?circle([x,y-8],9,white,aqua)+path('M'+(x-17)+' '+(y+16)+'q16 -23 34 0',aqua,'none',8):line([x-9,y],[x+9,y],rose,4));
   })).join('')+line([128,377],[130+539*u,377],amber,5)+foot(n+' north   ·   '+s+' south',intro));
 const scaleRule=i=>Q(i,'What must change when a printed map is reduced to half its length?',
    'Each printed centimeter represents twice the distance','The actual road becomes half as long','Each printed centimeter represents half the distance',
    'The same road occupies fewer printed centimeters. Ground distance per printed centimeter doubles.','Keep the real route fixed.');
 const walk=(v,ask='Ground distance?')=>N(ask,v,'m','Convert each map length to ground distance with the given scale.','Use the matching scale for the copy you measure.');
 plan(12,'A smaller town map','Convert printed distances while keeping actual route length fixed.',scaleRule,
   Q(0,'A map says one centimeter means 20 m. How long is a three-centimeter route?',
    '60 m','20 m','6 m','Multiply three by twenty.','Read the ground distance for one interval.'),
   [['Ground intervals',2,3,4],['Paper copy','Original','Half length']],tData('Extend the route.','Shrink the print.',2,'Add another interval.'),
   (a,b)=>{const g=(a+2)*40;
     return [{g},[['Paper distance',(a+2)*(b?1:2)+' cm'],['Meters per centimeter',b?40:20],['Actual length',g+' m']]];},
   'Compare the route line with the scale bar for each copy. Keep the ground intervals unchanged when comparing prints.',
   only+'Each ground interval is forty meters. The drawing simulates two prints. Screen dimensions have no physical scale.',
   walk(90,'At 30 m per printed centimeter, what distance does 3 cm represent?'),
   (i,r)=>{const d=i+3,f=i%2?15:25;
    return story(`An original map uses ${f} meters per centimeter. ${r?'On a copy printed at half length, the route measures ':'On the original the route measures '}${d} centimeters.`,walk(f*d*(r?2:1)),scaleRule(i));},
   ({a,b,g},u,k,intro)=>cap(b?'Half-length print':'Original print')+at(400,214,b?.58:1,plate(-321,-115,642,230)+series(5,j=>block(-248+124*j,0,61,62))+
      segment([[-248,65],[-248+124*(a+2),65]],u)+series(a+3,j=>line([-248+124*j,45],[-248+124*j,85],ivory,4)))+
     line([158,366],[158+(b?62:124),366],ivory,7)+tag(404,375,'40 m')+foot('Actual   '+g+' m',intro));
 const routeRule=i=>Q(i,'How is a step-free route assessed in this map?',
   'Check the whole connected journey','Check only the destination doorway','Select the shortest line regardless of steps',
   'Each segment must be available and free of steps for this stated requirement.','Trace the route from end to end.');
 const pathNames=['Upper','Lower','Neither'];
 const routeQ=(i,a,b)=>choose(i,'Which complete route meets the stated requirements?',pathNames,a?0:b?1:2,
   'Check every segment for steps and current availability. A closed gate breaks an otherwise clear path.','Discard any route with a failed requirement.');
 const mapNote=only+'The local requirement here is a continuous open path without steps. The step symbol marks a staircase and a cross marks a closed gate. Real accessibility involves additional requirements, including surfaces, slopes, clearances and the needs of the people using the route.';
 plan(13,'All the way to the door','Evaluate a continuous step-free journey across a route network.',routeRule,
   Q(0,'A short path includes stairs. A longer open route has none. Which meets the step-free condition?',
    'The longer route','The shorter route','Both routes','A single staircase breaks continuity for this requirement.','Check every segment.'),
   [['Inspect','Upper','Lower'],['Lower gate','Open','Closed']],tData('Check the lower line.','Close its gate.',0,'Inspect the shortcut.'),
   (a,b)=>[{ok:a&&!b},[['Route',pathNames[a]],['Stairs',yesNo(!a)],['Gate',a&&b?'Closed':'Open'],['Length',a?'180 m':'120 m'],['Step-free and open',yesNo(a&&!b)]]],
   'Select each route in turn and check the stairs and gate icons. Changing the gate affects the lower route.',mapNote,
   choose(2,'Both open routes reach the library. Only the upper route has steps. Which is step-free?',pathNames,1,'Only the lower route has no stairs.','Check the physical barrier.'),
   (i,r)=>{const x=i+20,d=i+3,h=i%2;
     return story(`Only the upper and lower routes connect the sites. The upper is ${x} m, the lower ${x+d} m. The ${h?'upper':'lower'} route has steps and the other is step-free. ${r?'The lower route is now closed.':'Both are open.'} Require an open, step-free route.`,routeQ(i,!h,!!h&&!r),diffWalk(d));},
   ({a,b,ok},u,k,intro)=>cap(pathNames[a]+' route')+trail(a,b,u,[true,true],[false,!b])+foot(ok?'Meets both checks':'Barrier present',intro));
 function diffWalk(v){return N('Lower route length minus upper length?',v,'m','Subtract the physical lengths even if a route is unavailable.','Length and usability are separate comparisons.');}
 const timeRule=i=>Q(i,'Why include opening times when assessing access?',
    'A route must be open when it is needed','The most direct route must always be open','Hours determine the number of steps',
    'A route can pass a physical check and fail an availability check.','Consider the time of the journey.');
 plan(14,'After sunset','Defend an evening route against both physical and time constraints.',timeRule,
   Q(1,'A step-free gate closes before the event. Does that route meet the arrival requirement?',
     'No, it is unavailable','Yes, its surface is clear','Yes, it was open earlier','The gate must be open at arrival.','Check both conditions.'),
   [['Arrival hour',16,18,20],['Lower route','Steps','Step-free']],tData('Arrive at closing time.','Remove the lower steps.',2,'Check the evening.'),
   (a,b)=>[{h:16+2*a},[['Arrival',16+2*a+' h'],['Upper gate',a?'Closed':'Open'],['Lower steps',yesNo(!b)],['Usable routes',Number(!a)+b]]],
   'The upper gate closes at hour eighteen. Select an evening time. Compare both lower path designs.',
   mapNote+' The upper path has no steps and admits arrivals strictly before closing. The lower path is open throughout. The moving markers simply trace the map.',
   choose(0,'After closure the upper path is unavailable. The lower has stairs. Which meets both checks?',pathNames,2,'Neither is both open and step-free.','Exclude each failing route.'),
   (i,r)=>{const n=3*i+10,h=i%3;
     return story(`The upper path has no steps and closes exactly ${n} minutes after opening. Arrival is ${n+h-1} minutes after opening. The lower path is always open and ${h===1?'step-free':'has stairs'}. ${r?'Add one minute to arrival.':'Arrive as scheduled.'} Require open and step-free. No entry at closing.`,routeQ(i,h===0&&!r,h===1),N('Final arrival after opening?',n+h-1+Number(r),'minutes','Add any delay to the stated arrival.','Use elapsed time from opening.'),timeRule(i));},
   ({a,b,h},u,k,intro)=>cap('Arrival   '+h+' h')+trail(a?1:0,b,u,[false,!a],[!b,true])+foot('Usable   '+(Number(!a)+b),intro));

 // Ideal reaction forces and truss examples, in fictional scale models only.
 const force=(x,prompt,why,hint)=>N(prompt,x,'N',why,hint);
 const supportRule=i=>Q(i,'Which two balances determine the two vertical reactions in this model?',
    'Vertical force and moment','Mass and temperature','Horizontal length and color',
    'For static equilibrium the vertical forces sum to zero and moments about either support sum to zero.','Check both the total and how it is distributed.');
 const reactions=(p,x)=>[p*(4-x)/4,p*x/4];
 const endNames=['Left','Right','Equal'];
 const reactionQ=(p,x)=>force(p*x/4,'Right support reaction?','Balance moments about the left support. Right reaction times four equals load times position.','Use the position measured from the left.');
 const loadNote=ideal+'A weightless span rests on a pin and roller four model meters apart. One downward point load lies between them. Balance moments about the left end to obtain right reaction = load × position / 4. The two upward reactions sum to the load.';
 const base=(x,y,roller)=>region([[x,y],[x-31,y+41],[x+31,y+41]],white,'@metal',4)+
   (roller?[-1,1].map(s=>circle([x+s*16,y+52],8,white,ink)).join(''):'')+
   line([x-49,y+(roller?63:44)],[x+49,y+(roller?63:44)],edge,6);
 const weight=(x,y,v,u)=>at(x,y,1,panel(-52,-44,104,43,white,ink,9)+tag(0,-12,v+' N')+arrow([0,3],[0,28+u*14],amber,8));
 const bridge=(x,power,u)=>{
   const cx=152+124*x;
   return panel(113,204,574,21,white,'@metal',4)+base(152,225,false)+base(648,225,true)+
    at(cx,185,1,panel(-47,-35,94,33,amber,'@brass',5)+[-1,1].map(j=>circle([30*j,8],10,white,navy)).join(''))+weight(cx,105,power,u)+
    reactions(power,x).map((r,j)=>arrow([152+496*j,375],[152+496*j,349-49*u*r/18],aqua,7)).join('');
 };
 plan(21,'The moving cart','Trace a point load into the end supports of a static model.',supportRule,
   choose(0,'Where is the larger reaction when the cart is closer to the left support?',endNames,0,'The closer support receives a larger share.','Compare lever arms.'),
   [['Position in m',1,2,3],['Downward load in N',12,24]],tData('Center the cart.','Double the load.',2,'Roll toward the right.'),
   (a,b)=>{const p=12*(b+1),x=a+1,[l,r]=reactions(p,x);
     return [{p,x},[['Span','4 m'],['From left',x+' m'],['Left up',l+' N'],['Right up',r+' N'],['Total up',l+r+' N']]];},
   'Move the cart along the beam. Compare the upward reaction readings and their total. Arrow sizes show relative trends.',loadNote,
   force(6,'A central 12 N load acts on a 4 m span. Right reaction?','The central load splits equally.','Balance moments at the left support.'),
   (i,r)=>{const p=4*(i+2),x=1+i%3,j=r?4-x:x;
    return story(`One ${p} N downward load rests on a weightless 4 m span supported at the ends. Position is ${x} m from the ${r?'right':'left'}. Use static equilibrium.`,reactionQ(p,j),compare(i,4-j,j,'Which reaction is larger?',endNames),supportRule(i));},
   ({x,p},u,k,intro)=>cap('Cart   ·   '+x+' m from left')+bridge(x,p,u)+foot('Total up   '+p+' N',intro),true);
 const memberRule=i=>Q(i,'What does an ideal truss bar carry when loads act only at its pin joints?',
    'Axial tension or compression, possibly zero','Only a bending moment','A force independent of its endpoints',
    'An ideal straight bar with forces at its two end pins only is a two-force member.','Check the free body of one bar.');
 const typeQ=(i,tie)=>choose(i,'What is the force type in the named member?',['Tension','Compression','Zero force'],tie?0:1,
   'Under this centered top load the sloping bars push toward the apex. The bottom tie pulls the lower joints inward.','Balance the horizontal component at a support.');
 const triangleNote=ideal+'A symmetric pin-jointed triangle has half-base 4, height 3 and sloping length 5. With a downward load P at its apex, each sloping bar pushes up with vertical component P/2. Compression magnitude is 5P/6. The horizontal component 4P/6 is balanced by bottom tie tension.';
 const triangleFrame=(x,y,k,h,u)=>at(x,y,k,
   line([-160,0],[0,-120],aqua,11)+line([0,-120],[160,0],aqua,11)+line([-160,0],[160,0],amber,11)+
   base(-160,0,false)+base(160,0,true)+[[-160,0],[0,-120],[160,0]].map(q=>circle(q,11,white,navy)).join('')+
   [-1,1].map(s=>h?arrow([s*133,24],[s*(96-35*u),24],amber,7):arrow([s*139,-47],[s*(105-33*u),-72-25*u],aqua,7)).join(''));
 const trussMagnitude=(x,tie)=>force(x*(tie?4:5)/6,'Axial force magnitude in that member?',
   'Each diagonal has vertical component half the apex load. Multiply that half by five thirds for the diagonal or four thirds for the horizontal tie.','Use the three-four-five triangle proportions.');
 plan(22,'Bars that push and pull','Distinguish axial tension from compression by balancing a symmetric triangle.',memberRule,
   choose(0,'A straight member pulls its two end joints toward each other. What is its state?',['Tension','Compression','Zero force'],0,'A tension member pulls on its ends.','Imagine a taut string.'),
   [['Apex load in N',6,12,18],['Member','Slope','Bottom tie']],tData('Double the load.','Inspect the tie.',2,'Raise the load again.'),
   (a,b)=>{const v=a+1;
     return [{v},[['Apex',6*v+' N'],['Vertical per side',3*v+' N'],['Member',b?'Tie':'Slope'],['State',b?'Tension':'Compression'],['Magnitude',(b?4:5)*v+' N']]];},
   'Follow the arrows representing forces on the joints. Compare each slope with the bottom tie.',triangleNote,
   force(5,'For a 6 N apex load on this model, what is the sloping force magnitude?','Half the load is 3 N. Scaling by five thirds gives 5 N.','Use the slope length and height.'),
   (i,r)=>{const p=6*(i+2),h=i%2;
     return story(`A symmetric triangle has half-base 4, height 3 and slopes 5. It carries ${p} N vertically downward at the apex. ${r?'A second 6 N weight hangs at that same point.':''} Examine one ${h?'bottom tie':'sloping member'}. The supports are a pin and a roller.`,
      trussMagnitude(p+(r?6:0),h),typeQ(i,h),memberRule(i));},
   ({v,b},u,k,intro)=>cap(b?'Bottom tie':'Sloping bars')+triangleFrame(400,307,1.09,b,u)+weight(400,114,6*v,u)+foot(b?'Tension':'Compression',intro));
 const bendRule=i=>Q(i,'Which change reduces center deflection in the ideal beam at fixed load and span?',
   'Increase flexural rigidity','Reduce flexural rigidity','Change the color of the beam',
   'Predicted deflection is inversely proportional to flexural rigidity.','Look at the denominator of the model.');
 const bendNote='A weightless, simply supported, uniform elastic beam carries a downward point load P at midspan. For small deflections the magnitude at center is P × span³ / (48 × EI), with flexural rigidity EI in N·m². Multiply meters by 1000 for millimeters. Sag is exaggerated. '+ideal;
 const bent=(u,h)=>{
   const points=seq(41).map(i=>{const x=min(i,40-i)/40;return [110+i*14.5,209+u*h*x*(3-4*x*x)];});
   return line([110,209],[690,209],edge,4,'6 9')+base(110,209,false)+base(690,209,true)+
    path('M'+points.map(p).join('L'),aqua,'none',15)+led(points[20],u);
 };
 plan(23,'Bending at midspan','Compare cubic span scaling with inverse stiffness scaling.',bendRule,
   Q(1,'At fixed span and stiffness, doubling the central load in the linear model does what to deflection?',
     'Doubles it','Halves it','Leaves it fixed','The load enters linearly.','Change just one input.'),
   [['Span in m',2,4,6],['Rigidity in N·m²',1000,2000]],tData('Double the span.','Double rigidity.',2,'Try the longest span.'),
   (a,b)=>{const s=2*(a+1),mm=s**3/(4*(b+1));
      return [{s,mm},[['Point load','12 N'],['Span',s+' m'],['EI',1000*(b+1)+' N·m²'],['Center drop',mm+' mm']]];},
   'Compare deflection with the dashed unloaded position. The diagram normalizes each span to the same display width.',bendNote,
   N('At fixed load and rigidity, by what factor does doubling the span change deflection?',8,'factor','Two cubed equals eight.','Use the exponent on span.'),
   (i,r)=>{const p=6*(i+2);
     return story(`A simply supported ideal beam has a central ${p} N load and EI of 100000 N·m². Initial span is 2 m. ${r?'Double the span.':'Use this span.'} Evaluate the final drop in millimeters using P times span cubed divided by 48 EI in meters.`,
       N('Center drop?',p*(r?64:8)/4800,'mm','Cube the span in meters, multiply by force, divide by forty-eight times rigidity, then convert to millimeters.','One meter equals one thousand millimeters.'),bendRule(i));},
   ({mm,s},u,k,intro)=>cap('Span   '+s+' m   ·   enlarged sag')+weight(400,124,12,u)+bent(u,mm*2.1)+foot(mm+' mm',intro));
 const combinedRule=i=>Q(i,'How is the deck load transferred into the two frames?',
   'Each upward reaction becomes the equal downward load on that frame','Each frame receives the full cart load','The frames exert no force on the deck',
   'The support and deck exert equal and opposite forces on one another.','Isolate the deck from the structures below.');
 plan(24,'Two frames under a deck','Transfer each reaction to an apex and classify member forces.',combinedRule,
   choose(1,'A cart is halfway across the symmetric deck. Which frame receives a greater vertical load?',endNames,2,'The load is centered between two supports.','Compare lever arms.'),
   [['Position in m',1,2,3],['Highlight','Diagonal','Tie']],tData('Center the deck load.','Inspect the ties.',2,'Move to the right.'),
   (a,b)=>{const [l,r]=reactions(24,a+1),f=b?4:5;
     return [{l,r},[['Left apex',l+' N'],['Right apex',r+' N'],['Member type',b?'Tension':'Compression'],['Left magnitude',l*f/6+' N'],['Right magnitude',r*f/6+' N']]];},
   'Trace each support into a separate symmetric triangle. Compare the same member type across both frames.',
   loadNote+' The 24 N deck load is passed to two independent frames. '+triangleNote,
   force(8,'One frame receives 12 N at its apex. What is its tie tension?','Four sixths of twelve is eight.','Balance the horizontal component.'),
   (i,r)=>{const p=24*(2+i),x=1+i%3,left=i%2;
      return story(`A weightless 4 m deck has a ${p} N point load ${x} m from its left end. Each end rests on a separate symmetric frame with half-base 4, height 3, diagonal 5 and a horizontal tie. Analyze the ${left?'left':'right'} frame’s ${r?'tie':'diagonal'}.`,
       trussMagnitude(p*(left?4-x:x)/4,r),typeQ(i,r),compare(i,4-x,x,'Which frame receives more load?',endNames),combinedRule(i));},
   ({a,b,l,r},u,k,intro)=>cap('Deck   ·   '+(a+1)+' m from left')+panel(178,174,445,20,white,'@metal',5)+weight(303+97*a,113,24,u)+
    triangleFrame(206,305,.89,b,u)+triangleFrame(594,305,.89,b,u)+foot('Apex loads   '+l+' N and '+r+' N',intro));

 // Virtual supports, independent spring responses and uniform contact pressure.
 const layers=()=>series(3,j=>panel(46,257+40*j,708,40,edge,[clay,ink,blue][j],5)+
    series(13,k=>line([62+52*k,277+40*j],[83+52*k,270+40*j],j===0?sand:edge,4)));
 const spring=(x,y,h,color=aqua)=>path('M'+x+' '+y+' L'+seq(10).map(i=>[x+(i%2?-16:16),y+h*(i+1)/11].join(' ')).join(' L')+' L'+x+' '+(y+h),color,'none',5);
 const displace=(d,ask='Modeled movement?')=>N(ask,d,'mm','Divide force by the effective stiffness of the springs carrying it.','Use the stiffness in newtons per millimeter.');
 const springRule=i=>Q(i,'How does increasing spring stiffness affect movement at the same load?',
    'Less movement','More movement','Identical movement','The model divides load by stiffness.','Use the same load in both trials.');
 const groundNote=only+'Independent ideal springs stand in for support response. Force equals spring stiffness times movement. Every spring remains in contact. Actual ground can yield, drain and change over time. The movement scale is exaggerated.';
 plan(31,'A ground model','Compare idealized spring response under a fixed load.',springRule,
   Q(2,'Two supports move by different amounts under equal load. Which one is stiffer in this model?',
     'The one moving less','The one moving more','They must match','Higher stiffness means less displacement under equal force.','Hold force constant.'),
   [['Total stiffness in N/mm',1,2,4],['Load in N',8,16]],tData('Try greater stiffness.','Raise the force.',2,'Choose the stiffest support.'),
   (a,b)=>{const k=2**a,f=8*(b+1),d=f/k;
     return [{d,k,f},[['Total stiffness',k+' N/mm'],['Force',f+' N'],['Movement',d+' mm']]];},
   'Compare the spring length with the dashed initial position. All the drawn springs together have the selected stiffness.',groundNote,
   displace(3,'At 12 N and combined stiffness 4 N/mm, what movement is predicted?'),
   (i,r)=>{const f=4*(3+i),k=i%2?2:4;
     return story(`A virtual spring has stiffness ${k} N/mm under ${f} N. ${r?'Add a matching spring in parallel. The two equal springs share that same force total.':'Keep one spring.'}`,
      displace(f/(r?2*k:k)),springRule(i));},
   ({k,d,f},u,b,intro)=>{const y=169+4*d*u;
     return cap('Combined   '+k+' N/mm')+layers()+line([135,168],[665,168],edge,3,'4 9')+series(4,j=>spring(234+111*j,y,343-y))+
       panel(156,y-20,488,21,white,'@metal',5)+weight(400,y-70,f,u)+foot(d+' mm',intro);});
 const tiltRule=i=>Q(i,'Which quantity best captures unequal downward movement at two supports?',
   'Absolute difference between movements','Their sum alone','The larger load alone',
   'Equal movement at both ends translates a deck without tilting it. Unequal movement changes the relative height.','Compare their final levels from a common start.');
 const deltaQ=(n)=>N('Absolute settlement difference?',n,'mm','Take the larger downward displacement minus the smaller.','Check both movements.');
 const lowerEnd=(i,l,r)=>compare(i,l,r,'Which end is lower after movement?',['Left','Right','Level']);
 const levelDeck=(l,r,u)=>{const a=199+8*l*u,b=199+8*r*u;
   return layers()+line([130,199],[673,199],edge,4,'5 8')+spring(205,a,343-a)+spring(595,b,343-b)+
   region([[177,a-16],[623,b-16],[623,b],[177,a]],white,'@metal',4)+led([205,a-10],u)+led([595,b-10],u);};
 plan(32,'One deck, two readings','Separate mean settlement from the difference that produces tilt.',tiltRule,
   Q(0,'Both ends move down 4 mm. How does their relative height change?',
    'No change','A 4 mm step','An 8 mm step','The two changes cancel when comparing heights.','Compare the two final heights.'),
   [['Left movement in mm',2,4,6],['Right movement in mm',2,4]],tData('Move just the left end.','Match the right end.',2,'Lower the left further.'),
   (a,b)=>{const l=2+2*a,r=2+2*b;
      return [{l,r},[['Left',l+' mm'],['Right',r+' mm'],['Mean',(l+r)/2+' mm'],['Difference',Math.abs(l-r)+' mm']]];},
   'Use the dashed line as the common starting height. Compare movement of both ends with their mean.',
   only+'Both supports start level. Positive measurements point down. The deck traces their final positions. Motion and tilt are exaggerated.',
   N('One support moves down 7 mm and the other 2 mm. Absolute difference?',5,'mm','The larger value exceeds the smaller by five.','Subtract the smaller reading.'),
   (i,r)=>{const l=2*(i+2),q=l+dx(i)*(i+2);
     return story(`Starting level, the left support moves down ${l} mm and the right moves down ${q} mm. ${r?'Both then sink another 3 mm.':'No later movement occurs.'}`,deltaQ(Math.abs(l-q)),lowerEnd(i,l,q),
       N('Final mean settlement?',(l+q)/2+(r?3:0),'mm','Average the final movements, including the common shift.','Add any further movement to both ends.'));},
   ({l,r},u,k,intro)=>cap('Down   ·   '+l+' mm and '+r+' mm')+levelDeck(l,r,u)+foot('Difference   '+Math.abs(l-r)+' mm',intro));
 const pressureRule=i=>Q(i,'At fixed total load, what happens to average pressure when contact area doubles?',
   'It halves','It doubles','It stays fixed','Average pressure is total normal force divided by area.','Check which quantity is in the denominator.');
 const pressure=(v)=>N('Mean contact pressure?',v,'N/m²','Divide force by the supported contact area. Each equal area carries the same force in this ideal case.','Use the final area.');
 plan(33,'Sharing the contact','Distinguish constant total force from changing mean pressure.',pressureRule,
   Q(1,'A wider base supports an unchanged load. Which quantity stays fixed?',
     'Total downward load','Mean pressure on the ground','Contact width','A broader base redistributes the same load.','Check the stated inputs.'),
   [['Area in m²',2,4,6],['Load in N',24,48]],tData('Double the footprint.','Increase the force.',2,'Try a broader base.'),
   (a,b)=>{const n=2*(a+1),f=24*(b+1);
     return [{n,f},[['Total load',f+' N'],['Area',n+' m²'],['Mean pressure',f/n+' N/m²']]];},
   'Track the contact tiles and pressure arrows. Change the number of equally loaded tiles at fixed force.',
   only+'Each contact tile represents one square meter. The centrally loaded model spreads force evenly over its entire supported area. Actual distributions depend on ground and base properties. '+ideal,
   N('A 24 N normal force acts over 4 m². Mean pressure?',6,'N/m²','Twenty-four divided by four gives six.','Divide force by area.'),
   (i,r)=>{const n=i%2?2:3,f=6*(i+2);
     return story(`A virtual footing has ${n} square meters of contact and carries ${f} N. ${r?'An extension doubles contact area without changing the total load.':'All of the stated area is supported.'} Assume uniform contact.`,pressure(f/n/(r?2:1)),pressureRule(i));},
   ({n,f},u,k,intro)=>cap('Contact   ·   '+n+' m²')+layers()+weight(400,125,f,u)+
     series(n,j=>{const x=400-45*n+90*j;
       return panel(x+1,183,88,70,white,'@metal',6)+arrow([x+45,268],[x+45,291+f/n*2.9*u],amber,7);
     })+foot(f/n+' N/m²',intro));
 const coupling=i=>Q(i,'Can smaller average settlement coexist with greater tilt?',
   'Yes, the movement can be less even','No, mean movement always fixes tilt','No, equal force guarantees equal movement',
   'The mean and the difference summarize distinct properties. One side can settle much less than the other.','Compare two equal readings with an unequal pair.');
 plan(34,'The uneven site','Apply a support model, then compare both mean and differential settlement.',coupling,
   Q(0,'A pair moves 4 and 4 mm. Another pair moves 1 and 5 mm. Which stays level?',
     'First pair','Second pair','Both pairs','Only the first pair has no differential movement.','Check equality.'),
   [['Stiffness pair','2 and 2','4 and 2','4 and 4'],['Load per support in N',8,16]],tData('Stiffen one side.','Raise both loads.',2,'Stiffen both sides.'),
   (a,b)=>{const k=[a?4:2,a===2?4:2],p=8*(1+b),l=p/k[0],r=p/k[1];
      return [{l,r},[['Stiffness in N/mm',k.join(' and ')],['Load per side',p+' N'],['Movement in mm',l+' and '+r],['Mean',(l+r)/2+' mm'],['Difference',Math.abs(l-r)+' mm']]];},
   'Hold each force constant while changing the support pair. Compare the mean and difference after each trial.',
   groundNote+' Two independent equal loads are applied at support locations. The line joins their markers without redistributing the force.',
   N('Each support gets 8 N. Stiffness values are 2 and 4 N/mm. Difference in movement?',2,'mm','Movements are four and two millimeters.','Divide before comparing.'),
   (i,r)=>{const p=4*(i+2),k=i%2?4:2;
     return story(`Each support receives ${p} N. Starting level, left stiffness is ${k} N/mm and right stiffness is ${6-k} N/mm. ${r?'Add another 4 N at each end.':'Leave the loads fixed.'} Use independent linear springs.`,
       deltaQ((p+(r?4:0))/4),lowerEnd(i,1/k,1/(6-k)),coupling(i));},
   ({l,r,a,b},u,k,intro)=>cap('Per side   '+(b?16:8)+' N')+levelDeck(l,r,u)+weight(205,125,b?16:8,u)+weight(595,125,b?16:8,u)+foot('Mean   '+(l+r)/2+' mm',intro));

 const water=(x,ask,why,hint)=>N(ask,x,'L',why,hint);
 const catchRule=i=>Q(i,'What defines an outlet’s contributing area in this simplified landscape?',
    'Which ground drains toward that outlet','Only the nearest road','Every area in the town automatically',
    'A divide separates water flowing toward different outlets. Slope and routing determine the destination.','Trace paths downhill.');
 const drop=(x,y,u)=>at(x,y,.78,path('M0 -17Q-21 5 -10 13Q0 23 10 13Q21 5 0 -17Z',white,blue,3)+circle([-4,6],3,white,white));
 plan(41,'A moving divide','Identify contributing area by following the downhill route.',catchRule,
   Q(0,'Rain falls on opposite sides of a divide. Must both drops reach the same outlet?','No, they can flow to different outlets','Yes, both are rain','Yes, they must travel the same distance','A ridge can separate two catchments.','Check which way each slope runs.'),
   [['Tiles draining left',2,3,4],['Rain per tile in L',2,4]],tData('Center the divide.','Increase the rainfall.',2,'Move the divide right.'),
   (a,b)=>{const q=a+2,v=2+2*b;
     return [{q,v},[['All tiles',6],['Left tiles',q],['Right tiles',6-q],['Left runoff',q*v+' L'],['Right runoff',(6-q)*v+' L']]];},
   'Each tile receives equal rainfall. Trace drops to the downhill outlet, then shift the divide.',
   only+'Six equal horizontal tiles drain without storage or infiltration. Moving the divide changes their destination. The total water is unchanged at a fixed rainfall.',
   water(12,'Three tiles drain right and each receives 4 L. Right outlet total?','All three deliver their full volume.','Multiply volume per tile by count.'),
   (i,r)=>{const n=7+3*i,h=2+i;
     return story(`A ridge splits ${n} equal tiles. Initially ${h} drain left. ${r?'One of the right tiles is now routed left.':'No paths change.'} Each tile sheds 4 liters. No water is stored.`,
       water(4*(n-h-Number(r)),'How much reaches the right outlet?','The right tiles are those beyond the final left count.','Subtract the left area first.'),catchRule(i));},
   ({q,v},u,k,intro)=>{const top=[100+100*q,210],ends=[[80,352],[720,352]];
     return cap('Rain   ·   '+v+' L per tile')+region([ends[0],top,ends[1]],leafColor,grass,5)+
       series(6,j=>{const x=150+j*100,s=(j<q?0:1),e=ends[s],h=210+(x-top[0])*(e[1]-top[1])/(e[0]-top[0]);
         return series(v/2,m=>drop(x-10+m*21,94+u*75,u))+arrow([x,h-20],mix([x,h-20],[e[0],e[1]-20],.54),ice,5);
       })+led(top,u)+foot('Left   '+q*v+' L   ·   right   '+(6-q)*v+' L',intro);});
 const leafColor='#99e7af';
 const runoffRule=i=>Q(i,'What can a permeable surface change in a rain event?',
    'How much water soaks in instead of running off','The total rainfall before it lands','Whether ground can ever saturate',
    'Permeable surfaces may admit more water. Their actual performance depends on storage, soil and maintenance.','Separate rainfall from the amount leaving the site.');
 const stormNote=only+'Each tile covers one square meter. A rainfall depth of one millimeter supplies one liter per tile. Paving sheds everything. Each green tile keeps up to 4 L in this single event. No evaporation or prior water is included. This is an illustrative volume balance.';
 plan(42,'Restore the square','Alter permeable area on a town map and check runoff alongside a step-free route.',runoffRule,
   Q(1,'One paved tile becomes permeable. With storage available, what can happen to runoff?',
    'It can fall','It must double','It must match the rain forever','Water retained on site does not leave as runoff in this event.','Follow every liter.'),
   [['Green tiles',0,4,8],['Rain in mm',3,6]],tData('Restore four tiles.','Try the larger storm.',2,'Restore eight tiles.'),
   (a,b)=>{const n=4*a,r=b?6:3,held=min(r,4)*n,pathOK=a!==2;
     return [{n,r},[['Permeable area',n+' m²'],['Rain',10*r+' L'],['Stored',held+' L'],['Runoff',10*r-held+' L'],['Step-free link',pathOK?'Open':'Gap at west end']]];},
   'Change the green area, then follow the separate lower walkway from end to end. The eight-tile concept also removes one walkway link.',
   stormNote+' Walkway status is a separate map choice. Permeable paving or a revised route could offer other combinations. Water accounting covers the marked tiles only.',
   water(32,'Rain supplies 40 L. Four green tiles each hold 2 L. Runoff?','Eight liters stay. The rest leaves.','Subtract retained water.'),
   (i,r)=>{const n=3*i+12,g=i+3,h=r?6:3;
     return story(`A square has ${n} one-square-meter tiles, including ${g} green tiles. Rain supplies ${h} liters per tile. Each green tile retains up to 4 liters of its own rain. Paving sheds it all.`,
       water(n*h-g*min(h,4),'Runoff volume?','Subtract actual retention from all rain. A tile cannot retain more than falls on it.','Cap each green tile at the lesser of rain and storage.'),runoffRule(i));},
   ({n,r},u,k,intro)=>cap('Town square   ·   '+r+' mm')+square(n)+series(10,j=>drop(122+j*62,164+66*u,u))+
      segment([[n===8?244:88,305],[708,305]],u)+(n===8?path('M117 283L160 325M160 283L117 325',rose,'none',7):'')+
      foot(n+' green   ·   '+(10*r-n*min(4,r))+' L runoff',intro));
 const storageRule=i=>Q(i,'Why account for water already in a basin?',
    'It reduces the space for new inflow','It always increases outlet capacity','Previous water disappears at each clock tick',
    'Stored volume persists into the next interval. Overflow occurs if the remaining water exceeds available storage.','Carry forward the starting volume.');
 const spill=(v)=>water(v,'Overflow during this interval?','Combine prior volume with inflow. Release up to the outlet limit. Any excess over storage spills.','Overflow cannot be negative.');
 const basinModel=(a,b)=>{
   const q=4+6*a,start=b?8:0,out=min(5,q+start),end=min(12,q+start-out),excess=q+start-out-end;
   return [{q,start,end,excess},[['Initial',start+' L'],['Inflow',q+' L'],['Release',out+' L'],['Stored',end+' L'],['Overflow',excess+' L']]];
 };
 plan(43,'Room for the next storm','Apply conservation to storage, release and overflow within an interval.',storageRule,
   Q(0,'A basin has room for 4 L after release and receives 6 L. How much exceeds that room?',
     '2 L','4 L','6 L','Only the extra two liters overflow.','Subtract available space.'),
   [['New inflow in L',4,10,16],['Initial water in L',0,8]],tData('Add ten liters.','Start partly full.',2,'Increase inflow.'),basinModel,
   'Use a twelve-liter basin and a five-liter release limit. Track the dashed starting level, stored water and any excess.',
   only+'One time step combines inflow with initial water, releases up to five liters from available water, then stores up to twelve liters. Any remainder overflows. This discrete rule simplifies continuous flow.',
   water(2,'Start with 7 L and receive 12 L. Release 5 L and store up to 12 L. Overflow?','Nineteen minus five leaves fourteen. Two exceed storage.','Subtract outlet release and the storage limit.'),
   (i,r)=>{const n=i+3,d=i%2?3:-1,f=3*n+d;
     return story(`A discrete basin starts with ${n} L and receives ${f} L. Its outlet releases up to ${n} L before storage. Capacity is ${3*n} L. ${r?'The outlet limit falls by 2 L for this interval.':'Use this limit.'} Store remaining water up to capacity.`,
       spill(max(0,d+(r?2:0))),water(min(3*n,f+(r?2:0)),'Final stored volume?','Water above capacity spills.','Cap the remaining water at the storage limit.'),storageRule(i));},
   ({q,start,end,excess},u,k,intro)=>cap('Basin   ·   '+q+' L in')+path('M178 116V343H613V116',white,'none',14)+
      panel(188,333-16*max(end,.02),416,16*max(end,.02),ice,blue,6)+line([194,333-start*16],[604,333-start*16],amber,5,'8 8')+
      series(q/2,j=>drop(264+36*j,88+93*u,u))+tag(398,289,end+' L')+(excess?arrow([624,120],[719,194],rose):'')+
      foot('Overflow   '+excess+' L',intro));
 const bottleneck=i=>Q(i,'Why might widening one branch fail to increase discharge?',
   'The shared outlet may already be full','The outlet always doubles its capacity','Incoming water is never conserved',
   'Flow from both branches still passes the downstream limit.','Check which limit is binding.');
 const yWater=(a,b)=>{
   const v=[2,5,9][a],cap=b?12:7,l=min(v,6),right=4,out=min(cap,l+right);
   return [{v,cap,l,out},[['Left inflow',v+' L'],['Right inflow','4 L'],['Left held',v-l+' L'],['Junction held',l+right-out+' L'],['Outflow',out+' L']]];
 };
 const yPicture=(v,l,out,n,u)=>cap('Branch limit   6 L')+segment([[158,143],[400,232]],u,ice,18)+segment([[644,143],[400,232]],u,ice,18)+
    segment([[400,232],[400,346]],u,amber,18)+tag(150,97,v+' L')+tag(651,97,'4 L')+tag(173,260,'Held '+(v-l),rose)+
    tag(612,268,'Limit '+n,ivory)+tag(528,362,out+' L');
 plan(44,'Below the junction','Trace storage at an upstream branch and a downstream bottleneck.',bottleneck,
   Q(2,'Two branches each send 4 L to an outlet limited to 6 L. What waits at the junction?',
    '2 L','6 L','8 L','Only six of eight liters can pass this interval.','Sum the arrivals first.'),
   [['Left inflow in L',2,5,9],['Outlet limit in L',7,12]],tData('Raise the left inflow.','Widen the outlet.',2,'Overload the left branch.'),yWater,
   'Both branches feed the central junction. Inspect water waiting on the left branch separately from water waiting at the outlet.',
   only+'Each interval begins empty. Up to six liters pass the left branch. The right sends all four liters. The shared exit releases up to its limit. Remaining water waits locally without loss.',
   water(3,'Left delivers 6 L and right delivers 4 L. Shared exit passes 7 L. How much stays at the junction?','Ten arrive and seven leave.','Use delivered water.'),
   (i,r)=>{const n=i+2,left=3*n,limit=r?2*n:n,right=n,total=limit+right,exit=total+dx(i);
     return story(`An empty network receives ${left} L on the left, limited to ${limit} L. All ${right} L from the right reach the junction. The outlet allows ${exit} L. ${r?'A separate ditch adds 2 L directly to the junction.':'There is no other inflow.'} Excess waits locally.`,
       water(left-limit,'Held on the left branch?','The left limit applies before the junction.','Compare incoming and admitted left volume.'),
       water(max(0,total+(r?2:0)-exit),'Held at the junction?','Only admitted volumes reach the junction.','Sum deliveries, then cap release.'),bottleneck(i));},
   ({v,l,out,cap:n},u,k,intro)=>yPicture(v,l,out,n,u)+foot('At junction   '+(l+4-out)+' L',intro));

 const demandRule=i=>Q(i,'Why can the total morning demand hide crowding?',
   'Arrivals may concentrate within one interval','Every period must have equal arrivals','Total demand already identifies each peak',
   'The same total can be distributed evenly or clustered. A peak concerns the busiest comparable interval.','Compare counts for intervals of equal duration.');
 const names=['First','Second','Equal'];
 const people=(v,ask,why,hint)=>N(ask,v,'people',why,hint);
 const queueDots=(x,y,n,u,c=aqua,cols=5)=>series(n,j=>{
   const a=x+43*(j%cols)+6*u,b=y+43*Math.floor(j/cols);
   return circle([a,b-10],8,white,c)+panel(a-10,b+1,20,18,c,ink,8);
 });
 plan(51,'The morning wave','Separate peak interval arrivals from a whole-period total.',demandRule,
   Q(0,'Two mornings each bring 20 people in two equal periods. Which pattern has a larger peak?',
    'Five then fifteen','Ten then ten','Both have the same peak','Fifteen in one interval exceeds ten in either balanced interval.','Compare the single largest value.'),
   [['Pattern','Even','Early peak','Late peak'],['Total',12,16]],tData('Move trips earlier.','Increase demand.',2,'Move the peak later.'),
   (a,b)=>{const n=12+4*b,x=n/2+[0,4,-4][a];
     return [{x,y:n-x},[['Interval one',x],['Interval two',n-x],['Total',n],['Peak',max(x,n-x)]]];},
   'Compare the two platforms over equal intervals. Keep the morning total fixed while changing how arrivals are distributed.',
   only+'Demand counts those arriving to travel, including anyone who cannot board during that interval. Each record covers the same amount of time.',
   people(14,'Arrivals are 14 then 6. Peak count?','Fourteen is the larger interval count.','Compare rather than add.'),
   (i,r)=>{const n=i+3,x=(i%2?4:2)*n,y=6*n-x;
     return story(`Two equal intervals receive ${x} then ${y} travelers. ${r?'Move 1 traveler from the second interval to the first.':'Use this timetable.'}`,people(max(x+Number(r),y-Number(r)),'Final peak arrivals?','Take the larger final count.','Apply any transfers to both intervals.'),compare(i,x+Number(r),y-Number(r),'Which interval is busier?',names),demandRule(i));},
   ({x,y},u,k,intro)=>cap('Arrivals   ·   equal periods')+[x,y].map((n,j)=>display(208+383*j,215,299,254)+tag(208+383*j,145,names[j])+
      queueDots(133+383*j,185,n,u,j?amber:aqua,4)).join('')+foot(x+' then '+y,intro));
 const capacityRule=i=>Q(i,'How is throughput limited when everyone must clear two stages in order?',
    'By the lower capacity when demand is sufficient','By the sum of both capacities','Only by the first stage',
    'Every completed trip must use both stages. An earlier stage cannot force more people through the later one.','Compare the two stage limits.');
 const station=(g,e,u)=>display(199,224,281,251)+display(602,224,281,251)+
   series(g,j=>panel(101+72*j,154,48,98,aqua,glass,8)+line([114+72*j,176],[137+72*j,176],white,6))+
   arrow([362,224],[438,224],ivory)+series(e/2,j=>line([528+40*j,149],[528+40*j,260],amber,10))+
   led([379+44*u,224],u)+tag(199,310,'Gates   '+4*g)+tag(602,310,'Exit   '+e);
 plan(52,'The narrow exit','Distinguish parallel service lanes from sequential bottlenecks.',capacityRule,
   Q(0,'Gates admit ten people in one period. The exit admits six. At high demand how many can clear both?',
    'Six','Ten','Sixteen','All trips use the exit, so at most six complete.','Look for the narrower stage.'),
   [['Gate count',1,2,3],['Exit per period',6,10]],tData('Add a gate.','Widen the exit.',2,'Add the last gate.'),
   (a,b)=>{const g=a+1,e=b?10:6;
     return [{g,e},[['Gates combined',4*g],['Exit capacity',e],['Demand',16],['Completed',min(4*g,e)]]];},
   'Each parallel gate can handle four people per interval. One amber stripe represents two exit places. Compare the two stages.',
   only+'Trips clear both stages in the same period up to the smaller limit. Demand always exceeds each stage here. Travel time between stages is omitted.',
   people(8,'Two gates each pass 4 travelers. The exit allows 10. With ample demand how many finish?','The gates together pass eight.','Add parallel gates, then apply the exit.'),
   (i,r)=>{const g=2*i+2,e=4*g+dx(i)*2;
     return story(`Two parallel gates each pass ${2*g} people per interval. One shared exit then allows ${e}. ${r?'One additional gate with the same capacity opens.':'Only these two gates are open.'} Demand is ample. Ignore transfer time.`,
       people(min(g*(r?6:4),e),'Maximum completed trips this interval?','Add parallel gate capacity, then apply the shared exit limit.','Every traveler must use the exit.'),capacityRule(i));},
   ({g,e},u,k,intro)=>cap('People per interval')+station(g,e,u)+foot('Completed   '+min(g*4,e),intro));
 const queueRule=i=>Q(i,'When does a waiting line shrink if nobody leaves before boarding?',
   'When service exceeds new arrivals and a queue was present','When new arrivals equal service','Whenever more people arrive',
   'The change equals arrivals minus people served. Equal counts leave an existing line unchanged.','Include those already waiting.');
 const queueModel=(a,b)=>{const n=3+3*a,s=5+2*b,c=max(0,n-s),q=max(0,c+5-s);
     return [{n,s,c,q},[['Start',0],['First arrivals',n],['Service each period',s],['First waiting',c],['Second arrivals',5],['Final waiting',q]]];};
 const waiting=(v)=>people(v,'How many still wait after the final service?','Carry the queue forward, add arrivals and subtract service without dropping below zero.','Unused seats expire in their period.');
 plan(53,'The next shuttle','Propagate a waiting queue without banking unused seats.',queueRule,
   Q(0,'Four already wait. Five arrive and five board. How many still wait?',
    'Four','Zero','Nine','The incoming group uses as many places as were served. The queue length is unchanged.','Start with the four.'),
   [['First arrivals',3,6,9],['Seats each time',5,7]],tData('Leave a small line.','Add seats.',2,'Raise the first wave.'),
   queueModel,'Compare each boarding period. Look for unused seats when the line is short and for people left over after both trips.',
   only+'The line starts empty. Arrivals join before service. Nobody leaves except by boarding. A shuttle takes the smaller of those waiting and its seats. Unused seats expire after departure.',
   people(2,'Six people wait, three arrive and seven board. How many remain?','Nine are available and seven board.','Begin with the existing line.'),
   (i,r)=>{const x=i+3,h=i%2?x+2:x-1,z=2*x;
     return story(`A queue begins empty. First ${h} people arrive, then ${z} more arrive in a second interval. Each service takes up to ${x} people after that interval’s arrivals. ${r?'Only the second service gains 1 extra seat.':'Use equal capacity.'} No one abandons the line.`,
       waiting(max(0,h-x)+z-x-Number(r)),queueRule(i));},
   ({n,s,c,q},u,k,intro)=>cap('Shuttle   ·   '+s+' seats')+display(411,201,574,149)+series(s,j=>panel(164+69*j,178,50,49,white,j<min(n,s)?glass:ink,9))+
      circle([253,282],24,edge,ink)+circle([566,282],24,edge,ink)+tag(188,357,'Waiting')+
      (c?queueDots(328,343,c,u,amber):led([325,346],u))+foot('After two   '+q,intro));
 const averageRule=i=>Q(i,'Which average describes a trip drawn uniformly from all individual trips?',
   'Total traveler-minutes divided by travelers','The two period means added together','Only the faster period',
   'Each trip should count once. A busier period therefore contributes more to the mean.','Use trip counts as weights.');
 const tripMean=(n)=>N('Mean minutes per traveler?',n,'minutes','Sum traveler counts times their trip durations and divide by the total travelers.','Use the final passenger mix.');
 plan(54,'Whose journey time?','Reconcile period and traveler-weighted means under uneven demand.',averageRule,
   Q(1,'A slower period carries more travelers. Compared with an equal-period average, how does the average traveler fare?',
    'Longer mean time','Shorter mean time','Identical in every case','Giving a larger weight to the longer trips raises the mean.','Count one vote per trip.'),
   [['Morning travelers',2,4,6],['Morning time in minutes',16,24]],tData('Balance traveler counts.','Lengthen morning trips.',2,'Move more trips to morning.'),
   (a,b)=>{const m=2+2*a,t=b?24:16,w=(t*m+8*(8-m))/8;
     return [{m,t,w},[['Morning count',m],['Later count',8-m],['Durations',t+' and 8 min'],['Equal-period mean',(t+8)/2+' min'],['Traveler mean',w+' min']]];},
   'Both periods have equal duration. Compare the circles for morning and later travelers with each trip length in minutes.',
   only+'Every person takes one trip. All travelers within a period have its stated duration. An equal-period average can differ from the average experienced by travelers.',
   N('Three trips take 20 minutes each. One takes 8 minutes. Mean per trip?',17,'minutes','Sixty-eight traveler-minutes over four trips gives seventeen.','Count each individual trip.'),
   (i,r)=>{const x=i+2,y=6+4*(i%8),m=i%2?3*x:x;
     return story(`Morning has ${m} trips of ${y+8} minutes. Later has ${4*x-m} trips of ${y} minutes. ${r?'Each morning trip also incurs 4 minutes of delay.':'There is no extra delay.'} Each person travels once.`,
      tripMean(y+(m/x)*(r?3:2)),N('Total trips?',4*x,'trips','Combine both periods.','Add their traveler counts.'),averageRule(i));},
   ({m,t,w},u,k,intro)=>cap('Time per trip')+series(2,j=>tag(180,170+144*j,j?'Later':'Morning')+queueDots(310,158+144*j,j?8-m:m,u,j?amber:aqua,6)+tag(667,170+j*144,(j?8:t)+' min'))+foot('Mean   '+w+' min',intro));

 const rangeRule=i=>Q(i,'What does passing every listed demand scenario establish?',
    'Coverage for those scenarios','A guarantee for all futures','A probability for every possible failure',
    'Testing a bounded set supports a statement about that set. Conditions outside it remain uncertain.','Which scenarios were actually checked?');
 const coverage=(i,c,n)=>check(i,'Can this capacity cover every demand in the stated range?',c>=n,
    'For this fixed capacity the upper end of demand is the strictest test. Equality meets the target.','Compare supply with the largest allowed demand.');
 const demandPlot=(low,high,c,u)=>line([109,224],[691,224],white,4)+
   panel(109+23*low,199,23*(high-low),49,ice,glass,12)+line([109+23*c,155],[109+23*c,289],amber,7)+
   led([109+23*(low+u*(high-low)),224],u)+tag(109+23*low,309,low)+tag(109+23*high,309,high)+tag(109+23*c,132,'Seats   '+c,amber);
 plan(61,'Beyond the forecast','Evaluate coverage over a stated interval of possible demand.',rangeRule,
   Q(0,'A route handles the central forecast. What should be checked before claiming coverage across a range?',
     'Demand at the upper end','Only the smallest demand','Only the midpoint repeated','A fixed service must meet even the largest stated demand to cover the whole range.','Find the most demanding case.'),
   [['Forecast range','8 to 12','10 to 16','10 to 20'],['Seats',12,16]],tData('Widen the range.','Add capacity.',2,'Inspect the widest case.'),
   (a,b)=>{const l=a?10:8,h=12+4*a,c=12+4*b;
     return [{l,h,c},[['Demand range',l+' to '+h],['Seats',c],['Largest shortfall',max(0,h-c)],['All served',yesNo(h<=c)]]];},
   'Compare the seat marker with both ends of the demand interval. Each location inside the band represents a possible scenario.',
   only+'There are no probability weights. The service capacity stays fixed in each scenario. Shortfall equals demand above capacity or zero.',
   people(4,'Up to 20 travelers may arrive. There are 16 seats. Largest shortfall?','The high end exceeds capacity by four.','Test the upper end.'),
   (i,r)=>{const x=5*i+10,h=x+3,c=h+dx(i);
     return story(`Demand ranges from ${x} to ${h} travelers. Service offers ${c} seats. ${r?'A contingency removes one seat.':'All seats remain available.'} Every traveler needs a seat.`,
       people(c-Number(r),'Final seats available?','Apply any contingency before the comparison.','Start with the original seat count.'),coverage(i,c-Number(r),h),rangeRule(i));},
   ({l,h,c},u,k,intro)=>cap('Possible arrivals')+demandPlot(l,h,c,u)+foot('Range   '+l+' to '+h,intro));
 const whole=i=>Q(i,'What belongs in a fair comparison of lifetime costs?',
   'Initial and later costs over a shared period','Only the opening bill','Only repairs from the more expensive plan',
   'Plans can trade a smaller initial cost for recurring work. Apply the same horizon and assumptions to both.','List costs before and after opening.');
 const cost=(n,ask)=>N(ask,n,'credits','Add the opening cost and all scheduled payments in the stated horizon.','Multiply each recurring charge by its frequency before adding once-only charges.');
 const priceNote=only+'All plans use model credits with no discounting, inflation or resale. Each full period incurs one upkeep payment. Actual evaluations can also include timing, user impacts and residual value.';
 const ledger=(name,n,v,u)=>{const x=name==='A'?228:572;
   return display(x,222,305,277)+tag(x,129,'Plan '+name)+
    horizontal(x-108,176,216,n/80,26,aqua)+horizontal(x-108,240,216,v*u/80,26,amber)+tag(x,320,n+' + '+v);};
 plan(62,'Sustaining a path','Compare upfront and recurring costs across a common time horizon.',whole,
   Q(0,'Which fact can reverse an initial price advantage?','More frequent costly upkeep','Matching upkeep in both plans','Renaming the two paths',
    'Repeated extra upkeep can exceed an initial saving.','Compare totals after several periods.'),
   [['Periods',1,3,6],['A upkeep per period',6,10]],tData('Count three payments.','Increase A upkeep.',2,'Extend to six periods.'),
   (a,b)=>{const t=[1,3,6][a],v=t*(b?10:6);
     return [{t,v},[['A opens',20],['A upkeep total',v],['A total',20+v],['B opens',38],['B upkeep total',t*4],['B total',38+t*4]]];},
   'Blue bars show the opening bill. Gold bars accumulate the stated upkeep. Compare both totals at the same date.',priceNote,
   cost(34,'Opening costs 22 credits and three upkeep payments cost 4 each. Total?'),
   (i,r)=>{const k=3+i,a=2*k,b=a+3*k+dx(i);
     return story(`Plan A opens for ${a} credits and costs 5 per period. B opens for ${b} and costs 2 per period. Compare ${k} full periods with no discounting. ${r?'Add a one-time closure cost of 2 credits to B.':'No other charges.'}`,
       cost(7*k,'Total for A?'),cost(b+2*k+(r?2:0),'Total for B?'),compare(i,b+2*k+(r?2:0),7*k,'Which costs less?'),whole(i));},
   ({t,v},u,k,intro)=>cap(quantity(t,'period'))+ledger('A',20,v,u)+ledger('B',38,4*t,u)+foot('Totals   '+(20+v)+' and '+(38+4*t),intro));
 const equityRule=i=>Q(i,'Why publish each neighborhood result beside the town mean?',
   'A gain for many can hide a loss for others','The mean identifies every neighborhood outcome','A faster mean guarantees no one loses',
   'A weighted average can improve even when a smaller group faces a longer trip. Report the distribution as well.','Check each group before combining them.');
 const balanced=(i,v)=>check(i,'Does each district meet the no-increase rule?',v<=0,
   'Each district must pass on its own. A benefit elsewhere cannot cancel an increase under this rule.','Look for any positive change in time.');
 plan(63,'Who still has a detour?','Assess the town average against a separate neighborhood condition.',equityRule,
   Q(1,'A large district gains time. A smaller one loses time. Can the town mean still improve?',
     'Yes, the larger group can dominate','No, every loss raises the mean','No, each person has equal outcomes',
     'A weighted mean includes benefits and losses in proportion to the number of affected travelers.','Consider relative group size.'),
   [['South change in minutes',-2,0,4],['North travelers of eight',4,6]],tData('Leave south unchanged.','Increase the north share.',2,'Introduce a southern detour.'),
   (a,b)=>{const n=4+2*b,s=[-2,0,4][a],d=(-4*n+s*(8-n))/8;
     return [{n,s,d},[['North travelers',n],['South travelers',8-n],['North change','−4 min'],['South change',s+' min'],['Town change',d+' min'],['No district increase',yesNo(s<=0)]]];},
   'Check each row separately. Negative travel-time changes are gains. The no-increase rule requires both districts to avoid a loss.',
   only+'Every represented trip has the listed district change. The weighted mean describes trips. The no-increase condition is an explicit local choice and does not capture every aspect of fair access.',
   N('Six travelers save 4 minutes and two lose 4 minutes. Signed mean change?',-2,'minutes','The total change is negative sixteen over eight people.','Savings have negative sign.'),
   (i,r)=>{const x=i+2,s=dx(i)*4;
      return story(`North trips change by −${4*x} minutes and south trips by ${s} minutes. ${r?'Three quarters of trips are north.':'Equal numbers travel in each district.'} A negative change is faster. No district may face an increase.`,
        N('Weighted mean change?',r?(-12*x+s)/4:(-4*x+s)/2,'minutes','Multiply each change by its share, then add.','Preserve both signs.'),balanced(i,s),equityRule(i));},
   ({n,s,d},u,k,intro)=>cap('Time change   ·   minutes')+series(2,j=>tag(155,170+142*j,districts[j])+queueDots(296,159+142*j,j?8-n:n,u,j?amber:aqua,6)+tag(666,170+142*j,j?s:'−4'))+foot('Town mean   '+d,intro));
 const defend=i=>Q(i,'How should the council defend a choice?',
   'Report costs, constraints and district outcomes','Report only the opening price','Hide failures outside the average',
   'A defensible explanation includes the horizon, tradeoffs, uncertain conditions and who experiences the effects.','Identify whose priorities disappear in one total.');
 const finalPlan=(a,b)=>{
   const start=[12,21,29][a],annual=[8,5,4][a],green=[4,6,8][a],rain=b?6:4,q=10*rain-4*green,open=a!==0;
   return [{start,annual,green,q,open},[['Storm',rain+' L per tile'],['Green tiles',green],['Runoff',q+' L'],['Both step-free',yesNo(open)],['Opening and annual',start+' and '+annual],['Six-period total',start+6*annual],['Meets both rules',yesNo(open&&q<=32)]]];
 };
 plan(64,'A promise to two districts','Screen options for runoff and access, then compare full-period cost.',defend,
   Q(0,'The cheapest plan blocks one required step-free route. Which rule should be applied first?',
    'Screen all mandatory conditions','Choose only the opening price','Count only people with a short trip','A mandatory route must be maintained regardless of mean cost.','Separate requirements from preferences.'),
   [['Plan','A','B','C'],['Rain per tile in L',4,6]],tData('Inspect both links in B.','Try heavier rain.',2,'Audit the third plan.'),finalPlan,
   'Require runoff at most 32 L and step-free links for both districts. Screen for these rules before comparing six-period costs.',
   priceNote+' Ten marked tiles each receive four or six liters. Every green tile stores four liters. The redesigned C route keeps both links apart from the tile area. All plan-specific links are shown below the square. A lacks the western connection.',
   cost(51,'Plan B opens for 21 and needs six payments of 5. Total credits?'),
   (i,r)=>{const n=2*i+14,x=i+7,y=x+2,o=n+3,cap=4*(n-x),periods=r?3+i%3:2;
     const both=i%2===0,costA=o+5*periods,costB=o+11+2*periods;
     const access=both?'Both plans connect east and west with step-free links.':
       'A offers a step-free link to the east only. B offers step-free links to both districts.';
     const why=both?`Both plans meet the runoff and access rules. A costs ${costA} credits and B costs ${costB} over ${periods} periods.`:
       'Both plans meet the runoff limit. Only B has a step-free link to the west as well as the east.';
     return story(`In a new proposal, A and B each have ${n} tiles. Each tile receives 4 L and green tiles store it all. A has ${x} green tiles and B has ${y}. Runoff must not exceed ${cap} L. The east and west districts each need a step-free link. ${access} Opening costs are A ${o} and B ${o+11} credits. Upkeep per period is A 5 and B 2. Compare ${periods} periods without discounting.`,
       water(4*(n-y),'Runoff for B?','Only conventional tiles shed water in this event.','Subtract the green count before multiplying.'),
       cost(costA,'Total cost for A?'),choose(i,'Lowest-cost plan meeting both rules?',['A','B','Neither'],both&&costA<costB?0:1,why,'Check each district’s access and the runoff limit before comparing total costs.'),defend(i));},
   ({green,open,a,b,q},u,k,intro)=>cap('Plan '+['A','B','C'][a]+'   ·   '+(4+2*b)+' L per tile')+square(green)+
     segment([[open?84:216,302],[415,302],[704,302]],u)+(!open?path('M112 287L141 320M141 287L112 320',rose,'none',5):'')+
     foot('Runoff   '+q+' L',intro));
})(typeof window==='undefined'?globalThis:window);
