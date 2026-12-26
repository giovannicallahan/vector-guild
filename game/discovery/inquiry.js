/* Interactive missions for probability, physics and computing. */
(function(D){
  'use strict';
  const ice='#73dcff',mint='#86f9ca',gold='#ffd894',pink='#ff95ae',lilac='#cdacff',
    steel='#48617c',white='#eff6ff',night='#0b1629';
  const {PI,sin,cos,round,abs,sqrt,max,min}=Math,tau=2*PI;
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const dot=(x,y,r,c,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="1.5"/>`;
  const path=(d,c,size=1.6,fill='none')=>`<path d="${d}" stroke="${c}" stroke-width="${size}" stroke-linecap="round" stroke-linejoin="round" fill="${fill}"/>`;
  const line=(x,y,x2,y2,c=steel,width)=>path(`M${x},${y} L${x2},${y2}`,c,width);
  const rect=(x,y,width,height,c,r=3)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" fill="${c}"/>`;
  const label=(x,y,t,c=white)=>`<text text-anchor="middle" x="${x}" y="${y}" fill="${c}">${t}</text>`;
  const field=many(63,i=>dot(7+((i*83+17)%304),5+(i*i*101+58*i)%156,i%7===0?1.1:.52,i%3?steel:'#94abc9'));
  const sun=(x,y,r,color=gold)=>dot(x,y,r*1.33,color+'15')+dot(x,y,r*1.14,color+'29')+dot(x,y,r,color);
  function lab(id,title,goal,init,render){D.add(id,{title,goal,init:()=>({...init}),render})}
  function result(u,ok,yes,no){u.note(ok?yes:no,ok?'ok':'try')}
  const num=x=>+x.toFixed(2);
  const clamp=(x,lo,hi)=>min(hi,max(lo,x));
  const swap=(a,i)=>a.slice(0,i)+a[i+1]+a[i]+a.slice(i+2);

  // Store a walk as eight binary choices. Editing an early choice moves the
  // entire tail. Every draw is derived from those choices, even after undo.
  lab('walks','Leave a trail','Start at zero. Take eight steps and finish at +2 without going below zero. Tap a step to flip it.',
    {seq:'01100100',i:0},(s,u)=>{
      const pos=[0],flip=i=>{s.i=i;s.seq=s.seq.slice(0,i)+(1-Number(s.seq[i]))+s.seq.slice(i+1)};
      for(const bit of s.seq)pos.push(pos[pos.length-1]+(bit==='1'?1:-1));
      const end=pos[8],floor=min(...pos),x=i=>20+i*35,y=n=>77-7.2*n;
      const score='End '+(end>0?'+':'')+end+' · Lowest point '+floor;
      u.draw(field+rect(0,77,320,60,'#df718713',0)+line(5,y(0),315,y(0),steel,1)+
        line(x(7.4),y(2),314,y(2),mint,1)+dot(x(8),y(2),9,'none',mint)+
        dot(x(0),y(0),4,ice)+many(8,i=>{
          const a=pos[i],b=pos[i+1],color=b<0?pink:b>a?mint:gold;
          return line(x(i),y(a),x(i+1),y(b),color,2)+dot(x(i+1),y(b),i===s.i?5:3,color)+
            rect(x(i)+1,138,32,26,i===s.i?ice:'#18304b',6)+label(x(i+.49),156,b>a?'+1':'−1',i===s.i?night:color);
        })+label(23,21,'+8',ice)+label(160,21,'Goal +2',mint),
        'Position after each step is '+pos.slice(1).join(', ')+'. '+score,
        (px,py)=>{
          // A plotted dot belongs to the step ending there. The chips below
          // are centred on the intervals, so retain their full tap widths.
          const dotIndex=clamp(round((px-20)/35),1,8);
          const onDot=py<138&&Math.hypot(px-x(dotIndex),py-y(pos[dotIndex]))<=12;
          flip(onDot?dotIndex-1:clamp(Math.floor((px-20)/35),0,7));
        },'tap');
      u.read(score+' · Step '+(s.i+1)+' is '+(s.seq[s.i]==='1'?'+1':'−1'));
      u.buttons([['Previous',()=>{s.i=(s.i+7)%8}],['Flip step',()=>flip(s.i)],['Next',()=>{s.i=(s.i+1)%8}]]);
      result(u,end===2&&floor>=0,'Five steps up and three down. Try a different order that stays above the red region.',
        floor<0?'The walk dipped into the red region. Change one of the early downward steps.':
        end<2?'Changing a down step to an up step raises the finish by two.':'Try turning a late upward step down.');
    });

  lab('relativity','Race a light clock','A light pulse makes one round trip between mirrors two light-seconds apart. Find the speed at which station clocks measure five seconds for the crew’s four.',
    {v:30,t:1},(s,u)=>{
      const beta=s.v/100,gamma=1/sqrt(1-beta*beta),dx=60*beta*gamma,t=s.t;
      const x=110+2*dx*t,y=116-120*min(t,1-t);
      const clocks='Crew '+num(4*t)+' s · Station '+num(4*t*gamma)+' s';
      const mirrors=x=>line(x-13,52,x+13,52,ice,4)+line(x-13,120,x+13,120,ice,4);
      u.draw(field+label(46,24,'Crew',ice)+label(196,24,'Station view',mint)+line(89,15,89,132,steel)+
        line(45,56,45,116,steel,2)+mirrors(45)+sun(45,y,4)+
        path(`M110 116 L${110+dx} 56 L${110+2*dx} 116`,steel,1.5)+
        path('M110 116 '+(t>.5?'L'+(110+dx)+' 56 ':'')+'L'+x+' '+y,gold,2.2)+
        mirrors(x)+sun(x,y,4)+label(160,153,clocks),
        clocks+'. The sideways motion lengthens the pulse’s path in the station frame.');
      u.slider('v','Ship speed',0,80,5,'% of c');
      u.animate('Watch one tick',t=>{s.t=t},4);
      u.read('Full tick at station · '+num(4*gamma)+' s');
      result(u,s.v===60,'At 60% of light speed, each half of the path is a 3–4–5 triangle at half scale. A full tick lasts 5 station seconds.',
        'Light travels at the same speed in both views. '+(s.v<60?'Increase the sideways motion to lengthen the path.':'Shorten the diagonal by slowing the ship.'));
    });

  lab('acoustics','Tune a stopped pipe','One end is closed and the other is open. Use the second resonance to make 255 Hz. Assume sound travels at 340 m/s and ignore end corrections.',
    {l:75,n:1,t:0},(s,u)=>{
      const k=2*s.n-1,f=340*k/(4*s.l/100),right=25+1.44*s.l,amp=cos(tau*s.t);
      const wave=a=>'M'+many(121,i=>`${25+(right-25)*i/120},${83-34*a*sin(k*PI*i/240)} `);
      const description=k+' quarter wave'+(k===1?'':'s')+' · '+num(f)+' Hz';
      const openLabel=clamp(right,100,296);
      u.draw(label(38,21,'Closed',gold)+label(openLabel,21,'Open',ice)+
        line(30,25,25,34,gold,1)+line(openLabel,25,right,34,ice,1)+
        line(25,40,right,40,steel,4)+line(25,126,right,126,steel,4)+line(25,40,25,126,gold,6)+
        line(26,83,right,83,steel,1)+path(wave(-1),steel,1)+path(wave(1),steel,1)+path(wave(amp),ice,2.5)+
        many(s.n,i=>dot(25+2*i*(right-25)/k,83,3.6,gold))+
        dot(right,83-34*amp*sin(k*PI/2),4,ice)+label(160,153,description),
        'Schematic of air displacement with fixed points in gold. '+description);
      u.slider('l','Pipe length',25,190,5,' cm');
      u.buttons([1,2,3].map(i=>[['First','Second','Third'][i-1],()=>{s.n=i},s.n===i]));
      u.animate('Watch air displacement',t=>{s.t=2*t},3);
      result(u,s.n===2&&s.l===100,'Three quarters of a wavelength fit into one metre. That makes 340 × 3 ÷ 4 = 255 Hz.',
        s.n!==2?'Select the second resonance. It fits three quarter waves.':f>255?'Lengthening the pipe lowers the pitch.':'Shorten the pipe to raise the pitch.');
    });

  lab('units','Pack a 36 litre tank','One cubic decimetre holds one litre. Build a 36 L tank with a floor area of 12 dm². Each square on the tank is 1 dm².',
    {a:3,b:3,h:2},(s,u)=>{
      const {a,b,h}=s,base=a*b,volume=base*h;
      const p=(i,j,k)=>[160+16*(i-j-(a-b)/2),84+7*(i+j-(a+b)/2)-13*(k-h/2)];
      const tile=(i,j,k,v,w,c)=>{
        const [x,y]=p(i,j,k),[m,n]=v,[o,q]=w;
        return path(`M${x} ${y} l${m} ${n} l${o} ${q} l${-m} ${-n} Z`,'#112e4f',1.2,c);
      };
      const x=[16,7],y=[-16,7],z=[0,-13];
      const box=many(a,i=>many(b,j=>tile(i,j,h,x,y,'#82eada')))+
        many(h,k=>many(a,i=>tile(i,b,k,x,z,'#62b3ec'))+many(b,j=>tile(a,j,k,y,z,'#357aba')));
      u.draw(box+label(43,20,volume+' L',mint)+label(263,156,base+' dm²',ice),
        'Tank dimensions '+[a,b,h].join(' by ')+' decimetres. Capacity '+volume+' litres.');
      u.slider('a','Length',1,6,1,' dm');
      u.slider('b','Width',1,6,1,' dm');
      u.slider('h','Height',1,6,1,' dm');
      result(u,base===12&&volume===36,'Three 12-litre layers make 36 litres. Find a different pair of floor dimensions that works too.',
        base===12?'The floor is ready. Add or remove layers.':'Find a length and width whose product is 12.');
    });

  lab('automata','Synchronize the locks','Each pulse advances both dials by one mark. The left dial begins at zero and the right at four. Find the first pulse when both point up.',
    {step:0},(s,u)=>{
      function dial(cx,count,offset,col){
        const k=(offset+s.step)%count,a=k*tau/count;
        const at=(theta,r)=>[cx+r*sin(theta),85-r*cos(theta)];
        return dot(cx,85,51,'#101f37',steel)+many(count,i=>{
          const [x,y]=at(i*tau/count,49);
          return dot(x,y,11,i===k?col:night,col)+label(x,y+4,i,i===k?night:white);
        })+line(cx,85,...at(a,35),col,4)+dot(cx,85,5,col);
      }
      u.draw(dial(78,4,0,gold)+dial(242,6,4,ice)+line(152,85,168,85,steel,2)+
        label(160,157,'Pulse '+s.step),
        'Left points to '+s.step%4+'. Right points to '+(s.step+4)%6+'.');
      u.slider('step','Pulse',0,24);
      const until=s.step||12;
      u.animate('Replay to pulse '+until,t=>{s.step=Math.floor(until*t)},min(6,until*.5));
      result(u,s.step===8,'The left dial points up every four pulses. The right does so at 2, 8, 14, 20. Both align again after twelve more pulses.',
        s.step===20?'Both are aligned. Can you find the earlier match?':s.step%4?'Find a multiple of four to line up the left dial.':'The right dial needs '+(2-s.step%6+6)%6+' more pulses to reach zero.');
    });

  // Emit one path per depth, with holes cut out recursively. Even at the
  // finest scale the diagram is a single SVG element, not hundreds of nodes.
  function lace(n){
    const cut=(x,y,d,k)=>k?many(9,i=>i===4?
      `M${x+d/3} ${y+d/3}h${d/3}v${d/3}h${-d/3}Z`:
      cut(x+d*(i%3)/3,y+d*Math.floor(i/3)/3,d/3,k-1)):'';
    return '<path d="M15 12h144v144h-144Z'+cut(15,12,144,n)+'" fill-rule="evenodd" fill="'+ice+'"/>';
  }
  const lacePaths=[0,1,2,3,4].map(lace);
  lab('fractals','Cut a lace window','Split every remaining tile into a three-by-three grid. Remove its center. Find the first level with more than 200 missing squares at that level’s scale.',
    {level:1},(s,u)=>{
      const n=s.level,keep=8**n,total=9**n;
      u.draw(lacePaths[n]+label(240,36,'Level '+n,mint)+label(240,68,3**n+' × '+3**n)+
        label(240,97,keep+' left',ice)+label(240,126,total-keep+' gaps',gold),
        'Lace window. '+keep+' kept and '+(total-keep)+' blank unit squares out of '+total+'.');
      u.slider('level','Level',0,4);
      u.read('Glass left · '+num(100*keep/total)+'%');
      result(u,n===3,'The original opening now spans 81 tiny squares. All the gaps together cover 729 − 512 = 217 squares.',
        n===4?'That works, but an earlier level already passed 200.':'Compare the whole grid with the tiles still in place. Each old opening now takes up nine smaller squares.');
    });

  const caseColor=[ice,gold,mint];
  const cargo=(x,y,n)=>rect(x-24,y-13,48,26,n?caseColor['ABC'.indexOf(n)]:steel,5)+label(x,y+5,n||'·',night);
  function rack(seq){
    let intake='ABC',stack='',out='';
    for(const move of seq){
      if(move==='+'&&intake){stack+=intake[0];intake=intake.slice(1)}
      if(move==='-'&&stack){out+=stack.slice(-1);stack=stack.slice(0,-1)}
    }
    return {intake,stack,out};
  }
  lab('stacks','Unload the cargo','Load A, B and C in that order. Send B, then C, then A to the exit. Push the next crate onto the stack or pop its top crate to the exit.',
    {seq:''},(s,u)=>{
      const {intake,stack,out}=rack(s.seq);
      const wrong=!'BCA'.startsWith(out);
      u.draw(label(50,20,'Next',ice)+label(160,20,'Stack',gold)+label(270,20,'Exit',mint)+
        many(3,i=>cargo(50,50+i*32,intake[i])+cargo(160,114-i*32,stack[i])+cargo(270,50+i*32,out[i]))+
        path('M128 33 V133 H192 V33',steel,3)+path('M89 81 H112 m-6 -6 l6 6 -6 6 M208 81 H231 m-6 -6 l6 6 -6 6',ice,2)+
        label(160,156,'Target   B  →  C  →  A',wrong?pink:mint),
        'Coming in '+(intake||'none')+'. Stack from bottom to top '+(stack||'empty')+'. Out '+(out||'empty')+'.');
      u.buttons([['Push'+(intake?' '+intake[0]:''),()=>{s.seq+='+'},null,!intake],
        ['Pop'+(stack?' '+stack.slice(-1):''),()=>{s.seq+='-'},null,!stack],
        ['Undo',()=>{s.seq=s.seq.slice(0,-1)},null,!s.seq]]);
      result(u,out==='BCA','B left first even though A arrived first. A stayed at the bottom until the end.',
        wrong?'Undo until the exit order is correct.':!stack?'There is nothing to pop. Push the next crate onto the stack.':
        stack.slice(-1)==='BCA'[out.length]?'The next crate needed at the exit is on top.':stack.includes('BCA'[out.length])?'A crate is blocking the next one. Undo a push.':'Leave the bottom crate in place and load another.');
    });

  const disorder=a=>Array.from(a,(v,i)=>Array.from(a.slice(i+1)).filter(z=>v>z).length).reduce((x,y)=>x+y,0);
  lab('sorting','Clear a jam','Sort the cargo from low to high by swapping neighbors. Tap a gap or select a pair and swap. Can you do it in just six moves?',
    {a:'41532',i:0,moves:0},(s,u)=>{
      const n=disorder(s.a);
      function turn(i){s.a=swap(s.a,i);s.i=i;s.moves++}
      const pick='Pair '+s.a[s.i]+' and '+s.a[s.i+1],meter=n+' reversed pairs · '+s.moves+' moves';
      u.draw(label(160,21,meter)+many(5,i=>{
        const x=20+i*58,v=+s.a[i];
        return rect(x,113-v*15,46,v*15,i===s.i||i===s.i+1?ice:steel,6)+
          label(x+23,109,v,night);
      })+many(4,i=>{
        const x=72+i*58;
        return line(x,122,x,128,steel)+rect(x-20,130,40,28,i===s.i?mint:'#183450',8)+label(x,149,'⇄',i===s.i?night:ice);
      }),s.a.split('').join(', ')+'. '+pick+'. '+meter,
        (x,y)=>{if(y>=116)turn(clamp(round((x-72)/58),0,3))},'tap');
      u.buttons([['Previous',()=>{s.i=(s.i+3)%4}],['Swap '+s.a[s.i]+' & '+s.a[s.i+1],()=>turn(s.i)],
        ['Next',()=>{s.i=(s.i+1)%4}]]);
      result(u,!n,s.moves===6?'Perfect. Each swap removed exactly one reversed pair.':'Sorted. Swapping an already ordered pair adds a reversal. Try for six moves.',
        s.a[s.i]>s.a[s.i+1]?'Left is larger. Swap to remove one reversed pair.':'This pair is in order. Choose a different gap.');
    });

  // The classifier scores are fictional, with overlapping classes.
  const samples=[[12,0],[25,0],[36,1],[43,0],[47,0],[51,1],[57,1],[64,0],[74,1],[89,1]];
  lab('learning','Filter telescope alerts','A classifier flags scores at or above a cutoff. Catch four of the five real stars with at most one false alarm. Real stars are diamonds. Dust is round.',
    {cut:70},(s,u)=>{
      const seen=samples.filter(([score])=>score>=s.cut);
      const hit=seen.filter(([,star])=>star).length,wrong=seen.length-hit;
      const X=a=>20+2.8*a,x=X(s.cut);
      const counts=hit+' stars · '+wrong+' false alarms';
      u.draw(field+rect(x,29,300-x,90,'#72e9e622')+line(x,29,x,119,mint,2)+
        many(samples.length,i=>{
          const [value,star]=samples[i],cx=X(value),cy=(star?50:95)+6*(i%3-1);
          return star?path(`M${cx} ${cy-8} l7 8 -7 8 -7 -8Z`,white,1,ice):dot(cx,cy,6,gold);
        })+line(20,119,300,119,steel,1)+many(5,i=>label(X(i*25),137,i*25,ice))+
        label(160,19,'Flag scores ≥ '+s.cut,mint)+label(160,157,counts),
        'Stars at 36, 51, 57, 74 and 89. Dust at 12, 25, 43, 47 and 64. '+counts,
        x=>{s.cut=clamp(round((x-20)/14)*5,0,100)});
      u.slider('cut','Score cutoff',0,100,5);
      u.read('Precision '+(seen.length?num(100*hit/seen.length)+'%':'needs at least one alert')+' · Recall '+hit*20+'%');
      result(u,hit===4&&wrong<=1,'Four of five alerts are right. Four of five stars are found. Precision and recall both equal 80% here, for different reasons.',
        hit<4?'Lower the cutoff to include more stars.':'Raise the cutoff to drop false alarms.');
    });

  lab('spreadsheets','Repair the manifest','Column A gives crate counts. Each crate holds the number of items in C1. Choose which rows to lock in B1, then copy it down to count every shipment.',
    {a:false,c:false,copied:false},(s,u)=>{
      const stock=[4,7,3,5],rate=[8,2,4,1];
      const cells=i=>stock[s.a?0:i]*rate[s.c?0:i];
      const formula=i=>'=A'+(s.a?'$1':i+1)+'*C'+(s.c?'$1':i+1);
      const toggle=k=>{s[k]=!s[k];s.copied=false};
      const table=many(4,i=>{
        const y=29+i*26,shown=i===0||s.copied,right=cells(i)===8*stock[i];
        return label(16,y+18,i+1,ice)+[stock[i],shown?cells(i):'·',rate[i]].map((v,j)=>{
          const c=j===1&&shown?right?mint:pink:j===2&&!i?gold:white;
          return rect(36+91*j,y,86,24,j===2&&!i?'#5c4827':j===1?'#1b3745':'#172841')+label(79+91*j,y+17,v,c);
        }).join('');
      });
      u.draw(label(79,20,'A · crates',ice)+label(170,20,'B · items',ice)+label(261,20,'C · rates',ice)+table+
        label(160,154,s.copied?'B4   '+formula(3):'B1   '+formula(0),gold),
        'Crate counts 4, 7, 3 and 5. Rate cells 8, 2, 4 and 1. '+(s.copied?'Totals '+stock.map((_,i)=>cells(i)).join(', '):'B1 is 32.'));
      u.buttons([['Lock A row',()=>toggle('a'),s.a],['Lock C row',()=>toggle('c'),s.c]]);
      u.buttons([['Copy B1 down',()=>{s.copied=true}]]);
      result(u,s.copied&&!s.a&&s.c,'A moves one row with each copy. C$1 always points at 8. All four shipments use the same rate.',
        !s.copied?'A dollar sign fixes the following row number. Copy the formula to see what happens.':
        s.a?'Every row is using the first shipment’s crate count. Let A move.':'The rates in C2 to C4 belong to other jobs. Keep the rate on row one.');
    });
})(window.MCDiscovery);
