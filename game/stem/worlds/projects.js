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
       num('A second team uses the same sampling clock. How many extra full turns should it find for the fast model between samples?',1,'turn',
         `Record the duration and sample spacing. The fast model makes ${T} extra turns over ${T} intervals, one per interval.`,
         'Compare the two cycle counts over the full duration, then divide by the number of intervals.'),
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


 // School dynamics model, a downhill-moving block and a separate validation run.
 const unitBand=(center,r)=>fmt(center-r)+' to '+fmt(center+r);
 // Saved experiment indices run from high to low on both accelerometers.
 const acceleration=(id,ramp,options)=>({
   ...ctrl(id,'Ramp '+ramp+' · measured acceleration (m/s²)',options,'range'),
   descending:true,unit:'m/s²'
 });
 record('U02-P01','Mechanics',{
   title:'The sliding test',clip:'sled',
   goal:'Estimate sliding friction from a noisy acceleration, then carry that uncertainty onto a second ramp.',
   lines:['A brass sled slides downhill.','Our sensor readings have some scatter.','Fit friction on the gentler slope.','Will it predict the steeper run?'],
   prediction:ask(0,'A sliding sled slows while moving uphill. Which way does kinetic friction act?','Downhill','Uphill','Perpendicular to the track','Kinetic friction opposes slip relative to the surface.','Follow the motion at the contact.'),
   reason:ask(1,'For motion downhill, why can a steeper ramp increase acceleration?','The downhill weight component grows and the normal force decreases.','The sled loses its mass.','Friction must always equal the full weight.','The components are mg sin θ and mg cos θ.','Resolve gravity parallel and perpendicular to the track.'),
   controls:[acceleration('cal','A',[4.4,4,3.6,3.2]),
     ctrl('noise','Ramp A · absolute error bound (m/s²)',[.16,.32,.48]),acceleration('obs','B',[6.9,6.6,6.2,6.0])],
   trials:[trial('Use 4.4 on A with a 0.16 bound. Compare 6.9 on B.',{cal:0,noise:0,obs:0}),
     trial('Test 6.6 on B with the same narrow bound.',{cal:0,noise:0,obs:1}),
     trial('Use the larger 0.32 bound only on A.',{cal:0,noise:1,obs:1})],
   experiment({cal,noise,obs}){
     const reading=[4.4,4,3.6,3.2][cal],error=[.16,.32,.48][noise],held=[6.9,6.6,6.2,6][obs];
     const mu=(6-reading)/8,delta=error/8,estimate=8-6*mu,tol=6*delta,ok=Math.abs(held-estimate)<=tol+.04+1e-10;
     return {model:{mu,reading,held,estimate,tol,ok},rows:[['A · measured',fmt(reading)+' ± '+fmt(error)+' m/s²'],
       ['Fitted μ',fmt(mu)+' ± '+fmt(delta)],['B · predicted',unitBand(estimate,tol)+' m/s²'],['B · measured',fmt(held)+' ± 0.04 m/s²'],
       ['Overlap?',ok?'Yes':'No']],
       note:'Both slopes use the same surfaces, already moving downhill. With g = 10 m/s², a = g(sin θ − μ cos θ). A has sin θ = 0.6, cos θ = 0.8. On B the two swap. Bounds are hard limits, not standard deviations.',
       task:'A non-overlap challenges the shared friction model or its assumptions. Overlap alone cannot prove it.',ready:true};
   },
   story:(j,t)=>({cal:j===1?Math.floor(2*t):0,noise:j<3?0:1,obs:j<3?0:1}),
   art({mu,reading,held,estimate,tol,ok},step,t,run){
     const ramp=(x,s,c,label,a,col)=>{
       const angle=Math.atan2(s,c)*180/Math.PI,u=22+34*t+21*a*t*t;
       return `<g transform="translate(${x} 103) rotate(${angle})">${box(0,0,290,12,'#718aa4',ice,4)+
         box(u,-33,57,31,'#ae6f2b',amber,5)+box(u+4,-30,49,5,'#f3c985','none',2)+
         line(0,24,290,24,col,2)}</g>`+text(x+98,366,label,col,25);
     };
     return ramp(62,.6,.8,'A   '+fmt(reading),reading,teal)+ramp(450,.8,.6,'B   '+fmt(held),held,amber)+
       text(272,124,'μ = '+fmt(mu),teal,25)+text(682,119,'B model',ice,22)+text(682,155,fmt(estimate)+' ± '+fmt(tol),white,23)+
       text(400,417,run?'Acceleration (m/s²)   /   '+(ok?'intervals overlap':'intervals separate'):'Downhill acceleration    /    m/s²',ok?teal:amber,24);
   },
   guide:[num('For A, a = 6 − 8μ. Estimate μ when the reading is 4.4 m/s².',.2,'unitless','The acceleration loss 1.6 divided by 8 gives 0.2.','Subtract the measured value from six.'),
     ask(1,'At μ = 0.20 ± 0.02, how wide is the uncertainty either side of B’s prediction 8 − 6μ?','0.12 m/s²','0.02 m/s²','0.16 m/s²','Multiply the coefficient bound by six.','Use the sensitivity of the validation ramp.')],
   brief(i,defend){
     const mu=(8+(7*i)%36)/100,bound=(1+(i%5))/100,A=defend?8:6,B=14-A;
     const reading=A-B*mu,expected=B-A*mu,tol=A*bound,extra=(1+Math.floor(i/5)%7)/100;
     const sign=i%2?-1:1,ok=(i+Number(defend))%3!==1;
     const held=expected+sign*(tol+extra+(ok?-.02:.04));
     return report(`Sled trial · positive downhill, continuous sliding, one unknown coefficient. Fit a = ${A} − ${B}μ from ${fmt(reading)} ± ${fmt(B*bound)} m/s². Test a = ${B} − ${A}μ against a separate ${fmt(held)} ± ${fmt(extra)} m/s². These are worst-case bounds. ${defend?'A colleague wants to refit after seeing the second run.':'Use the same surfaces on both slopes.'}`,
       ask(i,'Which setup tests transfer?','Keep surfaces fixed. Fit only the first run.','Fit a new coefficient to each test reading.','Start at rest and use sliding friction to decide breakaway.','Transfer needs an independent case with the same contact model.','Which run must remain unseen during the fit?'),
       ask(i+1,'How do you infer a coefficient interval?','Solve for μ at each calibration endpoint, reversing their order.','Copy the acceleration error into μ without conversion.','Use the two ramps’ mean reading.','Acceleration decreases as the coefficient grows.','Check the slope of the calibration equation.'),
       num(defend?'Give the central acceleration forecast on the second ramp.':'Give the central estimate of μ.',defend?+fmt(expected):mu,defend?'m/s²':'unitless',`The fitted μ is ${fmt(mu)}. On the other slope the model gives ${fmt(expected)} m/s².`,'Isolate μ first, then use it on the new ramp if requested.'),
       ask(i+2,'What is the allowed absolute difference between the predicted and measured centers?',fmt(tol+extra)+' m/s²',fmt(tol)+' m/s²',fmt(tol+extra+.1)+' m/s²','Propagate the coefficient half-width to the second ramp. Add the independent measurement bound for a worst-case comparison.','Two intervals can touch up to the sum of their half-widths.'),
       ask(i+3,'Which record makes the trial reproducible?','Ramp geometry, contact surfaces, sign convention, raw readings and error bounds','The winning coefficient alone','Only trials where both ramps agree','Another group must be able to reproduce the fit and its test.','Include rejected runs and calibration conditions.'),
       ask(i+4,'What does the validation say?',ok?'The ranges overlap. The data are compatible under these assumptions.':'The ranges are disjoint. Investigate the model and bounds.',ok?'The ranges are disjoint. Reject the fit.':'The intervals overlap, so retain the model provisionally.','The second run proves the coefficient is universally constant.',`The prediction range is ${unitBand(expected,tol)} and the observed range is ${unitBand(held,extra)} m/s².`,'Compare the central difference with the allowed difference.'));
   }
 });


 // Fixed reservoir temperatures and a toy compressor map. COP is
 // heat extracted per work input. At a specified load a COP can exceed one.
 function cooler(load,cold,hot,eta){
   const max=cold/(hot-cold),cop=eta*max,power=load/cop;
   return {max,cop,power,reject:load+power};
 }
 record('U02-P02','Thermodynamics',{
   title:'Cold room at dusk',clip:'cooler',
   goal:'Compare two modeled refrigeration cycles as the heat load shifts. Check energy balance and measure their departure from the ideal limit.',
   lines:['An observatory needs a cold room.','Daylight raises the heat entering it.','Two machines can remove that heat.','Which needs less work at night?'],
   prediction:ask(0,'A refrigerator extracts 300 J using 100 J of work. Can this conserve energy?','Yes, if it rejects 400 J.','No, heat lifted can never exceed work.','Yes, if it rejects 200 J.','The warmed surroundings receive extracted heat plus work.','Draw the energy arrows into and out of a cyclic machine.'),
   reason:ask(2,'Why does a warmer outdoor reservoir lower the ideal cooling performance at fixed cold temperature?','The temperature gap to lift heat across grows.','The machine can stop expelling heat.','The Kelvin temperature of the cold room must vanish.','The reversible cooling ratio is cold temperature divided by the temperature gap.','Hold the numerator fixed and change the gap.'),
   controls:[ctrl('load','Heat entering the room (W)',[300,600,900,1200],'range'),ctrl('outside','Outdoor temperature (K)',[300,315,330]),ctrl('cycle','Compressor',['A · steady','B · load-sensitive'])],
   trials:[trial('Test A at 300 W and 300 K outside.',{cycle:0,load:0,outside:0}),
    trial('Compare B with no other change.',{cycle:1,load:0,outside:0}),
    trial('Retest B at 1,200 W.',{cycle:1,load:3,outside:0}),
    trial('Compare A under the same high load.',{cycle:0,load:3,outside:0})],
   experiment({load,outside,cycle}){
     const Q=300*(load+1),hot=300+15*outside,eta=cycle?[.7,.6,.45,.35][load]:.5;
     const a=cooler(Q,270,hot,eta);
     return {model:{...a,Q,hot,eta,cycle},rows:[['Cold reservoir','270 K'],['Outdoor air',hot+' K'],['Reversible COP',fmt(a.max)],
       ['Actual COP',fmt(a.cop)],['Gap below ideal',Math.round(100*(1-eta))+'% of ideal COP'],
       ['Electrical power',fmt(a.power)+' W'],['Heat rejected per second',fmt(a.reject)+' W']],
       note:'COP = heat removed per second / input power. Ideal COP = Tcold / (Thot − Tcold) using kelvins. A runs at half the ideal. Model B uses fractions 0.70, 0.60, 0.45 and 0.35 as the load rises. Both meet each steady load. Ignore storage and transients.',
       task:'Hold the temperatures and cooling duty fixed when comparing machines. Find a load that reverses the choice.',ready:true};
   },
   story:(j,t)=>({load:j===1?Math.floor(3*t):j===2?3:0,outside:j===1?1:0,cycle:j>1?1:0}),
   art({Q,hot,eta,power,reject,cycle},step,t,run){
     const pulse=(x,y,X,Y,c,n)=>line(x,y,X,Y,c,n)+dot(x+(X-x)*t,y+(Y-y)*t,8,c);
     return box(27,119,169,145,'#0a3c65',ice)+text(111,173,'Cold room',ice,24)+text(111,222,'270 K',white,30)+
       box(612,119,162,145,'#472438',amber)+text(693,173,'Outside',amber,24)+text(693,222,hot+' K',white,29)+
       box(337,133,131,116,'#112b40',teal)+text(403,181,'Cycle '+(cycle?'B':'A'),teal,24)+text(403,221,Math.round(eta*100)+'%',white,28)+
       pulse(202,193,329,193,ice,4+Q/100)+pulse(475,193,604,193,amber,4+reject/100)+pulse(403,361,403,259,teal,5+power/65)+
       text(265,155,Q+' W',ice,21)+text(539,155,fmt(reject)+' W',amber,20)+text(422,319,'Work input',teal,23,'start')+
       text(422,349,fmt(power)+' W',white,25,'start')+text(400,414,'Heat rejected = heat removed + work input',white,24);
   },
   guide:[num('At 270 K inside and 300 K outside, what is the reversible cooling COP?',9,'ratio','Divide 270 by the gap of 30 kelvins.','Use absolute temperatures.'),
     ask(1,'At the same temperatures and 1,200 W of heat load, which needs less power?','A, with the higher COP at this load','B, since its low-load COP is higher','Both must use equal work to lift equal heat.','Half the reversible COP exceeds 35% of it.','Check the matching row in B’s load map.')],
   brief(i,defend){
     const T=240+(i%5)*10,gap=20+5*(i%4),hot=T+gap;
     const rate=2+((i*7)%151),Q=T*rate,frac=defend?.4:.6;
     const A=cooler(Q,T,hot,.5),B=cooler(Q,T,hot,frac),target=defend?B.reject:A.power;
     return report(`Duty test · Hold a room at ${T} K against ${hot} K. Remove ${Q} watts of incoming heat in steady cyclic operation. A reaches 50% of the reversible cooling COP. B reaches 70% at standby load, but ${frac*100}% at this duty. COP = cooling rate / work rate. Ignore compressor transients.`,
       ask(i,'What is a fair comparison?','Same heat removed per second and same pair of reservoir temperatures','Each machine at its favorite duty regardless of heat load','Equal rejection rates with different room temperatures','Changing either reservoir changes the ideal limit.','Which conditions belong to the room?'),
       ask(i+1,'Which expression is the reversible cooling COP?',T+' / '+gap,hot+' / '+gap,gap+' / '+T,'The cold temperature goes above the temperature difference.','A heater would use a different numerator.'),
       num(defend?'At this duty, what heat rate does B reject to the surroundings?':'At this duty, what electrical power does A need?',+target.toFixed(4),'W',`A draws ${fmt(A.power)} W. B draws ${fmt(B.power)} W and rejects ${fmt(B.reject)} W.`,'Use the fraction of the reversible COP at this duty. Divide heat load by COP. For rejection include the work.'),
       ask(i+2,'How far below the ideal COP does B run relative to the ideal?',defend?'60%':'40%',defend?'40%':'60%','30%','The relative gap is one minus the applicable fraction.','Use the current duty in place of standby.'),
       ask(i+3,'How would you test the load map?', 'Record temperatures, cooling rate and work rate after each load stabilizes.','Only time the startup at one load.','Infer power from the outside temperature alone.','Several controlled loads are needed to characterize a varying COP.','Separate steady operation from a transient.'),
       ask(i+4,'Which recommendation fits the data?',defend?'A draws less power at this duty. Recheck at standby.':'B draws less power at this duty. Recheck if demand changes.',defend?'B must win because it excels at standby.':'A wins because its ratio stays constant.','A COP above one violates conservation of energy.','The larger cooling COP requires less electrical power for the same heat removal.','Compare the actual fractions at the stated load.'));
   }
 });


 // Sinusoidal open-circuit induction and a calibrated one-pole readout.
 const pickup=(k,f,fc)=>k*f/Math.hypot(1,f/fc);
 record('U02-P03','Electromagnetism',{
   title:'A signal in the coil',clip:'coil',
   goal:'Fit the response of a pickup coil. Test whether a weaker high-frequency reading is consistent with the measuring circuit.',
   lines:['This coil listens for magnetic changes.','A faster cycle raises the induced voltage.','Our reader can soften the signal.','How much should reach the display?'],
   prediction:ask(0,'Hold the amplitude of a sinusoidal flux fixed. Double its frequency. What happens to the ideal peak voltage?','It doubles.','It halves.','It stays fixed.','Each cycle covers the same flux range in half the time.','Which quantity is differentiated?'),
   reason:ask(1,'When is the magnitude of the induced voltage largest in this ideal sinusoid?','At a zero crossing of the flux','At the maximum positive flux','At the most negative flux','The flux changes fastest at its zero crossings.','Compare the slopes of the wave.'),
   controls:[ctrl('freq','Signal frequency (Hz)',[0,9,12,16,24,48],'range'),ctrl('gain','Coil factor K (mV per Hz)',[2,3,4]),ctrl('readout','Reader',['Ideal','Filtered · cutoff 12 Hz'])],
   trials:[trial('Read the ideal pickup at 9 Hz with K = 2.',{freq:1,gain:0,readout:0}),
     trial('Keep that signal and enable the filtered reader.',{freq:1,gain:0,readout:1}),
     trial('Keep the reader. Raise frequency to 16 Hz.',{freq:3,gain:0,readout:1})],
   experiment({freq,gain,readout}){
     const f=[0,9,12,16,24,48][freq],k=gain+2,source=k*f,atten=readout?1/Math.hypot(1,f/12):1;
     const peak=source*atten;
     return {model:{f,k,source,peak,readout},rows:[['Open-circuit peak',source+' mV'],['Magnitude ratio',fmt(atten)],['Reader peak',fmt(peak)+' mV'],
       ['Peak difference',fmt(source-peak)+' mV'],['Reader lag',fmt(readout?Math.atan(f/12)*180/Math.PI:0)+'°']],
       note:'The same sinusoidal flux amplitude drives each test. Ideal peak = Kf. The simulated reader multiplies by 1/√(1 + (f/12)²). Its cutoff is 12 Hz. The graph displays peak response across frequencies, separate from the oscillation in time.',
       task:'Compare the shape of the response with and without filtering. Does doubling frequency always double the displayed peak?',ready:true};
   },
   story:(j,t)=>({freq:j===0?1:j===1?1+Math.round(3*t):j===2?4:3,gain:0,readout:j>=2?1:0}),
   art({f,k,source,peak,readout},step,t,run){
     const X=f=>371+f*7.54,Y=a=>341-a*236/(k*48);
     const response=v=>readout?pickup(k,v,12):k*v;
     return text(172,106,'Pickup',white,24)+text(371,95,'mV',ice,21)+
       box(41,213,267,45,'#6985a1',white,14)+grid(11,i=>`<ellipse cx="${102+14*i}" cy="236" rx="26" ry="65" fill="none" stroke="${i%2?amber:'#ea9152'}" stroke-width="8"/>`)+
       line(80,273,80,334,amber,5)+line(261,255,261,334,amber,5)+line(80,334,261,334,ice,3)+
       dot(80+181*t,334,8,teal)+text(171,383,'K = '+k,amber,24)+
       line(X(0),105,X(0),341)+line(X(0),341,X(48),341)+line(X(0),341,X(48),105,amber,4)+
       grid(4,i=>text(X(16*i),379,i*16+' Hz',white,20))+
       grid(48,i=>line(X(i),Y(response(i)),X(i+1),Y(response(i+1)),teal,3))+
       dot(X(f),Y(source),8,amber)+dot(X(f),Y(peak),7,teal)+
       text(211,429,'Source  '+source+' mV',amber,24)+text(571,429,'Reader  '+fmt(peak)+' mV',teal,24);
   },
   guide:[num('A 9 Hz input gives 14.4 mV through a reader with ratio 0.8. Find K.',2,'mV/Hz','Divide the reading by 9 × 0.8.','Undo the reader attenuation first.'),
     ask(1,'At 16 Hz the same reader passes 60% of the peak. What does K = 2 predict?','19.2 mV','32 mV','14.4 mV','The ideal peak is 32 mV. The display passes 0.6 of it.','Combine frequency, coil factor and ratio.')],
   brief(i,defend){
     const n=1+i%17,k=1+((7*i)%29),fc=12*n,lo=9*n,hi=16*n;
     const a=pickup(k,lo,fc),b=pickup(k,hi,fc),d=defend?.3:.6,tol=4*d/3+.2,ok=i%3===0;
     const measured=b+(ok?tol/2:tol+.1)*(i%2?1:-1);
     return report(`Bench log · fixed sinusoidal flux amplitude, open peak Kf. The calibrated filter passes 80% at ${lo} Hz and 60% at ${hi} Hz. Low reading ${fmt(a)} ± ${d} mV. High reading ${fmt(measured)} ± 0.2 mV. Fit K from the low point only. Treat frequencies and ratios as exact, errors bounded. ${defend?'Critique a claim that the coil itself must have saturated.':''}`,
       ask(i,'Which control isolates frequency response?','Keep turns, geometry and flux amplitude fixed.','Reduce flux amplitude on the faster run.','Change the reader and coil together.','A change to coupling can mimic a change in frequency response.','Keep the coil factor fixed.'),
       ask(i+1,'Which operation estimates K?',`Divide the low reading by 0.8 × ${lo}.`,`Multiply the low reading by 0.8 × ${lo}.`,'Use the high reading alone.','The displayed peak at the low frequency is K times frequency times transmission.','Check units after undoing attenuation.'),
       num(defend?'Predict the central high reading from the fit.':'Estimate the central value of K.',defend?+fmt(b):k,defend?'mV':'mV/Hz',`Fit K = ${k} mV/Hz, then predict ${fmt(b)} mV at ${hi} Hz.`,'Undo the low-frequency loss. Apply the new ratio if predicting the high reading.'),
       ask(i+2,'What absolute gap between prediction and high reading is allowed by the combined bounds?',fmt(tol)+' mV',fmt(tol-.2)+' mV',fmt(d)+' mV','The high forecast is 4/3 of the low reading. Scale its bound, then add the high measurement bound.','Compare (0.6 × high frequency) with (0.8 × low frequency).'),
       ask(i+3,'Which follow-up best checks the filter model?','Sweep known signals through the same reader and retain raw and filtered peaks.','Measure one DC reading and assume every frequency behaves the same.','Discard readings with a large residual.','A calibration sweep separates reader response from coil behavior.','Isolate a single part of the chain.'),
       ask(i+4,'What can the evidence support?',ok?'The ranges overlap. This model is consistent with the run.':'The mismatch exceeds the bound. Check coupling and reader calibration.',ok?'The model fails the measurement test.':'Both intervals overlap, so the fit passes.','The coil must have saturated. No other explanation is possible.',`The absolute residual is ${fmt(Math.abs(measured-b))} mV against a combined bound of ${fmt(tol)} mV.`,'A disagreement alone cannot isolate its cause.'));
   }
 });


 // Resolution, seeing and detection are independent gates. The illustrative
 // Gaussian line profile is not an exact circular-pupil point spread function.
 const resolution=D=>126/D;
 record('U02-P04','Optics',{
   title:'Beside a brighter star',clip:'binary',
   goal:'Select the smallest aperture that passes an observing rule. Retest the faint companion under independent blur and noise.',
   lines:['Two stars lie close together.','One is much fainter than its neighbor.','A wider aperture narrows the pattern.','Can we trust a second exposure?'],
   prediction:ask(0,'Does enlarging one recorded pixel reveal whether it contains one star or two?','No. It displays the same information.','Yes. Enough zoom restores all detail.','Yes, if the pixel is bright.','Display scaling cannot recover lost spatial information.','What changed in the measurement?'),
   reason:ask(1,'Why increase the physical aperture at the same wavelength?','It narrows the diffraction scale and collects more light.','It removes all atmospheric blur.','It forces the companion to brighten relative to its neighbor.','A circular pupil has an angular scale proportional to wavelength divided by diameter.','Distinguish collection area from image enlargement.'),
   controls:[ctrl('lens','Clear diameter (mm)',[75,100,150,200],'range'),ctrl('blur','Seeing scale (arcsec)',[.7,1.3,1.6]),
     ctrl('noise','Background noise (counts RMS)',[8,16,32])],
   trials:[trial('Check 75 mm on a steady night with noise 8.',{lens:0,blur:0,noise:0}),
    trial('Increase to 150 mm. Keep the same exposure.',{lens:2,blur:0,noise:0}),
    trial('Raise noise to 32 alone.',{lens:2,blur:0,noise:2}),
    trial('Return noise to 8. Try seeing of 1.6.',{lens:2,blur:2,noise:0})],
   experiment({lens,blur,noise}){
     const D=[75,100,150,200][lens],seeing=[.7,1.3,1.6][blur],sigma=[8,16,32][noise],r=resolution(D);
     const counts=48*(D/100)**2,snr=counts/sigma,pass=r<=1.2&&seeing<=1.2&&snr>=5;
     return {model:{D,seeing,sigma,r,counts,snr,pass},rows:[['Separation','1.2 arcsec'],['Diffraction scale',fmt(r)+' arcsec'],['Seeing scale',seeing+' arcsec'],
       ['Faint signal',counts+' counts'],['Signal / noise',fmt(snr)],['Follow-up?',pass?'Eligible':'Fails the screening rule']],
       note:'At 500 nm use the rounded Rayleigh scale 126/D arcseconds, D in mm. Require each blur scale ≤ separation and a signal-to-noise ratio ≥ 5. The illustrative profile uses Gaussian widths and a 4 to 1 brightness ratio. This simplified background-noise test cannot certify a binary.',
       task:'Vary only one limitation at a time. Could a longer exposure solve a seeing problem?',ready:true};
   },
   story:(j,t)=>({lens:j<2?0:j===2?Math.min(3,Math.floor(4*t)):2,blur:0,noise:j===3?2:0}),
   art({D,r,seeing,counts,sigma,snr,pass},step,t,run){
     const spread=Math.hypot(r,seeing)/2.355,x0=246,x1=246+1.2*126;
     const trace=x=>Math.exp(-.5*((x-x0)/(126*spread))**2)+.25*Math.exp(-.5*((x-x1)/(126*spread))**2);
     const limit=run?140:Math.ceil(140*(.35+.65*t));
     return text(165,104,D+' mm',ice,24)+text(395,104,'Signal / noise  '+fmt(snr),white,22)+text(664,104,'Pair 1.2″',teal,24)+
       grid(2,j=>line([x0,x1][j],133,[x0,x1][j],364,j?amber:ice,1.6))+
       grid(120,i=>dot(54+(i*83)%692,350-Math.min(90,sigma/counts*40)*(.8+.63*Math.sin(i*17)),2,'#7596b6'))+
       `<path d="${grid(limit+1,i=>(i?'L':'M')+(50+i*5)+' '+fmt(344-159*trace(50+5*i)))}" fill="none" stroke="${teal}" stroke-width="4"/>`+
       line(44,354,752,354,ice,1)+text(399,389,'Sky position    /    illustrative intensity',white,22)+
       text(400,429,run?(pass?'Retest this candidate':'Check blur and signal'):'Two source positions',pass?teal:amber,23);
   },
   guide:[num('At 150 mm, compute 126 / D. What is the diffraction scale?',.84,'arcsec','126 divided by 150 is 0.84.','Use millimeters for the denominator.'),
     ask(1,'The seeing scale rises to 1.6 arcsec for a pair 1.2 arcsec apart. Which action addresses that gate?','Observe under steadier air.','Enlarge this same image.','Ignore seeing because the signal is strong.','Each blur scale must pass separately.','Which condition is atmospheric?')],
   brief(i,defend){
     const size=[90,105,126,140,180][i%5],factor=1+(11*i)%257;
     // Rotate the limiting constraint independently of the return weather.
     // In some fields the small lens resolves the pair but sees too few counts.
     const variant=(i+(defend?3:0))%6,visit=(Math.floor(i/4)+2*i+(defend?1:0))%3;
     const low=size/2,big=size*1.5,noise=2*factor;
     const sep=resolution(size)*(variant===0||variant===3||variant===5?2:1);
     const signal=[40,14,8,18,52,48][variant]*factor;
     const diameter=[low,size,big].find(d=>resolution(d)<=sep&&signal*(d/size)**2>=5*noise);
     const chosen=signal*(diameter/size)**2;
     const seen=visit===1?sep+.2:sep-.1,again=visit===2?16*factor:noise;
     return report(`Paired exposures · 500 nm, separation ${fmt(sep)} arcsec. For this screening rule require 126 / D ≤ separation, seeing ≤ separation and signal / noise ≥ 5. Choose the smallest passing diameter from ${low}, ${size}, ${big} mm. At the middle aperture signal = ${signal} counts and scales as D². First night seeing 0.5, noise ${noise}. Repeat at that chosen aperture with seeing ${fmt(seen)} and noise ${again}. Scales in arcsec, noise in counts. ${defend?'Evaluate the return visit independently.':''}`,
       ask(i,'Which is the goal?','Minimize diameter subject to all first-night requirements.','Maximize digital zoom alone.','Treat the brightest peak as two resolved sources.','The rule sets two scale limits and one detection threshold.','Check each constraint independently.'),
       ask(i+1,'Which scaling applies when diameter doubles?','Half the diffraction scale and four times the signal','Double the angular scale and twice the signal','The seeing scale is halved automatically.','Angular diffraction varies inversely with diameter. Collection area varies with its square.','Hold wavelength and exposure fixed.'),
       num(defend?'What is the repeated signal-to-noise ratio at the chosen aperture?':'Which diameter is the smallest that qualifies on the first night?',defend?chosen/again:diameter,defend?'ratio':'mm',`At ${diameter} mm the diffraction scale is ${fmt(resolution(diameter))} arcsec. With ${chosen} counts the ratio is ${chosen/noise}, then ${fmt(chosen/again)}.`,'Test the apertures from smallest to largest. Scale the middle signal by the squared diameter ratio.'),
       ask(i+2,'What can defeat a useful first exposure?','New seeing or background noise can independently cross a limit.','The first image fixes the atmospheric blur forever.','Brightness alone proves separation.','Image formation and statistical detection have distinct limits.','Re-evaluate each gate on the new data.'),
       ask(i+3,'Which log supports a repeatable comparison?','Wavelength, aperture, exposure, sampling, seeing and noise','Only a cropped enlargement','Only the target name and magnification','A second team needs both optical and detection settings.','Record the atmospheric and detector conditions.'),
       ask(i+4,'How does the second exposure fare?',seen>sep?'Seeing blocks it even with sufficient signal.':chosen/again<5?'Noise blocks it even with sufficient resolution.':'It passes the screening rule. Confirmation still needs evidence.',seen>sep?'Both angular scales pass.':'Atmospheric blur alone exceeds the separation.',chosen/again<5?'The signal passes the detection threshold.':'The two exposures establish the true orbit.','A failed observation is not proof that a companion is absent.','Reapply the same inequalities without changing the chosen diameter.'));
   }
 });


 // First-order rates for circular orbits about a nonrotating spherical
 // body. Set GM/(Rc²) to a teaching value of 7×10^-10 throughout.
 function clocks(q,t){
   const potential=7*(1-1/q)*t/10000,motion=-3.5*t/(10000*q);
   return {potential,motion,net:potential+motion,q,t};
 }
 record('U02-P05','Relativity',{
   title:'An orbital time check',clip:'satellite',
   goal:'Compare a satellite clock with a reference clock on the ground. Use signed residuals to test universal time against two relativistic effects.',
   lines:['Two clocks agree before launch.','Motion costs the orbiting clock time.','Weaker gravity lets it gain time.','Which effect wins in this orbit?'],
   prediction:ask(0,'A moving clock at higher altitude is compared with a stationary surface clock. Is the sign obvious from altitude alone?','No, motion also affects the rate.','Yes, higher always means slower.','Yes, no other effect is possible.','A potential increase and a speed increase contribute opposite signs in this model.','Account for both location and speed.'),
   reason:ask(1,'Why compare elapsed times after synchronized starts?','This removes an unknown initial offset.','It cancels every future rate difference.','It turns the satellite into a stationary clock.','A constant offset is different from an accumulated rate difference.','Separate a time difference at launch from a rate.'),
   controls:[ctrl('radius','Orbit radius / body radius',[1.25,1.4,1.5,2,4],'range'),ctrl('duration','Comparison time (s)',[10000,20000,40000]),
     ctrl('model','Clock model',['Universal time','Motion only','Gravity only','Both contributions'])],
   trials:[trial('Start at 1.25 radii for 10,000 seconds. Use universal time.',{radius:0,duration:0,model:0}),
    trial('Apply both effects at the same radius.',{radius:0,duration:0,model:3}),
    trial('Compare at 1.5 radii.',{radius:2,duration:0,model:3}),
    trial('Move to four radii. Keep both effects.',{radius:4,duration:0,model:3})],
   experiment({radius,duration,model}){
     const a=clocks([1.25,1.4,1.5,2,4][radius],[10000,20000,40000][duration]);
     const result=[0,a.motion,a.potential,a.net][model];
     return {model:{...a,model,result},rows:[['Convention','Satellite minus surface'],['Potential gain',fmt(a.potential)+' μs'],
       ['Motion change',fmt(a.motion)+' μs'],['Selected forecast',fmt(result)+' μs'],['Both contributions',fmt(a.net)+' μs']],
       note:'Ideal circular orbit around a nonrotating sphere. For radius ratio q, use a weak-field potential gain 7(1 − 1/q) and motion term −3.5/q, in microseconds per 10,000 s. Assume matched clocks and corrected signal delay. No rotation or eccentricity.',
       task:'A zero net shift can hide two nonzero terms. Find their balance radius.',ready:true};
   },
   story:(j,t)=>({radius:[0,0,3,4][j],duration:0,model:j}),
   art({potential,motion,net,q,t:seconds,model,result},step,t,run){
     const radius=38*q,phi=-1.25+t*.69/q**1.5,cx=188,cy=245;
     const bars=[['Potential',potential,ice],['Motion',motion,amber],['Combined',net,teal]];
     return `<circle cx="188" cy="245" r="${radius}" fill="none" stroke="#7899b5" stroke-width="2"/>`+
       dot(cx,cy,38,'#2874a4')+dot(cx+radius*Math.cos(phi),cy+radius*Math.sin(phi),9,white)+
       text(cx,247,'R',white,21)+text(191,425,'r = '+q+' R',white,23)+
       text(575,100,seconds+' seconds',ice,24)+line(530,125,530,376,white,1)+
       grid(3,j=>{
         const [label,v,col]=bars[j],y=171+78*j,width=v*8/(seconds/10000)*3;
         return text(378,y-10,label,col,21,'start')+box(530+Math.min(width,0),y,Math.max(.8,Math.abs(width)),15,col,'none',3)+text(764,y-10,fmt(v)+' μs',white,21,'end');
       })+text(574,418,['Universal','Motion','Gravity','Combined'][model]+'   '+fmt(result)+' μs',teal,22);
   },
   guide:[num('At four radii the gain is 5.25 μs and motion costs 0.875 μs. Find satellite minus ground.',4.375,'μs','Subtract 0.875 from 5.25.','Apply opposite signs.'),
     ask(1,'At 1.5 radii the clocks agree to this order. Does this distinguish the two-effect model from universal time?','No. Observe at a radius with nonzero predicted net shift.','Yes, agreement disproves both effects.','Yes, one clock must be broken.','Both models predict zero net change at that radius.','Look for competing predictions that differ.')],
   brief(i,defend){
     const n=1+((13*i)%181),q=[1.25,1.4,2,4,1.5][i%5],z=clocks(q,n*(q===1.5?30000:10000));
     // Some masked logs are generated from the null forecast. At 1.5 R
     // the two forecasts coincide to first order at all durations.
     const offset=(i%2?1:-1)*(1+(i%3))*.01;
     const observed=(i%3===1?0:z.net)+offset,residual=observed-z.net;
     const combined=Math.abs(residual)<=.04,zero=Math.abs(observed)<=.04;
     const both=zero&&combined,first='Only the combined forecast',second='Only universal time',third='Both predictions lie inside the interval';
     return report(`Masked synthetic clock log · model or zero-shift control, synchronized starts, corrected propagation, stationary ground. Radius ${q} R. Over ${z.t} s, the circular-orbit calculation gives a gravitational gain of ${fmt(z.potential)} μs and a speed penalty of ${fmt(-z.motion)} μs. Observed satellite minus ground = ${fmt(observed)} ± 0.04 μs. The universal-time forecast is zero. ${defend?'Evaluate the remaining discrepancy.':'Compare both models.'}`,
       ask(i,'What do the observations compare?','Elapsed times since a common start with propagation delay removed','Raw arrival times without correcting path length','Only the satellite altitude','Different travel times could mimic a clock difference.','Separate signal travel from clock readings.'),
       ask(i+1,'Choose the signed forecast for satellite minus ground.','Potential gain minus speed penalty','Add both positive magnitudes','Subtract twice the potential gain from zero','The two contributions oppose each other.','Which term slows an orbiting clock?'),
       num(defend?'Find observed minus the combined forecast.':'Find the combined forecast.',+(defend?residual:z.net).toFixed(4),'μs',`The forecast is ${fmt(z.net)} μs. Subtracting it from the observation gives ${fmt(residual)} μs.`,'Combine the model terms before using the observation.'),
       ask(i+2,'Which prediction lies inside the observed interval?',both?third:combined?first:second,combined&&!both?second:first,both?second:third,`Compare ${fmt(z.net)} and zero with [${fmt(observed-.04)}, ${fmt(observed+.04)}] μs.`,'Examine both ends of the observation interval.'),
       ask(i+3,'What belongs in a reproducible test?','Orbit radius, speed, clock calibration, delay correction and duration','Only the latest arrival time','The sign without the reference convention','A repeat must reconstruct both model terms and what was actually observed.','Keep the start and reference explicit.'),
       ask(i+4,'How far does this evidence reach?',both?'The forecasts are indistinguishable at this radius. Change the orbit.':zero?'This log favors zero. Check whether it came from a control.':defend?'It supports the combined prediction here. It cannot determine each contribution separately from their sum.':'It distinguishes the two proposed forecasts in this run.',both?'Longer observation at this radius must break the tie.':zero?'This single synthetic record disproves relativity.':defend?'One measured total determines two arbitrary contributions uniquely.':'The data favor universal time.','This calibration covers any real orbit without further corrections.',both?'Both models predict zero at the balance radius.':zero?'A masked synthetic control can be deliberately generated with no shift.':'Testing a sum is different from estimating its components independently.','Keep the synthetic origin and the two predictions in view.'));
   }
 });


 function contrast(M,m,b){
   return {M,m,b,v:(M-m)/(M+m),lo:Math.max(0,(M-m-2*b)/(M+m)),hi:Math.min(1,(M-m+2*b)/(M+m))};
 }
 record('U02-P06','Quantum Mechanics',{
   title:'The missing bands',clip:'fringes',
   goal:'Compare coherent and incoherent intensity predictions. Use bounded uncertainty to decide which fringe visibilities a measurement supports.',
   lines:['A screen records one photon at a time.','Two possible paths can interfere.','Phase changes where the counts collect.','Could uncertainty hide the pattern?'],
   prediction:ask(0,'Two indistinguishable alternatives reach the same detector coherently. What combines before the final probability?','Complex probability amplitudes','Two measured count totals only','Two paths as separate classical labels','The modulus squared of the sum contains a cross term.','Relative phase matters for a coherent sum.'),
   reason:ask(1,'What can wash out the cross term over many exposures?','Randomizing relative phase uniformly','Doubling the controlled exposure time with stable phase','Renaming the paths','A complete phase average cancels the signed cross term.','Look for a change in relative phase.'),
   controls:[ctrl('pattern','Expected visibility',['0 · incoherent','0.4 · partial','0.8 · partial','1 · ideal']),
     ctrl('phase','Phase step in eighths of a turn',seq(9,i=>i),'range'),ctrl('unc','Absolute bound per extremum',[5,15,30])],
   trials:[trial('Use the flat reference at phase zero and bound five.',{pattern:0,phase:0,unc:0}),
    trial('Set visibility 0.4. Keep phase zero.',{pattern:1,phase:0,unc:0}),
    trial('Turn the phase halfway. Compare the count.',{pattern:1,phase:4,unc:0}),
    trial('Keep the half turn and raise the bound to 30.',{pattern:1,phase:4,unc:2})],
   experiment({pattern,phase,unc}){
     const V=[0,.4,.8,1][pattern],b=[5,15,30][unc],theta=phase*Math.PI/4;
     const a=contrast(100*(1+V),100*(1-V),b);
     // At a measured minimum of zero, negative rates are inadmissible.
     const count=100*(1+V*Math.cos(theta));
     return {model:{...a,theta,count},rows:[['Expected count here',fmt(count)],['Bright / dark',fmt(a.M)+' / '+fmt(a.m)],
       ['Visibility',fmt(a.v)],['Compatible range',fmt(a.lo)+' to '+fmt(a.hi)],['Flat model',a.lo>0?'Outside this range':'Compatible']],
       note:'Equal exposures. Expected counts = 100 × (1 + V cos φ). Visibility V = (bright − dark)/(bright + dark). Treat the known extrema as synthetic readings with separate hard error bounds. Counts stay nonnegative. A limited visibility can have several causes.',
       task:'Sweep phase at fixed visibility. Change the bound separately. Do the same measurements still rule out a flat response?',ready:true};
   },
   story:(j,t)=>({pattern:j===0?0:j===1?3:1,phase:Math.floor(8*t),unc:j===3?2:0}),
   art({v,theta,count,lo,hi},step,t,run){
     const pi=Math.PI,X=a=>90+605*a/(2*pi),Y=z=>340-z*1.04;
     const start=58-86*theta/(2*pi);
     const ramp=grid(17,i=>{
       const s=(1+v*Math.cos(i*pi/8))/2;
       return `<stop offset="${i/16}" stop-color="rgb(${Math.round(63+191*s)},${Math.round(27+124*s)},${Math.round(45+64*s)})"/>`;
     });
     return `<defs><linearGradient id="bands" gradientUnits="userSpaceOnUse" x1="${start}" x2="${start+86}" spreadMethod="repeat">${ramp}</linearGradient></defs>`+box(58,81,688,34,'url(#bands)','none',0)+line(90,Y(0),695,Y(0),ice)+line(90,Y(0),90,Y(200),ice)+
       grid(3,i=>text(50,Y(i*100)+8,100*i,white,19))+text(130,374,'0 turns',white,21)+text(671,374,'1 turn',white,21)+
       line(90,Y(100),695,Y(100),amber,2)+
       `<path d="${grid(97,i=>(i?'L':'M')+fmt(X(i*pi/48))+' '+fmt(Y(100*(1+v*Math.cos(i*pi/48)))))}" fill="none" stroke="${teal}" stroke-width="4"/>`+
       dot(X(theta),Y(count),9,white)+text(400,416,run?'Compatible visibility   '+fmt(lo)+' to '+fmt(hi):'Expected counts as phase changes',teal,24);
   },
   guide:[num('The bright and dark readings are 140 and 60. Find the visibility as a fraction.',.4,'ratio','Divide the difference of 80 by the sum of 200.','Use the sum as the denominator.'),
     ask(1,'With a bound of 30 on each, can both true readings be equal?','No. Even 110 exceeds 90.','Yes. Both could be 100.','Only if the bound doubles the visibility.','A flat response would require overlapping count intervals.','Compare the lowest bright and highest dark counts.')],
   brief(i,defend){
     const n=2+(19*i)%313,M=(i%2?8:6)*n,m=10*n-M,b=(i%3?1:2)*n;
     const {v,lo,hi}=contrast(M,m,b),flat=lo===0,coh=hi>=.6&&lo<=.6;
     return report(`Photon log · many repeats with equal exposure at known bright and dark phases. Counts ${M} and ${m}, each with independent hard error bound ±${b}. Assume nonnegative means and bright ≥ dark. Test a phase-stable model of visibility 0.6 and a flat model of visibility zero. Use V = (bright − dark)/(bright + dark). ${defend?'Defend an upper bound.':'Estimate the central contrast.'}`,
       ask(i,'What must the comparison hold fixed?','Exposure, detector gain and optical alignment','Only the order of the two measurements','Only the frame number','Instrument changes could produce false contrast.','Check whether a count is on the same scale.'),
       ask(i+1,'Which calculation can produce phase dependence?','Add coherent amplitudes and square the modulus.','Add phase-independent probabilities of mutually exclusive alternatives.','Drop the interference term entirely.','The cross term contains the relative phase.','Which operation keeps phase information?'),
       num(defend?'Find the largest compatible visibility.':'Find the central visibility from the displayed pair.',+(defend?hi:v).toFixed(5),'ratio',`The central visibility is ${fmt(v)}. The allowed interval is ${fmt(lo)} to ${fmt(hi)}.`,'Visibility increases with the bright count and decreases with the dark count. Respect their bounds.'),
       ask(i+2,'How do you obtain the smallest physical visibility?','Push the counts together, stopping at equality if possible.','Increase the bright count and decrease the dark count.','Add both bounds to the numerator only.','A negative contrast would reverse the assumed extrema.','Find the closest two admissible counts.'),
       ask(i+3,'How can another group check the phase assumption?','Repeat a full phase sweep with equal durations and keep the raw counts.','Report only the brightest exposure.','Vary the detector gain at each phase.','A complete sweep tests the predicted form and identifies drift.','Avoid selecting only the strongest signal.'),
       ask(i+4,'Which predictions remain compatible?',flat&&coh?'Both remain possible.':flat?'Only the flat prediction.':coh?'Only the 0.6 prediction.':'Neither of these two.',flat?'The flat model is excluded.':'A flat response remains possible.',coh?'The 0.6 prediction is excluded.':'The 0.6 prediction remains possible.',`Compare both hypotheses to [${fmt(lo)}, ${fmt(hi)}]. Compatibility alone cannot establish a unique mechanism.`,'Include a model on either endpoint of the interval.'));
   }
 });


 // Each withdrawal takes the same fraction of dissolved tracer and liquid.
 // The meter has a separate hard error bound in the inverse problem.
 const stateOf=(volume,mass)=>({volume,mass,level:volume?mass*1000/volume:null});
 function sequence(volume,mass,water,out,reverse){
   const start=stateOf(volume,mass);
   const add=s=>stateOf(s.volume+water,s.mass);
   const draw=s=>stateOf(s.volume-out,s.mass*(s.volume-out)/s.volume);
   const mid=(reverse?draw:add)(start),last=(reverse?add:draw)(mid);
   return {start,mid,last,water,out,reverse,removed:mass-last.mass};
 }
 record('U03-P01','General Chemistry',{
   title:'Which vial came first?',clip:'diluent',
   goal:'Reconstruct two sample changes from a volume and a tracer record. Test whether the sensor can distinguish the order.',
   lines:['Three samples tell one story.','Water changes the spacing between particles.','A mixed sample carries dye away.','Can the last vial reveal the order?'],
   prediction:ask(1,'An equal volume of pure water enters a virtual tank through a port. What stays fixed?','Mass of dye','Concentration of dye','Liquid volume','The added liquid contains no dye.','Track the dye across the boundary.'),
   reason:ask(0,'Why does withdrawing well-mixed liquid leave the concentration unchanged?','The same fraction of liquid and dye leaves.','All the dye stays behind.','Only solvent leaves.','Amount and volume fall in proportion.','Compare the removed portion with the mixture.'),
   controls:[ctrl('order','Order',['A · Add then withdraw','B · Withdraw then add']),ctrl('add','Water added in mL',[0,50,100]),ctrl('draw','Mixed liquid removed in mL',[0,25,50,100])],
   trials:[trial('Read the untouched 100 mL sample.',{order:0,add:0,draw:0}),
     trial('In A, add 100 mL of pure water without a withdrawal.',{order:0,add:2,draw:0}),
     trial('In A, remove half the 200 mL mixture.',{order:0,add:2,draw:3}),
     trial('In A, withdraw just 50 mL instead.',{order:0,add:2,draw:2}),
     trial('Keep those volumes but reverse the order to B.',{order:1,add:2,draw:2})],
   experiment({order,add,draw}){
     const s=sequence(100,10,50*add,[0,25,50,100][draw],!!order),a=s.last;
     return {model:s,rows:[['Liquid left',a.volume+' mL'],['Dye left',fmt(a.mass)+' mg'],['Dye withdrawn',fmt(s.removed)+' mg'],['Concentration',a.volume?fmt(a.level)+' mg/L':'No liquid']],
       note:'A virtual dye stays dissolved and does not react. Volumes add. After each change the liquid is uniform. Concentration in mg/L = dye in mg × 1,000 / volume in mL. An empty vessel has no defined concentration.',
       task:'Compare orders with the same volumes. Account for every milligram of dye, including the portion withdrawn.',ready:true};
   },
   story:(j,t)=>({order:j===3?1:0,add:j?2:0,draw:j>=2?(j===2?3:2):0}),
   art({start,mid,last,reverse,removed},step,t,run){
     const vessels=[start,mid,last];
     return grid(3,j=>{
       const s=vessels[j],x=62+j*267,h=158*s.volume/200,y=287-h;
       const count=Math.round(3*s.mass),w=(run||step!==j)?1:Math.min(1,.45+1.2*t);
       return text(x+74,99,j===0?'Original':(j===1)!==reverse?'After water':'After draw',j===0?white:ice,24)+
         line(x,117,x,287,ice)+line(x,287,x+148,287,ice)+line(x+148,287,x+148,117,ice)+
         (h?box(x+3,y,142,h,s.level>75?'#1b57a5':'#166694','none',0):'')+
         grid(count,i=>dot(x+14+24*(i%6),279-((Math.floor(i/6)+.4)*(h-6)/Math.ceil(count/6))*w,3.7,white))+
         text(x+74,327,s.volume+' mL',white,24)+text(x+74,363,fmt(s.mass)+' mg',teal,24);
     })+text(400,415,'Dye withdrawn   '+fmt(removed)+' mg     /     one dot ≈ ⅓ mg',amber,23);
   },
   guide:[num('Start with 10 mg in 100 mL. Add 100 mL water, mix, then draw 100 mL. How many mg remain?',5,'mg','The draw removes half the dye.','What fraction of the new volume is removed?'),
     ask(2,'Both orders add 100 mL and withdraw 50 mL. Which ends with more dye?','A, because the withdrawn liquid was already dilute','B, because pure water supplies new dye','Both orders leave the same mass','A removes 2.5 mg. B removes 5 mg while the liquid is still concentrated.','Which liquid contained less dye per mL when sampled?')],
   brief(i,defend){
     const u=1+(17*i)%277,V=120*u,M=12*u,W=(i%2?60:120)*u,D=60*u;
     const A=sequence(V,M,W,D,false).last,B=sequence(V,M,W,D,true).last;
     const kind=(i+(defend?1:0))%4,reading=kind===0?A.mass:kind===1?B.mass:kind===2?(A.mass+B.mass)/2:A.mass+u;
     const delta=kind===2?1.5*u:.5*u,fit=s=>Math.abs(s.mass-reading)<=delta;
     const a=fit(A),b=fit(B);
     return report(`Tracer archive · ${M} mg dissolved in ${V} mL. Add ${W} mL of pure water and withdraw ${D} mL of mixed liquid. A adds first. B withdraws first. Final record ${A.volume} mL with ${reading} ± ${delta} mg dye. Only the mass reading has error. Assume additive volumes, complete mixing and no reaction. ${defend?'Audit B and both endpoints of the bound.':'Reconstruct A and compare with B.'}`,
       ask(i,'What observation could distinguish these orders?','The dye mass left after both steps','Only the final volume','Only the volume of water added','The same net liquid change occurs in both.','Look for what depends on the timing of the draw.'),
       ask(i+1,'Which model predicts the dye removed?','Multiply dye present by the fraction of current volume drawn.','Subtract the water volume directly from the dye mass.','Conserve all the original dye during a withdrawal.','The uniform aliquot has the current concentration.','Use the volume immediately before the draw.'),
       num(defend?'How much dye is withdrawn in B?':'How much dye remains in A?',defend?M-B.mass:A.mass,'mg',`A leaves ${A.mass} mg. B removes ${M-B.mass} mg, leaving ${B.mass} mg.`,'Multiply the initial mass by the relevant fraction of liquid.'),
       ask(i+2,'What does the hard bound mean here?','Keep every prediction within or on the stated endpoints.','Keep only the prediction closest to the center.','Treat the bound as an exact correction.','The reading limits possible values without ranking them.','Compare absolute discrepancies to the bound.'),
       ask(i+3,'Which record makes this check reproducible?','Both volume changes, mixing status, initial dye and raw final reading','The final shade alone','Only the identity of the suggested sequence','These values allow another observer to test both orders.','Include what happened to the liquid and the reading uncertainty.'),
       ask(i+4,'Which orders match the final record?',a&&b?'Both orders.':a?'Only A.':b?'Only B.':'Neither order.',a?'A is excluded by the mass bound.':'A is compatible with the bound.',b?'B is excluded by the mass bound.':'B is compatible with the bound.',`Compare A at ${A.mass} mg and B at ${B.mass} mg with the inclusive interval [${reading-delta}, ${reading+delta}] mg.`,'Test both predictions independently.'));
   }
 });


 const compounds=['Butan-1-ol','Butan-2-ol','Ethoxyethane'];
 const shorthand=['CH₃CH₂CH₂CH₂OH','CH₃CH(OH)CH₂CH₃','CH₃CH₂OCH₂CH₃'];
 const features=[
   ['Broad O–H','2 H on C–O','One terminal triplet'],
   ['Broad O–H','1 H on C–O','Doublet and triplet'],
   ['No O–H','4 H on C–O','One shared triplet']
 ];
 record('U03-P02','Organic Chemistry',{
   title:'The mirror in the spectrum',clip:'twins',
   goal:'Assign connectivity using infrared and proton spectra. Decide which stereochemical inferences require a chiral reference.',
   lines:['These molecules face a mirror.','Ordinary spectra can look identical.','A special column separates the pair.','Which peak belongs to which form?'],
   prediction:ask(0,'Switch R-butan-2-ol for its mirror image in an achiral solvent. How do the ordinary proton NMR shifts change?','They stay the same.','They all double.','They all reverse sign.','The usual environment does not distinguish mirror images.','Does this environment distinguish left from right?'),
   reason:ask(2,'What could identify the first peak from a resolving chiral column?','A known R standard under the same conditions','The molecular formula alone','The number of carbons','The reference links an elution order to a configuration.','An earlier peak is not automatically R.'),
   controls:[ctrl('isomer','Reference with formula C₄H₁₀O',compounds),
     ctrl('mix','R share of the butan-2-ol sample',['20%','50%','80%']),ctrl('method','Butan-2-ol trace',['Unresolved','Chiral · R first','Chiral · S first'])],
   trials:[trial('Start with the primary alcohol, 20% R sample and unresolved trace.',{isomer:0,mix:0,method:0}),
     trial('Change the reference to butan-2-ol, holding both other controls.',{isomer:1,mix:0,method:0}),
     trial('Select the chiral reference with R first.',{isomer:1,mix:0,method:1}),
     trial('Exchange the proportions by choosing 80% R.',{isomer:1,mix:2,method:1}),
     trial('Keep 80% R but switch the reference to S first.',{isomer:1,mix:2,method:2})],
   experiment({isomer,mix,method}){
     const r=[20,50,80][mix],first=method===0?100:method===1?r:100-r;
     return {model:{isomer,r,method,first},rows:[['Reference',shorthand[isomer]],['Infrared',features[isomer][0]],['Selected integral',features[isomer][1]],['Methyl region',features[isomer][2]],['Butan-2-ol areas',method?first+' and '+(100-first):'100 unresolved']],
       note:'Compare the three pure reference structures above the separate butan-2-ol trace. H on C–O counts hydrogens attached to the carbon atoms directly bonded to oxygen. Ignore exchange coupling and approximate the terminal triplet with equal vicinal couplings. Peaks have equal widths and equal response per molecule.',
       task:'Find which reference has one H on the oxygen-bearing carbon. Can you recover the R share from the trace without the elution order?',ready:true};
   },
   story:(j,t)=>({isomer:1,mix:j===0?1:2,method:j<2?0:j-1}),
   art({isomer,r,method,first},step,t,run){
     const bump=(x,c)=>Math.exp(-((x-c)**2)/1150);
     const a=method?266:390,b=524;
     const peak=x=>329-1.16*(first*bump(x,a)+(100-first)*bump(x,b));
     return text(400,97,compounds[isomer]+'     '+shorthand[isomer],ice,29)+
       text(400,134,features[isomer].join('    /    '),white,21)+
       line(57,156,744,156,'#435971',2)+text(400,191,'Butan-2-ol     ·     '+r+'% R',teal,23)+
       line(90,329,714,329,ice,2)+grid(123,i=>{
         const x=97+i*5;return line(x,peak(x),x+5,peak(x+5),run||x<98+615*t?teal:ice,3);
       })+(method?text(a,366,(method===1?'R':'S')+'   '+first,amber,26)+text(b,366,(method===2?'R':'S')+'   '+(100-first),amber,26):text(390,366,'One unresolved peak',amber,24))+
       text(400,414,'Peak areas by elution order   →',white,21);
   },
   guide:[ask(1,'A broad alcohol absorption accompanies one hydrogen on the carbon bonded to oxygen. Which reference fits?',compounds[1],compounds[0],compounds[2],'The secondary alcohol has CH joined to OH.','Find the carbon adjacent to oxygen.'),
     num('A calibrated column gives S first. The two integrated areas are 20 and 80 with equal response. What percentage is R?',80,'%','The R peak is second, with 80 of 100 area units.','Use the elution order before reading areas.')],
   brief(i,defend){
     const u=2+(23*i)%313,k=[1,0,1,2,1][(i+Number(defend))%5],h=[2,1,4][k];
     const chiral=k===1,ref=(Math.floor(i/2)+Number(defend))%3;
     const share=[20,35,50,65,80][Math.floor(i/3)%5],a=u*share,b=100*u-a;
     const f=ref===0?share:100-share;
     const record=chiral?defend?`A chiral column resolved two peaks, areas ${a} then ${b}, equal responses. ${ref===2?'No reference standard.':ref===0?'The R standard elutes first.':'The S standard elutes first.'}`:'Only achiral spectra are available.':'No other data are available.';
     const claim=!chiral?'The assigned structure has no stereogenic carbon.':!defend?'The R fraction is unknown from these spectra.':ref===2&&share!==50?'Two ratios are possible without a reference.':f===50?'The two forms have equal shares.':f>50?'R accounts for the larger area.':'R accounts for the smaller area.';
     return report(`Masked spectrum · C₄H₁₀O. Assume a single connectivity and choose among butan-1-ol, butan-2-ol and ethoxyethane. ${features[k][0]} absorption. The proton integral for hydrogens on oxygen-bearing carbons is ${h*u}, with ${u} units per proton. ${record}`,
       ask(i,'What does this candidate list hold fixed?','The molecular formula','The atom connectivity','The number of hydrogens bonded to each carbon','These constitutional isomers share a formula.','Compare the element totals.'),
       ask(i+1,'Which connectivity fits both observations?',compounds[k],compounds[(k+1)%3],compounds[(k+2)%3],`The oxygen-bearing carbons have ${h} directly attached H in ${shorthand[k]}.`,'Exclude an ether if an O–H band is present. Normalize the integral.'),
       num(defend&&chiral?'What percent of the resolved area is in the first peak?':'How many H are attached to oxygen-bearing carbons?',defend&&chiral?share:h,defend&&chiral?'%':'H',defend&&chiral?`First peak over total is ${a} / ${a+b}.`:`Divide ${h*u} by ${u}.`,'Use the stated reference scale for the requested signal.'),
       ask(i+2,'What would identical ordinary spectra in achiral surroundings fail to exclude?','Different proportions of two enantiomers','Different measured integrals in those same spectra','An absent signal at an observed peak','Enantiomers have identical conventional shifts in achiral surroundings.','Which difference needs a chiral probe?'),
       ask(i+3,'Which record makes a stereochemical assignment auditable?','Raw areas, response assumptions and elution order from a matched standard','The molecular mass alone','Only a hand-drawn mirror plane','Areas quantify the assigned peaks. A reference identifies their order.','Explain how each peak gets its label.'),
       ask(i+4,'Which conclusion is justified?',claim,chiral?'The first peak always belongs to R.':'Every molecule with oxygen has two mirror configurations.','The ordinary infrared spectrum alone proves a specific R fraction.',!chiral?'No tetrahedral carbon has four different substituents.':!defend?'Ordinary achiral data cannot assign an enantiomer ratio.':ref===2?'Without the labels, either peak could be R. At equal areas the proportions coincide.':`The assigned R area is ${f}% of the total.`,'Check for four different substituents, then inspect the reference information.'));
   }
 });


 const spots=['100','110','111','200','220','310','311'];
 const allows=(cell,spot)=>{
   const parity=Array.from(spot,x=>Number(x)%2);
   return cell?new Set(parity).size===1:parity.reduce((v,x)=>v+x,0)%2===0;
 };
 const cells=['I · body-centered','F · face-centered'];
 const spinNames=['Low spin','High spin'];
 const unpaired=(d,high)=>high?10-d:d-6;
 record('U03-P03','Inorganic Chemistry',{
   title:'The absent reflection',clip:'crystal',
   goal:'Test a cubic centering rule against indexed peaks. Combine it with an independent spin-only constraint on a model material.',
   lines:['A lattice repeats through space.','Some reflections cancel out.','Unpaired electrons leave another clue.','Test both clues against one model.'],
   prediction:ask(0,'A cubic reflection at (2 0 0) passes both centering rules on the workbench. Does it distinguish them?','No. A different index is needed.','Yes. Every even index proves F.','Yes. It proves body centering.','The sum is even and the three entries are all even.','Try each rule independently.'),
   reason:ask(1,'Where does a centering absence come from?','Scattered waves cancel because of translation symmetry.','The detector counts unpaired electrons.','Equal phases always cancel.','The phase sum over a centered cell vanishes at certain indices.','Compare the relative phase from translated copies.'),
   controls:[ctrl('cell','Cubic lattice',cells),ctrl('spot','Indexed reflection',spots.map(s=>'('+s.split('').join(' ')+')')),
     ctrl('spin','Local octahedral ion',['d⁶ low','d⁶ high','d⁷ low','d⁷ high'])],
   trials:[trial('Start at I, reflection 100 and low-spin d⁶.',{cell:0,spot:0,spin:0}),
     trial('Test 110 with the same lattice and ion.',{cell:0,spot:1,spin:0}),
     trial('Switch to F, keeping 110 and low-spin d⁶.',{cell:1,spot:1,spin:0}),
     trial('Test 111 instead.',{cell:1,spot:2,spin:0}),
     trial('Hold F and 111. Switch d⁶ to high spin.',{cell:1,spot:2,spin:1})],
   experiment({cell,spot,spin}){
     const d=6+Math.floor(spin/2),high=spin%2,n=unpaired(d,high),ok=allows(cell,spots[spot]);
     const sum=n*(n+2);
     return {model:{cell,spot,d,high,n,ok,sum},rows:[['Reflection',spots[spot]],['Centering rule',ok?'Allowed':'Extinct'],['Unpaired electrons',String(n)],['Spin-only μ²',sum+' μB²']],
       note:'I requires h + k + l even. F requires h, k, l all odd or all even. An allowed peak can still be weak or absent. Compare positive observations only. For an isolated octahedral ion, μ² / μB² = n(n + 2) with n unpaired electrons. We neglect orbital and coupling effects.',
       task:'Try a peak allowed by both models, then find two that discriminate. Change spin without changing the centering.',ready:true};
   },
   story:(j,t)=>({cell:j?1:0,spot:[3,1,2,2][j],spin:j>=2?1:0}),
   art({cell,spot,d,high,n,ok,sum},step,t,run){
     const occ=high?(d===6?[2,1,1,1,1]:[2,2,1,1,1]):[2,2,2,d-6,0];
     return text(200,102,cells[cell],ice,25)+text(584,102,'d'+(d===6?'⁶':'⁷')+'   '+spinNames[high],white,26)+
       grid(7,j=>{
         const x=62+j*45,up=allows(cell,spots[j]),h=up?(run?125:125*(.3+.7*t)):0;
         return (j===spot?box(x-20,135,40,212,'#143c53',ice):'')+
           (up?line(x,287,x,287-h,teal,7):line(x-8,287,x+8,287,amber,4))+text(x,326,spots[j],white,18);
       })+line(39,296,360,296,ice,2)+line(395,120,395,365,'#416180',2)+
       grid(5,j=>{
         const x=j<3?489+j*91:535+(j-3)*91,y=j<3?307:209;
         return line(x-35,y,x+35,y,ice)+text(x,y-17,['','↑','↑↓'][occ[j]],teal,34);
       })+text(584,361,n+' unpaired    ·    μ² = '+sum+' μB²',teal,21)+
       text(400,415,'('+spots[spot]+')   '+(ok?'allowed by centering':'extinct by centering')+'    /    bars show permission only',ok?teal:amber,22);
   },
   guide:[ask(0,'Which centering admits (1 1 0) and forbids (1 1 1)?',cells[0],cells[1],'Both centerings','The first sum is even. The second is odd.','Use parity of the entire sum for I.'),
     num('An isolated high-spin d⁶ ion has four unpaired electrons. What is μ² in μB²?',24,'μB²','Multiply 4 by 6.','Apply n(n + 2).')],
   brief(i,defend){
     const d=6+i%2,high=(Math.floor(i/2)+Number(defend))%2,n=unpaired(d,high),mu=n*(n+2);
     const ix=(Math.floor(i/3)+Number(defend))%5,peak=['110','111','200','310','311'][ix];
     const cell=allows(0,peak)?allows(1,peak)?2:0:1;
     const bg=1+((47*i)%257),read=mu+bg;
     return report(`Cubic archive · only I and F considered. Reliable indexed peak (${peak.split('').join(' ')}). No other peaks were surveyed. I allows even index sum. F allows all indices of one parity. Octahedral d${d} sites have ${10-d} unpaired electrons if high spin and ${d-6} if low. An additive squared-moment readout gives ${read} μB², including exactly ${bg} μB² of background. Use μ² = n(n + 2) μB² with no orbital term. ${defend?'Predict a follow-up.':'Interpret the archive.'}`,
       ask(i,'Which centering survives the observed peak?',cell===2?'Both I and F':cells[cell],cell===0?cells[1]:cells[0],cell===2?cells[1]:'Both I and F','A detected peak must satisfy its centering condition.','Test both parity rules.'),
       ask(i+1,'Which ion model fits the corrected measurement?',spinNames[high],spinNames[1-high],'Both spin assignments fit equally',`After correction the squared moment is ${mu} μB², consistent with ${n} unpaired electrons.`,'Subtract the known offset, then test the proposed n values.'),
       num(defend?'How many unpaired electrons does the opposite spin assignment predict?':'What squared moment remains after background correction?',defend?unpaired(d,1-high):mu,defend?'electrons':'μB²',`Corrected μ² is ${mu} μB². The alternative has ${unpaired(d,1-high)} unpaired electrons.`,'Apply the model to squared moments, then read the appropriate electron count.'),
       ask(i+2,'What could bias a comparison with real ions?','Orbital contributions omitted by the spin-only model','Reordering the three indices without changing parity','Writing the same moment in a converted unit','The model attributes the entire corrected moment to spin.','Look for a physical term outside the model.'),
       ask(i+3,'Which extra reflection would be permitted by F and forbidden by I?','(3 3 1)','(2 2 0)','(2 1 1)','All three indices in 331 are odd and sum to seven.','Try all odd entries.'),
       ask(i+4,'How should the assignment be reported?',cell===2?'Spin is selected. Centering remains unresolved.':'One centering and one spin state survive under these assumptions.',cell===2?'The index establishes F uniquely.':'Both centerings are required by the index.','The results determine every atomic position.','The peak tests centering while the moment tests spin. Neither supplies all the coordinates.','Limit the conclusion to the candidate list.'));
   }
 });


 function masks(offset,shape,k){
   const target=[20,40,60,80,100];
   const a=target.map(t=>t+offset),b=target.map(t=>shape===2?Math.min(74,t):shape===1?t*1.2:t+6);
   const gap=a.map((x,i)=>b[i]-x);
   return {a,b,gap,k,offset,target,shape,bias:gap.reduce((s,x)=>s+x,0)/5,u:Math.hypot(3,4)/Math.sqrt(k)};
 }
 record('U03-P04','Analytical Chemistry',{
   title:'The color of agreement',clip:'colorimeter',
   goal:'Compare masked color standards. Build an uncertainty budget for the difference and distinguish agreement from shared trends.',
   lines:['Two readers scan the same blue standards.','One can drift above the other.','Plot their differences across the range.','Which errors survive another reading?'],
   prediction:ask(2,'If reader B always reports six units more than A, can their readings still be perfectly correlated?','Yes, the ordering and linear trend can be exact.','No, a difference makes correlation zero.','Only when all standards have the same value.','An additive offset preserves perfect positive correlation for a nonconstant signal.','Distinguish association from agreement.'),
   reason:ask(1,'Why take the difference within each matched pair?','It holds the identity of the standard fixed.','It guarantees the true value is zero.','It removes all instrument biases.','Subtracting unmatched readings confounds sample changes with instrument changes.','Which source of variation is shared?'),
   controls:[ctrl('a','A offset in color units',[0,3,6]),ctrl('b','B response',['Offset +6','Scale ×1.2','Saturate at 74']),ctrl('runs','Independent repeats per standard',[1,4,16])],
   trials:[trial('Start with A at zero offset, B offset +6, one repeat.',{a:0,b:0,runs:0}),
     trial('Give A the same +6 offset.',{a:2,b:0,runs:0}),
     trial('Keep A at +6 and scale B instead.',{a:2,b:1,runs:0}),
     trial('Select saturation for B.',{a:2,b:2,runs:0}),
     trial('Keep both responses. Average 16 repeats.',{a:2,b:2,runs:2})],
   experiment({a,b,runs}){
     const z=masks(a*3,b,[1,4,16][runs]);
     return {model:z,rows:[['Assigned values',z.target.join(' · ')],['Reader A',z.a.join(' · ')],['Reader B',z.b.join(' · ')],['B − A',z.gap.join(' · ')],['Mean difference',fmt(z.bias)],['Standard uncertainty of one pair of means',fmt(z.u)]],
       note:'Synthetic color units. Pairs show expected readings. Independent random components have standard uncertainties of 3 and 4 units per read. For k repeats per reader, u(B − A) = √((3² + 4²)/k). A shared additive calibration error cancels in the difference. The curves exclude random scatter.',
       task:'Find the case where the readers agree but both miss the assigned values. Then check what averaging changes.',ready:true};
   },
   story:(j,t)=>({a:j===0?2:0,b:j<2?0:j===2?1:2,runs:j===3?2:0}),
   art({a,b,gap,u},step,t,run){
     const x=j=>89+5.55*(a[j]+b[j])/2,Y=y=>228-y*3.48;
     return text(400,92,'Difference   B − A   /   color units',white,24)+
       grid(3,i=>line(83,Y((i-1)*20),740,Y((i-1)*20),i===1?ice:'#496680',2)+text(49,Y((i-1)*20)+6,(i-1)*20,white,19))+
       grid(5,i=>{
         const l=x(i),k=run?1:Math.min(1,.15+1.35*t),y=Y(gap[i]*k),err=u*3.48;
         return line(l,y-err,l,y+err,amber,3)+line(l-8,y-err,l+8,y-err,amber,2)+line(l-8,y+err,l+8,y+err,amber,2)+
           dot(l,y,8,teal)+text(l,391,fmt((a[i]+b[i])/2),white,21);
       })+text(400,425,'Pair mean     /     bars show ±1 standard uncertainty',ice,22);
   },
   guide:[num('One reading per instrument. Independent standard uncertainties are 3 and 4. Find the standard uncertainty of B minus A.',5,'color units','The variances add to 25.','Combine by the square root of the sum of squares.'),
     ask(0,'All differences are zero while both readers are six units high. What follows?','They agree but both are biased.','Agreement proves both are accurate.','Averaging can remove their common offset.','Comparison with assigned values reveals the shared bias.','Use the assigned reference as well as the pair.')],
   brief(i,defend){
     const scale=1+i%4,k=[1,4,16][(i+Number(defend))%3],seed=15+(31*i)%293;
     const ref=[seed,seed+12,seed+24],v=(Math.floor(i/2)+Number(defend))%5;
     const A=ref.map(t=>t+(i%2?2:-2)),change=[[2,2,2],[0,3,6],[-2,0,2],[4,4,4],[-6,-3,0]][v];
     const B=A.map((x,j)=>x+change[j]),ok=change.every(d=>Math.abs(d)<=3),constant=change[0]===change[2];
     const u=5*scale/Math.sqrt(k);
     return report(`Masked water color panel · in arbitrary units. Matched means for A [${A.join(', ')}], B [${B.join(', ')}]. Assigned values revealed afterward [${ref.join(', ')}]. Random standard uncertainties per reading are ${3*scale} and ${4*scale}. Average ${k} independent readings per reader per standard. Each pair shares exactly the same additive calibration error. The comparison screen requires every absolute observed pair difference ≤ 3. ${defend?'Forecast four times the repeats.':'Report the current budget.'}`,
       ask(i,'Which comparison tests agreement?','Pair each standard and check B minus A.','Rely on the correlation coefficient alone.','Sort the outputs independently and remove the labels.','Correlation can stay high under systematic disagreement.','Keep each standard paired.'),
       ask(i+1,'What should the uncertainty budget include for this difference?','Add independent variances after division by the repeat count.','Add both standard deviations, then multiply by repeat count.','Count the same shared offset as two independent errors.','The common additive error cancels exactly in each difference.','Use the variance of a mean for each independent term.'),
       num(defend?'What is the standard uncertainty per difference with four times as many repeats?':'What is the standard uncertainty per reported difference?',defend?u/2:u,'color units',`The current budget gives ${u} units. Quadrupling the count halves that to ${u/2}.`,'Square each random component, add them, divide by total repeats per reader and take the square root.'),
       ask(i+2,'Which pattern appears in the three signed differences?',constant?'A constant offset':'A change across standards',constant?'A growing offset':'A constant offset','The signs cannot be recovered from the records.',`The differences are [${change.join(', ')}].`,'Calculate B minus A in the listed order.'),
       ask(i+3,'What should accompany the budget?','Masked identifiers, raw pairs, repeat counts and shared calibration assumptions','Only a correlation rounded to one decimal','Only the largest standard','Pair identity and assumptions allow the calculation to be checked.','Permit the differences to be reconstructed.'),
       ask(i+4,'Which comparison statement meets the screen?',ok?'Pass on this panel. Accuracy is a separate question.':'Fail because at least one absolute difference exceeds three.',ok?'Fail because any nonzero difference is forbidden.':'Pass because both readers increase.','The two methods are interchangeable for every future sample.',`The largest observed gap is ${Math.max(...change.map(Math.abs))}. This screen makes no claim about the population.`,'Test all observed pairs against the inclusive rule.'));
   }
 });


 // Symmetric one-parameter Margules liquid, ideal vapor, negligible Poynting correction.
 function bubble(x,A,left=60,right=100){
   const y=1-x,a=Math.exp(A*y*y),b=Math.exp(A*x*x);
   const p=x*left*a,q=y*right*b;
   return {x,A,a,b,p,q,P:p+q,vap:p/(p+q),ideal:x*left+y*right};
 }
 record('U03-P05','Physical Chemistry',{
   title:'Where the vapor begins',clip:'equilibrium',
   goal:'Compare an ideal mixture and a composition-dependent activity model against measured bubble pressures at a fixed temperature.',
   lines:['Molecules cross the liquid surface.','Both components contribute vapor.','Changing the mixture bends the curve.','Which measurements challenge the model?'],
   prediction:ask(0,'Both components are volatile. Where must the two models in this experiment agree?','At either pure endpoint','Only at an equal mixture','Everywhere on every mixture','At an endpoint the only component present has unit activity coefficient in these models.','Remove one of the two components.'),
   reason:ask(2,'At fixed liquid composition, which change raises a component’s partial pressure in this model?','Increasing its activity coefficient while its positive mole fraction and pure pressure stay fixed','Lowering its pure vapor pressure','Eliminating the component','Partial pressure is the product of its activity coefficient, mole fraction and pure pressure.','Track the factors in the product.'),
   controls:[ctrl('liquid','Liquid mole fraction of A',seq(11,i=>fmt(i/10)),'range'),
     ctrl('interaction','Liquid parameter',['0 · ideal','+0.893 · positive','−0.893 · negative']),
     ctrl('context','Pressure observation at equal fractions',['80 ± 3 kPa','100 ± 3 kPa','64 ± 3 kPa','90 ± 11 kPa'])],
   trials:[trial('Read pure B with the ideal rule and the 80 kPa record.',{liquid:0,interaction:0,context:0}),
     trial('Set the liquid to equal mole fractions.',{liquid:5,interaction:0,context:0}),
     trial('Select the positive parameter. Keep the 80 kPa record.',{liquid:5,interaction:1,context:0}),
     trial('Keep that model. Compare the 100 kPa record.',{liquid:5,interaction:1,context:1}),
     trial('Try pure A with the same model and record.',{liquid:10,interaction:1,context:1})],
   experiment({liquid,interaction,context}){
     const x=liquid/10,A=[0,4*Math.log(1.25),-4*Math.log(1.25)][interaction];
     const s=bubble(x,A),record=[80,100,64,90][context],err=context===3?11:3,mid=bubble(.5,A).P,pass=Math.abs(mid-record)<=err;
     return {model:{...s,record,err,pass,mid},rows:[['Partial A / B',fmt(s.p)+' / '+fmt(s.q)+' kPa'],['Bubble pressure',fmt(s.P)+' kPa'],
       ['Ideal pressure',fmt(s.ideal)+' kPa'],['A in vapor',fmt(s.vap)],['Model at 0.5',fmt(mid)+' kPa'],['Test at 0.5',pass?'Within bounds':'Outside bounds']],
       note:'At fixed temperature the pure pressures are 60 and 100 kPa. In this low-pressure model P = 60 x γA + 100 (1 − x) γB. Use ln γA = L(1 − x)² and ln γB = Lx². L is zero or ±4 ln(1.25). Vapor is ideal. The record always measures liquid x = 0.5.',
       task:'Change x and compare the two curves. The orange interval stays at one composition. Test both the endpoints and the measurement.',ready:true};
   },
   story:(j,t)=>({liquid:Math.round(10*t),interaction:j<2?0:1,context:j===3?3:0}),
   art({A,x,P,record,err,pass},step,t,run){
     const X=x=>109+x*595,Y=p=>347-(p-45)*3.34;
     const curve=(a,c,width)=>grid(60,i=>line(X(i/60),Y(bubble(i/60,a).P),X((i+1)/60),Y(bubble((i+1)/60,a).P),c,width));
     return text(190,88,'Bubble pressure · kPa',white,22)+text(532,88,'Ideal',ice,22)+text(672,88,'Selected',teal,22)+
       line(109,118,109,347,white,2)+line(109,347,704,347,white,2)+
       grid(3,j=>text(66,Y(60+20*j)+7,60+20*j,ice,20)+text(X(j/2),378,j/2,white,21))+
       curve(0,ice,6)+curve(A,teal,3)+
       line(X(.5),Y(record-err),X(.5),Y(record+err),amber,5)+grid(2,i=>line(X(.5)-12,Y(record+(i*2-1)*err),X(.5)+12,Y(record+(i*2-1)*err),amber,4))+
       dot(X(x),Y(P),8,white)+text(400,421,'Liquid fraction A     /     '+(pass?'within bounds at 0.5':'outside bounds at 0.5'),pass?teal:amber,22);
   },
   guide:[num('For liquid x = 0.5 with both activity coefficients equal to one, find P.',80,'kPa','Half of 60 plus half of 100 gives 80.','Weight each pure pressure by its liquid fraction.'),
     ask(1,'The record is 90 ± 11 kPa. The ideal prediction is 80 and the positive model gives 100. Which survive?','Both','Only the ideal prediction','Neither','The inclusive interval extends from 79 through 101.','Compare each pressure to both limits.')],
   brief(i,defend){
     const u=5+((5*i)%29),adjust=i%11-5,left=3*u+adjust,right=5*u-adjust,ideal=4*u,coef=(i+Number(defend))%2?1.25:.75;
     const model=coef*ideal,kind=(Math.floor(i/2)+Number(defend))%4;
     const reading=[model,ideal,(model+ideal)/2,ideal+2*(model-ideal)][kind],bound=(kind===2?.5:.25)*u;
     const a=Math.abs(ideal-reading)<=bound,b=Math.abs(model-reading)<=bound;
     return report(`Two virtual liquids · fixed temperature, ideal vapor. Pure pressures ${left} and ${right} kPa. Their measured pure endpoints fit both models. At equal liquid fractions the activity model assigns both components γ = ${coef}. Ideal liquid sets both to one. Each partial pressure equals liquid fraction × γ × pure pressure. The equal-fraction record is ${reading} ± ${bound} kPa, a hard bound. ${defend?'Test the signed residual.':'Evaluate the activity model.'}`,
       ask(i,'Where can this record discriminate between these models?','At the interior composition','By relabeling component A','At the pure endpoints only','The pure endpoints coincide by construction.','Look for distinct predictions.'),
       ask(i+1,'How should the activity correction enter?','Weight each liquid mole fraction by its own coefficient.','Square the total ideal pressure.','Use vapor fractions as though they were the liquid fractions.','Each liquid activity sets its equilibrium vapor contribution.','Work with the two partial pressures.'),
       num(defend?'Find measured center minus the ideal prediction, including its sign.':'Find the total pressure from the activity model.',defend?reading-ideal:model,'kPa',`The ideal and activity values are ${ideal} and ${model} kPa. The measured center minus ideal is ${reading-ideal} kPa.`,'Use half of each pure pressure before applying coefficients.'),
       ask(i+2,'Which direction does the activity model predict relative to the ideal line?',coef>1?'Above':'Below',coef>1?'Below':'Above','Exactly coincident','Both positive partial pressures have the same multiplier here.','Compare γ with one.'),
       ask(i+3,'Which extra data are most useful to test the shape of the curve?','Independent pressures at other interior compositions at the same temperature','Copies of the two pure endpoints alone','A measurement without composition or temperature','Interior checks can reveal a shape error away from the fitting point.','Change composition and hold the temperature fixed.'),
       ask(i+4,'Which survive the equal-fraction test?',a&&b?'Both.':a?'Ideal only.':b?'Activity model only.':'Neither.',a?'The ideal value is excluded.':'The ideal value is compatible.',b?'The activity model is excluded.':'The activity model is compatible.',`Compare ${ideal} and ${model} with [${reading-bound}, ${reading+bound}] kPa. This decision concerns just the measured composition.`,'Include both limits when checking the two values.'));
   }
 });


 const balance=(incoming,leaving,energy,returned,work,heat)=>{
   const matter=incoming-leaving,stored=energy-returned-work-heat;
   return {incoming,leaving,energy,returned,work,heat,matter,stored};
 };
 const signed=x=>(x>0?'+':'')+x;
 const decision=(m,e)=>!m&&!e?'Both stores stay level.':!m?'Only material stays level.':!e?'Only stored energy stays level.':'Both stores change.';
 record('U03-P06','Biochemistry',{
   title:'The still point',clip:'bilayer',
   goal:'Critique a fictional cell diagram by accounting for material and energy separately, then test whether a steady inventory implies zero flow.',
   lines:['A boundary separates two regions.','Matter can cross in both directions.','Work and heat carry energy away.','Can steady levels hide a flow?'],
   prediction:ask(0,'The material inventory is unchanged over a minute. What can you infer?','Total incoming and outgoing mass balanced.','No material crossed the boundary.','There was no energy transfer.','Equal opposite flows are consistent with no net accumulation.','Compare the totals at the boundary.'),
   reason:ask(1,'Which arrow can carry energy without transporting material in the diagram?','Heat leaving the region','A package of material entering','A package of material leaving','Heating can transfer energy without carrying a packet of matter through the boundary.','Consider which ledger uses joules.'),
   controls:[ctrl('flow','Incoming material per interval',[2,4,6]),
     ctrl('energy','Energy carried in per interval (J)',[8,12,16]),
     ctrl('heat','Heat leaving per interval (J)',[2,6,10])],
   trials:[trial('Start at 2 incoming, 8 J in and 2 J heat out.',{flow:0,energy:0,heat:0}),
     trial('Raise the incoming material to 4. Leave both energies alone.',{flow:1,energy:0,heat:0}),
     trial('Keep both material flows at 4 and raise the input to 12 J.',{flow:1,energy:1,heat:0}),
     trial('Keep the same input and raise heat loss to 6 J.',{flow:1,energy:1,heat:1})],
   experiment({flow,energy,heat}){
     const s=balance(2+flow*2,4,8+4*energy,4,2,2+4*heat);
     return {model:s,rows:[['Material in / out',s.incoming+' / 4 units'],['Material change',signed(s.matter)+' units'],['Energy carried in / out',s.energy+' / 4 J'],['Work / heat out','2 / '+s.heat+' J'],['Energy change',signed(s.stored)+' J']],
       note:'One interval in a fictional cell. Each disk represents one equal mass unit. Diamonds mark energy transfers, including the energy carried by material. Input and output material can differ in energy per unit. Existing reserves cover any loss. Fixed volume. All boundary transfers are shown.',
       task:'Keep one inventory level while changing the other. Find a case with flow and no net change in either store.',ready:true};
   },
   story:(j,t)=>({flow:j?1:0,energy:j>=2?1:0,heat:j===3?1:0}),
   art(s,step,t,run){
     const icons=(n,x,y,dx,c,asEnergy)=>{
       return line(x,y,x+dx,y,'#557387',2)+grid(n,i=>{
         const f=run?(i+.5)/n:((i+.5)/n+t*.81)%1,u=x+dx*f;
         return asEnergy?`<path d="M${u} ${y-7}l6 7-6 7-6-7Z" fill="${c}"/>`:dot(u,y,9,c);
       });
     };
     return text(171,100,'Material in   '+s.incoming,teal,24)+text(627,100,'Material out   4',teal,24)+
       box(298,96,204,267,'#142c41',ice,60)+
       icons(s.incoming,48,144,238,teal,false)+icons(4,516,144,230,teal,false)+
       text(400,170,'Material',teal,22)+text(400,207,signed(s.matter)+' units',white,26)+
       text(400,264,'Stored energy',amber,21)+text(400,302,signed(s.stored)+' J',white,26)+
       text(167,213,'Carried in  '+s.energy+' J',amber,23)+icons(s.energy,48,245,238,amber,true)+
       grid(3,i=>{
         const y=189+i*76;
         return text(628,y,['Carried  4 J','Work  2 J','Heat  '+s.heat+' J'][i],amber,22)+icons([4,2,s.heat][i],516,y+25,230,amber,true);
       })+text(400,420,decision(s.matter,s.stored),white,25);
   },
   guide:[num('A fictional cell receives 12 J, exports 4 J with material, delivers 2 J of work and loses 6 J as heat. What is the net change in stored energy?',0,'J','The three outputs sum to 12 J.','Count energy traveling with outgoing material as well.'),
     ask(1,'The mass stays fixed while stored energy rises. Is this possible?','Yes. The energy entering can exceed the energy leaving.','No. Energy is measured by counting mass tokens.','Only if all transfer stops.','The balances constrain different quantities.','Compare the units of each inventory.')],
   brief(i,defend){
     const u=4+(19*i)%257,j=(i+(defend?1:0))%4;
     const a=u+(j%2?(i%3===0?-1:1):0),e=3*u+(j>=2?(i%2?2:-2):0);
     const s=balance(a,u,e,u,u/2,1.5*u);
     return report(`Fictional boundary record · one interval at fixed volume. Identical mass packets enter (${a}) and leave (${u}). They carry ${e} J in and ${u} J out. The cell delivers ${u/2} J of work and exports ${1.5*u} J as heat. No other exchanges. Account A claims the material inventory stays level. Account B claims stored energy stays level. Existing reserves can cover any loss. ${defend?'Check the energy claim first.':'Audit the material claim first.'}`,
       ask(i,'Which question can these records answer?','Which inventories change over this interval?','Which molecule performs every step?','What is the shape of every membrane component?','Only transfers across the boundary are measured.','Focus on totals and units.'),
       ask(i+1,'Which accounting rule applies?','Subtract all outward energy transfers from inward energy.','Use heat as a count of material units.','Add the work output to incoming energy.','Work delivered outside is energy leaving the system.','Choose a sign convention and use it consistently.'),
       num(defend?'What is the signed change in stored energy?':'What is the signed change in material inventory?',defend?s.stored:s.matter,defend?'J':'mass units',`Material changes by ${signed(s.matter)} units and stored energy by ${signed(s.stored)} J.`,'Subtract outputs from inputs within the same ledger.'),
       ask(i+2,'What could identical start and end inventories hide?','A temporary rise followed by a fall','A nonzero net change over that same period','An impossible negative mass inventory','Net balances alone cannot give a time course.','Consider intermediate times.'),
       ask(i+3,'How could a second observer check the account?','Use the same time window and record both directions with units.','Count only arrows entering the cell.','Combine joules and material counts into one number.','The boundary and observation times must match.','Keep the original transfers visible.'),
       ask(i+4,'Which accounts survive?',decision(s.matter,s.stored),s.matter?'Account A is supported.':'Account A is contradicted.',s.stored?'Account B is supported.':'Account B is contradicted.',`The net changes are ${signed(s.matter)} material units and ${signed(s.stored)} J. Either store can remain constant while transfers continue.`,'Test zero separately for each quantity.'));
   }
 });


 // Two toy transport accounts for an uncharged marker. The shape is held fixed.
 const budgets=(r,outside,inside,credit)=>{
   const net=r*r*(outside-inside);
   return {r,outside,inside,credit,net,extra:2*credit,driven:net+2*credit};
 };
 const direction=n=>n>0?'inward':n<0?'outward':'balanced';
 record('U04-P01','Cell Biology',{
   title:'An unfamiliar boundary',clip:'cell',
   goal:'Use size, direction and energy records to decide which of two transport models fits a virtual cell.',
   lines:['A boundary surrounds a virtual cell.','Scale changes the available surface.','This marker moves both ways.','Which model fits the evidence?'],
   prediction:ask(1,'The concentrations match on both sides. What would passive diffusion of this neutral marker predict?','Zero net movement','Nothing moves either way','A net influx that doubles with time','At equal concentrations the two expected one-way rates match.','Net movement is a difference.'),
   reason:ask(2,'Double the radius of a sphere. How does its surface area per unit volume change?','It halves','It doubles','It stays fixed','Surface area grows fourfold. Volume grows eightfold.','Compare the second and third powers.'),
   controls:[ctrl('size','Relative radius',['1','2','3','4'],'range'),ctrl('gap','Marker levels · outside / inside',['5 / 3','3 / 3','2 / 3']),ctrl('units','Energy credits',['0','1','2','3','4','5'],'range')],
   trials:[trial('Inspect radius 1 at levels 5 / 3 with no credits.',{size:0,gap:0,units:0}),
     trial('Double the radius, holding levels and credits fixed.',{size:1,gap:0,units:0}),
     trial('Set levels to 2 / 3 at that radius.',{size:1,gap:2,units:0}),
     trial('Supply two credits in the model.',{size:1,gap:2,units:2}),
     trial('Raise the budget to three credits.',{size:1,gap:2,units:3})],
   experiment({size,gap,units}){
     const m=budgets(1+size,[5,3,2][gap],3,units);
     return {model:m,rows:[['Surface factor',m.r*m.r+'×'],['Volume factor',m.r**3+'×'],['Relative area per volume',fmt(1/m.r)+'×'],['Passive net',m.net+' · '+direction(m.net)],['Energy term','+'+m.extra+' inward'],['Driven net',m.driven+' · '+direction(m.driven)]],
       note:'Positive means inward. For each tick take radius squared times the difference between outside and inside levels. The driven account adds two inward units per energy credit. These fictional rates concern a neutral marker at fixed levels.',
       task:'Find where the two mechanisms cancel. Can a net inward transfer occur with a lower level outside?',ready:true};
   },
   story:(j,t)=>({size:j===1?Math.round(3*t):1,gap:[1,0,2,2][j],units:j===3?Math.round(4*t):0}),
   art({r,outside,inside,net,driven},step,t,run){
     const rad=31*r,cx=520;
     const rate=(y,x,c)=>line(cx-155,y-6,cx+155,y-6,ice)+
       line(cx,y-19,cx,y+7,white,3)+line(cx,y-6,cx+3.51*x,y-6,c,9)+dot(cx+3.51*x,y-6,y===213?8:7,c)+text(746,y,x,c,23);
     return dot(183,224,rad,'#187881')+dot(183,224,rad-8,'#112940')+
       text(183,229,'r = '+r,teal,22)+text(183,390,'Outside '+outside+'   /   inside '+inside,white,22)+
       text(cx+14,118,'Net units per tick',white,24)+
       '<g transform="translate(285 0)">'+text(100,177,'Passive',ice,21)+text(100,273,'Driven',ice,21)+'</g>'+
       rate(213,net,teal)+rate(309,driven,amber)+text(526,393,'← out      0      in →',white,22);
   },
   guide:[num('At radius 2 with outside 2 and inside 3, how many credits give a net of zero in the driven model?',2,'credits','The passive term is −4. Each credit adds two.','Solve −4 + 2 × credits = 0.'),
     ask(0,'At these same levels a positive net is recorded. What does this challenge?','The passive-only prediction','The existence of the marker','The formula for the area of a sphere','The passive net is negative. A positive observation needs another explanation.','Check the sign before the size.')],
   brief(i,defend){
     const r=1+(i*3)%7,inside=3+i%11,outside=inside+[2,-1,0,-2][(i+Number(defend))%4],budget=2+i%5;
     const {net,driven}=budgets(r,outside,inside,budget),kind=(Math.floor(i/2)+Number(defend))%4;
     const obs=[net,driven,net+budget,net-budget-1][kind],err=kind===2?budget:1;
     const a=Math.abs(obs-net)<=err,b=Math.abs(obs-driven)<=err;
     return report(`A round virtual cell has radius ${r} relative to a unit sphere. A neutral marker has levels ${outside} outside and ${inside} inside. Passive net per tick is radius squared × (outside − inside). Driven net adds 2 units per energy credit. With ${budget} credits, the observed net is ${obs} ± ${err} unit${err===1?'':'s'}, an inclusive bound. Positive means inward. ${defend?'Challenge the passive account.':'Review both proposals.'}`,
       ask(i,'Which geometric factor enters this passive rule?',r*r+' times the reference surface','The entire volume instead of the surface','The difference between the radii','At fixed shape the area scales as radius squared.','Use the exponent in the brief.'),
       ask(i+1,'Which direction does the passive term alone predict?',direction(net),...['inward','outward','balanced'].filter(x=>x!==direction(net)),'The sign follows the outside level minus the inside level.','Compare the two levels.'),
       num(defend?'Find the observed center minus the passive prediction.':'Calculate the driven net including its sign.',defend?obs-net:driven,'units',`Passive gives ${net}. The energy term adds ${2*budget}. The recorded center is ${obs}.`,'Keep the signs when combining terms.'),
       ask(i+2,'How should an endpoint of the recorded interval be treated?','Compatible under this rule','Exactly twice as likely as its center','Excluded even when the bound is inclusive','No likelihood model is supplied. Both endpoint values are allowed.','Look for the type of bound.'),
       ask(i+3,'Which comparison tests the extra term on an independent virtual record?','Hold the radius and levels fixed across two different budgets','Repeat the same calculation with a larger font','Leave out the initial levels','The driven prediction changes with credits and the passive prediction stays fixed.','Vary just the term separating the rules.'),
       ask(i+4,'What can this record support?',a&&b?'Both models fit.':a?'Only passive fits.':b?'Only driven fits.':'Neither model fits.',a?'Passive lies outside the bounds.':'Passive lies inside the bounds.',b?'Driven lies outside the bounds.':'Driven lies inside the bounds.',`The permitted interval is [${obs-err}, ${obs+err}]. Compare ${net} and ${driven}. A fit here need not generalize.`,'Compare both predictions with the same two limits.'));
   }
 });


 const shellTypes=['nn','Sn','SS'];
 function whorl(a,b,rule){
   const left=shellTypes[a],right=shellTypes[b];
   const children=seq(4,k=>{
     const x=left[k>>1],y=right[k%2],s=Number(x==='S')+Number(y==='S');
     return {x,y,s,band:s>=rule+1};
   });
   return {left,right,children,marked:children.filter(c=>c.band).length,rule};
 }
 record('U04-P02','Genetics',{
   title:'The striped archive',clip:'shells',
   goal:'Compare two rules for an inherited shell band and identify which family records would change the verdict.',
   lines:['Shell bands catch the light.','Each parent contributes one symbol.','Two rules read the same pairs.','Which record separates their predictions?'],
   prediction:ask(1,'Which symbol pair separates “at least one S” from “two S” for a band?','Sn','SS','nn','One S is enough only under the first rule.','Find a pair that passes just one threshold.'),
   reason:ask(2,'Both parents have Sn. Why show two separate paths to one S?','Either parent can supply the S.','Every symbol is equally common in nature.','Only the first parent contributes.','Sn and nS have the same count but are separate possibilities.','Keep track of the source of each symbol.'),
   controls:[ctrl('a','First parent',shellTypes),ctrl('b','Second parent',shellTypes),ctrl('rule','Band appears with',['At least one S','Two S'])],
   trials:[trial('View nn with nn under the one-S threshold.',{a:0,b:0,rule:0}),trial('Set both parents to Sn.',{a:1,b:1,rule:0}),
     trial('Require two S. Leave both parents at Sn.',{a:1,b:1,rule:1}),trial('Keep that rule. Set the second parent to SS.',{a:1,b:2,rule:1})],
   experiment({a,b,rule}){
     const m=whorl(a,b,rule);
     return {model:m,rows:[['Banded paths',m.marked+' of 4'],['Band probability',25*m.marked+'%'],['Plain probability',(4-m.marked)*25+'%'],
       ['One S',m.children.filter(c=>c.s===1).length+' of 4']],
       note:'A fictional inherited trait. Read the top row as parents. Select one symbol from each with equal chances, independently. Every path counts, even when two boxes show identical pairs. The four boxes are possibilities, never a promised family size.',
       task:'Keep the parents fixed while changing the rule. Find a family in which every possible pair separates the two rules.',ready:true};
   },
   story:(j,t)=>({a:j===0?0:1,b:j===3?2:1,rule:j<2?0:+(t>.47)}),
   art({left,right,children,rule},step,t,run){
     return text(400,100,'Parents   '+left+'   ×   '+right,ice,27)+line(400,117,400,138)+line(115,138,685,138)+grid(4,k=>{
       const {x,y,band}=children[k],u=115+k*190;
       return line(u,138,u,175)+box(u-81,170,162,181,'#0b2539',band?amber:ice,20)+
         dot(u,234,43,'#ebc585')+'<path d="M'+(u+13)+' 248 a23 20 0 1 1 6 -25 a14 11 0 1 1 -19 11" fill="none" stroke="#a86544" stroke-width="5"/>'+
         (band?line(u-36,239,u+36,231,'#66331a',10):'')+text(u,315,x+y+' · '+(band?'band':'plain'),band?amber:teal,23);
     })+text(400,403,rule?'Band requires two S':'Band needs at least one S',white,24);
   },
   guide:[num('Two Sn parents under the two-S rule. What percent of paths give bands?',25,'%','Only the SS path qualifies.','List the four paths once each.'),
     ask(1,'A verified nS record is plain. Which deterministic rule survives?','Two S required','At least one S','Both','Only the stricter rule leaves a one-S shell plain.','Compare the one-S predictions.')],
   brief(i,defend){
     const pick=(i+Number(defend))%4;
     const {left,right,children}=whorl(i%3,Math.floor(i/3)%3,0);
     const one=children.filter(c=>c.s===1).length,two=children.filter(c=>c.s===2).length;
     const count=2+i%17,base=2+i%13;
     const observed=[count,0,0,1][pick],oneTotal=pick===2?0:count;
     const loose=oneTotal===observed,strict=observed===0;
     const isolated=(Math.floor(i/4)+Number(defend))%6;
     const example=['a plain SS','a banded nn','a plain Sn','a banded nS','a plain nn','a banded SS'][isolated];
     const conflict=['Both rules fail.','Only A fails.','Only B fails.','Neither rule fails.'];
     const verdict=[0,0,1,2,3,3][isolated];
     return report(`Fictional family archive. Rule A gives bands for at least one S. Rule B requires two S. In a verified collection ${base} nn are plain and ${base+3} SS have bands. One-S group size is ${oneTotal}, with ${observed} banded. Assume exact records and a deterministic trait. A separate family has parents ${left} and ${right}. Each contributes a random symbol independently. ${defend?'Review the change when moving from B to A.':'Make a forecast under A.'}`,
       ask(i,'Which group can distinguish the rules?','One-S shells','SS only','nn only','Only the mixed pair has different predictions.','Compare both thresholds on each pair.'),
       ask(i+1,'Why keep both copies in the path table even if identical?','The entries count equally likely paths.','Identical copies cancel.','Each row gives an exact family size.','Four equally likely paths can produce fewer than four different pairs.','Count sources as well as symbols.'),
       num(defend?'How many additional percentage points does A predict for bands compared with B?':'What percentage of paths in the separate family give bands under A?',25*(defend?one:one+two),defend?'points':'%',`Among four paths, ${two} contain two S and ${one} contain one S. Only the latter change from plain to banded.`,'Write the two-by-two table before counting.'),
       ask(i+2,'Test just one new record in isolation. Which rules fail for '+example+' shell?',conflict[verdict],conflict[(verdict+1)%4],conflict[(verdict+3)%4],'SS must show a band and nn must be plain in both rules. For one S, only A predicts a band.','Check the new record on its own before reviewing the collection.'),
       ask(i+3,'Which archive entry lets another team audit this comparison?','The complete table of pairs and patterns, including plain shells','Only banded branches','Only the most frequent symbol','Removing plain shells conceals conflicting evidence.','Keep every possible mismatch.'),
       ask(i+4,'Which rules survive the verified collection?',loose&&strict?'Both rules.':loose?'A alone.':strict?'B alone.':'Neither rule.',loose?'Rule A is contradicted.':'Rule A fits all records.',strict?'Rule B is contradicted.':'Rule B fits all records.',`A needs all ${oneTotal} one-S shells to show bands. B needs none. The observed count is ${observed}. With no mixed pairs this test cannot choose.`,'Use the verified collection rather than the separate forecast.'));
   }
 });

 const sister=['AB','AC','BC'];
 const branchCost=(tree,ab,ac)=>tree===0?ab+2*ac:2*ab+ac;
 record('U04-P03','Evolution',{
   title:'When did they split?',clip:'islands',
   goal:'Reconstruct a fictional island radiation using a character matrix and fossil bounds. Challenge a simple tree with a date it cannot explain.',
   lines:['Water divides these islands.','Several lineages share a trait.','Fossils can constrain a split.','Does the simpler tree survive?'],
   prediction:ask(1,'Two island lineages have the same crest. Does that settle who their closest relatives are?','No, the feature could have arisen twice.','Yes, any shared trait settles the tree.','No, island species can never be related.','Independent origins can mislead a comparison. The broader pattern matters.','Think about an alternative history of the feature.'),
   reason:ask(0,'A fossil securely placed after a split dates to five million years ago. What follows?','The split is at least that old.','The split happened exactly then.','The split happened more recently.','The branch had to exist by the time of its fossil.','Put the parent split before its descendant.'),
   controls:[ctrl('pair','Closest relatives',['A and B','A and C']),ctrl('time','Proposed close split · Ma',['3','5','7','9'],'range'),ctrl('traits','Independent traits · AB only / AC only',['3 / 1','2 / 2','1 / 3'])],
   trials:[trial('Start with AB, 3 Ma and the 3 / 1 archive.',{pair:0,time:0,traits:0}),
     trial('Keep AB. Set its split to 5 Ma.',{pair:0,time:1,traits:0}),
     trial('Switch to AC at 5 Ma.',{pair:1,time:1,traits:0}),
     trial('Keep AC. Load the 1 / 3 archive.',{pair:1,time:1,traits:2})],
   experiment({pair,time,traits}){
     const age=3+time*2,ab=3-traits,ac=1+traits,cost=branchCost(pair,ab,ac);
     return {model:{pair,age,ab,ac,cost},rows:[['Sisters',sister[pair]],['Gains',String(cost)],['Terminal A fossil','5 Ma'],['Split age',age+' Ma'],['Fossil test',age>=5?'Permitted':'Too recent']],
       note:'Ma means million years ago. The drawing shows relationships, with no time scale. The first split predates 9 Ma. A fossil assigned to the terminal branch of A provides a lower bound of 5 Ma. Assume exact dates. Traits start absent. With gains but no losses, a trait shared only by sisters costs one gain. A trait shared across branches costs two.',
       task:'Change the proposed date, then the pairing. Separate the age test from the count of gains.',ready:true};
   },
   story:(j,t)=>({pair:+(j===3&&t>.5),time:j<2?0:Math.round(t*3),traits:j===3?1:0}),
   art({pair,age,ab,ac,cost},step,t){
     const tips=pair?['A','C','B']:['A','B','C'];
     return text(188,91,'Candidate tree',white,22)+line(59,230,122,230)+line(122,163,122,332)+line(122,332,290,332)+line(122,163,211,163)+line(211,119,211,207)+
       line(211,119,290,119)+line(211,207,290,207)+dot(211,163,7,amber)+
       grid(3,j=>text(324,[126,214,339][j],tips[j],white,25))+
       text(587,91,'Trait record',white,23)+grid(4,k=>text(513+58*k,132,k+1,ice,21))+
       grid(3,j=>text(443,182+j*60,'ABC'[j],white,24)+grid(4,k=>{
         const yes=j===0||(k<ab?j===1:j===2);
         return box(490+58*k,151+j*60,46,44,yes?'#186e69':'#15263b',yes?teal:ice)+text(513+58*k,181+j*60,yes?'+':'−',white,24);
       }))+text(580,352,'+ present   − absent',ice,22)+
       text(400,412,age+' Ma split    /    fossil '+(age<5?'conflict':'fits')+'    /    '+cost+' gains',age<5?amber:teal,23);
   },
   guide:[num('AB are sisters. Three traits are AB only and one is AC only. How many gains?',5,'gains','Each AB trait costs one. The AC trait costs two.','Check the pair supporting each trait.'),
     ask(0,'If the AB split is set at 3 Ma and the A fossil dates to 5 Ma, what fails?','That particular dated tree','Every tree with AB sisters','All of the trait evidence','The pairing might still work with an older split.','Separate topology from time.')],
   brief(i,defend){
     const fossil=3+i%13,ab=2+(3*i)%7,ac=1+i%9,k=(i+2*Number(defend))%5;
     const ageAB=fossil+[-1,0,1,-2,2][k],ageAC=fossil+[1,-1,2,-1,0][k];
     const x=branchCost(0,ab,ac),y=branchCost(1,ab,ac),okX=ageAB>=fossil,okY=ageAC>=fossil;
     const result=!okX&&!okY?3:okX&&okY&&x===y?2:!okY||okX&&x<y?0:1;
     const verdict=['Choose dated AB.','Choose dated AC.','Both date tests pass and the scores tie.','Neither date works.'];
     return report(`An island archive lists ${ab} independent traits unique to the pair AB and ${ac} unique to AC. Each starts absent. Count gains only, with no losses. One gain suffices for a sister pair and two are needed otherwise. A terminal A fossil dates to ${fossil} Ma. Both initial splits predate every record. The AB tree places its sister split at ${ageAB} Ma. The AC tree sets its sister split at ${ageAC} Ma. Dates are exact and equality passes. Exclude conflicts before minimizing gains. ${defend?'Audit the rival AC tree.':'Evaluate the AB proposal.'}`,
       ask(i,'What does the fossil constrain?','The minimum age of the split leading to A','The maximum age of the root','The number of traits','A must already have its own branch at the fossil date.','Place the branch before its fossil.'),
       ask(i+1,'When does a shared trait cost one gain here?','Its two carriers are sisters.','Its two carriers are on opposite sides of the first split.','The fossil is younger than the tree.','Without losses only a branch ancestral to just those carriers can account for one gain.','Who inherits the feature?'),
       num(defend?'Count gains for AC sisters.':'Count gains for AB sisters.',defend?y:x,'gains',`The scores are ${x} on AB and ${y} on AC. The sister pair contributes once per trait and the other pair twice.`,'Count even the traits that conflict with the chosen tree.'),
       ask(i+2,'If the fossil assignment is doubtful, what is a useful sensitivity check?','Reassess both proposals without this hard bound.','Treat the doubtful fossil as proof of the exact split.','Ignore every conflicting trait.','An uncertain assignment can change which dates are allowed.','Change just the questionable condition.'),
       ask(i+3,'Which record permits independent scoring?','Character matrix, outgroup state, dated trees and scoring rule','Only the chosen island name','One drawing of the winning tip','Both the states and the way they were counted must be reproducible.','A reviewer needs both candidates.'),
       ask(i+4,'Which result follows under these rules?',verdict[result],verdict[(result+1+i%2)%4],verdict[(result+3)%4],`AB scores ${x} and its date ${okX?'passes':'fails'}. AC scores ${y} and its date ${okY?'passes':'fails'}. This is a comparison of two dated hypotheses.`,'A recent split can fail even with a low gain count.'));
   }
 });

 const sourceCards=['Sinking particles','Combined estimate','Permanent storage','Illustration'];
 const creditCards=['Model estimate','No direct support','Illustration only'];
 record('U04-P04','Microbiology',{
   title:'Below the sunlit sea',clip:'marine',
   goal:'Curate a carbon-cycle exhibit. Grade the claims and explain how microscopic producers and decomposers affect what reaches depth.',
   lines:['Tiny flakes sink through seawater.','Sunlit waters support microscopic producers.','Some material returns to the cycle.','What actually reaches deeper water?'],
   prediction:ask(2,'A flake leaves the sunlit layer. What does that establish?','Material crossed a depth boundary.','Carbon has left the cycle forever.','One particular species produced the entire flake.','Crossing one depth gives no duration of storage or unique origin.','Separate the crossing from its fate.'),
   reason:ask(0,'How can microbes act on both sides of the organic carbon budget?','Photosynthetic producers fix carbon and decomposers return some through respiration.','Every microbe always performs the same role.','All microbes get energy directly from sunlight.','Different groups and processes contribute to production and recycling.','Think about both production and decomposition.'),
   controls:[ctrl('source','Exhibit caption',sourceCards),ctrl('grade','Proposed evidence grade',creditCards),ctrl('returning','Recycled share · toy ledger',['20%','40%','60%','80%'],'range')],
   trials:[trial('Match the particle estimate to the model grade at 20% recycled.',{source:0,grade:0,returning:0}),
     trial('Review the combined estimate under that grade.',{source:1,grade:0,returning:0}),
     trial('Test permanent storage against the same evidence.',{source:2,grade:0,returning:0}),
     trial('Change its grade to No direct support.',{source:2,grade:1,returning:0}),
     trial('Label the film Illustration only. Set the toy return to 60%.',{source:3,grade:2,returning:2})],
   experiment({source,grade,returning}){
     const recycled=(returning+1)*20,match=grade===[0,0,1,2][source];
     return {model:{source,grade,recycled,match},rows:[['Exhibit card',['≈6 Pg C/year sinking','≈8 Pg C/year combined','All export is permanent','Flakes in a film'][source]],
       ['Source check',match?'Grade fits':'Recheck grade'],['Toy input','100 units'],['Recycled',recycled+' units'],['Continues downward',(100-recycled)+' units']],
       note:'Siegel and colleagues (2014) combined satellite observations and a food-web model. Their global estimate for sinking particles was about 6 petagrams of carbon per year. Including a dissolved flux estimate brought the total to about 8. Neither tells how much stays permanently. The separate animated ledger allows only recycling and continued sinking.',
       task:'Check the source, then compare the fictional budget. Changing the slider cannot revise a published estimate.',ready:true};
   },
   story:(j,t)=>({source:j,grade:[0,0,1,2][j],returning:Math.round(3*t)}),
   art({source,recycled,match},step,t,run){
     return text(400,94,['Sinking · ~6 Pg C/yr','Combined · ~8 Pg C/yr','Stored forever?','Film of drifting flakes'][source],white,26)+
       text(400,136,match?'Evidence label fits':'Check the source',match?teal:amber,22)+
       text(400,197,'Fictional budget · 100 units',ice,23)+
       grid(10,k=>{const r=k<recycled/10,x=116+k*63,y=265+(r?-1:1)*(run?23:t*35);
         return line(x,265,x,y,r?amber:teal,3)+dot(x,y,17,r?amber:teal);
       })+text(215,355,recycled+' recycled ↑',amber,23)+text(568,355,(100-recycled)+' sinking ↓',teal,23)+text(400,409,'Each dot represents 10 units',white,21);
   },
   guide:[ask(1,'Which claim is supported by the global estimates?','The combined estimate includes more than sinking particles.','The film measured every particle.','The global rate applies exactly at each reef.','The combined account adds a dissolved component.','Read the scope of each estimate.'),
     num('In the toy ledger, 60 of 100 units are recycled. How many continue downward?',40,'units','Only two paths are allowed.','Remove the return from the input.')],
   brief(i,defend){
     const incoming=60+i%37,returned=5+(i*3)%23,progress=incoming-returned;
     const gap=(13*i+2*Math.floor(i/3)+7*Number(defend))%33-16;
     const estimate=progress+gap,tolerance=1+(5*i+Math.floor(i/4))%12;
     const result=Math.abs(estimate-progress)<=tolerance?0:estimate<progress?1:2;
     const card=(Math.floor(i/5)+Number(defend))%3;
     const claims=['The world exports roughly 6 Pg C per year in sinking particles.','Every local particle stays below the surface forever.','The opening shot shows a possible appearance of marine snow.'];
     const grades=['Observation-informed model estimate','Unsupported by this evidence','Illustration only'];
     const verdict=['The interval includes the toy prediction.','The interval lies below the toy prediction.','The interval lies above the toy prediction.'];
     return report(`Exhibit evidence. Siegel et al. (2014) modeled global sinking particle export at about 6 Pg C/year, or about 8 including a dissolved estimate. The background is an illustration. Separate fictional record per day in local units. Microscopic producers supply ${incoming}. Respiration returns ${returned}. Only the remainder sinks. An independent estimate is ${estimate} ± ${tolerance} unit${tolerance===1?'':'s'}, a hard bound. ${defend?'Audit the gap and its meaning.':'Grade the proposed captions.'}`,
       ask(i,'Grade this caption. “'+claims[card]+'”',grades[card],grades[(card+1)%3],grades[(card+2)%3],'The global estimate combines satellite observations with a model. The film illustrates an appearance. Neither establishes permanent storage.','Which source, if any, supports that exact statement?'),
       ask(i+1,'How should the two global numbers appear?','Show the sinking component within the combined estimate.','Add them as independent totals.','Subtract the local daily units from them.','Adding a component to the total would double count it. The local example also has different units.','Draw a box around everything included in the total.'),
       num(defend?'Find the independent center minus the toy sinking prediction.':'How many local units sink each day?',defend?estimate-progress:progress,'units',`The ledger leaves ${progress} units. The independent center is ${estimate}.`,'Remove only what the ledger returns. Keep the sign on a difference.'),
       ask(i+2,'What limits the permanent storage claim?','Material can be recycled after crossing the boundary.','Sinking always destroys carbon.','Every sinking particle has a known lifetime.','Respiration can return organic carbon to dissolved inorganic forms at depth.','Export does not specify duration.'),
       ask(i+3,'How can others audit the exhibit?','Keep the source year, boundary, units, ledger and assumptions visible.','Combine all values into a single daily rate.','Remove the model label.','Separating the global source and the invented example prevents spurious comparisons.','Label each scale and time unit.'),
       ask(i+4,'How does the local evidence compare?',verdict[result],verdict[(result+1)%3],verdict[(result+2)%3],`Compare ${progress} with [${estimate-tolerance}, ${estimate+tolerance}]. This concerns the toy ledger alone.`,'Include both interval endpoints.'));
   }
 });

 const bandPlanes=['Transverse','Frontal','Sagittal'];
 const axes=['height','front position','left position'];
 function sections(p,index){
   const x=[2,1,4],center=x[[2,1,0][p]],z=index;
   return {center,z,r:2,hits:Math.abs(z-center)<=2,width:Math.sqrt(Math.max(0,4-(z-center)**2))};
 }
 record('U04-P05','Anatomy',{
   title:'A section through the atlas',clip:'planes',
   goal:'Annotate a fictional atlas with a section, a tissue role and a feedback arrow. Decide what one view leaves unknown.',
   lines:['An atlas opens in layers.','One slice shows a profile.','Location alone cannot establish function.','Which arrow restores balance?'],
   prediction:ask(0,'A plane moves upward through a spherical landmark. Where is the widest circular profile?','Through the center','Just touching the upper edge','Entirely above the landmark','A central cut contains a full diameter.','Think of a sliced orange.'),
   reason:ask(1,'What makes a feedback arrow negative?','It opposes a departure from the reference.','It always points down on a page.','It has a negative effect on health.','A correction can raise a value that is too low or lower a value that is too high.','Track the change relative to the reference.'),
   controls:[ctrl('plane','Atlas plane',bandPlanes),ctrl('offset','Plane coordinate · map units',seq(8,i=>i),'range'),
     ctrl('effect','Model response to excess warmth',['More heat loss','Same heat loss','Less heat loss'])],
   trials:[trial('View the transverse plane at 0 with more heat loss.',{plane:0,offset:0,effect:0}),
     trial('Move it up to 4.',{plane:0,offset:4,effect:0}),
     trial('Move to 6 to touch the edge.',{plane:0,offset:6,effect:0}),
     trial('Use a sagittal plane at 2.',{plane:2,offset:2,effect:0}),
     trial('Keep that slice and decrease heat loss.',{plane:2,offset:2,effect:2})],
   experiment({plane,offset,effect}){
     const m=sections(plane,offset);
     return {model:{...m,plane,effect},rows:[['Fixed coordinate',axes[plane]],['Profile',m.width>0?'Circular':m.hits?'Point contact':'Absent'],
       ['Profile diameter',fmt(2*m.width)+' units'],['Feedback arrow',['Opposes warmth','No change','Amplifies warmth'][effect]]],
       note:'The model organ is a sphere of radius 2, centered at height 4, front position 1 and left position 2. A transverse plane fixes height. A frontal plane fixes front position. A sagittal plane fixes left position. The separate feedback diagram holds heat input fixed. A warm departure calls for more heat loss.',
       task:'Find an off-center profile and a missing profile. Test each response arrow. A drawing of the landmark cannot tell you how much heat the body loses.',ready:true};
   },
   story:(j,t)=>({plane:j===2?2:0,offset:j===0?0:Math.round(7*t),effect:j===3?2-Math.round(2*t):0}),
   art({center,z,width,hits,plane,effect},step,t){
     const y=x=>310-25*x;
     return text(201,97,bandPlanes[plane]+' plane',ice,24)+text(598,97,'Section',ice,24)+
       dot(201,y(center),50,'#237681')+dot(201,y(center),5,white)+line(86,y(z),316,y(z),amber,5)+
       text(52,y(z)+7,z,amber,22)+line(400,122,400,322,ice)+
       (hits?dot(600,217,Math.max(5,46*width),teal):text(600,222,'Outside',white,24))+
       text(400,359,'Warmer than reference',white,22)+text(400,410,['Heat loss rises   →   opposes','Heat loss fixed   →   no correction','Heat loss falls   →   reinforces'][effect],effect?amber:teal,23);
   },
   guide:[ask(2,'Which plane at 4 passes through the model center?','Transverse','Frontal','Sagittal','Only the height of the center equals 4.','Match the fixed coordinate.'),
     ask(1,'A thin lining separates two compartments. What can a picture alone establish?','It shows a boundary at that location.','It measures the exchange rate.','It shows the direction of feedback.','A section can support a spatial claim. Rates require separate evidence.','Separate shape from function.')],
   brief(i,defend){
     const p=(i+Number(defend))%3,r=2+i%5,c=9+i%13,delta=[0,-r,1,r+1,-1,-r-1][(i+Number(defend))%6];
     const z=c+delta,area=delta===0?0:Math.abs(delta)<r?1:Math.abs(delta)===r?2:3;
     const tags=['Full central circle','Smaller circle','Point contact','No contact'];
     const warm=(Math.floor(i/2)+Number(defend))%2===0;
     const roles=[['thin epithelial sheet','Forms a lining','Shortens to move a bone','Conducts impulses along an axon'],['skeletal muscle fiber','Shortens to generate force','Forms a surface lining','Conducts impulses along an axon'],['neuron','Carries signals','Forms a surface lining','Shortens to move a bone']][(Math.floor(i/3)+Number(defend))%3];
     return report(`Fictional atlas. Fix the ${axes[p]} coordinate at ${z}. The spherical organ marker is centered at ${c} on that axis and has radius ${r}. A separate tissue label reads “${roles[0]}”. The heat record starts ${warm?'above':'below'} its reference. Heat input is fixed and all other losses are unchanged. ${defend?'Check the proposed correction.':'Annotate the section.'}`,
       ask(i,'Which plane fixes that coordinate?',bandPlanes[p],bandPlanes[(p+1)%3],bandPlanes[(p+2)%3],'Height, front position and left position define transverse, frontal and sagittal sections respectively.','Which dimension is held constant?'),
       ask(i+1,'Which function matches the named tissue?',roles[1],roles[2],roles[3],'An epithelial sheet lines a surface. Muscle generates force. Neurons transmit signals.','Use the tissue label independently of its location.'),
       ask(i+2,'Which profile should be annotated?',tags[area],tags[(area+1)%4],tags[(area+3)%4],`The distance from the center is ${Math.abs(delta)} unit${Math.abs(delta)===1?'':'s'}. Radius is ${r}. Touching the boundary at one point gives no circular area.`,'Compare the absolute coordinate difference with the radius.'),
       ask(i+3,'What should remain uncertain from one static slice?','The actual rate of heat loss','Which coordinate was fixed','The supplied tissue name','One section does not measure a flow over time.','Distinguish the supplied labels from unmeasured rates.'),
       ask(i+4,'Which caption allows reconstruction?','Reference orientation, plane coordinate, center and radius','An unlabeled circle','Only the name of the tissue','These quantities locate the cut relative to the sphere.','Keep the geometric inputs together.'),
       ask(i+5,'Which response would oppose this departure?',warm?'Increase heat loss.':'Decrease heat loss.',warm?'Decrease heat loss.':'Increase heat loss.','Discard the reference.',`At fixed input, ${warm?'increasing':'decreasing'} loss makes stored heat change in the correcting direction relative to the prior balance.`,'Ask whether the body starts above or below its reference.'));
   }
 });

 const corridorRates=[[8,14,7,8],[11,14,12,17],[8,17,8,9],[8,10,9,10]];
 const deltaCross=r=>r[1]-r[0]-r[3]+r[2];
 record('U04-P06','Ecology',{
   title:'A crossing for all seasons',clip:'corridor',
   goal:'Assess a fictional habitat bridge. Compare sightings at two sites across seasons and decide when more monitoring is warranted.',
   lines:['A meadow crosses the road.','Cameras count passages through the gap.','Seasonal changes affect both sites.','Would this pattern justify expansion?'],
   prediction:ask(0,'The bridge camera records twice as many passages this summer. What else could explain the increase?','A seasonal rise across the entire valley','The number of animals must have doubled.','The bridge must have created new species.','A nearby comparison can help reveal shared seasonal patterns.','Consider the same months at a site away from the crossing.'),
   reason:ask(2,'Why express the observations per camera-night?','Camera coverage can differ.','Each detection is always a new animal.','All cameras detect every crossing.','A rate adjusts for exposure. Detection conditions still matter.','Compare the effort behind each count.'),
   controls:[ctrl('season','Comparison window',['Spring','Summer','Autumn','Winter']),ctrl('effort','Second bridge period · nights',['10','20','30'],'range'),
      ctrl('margin','Hard bound on net change',['±1','±2','±4'])],
   trials:[trial('Read spring with 10 nights and ±1.',{season:0,effort:0,margin:0}),
      trial('Compare summer at the same settings.',{season:1,effort:0,margin:0}),
      trial('Double the second bridge period to 20 nights.',{season:1,effort:1,margin:0}),
      trial('Compare autumn under that effort.',{season:2,effort:1,margin:0}),
      trial('Keep autumn. Widen the bound to ±4.',{season:2,effort:1,margin:2})],
   experiment({season,effort,margin}){
     const rates=corridorRates[season],err=[1,2,4][margin],change=deltaCross(rates),lower=change-err;
     return {model:{rates,err,change},rows:[['Bridge events after',rates[1]*(effort+1)+' in '+(effort+1)*10+' nights'],['Bridge change',String(rates[1]-rates[0])],
       ['Comparison change',String(rates[3]-rates[2])],['Net change',change+' ± '+err],['Lower endpoint',String(lower)],['Review rule',lower>4?'Qualifies':'Keep observing']],
       note:'The chart shows passage events per ten camera-nights for the same season before and after construction. In this replay extra nights add events in exact proportion. Subtract the comparison change from the bridge change. A lower endpoint strictly above four qualifies the season. A passage can be a repeat.',
       task:'Find the qualifying season under the narrowest bound. Does the decision survive a wider bound? Discuss detection before proposing expansion.',ready:true};
   },
   story:(j,t)=>({season:j,effort:Math.round(2*t),margin:j===3?2:0}),
   art({rates,err,change},step,t,run){
     return text(400,96,'Passages per ten camera-nights',white,24)+
       grid(4,k=>{const x=160+k*146,h=rates[k]*9.2*(run?1:t);
         return box(x-39,322-h,78,h,k%2?teal:ice)+text(x,308-h,rates[k],white,22)+text(x,350,k%2?'After':'Before',k%2?teal:ice,18);
       })+line(74,323,691,323,white)+text(233,383,'Bridge',white,22)+text(523,383,'Comparison',white,22)+
       text(400,427,'Net change   '+change+' ± '+err,change-err>4?teal:amber,22);
   },
   guide:[num('Bridge rates rise from 8 to 14 while comparison rates rise from 7 to 8. What is the net change?',5,'per ten nights','Subtract the shared rise of one from the bridge rise of six.','Find both after-minus-before changes first.'),
     ask(1,'Does a net estimate of 5 ± 1 qualify under the strict rule?','No, its lower endpoint equals four.','Yes, the center is above four.','Yes, the upper endpoint exceeds four.','The criterion uses the lower endpoint and a strict inequality.','Check equality carefully.')],
   brief(i,defend){
     const base=11+i%17,reference=10+(i*3)%19,season=i%7-3,err=1+i%4,limit=2+i%5,nights=10*(2+i%3);
     const delta=limit+err+[-2,0,3,1,-1][(i+Number(defend))%5],after=base+season+delta;
     const next=reference+season,events=nights/10*after,second=limit+[-1,0,2,4,3][(Math.floor(i/2)+Number(defend))%5];
     const passed=Number(delta-err>limit)+Number(second>limit);
     const advice=['Neither season qualifies. Revisit the plan.','One season qualifies. Retain a limited pilot and check both again.','Both qualify. Consider staged expansion with continued checks.'];
     return report(`Wildlife link proposal. Rates are passages per ten camera-nights. In spring the bridge site went from ${base} per ten nights to ${events} events in ${nights} nights. A comparison site changed from ${reference} to ${next} per ten nights. Net change equals the bridge change minus the comparison change. Apply a hard ±${err} bound to this net. The autumn lower endpoint is already ${second}. Each season needs a lower endpoint strictly above ${limit}. Both seasons must qualify for expansion. ${defend?'Defend the spring lower endpoint.':'Evaluate the spring net.'}`,
       ask(i,'Which outcome does the archive measure?','Passage rate','Exact number of individuals','Survival probability','An animal can appear repeatedly. The unit counts events per effort.','Check what the camera records.'),
       ask(i+1,'What is the adjusted spring rate after construction?',after+' per ten nights',events+' per ten nights',(after+1)+' per ten nights',`Divide ${events} by ${nights} and multiply by ten.`,'Scale to ten nights before comparing sites.'),
       num(defend?'What is the spring lower endpoint?':'What is the spring net change?',defend?delta-err:delta,'per ten nights',`The bridge change is ${after-base}. The comparison change is ${season}. The net is ${delta}, with lower endpoint ${delta-err}.`,'Compute the difference between changes. Lower the net by the bound only for an endpoint.'),
       ask(i+2,'What could bias the comparison?','Improved visibility at only the bridge camera','The use of matching calendar windows','Keeping the original event counts','Detection can change with vegetation or camera placement. The result alone cannot establish a causal benefit.','Consider the chance a passage is recorded.'),
       ask(i+3,'Which audit would make the plan testable?','Repeat matched seasons with documented coverage, visibility and the same decision rule','Report only the best month','Count more nights but ignore their number','The same criterion and comparable coverage are needed to track changes.','Specify both the evidence and the rule in advance.'),
       ask(i+4,'Which proposal matches the two-season rule?',advice[passed],advice[(passed+1)%3],advice[(passed+2)%3],`Spring and autumn lower endpoints are ${delta-err} and ${second}. Compare each strictly with ${limit}.`,'Equality does not qualify.'));
   }
 });

 // The three plates are reference drawings of a fictional broadleaf plant.
 const organs=['Root','Stem','Leaf'];
 const traits=[
   ['fine hairs along the absorbing surface','central star of xylem','endodermal ring around the core'],
   ['leaf-bearing node on the parent axis','ring of separate bundles','broad central pith'],
   ['two faces of a thin blade','palisade layer beneath the upper face','spongy region with connected air spaces']
 ];
 function organFigure(k,x,y,s=1){
   const group=a=>`<g transform="translate(${x} ${y}) scale(${s})">${a}</g>`;
   const around=(n,r,f)=>grid(n,i=>{const a=i*2*Math.PI/n;return f(r*Math.cos(a),r*Math.sin(a),i)});
   if(k===2)return group(box(-170,-78,340,156,'#113d35',ice)+
     grid(13,i=>box(-166+i*25.6,-74,24,14,ice)+box(-166+i*25.6,-58,22,48,teal)+box(-166+i*25.6,58,24,15,ice))+
     grid(22,i=>dot(-149+29.8*(i%11)+(i>=11?7:0),6+32*Math.floor(i/11),12,i%3?teal:ice))+
     dot(0,21,29,'#1a4143')+dot(0,11,15,amber)+dot(0,34,9,ice));
   return group((k?'':around(18,103,(x,y)=>line(x,y,x*1.17,y*1.17,teal,4)))+dot(0,0,106,'#18604d')+dot(0,0,89,'#12323e')+
     (k?around(10,70,(x,y)=>dot(x,y,14,amber))+dot(0,0,42,'#669589'):
       dot(0,0,61,teal)+dot(0,0,54,'#132a3c')+line(0,-45,0,45,amber,19)+line(-45,0,45,0,amber,19)));
 }
 record('U05-P01','Plant Anatomy',{
   title:'The three unmarked plates',clip:'veins',
   goal:'Reconstruct a specimen atlas by linking each unfamiliar section to a whole-plant landmark, an internal pattern and a tissue boundary.',
   lines:['Sunlight reveals a branching network.','A slice changes the view.','Look at the center and edge.','Do three separate landmarks agree?'],
   prediction:ask(0,'A tiny section contains water-conducting tissue. Which organ is it?','The evidence is insufficient.','Definitely the stem','Definitely the root','A continuous water pathway includes roots, stems and leaf veins.','Follow water through the whole plant.'),
   reason:ask(0,'What would make an atlas match stronger?','Three distinct structures that agree','Three copies of one image','The darkest shade of green','Several different observations can test the same interpretation.','Look beyond repeated views of one trait.'),
   controls:[ctrl('plate','Unmarked plate',['A','B','C']),ctrl('compare','Compare with',organs),ctrl('window','Records visible',['Parent view','Add internal pattern','All three'],'range')],
   trials:[trial('Inspect A against the root plate with the parent view.',{plate:0,compare:0,window:0}),
     trial('Open all three records on A.',{plate:0,compare:0,window:2}),
     trial('Compare A with the leaf.',{plate:0,compare:2,window:2}),
     trial('Compare B with the root.',{plate:1,compare:0,window:2}),
     trial('Compare C with the stem.',{plate:2,compare:1,window:2})],
   experiment({plate,compare,window}){
     const k=[2,0,1][plate],hits=k===compare?window+1:0;
     return {model:{k,plate,compare,window,hits},rows:[...traits[k].map((v,i)=>[['Parent view','Inner pattern','Third feature'][i],i<=window?v:'Not revealed']),['Agreements',hits+' of '+(window+1)]],
       note:'These drawings represent three regions of one fictional plant. Here the root has a central xylem star, the young stem has discrete bundles around pith and the blade has two faces with different tissue layers. These cues can vary in other plants. Match all three records before filing.',
       task:'Compare the unknown shape on the left with each reference. Use the descriptions to defend your choice.',ready:true};
   },
   story:(j,t)=>({plate:[0,0,1,2][j],compare:[0,2,0,1][j],window:Math.round(2*t)}),
   art({k,plate,compare,window,hits}){
     return text(201,100,'Plate '+'ABC'[plate],white,25)+text(596,100,organs[compare]+' reference',ice,24)+
       organFigure(k,201,238,.91)+organFigure(compare,596,238,.91)+line(400,72,400,362,ice)+
       text(400,409,hits+' of '+(window+1)+' records match',hits?teal:amber,23);
   },
   guide:[ask(1,'A plate shows fine surface hairs, a central star of xylem and an endodermal ring. Where does it belong?','Root','Leaf','Stem','The three features agree with the illustrated root.','Find the inner boundary enclosing the xylem.'),
     ask(2,'Which finding would challenge a stem label in this atlas?','A palisade layer over a spongy region','A leaf-bearing node','Bundles around central pith','The two-sided layered structure is in the blade drawing.','Compare with the other plates.')],
   brief(i,defend){
     const k=(i+Number(defend))%3,other=(k+1+Math.floor(i/3)%2)%3;
     const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
     const order=permutations[Math.floor(i/6)%6],order2=permutations[Math.floor(i/36)%6];
     const missing=(Math.floor(i/216)+Math.floor(i/7))%3;
     const clues=order.map(j=>traits[k][j]),alt=order2.map(j=>traits[other][j]);
     const requested=(Math.floor(i/6)+Number(defend))%3,check=(Math.floor(i/18)+Number(defend))%3;
     const match=(j,msg,choices,key)=>ask(i+j,msg,choices[key],choices[(key+1)%3],choices[(key+2)%3],
       'In this reference, an absorbing root has the xylem star, a young stem has a ring of bundles and a leaf has the two contrasting internal layers.','Match the entire combination in the reference plant.');
     return report(`Two records from a fictional broadleaf atlas. Plate A shows ${clues.join(', ')}. Plate B shows ${alt.join(', ')}. A draft copy of A accidentally replaces “${clues[missing]}” with “${alt[missing]}”. Use the original records for identification and flag the changed feature. ${defend?'Audit the draft against the other plate.':'Prepare the collection labels.'}`,
       match(0,'Which organ belongs on the original plate A?',organs,k),
       match(1,['Which parent landmark identifies A?','Which xylem, bundle or palisade pattern belongs to A?','Which tissue region belongs to A?'][requested],traits.map(t=>t[requested]),k),
       match(2,defend?'Which organ supplied the replacement?':'Which organ belongs on the original plate B?',organs,other),
       ask(i+2,'Which feature on the draft of A warrants a flag?',alt[missing],clues[(missing+1)%3],clues[(missing+2)%3],'This feature came from a different record. Keep the discrepancy visible.','Find the imported feature.'),
       ask(i+3,`Which feature must be in position ${check+1} to reproduce the original order of A?`,clues[check],clues[(check+1)%3],clues[(check+2)%3],'Restore the sequence from the original record. Keep the source view, orientation and three separate features with the annotated plate.','Count the features as printed, starting with one.'),
       ask(i+4,'What can the reference establish?','The original records fit this particular atlas.','Every plant has exactly these structures.','A mixed draft proves the existence of a new organ.','The reference is limited to this plant and these views.','Think about what was actually compared.'));
   }
 });

 function virtualHouse(a,t,shade,light=13,air=9){
   const cap=a===0?8:a===1?5:10;
   const supply=cap,shift=t>=1?shade:0;
   const incoming=light-shift,demand=Math.max(0,air-shift),deficit=Math.max(0,demand-supply);
   const balance=3+Math.max(0,t-1)*deficit;
   return {cap,supply,demand,deficit,incoming,balance};
 }
 record('U05-P02','Plant Physiology',{
   title:'A change under glass',clip:'canopy',
   goal:'Compare two greenhouse records at equal moisture. Use a reversible shade model to predict a delayed water deficit while keeping a light target.',
   lines:['Two bays share the same sunlight.','Water enters and leaves a plant.','A shade changes two conditions.','Watch for a delayed response.'],
   prediction:ask(0,'Two virtual bays have equal moisture readings. Do they have equal uptake?','That reading alone cannot decide.','Yes, soil moisture equals uptake.','No, two bays must always differ.','Moisture is a state. Uptake is movement over time and depends on other factors.','Compare the units of supply and stock.'),
   reason:ask(1,'What tradeoff could a shade create?','Lower demand for water but less light','Unlimited light with no water cost','Identical conditions after every change','Reduced radiant energy can lower evaporative demand while limiting available light.','Track both quantities before judging the change.'),
   controls:[ctrl('bay','Bay record',['Amber','Cobalt','Fern']),ctrl('shade','Reversible screen',['Open','Light shade','Deep shade']),ctrl('tick','Report time',['Before','Now','One interval later','Two intervals later'],'range')],
   trials:[trial('Read Amber before the change with an open screen.',{bay:0,shade:0,tick:0}),
     trial('Read Cobalt at the same moment.',{bay:1,shade:0,tick:0}),
     trial('Keep Cobalt open for two intervals.',{bay:1,shade:0,tick:3}),
     trial('Replay with light shade for two intervals.',{bay:1,shade:1,tick:3}),
     trial('Compare deep shade at that endpoint.',{bay:1,shade:2,tick:3})],
   experiment({bay,shade,tick}){
     const m=virtualHouse(bay,tick,[0,2,5][shade]);
     return {model:{...m,tick},rows:[['Moisture reading','7 in all bays'],['Supply ceiling',String(m.cap)],['Demand',String(m.demand)],['Light score',String(m.incoming)],['Deficit per interval',String(m.deficit)],['Cumulative shortage',String(m.balance)]],
       note:'This fictional replay starts with three shortage units. Supply ceilings are 8, 5 and 10. Demand starts at 9 and light at 13. Light shade subtracts two from each, deep shade five. Each completed interval adds any positive excess of demand over supply. Past shortage remains on the ledger. Require light of at least 10.',
       task:'Which setting gives Cobalt the smallest additional shortage while meeting the light target? Compare the immediate reading and the later ledger.',ready:true};
   },
   story:(j,t)=>({bay:j===0?0:1,shade:j>=2?1:0,tick:j<2?0:Math.round(3*t)}),
   art({cap,demand,incoming,balance,tick},step,t,run){
     const rows=[['Supply limit',cap,ice],['Demand',demand,amber],['Light',incoming,teal],['Shortage',balance,white]];
     return grid(rows.length,j=>{
       const [title,n,hue]=rows[j],y=124+j*69;
       return text(46,y,title,white,23,'start')+box(237,y-23,399,25,'#0a1624')+box(237,y-23,n*30,25,hue)+text(687,y,n,hue,23);
     })+text(400,406,['Before change','Screen set · no time elapsed','One interval elapsed','Two intervals elapsed'][tick],ice,23);
   },
   guide:[num('Cobalt has a ceiling of 5. With light shade, demand is 7. What shortage is recorded after two intervals starting from 3?',7,'units','Start with three and add two twice.','Subtract the ceiling before accumulating.'),
     ask(0,'Does deep shade meet the light target?','No, only eight light units remain.','Yes, because the shortage is small.','Yes, because moisture stayed fixed.','Subtract five from thirteen before checking the threshold.','Satisfying one condition need not satisfy both.')],
   brief(i,defend){
     const first=(i+Number(defend))%2===0,a=6+(i*2)%9,b=a+(first?1:-1)*(1+i%4),rate=a+3+i%7,light=18+i%5,drop=1+i%5,minimum=light-[drop+1,drop,drop-1][(i+Number(defend))%3],time=1+i%6,start=i%11;
     const excess=Math.max(0,rate-drop-a),net=excess*time,after=start+net;
     const closed=light-drop,slack=closed-minimum;
     const status=['Above the minimum','Exactly at the minimum','Below the minimum'];
     const choice=slack===0?1:slack>0?0:2;
     const alt=(Math.floor(i/2)+Number(defend))%2===0;
     return report(`Fictional glasshouse archive. Both bays have equal moisture. Amber can supply ${a} units per interval and Cobalt ${b}. Demand is ${rate}, light is ${light} and Amber already owes ${start} shortage units. A reversible screen subtracts ${drop} from both demand and light immediately. Require at least ${minimum} light units. After each complete interval add any positive excess of demand over the supply ceiling. Review Amber after ${time} completed interval${time===1?'':'s'}. ${defend?'Separate additional shortage from the balance already owed.':'Predict the final shortage.'}`,
       ask(i,'Which bay has more potential supply despite equal moisture?',b>a?'Cobalt':'Amber',b>a?'Amber':'Cobalt','They are tied.',`Cobalt can supply ${b} per interval and Amber ${a}. Equal moisture does not fix the uptake ceiling.`,'Compare the rates separately from the moisture readings.'),
       ask(i+1,'Which quantity changes right when the screen moves?','Demand','The shortage from past intervals','The identity of the comparison bay','This model changes demand and light at once. The deficit accumulates over time.','Separate an immediate change from a later effect.'),
       num(defend?'How much additional shortage accumulates in Amber?':'What is the final shortage in Amber?',defend?net:after,'units',`The unmet demand is ${excess} per interval. Added shortage is ${net}. Final shortage is ${after}.`,'Do not let surplus erase old debt in this ledger.'),
       ask(i+2,'How much light remains relative to the minimum?',status[choice],status[(choice+1)%3],status[(choice+2)%3],`The screen leaves ${closed} light units and the threshold is ${minimum}.`,'An exact match is acceptable.'),
       ask(i+3,'Which replay isolates the effect of the screen on Amber?','The same starting record and time with the screen open','A new bay with different starting conditions','A later record with no starting balance','A paired replay changes one factor.','Keep supply and time fixed.'),
       ask(i+4,alt?'Does the screened record satisfy the light rule?':'Should the screen be ruled out on light alone?',(slack>=0)===alt?'Yes':'No',(slack>=0)===alt?'No':'Yes','The minimum is unspecified.',`Light after shading is ${closed}. A value below ${minimum} fails even if water demand falls.`,'Compare both conditions before a recommendation.'));
   }
 });

 const floraNames=['Luma','Oris','Faro','Elvi','Nilu','Birra','Daro','Sola'];
 const floraCols=['Nodes','Edge','Veins'];
 const floraStates=[['Paired','Alternate'],['Smooth','Toothed'],['Parallel','Netted']];
 const feature=(j,b)=>floraStates[b][(j>>b)&1];
 const permutations3=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 record('U05-P03','Plant Taxonomy',{
   title:'A flora with a disputed label',clip:'flora',
   goal:'Make a two-way key for eight imaginary drawings. Test a disputed label against a character matrix without guessing a hidden trait.',
   lines:['Three leaves share a page.','Start with one visible difference.','Try a second split.','What if one feature is missing?'],
   prediction:ask(2,'A drawing has a torn edge. Which entry belongs in the margin column?','Unknown','Smooth','Toothed','Damage can hide either condition.','Separate missing evidence from absence.'),
   reason:ask(1,'What makes a useful pair of branches for this key?','Two contrasting states of one observed character','Two names for the same state','A name and a color unrelated to it','Both branches must address the same feature and separate records.','Imagine sorting one drawing at a time.'),
   controls:[ctrl('sample','Drawing',['Faro','Birra','Nilu','Sola']),ctrl('key','First two forks',['Nodes then edge','Edge then veins','Veins then nodes']),ctrl('step','Records available',['None','First','Two','All three'],'range')],
   trials:[trial('Start Faro with no records. Put nodes first.',{sample:0,key:0,step:0}),
     trial('Read its nodes.',{sample:0,key:0,step:1}),
     trial('Read its edge as well.',{sample:0,key:0,step:2}),
     trial('Use veins to break the tie.',{sample:0,key:0,step:3}),
     trial('Keep all three records and try the edge first.',{sample:0,key:1,step:3})],
   experiment({sample,key,step}){
     const s=[2,5,4,7][sample],order=[key,(key+1)%3,(key+2)%3];
     const keep=seq(8,i=>i).filter(i=>order.slice(0,step).every(b=>feature(i,b)===feature(s,b)));
     return {model:{order,step,keep},rows:[...order.map((b,j)=>[floraCols[b],j<step?feature(s,b):'Unknown']),['Possible labels',keep.map(i=>floraNames[i]).join(', ')]],
       note:'The table lists every drawing in an invented collection. Nodes means how the leaves attach. Paired leaves sit opposite one another. Alternate leaves occur singly at successive nodes. Follow one branch at a time. A missing entry leaves both paths open.',
       task:'Change the order of your key. Which two labels remain at the second fork? Does the full result change?',ready:true};
   },
   story:(j,t)=>({sample:0,key:0,step:[0,1,2,t>.72?2:3][j]}),
   art({order,step,keep}){
     return text(112,94,'Plate',ice,23)+grid(3,j=>text(303+186*j,94,floraCols[order[j]],j<step?teal:ice,22))+
       grid(8,i=>{const y=129+34*i,k=keep.includes(i);return box(39,y-24,722,32,k?'#174c50':'#0e2131')+
         text(112,y,(k?'• ':'')+floraNames[i],k?teal:ice,21)+grid(3,j=>text(303+186*j,y,feature(i,order[j]),k?white:ice,21))})+
       text(400,418,keep.length+(keep.length===1?' possible label':' possible labels'),amber,24);
   },
   guide:[ask(0,'Faro and Daro both have paired leaves and toothed edges. Which column separates them?','Veins','Nodes','Edge','Faro has parallel veins and Daro has netted veins in this fictional matrix.','Look for a trait that differs.'),
     ask(1,'A note claims Faro, but the veins are hidden. Can paired leaves and toothed edges confirm Faro here?','No. Daro also fits.','Yes, those are unique.','No. Faro is impossible.','Two labels remain consistent with the observations.','Keep both alternatives when a record is missing.')],
   brief(i,defend){
     const [a,b,c]=permutations3[(Math.floor(i/8)+Number(defend))%6],j=(i+Number(defend))%8;
     const rival=j^(1<<c),fake=j^(1<<a);
     const claim=j^((Math.floor(i/48)+Number(defend))%8);
     const possible=j===claim||rival===claim;
     const codes=k=>[0,1,2].map(n=>feature(k,n).charAt(0)).join('');
     const observed=[0,1,2].map(n=>n===c?'?':codes(j)[n]).join('');
     return report(`Imaginary flora. Read codes left to right. Nodes are paired P or alternate A. Edges are smooth S or toothed T. Veins are parallel P or netted N. ${floraNames.map((n,k)=>n+' '+codes(k)).join(', ')}. A label claims ${floraNames[claim]} for ${observed}. The question mark hides one state. Start with ${floraCols[a].toLowerCase()}, then read ${floraCols[b].toLowerCase()}. Later a clear drawing shows the hidden state is ${feature(j,c).toLowerCase()}. ${defend?'Review the claim at both times.':'Publish the path through your key.'}`,
       ask(i,'Which character is missing at first?',floraCols[c],floraCols[a],floraCols[b],'The question mark belongs to the '+floraCols[c].toLowerCase()+' column.','Read columns in their printed order.'),
       ask(i+1,'Which branch opens the requested key?',feature(j,a),feature(fake,a),feature(j,b)+' in the second fork','The first split uses '+floraCols[a].toLowerCase()+'. Follow the matching state.','Match the first requested fork, even if it is not the first column.'),
       ask(i+2,'Which two labels survive before the clear drawing?',floraNames[j]+' and '+floraNames[rival],floraNames[fake]+' and '+floraNames[rival],floraNames[j]+' and '+floraNames[fake],'Only the missing column may differ.','Cross out every row that disagrees with a visible state.'),
       ask(i+3,'How should the initial claim be marked?',possible?'Possible but unresolved':'Contradicted by a visible state',possible?'Contradicted by a visible state':'Possible but unresolved','Uniquely confirmed','Two rows fit the first drawing. The proposed label must be among them to remain possible.','Set aside the later drawing for now.'),
       ask(i+4,'Which complete code should be archived?',codes(j),codes(rival),codes(fake),'The drawing supplies '+feature(j,c).toLowerCase()+' in the missing position.','Replace only the question mark.'),
       ask(i+5,'Which final label should the flora print?',floraNames[j],floraNames[rival],floraNames[fake],'Only '+floraNames[j]+' fits all three entries. The result applies only to this imaginary flora.','Locate the full row after the new evidence.'));
   }
 });


 const gardenWindows=[[2,7],[5,9],[8,11]],flightDays=[4,9];
 const windowOverlap=(u,v)=>Math.max(0,Math.min(u[1],v[1])-Math.max(u[0],v[0])+1);
 const gardenLogs=[[[4,16],[1,2]],[[2,10],[4,4]],[[0,0],[2,2]]];
 record('U05-P04','Plant Reproduction',{
   title:'What came to the meadow?',clip:'visits',
   goal:'Compare an imaginary flowering calendar and insect flight record. Separate overlap from observed visit rates and from evidence of pollination.',
   lines:['A visitor lands on a flower.','Two calendars meet in the meadow.','How long did observers watch?','A visit leaves a question open.'],
   prediction:ask(0,'A camera records an insect landing. What does this establish by itself?','A visit took place.','Seeds will develop.','Pollen reached a compatible stigma.','A landing does not establish pollen transfer or fertilization.','Stay with what the camera saw.'),
   reason:ask(1,'Two sites have equal numbers of visits. Which detail might change a comparison of observed rates?','Observation hours','The color of the notebook','The names of the sites','A site watched twice as long has more opportunity to record a visit.','Compare equal amounts of observation time.'),
   controls:[ctrl('plot','Meadow',['West','East','Ridge']),ctrl('weather','Match weather',['Clear','Rain','Both']),ctrl('metric','Record',['Visits','Visits per hour'])],
   trials:[trial('Inspect clear visits in West.',{plot:0,weather:0,metric:0}),
     trial('Calculate West’s clear rate.',{plot:0,weather:0,metric:1}),
     trial('Compare East in clear weather.',{plot:1,weather:0,metric:1}),
     trial('Check what happens at Ridge.',{plot:2,weather:0,metric:1}),
     trial('Read Ridge in rain.',{plot:2,weather:1,metric:1})],
   experiment({plot,weather,metric}){
     const bloom=gardenWindows[plot],days=windowOverlap(bloom,flightDays);
     const [h,v]=weather<2?gardenLogs[plot][weather]:gardenLogs[plot].reduce(([a,b],[c,d])=>[a+c,b+d]);
     const rate=h?fmt(v/h):'Unknown';
     return {model:{bloom,days,h,v,rate,metric},rows:[['Flowers open','Days '+bloom.join('–')],['Insects active','Days 4–9'],['Overlap',days+' days'],['Watch time',h+' hours'],['Visits',h?String(v):'Unobserved'],['Observed per hour',rate]],
       note:'Both endpoints count. Hours cover only days in the intersection. With zero hours there is no rate. Combining weather types weights them by watch time and can change the comparison. These fictional visits do not establish pollen deposition, fertilization or fruit.',
       task:'West has more clear visits than East. Which has more per hour in the same weather? Can you compare with Ridge?',ready:true};
   },
   story:(j,t)=>({plot:[0,0,1,2][j],weather:0,metric:j<2?0:1}),
   art({bloom,days,h,v,rate,metric}){
     const stripe=(y,r,name,c)=>text(42,y+27,name,white,22,'start')+grid(11,i=>{
       const on=i+1>=r[0]&&i+1<=r[1],x=177+53*i;
       return box(x,y,48,43,on?c:'#123347')+text(x+24,y+29,i+1,on?'#11213b':ice,20);
     });
     return stripe(104,bloom,'Flowers',amber)+stripe(164,flightDays,'Visitors',ice)+
       stripe(224,[Math.max(4,bloom[0]),Math.min(9,bloom[1])],'Overlap',teal)+
       text(400,326,days+' shared days · '+h+' hours watched',white,26)+
       text(400,390,h?(metric?rate+' visits per hour':v+' visits'):'No watch · rate unknown',teal,29);
   },
   guide:[num('West has flowers on days 2–7. The flight record spans days 4–9. How many shared days?',4,'days','The shared days are 4, 5, 6 and 7.','Include both endpoints.'),
     ask(1,'East had ten clear visits in two hours. West had sixteen in four hours. Which clear rate was higher?','East','West','They were equal.','Five per hour in East exceeds four in West.','Compare rates in the same weather.')],
   brief(i,defend){
     const from=1+i%7,last=from+3+Math.floor(i/7)%5,open=1+Math.floor(i/35)%8,end=open+6;
     const shared=windowOverlap([from,last],[open,end]);
     const h=2+i%4,g=3+(i+2)%4,west=2+i%8,east=west+(i+Number(defend))%3-1;
     const wetter=defend?'rainy':'clear',other=defend?'clear':'rainy';
     const choice=west>east?'West':west<east?'East':'Tie';
     return report(`A ridge calendar shows flowers open on days ${from} through ${last}. Insects fly on days ${open} through ${end}. Count both endpoints. Two separate lowland meadows recorded visits in ${wetter} weather. West saw ${west*h} in ${h} hours. East saw ${east*g} in ${g} hours. Only East also has a ${other} record, with ${7+i%9} visits in two more hours. Compare the lowland rates in matched weather. ${defend?'Audit a pollination claim.':'Summarize the observation logs.'}`,
       num('How many days of possible contact were there on the ridge?',shared,'days',`The intersection contains ${shared} day${shared===1?'':'s'}. Count from the later start through the earlier end or record zero for no overlap.`,'Check for an empty intersection.'),
       ask(i,'Which weather records belong in a like-for-like comparison?',wetter==='clear'?'Clear only':'Rainy only',wetter==='clear'?'Rainy only':'Clear only','All hours together','Use the weather category represented in both meadows.','One condition occurs only at East.'),
       num(defend?'What was the matched rate for East?':'What was the matched rate for West?',defend?east:west,'visits per hour',`West recorded ${west} and East ${east} visits per hour in ${wetter} weather.`,'Divide visits by hours for the requested site and condition.'),
       ask(i+1,'Which meadow has the higher matched rate, or is it a tie?',choice,...['West','East','Tie'].filter(s=>s!==choice),'The comparison applies only to matched watch hours.','Use the rates after allowing for effort.'),
       ask(i+2,'How should the other weather record be stored?','Keep the extra hours separate and mark West unobserved.','Write zero visits at West.','Add the time to both sites.','West was never observed in that weather. A blank is not a measured zero.','Keep the weather and hours with the observations.'),
       ask(i+3,defend?'Did the landings establish successful pollination?':'What should a public caption say?',defend?'No. The record documents visits only.':'The records show visits under the observed conditions.','All landings produced fruit.','Every day of overlap produced seeds.','Neither overlap nor a landing confirms that compatible pollen reached the stigma.','Distinguish a visit from the later events.'));
   }
 });


 const riverSites=['A · Bend','B · Ford','C · Bank','D · Reach'];
 const riverPlans=['A + B','B + C','C + D'];
 const mapped=[[6,1],[3,5],[4,5],[2,6]];
 const bestSeason=([a,b])=>Math.min(a,b);
 const linkSeason=(v,k)=>v[k].map((n,j)=>n+v[k+1][j]);
 record('U05-P05','Plant Ecology',{
   title:'A bend in the river',clip:'reserve',
   goal:'Mark a contiguous two-site reserve from two seasonal maps. Choose a plan that protects detections in the weaker season, then test what would reverse your decision.',
   lines:['Autumn runs along the river.','Two neighboring sites can be protected.','The pattern changes with the season.','Could visibility change the choice?'],
   prediction:ask(1,'Why compare the same map cells in two seasons?','Location stays fixed as the season changes.','Each visit observes every plant.','Either map proves the cause of change.','The comparison controls location. Seasonal visibility can still change.','Separate where from when.'),
   reason:ask(0,'A river plant is missing from a survey photo. What rival explanation deserves attention?','Leaves may be harder to spot that season.','The plant is certainly extinct.','The site must have moved.','Seasonal appearance affects how likely a survey is to find a plant.','A nondetection need not mean absence.'),
   controls:[ctrl('plan','Adjacent sites',riverPlans),ctrl('season','Map',['Spring','Fall']),ctrl('extra','Possible missed cells at D in spring',['None','One','Two','Three'],'range')],
   trials:[trial('Map A and B in spring with no adjustment.',{plan:0,season:0,extra:0}),
     trial('Read the same pair in fall.',{plan:0,season:1,extra:0}),
     trial('Compare B and C in fall.',{plan:1,season:1,extra:0}),
     trial('Check C and D in spring.',{plan:2,season:0,extra:0}),
     trial('Test three possible misses at D in spring.',{plan:2,season:0,extra:3})],
   experiment({plan,season,extra}){
     const gridMap=mapped.map(([a,b],j)=>[a+(j===3?extra:0),b]);
     const pair=linkSeason(gridMap,plan);
     return {model:{gridMap,plan,season,extra,pair},rows:[...gridMap.map((a,i)=>[riverSites[i],a[season]+' of 6']),['Spring · pair',String(pair[0])],['Fall · pair',String(pair[1])],['Weaker season',String(bestSeason(pair))]],
       task:'Mark two neighboring reaches. Which plan has the highest lower count? Does it stay ahead if D was harder to observe?',
       note:'Each spot represents a different survey cell. Six fixed cells per site were checked in each season. Filled spots show detections. A plus sign adds a hypothetical missed cell. The lower of two seasonal counts is a planning score, not a population estimate. Break ties in favor of the upstream pair closer to A.',ready:true};
   },
   story:(j,t)=>({plan:[0,1,2,2][j],season:j===2?1:0,extra:j===3?Math.round(3*t):0}),
   art({gridMap,plan,season,extra,pair}){
     return text(400,96,(season?'Fall':'Spring')+' · upstream to downstream',white,25)+
       line(106,296,691,296,ice,12)+grid(4,i=>{
         const x=125+i*183,sel=i===plan||i===plan+1;
         return box(x-79,122,158,219,sel?'#104348':'#0b1c32',sel?teal:ice)+text(x,161,riverSites[i],sel?teal:white,24)+
           grid(6,n=>{const u=x-43+43*(n%3),v=203+43*Math.floor(n/3),hit=n<gridMap[i][season];
             return dot(u,v,15,hit?(n>=mapped[i][season]?amber:teal):'#42516a')+(hit?text(u,v+7,n>=mapped[i][season]?'+':'•','#061627',23):'')})+
           text(x,309,gridMap[i][season]+' / 6',white,26);
       })+text(400,403,riverPlans[plan]+' · spring '+pair[0]+' · fall '+pair[1]+' · lower '+bestSeason(pair),teal,25);
   },
   guide:[ask(0,'Without adjustments, which pair has the highest weaker-season count?','B + C','A + B','C + D','The three lower counts are 6, 7 and 6.','Compare the smaller value within each pair.'),
     num('A possible three extra detections raise D in spring from two to five. C has four in spring. The pair has eleven in fall. What is the adjusted lower count?',9,'cells','The two seasons now have nine and eleven.','Count the possible misses only once.')],
   brief(i,defend){
     const r=(i+Number(defend))%4,cols=seq(4,k=>[1+(i*(2*k+1)+k+Math.floor(i/(3+k)))%6,1+(Math.floor(i/6**k)+2*k)%6]);
     cols[r][0]=1+(i+Math.floor(i/5))%3;
     const bonus=1+Math.floor(i/4)%3;
     const tested=cols.map(([a,b],j)=>[a+(j===r?bonus:0),b]);
     const scores=data=>riverPlans.map((n,k)=>bestSeason(linkSeason(data,k)));
     const before=scores(cols),after=scores(tested);
     const winner=v=>v.indexOf(Math.max(...v));
     const initial=winner(before),next=winner(after),review=(Math.floor(i/3)+Number(defend))%3;
     const pick=(q,k,id)=>ask(i+id,q,riverPlans[k],riverPlans[(k+1)%3],riverPlans[(k+2)%3],
       'The weaker-season scores in upstream order are '+(id===2?before:after).join(', ')+'. Resolve a tie toward A.','Add adjacent sites within each season first.');
     return report(`River map in upstream to downstream order. Each reach has six fixed survey cells. Detections in spring then fall are ${cols.map((v,k)=>'ABCD'[k]+' '+v.join('/')).join(', ')}. Fund two adjacent reaches. Add counts within each season, then maximize the smaller total. Break ties toward A. A rival suggests that spring detections were missed in ${bonus} more cell${bonus===1?'':'s'} at ${'ABCD'[r]}. ${defend?'Assess the robustness of a public decision.':'Recommend a plan and test the rival.'}`,
       ask(i,'Which proposed pair violates adjacency?',i%2?'A + C':'B + D','A + B','C + D','Adjacent reaches share a boundary.','Read the map in order.'),
       num(`What is the weaker count for ${riverPlans[review]} before the adjustment?`,before[review],'cells',`That pair has seasonal totals of ${linkSeason(cols,review).join(' and ')}. Use the smaller count.`,'First compute a separate total for each season.'),
       pick('Which reserve wins on the recorded map?',initial,2),
       pick('Which reserve wins if all the suggested misses are added?',next,3),
       ask(i+4,'How could a later team assess the rival explanation?','Keep the fixed cells and repeat comparable visits with visibility notes.','Replace all empty cells with assumed detections.','Survey only a different river.','Consistent records and repeated observations can reveal variation in detection.','Keep location and effort comparable.'),
       ask(i+5,'What can you defend?',initial===next?'The original choice holds in this scenario.':'The proposed misses change the choice.',initial!==next?'The original choice holds in this scenario.':'The proposed misses change the choice.','The map proves the actual population size.','The result concerns recorded cells under two scenarios. Visibility can affect those records.','Compare the two winning labels, including the tie rule.'));
   }
 });


 // Computer Science uses finite, replayable machines. All program fragments
 // are printed as data. No player or lesson text is executed.
 const state=(controls,...values)=>Object.fromEntries(controls.map(({id},i)=>[id,values[i]]));
 function machine(id,subject,meta){
   const {controls,steps,script,run,diagram,task,note,...rest}=meta;
   const normalize=a=>state(controls,...a);
   record(typeof id==='string'?id:'U06-P'+String(id).padStart(2,'0'),subject,{...rest,controls,
     trials:steps.map(([caption,...v])=>trial(caption,normalize(v))),
     experiment(params){
       const [model,rows]=run(params);
       return {model:{...model,params},rows:rows.map(([key,v])=>[key,String(v)]),note,task,ready:true};
     },
     story:(j,t)=>normalize(typeof script==='function'?script(j,t):script[j]),
     art:diagram
   });
 }
 function choice(i,prompt,items,key,why,clue){
   if(items.length!==3||key<0||key>2)throw Error('Missing option for '+prompt);
   return ask(i,prompt,items[key],items[(key+1)%3],items[(key+2)%3],why,clue);
 }
 const lane=(x,y,w,h,t,c=teal,lit=true,z=23)=>box(x,y,w,h,lit?'#103d4b':'#0c2035',lit?c:'#365276',11)+text(x+w/2,y+h/2+z*.34,t,lit?c:ice,z);
 const pins=(n,x,y,w,g,fn)=>grid(n,i=>fn(i,x+(w+g)*i,y,w));
 const aimNames=['North','East','South','West'],walkBy=[[0,1],[1,0],[0,-1],[-1,0]];
 function executePath(tokens,direction,stop){
   let x=0,y=0,outcome='End of program',calls=0;
   const trace=[[x,y,direction]];
   for(const op of tokens.slice(0,stop)){
     if(op==='·'){outcome='No instruction';break}
     calls++;
     if(op==='?'){outcome='Unknown command';break}
     if(op==='F'){const [dx,dy]=walkBy[direction];x+=dx;y+=dy}
     else direction=(direction+(op==='R'?1:3))%4;
     trace.push([x,y,direction]);
   }
   if(outcome==='End of program'&&stop<tokens.length)outcome='Paused';
   return {x,y,direction,calls,trace,outcome};
 }
 machine(1,'Python',{
   title:'A rover with a short memory',clip:'rover',
   goal:'Build a small route, replay the interpreter and prove it stops even if the route contains an unknown command.',
   lines:['A rover waits for instructions.','Each command changes its state.','An unexpected token can interrupt the route.','Can you replay every step?'],
   prediction:ask(0,'Turn right, then step forward. Is this always the same as stepping first and turning second?','No. The heading at the step matters.','Yes. Only the final heading matters.','Yes. A turn moves the rover.','The forward step reads the current direction.','Try both orders from the same spot.'),
   reason:ask(1,'Why should a replay save the initial heading?','The same steps may lead to different places.','A loop cannot store directions.','Forward steps always point east.','Replaying a program also requires its starting state.','Keep inputs as well as the code.'),
   controls:[...['first','second','third'].map((id,k)=>ctrl(id,'Slot '+(k+1),['Blank','Forward','Right','Left','Unknown'])),ctrl('stop','Step limit',['Start','1','2','3'],'range')],
   steps:[['Leave all slots blank and set the limit to Start.',0,0,0,0],['Enter Forward, Right, Forward and run one step.',1,2,1,1],
     ['Run to the end of this route.',1,2,1,3],['Replace Right with Unknown.',1,4,1,3],['Repair it with Left and replay.',1,3,1,3]],
   script:(j,t)=>[[0,0,0,0],[1,2,1,Math.round(3*t)],[1,4,1,3],[1,3,1,Math.round(3*t)]][j],
   note:'Start at (0, 0) facing north. F moves one square. L and R turn 90 degrees in place. A blank ends the route. A question mark is read once and halts before movement. A replay starts over. A Python for loop over these three slots can read at most three commands.',
   task:'Build a route ending one square north and one east. Check what happens if the second instruction is unknown. Which later command is skipped?',
   run({first,second,third,stop}){
     const tokens=[first,second,third].map(k=>'·FRL?'[k]);
     const path=executePath(tokens,0,stop);
     return [{tokens,...path},[['Program',tokens.join(' ')],['Commands read',path.calls],['Position',`(${path.x}, ${path.y})`],['Facing',aimNames[path.direction]],['Result',path.outcome]]];
   },
   diagram({tokens,trace,x,y,direction,outcome,calls,params}){
     const X=u=>210+48*u,Y=v=>250-48*v;
     return grid(7,i=>line(X(-3),Y(i-3),X(3),Y(i-3),'#376077')+line(X(i-3),Y(-3),X(i-3),Y(3),'#376077'))+
       dot(X(0),Y(0),11,amber)+grid(trace.length-1,k=>line(X(trace[k][0]),Y(trace[k][1]),X(trace[k+1][0]),Y(trace[k+1][1]),teal,5))+
       `<path d="M0 -21L17 17L0 10L-17 17Z" fill="${white}" transform="translate(${X(x)} ${Y(y)}) rotate(${direction*90})"/>`+
       text(576,116,'Slot limit · '+params.stop,ice,24)+pins(3,429,143,90,12,(i,x,y,w)=>lane(x,y,w,62,tokens[i],tokens[i]==='?'?amber:teal,i<calls,29))+
       text(576,267,`(${x}, ${y}) · ${aimNames[direction]}`,white,26)+text(576,324,outcome,amber,24)+text(576,384,calls+' read',ice,22);
   },
   guide:[ask(0,'Run F, R, F from north at the origin. Where do you finish?','(1, 1)','(0, 2)','(1, 0)','North then east puts you one square along both axes.','A turn uses one instruction without leaving a square.'),
     num('With F, ?, F and a limit of three, how many commands are read?',2,'commands','The second command stops the loop.','Count the unknown token once.')],
   brief(i,defend){
     const d=(i+Number(defend))%4,turn=Math.floor(i/4)%2?'L':'R',a=1+Math.floor(i/8)%4,b=1+Math.floor(i/32)%4;
     const seq='F'.repeat(a)+turn+'F'.repeat(b)+(Math.floor(i/128)%2?'L':'R')+(defend?'?FF':'F?F');
     const run=executePath([...seq],d,seq.length);
     return report(`A Python for loop starts at the origin facing ${aimNames[d]}. Each letter is one command. F moves one unit, R turns right and L turns left by a quarter turn without moving. East adds one to x and north adds one to y. On ? the loop counts the read and immediately breaks. Program ${seq}. ${defend?'Defend the stopping point and diagnose a proposed continue.':'Trace the last valid state and replay the stop.'}`,
       num('How many commands does the loop read?',run.calls,'reads',`The first unknown is at position ${run.calls}, counting from one.`,'Include the first question mark.'),
       ask(i,'What belongs in the replay log?', 'Initial heading, origin, program and break rule','Just the final position','Only the number of commands','The starting state and the transition rules determine the route.','A second run must reproduce intermediate states too.'),
       num('Final x coordinate?',run.x,'units',`East and west steps give a final x of ${run.x}.`,'East adds one. West subtracts one.'),
       num('Final y coordinate?',run.y,'units',`North and south steps give a final y of ${run.y}.`,'Only north and south steps change y.'),
       ask(i+1,'Which fact guarantees termination here?','A finite sequence is traversed once with no additions.','The path never revisits a point.','There is a turn in every program.','With a fixed sequence the loop has a finite number of reads even without a break.','Count remaining instructions, not remaining squares.'),
       ask(i+2,defend?'If break were replaced by continue, which direction would the extra moves take?':'What is the final heading?',aimNames[run.direction],aimNames[(run.direction+1)%4],aimNames[(run.direction+3)%4],'The unknown token never turns the rover. Any suffix here contains only forward moves.','Replay just the two turns.'));
   }
 });


 const jobs=['Atlas','Beacon','Comet'];
 const compareJob=(weights,late=false)=>[0,1,2].filter(k=>weights[k]>=1&&weights[k]<=9)
   .sort((a,b)=>weights[b]-weights[a]+(weights[b]===weights[a]?(a-b)*(late?-1:1):0));
 machine(2,'Java',{
   title:'The midnight scheduler',clip:'dispatch',
   goal:'Specify validation, priority and tie order. Compare two overlapping requests under a separate peek and removal versus one protected claim.',
   lines:['Three requests enter a queue.','A rule decides which goes first.','Two workers reach for one request.','Which test exposes a duplicate?'],
   prediction:ask(0,'Two jobs have the same priority. Does a priority number alone ensure the older job wins?','No. An explicit tie rule is needed.','Yes. Priority means oldest first.','The jobs must be discarded.','Priority equality gives no order. Use a secondary arrival key.','Compare two records with equal priority.'),
   reason:ask(1,'A worker peeks and later removes a job. Where could a duplicate assignment start?','Another worker peeks before removal.','The priority is an integer.','Every request has a unique ID.','A read and a later update can be interleaved.','Draw each operation as a separate event.'),
   controls:[ctrl('priority','Comet priority',['7','9','0','10']),ctrl('order','Tie rule',['Oldest first','Newest first']),ctrl('policy','Claim',['Peek, then remove','Protected poll']),ctrl('timing','Worker schedule',['Overlap','Sequential'])],
   steps:[['Open the overlapping case with priority 7 and oldest first.',0,0,0,0],['Change tied jobs to newest first.',0,1,0,0],
     ['Keep the tie rule and use a protected poll.',0,1,1,0],['Reject priority 10 under the same schedule.',3,1,1,0],
     ['Keep 10 and compare sequential peeks.',3,1,0,1]],
   script:[[0,0,0,1],[0,1,0,1],[0,1,0,0],[0,1,1,0]],
   note:'Arrivals are Atlas, Beacon, Comet. Keep only priorities 1 to 9 and serve the largest first. A tie uses the chosen arrival order. In an overlapping peek both workers read the same head and log it even if a later removal fails. A protected poll claims and removes one head before the next poll.',
   task:'Choose a tie rule, try an invalid request and replay both ways to claim. Which invariant should an independent test check?',
   run({priority,order,policy,timing}){
     const weights=[7,4,[7,9,0,10][priority]],queue=compareJob(weights,order),clash=!policy&&!timing;
     const claims=[queue[0],queue[+!clash]];
     return [{weights,queue,claims,clash},[['Accepted order',queue.map(k=>jobs[k]).join(', ')],['Rejected',queue.length===3?'None':'Comet'],['First worker',jobs[claims[0]]],['Second worker',jobs[claims[1]]],['Distinct jobs',new Set(claims).size]]];
   },
   diagram({weights,queue,claims,clash,params}){
     return grid(3,i=>{
       const x=65+i*232;return lane(x,97,204,65,jobs[i]+' · '+weights[i],queue.includes(i)?ice:amber)+
         text(x+102,202,queue.includes(i)?'Rank '+(queue.indexOf(i)+1):'Rejected',queue.includes(i)?teal:amber,22);
     })+grid(2,i=>line(167+232*claims[i],218,245+i*310,273,clash?amber:teal,4)+
       lane(112+i*310,280,266,56,'Worker '+(i+1)+' · '+jobs[claims[i]],clash?amber:teal))+
       text(400,400,(params.timing?'Sequential':'Overlapping')+' · '+(params.policy?'protected poll':'separate operations')+' · '+(clash?'duplicate':'distinct'),white,22);
   },
   guide:[ask(0,'Atlas 7, Beacon 4 and Comet 7 arrive in that order. Highest first, oldest on ties. Who wins?','Atlas','Beacon','Comet','Atlas arrived before the other job of priority seven.','Rank first, then compare arrivals.'),
     ask(1,'Why might a sequential test miss a duplicate claim?','The first removal finishes before the second peek.','There is no priority queue.','The jobs can never tie.','Overlap is what lets both read the same job.','Try scheduling the second read earlier.')],
   brief(i,defend){
     const x=1+(i*4)%9,y=1+Math.floor(i/9)%9,v=[x,y,[-1,0,x,10,y,9][Math.floor(i/81)%6]];
     const late=(i+Number(defend))%2===1,unsafe=(Math.floor(i/2)+Number(defend))%2===1;
     const list=compareJob(v,late),one=list[0],two=list[unsafe?0:1];
     const threshold=x+Number(!late);
     const peeks='Both workers peek before either removes a job. Each logs its peek even if removal fails.';
     const polls='Each worker polls in one protected operation. Worker one polls first.';
     const audit=unsafe?peeks:polls,replay=unsafe?polls:peeks,overlap=defend?!unsafe:unsafe;
     return report(`Jobs arrive in this order. Atlas ${x}, Beacon ${y}, Comet ${v[2]}. Accept priorities 1 through 9 inclusive, highest first and ${late?'newest':'oldest'} first on a tie. ${audit} ${defend?'Predict the effect of switching the claim protocol.':'Audit the first two assignments.'}`,
       num('How many jobs pass validation?',list.length,'jobs','Only priorities in the allowed interval enter the queue.','Check both endpoints.'),
       choice(i,'Which job is at the head initially?',jobs,one,'Highest valid priority wins, followed by the arrival rule.','Test priority and tie order separately.'),
       choice(i+1,'Which job does worker two log?',jobs,two,unsafe?'Both reads observe the first job.':'The second poll sees the next job.','Draw the queue between the operations.'),
       num((defend?'Replay the original queue. '+replay+' ':'')+'How many distinct jobs are logged?',overlap?1:2,'jobs',
         overlap?'Both workers see '+jobs[one]+' before the queue changes, so both log it.':'The first poll removes '+jobs[one]+', so the second claims '+jobs[list[1]]+'.',
         'Trace the head of the queue at each read. Count each logged job ID once.'),
       num('In a new test containing only Atlas then Comet, what is the lowest valid Comet priority that makes it first under the same tie rule? Enter zero if impossible.',threshold>9?0:threshold,'priority',late?'The newest request wins at equal priority.':'Comet must strictly beat Atlas. No priority above nine is valid.','Keep Atlas unchanged. Decide whether equality wins.'),
       ask(i+3,'Which requirement belongs in the scheduler contract?','An accepted job can be claimed at most once.','Priority order alone prevents duplicates.','A failed removal still grants ownership.','A single claim must both choose and consume the job.','Specify the property independently of the implementation.'));
   }
 });


 machine(3,'JavaScript',{
   title:'Signals out of order',clip:'dashboard',
   goal:'Deliver a keyboard-friendly station display. Keep the latest selection through a delayed reply, a failed read and a trip away from the panel.',
   lines:['Two stations send readings.','The later request can finish first.','One reply belongs to an older screen.','Which value should remain?'],
   prediction:ask(1,'A player selects Ridge, then Bay. Ridge answers last. Which reading belongs under Bay?','Only a Bay reading','Whichever reply arrives last','An average of both readings','Current selection and current request determine the display.','Follow the identity of the request.'),
   reason:ask(2,'A focused panel closes. Which action helps a keyboard user continue?','Return focus to the opener if it still exists.','Keep focus on the removed panel.','Move focus on every status change.','Focus should return to a useful location in the current interface.','Consider the next Tab press.'),
   controls:[ctrl('timing','Reply order',['Ridge, Bay','Bay, Ridge']),ctrl('failure','Bay result',['Value','Error']),ctrl('guard','Update policy',['Every reply','Matching request']),ctrl('page','When replies arrive',['Still here','Left and returned'])],
   steps:[['Start with two successful replies in order and no guard.',0,0,0,0],['Reverse the replies.',1,0,0,0],['Reject stale requests.',1,0,1,0],['Make the new reading fail.',1,1,1,0],['Leave and reopen before either reply.',1,1,1,1]],
   script:[[0,0,0,0],[1,0,0,0],[1,1,0,0],[1,1,1,0]],
   note:'On the first visit, the panel requests Ridge and then Bay before either reply arrives. Returning resets the panel to Idle with a new visit token. A matching reply needs the current visit and latest request IDs. The same check applies to errors. In this keyboard model the selection keeps focus on Bay. Reopening focuses the heading. Status updates never steal focus.',
   task:'Compare the stale value with a newer error. Try leaving before either arrives. Use Tab and the arrow keys to change selections without a pointer.',
   run({timing,failure,guard,page}){
     const reply=['Ridge 18',failure?'Bay error':'Bay 42'],order=timing?[1,0]:[0,1];
     const accept=order.map(k=>!guard||(!page&&k===1));
     let shown=page?'Idle':'Loading';
     const states=order.map((k,j)=>{if(accept[j])shown=reply[k];return shown});
     return [{order,reply,accept,states},[['First reply',reply[order[0]]],['Second reply',reply[order[1]]],['After first',states[0]],['Display',shown],['Focus',page?'Heading':'Bay button'],['Ignored',accept.filter(v=>!v).length]]];
   },
   diagram({order,reply,accept,states,params}){
     return text(119,104,'Response',ice,22)+text(400,104,'Decision',ice,22)+text(671,104,'Screen',ice,22)+
       grid(2,i=>{const y=141+102*i,c=accept[i]?teal:amber;
         return lane(26,y,188,62,reply[order[i]])+line(220,y+31,296,y+31,c,3)+lane(301,y,198,62,accept[i]?'Write':'Skip',c)+
           line(505,y+31,572,y+31,c,3)+lane(578,y,188,62,states[i],white);
       })+text(400,365,params.page?'Reopened · focus on heading':'Current visit · focus on Bay',white,25)+
       text(400,408,params.guard?'Check visit and request':'Accept every response',ice,22);
   },
   guide:[ask(1,'An old Ridge success arrives after the current Bay failure. With the guard on, what stays visible?','Bay error','Ridge 18','Loading','The old value cannot replace the current error.','Apply the same guard to both replies.'),
     ask(2,'Both replies belong to an earlier visit. A fresh visit has made no request. What state belongs here?','Idle','Bay 42','Ridge 18','The visit token no longer matches.','A new page has no pending work here.')],
   brief(i,defend){
     const base=1+(i*7)%31,value=31+(i*13)%47,err=!!(i%2),away=(Math.floor(i/2)+Number(defend))%3===0;
     const count=2+i%5,latest=base+count-1,priority=(Math.floor(i/3)+Number(defend))%2===0;
     const order=seq(count,j=>base+j);if(priority)order.reverse();
     const state=away?'Idle':err?'Current error':'New value '+value;
     const total=away?count:count-1;
     return report(`Visits carry distinct tokens. During one visit, requests ${base} through ${latest} start in increasing ID order before any reply arrives. Only the latest request on the current visit may write. Responses arrive in order ${order.join(', ')}. All older requests return 12. The newest request ${err?'fails':'returns '+value}. ${away?'Before any replies the panel closes and opens on a fresh idle visit with no request. Its heading receives focus.':'The panel stays on this visit with focus on the station button.'} Replies never move focus. ${defend?'Audit an unguarded fallback.':'Check the guarded panel.'}`,
       num('Which ID was issued last on the original visit?',latest,'ID','The last issued ID is independent of response order.','Use increasing issue order.'),
       ask(i,'Which condition must protect errors as well as values?','Both visit and request must match.','A larger number is always better.','The reply only needs to be last to arrive.','An old error can overwrite current information too.','Check the two identities.'),
       choice(i+1,'What remains on the guarded screen?',['Idle','Current error','New value '+value],away?0:err?1:2,'The guarded result is '+state+'.','First check whether the page was reopened.'),
       num('How many replies does the guard reject?',total,'replies',away?'All '+count+' replies belong to an old visit.':'Only request '+latest+' is current when replies begin. The guard rejects '+count+' − 1 = '+total+'.','Check the visit and the latest ID when each reply arrives.'),
       num(defend?'Replay the arrival log with every reply allowed to write. Which request ID controls the final display?':
         'A tester replays the arrival log. Which request ID should finish first?',defend?order.at(-1):order[0],'ID',
         'Record the reply order and the write rule. The log starts with '+order[0]+' and ends with '+order.at(-1)+'.',
         'Read the arrival order separately from issue order.'),
       ask(i+2,'Where is keyboard focus after the responses?',away?'Heading':'Station button',away?'Station button':'Heading','Latest response','Status updates leave focus where the interface placed it.','Read the navigation history.'));
   }
 });


 function telemetryStore(cap,n,replace,base=1){
   const values=seq(cap,()=>null);
   let writes=0;
   for(let i=0;i<n;i++){
     if(!replace&&i>=cap)continue;
     values[writes%cap]=i+base;writes++;
   }
   const oldest=(writes>=cap?writes%cap:0),size=Math.min(writes,cap);
   return {values,writes,oldest,size,read:seq(size,i=>values[(oldest+i)%cap])};
 }
 machine(4,'C++',{
   title:'The last signal in memory',clip:'drum',
   goal:'Build a bounded ring of telemetry samples. Test two overflow policies and trace unique ownership across a handoff.',
   lines:['A recorder has limited space.','One more signal arrives.','Which reading will the recorder keep?','Pass the buffer to another owner.'],
   prediction:ask(0,'A ring of three slots receives a fourth reading. What determines whether the first reading survives?','The overflow policy','The name of the container','The color of the write head','Rejecting and overwriting make different guarantees.','Specify the behavior at capacity.'),
   reason:ask(2,'One buffer is owned through a unique pointer. What does transferring ownership change?','Which owner is responsible for the resource','The arrival times of stored readings','The number of recorded samples','Moving a unique pointer transfers access and responsibility without copying each sample.','Distinguish changing the owner from changing the data.'),
   controls:[ctrl('cap','Capacity',[3,4,5]),ctrl('policy','When full',['Overwrite oldest','Reject new']),ctrl('n','Arrivals',seq(10,i=>i),'range'),ctrl('owner','Unique owner',['Recorder','Move to reader'])],
   steps:[['Start with three empty slots at the recorder.',0,0,0,0],['Write three arrivals.',0,0,3,0],['Admit two more and inspect the wrap.',0,0,5,0],
     ['Keep five arrivals but reject when full.',0,1,5,0],['Transfer the pointer to the reader.',0,1,5,1]],
   script:(j,t)=>[[0,0,Math.round(t*3),0],[0,0,4,0],[0,1,4,0],[0,1,4,1]][j],
   note:'Sample IDs begin at one. Write into slot zero first, then wrap at capacity. Reject leaves the contents unchanged when full. Overwrite replaces the oldest. Moving a std::unique_ptr to the reader leaves the source pointer empty. These are operations in a model, not timings.',
   task:'Compare logical order with slot order. Move the unique pointer and check that the samples keep their order. Which test distinguishes the two policies?',
   run({cap,policy,n,owner}){
     const s=telemetryStore(cap+3,n,!policy);
     return [s,[['Accepted',s.writes],['Oldest slot',s.size?s.oldest:'Empty'],['Oldest to newest',s.read.join(' → ')||'Empty'],['Recorder pointer',owner?'Empty':'Owns buffer'],['Reader pointer',owner?'Owns buffer':'Empty']]];
   },
   diagram({values,oldest,size,params,read}){
     return grid(values.length,i=>{
       const a=2*Math.PI*i/values.length,x=230+123*Math.sin(a),y=242-123*Math.cos(a);
       return dot(x,y,41,i===oldest&&size?amber:teal)+text(x,y+9,values[i]??'–','#081723',29);
     })+text(230,246,'Ring',white,26)+text(573,128,'Oldest to newest',ice,24)+
       text(573,189,read.join(' → ')||'Empty',white,25)+lane(421,229,304,57,params.owner?'Reader owns':'Recorder owns')+
       text(573,342,params.policy?'Reject new':'Replace oldest',ice,23)+text(573,389,params.n+' arrived',amber,24);
   },
   guide:[num('With capacity three, record IDs 1 through 5 and overwrite. Which sample is oldest?',3,'ID','Only 3, 4 and 5 survive.','Keep the last three accepted samples.'),
     ask(1,'After moving a unique pointer into an empty reader pointer, who owns this buffer?','The reader','Both pointers','Neither','Ownership is transferred once.','The source pointer is empty after the move.')],
   brief(i,defend){
     const cap=3+i%6,over=1+Math.floor(i/6)%8,n=cap+over,base=10+(i*7)%29;
     const replace=(i+Number(defend))%2===0,moved=Math.floor(i/2)%2===0;
     const s=telemetryStore(cap,n,replace,base);
     return report(`A C++ ring has ${cap} slots numbered from zero. Insert ${n} consecutive samples starting at ID ${base}. Start at slot zero and wrap. On full, ${replace?'overwrite the oldest':'reject each later arrival'}. The recorder owns the buffer via a unique pointer. ${moved?'After all writes move the pointer into an empty reader pointer.':'The reader only inspects a borrowed view before the recorder goes out of scope.'} ${defend?'Defend the final slot and sample order.':'Document a test of the overflow policy.'}`,
       num('How many arrivals actually write a value?',s.writes,'writes','A rejected arrival performs no write.','Separate accepted writes from retained count.'),
       num('Which slot holds the oldest retained reading?',s.oldest,'slot','Read from zero until the first replacement. Each replacement advances the oldest slot modulo capacity.','Apply wraparound for every complete lap.'),
       num(defend?'Which sample ID is newest?':'Which sample ID is oldest?',defend?s.read.at(-1):s.read[0],'ID',`The retained sequence is ${s.read.join(', ')}.`,'Use consecutive sample IDs and keep either the prefix or suffix.'),
       ask(i,'Which object owns the buffer just after the stated operations?',moved?'Reader':'Recorder',moved?'Recorder':'Reader','Both','A borrowed view leaves ownership unchanged. A moved unique pointer transfers ownership.','Check for an actual transfer.'),
       num('Which sample ID should an independent test expect in physical slot zero?',s.values[0],'ID','Follow writes to the first slot at intervals of the capacity. Check whether those writes are accepted.','Distinguish slot zero from the oldest item.'),
       ask(i+2,'What makes a fair comparison with another implementation?','Match policy and inputs, check all outputs, then repeat timings.','Benchmark only one successful call.','Compare unlike policies using only the last value.','A performance result is interpretable only for equivalent work.','Verify semantics before comparing cost.'));
   }
 });


 // Ozone only, in the original day order. Public observations from
 // datasets::airquality, 1 May through 30 September 1973. Null is R's NA.
 const ozone=[41,36,12,18,null,28,23,19,8,null,7,16,11,14,18,14,34,6,30,11,1,11,4,32,null,null,null,23,45,115,37,null,null,null,null,null,null,29,null,71,39,null,null,23,null,null,21,37,20,12,13,null,null,null,null,null,null,null,null,null,null,135,49,32,null,64,40,77,97,97,85,null,10,27,null,7,48,35,61,79,63,16,null,null,80,108,20,52,82,50,64,59,39,9,16,78,35,66,122,89,110,null,null,44,28,65,null,22,59,23,31,44,21,9,null,45,168,73,null,76,118,84,85,96,78,73,91,47,32,20,23,21,24,44,21,28,9,13,46,18,13,24,16,13,23,36,7,14,30,null,14,18,20];
 const months=['May','June','July','August','September'],offsets=[0,31,61,92,123,153];
 const aggregate=values=>values.reduce((s,x)=>s+(x??0),0);
 const observed=v=>v.filter(x=>x!==null);
 const ozoneWindows=[];
 for(let a=0;a<ozone.length;a++)for(let length=5;length<=10&&a+length<=ozone.length;length++){
   const count=observed(ozone.slice(a,a+length)).length;
   if(count&&count<length)ozoneWindows.push([a,length]);
 }
 machine(5,'R',{
   title:'The days the sensor missed',clip:'airwatch',
   goal:'Rebuild a report from actual 1973 New York ozone readings. Make missing days visible and compare the observed mean with an explicit sensitivity scenario.',
   lines:['A station watches the city.','Some dates have no reading.','The chart keeps those gaps visible.','Does the conclusion depend on them?'],
   prediction:ask(0,'Does an NA in the Ozone column mean the measured concentration was zero?','No. The measurement is missing.','Yes. It records zero.','It marks the highest reading.','An absence of data has no measured concentration.','Separate missing from measured.'),
   reason:ask(1,'Why might the observed mean differ from a full-month mean?','Unmeasured days could differ systematically.','All missing readings must match the observed average.','Using R removes all selection effects.','Ignoring missing records can change which days are represented.','Think about which days enter the calculation.'),
   controls:[ctrl('month','1973 record',months),ctrl('rule','Missing days',['Omit','Assume 20 ppb','Assume 80 ppb']),ctrl('audit','Report session',['Original','Fresh rebuild'])],
   steps:[['Open May with omissions.',0,0,0],['Compare June using only observations.',1,0,0],
     ['Set June gaps to a hypothetical 20.',1,1,0],['Test 80 instead.',1,2,0],['Rebuild June from a clean record.',1,2,1]],
   script:[[0,0,0],[1,0,0],[1,1,0],[1,2,1]],
   note:'The offline source is the Ozone column in the R dataset airquality. Each record summarizes a daily observation window on Roosevelt Island in parts per billion. Rebuild in R with x = subset(datasets::airquality, Month == 6)$Ozone for June. Use mean(x, na.rm = TRUE) or mean(replace(x, is.na(x), 80)). The two fills are hypothetical sensitivity tests. The model rebuilds from the original data each time.',
   task:'Compare the visible gaps and denominator for May and June. How much does the June mean depend on a fill? Rebuild without carrying over a previous value.',
   run({month,rule,audit}){
     const full=audit?JSON.parse(JSON.stringify(ozone)):ozone;
     const v=full.slice(offsets[month],offsets[month+1]),real=observed(v),assumed=[null,20,80][rule],filled=v.map(x=>x??assumed);
     const rows=observed(filled),mean=aggregate(rows)/rows.length;
     return [{v,filled,mean},[['Source','datasets::airquality'],['Recorded days',real.length],['Missing days',v.length-real.length],['Denominator',rows.length],['Mean',mean.toFixed(2)+' ppb'],['Source after run',audit?'Rebuilt from raw days':'Unchanged']]];
   },
   diagram({v,filled,mean,params}){
     const X=i=>54+i*22.98,Y=n=>358-1.28*n;
     return text(400,103,months[params.month]+' · '+(params.audit?'Fresh rebuild':'Original record'),ice,24)+
       line(44,358,757,358,ice)+grid(v.length,i=>v[i]!==null?
         line(X(i),357,X(i),Y(v[i]),teal,5)+dot(X(i),Y(v[i]),6,teal):
         filled[i]!==null?box(X(i)-6,Y(filled[i])-6,12,12,amber,'none',1):line(X(i)-4,354,X(i)+4,362,amber,4)+line(X(i)+4,354,X(i)-4,362,amber,4))+
       line(44,Y(mean),757,Y(mean),white,2)+text(400,406,'Daily ozone · mean '+mean.toFixed(2)+' ppb',white,26);
   },
   guide:[num('June has 30 rows with 21 missing ozone readings. How many enter mean(x, na.rm = TRUE)?',9,'days','Only the nine observed values enter.','Subtract missing rows.'),
     ask(1,'The mean changes when the assumed value is raised. What did we learn?','The result depends on the missing-day assumption.','The missing days really measured 80 ppb.','The full population has been recovered.','A sensitivity test examines an assumption. It cannot recover unobserved facts.','Identify which entries were actually observed.')],
   brief(i,defend){
     const [start,length]=ozoneWindows[(i+(defend?101:0))%ozoneWindows.length],arr=ozone.slice(start,start+length);
     const data=observed(arr),sum=aggregate(data),miss=length-data.length,assume=15+i%57;
     const total=sum+miss*assume,status=assume*data.length-sum;
     return report(`R datasets::airquality, Ozone in ppb. Use rows ${start+1} through ${start+length} inclusive. Values in order are ${arr.map(x=>x??'NA').join(', ')}. First compute the observed mean with na.rm = TRUE. Rebuild a separate sensitivity copy by replacing each NA with ${assume}. Preserve the source. ${defend?'Audit the assumed mean.':'Reconstruct the report.'}`,
       num('How many days lack a reading?',miss,'days','Each NA represents one unobserved value.','Count NA entries.'),
       num('Which denominator belongs in the observed mean?',data.length,'days','Use the number of actual readings.','Omit all NA entries.'),
       num(defend?'What is the numerator for the sensitivity mean?':'What is the numerator for the observed mean?',defend?total:sum,'ppb',`The observations sum to ${sum}. Filling adds ${miss*assume} to the sum.`,'Separate measured values from replacements.'),
       choice(i,'How does the sensitivity mean compare with the observed mean?',['Higher','Lower','Equal'],status>0?0:status<0?1:2,`Compare ${total}/${length} with ${sum}/${data.length}.`,'Compare the replacement value with the average of the observations.'),
       num('In a fresh R session, what is the one-based source row of the first NA in this extract?',start+arr.indexOf(null)+1,'row','Start with the first printed row number, then count forward.','The first value is already at the starting row.'),
       ask(i+1,'Which statement belongs under the chart?','Report observed coverage and label the filled series hypothetical.','All dates were measured.','The fills are recovered readings.','The source is fixed. The fill is a modeling choice.','Keep assumptions visible.'));
   }
 });


 const countRules=['Rows','Observation IDs','Values','Distinct sites'];
 function tallyJoins(sample,outer,metric){
   const links=[];
   sample.forEach((readings,s)=>{
     if(!readings.length&&outer)links.push({s,n:0,v:null});
     readings.forEach((v,n)=>links.push({s,n:n+1,v}));
   });
   let sum=0;
   for(let j=0;j<links.length;j++){
     const r=links[j];
     r.counts=[true,r.n!==0,r.v!==null,!j||links[j-1].s!==r.s][metric];
     sum+=Number(r.counts);
   }
   return {links,sum};
 }
 machine(6,'SQL',{
   title:'Who made it into the report?',clip:'archives',
   goal:'Build an observatory report by changing the join and count expression. Test the denominator on a silent station, a missing value and a measured zero.',
   lines:['Three stations share a night sky.','One station sends no record.','A different record lacks a value.','Which rows does the report count?'],
   prediction:ask(1,'What is special about a reading of zero?', 'A value was recorded.','No observation row exists.','A join supplied a placeholder.','Zero is a value and contributes to COUNT(value).','Separate zero from NULL.'),
   reason:ask(2,'Why can a one-to-many join exaggerate station coverage?','One station appears on several rows.','Every station appears exactly once.','A join cannot keep an empty station.','A row count can count the same site repeatedly.','Track each station key after matching.'),
   controls:[ctrl('join','Station join',['LEFT JOIN','INNER JOIN']),ctrl('count','Aggregate',['COUNT(*)','COUNT(o.id)','COUNT(o.value)','COUNT(DISTINCT s.id)']),ctrl('extra','Quiet station',['No rows','One NULL','One zero'])],
   steps:[['Keep all stations and count rows with no quiet-site observations.',0,0,0],['Change to observation IDs.',0,1,0],
     ['Count measured values only.',0,2,0],['Add a measured zero at the quiet station.',0,2,2],
     ['Remove that reading and count distinct sites after an inner join.',1,3,0]],
   script:[[0,0,0],[0,1,0],[0,2,0],[1,3,0]],
   note:'For a baseline use SELECT COUNT(*) FROM stations s LEFT JOIN observations o ON o.site = s.id. Replace the join and count expression with the selected alternatives. A has values 0 and 4. B has one real observation with a NULL value. C is the quiet station. An empty slot has no observation ID. Filled markers contribute one to this count. A station contributes once to a distinct count.',
   task:'Which query preserves a silent station, and which count reports actual measured values? Compare an absent row, NULL and zero.',
   run({join,count,extra}){
     const data=tallyJoins([[0,4],[null],[[],[null],[0]][extra]],!join,count);
     return [data,[['Join',join?'INNER':'LEFT'],['Joined rows',data.links.length],['Counted unit',countRules[count]],['Result',data.sum]]];
   },
   diagram({links,sum,params}){
     return grid(3,i=>lane(34,101+i*87,132,60,'Site '+'ABC'[i],teal,links.some(l=>l.s===i)))+
       grid(links.length,j=>{
         const r=links[j],y=92+j*65,c=r.counts?teal:ice;
         return line(170,131+r.s*87,285,y+24,c,3)+lane(291,y,231,49,r.n?'ABC'[r.s]+r.n+' · '+(r.v??'NULL'):'No observation',c,r.counts,22)+
           text(608,y+32,r.counts?'+ 1':'Skip',c,22);
       })+text(400,410,(params.join?'Inner':'Left')+' · '+countRules[params.count]+' = '+sum,white,26);
   },
   guide:[num('There are two observations at A, one at B and none at C. What does COUNT(*) return after a station LEFT JOIN?',4,'rows','The left join adds one unmatched row for C.','Count every output row.'),
     num('A records zero and four, B records NULL and C has no readings. What is COUNT(o.value)?',2,'values','Both observations at A have measured values.','COUNT(expression) ignores NULL.')],
   brief(i,defend){
     const sites=3+i%12,idle=1+Math.floor(i/12)%(sites-1),live=sites-idle,extra=1+Math.floor(i/4)%11;
     const obs=live+extra,missing=1+Math.floor(i/5)%(obs-1),outer=(i+Number(defend))%2===0;
     const metric=defend?'COUNT(o.id)':'COUNT(o.value)';
     return report(`There are ${sites} stations including ${idle} with no observation. Every other station has one or more observations. One of those stations contributes ${extra} additional row${extra===1?'':'s'} above its first. All other reporting stations have exactly one. Observation IDs are never NULL. Exactly ${missing} observation${missing===1?' has':'s have'} a NULL value and one measured value is zero. Join stations s to observations o on station ID using a${outer?' LEFT JOIN':'n INNER JOIN'}. ${defend?'Audit activity coverage.':'Rebuild the measured-value report.'}`,
       num('How many stations submitted observations?',live,'sites','Subtract silent stations once.','A NULL observation still has an ID.'),
       num('How many rows does COUNT(*) count after this join?',obs+(outer?idle:0),'rows','Count one output per observation plus one per unmatched station only for LEFT JOIN.','The extra records expand their station.'),
       num('What does '+metric+' return?',defend?obs:obs-missing,defend?'IDs':'values','Observation IDs exclude unmatched outer rows. Values also exclude missing measurements.','A zero is measured.'),
       num('What does COUNT(DISTINCT s.id) return?',outer?sites:live,'sites','A left join represents every station. An inner join represents only reporting stations.','Count unique station keys, not observations.'),
       num(`Rerun the query on the same tables with ${outer?'an INNER':'a LEFT'} JOIN on station ID. What should COUNT(*) return?`,
         obs+(outer?0:idle),'rows','Log the join type and key. Switching between LEFT and INNER changes only the rows for stations without observations.',
         'Check which stations survive this join.'),
       ask(i,'Which ratio measures station participation?', 'Distinct reporting stations divided by all stations','All joined rows divided by all stations','Measured values divided by observation rows','Coverage counts stations rather than samples. Its denominator includes silent sites.','Use the same unit above and below the fraction.'));
   }
 });
 const restoreFaults=['Clean copy','Missing parent','Changed site','Swapped readings','Reversed order'];
 function restoreTest(keep,damage,repair){
   const source=[['East',0],['East',7],['West',4]],names=['East','West','Hill'];
   const sites=names.slice(0,keep?3:2),rows=source.map(([name,v],j)=>[j,names.indexOf(name),v]);
   if(!repair){
     if(damage===1)delete sites[0];
     if(damage===2)rows[1][1]=1;
     if(damage===3){rows[0][2]=7;rows[1][2]=0}
     if(damage===4)rows.reverse();
   }
   const copied=rows.map(([id,k,v])=>({id,k,v,name:sites[k],ok:sites[k]===source[id][0]&&v===source[id][1]}));
   const broken=copied.filter(r=>!r.name).length,exact=copied.filter(r=>r.ok).length;
   return {sites:seq(3,i=>sites[i]),copied,broken,exact,complete:exact===3&&names.every((n,j)=>n===sites[j])};
 }
 machine(7,'Databases',{
   title:'Bring back the night log',clip:'transfer',
   goal:'Split an archive into sites and observations. Rebuild a snapshot and decide whether it is safe to switch over.',
   lines:['Three stations share an archive.','One site has no observations.','A valid link can still be wrong.','Rebuild the archive and compare every field.'],
   prediction:ask(0,'Which site will be lost if we import only names in the observation log?','The site with no observations','A site that recorded zero','The one with two observations','An empty site leaves no observation row to import.','Which names are absent from that table?'),
   reason:ask(1,'Why rejoin a trial restore before using it?','A valid key can point to the wrong site.','A valid key proves the reading is correct.','A join always repairs a broken reference.','A link can resolve to an existing but unintended parent.','Compare with the original label for each ID.'),
   controls:[ctrl('keep','Build sites from',['Observation log','Site register']),ctrl('damage','First restore',restoreFaults),ctrl('repair','Current snapshot',['First restore','Retry from clean source'])],
   steps:[['Import only observed sites with a clean copy.',0,0,0],['Keep all sites from the register.',1,0,0],['Drop a parent from the restore.',1,1,0],['Instead, link one row to another valid site.',1,2,0],['Retry that migration from the clean source.',1,2,1]],
   script:[[1,0,0],[0,0,0],[1,2,0],[1,2,1]],
   note:'The site register pairs keys A, B, C with East, West, Hill. The source log has #1 East 0, #2 East 7 and #3 West 4. Store names once, then store observation ID, site key and reading. Check all three site records and reconstruct each log entry by ID. A retry copies the clean source again with the selected import rule. Order is immaterial.',
   task:'Find a restore that passes all reference checks and still changes a reading. Demonstrate a complete restore that also preserves the empty site.',
   run({keep,damage,repair}){
     const m=restoreTest(keep,damage,repair);
     return [m,[['Sites restored',m.sites.filter(Boolean).length],['Dangling links',m.broken],['Exact log rows',m.exact],['Full match',m.complete?'Yes':'No']]];
   },
   diagram({sites,copied,complete}){
     return grid(3,j=>lane(46,87+93*j,198,59,'ABC'[j]+' · '+(sites[j]||'Absent'),teal,!!sites[j]))+
       grid(3,j=>{
         const {id,k,v,name,ok}=copied[j],y=87+93*j,c=ok?teal:amber;
         return line(245,116+k*93,355,y+29,c,3)+lane(360,y,387,59,'#'+(id+1)+' · '+(name||'Broken link')+' · '+v+' · '+(ok?'Match':'Check'),c);
       })+text(400,407,complete?'Both tables match':'Hold the switch',complete?teal:amber,28);
   },
   guide:[num('East has two observations. If East is missing from the restored sites, how many observations have broken links?',2,'links','Both reference East.','Count child rows.'),
     ask(0,'Which change alone is harmless in this catalog?','Reversing row order','Removing the quiet site','Changing the key for #2','The comparison uses primary keys.','No display order is stored.')],
   brief(i,defend){
     const n=5+i%16,silent=1+(i>>4)%3,active=n-silent,k=2+((i>>4)%5),tail=1+((i>>4)%7);
     const m=active-2+k+tail,keep=!!(i%3),fault=(i+Math.floor(i/11)+(defend?2:0))%4;
     const errors=[0,k,1,2][fault],lost=Number(fault===1)+(keep?0:silent),pass=!errors&&!lost;
     return report(`The register lists ${n} sites including ${silent} quiet sites. Of the active sites, East sent ${k} readings, West sent ${tail} and each other active site sent one. IDs are unique. Build a site table from ${keep?'the complete register':'observed sites only'} and an observation table keyed by reading ID. ${defend?'Rehearse cutover after a second migration.':'Verify the test import.'} Keep every reading. ${['Reverse row order only.','Lose the East parent during restore.','Point one East record to West.','Exchange two different East values between their IDs.'][fault]} Compare against the full register and original log by key. A missing link fails its row.`,
       num('How many observation rows must be preserved?',m,'rows','Count East and West separately, then one per other active site.','Exclude quiet sites.'),
       num('How many sites are missing after restore?',lost,'sites','Check the import rule and any missing parent.','Include quiet sites when required.'),
       num('How many observation rows have a missing parent?',fault===1?k:0,'rows','Changing a reference to another existing key is not a missing parent.','Check each child key against the restored table.'),
       num('How many observations fail exact reconstruction?',errors,'rows','Count missing or different names and wrong values by observation ID.','Swapping two different values changes both rows.'),
       num('How many observations pass exact reconstruction?',m-errors,'rows','Subtract failed rows from the log size.','Ordering has no effect.'),
       choice(i,'What does this fixture justify?',['Accept this fixture only','Hold for a site register mismatch only','Hold for a log mismatch, even if other checks also fail'],pass?0:errors?2:1,'Both the register and the log must survive. One fixture cannot establish general correctness.','Check both tables independently.'));
   }
 });
 const starList=[47,23,11,65,18,39,80],sortedStars=starList.slice().sort((a,b)=>a-b);
 function starTrace(target){
   const linear=[],binary=[];
   for(const v of starList){linear.push(v);if(v===target)break}
   let lo=0,hi=6;
   while(lo<=hi){
     const m=(lo+hi)>>1,v=sortedStars[m];binary.push(v);
     if(v===target)break;
     if(v<target)lo=m+1;else hi=m-1;
   }
   return {linear,binary};
 }
 const indexResult=(a,b)=>a===b?2:a<b?0:1;
 const results=['Arrival order','Sorted index','Equal cost'];
 const probeRow=(a,trace,y,c)=>pins(a.length,54,y,92,8,(j,x,v,w)=>lane(x,v,w,58,a[j],c,trace.includes(a[j]),27));
 machine(8,'Data Structures',{
   title:'Find the faint star',clip:'index',
   goal:'Compare an arrival-order scan with a sorted index. Change the hot target and see when preparing a second index is worthwhile.',
   lines:['Which star keeps getting requested?','Check each record in arrival order.','A sorted index can skip records.','Does that saving cover the setup?'],
   prediction:ask(0,'If every request is for the first arrival, how many records will a successful scan inspect each time?', 'One','All seven','Zero','It can stop immediately after inspecting the matching key.','Include the match itself.'),
   reason:ask(1,'Why include setup when comparing indexes for a short run?', 'The savings may be smaller than setup.','A sorted index cannot find a missing key.','A scan must sort keys first.','A preprocessing cost can outweigh savings on a short batch.','Compare the full batch.'),
   controls:[ctrl('target','Requested key',['47','80','39','26 (absent)']),ctrl('batches','Identical requests',[1,2,4,8,16]),ctrl('setup','Sorted setup cost',[0,7,14])],
   steps:[['Start with one lookup of 47 and both indexes ready.',0,0,0],['Look for the last arrival, 80.',1,0,0],['Charge seven units for setup.',1,0,1],['Repeat the lookup four times.',1,2,1],['Try the missing star with that budget.',3,2,1]],
   script:[[0,0,0],[1,0,0],[1,0,1],[1,3,1]],
   note:'A scan starts at the first arrival. Binary search starts in the middle of the sorted array and keeps only the possible half, excluding the inspected item. Stop at a match or an empty search range. Each inspected record costs one unit. The stated one-time setup charge is synthetic. Each request starts over without caching. Lit keys are inspected during one search.',
   task:'Find a batch where setup reverses the winner. Then change only the target to favor a scan. Report total units, not elapsed time.',
   run({target,batches,setup}){
     const key=[47,80,39,26][target],n=1<<batches,data=starTrace(key);
     const a=data.linear.length*n,b=data.binary.length*n+7*setup;
     return [{...data,key,a,b},[['Found',starList.includes(key)?'Yes':'No'],['Scan units',a],['Sorted units',b],['Cheaper',results[indexResult(a,b)]]]];
   },
   diagram({linear,binary,key,a,b}){
     return text(54,105,'Scan for '+key+'  ·  '+linear.length+' probes',teal,24,'start')+
       probeRow(starList,linear,126,teal)+
       text(54,247,'Binary search  ·  '+binary.join(' → '),amber,24,'start')+
       probeRow(sortedStars,binary,268,amber)+
       text(400,405,'Batch cost  ·  '+a+' vs '+b+' units',white,27);
   },
   guide:[num('In arrival order 47, 23, 11, 65, 18, 39, 80, how many records must a scan check to rule out 26?',7,'probes','An unsorted scan cannot rule out an unseen record.','Check the last record too.'),
     num('The sorted array is 11, 18, 23, 39, 47, 65, 80. How many probes does binary search use to find 80?',3,'probes','Check 39 then 65 then 80.','Halve the remaining range after each miss.')],
   brief(i,defend){
     const j=i%8,key=[47,23,11,65,18,39,80,26][j],n=1+(Math.floor(i/8)%16),s=3+9*(i>>7)%18+i%3;
     const {linear,binary}=starTrace(key),other=defend?(key===47?80:47):key,after=starTrace(other);
     const a=n*linear.length,b=s+n*binary.length,newA=a+after.linear.length,newB=b+after.binary.length;
     return report(`Arrival array [47, 23, 11, 65, 18, 39, 80]. Sorted array [11, 18, 23, 39, 47, 65, 80]. First batch includes ${n} fresh ${n===1?'search':'searches'} for ${key}. Each probe costs one unit, including a match. Scan from the start or halve the sorted range around its middle, removing the probe. Index setup costs ${s} units once for the sorted array only. No cache. Then add one request for ${other} without rebuilding.`,
       num('How many probes does one first-batch scan use?',linear.length,'probes','Read in arrival order until a match or exhaustion.','A miss checks all records.'),
       num('How many probes does one first-batch binary search use?',binary.length,'probes','The path is '+binary.join(' → ')+'.','Start at 39.'),
       num('What is the first batch scan cost?',a,'units','Multiply probes by requests.','Scan setup is free.'),
       num('What is the first batch sorted cost including setup?',b,'units','Pay setup once and repeat the probe cost.','Count the fixed charge once.'),
       num('Replay both batches with a single index build. What total cost should the sorted search report?',newB,'units',
         'Log the setup charge and probe paths. The extra lookup follows '+after.binary.join(' → ')+'.','Reuse the index.'),
       choice(i,'Which option is cheaper over both batches?',results,indexResult(newA,newB),'Compare '+newA+' with '+newB+' units including the last lookup.','The final query may change the result.'));
   }
 });
 const scopeSlots=[[0,5],[0,9],[5,11],[9,16],[11,16]];
 function telescopePlan(scores,n=5){
   const prefix=[{sum:0,path:''}],each=[];
   let until=0,greedy=0;
   for(let j=0;j<n;j++){
     const [start,stop]=scopeSlots[j];
     let pos=j;
     while(pos>0&&scopeSlots[pos-1][1]>start)pos--;
     const take={sum:prefix[pos].sum+scores[j],path:prefix[pos].path+'ABCDE'[j]};
     prefix.push(take.sum>prefix[j].sum?take:prefix[j]);
     if(until<=start){until=stop;greedy+=scores[j];each.push('ABCDE'[j])}
   }
   let best=0,valid=0;
   for(let mask=0;mask<1<<n;mask++){
     let stop=0,sum=0;
     for(let j=0;j<n;j++)if(mask>>j&1){
       if(scopeSlots[j][0]<stop){sum=-1;break}
       stop=scopeSlots[j][1];sum+=scores[j];
     }
     if(sum>=0){valid++;best=Math.max(sum,best)}
   }
   return {scores,n,prefix,valid,best,greedy,first:each.join(''),...prefix[n]};
 }
 machine(9,'Algorithms',{
   title:'A night in five windows',clip:'planner',
   goal:'Maximize research points without booking two observations at once. Test a scheduling rule against every small schedule.',
   lines:['Five windows compete for one telescope.','The first to finish looks tempting.','A longer view might earn more.','Check every possible schedule.'],
   prediction:ask(1,'Which two windows can share the telescope?', 'One ends when the other starts.','One starts inside the other.','Both have the same start and positive length.','The first instant after a window is free.','No changeover time is required.'),
   reason:ask(2,'Why can we reuse the best earlier compatible schedule when taking a window?', 'Replacing an inferior prefix improves the score without overlap.','The first window is always required.','Every window has the same reward.','An optimal schedule with that last window must have an optimal compatible prefix.','Hold the last observation fixed.'),
   controls:[ctrl('long','Window B points',[2,5,9,13]),ctrl('late','Window D points',[1,5,10]),ctrl('stop','Consider through',['A','B','C','D','E'])],
   steps:[['Use all windows with B worth two and D worth one.',0,0,4],['Increase B to nine.',2,0,4],['Now make D worth ten.',2,2,4],['Inspect the best prefix through C.',2,2,2],['Return to all five and verify the exhaustive score.',2,2,4]],
   script:[[0,0,4],[0,0,2],[2,2,3],[2,2,4]],
   note:'Scores add. Labels show points. Time runs from 0 to 16. Windows are ordered by end time with D before E. Endpoints may touch. The earliest-finish rule accepts every window that fits. For the best score, either skip the latest window or add its points to the best prefix ending by its start. On a tie skip it. Compare with all subsets, including the empty one.',
   task:'Change rewards until earliest finish loses. Check the last step by comparing the best schedule without E to the best through C plus E.',
   run({long,late,stop}){
     const m=telescopePlan([3,[2,5,9,13][long],4,[1,5,10][late],3],stop+1);
     return [m,[['Earliest finish',m.first+' · '+m.greedy],['Best prefix',m.path+' · '+m.sum],['Legal subsets',m.valid],['Best by enumeration',m.best]]];
   },
   diagram({scores,n,path,greedy,sum}){
     return grid(5,j=>text(96+j*152,96,j*4,ice,21))+
       grid(5,j=>{
         const [a,b]=scopeSlots[j],x=96+38*a,c=path.includes('ABCDE'[j])?teal:ice;
         return lane(x,111+j*49,(b-a)*38,43,'ABCDE'[j]+' · '+scores[j],c,j<n,22);
       })+text(400,405,'Earliest '+greedy+'   /   Best '+path+' · '+sum,white,27);
   },
   guide:[num('A ends at 5. C runs from 5 to 11. E starts at 11. With points 3, 4 and 3, what does ACE earn?',10,'points','Touching endpoints are allowed, so all three fit.','Add the points.'),
     num('If B from 0 to 9 earns 9 and D from 9 to 16 earns 10, by how much does BD exceed the 10 points from ACE?',9,'points','Nineteen points exceed ten by nine.','Compare both sums.')],
   brief(i,defend){
     const v=[1+i%4,2+((i>>2)%8),2+((i>>5)%8),1+(i*3)%10,1+Math.floor(i/5)%9],m=telescopePlan(v);
     const swap=defend?3:4,price=2+(i%13),alt=v.slice();alt[swap]=price;
     const other=telescopePlan(alt),z=m.prefix;
     return report(`Telescope slots A 0–5, B 0–9, C 5–11, D 9–16, E 11–16. Points in that order are ${v.join(', ')}. Touching is allowed. Earliest finish scans A through E and accepts each fit. Prefix optimization chooses the larger of skipping the final slot and taking it with the best earlier compatible prefix. Skip on a tie. Then change only ${'ABCDE'[swap]} to ${price} points.`,
       num('What does earliest finish earn before the change?',m.greedy,'points','A, C and E fit in that order.','Use the original scores.'),
       num('Before the change, what is the best score through C?',z[3].sum,'points','Compare B alone with A plus C.','C overlaps B.'),
       num('Before the change, what is the best score through D?',z[4].sum,'points','Taking D permits A or B before it. Skipping D leaves the best through C.','Compare the two branches.'),
       num('Before the change, what does exhaustive optimization gain over earliest finish?',m.best-m.greedy,'points','The best through D competes with the best through C plus E.','Subtract the shortcut score.'),
       num('Rerun the prefix optimization with the revised reward. What best total should it return?',other.sum,'points',
         'Keep the same windows and tie rule. With the revised points, the winning schedule is '+other.path+'.',
         'Update every prefix affected by that reward.'),
       ask(i,'What makes the two-branch argument exhaustive?', 'Every valid schedule either includes or omits the final window.','Every best schedule uses the first window.','Checking one example proves the rule for any size.','The two cases cover every schedule. An included final window leaves only a compatible earlier prefix.','Split on the last decision.'));
   }
 });
 function ellipseRun(e,n){
   // One normalized half period. Each kick reuses the last acceleration.
   const h=Math.PI/n,track=[[1-e,0]];
   let x=1-e,y=0,u=0,v=Math.sqrt((1+e)/(1-e)),acc=1/x**3;
   for(let k=0;k<n;k++){
     u-=.5*h*x*acc;v-=.5*h*y*acc;
     x+=h*u;y+=h*v;
     acc=Math.hypot(x,y)**-3;
     u-=.5*h*x*acc;v-=.5*h*y*acc;
     track.push([x,y]);
   }
   return {e,n,x,y,u,v,track,cost:n+1,error:Math.hypot(x+1+e,y)};
 }
 const ellipsePath=(points,x,y,z,col)=>`<polyline points="${points.map(([a,b])=>[fmt(x+a*z),fmt(y-b*z)].join(',')).join(' ')}" stroke="${col}" stroke-width="4" fill="none"/>`;
 const runVerdict=['Use the coarse run','Use the fine run','Neither run qualifies'];
 machine(10,'Scientific Computing',{
   title:'A moon at closest approach',clip:'solver',
   goal:'Simulate half an orbit. Check the final position against the analytic far point and find out what accuracy costs when the orbit stretches.',
   lines:['A moon sweeps past its planet.','Gravity changes fastest near the planet.','Try more steps over the same arc.','Compare the miss and the cost.'],
   prediction:ask(1,'Which is the fairer convergence check?', 'Halve the time step over the same duration.','Stop the refined run halfway through.','Change the starting speed between runs.','The two runs should solve the same initial value problem.','Change only resolution.'),
   reason:ask(2,'Why test several eccentricities?', 'A setting that works on a circle can fail on a stretched orbit.','A circle always needs more steps.','Every orbit has the same speed at closest approach.','The force varies rapidly near a close approach.','Consider where acceleration is greatest.'),
   controls:[ctrl('shape','Eccentricity',[0,0.2,0.4,0.5]),ctrl('level','Equal time steps',[8,16,32,64,128]),ctrl('limit','Allowed miss',[0.01,0.05,0.1])],
   steps:[['Run eight steps on a circle with a 0.01 limit.',0,0,0],['Refine to sixty-four steps.',0,3,0],['Stretch to eccentricity 0.4.',2,3,0],['Check the same run against 0.05.',2,3,1],['Return to 0.01 and double the steps.',2,4,0]],
   script:[[2,2,0],[3,0,0],[3,2,0],[3,4,0]],
   note:'In units with GM and semimajor axis both one, a test moon starts at (1 − e, 0) with upward speed √((1 + e)/(1 − e)). At time π it should reach (−1 − e, 0). Velocity Verlet gives half a velocity kick, a full drift, then a half kick using the new gravity. Acceleration points inward with magnitude 1/r². Reuse it between steps. Miss is the endpoint distance. The planet and moon icons are enlarged.',
   task:'Find a setting that meets a 0.01 limit for the circle and fails for a stretched orbit. Refine the same case and check the cost. Does a short test settle long-term stability?',
   run({shape,level,limit}){
     const m=ellipseRun([0,.2,.4,.5][shape],8<<level),tol=[.01,.05,.1][limit];
     const prev=ellipseRun(m.e,m.n/2);
     return [{...m,tol},[['End miss',m.error.toFixed(5)],['Prior miss',prev.error.toFixed(5)],['Gravity calls',m.cost],['Within limit',m.error<=tol?'Yes':'No']]];
   },
   diagram({e,x,y,track,n}){
     const exact=seq(91,j=>[Math.cos(Math.PI*j/90)-e,Math.sqrt(1-e*e)*Math.sin(Math.PI*j/90)]);
     const z=Math.min(222,252/Math.max(...track.map(([a,b])=>Math.abs(b)))),cx=400+e*z,cy=342;
     return ellipsePath(exact,cx,cy,z,teal)+ellipsePath(track,cx,cy,z,amber)+
       dot(cx,cy,17,ice)+dot(cx-(1+e)*z,cy,10,teal)+dot(cx+x*z,cy-y*z,7,amber)+
       text(400,410,'Exact arc in mint  /  '+n+' steps in gold',white,24);
   },
   guide:[num('If each new step needs one new acceleration after a single initial call, how many calls do 32 steps cost?',33,'calls','Count the starting acceleration as well.','Add one to the step count.'),
     ask(1,'What does the prior miss represent?', 'The endpoint error with half as many steps','The distance to the planet','A long-term error guarantee','Both runs end at the same time.','Compare two resolutions.')],
   brief(i,defend){
     const ec=3+(i%16)*3,n=12+2*((i>>4)%16),e=ec/100;
     const a=Math.round(ellipseRun(e,n).error*1e5),b=Math.round(ellipseRun(e,2*n).error*1e5);
     const tol=[a+1,Math.floor((a+b)/2),b-1][(i+Number(defend))%3],budget=(i%5<2?n:2*n)+1;
     const ok=a<=tol?0:b<=tol&&2*n+1<=budget?1:2;
     return report(`A half orbit starts at closest approach. Eccentricity is ${ec} hundredths. Semimajor axis and GM are one. The far point has x = −(1 + e), y = 0. Two velocity Verlet runs use ${n} and ${2*n} steps. Endpoint misses in units of 0.00001 are ${a} and ${b}, rounded for grading. Each separate run uses one initial gravity call plus one per step. Choose the cheapest single run meeting both limits, at most ${tol} miss units and ${budget} calls. ${defend?'Audit the cost of reproducing both runs.':'Check the cost of refinement.'}`,
       num('What is the exact far distance from the planet in hundredths?',100+ec,'hundredths','Use the magnitude of the negative coordinate.','Add eccentricity to one.'),
       num('How many gravity calls does the fine run require?',2*n+1,'calls','Pay for the first acceleration before stepping.','Count the fine steps plus one.'),
       num('By how many printed units does refinement reduce the miss?',a-b,'units','Subtract the fine miss from the coarse miss.','Use the rounded figures.'),
       choice(i,'Which run should be selected?',runVerdict,ok,'Check both bounds, starting with the cheaper run.','The limits include equality.'),
       num(defend?'How many calls to repeat both runs separately?':'A second team repeats both step counts. How many more gravity calls should its fine run use than its coarse run?',
         defend?3*n+2:n,'calls','Record one initial call for each independent run and one call per step. '+(defend?'Add the two costs.':'Subtract the coarse cost from the fine cost.'),
         'Keep the two start costs distinct.'),
       ask(i,'What can be concluded?', 'This comparison tests one half orbit and this starting state.','Long-term stability is proven.','The same error holds at any eccentricity.','A shorter step test on one trajectory cannot bound all future errors.','Keep the evidence within the tested interval.'));
   }
 });
 // Artificial Intelligence. Tiny published fixtures keep the search,
 // evaluation, update and retrieval decisions inspectable on a phone.
 function scopeSearch(a,b,c,d,hA,hB){
   const f=[a+hA,b+hB],first=Number(f[1]<f[0]),routes=[a+c,b+d];
   // Path tree. A complete observation wins a tie over another partial setup.
   const both=f[1-first]<routes[first],chosen=both&&routes[1-first]<routes[first]?1-first:first;
   return {f,first,both,chosen,routes,cost:routes[chosen],pops:3+Number(both),optimal:Math.min(...routes)};
 }
 const searchModels=['Uniform cost','Lower bound','Inflated B'],dishRates=[1,4,8];
 machine('U07-P01','Search and Planning',{
   title:'Before the sky closes',clip:'nightshift',
   goal:'Point the telescope through one calibration and one scan. Compare search effort with an exact baseline and find a misleading estimate.',
   lines:['Two calibrations lead to the same target.','Setup consumes part of the night.','Estimate the scan time still ahead.','Will the shortest plan finish in time?'],
   prediction:ask(1,'What should a planning cost include?', 'The calibration and its required scan','Calibration only','The predicted scan twice','The complete path pays both actual costs once.','An estimate orders the search.'),
   reason:ask(2,'Why might an inflated estimate hide a faster plan?', 'A slower goal may be selected before that setup.','The scan really takes longer when predicted.','Uniform cost never checks a goal.','A remaining-cost estimate above the truth can delay a better branch.','Which frontier item leaves first?'),
   controls:[ctrl('rule','Ordering',searchModels),ctrl('scan','B scan in minutes',dishRates),ctrl('time','Minutes available',[4,6,10])],
   steps:[['Run uniform cost with a one-minute B scan and four minutes available.',0,0,0],['Use the lower bound.',1,0,0],['Inflate the B estimate.',2,0,0],['Keep the estimate and allow six minutes.',2,0,1],['Restore the lower bound and set an eight-minute B scan.',1,2,1]],
   script:[[0,0,0],[0,0,1],[1,0,0],[2,0,0]],
   note:'A takes 1 minute to set up and 5 to scan. B takes 3 to set up. Its scan is adjustable. The frontier removes the smallest elapsed time plus estimate. Ties favor a finished scan, then A among setups. A goal has estimate zero. Stop on removing a goal. Count the start and goal as removals. Uniform cost estimates zero. Lower bounds use 4 for A and 1 for B. Inflated B uses 4 and 9. Check the deadline afterward.',
   task:'Find a deadline the lower bound meets and inflated B misses. Compare time and removals with uniform cost. Change the real B scan and retest.',
   run({rule,scan,time}){
     const h=[[0,0],[4,1],[4,9]][rule],b=dishRates[scan],budget=[4,6,10][time],m=scopeSearch(1,3,5,b,...h);
     return [{...m,b,h,budget},[['Plan','AB'[m.chosen]+' · '+m.cost+' min'],['Removals',m.pops],['Fastest',m.optimal+' min'],['Deadline',m.cost<=budget?'Met':'Missed']]];
   },
   diagram({b,h,f,routes,first,both,chosen}){
     return text(145,109,'Setup',ice,22)+text(402,109,'Time + estimate',ice,22)+text(654,109,'Actual total',ice,22)+
       grid(2,j=>{
         const y=138+102*j,g=j?3:1,c=j===chosen?teal:amber;
         return lane(42,y,202,64,'AB'[j]+' · '+g+' min',c,j===first||both)+lane(273,y,258,64,g+' + '+h[j]+' = '+f[j],c,j===first)+
           lane(561,y,188,64,g+' + '+(j?b:5)+' = '+routes[j],c,j===chosen);
       })+text(400,382,'First setup '+'AB'[first]+'   /   Selected '+'AB'[chosen],white,25);
   },
   guide:[num('Which total in minutes is faster, A at 1 + 5 or B at 3 + 1?',4,'min','B costs four minutes in total.','Compare full paths.'),
     ask(1,'B needs one more minute. Is nine a valid lower bound?', 'No, it exceeds the cost.','Yes, because setup is over.','Only if A also costs nine.','The bound concerns the remaining cost on B itself.','Compare one and nine.')],
   brief(i,defend){
     const a=1+(i>>2)%8,b=1+i%8,c=2+(i>>5)%8,d=1+(i*3)%9,h=c-1,k=defend?d+4:d-1;
     const m=scopeSearch(a,b,c,d,h,k),base=scopeSearch(a,b,c,d,0,0);
     return report(`Two sequences reach the same target. Times in minutes for preparation and scan are ${a} and ${c} for A, then ${b} and ${d} for B. Remove smallest elapsed plus estimate. For A and B use estimated remaining times ${h} and ${k} respectively after preparation. Ties prefer a goal, then A among setups. Goal estimates are zero. Stop on removing a goal. Count removals including start and goal. The baseline uses zero estimates.`,
       num('What is the smallest achievable total time?',m.optimal,'min','Take the smaller complete path sum.','Ignore estimates here.'),
       num('What priority is assigned to the B setup?',m.f[1],'min','Add elapsed preparation to estimated scan.','Select the B estimate.'),
       num('What is the actual duration of the returned plan?',m.cost,'min','The search chooses '+'AB'[m.first]+' first and returns '+'AB'[m.chosen]+'.','Compare that first total with the other setup priority.'),
       num('By how many minutes does the returned plan exceed the optimum?',m.cost-m.optimal,'min','Compare actual totals.','A tie costs nothing extra.'),
       num('Rerun the baseline with zero estimates and the same tie rule. How many removals should appear in the log?',base.pops,'removals',
         'Log the start, the first setup, a second setup only if cheaper than the available goal, then the goal.','Finished plans win ties.'),
       choice(i,'Which estimate is too high?',['Neither','Only B','Only A'],defend?1:0,'A lower bound cannot exceed the actual remaining scan time.','Compare each estimate with its own scan.'));
   }
 });
 const plates=[
   [[2,1,1],[4,0,0],[5,0,1],[7,1,0],[8,0,1],[9,0,1]],
   [[2,1,0],[4,0,0],[5,0,1],[7,1,1],[8,1,1],[9,1,1]]
 ];
 function plateEval(plates,tree){
   const pred=plates.map(([s,flag])=>+(tree&&flag?s<4:s>=5));
   const fp=pred.filter((v,j)=>v>plates[j][2]).length,fn=pred.filter((v,j)=>v<plates[j][2]).length;
   return {pred,fp,fn};
 }
 machine('U07-P02','Machine Learning',{
   title:'Rings in the survey',clip:'survey',
   goal:'Audit two frozen classifiers on unseen sky plates. Distinguish false alarms from misses and apply a preset rule for rejecting a model.',
   lines:['Our guide flags possible rings.','A second rule uses glare.','Check both on unseen plates.','Does the advantage survive a new station?'],
   prediction:ask(0,'Which plates belong in the final check?', 'Previously unseen plates from the target survey','Only plates the model labels correctly','Only the examples used to choose the rules','A held-out audit limits reuse of the same evidence.','Think about what informed model selection.'),
   reason:ask(1,'Why track misses and false alarms separately?', 'They can impose different costs.','A false alarm proves a ring exists.','Misses count only in training.','A missed ring and a wasted follow-up affect this survey differently.','Consider the consequences of an error.'),
   controls:[ctrl('station','Held-out station',['Mesa','Valley']),ctrl('tree','Frozen rule',['Score only','Glare branch']),ctrl('penalty','Miss penalty',[1,2,4])],
   steps:[['Check the score rule at Mesa with equal costs.',0,0,0],['Compare the glare branch.',0,1,0],['Keep that branch at Valley.',1,1,0],['Price each miss at four units.',1,1,2],['Retest the score rule there.',1,0,2]],
   script:[[0,0,0],[0,1,0],[0,1,1],[1,1,1]],
   note:'Synthetic plates with independent ring labels. The simple rule flags scores of five or more. The complex rule uses that cutoff except on plates marked G for glare, where it flags only scores below four. An alarm on a negative costs one unit. A missed positive costs the selected penalty. The preset failure threshold is more than three cost units per six plates. Neither rule changes after seeing labels.',
   task:'Check the same two models at both stations. Identify which individual mistakes reverse the ranking. Report both stations even if one performs poorly.',
   run({station,tree,penalty}){
     const samples=plates[station],m=plateEval(samples,tree),cost=m.fp+(1<<penalty)*m.fn;
     return [{...m,samples,cost},[['False alarms',m.fp],['Misses',m.fn],['Total loss',cost],['Audit',cost>3?'Reject':'Within limit']]];
   },
   diagram({pred,samples}){
     const tags=['Score','Known','Flagged','Result'];
     return grid(4,j=>text(33,137+77*j,tags[j],ice,22,'start'))+
       pins(6,159,99,92,9,(j,x,y,w)=>{
         const [s,g,label]=samples[j],value=pred[j],ok=value===label;
         return lane(x,y,w,57,s+(g?' G':''),ice)+lane(x,y+77,w,57,label?'Ring':'None',teal,!!label,20)+
           lane(x,y+154,w,57,value?'Yes':'No',teal,!!value,20)+lane(x,y+231,w,57,ok?'OK':value?'Alarm':'Miss',ok?teal:amber,true,19);
       });
   },
   guide:[num('On a glare plate with score 7 and a real ring, the glare branch gives a negative. How many miss units at a penalty of four?',4,'units','There is one missed ring.','Charge the miss, not the alarm rate.'),
     ask(2,'Which follow-up supports an independent performance claim after revising the rule?', 'Freeze the revision, then collect a fresh audit set.','Optimize until every audit label is correct.','Discard plates with glare.','Tuning on the audit turns it into development data.','Keep a final check separate.')],
   brief(i,defend){
     const a=1+i%8,b=(i>>3)%4,c=(i>>5)%8,d=1+(i*3)%5,p=defend?4:2,limit=4+(i%13);
     const s=a+p*b,t=c+p*d;
     return report(`Two frozen rules are tested on the same 40 held-out survey plates, including 20 true rings. False alarms and misses total ${a} and ${b} respectively for the simple rule, ${c} and ${d} for the glare tree. A false alarm costs one, a miss costs ${p}. A model fails above ${limit} units. This audit is final. The goal is to minimize cost among passing rules. Favor the simpler model on ties.`,
       num('How many true rings did the simple rule detect?',20-b,'rings','Subtract missed positives from the known positives.','False alarms were never true rings.'),
       num('How many negative plates did the tree correctly reject?',20-c,'plates','There are twenty negatives in the audit.','Remove false alarms.'),
       num('How many units does the simple rule cost?',s,'units','Weight each miss, then add false alarms.','Multiply misses only.'),
       num('How many units does the glare tree cost?',t,'units','Use the same weights for both rules.','Include the false alarms.'),
       choice(i,'Which deployment decision follows the preset rule?',['Simple rule','Glare tree','Reject both'],Math.min(s,t)>limit?2:s<=t?0:1,'Compare against the limit first. A tie goes to the simpler rule.','Equality with the limit passes.'),
       ask(i,'How should these results be reported?', 'Give both error types and the audit population.','Claim identical accuracy on every survey.','Retune on these labels and report that score as independent.','Error costs and the population define what this evaluation can support.','Distinguish observed performance from future claims.'));
   }
 });
 const pairedBits=[[0,0],[0,1],[1,0],[1,1]];
 function headFit(start,rate,n,scale=1){
   const features=pairedBits.map(([a,b])=>[Math.max(0,a-b),Math.max(0,b-a)]);
   const signals=features.map(([a,b])=>a+b);
   const target=pairedBits.map(([a,b])=>a===b?0:scale);
   const loss=w=>signals.reduce((s,x,i)=>s+(w*x-target[i])**2,0)/8;
   const gradient=w=>signals.reduce((s,x,i)=>s+(w*x-target[i])*x,0)/4;
   const g=gradient(start),delta=.125,check=(loss(start+delta)-loss(start-delta))/(2*delta);
   let w=start;
   for(let j=0;j<n;j++)w-=rate*gradient(w);
   return {features,target,g,check,w,scores:signals.map(x=>x*w),loss:loss(w),
     correct:signals.filter((x,j)=>Number(w*x>=scale/2)===Number(target[j]>0)).length};
 }
 machine('U07-P03','Neural Networks',{
   title:'One light or two?',clip:'junction',
   goal:'Train a readout for a two-switch pattern. Test the gradient independently and compare with a linear decision rule on all four inputs.',
   lines:['One lit switch means a signal.','Two together should stay quiet.','Train a weight on hidden features.','Does the gradient check agree?'],
   prediction:ask(1,'Which pattern should the detector accept?', 'Exactly one active input','Any pair with at least one active input','Both inputs active','The two inputs must disagree.','Count how many switches are lit.'),
   reason:ask(0,'Why check the gradient before the first update?', 'A sign mistake can send the weight uphill.','Every learning rate must work.','The check predicts performance on new data.','The derivative controls the update direction.','Compare with nearby losses.'),
   controls:[ctrl('init','Initial weight',[0,-1,2]),ctrl('eta','Learning rate',[1,2,4]),ctrl('updates','Training steps',[0,1,2,3])],
   steps:[['Inspect weight zero before training at rate one.',0,0,0],['Apply one update.',0,0,1],['Try rate two from the same start.',0,1,1],['Try rate four from zero.',0,2,1],['At rate four, take a second step.',0,2,2]],
   script:[[0,0,0],[0,0,1],[0,1,1],[0,2,2]],
   note:'Use switches a,b. Two fixed ReLU units keep the positive parts of a − b and b − a. Score = weight × sum of units. Train only this shared readout on all four inputs. Loss is half the mean squared error against zero or one. Update by subtracting rate × derivative. Check the initial derivative using losses at ±0.125 from the start, divided as a difference by 0.25. Flag scores at least 0.5. The baseline flags a + b at least 1, correct on three rows.',
   task:'Find a step that classifies every input but still has nonzero loss. Then make the loss zero. Which step size makes the weight alternate?',
   run({init,eta,updates}){
     const m=headFit([0,-1,2][init],1<<eta,updates);
     return [m,[['Initial derivative',m.g],['Difference check',m.check],['Final weight',m.w],['Final loss',m.loss],['Correct vs linear',m.correct+' vs 3']]];
   },
   diagram({scores,target,features}){
     return pins(4,56,82,156,21,(j,x,y,w)=>{
       const bit=pairedBits[j],ok=Number(scores[j]>=.5)===target[j];
       return box(x,y,w,259,'#0c2035',ok?teal:amber,19)+
         grid(2,k=>dot(x+47+k*62,y+44,18,bit[k]?amber:'#31455a'))+
         text(x+w/2,y+113,features[j].join('    ·    '),ice,24)+
         text(x+w/2,y+171,String(scores[j]),white,25)+
         text(x+w/2,y+222,ok?'Match':'Miss',ok?teal:amber,23);
     })+text(400,399,'Inputs  /  hidden units  /  score  /  decision',white,23);
   },
   guide:[num('At inputs 1 and 1 both signed differences are zero. What is the output score for any finite weight?',0,'score','Both fixed units output zero.','The readout has no bias.'),
     num('Start at zero. The gradient is −0.5. With rate 2, what is the next weight?',1,'weight','Subtract twice a negative half.','Apply the sign carefully.')],
   brief(i,defend){
     const k=2+i%16,start=1+(i>>4)%16,rate=defend?4:1,m=headFit(start,rate,1,k),dd=.125;
     const cost=w=>(w-k)**2/4;
     return report(`Train one shared readout on four binary pairs. Its feature is 1 when the inputs differ and 0 otherwise. Target is ${k} when they differ, zero otherwise. With weight w, score is w times the feature. Half the mean squared error is (w − ${k})² / 4. Start at ${start}. Lower and upper losses at offsets of ±0.125 are ${cost(start-dd)} and ${cost(start+dd)}. Subtract rate ${rate} times the gradient once. Scores at least ${k/2} count as positive. Baseline flags any nonzero pair.`,
       num('How many of the four input pairs have a positive target?',2,'pairs','Only 01 and 10 differ.','Count the two possible orders.'),
       num('What is the derivative of the loss at the start?',m.g,'slope','Half of the starting weight minus half of the target height.','Differentiate the square.'),
       num('What centered slope do the printed losses give?',m.check,'slope','Divide upper minus lower by 0.25.','The two offsets span twice 0.125.'),
       num('What is the updated weight?',m.w,'weight','Subtract the scaled gradient from the starting weight.','Keep the sign of the derivative.'),
       num('A second team tests the saved detector after one update. How many pairs should it classify correctly?',m.correct,'pairs',
         'Record the updated weight and the cutoff. Equal pairs score zero. Differing pairs score the new weight.',
         'The cutoff includes equality.'),
       choice(i,'Against the baseline, how does classification compare?',['More correct','Fewer correct','Same count'],m.correct>3?0:1,'The baseline also flags 11. It gets three of four right. This says nothing about a larger task.','Compare the counts on identical inputs.'));
   }
 });
 const referenceRims=[[10,12,9,11],[8,9,11,13]];
 function rimCheck(scene,light,filter){
   const ref=referenceRims[scene],raw=light===0?[0,1,-1,0]:light===1?[0,4,0,-4]:[-3,0,3,0];
   const off=raw.map((d,k)=>filter?(Math.sign(d)+[1,0,-1,0][(k+scene)%4]):d);
   const measured=ref.map((x,k)=>x+off[k]),errors=off.map(Math.abs);
   return {ref,measured,errors,worst:Math.max(...errors),mean:errors.reduce((s,n)=>s+n,0)/4};
 }
 const rimCompass=['North','East','South','West'];
 machine('U07-P04','Computer Vision',{
   title:'Where is the crater rim?',clip:'rims',
   goal:'Compare an estimated crater boundary with four expert marks. Recheck it under a change of illumination without moving the crater.',
   lines:['A long shadow crosses this crater.','The rim stays put.','Measure the boundary in four directions.','Does the detector follow the shadow?'],
   prediction:ask(1,'Which quantity should the same viewpoint preserve when only the light moves?', 'The physical rim position','The length of the shadow','The brightest pixel','Lighting can change brightness and shadow length without shifting the ground.','Separate shape from illumination.'),
   reason:ask(2,'Why use absolute distances for localization?', 'Errors on opposite sides can otherwise cancel.','They reveal the cause of every error.','They turn four samples into a full contour.','Signed differences can average to zero even when both ends move.','Keep the size of each offset.'),
   controls:[ctrl('scene','Unseen terrain',['Shelf','Basin']),ctrl('light','Simulated lighting',['High sun','East shadow','South shadow']),ctrl('filter','Detector',['Intensity edge','Smoothed estimate'])],
   steps:[['Inspect the Shelf with high sun using the edge detector.',0,0,0],['Move the shadow east.',0,1,0],['Compare the smoothed estimate.',0,1,1],['Keep that estimate on the Basin.',1,1,1],['Move the shadow south.',1,2,1]],
   script:[[0,1,0],[0,0,0],[1,2,0],[1,2,1]],
   note:'These synthetic held-out cases use recorded detector outputs, not a live image filter. Measure distances in pixels from one fixed center to the north, east, south and west marks. Mint circles show reference points. Amber lines join the measured radii for orientation. Error is the absolute radial difference. The survey requires every sampled error to be at most two pixels. Unsampled arcs remain unknown.',
   task:'Find a lighting change that leaves the expert marks fixed but breaks the survey limit. Compare mean and worst errors, then repeat on the other terrain.',
   run({scene,light,filter}){
     const m=rimCheck(scene,light,filter);
     return [m,[['Reference N E S W',m.ref.join(' · ')],['Detected N E S W',m.measured.join(' · ')],['Mean miss',m.mean+' px'],['Worst miss',m.worst+' px'],['Four marks',m.worst<=2?'Pass':'Fail']]];
   },
   diagram({ref,measured,errors}){
     const spot=(a,j)=>[214+9*a[j]*walkBy[j][0],247-9*a[j]*walkBy[j][1]];
     return dot(214,247,151,'#203955')+grid(4,j=>line(214,247,...spot(ref,j),ice,1.5))+
       grid(4,j=>line(...spot(measured,j),...spot(measured,(j+1)%4),amber,4))+
       grid(4,j=>dot(...spot(ref,j),7,teal))+dot(214,247,5,white)+
       grid(4,j=>lane(418,102+76*j,315,55,rimCompass[j]+' · '+errors[j]+' px',errors[j]>2?amber:teal));
   },
   guide:[num('One reference lies 12 pixels east. The estimate lies 16 pixels east. What is the radial error?',4,'px','Subtract 12 from 16.','Measure from the same center.'),
     ask(2,'Each of the four marks is within one pixel. What follows?', 'The sampled marks pass.','The entire boundary is exact.','The detector works under all lighting.','Only the four sampled positions were checked.','Limit the claim to inspected points.')],
   brief(i,defend){
     const ref=seq(4,j=>9+(i+3*j)%7),diff=seq(4,j=>((i>>(2*j))%4)*(j%2?1:-1)),observed=ref.map((v,k)=>v+diff[k]);
     const repeat=diff.map((v,k)=>v+(defend?(k===0?-2:0):(k===1?2:0))),newObs=ref.map((v,k)=>v+repeat[k]),err=diff.map(Math.abs),flag=repeat.filter(n=>Math.abs(n)>2).length;
     return report(`Four sampled radii in pixels, ordered north, east, south, west. Reference [${ref.join(', ')}]. First lighting [${observed.join(', ')}]. Second lighting [${newObs.join(', ')}]. Only lighting changes. A scene passes if every sampled absolute radial error is at most two pixels. Treat the supplied reference as exact for this exercise.`,
       num('How many first-light marks have nonzero radial error?',err.filter(Boolean).length,'marks','Compare each initial value with the matching reference.','Use corresponding directions.'),
       num('What is the first-light mean absolute error?',err.reduce((a,v)=>a+v,0)/4,'px','Sum all four magnitudes and divide by four.','Include exact matches too.'),
       num('What is the worst first-light error?',Math.max(...err),'px','Find the largest absolute difference.','Use distances, not signed differences.'),
       num('How many second-light marks exceed the tolerance?',flag,'marks','A two-pixel error still passes.','Compare against the same reference.'),
       num('Recompute the largest absolute radial error under the second light. What should a reviewer get?',Math.max(...repeat.map(Math.abs)),'px',
         'Keep the reference fixed. Match the radii by direction and take the largest absolute difference.',
         'Recheck all four magnitudes.'),
       choice(i,'What is supported for the second light?',['All four sampled marks pass.','At least one sampled mark fails.','The entire contour is exact.'],flag?1:0,'No judgment is possible for the arcs between marks.','Count violations of the two-pixel limit.'));
   }
 });
 const moonFacts=[['Phobos','Mars'],['Deimos','Mars'],['Europa','Jupiter'],['Triton','Neptune']];
 const archiveQuery=['Phobos','Europa','Triton','Io','Deimos'];
 function scopeLookup(target,hidden,strict){
   const query=archiveQuery[target],live=moonFacts.map(([name,planet],j)=>({name,planet,j,show:j!==hidden-1,match:name===query}));
   const rank=live.filter(r=>r.show).sort((a,b)=>Number(b.match)-Number(a.match)||a.j-b.j);
   const row=rank[0],supported=row.match,answer=supported||!strict?row.planet:'Abstain';
   return {query,live,row,supported,answer};
 }
 machine('U07-P05','Natural Language Processing',{
   title:'Ask the moon archive',clip:'library',
   goal:'Build an offline guide with four credited records. Audit its citations, including a correct-looking answer whose evidence belongs to a different moon.',
   lines:['A visitor asks about a moon.','Which record supports the reply?','Hide a source and ask again.','Can the guide admit a gap?'],
   prediction:ask(1,'The question asks about Io. Only a record for Europa was found. What is supported about Io?', 'Nothing in that record','Everything it says about Europa','Any statement with the word moon','The retrieved record describes another object.','Check the subject before the answer.'),
   reason:ask(2,'Why inspect the citation even when the planet is correct?', 'A different moon could orbit that planet too.','Any correct reply proves retrieval succeeded.','A citation is always conclusive.','The answer may be right by coincidence.','Mars has multiple moons.'),
   controls:[ctrl('target','Which planet does it orbit?',archiveQuery),ctrl('hidden','Hide a record',['None',...moonFacts.map(r=>r[0])]),ctrl('strict','Answer policy',['First ranked','Require subject match'])],
   steps:[['Ask about Phobos in the full archive using first ranked.',0,0,0],['Hide Phobos. Keep the same question.',0,1,0],['Require a matching subject.',0,1,1],['Ask about Io with the full archive.',3,0,1],['Ask about Europa without changing policy.',1,0,1]],
   script:[[1,0,0],[0,0,0],[0,1,0],[0,1,1]],

   note:'The offline fact cards use Wikidata structured records under CC0. Each links a moon to the planet it orbits. The question uses a fixed template. Rank visible cards by exact moon match, then by card number. The permissive policy always returns the first result. The stricter policy answers only with a matching subject. This checks support within a small archive, independent of whether an unsupported guess happens to be true.',
   task:'Hide the Phobos card. Show how a guide can return Mars without support. Compare both policies on a moon outside the archive, then verify a supported reply.',
   run({target,hidden,strict}){
     const m=scopeLookup(target,hidden,strict);
     return [m,[['Asked about',m.query],['Top record',m.row.name],['Evidence',m.supported?'Matched':'No match'],['Reply',m.answer]]];
   },
   diagram({query,live,row,answer,supported}){
     return grid(4,j=>{
       const r=live[j],y=91+72*j,c=j===row.j?(supported?teal:amber):ice;
       return lane(39,y,366,54,(j+1)+' · '+(r.show?r.name+' → '+r.planet:'Hidden'),c,r.show,22);
     })+text(587,132,'Asked about',ice,23)+text(587,174,query,white,30)+
       text(587,241,'Top card '+(row.j+1),supported?teal:amber,24)+
       lane(443,270,292,62,answer,supported||answer==='Abstain'?teal:amber,true,25)+
       text(400,410,'Wikidata  ·  CC0  ·  four orbit records',ice,21);
   },
   guide:[ask(1,'A Phobos question returns Mars using only the Deimos record. What is the evidence status?', 'Unsupported for Phobos','Supported by the same planet name','Proof that Phobos does not orbit Mars','The card has the wrong subject.','Look for a Phobos statement.'),
     ask(0,'No card describes Io. What should a grounded guide say?', 'The archive lacks a matching record.','Io has no planet.','Use the nearest moon name.','Silence is different from a negative fact.','Report the limit of this source.')],
   brief(i,defend){
     const ok=2+i%8,miss=1+(i>>3)%4,extra=1+(i>>5)%8,hidden=1+i%ok,lucky=i%extra;
     const count=ok+miss+extra,known=ok+miss,returned=ok+extra;
     return report(`An offline guide faces ${count} questions. The archive supports ${known}. Retrieval finds a matching subject for ${ok} of those and no match for the rest. Outside the archive are the remaining questions (${extra}). A loose policy answers all questions in that outside group by guessing. The number of coincidentally true guesses is ${lucky}. Both policies answer every matched question correctly and abstain on missed in-archive questions. A strict policy also abstains outside the archive. ${defend?'Later, the number of matched questions whose evidence is removed is '+hidden+'.':'Later, recover all missed in-archive matches.'} No other retrieval changes.`,
       num('How many original questions lack a matching source even though the answer is in the archive?',miss,'questions','Subtract retrieved matches from questions with available evidence.','Work within the covered questions.'),
       num('How many answers did the loose guide issue originally?',returned,'answers','Count matched replies and all outside guesses.','Omit abstentions.'),
       num('How many loose replies originally lacked support?',extra,'replies','All outside questions triggered guesses.','Even a correct guess lacks evidence.'),
       num('How many original loose replies were factually correct despite missing support?',lucky,'replies','Coincidence does not supply a matching citation.','Count lucky guesses only.'),
       num('Replay the same questions with the revised archive matches. How many replies should the strict guide issue?',defend?ok-hidden:known,'answers',
         'Record the matches after the change. The strict guide replies once for each supported match.',
         'The original question count stays fixed.'),
       ask(i,'What best communicates this audit?', 'Report supported answers, unsupported answers and abstentions separately.','Count all abstentions as correct answers.','Count every true guess as supported.','Coverage and evidence quality are distinct.','Which replies have an actual matching source?'));
   }
 });
 const trails=[[0,1,0,0,1,0],[1,1,0,1,1,0],[0,0,1,0,0,0]];
 function roverPolicy(seed,bonus,trained){
   const runs=trails[seed].map(stone=>{
     const loop=trained&&bonus*3>(stone?0:8);
     const goal=!loop&&!stone;
     return {loop,goal,stone,score:loop?bonus*3:goal?8:0};
   });
   const score=runs.reduce((n,r)=>n+r.score,0),done=runs.filter(r=>r.goal).length;
   return {runs,score,done};
 }
 machine('U07-P06','Reinforcement Learning',{
   title:'When points mislead',clip:'relay',
   goal:'Compare a score-seeking rover with a fixed delivery rule on identical simulated terrain. Find a reward that increases points while reducing deliveries.',
   lines:['Our rover earns points at a beacon.','It can also deliver a sample.','Which policy earns the higher score?','Which one completes the mission?'],
   prediction:ask(1,'What should be counted separately from the reward?', 'Actual deliveries','Only the bonus points','The color of the beacon','A bonus can change score without advancing the objective.','What is the real mission?'),
   reason:ask(2,'Why evaluate both policies on the same six terrains?', 'Their outcomes then share the same obstacles.','Success becomes guaranteed.','Every future terrain is now represented.','Using paired trials controls which paths were blocked.','Change one policy while holding terrain fixed.'),
   controls:[ctrl('seed','Terrain seed',['Dawn','Noon','Dusk']),ctrl('price','Points per beacon visit',[0,1,2,3,4]),ctrl('trained','Policy',['Always deliver','Maximize reward'])],
   steps:[['Send the fixed rule at dawn with no bonus.',0,0,0],['Compare the reward policy.',0,0,1],['Pay two points for a visit.',0,2,1],['Pay three for a visit.',0,3,1],['Use the same high bonus at noon.',1,3,1],['Switch to the fixed rule with that same seed.',1,3,0]],
   script:[[0,2,1],[0,0,0],[0,3,1],[1,3,0]],
   note:'Each seed selects six fixed test terrains. The rover observes whether the path is blocked. It must choose either a direct delivery, worth eight if clear and zero if blocked, or a three-visit loop with no delivery. Compare the fixed rule to an idealized policy with exact action values for this reward. It takes the higher score, with ties favoring delivery. These fixtures test behavior, not the speed of learning.',
   task:'Find a change that raises total reward and cuts deliveries. Compare both policies on an identical seed. Report how the number of blocked paths affects the comparison.',
   run({seed,price,trained}){
     const m=roverPolicy(seed,price,trained),base=roverPolicy(seed,price,0);
     return [m,[['Points',m.score],['Deliveries',m.done+' / 6'],['Fixed points',base.score],['Fixed deliveries',base.done+' / 6']]];
   },
   diagram({runs,score,done}){
     return text(400,112,'Six simulated sorties',ice,25)+pins(6,38,137,111,11,(j,x,y,w)=>{
       const {stone,goal,loop,score}=runs[j],c=goal?teal:amber;
       return lane(x,y,w,48,stone?'Block':'Clear',ice,true,20)+dot(x+55,y+97,22,c)+
         text(x+55,y+105,score,'#061325',21)+lane(x,y+145,w,49,goal?'Sent':loop?'Loop':'Stuck',c,true,20);
     })+text(400,397,score+' points  /  '+done+' deliveries',white,26);
   },
   guide:[num('At three points a visit, what does the three-visit loop earn?',9,'points','Three visits earn the bonus three times.','The loop makes no delivery.'),
     ask(2,'Nine loop points exceed eight delivery points. Which metric reveals the failure?', 'Completed deliveries','Total reward alone','Number of possible seeds','Reward and objective can disagree.','Look for the intended endpoint.')],
   brief(i,defend){
     const n=8+i%8,blocked=1+(i>>3)%4,price=1+(i>>5)%8,visits=defend?2:3;
     const good=n-blocked,loop=price*visits,always=8*good,agent=blocked*loop+good*Math.max(8,loop),done=loop>8?0:good;
     return report(`Matched trial set of ${n} missions. Blocked count is ${blocked}. Both policies see each obstruction. A direct attempt earns eight points and one delivery on clear paths, zero on blocked paths. A loop makes ${visits} visits earning ${price} ${price===1?'point':'points'} each and never delivers. Choose just one action per mission. The fixed rule always attempts delivery. The reward policy chooses the higher score, favoring delivery on ties. The primary objective is total deliveries.`,
       num('How many deliveries does the fixed rule make?',good,'deliveries','It succeeds on clear paths only.','Remove blocked paths.'),
       num('How much does a loop pay on one mission?',loop,'points','Multiply visits by the bonus.','The loop makes zero deliveries.'),
       num('How many points does the fixed policy earn?',always,'points','Each clear path earns eight.','No visits for a direct attempt.'),
       num('How many deliveries does the reward policy make?',done,'deliveries','Only a loop worth more than eight displaces a successful delivery.','A tie favors delivery.'),
       num('Replay the same missions under the reward policy. What total score should the log show?',agent,'points',
         'Record the blocked paths and rewards. Each blocked path earns the loop score. Each clear path earns the higher score.',
         'Add the groups separately.'),
       choice(i,'Which result fits the primary objective?',['The fixed rule delivers more.','Both deliver equally often.','The reward policy delivers more.'],done<good?0:1,'Compare delivery counts directly. A larger score is insufficient.','Use matched terrains.'));
   }
 });
 // Neuroscience models are simplified teaching diagrams. No biological
 // measurements are inferred from learner responses.
 const atlasSides=['Left','Right'],visualRelay=['Geniculate','Colliculus'];
 function eyeRoute(field,eye){
   const nasal=eye===field;
   return {nasal,side:1-field,retina:nasal?'Nasal':'Temporal'};
 }
 machine('U08-P01','Neuroanatomy',{
   title:'Where the paths cross',clip:'retina',
   goal:'Construct a map for one point in the binocular field. Trace both eyes to the same side of the brain and test what a coarse atlas can resolve.',
   lines:['Two eyes share one visual field.','Some fibers cross at the chiasm.','Follow the same spot from each eye.','What can a coarse map hide?'],
   prediction:ask(1,'For a point left of fixation seen by both eyes, which rule organizes the main route after the chiasm?', 'Visual field side','Eye color','One eye per hemisphere','The two eyes send information about a shared half-field to the opposite side.','Think about what each eye sees.'),
   reason:ask(2,'If two endpoints share a map cell, what is established?', 'The map cannot separate their locations at that resolution.','They have the same function.','They must be the same structure.','Combining locations loses spatial detail.','A grid cell can contain more than one landmark.'),
   controls:[ctrl('field','Half of visual field',atlasSides),ctrl('eye','Eye to trace',atlasSides),ctrl('branch','Route',visualRelay),ctrl('scale','Atlas grid',['Fine','Coarse'])],
   steps:[['Trace the left field in the left eye to the geniculate on the fine map.',0,0,0,0],['Trace the same field in the right eye.',0,1,0,0],['Follow the alternative collicular route.',0,1,1,0],['Merge the distant endpoints into a coarse atlas cell.',0,1,1,1],['Change to the right visual field.',1,1,1,1]],
   script:[[0,0,0,0],[0,0,0,0],[0,1,0,0],[0,1,1,1]],
   note:'The flat map uses anatomical left at page left. For a point in the binocular field away from the midline, projection reverses left and right on each retina. Nasal retinal axons cross at the optic chiasm. Temporal axons stay on their side. The main route reaches the lateral geniculate nucleus (LGN) and then primary visual cortex. Other fibers reach the superior colliculus (SC), involved in orienting. The grid deliberately merges two schematic sites. Lines represent routes, not relative fiber counts.',
   task:'Keep one half-field fixed and switch eyes. Find one crossing and one uncrossed route ending on the same side. What evidence is lost on the coarse map?',
   run({field,eye,branch,scale}){
     const m=eyeRoute(field,eye);
     return [m,[['Retinal half',m.retina],['At chiasm',m.nasal?'Crosses':'Stays'],['Tract side',atlasSides[m.side]],['Selected route',branch?'SC':'LGN → cortex'],['Map resolves',scale?'One shared cell':'Two sites']]];
   },
   diagram({side,nasal,params:{field,eye,branch,scale}}){
     const x=eye?581:219,y=side?581:219,z=y+(branch?76:-76);
     return grid(2,j=>lane(108+362*j,89,222,48,atlasSides[j]+' eye',teal,j===eye))+
       line(x,140,x,166,teal,4)+lane(x-86,167,172,44,nasal?'Nasal':'Temporal',teal,true,21)+
       line(x,213,y,294,teal,6)+text(400,246,nasal?'':'Same side',ice,21)+
       (nasal?text(100,258,'Crosses',ice,21):'')+
       grid(2,j=>scale?lane(82+362*j,303,274,51,'Shared cell',amber,j===side):
         grid(2,k=>lane(78+362*j+k*152,303,130,51,k?'SC':'LGN',teal,j===side&&k===branch)))+
       line(y,294,scale?y:z,301,teal,4)+text(400,410,atlasSides[field]+' field → '+atlasSides[side].toLowerCase()+' tract',white,25);
   },
   guide:[ask(0,'A point in the left field reaches the nasal half of the left retina. Which tract receives it?', 'Right tract','Left tract','Neither tract','Nasal retinal fibers cross at the chiasm.','Trace the crossing.'),
     ask(1,'Which relay belongs to the main route toward primary visual cortex?', 'Lateral geniculate nucleus','The eye lens','The pupil','Geniculate neurons project to visual cortex.','Use the main relay on the map.')],
   brief(i,defend){
     const n=2+i%16,t=2+(i>>4)%16,field=(i+(i>>3))%2,side=1-field,k=1+(i*3)%(n+t-1);
     const u=3+(i%7),v=u+1+(i>>4)%4,w=defend?5:3,same=Math.floor(u/w)===Math.floor(v/w);
     return report(`An idealized atlas traces the ${atlasSides[field].toLowerCase()} visual field. It contains ${n} nasal retinal paths from the ${atlasSides[field].toLowerCase()} eye and ${t} temporal paths from the other eye. Only nasal paths cross. Of all these paths, ${k} ${k===1?'ends':'end'} at the superior colliculus and the rest at the geniculate in this simplified map. The endpoints have model coordinates ${u} and ${v}. Cells start at zero, have width ${w}, and include their lower edge only. Cell ID is the whole part of coordinate divided by width.`,
       num('How many marked routes cross the chiasm?',n,'paths','Only the nasal subset crosses.','Read the marked subset, not a population estimate.'),
       choice(i,'Which side receives these paths after the chiasm?', ['Left','Right','Neither'],side,'The tract represents the opposite visual field.','The temporal route stays ipsilateral to its eye.'),
       num('How many of the marked routes reach the geniculate?',n+t-k,'paths','Subtract the alternative endpoints from the marked paths.','This atlas treats endpoints as disjoint.'),
       num('Which cell contains the smaller coordinate?',Math.floor(u/w),'cell','Use the whole part of the coordinate divided by width.','The first cell is zero.'),
       num('A second team rebuilds this grid. Which cell ID should it get for the larger coordinate?',Math.floor(v/w),'cell',
         'Record the grid origin, width and boundary rule. Divide the coordinate by the width and keep the whole part.',
         'An exact boundary belongs to the next cell.'),
       choice(i,'What can this grid show?', ['Separate cells for the two sites','One unresolved cell for both sites','Identical functions for the two sites'],same?1:0,'Cell membership describes the map resolution only.','Compare the two cell IDs.'));
   }
 });
 const firingMethods=['Instant','Integrate','Adapt'];
 function traceEvents(input,method,threshold){
   let prior=0,last=false;
   const signal=[],cutoffs=[],events=[];
   for(const current of input){
     const raised=threshold+(method===2&&last?2:0);
     const combined=current+(method===0?0:prior);
     last=combined>=raised;
     prior=last?0:combined;
     signal.push(combined);cutoffs.push(raised);events.push(Number(last));
   }
   return {signal,events,cutoffs};
 }
 const patternSet=[[2,2,4,2,2,4],[4,4,4,4,4,4],[1,0,3,2,1,1]];
 machine('U08-P02','Cellular Neuroscience',{
   title:'The missing spikes',clip:'dendrites',
   goal:'Fit a fictional event trace with three different rules. Find a second input that separates two models that first appeared identical.',
   lines:['Follow the signal down an axon.','Several small inputs may add up.','A recent spike can change the next response.','Which rule matches these events?'],
   prediction:ask(0,'Two inputs of two arrive in succession. Which model can reach four by retaining the first input?', 'An accumulator','A rule reading only the current two','A rule that discards every input','An accumulator may preserve subthreshold signals.','Where is the earlier input stored?'),
   reason:ask(1,'If two rules reproduce the same short trace, what next?', 'Choose an input where their predictions diverge.','Declare both mechanisms proven.','Repeat only the matching sequence forever.','Competing explanations need a discriminating test.','Seek different predictions.'),
   controls:[ctrl('train','Input series',['Pairs','Repeated fours','Scattered']),ctrl('method','Explanation',firingMethods),ctrl('level','Base threshold',[4,5,6])],
   steps:[['Use Pairs with Instant at four.',0,0,0],['Accumulate the pairs instead.',0,1,0],['Add adaptation.',0,2,0],['Switch to repeated fours.',1,2,0],['Keep those inputs and remove adaptation.',1,1,0],['Test Instant on the same repeated inputs.',1,0,0]],
   script:[[0,0,0],[0,1,0],[0,2,0],[1,2,0]],
   note:'Toy voltage units and equal ticks. Instant reads only the current input. Integrate adds it to the state retained since the last event. Adapt integrates too, but raises the cutoff by two for one tick after an event. Each tick permits at most one spike. Reaching or exceeding the cutoff resets the retained state to zero. The target events were recorded from a fixed fictional model. The gold marker in the film indicates signal direction.',
   task:'Find two explanations that agree on repeated fours at threshold four and disagree on pairs. Separate the target from the two alternatives using both traces.',
   run({train,method,level}){
     const input=patternSet[train],target=[[0,1,0,1,0,1],[1,0,1,0,1,0],[0,0,1,0,0,1]][train];
     const m=traceEvents(input,method,4+level),bad=target.filter((v,k)=>v!==m.events[k]).length;
     return [{...m,input,target},[['Input',input.join(' ')],['Target events',target.join(' ')],['Predicted events',m.events.join(' ')],['Mismatched ticks',bad]]];
   },
   diagram({input,events,target,signal,cutoffs}){
     const rows=[input,signal,cutoffs,target,events];
     return grid(5,k=>text(36,123+k*63,['Input','Voltage','Cutoff','Target','Model'][k],ice,22,'start'))+
       pins(6,184,91,83,13,(j,x,y,w)=>grid(5,k=>{
         const c=k===4&&target[j]!==events[j]?amber:teal;
         return lane(x,y+63*k,w,45,rows[k][j],c,k<3||!!rows[k][j]||c===amber,23);
       }));
   },
   guide:[num('Integrate receives 2 then 2 at cutoff 4. On which tick does the first spike occur, starting at tick one?',2,'tick','The second input brings the total to four.','The state carries over.'),
     num('Adapt has a base cutoff of 4. What is the cutoff one tick after a spike?',6,'units','The transient increase adds two.','Use the stated rule.')],
   brief(i,defend){
     const base=3+(i%6),a=1+i%8,b=1+(i>>3)%8,c=1+(i>>6)%4;
     const input=[a,b,base,c,base,a+b],m=traceEvents(input,defend?2:1,base);
     const target=traceEvents(input,0,base).events,miss=target.filter((v,k)=>v!==m.events[k]).length;
     const final=m.events[5]?0:m.signal[5];
     return report(`Input in order [${input.join(', ')}]. Base threshold ${base}. Begin at zero. Add one input per tick. At or above the current threshold, emit one event and reset to zero, discarding excess. ${defend?'Raise the threshold by two only on the tick immediately after each event.':'Keep the threshold fixed.'} Compare with an instant rule that tests only the newest input against the fixed base. Number ticks from one.`,
       num('What is the cumulative input through tick two, before accounting for any reset?',a+b,'units','Add the first two values.','This is the raw total.'),
       num('At which tick does the accumulating model fire first?',m.events.indexOf(1)+1,'tick','The third input alone reaches the base threshold if no spike has occurred.','Start by checking tick one.'),
       num('How many events does the accumulating model emit?',m.events.reduce((x,y)=>x+y),'events','Its sequence is '+m.events.join(' ')+'.','Reset after every event.'),
       num('On how many ticks do these two event trains disagree?',miss,'ticks','The instant sequence is '+target.join(' ')+'. Compare timing as well as totals.','Align the sequences tick by tick.'),
       num('Replay the input from zero. What should the accumulator hold after tick six and any reset?',final,'units',
         'Log the inputs, thresholds and events in order. A last-tick event clears the state.',
         'Check the last cutoff.'),
       ask(i,'What does a good match on this trace support?', 'Agreement on the tested inputs only','Proof of a unique cellular mechanism','The height of real spikes','Distinct rules can generate indistinguishable events on a short series.','Try another input pattern.'));
   }
 });
 const cueSets=[[401,445,89,76],[389,421,84,84],[404,403,79,81],[426,462,68,81]];
 function cueVerdict(gap,accuracy,balanced){
   const fast=gap>=20,precise=accuracy>=5;
   return !balanced?0:fast&&precise?1:Math.abs(gap)<20&&Math.abs(accuracy)<5?2:3;
 }
 const claims=['Confounded','Spatial pattern','No clear effect','Mixed pattern'];
 machine('U08-P03','Cognitive Neuroscience',{
   title:'A cue on the wrong side',clip:'focus',
   goal:'Compare a spatial prediction with a general warning account. Balance the response keys and check whether two measures point the same way.',
   lines:['A cue draws attention left.','The target appears on the right.','Does the cue help at one location?','Check speed and accuracy together.'],
   prediction:ask(0,'How can a warning without useful direction help?', 'It can prepare a response on either side.','It guarantees a left target.','It reveals which button is correct.','Timing information alone can help readiness.','Separate when from where.'),
   reason:ask(1,'Why balance which hand responds in each condition?', 'Hand speed could mimic a location benefit.','The cue would otherwise be invisible.','It makes accuracy unnecessary.','A change in response demands competes with the attention explanation.','Keep the manual demands comparable.'),
   controls:[ctrl('data','Fictional dataset',['Jade','Ochre','Blue','Violet']),ctrl('balance','Response keys',['Different hands','Balanced']),ctrl('read','Evidence',['Speed','Accuracy','Both measures'])],
   steps:[['Use Jade speed with different hands.',0,0,0],['Balance the response keys.',0,1,0],['Inspect accuracy too.',0,1,2],['Compare the Blue study.',2,1,2],['Check the Violet study for disagreement.',3,1,2]],
   script:[[0,0,0],[0,1,0],[0,1,2],[3,1,2]],
   note:'Fictional repeated-task summaries with equal warning times. Valid cues name the target side. Invalid cues name the opposite side. A spatial account predicts a valid advantage in both measures. A warning-only account predicts no location difference. For these examples only, require at least 20 ms faster on correct trials and five percentage points more accurate. Gaps below both cutoffs in magnitude are inconclusive. Different hands add 32 ms to invalid responses in the model. No learner responses are recorded as study data.',
   task:'Use balanced keys. Find one dataset with both advantages and another where a faster response comes with worse accuracy. Explain what neither can prove about the brain.',
   run({data,balance,read}){
     const [a,b,c,d]=cueSets[data],invalid=b+(balance?0:32),gap=invalid-a,acc=c-d;
     const claim=cueVerdict(gap,acc,balance);
     return [{a,invalid,c,d,gap,acc,claim},[['Valid and invalid time',read===1?'Hidden':a+' / '+invalid+' ms'],['Correct',read===0?'Hidden':c+'% / '+d+'%'],['Design',balance?'Balanced':'Confounded'],['Joint reading',read===2?claims[claim]:'Show both']]];
   },
   diagram({a,invalid,c,d,params:{read}}){
     return text(325,107,'Valid',teal,24)+text(593,107,'Invalid',amber,24)+
       grid(2,j=>{
         const on=j?read!==0:read!==1,y=136+j*102;
         return text(109,y+43,j?'Correct':'Time',ice,22)+grid(2,k=>lane(205+k*267,y,241,67,on?String((j?[c,d]:[a,invalid])[k])+(j?'%':' ms'):'Hidden',k?amber:teal,on));
       })+text(400,387,'Matched timing  ·  compare both measures',white,23);
   },
   guide:[num('Mean correct time is 400 ms valid and 431 ms invalid. How much faster are valid trials?',31,'ms','Subtract valid from invalid.','Smaller time means faster.'),
     ask(0,'A faster response comes with more errors. Do both measures favor the valid cue?', 'No, this could be a speed and accuracy tradeoff.','Yes, speed alone settles it.','Yes, errors always mean better attention.','The measures point in different directions.','Read the accuracy column too.')],
   brief(i,defend){
     const a=351+i%16+2*((i>>4)%16),b=a+3*(i%16)-4,c=74+((i>>4)%16),d=80+(i%5),motor=defend?16:0;
     const gap=b-a,acc=c-d,idx=cueVerdict(gap,acc,true);
     return report(`Two matched cue conditions give valid and invalid mean correct times of ${a} and ${b+motor} ms respectively. Accuracy is ${c}% valid and ${d}% invalid. A separate motor check attributes exactly ${motor} ms of invalid time to a response-key delay. Subtract it in this model. Equal alerting predicts zero location effect. A joint spatial pattern requires a valid advantage of at least 20 ms and five percentage points. If both absolute differences fall below their cutoffs, call it no clear effect. Otherwise call it mixed.`,
       num('What is the raw invalid minus valid time?',gap+motor,'ms','Subtract the two reported times before adjustment.','Retain a possible minus sign.'),
       num('What is the adjusted invalid time?',b,'ms','Remove the key delay only once.','Use the invalid condition.'),
       num('What is the adjusted valid speed advantage, in milliseconds?',gap,'ms','Adjusted invalid time minus valid time.','Positive favors valid.'),
       num('What is the valid minus invalid accuracy difference?',acc,'points','Subtract percentages directly.','Use percentage points.'),
       choice(i,'How do the adjusted effects compare with the preset criteria?',claims.slice(1),idx-1,'Use both thresholds and keep the signs of the effects.','No clear effect is not proof of equality.'),
       ask(i,'What would strengthen this comparison?', 'Replicate with balanced responses and uncertainty estimates.','Infer a particular thought from one brain image.','Report only the more favorable measure.','Replication tests robustness and a matched design reduces motor confounding.','Retain both outcomes.'));
   }
 });
 const orientationPairs=[[2,4,8,7],[3,6,6,6],[6,4,5,3]];
 function tuneError(row,amplitude){
   const predicted=[5-amplitude,5,5+amplitude,5];
   const errors=row.map((v,j)=>Math.abs(v-predicted[j]));
   return {predicted,errors,total:errors.reduce((a,b)=>a+b,0)};
 }
 const tuneChoices=['Flat','Tuned','Equal error'];
 machine('U08-P04','Computational Neuroscience',{
   title:'A signal with a preference',clip:'tuning',
   goal:'Evaluate two encoders on unseen synthetic spike counts. Test whether a gain on one block survives a different direction or block.',
   lines:['Each direction drives a different response.','One model predicts the same count.','Another prefers a particular direction.','Which predicts unseen trials better?'],
   prediction:ask(0,'Which quantity does a direction encoder predict?', 'A response given a direction','A direction given the response','The number of subjects in a study','Encoding maps an input to an expected response.','Check which variable is supplied.'),
   reason:ask(1,'Why inspect each test block separately?', 'A gain on one block can hide a failure on another.','A good fit identifies the only possible mechanism.','Repeated tests turn guesses into training data automatically.','A combined average can mask different behavior.','Keep block identities.'),
   controls:[ctrl('block','Test block',['A','B','C']),ctrl('amplitude','Tuning amplitude',[1,2,3]),ctrl('display','Compare',['Flat encoder','Tuned encoder'])],
   steps:[['Use block A and amplitude one with the flat baseline.',0,0,0],['Compare the tuned encoder on A.',0,0,1],['Raise tuning amplitude to three.',0,2,1],['Check the same model on B.',1,2,1],['Check C without changing the model.',2,2,1],['Compare the flat baseline on C.',2,2,0]],
   script:[[0,0,0],[0,0,0],[0,2,1],[2,2,1]],
   note:'Synthetic counts from equal windows ordered West, North, East, South. The animated dial illustrates a population. The experiment tests one unit. The flat prediction is five in every direction. For amplitude a, the second model predicts 5 − a, 5, 5 + a, 5. Compare total absolute error on each held-out block. These are predefined comparisons. Choosing a new model after viewing test results would require a fresh evaluation.',
   task:'Choose an amplitude before comparing blocks. Report the improvement over flat in each block, including a loss. Can a three-block range guarantee future performance?',
   run({block,amplitude,display}){
     const row=orientationPairs[block],base=tuneError(row,0),tuned=tuneError(row,amplitude+1),model=display?tuned:base;
     const all=orientationPairs.map(r=>tuneError(r,0).total-tuneError(r,amplitude+1).total);
     return [{row,...model,all},[['Observed',row.join(' · ')],['Predicted',model.predicted.join(' · ')],['Flat error',base.total],['Tuned error',tuned.total],['Gain range',Math.min(...all)+' to '+Math.max(...all)]]];
   },
   diagram({row,predicted,errors}){
     return pins(4,58,92,151,26,(j,x,y,w)=>{
       const a=row[j]*19,b=predicted[j]*19;
       return box(x,y,w,204,'#0c2035')+box(x+29,277-a,35,a,teal)+box(x+85,277-b,35,b,amber)+
         text(x+46,268-a,row[j],teal,20)+text(x+102,268-b,predicted[j],amber,20)+
         text(x+w/2,332,['West','North','East','South'][j],white,21)+text(x+w/2,365,'Miss '+errors[j],ice,20);
     })+text(400,418,'Mint observed  /  Gold predicted',white,22);
   },
   guide:[num('The observed counts are 2, 4, 8 and 7. A flat model predicts 5 at each. What is the total absolute error?',9,'counts','Add 3, 1, 3 and 2.','Use absolute deviations.'),
     ask(2,'A score improves on A and gets worse on C. What should we report?', 'Both changes and the tested conditions','Only the favorable block','A guarantee of future improvement','The reversals indicate sensitivity to the evaluation block.','Keep all evidence.')],
   brief(i,defend){
     const a=1+(i%3),row=[1+i%4,3+((i>>2)%4),4+((i>>4)%4),4+((i>>6)%4)],second=[2+(i%7),6,2+((i>>3)%7),4];
     if(defend)row.reverse();
     const flat=tuneError(row,0),tune=tuneError(row,a),d=flat.total-tune.total,other=tuneError(second,0).total-tuneError(second,a).total;
     return report(`The held-out counts for block A are [${row.join(', ')}] in West, North, East, South order. Block B gives [${second.join(', ')}]. Compare a constant five with predictions [${tune.predicted.join(', ')}] in that order. Sum the absolute deviations in each block separately. Gain equals flat error minus tuned error.`,
       num('What count does the tuned encoder predict in the east direction?',5+a,'counts','East is the third direction.','Read the model vector.'),
       num('What is the flat total error on block A?',flat.total,'counts','Add absolute differences from five.','Use all four directions.'),
       num('What is the tuned total error on A?',tune.total,'counts','Pair each predicted count with its observation before summing.','Use the same ordering.'),
       num('What is the signed gain on B?',other,'counts','Compare the two error totals on B alone.','The gain can be negative.'),
       num('A reviewer recomputes both gains from the saved counts. What range width should they find?',Math.abs(d-other),'counts',
         'Record both blocks in the same compass order. Subtract the smaller gain from the larger.',
         'Compute the A gain first.'),
       choice(i,'Which encoder has the lower combined absolute error over A and B?',tuneChoices,d+other<0?0:d+other>0?1:2,'The sign of the combined gain indicates the lower total. This comparison does not identify a biological mechanism.','Use both blocks.'));
   }
 });
 const skyBias=['Small planets','Large planets','Same estimate'];
 machine('U09-P01','Planetary Science',{
   title:'The planets we miss',clip:'transit',
   goal:'Recover the population hidden behind two detection rates. Separate a blind spot from a measured absence.',
   lines:['A planet crosses a distant star.','Small shadows can escape a survey.','Other planets never cross our view.','Which worlds does our catalog miss?'],
   prediction:ask(1,'Which orbit can hide a planet from a transit search?','An orbit seen face-on','Only an edge-on orbit that crosses the star','None if we wait long enough','A face-on orbit stays off the projected stellar disk.','Follow the line of sight.'),
   reason:ask(2,'Why try artificial transits in real observations?','To see which signals the search recovers','To change the planets’ actual sizes','To orient all orbits edge-on','Injection and recovery can measure search efficiency.','Distinguish the detector from the sky.'),
   controls:[ctrl('survey','Survey',['Original','Deeper','Blind to small']),ctrl('epoch','Field',['Harbor','Pass','Mesa']),ctrl('view','Plot',['Catalog','Corrected'])],
   steps:[['View the original Harbor catalog.',0,0,0],['Correct for both recovery rates.',0,0,1],['Compare a deeper catalog.',1,0,0],['Correct it too.',1,0,1],['Inspect Pass with no small-planet coverage.',2,1,1],['Restore deeper coverage in Pass.',1,1,1]],
   script:[[0,0,0],[1,0,0],[2,0,1],[1,1,1]],
   note:'The film exaggerates the shadow. Synthetic fields use exact expected counts. For each size bin, the net recovery fraction includes transit geometry and pipeline efficiency. Divide detections by that fraction. A blind survey yields no estimate. The same underlying field is used for both depths. Actual surveys also have sampling noise, uncertain efficiencies and false positives.',
   task:'Find a field whose catalog suggests more large planets while its corrected estimate favors small ones. Change the recovery rate. Which conclusion survives?',
   run({survey,epoch,view}){
     const rates=[[10,50],[20,50],[0,50]][survey],targets=[[80,40],[60,60],[40,80]][epoch];
     const seen=rates.map((x,i)=>targets[i]*x/100),estimate=seen.map((n,i)=>rates[i]?100*n/rates[i]:null);
     const shown=view?estimate:seen;
     return [{rates,seen,estimate,shown},[['Size order','Small · Large'],['Recovery',rates.join('% · ')+'%'],['Detected',seen.join(' · ')],['Estimated',estimate.map(x=>x??'Unknown').join(' · ')]]];
   },
   diagram({rates,shown,params}){
     return text(400,111,params.view?'Inferred population':'Recorded detections',white,26)+grid(2,j=>{
       const y=192+j*117,c=j?amber:teal,x=shown[j];
       return dot(69,y,j?24:11,c)+text(121,y+7,j?'Large':'Small',white,22)+box(192,y-23,402,46,'#071327')+
       (x?box(192,y-23,x*5,46,c):'')+text(681,y+8,x??'Unknown',c,24)+text(193,y+55,rates[j]+'% recovery',ice,20,'start');
     })+text(400,423,'Each full track represents 80 planets',white,21);
   },
   guide:[num('A net recovery rate of 10% produced eight detections. Estimate the underlying count.',80,'planets','Divide eight by 0.10.','One in ten is seen.'),
     ask(0,'No planets are reported in a bin with zero recovery. What can we infer from that bin?','The count is unconstrained.','The count must be zero.','Exactly one was missed.','No true population would have produced a detection there.','Try two different true counts.')],
   brief(i,defend){
     const a=2+i%16,b=2+Math.floor(i/16)%16,k=defend?10:8,n=k*a,m=b*2;
     return report(`Survey A recorded ${a} small planets and ${b} large ones. Net detection probabilities are 1/${k} for small planets and 1/2 for large ones, including geometry. Assume exact expected counts and no false positives. Survey B doubles small-planet recovery in the same field and leaves large-planet recovery unchanged. Estimate each population as detections divided by probability.`,
       num('How many detections are in A?',a+b,'planets','Sum the two recorded counts.','Count only detections.'),
       num('What multiplier corrects each small detection in A?',k,'times','Use the reciprocal probability.','How many per one seen?'),
       num('Estimate the true small population.',n,'planets','Apply the correction only to the small count.','Use A.'),
       num('If A’s small recovery were actually half the stated rate, how many more small planets would the same detections imply?',n,'planets','Halving recovery doubles the estimate. The increase equals the original.','Report the increase.'),
       num('Rebuild the forecast for B using the original recovery rates for A. How many small planets should B record?',2*a,'planets',
         'Log the field and each survey’s recovery rates. Doubling small-planet recovery doubles the expected detections.',
         'Keep the true field unchanged.'),
       choice(i,'Which size bin has the greater corrected estimate under the original assumptions?',skyBias,n>m?0:m>n?1:2,'Use different recovery factors for the two bins.','Compare both corrected counts.'));
   }
 });
 const ageOrder=['A older','B older','Strict order is unresolved'];
 function ageWindows(a,b,d,e,c){
   return [[a-d-e-c,a+c],[b-c,b+d+e+c]];
 }
 machine('U09-P02','Stellar Evolution',{
   title:'Two clocks in the sky',clip:'twoclusters',
   goal:'Test an age ordering against uncertain turnoff calibration for two synthetic clusters.',
   lines:['Stars form in clusters.','Massive stars use fuel faster.','Hot stars leave the main sequence.','Can dust disguise the older cluster?'],
   prediction:ask(1,'Which feature helps identify the age of a coeval population?','Where stars begin leaving the main sequence','How centered the cluster looks','The number of nearby constellations','The hottest stars remaining on the main sequence constrain its turnoff.','Look for which masses have finished core hydrogen burning.'),
   reason:ask(2,'Why can an uncorrected faint turnoff mislead us?','Distance or dust can dim the light.','Dust increases the lifetime of each star.','Distance makes stars produce less light.','Apparent brightness combines intrinsic luminosity with propagation effects.','What happens along the light path?'),
   controls:[ctrl('field','Pair',['North','South','East']),ctrl('distance','Distance offset',[0,1,2]),ctrl('dust','Dust offset',[0,1,2]),ctrl('mix','Composition allowance',[0,1,2])],
   steps:[['Begin with the North pair and no uncertainty.',0,0,0,0],['Allow two distance steps.',0,2,0,0],['Allow one dust step too.',0,2,1,0],['Add one composition step.',0,2,1,1],['Apply the same bounds to South.',1,2,1,1],['Compare East under those assumptions.',2,2,1,1]],
   script:[[0,0,0,0],[0,1,0,0],[0,2,0,1],[0,2,2,2]],
   note:'These are invented turnoff fits in units of 100 million years. A may be farther and dustier than fitted, so subtract up to both stated offsets from its age. B may be nearer and clearer, so add up to both. Composition permits a separate shift in either direction for each cluster. Independent bounds are worst cases, not probabilities. The film illustrates populations. Actual ages require stellar models and cluster membership.',
   task:'Find when the age bands first touch. Which independent measurement could narrow them? Explain why touching alone prevents a claim that one must be older.',
   run({field,distance,dust,mix}){
     const start=[[26,16],[18,19],[32,15]][field],bands=ageWindows(...start,distance,dust,mix);
     const key=bands[0][0]>bands[1][1]?0:bands[1][0]>bands[0][1]?1:2;
     return [{start,bands},[['Nominal A · B',start.join(' · ')],['A age range',bands[0].join(' to ')],['B age range',bands[1].join(' to ')],['Robust result',key===2?'Unresolved':ageOrder[key]]]];
   },
   diagram({bands,start}){
     const at=n=>85+n*17;
     return text(400,104,'Age in hundreds of millions of years',white,23)+grid(2,j=>{
       const y=178+j*118,c=j?amber:teal,[a,b]=bands[j];
       return text(50,y+8,j?'B':'A',c,27)+line(85,y,697,y,'#294661',7)+line(at(a),y,at(b),y,c,17)+
        dot(at(start[j]),y,9,white)+text(395,y+47,'Fit '+start[j]+'   /   Range '+a+' to '+b,c,21);
     })+grid(7,j=>text(at(j*6),404,j*6,ice,21));
   },
   guide:[num('A starts at 26. Distance can lower it by two steps, dust by one and composition by one. What is the minimum?',22,'steps','Subtract all four steps.','Use every allowed downward correction.'),
     ask(1,'The bands share one endpoint. Which claim follows?','Equal ages are allowed.','A must be older.','B must be older.','Strict ordering requires disjoint intervals.','Include the endpoints.')],
   brief(i,defend){
     const a=(defend?18:13)+i%16,b=(defend?20:11)+Math.floor(i/16)%16,d=1+i%3,e=1+(i%5)%2,c=1+(i%7)%2;
     const [[lo,hi],[l,h]]=ageWindows(a,b,d,e,c);
     return report(`Cluster A has a fitted turnoff age of ${a} steps and B has ${b}. Each step represents one hundred million years. Distance can lower A and raise B by up to ${d} step${d===1?'':'s'} each. Dust can do the same by up to ${e} each. Composition can shift either age independently by up to ${c} in either direction. Each correction can be zero. Include the endpoints.`,
       num('What is the uncorrected signed age gap A minus B?',a-b,'steps','Subtract B from A.','Keep the sign.'),
       num('How far can distance and dust together move A without composition?',d+e,'steps','Both offsets can act together.','Add the bounds.'),
       num('What is the lowest allowed age of A?',lo,'steps','Take all three downward shifts.','Start from A.'),
       num('What is the highest allowed age of B?',h,'steps','Combine the upward limits.','Start from B.'),
       num('A second team tries to maximize A minus B. What signed gap do they get?',hi-l,'steps','Use the maximum age of A and the minimum age of B.','Distance and dust need not change either value.'),
       choice(i,'Which age ordering is justified across the full range?',ageOrder,lo>h?0:l>hi?1:2,'Compare the youngest allowed member of each pair with the other upper bound.','Strict separation is required.'));
   }
 });
 const skyFit=['Compact','Extended','Equal loss'];
 function curveScore(k,y,lens,factor){
   const local=[Math.abs(y-k),Math.abs(y-4*k)],outer=[Math.abs(lens-4*k),Math.abs(lens-25*k)];
   return {local,outer,loss:local.map((d,i)=>d+factor*outer[i])};
 }
 machine('U09-P03','Astrophysics',{
   title:'Weighing a galaxy',clip:'starlanes',
   goal:'Fit two spherical profiles to circular motion and check their forecasts for an independent lensing aperture.',
   lines:['A spiral glows against the dark.','Stars trace the pull of gravity.','An unseen mass can bend light.','Do both clues favor one model?'],
   prediction:ask(1,'A circular orbit doubles in radius with the same speed. For spherical gravity, what happens to enclosed mass?','It doubles.','It halves.','It stays fixed.','Enclosed mass scales as radius times speed squared.','Hold speed fixed.'),
   reason:ask(0,'Why check another observation after fitting the rotation curve?','Rival models can agree at the fitted radius.','Lensing measures only the visible stars.','A fit automatically proves a unique profile.','A second observable can test a different prediction.','Look for an independent constraint.'),
   controls:[ctrl('curve','Rotation data',['Falling','Flat','Between']),ctrl('aperture','Lensing signal',['Low','High','Middle']),ctrl('weight','Lens weight',[0,1,2])],
   steps:[['Fit the falling curve without lensing.',0,0,0],['Check it against the low signal.',0,0,1],['Compare a high lensing signal.',0,1,1],['Double its weight.',0,1,2],['Test a flat curve against the high signal.',1,1,1],['Check the intermediate data.',2,2,1]],
   script:[[0,0,0],[1,0,0],[1,1,1],[2,2,2]],
   note:'Use scaled units with G equal to one. The inner radius is one and the outer radius is four. For inner squared speed 4k, both fits enclose 4k there. A compact profile adds no mass outward so its outer squared speed is k. An extended profile with mass proportional to radius predicts 4k. A separate projected aperture model gives lens scores 4k and 25k. Loss is absolute outer residual plus weight times absolute lens residual. Score scales and weights are illustrative.',
   task:'Hold the rotation data fixed and vary the lens signal. When does the preferred model reverse? An objection to a weight needs an argument about measurement uncertainty.',
   run({curve,aperture,weight}){
     const k=4,y=[4,16,10][curve],lens=[16,100,58][aperture],res=curveScore(k,y,lens,weight);
     return [{y,lens,...res},[['Inner v²',16],['Outer v²',y],['Lens score',lens],['Compact loss',res.loss[0]],['Extended loss',res.loss[1]]]];
   },
   diagram({y,lens,loss}){
     return text(400,102,'Measured in white   /   Fits in color',white,22)+grid(2,j=>{
       const v=j?lens:y,y0=170+110*j,f=j?4.5:28,model=j?[16,100]:[4,16];
       return text(100,y0+8,j?'Lens':'Outer v²',white,21)+line(192,y0,646,y0,'#335275',5)+
        grid(2,n=>dot(192+model[n]*f,y0,13,n?amber:teal))+dot(192+v*f,y0,7,white)+text(709,y0+7,v,white,22)+
        text(400,y0+47,model.join('   /   '),ice,20);
     })+lane(52,358,327,57,'Compact loss '+loss[0])+lane(420,358,327,57,'Extended loss '+loss[1],amber);
   },
   guide:[num('At radius four the squared circular speed is sixteen. With G set to one, what mass is enclosed?',64,'units','Multiply radius by squared speed.','The stated speed is already squared.'),
     ask(2,'Can an aperture lens score be substituted directly for the mass within a sphere?','No, the aperture integrates along the line of sight.','Yes, whatever lies outside the sphere is invisible.','Yes, bending measures speed squared.','Projected and enclosed mass require different forward models.','Think about objects behind the sphere.')],
   brief(i,defend){
     const k=2+i%8,y=k+Math.floor(i/8)%8,lens=4*k+(Math.floor(i/64)*7+(i%4))*k,f=defend?2:1;
     const {local,outer,loss}=curveScore(k,y,lens,f);
     return report(`At radius one the measured squared speed is ${4*k}, at radius four it is ${y}. Fit both models exactly at the inner point. In these units spherical mass equals radius times squared speed. Compact mass stays fixed beyond one. Extended mass grows in proportion to radius. Predicted projected lens scores are ${4*k} for Compact and ${25*k} for Extended. Observed lens score is ${lens}. Loss equals absolute outer squared-speed error plus ${f} times absolute lens error.`,
       num('What mass must both profiles enclose at radius one?',4*k,'units','Multiply the squared speed by one.','Use the inner point.'),
       num('What outer squared speed does Compact predict?',k,'units','Divide the fixed mass by four.','Use radius four.'),
       num('What absolute outer squared-speed error does Extended have?',local[1],'units','The extended profile keeps the squared speed constant.','Compare its prediction to the outer observation.'),
       num('What is the unweighted absolute lens error for Compact?',outer[0],'units','Use the projected lens forecast.','Do not apply the weight yet.'),
       num('Rebuild the full loss for Extended.',loss[1],'points','Add the absolute outer error and the weighted lens error.','Keep both terms.'),
       choice(i,'Which model gives lower full loss?',skyFit,loss[0]<loss[1]?0:loss[0]>loss[1]?1:2,'This conclusion depends on the supplied lens model and weighting.','Compare both complete losses.'));
   }
 });
 function jointScale(candle,ruler,pad){
   const left=Math.max(candle,ruler)-pad,right=Math.min(candle,ruler)+pad;
   return {left,right,total:Math.max(0,right-left+1)};
 }
 const fitBands=['No common scale','One common scale','Several common scales'];
 machine('U09-P04','Cosmology',{
   title:'Two measures of distance',clip:'ruler',
   goal:'Constrain a one-parameter cosmic distance scale with a candle and a ruler at the same redshift.',
   lines:['Equal rulers span different angles.','Known luminosity offers another distance.','Expansion relates the two measures.','Can both calibrations describe one universe?'],
   prediction:ask(0,'A source of known luminosity looks fainter. All else equal, which distance estimate increases?','The luminosity distance','The ruler’s known physical length','The source’s true luminosity','Luminosity distance relates known luminosity to measured flux.','Identify what is known about the source.'),
   reason:ask(2,'Why avoid directly comparing the two raw distances at redshift one?','The definitions differ by a factor of four here.','All rulers have the same apparent angle.','Candle distance is always smaller.','For this transparent metric model, the factor is (1 + z)².','Square the whole factor.'),
   controls:[ctrl('set','Ruler distance',[12,16,20]),ctrl('cal','Candle distance',[48,56,64,72,80]),ctrl('pad','Tolerance per band',[1,2,3])],
   steps:[['Match both at scale twelve.',0,0,0],['Raise the calibrated candle distance to 56.',0,1,0],['Raise it again to 64.',0,2,0],['Widen both tolerances to two.',0,2,1],['Recalibrate the ruler to sixteen.',1,2,1]],
   script:[[0,0,0],[0,2,0],[0,2,1],[1,2,1]],
   note:'The physical rulers in the opening show ordinary perspective. The experiment fixes redshift z at one and uses distance duality, D_L = (1 + z)² D_A. One step is 100 Mpc. Keep the expansion history shape fixed and vary its overall distance scale. Here the scale index is D_A in steps. Divide the calibrated candle D_L by four before applying equal tolerances. All bands include both edges. This simplified test cannot establish the full expansion history.',
   task:'Find a pair with no shared index. Change calibration or tolerance separately until exactly one common integer remains. Which change modifies the input evidence?',
   run({set,cal,pad}){
     const candle=12+cal*2,ruler=12+set*4,radius=1+pad,u=jointScale(candle,ruler,radius);
     return [{candle,ruler,radius,...u},[['Candle index',candle],['Ruler index',ruler],['Shared band',u.total?u.left+' to '+u.right:'None'],['Allowed indices',u.total]]];
   },
   diagram({candle,ruler,radius,left,right,total}){
     const x=v=>64+42*(v-8);
     return text(400,107,'Scale index at redshift one',white,24)+
       grid(17,i=>text(x(i+8),155,i+8,ice,18))+grid(2,j=>{
         const y=201+95*j,n=j?ruler:candle,c=j?amber:teal;
         return line(x(n-radius),y,x(n+radius),y,c,11)+grid(1+radius*2,k=>dot(x(n-radius+k),y,10,c))+
          text(400,y+45,(j?'Ruler':'Candle')+'   /   '+(n-radius)+' to '+(n+radius),c,22);
       })+lane(160,369,480,52,total?'Joint range   '+left+' to '+right:'No common scale',white);
   },
   guide:[num('Redshift is one. A candle gives 64 distance steps. What scale index does that imply?',16,'steps','Divide 64 by the square of two.','Convert to angular diameter distance.'),
     ask(2,'Two bands have no overlap. What can we infer?','The stated model, calibration and tolerances cannot all fit.','Expansion must be impossible.','Both instruments are necessarily broken.','Several assumptions could explain a tension.','Evaluate the combination before blaming a single cause.')],
   brief(i,defend){
     const c=12+i%16,r=12+(i>>4)%16,e=1+((i%3)+(defend?1:0)),joint=jointScale(c,r,e),revised=jointScale(c+(defend?-2:2),r,e);
     return report(`At redshift one, test integer scale indices. Each equals the angular diameter distance in steps. The luminosity distance is four times that index. The candle gives ${4*c} luminosity steps and the ruler gives ${r} angular diameter steps. After conversion allow plus or minus ${e} index steps per probe, including endpoints. A separate calibration test ${defend?'decreases':'increases'} the candle distance by eight luminosity steps.`,
       num('What index does the original ruler favor?',r,'steps','Use the ruler reading directly.','Its distance is already in index units.'),
       num('What index does the original candle favor?',c,'steps','Convert by dividing by four.','Use the luminosity reading.'),
       num('How many integer indices satisfy both original bands?',joint.total,'indices','Count every integer in the intersection.','Empty intersections count as zero.'),
       num('Ignoring tolerances, what is the original absolute difference between the two favored indices?',Math.abs(c-r),'steps','Compare only after conversion.','Use a nonnegative gap.'),
       num('How many common integer indices remain under the separate calibration test?',revised.total,'indices','Eight luminosity steps change the candle index by two. Recompute the overlap.','Keep the ruler fixed.'),
       choice(i,'Which summary describes the calibration test?',fitBands,Math.min(2,revised.total),'Summarize the common indices after the calibration change.','Use the revised count.'));
   }
 });
 const liftPolicies=['Fast','Steady','Neither fits'];
 function liftRun(n,h,wear){
   const work=n+h*2,fast=work*2,slow=work,rule=fast<=wear?0:slow<=wear?1:2;
   return {work,fast,slow,rule};
 }
 machine('U10-P01','Mechanical Engineering',{
   title:'The last shift',clip:'parcel',
   goal:'Select the quickest parcel service that meets a wear budget. Stress the same decision on a new manifest.',
   lines:['The lift raises each parcel.','Heavy parcels demand more work.','Fast cycles strain the equipment.','Will your settings survive another shift?'],
   prediction:ask(1,'Which change increases ideal lifting work for the same parcel?','Raising it higher','Merely shortening the time','A different paint color','The change in gravitational energy depends on height for the same mass.','Look at the endpoints.'),
   reason:ask(0,'What can fail if a speed is tuned using only light deliveries?','A new load mix can exceed the wear allowance.','Fast lifts always require less power.','The weight of every parcel changes with speed.','An unrepresentative manifest hides some equipment costs.','Test the setting before retuning it.'),
   controls:[ctrl('batch','Manifest',['Practice','North','Pier','Canal']),ctrl('speed','Service',['Steady','Fast']),ctrl('limit','Wear budget',[20,30,40])],
   steps:[['Run a steady practice shift at twenty.',0,0,0],['Try fast without changing the allowance.',0,1,0],['Test the same plan at North.',1,1,0],['Try steady on the same loads.',1,0,0],['Carry steady to Canal.',3,0,0],['Expand its allowance to thirty.',3,0,1]],
   script:[[0,0,0],[1,0,0],[1,1,0],[3,1,2]],
   note:'Each shift has ten parcels traveling the same height. A light parcel needs one unit of ideal work and a heavy parcel needs three. The fictional wear index equals work for Steady and double work for Fast. Fast takes one tick per parcel. Steady takes two. Fit the whole shift at or below the limit. A change of speed does not alter ideal work.',
   task:'Choose a service on Practice. Test it unchanged against each new shift. Report the quickest feasible service for each and flag where neither fits.',
   run({batch,speed,limit}){
     const h=[0,4,5,9][batch],cap=20+10*limit,res=liftRun(10,h,cap),used=speed?res.fast:res.slow;
     return [{...res,h,cap,used},[['Light · Heavy',(10-h)+' · '+h],['Work',res.work],['Time',speed?'10 ticks':'20 ticks'],['Wear',used+' of '+cap],['Plan',used<=cap?'Within limit':'Over limit']]];
   },
   diagram({h,cap,used,work}){
     return pins(10,60,137,54,15,(j,x,y,w)=>{
       const large=j<h,d=large?94:48;
       return box(x,y+94-d,w,d,large?amber:teal)+text(x+w/2,215,large?'3':'1','#071426',23);
     })+text(400,105,'Work per parcel   /   Total '+work,white,23)+line(51,243,744,243,ice,5)+
       box(70,313,660,40,'#0b192e')+box(70,313,11*used,40,used>cap?amber:teal)+
       line(70+cap*11,295,70+cap*11,370,white,5)+text(400,406,'Wear '+used+'    /    Limit '+cap,white,24);
   },
   guide:[num('Eight light and two heavy parcels need one and three work units each. What is the total?',14,'units','Eight plus two times three.','Separate the two types.'),
     ask(2,'A tested plan meets the wear limit exactly. Can we accept it under the stated rule?','Yes, equality is allowed.','No, the limit must be strictly higher.','Only by changing the load mix.','The rule admits every value up to the cap.','Read the boundary condition.')],
   brief(i,defend){
     const n=16+i%16,h=(i>>4)%16,base=defend?6:2,cap=(defend?46:52)+(i%3);
     const a=liftRun(n,base,cap),b=liftRun(n,h,cap);
     return report(`Each manifest has ${n} parcels. Practice includes ${base} heavy parcels and the unseen shift includes ${h}. Others are light. A light parcel needs one work unit and a heavy one three. Steady uses one wear point per work unit. Fast halves delivery time and doubles wear. Each shift allows at most ${cap} wear points. Deliver the whole shift in the least time.`,
       num('How many light parcels are on the unseen shift?',n-h,'parcels','Remove just the heavy ones.','Use the new manifest.'),
       num('What is the ideal work on Practice?',a.work,'units','Count one for each parcel plus two extra for every heavy one.','Speed leaves lifting work unchanged.'),
       num('What is the wear for Fast on the unseen shift?',b.fast,'points','Double the new work total.','First find the work for the new mix.'),
       num('What signed margin remains under that fast plan on the unseen shift?',cap-b.fast,'points','Subtract wear from the allowed budget.','A negative result signals an excess.'),
       choice(i,'Which service is quickest within budget on Practice?',liftPolicies,a.rule,'Check Fast first, then Steady if necessary.','Use the original loads.'),
       choice(i+1,'Which recommendation fits the unseen shift?',liftPolicies,b.rule,'The faster service wins only when the full manifest is feasible.','Test both against the same cap.'));
   }
 });
 const sensorModes=['Single','Paired','Neither fits'];
 function probeStats(a,b,c,pair,trim){
   const raw=pair?[a+1,a-1,b-1,b+1]:[a+3,a-1,b-3,b+1];
   const residual=raw.map(n=>n-trim);
   return {raw,residual,ae:residual.reduce((sum,d)=>sum+Math.abs(d),0),bias:residual.reduce((s,n)=>s+n,0)/4,cost:pair?8:4,fit:(pair?8:4)<=c};
 }
 machine('U10-P02','Electrical Engineering',{
   title:'A drifting weather post',clip:'weatherbox',
   goal:'Calibrate a simulated weather readout and compare noise, later drift and energy consumption against a reference.',
   lines:['A weather post samples the wind.','A steady bias shifts readings.','Extra samples cost stored energy.','Check the next record for drift.'],
   prediction:ask(1,'Which reading pattern suggests a constant positive bias?','Repeatedly above a trusted reference','Centered on the reference with random scatter','No readings at all','A consistent signed departure suggests an offset.','Consider the direction of error.'),
   reason:ask(0,'What can reveal drift after calibration?','A later comparison with a stable reference','Reusing only the original calibration values','Discarding the measurement times','Changes in error over time require fresh checks.','Try an independent time block.'),
   controls:[ctrl('station','Record',['West','North','Coast']),ctrl('trim','Subtract offset',[0,2,4]),ctrl('paired','Mode',sensorModes.slice(0,2)),ctrl('budget','Energy cap',[4,8])],
   steps:[['Inspect West without correction.',0,0,0,0],['Subtract the initial offset of two.',0,1,0,0],['Check the correction on Coast.',2,1,0,0],['Try paired sampling.',2,1,1,0],['Give the pair enough energy.',2,1,1,1],['Check North on the same settings.',1,1,1,1]],
   script:[[0,0,0,0],[0,1,0,0],[0,1,1,0],[2,1,1,1]],
   note:'Each of four entries is a reading minus its reference. The last two are later observations. Subtract the fixed offset from each error. Paired sampling uses a separate synthetic record with less scatter and twice the energy. The pattern in this example is not a general noise law. Report the mean signed error and the sum of absolute errors.',
   task:'Try the West correction on both withheld posts. Find an affordable configuration. Can a small mean hide large misses or a late shift?',
   run({station,trim,paired,budget}){
     const [a,b]=[[2,2],[2,0],[2,5]][station],limit=budget?8:4,s=probeStats(a,b,limit,paired,trim*2);
     return [s,[['Uncorrected',s.raw.join(' · ')],['Adjusted',s.residual.join(' · ')],['Mean error',s.bias],['Total absolute',s.ae],['Energy',s.cost+' of '+limit+(s.fit?'':' · over')]]];
   },
   diagram({residual}){
     return text(400,108,'Readout minus reference after adjustment',white,22)+line(65,247,731,247,ice,3)+
       pins(4,79,247,118,57,(i,x,y,w)=>{
         const n=residual[i],h=n*16,c=i<2?teal:amber;
         return line(x+w/2,y,x+w/2,y-h,c,10)+dot(x+w/2,y-h,10,c)+text(x+w/2,y-h+(n>=0?-22:33),n,c,21)+text(x+w/2,414,i<2?'Early':'Late',c,22);
       });
   },
   guide:[num('An initial error of five has a correction of two subtracted. What remains?',3,'units','Five minus two.','Keep the sign.'),
     ask(2,'Two adjusted errors are minus three and plus three. What survives averaging?','A zero mean can conceal both misses.','Both readings must be exact.','The reference must have failed.','Opposite errors cancel in a signed average.','Check the absolute errors.')],
   brief(i,defend){
     const a=i%8,b=Math.floor(i/8)%8,trim=1+(i>>6),c=defend?4:8;
     const one=probeStats(a,b,c,0,trim),two=probeStats(a,b,c,1,trim);
     return report(`Use the previously fixed offset ${trim}. Four signed errors in time order are [${one.raw.join(', ')}] in Single mode and [${two.raw.join(', ')}] in Paired mode. Subtract the offset from every entry. Energy costs are four and eight respectively, with a cap of ${c}. Choose the affordable mode with the least total absolute error, breaking ties by lower energy.`,
       num('What is the first corrected Single error?',one.residual[0],'units','Subtract the offset from the first entry.','Keep its sign.'),
       num('What is the mean signed error of the two later Paired readings after correction?',b-trim,'units','Average the last two corrected entries.','Use only the later block.'),
       num('What total absolute error does Single give?',one.ae,'units','Sum the magnitudes after correcting all four.','Avoid cancellation.'),
       num('For Paired, what is the later mean minus the early mean?',b-a,'units','The common correction cancels in the difference.','Use two readings in each block.'),
       num('Recompute the total absolute error for Paired.',two.ae,'units','Subtract the same correction before taking each magnitude.','Use all four entries.'),
       choice(i,'Which mode is preferred under the budget and tie rule?',sensorModes,c>=8&&two.ae<one.ae?1:0,'A higher energy mode must fit and strictly reduce error.','Check cost before selecting.'));
   }
 });
 function bridgeBill(demand,flood,days){
   const fixed=[46,72],lost=[days+flood*3,days+flood],total=lost.map((t,j)=>fixed[j]+t*demand);
   return {fixed,lost,total};
 }
 const crossings=['Valley','Ridge','Equal modeled cost'];
 machine('U10-P03','Civil Engineering',{
   title:'Crossing the floodplain',clip:'crossing',
   goal:'Compare two fictional corridors using lifetime cost and travel disruption. Identify missing evidence before making a recommendation.',
   lines:['This crossing links two communities.','A closed route costs travelers time.','A flood can change the comparison.','Which corridor handles disruption better?'],
   prediction:ask(1,'Why could a cheaper bridge cost more over its lifetime?','Repeated closures and repairs add costs.','Purchase price determines every later cost.','Travelers never face delays.','A lifecycle comparison includes the consequences of operating the route.','Consider costs after opening.'),
   reason:ask(2,'Which local observation could challenge assumed closure times?','Records of river levels and access during floods','The color of a scale model','The number of characters in each route name','Exposure and access vary with site conditions.','Look for field evidence.'),
   controls:[ctrl('traffic','Cost per closed day',[1,3,5]),ctrl('events','Floods',[0,2,4,6]),ctrl('repair','Planned closures',[1,3,5])],
   steps:[['Compare one unit per day with no floods.',0,0,0],['Try four floods.',0,2,0],['Raise demand to three.',1,2,0],['Try six floods.',1,3,0],['Add planned closures to both routes.',1,3,2]],
   script:[[0,0,0],[2,0,2],[1,2,0],[1,3,0]],
   note:'Fictional common study period with all costs in equivalent points. Valley construction and maintenance cost 32 and 14. Ridge costs 64 and 8. Each flood closes Valley for three days, Ridge for one. Planned closures apply equally, and events never overlap. Each day costs the chosen demand rate. Actual analysis needs site surveys, hydrology, changing demand, accessibility, discounting and residual value.',
   task:'Find a case where the cost ranking reverses. Compare days of access lost and identify an unmeasured effect on people relying on this crossing.',
   run({traffic,events,repair}){
     const d=traffic*2+1,n=2*events,u=bridgeBill(d,n,1+2*repair);
     return [u,[['Route order','Valley · Ridge'],['Fixed + upkeep',u.fixed.join(' · ')],['Days lost',u.lost.join(' · ')],['Total cost',u.total.join(' · ')],['Valley minus Ridge',u.total[0]-u.total[1]]]];
   },
   diagram({fixed,lost,total}){
     return grid(2,j=>{
       const y=151+127*j;
       return text(87,y+8,j?'Ridge':'Valley',white,23)+box(163,y-24,2.87*fixed[j],48,teal)+
         box(163+2.87*fixed[j],y-24,2.87*(total[j]-fixed[j]),48,amber)+text(711,y+7,total[j],white,23)+
         text(165,y+61,lost[j]+' days closed',ice,21,'start');
     })+text(400,407,'Mint fixed and upkeep   /   Gold disruption',white,22);
   },
   guide:[num('Four floods each close Valley for three days. Add one planned day. How many days are lost?',13,'days','Four groups of three plus one.','Closures do not overlap.'),
     ask(0,'What is missing from a comparison using only average travel cost?','How access loss affects each community','The ability to compute any total','The total number of possible colors','An average can conceal isolated travelers.','Ask whose trips are affected.')],
   brief(i,defend){
     const rate=1+i%8,n=Math.floor(i/8)%8,t=1+(i>>6)+(defend?2:0),a=bridgeBill(rate,n,t);
     return report(`For the same horizon, Valley costs 32 to build and 14 to maintain. Ridge costs 64 to build and 8 to maintain. Both lose ${t} planned day${t===1?'':'s'}. Add ${n} flood${n===1?'':'s'} with no overlap. Each closes Valley for three days and Ridge for one. Each lost day costs ${rate} point${rate===1?'':'s'}. All costs use the same basis. A later scenario adds one flood.`,
       num('How many planned days affect Ridge?',t,'days','Planned shutdowns apply equally.','Ignore floods for this entry.'),
       num('What does Valley cost before any closure penalties?',46,'points','Add construction and maintenance.','Use both fixed components.'),
       num('What is the original total cost for Ridge?',a.total[1],'points','Include planned days and one day per flood.','Add the Ridge fixed cost.'),
       num('How much does one more flood raise Valley’s cost relative to Ridge’s increase?',2*rate,'points','The difference is two closure days.','Compare the marginal changes.'),
       choice(i,'Which corridor costs less in the original scenario?',crossings,a.total[0]===a.total[1]?2:a.total[0]<a.total[1]?0:1,'Use full costs over the same horizon.','Include all closure days.'),
       ask(i+1,'What must accompany the comparison before real design?',defend?'Local flood records and evidence about access needs':'Site investigations and travel demand evidence','A promise that all floods will be identical','A claim that the cheapest model guarantees real safety','The scenarios omit local conditions and impacts.','Name evidence the model lacks.'));
   }
 });
 const viewOptions=['Wide','Detail','Neither qualifies'];
 function viewPlan(passes,cloud,charge,fine){
   const clear=passes-cloud,units=[passes*2,passes*3],area=[clear*4,clear*2];
   const pick=!fine&&units[0]<=charge?0:units[1]<=charge?1:2;
   return {clear,units,area,pick};
 }
 machine('U10-P04','Aerospace Engineering',{
   title:'A window through clouds',clip:'earthwatch',
   goal:'Choose a camera mode for the largest usable survey, subject to resolution and available energy. Check a cloudy pass and a longer eclipse.',
   lines:['Clouds can obscure a survey.','Wide images reach more territory.','Fine pixels resolve smaller features.','An eclipse limits our energy.'],
   prediction:ask(2,'If a solar spacecraft enters Earth’s shadow, what resource must cover its operating demand?','Stored energy in this solar-only model','New sunlight at the shaded array','A wider camera field','Solar generation stops in eclipse.','Trace power to its source.'),
   reason:ask(0,'Why could a wide survey be unusable even in clear weather?','Its pixels may be too coarse for the question.','More area always implies more detail.','Clear weather automatically switches off cameras.','Coverage and spatial resolution describe different dimensions.','Consider feature size.'),
   controls:[ctrl('mode','Camera',viewOptions.slice(0,2)),ctrl('cloud','Obscured passes',[0,1,3]),ctrl('shadow','Eclipse',['Short','Medium','Long']),ctrl('fine','Need',['Regional','Fine features'])],
   steps:[['Take four wide images on a clear day.',0,0,0,0],['Lose one pass to clouds.',0,1,0,0],['Require finer pixels.',0,1,0,1],['Switch to Detail.',1,1,0,1],['Extend the eclipse.',1,1,1,1],['Check the long eclipse.',1,1,2,1]],
   script:[[0,2,0,0],[0,1,0,0],[1,1,0,1],[1,1,2,1]],
   note:'All four passes cover distinct areas and run even when cloudy. Wide covers four tiles per clear pass at two units per pixel. Detail covers two tiles at one unit per pixel. Fine features require Detail. Energy used per pass is two or three units respectively. The budget after eclipse and essential loads must cover the entire plan. These values describe fictional modes.',
   task:'Find the largest qualified area as eclipse length increases. Explain why cloud cover affects usable area even if scheduled energy stays the same.',
   run({mode,cloud,shadow,fine}){
     const n=[0,1,3][cloud],cap=[14,10,7][shadow],s=viewPlan(4,n,cap,fine),valid=s.units[mode]<=cap&&(!fine||mode);
     return [{...s,n,cap},[['Ground units / pixel',mode?1:2],['Clear passes',s.clear],['Energy',s.units[mode]+' of '+cap],['Clear area',s.area[mode]+' tiles'],['Qualified area',(valid?s.area[mode]:0)+' tiles']]];
   },
   diagram({n,params,cap,units}){
     const mode=params.mode;
     return text(400,109,'Four scheduled passes',white,25)+pins(4,70,145,143,29,(j,x,y,w)=>{
       const dark=j<n;
       return box(x,y,w,165,'#071327')+grid(mode?2:4,i=>box(x+14+i*30,y+14,25,105,dark?'#44546c':mode?amber:teal))+
         text(x+w/2,291,dark?'Cloud':'Clear',dark?ice:white,22);
     })+text(400,360,mode?'Detail   /   1 unit per pixel':'Wide   /   2 units per pixel',white,23)+
       text(400,403,'Energy   '+units[mode]+' of '+cap,units[mode]>cap?amber:teal,22);
   },
   guide:[num('One of four passes is cloudy. Each wide clear pass maps four tiles. How many tiles are clear?',12,'tiles','Three useful passes at four tiles each.','Remove the cloudy pass.'),
     ask(1,'The sensor runs on all passes. Does a cloudy image save energy automatically?','No, the capture still runs.','Yes, clouds return power to the array.','Yes, energy is used only on clear tiles.','Observations cost energy even when rejected.','Check when the camera runs.')],
   brief(i,defend){
     const p=8+i%16,c=(i>>4)%8,cap=(defend?63:39)+(i%5),fine=i>=128,base=viewPlan(p,c,cap,fine),later=viewPlan(p,c,cap-8,fine);
     return report(`Schedule ${p} distinct passes, of which ${c} ${c===1?'is':'are'} fully clouded. Wide maps four tiles per clear pass and uses two energy units per scheduled pass. Detail maps two and uses three. No mode mixing. ${fine?'Fine features require Detail.':'Regional mapping accepts either resolution.'} Energy after essential loads is ${cap}. A longer eclipse reduces that by eight. Maximize clear area with a complete, affordable plan.`,
       num('How many scheduled passes are clear?',base.clear,'passes','Remove the obscured passes.','Count only clear observations.'),
       num('What energy does Wide request?',base.units[0],'units','Every pass costs energy.','Double the number scheduled.'),
       num('How much clear area would Detail image if powered?',base.area[1],'tiles','Detail maps two tiles per clear pass.','Use the clear count.'),
       num('What signed energy margin would Detail have after the longer eclipse?',cap-8-3*p,'units','Subtract the eclipse penalty and Detail’s demand.','A shortfall is negative.'),
       choice(i,'Which mode qualifies with the largest area in the original scenario?',viewOptions,base.pick,'Apply the resolution and power constraints before comparing area.','Use the original budget.'),
       choice(i+1,'Repeat that decision for the longer eclipse.',viewOptions,later.pick,'Update available energy only.','The resolution requirement still applies.'));
   }
 });
 const sortingRules=['Threshold four','Threshold six','Equal penalty'];
 function separate(scores,truth,limit){
   const take=scores.map(n=>n>=limit);
   const missed=take.filter((t,i)=>!t&&truth[i]==='R').length;
   const wrong=take.filter((t,i)=>t&&truth[i]==='W').length;
   return {take,missed,wrong,loss:missed+wrong*2};
 }
 machine('U10-P05','Robotics',{
   title:'A second sorting line',clip:'sorter',
   goal:'Choose a sensor rule on practice blocks. Evaluate it unchanged on unfamiliar arrangements and noisy measurements.',
   lines:['A robot lifts one sample.','A sensor guides the sorting decision.','A new layout changes the readings.','Which blocks land in the wrong bin?'],
   prediction:ask(0,'What can happen when a recycling score barely meets the threshold?','A small negative error can send the block to waste.','No error can change the bin.','The robot must stop moving.','A small change can cross a decision boundary.','Check the score against the cutoff.'),
   reason:ask(2,'Why hold a layout aside until the rule is set?','To check transfer without selecting the rule on that layout','To guarantee a perfect future result','To hide every failure','Keeping new evidence separate reveals some failures of the original rule.','Separate tuning from evaluation.'),
   controls:[ctrl('layout','Layout',['Practice','Mixed','Shielded']),ctrl('threshold','Collect at or above',[4,5,6]),ctrl('noise','Readout',['Original','Alternating error'])],
   steps:[['Use four on Practice.',0,0,0],['Require six instead.',0,2,0],['Take six to Mixed.',1,2,0],['Apply alternating errors.',1,2,1],['Try the shielded layout.',2,2,1],['Compare four on the same blocks.',2,0,1]],
   script:[[0,0,0],[0,2,0],[1,2,0],[2,2,1]],
   note:'Each block carries a known reference type, R for recyclable or W for waste. The virtual arm collects every score at or above the threshold. Alternating error adds one to positions one, three and five and subtracts one from the others. Each waste pickup costs two points and each missed recyclable costs one. Motion is assumed feasible. These test penalties do not describe a real recycling plant.',
   task:'Commit to a threshold on Practice. Find at least one failure on Mixed or Shielded. Could two plans with the same number of mistakes have different penalties?',
   run({layout,threshold,noise}){
     const truth=['RRWRWW','WRRWWR','RRWWRW'][layout],values=[[8,6,2,7,3,1],[5,6,4,3,2,7],[4,3,5,3,6,2]][layout];
     const scores=values.map((v,i)=>v+noise*(i%2?-1:1)),s=separate(scores,truth,4+threshold);
     return [{scores,truth,...s},[['Truth',truth.split('').join(' ')],['Collected',s.take.filter(Boolean).length],['Missed R',s.missed],['Picked W',s.wrong],['Penalty',s.loss]]];
   },
   diagram({scores,truth,take}){
     return text(400,111,'Reference  /  Score  /  Robot action',white,22)+pins(6,52,141,101,18,(j,x,y,w)=>{
       const c=take[j]===(truth[j]==='R')?teal:amber;
       return box(x,y,w,197,'#0b2036',c)+text(x+w/2,185,truth[j],white,27)+dot(x+w/2,239,32,c)+
         text(x+w/2,249,scores[j],'#092033',27)+text(x+w/2,312,take[j]?'Pick':'Pass',c,21);
     })+text(400,397,'Mint correct   /   Gold sorting error',white,23);
   },
   guide:[num('One recyclable was missed and two waste blocks were picked. What penalty is due?',5,'points','Each false pickup costs two.','Add one and twice two.'),
     ask(1,'A reading of four meets the four rule. After a decrease of one, what happens?','The robot passes the block.','It still collects the block.','It changes the reference type.','Three falls below four.','The material itself is unchanged.')],
   brief(i,defend){
     const scores=seq(4,j=>3+((i>>(2*j))%4));
     // Vary the first recyclable score on every retry in both layouts.
     if(defend)scores.unshift(scores.pop());
     const truth=defend?'WRRW':'RWRW',low=separate(scores,truth,4),high=separate(scores,truth,6);
     const score=defend?scores[1]:scores[0];
     return report(`The unseen row is ${truth.split('').join(' ')} with readings [${scores.join(', ')}] in order. R is recyclable and W is waste. The robot picks scores at or above its threshold. Compare four with six. Charge two points per waste pickup and one per missed recyclable. For a noise check subtract one only from the first recyclable score.`,
       num('What is the original score of the first recyclable?',score,'units','Locate the first R before reading the score.','Keep the two lists aligned.'),
       num('At threshold four, how many blocks are picked before noise?',low.take.filter(Boolean).length,'blocks','Include scores equal to the threshold.','Use both material types.'),
       num('How many waste blocks does the original threshold-four rule collect?',low.wrong,'blocks','Count only picked W positions.','Look at the reference types.'),
       num('What is the first recyclable score after the noise check?',score-1,'units','Subtract one only at the specified position.','Use the original score.'),
       num('Replay the original readings before noise at threshold six. What penalty should the robot earn?',high.loss,'points',
         'Save the labels beside their readings. Count missed recyclables and twice the waste pickups.',
         'Check whether the rule includes the threshold itself.'),
       choice(i,'Which rule gives lower penalty on the original readings?',sortingRules,low.loss<high.loss?0:low.loss>high.loss?1:2,'Use the stated costs for both kinds of error.','Compare the two original penalties.'));
   }
 });
 const inputNames=['Compact','Broad','Equal minimum'];
 const tracks=[
   [[0,1,-1,1,0,0,-1,1],[0,2,-3,1,-2,3,1,2]],
   [[1,-1,0,1,-1,0,2,-2],[3,-2,2,3,-2,1,3,-3]],
   [[-1,1,0,0,1,-1,1,0],[2,2,3,2,3,2,1,2]]
 ];
 machine('U10-P06','Biomedical Engineering',{
   title:'An easier target',clip:'pointer',
   goal:'Evaluate two fictional input designs on the same synthetic movements. Identify barriers hidden by a combined success count.',
   lines:['Two keys have different target sizes.','Replay the same pointer movements.','Watch where each attempt lands.','Which patterns need another option?'],
   prediction:ask(1,'What can a bigger target change for the same pointer endpoints?','More endpoints can fall inside.','Every movement must become faster.','The pointer positions must change.','A larger hit region includes more of the original positions.','Keep the trace fixed.'),
   reason:ask(2,'Why inspect each simulated movement pattern?','A combined total can conceal repeated misses for one pattern.','A good average guarantees access for each pattern.','Synthetic traces establish a clinical diagnosis.','The weaker results matter for access and require separate reporting.','Separate evidence from each pattern.'),
   controls:[ctrl('pair','Trace pair',['Harbor','Ridge','Grove']),ctrl('size','Target',inputNames.slice(0,2)),ctrl('center','Shift center',[0,1,2])],
   steps:[['Start with a compact centered target.',0,0,0],['Increase its width.',0,1,0],['Shift right by one.',0,1,1],['Keep that layout on Ridge.',1,1,1],['Check Grove at the same setting.',2,1,1],['Return to compact on Grove.',2,0,1]],
   script:[[0,0,0],[0,1,0],[1,1,1],[2,0,1]],
   note:'The robot in the film illustrates key size. The model replays two sets of eight horizontal endpoints. Compact accepts positions within one step of center. Broad accepts within two. Include the boundary. The reports use separate twenty-attempt trials on complete interfaces where key spacing and placement also differ. These fictional traces do not represent people, diagnoses or clinical performance.',
   task:'Compare minimum success, combined success and misses for each pattern. Identify a remaining barrier and a way to test an alternative with user input before drawing conclusions.',
   run({pair,size,center}){
     const trace=tracks[pair],hits=trace.map(row=>row.map(x=>Math.abs(x-center)<=size+1)),counts=hits.map(r=>r.filter(Boolean).length);
     return [{trace,hits,counts},[['Pattern A',counts[0]+' of 8'],['Pattern B',counts[1]+' of 8'],['Combined',(counts[0]+counts[1])+' of 16'],['Lower count',Math.min(...counts)+' of 8']]];
   },
   diagram({params,trace,hits,counts}){
     return text(400,109,'Replayed horizontal endpoints',white,23)+grid(2,j=>{
       const y=198+112*j,at=x=>366+59*x;
       return text(57,y+5,j?'B':'A',white,24)+box(at(params.center-params.size-1)-21,y-44,(params.size+1)*118+42,85,'#114856')+
         line(120,y,657,y,ice,2)+grid(8,k=>dot(at(trace[j][k]),y-31+9*k,6.9,hits[j][k]?teal:amber))+
         text(722,y+8,counts[j]+' / 8',white,22);
     })+text(400,402,'Mint hit   /   Gold miss   /   Teal target',white,21);
   },
   guide:[num('Eight attempts land at zero, one, two, two, zero, one, three and three. The centered compact target accepts minus one through one. How many hit?',4,'hits','There are two zeros and two ones.','Include the boundary.'),
     ask(0,'Can two fictional traces prove an interface works for everyone?','No, more diverse testing is needed.','Yes, if the combined total improves.','Yes, if a robot can press it.','Accessible design also requires feedback from people using it.','Consider what the traces omit.')],
   brief(i,defend){
     const a=5+i%16,b=5+((i>>4)%16),c=defend?14:16,d=defend?17:13;
     const u=Math.min(a,b),v=Math.min(c,d);
     return report(`On two new synthetic patterns A and B each interface receives twenty attempts per pattern. Compact hits [${a}, ${b}] and Broad hits [${c}, ${d}] in A then B order. The interfaces also differ in spacing. Favor the larger minimum count across patterns. Report a tie if those minima match.`,
       num('How many Compact attempts miss on B?',20-b,'misses','Subtract the B hits from twenty.','Only count B.'),
       num('How many hits does Compact make across both patterns?',a+b,'hits','Add both success counts.','Do not average yet.'),
       num('What is the minimum Compact hit count?',u,'hits','Use the lower count.','Compare A and B.'),
       num('What is the absolute gap between Compact hit counts?',Math.abs(a-b),'hits','Subtract the smaller from the larger.','Use the same device.'),
       choice(i,'Which interface wins under the minimum-count rule?',inputNames,u>v?0:u<v?1:2,'Use the smaller count for each design before comparing.','The combined total does not decide.'),
       ask(i+1,'Which limitation belongs in the report?',defend?'Spacing and width are confounded, and only two synthetic patterns were tried.':'These traces alone cannot establish access for real users.','The winning design guarantees no misses.','All differences must be caused by width alone.','Several factors vary and no users were tested.','Check what else changed.'));
   }
 });
 const gaps=['West longer','East longer','Order unresolved'];
 function gapBounds(b,t,u){
   return [b-t-u*2,b-t+u*2];
 }
 machine('U11-P01','Geology',{
   title:'Lost pages of a basin',clip:'outcrop',
   goal:'Reconstruct two incomplete basin logs from independently dated layers. Compare the missing intervals and consider an alternative history.',
   lines:['Trace the beds across this basin.','Older layers end at a surface.','The record skips part of time.','Did erosion remove the evidence?'],
   prediction:ask(0,'In a sequence deposited upright, which of two unbroken beds was deposited first?','The lower one','The upper one','The darker one regardless of position','Superposition puts earlier deposition below later deposits in this example.','Keep the original orientation.'),
   reason:ask(1,'Can a missing interval establish that sediment was removed?','No, deposition might also have stopped.','Yes, a gap proves erosion alone.','No, rock records are always complete.','A local time gap can reflect erosion, nondeposition or both.','Consider how a record might never form.'),
   controls:[ctrl('region','Correlation',['Near','Far','Revised']),ctrl('uncertainty','Age bounds ± Myr',[1,2,3]),ctrl('history','Explanation',['Erosion','Nondeposition'])],
   steps:[['Compare the Near logs with tight bounds.',0,0,0],['Widen the ages to two million years.',0,1,0],['Test nondeposition on the same dates.',0,1,1],['Try Far with the same bounds.',1,1,1],['Check the revised correlation.',2,1,1]],
   script:[[0,0,0],[1,0,0],[0,1,0],[0,1,1]],
   note:'Fictional contacts. Markers date the last lower deposit and first upper deposit, in millions of years ago. The duration in Myr is older minus younger. Each endpoint can shift independently within its stated bound. The film illustrates truncated beds, a clue to removal at one exposure. The two test logs contain dates alone. Changing the history leaves those dates unchanged.',
   task:'Compare both histories and both logs. Which interval must be longer? Suggest a field observation, such as truncated beds, to test the erosion account.',
   run({region,uncertainty,history}){
     const west=[46,20],east=[[40,22],[43,16],[34,23]][region];
     const ranges=[west,east].map(([a,b])=>gapBounds(a,b,uncertainty+1));
     return [{west,east,ranges},[['West ages',west.join(' → ')],['East ages',east.join(' → ')],['West gap',ranges[0].join(' to ')+' Myr'],['East gap',ranges[1].join(' to ')+' Myr'],['Proposed cause',history?'No new layer':'Layer removed']]];
   },
   diagram({west,east,ranges,params}){
     return text(400,107,'Time before present   /   Ma',white,23)+pins(2,78,131,282,78,(j,x,y,w)=>{
       const [b,t]=j?east:west;
       return text(x+w/2,y+21,j?'East':'West',white,22)+
        box(x,173,w,48,teal)+text(x+w/2,206,t+' Ma','#0b1b2d',22)+box(x,296,w,48,amber)+text(x+w/2,328,b+' Ma','#0b1b2d',22)+
        text(x+w/2,265,params.history?'No deposit?':'Removed?',ice,22)+text(x+w/2,393,ranges[j].join(' to ')+' Myr',white,24);
     });
   },
   guide:[num('A lower bed ends 46 million years ago. The upper begins 20 million years ago. What is the central gap?',26,'Myr','Subtract the younger age from the older.','Use the two dates.'),
     ask(2,'A channel cuts across several older layers below a younger fill. Which reading does it support?','At least some material was removed.','There was never any erosion.','The channel gives an exact duration.','Truncation is evidence of removal, while timing requires separate constraints.','Follow the cut.')],
   brief(i,defend){
     const west=31+i%16,east=32+((i>>4)%16),wTop=defend?18:14,eTop=defend?14:17,r=1+(i%3);
     const [lo,hi]=gapBounds(west,wTop,r),[a,b]=gapBounds(east,eTop,r);
     return report(`Logs bracket a gap between the end of lower deposition and the start of upper deposition. West dates are ${west} and ${wTop} million years ago. East dates are ${east} and ${eTop}. Each endpoint may independently shift by up to ${r} million years either way. Use inclusive bounds. No contact textures survive.`,
       num('Which central West age marks the earlier event?',west,'Ma','Larger ages before present are earlier.','Read the West pair.'),
       num('What is the central East gap?',east-eTop,'Myr','Subtract the East upper age from the lower age.','Use central dates.'),
       num('What is the shortest allowed West gap?',lo,'Myr','Move the endpoints toward each other.','Apply both bounds.'),
       num('What is the longest allowed East gap?',b,'Myr','Move the endpoints apart.','Each endpoint can shift.'),
       choice(i,'Which ordering holds for every allowed pair?',gaps,lo>b?0:a>hi?1:2,'Overlapping or touching bands prevent a strict ordering.','Compare the endpoint ranges.'),
       ask(i+1,'What history can the dates alone support?','Erosion or nondeposition could explain the gap.','Only erosion is possible.','The basin was continuously recorded.','More local field evidence is needed to distinguish the causes.','Dates constrain the gap, not its mechanism.'));
   }
 });
 const skyForecasts=[
   [[4,0,4,0],[3,1,3,2],[4,1,4,3]],
   [[0,4,4,4],[2,3,1,3],[1,3,3,3]],
   [[0,0,0,4],[2,1,1,3],[0,1,1,1]]
 ];
 const wetPick=['System A','System B','Equal error'];
 function rainScore(truth,forecast){return truth.reduce((sum,n,i)=>sum+(forecast[i]-n)**2,0)}
 machine('U11-P02','Meteorology',{
   title:'Will it rain?',clip:'isobars',
   goal:'Compare two probability forecasts on withheld dates. Test whether the winning system also beats a fixed local climate forecast.',
   lines:['The radar scans the sky.','Forecasters assign a chance of rain.','Tomorrow supplies the observation.','Which forecast holds up across seasons?'],
   prediction:ask(0,'What does a well calibrated forecast of seventy percent rain suggest?','Rain on about seven of ten comparable occasions over many trials','Rain for exactly seventy percent of each day','Rain is guaranteed','Calibration is a frequency property over many comparable predictions.','Think about repeated forecasts.'),
   reason:ask(1,'Why include a fixed climate forecast?','To check whether a system improves on a simple benchmark','To make rain more common','To erase seasonal differences','A reference shows how well a simple local frequency would do.','Compare the score with a baseline.'),
   controls:[ctrl('season','Withheld dates',['Spring','Summer','Autumn']),ctrl('source','Forecast',['System A','System B','Climate']),ctrl('normal','Climate frequency',['25%','50%','75%'])],
   steps:[['Check A on spring dates.',0,0,0],['Check B on those dates.',0,1,0],['Use a fifty percent benchmark.',0,2,1],['Take that benchmark into summer.',1,2,1],['Check A on summer.',1,0,1],['Compare B in summer.',1,1,1]],
   script:[[0,0,0],[0,1,0],[1,2,1],[1,1,1]],
   note:'Four held-out days per season. Binary Brier score is the mean squared gap between forecast probability and outcome, one for rain and zero for dry. Forecasts are in quarters. Sum squared quarter-step gaps and divide by 64 for the score. Lower is better. The selected climate frequency is a hypothetical benchmark fixed before evaluation. Four days cannot establish calibration.',
   task:'Keep one reference fixed and compare scores season by season. Find a ranking reversal. Why should you avoid selecting the climate reference on the test dates?',
   run({season,source,normal}){
     const [obs,a,b]=skyForecasts[season],all=[a,b,Array(4).fill(1+normal)],row=all[source],nums=all.map(v=>rainScore(obs,v));
     return [{obs,row,nums},[['A score',nums[0]+'/64'],['B score',nums[1]+'/64'],['Climate',nums[2]+'/64'],['Shown score',nums[source]/64]]];
   },
   diagram({obs,row}){
     return pins(4,66,107,143,31,(j,x,y,w)=>{
       const h=37*row[j];
       return box(x,y,w,206,'#091932')+(h?box(x+44,305-h,54,h,ice):'')+
         text(x+w/2,143,(25*row[j])+'%',white,23)+text(x+w/2,354,obs[j]?'Rain':'Dry',obs[j]?teal:amber,22);
     })+text(400,411,'Chance of rain   /   Observed weather',white,23);
   },
   guide:[num('A probability of three quarters meets a dry day. What is the squared gap in quarter-step units?',9,'squared steps','The gap from zero is three steps. Square it.','Work in quarters.'),
     ask(1,'A wins one season and loses in two others. What should go into a report?','All season scores and the short test period','Only the winning season','A guarantee about future weather','The held-out results vary. The amount of evidence matters.','Report uncertainty.')],
   brief(i,defend){
     const y=defend?[0,4,4,0]:[4,0,4,0],a=seq(4,j=>(i>>(2*j))%4),b=defend?[1,2,3,2]:[3,1,2,1],c=defend?1:2;
     const l=rainScore(y,a),r=rainScore(y,b),z=rainScore(y,[c,c,c,c]);
     return report(`Four new days use quarter steps. Dry is zero and rain is four. Outcomes [${y.join(', ')}]. A forecasts [${a.join(', ')}]. B forecasts [${b.join(', ')}]. Climate forecasts ${c} on every day. Sum squared step gaps for each model. Divide by sixty-four for its Brier score. Lower is better.`,
       num('What is the first A forecast in quarter steps?',a[0],'steps','Read the first A entry.','Use the forecast column.'),
       num('What is the squared step gap for A on day one?',(y[0]-a[0])**2,'squared steps','Subtract the observation and square.','Use day one.'),
       num('What is the total squared step error for A?',l,'squared steps','Sum four separate squares.','Do not divide yet.'),
       num('If the first observation flips to the other weather outcome, what is A’s new total?',l-(a[0]-y[0])**2+(a[0]-(4-y[0]))**2,'squared steps','Replace only the first squared gap.','Swap zero and four for day one.'),
       num('Recompute the original climate error total.',z,'squared steps','Repeat the fixed probability on every original day.','Use the unmodified record.'),
       choice(i,'Which system has the lower original Brier score?',wetPick,l<r?0:l>r?1:2,'Both totals have the same denominator, so their order is unchanged.','Score B on the same original days.'));
   }
 });
 const seaClaims=['Redistribution fits','Net cooling fits','Neither alone fits'];
 function coastProfile(top,deep,w){
   const heat=top+deep*w;
   return {heat,key:heat===0?0:heat<0?1:2};
 }
 machine('U11-P03','Oceanography',{
   title:'Beneath a cold patch',clip:'upwelling',
   goal:'Compare a satellite surface anomaly with float measurements. Test whether local redistribution alone can explain the layer heat balance.',
   lines:['A surface patch looks colder.','A float samples beneath it.','Deeper water might gain heat.','Did the whole column cool?'],
   prediction:ask(1,'What can a surface temperature map establish by itself?','The pattern at the surface','Heat content at every depth','The direction of every current','A surface map cannot provide the full vertical profile.','Consider depth.'),
   reason:ask(2,'Why weight each temperature anomaly by layer thickness?','More water stores more heat per degree under the stated assumptions.','Deep water has no heat capacity.','Thickness changes the sign of a temperature anomaly.','Mass per area scales with thickness at fixed density.','Compare volumes over equal areas.'),
   controls:[ctrl('station','Float',['Shelf','Bay','Channel']),ctrl('depth','Lower thickness',[1,2,3]),ctrl('show','Display',['Top only','Both layers'])],
   steps:[['View the shelf surface.',0,0,0],['Add the lower measurement.',0,0,1],['Double the deeper layer thickness.',0,1,1],['Compare Bay.',1,1,1],['Check Channel.',2,1,1]],
   script:[[0,0,0],[0,0,1],[0,1,1],[1,1,1]],
   note:'Synthetic matched observations use a common baseline. The satellite anomaly agrees with the upper float reading. Assume each reading represents its whole layer. One upper thickness unit, constant density and heat capacity. Sum temperature change times thickness in relative heat units. Internal exchange alone conserves this quantity. A net loss could reflect surface cooling or horizontal export. The model cannot resolve those contributions.',
   task:'Test the redistribution claim under several depth assumptions. Contrast the result with a net export account. Identify another observation needed to distinguish a current from surface cooling.',
   run({station,depth,show}){
     const a=[-4,-3,-2][station],b=[2,-1,3][station],w=depth+1,r=coastProfile(a,b,w);
     return [{a,b,w,...r},[['Satellite Δ',a+' °C'],['Upper float Δ',a+' °C'],['Lower float Δ',show?b+' °C':'Hidden'],['Heat change',show?r.heat:'Unknown'],['Reading',show?seaClaims[r.key]:'Need depth']]];
   },
   diagram({a,b,w,params}){
     return text(400,107,'Layer changes from baseline',white,23)+box(72,142,408,57,'#1c6094')+
       text(276,178,a+' °C',white,25)+box(72,203,408,57*w,params.show&&b>0?'#944732':'#17385f')+
       text(276,212+28*w,params.show?b+' °C':'Unknown',white,24)+text(605,179,'1 layer unit',ice,22)+
       text(605,212+28*w,'Depth × '+w,ice,22)+text(400,422,'Constant density and heat capacity',white,21);
   },
   guide:[num('The upper anomaly is minus four at unit thickness. The lower anomaly is plus two at double thickness. What is the heat change?',0,'units','The lower contribution cancels the upper loss.','Weight by thickness.'),
     ask(0,'A matched profile shows a net loss. What remains uncertain?','How much escaped through the surface or moved horizontally','Whether the weighted sum is negative','Whether temperatures were measured','A column difference cannot uniquely identify the exchange pathway.','Distinguish a balance from a mechanism.')],
   brief(i,defend){
     const a=-(1+i%16),b=((i>>4)%16)-4,w=defend?3:2,r=coastProfile(a,b,w);
     return report(`The satellite and upper float agree on a change of ${a} ${a===-1?'tenth':'tenths'} of a degree. The deeper float reports ${b} ${Math.abs(b)===1?'tenth':'tenths'}. Their layer thicknesses are one and ${w} units respectively. Use constant density and heat capacity. Sum change times thickness. Compare pure redistribution, which requires zero, with net cooling, which requires a negative result.`,
       num('What is the signed surface anomaly?',a,'tenths','Read the upper value.','Keep its sign.'),
       num('What contribution comes from the lower layer?',b*w,'units','Multiply the deeper change by its thickness.','Include the layer weight.'),
       num('What is the signed column change?',r.heat,'units','Add both weighted contributions.','Do not count the satellite twice.'),
       num('What change would result if the lower thickness were one unit larger?',r.heat+b,'units','One extra thickness adds one deeper anomaly.','Keep both temperatures fixed.'),
       num('A second team rebuilds the water column from the sensor log. How many distinct depth layers should it include?',2,'layers',
         'Record the sampling depth for each sensor. The satellite and upper float represent the same layer.',
         'Group the readings by depth.'),
       choice(i,'Which hypothesis fits the original balance?',seaClaims,r.key,'A positive change requires a net gain. A matching balance alone cannot identify the cause.','Compare the original sum with zero.'));
   }
 });
 const pathsWater=['Meadow','Storage','Equal score'];
 function catchScore(b,r,t){
   const cost=[6,8],benefits=[[6,4],[3,8]];
   const runoff=benefits.map(([base,extra])=>Math.max(0,r-base-(r>=12?extra:0)));
   const access=[5,2],score=runoff.map((x,i)=>x*t+access[i]),allowed=cost.map(n=>n<=b);
   return {cost,runoff,score,allowed};
 }
 machine('U11-P04','Environmental Science',{
   title:'Where the storm goes',clip:'weir',
   goal:'Choose a watershed portfolio under budget. Compare remaining runoff and loss of access across storms and priorities.',
   lines:['Rain falls across a watershed.','Some land holds water longer.','Different plans change access too.','Which choice survives a heavier storm?'],
   prediction:ask(2,'What can happen when permeable ground is covered with pavement?','Less water can enter the ground.','Rain can no longer fall there.','All water evaporates immediately.','Cover can redirect water into runoff.','Follow the path after rain.'),
   reason:ask(1,'Why report access alongside the runoff total?','Water benefits and loss of access can affect different communities.','A single total guarantees fairness.','Access cannot affect a decision.','Stakeholders can experience different costs.','Ask who uses each site.'),
   controls:[ctrl('plan','Portfolio',pathsWater.slice(0,2)),ctrl('budget','Budget',[6,8]),ctrl('storm','Runoff input',[8,12,16]),ctrl('priority','Weight on runoff',[1,2,3])],
   steps:[['Check Meadow at the low budget.',0,0,0,0],['Try Storage at that budget.',1,0,0,0],['Allow eight points.',1,1,0,0],['Prioritize runoff reduction.',1,1,0,2],['Switch to Meadow.',0,1,0,2],['Test the heavier storm.',0,1,2,2]],
   script:[[0,0,0,0],[0,1,1,0],[1,1,1,0],[1,1,2,2]],
   note:'Synthetic design exercise. Meadow costs six and retains six units. Storage costs eight and retains three. At inflow twelve or higher both activate overflow areas and retain four and eight additional units respectively. Access penalties are five for Meadow and two for Storage. Loss is weighted remaining runoff plus access penalty. A lower feasible loss wins. These rules illustrate thresholds, not a site prediction.',
   task:'Choose a plan before seeing the larger storm. Does it still fit the budget and minimize loss? Name a local group whose costs the access score may conceal.',
   run({plan,budget,storm,priority}){
     const r=8+storm*4,b=6+2*budget,u=catchScore(b,r,priority+1);
     return [{...u,r},[['Cost',u.cost[plan]+' of '+b],['Remaining runoff',u.runoff[plan]],['Access penalty',plan?2:5],['Loss',u.score[plan]],['Budget',u.allowed[plan]?'Fits':'Over']]];
   },
   diagram({r,params,runoff,score,allowed}){
     return text(400,105,'Rain retained and runoff remaining',white,22)+grid(2,j=>{
       const y=159+j*110,x=196,h=r-runoff[j];
       return text(104,y+26,pathsWater[j],params.plan===j?teal:white,23)+box(x,y,33*h,39,teal)+
        box(x+33*h,y,33*runoff[j],39,amber)+text(x,y+74,allowed[j]?'Loss '+score[j]:'Over budget',ice,21,'start');
     })+text(400,410,'Mint retained   /   Gold runoff',white,23);
   },
   guide:[num('A storm sends sixteen units. Storage retains three plus eight additional units. How much remains?',5,'units','Subtract eleven from sixteen.','Include the overflow area.'),
     ask(0,'Should one preferred weighting be treated as a physical law?','No, the weighting reflects priorities.','Yes, it is independent of community values.','Yes, if the arithmetic is correct.','A priority weight is a decision about tradeoffs.','Separate a measurement from a preference.')],
   brief(i,defend){
     const rain=12+i%16,a=1+((i>>4)%16),t=defend?3:1;
     const l=(rain-10)*t+a,h=(rain-11)*t+5;
     return report(`Both plans fit an eight-point budget. Meadow costs six and Storage eight. The test storm brings ${rain} units. With overflow areas active Meadow retains ten and Storage eleven. Their local access penalties are ${a} and five. Loss equals remaining runoff times ${t} plus access penalty. A separate budget cut removes one point.`,
       num('What budget is left after the cut?',7,'points','Subtract one from eight.','The cut affects the budget alone.'),
       num('How much runoff remains with Meadow?',rain-10,'units','Remove the amount retained.','Use the active overflow value.'),
       num('What is the original Meadow loss?',l,'points','Weight its runoff, then add its local penalty.','Use the first penalty.'),
       num('What is the original Storage loss?',h,'points','Weight remaining runoff and add five.','Storage retains eleven.'),
       choice(i,'Which plan has lower loss before the cut?',pathsWater,l<h?0:l>h?1:2,'Both plans fit the original budget.','Compare the two losses.'),
       ask(i+1,'What remains feasible after the budget cut?','Only Meadow','Only Storage','Both plans','Only six is within the reduced limit of seven.','Check costs again.'));
   }
 });
})(typeof window==='undefined'?globalThis:window);
