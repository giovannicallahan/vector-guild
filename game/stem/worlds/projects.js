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
   story:(j,t)=>({stock:j===2?2+Math.floor(t*3):j===1?3:2,crew:j===0?3:j===3?3:0,rule:j===2?1:0}),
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
     const d=e+w,n=d*(1+i%5+5*Math.floor(i/15))+(defend?d/2:1+(i% (d-1)));
     const {east,west,r}=split(n,e,w),tied=2*r===d;
     const scene=`${defend?'Critique · A dispatcher claims rounding each quota half up always works.':'New manifest · Use largest remainder, with East first in a tie.'} Divide ${n} sealed cases between East (${e} ${e===1?'person':'people'}) and West (${w} ${w===1?'person':'people'}). Use every case. Equal need per person. ${defend?'Apply the East-first tie rule.':''}`;
     return report(scene,
       ask(i,'Which target respects both the people and the supply?','Whole cases near per-person quotas, summing to '+n,'Half to each crew even when sizes differ, with fractions allowed','First round cases per person up, then multiply by crew size','One complete allocation must conserve inventory.','Check the unit of allocation.'),
       ask(i+1,'What decides the leftover case?',tied?'The declared tie rule':'The larger fractional remainder',tied?'The other crew always gets it':'The smaller fractional remainder','Whichever crew has the larger whole part','Only fractional parts measure the unfilled quotas.','Compare remainders after the floors.'),
       num('How many cases go to East?',east,'cases',`The East quota is ${e*n}/${d}. Its remainder is ${r}/${d}. East gets ${east} and West gets ${west}.`,'Assign whole parts first, then compare fractions.'),
       num(defend?'How many extra cases would the dispatcher promise beyond stock?':'Across all whole inventories and crew sizes, including ties, what is the greatest absolute error for either crew with this two-crew rule?',defend?1:.5,'cases',defend?'Both shares end in one half. Rounding both up requires one extra case.':'Two shares sum to an integer. If their fractions are nonzero they sum to one, and the larger rounds up. Each error is at most half a case.',defend?'Find each exact share before applying the proposed rule.':'Think about the midpoint between two whole cases.'),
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
   story:(j,t)=>({load:j===3?8:Math.round((j+1)*2*t),fee:0,tier:0}),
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
     ask(0,'Why does Summit minus Valley decrease up to the threshold and then increase?','Summit adds less than Valley, then more.','Summit stops charging at the threshold.','The base fee changes with every reading.','Compare marginal rates of 1 and 5 to Valley’s 3.','Look at one more reading in each tier.')],
   brief(i,defend){
     const k=5+i%3,r=2+Math.floor(i/2)%3,a=3+(i%2),f=5+i%7+7*Math.floor(i/42);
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
   story:(j,t)=>({span:j===0||j===1?1:0,cut:j===1?0:1,scale:j>=2?1:0,offset:j===3?Math.floor(2.99*t):0}),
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
     const a=8+(i%5)+5*Math.floor(i/60),b=6+(i%3),c=2+(i%3),d=2+(i%2),pitch=[.5,1.5,2][i%3],mm=2+(i%4);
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

 // The fast source adds one cycle per sample. Between frames it can diverge.
 const wave=(t,f,b,h)=>b+h*Math.cos(2*Math.PI*f*t);
 record(5,'Trigonometry',{
   title:'Light between frames',clip:'beacon',
   goal:'Reconstruct the offset and amplitude of a beacon signal and decide which candidate rotation rate the observations identify.',
   lines:['A beacon sweeps the dark shoreline.','Our sensor takes a single reading.','Between those readings, the signal can move.','Can another timing reveal the difference?'],
   prediction:ask(0,'A sensor takes one sample each second. Could it mistake a rapid oscillation for a slow one?','Yes, it can miss full cycles.','No, every cycle must be counted.','Only if both amplitudes vanish.','The sample times determine what motion you can see.','Imagine a wheel turning once between two photos.'),
   reason:ask(2,'Which strategy could reveal what happened between samples?','Take a reading at an intermediate instant.','Recolor the recorded points.','Round all measurements to integers.','An intermediate measurement can rule out a candidate.','Which operation adds information?'),
   controls:[ctrl('rate','Candidate signal',['Slow','Fast','Both']),ctrl('step','Sample interval',['1 s','0.5 s','0.25 s']),ctrl('amp','Amplitude in units',[3,4,2]),ctrl('delay','Compare at',['0 s','0.5 s','1 s','1.5 s','2 s'],'range')],
   trials:[trial('Show both candidates at one-second intervals. Use amplitude 3 and compare at zero.',{rate:2,step:0,amp:0,delay:0}),
     trial('Keep both candidates. Sample twice per second and compare at half a second.',{rate:2,step:1,amp:0,delay:1}),
     trial('Keep the half-second sampling and compare at one second.',{rate:2,step:1,amp:0,delay:2})],
   experiment({rate,step,amp,delay}){
     const dt=1/(2**step),h=[3,4,2][amp],t=delay/2;
     const a=wave(t,.25,5,h),b=wave(t,1.25,5,h);
     return {model:{rate,dt,h,t},rows:[['Slow · 0.25 Hz',fmt(a)+' at '+t+' s'],['Fast · 1.25 Hz',fmt(b)+' at '+t+' s'],
       ['Recorded at cursor',Number.isInteger(t/dt)?'Yes':'No · model only'],['All samples agree',step===0?'Yes':'No'],['Baseline','5 units']],
       task:'Try both curves. Which recorded instant distinguishes the candidates?',ready:true,
       note:'Two noise-free cosine models start at a peak. The baseline is 5. Each dot is a sampled value. Curves between dots are predictions. The cursor reads both models even when a trace is hidden.'};
   },
   story:(j,t)=>({rate:j===0?0:j===1?1:2,step:j===3?1:0,amp:1,delay:Math.round(4*t)}),
   art({rate,dt,h,t},step,phase,run){
     const x=v=>75+163*v,y=v=>351-27*v;
     const trace=(f,c,fast)=>{
       const pts=seq(241,i=>fmt(x(i/60))+','+fmt(y(wave(i/60,f,5,h)))).join(' ');
       return `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="4" ${fast?'stroke-dasharray="8 6"':''}/>`+
       grid(Math.round(4/dt)+1,i=>{const a=x(i*dt),b=y(wave(i*dt,f,5,h));return fast?box(a-4,b-4,8,8,c,'#08101e',1):dot(a,b,10,c)});
     };
     return box(48,68,706,311,'#071728','#395d78')+grid(5,i=>line(x(i),78,x(i),350,'#2b445a')+text(x(i),374,i+' s',ice,21))+
       grid(3,i=>line(65,y(5+i*4-4),742,y(5+i*4-4),'#375770',1)+text(26,y(5+i*4-4)+6,1+i*4,white,22))+
       (rate!==1?trace(.25,teal,false):'')+(rate!==0?trace(1.25,amber,true):'')+line(x(t),78,x(t),352,white,2)+
       text(140,422,'● 0.25 Hz',teal,25)+text(398,422,'■ 1.25 Hz',amber,25)+text(641,422,dt+' s steps',white,24);
   },
   guide:[num('A repeating beacon ranges from 2 to 10. What is its amplitude?',4,'units','The peak-to-trough range is twice the amplitude.','Measure the distance from the middle to a peak.'),
     ask(0,'Two zero-phase cosines differ by one cycle per second. Why do they agree at integer seconds if their amplitudes and baselines match?','At each such time their phases differ by whole turns.','The faster model must have a longer period.','Integer timestamps force the signal values to be integers.','Adding any whole number of turns leaves cosine unchanged.','Compare the angles modulo one full turn.')],
   brief(i,defend){
     const T=4+2*(i%3),dt=1+(i%2),a=2+(i%5),b=8+Math.floor(i/3);
     const duration=dt*T,offset=defend?2*dt:dt/2;
     const scene=`${defend?'Critique · A technician says a longer record on the same clock will settle the rate.':'Beacon survey · Reconstruct the light curve.'} Only two cosine models are possible. Both start at a peak and have positive amplitude. Over ${duration} seconds one makes 1 turn, the other ${T+1} turns. We sample every ${dt} s from zero. The measured peak is ${b+a} and trough is ${b-a}. Treat readings as exact.`;
     return report(scene,
       ask(i,'Which quantities can the observed extrema determine uniquely?','Midline and amplitude','True rate and total turns','Only the midline','Both candidates reach their extremes at recorded times. Their cycle counts can still differ.','What stays the same when cycles slip between readings?'),
       num('Find the midline.',b,'units','Average the two extremes.','The midline is halfway between the extremes.'),
       num('Find the amplitude.',a,'units','Half the range is the distance from the midline to the peak.','Use half of peak minus trough.'),
       ask(i+1,`At t = ${offset} s, which is true?`,defend?'Both candidates predict the same value.':'Their predictions differ.',defend?'Their predictions differ.':'The candidates have a common peak.','The lower frequency must give the lower reading at all times.',defend?'At two sample intervals there are two extra whole turns, so the predictions agree.':'Halfway to the next sample, the fast source is an extra half-turn ahead. The slow cosine is nonzero there.','Compute the extra turns since zero.'),
       num('How many extra full turns does the fast model make between consecutive recorded samples?',1,'turn','The difference in cycle counts divided by the number of equal sample intervals is one.','Compare the two cycle counts over the full duration, then divide.'),
       ask(i+2,'What should the team do to distinguish these two candidates?',`Record a new reading ${dt/2} s after the common peak at zero.`,'Repeat the same sample times exactly.','Choose the smoother curve because it looks more natural.','That new time produces opposite, nonzero departures from the midline. The conclusion is limited to the stated candidates.','Choose a timestamp outside the original sample grid.'));
   }
 });

 // The idealized collector has a strictly concave performance surface.
 // For a linear rate r(t)=gt the endpoint sums are independent bounds.
 function integrate(g,hours,n){
   const dt=hours/n;
   const strips=seq(n,i=>({left:g*i*dt,right:g*(i+1)*dt}));
   const sum=key=>strips.reduce((a,x)=>a+x[key]*dt,0);
   return {dt,strips,lower:sum('left'),upper:sum('right'),exact:g*hours**2/2};
 }
 record(6,'Calculus',{
   title:'The fog collector',clip:'collector',
   goal:'Optimize two collector settings on a bounded surface. Validate the total water captured using lower and upper sums.',
   lines:['Fog drifts across the collection screens.','Two settings change the collection rate.','Water accumulates as the morning passes.','How tightly can we bound the total?'],
   prediction:ask(1,'A rate rises from zero over the morning. How will left-endpoint rectangles compare to the true accumulated water?','They underestimate it if the rise is strict.','They overestimate it.','They match the final rate.','On each positive-width interval the initial rate is lower than later rates.','Compare the height of the first rectangle with the rest of that interval.'),
   reason:ask(2,'Why does multiplying a rate by a duration give a volume?','Litres per hour times hours leaves litres.','Time cancels the volume unit.','Any area under a line must be measured in square metres.','The axes supply the units.','Write the two units as a product.'),
   controls:[ctrl('x','Tilt dial x',[0,1,2,3,4,5],'range'),ctrl('y','Mesh dial y',[0,1,2,3,4,5],'range'),ctrl('slices','Equal intervals',[2,4,8,16])],
   trials:[trial('Measure the baseline with both dials at zero and two intervals.',{x:0,y:0,slices:0}),
     trial('Use x = 3, y = 2 and two intervals.',{x:3,y:2,slices:0}),
     trial('Keep x = 3 and y = 2. Compare eight intervals.',{x:3,y:2,slices:2})],
   experiment({x,y,slices}){
     const g=24-(x-3)**2-(y-2)**2,n=2**(slices+1);
     const m=integrate(g,4,n);
     return {model:{x,y,g,n,...m},rows:[['g = 24 − (x − 3)² − (y − 2)²',g+' L/h²'],['Rate after 4 h',4*g+' L/h'],['Step',m.dt+' h'],
       ['Left total',fmt(m.lower)+' L'],['Integral',fmt(m.exact)+' L'],['Right total',fmt(m.upper)+' L'],['Bracket width',fmt(m.upper-m.lower)+' L']],
       task:'Try more intervals. Does a narrower bracket change the exact volume?',ready:true,
       note:'This fictional system collects at rate g × t litres per hour for the first four hours. Both dials lie between 0 and 5. The heat map samples integer settings. Gold steps mark upper bounds and the blue bars mark lower bounds. Real weather is more variable.'};
   },
   story:(j,t)=>({x:Math.round(t*3),y:j===0?0:2,slices:j}),
   art({x,y,g,n,strips,dt,lower,upper},step,t,run){
     const color=s=>'hsl('+(185+Math.round((24-s)*2))+',56%,'+(15+s*1.6)+'%)';
     const X=i=>380+i*360/n,Y=v=>341-v*2.52;
     return text(179,98,'Setting map',teal,25)+grid(6,v=>grid(6,u=>{
       const a=46+u*44,b=114+(5-v)*40,s=24-(u-3)**2-(v-2)**2;
       return box(a,b,40,36,color(s),'none',4)+(u===x&&v===y?box(a,b,40,36,'none',amber,4)+dot(a+20,b+18,8,white):'');
     }))+text(180,393,'x '+x+'   /   y '+y+'   /   g '+g,white,24)+
      box(355,81,410,280,'#06192a','#365579')+text(382,113,'Rate · L/h',ice,22,'start')+
      grid(n,i=>box(X(i),Y(strips[i].left),360/n-2,341-Y(strips[i].left),'#347eae','none',0)+
        line(X(i),Y(strips[i].right),X(i+1),Y(strips[i].right),amber,4))+
      line(X(0),341,X(n*t),Y(4*g*t),white,4)+line(380,341,740,341,ice,2)+
      text(380,392,'0 h',ice,23)+text(730,392,'4 h',ice,23)+text(554,430,fmt(lower)+' to '+fmt(upper)+' L',white,24);
   },
   guide:[num('Use g = 20 and r(t) = 20t for the first four hours. What volume does the triangular area under the rate curve represent?',160,'litres','The base is 4 h, and the last rate is 80 L/h. The area is half their product.','The rate starts at zero.'),
     ask(1,'Why does changing only the number of strips leave the real integral unchanged?','The strips approximate the same fixed rate function.','More intervals always slow collection.','The integral equals the right sum for any strip count.','Only the numerical representation changed.','Compare model inputs with measurement resolution.')],
   brief(i,defend){
     const u=defend?6+i%2:2+i%3,v=1+Math.floor(i/2)%4,max=80+i,n=2**(1+i%3),x=Math.min(5,u),g=max-(x-u)**2;
     const scene=`${defend?'Critique · A technician recommends the unconstrained peak.':'Morning study · Maximize the volume collected.'} Both dials range continuously from 0 through 5. Let g = ${max} − (x − ${u})² − (y − ${v})² in L/h². From 0 to 4 hours the rate is g × t L/h. At the best allowed setting, check the integral with ${n} equal intervals.`;
     return report(scene,
       num('Choose the maximizing x.',x,'dial units',`The allowed x closest to ${u} is ${x}.`,'Minimize the squared distance within the allowed range.'),
       num('Which y minimizes its squared penalty?',v,'dial units',`The y penalty is zero at ${v}, inside the domain.`,'You can minimize this term separately.'),
       num('What volume is captured at the optimum?',8*g,'litres',`At g = ${g}, the rate rises from zero to ${4*g}. Integrating gives 8g = ${8*g} litres.`,'Use a triangular area or integrate the linear rate.'),
       num('Find the gap between the right and left volume sums.',16*g/n,'litres',`Equal steps make the middle heights cancel in the difference. Multiply the endpoint rate change by 4/${n} hours.`,'Subtract two adjacent endpoint sums and keep their common strip width.'),
       ask(i,'Which independent check uses a valid bracket?','Use left and right endpoint sums with the same positive step.','Use the final rate alone as the volume.','Multiply the first reading by the interval count.','This positive, increasing rate is bounded on each interval by its endpoint readings.','A rate must be multiplied by a duration.'),
       ask(i+1,'Which conclusion follows from the model?',defend?'The proposed unconstrained maximum is unreachable. The best permitted point lies on the boundary.':'The unconstrained peak is inside the box and is the global maximum.',defend?'An unavailable setting is acceptable if its model score is largest.':'A stationary point can never be a maximum.','The same controls maximize collection in every real fog event.','Both squared penalties are nonnegative. Minimizing their sum proves the result within the given box only.','Check the proposed point against the domain and limit the claim to the model.'));
   }
 });

 // Mutually orthogonal rank-one layers, each with its weight folded into one
 // vector. This compares scalar counts, not sizes of encoded image files.
 function raster(n,r,b){
   const vals=[9,6,b];
   const cells=seq(n*n,i=>{
     const row=Math.floor(i/n),col=i%n;
     return seq(3,j=>j).find(j=>row>=j*3&&row<j*3+2&&col>=j*3&&col<j*3+2)??-1;
   });
   return {n,r,b,vals,cells,storage:2*n*r,energy:4*vals.slice(r).reduce((s,v)=>s+v*v,0)};
 }
 record(7,'Linear Algebra',{
   title:'A smaller sky map',clip:'camera',
   goal:'Reconstruct a small brightness grid with independent rank-one layers. Balance coefficient count against squared reconstruction error.',
   lines:['The camera sends a brightness map.','One layer catches the strongest patch.','A second reveals another faint source.','Which details can we afford to lose?'],
   prediction:ask(1,'Must a representation using fewer matrix layers always preserve every pixel?','No. A missing independent layer can erase a feature.','Yes. The brightest pixel determines the entire map.','Yes. Every grid has rank one.','Each missing independent layer can contribute real structure.','Think about two isolated patches in different rows and columns.'),
   reason:ask(0,'What does one outer product store in our model?','One column and one row of coefficients','A list of every possible pixel pair','Only the top-left pixel','The product of one column and one row generates the grid. The scale is folded into the column.','Each pixel is a row weight times a column weight.'),
   controls:[ctrl('rank','Retained layers',[1,2,3],'range'),ctrl('faint','Faint patch brightness',[2,3,5]),ctrl('size','Grid resolution',['8 × 8','10 × 10','12 × 12'])],
   trials:[trial('Use one layer on the eight-square grid with faint brightness 2.',{rank:0,faint:0,size:0}),
     trial('Keep the same source and include a second layer.',{rank:1,faint:0,size:0}),
     trial('Keep two layers and raise faint brightness to 5.',{rank:1,faint:2,size:0}),
     trial('Now retain all three layers.',{rank:2,faint:2,size:0})],
   experiment({rank,faint,size}){
     const m=raster(8+2*size,rank+1,[2,3,5][faint]);
     const {n,r,storage,energy}=m;
     return {model:m,rows:[['Original',n*n+' values'],['Retained',r+' of 3 layers'],['Factor storage',storage+' values'],
       ['Saved',n*n-storage+' values'],['Sum of squared errors',energy],['Frobenius error',fmt(Math.sqrt(energy))]],
       task:'Choose a smaller representation. What brightness information disappears first?',ready:true,
       note:'Each bright patch is a two-by-two block in its own rows and columns. The three layers are orthogonal. A layer stores two dense vectors of length n with the brightness in one vector. Counts ignore headers and assume identical precision. Pixel values are synthetic.'};
   },
   story:(j,t)=>({rank:j===0?2:j===1?0:1,faint:j===3?Math.floor(2.9*t):0,size:0}),
   art({n,r,vals,cells,storage,energy},j,t,run){
     const light=v=>v===9?'#eefbf9':v===6?'#64e7e9':'hsl(35,94%,'+(19+v*8)+'%)';
     const board=(left,rank,label)=>box(left-6,98,284,284,'#03101e','#356581')+
       grid(n*n,i=>{
         const k=cells[i],span=272/n;
         return box(left+i%n*span,104+Math.floor(i/n)*span,span-2,span-2,k<0||k>=rank?'#122a42':light(vals[k]),'none',2);
       })+text(left+136,89,label,ice,22);
     return board(51,3,'Source')+board(477,r,r+(r>1?' layers':' layer'))+
       line(352,235,442,235,amber,4)+dot(355+84*t,235,8,teal)+
       text(184,425,n*n+' values',white,25)+text(613,425,storage+' values',white,25)+text(400,273,'SSE '+energy,amber,21);
   },
   guide:[num('A 10 × 10 map uses two rank-one layers. Each layer stores two length-ten vectors. How many numbers are stored?',40,'values','Each layer needs 20 values, so two require 40.','Count the row and column for both layers.'),
     num('You discard only a two-by-two patch of brightness 3. Find the sum of squared pixel errors.',36,'squared brightness units','Four cells each contribute 3².','Square each error before adding.')],
   brief(i,defend){
     const n=8+2*(i%4),side=defend?3:2,k=2+Math.floor(i/4),bright=k*(defend?2:3),faint=defend?k+1:k;
     // In a defense compare a 1x1 bright patch with a larger dim patch.
     // If intensities are h and l, their singular values are h and side*l.
     const keep=defend?faint:bright,lost=defend?bright:side*faint,err=lost*lost;
     const scene=`${defend?'Critique · A reviewer would keep the brightest pixel at any cost.':'Camera report · Only one of two independent layers can fit.'} A ${n} × ${n} grid is zero except for one isolated pixel of brightness ${bright} and a ${side} × ${side} square of brightness ${faint} per pixel. These features share no rows or columns. Keep one whole feature as an outer product of two dense vectors with scale included. Minimize total squared pixel error. Count equal-precision values only.`;
     return report(scene,
       ask(i,'Which comparison meets the objective?','Compare the sum of squared values lost by each choice.','Compare only the highest individual brightness.','Count how many pixel coordinates are even.','Each discarded value is replaced by zero. Squaring and summing gives the loss.','Consider every pixel in a patch.'),
       num('How many scalar values does one retained layer store?',2*n,'values',`Each vector has length ${n}. Their product uses ${2*n} stored values.`,'Count both vectors, with no separate scale.'),
       num('Which brightness per pixel should be kept?',keep,'brightness units',`The isolated pixel contributes ${bright**2}. The square contributes ${(side*faint)**2}. Retain the larger total.`,'Compare brightness squared times pixel count.'),
       num('What is the minimum sum of squared errors when keeping just one feature?',err,'squared brightness units',`Only the discarded feature contributes. The smaller squared total is ${err}.`,'Sum the squared values of the omitted feature.'),
       ask(i+1,'Which audit would reproduce your error?','Rebuild the outer product, subtract it pixel by pixel and sum the squared differences.','Subtract image means and report the result.','Add the two vector lengths and call the result error.','An explicit residual grid checks the factor model independently.','The residual is the source minus the reconstruction.'),
       ask(i+2,'What limitation should the report mention?','Scalar counts ignore encoding overhead and equal error need not mean equal scientific value.','Every factorization improves every image.','The compression ratio uniquely identifies what the camera saw.','A small numerical error can still hide a feature of interest. File formats can add overhead.','Distinguish an error metric from the purpose of the measurement.'));
   }
 });
})(typeof window==='undefined'?globalThis:window);
