/* Hands-on experiments for the short frontier campaigns. All input is local
   to one lab session. Diagrams and text read the same state. */
(function(D){
  'use strict';

  const mint='#86eadc',gold='#ffce87',blue='#a6ccff',rose='#ff9dac',
    ink='#0b1629',ice='#eef7ff',line='#42607c',floor='#172f49';
  const {min,max,round,ceil,abs,cos,sin,PI}=Math,tau=2*PI;
  const array=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const times=(n,f)=>array(n,f).join('');
  const sum=ns=>ns.reduce((a,b)=>a+b,0);
  const clamp=(n,a,b)=>min(b,max(a,n));
  const clean=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const text=(x,y,t,c=ice,size=13)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}">${clean(t)}</text>`;
  const circle=(x,y,r,c=mint,edge='none',width=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="${width}"/>`;
  const box=(x,y,w,h,c=floor,r=3,edge='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${edge}"/>`;
  const path=(d,c=line,width=2,fill='none')=>`<path d="${d}" stroke="${c}" fill="${fill}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const bar=(x,y,a,b,c=line,width=2)=>path(`M${x} ${y}L${a} ${b}`,c,width);
  const point=(x,y,r,t)=>[x+r*cos(t),y+r*sin(t)];
  const star=(x,y,r,c=gold)=>path('M'+array(10,i=>point(x,y,r*(i%2?.46:1),-PI/2+i*PI/5).join(' ')).join('L')+'Z',c,1,c);
  const key=(...items)=>items.join('|');
  const feedback=(ui,ok,msg)=>ui.note(msg,ok?'ok':'try');
  const toggle=(items,id)=>items.includes(id)?items.filter(i=>i!==id):[...items,id];
  const equal=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i));
  const next=(s,init,total)=>Object.assign(s,init((s.i+1)%total));
  const reset=(s,init)=>Object.assign(s,init(s.i));
  const story=(id,title,goal,init,render)=>D.add(id,{title,goal,init:()=>init(0),render});


  // Mixing is reversible one pour at a time. The colors preserve the order
  // of the pours so the learner can see several ways to make the same drink.
  const drinks=[[2,3,10],[1,3,12],[3,2,15],[2,1,12]];
  const mixStart=i=>({i,pours:[],check:false});
  story('kitchen','Punch counter',
    'Tap the juice or water to pour one scoop. Match both the order size and the recipe. You can undo a pour.',
    mixStart,(s,u)=>{
      const [a,b,n]=drinks[s.i],juice=s.pours.filter(v=>v===1).length,water=s.pours.length-juice;
      const pour=v=>{if(s.pours.length<n){s.pours.push(v);s.check=false}};
      const full=s.pours.length===n,good=full&&juice*b===water*a;
      const jug=(x,name,count,c)=>box(x,32,76,109,floor,13,line)+circle(x+38,69,23,c)+
        path(`M${x+30} 70l8 -14 8 14a8 8 0 1 1 -16 0`,ink,1,ink)+
        text(x+38,113,name,c)+text(x+38,131,'+ scoop',ice,12)+text(x+38,23,count+' scoops',c);
      const h=114/n;
      u.draw(jug(10,'Juice',juice,gold)+jug(234,'Water',water,blue)+
        path('M105 20V140H215V20',ice,2)+s.pours.map((v,i)=>box(109,137-h*(i+1),102,h-.8,v?gold:blue,1)).join('')+
        times(n,i=>bar(105,137-i*h,111,137-i*h,ice,1))+text(160,158,`${s.pours.length} of ${n}`),
        `Pitcher has ${juice} scoops of juice and ${water} of water. It holds ${n}.`,
        (x,y)=>{if(y>=24&&y<=148){if(x<94)pour(1);else if(x>226)pour(0)}},'tap');
      u.read(`Order ${s.i+1} · ${n} scoops in all. Mix ${a} ${a===1?'part':'parts'} juice with ${b} ${b===1?'part':'parts'} water.`);
      u.buttons([['+ Juice',()=>pour(1),null,full],['+ Water',()=>pour(0),null,full],['Undo',()=>{s.pours.pop();s.check=false},null,!s.pours.length]]);
      u.buttons([['Serve',()=>{s.check=true},null,!full],['Empty',()=>reset(s,mixStart)],['New order',()=>next(s,mixStart,drinks.length)]]);
      if(s.check)feedback(u,good,good?`Order served. ${n} ÷ (${a} + ${b}) = ${n/(a+b)} scoops per part. Your punch has ${juice} juice and ${water} water.`:
        `${juice*b>water*a?'Too much juice.':'Too much water.'} Divide ${n} by the number of parts, then count that many scoops for each part.`);
    });

  const cards=[[5,3,15],[4,5,8],[6,4,12],[3,5,9]];
  const cardStart=i=>({i,w:9,h:8,checked:''});
  story('scale','Moon poster',
    'Drag the corner of the large poster or adjust its size. Hit the requested width while keeping the planet round.',
    cardStart,(s,u)=>{
      const [a,b,width]=cards[s.i],factor=width/a,k=key(s.w,s.h),ok=s.w===width&&s.h*a===b*s.w;
      const poster=(x,y,w,h,c)=>{
        const cx=x+w/2,cy=y+h/2,rx=w*min(a,b)*.31/a,ry=h*min(a,b)*.31/b;
        return box(x,y,w,h,floor,4,c)+`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/>`+
          bar(cx-w*.37,cy+h*.14,cx+w*.37,cy-h*.14,ink,4)+bar(cx-w*.37,cy+h*.14,cx+w*.37,cy-h*.14,gold,2)+
          star(x+w*.81,y+h*.2,min(w,h)*.09);
      };
      u.draw(poster(55-4*a,79-4*b,8*a,8*b,blue)+text(55,23,'Original',blue)+text(55,153,`${a} × ${b} cm`)+
        poster(151,11,8*s.w,8*s.h,mint)+circle(151+8*s.w,11+8*s.h,6,gold,ink,1.5)+text(220,156,`Copy ${s.w} × ${s.h} cm`,mint),
        `Original ${a} by ${b} cm. Your copy ${s.w} by ${s.h} cm.`,
        (x,y)=>{if(x>125){s.w=clamp(round((x-151)/8),3,18);s.h=clamp(round((y-11)/8),3,16)}});
      u.read(`Make the copy ${width} cm wide. The original is ${a} cm wide and ${b} cm tall.`);
      u.slider('w','Width',3,18,1,' cm');
      u.slider('h','Height',3,16,1,' cm');
      u.buttons([['Hang poster',()=>{s.checked=k}],['New card',()=>next(s,cardStart,cards.length)]]);
      if(s.checked===k)feedback(u,ok,ok?`A round planet. Both lengths grew by ${factor}, and the area grew by ${factor} × ${factor} = ${factor*factor}.`:
        s.w!==width?`Set the width to ${width} cm first.`:`The copy is ${s.h*a>b*s.w?'too tall':'too short'}. The height must grow by the same factor as the width.`);
    });

  const relayStart=i=>({i,runners:4,leg:6,pass:2,guess:null,mark:'',t:0});
  story('arena','Baton run',
    'Set a relay pace and predict the full time. Launch the team to see when the baton changes hands.',
    relayStart,(s,u)=>{
      const {runners:n,leg,pass,guess}=s,total=n*leg+(n-1)*pass,k=key(n,leg,pass,guess);
      const t=s.mark===k?s.t:0,elapsed=t*total,section=leg+pass,index=min(n-1,Math.floor(elapsed/section));
      const local=elapsed-index*section,changing=local>=leg&&t<1;
      const x=i=>22+276*i/n,baton=x(index+min(1,local/leg)),color=i=>i%2?blue:mint;
      u.draw(box(11,42,298,79,floor,20)+times(n,i=>bar(x(i)+4,86,x(i+1)-4,86,color(i),6)+
        text((x(i)+x(i+1))/2,66,'Leg '+(i+1),color(i),12))+
        times(n-1,i=>circle(x(i+1),86,6,t>0&&elapsed>=(i+1)*section?gold:ink,gold,2))+
        bar(baton-4,97,baton+4,73,ice,7)+bar(baton-4,97,baton+4,73,gold,4)+
        text(160,24,t===1?'Finish':changing?'Passing the baton':t?'Running leg '+(index+1):'Ready',gold,15)+
        text(160,146,t?`${elapsed.toFixed(1)} seconds`:'Clock starts at zero'),
        `${n} runners, ${leg} seconds each. ${pass} seconds per pass. ${t===1?'Finished after '+total+' seconds.':''}`);
      u.slider('runners','Runners',2,6);
      u.slider('leg','Time per leg',4,15,1,' s');
      u.slider('pass','Time per pass',1,5,1,' s');
      u.number('guess','Your prediction',' s');
      u.animate('Run the relay',v=>{s.t=v;s.mark=k},3.8);
      if(t===1)feedback(u,guess===total,`${guess===total?'Right on time. ':guess==null?'Try predicting the next race. ':'Count the gaps between runners. '}${n} legs and ${n-1} passes took ${n} × ${leg} + ${n-1} × ${pass} = ${total} seconds.`);
    });

  const shuttles=[[6,10,9,12,49],[8,12,6,13,51],[5,15,10,9,45],[9,8,7,8,53]];
  const tripStart=i=>({i,leave:12,checked:null});
  const minute=value=>value<60?'17:'+String(value).padStart(2,'0'):'18:'+String(value-60).padStart(2,'0');
  story('clocks','Last shuttle',
    'Pick the latest time to leave home and still make the show. You may board if you reach the stop exactly at departure.',
    tripStart,(s,u)=>{
      const [walk,gap,first,ride,show]=shuttles[s.i],at=s.leave+walk,bus=first+max(0,ceil((at-first)/gap))*gap,arrive=bus+ride;
      const x=t=>16+4.8*t,done=s.checked===s.leave,ok=arrive<=show&&arrive+gap>show&&at===bus;
      const label=done?'Arrive '+minute(arrive):'Reach stop '+minute(at);
      u.draw(text(160,20,'Shuttle departures',blue)+bar(x(0),60,x(60),60,line,3)+
        times(1+Math.floor((60-first)/gap),i=>{
          const m=first+i*gap,c=done&&m===bus?mint:blue;
          return circle(x(m),60,5,c)+text(x(m),44,minute(m).slice(3),c,12);
        })+text(23,83,'17:00',blue,12)+text(297,83,'18:00',blue,12)+
        bar(x(show),89,x(show),130,rose,3)+text(x(show),148,'Show',rose)+
        bar(x(s.leave),108,x(at),108,gold,5)+circle(x(s.leave),108,6,gold)+circle(x(at),108,5,ice)+
        text(103,150,label,gold),`Leave ${minute(s.leave)}, reach stop ${minute(at)}. Show at ${minute(show)}.`,
        x=>{s.leave=clamp(round((x-16)/4.8),0,44)});
      u.read(`Walk ${walk} min. Shuttles start at ${minute(first)}, every ${gap} min. Ride ${ride} min. Show at ${minute(show)}.`);
      u.slider('leave','Minutes past 17:00',0,44,1,' min');
      u.buttons([['Leave at '+minute(s.leave),()=>{s.checked=s.leave}],['New trip',()=>next(s,tripStart,shuttles.length)]]);
      if(done)feedback(u,ok,`Bus at ${minute(bus)}. Arrival ${minute(arrive)}. `+(ok?'That is the last bus that works, and you reached it just in time.':
        arrive>show?'Too late. Aim for an earlier shuttle.':at<bus?'You still have time to wait at home.':'A later shuttle can make it too.'));
    });

  const offers=[[7,16,3,19],[6,14,3,14],[8,19,3,31],[5,13,4,12]];
  const shopStart=i=>({i,packs:1,singles:2,checked:''});
  story('market','Souvenir stall',
    'Get enough badges for your crew with the fewest tokens. Extra badges are fine. Try a pack in place of the last few singles.',
    shopStart,(s,u)=>{
      const [size,price,unit,n]=offers[s.i],count=s.packs*size+s.singles,cost=s.packs*price+s.singles*unit;
      const bulk=Math.floor(n/size),best=bulk*price+min(price,(n%size)*unit),k=key(count,cost);
      const pack=i=>box(12+i*49,24,41,48,floor,6,blue)+star(32+i*49,40,9,gold)+text(32+i*49,64,'× '+size,ice,12);
      u.draw(bar(12,76,306,76,line,2)+bar(12,117,306,117,line,2)+times(s.packs,pack)+times(s.singles,i=>circle(24+i*29,103,11,gold)+star(24+i*29,103,6,ink))+
        text(78,151,`${count} / ${n} badges`,count>=n?mint:gold)+text(235,151,cost+' tokens',blue),
        `${s.packs} packs and ${s.singles} loose badges. ${count} badges, ${cost} tokens.`);
      u.read(`Need ${n} badges. A pack of ${size} costs ${price} tokens. One loose badge costs ${unit}.`);
      u.slider('packs','Packs',0,6);
      u.slider('singles','Singles',0,10);
      u.buttons([['Check basket',()=>{s.checked=k}],['New offer',()=>next(s,shopStart,offers.length)]]);
      if(s.checked===k){
        const ok=count>=n&&cost===best;
        feedback(u,ok,ok?`Lowest price. After ${bulk} packs, the last ${n%size} singles cost ${(n%size)*unit} tokens. One more pack costs ${price}.`:
          count<n?`Still short by ${n-count}. Add enough badges first.`:'The order is covered, but it can cost less. Compare one fewer pack plus singles with replacing the singles by a pack.');
      }
    });


  const visits=[[2,4],[3,5],[1,3],[4,6]];
  const seatStart=i=>({i,cursor:1,selected:[],check:false});
  story('samples','Theatre survey',
    'Tap seats to invite a sample. Start where the draw tells you and make the same jump each time. Rows continue left to right.',
    seatStart,(s,u)=>{
      const [first,step]=visits[s.i],target=[];
      for(let j=first;j<=24;j+=step)target.push(j);
      const choose=value=>{s.cursor=value;s.selected=toggle(s.selected,value);s.check=false};
      const chairs=times(24,i=>{
        const x=20+(i%8)*40,y=28+Math.floor(i/8)*53,n=i+1,active=s.selected.includes(n);
        return box(x-17,y-20,34,40,active?mint:floor,7,s.cursor===n?gold:line)+
          bar(x-11,y+12,x+11,y+12,active?ink:line,3)+text(x,y+3,n,active?ink:ice,14);
      });
      u.draw(chairs,'Selected seats '+(s.selected.join(', ')||'none')+'. Gold outline on seat '+s.cursor+'.',(x,y)=>{
        const col=Math.floor(x/40),row=round((y-28)/53);
        if(col>=0&&col<8&&row>=0&&row<3)choose(1+8*row+col);
      },'tap');
      u.read(`Start at ${first}. Add ${step} each time. The last seat is 24. Invited so far · ${s.selected.length}.`);
      u.slider('cursor','Seat selector',1,24);
      u.buttons([[s.selected.includes(s.cursor)?'Remove seat':'Invite seat',()=>choose(s.cursor)],['Check list',()=>{s.check=true}],['New draw',()=>next(s,seatStart,visits.length)]]);
      if(s.check){
        const ok=equal(s.selected,target),chosen=s.selected.slice().sort((a,b)=>a-b);
        const i=target.findIndex((value,j)=>chosen[j]!==value);
        feedback(u,ok,ok?`All ${target.length} seats match. The next jump would reach ${target[target.length-1]+step}, beyond the last seat.`:
          i===0?'Check the starting seat.':i===-1?'You have an extra seat at the end.':`Check the jump after seat ${target[i-1]}. Every jump must add ${step}.`);
      }
    });

  const crowds=[[42,30,36,45,24,30,48],[18,33,39,21,42,27,36],[45,24,18,30,48,36,39]];
  const gateStart=i=>({i,n:3,guess:null,check:null,errors:[]});
  story('forecast','Open the next gate',
    'Predict the next crowd with the mean of the latest three days. Open the gate to compare your forecast with the real count.',
    gateStart,(s,u)=>{
      const counts=crowds[s.i],events=counts.slice(0,s.n),recent=events.slice(-3),mean=sum(recent)/3;
      const seen=s.check!==null&&s.check===s.guess,valid=seen&&s.guess===mean,revealed=valid?s.n+1:s.n;
      const bars=times(counts.length,i=>{
        const x=15+i*42,c=i<s.n-3?line:i<s.n?mint:gold;
        if(i>=revealed)return box(x,31,29,92,floor,4,line)+text(x+14,83,i===s.n?'?':'·',c);
        const h=counts[i]*1.9;
        return box(x,123-h,29,h,c,4)+text(x+14,114-h,counts[i],c);
      });
      u.draw(bars+bar(10,124,307,124,line)+text(160,151,valid?'Gold is the actual count':'Use the three green days',valid?gold:mint),
        `Known gate counts ${events.join(', ')}.${valid?' Actual next count '+counts[s.n]+'.':''}`);
      u.read(`Days ${s.n-2} to ${s.n} · ${recent.join(', ')}. Predict day ${s.n+1}.`);
      u.number('guess','Your forecast');
      u.buttons([['Open gate',()=>{s.check=s.guess},null,s.guess===null]]);
      if(!seen)return;
      const error=abs(mean-counts[s.n]),last=counts.length===s.n+1;
      if(!valid){u.note('Use only the last three counts. Add them, then divide by three.','try');return}
      const errors=s.errors.concat(error);
      u.note(`Forecast ${mean}, actual ${counts[s.n]}, absolute error ${error}. `+
        (last?`Across ${errors.length} days your mean absolute error was ${sum(errors)/errors.length}.`:'A correct calculation can still miss the crowd.'),'ok');
      u.buttons([[last?'New week':'Next day',()=>{
        if(last)next(s,gateStart,crowds.length);
        else{s.errors=errors;s.n++;s.check=s.guess=null}
      }]]);
    });

  const goals=[30,60,20,70];
  const wheelStart=i=>({i,gold:[],cursor:1,round:0,spins:[],t:0});
  story('arcade','Paint a prize wheel',
    'Tap slices to paint or erase gold. Match the target chance, then simulate twenty fair spins. Each slice has the same size.',
    wheelStart,(s,u)=>{
      const change=index=>{s.gold=toggle(s.gold,index);s.cursor=index+1;s.spins=[];s.t=0};
      const col=i=>s.gold.includes(i)?gold:blue,at=(i,r)=>point(88,84,r,(i-2.5)*tau/10);
      const wheel=times(10,i=>{
        const a=at(i,75),b=at(i+1,75),pos=at(i+.5,56);
        return path(`M88 84L${a.join(' ')}A75 75 0 0 1 ${b.join(' ')}Z`,ink,2,col(i))+
          (i+1===s.cursor?circle(...pos,13,'none',ink,2):'')+text(pos[0],pos[1]+4,i+1,ink,12);
      });
      const drawn=Math.floor(s.t*20),results=s.spins.slice(0,drawn),hits=results.filter(r=>s.gold.includes(r)).length;
      const tip=at(drawn?results[results.length-1]+.5:.5,32);
      u.draw(wheel+bar(88,84,...tip,ink,5)+circle(88,84,7,mint,ink,2)+
        text(244,26,`Target ${goals[s.i]}%`,gold,15)+text(244,48,'Spin results',ice)+
        times(20,i=>circle(196+24*(i%5),68+19*Math.floor(i/5),6,i<drawn?col(results[i]):floor))+
        text(244,154,`${hits} gold in ${drawn}`,ice),
        `Gold slices ${s.gold.map(i=>i+1).join(', ')||'none'}. ${hits} gold outcomes in ${drawn}.`,(x,y)=>{
          if(Math.hypot(x-88,y-84)>78||Math.hypot(x-88,y-84)<6)return;
          change(Math.floor(((Math.atan2(y-84,x-88)+PI/2+tau)%tau)*10/tau));
        },'tap');
      u.read(`Target ${goals[s.i]}% gold. You painted ${s.gold.length} of 10 equal slices.`);
      u.slider('cursor','Slice selector',1,10);
      u.buttons([['Toggle slice',()=>change(s.cursor-1)],['New target',()=>next(s,wheelStart,goals.length)]]);
      u.animate('Spin twenty times',t=>{
        if(!s.spins.length||s.t===1||t<s.t){
          const random=window.Gen.rng(481,'frontier-prize',s.round++);
          s.spins=array(20,()=>random.int(0,9));
        }
        s.t=t;
      },2.5);
      if(s.t===1){
        const rate=s.gold.length*10,ok=rate===goals[s.i];
        feedback(u,ok,`${ok?'Target met. ':'Repaint and try again. '}The wheel gives ${rate}% gold. This sample gave ${hits} ÷ 20 × 100 = ${5*hits}%. Random results can vary.`);
      }
    });

  const batches=[
    {target:40,limit:3,bias:2,parts:[43,36,40,44,37]},
    {target:60,limit:4,bias:-3,parts:[55,64,56,68,63]},
    {target:35,limit:2,bias:4,parts:[34,38,33,32,37]}
  ];
  const checkStart=i=>({i,n:0,pick:null});
  story('quality','Inspection desk',
    'Use a reference part to correct a scanner with a fixed error. Sort the parts. A size exactly on the limit fits.',
    checkStart,(s,u)=>{
      const {target,limit,bias,parts}=batches[s.i],actual=parts[s.n],seen=actual+bias;
      const kind=actual<target-limit?0:actual>target+limit?2:1,ok=s.pick===kind;
      const readout=(x,n,what,c)=>box(x,25,136,112,floor,12,line)+text(x+68,50,what,c)+
        box(x+12,68,112,44,ink,6)+text(x+68,96,n+' mm',c,19)+bar(x+25,125,x+111,125,c,2);
      u.draw(readout(16,target+bias,'Reference',mint)+readout(168,seen,'Part '+(s.n+1),gold)+
        text(160,157,`${s.n+Number(ok)} of ${parts.length} sorted`),
        `Reference reads ${target+bias} millimeters. Part reads ${seen} millimeters.`);
      u.read(`Reference and target are both ${target} mm. The scanner reads ${target+bias} mm for the reference. Part reads ${seen} mm. Allow ${limit} mm either way.`);
      u.buttons(['Too short','Fits','Too long'].map((name,i)=>[name,()=>{s.pick=i},s.pick===i]));
      if(s.pick===null)return;
      const corrected=`${seen} ${bias>0?'−':'+'} ${abs(bias)} = ${actual} mm`;
      feedback(u,ok,ok?`Correct. ${corrected}. The accepted range is ${target-limit} to ${target+limit} mm.`:
        `The scanner reads ${abs(bias)} mm too ${bias>0?'high':'low'}. ${bias>0?'Subtract':'Add'} that amount before checking the limits.`);
      if(ok){
        const last=s.n+1===parts.length;
        u.buttons([[last?'Next batch':'Next part',()=>{if(last)next(s,checkStart,batches.length);else{s.n++;s.pick=null}}]]);
      }
    });

  const trials=[[8,4],[10,5],[6,3]];
  const trialStart=i=>({i,first:1,tested:null});
  story('trials','Controller rematch',
    'Everyone tries both pads. The second turn earns a practice bonus. Run the test, then balance who goes first to see what changes.',
    trialStart,(s,u)=>{
      const [n,bonus]=trials[s.i],count=s.first,base=30;
      const blueMean=base+bonus*(n-count)/n,goldMean=base+1+bonus*count/n;
      const tested=s.tested===count,ok=2*count===n;
      const orders=times(n,i=>{
        const x=160+(i-(n-1)/2)*29;
        return circle(x,42,11,i<count?blue:gold)+text(x,46,i<count?'B':'G',ink,12)+
          bar(x,56,x,63,line)+circle(x,77,11,i<count?gold:blue)+text(x,81,i<count?'G':'B',ink,12);
      });
      u.draw(text(160,18,'First pad')+orders+text(160,105,'Second pad')+
        box(11,119,144,38,floor,7)+box(165,119,144,38,floor,7)+text(83,143,'Blue mean '+(tested?blueMean:'?'),blue)+
        text(237,143,'Gold mean '+(tested?goldMean:'?'),gold),
        `${count} players start on blue and ${n-count} on gold.${tested?' Means are '+blueMean+' for blue and '+goldMean+' for gold.':''}`);
      u.read(`${n} racers, each with ${bonus} extra points on the second try. Change the order and compare the average scores.`);
      u.slider('first','Blue first',0,n);
      u.buttons([['Run test',()=>{s.tested=count}],['New group',()=>next(s,trialStart,trials.length)]]);
      if(tested)feedback(u,ok,ok?`The practice bonus is balanced. Gold’s one-point advantage shows in the means, ${goldMean} against ${blueMean}.`:
        `The ${count>n/2?'gold':'blue'} pad gets more second turns. Give each pad the same number of first turns for a fair comparison.`);
    });


  // The rover never moves on a turn. Replaying from the start after Undo
  // costs at most a handful of grid steps and leaves no stale collision state.
  const courses=[
    ['.......','.###.#.','...#.#.','##...#.','.....#.'],
    ['...#...','.###.#.','.#...##','...#...','.#...#.'],
    ['.#.....','.#.###.','...#...','#.##.#.','.....#.']
  ];
  const directions=[[1,0],[0,1],[-1,0],[0,-1]],headings=['east','south','west','north'];
  const roverStart=i=>({i,moves:[],blocked:false});
  story('robots','Pip’s maze',
    'Drive Pip to the star. A turn changes the direction of the nose. It takes a separate forward command to move.',
    roverStart,(s,u)=>{
      const map=courses[s.i],trail=[[0,4]];
      let x=0,y=4,d=0;
      for(const action of s.moves){
        if(action==='F'){x+=directions[d][0];y+=directions[d][1];trail.push([x,y])}
        else d=(d+(action==='R'?1:3))%4;
      }
      const won=x===6&&y===0,front=map[y+directions[d][1]]?.[x+directions[d][0]],limit=s.moves.length>=48;
      const move=command=>{
        s.blocked=command==='F'&&front!=='.';
        if(!s.blocked&&!won&&!limit)s.moves.push(command);
      };
      const cx=x=>64+x*32,cy=y=>20+y*32;
      const pathCells=times(5,r=>times(7,q=>{
        const a=cx(q)-15,b=cy(r)-15;
        return map[r][q]==='#'?box(a,b,30,30,line,5)+box(a,b,30,21,'#5a7797',5)+bar(a+6,b+6,a+23,b+6,blue,1):
          box(a,b,30,30,floor);
      }));
      const route=trail.length>1?path('M'+trail.map(([a,b])=>`${cx(a)} ${cy(b)}`).join('L'),mint,3):'';
      const pip=`<g transform="translate(${cx(x)} ${cy(y)}) rotate(${90*d})">`+
        box(-12,-12,19,24,blue,5,ink)+path('M-4 -8L14 0L-4 8Z',ink,1.5,gold)+circle(-7,0,2,ink)+'</g>';
      u.draw(pathCells+route+star(cx(6),cy(0),12)+pip,
        `Column ${x+1}, row ${y+1} from top, facing ${headings[d]}. Goal column 7 row 1. ${front==='.'?'Forward is clear.':'Blocked ahead.'}`);
      u.read(`Pip faces ${headings[d]}. ${s.moves.length} commands · ${s.moves.slice(-12).join(' ')||'Ready'}`);
      u.buttons([['Left',()=>move('L'),null,won||limit],['Forward',()=>move('F'),null,won||limit],['Right',()=>move('R'),null,won||limit]]);
      u.buttons([['Undo',()=>{s.moves.pop();s.blocked=false},null,!s.moves.length],['Start over',()=>reset(s,roverStart)],['New maze',()=>next(s,roverStart,courses.length)]]);
      if(won)u.note(`Pip made it in ${trail.length-1} moves and ${s.moves.length-trail.length+1} turns. Can you do it with fewer commands?`,'ok');
      else if(limit||s.blocked)u.note(limit?'The program has 48 commands. Undo a few or start the route again.':'Blocked ahead. Turn, then try a forward command.','try');
    });

  const flags=[[4,5,1],[5,3,0],[3,6,1],[6,4,1]];
  const loopStart=i=>({i,rows:2,cols:3,stagger:0,guess:null,t:0,mark:''});
  story('loops','Pattern printer',
    'Program two loops to copy the flag. Choose rows, marks per row and whether every other row shifts. Predict the number of marks before printing.',
    loopStart,(s,u)=>{
      const [r,c,d]=flags[s.i],k=key(s.rows,s.cols,s.stagger,s.guess);
      const t=s.mark===k?s.t:0,n=s.rows*s.cols;
      const print=(x,rows,cols,alt,limit,color)=>{
        const margin=x+73-(cols-1)*10-alt*5;
        return box(x,30,146,131,floor,8,line)+times(rows,i=>times(cols,j=>{
          const on=i*cols+j<limit;
          return circle(margin+20*j+alt*10*(i%2),95-(rows-1)*10+20*i,6,on?color:ink,on?color:line,1);
        }));
      };
      u.draw(text(81,19,'Target',mint)+text(239,19,'Printer',gold)+
        print(8,r,c,d,r*c,mint)+print(166,s.rows,s.cols,s.stagger,Math.floor(t*n),gold),
        `Target ${r} rows of ${c}, ${d?'shifted':'straight'}. Your settings ${s.rows} rows of ${s.cols}, ${s.stagger?'shifted':'straight'}.`);
      u.slider('rows','Outer loop rows',2,6);
      u.slider('cols','Inner loop marks',2,6);
      u.buttons([['Straight',()=>{s.stagger=0},!s.stagger],['Shift alternate rows',()=>{s.stagger=1},!!s.stagger]]);
      u.number('guess','Your total marks');
      u.animate('Print flag',t=>{s.t=t;s.mark=k},2.3);
      if(t===1){
        const layout=r===s.rows&&c===s.cols&&d===s.stagger;
        feedback(u,layout&&s.guess===n,layout?(s.guess===n?
          `A match. ${r} outer passes each run ${c} inner steps, so you printed ${n} marks.`:
          'The layout matches. Predict the total by multiplying the two loop counts and print again.'):
          r!==s.rows?'Adjust the outer loop to match the number of rows.':c!==s.cols?'Adjust the number of marks in each row.':'Check the sideways shift on the second row.');
      }
      u.buttons([['New flag',()=>next(s,loopStart,flags.length)]]);
    });

  const rushes=[[3,2,4,1,2,4],[4,4,1,3,2,2],[2,3,4,2,5,2]];
  const rushStart=i=>({i,turns:[]});
  story('queues','Gate rush',
    'Serve two visitors per booth per round after arrivals. End each round with at most three waiting. Clear the line by the end.',
    rushStart,(s,u)=>{
      const arrivals=rushes[s.i],at=s.turns.length,extras=sum(arrivals)/2-arrivals.length;
      let waiting=0,spare=extras;
      s.turns.forEach((n,i)=>{waiting=max(0,waiting+arrivals[i]-n*2);spare-=n-1});
      const end=at===arrivals.length,fail=waiting>3,stop=end||fail;
      u.draw(text(160,18,'Arrivals per round')+times(arrivals.length,i=>{
        const x=29+i*52,h=arrivals[i]*11,c=i===at?gold:i<at?line:blue;
        return box(x-17,97-h,34,h,c)+text(x,90-h,arrivals[i],c)+
          (i===at?bar(x-16,103,x+16,103,gold,3):'');
      })+text(69,138,'Waiting '+waiting,waiting>3?rose:ice)+times(waiting,i=>circle(140+i*24,131,9,i<3?mint:rose)),
        `Arrivals ${arrivals.join(', ')}. ${waiting} waiting. You can open the extra booth for ${spare} more rounds.`);
      u.read((end?'Last round complete':`Round ${at+1} · ${arrivals[at]} join ${waiting} waiting`)+`. Extra booth rounds left · ${spare}.`);
      u.buttons([['One booth',()=>s.turns.push(1),null,stop],['Both booths',()=>s.turns.push(2),null,stop||!spare]]);
      u.buttons([['Undo',()=>s.turns.pop(),null,!at],['Restart',()=>reset(s,rushStart)],['New rush',()=>next(s,rushStart,rushes.length)]]);
      if(stop)feedback(u,end&&!waiting,fail?'The waiting area is over the limit. Undo and move a second booth to a busier round.':
        waiting?'The last round left people waiting. Save the spare booth for a round when four or more need service.':
        `Gate cleared. You served all ${sum(arrivals)} visitors with only ${extras} extra booth rounds.`);
    });

  const patterns=[
    [1,2,8,9,10,11,17,18,19,26,27,34,35],
    [0,1,8,10,16,17,18,19,24,26,32,33],
    [3,10,11,17,18,19,24,26,27,33,35]
  ];
  const mirrorStart=i=>({i,x:5,y:1,marks:[],checked:false});
  story('pixels','Mirror mosaic',
    'Reflect the blue pixels into the right half. Tap squares to paint them, or move the outline and toggle the selected pixel.',
    mirrorStart,(s,u)=>{
      const left=patterns[s.i],wanted=left.map(n=>8*Math.floor(n/8)+7-n%8);
      const change=(x,y)=>{
        if(x<5||x>8||y<1||y>5)return;
        s.x=x;s.y=y;s.marks=toggle(s.marks,8*(y-1)+x-1);s.checked=false;
      };
      const map=times(5,r=>text(20,30+r*29,r+1,blue)+times(8,c=>{
        const id=r*8+c,cur=c===s.x-1&&r===s.y-1;
        return box(40+30*c,12+29*r,27,26,left.includes(id)?blue:s.marks.includes(id)?mint:floor,4,cur?gold:line)+
          (cur?box(42+30*c,14+29*r,23,22,'none',2,gold):'');
      }));
      const cells=ns=>ns.map(v=>`${v%8+1},${1+Math.floor(v/8)}`).join(' · ');
      u.draw(map+bar(158.5,8,158.5,159,gold,2),
        `Blue column and row pairs ${cells(left)}. Your pairs ${cells(s.marks)||'none'}.`,
        (x,y)=>change(Math.floor((x-40)/30)+1,Math.floor((y-12)/29)+1),'tap');
      u.slider('x','Column',5,8);
      u.slider('y','Row',1,5);
      u.buttons([['Toggle pixel',()=>change(s.x,s.y)],['Check mirror',()=>{s.checked=true}],['New picture',()=>next(s,mirrorStart,patterns.length)]]);
      if(s.checked){
        const ok=equal(s.marks,wanted);
        const miss=wanted.find(n=>!s.marks.includes(n))??s.marks.find(n=>!wanted.includes(n));
        feedback(u,ok,ok?'The picture is symmetric. Each pair of columns adds to nine, and the row stays the same.':
          `Check row ${Math.floor(miss/8)+1}. Count the same distance from the gold line on each side.`);
      }
    });

  const manifests=[
    [['Pier','Sun',3],['Park','Star',5],['Pier','Star',2],['Pier','Sun',4]],
    [['Park','Star',4],['Pier','Sun',5],['Park','Sun',3],['Pier','Star',2]],
    [['Park','Sun',3],['Pier','Star',5],['Park','Star',2],['Pier','Sun',2]]
  ];
  const manifestStart=i=>({i,rows:[],guess:null,check:''});
  story('tables','Pack the order',
    'Pick every row for the requested stall. Match the kit names to the supply list, then enter the total number of pieces to pack.',
    manifestStart,(s,u)=>{
      const stall=s.i===1?'Park':'Pier',data=manifests[s.i],sizes={Sun:3+s.i,Star:7+s.i};
      const wanted=data.flatMap((v,i)=>v[0]===stall?[i]:[]),total=sum(wanted.map(i=>data[i][2]*sizes[data[i][1]]));
      const change=i=>{s.rows=toggle(s.rows,i);s.check=''};
      const header=['Row','Stall','Kit','Count'].map((v,i)=>text(43+i*78,18,v,blue)).join('');
      const rows=data.map(([place,name,n],i)=>{
        const active=s.rows.includes(i);
        return box(6,26+35*i,308,32,active?'#15463f':floor,5,active?mint:line)+
          [String.fromCharCode(65+i),place,name,n].map((v,j)=>text(43+78*j,47+35*i,v,active?mint:ice)).join('');
      }).join('');
      u.draw(header+rows,data.map((v,i)=>`Row ${String.fromCharCode(65+i)} ${v.join(' ')} kits.`).join(' '),
        (x,y)=>{const i=Math.floor((y-26)/35);if(i>=0&&i<4)change(i)},'tap');
      u.read(`Pack for ${stall}. Each Star kit has ${sizes.Star} pieces and each Sun kit has ${sizes.Sun}.`);
      u.buttons(data.map((v,i)=>['Row '+String.fromCharCode(65+i),()=>change(i),s.rows.includes(i)]));
      u.number('guess','Pieces to pack');
      const k=key(s.rows,s.guess);
      u.buttons([['Seal box',()=>{s.check=k}],['Next order',()=>next(s,manifestStart,manifests.length)]]);
      if(s.check===k){
        const matched=equal(wanted,s.rows),ok=matched&&s.guess===total;
        feedback(u,ok,ok?`Packed for ${stall}. ${wanted.map(i=>`${data[i][2]} × ${sizes[data[i][1]]}`).join(' + ')} = ${total} pieces.`:
          !matched?`Select all and only the rows labeled ${stall}.`:'The rows match. Multiply each count by the size of its own kit before you add.');
      }
    });

})(window.MCDiscovery);
