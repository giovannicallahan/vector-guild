/* Algorithms • Small routes, searches and observation plans. Each mission is a deterministic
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
   const id='skyalg'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="630" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#474063"/><stop offset=".62" stop-color="#192039"/><stop offset="1" stop-color="#080b18"/></radialGradient>
     <linearGradient id="${id}m" x2="0" y2="1"><stop stop-color="#bdced7"/><stop offset=".18" stop-color="#688796"/><stop offset=".55" stop-color="#29415b"/><stop offset="1" stop-color="#0b1729"/></linearGradient></defs>
     ${rect(0,0,800,450,'url(#'+id+'n)',0)}
     ${many(46,i=>dot((i*137+17)%800,65+(i*i*31+17*i)%300,i%5===0?1.8:.9,'#8addff99'))}
     ${many(9,i=>line(400+(i-4)*54,300,400+(i-4)*136,405,'#6999ef43',2))}
     ${line(0,359,800,359,'#60789939',2)}
     ${body.replaceAll('@metal','url(#'+id+'m)')}
     ${rect(0,0,800,63,'#031125db',0)}${txt(400,43,title,White,36)}
     ${rect(0,385,800,65,'#041022ea',0)}${txt(400,429,bottom,Gold,34)}
   </svg>`;
 }


 const opts=(seed,ask,list,why,clue)=>pick(seed,ask,...list.split('|'),why,clue);
 function lesson(tag,m){
   const id='U06-P09-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Algorithms',experiment,draw,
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
 const powers=[2,4,8,16];
 const ids=['A','B','C','D'];

 const speech={
   11:'A telescope records several sky positions.|The list grows with every visit.|Some procedures compare every possible pair.|Which quantity measures the input itself?',
   12:'Double the size of the catalog.|Watch the number of checks change.|Two approaches grow at different rates.|Which difference matters on larger inputs?',
   13:'A marker crosses the readings.|One value stays in memory.|Compare that value with the completed prefix.|What remains true after every step?',
   14:'The search checks one entry at once.|A match can end the search.|An absent target may need more work.|Which assumption makes an earlier stop safe?',
   21:'A large task splits into two.|Each smaller task follows the same rule.|One tiny task needs no further division.|What guarantees that the splitting stops?',
   22:'The list is already ordered.|Compare the target with the middle.|Only one side can remain relevant.|When is there nowhere left to search?',
   23:'Two sorted runs approach the merge.|Compare their first remaining values.|Equal values came from different runs.|Which copy should keep its earlier position?',
   24:'One record needs no merging.|Larger inputs split into smaller halves.|Every level sends records through a merge.|How much work does each level add?',
   31:'Signals spread outward from the launch point.|Nearby stations enter the queue first.|Each new layer adds one edge.|Does this route also cost the least?',
   32:'A search follows one branch deeply.|One station has no unvisited neighbors.|The search returns to an earlier fork.|Which branch should it explore next?',
   33:'A mission depends on the previous one.|Only ready missions can launch.|Each completion may release another task.|What happens if nothing is ready?',
   34:'A proposed schedule lists every mission.|An arrow marks each required dependency.|A new dependency closes a loop.|Can any ordering still satisfy every arrow?',
   41:'Several visits compete for telescope time.|One candidate finishes before the others.|Exchange the first visit in a schedule.|Which later visits can still fit?',
   42:'Four outposts need a connected network.|Each possible link has a cost.|A cheaper crossing may replace another link.|Which links form a minimum spanning tree?',
   43:'The nearest unsettled station is selected.|A new path may improve another estimate.|Every remaining edge costs at least zero.|When can a distance become final?',
   44:'The direct route needs one jump.|Another route starts with a cheap edge.|Neither rule checks the complete journey.|Which choice survives a full comparison?',
   51:'Each observation takes some available time.|Every choice leaves a smaller decision.|Try skipping and taking the same visit.|Which information defines the remaining problem?',
   52:'Several routes reach the same decision.|The first visit computes an answer.|A later visit can reuse it.|Which details must the cache remember?',
   53:'The table records a best score.|That number hides the actual choices.|Follow each saved decision in reverse.|Which observations built the winning plan?',
   54:'Tonight has a strict observing budget.|Each request can be accepted once.|Compare complete plans that fit the time.|Can you recover an optimal schedule?',
   61:'Several observations compete for the highest value.|A comparison eliminates one possible winner.|Other candidates still have no recorded loss.|How much evidence must any method collect?',
   62:'A fast plan looks nearly optimal.|An exact check gives a reference score.|Compare the gap on this instance.|What guarantee does that single comparison support?',
   63:'The observation catalog doubles in size.|A timer reports a longer run.|Repeat the test at another size.|What can those measurements actually establish?',
   64:'Two planners use the same budget.|One tests every feasible combination.|The other commits to an early choice.|Where does the evidence for quality end?'
 };
 // Cost units are defined per exercise. Work is distinct from input length.
 const pairs=n=>n*(n-1)/2;
 lessons(11,{
   title:'How big is the input?',goal:'Separate input length from the work of inspecting records or unordered pairs.',
   prediction:opts(1,'A list stores five positions. What is n if input size means the number of positions?','5|10|The number of pair checks.','This input model counts records.','Separate data size from processing.'),
   reason:opts(0,'Why can a pair scan take more steps than the list length?','One position can participate in several pairs.|The positions are always repeated in memory.|A single comparison changes n.','Count unordered pairs of different positions once.','Fix one position and vary its partner.'),
   controls:[['Positions',['2','3','4','5']],['Inspect',['Each record','Each unordered pair']]],
   trials:[[0,1,'Inspect one pair.'],[3,1,'Join every pair among five.'],[3,0,'Keep five positions and inspect each once.']],
   film:[[0,0],[3,0],[2,1],[3,1]],
   observe(a,b){const n=a+2;return state(a,b,[['Input records',n],['Inspections',b?pairs(n):n],['Partners per position',b?n-1:'None']],
     'A position is one fixed-size record. In pair mode each distinct pair is inspected once and order is ignored. Each position has n minus one partners. Divide their total by two because each edge has two ends.','Hold the input size fixed and change the task.',{n});},
   paint:({n,b},s)=>['Input size · '+n,b?'One check per link':'One check per position',(()=>{
     const xy=seq(n,j=>[400+214*Math.sin(j*2*Math.PI/n),218-123*Math.cos(j*2*Math.PI/n)]);
     return (b?xy.map((p,j)=>xy.slice(j+1).map(q=>line(...p,...q,Gray,5)).join('')).join(''):'')+
       xy.map(([x,y],j)=>dot(x,y,20,b?Gold:Cyan,Deep,4)).join('')+scan(97,349,180,s);
   })()],
   guide:number('Four positions are checked in unordered pairs. How many comparisons?',6,'pairs','There are three partners each and each pair has two endpoints.','Count each link once.')
 },(i,rev)=>{
   const n=origin(i,rev,6,2);
   return specimen('A survey has '+n+' fixed-size records. A scan compares every unordered pair of different records exactly once.'+(rev?' One new record then arrives.':''),
     number(rev?'How many additional pairs involve the new record?':'How many pairs are inspected?',rev?n:pairs(n),'pairs','Every old record pairs once with a new arrival. In a complete scan each link has two endpoints.','Avoid counting a reversed pair twice.'),
     opts(i,'If the scan changes but the input list stays fixed, what happens to n?','It stays fixed.|It becomes the comparison count.|It becomes the size of a pair.',
       'The cost model and input measure answer separate questions.','Read the definition of n.'));
 });
 const costs=[n=>3*n,n=>n*n,n=>n+15];
 lessons(12,{
   title:'What doubling reveals',goal:'Compare growth rates without treating small-input constants as negligible in a real run.',
   prediction:opts(0,'An exact n squared operation count changes how when n doubles?','It quadruples.|It doubles.|It adds two.','Both factors of n double.','Substitute twice the input size.'),
   reason:opts(1,'Can two linear formulas have different operation counts?','Yes, constants and lower-order terms matter.|No, equal growth means equal runtime.|Only if the inputs are empty.','A growth class describes long-run behavior rather than an exact count.','Compare n plus a constant with a multiple of n.'),
   controls:[['Initial n',powers],['Rule',['3n','n²','n + 15']]],
   trials:[[1,0,'Double a proportional rule.'],[1,1,'Use a squared rule.'],[1,2,'Inspect a fixed startup cost.']],
   film:[[1,0],[2,0],[2,1],[3,2]],
   observe(a,b){const n=powers[a],first=costs[b](n),second=costs[b](2*n);
     return state(a,b,[['Initial n',n],['Initial work',first],['Doubled input work',second],['Tight growth',b===1?'Quadratic':'Linear']],
       'Counts are exact for these three toy rules. The fixed startup term changes finite ratios. A linear leading term still determines the eventual growth of n + 15.','Compare the bars at one input size before changing it.',{n,first,second});},
   paint:({b,n,first,second},s)=>[['3n','n²','n + 15'][b],'Operation counts',bars(s,first,second,['n = '+n,'n = '+2*n])],
   guide:number('A rule uses n + 12 operations. What is the count after n doubles from 10 to 20?',32,'operations','The fixed cost is paid once.','Double only the variable.')
 },(i,rev)=>{
   const n=origin(i,rev,5,2),k=(i+Number(rev))%2;
   return specimen('A counter uses '+(k?'n²':'3n')+' + 5 operations at input size n. Raise n from '+n+' to '+2*n+'.',
     number(rev?'How many operations are added?':'How many operations at the new size?',(k?n*n*(rev?3:4):n*(rev?3:6))+(rev?0:5),'operations',
       'Evaluate at both sizes. The fixed term cancels in the difference.','The constant is paid once per run.'),
     claim(i,'Which tight growth description fits?','Linear.|Quadratic.|Constant.',k,'The highest growth term dominates.','Inspect the variable term.'));
 });
 const signals=[[7,2,8,3,9],[4,6,5,1,8]];
 lessons(13,{
   title:'A promise after every step',goal:'Use a loop invariant to explain a running minimum and identify a broken update.',
   prediction:opts(2,'After three processed values, what does the running minimum guarantee?','The smallest value among those three.|The final minimum of all unseen values.|The third value itself.','The invariant covers the processed prefix.','Separate visited from unvisited values.'),
   reason:opts(0,'Why update only when the new reading is smaller?','Otherwise the previous minimum remains valid.|The list must already be sorted.|A larger reading replaces all earlier readings.','A smaller value becomes the new minimum. Otherwise none of the processed candidates improves it.','Compare one new value with the current minimum.'),
   controls:[['List',signals.map(x=>x.join(', '))],['Processed',['1','2','3','4','5']]],
   trials:[[0,0,'Initialize on the first reading.'],[0,2,'Advance beyond a larger reading.'],[1,4,'Check the full second list.']],
   film:[[0,0],[0,2],[1,3],[1,4]],
   observe(a,b){const prefix=signals[a].slice(0,b+1),value=Math.min(...prefix);
     return state(a,b,[['Processed',prefix.join(', ')],['Saved minimum',value],['Comparisons',b]],
       'The first number initializes the minimum. Each next comparison preserves the claim that the saved value is the smallest processed so far. At termination the prefix covers the entire input.','Track the claim from initialization through termination.',{value});},
   paint:({a,b,value},s)=>['Processed · '+(b+1),intro(s,'Check the highlighted prefix','Minimum · '+value),row(signals[a],s,range(b+1))],
   guide:number('A minimum loop has processed 8, 3 and 5. What should it store?',3,'value','The final larger input leaves the smaller value unchanged.','Check the entire prefix.')
 },(i,rev)=>{
   const n=origin(i,rev,9),k=(i+Number(rev))%2,v=k?n+3:n-2;
   return specimen('A correct running minimum has processed '+(n+5)+', '+n+' and '+(n+2)+'. The next reading is '+v+'.'+(rev?' A draft always overwrites the saved value with the latest reading.':''),
     number('What should the updated minimum be?',Math.min(n,v),'value','Compare the new reading with the smallest earlier one.','The most recent reading need not be the smallest.'),
     claim(i,rev?'Does the draft happen to preserve the invariant on this step?':'Should the saved minimum change?','Yes.|No.|No comparison is possible.',k,'The new reading replaces the minimum only when smaller in this trace.','Use the prefix invariant.'));
 });
 const scans=[[2,4,7,8,11],[2,8,4,7,11]];
 lessons(14,{
   title:'Permission to stop',goal:'Defend the worst case for sequential search and the condition for stopping at an overshoot.',
   prediction:opts(0,'An unsorted list may contain a target anywhere. How many entries might have to be checked?','Every entry.|Only the first entry.|Always half.','An absent target requires ruling out all positions in this model.','Imagine the final unseen entry.'),
   reason:opts(1,'When is the first larger entry a safe stopping point for an ascending search?','When the sequence is known to be nondecreasing.|Whenever the first entry is small.|When the list is displayed as a row.','Every later value is then at least as large.','Check the ordering guarantee.'),
   controls:[['Input',['Sorted','Unsorted']],['Target',['4','6','12']]],
   trials:[[0,0,'Find four on sorted data.'],[1,0,'Test an unsafe early exit.'],[1,2,'Search beyond every value.']],
   film:[[1,2],[0,0],[0,1],[1,0]],
   observe(a,b){const values=scans[a],target=[4,6,12][b],hit=values.findIndex(v=>v===target),bound=values.findIndex(v=>v>=target);
     const stop=bound<0?values.length:bound+1;
     return state(a,b,[['Full-rule checks',hit<0?values.length:hit+1],['Overshoot-rule checks',stop],['Overshoot result',values[bound]===target?'Found':'Absent'],['Guaranteed safe on this order?',a?'No':'Yes']],
       'Ordinary search stops on equality or exhaustion. The comparison stops at the first entry equal to or larger than the target. It is safe on sorted data. On unsorted data it can miss a later match, even if some examples happen to work.','Locate the later four after an overshoot.',{target,stop});},
   paint:({a,target,stop},s)=>['Target · '+target,a?'Unsorted · trial early exit':'Sorted · stop on equal or greater',row(scans[a],s,range(stop))],
   guide:number('An unsorted list of eight entries has no match. Count the element checks needed by ordinary sequential search.',8,'checks','Every position must be examined.','The target is absent.')
 },(i,rev)=>{
   const n=origin(i,rev,14),k=i+4;
   return specimen('A list of '+n+' entries '+(rev?'has no order guarantee':'is sorted ascending')+'. The first '+k+' entries are below the target. The next is larger. The target is absent. Each inspected entry costs one check.',
     number('How many checks does a left-to-right sequential scan with a safe early exit perform?',rev?n:k+1,'checks','A sorted sequence rules out every remaining value once a larger one appears. Without that guarantee, absence takes a full scan.','Include the first overshoot.'),
     opts(i,'What extra storage does a loop with only a fixed number of index and value variables use in the word model?','Constant auxiliary words.|One copy of the entire list.|Quadratically many entries.',
       'The loop needs only a fixed number of working words.','Exclude the input itself.'));
 });

 // The divide-and-conquer traces use an explicit base case and split rule.
 lessons(21,{
   title:'Smaller until one remains',goal:'Distinguish the number of recursive calls from the maximum active depth.',
   prediction:opts(1,'What is needed before a divide-and-conquer routine can return from its smallest case?','A base case with a direct result.|Another identical recursive call.|A larger input.','A base case performs no further recursion.','Inspect the smallest allowed problem.'),
   reason:opts(2,'Why does a two-way split stop on these nonempty lists?','Every child is strictly smaller until length one.|The total number of records must fall at each level.|Two is always a small answer.','The decreasing size follows one branch at a time.','Trace the longest branch.'),
   controls:[['Length',['1','2','4','8']],['Inspect',['All calls','One active chain']]],
   trials:[[0,0,'Run the one-element base.'],[3,0,'Count all calls on eight.'],[3,1,'Trace one deepest active chain.']],
   film:[[1,0],[2,0],[0,1],[3,1]],
   observe(a,b){const n=2**a;
     return state(a,b,[['Length',n],['Total calls',2*n-1],['Maximum active calls',a+1],['Highlighted',b?a+1:2*n-1]],
       'Each nonleaf call makes two equal half-size calls sequentially. The diagram counts the initial invocation and single-element leaves. Completed sibling calls do not all need stack space together.','Compare the whole tree with one active chain.');},
   paint:({a,b},s)=>['Length · '+2**a,b?'One deepest chain':'Full call tree',
     many(a+1,j=>many(2**j,k=>{const x=80+640*(k+.5)/2**j,y=99+80*j,px=80+640*(Math.floor(k/2)+.5)/2**(j-1),col=!b||!k?Gold:Slate;
       const f=24/Math.hypot(x-px,80);return (j?line(px+f*(x-px),y-80+80*f,x,y,col,4):'')+dot(x,y,22,Deep,col,4)+tag(x,y+10,2**(a-j),col);
     }))+scan(162,374,476,s)],
   guide:number('A length-four list splits into equal halves until one element. How many single-element leaves?',4,'leaves','Each original element reaches one leaf.','Count the base cases.')
 },(i,rev)=>{
   const n=origin(i,rev,7),runs=i%3+2;
   return specimen('A nonempty list of '+n+' records splits into two nonempty sublists per internal call until singletons.'+(rev?' Repeat this for '+runs+' independent lists of that size.':''),
     number(rev?'Count all base-case calls across those lists.':'Count all internal calls in this full binary recursion tree.',rev?n*runs:n-1,'calls','One list has n singleton leaves. Each split raises the pending piece count by one, so n minus one splits are needed.','Distinguish split calls from singleton calls.'),
     opts(i,'Must the active call depth equal the total number of calls?','No, sibling calls can run sequentially.|Yes, every invocation stays active.|Yes, every call is a leaf.',
       'A returned sibling no longer occupies its call frame.','Consider one root-to-leaf chain.'));
 });
 const sorted=[2,4,6,8,10,12,14];
 function probes(target){
   let lo=0,hi=sorted.length;const log=[];
   while(lo<hi){
     const mid=Math.floor((lo+hi)/2),v=sorted[mid];
     log.push({lo,hi,mid,v});
     if(v===target)break;
     if(v<target)lo=mid+1;else hi=mid;
   }
   return log;
 }
 lessons(22,{
   title:'The shrinking interval',goal:'Use the half-open binary search invariant and stop correctly on a failed search.',
   prediction:opts(0,'When the middle value is smaller than the target, what can be discarded in a sorted ascending list?','Everything through the middle position.|Only the final element.|The upper half.','No discarded value exceeds that middle value.','Use the ordering assumption.'),
   reason:opts(1,'Why stop when lo equals hi in [lo, hi)?','The candidate interval is empty.|One position remains.|Every element must match.','The upper endpoint is excluded.','Count the indices in the interval.'),
   controls:[['Target',['6','9','16']],['Probe',['First','Second','Third']]],
   trials:[[0,0,'Inspect the root comparison.'],[0,2,'Find a present target.'],[1,2,'Exhaust a gap.']],
   film:[[2,0],[0,0],[0,1],[1,2]],
   observe(a,b){const target=[6,9,16][a],{lo,hi,mid,v}=probes(target)[b],next=v<target?[mid+1,hi]:[lo,mid];
     return state(a,b,[['Before','['+lo+', '+hi+')'],['Mid index',mid],['Compared',v],['After',v===target?'Found':next[0]===next[1]?'Absent':'['+next.join(', ')+')']],
       'The zero-based interval includes lo and excludes hi. Take the floor of their average. On failure discard the tested position. All three selected examples take three probes.','Trace the excluded endpoint and the next interval.',{mid,target});},
   paint:({mid,target,b},s)=>['Target · '+target,'Probe · '+(b+1),row(sorted,s,[mid])],
   guide:number('For lo = 2 and hi = 7, what is floor((lo + hi) / 2)?',4,'index','Round the half down.','The upper endpoint remains excluded.')
 },(i,rev)=>{
   const lo=origin(i,rev,4),hi=lo+6+i%3,mid=Math.floor((lo+hi)/2),low=(i+Number(rev))%2;
   return specimen('The sorted search interval is ['+lo+', '+hi+'). Use floor((lo + hi) / 2). The middle value is '+(low?'below':'above')+' the target.',
     number(rev?'Find the changed boundary after discarding the tested position.':'Give the index just tested.',mid+(rev&&low?1:0),'index','A middle value below target moves lo to mid plus one. Otherwise a larger middle value moves hi to mid.','First compute the mid index.'),
     claim(i,'Which endpoint changes?','The exclusive upper endpoint.|The inclusive lower endpoint.|Neither endpoint.',low,'The direction follows the comparison in ascending order.','Discard the side that cannot contain the target.'));
 });
 const runs=[['2L','6L'],['2R','5R']];
 function merge(rightFirst){
   const [left,right]=runs.map(x=>[...x]),out=[];
   while(left.length&&right.length){
     const diff=Number(left[0][0])-Number(right[0][0]);
     out.push(diff<0||!diff&&!rightFirst?left.shift():right.shift());
   }
   return out.concat(left,right);
 }
 lessons(23,{
   title:'A tie between the runs',goal:'Trace a merge and explain how choosing the left copy on a tie preserves stability.',
   prediction:opts(1,'Which values are compared next during an ordinary two-way merge?','The first remaining value in each sorted run.|Both largest values regardless of progress.|Only the lengths.','The minimum remaining value must occur at one of the two heads.','Both input runs are sorted.'),
   reason:opts(0,'Equal keys start on the left and right in original order. Which tie choice preserves it?','Take the left copy first.|Take the right copy first.|Discard both copies.','Stability preserves the relative order of equal keys.','Which copy occurred earlier in the input?'),
   controls:[['Tie rule',['Left first','Right first']],['Emitted',['1','2','3','4']]],
   trials:[[0,0,'Inspect the tied first output.'],[1,0,'Reverse the tie rule.'],[1,3,'Check the completed output.']],
   film:[[0,0],[0,1],[1,1],[1,3]],
   observe(a,b){const out=merge(a).slice(0,b+1);
     return state(a,b,[['Original','2L, 6L, 2R, 5R'],['Output prefix',out.join(', ')],['Stable choice?',a?'No':'Yes']],
       'L and R label original runs and are not part of the sort key. Each input run is sorted by its numeric key. Both policies produce nondecreasing keys. Only left-first keeps these equal items in their original order.','Compare the labels beside the equal keys.',{out});},
   paint:({a,out},s)=>[a?'Right first':'Left first','Output prefix',
     chip(204,136,228,'2L   6L')+chip(596,136,228,'2R   5R')+row(out,s,[],268,false)],
   guide:opts(0,'Which order is stable for equal keys first tagged A and then B?','A before B.|B before A.|Only A remains.','Stability preserves earlier order.','Keep both records.')
 },(i,rev)=>{
   const n=origin(i,rev,6),m=i+4;
   return specimen('Merge sorted runs of lengths '+n+' and '+m+'.'+(rev?' Every left key is smaller than every right key. Stop comparing when one run empties.':' Assume interleaving can continue until just one item remains.'),
     number(rev?'How many head-to-head comparisons are made?':'What is the maximum number of head-to-head comparisons?',rev?n:n+m-1,'comparisons','After one side empties the rest copy without comparisons. A left run strictly below the right empties first.','Separate comparisons from output writes.'),
     opts(i,'If equal keys occur in a different example, what preserves stability?','Prefer the earlier left run when tied.|Discard equal keys.|Always copy the right run first.',
       'Choose the earlier input when the keys agree.','Consider equal but distinct records.'));
 });
 lessons(24,{
   title:'Count work by level',goal:'Defend the merge-work recurrence on balanced inputs, including the base case.',
   prediction:opts(2,'A one-element list needs how many writes into a merged output?','Zero.|One merge per element.|Two merges.','The base case is already sorted.','Check the stopping rule.'),
   reason:opts(1,'Why does every full merging level write n items?','The runs partition all n items.|Each level compares every possible pair.|All records disappear at the leaves.','At a fixed merge level each element occurs in one merged output.','Sum the lengths across that level.'),
   controls:[['Records',['1','2','4','8']],['Measure',['Output writes','Merge calls']]],
   trials:[[0,0,'Inspect the base case.'],[3,0,'Count writes across levels.'],[3,1,'Compare the number of merges.']],
   film:[[0,0],[1,1],[2,0],[3,0]],
   observe(a,b){const n=2**a;
     return state(a,b,[['Merging levels',a],['Total output writes',n*a],['Merge calls',n-1],['Selected measure',b?n-1:n*a]],
       'For powers of two, W(1) = 0 and W(n) = 2W(n/2) + n for merged-output writes. This excludes buffer setup and copying back. Each merger is a separate call. These different metrics need different recurrences.','Inspect one full level before totaling all levels.',{n});},
   paint:({a,b,n},s)=>['Records · '+n,b?'One block per merge':'One block per output write',
     (a?many(a,j=>tag(154,139+89*j,'Level '+(j+1))+meter(283,111+89*j,b?n/2**(j+1):n,n,Gold)):chip(400,217,326,'Base case'))+scan(128,355,544,s)],
   guide:number('Eight records are written once at each of three merge levels. Count the merged-output writes.',24,'writes','Each level processes all eight records.','Multiply writes per level by levels.')
 },(i,rev)=>{
   const n=2**(i%4+2),bytes=origin(i,rev,7,3),levels=Math.log2(n);
   return specimen('A balanced merge sort handles '+n+' records of '+bytes+' bytes each. Count one write per record per merge level.'+(rev?' Also copy each merged record back once per level.':' Exclude copying back.')+' Singletons require no merge.',
     number('How many bytes are written in total?',n*bytes*levels*(rev?2:1),'bytes','Halve down to one to count the levels. Each level processes every record. Include a copy-back only if required.','Count levels separately from bytes per record.'),
     opts(i,'What is the tight growth in record count with fixed record size?','n log n.|n².|Constant.',
       'There are logarithmically many levels with linear work in each.','Use the level argument.'));
 });

 // A four-outpost network. Links are undirected unless an arrow is shown.
 const coordinates=[[137,222],[400,105],[400,340],[663,222]];
 const links=[[0,1],[0,2],[1,3],[2,3]];
 const edges=extra=>extra?[...links,[0,3]]:links;
 const label=v=>ids[v];
 const pathText=walk=>chain(walk.map(label));
 const adjacent=(u,network)=>network.filter(e=>e.includes(u)).map(([a,b])=>u===a?b:a).sort((a,b)=>a-b);
 function map(s,network,order,highlight=[],directed=false,weights=[]){
   return network.map(([a,b],j)=>{
     const [x,y]=coordinates[a],[u,v]=coordinates[b],sel=highlight.includes(j),c=sel?Gold:Gray;
     const d=Math.hypot(u-x,v-y),dx=(u-x)/d,dy=(v-y)/d;
     const body=directed?arrow(x+dx*35,y+dy*35,u-dx*35,v-dy*35,c,sel?8:4):line(x,y,u,v,c,sel?9:5);
     return body+(weights.length?dot((x+u)/2,(y+v)/2,22,Deep,c,3)+tag((x+u)/2,(y+v)/2+10,weights[j],White):'');
   }).join('')+coordinates.map(([x,y],j)=>{
     const k=order.indexOf(j),lit=k!==-1;
     return dot(x,y,34,lit?'#583c28':Deep,lit?Gold:Cyan,4)+tag(x,y+10,label(j),lit?Gold:White);
   }).join('')+scan(110,349,186,s);
 }
 function traversal(network,depth,reverse){
   const log=[],seen=new Set(),parent={},queue=[0];
   function visit(u){
     if(seen.has(u))return;
     seen.add(u);log.push(u);
     const next=adjacent(u,network);
     if(reverse)next.reverse();
     for(const v of next){
       if(seen.has(v)||!depth&&queue.includes(v))continue;
       parent[v]=u;
       if(depth)visit(v);else queue.push(v);
     }
   }
   while(queue.length)visit(queue.shift());
   return {log,parent};
 }
 function treeEdges(network,log,parent){
   return network.flatMap(([u,v],j)=>log.includes(u)&&log.includes(v)&&(parent[v]===u||parent[u]===v)?[j]:[]);
 }
 const counts=['1','2','3','4'];
 lessons(31,{
   title:'A wave of discoveries',goal:'Follow breadth-first search by distance in edges and distinguish this from minimum weight.',
   prediction:opts(0,'What does ordinary breadth-first search minimize on an unweighted graph?','Edge count from the start.|The sum of arbitrary fuel costs.|The number of station names.','Breadth-first search explores successive edge-count layers.','One edge advances one level.'),
   reason:opts(1,'Which waiting rule processes discovered vertices in their arrival order?','First in, first out.|Last in, first out.|Largest edge cost first.','A queue preserves discovery order. Marking on discovery avoids duplicate enqueues.','Keep the earliest waiting entry first.'),
   controls:[['Map',['Four links','Add link AD']],['Processed',counts]],
   trials:[[0,0,'Start from A.'],[0,3,'Find D through the first layer.'],[1,3,'Try the direct link.']],
   film:[[0,0],[0,1],[0,2],[1,3]],
   observe(a,b){const network=edges(a),{log,parent}=traversal(network,false,false),done=log.slice(0,b+1);
     const path=[3];while(path[0]!==0)path.unshift(parent[path[0]]);
     return state(a,b,[['Processed',pathText(done)],['Complete BFS route to D',pathText(path)],['Minimum hops',path.length-1]],
       'Undirected links are AB, AC, BD and CD, with optional AD. The first-in, first-out search begins at A and scans neighbors alphabetically. The drawing highlights processed vertices and their tree links. The final route is listed separately.','Compare hop counts before and after opening AD.',{network,done,marked:treeEdges(network,done,parent)});},
   paint:({network,done,marked,a},s)=>[a?'BFS · AD open':'BFS · AD absent',pathText(done),map(s,network,done,marked)],
   guide:number('A direct edge costs nine fuel units. A two-edge route costs two fuel units. How many edges will BFS prefer?',1,'edge','BFS minimizes hops.','Ignore the fuel labels for unweighted search.')
 },(i,rev)=>{
   const short=origin(i,rev,5),long=short+2;
   return specimen('There are only two routes. One has '+short+' edges costing 3 each and one has '+long+' edges costing 1 each. Run ordinary breadth-first search.',
     number(rev?'How much extra fuel does the chosen route use over the cheaper one?':'How much fuel does the chosen route use?',3*short-(rev?long:0),'fuel units','The route with fewer edges is chosen even when its total fuel is larger.','Price the path chosen by hop count.'),
     opts(i,'What can be concluded about a minimum-fuel claim?','The longer route costs less here.|Fewest edges implies cheapest fuel.|Fuel cost equals hop count for both.',
       'Equal edge weights would make hop minimization sufficient. These costs vary.','Check the sum on each route.'));
 });
 lessons(32,{
   title:'Return to the fork',goal:'Predict a depth-first visit order and explain why an earlier branch can be revisited without duplicating discoveries.',
   prediction:opts(1,'A recursive depth-first search discovers an unvisited neighbor. What is explored next?','That neighbor’s branch.|Every vertex in the same layer first.|The largest weight globally.','Depth-first search follows a branch before resuming its parent.','Trace the active call.'),
   reason:opts(2,'Why mark a vertex when it is first discovered?','A cycle could otherwise keep leading back to it.|Its cost is now minimal.|It loses its neighbors.','A discovery mark avoids repeated expansion.','Consider a link back to the parent.'),
   controls:[['Neighbors',['Alphabetical','Reverse alphabetical']],['Discoveries',counts]],
   trials:[[0,1,'Trace the first fork.'],[0,3,'Follow the branch to completion.'],[1,3,'Reverse the neighbor policy.']],
   film:[[0,1],[0,2],[0,3],[1,1]],
   observe(a,b){const {log,parent}=traversal(links,true,a),done=log.slice(0,b+1);
     return state(a,b,[['Discovered',pathText(done)],['Count',done.length],['Total reachable',4]],
       'Search uses undirected AB, AC, BD and CD. From A, follow a new neighbor in the selected order, returning when no fresh neighbor remains. The order can change while reachability stays the same.','Compare the two discovery sequences.',{done,marked:treeEdges(links,done,parent)});},
   paint:({a,done,marked},s)=>[a?'DFS · reverse':'DFS · alphabetical',pathText(done),map(s,links,done,marked)],
   guide:opts(2,'At a dead end in recursive DFS, which action resumes exploration?','Return to the caller.|Start over with no marks.|Remove all visited vertices from the map.','The caller can try another neighbor.','Follow the active calls backward.')
 },(i,rev)=>{
   const n=origin(i,rev,4),m=i+2;
   return specimen('A root has two disjoint simple branches with '+n+' and '+m+' additional vertices. No other edges exist. Recursive DFS follows the '+(rev?'shorter':'longer')+' branch first.',
     number('How many distinct vertices, including the root, are seen before entering the second branch?',1+(rev?m:n),'vertices',
       'DFS completes its first branch before entering the second. The root counts only once.','Add the root to the first branch size.'),
     opts(i,'Does reversing the branch order change the reachable set?','No, all vertices remain reachable.|Yes, a branch disappears.|Yes, the root changes.',
       'Neighbor order affects the traversal, not these links.','Check the connected components.'));
 });
 const dependencies=a=>a?[...links,[3,0]]:links;
 function topological(network,reverse){
   const incoming=ids.map((_,j)=>network.filter(e=>e[1]===j).length),order=[];
   while(order.length<4){
     const open=range(4).filter(v=>!incoming[v]&&!order.includes(v));
     if(!open.length)break;
     const next=open[reverse?open.length-1:0];order.push(next);
     for(const [u,v] of network)if(u===next)incoming[v]--;
   }
   return order;
 }
 lessons(33,{
   title:'Remove a ready mission',goal:'Find valid topological orders by repeatedly choosing a vertex with no outstanding predecessor.',
   prediction:opts(1,'Which task can enter a prerequisite-respecting schedule next?','A task with no remaining incoming edge.|Any task with an outgoing edge.|The last task alphabetically regardless of dependencies.','An incoming link denotes an outstanding prerequisite.','Count unfinished predecessors.'),
   reason:opts(0,'Several ready tasks exist. What can this mean?','More than one valid order may exist.|The graph must have a cycle.|No work can begin.','Independent tasks can be scheduled in more than one order in an acyclic graph.','Check whether either task requires the other.'),
   controls:[['Map',['Forward arrows','Add D to A']],['Break ties',['Earlier letter','Later letter']]],
   trials:[[0,0,'Start with the earlier letter.'],[0,1,'Reverse only the tie rule.'],[1,1,'Add a return dependency.']],
   film:[[0,0],[0,1],[1,0],[1,1]],
   observe(a,b){const network=dependencies(a),order=topological(network,b);
     return state(a,b,[['Scheduled',chain(order.map(label))],['Unscheduled',4-order.length],['Valid complete order',order.length===4?'Yes':'No']],
       'Each arrow means its tail must finish before its head. A releases B and C, which both precede D. Removing a ready vertex reduces incoming counts. Stopping with vertices still present indicates a directed cycle somewhere among them.','Compare a choice between ready tasks with the absence of any ready task.',{network,order});},
   paint:({network,order,b},s)=>[b?'Later letter first':'Earlier letter first',order.length?pathText(order):'No ready task',map(s,network,order,[],true)],
   guide:opts(2,'A and B both require C, which has no prerequisites. Which can run first?','C.|A.|B.','C must be scheduled before its dependents.','Follow the direction of each prerequisite.')
 },(i,rev)=>{
   const n=origin(i,rev,8);
   return specimen('There are '+n+' independent ready tasks and one final task that requires all of them.'+(rev?' A separate two-task cycle is added. No links connect it to the other tasks.':''),
     number(rev?'How many tasks can be removed before the process stalls?':'How many tasks are scheduled before the final task?',n+Number(rev),'tasks','The independent component can finish. Neither member of a two-way dependency cycle becomes ready.','Count schedulable vertices separately.'),
     opts(i,'Can all tasks be ordered?',rev?'No, the separate cycle blocks completion.|Yes, just run the cycle last.|Yes, if the final task is first.':'Yes, finish the independent tasks first.|No, the final task has incoming edges.|No, multiple ready tasks force a cycle.',
       'A complete topological ordering requires a directed acyclic graph.','Look for a return edge.'));
 });
 const schedules=[[0,1,2,3],[0,2,1,3],[1,0,2,3]];
 lessons(34,{
   title:'Audit every prerequisite',goal:'Distinguish an invalid proposed order from a graph that admits no order.',
   prediction:opts(0,'One candidate schedule violates a dependency. What alone follows?','This schedule is invalid.|No schedule could ever work.|Every dependency is wrong.','A failed candidate need not imply a cycle.','Check the graph separately.'),
   reason:opts(1,'What would rule out every possible ordering?','A directed cycle of strict prerequisites.|Two possible starting tasks.|An isolated task.','A cycle requires a task to precede itself.','Trace a closed directed path.'),
   controls:[['Candidate',['ABCD','ACBD','BACD']],['Dependency',['Base set','Add D to A']]],
   trials:[[2,0,'Find the reversed edge.'],[0,0,'Repair the proposed schedule.'],[0,1,'Check the cyclic graph.']],
   film:[[2,0],[1,0],[1,1],[0,1]],
   observe(a,b){const network=dependencies(b),order=schedules[a],bad=network.flatMap(([u,v],j)=>order.indexOf(u)>=order.indexOf(v)?[j]:[]);
     return state(a,b,[['Proposed',pathText(order)],['Failed arrows',bad.map(j=>pathText(network[j])).join(', ')||'None'],['Any valid schedule?',topological(network,false).length===4?'Yes':'No']],
       'A precedes B and C. Both precede D. An optional D to A link closes a directed cycle. Check every arrow against candidate positions. A backward arrow invalidates this candidate. A directed cycle invalidates every candidate.','Find a failed order that can be repaired, then one that cannot.',{network,order,bad});},
   paint:({network,order,bad,b},s)=>[pathText(order),b?'Return edge present':'Base dependencies',map(s,network,[],bad,true)],
   guide:number('A must precede B and C. B must precede D. Count violations in B, A, D, C.',1,'arrows','A follows B incorrectly. The other two constraints hold.','Compare the positions of the endpoints.')
 },(i,rev)=>{
   const n=origin(i,rev,5);
   return specimen('A chain requires mission 1 before 2, then 2 before 3, continuing through mission '+n+'. '+(rev?'Add a dependency from the last mission to the first. ':'')+'Test the reverse order.',
     number('How many arrows point backward in that proposal?',n-1,'arrows','Each original link is reversed. A new return edge, if present, points forward in the proposed order.','Count the original consecutive links.'),
     opts(i,'Could a different order satisfy every arrow?',rev?'No, the return link creates a cycle.|Yes, reverse once more.|Yes, omit the first mission.':'Yes, use ascending order.|No, one failed proposal proves a cycle.|No, remove a mission first.',
       'A valid chain can use its natural order. Closing a directed cycle makes that impossible.','Look for a directed return link.'));
 });
 // Each graph is deliberately small enough to audit by enumerating every route.
 const appointments=[[[0,2],[1,5],[2,4],[4,6]],[[0,4],[1,2],[2,3],[3,6]]];
 function schedule(jobs,byStart){
   const order=range(4).sort((u,v)=>jobs[u][byStart?0:1]-jobs[v][byStart?0:1]);
   const picks=[];let end=0;
   for(const j of order)if(jobs[j][0]>=end){picks.push(j);end=jobs[j][1];}
   return picks;
 }
 lessons(41,{
   title:'Make room for the next visit',goal:'Explain the earliest-finish exchange argument for unweighted interval scheduling.',
   prediction:opts(0,'Which greedy rule maximizes the count of compatible fixed intervals on one telescope?','Choose the earliest feasible finish.|Always choose the earliest start.|Always choose the longest interval.','An earliest finish leaves room for every later compatible visit in an optimal schedule.','Consider the time still available.'),
   reason:opts(2,'What makes exchanging the first selected visit safe in the count objective?','The replacement ends no later and counts as one.|Every visit has identical duration.|Any replacement increases the score.','One compatible earliest-finishing visit can replace the first visit of an optimal solution without blocking the remainder.','Check when the second visit can begin.'),
   controls:[['Requests',['Set 1','Set 2']],['Rule',['Earliest finish','Earliest start']]],
   trials:[[0,0,'Choose by finish time.'],[1,0,'Inspect the second set.'],[1,1,'Try the earliest start.']],
   film:[[1,1],[1,0],[0,0],[0,1]],
   observe(a,b){const jobs=appointments[a],picks=schedule(jobs,b);
     return state(a,b,[['Intervals',jobs.map(([l,h],j)=>ids[j]+' ['+l+', '+h+')').join(', ')],['Selected',chain(picks.map(label))],['Count',picks.length]],
       'Each half-open interval represents one equally valuable visit. A visit may start when the previous one ends. Earliest finish maximizes count by a repeated exchange argument. That proof would not preserve unequal values.','Compare the rules on both fixed-interval sets.',{jobs,picks});},
   paint:({a,b,jobs,picks},s)=>['Set '+(a+1),b?'Earliest start':'Earliest finish',
     many(7,j=>line(175+j*86,133,175+j*86,347,Slate,2)+tag(175+j*86,110,j,Gray))+
     jobs.map(([lo,hi],j)=>tag(112,172+j*53,ids[j],White)+rect(175+86*lo,142+j*53,86*(hi-lo),37,picks.includes(j)?Gold:Slate,8)).join('')+
       scan(175,364,516,s)],
   guide:opts(1,'The next job starts at 6. A replacement finishes at 5. Does that job still fit?','Yes, there is no overlap.|No, all exchanges conflict.|Only if both jobs are equally long.','Finishing before the next start preserves feasibility.','Compare the endpoints.')
 },(i,rev)=>{
   const n=origin(i,rev,11),early=n-i-3,late=n+1;
   return specimen('Two alternative first visits begin at time zero and end at '+early+' and '+late+'. All times are in minutes. The following visit starts at '+n+'. '+(rev?'Their scores are 1 and 20. The following visit is worth 2.':'All visits count equally.'),
     number('How much time remains between the earliest finish and the following start?',n-early,'minutes','Subtract the earlier finish from the next start.','Do not use the later finish.'),
     opts(i,rev?'Does the count argument prove maximum score now?':'Can the earliest finish preserve the next visit?',rev?'No, the high-value longer visit can win.|Yes, interval scores cannot matter.|Yes, every solution contains the longer visit.':'Yes, it finishes in time.|No, it blocks the next start.|Only if the visits have identical lengths.',
       'The exchange preserves count, but replacing a valuable interval may lower total value.','Compare the objective with the exchange.'));
 });
 const web=edges(true),directCosts=[2,6,10];
 const weights=a=>[1,3,9,4,directCosts[a]];
 function growTree(costs,steps){
   const selected=[0],used=[];
   while(used.length<steps){
     const choices=web.flatMap(([u,v],j)=>selected.includes(u)!==selected.includes(v)?[j]:[]);
     const best=choices.sort((a,b)=>costs[a]-costs[b])[0];
     used.push(best);selected.push(web[best].find(v=>!selected.includes(v)));
   }
   return {selected,used};
 }
 const weightedNote='Undirected costs are AB 1, AC 3, BD 9, CD 4 and the selected AD cost. ';
 lessons(42,{
   title:'Connect every outpost',goal:'Use the cut property to extend a minimum spanning tree without adding a cycle.',
   prediction:opts(1,'What does a spanning tree minimize when it is a minimum spanning tree?','Total link weight connecting all vertices.|Distance between every pair separately.|The number of vertices.','The objective is total network cost under connectivity.','Compare with a single shortest path.'),
   reason:opts(0,'Why can a lightest link crossing the current tree boundary be chosen?','It can replace a crossing edge without increasing total cost.|It must connect two visited vertices.|Every crossing link is equally cheap.','Adding the chosen link to a suitable spanning tree creates a cycle with another crossing edge that can be exchanged.','Compare weights across the cut.'),
   controls:[['AD cost',directCosts],['Edges added',['1','2','3']]],
   trials:[[2,0,'Start at A.'],[2,2,'Complete the tree.'],[0,2,'Make the direct crossing cheaper.']],
   film:[[2,0],[2,1],[0,1],[0,2]],
   observe(a,b){const w=weights(a),{selected,used}=growTree(w,b+1);
     return state(a,b,[['Connected',chain(selected.map(label))],['Tree edges',used.map(j=>web[j].map(label).join('')).join(', ')],['Total cost',sum(used.map(j=>w[j]))]],
       weightedNote+' Start at A. Prim’s method adds a minimum-weight edge with exactly one endpoint in the tree. Three such additions span these four vertices.','Try both a cheap and a costly direct link.',{selected,used,w});},
   paint:({selected,used,w},s)=>['Growing network','Edges · '+used.length,map(s,web,selected,used,false,w)],
   guide:number('A tree connects five outposts without a cycle. How many links are in it?',4,'links','Each added vertex after the first takes one edge.','Count vertices minus one.')
 },(i,rev)=>{
   const n=origin(i,rev,8),other=i+3;
   return specimen('An undirected cut has exactly three crossing weights '+(n+3)+', '+n+', '+(n+7+i)+'. A partial tree costs '+other+' and contains one side of the cut. '+(rev?'An alternative adds the heaviest crossing.':'Prices are additive.'),
     number(rev?'What saving does the lightest crossing give over the heaviest?':'Find the cost after choosing the lightest crossing.',rev?7+i:other+n,'cost units','A crossing has one endpoint on each side. Compare the least cost with the alternative or add it to the existing total.','Use only the crossing candidates.'),
     opts(i,'Does the cut choice prove shortest paths between every pair?','No, the objective is total tree weight.|Yes, any minimum tree does.|Yes, every path then has one edge.',
       'Shortest paths and minimum spanning trees optimize different quantities.','Read the objective.'));
 });
 function settle(w,steps){
   const distance=[0,Infinity,Infinity,Infinity],parent=[],order=[];
   while(order.length<steps){
     const u=range(4).filter(v=>!order.includes(v)).sort((a,b)=>distance[a]-distance[b]||a-b)[0];
     order.push(u);
     web.forEach(([x,y],j)=>{
       if(u!==x&&u!==y)return;
       const v=x===u?y:x;
       if(distance[u]+w[j]<distance[v]){distance[v]=distance[u]+w[j];parent[v]=u;}
     });
   }
   return {distance,parent,order};
 }
 lessons(43,{
   title:'Settle the cheapest distance',goal:'Trace nonnegative shortest paths and distinguish tentative from final distances.',
   prediction:opts(1,'Which unsettled vertex does Dijkstra’s algorithm finalize next?','One with smallest tentative distance from the source.|One using the cheapest single visible edge.|The last discovered vertex.','A tentative distance includes the entire source path.','Read the accumulated cost.'),
   reason:opts(2,'Why require nonnegative weights for this guarantee?','Extending a path cannot lower its cost.|Every edge must have equal cost.|A negative value always means a missing vertex.','A later path through unsettled vertices cannot undercut the minimum by appending nonnegative weights.','Check how extending a path affects cost.'),
   controls:[['AD cost',directCosts],['Settled',['1','2','3','4']]],
   trials:[[2,0,'Relax A’s outgoing links.'],[2,2,'Update D from a cheaper route.'],[2,3,'Finalize the remaining vertex.'],[0,1,'Try a cheaper direct edge.']],
   film:[[1,1],[2,2],[0,2],[2,3]],
   observe(a,b){const w=weights(a),{distance,parent,order}=settle(w,b+1);
     const selected=treeEdges(web,order,parent);
     return state(a,b,[['Finalized',pathText(order)],['A, B, C, D estimates',distance.join(', ')],['D cost',distance[3]],['D status',order.includes(3)?'Final':'Tentative']],
       weightedNote+' Start at A and relax each settled vertex’s edges. Gold vertices are settled. Distances can improve until finalization. Equal distances use alphabetical order.','Find a direct estimate that falls when C is settled.',{w,selected,order});},
   paint:({w,selected,order},s)=>['Dijkstra from A',pathText(order),map(s,web,order,selected,false,w)],
   guide:number('A tentative cost is 12. A settled neighbor costs 6 to reach and links onward for 3. Find the improved estimate.',9,'cost units','Compare twelve with six plus three.','Include the route to the neighbor.')
 },(i,rev)=>{
   const n=origin(i,rev,13),p=i+3,k=(i+Number(rev))%3;
   return specimen('A tentative distance to D is '+n+'. A settled predecessor has distance '+p+'. Its nonnegative edge to D costs '+(n-p+k-1)+'.'+(rev?' Another candidate route costs '+(n+4)+'.':''),
     number('What is D’s best estimate after these comparisons?',k===0?n-1:n,'cost units','Keep the smaller of the previous estimate and every candidate path total.','Add the predecessor distance to its edge.'),
     claim(i,'How does the predecessor route compare with the old estimate?','Lower.|Equal.|Higher.',k,'The route cost includes both parts.','Compare the two totals.'));
 });
 const rules=['Fewest hops','Cheapest next','Shortest total'];
 lessons(44,{
   title:'The cheap first step',goal:'Compare fewest hops and a locally cheap edge with a full shortest-path calculation.',
   prediction:opts(0,'A route starts with the cheapest edge. Does this prove minimum total cost?','No, a later edge may be costly.|Yes, the smallest first price decides.|Yes, any direct route is free.','A local choice can lead to a costly continuation.','Finish the complete route.'),
   reason:opts(1,'Why can the direct link lose to a two-step path?','Weights vary, so more edges can cost less.|The number of edges determines price.|Dijkstra ignores the first edge.','Compare the sum of weights, not only the hop count.','Read both edge prices.'),
   controls:[['AD cost',directCosts],['Route rule',rules]],
   trials:[[2,0,'Choose the only direct route.'],[2,1,'Start on the cheapest local edge.'],[2,2,'Minimize total route cost.'],[0,2,'Try a cheap direct link.']],
   film:[[2,0],[2,1],[1,1],[2,2]],
   observe(a,b){const w=weights(a),{parent,distance}=settle(w,4),best=[3];
     while(best[0]!==0)best.unshift(parent[best[0]]);
     const walk=[[0,3],[0,1,3],best][b],used=walk.slice(1).map((v,j)=>web.findIndex(edge=>edge.includes(walk[j])&&edge.includes(v)));
     const cost=sum(used.map(j=>w[j]));
     return state(a,b,[['Route',pathText(walk)],['Cost',cost],['Optimal cost',distance[3]],['Extra cost',cost-distance[3]]],
       weightedNote+' Fewest hops uses AD. A local rule picks the cheapest edge to an unvisited vertex, forcing A to B and then D. Dijkstra’s algorithm compares complete path costs.','Find a setting where both shortcuts lose.',{w,walk,used});},
   paint:({b,w,walk,used},s)=>[rules[b],pathText(walk),map(s,web,walk,used,false,w)],
   guide:number('The direct edge costs 9. Two other edges cost 2 and 4 on a complete route. Find the best total.',6,'cost units','Two plus four beats nine.','Add every edge on each path.')
 },(i,rev)=>{
   const n=origin(i,rev,11),direction=(i+Number(rev))%2,d=n+(direction?4:-2),early=n+7+i;
   return specimen('The only simple routes are AD costing '+d+', ABD costing 1 then '+(early-1)+', and ACD costing 3 then '+(n-3)+'. A local rule always chooses the cheapest next edge to an unvisited station.',
     number(rev?'How much extra does the local rule cost above the optimum?':'What is the minimum total cost?',rev?early-Math.min(d,n):Math.min(d,n),'cost units','The cheapest first step leads to ABD. Compare all three complete totals.','Keep the direct route among the candidates.'),
     claim(i,'Which route is cheapest?','AD.|ACD.|ABD.',direction,'Compare the direct price with the complete two-leg totals.','The short first leg alone proves nothing.'));
 });
 // Each job is optional, has positive integer duration and can be chosen once.
 const work=[[3,5],[2,4],[2,4],[4,8]];
 const jobNote='Visits (minutes, points) are A (3, 5), B (2, 4), C (2, 4), D (4, 8). Each can be used once. ';
 function solveJobs(items,cap){
   const table=[Array(cap+1).fill(0)];
   for(const [time,value] of items){
     const previous=table[table.length-1];
     table.push(previous.map((v,t)=>t<time?v:Math.max(v,previous[t-time]+value)));
   }
   let t=cap;
   const picks=[],back=[];
   for(let k=items.length;k>0;k--){
     const best=table[k][t],skip=table[k-1][t],take=best>skip;
     back.push({job:k-1,remaining:t,take,best});
     if(take){picks.unshift(k-1);t-=items[k-1][0];}
   }
   return {table,picks,back,score:table[items.length][cap],time:cap-t};
 }
 function jobsView(s,items,selected){
   return items.map(([time,value],j)=>{
     const x=400+169*(j-(items.length-1)/2),c=selected.includes(j)?Gold:Gray;
     return card(x,220,149,242,c)+tag(x,151,ids[j],c)+tag(x,219,time+' min',White)+tag(x,292,value+' pts',c)+
       (selected.includes(j)?diamond(x,328,9,Gold):'');
   }).join('')+scan(152,363,496,s);
 }
 const limits=[3,4,5,6,7];
 lessons(51,{
   title:'Spend or save the remaining time',goal:'Define a planning subproblem by the available job prefix and remaining integer budget.',
   prediction:opts(1,'What must a state remember when each job is available at most once?','Which prefix remains and the time available.|Only the last score.|The color of the chart.','The same remaining time can have different feasible jobs.','Look for both constraints.'),
   reason:opts(0,'Why look one row back when taking the current job?','That row excludes the job just used.|It adds the same job again.|The earlier row always scores higher.','Both take and skip continue with a smaller job prefix.','Do not reuse an item.'),
   controls:[['Jobs available',['A','A and B','A through C','All four']],['Minutes',limits]],
   trials:[[0,1,'Use only the first request.'],[2,1,'Offer the first three.'],[3,1,'Compare a tie against D.']],
   film:[[0,0],[1,2],[2,1],[3,3]],
   observe(a,b){const items=work.slice(0,a+1),cap=limits[b],d=solveJobs(items,cap),[t,p]=items[a];
     const skip=d.table[a][cap],take=t<=cap?d.table[a][cap-t]+p:'Infeasible';
     return state(a,b,[['Skip last',skip],['Take last',take],['Best',d.score],['Selected',chain(d.picks.map(label))]],
       jobNote+' Choose a prefix. Compare skipping its final job with taking it and using the prior prefix at reduced time. Skip the later job on a tie.','Change only the available prefix first.',{items,cap,d});},
   paint:({items,cap,d},s)=>['Budget · '+cap+' min',intro(s,'Check the remaining choices','Best · '+d.score+' pts'),jobsView(s,items,s.intro?[]:d.picks)],
   guide:number('The best skip score is seven. Taking a job adds four to the previous row’s compatible score of five. What is optimal?',9,'points','Compare seven with nine.','Add the compatible subproblem first.')
 },(i,rev)=>{
   const n=origin(i,rev,11),k=(i+Number(rev))%3;
   return specimen('At a budget of 6 minutes, the previous row scores '+n+'. At 4 minutes it scores '+(n-4)+'. A new job takes 2 minutes and adds '+(3+k)+' points.'+(rev?' Skip on an exact tie.':''),
     number(rev?'Find the optimal score at six minutes.':'Find the score if the new job is taken.',n-1+(rev?Math.max(1,k):k),'points','Taking uses the prior score at four minutes. Compare with the skip value for the optimum.','Use a prior row in both branches.'),
     claim(i,'How does taking compare with skipping?','Worse.|Tied.|Better.',k,'Compare both branches at the same original budget.','The compatible prior state has four minutes.'));
 });
 function visitJobs(cap,cacheEnabled){
   const cache=new Map(),seen=new Set();let computed=0,reused=0;
   function best(n,b){
     const key=n+'/'+b;seen.add(key);
     if(cacheEnabled&&cache.has(key)){reused++;return cache.get(key);}
     computed++;let score=0;
     if(n>0){
       const [duration,value]=work[n-1];
       score=best(n-1,b);
       if(duration<=b)score=Math.max(score,value+best(n-1,b-duration));
     }
     if(cacheEnabled)cache.set(key,score);
     return score;
   }
   const answer=best(work.length,cap);
   return {answer,computed,reused,unique:seen.size};
 }
 lessons(52,{
   title:'The same decision twice',goal:'Trace repeated subproblems and distinguish a cache hit from a fresh evaluation.',
   prediction:opts(1,'Why cache both remaining time and available prefix?','Equal budgets may allow different jobs.|Only time can affect the score.|All plans have identical value.','The key must describe every relevant state variable.','Compare different prefixes at one budget.'),
   reason:opts(2,'When is reusing a stored result justified here?','The jobs and objective are fixed and the state is identical.|The score is a large number.|The last two calls had equal time only.','A complete state and fixed rules determine the same optimum.','Check the whole cache key.'),
   controls:[['Minutes',['4','5','6','7']],['Policy',['Recompute','Cache by state']]],
   trials:[[3,0,'Allow all repeated evaluations.'],[3,1,'Cache every prefix and time pair.'],[0,1,'Use a smaller budget.']],
   film:[[0,0],[3,0],[3,1],[1,1]],
   observe(a,b){const d=visitJobs(a+4,b);
     return state(a,b,[['Fresh evaluations',d.computed],['Distinct states',d.unique],['Hits',d.reused],['Best score',d.answer]],
       jobNote+' The recursive solver starts with all jobs. It explores skip and each feasible take. Every zero-job base case is also a state. A cache hit returns immediately. Counts exclude the cost of the cache itself.','Compare work counts at fixed budget while checking that the optimum stays fixed.',{d});},
   paint:({a,b,d},s)=>[b?'Memoized · '+(a+4)+' min':'Direct · '+(a+4)+' min','State evaluations',bars(s,d.computed,d.unique,['Fresh','Distinct'])],
   guide:number('A cache starts empty. Queries are (3, 2), (2, 2), (3, 2), (3, 1). With no eviction how many hits?',1,'hit','Only the repeated pair is reused.','Both entries must match.')
 },(i,rev)=>{
   const n=origin(i,rev,11),distinct=i+5,extra=i+2;
   return specimen('An empty cache handles '+n+' direct state lookups using '+distinct+' distinct complete keys. Every miss stores the exact answer. There is no eviction.'+(rev?' A second batch repeats '+extra+' of the same keys once each.':''),
     number('Count hits across all given lookups.',n-distinct+(rev?extra:0),'hits','Only the first visit to a complete key misses.','Subtract the cold visits.'),
     opts(i,'If job scores change, what should happen to this cache?','Clear it or include the changed version in the key.|Keep every old score automatically.|Drop the prefix from the key.',
       'Reusing a result requires the same problem definition.','Check what was fixed when the result was stored.'));
 });
 lessons(53,{
   title:'Trace the selected visits',goal:'Recover one optimal subset by comparing the current score with the preceding row.',
   prediction:opts(0,'A correct table’s score exceeds the preceding row at equal time. Which decision must explain this?','Taking the newly available job.|Skipping that job.|Discarding all earlier choices.','Skipping would leave the prior score unchanged.','Compare the two rows at one capacity.'),
   reason:opts(1,'Why reduce remaining time during reconstruction after a take?','The chosen job consumes part of the budget.|An earlier row always has less time.|Every skip also consumes time.','The previous state must leave room for the chosen item.','Deduct its duration once.'),
   controls:[['Budget',['4','5','6','7']],['Inspect backward',['D','C','B','A']]],
   trials:[[0,0,'Check the last job at four minutes.'],[0,1,'Look one step earlier.'],[2,0,'Try D with six minutes.']],
   film:[[2,0],[2,1],[2,2],[0,3]],
   observe(a,b){const cap=a+4,d=solveJobs(work,cap),x=d.back[b];
     return state(a,b,[['Check job',ids[x.job]],['Before decision',x.remaining+' min'],['Decision',x.take?'Take':'Skip'],['After',x.remaining-(x.take?work[x.job][0]:0)+' min'],['Recovered',chain(d.picks.map(label))]],
       jobNote+' Start at the last row. If its score equals the preceding row at the same capacity, skip this job. Otherwise take it and reduce capacity. Both actions move to the preceding row. This selects one optimum reproducibly.','Trace from D to A without reusing a job.',{x,cap});},
   paint:({x,cap},s)=>plan('Budget · '+cap+' min',['Job','Time left','Action'],[ids[x.job],x.remaining,x.take?'Take':'Skip'],s,'Backtrack one decision'),
   guide:number('At remaining time 9, reconstruct a take lasting 4 minutes. What budget belongs to the previous row?',5,'minutes','Nine minus four remains.','Only a take uses time.')
 },(i,rev)=>{
   const n=origin(i,rev,11),k=(i+Number(rev))%2,t=i+3;
   return specimen('At '+n+' minutes, a correct table shows '+(n+5+k)+' points. The preceding row at this same capacity shows '+(n+5)+'. The current job costs '+t+' minutes. Skip on ties.'+(rev?' Then another confirmed take costs two more minutes.':''),
     number('How much time remains after these reconstruction steps?',n-k*t-(rev?2:0),'minutes','Take the current job only if the best score improves. Deduct each confirmed take once.','Use the tie convention.'),
     claim(i,'What happens at the first step?','Skip the job.|Take the job.|Use the job twice.',k,'A strict improvement requires a take in this table.','Compare the two scores.'));
 });
 const offers=[5,8,10];
 function variedJobs(a){return work.map(([t,p],j)=>[t,j===3?offers[a]:p]);}
 lessons(54,{
   title:'Tonight’s observation plan',goal:'Recover and certify an optimal single-use schedule under a small integer budget.',
   prediction:opts(2,'What makes a proposed schedule feasible here?','It uses each request at most once and fits the time.|It accepts the highest score first.|It spends every available minute.','Leaving time unused is allowed.','Check feasibility before optimality.'),
   reason:opts(0,'What can certify optimality in this small instance?','Check all feasible subsets or the complete correct recurrence.|Find a plan using all time.|Compare only individual requests.','Every feasible subset is a candidate. A recurrence covers both including and excluding each item.','A full budget alone is not a certificate.'),
   controls:[['D score',['5','8','10']],['Minutes',limits]],
   trials:[[0,1,'Offer four minutes.'],[2,1,'Raise D’s value.'],[1,3,'Recover a six-minute plan.']],
   film:[[0,0],[2,1],[1,3],[1,4]],
   observe(a,b){const items=variedJobs(a),cap=limits[b],d=solveJobs(items,cap);
     return state(a,b,[['Plan',chain(d.picks.map(label))],['Used time',d.time],['Slack',cap-d.time],['Score',d.score]],
       'The cards give durations and values for four optional single-use visits. Start with no jobs and score zero. For each job compare skipping it with taking it when feasible. Reconstruct by skipping the later job on ties.','Inspect unused time and test a new value for D.',{items,cap,d});},
   paint:({items,cap,d},s)=>['At most '+cap+' minutes',intro(s,'Minutes and points','Score · '+d.score),jobsView(s,items,s.intro?[]:d.picks)],
   guide:number('Budget 5. A takes 3 minutes for 5 points. B takes 2 for 4. C takes all 5 for 8. Find the highest score.',9,'points','A and B fit together and beat C.','Compare whole feasible subsets.')
 },(i,rev)=>{
   const n=origin(i,rev,8),k=(i+Number(rev))%3,v=n+5+k*2;
   return specimen('Budget '+(rev?7:6)+' minutes. Jobs are optional and single-use. A costs 4 for '+n+' points, B costs 2 for 7, C costs 6 for '+v+'.'+(rev?' D costs 1 for 3.':'')+' Ties favor skipping C.',
     number('What is the optimal score?',Math.max(n+7,v)+(rev?3:0),'points','A and B fill six minutes. C uses those same minutes. If D is present it fits after either choice.','Compare the best two alternatives including any extra minute.'),
     claim(i,'Compare C alone with A and B together.','C scores less.|They tie.|C scores more.',k,'Compare the two scores before the optional final addition.','Use the same six minutes.'));
 });
 // Limits: proof, finite observations and the loss of a feasible shortcut.
 const contest=[4,8,2,7,9,1];
 lessons(61,{
   title:'Still in contention',goal:'Justify a comparison lower bound for finding the maximum of distinct values.',
   prediction:opts(2,'A comparison between two unbeaten candidates can eliminate how many possible maxima?','One.|Both.|Every smaller unseen value automatically.','Only the smaller candidate receives direct evidence of a loss.','Imagine the larger one is the maximum.'),
   reason:opts(0,'Why must every other candidate lose at least once to certify a maximum?','An unbeaten candidate could still be largest in a compatible order.|One comparison reads every value.|All candidate values are equal.','With arbitrary distinct values, two unbeaten candidates leave the result undecided in the comparison model.','Think about what comparisons alone establish.'),
   controls:[['List length',['4','5','6']],['Comparisons',['0','1','2','3']]],
   trials:[[0,0,'Start with four unbeaten entries.'],[0,3,'Identify the winner.'],[2,3,'Add two unseen entries.']],
   film:[[1,0],[1,1],[2,2],[0,3]],
   observe(a,b){const data=contest.slice(0,4+a),winner=data.indexOf(Math.max(...data.slice(0,b+1))),live=[winner,...range(data.length-b-1,b+1)];
     return state(a,b,[['Unbeaten positions',live.join(', ')],['Unbeaten count',live.length],['More comparisons needed',live.length-1]],
       'Count only pairwise comparisons on distinct unknown values. Compare the leading champion with the next entry each time. Hidden entries are still possible winners. Every comparison eliminates at most one unbeaten candidate.','Compare a completed tournament with a longer unfinished one.',{live,values:data.map((x,j)=>j>b?'?':x)});},
   paint:({live,values,b},s)=>['Comparisons · '+b,'Gold · still possible',row(values,s,live)],
   guide:number('A maximum among seven distinct candidates must be certified with pairwise comparisons alone. Give the tight worst-case minimum.',6,'comparisons','Six candidates must lose. A champion scan achieves that.','Only one loser per comparison.')
 },(i,rev)=>{
   const n=origin(i,rev,11),rounds=i+4,repeat=rev?2:0;
   return specimen('There are '+n+' distinct unknown values. Among '+rounds+' comparisons, '+(rev?'the last two only compare previous losers. All others':'all')+' eliminate one previously unbeaten candidate each. Use comparison evidence only.',
     number('How many further comparisons suffice and are necessary to certify the maximum?',n-1-rounds+repeat,'comparisons','Count remaining unbeaten candidates and eliminate all but one.','Do not credit repeated losers.'),
     opts(i,'Why can a champion scan meet this bound?','It compares two remaining candidates each time.|It compares every unordered pair.|It inspects all values without comparisons.',
       'Each useful comparison removes exactly one possible winner.','Match the upper and lower counts.'));
 });
 function firstFit(items,cap,reverse){
   const picks=[];let time=0,score=0;
   const order=range(items.length);
   if(reverse)order.reverse();
   for(const j of order){const [duration,points]=items[j];if(time+duration<=cap){picks.push(j);time+=duration;score+=points;}}
   return {time,score,picks};
 }
 lessons(62,{
   title:'The price of an early decision',goal:'Measure the score loss of a feasible heuristic without claiming a universal approximation guarantee.',
   prediction:opts(0,'A feasible shortcut matches the optimum once. What does this establish?','It was optimal on that instance.|It is optimal for every input.|It has no running cost.','A finite test can verify a particular result.','Consider another ordering.'),
   reason:opts(1,'What is a simple additive loss for a maximization task?','Optimal score minus feasible score.|Their sum.|The number of input jobs alone.','The optimum is at least as large as any feasible score.','The loss should be zero on a tie.'),
   controls:[['Budget',['4','5','6']],['Try in order',['A to D','D to A']]],
   trials:[[0,0,'Take the first fitting jobs.'],[0,1,'Reverse the order.'],[2,0,'Compare at six minutes.']],
   film:[[1,0],[1,1],[2,0],[0,1]],
   observe(a,b){const budget=a+4,exact=solveJobs(work,budget),quick=firstFit(work,budget,b);
     return state(a,b,[['Shortcut',chain(quick.picks.map(label))],['Feasible score',quick.score],['Exact score',exact.score],['Loss',exact.score-quick.score]],
       jobNote+' The shortcut visits the chosen order once and accepts every fitting job without revision. The reference solver compares both choices. A score gap is evidence for this example. No general approximation ratio is claimed.','Try two input orders at a fixed budget.',{exact,quick});},
   paint:({a,b,exact,quick},s)=>[(a+4)+' min · '+(b?'reverse':'forward'),'Scores on this instance',bars(s,quick.score,exact.score,['Shortcut','Optimum'])],
   guide:number('The shortcut scores 17 while an exhaustive check finds 21. Find the additive loss.',4,'points','Compare against the optimum.','Subtract the lower score.')
 },(i,rev)=>{
   const n=origin(i,rev,20),gap=i+3;
   return specimen('A feasible plan earns '+n+' points. '+(rev?'A proven upper bound is ':'The exact optimum is ')+(n+gap)+'.'+(rev?' The exact optimum has not been computed.':''),
     number(rev?'What is the largest additive loss allowed by this upper bound?':'Find the exact loss on this example.',gap,'points','A true optimum gives the exact difference. With an upper bound only, the same subtraction bounds the loss.','Subtract the feasible score.'),
     opts(i,rev?'Must the bound be attained?':'Does this establish a worst-case approximation ratio?',rev?'No, the real gap could be smaller.|Yes, all upper bounds are exact.|Yes, all feasible plans tie.':'No, only one example was tested.|Yes, all inputs are equivalent.|Yes, a single measurement proves it.',
       'State whether the evidence is an exact value, a bound or an observation.','Check what has actually been established.'));
 });
 const dataSeries=[[10,20,40,80],[6,24,96,384],[20,30,50,90]];
 lessons(63,{
   title:'A finite timing trace',goal:'Interpret input doubling ratios without mistaking observations for asymptotic proof.',
   prediction:opts(1,'If an observed time changes from 10 to 40, what is the observed ratio?','Four.|Two.|Thirty.','A ratio divides the new time by the earlier time.','Do not subtract.'),
   reason:opts(0,'Can a short timing series prove a worst-case growth bound?','No, other inputs and larger sizes remain untested.|Yes, two trials prove it.|Yes, if values are integers.','Finite evidence can support a hypothesis without proving it.','Ask what was measured.'),
   controls:[['Synthetic series',['A','B','C']],['Pair',['16 to 32','32 to 64','64 to 128']]],
   trials:[[0,0,'Read a twofold change.'],[1,0,'Compare the second series.'],[2,2,'Test a trace with overhead.']],
   film:[[0,0],[1,0],[2,1],[2,2]],
   observe(a,b){const series=dataSeries[a];
     return state(a,b,[['Times in ms',series.join(', ')],['Size pair',16*2**b+' → '+32*2**b],['Observed ratio',Number((series[b+1]/series[b]).toFixed(3))]],
       'Synthetic times correspond to input sizes 16, 32, 64 and 128. Ratios are rounded to three decimals. These are illustrations, not device benchmarks. A fixed overhead can alter measured doubling ratios.','Compare multiple pairs before suggesting a trend.',{series});},
   paint:({a,b,series},s)=>['Series '+ids[a]+' · milliseconds','Inputs · 16, 32, 64, 128',
     series.map((v,j)=>{const x=157+j*162,h=174*v/Math.max(...series),c=j===b||j===b+1?Gold:Slate;
       return rect(x-39,318-h,78,h,c,7)+tag(x,303-h,v,White)+tag(x,356,16*2**j,Cyan);
     }).join('')+scan(110,374,580,s)],
   guide:opts(1,'A doubling ratio near two on this short trace is consistent with which simple proportional rule?','Time proportional to n.|Time proportional to n².|Constant time exactly.','Doubling an exactly proportional input term doubles it.','Distinguish a hypothesis from proof.')
 },(i,rev)=>{
   const n=origin(i,rev,13),unit=i+3;
   return specimen('One synthetic run takes '+n+' ms. At twice the input it takes '+(n*unit)+' ms.'+(rev?' The second run includes a known '+n+' ms logging phase absent from the first.':''),
     number(rev?'After excluding that phase, what is the doubled-to-original ratio?':'Find the measured doubled-to-original ratio.',unit-Number(rev),'times','Remove any identified extra phase first, then divide by the baseline.','The baseline time is unchanged.'),
     opts(i,'What claim does the result support?','A ratio for these runs only.|An exact worst-case bound for all inputs.|A proof of optimality.',
       'The input sample, hardware and overhead limit the scope.','Distinguish empirical from formal evidence.'));
 });
 function enumerate(items,capacity){
   let best={score:0,picks:[]},feasible=0;
   for(let mask=0;mask<2**items.length;mask++){
     const picks=range(items.length).filter(j=>mask&(1<<j));
     if(sum(picks.map(j=>items[j][0]))>capacity)continue;
     feasible++;
     const score=sum(picks.map(j=>items[j][1]));
     if(score>best.score)best={score,picks};
   }
   return {...best,feasible};
 }
 lessons(64,{
   title:'The boundary of a claim',goal:'Audit a shortcut against exhaustive small cases and defend only the conclusions supported by the check.',
   prediction:opts(1,'Which evidence can disprove a claim that the shortcut is always optimal?','One valid counterexample.|A matching answer once.|A faster clock.','One counterexample refutes a universal claim.','Look for a feasible better plan.'),
   reason:opts(0,'Why keep exhaustive checks to small instances?','Each extra optional job doubles the subsets.|They only work on sorted times.|They forbid empty schedules.','With two choices per item there are 2ⁿ subsets for n jobs.','Compare adding and excluding one job.'),
   controls:[['D score',['5','8','10']],['Budget',['4','5','6','7']]],
   trials:[[0,0,'Audit a small counterexample.'],[1,1,'Find a case where the two agree.'],[2,2,'Increase the last score.']],
   film:[[0,1],[1,0],[1,2],[2,3]],
   observe(a,b){const jobs=variedJobs(a),capacity=b+4,exact=enumerate(jobs,capacity),fast=firstFit(jobs,capacity,false);
     return state(a,b,[['Subsets checked',16],['Feasible including empty',exact.feasible],['Exact score',exact.score],['First-fit score',fast.score],['Observed loss',exact.score-fast.score]],
       'A, B and C cost 3, 2 and 2 minutes for 5, 4 and 4 points. D takes 4 minutes for the selected score. The exact method enumerates all sixteen subsets including the empty set. The shortcut accepts fitting visits in A to D order. No benchmark is performed.','Separate a concrete counterexample from evidence for all possible inputs.',{jobs,capacity,exact,fast});},
   paint:({a,capacity,exact,fast},s)=>[capacity+' min · D scores '+offers[a],intro(s,'Audit one fixed instance','Gap · '+(exact.score-fast.score)),bars(s,exact.score,fast.score,['Exact','First fit'])],
   guide:number('Three single-use optional jobs have no dependencies. How many subsets including empty does an exhaustive check inspect?',8,'subsets','Each of three jobs has two alternatives.','Include the empty set.')
 },(i,rev)=>{
   const n=origin(i,rev,9),k=(i+Number(rev))%2,extra=k?i+3:0;
   return specimen('A four-minute budget allows one four-minute job worth '+n+' points or two two-minute jobs worth 4 and '+(n-4+extra)+' points. No other jobs exist. A shortcut takes the long job first.',
     number(rev?'How much does the shortcut lose to the optimum?':'Find the exact optimal score.',rev?extra:n+extra,'points','Compare the long job with both short ones together. Empty and single short visits cannot beat both positive short visits.','Inspect every feasible combination.'),
     claim(i,'What does this case establish about the shortcut?','It ties here, with no wider guarantee.|It is a counterexample to universal optimality.|It always wins on all inputs.',k,
       'A successful finite check does not prove general optimality. One strict loss refutes it.','Check the gap on this instance.'));
 });
})(typeof window==='undefined'?globalThis:window);
