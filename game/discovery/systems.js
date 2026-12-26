/* Independent experiments for the computing and transport routes.
   All motion is user initiated through the shared reduced-motion-aware controls.
   Display and measurement use the same state. No mission or save data here. */
(function (D) {
  'use strict';
  const mint='#86eadc',gold='#ffce87',blue='#a6ccff',rose='#ff8ea5',violet='#c3afff',
    ink='#eaf6ff',grid='#34516d',dark='#0b1629';
  const TAU=2*Math.PI,{sin,cos,round,min,max}=Math;
  const f=n=>+n.toFixed(2);
  const clamp=(a,x,b)=>min(b,max(a,x));
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const txt=(x,y,value,color=ink,anchor='middle')=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}">${value}</text>`;
  const path=(d,color,width=2,fill='none',dash=false)=>`<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="4 4"':''}/>`;
  const line=(a,b,x,y,color=grid,width=2,dash=false)=>path(`M${a} ${b}L${x} ${y}`,color,width,'none',dash);
  const box=(x,y,w,h,fill,color='none',r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${color}"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const ring=(x,y,r,c,w=1.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  const poly=(points,c,color=c,w=1.5)=>path('M'+points.join('L')+'Z',color,w,c);
  // Only display a previous run when its settings still match the controls.
  function trial(s,values) {
    const key=values.join(',');
    return {t:s.run===key?s.progress:0,run:t=>{s.run=key;s.progress=t}};
  }

  D.add('storage',{
    title:'Divide a recorder',
    goal:'Split 48 bytes between two files. A needs at least 20 and B at least 18. Make everything fit on a disk with just six blocks.',
    init:()=>({a:29}),
    render(s,u){
      const a=s.a,b=48-a,blocks=n=>Math.ceil(n/8),count=blocks(a)+blocks(b),ok=count<=6&&a>=20&&b>=18;
      function file(y,name,n,color){
        return txt(14,y-9,`${name}  ·  ${n} bytes`,color,'start')+txt(305,y-9,blocks(n)+' blocks',ink,'end')+
          many(5,i=>box(13+i*59,y,55,28,i<blocks(n)?'#253c58':dark,i<blocks(n)?color:grid,4)+
            many(8,j=>box(17+i*59+6*j,y+4,5,20,i*8+j<n?color:i<blocks(n)?'#53657c':'#18263b','none',1)));
      }
      u.draw(file(32,'A',a,mint)+file(99,'B',b,gold)+txt(160,155,`${count} blocks  ·  ${count*8-48} bytes unused`,count>6?rose:mint),
        `A stores ${a} bytes in ${blocks(a)} blocks. B stores ${b} bytes in ${blocks(b)} blocks. Total ${count} blocks, ${count*8-48} bytes unused.`);
      u.slider('a','File A',12,36,1,' bytes');
      u.read('Each outlined block holds eight bytes. Moving a byte to one file removes it from the other. Separate files cannot share a block.');
      u.note(ok?'Both files end on block boundaries. No reserved space goes unused.':
        a<20?'A is below its minimum. Move some bytes from B.':b<18?'B is below its minimum. Move some bytes from A.':
        'Check the empty cells in the last blocks. Can you fill both at once?',ok?'ok':'try');
    }
  });

  // An ordered list assigns the bit lengths. Adjacent swaps explore every assignment.
  const symbols=['A','B','C','D'],tones=[mint,gold,blue,violet],lens=[1,2,3,3],logs=[[8,4,18,11],[17,5,9,20]];
  D.add('compression',{
    title:'Trade short labels',
    goal:'Each log contains four kinds of marks. Swap adjacent rows to give the shortest labels to the right marks. Make the total bit cost as small as possible.',
    init:()=>({log:0,order:[0,1,2,3]}),
    render(s,u){
      const counts=logs[s.log],cost=s.order.reduce((v,a,i)=>v+lens[i]*counts[a],0);
      const best=[...counts].sort((a,b)=>b-a).reduce((v,c,i)=>v+lens[i]*c,0),ok=cost===best;
      const swap=i=>{if(i>=0&&i<3)[s.order[i],s.order[i+1]]=[s.order[i+1],s.order[i]]};
      const detail=s.order.map((a,i)=>`${counts[a]} of ${symbols[a]} at ${lens[i]} bit${i?'s':''}`).join('. ');
      u.draw(txt(39,18,'Length')+txt(151,18,'Mark count')+txt(276,18,'Cost')+
        many(4,i=>{
          const a=s.order[i],c=tones[a],y=39+i*29;
          return txt(39,y+5,lens[i]+(i?' bits':' bit'),c)+box(78,y-10,29,21,c)+txt(92,y+5,symbols[a],dark)+
            box(115,y-8,5*counts[a],17,c)+txt(131+5*counts[a],y+5,counts[a],c)+txt(278,y+5,lens[i]*counts[a]+' bits');
        })+txt(160,159,`${cost} bits  ·  goal ${best}`,ok?mint:gold),
        `${detail}. Total ${cost} bits. Goal ${best} bits.`);
      u.buttons([0,1,2].map(i=>[`Swap ${symbols[s.order[i]]} and ${symbols[s.order[i+1]]}`,()=>swap(i)]));
      u.buttons([['Change log',()=>{s.log=1-s.log;s.order=[0,1,2,3]}]]);
      u.read('The rows have fixed label lengths. A mark’s total cost is its count multiplied by the bits per label.');
      u.note(ok?'The most common mark has the shortest label. Swapping the two marks with equal lengths costs nothing.':
        'Try moving a frequent mark toward the top. Each bit saved there comes off every copy.',ok?'ok':'try');
    }
  });

  const beacons=[13,2,9,6,15,4];
  const shelfStart=i=>({i,lo:1,hi:15,slot:3,tries:0,last:0});
  D.add('search',{
    title:'Find the beacon',
    goal:'One of fifteen bays hides a beacon. Check a bay for a higher or lower clue. Locate the beacon in at most four checks.',
    init:()=>shelfStart(0),
    render(s,u){
      const target=beacons[s.i],hit=s.last===target,done=hit||s.tries===4;
      const live=s.slot>=s.lo&&s.slot<=s.hi;
      const guess=()=>{
        if(done||!live)return;
        s.last=s.slot;s.tries++;
        if(s.slot<target)s.lo=s.slot+1;
        if(s.slot>target)s.hi=s.slot-1;
      };
      const clue=hit?'Found in bay '+s.last:s.last?(s.last<target?'Higher than ':'Lower than ')+s.last:'Choose a bay';
      u.draw(many(15,i=>{
        const n=i+1,x=15+(i%5)*59,y=13+Math.floor(i/5)*37,inside=n>=s.lo&&n<=s.hi;
        const winner=hit&&n===target,c=winner?mint:!done&&n===s.slot?gold:inside?blue:grid;
        return box(x,y,53,30,winner?mint:inside?'#193653':dark,c,6)+txt(x+26.5,y+20,n,winner?dark:c);
      })+txt(83,149,clue,hit?mint:gold)+txt(240,149,s.tries+' of 4 checks'),
        `${clue}. ${s.tries} of 4 checks. ${hit?'Beacon located.':'Possible bays '+s.lo+' through '+s.hi+'.'}`,
        (x,y)=>{if(!done&&x>=12&&x<307&&y>=9&&y<120)s.slot=1+Math.floor((x-12)/59)+5*Math.floor((y-9)/37)},'tap');
      u.slider('slot','Selected bay',1,15);
      u.buttons([['Check bay',guess,null,done||!live],['New beacon',()=>Object.assign(s,shelfStart((s.i+1)%beacons.length))]]);
      u.read('Tap a bay or use the slider, then check it. The dim bays have already been ruled out.');
      u.note(hit?`Located in ${s.tries} checks. Can you do the same on another layout?`:
        done?`The beacon was in bay ${target}. On a new board, try the middle of each remaining range.`:
        !live?'Choose a bay that is still possible.':s.hi===s.lo?'One bay remains. Check it to locate the beacon.':`The range is ${s.lo} through ${s.hi}. A middle choice leaves at most half of those bays after a miss.`,hit?'ok':'try');
    }
  });

  D.add('graphics',{
    title:'Frame the moons',
    goal:'Fit two round markers to the guide rings. The first image should be 75 pixels across and the second 30. Both share a lens.',
    init:()=>({depth:16,lens:220}),
    render(s,u){
      const a=3*s.lens/s.depth,b=2*s.lens/(s.depth+8),ok=a===75&&b===30;
      const marker=(x,d,target,color,label)=>{
        const r=d/2;
        return dot(x,81,r,'#1c3b54')+ring(x,81,r,color,2)+
          dot(x-r*.28,81-r*.3,r*.2,color)+dot(x+r*.38,81+r*.15,r*.13,color)+
          many(36,i=>line(x+target*.5*cos(TAU*i/36),81+target*.5*sin(TAU*i/36),
            x+target*.5*cos(TAU*(i+.57)/36),81+target*.5*sin(TAU*(i+.57)/36),gold,1.8))+
          txt(x,160,label+' · '+f(d)+' px',color);
      };
      u.draw(marker(80,a,75,mint,'Near')+marker(237,b,30,blue,'Far')+txt(237,20,s.lens+' px lens',gold),
        `Near image ${f(a)} pixels, goal 75. Far image ${f(b)} pixels, goal 30. Distances ${s.depth} and ${s.depth+8} m.`);
      u.slider('depth','Near depth',8,24,1,' m');
      u.slider('lens','Focal length',180,360,20,' px');
      u.read(`The near marker is 3 m across at depth ${s.depth} m. The far marker is 2 m across at depth ${s.depth+8} m. The dashed gold rings mark the targets.`);
      u.note(ok?'Both fit. The focal length scales both images equally. Changing distance also changes their size ratio.':
        s.depth===12?'The size ratio now matches. '+(a<75?'Increase':'Decrease')+' the focal length until the edges meet.':
        'The near image must be two and a half times as wide as the far one. '+(a/b>2.5?'Back away':'Move closer')+' to adjust that ratio.',ok?'ok':'try');
    }
  });

  D.add('network',{
    title:'A relay race for packets',
    goal:'Predict when the last packet reaches the receiver. Each link carries one packet per interval. Start with the route empty.',
    init:()=>({links:3,packets:5,guess:5}),
    render(s,u){
      const {links:l,packets:n}=s,finish=l+n-1,{t,run}=trial(s,[l,n,s.guess]),elapsed=t*finish;
      const count=clamp(0,Math.floor(elapsed)-l+1,n),x=p=>21+278*p/l;
      const arrivals=many(n,i=>box(160+(i-n/2)*34+3,108,28,21,i<count?tones[i%4]:dark,tones[i%4],4)+
        txt(160+(i-n/2)*34+17,123,i+1,i<count?dark:tones[i%4]));
      const active=many(n,i=>{
        const j=elapsed-i;if(j<0||j>=l)return '';
        return box(x(j)-12,53,24,22,tones[i%4])+txt(x(j),69,i+1,dark);
      });
      u.draw(txt(18,22,'Sender',mint,'start')+txt(302,22,'Receiver',gold,'end')+txt(160,22,l+' links')+
        line(21,64,299,64,grid,5)+many(l+1,i=>box(x(i)-8,47,16,34,grid,i===0?mint:i===l?gold:blue,6))+
        active+arrivals+txt(160,155,`${count} of ${n} arrived  ·  ${f(elapsed)} intervals`,ink),
        `${n} packets across ${l} links. Received ${count}. Time ${f(elapsed)} intervals.`);
      u.slider('links','Links',2,5);
      u.slider('packets','Packets',2,7);
      u.slider('guess','Last arrival',2,13,1,' intervals');
      u.animate('Start the stream',run,4.2);
      if(t<1)u.read('Watch the numbered packets travel. Different links work together. Filled boxes below show deliveries.');
      else u.note(`The first delivery took ${l} intervals. The other ${n-1} added one each, for ${finish} total. `+
        (finish===s.guess?'Your prediction matches. Try another link count.':'Adjust your prediction and run again.'),finish===s.guess?'ok':'try');
    }
  });

  function sail(x,y,color){
    return line(x-1,y-20,x-1,y+4,ink,1.6)+poly([[x-1,y-20],[x-1,y+1],[x+11,y+1]],color)+
      poly([[x-4,y-13],[x-4,y+1],[x-12,y+1]],ink)+
      poly([[x-15,y+4],[x+15,y+4],[x+10,y+10],[x-9,y+10]],color);
  }
  D.add('sailing',{
    title:'Meet at the buoy',
    goal:'The gold boat leaves first at 4 km/h. Arrange for the faster boat to catch it exactly at the 24 km buoy.',
    init:()=>({delay:2,speed:9}),
    render(s,u){
      const {t,run}=trial(s,[s.delay,s.speed]),time=6*t,lead=4*time,chase=max(0,time-s.delay)*s.speed;
      const meet=4*s.speed*s.delay/(s.speed-4),x=v=>20+280*v/48;
      u.draw(txt(19,20,'Start',ink,'start')+txt(160,20,'Buoy · 24 km',gold)+txt(301,20,f(time)+' h',ink,'end')+
        many(2,i=>many(19,j=>line(15+15*j,68+55*i,24+15*j,68+55*i,grid,2)))+
        line(x(24),29,x(24),133,gold,1.8,true)+dot(x(24),34,4,gold)+
        sail(x(lead),57,gold)+sail(x(chase),112,mint)+
        txt(73,154,`Gold  ${f(lead)} km`,gold)+txt(240,154,`Mint  ${f(chase)} km`,mint),
        `At ${f(time)} hours gold has traveled ${f(lead)} km and mint has traveled ${f(chase)} km. The buoy is at 24 km.`);
      u.slider('delay','Delay before launch',2,4,1,' h');
      u.slider('speed','Chasing speed',5,12,1,' km/h');
      u.animate('Sail for six hours',run,4.2);
      if(t<1)u.read('Each boat keeps a steady speed on calm water. The clock stops when the gold boat reaches the buoy.');
      else u.note(`The head start was ${4*s.delay} km. Mint gains ${s.speed-4} km per hour. `+
        (meet===24?'They meet at the buoy. Another delay and speed can make this work too.':
          meet<24?`They met earlier at ${f(meet)} km. Use a slower chase or start later.`:
          `Mint is still ${f(lead-chase)} km behind. Try more speed or a shorter delay.`),meet===24?'ok':'try');
    }
  });

  // Ordinary departures rotate through available trains. Each recorded trip
  // consumes a train for the complete loop, even when a later departure is missed.
  function departures(n,loop){
    const free=Array(n).fill(0),trips=[];
    let next=0;
    for(let i=0;i<9;i++){
      const minute=i*6;
      let car=-1;
      for(let j=0;j<n;j++)if(free[(next+j)%n]<=minute){car=(next+j)%n;break}
      if(car>=0){free[car]=minute+loop;next=(car+1)%n}
      trips.push({minute,car});
    }
    return trips;
  }
  D.add('rail',{
    title:'Keep the loop running',
    goal:'Depart every six minutes. Find the fewest trains that cover the timetable. A train becomes available the instant it returns.',
    init:()=>({trains:3,loop:22}),
    render(s,u){
      const {t,run}=trial(s,[s.trains,s.loop]),clock=48*t;
      const trips=departures(s.trains,s.loop).filter(d=>d.minute<=clock);
      const missed=trips.filter(d=>d.car<0).length,needed=Math.ceil(s.loop/6);
      const at=a=>[160+118*sin(a),65-42*cos(a)];
      const dots=trips.filter(d=>d.car>=0&&clock-d.minute<s.loop).map(({car,minute})=>{
        const [x,y]=at(TAU*(clock-minute)/s.loop);
        return box(x-11,y-9,22,18,tones[car%4],ink,4)+txt(x,y+5,car+1,dark);
      }).join('');
      const timeline=many(9,i=>{
        const train=trips[i]?.car,mark=train===undefined?'·':train<0?'×':train+1;
        const color=train===undefined?grid:train<0?rose:tones[train%4],x=24+i*34;
        return box(x-12,128,24,18,color)+txt(x,142,mark,dark)+txt(x,162,i*6);
      });
      u.draw(path('M42 65 A118 42 0 1 1 278 65 A118 42 0 1 1 42 65',grid,5)+
        box(137,16,46,14,grid,gold)+txt(160,61,s.loop+' min loop',blue)+txt(160,83,f(clock)+' min elapsed')+
        dots+timeline,
        `${s.trains} trains. At minute ${f(clock)}, ${trips.length-missed} departures served. Misses ${missed}. Loop time ${s.loop} minutes.`);
      u.slider('trains','Fleet size',1,7);
      u.buttons([['Short loop',()=>{s.loop=22},s.loop===22],['Long loop',()=>{s.loop=31},s.loop===31]]);
      u.animate('Run nine departures',run,5);
      if(t<1)u.read('The board runs from minute zero to minute forty-eight. Each box shows the departing train number. A cross marks a missed departure.');
      else u.note(missed?`${missed} departures missed. This fleet covers ${s.trains*6} minutes before it needs the first train again. Compare that with the loop.`:
        s.trains>needed?'Every departure is covered. Try removing a train to find the smallest fleet.':
        `All nine departures served. Rounding ${s.loop} ÷ 6 up gives ${needed} trains. Try the other loop.`,
        s.trains===needed?'ok':'try');
    }
  });

  function floors(w,d,n){
    const project=(x,y,z)=>[233+(x-y)*5,88+(x+y)*2.2-z*10];
    const tile=(a,b,h,c)=>poly([project(0,0,h),project(a,0,h),project(a,b,h),project(0,b,h)],c,blue,1.2);
    return tile(10,8,0,'#214c46')+many(n,i=>{
      const top=i+1;
      return poly([project(w,0,i),project(w,d,i),project(w,d,top),project(w,0,top)],'#1e525d',mint,1)+
        poly([project(w,d,i),project(0,d,i),project(0,d,top),project(w,d,top)],'#23436b',blue,1)+
        tile(w,d,top,i===n-1?'#95642c':'#164056');
    });
  }
  D.add('cities',{
    title:'Park beside a tower',
    goal:'Leave exactly 50 of the 80 ground squares for the park. The tower must provide 120 squares of indoor floor space.',
    init:()=>({width:4,depth:4,floors:2}),
    render(s,u){
      const w=s.width,d=s.depth,n=s.floors,area=w*d,park=80-area,total=area*n,ok=park===50&&total===120;
      u.draw(txt(87,19,'Plan',gold)+txt(239,19,'Tower',blue)+
        many(80,i=>box(14+(i%10)*14,27+Math.floor(i/10)*14,13,13,i%10<w&&Math.floor(i/10)<d?'#a87636':'#265750','none',1))+
        box(14,27,14*w-1,14*d-1,'none',gold,0)+dot(13+14*w,26+14*d,5,gold)+floors(w,d,n)+
        txt(87,159,park+' park squares',mint)+txt(238,159,total+' indoors',blue),
        `Footprint ${area} squares. Park ${park} squares. Total indoor area ${total} squares on ${n} floors.`,
        (x,y)=>{if(x<=164){s.width=clamp(1,round((x-13)/14),10);s.depth=clamp(1,round((y-26)/14),8)}});
      u.slider('width','Tower width',1,10);
      u.slider('depth','Tower depth',1,8);
      u.slider('floors','Floor count',1,6);
      u.read(`Drag the corner on the plan or adjust the dimensions. Each floor provides ${area} squares.`);
      u.note(ok?'Every floor shares one footprint. Four floors preserve all 50 park squares.':
        park!==50?(park>50?'Enlarge':'Shrink')+' the footprint to match the park goal first.':
        'The park is ready. Change only the floor count to fit the indoor area.',ok?'ok':'try');
    }
  });

  const slopes=[{low:10,high:70,goal:[30,50]},{low:20,high:100,goal:[40,80]}];
  D.add('survey',{
    title:'Set contour stakes',
    goal:'Place each stake where the ground reaches its target elevation. The slope rises uniformly along a 120 m baseline.',
    init:()=>({i:0,first:20,second:100}),
    render(s,u){
      const {low,high,goal}=slopes[s.i],x=d=>34+2.1*d,y=h=>135-(h-low)*100/(high-low);
      const height=d=>low+(high-low)*d/120,a=height(s.first),b=height(s.second),ok=a===goal[0]&&b===goal[1];
      const stake=(d,h,target,color,offset)=>line(22,y(target),298,y(target),color,1.4,true)+
        line(x(d)+offset,135,x(d)+offset,y(h),color,2.2)+dot(x(d)+offset,y(h),5,color)+
        line(x(d)+offset,y(h),x(d)+offset,y(h)-13,color,2.2);
      u.draw(poly([[x(0),135],[x(120),35],[x(120),135]],'#183f44',grid)+
        line(x(0),135,x(120),35,ink,2)+stake(s.first,a,goal[0],gold,-2)+stake(s.second,b,goal[1],mint,2)+
        txt(81,18,'Gold · '+goal[0]+' m',gold)+txt(234,18,'Mint · '+goal[1]+' m',mint)+
        txt(34,157,'0 m')+txt(161,157,'60 m')+txt(286,157,'120 m'),
        `Ground rises from ${low} to ${high} m. Gold at ${s.first} m along the line reads ${f(a)} m. Mint at ${s.second} m reads ${f(b)} m.`,
        (px,py)=>{
          const dist=5*clamp(0,round((px-34)/10.5),24);
          const near=key=>Math.hypot(px-x(s[key]),py-y(height(s[key])));
          s[near('first')<=near('second')?'first':'second']=dist;
        });
      u.slider('first','Gold position',0,120,5,' m');
      u.slider('second','Mint position',0,120,5,' m');
      u.buttons([['Change hillside',()=>{s.i=1-s.i}]]);
      u.read(`The slope runs from ${low} to ${high} m elevation. Gold reads ${f(a)} m, mint reads ${f(b)} m. Drag a stake or adjust its position.`);
      u.note(ok?'Both stakes meet their contours. The fraction of horizontal distance equals the fraction of total rise.':
        'Compare each stake with its dashed contour. Move right to climb or left to descend.',ok?'ok':'try');
    }
  });

  const orders=[[4,7,30],[3,8,38],[5,9,34]];
  D.add('logistics',{
    title:'Load the carrier',
    goal:'Fill all six cargo slots and match the mass allowance exactly. Choose how many blue and gold cartons to load.',
    init:()=>({i:0,a:2,b:2}),
    render(s,u){
      const [a,b,limit]=orders[s.i],slots=s.a+s.b,weight=s.a*a+s.b*b,ok=slots===6&&weight===limit;
      const row=(y,n,color,kg,name)=>txt(14,y+19,name,color,'start')+
        many(6,i=>box(70+i*39,y,34,29,i<n?color:dark,i<n?color:grid,4)+
          (i<n?txt(87+i*39,y+19,kg,dark):txt(87+i*39,y+19,'+',grid)));
      const meter=(x,y,n,cap,span)=>box(x,y,span,8,grid)+box(x,y,span*min(1,n/cap),8,n>cap?rose:n===cap?mint:blue);
      u.draw(txt(160,18,'Kilograms per carton')+row(29,s.a,blue,a,'Blue')+row(68,s.b,gold,b,'Gold')+
        meter(14,117,slots,6,134)+meter(171,117,weight,limit,134)+
        txt(82,149,slots+' of 6 slots',slots>6?rose:ink)+txt(237,149,weight+' of '+limit+' kg',weight>limit?rose:ink),
        `${s.a} blue cartons at ${a} kg and ${s.b} gold at ${b} kg. Used ${slots} of 6 slots and ${weight} of ${limit} kg.`,
        (x,y)=>{
          if(x<66||x>302||y<23||y>102)return;
          const key=y<63?'a':'b',n=clamp(1,1+Math.floor((x-68)/39),6);
          s[key]=s[key]===n?n-1:n;
        },'tap');
      u.slider('a','Blue cartons',0,6);
      u.slider('b','Gold cartons',0,6);
      u.buttons([['Change order',()=>{s.i=(s.i+1)%orders.length;s.a=2;s.b=2}]]);
      u.read(`Blue cartons weigh ${a} kg and gold ones ${b} kg. Tap a row or use the sliders. Swapping blue for gold adds ${b-a} kg.`);
      u.note(ok?`Six slots filled and ${weight} kg used. The two limits agree. Try another order.`:
        slots!==6?'Start by making the two counts add to six. Then trade one carton at a time.':
        weight<limit?'The carrier is light. Trade a blue carton for a gold one.':'Too much mass. Replace a gold carton with a blue one.',ok?'ok':'try');
    }
  });
})(window.MCDiscovery);
