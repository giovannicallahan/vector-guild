/* Reinforcement Learning • Finite educational decision worlds. Each mission is a deterministic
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
   const id='terraRL'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="630" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#544165"/><stop offset=".62" stop-color="#122945"/><stop offset="1" stop-color="#080b18"/></radialGradient>
     <linearGradient id="${id}m" x2="0" y2="1"><stop stop-color="#bdced7"/><stop offset=".18" stop-color="#688796"/><stop offset=".55" stop-color="#29415b"/><stop offset="1" stop-color="#0b1729"/></linearGradient></defs>
     ${rect(0,0,800,450,'url(#'+id+'n)',0)}
     ${many(46,i=>dot((i*137+17)%800,65+(i*i*31+17*i)%300,i%5===0?1.8:.9,'#8addff99'))}
     ${many(9,i=>line(400+(i-4)*54,300,400+(i-4)*136,405,'#ba90f22c',2))}
     ${line(0,359,800,359,'#60789939',2)}
     ${body.replaceAll('@metal','url(#'+id+'m)')}
     ${rect(0,0,800,63,'#031125db',0)}${txt(400,43,title,White,36)}
     ${rect(0,385,800,65,'#041022ea',0)}${txt(400,429,bottom,Gold,34)}
   </svg>`;
 }


 const opts=(seed,ask,list,why,clue)=>pick(seed,ask,...list.split('|'),why,clue);
 function lesson(tag,m){
   const id='U07-P06-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Reinforcement Learning',experiment,draw,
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

 const show=(x,places=6)=>String(+x.toPrecision(places));
 const curve=(pts,c=Cyan,w=4)=>'<polyline points="'+pts.map(([x,y])=>show(x)+','+show(y)).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 const decimal=(x,d=4)=>Number(x.toFixed(d));
 const ask=(q,v,unit,why,hint)=>number(q,decimal(v),unit,why,hint,.000051);
 const field=(x,y,count,cols,dx,dy,s,sel=()=>false)=>many(count,j=>{
   const u=x+j%cols*dx,v=y+Math.floor(j/cols)*dy,c=sel(j)?Gold:Cyan;
   return rect(u+3,v+3,dx-8,dy-8,sel(j)?'#603b2d':'#163456',7,c,2);
 });

 const mean=xs=>sum(xs)/xs.length;
 const signed=v=>v>0?'+'+v:String(v);
 const film=[[0,0],[1,0],[0,1],[1,1]];
 const trials=[[0,0,'Observe'],[1,0,'Vary first setting'],[1,1,'Keep it and vary second']];
 const names=['A','B','C'];
 const hand=(x,y,c=Cyan)=>dot(x,y,18,Deep,c,4)+poly([[x,y-10],[x+10,y+9],[x-10,y+9]],c);
 function rover(x,y){
   return dot(x,y+19,25,'#00000055')+many(2,i=>rect(x-26+39*i,y-19,13,42,'#101628',5,Gray,3))+
   rect(x-20,y-17,40,36,'@metal',8,Gold,3)+rect(x-14,y-10,28,18,'#112542',6)+
   line(x-12,y-13,x-21,y-28,Gold,4)+dot(x-21,y-28,5,White)+dot(x+5,y-1,6,Cyan)+dot(x-8,y-1,3,Gold);
 }
 // x increases to the east. Row zero is the upper lane.
 function board(s,route,{at=route[route.length-1],bonus=false,target=[3,1],mark,wall=false}={}){
   const P=p=>[112+p[0]*192,149+p[1]*144];
   const pts=route.map(P);
   const cells=many(8,i=>{
     const p=[i%4,Math.floor(i/4)],[x,y]=P(p);
     const flag=i===target[0]+4*target[1],c=flag?Mint:i===mark?Gold:'#607799';
     return rect(x-86,y-59,172,122,'#070d20',13)+rect(x-86,y-62,172,122,flag?'#194840':'#24324b',13,c,3)+
       many(4,j=>dot(x-56+(i*17+31*j)%113,y+17+(5*i+9*j)%19,3+j,'#0a1c31'))+
       (flag?line(x+57,y+31,x+57,y-33,Mint,5)+poly([[x+57,y-33],[x+23,y-22],[x+57,y-10]],Gold):'')+
       (i===1&&bonus?diamond(x+51,y-25,18,Gold)+dot(x+51,y-25,5,White):'');
   });
   let trail=route.length>1?curve(pts,Cyan,8)+pts.map(([x,y])=>dot(x,y,7,White)).join(''):'';
   const k=(pts.length-1)*s.glide,lo=Math.floor(k),hi=Math.ceil(k);
   const moving=route.length>1&&s.intro?[pts[lo][0]+(k-lo)*(pts[hi][0]-pts[lo][0]),pts[lo][1]+(k-lo)*(pts[hi][1]-pts[lo][1])]:P(at);
   return cells+trail+(wall?line(208,226,208,348,Gold,8)+many(5,j=>line(198,240+j*21,217,229+j*21,Rose,6)):'')+
     rover(...moving)+scan(93,373,614,s,Violet);
 }
 const straight=[[0,1],[1,1],[2,1],[3,1]],detour=[[0,1],[0,0],[1,0],[2,0],[2,1],[3,1]];
 function fork(s,left,right,chosen,name='Start'){
   return card(148,221,172,84,Violet)+tag(148,232,name,White)+
     [left,right].map((label,k)=>{const y=146+150*k,c=k===chosen?Gold:Cyan;
       return (k===chosen?track(241,219,507,y,s,c):arrow(241,219,507,y,c,4))+chip(633,y,215,label,c);
     }).join('')+scan(99,360,602,s,Violet);
 }
 const compose=(a,b,x)=>a+(b-a)*x;
 const blend=(s,start,end,alpha)=>plan('Update   •   rate '+alpha,['Prior','Target','Updated'],[start,end,compose(start,end,alpha)],s,'Move a fraction of the gap');
 const levels=[.25,.5,1];
 const episode=(rewards,g)=>sum(rewards.map((v,i)=>v*g**i));

 const speech={
 11:'Our rover returns to a familiar crossing.|Its location looks exactly the same.|The remaining charge tells a different story.|Which details belong in the state?',
 12:'A command leaves the navigation panel.|The rover approaches a blocked passage.|Another direction reaches an open lane.|Where does each action actually lead?',
 13:'A marker shines beside the route.|Collecting it earns an immediate reward.|The flag represents our larger objective.|When do these two goals disagree?',
 14:'A journey begins at the landing site.|Each move consumes a little time.|The flag and the deadline both matter.|Which event ends this particular journey?',
 21:'Two rewards arrive at different times.|A discount changes their current value.|Slide the later reward farther away.|How much influence does it keep?',
 22:'A loose surface can divert the rover.|One command has several possible outcomes.|The forecast assigns each a probability.|How should we value that command?',
 23:'The rover checks a navigation rule.|Each state suggests a possible move.|A different rule sometimes tries another route.|Which action does each policy favor?',
 24:'The short path reaches the flag sooner.|The long path passes a bright marker.|Adjust its reward and watch the route.|When is the detour worth taking?',
 31:'A waypoint opens two possible endings.|The navigation rule sets their chances.|Imagine repeating this same journey many times.|What is the waypoint worth under that rule?',
 32:'The next station has an estimated value.|An immediate reward arrives along the way.|Update the estimate at the earlier station.|Which information travels back one step?',
 33:'Start by following a fixed route.|Measure its value at each junction.|Then compare an alternative at each junction.|Would the revised policy choose differently?',
 34:'A small map has known outcomes.|Our proposed policy covers every junction.|Check even the path it rarely visits.|Does any single switch improve the policy?',
 41:'Several complete journeys enter the log.|Each carries a different total reward.|Visit the start once per journey.|How should we estimate its value?',
 42:'Our journey has not finished yet.|A new reward is already visible.|The next state has an earlier estimate.|How much can this transition teach us?',
 43:'Two maps start with identical predictions.|They receive the same new evidence.|Their learning rates set different update sizes.|Which estimate reacts more strongly?',
 44:'A full journey reveals its final return.|The first transition had suggested something else.|Compare the two updates from identical starts.|Why might their new estimates differ?',
 51:'One trail looks best so far.|Another trail has received fewer visits.|Sometimes the rover samples a random action.|How often will it try the alternative?',
 52:'The next junction offers several actions.|Our recorded trip took one of them.|A control update can consider another.|Which estimate enters the learning target?',
 53:'A policy sets two action probabilities.|Sample one action and observe its return.|Compare that outcome against a baseline.|Which way should the preference move?',
 54:'Two exploration rules face matched trials.|The same draws guide their choices.|A promising alternative can remain unseen.|Which rule finds it within budget?',
 61:'Different starts produce different journeys.|A single mean compresses the log.|One run struggled near the finish.|How often did the policy fall short?',
 62:'A bright marker awards points on arrival.|The rover can visit it again.|Our real objective is reaching the flag.|Where might a high score mislead us?',
 63:'The old terrain offered reliable traction.|A new surface changes the odds.|Keep the navigation rule fixed for comparison.|Does the earlier advantage survive?',
 64:'Two policies face the same challenges.|Compare mean scores and individual failures.|One difficult start can change the decision.|What did the average leave out?'
 };

 lessons(11,{
   title:'Beyond the map pin',goal:'Distinguish a visible position from a state that predicts future outcomes in a finite journey.',
   prediction:opts(0,'Two rovers occupy the same cell. Must they have the same chance to finish?','No, their remaining charge may differ.|Yes, position contains everything.|Yes, unless their previous rewards differ.','A charge limit affects reachable endpoints from the same location.','Check what constrains future moves.'),
   reason:opts(2,'What should a sufficient state summarize?','Information needed to predict next outcomes given an action.|Every past screen in order.|Only the last reward.','Given a suitable state and action, additional history should not change the next-state and reward distribution.','Ask which details could change the outcome.'),
   controls:[['Current column',['1','2','3']],['Moves of charge',['1','2','3']]],trials:[[0,0,'Far and low'],[0,2,'Same cell, more charge'],[2,0,'Closer']],film:[[0,2],[0,0],[1,1],[2,0]],
   observe(a,b){const distance=3-a;
     return state(a,b,[['State (column, charge)','('+(a+1)+', '+(b+1)+')'],['Steps needed',distance],['Reachable',b+1>=distance?'Yes':'No']],'On this straight lane, column and remaining charge determine how far east the rover can go. One move costs one charge. Reaching the flag on the final move succeeds.','Keep the column fixed and change the remaining charge.',{distance});},
   paint:({a,b,distance},s)=>['Column '+(a+1)+'    •    charge '+(b+1),'Flag '+times(distance,'step','steps')+' away',board(s,straight.slice(a,Math.min(4,a+b+2)))],
   guide:number('The flag is at column 9. From column 4, how many east moves are needed?',5,'moves','Each move advances one column.','Subtract the current position from the target.')
 },(i,rev)=>{const d=origin(i,rev,4),start=2+i%3,charge=d+(i%2?-1:1);
   return specimen('A one-way lane starts this rover at column '+start+' with '+charge+' moves of charge. The target is column '+(start+d)+'. Each east move costs one charge. Stop on arrival or when charge ends.',
     number(rev?'How many moves actually occur?':'How many moves would reaching the flag require?',rev?Math.min(d,charge):d,'moves','Subtract the coordinates to get the distance. The actual trip is limited by charge and arrival.','Which event comes first?'),
     claim(i,'Is the flag reachable from this state?','Yes.|No.|Position alone always guarantees it.',i%2,'Compare the remaining moves with the required distance.','Include the charge in this state.'));
 });
 lessons(12,{
   title:'A command and its outcome',goal:'Separate action choice from the transition it produces under a known terrain rule.',
   prediction:opts(1,'A rover commands east but stays in place. Could the command still be a valid action?','Yes, a wall may cause a self-transition.|No, every action changes position.|No, walls force an episode to end.','A legal command can leave position unchanged. Other state components such as time may change.','Distinguish selecting a move from where it ends.'),
   reason:opts(0,'What describes the possible next states under each action?','A transition rule.|A list of final scores.|A stopping clock alone.','The environment maps a state and action to possible outcomes.','Check the map and its movement rule.'),
   controls:[['Command',['East','North','Wait']],['Passage',['Open','Wall to east']]],trials,film,
   observe(a,b){const move=a===0&&!b?[1,1]:a===1?[0,0]:[0,1];
     return state(a,b,[['Start','Lower lane, column 1'],['Next position',(move[1]?'Lower':'Upper')+' lane, column '+(move[0]+1)],['Moves spent',1]],'All commands consume one move. Waiting or meeting the wall leaves position unchanged. A clear direction advances one cell.','Compare different commands that lead to the same position.',{move});},
   paint:({a,b,move},s)=>[['East','North','Wait'][a]+'   •   '+(b?'East blocked':'Open lane'),'One command    •    one move spent',board(s,[[0,1],move],{wall:!!b})],
   guide:number('At column 2 on a clear lane, command East, Wait, East. What is the final column?',4,'column','Exactly two commands advance the rover.','Wait still uses a turn.')
 },(i,rev)=>{const n=origin(i,rev,3),wait=i%3+1;
   return specimen('A lane starts at column 1. A permanent wall blocks entry to column '+(n+2)+'. The rover tries East '+(n+2)+' times, then waits '+times(wait,'turn','turns')+'. A blocked attempt consumes its turn.',
     number(rev?'How many turns are spent in total?':'At what column does it finish?',rev?n+2+wait:n+1,rev?'turns':'column','A wall prevents entry, while attempts and waits still consume turns.','The last reachable column precedes the wall.'),
     claim(i,'What can be inferred from an unchanged position?','Either waiting or a blocked attempt could explain it.|The rover must have waited.|The wall must have been removed.',0,'Two distinct commands can lead to the same position.','Consider both ways to stay put.'));
 });
 lessons(13,{
   title:'The first marker',goal:'Separate a transition reward from the task outcome and the accumulated score.',
   prediction:opts(1,'A rover earns a point for reaching a marker. Does it necessarily reach the flag?','No, a local reward need not mean completion.|Yes, every reward terminates a trip.|Yes, if the reward is positive.','Rewards describe individual transitions. An objective may require several more steps.','Locate the marker and flag separately.'),
   reason:opts(1,'What must the environment specify to identify mission success?','A success condition.|Only the highest single reward.|Only a list of possible actions.','Reaching the designated flag is a separate event from collecting points.','Check the endpoint.'),
   controls:[['Itinerary',['Flag only','Marker then stop','Marker and flag']],['Marker points',['2','6','10']]],trials,film,
   observe(a,b){const v=2+4*b,k=a===1?0:6,total=(a?v:0)+k;
     return state(a,b,[['Marker reward',a?v:0],['Flag reward',k],['Total points',total],['Mission complete',k?'Yes':'No']],'Each marker and flag pays once on entry. There is no discount or move penalty. Only visiting the flag completes the task.','Find a higher score that fails to complete the mission.',{v,k,total});},
   paint:({a,v,k,total},s)=>[['Flag only','Marker only','Both'][a]+'    •    marker +'+v,'Total '+total+'    •    '+(k?'Flag reached':'Flag missed'),board(s,[straight,detour.slice(0,3),detour][a],{bonus:true})],
   guide:number('A marker pays 3 once and the flag pays 7. What is the undiscounted total for visiting both?',10,'points','The two separate transition rewards add.','Count each event once.')
 },(i,rev)=>{const n=origin(i,rev,5),pay=n+(i%2?-1:1);
   return specimen('Path A collects a marker worth '+pay+' points but misses the flag. Path B goes directly to the flag worth '+n+' points. Each transition also costs 1 point. Both paths take 3 moves.',
     number(rev?'What net score does the completed path earn?':'What net score does the marker path earn?',(rev?n:pay)-3,'points','Each path pays three move costs and receives only its own prize.','Only B reaches the flag.'),
     claim(i,'Does maximizing net score between these options select a completed trip?','No, A pays more.|Yes, B pays more.|Both paths complete.',i%2,'Compare the rewards after equal costs and check which path actually finishes.','The two paths have the same total move cost.'));
 });
 lessons(14,{
   title:'The last move counts',goal:'Define the start, terminal events and reward timing of a finite-horizon episode.',
   prediction:opts(0,'What must a finite journey specify besides moves and rewards?','A start and an ending rule.|A guarantee of success.|A fixed number of positive rewards.','An episode starts from a defined state or distribution and ends under the task rules.','Can you tell where to stop the trace?'),
   reason:opts(1,'Why include remaining time in a task with a true deadline?','It can change which outcomes are reachable.|A clock guarantees a high score.|Time makes all rewards equal.','The horizon is part of this task. An external recording cutoff is a different situation.','Compare the same cell with different remaining time.'),
   controls:[['Route',['Direct','Via marker']],['Move deadline',['2','3','4','5']]],trials:[[0,0,'Deadline'],[0,1,'Arrival at deadline'],[1,3,'Long route fits']],film:[[0,0],[0,1],[1,2],[1,3]],
   observe(a,b){const path=a?detour:straight,limit=b+2,n=Math.min(path.length-1,limit),ok=n===path.length-1;
     return state(a,b,[['Move budget',limit],['Moves made',n],['Ending',ok?'Flag':'Deadline'],['Total reward',(ok?8:0)-n]],'Start in the lower left. Pay one per move including arrival. The flag adds eight. Stop on arrival or at the task deadline, with arrival winning a tie. The marker pays nothing here.','Compare stopping exactly at the flag with running out of moves one step earlier.',{path,n,ok});},
   paint:({a,b,n,path,ok},s)=>[(a?'Long':'Short')+' route    •    limit '+(b+2),times(n,'move','moves')+'    •    '+(ok?'Arrival':'Time expired'),board(s,path.slice(0,n+1),{bonus:true})],
   guide:number('A goal is 3 moves away with a deadline of 3. Each move costs one and arrival adds eight, including at the deadline. What is the total reward?',5,'points','The arrival bonus applies on the final permitted move.','Deduct all three move costs.')
 },(i,rev)=>{const n=origin(i,rev,4),limit=n+i%3-1,k=Math.min(n,limit),ok=n<=limit;
   return specimen('Begin with '+(3*n)+' points. The flag lies '+n+' moves away and the task ends after '+limit+' moves or upon arrival. Deduct one per move. Arrival adds 5 even on the final allowed move.',
     number(rev?'What is the final score?':'How many moves are made?',rev?3*n-k+5*Number(ok):k,rev?'points':'moves','Stop at the earlier event and apply the arrival bonus if the flag was reached.','Check equality at the deadline.'),
     claim(i,'Which event determines the outcome?','Arrival with bonus.|Deadline without arrival.|Another move after the deadline.',ok?0:1,'A tie counts as arrival under this rule.','Compare required and allowed moves.'));
 });

 lessons(21,{
   title:'A reward further away',goal:'Apply the discount exponent starting with zero for the next reward.',
   prediction:opts(1,'What happens to an immediate reward when the discount changes?','Its weight stays one.|It always doubles.|It is multiplied by the discount once.','The first reward after an action is undiscounted in the return from that state.','Count how many waits precede it.'),
   reason:opts(0,'Why does a later positive reward count less when the discount is between zero and one?','Each delay adds a factor smaller than one.|The environment removes its points.|Delays always end the trip.','Discounting changes how future rewards enter the return at the current state.','Look at powers of the discount.'),
   controls:[['Waits before prize',['0','1','2','3']],['Discount γ',['0.25','0.5','1']]],trials,film,
   observe(a,b){const g=levels[b],r=range(a).map(()=>0).concat(16),v=episode(r,g);
     return state(a,b,[['Reward stream',chain(r)],['Discount factor',g],['Current return',v]],'The prize stays at 16. Multiply it by γ once for every preceding zero reward. An immediate prize uses exponent zero.','Delay the same prize, then remove discounting.',{g,r,v});},
   paint:({a,g,r,v},s)=>[times(a,'wait','waits')+'   •   γ = '+g,'Present value '+v,row(r,s,[a],226,false)],
   guide:number('At γ = 0.5 the rewards in order are 0, 0, 12. What is the return?',3,'points','Two delays halve twelve twice.','Start the exponent at zero.')
 },(i,rev)=>{const n=origin(i,rev,3),g=i%2?.25:.5;
   return specimen('Rewards in order are '+n+', 0 and '+(16*n)+'. The discount is '+g+'. The first reward is immediate.',
     number(rev?'What if one extra zero is inserted immediately before the last reward? Find the new return.':'What is the current return?',n+16*n*g**(rev?3:2),'points','Keep the first reward whole. Each delay multiplies the last contribution by another discount factor.','Count the transitions before the prize.'),
     claim(i,'What would a discount of one do to the return here?','Increase it.|Decrease it.|Make it zero.',0,'The delayed prize is positive. Removing discounting restores its full contribution.','Only the later positive prize changes.'));
 });
 lessons(22,{
   title:'Loose ground',goal:'Weight mutually exclusive outcomes by their transition probabilities.',
   prediction:opts(0,'A command can lead to two destinations. How should we compute its immediate expected reward?','Weight each reward by its chance and add.|Choose the maximum reward.|Choose only the likeliest outcome.','Expectation combines all mutually exclusive outcomes using their probabilities.','Check whether the two chances are equal.'),
   reason:opts(2,'Must one run earn the expected reward?','No, an average can fall between outcomes.|Yes, expectation is a guaranteed reward.|Yes, if the probabilities sum to one.','A single event realizes just one outcome.','Can a single observation equal a midpoint?'),
   controls:[['Chance of clear crossing',['25%','50%','75%']],['Diversion reward',['0','2','4']]],trials,film,
   observe(a,b){const p=(a+1)/4,v=8*p+2*b*(1-p);
     return state(a,b,[['Clear path',100*p+'% earns 8'],['Diversion',100*(1-p)+'% earns '+2*b],['Expected points',v]],'Each route ends after the crossing. Multiply each outcome by its probability and sum. The two chances total one.','Hold the chance fixed and vary the diversion payout.',{p,v});},
   paint:({b,p,v},s)=>['Outcomes after one command','Expected reward '+v,fork(s,p*100+'%  +8',(1-p)*100+'%  +'+2*b,p>=.5?0:1,'Cross')],
   guide:number('A crossing pays 12 with probability 0.25 and 4 otherwise. What is its expected reward?',6,'points','One quarter of twelve plus three quarters of four gives six.','The fallback has probability 0.75.')
 },(i,rev)=>{const n=origin(i,rev,4),p=[.25,.5,.75][i%3];
   return specimen('One crossing earns '+(5*n)+' points with probability '+p+' and '+n+' otherwise. A side path pays '+(3*n)+' for sure.',
     number(rev?'What is the expected crossing reward if the two outcome probabilities swap?':'What is the expected crossing reward?',n+4*n*(rev?1-p:p),'points','Multiply each payoff by its applicable probability, including any requested swap.','The other probability is one minus the first.'),
     claim(i,'Before any swap, which choice has greater expected reward?','Side path.|Equal.|Crossing.',i%3,'Compare the weighted crossing payoff with the certain alternative.','Use the original probabilities for this comparison.'));
 });
 lessons(23,{
   title:'Rules at a fork',goal:'Read a stochastic policy as an action distribution conditioned on the current state.',
   prediction:opts(2,'What does a stochastic policy specify at each state?','A distribution over actions.|A fixed reward after any move.|The exact terrain outcome.','A policy chooses commands. The transition model describes what happens after them.','Separate choice from movement.'),
   reason:opts(1,'Can a deterministic policy still produce different journeys from the same start?','Yes, transitions may be random.|No, outcomes are fixed by the policy alone.|No, a fixed command removes uncertainty.','A predictable action can still face uncertain terrain.','Which part controls the movement outcome?'),
   controls:[['State',['Clear','Dusty','Dark']],['Policy',['Adaptive','Always east','Even mix']]],trials,film,
   observe(a,b){const east=b===1?1:b===2?.5:[.75,.5,.25][a];
     return state(a,b,[['East probability',east],['North probability',1-east],['Expected east choices in 20 visits',east*20]],'On each visit, this policy selects east or north according to the state. The counts describe expected choices across repeated visits. Terrain may still alter outcomes.','Change state at fixed policy, then hold state fixed and change the policy.',{east});},
   paint:({a,b,east},s)=>[['Adaptive','Always east','Even mix'][b]+'    •    '+['Clear','Dusty','Dark'][a],'Expected east in 20 visits   •   '+east*20,fork(s,'East '+100*east+'%','North '+100*(1-east)+'%',east>=.5?0:1,'Policy')],
   guide:number('East has probability 0.75 on clear visits. In 40 clear visits, how many east selections are expected?',30,'choices','Multiply the number of visits by the chance on each one.','Use the current state only.')
 },(i,rev)=>{const n=origin(i,rev,3),p=i%2?.25:.75;
   return specimen('There are '+(4*n)+' clear visits and '+(2*n)+' dusty visits. On clear visits the policy selects east with probability '+p+'. On dusty visits it selects east with probability 0.5.',
     number(rev?'How many east choices are expected across both states?':'How many east choices are expected in the clear visits alone?',n*(4*p+Number(rev)),'choices','Weight each state’s east probability by the number of visits to that state.','Check whether to include the dusty visits.'),
     claim(i,'Which state favors east more often per visit?','Clear.|Dusty.|Neither, they tie.',i%2,'Compare per-visit probabilities, independently of traffic volume.','Read conditional chances.'));
 });
 lessons(24,{
   title:'Detour past the beacon',goal:'Recompute the best route after changing a waystation reward or the delay discount.',
   prediction:opts(1,'Why might a longer path with a bonus lose to a shorter one?','The goal pays later and is discounted more.|Longer trips always have zero reward.|A marker can never count toward return.','Extra time reduces the present value of a delayed positive goal when γ is below one.','Find the transition that pays the goal.'),
   reason:opts(2,'What should stay fixed to isolate the effect of changing the bonus?','Map, discount and other rewards.|Only the name of the destination.|The best route, even after a change.', 'Change one element of the decision problem and compare again.','Which parts also affect the two returns?'),
   controls:[['Marker points',['0','2','4','6']],['Discount γ',['0.5','0.75','1']]],trials:[[0,0,'No bonus'],[2,0,'Larger bonus'],[2,2,'No discount']],film:[[0,1],[1,1],[2,1],[3,1]],
   observe(a,b){const g=[.5,.75,1][b],short=episode([0,0,8],g),long=episode([0,2*a,0,0,8],g),pickLong=long>short;
     return state(a,b,[['Direct return',short],['Detour return',long],['Preferred route',pickLong?'Detour':'Direct']],'Direct pays eight on move three. Detour pays the marker on move two and eight on move five. Compare discounted sums from the start and choose direct on a tie.','At fixed discount, find a marker value that changes the chosen path.',{g,short,long,pickLong});},
   paint:({a,g,pickLong},s)=>['Marker +'+2*a+'    •    γ = '+g,(pickLong?'Detour':'Direct')+'    •    flag pays 8',board(s,pickLong?detour:straight,{bonus:true})],
   guide:number('The detour pays 4 on move two and 8 on move five. With γ = 0.5, what is the return?',2.5,'points','Half of four plus one sixteenth of eight gives 2.5.','Moves two and five use exponents one and four.')
 },(i,rev)=>{const n=origin(i,rev,4),k=i%3,marker=3*n+2*(k-1);
   return specimen('At γ = 0.5, direct pays '+(8*n)+' on move three. Detour pays '+marker+' on move two and '+(8*n)+' on move five. Other rewards are zero.',
     number(rev?'What marker reward would make the two route returns exactly equal?':'What is the detour return?',rev?3*n:2*n+k-1,'points','Discount the second-move marker once and the fifth-move goal four times. The direct goal has two discounts. To tie, the discounted marker must offset the goal difference.','The first reward uses exponent zero.'),
     claim(i,'Using the original marker reward, which route has the greater discounted return?','Direct.|Equal returns.|Detour.',k,'Compare the detour sum against the earlier direct goal.','Check equality before choosing a winner.'));
 });

 lessons(31,{
   title:'Value at the waypoint',goal:'Compute expected return under a fixed policy and distinguish it from choosing the best action.',
   prediction:opts(1,'What does the value of a state under a policy represent?','Expected return when following that policy.|The highest possible single reward.|The number of legal commands.','A state value averages discounted future rewards over the policy and environment.','Which rule selects future actions?'),
   reason:opts(1,'Can one state have different values under two policies?','Yes, their choices can lead to different returns.|No, the map fixes every decision.|Only if rewards are negative.', 'A fixed map can support policies with different outcome distributions.','Imagine always choosing opposite exits.'),
   controls:[['Policy chance of east',['0%','50%','100%']],['East payoff',['2','6','10']]],trials,film,
   observe(a,b){const p=a/2,e=2+4*b,v=p*e+(1-p)*4;
     return state(a,b,[['East reward',e],['North reward',4],['Value under policy',v],['Best achievable',Math.max(4,e)]],'Both exits are terminal. A policy that samples east with probability p has value p × east reward + (1 − p) × 4. Choosing the better exit always gives the larger payoff.','Find a policy whose value is below the best possible value.',{p,e,v});},
   paint:({p,e,v},s)=>['East chance '+p*100+'%   •   policy value '+v,'Two terminal exits',fork(s,'East '+e,'North 4',p>=.5?0:1,'Hub')],
   guide:number('A policy chooses the 8-point exit with probability 0.75 and the 4-point exit otherwise. What is the value?',7,'points','Six expected points come from one exit and one from the other.','Include the lower exit too.')
 },(i,rev)=>{const n=origin(i,rev,3),k=i%2;
   return specimen('A branch ends with '+(k?2*n:6*n)+' points east or '+(k?6*n:2*n)+' points west. The policy picks east with probability 0.75 and west otherwise.',
     number(rev?'What is the gain in value from always taking the better exit instead?':'What is the value under this policy?',rev?n*(k?3:1):n*(k?3:5),'points','Use the policy probabilities for its expected payoff. Compare with the higher reward for the gain.','Distinguish a policy average from a maximum.'),
     claim(i,'Which fixed action maximizes expected return?','East.|West.|Either.',k,'Each action has a known terminal reward.','Compare the two payoffs.'));
 });
 lessons(32,{
   title:'A value travels back',goal:'Calculate a Bellman optimality backup using old successor values and terminal outcomes.',
   prediction:opts(0,'Which terms enter one deterministic action backup?','Immediate reward plus discounted successor value.|Only the highest earlier reward.|The current estimate twice.','The immediate reward arrives first. The next state accounts for the remaining discounted return.','Separate the current transition from the rest.'),
   reason:opts(2,'Why does a true terminal transition have no continuation term?','No future action or reward remains.|Its immediate reward is always zero.|Every terminal score must be discarded.','The last transition reward still counts. Further return is zero.','Check which reward has already arrived.'),
   controls:[['Old downstream value',['2','6','10']],['Discount γ',['0.25','0.5','1']]],trials,film,
   observe(a,b){const old=2+4*a,g=levels[b],via=1+g*old,v=Math.max(4,via);
     return state(a,b,[['Finish now',4],['Continue estimate',via],['New value',v]],'One synchronous backup compares a terminal reward of 4 with 1 now plus γ times the old successor estimate. The larger estimate becomes this state’s new value.','Find settings where both actions have equal backup values.',{old,g,via,v});},
   paint:({old,g,via,v},s)=>['Old value '+old+'    •    γ = '+g,'New value '+v,fork(s,'Finish 4','Via '+via,via>4?1:0)],
   guide:number('A terminal action pays 5. Another pays 2 plus γ = 0.5 times successor value 8. What is the new optimality backup?',6,'points','The estimates are five and six. Retain the larger.','Count the immediate two.')
 },(i,rev)=>{const n=origin(i,rev,5),k=i%3,s=n+2*(k-1);
   return specimen('Exit pays '+(n+2)+' and ends the trip. Continue pays 2 now and reaches a state valued at '+(2*s)+'. Use γ = 0.5 and old estimates for the backup.',
     number(rev?'What successor value would make Continue tie Exit?':'What is the new optimality backup?',rev?2*n:Math.max(n,s)+2,'points','The continuation estimate is two plus half the successor value. Compare with exit, or equate the estimates to find the threshold.','Do not discount the immediate reward.'),
     claim(i,'Which action has the larger original backup?','Exit.|Tie.|Continue.',k,'The state reached by Continue has an old estimate. Keep it fixed for the original comparison.','Compare the full backed-up values.'));
 });
 const policyNames=['Exit, low','Via, low','Exit, high','Via, high'];
 function policyStep(a,b){
   const high=6+4*b,viaNow=a%2===1,highNow=a>=2,vB=highNow?high:2,vA=viaNow?1+.5*vB:5;
   const via=1+.5*vB,better=Number(via>5);
   return {high,vA,vB,via,next:2+better,viaNow,highNow};
 }
 function junctions({a,high,vB,vA},s){
   const via=!!(a%2),alt=a>=2;
   return card(150,224,176,84,Violet)+tag(150,234,'A  '+vA,White)+
     card(450,224,176,84,Cyan)+tag(450,234,'B  '+vB,White)+
     chip(150,109,176,'Exit 5',via?Gray:Gold)+chip(660,123,165,'Low 2',alt?Gray:Gold)+chip(660,320,165,'High '+high,alt?Gold:Gray)+
     arrow(150,180,150,142,via?Gray:Gold)+arrow(242,225,358,225,via?Gold:Gray)+
     arrow(531,197,601,156,alt?Gray:Gold)+arrow(531,251,601,286,alt?Gold:Gray)+scan(104,358,405,s);
 }
 const policyBoard=[['Current actions at A, B',policyNames],['High exit at B',['6','10','14']]];
 const policyExplain='A can exit for 5 or earn 1 and go to B. At B choose low for 2 or high for the listed amount. Both B exits terminate. Use γ = 0.5.';
 lessons(33,{
   title:'One improvement sweep',goal:'Evaluate a fixed two-state policy and then improve both actions using those same evaluated values.',
   prediction:opts(1,'Which values does one simultaneous policy improvement sweep use?','The evaluated current policy at every state.|The final optimal policy in advance.|Only immediate rewards.','First evaluate the current policy. Use that same evaluation to compare actions before replacing any.','Which version of the policy generated the values?'),
   reason:opts(2,'Why might a second sweep change an upstream decision?','A better downstream policy changes the next evaluation.|The reward scale must change.|Any first sweep is already globally optimal.','After a downstream switch the reevaluated continuation can become attractive.','Follow the value of B across two sweeps.'),
   controls:policyBoard,trials:[[0,2,'Current policy'],[2,2,'After first sweep'],[3,2,'After second sweep']],film:[[0,0],[0,2],[2,2],[3,2]],
   observe(a,b){const p=policyStep(a,b);
     return state(a,b,[['Current B value',p.vB],['Current A value',p.vA],['A via B under current policy',p.via],['Improved A, B',policyNames[p.next]]],policyExplain+' Switch both choices using the current values. Choose exit at A on a tie.','Hold the high reward at 14. Apply one improvement, then reevaluate.',p);},
   paint:(p,s)=>['Current    •    '+policyNames[p.a],'Next    •    '+policyNames[p.next],junctions(p,s)],
   guide:number('A currently goes via B for 1 now. B currently exits for 4. At γ = 0.5, what is the current A value?',3,'points','The current B value contributes two after discounting.','Evaluate the current actions first.')
 },(i,rev)=>{const n=origin(i,rev,5);
   return specimen('At A, exit pays '+(n+2)+' or continue pays 1 and goes to B. At B, low pays '+(2*n)+' and high pays '+(2*n+4)+'. All exits terminate. Use γ = 0.5. Current policy exits at A and takes low at B. Improve both simultaneously from current values.',
     number(rev?'After that sweep, reevaluate. What is the new score of continuing from A?':'What score does continuing from A have before the first sweep?',n+(rev?3:1),'points','Use the current low reward for the first comparison. Only the next evaluation uses high.','The reward of one comes before the discounted B outcome.'),
     claim(i,'Which action at A follows the first simultaneous sweep?','Exit.|Continue.|Both actions tie.',0,'The first comparison still uses the low B choice.','Avoid mixing sweep versions.'));
 });
 lessons(34,{
   title:'Check the silent junction',goal:'Verify a proposed policy at every state by checking for any better one-step switch.',
   prediction:opts(2,'A policy looks best from its start. Which check supports optimality for every state?','Check every junction, including those skipped from the start.|Check only the starting route.|Compare only total trip length.','A skipped junction may still contain a worse decision.','Imagine starting from B instead.'),
   reason:opts(0,'Why can a tied action remain unchanged during verification?','No strictly better choice is available in a tie.|One tied action must be wrong.|Any tie means the model is unknown.','Several actions may attain the same optimal value.','Verification looks for a strict improvement.'),
   controls:policyBoard,trials:[[0,0,'Skipped junction'],[2,0,'Verified exit'],[2,2,'Better continuation']],film,
   observe(a,b){const p=policyStep(a,b),gainA=Math.max(p.via,5)-p.vA,gainB=p.high-p.vB;
     return state(a,b,[['Switch gain available at A',gainA],['Switch gain available at B',gainB],['Optimal at both?',gainA+gainB?'No':'Yes']],policyExplain+' At each state compare its current value with the best action if the current policy is followed afterward. A positive gap reveals a better switch.','Check both junctions even when the current route exits immediately.',{...p,gainA,gainB});},
   paint:(p,s)=>['Policy    •    '+policyNames[p.a],'Gains    •    A '+p.gainA+'     B '+p.gainB,junctions(p,s)],
   guide:number('The current value at B is 2. A different terminal action gives 9. How much improvement is available?',7,'points','Nine minus two is seven.','Measure the gain rather than the full replacement value.')
 },(i,rev)=>{const n=origin(i,rev,4),k=i%3,high=4*n,low=2*n,exit=k===1?n:2*n+2;
   return specimen('At A, exit pays '+exit+' or continue pays 1 before B. At B, low pays '+low+' and high pays '+high+'. Each exit terminates. Use γ = 0.5. The proposed policy exits at A and chooses '+(k===0?'low':'high')+' at B.',
     number(rev?'What is the optimal A value after checking both states?':'What is the score of continuing from A under the proposed B decision?',rev?Math.max(exit,1+high/2):1+(k===0?low:high)/2,'points','The proposed route uses its specified B action. For the optimal A value compare exit against continuing with the best B action.','Use the requested policy version.'),
     claim(i,'Where is a strict one-step improvement available under the proposed policy?','B alone.|A alone.|Neither.',k,'Check B independently and compare A actions using the proposed B value.','Exiting at A can hide a poor choice at B.'));
 });
 const logs=[[4,8,6,6],[2,10,3,5],[8,4,6,2]];
 lessons(41,{
   title:'The return log',goal:'Estimate a state value by averaging complete observed returns under one fixed policy.',
   prediction:opts(2,'What does a first-visit Monte Carlo estimate for a state average?','Complete returns following its first visit in each applicable episode.|Only immediate rewards.|Only successful journeys.','Use the reward stream after each included visit through the episode ending.','Should a failed journey be discarded?'),
   reason:opts(1,'Why include poor outcomes in a fixed-policy evaluation?','Ignoring them can inflate the estimate.|A failure always has zero return.|Only poor outcomes represent the policy.','Selective omission changes the set of journeys being evaluated.','Which journeys did the policy actually produce?'),
   controls:[['Trial log',names],['Completed episodes',['2','3','4']]],trials,film,
   observe(a,b){const values=logs[a].slice(0,b+2),v=mean(values);
     return state(a,b,[['First-visit returns',values.join(', ')],['Count',values.length],['Estimated value',show(v,5)]],'Each independent simulated episode visits the start once. The listed returns already include all rewards and applicable discounts. Average complete episodes, including failures. Estimates display five significant digits.','Compare a partial log with a longer log under the same policy.',{values,v});},
   paint:({a,values,v},s)=>['Log '+names[a]+'    •    '+values.length+' episodes','Mean return '+show(v,5),row(values,s,[values.length-1],226,false)],
   guide:number('First-visit returns from three complete episodes are 6, 0, 9. What is their mean?',5,'points','Include the zero in the count.','Divide by three observations.')
 },(i,rev)=>{const n=origin(i,rev,4);
   return specimen('Three complete episodes have first-visit returns '+(n-3)+', '+n+' and '+(n+3)+'. '+(rev?'A fourth complete episode returns '+(n+4)+'.':'No other episodes have ended.'),
     number('What is the sample mean value using all complete episodes?',n+Number(rev),'points','Add the complete returns and divide by the number of included episodes.','Read to the end of the log.'),
     claim(i,'Would keeping only the highest return give the same estimate?','No, it would raise it.|Yes, every return has equal value.|No, it would lower it.',0,'The largest observed return exceeds the average of these unequal outcomes.','Compare the maximum and the mean.'));
 });
 lessons(42,{
   title:'Before the journey ends',goal:'Construct a one-step temporal-difference target and separate it from the update error.',
   prediction:opts(1,'How can a one-step value learner update before a trip finishes?','Combine the reward with the next value estimate.|Wait for the complete realized return.|Use a guaranteed future reward.','A temporal-difference target can use an estimated continuation before future rewards arrive.','What is available immediately after the transition?'),
   reason:opts(2,'What is subtracted from the target to form the temporal-difference error?','The old value at the current state.|The discount alone.|The next reward again.','The error measures the gap between the new target and the previous prediction.','Which estimate is being adjusted?'),
   controls:[['Arrival',['Next value 4','Next value 8','Terminal']],['Reward',['1','3','5']]],trials:[[0,0,'Continue'],[1,0,'Higher estimate'],[2,0,'Terminal']],film:[[0,0],[1,0],[1,1],[2,1]],
   observe(a,b){const v=[4,8,0][a],reward=1+2*b,target=reward+.5*v;
     return state(a,b,[['Old value',4],['Target',target],['Prediction error',target-4],['Updated value',(4+target)/2]],'Use discount 0.5 and rate 0.5. The target is reward plus half the next value, with zero continuation at a true terminal state. Add half the prediction error to the old value.','Hold reward fixed while comparing nonterminal and terminal targets.',{reward,target,v});},
   paint:({a,v,reward,target},s)=>plan((a===2?'Terminal':'Next value '+v)+'    •    reward '+reward,['Old','Target','Error'],[4,target,signed(target-4)],s,'Updated value '+(4+target)/2),
   guide:number('A nonterminal transition pays 2. Its next estimate is 10 and γ = 0.5. What is the target?',7,'points','Add two and half of ten.','Only the future term is discounted.')
 },(i,rev)=>{const n=origin(i,rev,3),end=i%2,v=n*(end?1:3);
   return specimen('The old value is '+n+'. A transition earns '+n+' and '+(end?'ends the task. A stale table lists '+(4*n)+' at that terminal state.':'continues to a state valued at '+(4*n)+'.')+' Use γ = 0.5 and update rate 0.5.',
     number(rev?'What is the updated value?':'What is the one-step target?',rev?(n+v)/2:v,'points','A true terminal has zero continuation. In the other case discount the next estimate. The rate controls how far the estimate moves.','Determine whether any future rewards remain.'),
     claim(i,'Should a successor estimate enter this target?','Yes, this transition continues.|No, the task ended.|Always, even after termination.',end,'Terminal states have no remaining return.','Distinguish a terminal transition from a continuing one.'));
 });
 lessons(43,{
   title:'A fraction of the gap',goal:'Trace how a learning rate changes the amount of new evidence included in an estimate.',
   prediction:opts(0,'A learning rate of one does what in an update toward a fixed target?','Replaces the old estimate with that target.|Ignores the target.|Always makes the estimate one.','Add the entire gap to the old estimate.','Compare moving a quarter of a gap with moving all of it.'),
   reason:opts(1,'Why can aggressive updates look noisy?','Recent targets can dominate earlier evidence.|A large rate removes variation from targets.|The oldest estimate gets all the weight.','The new estimate weights the latest target by the learning rate.','Which term grows as the rate increases?'),
   controls:[['Initial estimate',['0','4','12']],['Rate',['0.25','0.5','1']]],trials,film,
   observe(a,b){const old=[0,4,12][a],rate=levels[b],v=compose(old,8,rate);
     return state(a,b,[['Target',8],['Original gap',8-old],['Updated estimate',v],['Remaining gap',8-v]],'New estimate = old + rate × (target − old). The target stays at eight. These rates all keep the result between the old estimate and the target.','Try approaching the same target from above and below.',{old,rate});},
   paint:({old,rate},s)=>blend(s,old,8,rate),
   guide:number('Start at 4, use target 12 and rate 0.25. What is the updated estimate?',6,'points','One quarter of the eight-point gap is two.','Add the change to the old estimate.')
 },(i,rev)=>{const n=origin(i,rev,4),old=i%2?5*n:n,target=6*n-old;
   return specimen('The old estimate is '+old+' and the same target '+target+' is used for each update at rate 0.5.',
     number(rev?'What value results after two updates?':'What value results after one update?',rev?(3*n+target)/2:3*n,'points','Each update averages the previous estimate and target. Recompute the gap after the first update.','The starting estimate changes on the second pass.'),
     claim(i,'Which way does the first estimate move?','Up.|Down.|It stays fixed.',i%2,'The rate is positive, so the update follows the sign of the target gap.','Compare the starting value with the target.'));
 });
 lessons(44,{
   title:'Two updates, one trip',goal:'Compare complete-return and one-step targets, then use the same update rate on both.',
   prediction:opts(1,'What can make a complete-return target differ from a one-step target?','Actual later rewards can differ from the earlier estimate.|They always have opposite signs.|Only a different initial state.','The one-step rule uses an estimate where the completed episode supplies an observed continuation.','Separate information known now from information observed later.'),
   reason:opts(0,'How can we compare the two targets fairly?','Use the same start, discount and update rate.|Change the policy and the discount.|Remove low returns from the log.','A shared comparison isolates the difference between the target rules.','Which controls could otherwise explain the difference?'),
   controls:[['Last reward',['2','6','10']],['Update rate',['0.25','0.5','1']]],trials,film,
   observe(a,b){const last=2+4*a,rate=levels[b],td=2+.5*6,mc=2+.5*last,t=compose(4,td,rate),m=compose(4,mc,rate);
     return state(a,b,[['Rewards','2, '+last],['One-step target',td],['Complete target',mc],['One-step update',t],['Complete update',m]],'Start value 4. First reward 2, next estimate 6, then the final reward. With γ = 0.5, discount that estimate or the realized final reward. Adjust the start once toward each target independently.','Find a final reward that makes the updates agree at every rate.',{last,rate,t,m});},
   paint:({last,rate,t,m},s)=>['Last reward '+last+'   •   rate '+rate,'Two estimates from start value 4',bars(s,t,m,['One step','Complete'])],
   guide:number('Rewards are 2 then 8, with γ = 0.5. The old estimate is 4. Move halfway toward the complete return. What is the new estimate?',5,'points','The realized return is six. Halfway from four is five.','Compute the return before applying the learning rate.')
 },(i,rev)=>{const n=origin(i,rev,3),k=i%3,final=4*n+4*(k-1);
   return specimen('A trip pays '+n+' then '+final+' and ends. Before the second reward the interim state was valued at '+(4*n)+'. The initial state had value '+n+'. Use γ = 0.5 and rate 0.5. Start each comparison from that same initial value.',
     number(rev?'What is the new initial value using the complete return?':'What is the new initial value using one-step prediction?',rev?2*n+k-1:2*n,'points','Add half the chosen continuation to the first reward, then average the target with the old initial value.','Use the interim estimate for one step and the observed reward for the full return.'),
     claim(i,'Which update gives the larger initial value?','One step.|They agree.|Complete return.',k,'Both share the first reward and rate. Compare the realized continuation with its estimate.','Compare the final reward with the interim estimate.'));
 });
 const eps=[0,.5,1];
 lessons(51,{
   title:'The exploration wheel',goal:'Calculate the action distribution when exploration can choose the greedy action too.',
   prediction:opts(0,'A rover explores uniformly among all actions. Can it choose its current favorite during exploration?','Yes, the favorite is included.|No, it must choose another action.|Only when exploration is off.','A uniform exploration draw covers all legal actions including the greedy one.','Check the support of the random draw.'),
   reason:opts(1,'Why explore at all?','Current estimates can underrate an alternative.|Exploring guarantees the best reward now.|Exploration proves a policy is optimal.','A new sample may change an estimate. A finite exploratory run can also miss an alternative.','Distinguish obtaining evidence from immediate reward.'),
   controls:[['Exploration ε',['0','0.5','1']],['Legal actions',['2','4','5']]],trials,film,
   observe(a,b){const n=[2,4,5][b],e=eps[a],fav=decimal(1-e+e/n),alt=decimal(e/n);
     return state(a,b,[['Favorite probability',fav],['Each other action',alt],['Expected favorite in 20 trials',20*fav]],'There is one greedy action. With probability ε select uniformly from every action. Otherwise choose the greedy one. The favorite gets both contributions.','Compare expected favorite choices with the same exploration rate and a larger action set.',{n,e,fav,alt});},
   paint:({n,e,fav,alt},s)=>['ε = '+e+'    •    '+n+' actions','Favorite '+fav+'    •    others '+alt+' each',many(n,k=>{const x=400+(k-(n-1)/2)*134,v=k?alt:fav,c=k?Cyan:Gold;
     return rect(x-36,111,72,174,Deep,12,Slate,2)+rect(x-35,284-v*171,70,v*171,c,10)+tag(x,332,String.fromCharCode(65+k),c);})+scan(119,358,562,s)],
   guide:number('Two actions are available. Explore uniformly over both with probability 0.5. Out of 40 decisions, how often is the nonfavorite expected?',10,'choices','Half explore and half of those choose the other action.','Exploration can repeat the favorite.')
 },(i,rev)=>{const n=origin(i,rev,3),k=i%2?4:2;
   return specimen('Over '+(8*n)+' decisions there are '+k+' actions with one fixed favorite. With probability 0.5 choose uniformly among them all. Otherwise choose the favorite.',
     number(rev?'How many total favorite choices are expected?':'How many choices of a particular nonfavorite are expected?',rev?4*n+4*n/k:4*n/k,'choices','Half the draws explore. Divide those uniformly, then include the exploitation draws for the favorite.','A particular alternative receives one share of exploration.'),
     claim(i,'Would a uniformly random policy favor the current favorite as often?','No, it chooses the favorite less often.|Yes, it has the same bias.|It chooses the favorite more often.',0,'Uniform selection shares all choices equally. The mixed policy reserves half for the favorite.','Compare the chance with one divided by the action count.'));
 });
 lessons(52,{
   title:'The unchosen action',goal:'Compute a tabular Q-learning target using the best estimated next action, including the terminal case.',
   prediction:opts(2,'Which future term enters a standard one-step Q-learning target at a nonterminal state?','The largest estimated action value there.|Only the action taken on the recorded trip.|The sum of all action values.','Q-learning uses a greedy backup even if the behavior policy chose otherwise.','Read the whole next row.'),
   reason:opts(1,'Which entry receives this tabular update?','The visited state and action pair.|All future actions at once.|Only the next greedy action.','The observed transition gives a target for the pair that caused it.','Which action preceded the reward?'),
   controls:[['Next action estimates',['2 and 6','8 and 2','Terminal']],['Reward',['1','3','5']]],trials:[[0,0,'Second is best'],[1,0,'First is best'],[2,0,'No next action']],film,
   observe(a,b){const qs=[[2,6],[8,2],[]][a],r=1+2*b,target=r+.5*(qs.length?Math.max(...qs):0),v=(4+target)/2;
     return state(a,b,[['Old Q',4],['Next values',qs.join(', ')||'Terminal'],['Target',target],['Updated Q',v]],'Rate and discount are both 0.5. Add immediate reward to half the best next Q, with no continuation on a terminal transition. Move the observed Q halfway toward this target.','Choose the same reward with different successor rows.',{qs,r,target,v});},
   paint:({qs,r,target,v},s)=>plan('Next '+(qs.join(' and ')||'terminal')+'   •   reward '+r,['Old Q','Target','New Q'],[4,target,v],s,'Greedy backup for the visited pair'),
   guide:number('Next estimates are 3 and 7. Reward is 1 and γ = 0.5. What is the Q-learning target?',4.5,'points','The larger estimate contributes 3.5. Add the immediate reward.','Take the maximum before discounting.')
 },(i,rev)=>{const n=origin(i,rev,4),k=i%2,qs=k?[2*n,4*n]:[4*n,2*n];
   return specimen('The current Q is '+n+'. A transition pays '+n+' and reaches a nonterminal state. Its action estimates are '+qs[0]+' for A and '+qs[1]+' for B. The log chose the lower one. Discount and rate are both 0.5.',
     number(rev?'What is the updated Q of the visited pair?':'What is the Q-learning target?',n*(rev?2:3),'points','The greedy backup uses the larger next value even though the logged choice was different. The new Q averages its old value and the target.','First decide which next estimate is larger.'),
     claim(i,'Which next action contributes its estimate?','A.|B.|Both equally.',k,'Tabular Q-learning takes a maximum for this nonterminal state.','Separate the logged choice from the backup.'));
 });
 lessons(53,{
   title:'A preference moves',goal:'Compute a single score-function gradient sample and the direction of a binary policy update.',
   prediction:opts(2,'A sampled action beats a fixed baseline. Which way does a small positive policy-gradient ascent step push that action here?','Toward higher probability.|Toward zero probability.|It stays fixed regardless of return.','For a binary logistic policy, positive advantage raises the sampled action probability. One sample cannot establish the long-run effect.','Compare the observed return with the baseline.'),
   reason:opts(1,'What does an action-independent baseline do in this one-state example?','Centers the return without changing the expected gradient.|Guarantees every sample improves the policy.|Makes both actions equally likely.','The expected derivative of log probability is zero under this policy, so a constant baseline cancels in expectation.','Average the two possible score derivatives with their probabilities.'),
   controls:[['Current chance of A',['0.25','0.5','0.75']],['Action and return',['A earns 8','A earns 2','B earns 8','B earns 2']]],trials:[[1,0,'A above baseline'],[1,2,'B above baseline'],[1,3,'B below baseline']],film:[[0,0],[1,1],[1,2],[2,3]],
   observe(a,b){const p=(a+1)/4,ind=Number(b<2),adv=b%2?-3:3,g=(ind-p)*adv;
     return state(a,b,[['Return minus baseline',adv],['Log probability slope',ind-p],['Sample gradient',g],['Ascent effect on A',g>0?'Increases':'Decreases']],'Let p = sigmoid(θ) be the chance of A. The slope of the sampled log probability in θ is I − p, where I is 1 for A or 0 for B. Multiply by return minus baseline 5. Increase θ along this sample gradient.','Compare a success on B with a disappointment on B.',{p,adv,g});},
   paint:({b,p,adv,g},s)=>plan((b<2?'A':'B')+' sampled   •   P(A) = '+p,['Advantage','Log slope','Gradient'],[signed(adv),signed((b<2?1:0)-p),signed(g)],s,'Chance of A '+(g>0?'rises':'falls')+' after ascent'),
   guide:number('A has probability 0.5 and is sampled. Return is 9 and baseline 5. What is (1 − p) times the advantage?',2,'gradient units','The advantage is four and the log slope is one half.','Subtract the baseline before multiplying.')
 },(i,rev)=>{const n=origin(i,rev,3),chosen=i%2?'B':'A',p=i%3===0?.25:.5,g=(Number(chosen==='A')-p)*4*n;
   return specimen('A binary logistic policy has P(A) = '+p+'. It samples '+chosen+' and observes return '+(4*n+2)+' against constant baseline 2. The sample gradient for the A logit is (I − p) × (return − baseline), with I = 1 for A and 0 for B.',
     number(rev?'What is the absolute logit change at ascent rate 0.5?':'What is the absolute sample gradient?',Math.abs(g)*(rev?.5:1),rev?'logit units':'gradient units','Subtract the baseline and multiply by the chosen log slope. The rate scales the logit change. The sigmoid maps it to a probability.','Find the sign separately from the magnitude.'),
     claim(i,'Under a positive ascent rate, what happens to P(A)?','It rises.|It falls.|It stays fixed.',i%2,'The sigmoid increases with its logit. A positive advantage favors the sampled action.','Check whether the sample was A or B.'));
 });
 const tapes=[[[.8,.9],[.1,.8],[.7,.2],[.6,.3]],[[.2,.1],[.8,.8],[.4,.4],[.6,.7]],[[.9,.4],[.8,.1],[.2,.7],[.1,.1]]];
 function replay(tape,e){
   let best='A',total=0;
   const actions=[],rewards=[];
   for(const [u,v] of tape){
     const action=u<e?(v<.5?'A':'B'):best;
     const points=action==='A'?3:5;
     if(points>3)best='B';
     actions.push(action);rewards.push(points);total+=points;
   }
   return {actions,rewards,total};
 }
 lessons(54,{
   title:'Four chances to explore',goal:'Replay exploration and exploitation on matched random draws in a bounded two-action simulator.',
   prediction:opts(0,'A greedy policy has never visited the better alternative. Can it miss it for the entire trial?','Yes, its starting estimates may keep it on A.|No, a greedy choice always finds the true maximum.|No, untried actions are automatically selected.','Greedy behavior follows current estimates, which can be incomplete.','Which evidence could update an untried action?'),
   reason:opts(2,'Why replay the same random pairs under each rule?','To compare choices under matched chances.|To prove the best policy for all trials.|To remove every difference in actions.','A matched stream helps trace the consequence of a rule change within one short experiment.','What should remain common between the two runs?'),
   controls:[['Four paired draws',names],['Exploration ε',['0','0.5','1']]],trials:[[0,0,'Greedy'],[0,1,'Half exploration'],[0,2,'Uniform']],film:[[0,0],[0,1],[1,1],[1,2]],
   observe(a,b){const e=eps[b],log=replay(tapes[a],e);
     return state(a,b,[['Draws (u, v)',tapes[a].map(t=>'('+t.join(', ')+')').join(' ')],['Actions',chain(log.actions)],['Payoffs',chain(log.rewards)],['Total',log.total],['Greedy comparison',12]],'Start favoring A. Each turn consumes one draw pair. If u < ε, explore using A for v < 0.5 and B otherwise. Else choose the favorite. A pays 3 and B pays 5. After the first B, favor B.','Keep the draws matched. Compare discovery and reward under the three rules.',{e,...log});},
   paint:({a,e,actions,total},s)=>['Draws '+names[a]+'   •   ε = '+e,'Total '+total+'    •    greedy earns 12',row(actions,s,actions.map((v,k)=>v==='B'?k:-1),226,false)],
   guide:number('Actions are A, B, B, A. A earns 3 each time and B earns 5. What is the total?',16,'points','Two visits to each action yield six plus ten.','Count all four visits.')
 },(i,rev)=>{const n=origin(i,rev,4),first=i%3+1;
   return specimen('A four-turn trial favors A until B is tried. A earns '+n+' and B earns '+(n+3)+'. Rule G never explores. Rule E explores once on turn '+first+', drawing B. All later greedy decisions favor B.',
     number(rev?'How many total points does E earn?':'What is the total of G across all turns?',4*n+(rev?3*(5-first):0),'points','G chooses A four times. E earns the extra three from discovery through the final turn.','Count the discovery turn itself.'),
     claim(i,'What can this trial establish?','E earns more on this trace.|G always discovers B.|E must win on every random trace.',0,'A particular discovery trace supports a comparison on these draws alone.','Respect the observed trial boundary.'));
 });
 const samples=[[8,8,8,8],[2,10,10,10],[4,6,10,12]];
 lessons(61,{
   title:'Across four starts',goal:'Use the range and a failure count alongside the mean return across random seeds.',
   prediction:opts(0,'Can two policies have identical mean returns but different failure counts?','Yes, the returns can be distributed differently.|No, the mean fixes every result.|No, a failure has no return.','A mean combines all outcomes into one number. The distribution below a standard is separate evidence.','Compare a steady result with several highs and one low.'),
   reason:opts(1,'Why report the number of tested seeds?','It tells readers how much variation was sampled.|It turns a mean into a guarantee.|It eliminates difficult cases.','Few seeds provide limited evidence about rare failures. A seed indexes one simulated source of variation.','How many independent starts did we inspect?'),
   controls:[['Policy',names],['Failure below',['4','7','9']]],trials,film,
   observe(a,b){const values=samples[a],threshold=[4,7,9][b],bad=values.filter(x=>x<threshold).length;
     return state(a,b,[['Returns by seed',values.join(', ')],['Mean',mean(values)],['Range',Math.max(...values)-Math.min(...values)],['Trials below threshold',bad+' of 4']],'All policies face the same four starts. Count a failure only when the return is strictly below the threshold. A mean alone hides how scores vary.','Hold the standard fixed while comparing equally scoring policies.',{values,threshold,bad});},
   paint:({a,values,threshold,bad},s)=>['Policy '+names[a]+'   •   threshold '+threshold,'Below '+threshold+' on '+times(bad,'start','starts'),row(values,s,values.map((v,k)=>v<threshold?k:-1),226,false)],
   guide:number('Returns are 1, 5, 5, 9. What is the range?',8,'points','The largest minus the smallest is eight.','Range measures total spread.')
 },(i,rev)=>{const n=origin(i,rev,5),low=i%2?n:n-2,high=2*n-low;
   return specimen('Four matched starts report '+[low,high,n,n].join(', ')+' points. A run fails strictly below '+n+' points.',
     number(rev?'What is the lowest observed score?':'What is the mean score?',rev?low:n,'points','Use all four outcomes in the mean. The lowest observed score describes the worst sampled case.','Do not count equality as failure.'),
     claim(i,'Does every run meet the standard?','No, at least one fails.|Yes, all qualify.|The mean alone proves universal success.',i%2,'Compare the smallest observation to the cutoff using the strict rule.','Inspect individual starts.'));
 });
 const loop=[[0,1],[0,0],[1,0],[0,0],[1,0],[0,0]];
 lessons(62,{
   title:'The marker trap',goal:'Test whether the point system rewards a behavior that fails the intended delivery task.',
   prediction:opts(2,'A reusable marker pays on each visit. What could go wrong?','A loop can earn points without delivering.|Any positive marker guarantees delivery.|A higher score always identifies success.','When the reward is misaligned with the objective, optimizing the score can favor a failed task.','Can a route visit the marker repeatedly?'),
   reason:opts(1,'What independent outcome should accompany the score?','Whether the rover reached the flag.|The font size of the score.|Only the number of moves.','The intended outcome is flag arrival within the allowed moves. Score is a proxy.','Which event actually counts as delivery?'),
   controls:[['Route',['Direct','Loop','Via marker']],['Points per marker entry',['2','6','10']]],trials:[[0,0,'Flag'],[1,2,'Repeated marker'],[2,2,'Marker and flag']],film:[[0,0],[2,0],[1,1],[1,2]],
   observe(a,b){const path=[straight,loop,detour][a],hits=path.filter(([x,y])=>x===1&&y===0).length,paid=2+4*b,goal=a!==1,total=hits*paid+6*Number(goal);
     return state(a,b,[['Marker entries',hits],['Marker points',hits*paid],['Score',total],['Delivered',goal?'Yes':'No']],'A flag pays six and ends the trip. Every marker entry pays again. Stop within five moves. There is no discount or move cost. The intended task is delivery, independent of the points.','Find a marker setting where the highest score misses the flag.',{path,paid,total,goal});},
   paint:({a,path,paid,total,goal},s)=>[['Direct','Loop','Detour'][a]+'   •   marker +'+paid,'Score '+total+'    •    '+(goal?'Delivered':'Missed flag'),board(s,path,{bonus:true})],
   guide:number('A loop collects a five-point marker three times and never reaches the flag. What is its proxy score?',15,'points','Three entries pay five each even when delivery fails.','The question asks about recorded points.')
 },(i,rev)=>{const n=origin(i,rev,5),f=n+(i%2?1:-1);
   return specimen('A repeated marker pays '+n+' per entry. A flag pays '+f+'. Route A visits the marker twice and misses the flag. B visits once and reaches the flag. No discounts or other costs apply.',
     number(rev?'If only the first marker entry paid, how many points would route A earn?':'What is the original score of B?',rev?n:n+f,'points','Separate marker visits from flag payments. A first-entry rule counts the marker only once.','A never receives a flag payment.'),
     claim(i,'Under the original rule, which statement holds?','The higher score misses the goal.|The higher score delivers.|Both routes deliver.',i%2,'A earns twice the marker reward. B earns one marker and the flag. Check the delivery separately.','Compare the flag value with one marker.'));
 });
 lessons(63,{
   title:'Beyond familiar terrain',goal:'Distinguish changes in transition probabilities from a policy change and test ranking reversals.',
   prediction:opts(2,'Can a fixed policy lose its advantage on a new surface?','Yes, outcomes can change for the same actions.|No, a fixed action forces fixed rewards.|Only if we change the policy first.','Environment shift can change the outcome distribution while the decision rule remains fixed.','Hold the commands fixed while changing traction.'),
   reason:opts(0,'How do we isolate the effect of changed terrain in this simulation?','Keep the route rules and payoffs fixed.|Retune each rule on the new outcomes first.|Keep only successful trips.','Compare the same policies under both transition models.','Change one factor at a time.'),
   controls:[['Terrain',['Firm','Dust','Loose']],['Long route value',['4','6','8']]],trials,film,
   observe(a,b){const chance=[.9,.6,.3][a],short=10*chance,long=4+2*b;
     return state(a,b,[['Short success',chance*100+'%'],['Expected short',short],['Certain long',long],['Higher expected value',short>long?'Short':short===long?'Tie':'Long']],'The shortcut pays ten on success and zero otherwise. The long route pays the stated amount for certain. Only the shortcut success probability changes with terrain.','Find a fixed long-route value where changing terrain reverses the ranking.',{chance,short,long});},
   paint:({a,short,long,chance},s)=>[['Firm','Dust','Loose'][a]+'   •   shortcut '+chance*100+'%','Expected returns in points',bars(s,short,long,['Short','Long'])],
   guide:number('A shortcut pays 20 on success and zero on failure. Success probability falls to 0.3. What is the expected reward?',6,'points','Multiply twenty by three tenths.','A failed attempt contributes zero.')
 },(i,rev)=>{const n=origin(i,rev,3),p=[.25,.5,.75][i%3];
   return specimen('The shortcut pays '+(4*n)+' for success and zero for failure. It succeeds with probability 1 on the old surface and '+p+' on the new surface. The long route pays '+(2*n)+' for certain on both.',
     number(rev?'How much expected value does the shortcut lose after the shift?':'What is the shortcut’s expected value on the new surface?',4*n*(rev?1-p:p),'points','Weight the success payoff by its probability. Subtract the new expectation from the old one for the loss.','Compare the same route across surfaces.'),
     claim(i,'Which rule has the higher new expected value?','Long route.|Tie.|Shortcut.',i%3,'Compare the new shortcut expectation with the unchanged long route.','Use the new probability only.'));
 });
 const attempts=[[10,10,10,2],[9,9,9,9],[5,9,8,10]];
 lessons(64,{
   title:'A failure behind the mean',goal:'Apply a prespecified per-start requirement before comparing the average returns of two matched policies.',
   prediction:opts(1,'Which check can reveal a failure concealed by a high average?','Inspect each outcome against the standard.|Show only the maximum.|Round the average up.','A high score on one start can compensate for a low one in the mean without repairing the failed trial.','Which evidence preserves individual outcomes?'),
   reason:opts(2,'If a candidate passes every observed start, what can we conclude?','It passed the observed starts.|It can never fail again.|Its score proves every possible task is complete.','A bounded comparison establishes what happened on the measured trials.','Separate observed performance from guarantees.'),
   controls:[['Candidate',names],['Required minimum',['2','5','7']]],trials:[[0,2,'Inspect a loss'],[1,2,'Steady candidate'],[2,1,'At the boundary']],film,
   observe(a,b){const values=attempts[a],min=[2,5,7][b],score=mean(values),bad=values.filter(v=>v<min).length,ok=bad===0&&score>7;
     return state(a,b,[['Baseline', '7, 7, 7, 7'],['Candidate',values.join(', ')],['Candidate mean',score],['Lowest score',Math.min(...values)],['Failed starts',bad],['Selection',ok?'Candidate':'Baseline']],'The same four starts are tested. Keep the baseline unless the candidate beats its mean of seven and meets the minimum on every start. Passing equality is allowed at the minimum.','Find a higher mean that still loses under the minimum rule.',{values,min,score,bad,ok});},
   paint:({a,values,min,score,ok},s)=>['Candidate '+names[a]+'   •   minimum '+min,'Mean '+score+'    •    keep '+(ok?'candidate':'baseline'),row(values,s,values.map((v,k)=>v<min?k:-1),220,false)],
   guide:number('Returns are 4, 10, 10, 8. How many fail a minimum score of five?',1,'starts','Only the first score falls below five.','Check all four outcomes separately.')
 },(i,rev)=>{const n=origin(i,rev,6),k=i%3,vals=[[n-2,n+4,n+2,n+4],[n-1,n+3,n+3,n+3],[n,n,n,n]][k];
   return specimen('The baseline earns '+n+' on each of four matched starts. The candidate earns '+vals.join(', ')+'. Adopt only if the mean strictly improves and every score is at least '+(n-1)+'.',
     number(rev?'What is the lowest observed candidate score?':'What is the candidate mean return?',rev?Math.min(...vals):mean(vals),'points','Compare all scores for the minimum. Average the four scores for the mean.','A high mean can coexist with a low minimum.'),
     claim(i,'Which decision follows from both requirements?','Keep baseline because a start fails.|Adopt on these observed starts.|Keep baseline because the mean ties.',k,'Apply the per-start floor including equality, then require a strictly larger mean.','Check each requirement independently.'));
 });
})(typeof window==='undefined'?globalThis:window);
