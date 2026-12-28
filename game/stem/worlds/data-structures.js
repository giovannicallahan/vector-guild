/* Data Structures · U06-P08. Authored telescope catalog examples. No compiler, code evaluation or external input. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A catalog needs one star record.|The cells occupy neighboring positions.|Turn the dial to another index.|How does the reader locate its target?',
  12:'A star list winds through memory.|Each marker points to the next.|Follow the links from the head.|How many moves reach your target?',
  13:'An unknown star label arrives.|The records have no useful ordering.|Pause the search at each comparison.|When can the search safely stop?',
  14:'A new star joins the catalog.|Its place is between two records.|Replay the request on different structures.|Which operations matter for this insertion?',
  21:'An editor records several recent changes.|Each action rests above its predecessor.|Now the observer requests an undo.|Which action should come back first?',
  22:'Telescope reservations arrive during twilight.|Follow the earliest request through the line.|Another arrives before the next opening.|Which reservation reaches the eyepiece?',
  23:'The worklist has two open ends.|A new request can enter either.|Now choose an end for removal.|How will the remaining order change?',
  24:'A reservation arrives just before opening.|One observer withdraws a request.|Replay every event in order.|Who actually gets the next two turns?',
  31:'Some targets appear more than once.|The catalog needs distinct star labels.|Compare membership before and after insertion.|Which arrivals change the collection?',
  32:'Observers file notes under star labels.|A later note repeats a label.|Watch its destination in the index.|What will the next lookup recover?',
  33:'Two labels reach the same bucket.|Follow each through the storage path.|A lookup requests one exact label.|Which comparisons establish its identity?',
  34:'Several observers choose the same star.|Each report carries a unique identifier.|Try two ways of storing the reports.|Which one preserves the whole history?',
  41:'A search starts at the root.|Each comparison selects a smaller region.|Follow the path of one key.|What settles an unsuccessful search?',
  42:'A tree can tell several stories.|Walk its branches in the same order.|Change when the parent gets recorded.|Which visit sequence will the catalog show?',
  43:'Two search trees hold matching keys.|Their deepest records sit at different levels.|Measure each route from the root.|Where does an imbalance appear?',
  44:'The catalog receives the same keys twice.|Only the insertion order changes.|Follow identical requests through both trees.|Which shape shortens this particular search?',
  51:'A new priority joins the heap.|The next open slot receives it.|Trace each comparison toward the root.|Where should the new value settle?',
  52:'Three observing requests await attention.|Each carries a priority and arrival time.|Two requests may share a priority.|How should the scheduler resolve that tie?',
  53:'A suspect queue reaches inspection.|Check the relation between each neighboring level.|Siblings need a separate look.|Which comparisons really matter for correctness?',
  54:'The most urgent task leaves the heap.|The last entry moves to the root.|Follow the repairs down the tree.|Does every removal respect the priority rule?',
  61:'A route starts at one station.|Arrows show which journeys are allowed.|Open the list beside that station.|Which destinations can we reach directly?',
  62:'The same routes fill a square grid.|A row belongs to the departure station.|Follow one arrow in reverse.|Which cell answers the return question?',
  63:'An observatory network adds new stations.|Most possible routes remain empty.|Compare the storage held by each design.|How does the cost change with scale?',
  64:'A route planner has limited memory.|The same requests reach two designs.|Count the stored entries and lookup steps.|Which design meets both requirements?'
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
 function stage(id,body){
   const defs=`<radialGradient id="!sky" cx=".49" cy=".34" r=".79"><stop stop-color="#133e63"/><stop offset="1" stop-color="#08152c"/></radialGradient>
    <linearGradient id="!pane" x2=".29" y2="1"><stop stop-color="#6effe4" stop-opacity=".73"/><stop offset="1" stop-color="#2b879a" stop-opacity=".22"/></linearGradient>
    <linearGradient id="!metal" x2=".08" y2="1"><stop stop-color="#e7f7ff"/><stop offset=".48" stop-color="#547d95"/><stop offset="1" stop-color="#0b2345"/></linearGradient>
    <linearGradient id="!brass" x2=".83" y2="1"><stop stop-color="#fff9ca"/><stop offset=".45" stop-color="#f3ab50"/><stop offset="1" stop-color="#8e431c"/></linearGradient>
    <pattern id="!stars" width="103" height="119" patternUnits="userSpaceOnUse"><circle cx="12" cy="4" r="1.6" fill="#b8d6fa" opacity=".35"/><circle cx="78" cy="52" r="1" fill="#95ccef" opacity=".46"/></pattern>`;
   const field=`<rect width="800" height="450" fill="@sky"/><rect width="800" height="450" fill="@stars"/>`+
     fade([322,336,369].map(r=>circle([400,230],r,edge,'none',1)).join(''),.22);
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','ds'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#ds'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U06-P08-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Data Structures',lines:lines[n].split('|'),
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
 const bus=(a,b,t,c=amber)=>arrow(a,b,c,5)+glyph(...mix(a,b,t),8,white);
 const led=(p,u,c=amber)=>mark(p,c)+pulse(p,u,20,c);
 const tData=(a,b,x,c)=>[[1,0,a],[1,1,b],[x,1,c]];

 const yes=(i,p,ok,w,h)=>Q(i,p,yesNo(ok),yesNo(!ok),'The request is unspecified',w,h);
 const units=(a,u)=>a+' '+u+(a===1?'':'s');
 const seqText=a=>a.join(', ');
 const pathText=a=>a.join(' → ')||'Empty';
 const cap=(text,y=48)=>tag(400,y,text,ivory);
 const chosen=(text,hidden)=>tag(400,412,hidden?'Trace the next step':text,amber);
 const plain=(v,offset=0)=>v.map(x=>x+offset);
 const stars=[4,7,9,2];
 const lineUp=(vals,u,selected=-1,y=207,head='Index',links=false)=>{
   const pitch=Math.min(174,693/vals.length);
   const pos=i=>400+(i-(vals.length-1)/2)*pitch;
   return (links?series(vals.length-1,i=>bus([pos(i)+49,y],[pos(i+1)-50,y],u,i<selected?amber:edge)):
     line([pos(0),y+74],[pos(vals.length-1),y+74],edge,4))+
     vals.map((v,i)=>{
       const x=pos(i),c=i===selected?amber:aqua;
       return (links?badge([x,y],v,c,41):plate(x-pitch*.45,y-50,pitch*.9,100,c)+codeLine(x,y+10,v,white))+
         (head?tag(x,y-81,head+' '+i,c):'');
     }).join('')+led([pos(Math.max(0,selected)),y+74],u,selected<0?edge:amber);
 };
 const pointer=(a,b,t,c=ivory,r=36)=>{
   const v=add(b,mul(a,-1)),n=Math.hypot(...v),v1=mul(v,r/n);
   return bus(add(a,v1),add(b,mul(v1,-1)),t,c);
 };
 const withID=(n,count)=>Array.from({length:count},(_,j)=>n+j);
 const star=(p,r,c)=>{
   const pts=seq(10).map(i=>[p[0]+Math.sin(i*Math.PI/5)*r*(i%2?.43:1),p[1]-Math.cos(i*Math.PI/5)*r*(i%2?.43:1)]);
   return region(pts,c,glass,3);
 };
 const searchRule=i=>Q(i,'Why can an array use its index directly in this model?',
   'Equal-width cells have predictable offsets','All keys are sorted','Every cell is a separate linked node',
   'The logical position specifies a fixed displacement from the first cell. The stored keys need no particular order.','Consider how cell width and index locate the record.');


 // 1 · Explicit operation counts, with zero-based positions throughout.
 plan(11,'The indexed sky','Find a record directly and count displacements in a dense, zero-based array.',searchRule,
   Q(1,'The first record has index zero. Which index selects the third record?','2','3','1',
     'Positions zero, one and two are the first three records.','Start counting at zero.'),
   [['Record index',0,1,2,3],['Record width','2 bytes','4 bytes']],[[2,0,'Read index two.'],[2,1,'Double the width.'],[3,1,'Read the last record.']],
   (a,b)=>{const w=b?4:2;return [{w},[['Star IDs',seqText(stars)],['Selected ID',stars[a]],['Offset',units(w*a,'byte')],['Records read',1]]];},
   'Drag to another slot. Compare a different record width at the same index.',
   'The illustration uses four contiguous equal-sized records in a teaching model. Index zero has offset zero. Count one direct record read after computing the offset. Actual runtime overhead and caches are outside this model.',
   N('With 4 bytes per record, how far from the beginning is index 2?',8,'bytes','Two whole records precede it.','Count the preceding cells.'),
   (i,r)=>{const j=2+i,w=i%2?2:4,n=j+4;
     return story(`A dense zero-based array holds ${n} records of ${w} bytes each. Read index ${j}${r?' and then its immediate successor':''}. Each request directly selects one record.`,
       N('Byte offset of the last requested record?',w*(j+Number(r)),'bytes','The selected index counts complete preceding records.','Apply any second request.'),
       N('Largest valid index?',n-1,'index','One less than the record count is the final zero-based index.','Start with zero.'),
       N('Total record reads?',1+Number(r),'reads','Direct access opens just the selected records.','Count the requests.'),searchRule(i));},
   ({a,w},u,k,intro)=>cap(units(w,'byte')+' per record')+lineUp(stars,u,a,199)+
     series(w*4,j=>panel(70+j*165/w,311,165/w-5,39,Math.floor(j/w)===a?amber:edge,Math.floor(j/w)===a?glass:navy,5))+
     chosen('Offset   '+units(w*a,'byte'),intro),true);
 const linkRule=i=>Q(i,'Why can a singly linked list need several moves to find position j?',
   'Each next link reaches one successor','Nodes are stored in sorted order','The head points directly to every node',
   'Given only the head, a walk advances through every preceding link. A known node reference changes the starting point.','What does one link identify?');
 plan(12,'Follow the chain','Count next-link follows separately from the initial node and the final record read.',linkRule,
   Q(0,'Starting at the head, how many next links reach the head itself?','0','1','2','The starting pointer already names that node.','Count moves between different nodes.'),
   [['Target index',1,2,3],['Starting reference','Head','Index one']],tData('Walk to index two.','Begin at index one instead.',2,'Go to the last node.'),
   (a,b)=>{const moves=a+1-b;return [{moves},[['List',pathText(stars)],['Visited IDs',pathText(stars.slice(b,a+2))],['Links followed',moves],['Nodes visited',moves+1]]];},
   'Trace the next pointers from the supplied starting reference. Compare link count to node count.',
   'The list is singly linked with only forward moves. The supplied reference is already available. The final node is visited but its outgoing link is not needed. The drawing encodes logical order, not physical placement.',
   N('A pointer already names index 1. How many next links reach index 4?',3,'links','Walk from one to two, then three, then four.','Count transitions.'),
   (i,r)=>{const n=2*i+9,j=n-2,from=r?i%2+2:0;
     return story(`A singly linked catalog has ${n} records with zero-based positions. Start at index ${from} using a supplied reference. Walk forward to index ${j} and stop there.`,
       N('Next links followed?',j-from,'links','Each move advances one position.','Subtract the initial position from the target.'),
       N('Visited nodes including the starting one?',j-from+1,'nodes','A path visits one more node than its link count.','Include both endpoints.'),linkRule(i));},
   ({a,b,moves},u,k,intro)=>cap('Start   '+(b?'index 1':'head'))+lineUp(stars,u,a+1,222,'Index',true)+
     star([139+174*b,334],20,ivory)+chosen(units(moves,'link')+' followed',intro));
 const scanRule=i=>Q(i,'What establishes absence in a complete linear search of an unsorted list?',
   'Every record has been compared with no match','The first key is greater than the target','The middle key differs',
   'An unsorted remainder may contain any key. A successful search can stop as soon as the first requested match is found.','Which records remain unexamined?');
 plan(13,'Last place to look','Compare successful and unsuccessful scans without assuming key order.',scanRule,
   Q(1,'A first-match search sees its target at the first record. How many key comparisons are needed?',
     '1','0','Every record','It must compare that first key once.','Count comparisons separately from moves.'),
   [['Requested ID',4,9,6],['Direction','From the left','From the right']],tData('Find star nine.','Search from the other end.',2,'Look for an absent star.'),
   (a,b)=>{const v=[4,9,6][a],x=b?stars.slice().reverse():stars.slice(),j=x.indexOf(v),reads=j<0?x:x.slice(0,j+1);
     return [{v,reads},[['Catalog',seqText(stars)],['Search path',pathText(reads)],['Match',j<0?'Absent':'ID '+v],['Comparisons',reads.length]]];},
   'Follow a search until it finds the first match in the chosen direction or exhausts the records.',
   'This is an array. Both directions are available. No index or ordering on IDs is available to this search. Each comparison checks one requested ID against one catalog key.',
   N('Scan 4, 8, 3 from the left for ID 3. How many comparisons?',3,'comparisons','The target is the third item.','Check each key in turn.'),
   (i,r)=>{const n=6+4*i,j=i%2===0?n-3:-1;
     return story(`An unsorted array has ${n} entries. ${j<0?'The requested ID is absent.':'The only occurrence is at zero-based index '+(r?2:j)+'.'} A first-match scan starts at the ${r?'right':'left'} edge. The searcher has no prior location data.`,
       N('Comparisons until the search stops?',j<0?n:n-2,'comparisons','For a match, include every entry from the starting edge through the indicated index. Otherwise inspect every entry.','Account for direction and the zero-based index.'),
       N('Unexamined records at the stop?',j<0?0:2,'records','Exclude the portion already scanned.','Did the search finish before the end?'),scanRule(i));},
   ({v,reads,b},u,k,intro)=>cap('Find '+v+'   ·   '+(b?'right to left':'left to right'))+
     lineUp(stars,u,stars.indexOf(reads.at(-1)),206)+
     bus([b?688:112,344],[b?112:688,344],u)+chosen(units(reads.length,'comparison'),intro));
 const insertRule=i=>Q(i,'When can insertion into a singly linked list avoid an initial traversal?',
   'When the predecessor is already known','Whenever the list is long','Only when every key is identical',
   'A supplied predecessor lets the new node adopt its successor directly. Locating the predecessor by index is a separate cost.','Check what the caller supplies.');
 plan(14,'Make room for a star','Replay one insertion request on an array and a singly linked list and compare explicit costs.',insertRule,
   Q(0,'A packed array with spare capacity gets a new first record. Which existing records shift?',
     'Every existing record','Only the last one','None','Preserving order requires opening space at the front.','Find the suffix beginning at index zero.'),
   [['Insert before index',1,2,4],['Linked starting point','Head','Known predecessor']],tData('Insert into the middle.','Supply its predecessor.',0,'Insert after the head.'),
   (a,b)=>{const j=[1,2,4][a],shifts=4-j,hops=b?0:j-1;
     return [{j,shifts,hops},[['Read order after insertion',seqText([...stars.slice(0,j),6,...stars.slice(j)])],['Array shifts',shifts],['Array writes including new record',shifts+1],['List links followed',hops],['List next fields written',2]]];},
   'For identical requests record moved array elements, list traversals and pointer writes separately. Index four is the position just beyond the final original record.',
   'The array has room for one more element. The list has a head and no tail metadata. Count writing new.next and predecessor.next even at the end. Exclude allocation, payload initialization and size metadata. Counts with different units are not elapsed times.',
   N('A six-record array with room receives a new item at index 2. Existing records moved?',4,'records','The old entries at indices two through five each move once.','Count the suffix.'),
   (i,r)=>{const n=8+3*i,j=2+i;
     return story(`Insert at zero-based index ${j} in ${n} ordered records. The array has spare capacity. The singly linked version starts with ${r?'a reference to the predecessor':'only its head'}. Count suffix shifts, a final array write, next-link traversals and both changed next fields. Ignore allocation and metadata.`,
       N('Array writes including the new record?',n-j+1,'writes','Shift each old record in the suffix once, then store the new entry.','Count old moves before adding the final write.'),
       N('List links followed to locate the predecessor?',r?0:j-1,'links','The desired predecessor is at one less than the insertion index.','Was the predecessor supplied?'),
       N('List next fields written?',2,'fields','The new record points to the former successor. The predecessor points to the new record.','Trace the two new arrows.'),insertRule(i));},
   ({j,b,shifts,hops},u,k,intro)=>cap('Insert ID 6   ·   '+(b?'predecessor supplied':'head only'))+
     tag(109,153,'Array',aqua)+tag(109,307,'List',amber)+series(5,h=>{
       const p=239+121*h,v=h===j?6:stars[h>j?h-1:h],x=h>j?p-121*(1-Math.min(1,u/.68)):p;
       return (h===j&&u<=.7?'':h===j?fade(badge([p,145],v,amber,38),(u-.7)/.3):badge([x,145],v,h===j?amber:aqua,38))+
         (h<4?arrow([p+36,298],[p+86,298],edge,4):'')+badge([p,298],v,h===j?amber:aqua,35);
     })+chosen(units(shifts,'shift')+'   ·   '+units(hops,'link')+' followed',intro));


 // 2 · Compare removal policies on the same request records.
 const stackRule=i=>Q(i,'What does a successful pop do on a stack?',
   'Removes the most recently pushed remaining item','Removes the oldest item','Sorts all outstanding requests',
   'A stack makes its top the access point for both push and pop.','Imagine undoing the latest change.');
 const letters='ABCDE';
 plan(21,'Undo the log','Compare a peek at the top with removing it from a last-in, first-out stack.',stackRule,
   Q(1,'Push A, then B. Which label does a peek return?',
     'B','A','Nothing','B is the last push and is currently on top.','Look for the latest action.'),
   [['Actions pushed',2,3,4],['Request','Peek','Pop']],tData('Peek after three pushes.','Pop the top.',2,'Pop from four items.'),
   (a,b)=>{const x=letters.slice(0,a+2),top=x.at(-1);
     return [{x,top},[['Push order',seqText([...x])],['Returned',top],['Remaining bottom to top',seqText([...x].slice(0,x.length-b))],['Size',x.length-b]]];},
   'Compare a read-only peek with a pop after the same pushes. The base of the stack is fixed.',
   'Both operations return the current top in this nonempty model. Pop also removes that item. Each trial begins from an empty stack.',
   Q(2,'Push A, B, C and pop twice. Which item remains?','A','B','C','C and then B leave.','Work backward through the pushes.'),
   (i,r)=>{const n=4+4*i,x=withID(n,4),p=i%2+1;
     return story(`Push IDs ${seqText(x)} onto an empty stack in that order. Pop ${units(p,'item')}. ${r?'Push ID '+(n+5)+' and then pop once more.':'Do nothing else.'} Peek at the final top.`,
       N('ID from the last pop?',r?n+5:x[4-p],'ID','Each pop removes the latest item still present.','Trace any final push first.'),
       N('ID from the final peek?',x[3-p],'ID','A new push followed by a pop leaves the earlier stack untouched.','Read the remaining top.'),
       N('Final size?',4-p,'items','A peek leaves the size unchanged.','Balance pushes and pops.'),stackRule(i));},
   ({x,top,b},u,k,intro)=>cap(b?'Pop from the stack':'Peek at the stack')+line([102,374],[450,374],ivory)+
     series(x.length,j=>{
       const y=332-78*j,dx=j===x.length-1&&b?u*336:0;
       return panel(154+dx,y-31,233,62,j===x.length-1?amber:edge,glass)+codeLine(270+dx,y+10,x[j]);
     })+(!b?led([449,332-78*(x.length-1)],u):pulse([608,332-78*(x.length-1)],u,30))+tag(610,339,b?'Remove':'Read',ivory));
 const fifo=i=>Q(i,'Which item does a first-in, first-out queue serve next?',
   'The earliest waiting arrival','The most recent arrival','The smallest numeric label',
   'Service uses arrival order. The front is the earliest entry that is still waiting.','Ignore ID size.');
 function replay(x,n,back=false){
   const q=x.slice(),out=[];
   for(let j=0;j<n;j++)out.push(back?q.pop():q.shift());
   return {q,out};
 }
 const belt=(q,out,u,intro,back=false)=>{
   const slots=Math.max(1,q.length),pitch=Math.min(153,591/slots);
   return panel(68,134,664,136,edge,navy,37)+
     series(q.length,j=>badge([400+(j-(q.length-1)/2)*pitch,201],q[j],aqua,36))+
     bus(back?[169,320]:[635,320],back?[635,320]:[169,320],u)+
     tag(400,405,intro?'Follow the departure':'Out   '+seqText(out),ivory);
 };
 plan(22,'A telescope queue','Distinguish arrival order from numeric ID order during successive service calls.',fifo,
   Q(2,'ID 9 arrives before ID 2. Both are waiting in a FIFO queue. Who is served first?',
     '9','2','The queue rejects both','A FIFO queue preserves arrival order.','The ID names a request.'),
   [['Completed turns',1,2,3],['Arrival order','9, 2, 4, 7','7, 4, 2, 9']],tData('Complete two requests.','Reverse the arrival order.',2,'Complete a third.'),
   (a,b)=>{const x=b?[7,4,2,9]:[9,2,4,7],m=replay(x,a+1);
     return [m,[['Arrivals',seqText(x)],['Served',seqText(m.out)],['Waiting front to back',seqText(m.q)],['Next ID',m.q[0]]]];},
   'Follow the front of the queue after service. Compare the same service count under a different arrival order.',
   'All requests are already waiting before service. Each completed turn removes exactly one request from the front. There is no sorting by urgency or ID.',
   N('Arrivals 4, 8, 1. After serving one, which ID is next?',8,'ID','The first arrival leaves. Eight is now at the front.','Read left to right.'),
   (i,r)=>{const n=i*6+4,x=plain([4,0,2,1],n),j=1+i%2;
     return story(`The FIFO arrivals are ${seqText(x)}. Serve ${units(j,'request')}. ${r?'ID '+(n+3)+' arrives at the back, then serve one more.':'No other events occur.'}`,
       N('Last served ID?',x[j-1+Number(r)],'ID','A later arrival goes behind every earlier waiting request.','Count services from the front.'),
       N('Next waiting ID?',x[j+Number(r)],'ID','Read the first item after the last served.','Check which arrivals still remain.'),
       N('Number waiting?',4-j,'requests','A new arrival followed by one service preserves size.','Track the number of arrivals and removals.'),fifo(i));},
   ({q,out,b},u,k,intro)=>cap('Arrivals   '+(b?'7, 4, 2, 9':'9, 2, 4, 7'))+belt(q,out,u,intro),true);
 const dequeRule=i=>Q(i,'Which access pattern defines a deque?',
   'Insertion and removal at both ends','Only insertion in sorted order','Access only to the middle position',
   'A double-ended queue supports either end. The caller specifies the operation.','Think of a worklist with two doors.');
 plan(23,'Two service doors','Predict how a double-ended queue changes when the chosen ends differ.',dequeRule,
   Q(0,'A deque has A then B. Push X at the front, then pop from the back. Which leaves?',
     'B','X','A','The new item enters at the opposite end from removal.','Keep track of front and back separately.'),
   [['New arrival','Front 7','Back 7','Front 8'],['Remove from','Front','Back']],tData('Append and remove from the front.','Remove from the back instead.',2,'Place eight at the front.'),
   (a,b)=>{const x=a===1?[2,4,7]:[a?8:7,2,4],m=replay(x,1,b);
     return [m,[['Start','2, 4'],['After insertion',seqText(x)],['Removed',m.out[0]],['Remaining front to back',seqText(m.q)]]];},
   'Trace the insertion before the removal. Keep the front on the left at every step.',
   'These ordered pairs describe a double-ended queue. At the end of a trial the arrow points toward the end used for removal. No middle deletion is offered.',
   N('Front to back 1, 2. Push back 5, then pop front. Which ID is removed?',1,'ID','One was already at the front.','Trace each end independently.'),
   (i,r)=>{const n=5*i+2,x=[n,n+1,n+2],j=i%2;
     return story(`A deque holds ${seqText(x)} from front to back. Add ${n+3} at the ${j?'back':'front'}. ${r?'Add '+(n+4)+' at the opposite end. ':''}Remove an item from the ${r?'back':'front'}.`,
       N('Removed ID?',r?j?n+3:n+4:j?n:n+3,'ID','Only the chosen end supplies the removal.','Sketch both end states first.'),
       N('ID now at the front?',r?j?n+4:n+3:j?n+1:n,'ID','The back removal leaves the front unchanged. A front removal advances it.','Recheck which end lost a record.'),dequeRule(i));},
   ({q,out,a,b},u,k,intro)=>cap(['Push front 7','Push back 7','Push front 8'][a])+belt(q,out,u,intro,!!b));
 const cancelRule=i=>Q(i,'How should a FIFO policy handle a valid cancellation before service?',
   'Remove that pending ID and preserve everyone else’s order','Serve the canceled ID first','Reverse the remaining line',
   'Cancellation changes membership. It grants no new priority among the other waiting requests.','Retain the original order of the survivors.');
 const reservations=(late,cancel)=>{
   const initial=[7,2,9],after=initial.concat(late),q=after.filter(v=>v!==cancel);
   return {...replay(q,2),after,q0:q};
 };
 plan(24,'Twilight reservations','Replay arrival, withdrawal and two services without reordering survivors.',cancelRule,
   Q(2,'A, B and C wait in order. B withdraws. A is served. Who is next?',
     'C','B','A','B was removed before service.','Cross out the canceled request before taking the front.'),
   [['Withdrawal ID',7,2,9],['Late arrival','ID 4','ID 8']],tData('Withdraw the second arrival.','Change the late ID.',2,'Withdraw the third arrival.'),
   (a,b)=>{const x=[7,2,9][a],m=reservations(b?8:4,x);
     return [m,[['After arrival',seqText(m.after)],['Withdrawn ID',x],['After withdrawal',seqText(m.q0)],['Two served',seqText(m.out)],['Waiting',seqText(m.q)]]];},
   'Track the late arrival through cancellation and both turns. Record the IDs served and still waiting.',
   'Each ID is unique. The cancellation policy is layered on FIFO and removes one known pending ID. Searching an ordinary queue for that ID may require a scan, which is outside these ordering questions.',
   N('IDs 5, 6, 7, 8 wait in order. Withdraw 6 and serve twice. Last served?',7,'ID','Five then seven remain first in line.','Remove the withdrawal before counting services.'),
   (i,r)=>{const n=7*i+5,x=plain([3,0,5,1],n),j=i%3,y=x.filter((_,k)=>k!==j);y.push(n+2);
     return story(`Arrivals are ${seqText(x)}. ID ${n+2} joins the back. ID ${x[j]} withdraws before service. ${r?'Serve once and append ID '+(n+4)+'. Then serve twice.':'Serve twice.'} Apply FIFO among those still waiting.`,
       N('First served ID?',y[0],'ID','Serve the earliest noncanceled request.','Resolve withdrawal first.'),
       N('Last served ID?',y[r?2:1],'ID','Late requests join behind existing ones.','Count all services.'),
       N('Next waiting ID?',y[r?3:2],'ID','The first unserved arrival is next.','Read the remaining front.'),cancelRule(i),fifo(i));},
   ({q0,out,a,b},u,k,intro)=>cap('Withdraw '+[7,2,9][a]+'   ·   late ID '+(b?8:4))+lineUp(q0,u,0,194,'')+
      (intro?'':series(2,j=>bus([226+174*j,278],[226+174*j,337],u)+badge([226+174*j,381],out[j],amber,31)))+
      tag(595,398,'Two turns',ivory));


 // 3 · Exact key equality, with deliberately small display buckets.
 const setRule=i=>Q(i,'Why does a repeated insertion of an existing label leave a set’s size unchanged?',
   'Membership records each distinct label once','Every insertion overwrites all other labels','The final label is always discarded',
   'A set models presence. Recording repeated events requires additional information.','Count distinct labels.');
 const tiles=(x,y,key,values,c=aqua)=>plate(x-89,y-61,178,122,c)+tag(x,y-16,key,c)+codeLine(x,y+30,values);
 plan(31,'Distinct targets','Check how insertions and membership queries differ from counting all requests.',setRule,
   Q(2,'A list contains A, B, A. How many labels are in the corresponding set?',
     '2','3','1','A is already present when encountered again.','Collect each distinct label once.'),
   [['Incoming label','A','C','B'],['Initial set','A and B','A only']],tData('Introduce a new label.','Compare with a smaller set.',2,'Add B to just A.'),
   (a,b)=>{const start=b?['A']:['A','B'],label='ACB'[a],x=Array.from(new Set([...start,label]));
     return [{start,label,x},[['Before',seqText(start)],['Already present?',yesNo(start.includes(label))],['After',seqText(x)],['Members',x.length]]];},
   'Compare repeated and new labels. Membership depends on the label, not its position on the page.',
   'The display uses a stable slot per possible label for ease of comparison. A set promises uniqueness. This lesson makes no ordering assumption about implementations.',
   N('How many members in a set built from A, B, C, B?',3,'members','The second B is an existing member.','Identify different labels.'),
   (i,r)=>{const n=7+i*3,j=i%2===0;
     return story(`A set contains ${n} distinct labels including A and B, with X and Y absent. Insert ${j?'A':'X'}, then B${r?', then X and Y':''}. Count insertion attempts even if a label is already present.`,
       N('Final membership count?',n+(r?2:j?0:1),'labels','Count each distinct new label only once.','List the incoming labels that were absent.'),
       N('Attempts that add no new label?',r?2:j?2:1,'attempts','An already present label cannot increase the size again.','Account for earlier insertions within this batch.'),setRule(i));},
   ({start,label,x},u,k,intro)=>cap('Insert '+label)+series(3,j=>{
     const s='ABC'[j],on=(intro?start:x).includes(s),p=[188+212*j,223];
     return circle(p,71,on?aqua:edge,on?glass:navy,5)+tag(p[0],p[1]+11,s,on?white:edge)+(label===s?led([p[0],123],u):'');
   })+tag(400,388,'Start   '+seqText(start),ivory));
 const mapRule=i=>Q(i,'A single-value map already stores a key. What does assigning a new value to that key do?',
   'Replaces its previous value','Adds a second equal key','Erases unrelated keys',
   'Exactly one current value is associated with each key. The number of keys changes only for a new key.','Distinguish key identity from the value.');
 plan(32,'One note per target','Follow single-value map updates and inspect the number of distinct keys.',mapRule,
   Q(1,'Set A to 3, then set A to 7. What does a lookup for A return?',
     '7','3','Both values','The second assignment replaces A’s old value.','Find the most recent assignment for A.'),
   [['Destination key','A','B','C'],['New note ID',8,9]],tData('Update B.','Replace B with another note.',2,'Create key C instead.'),
   (a,b)=>{const key='ABC'[a],n=b+8,after={A:3,B:4,[key]:n};
     return [{key,n,after},[['Before','A → 3, B → 4'],['Request','Set '+key+' to '+n],['After',Object.entries(after).map(v=>pathText(v)).join(', ')],['Distinct keys',Object.keys(after).length]]];},
   'Watch a replacement and an insertion. Compare key count and the overwritten value.',
   'Uppercase labels are distinct and every key stores one current note. The row order is display-only. A note ID is a value rather than part of the key.',
   N('A map holds A and B. After writing A again, how many keys?',2,'keys','The set of keys did not change.','Identify whether A was new.'),
   (i,r)=>{const n=4+4*i,k=i%2?'C':'A';
     return story(`Start empty. Assign A = ${n}, B = ${n+1}, ${k} = ${n+2}${r?', B = '+(n+3):''} in order in a single-value map.`,
       N('Final value at A?',k==='A'?n+2:n,'note ID','Use the most recent A assignment only.','Trace the destination of the third assignment.'),
       N('Final value at B?',r?n+3:n+1,'note ID','Other keys cannot change B.','Check for a second B assignment.'),
       N('Distinct keys?',k==='A'?2:3,'keys','Labels identify entries.','Count all distinct keys that appeared.'),mapRule(i));},
   ({key,n,after},u,k,intro)=>cap('New note   '+key+' → '+n)+series(3,j=>{
     const p=[176+224*j,272],s='ABC'[j],v=intro?[3,4,'—'][j]:after[s]??'—';
     return tiles(...p,s,v,s===key?amber:aqua)+(s===key?bus([400,94],[p[0],200],u):'');
   }));
 const bucketRule=i=>Q(i,'What establishes a match when several labels share one bucket?',
   'An exact comparison of the requested and stored keys','The bucket number alone','The first value in the table',
   'A bucket selects candidates. A chained collection can hold several distinct keys in that bucket.','Compare the full label.');
 const bucketRows=[['A','F','K'],['B','G']];
 plan(33,'Inside a bucket','Follow a chained lookup through a supplied bucket assignment and count key comparisons.',bucketRule,
   Q(2,'A and F use the same bucket. Must they be the same key?',
     'No','Yes','Only if the bucket has two entries','Distinct keys can share a bucket.','Read the whole key.'),
   [['Requested key','A','K','P'],['Bucket order','A, F, K','K, F, A']],tData('Search for K.','Reverse the order within the chain.',2,'Look for absent P.'),
   (a,b)=>{const x=b?bucketRows[0].slice().reverse():bucketRows[0],label='AKP'[a],j=x.indexOf(label);
     return [{x,label,j},[['Bucket assignment','A, F, K and P → 0. B and G → 1'],['Chain zero',pathText(x)],['Chain one',pathText(bucketRows[1])],['Exact comparisons',j<0?x.length:j+1],['Found?',yesNo(j>=0)]]];},
   'Follow only the assigned chain. A lookup ends on exact equality or at the end of the chain.',
   'The bucket assignment is supplied for this toy table. Each bucket keeps a list of distinct keys. Comparing the first entry costs one key check. No chain order or distribution is assumed in general.',
   N('A bucket stores A, F, K in order. A search for F takes how many exact comparisons?',2,'comparisons','A fails and F matches.','Count entries visited through the match.'),
   (i,r)=>{const n=7+3*i,j=2+i,found=i%2===0;
     return story(`A chained lookup visits a bucket with ${n} distinct keys. The target is ${found?'at zero-based position '+j+' in its current chain':'absent from this chain'}. ${r?'Reverse the chain before lookup.':'Keep this order.'} No other bucket is searched. Scan until first match or exhaustion.`,
       N('Exact key comparisons?',found?r?n-j:j+1:n,'comparisons','For a reversed search, count from the original tail through the target. Absence requires the full chain.','Mark your actual starting edge.'),
       N('Unvisited keys in this bucket?',found?r?j:n-j-1:0,'keys','Only the remainder after an exact match can be skipped.','Subtract visited entries from chain length.'),bucketRule(i));},
   ({x,label,j},u,k,intro)=>cap('Find '+label+'   ·   bucket 0')+[x,bucketRows[1]].map((row,h)=>{
     const y=159+143*h;
     return tag(106,y+9,'Row '+h,ivory)+row.map((s,i)=>{
       const p=[261+183*i,y],c=!h&&i===j&&!intro?amber:h?edge:aqua;
       return badge(p,s,c,39)+(i+1<row.length?bus([p[0]+52,y],[p[0]+135,y],u,c):'');
     }).join('');
   }).join('')+chosen(j<0?'No match':'Exact match at '+j,intro));
 const historyRule=i=>Q(i,'How can a map retain every observation made under the same label?',
   'Store a list of reports per label and append','Keep only the largest report ID','Keep a set of labels without reports',
   'The key locates the label and the list records every report, even on a repeated key.','Which value can grow without losing earlier entries?');
 const putReports=(keys,vals,append)=>{
   const out={};keys.forEach((k,j)=>{out[k]=append?[...out[k]||[],vals[j]]:[vals[j]];});return out;
 };
 plan(34,'The full observation log','Distinguish repeated keys from bucket collisions and preserve all report IDs.',historyRule,
   Q(1,'Two reports use A and one uses F. Both labels share a bucket. How many distinct keys are needed?',
     '2','1','3','A and F are distinct. Two reports at A can share a list.','Separate reports from keys.'),
   [['Final key','A','F','K'],['Policy','Replace','Append to list']],tData('Repeat F.','Keep the full F history.',0,'Inspect both reports at A.'),
   (a,b)=>{const keys=['A','F','AFK'[a]],out=putReports(keys,[4,7,9],b),saved=Object.values(out).flat().length;
     return [{keys,out},[['Log',keys.map((v,j)=>v+' '+[4,7,9][j]).join(', ')],['Bucket','All keys assigned to 0'],['Stored history',Object.entries(out).map(([k,x])=>k+' ['+seqText(x)+']').join(' / ')],['Reports saved',saved],['Missing',3-saved]]];},
   'Compare replacing a value and appending to an existing list. All exact label comparisons happen in one bucket.',
   'Each key is stored once. Distinct keys may occupy the same bucket. Within a key the history policy keeps arrival order. The individual report IDs are unique.',
   N('Reports A 5, F 2, A 7 are appended by label. How many reports are recovered at A?',2,'reports','Two reports use label A.','Group by the exact key.'),
   (i,r)=>{const n=6+6*i,last=i%2?'F':'A',x=[['A',n],['F',n+1],[last,n+2],...(r?[['A',n+3],['K',n+4]]:[])],t=r?n+3:last==='A'?n+2:n;
     return story(`One bucket receives ${x.map(([k,v])=>k+' '+v).join(', ')} in order. Each pair is a label and report ID. Compare a single-value map with a list at each exact key.`,
       N('Latest ID at A?',t,'ID','Read the last report assigned specifically to A.','A shared bucket still has distinct keys.'),
       N('Reports at A under append?',1+Number(last==='A')+Number(r),'reports','Every A entry contributes to the same list.','Count arrival labels.'),
       N('Report IDs lost across all labels by replacing instead of appending?',r?2:1,'IDs','A single-value map retains one ID for each distinct key.','Subtract distinct labels from input length.'),historyRule(i),bucketRule(i));},
   ({keys,out,b},u,k,intro)=>cap(b?'History lists':'Latest note only')+series(3,j=>{
     const x=166+234*j,s='AFK'[j];return tiles(x,293,s,show(seqText(out[s]||[])||'—',intro),s===keys[2]?amber:aqua)+
       badge([x,128],keys[j]+[4,7,9][j],ivory,41)+bus([x,177],[166+234*'AFK'.indexOf(keys[j]),222],u);
   }));


 // 4 · Binary search trees. Build by ordinary leaf insertion, no rotations or duplicate keys.
 function searchTree(keys){
   const root={v:keys[0]};
   keys.slice(1).forEach(v=>{
     let p=root;
     for(;;){
       const s=v<p.v?'l':'r';
       if(!p[s]){p[s]={v};break;}
       p=p[s];
     }
   });
   return root;
 }
 function traverse(node,order=1){
   if(!node)return [];
   const l=traverse(node.l,order),r=traverse(node.r,order);
   return order===0?[node.v,...l,...r]:order===1?[...l,node.v,...r]:[...l,...r,node.v];
 }
 const height=p=>p?1+Math.max(height(p.l),height(p.r)):-1;
 function findKey(node,key){
   const path=[];
   while(node){path.push(node.v);if(node.v===key)break;node=node[key<node.v?'l':'r'];}
   return path;
 }
 const pathRule=i=>Q(i,'Why can a binary search tree lookup discard one subtree at a comparison?',
   'The left keys are smaller and right keys larger than the node','Every leaf stores the same key','All records occupy adjacent cells',
   'For distinct keys the ordering condition applies to every descendant in each subtree. A missing required child means no match.','Compare the requested key to this node.');
 const variants=[[4,2,6,1,3,5,7],[2,1,5,3,4,7,6]];
 function branch(tree,active,t,caption){
   const order=traverse(tree),step=222/Math.max(2,height(tree)),X=v=>108+584*order.indexOf(v)/(order.length-1);
   function walk(node,depth,prev){
     const p=[X(node.v),102+depth*step],i=active.indexOf(node.v),c=i<0?edge:amber;
     return (prev?line(prev,p,c,4):'')+
       (node.l?walk(node.l,depth+1,p):'')+(node.r?walk(node.r,depth+1,p):'')+
       badge(p,node.v,c,30)+(node.v===active.at(-1)?pulse(p,t,36):'');
   }
   return cap(caption,40)+walk(tree,0,null);
 }
 const routeNames=['Median first','Two first'];
 plan(41,'From root to record','Trace the lookup path through a binary search tree for a present or absent key.',pathRule,
   Q(1,'At key 9, which branch can contain key 4?','Left','Right','Both equally','The requested key is smaller than the current node.','Use the ordering rule.'),
   [['Target key',3,5,8],['Insertion order',...routeNames]],tData('Find five.','Insert in another order first.',2,'Try missing key eight.'),
   (a,b)=>{const tree=searchTree(variants[b]),key=[3,5,8][a],route=findKey(tree,key);
     return [{tree,key,route},[['Insertion order',seqText(variants[b])],['Compared keys',pathText(route)],['Key comparisons',route.length],['Found?',yesNo(route.at(-1)===key)]]];},
   'Change the root by changing insertion order. Follow the comparison path for the same request.',
   'Each inspected node counts once, even though a real implementation may use multiple machine operations. A missing child supplies no additional key comparison. These unbalanced search trees do not rotate.',
   N('Insert 4, 2, 6 into an empty search tree. Comparisons finding 2?',2,'nodes','The lookup visits four, then two.','Include the root.'),
   (i,r)=>{const n=6*i+4,keys=plain(i%2?[2,1,4,3,5]:[4,2,5,1,3],n),j=n+(r?6:3),path=findKey(searchTree(keys),j);
     return story(`Insert ${seqText(keys)} into an empty binary search tree in order, with no rotations. Search for ${j}. Count inspected keys only, including any match.`,
       N('Last key inspected?',path.at(-1),'key','Stop at an exact match or just before a missing child.','Trace comparisons from the first insertion.'),
       N('Inspected keys?',path.length,'comparisons','Only nonempty nodes contribute key comparisons.','Count the root and each visited descendant.'),
       yes(i,'Does the search find the target?',!r,'A missing required child ends a failed search.','Check for exact equality.'),pathRule(i));},
   ({tree,key,route},u,k,intro)=>branch(tree,route.slice(0,intro?Math.floor(u*route.length)+1:route.length),u,'Search for '+key)+
     chosen(pathText(route),intro));
 const walks=['Preorder','Inorder','Postorder'];
 const walkRule=i=>Q(i,'Which traversal lists distinct search-tree keys in increasing order?',walks[1],walks[0],walks[2],
   'Inorder visits the left subtree, then the node, then the right subtree. This orders every smaller key before its parent and greater keys after it.','Identify when the parent is recorded.');
 plan(42,'Three ways to visit','Compare the timing of the parent visit in preorder, inorder and postorder traversals.',walkRule,
   Q(0,'A tree has root 6, left child 2 and right child 8. Which preorder starts correctly?',
     '6, 2, 8','2, 6, 8','2, 8, 6','Preorder records the parent before its children.','The left subtree precedes the right one.'),
   [['Traversal',...walks],['Checkpoint','After two visits','After five visits']],tData('Begin an inorder walk.','Advance to visit five.',2,'Try postorder at the same checkpoint.'),
   (a,b)=>{const tree=searchTree(variants[0]),walk=traverse(tree,a),used=walk.slice(0,b?5:2);
     return [{tree,used},[['Root and insertion order',seqText(variants[0])],['Recorded prefix',pathText(used)],['Last recorded key',used.at(-1)],['Full visit order',pathText(walk)]]];},
   'Keep the left subtree before the right. Compare recording the parent before, between or after those subtrees.',
   'These are recursive depth-first visits. Preorder records a parent first, inorder records it between subtrees, postorder records it after both. A traversal visits each node once. The diagram highlights the visited subset and its most recent node.',
   N('Root 6 with children 2 and 8. Last key in postorder?',6,'key','Both children are visited before their parent.','Finish the subtrees first.'),
   (i,r)=>{const n=i*7+4,keys=plain(r?[3,1,5,2,4]:[2,1,3],n),j=i%3,out=traverse(searchTree(keys),j);
     return story(`Insert ${seqText(keys)} into an empty binary search tree with no rotations. Walk in ${walks[j].toLowerCase()} with left before right.`,
       N('First recorded key?',out[0],'key','Decide whether the parent precedes or follows its left subtree.','Resolve the leftmost path first.'),
       N('Final recorded key?',out.at(-1),'key','In postorder the root is last. In the other orders, inspect the right branch.','Check when each parent is recorded.'),
       N('Second recorded key?',out[1],'key','Reconstruct the child positions before listing the walk.','Apply the same rule within each subtree.'),walkRule(i));},
   ({tree,used,a},u,k,intro)=>branch(tree,used.slice(0,intro?Math.floor(u*used.length)+1:used.length),u,walks[a])+chosen(pathText(used),intro));
 const heightRule=i=>Q(i,'What measures the height of a nonempty tree in this model?',
   'The maximum number of edges from the root to any leaf','Its number of children at the root','The total number of records',
   'We count edges, so a lone root has height zero. The deepest successful lookup visits height plus one keys.','Measure a longest path and exclude its starting node.');
 const treeCases=[[3,1,5,2,4],[1,2,3,4,5],[2,1,3,4,5]];
 plan(43,'A long branch','Measure tree height and identify violations of local height balance.',heightRule,
   Q(0,'Can a five-key binary search tree consist of one chain?',
     'Yes','No','Only if all keys are equal','Plain increasing insertion can produce just a right branch.','Consider each new maximum.'),
   [['Insertion order','3,1,5,2,4','1,2,3,4,5','2,1,3,4,5'],['Inspect','Root','Right child']],tData('Measure a chain.','Move down one level.',2,'Compare another right branch.'),
   (a,b)=>{const tree=searchTree(treeCases[a]),p=b?tree.r:tree,d=Math.abs(height(p.l)-height(p.r));
     return [{tree,p,d},[['Tree height',height(tree)],['Selected key',p.v],['Left height',height(p.l)],['Right height',height(p.r)],['Height gap',d],['Locally balanced?',yesNo(d<=1)]]];},
   'Compare left and right subtree heights at the selected node. A local check elsewhere can give a different answer.',
   'A leaf has height zero. A missing subtree has height minus one. A node passes the local balance check when its child heights differ by at most one. The entire tree satisfies this rule only if every node passes.',
   N('A chain with four keys has what height in edges?',3,'edges','The four keys connect through three links.','Do not count the root as an edge.'),
   (i,r)=>{const l=1+3*i,g=i%3,h=l+g;
     return story(`At a selected node the left subtree has height ${l} and the right subtree has height ${h}, measured in edges. ${r?'One leaf extends the deepest right branch by 1 edge.':'No changes occur.'} Check this node only.`,
       N('Height of the subtree rooted at this node?',1+h+Number(r),'edges','Add one edge to the larger child height after the change.','Include the link to a child.'),
       N('Absolute child-height gap?',g+Number(r),'edges','Compare the updated subtree heights.','Exclude the edge to the selected node in each measurement.'),
       yes(i,'Does this node pass the local balance check?',g+Number(r)<=1,'A gap of at most one passes.','A single node cannot certify the whole tree.'),heightRule(i));},
   ({tree,p,b,d},u,k,intro)=>branch(tree,[p.v],u,b?'Inspect right child':'Inspect root')+chosen('Height gap   '+d,intro));
 const shapeRule=i=>Q(i,'Can changing insertion order alter lookup costs for the same distinct keys?',
   'Yes, it can change tree shape','No, equal sets force identical roots','Only if duplicate keys are inserted',
   'Plain search-tree insertion starts with the first key as root. Different orders may give different path lengths for the same requested key.','Imagine placing the target first.');
 const costLabels=['Order A','Order B','Tie'];
 const lower=(a,b)=>a<b?0:a>b?1:2;
 plan(44,'The same sky twice','Compare the same requests under alternative insertion orders and defend a cost claim.',shapeRule,
   Q(1,'Does a shorter tree guarantee fewer comparisons for every individual key?',
     'No, a tall tree may hold the target at its root','Yes, always','No, height never affects a worst case',
     'The guarantee concerns the deepest path. A particular record can be shallow in either shape.','Consider searching for the first inserted key.'),
   [['Requested key',1,3,5],['Visible order','A   1,2,3,4,5','B   3,1,5,2,4']],tData('Find the middle key.','Replay under B.',0,'Test the smallest key.'),
   (a,b)=>{const key=[1,3,5][a],trees=[1,0].map(j=>searchTree(treeCases[j])),p=trees.map(root=>findKey(root,key));
     return [{tree:trees[b],key,route:p[b]},[['Requested key',key],['A path',pathText(p[0])],['B path',pathText(p[1])],['Comparisons','A '+p[0].length+', B '+p[1].length],['Fewest comparisons',costLabels[lower(p[0].length,p[1].length)]]]];},
   'Pin a request and replay it with the other insertion order. Compare costs for the smallest, middle and largest keys.',
   'Each recording rebuilds an ordinary unbalanced binary search tree with the same five distinct keys. We count visited keys including the found record. This is a per-request comparison, not an average over all possible requests.',
   Q(2,'Search for 1 in order A (1,2,3) and order B (2,1,3). Which plain search tree visits fewer keys?','A','B','Tie','A stores one at its root.','Insert before searching.'),
   (i,r)=>{const n=7*i+3,x=plain([1,2,3,4,5],n),y=plain([3,1,5,2,4],n),request=x[i%5],visits=r?[request,n+5]:[request],
     paths=[x,y].map(keys=>visits.map(v=>findKey(searchTree(keys),v))),total=paths.map(p=>p.reduce((s,q)=>s+q.length,0));
     return story(`Create empty search trees with no rotations. Order A inserts ${seqText(x)}. Order B inserts ${seqText(y)}. Search independently from the root for ${seqText(visits)} in order, counting every visited key including a match. A separate check searches for ${n+(i%2?2:4)} in B. Exclude that check from both totals.`,
       N('Total comparisons in A?',total[0],'comparisons','The increasing order creates a right chain. Revisit the root on each request.','Sum separate search lengths.'),
       N('Total comparisons in B?',total[1],'comparisons','Insert left and right descendants, then trace each request.','Count the match too.'),
       N('Second key visited in B for the separate check?',n+(i%2?1:5),'key','Compare the extra target to the root, then identify the correct child.','Process the check independently of earlier requests.'),
       choose(i,'Which order uses fewer total comparisons?',costLabels,lower(...total),'Compare totals for these requests only.','Do not choose from overall height alone.'),shapeRule(i));},
   ({tree,route,b,key},u,k,intro)=>branch(tree,route,u,(b?'B':'A')+'   ·   find '+key)+chosen(pathText(route),intro));


 // 5 · A complete binary min-heap in level order. Lower numbers have higher priority.
 const parentIndex=i=>Math.floor((i-1)/2);
 const violations=x=>seq(x.length).filter(j=>j&&x[j]<x[parentIndex(j)]);
 function pushHeap(initial,value){
   const x=initial.concat(value),moves=[x.length-1];
   for(let p=x.length-1;p>0;){
     const next=parentIndex(p);
     if(x[p]>=x[next])break;
     [x[p],x[next]]=[x[next],x[p]];moves.push(next);p=next;
   }
   return {x,moves};
 }
 function popHeap(initial){
   const x=initial.slice(),value=x[0],last=x.pop(),moves=[];
   if(x.length){
     x[0]=last;moves.push(0);
     for(let p=0;2*p+1<x.length;){
       const l=2*p+1,r=l+1,next=r<x.length&&x[r]<x[l]?r:l;
       if(x[p]<=x[next])break;
       [x[p],x[next]]=[x[next],x[p]];moves.push(next);p=next;
     }
   }
   return {x,value,moves};
 }
 function heapMovie(values,n){
   const out=[],states=[values];
   for(let j=0;j<n;j++){
     const r=popHeap(states.at(-1));out.push(r.value);states.push(r.x);
   }
   return {x:states.at(-1),out,states};
 }
 const heapNodes=[[400,96],[231,198],[569,198],[130,304],[325,304],[475,304],[670,304]];
 const heapView=(x,focus,u,caption,showBad=false)=>{
   const bad=showBad?violations(x):[];
   return cap(caption,40)+series(x.length,j=>j?line(heapNodes[parentIndex(j)],heapNodes[j],bad.includes(j)?rose:edge,6):'')+
     series(x.length,j=>{
       const p=heapNodes[j],c=focus===j?amber:bad.includes(j)?rose:aqua;
       return badge(p,x[j],c,32)+(j===focus?pulse(p,u,39,c):'')+(bad.includes(j)?mark([p[0]+53,p[1]],rose):'');
     });
 };
 const heapRule=i=>Q(i,'In a binary min-heap with smaller numbers more urgent, where is a minimum?',
   'At the root','Always at the rightmost leaf','At the first slot after the root',
   'No parent is larger than its children. Applying this relation down every path places a minimum at the root.','Follow the required inequalities toward the top.');
 const heapStart=[2,5,7,9];
 plan(51,'An urgent arrival','Append at the next open leaf then sift up until each parent is no larger than its children.',heapRule,
   Q(1,'A new leaf of priority 2 has a parent of priority 7. What should sift-up do?',
     'Exchange leaf and parent','Exchange both siblings','Leave them untouched','Seven is larger than two. This edge violates min-heap order.','Check the parent first.'),
   [['New priority',1,4,8],['Stage','After append','After repair']],tData('Append four.','Repair its parent edge.',0,'Rebuild after appending one.'),
   (a,b)=>{const n=[1,4,8][a],s=pushHeap(heapStart,n),x=b?s.x:heapStart.concat(n);
     return [{x,n},[['Initial level order',seqText(heapStart)],['Visible order',seqText(x)],['Swaps completed',b?s.moves.length-1:0],['Min-heap valid?',yesNo(!violations(x).length)]]];},
   'Follow the newly inserted priority from the next open leaf toward the root. Compare before and after repair.',
   'Level order lists nodes from the top, left to right on each level. A new item enters at the end to keep the tree complete. In a zero-based array the parent of position j > 0 is floor((j − 1) / 2). Equal values need no exchange.',
   N('Insert 1 into min-heap [2, 5, 7, 9]. How many parent exchanges?',2,'swaps','The new one passes five and then two.','Start in the fifth slot.'),
   (i,r)=>{const n=9*i+3,x=plain(r?[2,4,5,8,6,9]:[2,4,5,8],n),v=n+[1,3,7][i%3],z=pushHeap(x,v);
     return story(`A binary min-heap in level order is [${seqText(x)}]. Append ${v} and sift up while the new priority is smaller than its parent. Use zero-based positions.`,
       N('Priority at the root after repair?',z.x[0],'priority','A minimum must occupy the root.','Compare the arrival with the original root.'),
       N('Exchanges during insertion?',z.moves.length-1,'swaps','Count parent edges the new key actually crosses.','Visit only this leaf’s ancestors.'),
       N('Final zero-based index of the new item?',z.moves.at(-1),'index','Trace its last location after all exchanges.','Stop as soon as the parent is no larger.'),heapRule(i));},
   ({x,n,b},u,k,intro)=>heapView(x,x.indexOf(n),u,b?'After repair':'New leaf',!intro)+chosen('New priority   '+n,intro));
 const tieRule=i=>Q(i,'Two requests have equal priority. Which rule guarantees earlier arrival goes first?',
   'Compare arrival sequence as the secondary key','Rely on the heap shape','Remove the largest ID',
   'Equal priorities alone need not preserve arrival order. A unique secondary sequence makes this rule explicit.','What information records arrival order?');
 function ranked(ids,ps,late=false){
   return ids.map((id,j)=>({id,p:ps[j],j})).sort((a,b)=>a.p-b.p||(late?b.j-a.j:a.j-b.j));
 }
 plan(52,'The tie at twilight','Order requests by priority and apply an explicit tie rule.',tieRule,
   Q(2,'Earlier request A has priority 5. Later B has priority 2. Smaller is more urgent. Which is served first?',
     'B','A','Arrival order alone decides','The primary priority decides this unequal pair.','Use the tie rule only for equal priorities.'),
   [['Priority of C',1,2,4],['Equal priority','Earlier first','Later first']],tData('Create a tie with A.','Change the secondary rule.',2,'Compare unequal priorities.'),
   (a,b)=>{const priorities=[2,3,[1,2,4][a]],order=ranked(['A','B','C'],priorities,b).map(x=>x.id);
     return [{priorities,order},[['Arrival order','A, B, C'],['Priorities',seqText(priorities)],['Most urgent ID',order[0]],['Service order',pathText(order)]]];},
   'Compare identical arrivals under two explicit secondary keys. See when that key matters.',
   'This is a priority-queue policy view of the removal order. Smaller priority numbers come first. Arrival order breaks equal-priority ties according to the selected rule. The drawing does not imply a fully sorted heap array.',
   Q(2,'A then B both have priority 2. With earlier-first ties, which is next?','A','B','Neither','The first request has the lower arrival sequence.','Compare the secondary key.'),
   (i,r)=>{const n=5*i+4,ids=plain([2,1,3],n),p=i%2?[3,1,1]:[2,2,3],order=ranked(ids,p,r);
     return story(`Requests arrive in ID order ${seqText(ids)} with respective priorities ${seqText(p)}. Serve smaller priority numbers first. Break ties by ${r?'later':'earlier'} arrival.`,
       N('First ID served?',order[0].id,'ID','Identify both minimum-priority requests and apply the secondary key.','Use the stated arrival direction.'),
       N('Second ID served?',order[1].id,'ID','The other request at minimum priority precedes the remaining larger priority.','Keep arrival order distinct from ID order.'),tieRule(i));},
   ({priorities,order,b},u,k,intro)=>cap(b?'Later wins a tie':'Earlier wins a tie')+series(3,j=>{
     const x=176+224*j;
     return tiles(x,168,'ABC'[j],priorities[j],aqua)+bus([x,243],[intro?x:176+224*order.indexOf('ABC'[j]),305],u)+
       badge([x,357],show(order[j],intro),amber,34);
   }));
 const invariantRule=i=>Q(i,'Which condition verifies min-heap order in an already complete binary tree?',
   'Every parent is at most each of its children','Every left sibling is smaller than its right sibling','Every leaf is equal',
   'The invariant is a parent-child relation. Sibling order is unrestricted.','Check each edge from the root downward.');
 const heapCases=[[2,5,3,8,6,4],[2,5,3,4,6,8],[2,5,3,8,6,1]];
 plan(53,'Check every edge','Locate min-heap order violations separately from harmless sibling differences.',invariantRule,
   Q(0,'A complete heap has root 2, left child 6 and right child 3 with no other nodes. Is min-heap order valid?',
     'Yes','No','Only if the children are exchanged','Both child priorities are at least two.','Compare each child to its parent.'),
   [['Level order','2,5,3,8,6,4','2,5,3,4,6,8','2,5,3,8,6,1'],['Focus','Left parent','Right parent']],tData('Trace the smaller left grandchild.','Check the other parent.',2,'Compare a right-side violation.'),
   (a,b)=>{const x=heapCases[a],j=b+1,bad=violations(x);
     return [{x,j},[['Parent under inspection',x[j]],['Child values',seqText(x.slice(2*j+1,2*j+3))],['Violating edges',bad.map(i=>x[parentIndex(i)]+' → '+x[i]).join(', ')||'None'],['Heap valid?',yesNo(!bad.length)]]];},
   'Check both sides of the selected complete tree. A diamond marks a child smaller than its parent.',
   'The root occupies index zero. For parent index j the children, when present, are 2j + 1 and 2j + 2. An equal child is allowed. Every edge matters, even if the root is already a global minimum.',
   N('In [2, 5, 3, 4, 6], how many parent-child edges violate the min-heap rule?',1,'edges','Only five above four violates the order.','Check both children of the five.'),
   (i,r)=>{const n=8*i+1,x=plain([2,5,3,i%2?4:7,6,r?1:8],n),bad=violations(x);
     return story(`A complete binary tree has level order [${seqText(x)}]. For min-heap order examine every parent-child pair. Use zero-based indices. Inspect the parent of the last node separately.`,
       N('Value of that last node’s parent?',x[parentIndex(x.length-1)],'priority','Work back one level from the final array position.','Apply the zero-based parent formula.'),
       N('Violating edges in the whole tree?',bad.length,'edges','Count every parent larger than its child.','Compare along edges, ignoring siblings.'),
       yes(i,'Does the tree obey min-heap order?',!bad.length,'The complete tree is a valid min-heap exactly when every edge passes.','A minimum at the root alone cannot settle this.'),invariantRule(i));},
   ({x,j},u,k,intro)=>heapView(x,j,u,'Inspect priority '+x[j],!intro)+chosen(units(violations(x).length,'violation'),intro));
 const sinkRule=i=>Q(i,'During sift-down, both children are smaller than the replacement. Which exchanges upward?',
   'The smaller child, or either on a tie','The larger child','Always the right child',
   'Move a minimum child into the parent slot so neither child is smaller than the new parent. Ties can be broken consistently.','Check both children after the exchange.');
 const queueCases=[[1,4,2,7,5,3],[1,2,4,3,5,7]];
 plan(54,'Service the urgent queue','Remove the minimum repeatedly, repair the heap and verify every extraction.',sinkRule,
   Q(1,'After removing the root of a multi-entry binary heap, which element normally fills its place before repair?',
     'The last array entry','The most recently served item','The largest child in the entire tree',
     'Moving the final leaf preserves completeness. Sift-down then restores order.','Keep the last level packed to the left.'),
   [['Removals',1,2,3],['Initial layout','1,4,2,7,5,3','1,2,4,3,5,7']],tData('Run two removals.','Replay from another valid layout.',2,'Check the third removal.'),
   (a,b)=>{const m=heapMovie(queueCases[b],a+1);
     return [m,[['Starting layout',seqText(queueCases[b])],['Removed priorities',pathText(m.out)],['After each repair',m.states.slice(1).map(x=>'['+seqText(x)+']').join(' → ')],['All repaired heaps valid?',yesNo(m.states.every(x=>!violations(x).length))],['Next minimum',m.x[0]]]];},
   'Read the new root after each repair. Compare layouts that contain the same priorities.',
   'All priorities are distinct. Each step extracts one minimum, places the final leaf at the root and repeatedly exchanges it with a smaller minimum child. The traces show layouts after repair. The removal sequence must be nondecreasing when nothing new arrives.',
   N('For [1, 4, 2, 7, 5, 3], what is the next minimum after removing one?',2,'priority','The remaining smaller child takes the root during repair.','Identify the minimum remaining priority.'),
   (i,r)=>{const n=9*i+5,x=plain(queueCases[i%2],n),s=heapMovie(x,r?3:2),j=i%2+1;
     return story(`A binary min-heap is [${seqText(x)}] in level order. Complete ${r?3:2} removals. Replace each removed root with the last item and sift down via the smaller child. Check the final array at zero-based index ${j}.`,
       N('Last priority removed?',s.out.at(-1),'priority','Every removal serves the current minimum.','Track the priorities already removed.'),
       N('Next priority to be served?',s.x[0],'priority','After repair the root contains the new minimum.','Check all remaining priorities.'),
       N('Value at the specified final index?',s.x[j],'priority','The array contains the repaired heap, not necessarily the sorted remainder.','Simulate exchanges on every removal.'),sinkRule(i),invariantRule(i));},
   ({x,out,b},u,k,intro)=>heapView(x,0,u,'Layout '+(b?'B':'A')+'   ·   '+units(out.length,'removal'))+chosen('Served   '+seqText(out),intro),true);


 // 6 · Directed graph storage with one explicitly priced toy encoding.
 const destinations=i=>Q(i,'When an adjacency list stores outgoing neighbors, which entries appear at A?',
   'Direct destinations from A','Every site reachable by a longer route','Only routes ending at A',
   'The list represents arrows leaving A. A multistep connection is distinct from a direct edge.','Look at the arrowheads.');
 const ports=[[115,136],[339,136],[339,338],[115,338]];
 const roads=[[0,1],[0,3],[1,2],[3,2],[2,0]];
 const port=id=>'ABCD'[id];
 const outgoing=(edges,a)=>edges.filter(([v])=>v===a).map(([,w])=>w);
 function atlas(edges,source,target,u){
   return edges.map(([v,w])=>(v===2&&w===0?line(ports[v],ports[w],navy,18):'')+pointer(ports[v],ports[w],v===1&&w===3?u*u:u,v===source&&(target==null||target===w)?amber:edge,39)).join('')+
     series(4,j=>badge(ports[j],port(j),j===source?amber:j===target?mint:aqua,35));
 }
 plan(61,'The departure list','Read a directed adjacency list and distinguish direct reach from a longer path.',destinations,
   Q(1,'A goes to B and B goes to C, with no other routes. Is C in A’s outgoing adjacency list?',
     'No','Yes','Only if the names are letters','A direct edge from A to C is absent.','Count the required travel legs.'),
   [['Source','A','B','C','D'],['Link from B','B to C','B to D']],[[1,0,'Inspect B.'],[1,1,'Redirect the route from B.'],[3,1,'Follow the list at D.']],
   (a,b)=>{const edges=roads.map(([x,y])=>[x,x===1&&b?3:y]),out=outgoing(edges,a);
     return [{edges,out},[['Routes',edges.map(e=>e.map(port).join('→')).join(', ')],['Source',port(a)],['Direct destinations',seqText(out.map(port))],['Out-degree',out.length]]];},
   'Select a departure station. Compare the highlighted outgoing arrows with the list, then redirect one route.',
   'Each arrow is one directed edge. An outgoing list stores one destination per edge. Out-degree counts the entries belonging to one source. Reverse travel requires a separate arrow. Crossing paths do not create new stations.',
   N('A → B, A → C, D → A. What is the out-degree of A?',2,'edges','Two arrows start at A. The incoming one belongs to D.','Count departures only.'),
   (i,r)=>{const n=6+2*i,j=2+i%2;
     return story(`A station has ${n} distinct outgoing routes and ${j} incoming routes in a simple directed network. ${r?'Remove 1 outgoing route and add 2 new incoming routes.':'Keep all routes.'} Each arrow has exactly one entry in its source list.`,
       N('Length of the station’s outgoing list?',n-Number(r),'entries','Only changes to departing routes change this list.','Separate the arrival direction.'),
       N('Arrows now arriving at this station?',j+(r?2:0),'edges','Count incoming arrows independently.','Use only the arrival changes.'),destinations(i));},
   ({a,edges,out},u,k,intro)=>cap('Source   '+port(a))+atlas(edges,a,null,u)+tag(602,123,'Destinations',ivory)+
     (intro?led([602,234],u):out.map((v,j)=>badge([602+110*(j-(out.length-1)/2),230],port(v),mint,40)).join(''))+
     tag(599,351,'From '+port(a),ivory));
 const matrixRule=i=>Q(i,'A directed adjacency matrix uses source rows. What does entry [A,B] represent?',
   'Whether A has a direct edge to B','Whether B has a direct edge to A','The length of a shortest path',
   'Here a one records the ordered pair from the row to the column. An arrow in the opposite direction uses another cell.','Read the row first.');
 const roadPairs=[[0,1],[2,0],[3,2]];
 const grid=(edges,x,y,u,intro)=>series(4,j=>{
   const X=491+j*72,Y=147+j*69;
   return tag(X,93,port(j),j===y?amber:aqua)+tag(432,Y+10,port(j),j===x?amber:aqua)+
     series(4,k=>{
       const p=[491+k*72,Y],on=outgoing(edges,j).includes(k),active=j===x&&k===y;
       return panel(p[0]-30,p[1]-29,60,58,active?amber:edge,active?steel:navy,7)+codeLine(p[0],p[1]+10,active&&intro?'?':Number(on),active?amber:white);
     });
 });
 plan(62,'Read the return cell','Interpret a source-row adjacency matrix and compare the reverse lookup.',matrixRule,
   Q(1,'A one appears at row A, column B in a directed matrix. Must the reverse cell be one?',
     'No','Yes','Only on an even-sized grid','Directed edges need not be reciprocal.','The two cells represent different ordered pairs.'),
   [['Pair','A, B','C, A','D, C'],['Question','Forward','Reverse']],tData('Check C to A.','Read the reverse cell.',2,'Check C to D.'),
   (a,b)=>{const [x,y]=b?roadPairs[a].slice().reverse():roadPairs[a],present=outgoing(roads,x).includes(y);
     return [{x,y},[['Order','A, B, C, D'],['Departures','A → B,D. B → C. C → A. D → C.'],['Cell',port(x)+' row, '+port(y)+' column'],['Value',Number(present)],['Matrix cells',16]]];},
   'Choose a route and reverse the request. Compare the highlighted row and column against the direction of the arrow.',
   'A one means a direct route exists. A zero means there is no direct route for that ordered pair. All cells are allocated including diagonal zeros. This network has no self-loops.',
   N('Only A → B exists. With source rows, what is the entry [B,A]?',0,'cell value','The reverse edge is absent.','Read the direction beginning at B.'),
   (i,r)=>{const n=4+i,j=i%2;
     return story(`A directed network has ${n} sites, a square source-row matrix and no self-loops. A → B exists. B → A is ${j?'present':'absent'}. Inspect ${r?'[B,A]':'[A,B]'} and include the full diagonal in storage.`,
       N('Inspected cell value?',r?j:1,'cell value','Use the ordered pair exactly as requested.','Look up its source row.'),
       N('Total allocated cells?',n*n,'cells','The matrix has a row and column per site.','Include diagonal cells.'),
       N('Cells on the diagonal?',n,'cells','Each site has one position for its self-pair.','Count matching row and column labels.'),matrixRule(i));},
   ({x,y},u,k,intro)=>cap('From '+port(x)+' to '+port(y))+atlas(roads,x,y,u)+grid(roads,x,y,u,intro));
 const densityRule=i=>Q(i,'With one directed list entry per route and one header per site, how does stored size grow?',
   'With sites plus directed edges','Only with sites squared','Only with the longest route',
   'Every site has a header, including isolated ones. Each direct route adds one destination entry.','Count site and edge costs separately.');
 const memory=(n,e)=>({list:n+e,matrix:n*n});
 const graphSizes=(list,matrix,u,limit=null)=>{
   const max=Math.max(matrix,list,limit||0),X=x=>164+533*x/max;
   return [list,matrix].map((v,j)=>{
     const y=136+j*130,c=j?amber:aqua,w=(X(v)-164)*(.65+.35*u);
     return tag(91,y+41,j?'Matrix':'List',c)+panel(164,y,533,61,edge,navy,10)+
       panel(164,y,w,61,c,glass,10)+tag(743,y+43,v,c);
   }).join('')+(limit==null?'':line([X(limit),101],[X(limit),359],white,4,'8 8')+tag(400,393,'Limit   '+limit+' words',ivory));
 };
 plan(63,'Empty routes cost space','Contrast sparse and dense directed networks using explicit memory units.',densityRule,
   Q(2,'One new directed route connects existing sites. What happens to the number of allocated cells in an existing square matrix?',
     'No change','One more cell','A new row is required','The ordered pair already has a cell.','No sites were added.'),
   [['Sites',4,6,8],['Departures per site','One','All other sites']],tData('Increase sites under sparse routing.','Connect to every other site.',2,'Compare a larger dense network.'),
   (a,b)=>{const n=4+2*a,E=b?n*(n-1):n,m=memory(n,E);
     return [{n,E,...m},[['Sites',n],['Directed edges',E],['List words',m.list],['Matrix words',m.matrix],['Unused zero cells',m.matrix-E]]];},
   'Compare the same sites under sparse and fully connected directed routes. Read both storage bars in words.',
   'One list header per site and one destination word per edge are charged. Every matrix cell costs one word including diagonal zeros. There is no bit packing or allocator overhead. These figures compare one stated encoding only.',
   N('Five sites and seven directed edges. How many list words using one header per site and one word per edge?',12,'words','Five headers and seven destinations occupy twelve words.','Count even empty lists.'),
   (i,r)=>{const n=7+i,d=1+i%2,e=r?n*(n-1)-d:n*d;
     return story(`A directed loop-free network has ${n} sites and ${r?'all possible directed edges except '+d:units(d,'outgoing edge')+' per site'}. Store one word per site plus one per directed edge for lists, or one word per matrix cell including the diagonal.`,
       N('Directed edges?',e,'edges','Each ordered pair of different sites permits one directed edge. Count listed departures or subtract missing routes from the complete network.','A directed route has one source.'),
       N('List storage?',n+e,'words','Count the headers and destination words.','Every site gets a header.'),
       N('Allocated matrix cells containing zero?',n*n-e,'cells','Each existing edge replaces one zero with one.','Include all diagonal zeros.'),densityRule(i));},
   ({n,E,list,matrix},u,k,intro)=>cap(n+' sites   ·   '+E+' edges')+graphSizes(list,matrix,u)+tag(400,407,'Storage in words',ivory));
 const storageRule=i=>Q(i,'Why can direct matrix lookup still be a poor choice for a sparse network?',
   'All possible cells are allocated even when many are zero','A matrix cannot represent directed routes','An absent route requires searching every row',
   'The array uses a fixed slot per ordered pair. Faster edge tests can come at a storage cost.','Check the memory budget before comparing time.');
 const options=['List only','Matrix only','Both'];
 const within=(list,matrix,budget,reads,max)=>list<=budget&&reads<=max?matrix<=budget?2:0:1;
 const budgets=[16,36,40];
 plan(64,'The route planner','Measure both memory use and the cost of an absent-edge lookup under two explicit constraints.',storageRule,
   Q(2,'Which representation tests one specified ordered pair by reading a single preallocated cell?',
     'A full adjacency matrix','An unsorted list with several entries','A list of routes in arbitrary order',
     'With vertex indices known, the matrix row and column identify exactly one cell.','Consider direct addressing.'),
   [['Budget in words',...budgets],['Site departures','One','Three']],tData('Allow space for a full matrix.','Increase departures.',2,'Allow more memory.'),
   (a,b)=>{const d=b?3:1,n=6,e=n*d,m=memory(n,e),budget=budgets[a],okL=m.list<=budget&&d<=2,okM=m.matrix<=budget;
     return [{...m,budget,d},[['Sites and routes',n+' sites, '+e+' directed edges'],['Storage in words','List '+m.list+', matrix '+m.matrix],['Absent lookup','List '+units(d,'check')+', matrix 1 check'],['Required','At most '+budget+' words and 2 checks per lookup'],['Qualifying layouts',okL?okM?'Both':'List only':okM?'Matrix only':'Neither']]];},
   'Replay one absent direct-edge query with the same source in both layouts. The dashed marker is the memory limit. A plan must meet the storage and check limits.',
   'Every source has equal out-degree. The unsorted list stores one header per site plus one word per edge. The matrix stores one word per cell. Count destination comparisons in the source list or one direct cell read in the matrix. The source index is already known and header access is excluded in both cases.',
   choose(1,'Six sites, one departure each. Budget 16 words and at most two checks for an absent edge. Which fits?',options,0,
     'The list needs twelve words and one check. The square matrix needs thirty-six words.','Check both dimensions.'),
   (i,r)=>{const n=7+i,d=r?3:2,x=n*(d+1),matrix=n*n,j=i%3,budget=j===0?x+1:matrix,limit=j===1?d-1:d;
     return story(`A directed network has ${n} sites. Every source has ${d} outgoing edges. Use 1 header word per site plus 1 word per edge for unsorted lists. Use 1 word per cell in a full square matrix. Allow ${budget} words and at most ${limit} destination checks per absent-edge query. Assume the source index is known. Matrix lookup checks 1 cell. ${r?'Budget for 4 independent absent-edge queries at that source.':'Analyze one absent-edge query.'}`,
       N('List storage?',x,'words','Every directed edge contributes one destination entry in addition to source headers.','Count all source lists.'),
       N('Matrix storage?',matrix,'words','The matrix allocates a full square.','Use the number of sites.'),
       N('Total destination comparisons in lists for the requested queries?',d*(r?4:1),'checks','An absent-edge query exhausts the unsorted departure list. Independent queries start over.','Use the per-source degree, not the graph total.'),
       choose(i,'Which layout meets both limits?',options,within(x,matrix,budget,d,limit),'Check memory and the per-query limit separately. The total for multiple queries is not the per-query cost.','A candidate must pass both constraints.'),storageRule(i),densityRule(i));},
   ({d,budget,list,matrix},u,k,intro)=>cap('Absent lookup   ·   '+units(d,'departure'))+graphSizes(list,matrix,u,budget));

})(typeof window==='undefined'?globalThis:window);
