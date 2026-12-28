/* Synthetic research briefs. All integer choices are bounded and all grading
   follows fixed quantities in the brief. The opening shot supplies no data. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const rubric=['Question and constraints','Method','Evidence','Uncertainty','Reproducibility','Communication'];
 const ctrl=(id,label,options,type='select')=>({id,label,options:options.map(String),initial:0,type});
 const trial=(label,values)=>({label,values});
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 const num=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-7});
 function ask(i,ask,key,a,b,why,clue){
   const answer=(ask.length+i)%3,options=i%2?[a,b]:[b,a];
   options.splice(answer,0,key);return {ask,answer,options,why,clue};
 }
 function report(scene,...questions){
   return {scene,questions:questions.map((q,i)=>({...q,ask:rubric[i]+' · '+q.ask}))};
 }
 const teal='#83f3d2',amber='#ffbf78',white='#f6f5ef',ice='#8dc9ff';
 const text=(x,y,t,c=white,z=26,a='middle')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${c}" text-anchor="${a}" font-family="system-ui,sans-serif" font-weight="600">${t}</text>`;
 const box=(x,y,width,height,fill,stroke='none',r=7)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
 const line=(x,y,u,v,c=ice,weight=2)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${weight}" fill="none" stroke-linecap="round"/>`;
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#0a192f" stroke-width="3"/>`;
 const grid=(n,f)=>seq(n,f).join('');
 const fmt=n=>String(+n.toFixed(3));
 const record=(p,subject,m)=>{
   const id='U01-P0'+p+'-PROJECT';
   bank[id]={...m,id,city:id,subject,rubric,transfer:i=>m.brief(i,false),advanced:i=>m.brief(i,true),
     draw({mode,time,motion,values,data}){
       const run=mode==='experiment',step=run?3:Math.min(3,Math.floor(time/4));
       const t=run||!motion?1:Math.min(1,(time-step*4)/3.1);
       const a=run?data:m.experiment(m.story(step,t));
       return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
         <defs><linearGradient id="lab${p}" x2=".9" y2="1"><stop stop-color="#153756"/><stop offset="1" stop-color="#040a19"/></linearGradient></defs>
         ${box(0,0,800,450,'url(#lab'+p+')','none',0)}
         ${grid(8,j=>line(0,68+j*45,800,68+j*45,'#26435c',.8))}
         ${text(34,44,m.title,white,29,'start')+text(765,44,run?'LIVE MODEL':'0'+(step+1)+' / 04',teal,22,'end')}
         ${m.art(a.model,step,t,run)}</svg>`;
     }};
 };
 // Hamilton allocation for two depots. Ties to East are explicit policy.
 function split(n,e,w){
   const d=e+w,base=Math.floor(n*e/d),r=(n*e)%d;
   const east=base+Number(2*r>=d),west=n-east;
   return {n,e,w,d,east,west,r,base,quota:n*e/d};
 }
 record(2,'Arithmetic',{
   title:'The last supply case',clip:'depot',
   goal:'Allocate an indivisible inventory by team size. Defend a rounding policy and distinguish it from a claim about need.',
   lines:['Two field crews share a shipment.','Their crews have different numbers of people.','A sealed case must stay whole.','Where should the last case go?'],
   prediction:ask(0,'Five cases serve crews of one and two. Can exact proportional shares be whole cases?','No, a third of five is not whole.','Yes, give both crews two.','Yes, round both shares down.','The exact shares are 5/3 and 10/3.','Count cases per three people.'),
   reason:ask(2,'What must any complete allocation preserve?','The number of cases in the shipment','The same number per crew','The larger quota rounded up every time','The two assignments must add to inventory.','Check the manifest after assigning both shares.'),
   controls:[ctrl('stock','Cases at the dock',seq(10,i=>i+5),'range'),ctrl('crew','Crew size · East to West',['1 to 2','2 to 3','3 to 1','1 to 1']),ctrl('rule','Distribution rule',['Largest remainder','Floor both','Round both halves up'])],
   trials:[
     trial('Inspect five cases with one person in East and two in West.',{stock:0,crew:0,rule:0}),
     trial('Keep five cases. Set equal crews and round both halves up.',{stock:0,crew:3,rule:2}),
     trial('Resolve the tie using largest remainder for the same crews.',{stock:0,crew:3,rule:0})],
   experiment({stock,crew,rule}){
     const a=split(stock+5,...[[1,2],[2,3],[3,1],[1,1]][crew]);
     const {n,e,w,quota:q}=a;
     const method=rule===1?Math.floor:Math.round;
     const x=rule?method(q):a.east,y=rule?method(n-q):a.west;
     const spare=n-x-y;
     return {model:{...a,x,y,spare},rows:[['Inventory',n+' cases'],['People · East / West',e+' / '+w],
       ['Exact shares',n*e+'/'+(e+w)+' and '+n*w+'/'+(e+w)],['Assigned · East / West',x+' / '+y],['Unassigned',spare<0?'Short by '+(-spare):spare],
       ['East error',fmt(Math.abs(q-x))+' cases (rounded)']],
       note:'Give each crew its whole part. Put a remaining case with the larger fractional part. In a tie, East goes first by agreement. The policy assumes equal need per person.',
       task:spare?'Adjust the rule to use every case exactly once.':'Change the shipment or crew sizes. When is there a tie?',ready:spare===0};
   },
   story:(j,t)=>({stock:j===2?Math.floor(t*3):0,crew:j===0?3:j===3?3:0,rule:j===2?1:0}),
   art({x,y,e,w,n,spare},step,t,run){
     const crates=(count,v,c)=>grid(count,i=>{
       const u=215+i%7*72,b=v+Math.floor(i/7)*47;
       return `<g opacity="${Math.min(1,Math.max(.28,t*count-i+1))}">${box(u,b,61,38,'#14243a',c,4)+box(u+3,b+3,55,9,c,'none',2)+line(u+15,b+1,u+15,b+37,c,4)+line(u+46,b+1,u+46,b+37,c,4)+line(u+26,b+20,u+35,b+20,c,4)}</g>`;
     });
     return box(28,80,744,126,'#0a1e32','#3a6071')+box(28,220,744,126,'#091828','#344c6f')+
       text(57,134,'EAST  ·  '+e,teal,26,'start')+text(57,167,x+' cases',white,24,'start')+crates(x,100,teal)+
       text(57,274,'WEST  ·  '+w,amber,26,'start')+text(57,307,y+' cases',white,24,'start')+crates(y,240,amber)+
       text(400,404,n+' at dock   /   '+(x+y)+' assigned   /   '+(spare<0?'short by '+-spare:spare+' left'),spare?amber:teal,26);
   },
   guide:[num('With five cases and equal crews, how many cases would two separate half-up decisions promise?',6,'cases','Each 2.5 becomes 3, so the promise exceeds supply.','Add both rounded promises.'),
     ask(1,'Under the agreed East-first tie rule, which split uses five whole cases?','East 3 and West 2','East 2 and West 2','East 2.5 and West 2.5','The remaining case goes to East.','Start with two full cases each.')],
   brief(i,defend){
     const [e,w]=defend?[[1,1],[3,1],[5,3]][i%3]:[[2,3],[3,4],[4,5],[3,2]][i%4];
     const d=e+w,n=d*(1+i%5)+(defend?d/2:1+(i% (d-1)));
     const {east,west,r}=split(n,e,w),tied=2*r===d;
     const scene=`${defend?'Critique · A dispatcher claims rounding each quota half up always works.':'New manifest · Use largest remainder, with East first in a tie.'} Divide ${n} sealed cases between East (${e} people) and West (${w} people). Use every case. Equal need per person. ${defend?'Apply the East-first tie rule.':''}`;
     return report(scene,
       ask(i,'Which target respects both the people and the supply?','Whole cases near per-person quotas, summing to '+n,'Half to each crew even when sizes differ, with fractions allowed','First round cases per person up, then multiply by crew size','One complete allocation must conserve inventory.','Check the unit of allocation.'),
       ask(i+1,'What decides the leftover case?',tied?'The declared tie rule':'The larger fractional remainder',tied?'The other crew always gets it':'The smaller fractional remainder','Whichever crew has the larger whole part','Only fractional parts measure the unfilled quotas.','Compare remainders after the floors.'),
       num('How many cases go to East?',east,'cases',`The East quota is ${e*n}/${d}. Its remainder is ${r}/${d}. East gets ${east} and West gets ${west}.`,'Assign whole parts first, then compare fractions.'),
       num(defend?'How many extra cases would the dispatcher promise beyond stock?':'What is the greatest possible absolute error for either crew under this two-crew nearest-share rule?',defend?1:.5,'cases',defend?'Both shares end in one half. Rounding both up requires one extra case.':'Two shares sum to an integer. If their fractions are nonzero they sum to one, and the larger rounds up. Each error is at most half a case.',defend?'Both crews have a half-case remainder.':'Think about the midpoint between two whole cases.'),
       ask(i+2,'What would let a second team reproduce the decision?','Inventory, both team sizes, rounding rule and tie policy','Inventory and the rounded East share only','A photo of one cart and the time','The rule and its inputs determine every step.','Could they handle an equal remainder?'),
       ask(i+3,'Which statement belongs on the dispatch note?','The split assumes equal per-person need and uses the full shipment.','Dividing all cases proves both teams have enough.','The team with the most cases must have the greatest individual need.','A proportional rule alone cannot establish real needs.','Separate a policy from a measurement of need.'));
   }
 });

 // Rates are per complete transmission. The second tier never rebills earlier traffic.
 function bill(k,r,x,a=3,f=6){
   const rise=a-1,b=f+rise*r,t=2*a-1;
   const A=f+a*x,B=b+Math.min(k,x)+t*Math.max(0,x-k);
   return {k,r,x,a,f,b,t,A,B};
 }
 record(3,'Algebra',{
   title:'Signal at the summit',clip:'station',
   goal:'Compare a flat per-reading rate with a tiered rate. Find every tie on the permitted domain, then stress-test a fee change.',
   lines:['Two stations send their weather readings.','One plan changes rates after a threshold.','Which readings incur the higher price?','Look for every place the bills meet.'],
   prediction:ask(1,'Two plans first tie at three readings. Can a later rate increase create another tie?','Yes, their order can reverse again.','No, any two plans intersect at most once.','No, increasing bills cannot meet.','The second plan can change slope.','Identify the different rate intervals.'),
   reason:ask(0,'A higher rate applies after five readings. Which part of a seven-reading bill gets that higher rate?','Only readings six and seven','All seven readings','The first five readings','Earlier readings stay in their own tier.','Decide how many exceed five.'),
   controls:[ctrl('load','Readings sent',seq(13,i=>i),'range'),ctrl('fee','Summit base fee',['12','14','16','18']),ctrl('tier','Readings in the first tier',[5,4,6])],
   trials:[trial('Compare base fees at zero readings.',{load:0,fee:0,tier:0}),
     trial('Read both bills at three readings. Use a Summit base of 12 and a tier of five.',{load:3,fee:0,tier:0}),
     trial('Check the other side of that same threshold at seven readings.',{load:7,fee:0,tier:0}),
     trial('At seven readings raise just the Summit base to 14.',{load:7,fee:1,tier:0})],
   experiment({load,fee,tier}){
     const m=bill([5,4,6][tier],3+fee,load);
     const {k,x,b,A,B}=m;
     return {model:m,rows:[['Valley','6 + 3 × '+x+' = '+A],['Summit',b+' + '+Math.min(k,x)+' + 5 × '+Math.max(0,x-k)+' = '+B],
       ['Above first tier',Math.max(0,x-k)+' readings'],['Difference · Summit − Valley',B-A+' credits'],['Lower cost',A===B?'Tie':A<B?'Valley':'Summit']],
       task:'Find the ties as you vary the fee. What happens when they merge?',
       note:'A day has 0 to 12 readings, all whole. Valley charges 6 plus 3 per reading. Summit charges a base, then 1 per reading up to the threshold and 5 for each extra. Lines between dots show trends only.',ready:true};
   },
   story:(j,t)=>({load:j===3?7:Math.round((j+1)*2*t),fee:0,tier:0}),
   art({k,r,x,A,B},j,t,run){
     const px=i=>86+i*54,py=y=>356-y*4.25;
     const series=seq(13,i=>bill(k,r,i));
     const curve=(key,color)=>{
       const pts=series.map((m,i)=>px(i)+','+py(m[key])).join(' ');
       return `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="4"/>`+
        grid(13,i=>key==='A'?dot(px(i),py(series[i][key]),i===x?10:6,color):box(px(i)-6,py(series[i][key])-6,12,12,color,'#132b40',1));
     };
     return box(55,66,705,316,'#071527','#345477')+box(px(k),74,px(12)-px(k),282,'#ffb77315','none',0)+
      grid(4,i=>text(42,py(i*20)+7,i*20,ice,20)+line(70,py(i*20),744,py(i*20),'#31516c',1))+
      text(86,105,'● Valley '+A,teal,24,'start')+text(86,137,'■ Summit '+B,amber,24,'start')+
      line(px(x),82,px(x),355,white,2)+line(px(k),80,px(k),355,amber,1)+curve('A',teal)+curve('B',amber)+
      grid(7,i=>text(px(2*i),380,i*2,white,20))+
      text(400,427,x+' readings    /    '+Math.abs(A-B)+' credits apart',white,25);
   },
   guide:[num('Valley charges 6 plus 3 per reading. Summit charges 12 plus 1 for each of the first five, then 5 per extra. At seven readings, what does Summit cost?',27,'credits','Summit costs 12 + 5 + 5 × 2 = 27.','Price the first five before the extras.'),
     ask(0,'Why does the difference shrink and then grow as readings increase beyond the first tie?','Summit adds less than Valley, then more.','Summit stops charging at the threshold.','The base fee changes with every reading.','Compare marginal rates of 1 and 5 to Valley’s 3.','Look at one more reading in each tier.')],
   brief(i,defend){
     const k=5+i%3,r=2+Math.floor(i/2)%3,a=3+(i%2),f=5+i%7;
     const {b,t}=bill(k,r,0,a,f);
     const late=2*k-r,L=late+(defend?-(1+i%(k-r)):2),change=a-1;
     const scene=`${defend?'Critique · A technician counts two ties without checking capacity.':'Tariff audit · Compare every permitted transmission count.'} A day allows 0 to ${L} whole readings. Valley costs ${f} plus ${a} per reading. Summit costs ${b} plus 1 for each of the first ${k}, then ${t} for each extra reading. Fees are in credits.`;
     return report(scene,
       ask(i,'Which counts belong in the analysis?',`Integers from 0 through ${L}`,`Every real value through ${L}`,'Only positive counts below the threshold','Zero readings still incur a base fee, and whole readings define the domain.','Check both endpoints and the unit of billing.'),
       ask(i+1,'What is the Summit bill when x exceeds the threshold?',`${b} + ${k} + ${t}(x − ${k})`,`${b} + ${t}x`,`${b} + ${k} + ${t}x`,'Only the excess belongs in the last term.','At the threshold the two rules must agree.'),
       num('At which permitted count do the bills first tie?',r,'readings',`Before the threshold, solve ${a-1}x = ${b-f}. The first tie occurs at ${r}.`,'Subtract the two rates and the two base fees.'),
       num(defend?'By how many readings does the later algebraic tie exceed capacity?':'At which later permitted count do the bills tie again?',defend?late-L:late,'readings',`The second tie solves ${f} + ${a}x = ${b+k} + ${t}(x − ${k}), so x = ${late}. Capacity is ${L}.`,'Use the higher marginal price only on readings over the threshold.'),
       ask(i+2,'Which check can reproduce the full result?','List both bills at every permitted integer and compare exact values.','Compare bills only at the threshold and the endpoints.','Read two intersections off unrestricted lines.','A finite enumeration checks both pieces and capacity.','Could a tie lie between the chosen samples?'),
       ask(i+3,`If only the Summit base fee rises by ${change}, how do the two algebraic ties move before applying capacity?`,'The first moves one reading later and the second one earlier.','Both move one reading later.','They stay put because the slopes are fixed.',`The difference in rates switches from −${change} to +${change}. One fee increase moves the roots toward the threshold. These prices apply only to this tariff.`,'Compare the signs of the slopes of Summit minus Valley.'));
   }
 });

 // Square paving modules include joints. A single common pitch changes every edge.
 function plan(a,b,c,d,pitch,mm){
   const count=a*b-c*d;
   return {a,b,c,d,pitch,mm,count,area:count*pitch**2,width:a*pitch,drift:a*mm};
 }
 record(4,'Geometry',{
   title:'The observatory plaza',clip:'plaza',
   goal:'Prove that an L-shaped plaza can be covered by whole tiles. Distinguish the drawn grid from an actual paving module and test an installation tolerance.',
   lines:['A mountain garden interrupts the paving.','Trace the two outside edges first.','Leave room for the planted corner.','What if every tile runs wide?'],
   prediction:ask(2,'One drawing square represents one paving module. Doubling the real module edge without changing the drawing does what to the paved area?','It quadruples.','It doubles.','It stays constant.','Both length and width gain a factor of two.','Compare areas of one small and one large square.'),
   reason:ask(1,'Which measurement controls the worst-case extra width of a straight row?','Sum of the possible extra widths along that row','Number of tiles in the entire plaza','Length of the outside perimeter','An error in another row does not extend this row.','Imagine placing the tiles side by side.'),
   controls:[ctrl('span','Outside width in modules',[8,9,10,11,12],'range'),ctrl('cut','Garden width × depth',['2 × 2','3 × 2','4 × 3']),
     ctrl('scale','Nominal module edge',['0.5 m','1 m','2 m']),ctrl('offset','Extra width per module',['0 mm','2 mm','5 mm'])],
   trials:[trial('Survey eight by six modules with a two-by-two garden and half-metre modules.',{span:0,cut:0,scale:0,offset:0}),
     trial('Keep the same plan and double the module edge to one metre.',{span:0,cut:0,scale:1,offset:0}),
     trial('Use the one-metre plan. Make each module five millimetres wider.',{span:0,cut:0,scale:1,offset:2})],
   experiment({span,cut,scale,offset}){
     const m=plan(8+span,6,...[[2,2],[3,2],[4,3]][cut],[.5,1,2][scale],[0,2,5][offset]);
     const {a,b,c,d,pitch,area,count,width,drift}=m;
     return {model:m,rows:[['Plan',a+' × '+b+' minus '+c+' × '+d],['Modules with joints',count],
        ['Nominal area',fmt(area)+' m²'],['Outside width',fmt(width)+' m nominal'],['Test width',fmt(width+drift/1000)+' m'],
        ['Overrun',drift+' mm'],['30 mm allowance',drift<=30?'Within limit':'Exceeds limit']],
       task:'Use a different garden. Which change affects the area without changing the outside width?',
       note:'The garden cuts a rectangle from one corner. The dome is outside the surveyed paving. Each square represents a module including its joint. All modules in this test have the same width change. We check the full bottom row against a 30 mm allowance.',ready:true};
   },
   story:(j,t)=>({span:j===0?1:0,cut:j===1?0:1,scale:j>=2?1:0,offset:j===3?Math.floor(2.99*t):0}),
   art({a,b,c,d,pitch,count,mm,drift},step,t,run){
     const size=Math.min(46,486/a),x=55,y=220-size*b/2,right=x+size*a;
     const tile=(u,v)=>{
       const grass=u>=a-c&&v<d,left=x+size*u,top=y+size*v;
       const gold=v===b-1&&mm;
       const col=grass?'#2a5e50':gold?'#d89443':u<a-c?['#619cb3','#75b0c2','#92c5d2'][(u+v*2)%3]:'#e1bc84';
       return box(left+1,top+1,size-2,size-2,col,'none',2)+(grass?
         line(left+8,top+9,left+size-8,top+size-9,'#94c779',2)+line(left+8,top+size-9,left+size-8,top+9,'#94c779',2):
         line(left+5,top+5,left+size-5,top+5,'#d2eef3',1.8));
     };
     return grid(b,v=>grid(a,u=>tile(u,v)))+
       text(27,222,b,white,25)+text((x+right)/2,393,a+' across',white,25)+
       line(x,372,x+(right-x)*t,372,teal,3)+
       box(565,81,210,288,'#091b2e','#426484')+
       text(670,126,'Garden',teal)+text(670,164,c+' × '+d,white,31)+
       text(670,213,'Module',ice)+text(670,250,pitch+' m',white,29)+
       text(670,298,'Overrun',amber)+text(670,340,drift+' mm',white,29)+
       text(400,435,count+' modules   /   '+mm+' mm extra per edge',white,23);
   },
   guide:[num('An eight-by-six grid has a two-by-two garden in one corner. How many whole paving modules cover the rest?',44,'modules','Subtract the four garden cells once from the 48-cell rectangle.','Trace the corner cutout.'),
     num('Each module is half a metre on a side. What nominal area do those 44 modules cover?',11,'m²','A module covers 0.5² = 0.25 m².','Use the area of one square.')],
   brief(i,defend){
     const a=8+(i%5),b=6+(i%3),c=2+(i%3),d=2+(i%2),pitch=[.5,1.5,2][i%3],mm=2+(i%4);
     const {count,area,drift}=plan(a,b,c,d,pitch,mm),fits=Boolean(i%2)===defend,allowance=drift+(fits?i%4:-(1+i%3));
     const scene=`${defend?'Critique · The installer expects wide and narrow modules to cancel.':'Design check · The client wants guaranteed clearance.'} A rectangle of ${a} columns by ${b} rows loses a garden ${c} columns wide and ${d} rows deep at the upper right. Each remaining square takes one module including its joint. The nominal edge is ${pitch} m, with error up to ±${mm} mm. The full bottom row has ${allowance} mm extra clearance.`;
     return report(scene,
       ask(i,'What needs covering?','All remaining cells exactly once, with the garden uncovered','Every cell of the outer rectangle','The length of the perimeter alone','The garden interrupts the surface.','Separate paved area from boundary length.'),
       ask(i+1,'Which sum counts two non-overlapping rectangles covering the paving?',`${a-c} × ${b} + ${c} × ${b-d}`,`${a} × ${b} + ${c} × ${b-d}`,`${a-c} × ${b-d} + ${c} × ${d}`,'The left strip is full height. The strip under the garden stops at the garden edge.','Split on the left edge of the cutout.'),
       num('What nominal area is paved?',area,'m²',`${count} squares cover ${count} × ${pitch}² = ${area} m².`,'Count the remaining cells, then square the scale.'),
       num('How much wider than nominal could the full bottom row be?',drift,'mm',`All ${a} errors can have the same sign. The upper bound is ${a} × ${mm} = ${drift} mm.`,'A guarantee must include simultaneous maximum errors.'),
       ask(i+2,'How could an independent builder verify the tile count?','Subtract the garden from the full grid, then match a disjoint split.','Multiply the two longest outside edges without a correction.','Recount only the bottom and left edges.','Both decompositions must cover exactly the same grid cells.','Use a second way to partition the plan.'),
       ask(i+3,'What can you guarantee about width?',!fits?'The allowed errors include an overrun beyond clearance.':'Even all maximum positive errors fit the clearance.',!fits?'A zero average is guaranteed by the tolerance.':'The row exceeds clearance even at nominal width.','The garden absorbs any excess in the full bottom row.',`Compare ${drift} mm with ${allowance} mm. This checks width alone, with joints already included.`,'Compare like units on the same row.'));
   }
 });
})(typeof window==='undefined'?globalThis:window);
