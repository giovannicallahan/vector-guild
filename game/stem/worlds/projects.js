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
   const id=(typeof p==='string'?p:'U01-P'+String(p).padStart(2,'0'))+'-PROJECT';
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

 // Integer-second samples of x=A exp(-k t) cos(πt). Fit the envelope,
 // and apply Euler only to E'=-kE. The motion has its own phase.
 record(8,'Differential Equations',{
   title:'Echoes of a pendulum',clip:'pendulum',
   goal:'Fit the decay of an oscillation. Test an exact forecast and a stepped one against a held-out sensor reading.',
   lines:['Watch a pendulum lose its swing.','Trace a curve around the motion.','A computer steps along that curve.','Why might the next reading disagree?'],
   prediction:ask(0,'If a positive amplitude halves every two seconds, what remains after four?','A quarter','Nothing','Half','The second halving acts on the reduced amplitude.','Apply the same factor twice.'),
   reason:ask(2,'What makes equally spaced absolute readings comparable here?','We sample at matching absolute phase.','A damped oscillator never crosses zero.','Each swing takes half as long.','At integer seconds the absolute cosine factor is one in this model.','Check where the cosine has magnitude one.'),
   controls:[ctrl('half','Candidate half-life (s)',[1,2,4]),ctrl('steps','Euler steps per two seconds',[1,2,4,8,32],'range'),ctrl('sensor','Reading at four seconds (mm)',[6,7,5])],
   trials:[trial('Compare the fastest decay with one step.',{half:0,steps:0,sensor:0}),
    trial('Fit a half-life of two seconds. Keep one step.',{half:1,steps:0,sensor:0}),
    trial('Refine to 32 steps. Test a reading of seven.',{half:1,steps:4,sensor:1})],
   experiment({half,steps,sensor}){
     const h=[1,2,4][half],n=[1,2,4,8,32][steps],k=Math.LN2/h,r=1-2*k/n,Y=[6,7,5][sensor];
     const exact=24*Math.exp(-4*k),est=24*r**(2*n),bad=r<=0;
     return {model:{h,k,n,r,Y,exact,est},rows:[['Calibration · 0 and 2 s','24 and 12 mm'],['Candidate law','E(t) = 24 × 2^(−t/'+h+')'],['Model at 2 s',fmt(24*Math.exp(-2*k))+' mm'],
       ['Exact model at 4 s',fmt(exact)+' mm'],['Euler at 4 s',bad?'Invalid · negative intermediate amplitude':fmt(est)+' mm'],
       ['Observed minus exact',fmt(Y-exact)+' mm'],['Euler minus exact',bad?'Use smaller steps':fmt(est-exact)+' mm']],
       note:'Ideal angular frequency π rad/s. Displacement x = E cos(πt), t in seconds. The blue envelope follows E′ = −kE with k = ln(2) / half-life. Euler multiplies E by 1 − kΔt per step. Only the first two readings fit the law.',
       task:bad?'Reduce the step size to preserve a positive amplitude.':h!==2?'Fit the second calibration point.':'Refine Euler. Which gap survives at small steps?',ready:!bad&&h===2};
   },
   story:(j,t)=>({half:j<2?0:1,steps:j===2?Math.min(4,Math.floor(t*5)):j>2?4:1,sensor:j>2?1:0}),
   art({h,k,n,r,Y},step,t,run){
     const X=s=>78+s*160,Yp=a=>237-a*4.78;
     const curve=(f,c)=>'<path d="'+seq(161,i=>(i?'L':'M')+X(i/40)+' '+fmt(Yp(f(i/40)))).join('')+'" fill="none" stroke="'+c+'" stroke-width="4"/>';
     const env=s=>24*Math.exp(-k*s),osc=s=>env(s)*Math.cos(Math.PI*s);
     return text(78,100,'mm',white,23)+text(226,100,'Motion',teal,24)+text(421,100,'Envelope',ice,24)+text(614,100,'Euler',amber,24)+
       line(78,115,78,359)+line(78,237,746,237)+text(44,130,'24',white,21)+text(37,359,'−24',white,21)+
       curve(osc,teal)+curve(env,ice)+grid(5,i=>text(X(i),395,i+' s',white,23))+
       grid(2*n,i=>line(X(2*i/n),Yp(24*r**i),X(2*(i+1)/n),Yp(24*r**(i+1)),amber,3))+
       dot(X(4*t),Yp(osc(4*t)),8,teal)+dot(X(0),Yp(24),8,white)+dot(X(2),Yp(12),8,white)+dot(X(4),Yp(Y),8,white)+
       text(400,433,'● readings    /    half-life '+h+' s    /    '+(2*n)+' steps',r<0?amber:white,23);
   },
   guide:[num('Using only 24 mm at zero and 12 mm at two seconds, what is the fitted half-life?',2,'s','The amplitude halves in two seconds.','Divide the second reading by the first.'),
     ask(1,'With 7 mm observed at four seconds, what happens as you refine Euler?','Euler tends to 6 mm. A 1 mm residual remains.','Euler tends to 7 mm because it follows the instrument.','Refining the method changes the fitted half-life.','Reducing step size addresses integration error.','Compare both methods under one fitted model.')],
   brief(i,defend){
     const A=4*(4+(11*i)%23+23*Math.floor(i/23)),h=1+(i*5)%7;
     const residual=(defend?-1:1)*(1+i%3),obs=A/4+residual;
     const n=defend?2:1,fac=n===1?'0.307':'0.6535';
     return report(`Sensor run · x(t) = E(t) cos(πt), t in seconds. E′ = −kE. The absolute readings are ${A} mm at zero and ${A/2} mm at ${h} s. Reserve ${obs} mm at ${2*h} s for validation. Compare the exact fit with forward Euler at ${n} step${n===1?'':'s'} per calibration interval. Use ln(2) ≈ 0.693.`,
       ask(i,'Which calibration respects the validation plan?',`Fit k = ln(2) / ${h} per second`,'Choose k to force the last point onto the curve.','Use a constant subtraction each second.','The first observed ratio equals exp(−kh) = 1/2.','Use only the first two absolute readings.'),
       ask(i+1,'Which multiplier updates the envelope once per Euler step?',fac,n===1?'0.693':'0.307','1.693','Forward Euler multiplies by 1 − kΔt.','Divide the calibration interval by the number of steps in it.'),
       num('What is the validation residual, observed minus exact?',residual,'mm',`Two halvings give ${A/4} mm. Subtract that from ${obs} mm.`,'Do not subtract an Euler estimate.'),
       ask(i+2,defend?'Can this mismatch by itself distinguish sensor bias from a change in damping?':'Which error can step refinement reduce toward zero?',defend?'No. Collect repeated independent measurements.':'Euler versus the exact trajectory',defend?'Yes. A negative residual proves a faulty sensor.':'Observed minus exact',defend?'Yes. The sign identifies a unique damping law.':'Calibration noise in the instrument','Discretization, model error and observation error are separate.','Hold model parameters fixed.'),
       ask(i+3,'Which comparison isolates the effect of step size?','Keep k and both times fixed. Double the number of steps.','Refit k from all three readings and change the step.','Use a different release amplitude at each resolution.','Keep all physical parameters and the comparison time fixed.','Change one numerical control.'),
       ask(i+4,'What should the report say?','Give the size and sign of the residual. The cause is unresolved.','The integration grid changed the recorded swing.','One validation point establishes the model for every swing.',`The sensor reads ${Math.abs(residual)} mm ${residual>0?'above':'below'} the prediction. Its cause remains unresolved.`,'Compare the held-out value with the analytic solution.'));
   }
 });


 // The final booking can begin at the boundary or one tick earlier.
 // The independent test checks all subsets of the seven requests.
 function slots(early,points,origin=0,unit=1){
   return [[0,2],[1,4],[2,5],[4,6],[5,7],[early?6:7,8],[0,8]].map(([a,b],j)=>({
     id:'ABCDEFG'[j],a:origin+unit*a,b:origin+unit*b,w:j===6?points:1
   }));
 }
 function schedule(jobs,policy){
   const order=jobs.slice().sort((s,t)=>policy===1?s.a-t.a||t.b-s.b:policy===2?t.w-s.w||s.b-t.b:s.b-t.b||t.a-s.a);
   const choices=[];
   for(const j of order)if(choices.every(z=>z.b<=j.a||j.b<=z.a))choices.push(j);
   return choices;
 }
 record(9,'Discrete Mathematics',{
   title:'One dish, seven requests',clip:'dishes',
   goal:'Schedule one radio telescope. Defend a greedy rule by exchange, then test whether the rule can maximize scientific priority.',
   lines:['Seven teams request one radio dish.','Each needs its whole observing window.','Which booking should we keep first?','What if priority matters more than count?'],
   prediction:ask(0,'A request ends at 5 and another starts at 5. With instant changeover, do they conflict?','No','Yes','Only if the first one starts at zero','Use [start, end). The end instant is free.','Which booking needs the shared instant?'),
   reason:ask(1,'What does minimizing the first finish time preserve?','All the time available after a later first finish','The greatest priority in every possible list','The longest single exposure','Starting with an earlier finish leaves every previously feasible later slot available.','Imagine moving the first finish to the left.'),
   controls:[ctrl('policy','Order requests by',['Earliest finish','Earliest start · longer first on ties','Highest priority · then earliest finish']),
     ctrl('early','F starts at tick',[7,6]),ctrl('bonus','Points for G',[2,3,5,8],'range')],
   trials:[trial('Maximize count with F starting at seven.',{policy:0,early:0,bonus:0}),
     trial('Keep the same bookings. Try earliest start.',{policy:1,early:0,bonus:0}),
     trial('Move F to six. Give G five points and use priority first.',{policy:2,early:1,bonus:2})],
   experiment({policy,early,bonus}){
     const points=[2,3,5,8][bonus],jobs=slots(early,points),plan=schedule(jobs,policy),best=schedule(jobs,0).length;
     return {model:{jobs,plan,points,best},rows:[['Chosen windows',plan.map(j=>j.id).join(' → ')],['Count',plan.length+' of '+best+' possible'],
       ['Priority',plan.reduce((s,j)=>s+j.w,0)+' of '+Math.max(best,points)+' possible'],['Other requests','1 point each']],
       note:'One dish, fixed intervals [start, end), instant handoff. For maximum count, sort by finish. Accept each request that starts at or after the last accepted finish. Ties in finish go to the later start. G overlaps all six short requests.',
       task:'Compare the two objectives. Can an optimal count sacrifice priority?',ready:true};
   },
   story:(j,t)=>({policy:j===0?1:j===3?2:0,early:j===3?1:0,bonus:j===3?3:0}),
   art({jobs,plan,points},step,t,run){
     const X=k=>104+k*74;
     return grid(9,j=>line(X(j),104,X(j),366,'#385773',1)+text(X(j),92,j,ice,22))+
       grid(jobs.length,i=>{
         const j=jobs[i],Y=109+i*37,on=plan.includes(j);
         return text(56,Y+23,j.id,on?teal:white,24)+box(X(j.a)+1,Y,(X(j.b)-X(j.a)-2)*Math.min(1,t+.035),28,on?teal:'#315170','none',5)+text(744,Y+23,j.w,on?teal:white,21);
       })+text(744,92,'pts',amber,20)+text(400,407,'Dish   /   '+plan.map(j=>j.id).join('  →  ')+'     ·     '+plan.reduce((s,j)=>s+j.w,0)+' points',teal,25);
   },
   guide:[num('With F starting at 7, how many requests can the dish complete?',4,'windows','A, C, E and F touch without overlapping.','Walk through requests in finish order.'),
     ask(1,'F starts at six. Why choose a five-point G if the goal becomes priority?','G alone earns more points than the three compatible short requests.','G is the earliest to finish.','The dish can now accept overlapping requests.','The same feasible set has two different objective functions.','Compare the best count with the score of G.')],
   brief(i,defend){
     const early=i%2,origin=(17*i)%257,unit=1+(i%4),best=4-early;
     const points=best+((i%4<2)?2:-1),jobs=slots(early,points,origin,unit);
     const first=jobs[0].b,win=points>best;
     const scene=`One dish · indivisible windows [start, end) in ticks. Zero changeover. A–F earn 1 point each, G earns ${points}. ${jobs.map(j=>j.id+' ['+j.a+', '+j.b+')').join(', ')}. Maximize ${defend?'total points':'the number of complete observations'}.`;
     return report(scene,
       ask(i,'Which rule makes the schedule feasible?','Each next start is at least the previous finish.','Use any overlapping windows if they have equal weight.','Order only the start times, regardless of finish.','The endpoint is free, but any positive overlap needs two dishes.','Check the bracket at the right end.'),
       ask(i+1,defend?'Which method remains exact for any positive score assigned to G?':'What is a sound first step?',defend?'Compare G alone with the largest compatible set of unit requests.':`Take A, finishing at ${first}, then scan by finish.`,defend?'Always take G since it has the largest individual score.':'Take G because it leaves no ambiguity.',defend?'Always choose the most observations.':'Choose the earliest start with longest duration on ties.','Earliest finish optimizes count. G conflicts with everything, so also test its score alone.','Split on whether G appears.'),
       num(defend?'How many points can the optimum earn?':'How many requests can the optimum finish?',defend?Math.max(points,best):best,defend?'points':'requests',`A, C and E${early?'':' followed by F'} give ${best} unit requests. G alone scores ${points}.`,'Sort the short requests by finish. Check F against the end of E.'),
       ask(i+2,defend?'What breaks when long jobs carry different weights?':'Why is swapping a first request for A safe for count?',defend?'A swap preserving the count can decrease the score.':'A ends no later, so the rest still fits.','Previously fixed windows can move to fill gaps.','Long jobs no longer use the entire dish.','Exchange preserves a feasible suffix and its count. It may replace a valuable job with a cheaper one.','Identify what the swap preserves.'),
       ask(i+3,'For n unsorted requests, how costly is comparison sorting by finish followed by one counting scan?','O(n log n) overall, including an O(n) scan','O(1) overall because there is one dish','O(log n) overall including reading all n windows','Sort once, then compare each start with one stored finish.','Distinguish sorting from a single scan.'),
       ask(i+4,'What belongs in the recommendation?',defend?(win?'Reserve G for the highest total priority.':'Keep the compatible short group for the highest priority.'):'Certify the maximum count under instant handoff only.',defend?(win?'Prefer the short group because more requests must score more.':'Prefer G because no individual short request beats it.'):'Guarantee the same optimum with arbitrary switching delays.','Earliest finish solves every possible weighting.','Report the stated goal and the assumptions behind the schedule.','Is this a claim about count or about points?'));
   }
 });


 record(10,'Real Analysis',{
   title:'Beyond the last ripple',clip:'ripple',
   goal:'Build a convergence proof from a tail bound, test which hypotheses are essential and refute a claim with a counterexample.',
   lines:['Ripples fade across a pool.','A graph shows only finitely many readings.','What happens beyond the final dot?','Build a bound that covers every tail.'],
   prediction:ask(0,'All twenty visible terms lie near zero. Is that a proof of convergence?','No. The unseen tail still matters.','Yes. Twenty is always sufficient.','Only the first point matters.','A later tail could alternate between two separated values.','Could two different sequences have the same start?'),
   reason:ask(1,'For convergence to L, which condition matters?','For every positive tolerance, some entire tail lies strictly within it.','One term gets close to the target.','All terms stay between two fixed numbers.','The cutoff can depend on the tolerance, then every later term must pass.','Put the tolerance before the choice of cutoff.'),
   controls:[ctrl('rule','Deviation from the target',['−6/n','(−1)ⁿ × 6/n','(−1)ⁿ × 6','n']),
    ctrl('width','Tolerance ε',[3,2,1,0.5]),ctrl('start','Proposed first index N',seq(15,i=>i+1),'range')],
   trials:[trial('Test the increasing sequence with tolerance three, starting at two.',{rule:0,width:0,start:1}),
    trial('Move the first index to three. Check strictness.',{rule:0,width:0,start:2}),
    trial('Switch to a fixed alternating swing of six.',{rule:2,width:0,start:2}),
    trial('Shrink the alternating swing. Use tolerance one from index seven.',{rule:1,width:2,start:6})],
   experiment({rule,width,start}){
     const eps=[3,2,1,.5][width],N=start+1,finite=rule<2;
     const dev=n=>rule===3?n:rule===2?(n%2?-6:6):rule===1?(n%2?-6/n:6/n):-6/n;
     const worst=finite?6/N:rule===2?6:Infinity,ok=worst<eps;
     return {model:{eps,N,rule,points:seq(18,i=>dev(i+1)),ok},rows:[['Target','0'],['Proposed tail','All n ≥ '+N],['Error at N',fmt(Math.abs(dev(N)))],
       ['Largest tail error',finite?'6/'+N:rule===2?'6':'Unbounded'],['Whole tail inside?',ok?'Yes':'No'],
       ['Least successful N',finite?Math.floor(6/eps)+1:'None for this ε']],
       note:finite?'For every n ≥ N, 6/n ≤ 6/N. Equality with ε fails the strict test. Monotone increasing and bounded above is sufficient for convergence over the reals. A shrinking alternating sequence can converge too.':rule===2?'Even and odd terms approach different values. Boundedness alone leaves room for perpetual oscillation.':'The sequence grows beyond every finite bound. Monotonicity alone gives no finite limit.',
       task:'Test a boundary value, then try a smaller tolerance. Keep the proof separate from the finite plot.',ready:true};
   },
   story:(j,t)=>({rule:[1,2,0,1][j],width:j===3?2:0,start:Math.floor(1+t*6)}),
   art({eps,N,rule,points,ok},step,t,run){
     const H=rule===3?6.8:20,X=n=>53+n*38,Y=d=>227-d*H;
     return box(75,Y(eps),685,2*eps*H,'#1a4955','none',0)+
       line(75,Y(eps),760,Y(eps),teal)+line(75,Y(-eps),760,Y(-eps),teal)+line(75,Y(0),760,Y(0),ice,1)+
       text(42,Y(eps),'+ε',teal,19)+text(42,Y(-eps)+14,'−ε',teal,19)+line(X(N),93,X(N),366,amber,2)+
       text(X(N),86,'N='+N,amber,21)+grid(18,j=>{
         const n=j+1,seen=n<=Math.ceil(18*(t+.05));
         return (seen?dot(X(n),Y(points[j]),n<N?5:8,n<N?ice:Math.abs(points[j])<eps?teal:amber):'')+
             (n===1||!(n%3)?text(X(n),388,n,white,21):'');
       })+text(400,430,'ε = '+eps+'   /   '+(run?(ok?'whole tail inside':'tail test fails'):'first 18 terms'),run&&!ok?amber:teal,24);
   },
   guide:[num('For error 6/n, what is the least N such that every n ≥ N has error strictly below one?',7,'index','At n = 6 the error equals one. At n = 7 and beyond it stays smaller.','Solve the strict inequality for an integer.'),
     ask(1,'What rules out convergence of the constant alternating swing?','The odd and even subsequences have different limits.','The first term is negative.','It has no monotone subsequence.','The two constant subsequences disagree.','Inspect indices of each parity separately.')],
   brief(i,defend){
     const L=3+(13*i)%101,A=5+(7*i)%41,eps=1+(i*3)%5,N=Math.floor(A/eps)+1;
     const odd=i%2,form=defend?`${L} + (−1)ⁿ × ${A}/n`:`${L} − ${A}/n`;
     const foil=odd?`bₙ = ${L} + n`:`bₙ = ${L} + (−1)ⁿ × ${A}`;
     return report(`Proof portfolio · For integers n ≥ 1 let aₙ = ${form}. Claim aₙ tends to ${L}. Require |aₙ − ${L}| < ε for every n ≥ N. Test ε = ${eps} and then arbitrary ε > 0. Critique the claim “${odd?'increasing':'bounded'} alone guarantees a finite limit” with ${foil}.`,
       ask(i,'Which order of choices proves the limit?','Given any ε > 0, choose N, then check all n ≥ N.','Choose one N before seeing any tolerance.','Given ε, find a single n ≥ N that passes.','The index may depend on ε and must work for the full tail.','Who picks the tolerance first?'),
       ask(i+1,'Which estimate settles every positive tolerance?',`For n ≥ N, the error is ${A}/n ≤ ${A}/N. Choose N > ${A}/ε.`,`For n ≥ N, the error is at least ${A}/N, so it vanishes.`,'It is enough to check a hundred terms in the band.','The numerator stays fixed and every denominator is at least N.','Use an upper bound on the absolute error.'),
       num('Find the least valid N for the stated numeric ε.',N,'index',`N must exceed ${A}/${eps}. The least integer is ${N}.`,'If the quotient is whole, move one index farther.'),
       ask(i+2,'Why does the proposed bₙ refute the claim?',odd?'It increases without an upper bound.':'Two constant subsequences have distinct limits.',odd?'It is a bounded decreasing sequence.':'It eventually grows larger than every bound.','A single large first term prevents any finite limit.',odd?'Every convergent real sequence is bounded.':'A convergent sequence gives each subsequence the same limit.','Check growth for a linear sequence or parity for alternation.'),
       ask(i+3,'How can a reader check the minimal cutoff?','Check that the bound at N is strictly below ε and that the preceding index fails.','Verify the last dot on a finite chart.','Change the target for any term that crosses the band.','The error magnitude decreases, so checking the boundary plus the tail bound certifies minimality.','Keep both the target and tolerance fixed.'),
       ask(i+4,'How does monotone convergence apply to aₙ?',defend?'It oscillates. The shrinking error proves convergence without monotonicity.':'It increases and is bounded above. The error estimate identifies the limit.',defend?'Oscillation always rules out convergence.':'Increasing by itself proves a finite limit.','Every bounded sequence tends to the center of its range.','A monotone bounded real sequence converges. Monotonicity is sufficient with a bound, but unnecessary.','Compare even and odd terms with the target.'));
   }
 });


 function bench(y,m,zero){
   // Two endpoint evaluations, then one residual per bisection.
   // One residual and one derivative per Newton step.
   let a=0,b=1,x=zero?0:1;
   const N=[x],B=[.5],root=Math.sqrt(y);
   for(let i=0;i<2*m-2;i++){
     const mid=(a+b)/2;
     if(mid*mid>y)b=mid;
     else if(mid*mid<y)a=mid;
     else a=b=mid;
     B.push((a+b)/2);
   }
   if(!zero)for(let i=0;i<m;i++){x=(x+y/x)/2;N.push(x)}
   return {y,root,a,b,N,B,m,x,zero};
 }
 const precise=v=>v===0?'0':Math.abs(v)<.0001?v.toExponential(2):String(+v.toPrecision(5));
 record(11,'Numerical Methods',{
   title:'The focus bench',clip:'bench',
   goal:'Benchmark two solvers at equal evaluation budgets. Separate numerical error from sensitivity to the detector reading.',
   lines:['A detector reports a spot size.','Two methods search for the focus setting.','Each gets the same computing budget.','Can a tiny residual hide trouble?'],
   prediction:ask(0,'For a detector reporting y = x² on [0, 1], where is the slope smallest?','Near zero','At one','It is constant','The derivative 2x approaches zero.','Compare the change in y for equal steps in x.'),
   reason:ask(2,'Why can a tiny output discrepancy matter there?','Many nearby settings yield nearly the same reading.','Division by a small slope always reduces corrections.','A small residual proves the dial is exact.','The inverse slope gets large for small positive x.','Think of the horizontal distance for a fixed vertical change.'),
   controls:[ctrl('signal','Synthetic detector y',[.3969,.003969,.00003969]),ctrl('budget','Evaluation budget',[6,8,12,16,20],'range'),ctrl('start','Newton start',[1,0])],
   trials:[trial('Run the brighter case with six calls.',{signal:0,budget:0,start:0}),
     trial('Keep six calls. Try the smallest signal.',{signal:2,budget:0,start:0}),
     trial('Check for failure from zero.',{signal:2,budget:0,start:1}),
     trial('Use twenty calls starting at one.',{signal:2,budget:4,start:0})],
   experiment({signal,budget,start}){
     const a=bench([.3969,.003969,.00003969][signal],[3,4,6,8,10][budget],start);
     const {x,root,m,y,a:l,b:r,B}=a,err=z=>Math.abs(z-root),fail=start?'Stopped · zero slope':null;
     return {model:a,rows:[['Reference √y',precise(root)],['Inverse slope 1/(2√y)',precise(.5/root)],['Bisection · steps',2*m-2+' plus two endpoint calls'],
       ['Bisection · true error',precise(err(B.at(-1)))],['Bracket half-width',precise((r-l)/2)],
       ['Newton · steps',fail||m+' pairs of calls'],['Newton · true error',fail||precise(err(x))],
       ['Newton · residual magnitude',fail||precise(Math.abs(x*x-y))]],
       note:'Dial x in [0, 1]. Solve x² = y. One residual or derivative costs one call. Bisection halves a sign-changing interval. Newton updates to (x + y/x)/2. Scoring against the reference is separate from either budget.',
       task:'Seek an absolute dial error below 0.001. Compare equal budgets, then explain a zero-slope stop.',ready:!start};
   },
   story:(j,t)=>({signal:j===0?0:j===1?1:2,budget:j===2?Math.floor(4*t):j>2?4:0,start:0}),
   art({root,m,N,B,zero},step,t,run){
     const X=i=>104+606*i/(2*m),Y=x=>118-32*Math.max(-7,Math.log10(Math.max(1e-7,Math.abs(x-root))));
     const trace=(v,c,h,k)=>grid(v.length,i=>i>0&&i<=Math.ceil((v.length-1)*t)?
       line(X(k+h*(i-1)),Y(v[i-1]),X(k+h*i),Y(v[i]),c,3)+dot(X(k+h*i),Y(v[i]),5,c):'')+dot(X(k),Y(v[0]),6,c);
     return text(45,94,'Error',white,21,'start')+text(307,94,'Bisection',teal,23)+text(541,94,zero?'Newton halted':'Newton',amber,23)+
       grid(4,j=>line(104,118+j*64,710,118+j*64,'#36506b',1)+text(55,125+j*64,['1','10⁻²','10⁻⁴','10⁻⁶'][j],white,21))+
       line(104,214,710,214,ice,2)+trace(B,teal,1,2)+trace(N,amber,2,0)+
       grid(3,i=>text(X(i*m),380,i*m,white,21))+text(400,425,'Calls    /    blue target 0.001    /    floor 10⁻⁷',ice,23);
   },
   guide:[num('With a budget of 12 calls and two spent on endpoints, how many bisections remain?',10,'steps','Each midpoint test uses one call.','Subtract the endpoint calls.'),
     ask(1,'What does the Newton stop at zero mean?','Its update divides by a zero slope. Try a bracketed step.','There is no positive root.','The reading is necessarily corrupt.','The bracket still straddles a root for these positive readings.','Inspect y/x at the starting point.')],
   brief(i,defend){
     const n=4+(i%7),w=2*(6+(i*13)%23),r=w*(2**n),q=defend?1+i%3:7+i%11;
     const y=q*q,sens=2*q,limit=.5*w,other=10*q,target=limit+(i%2?.5:-.5);
     return report(`Calibration · x² = y on [0, ${r}], y = ${y}. The reference dial is ${q}. Also test a brighter reference x = ${other}. Bisection uses ${n} midpoint tests after two endpoint calls. Newton starts at ${defend?0:r}. Charge one call per residual or derivative. Target absolute error ≤ ${target}. Assume exact arithmetic and keep an exact root if found.`,
       ask(i,'Which metric answers the dial specification?','Absolute distance from the reference x','Residual divided by elapsed wall time','Number of displayed decimal places','The target is expressed in dial units.','Identify the units of the tolerance.'),
       ask(i+1,'Before a possible early stop, what is the theoretical call budget?',`${n+2} calls allow at most ${Math.floor((n+2)/2)} full Newton updates.`,`${n+2} calls buy ${n+2} full Newton updates.`,'Endpoint checks and derivatives are both free.','Each complete Newton update needs a residual and a derivative.','Include both boundary evaluations, then count pairs.'),
       num('Ignoring any early exact hit, what error ceiling does the final bracket midpoint guarantee?',limit,'dial units',`Divide the initial width ${r} by 2^${n}. The midpoint is at most another half-width away, or ${limit}.`,'Halve the width per test, then use half of the last interval.'),
       ask(i+2,'Which calibration is more sensitive to a small additive error in y?',`The dimmer one. Its local inverse slope is 1/${sens}, ten times as large.`,'The brighter one, because its y is larger.','Both have identical absolute sensitivity.','At a positive root the absolute local sensitivity is 1/(2x).','Compare inverse slopes, holding the absolute input error fixed.'),
       ask(i+3,defend?'What should the Newton log record at its initial point?':'What should the benchmark log include?',defend?'Zero derivative. Stop and switch to a safe bracketed method.':'Starts, residual and derivative calls, stop status and final dial errors',defend?'The residual vanishes, so accept the start.':'Only a final residual',defend?'Newton completes a full correction from zero.':'Only the winning iteration count','Reproduce the budget and failures as well as the returned number.','Check the initial derivative and count work.'),
       ask(i+4,'Which conclusion is defensible?',target>=limit?'The bracket certifies the target. Detector error is separate.':'The worst-case bound alone is insufficient to certify the target.',target>=limit?'The bracket removes all instrument error.':'Missing the target is certain for every possible reading.','A tiny output residual alone guarantees any requested dial accuracy.',`The ceiling is ${limit} and the goal is ${target}. ${target>=limit?'This certifies the requested accuracy for these data.':'Refine or check the actual error before declaring success.'}`,'Separate the specified equation from the physical reading.'));
   }
 });

})(typeof window==='undefined'?globalThis:window);
