/* Independent experiments for the workshop, instrument and transport routes.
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

  // The pitch radii are proportional to tooth counts. Every contact has
  // matching tangential travel, even while the middle wheel changes size.
  function cog(x,y,r,n,phase,c){
    const at=(a,d)=>[x+d*cos(TAU*(a/n+phase)),y+d*sin(TAU*(a/n+phase))];
    const rim=Array.from({length:n},(_,i)=>[[i-.5,r-2.2],[i-.28,r-2.2],[i-.2,r+2.2],[i+.2,r+2.2],[i+.28,r-2.2]].map(([a,d])=>at(a,d))).flat();
    return poly(rim,c+'42',c,1.4)+ring(x,y,.69*r,c,1.3)+
      many(4,i=>line(x,y,...at(i*n/4,.67*r),c,2.5))+line(x,y,...at(0,.86*r),ink,3.5)+dot(x,y,4.3,dark)+dot(x,y,2,c);
  }
  D.add('gears',{
    title:'Fit the idler',
    goal:'The driver turns at 40 rpm. Get 20 rpm at the gold wheel and put its center on the post 72 units away. One tooth adds one radius unit.',
    init:()=>({middle:14,out:30}),
    render(s,u){
      const {middle:m,out:b}=s,v=trial(s,[m,b]),a=12,r=1.79,y=82,x=30,z=x+r*(a+2*m+b),post=x+72*r;
      const speed=40*a/b,gap=a+2*m+b,ok=speed===20&&gap===72,t=v.t;
      u.draw(txt(12,17,'Drive 40 rpm',mint,'start')+txt(307,17,'Output '+f(speed)+' rpm',gold,'end')+
        line(post,26,post,139,ink,1.5,true)+ring(post,y,6,ink)+
        cog(x,y,a*r,a,t,mint)+cog(x+r*(a+m),y,m*r,m,(.5-a*t)/m,violet)+cog(z,y,b*r,b,a*t/b,gold)+
        line(x,y+28,x,147)+line(z,y+7,z,147)+line(x,147,z,147,ok?mint:gold,1.5)+
        txt(160,162,'Center spacing '+gap+' units'),
        `Driver 12 teeth at 40 rpm. Idler ${m}, output ${b} teeth at ${f(speed)} rpm. Spacing ${gap} units.`);
      u.slider('middle','Idler teeth',12,24,2);
      u.slider('out','Output teeth',16,32,2);
      u.animate('Turn the driver once',v.run,1.5);
      u.read('The idler touches both outer wheels. Its radius counts twice in the spacing but cancels out of the speed ratio.');
      u.note(ok?'Both constraints work. Change just the idler and see which reading stays put.':
        speed!==20?'First tune the gold wheel. More output teeth mean fewer turns.':
        gap<72?'Speed is right. Try a larger idler to reach the post.':'Speed is right. A smaller idler moves the shaft inward.',ok?'ok':'try');
    }
  });

  D.add('trusses',{
    title:'Brace the bay',
    goal:'Drag the gold corner to make a bay wider than it is tall. Match both the brace length and the target area.',
    init:()=>({width:9,height:6,small:false}),
    render(s,u){
      const a=s.width,b=s.height,x=53+11*a,y=136-11*b,d=Math.hypot(a,b),goal=s.small?10:13,area=s.small?48:60;
      const ok=a>b&&d===goal&&a*b===area;
      u.draw(many(16,i=>line(53+11*i,26,53+11*i,136,grid,1))+many(11,i=>line(53,26+11*i,218,26+11*i,grid,1))+
        box(53,y,11*a,11*b,mint+'26',mint,1)+line(53,136,x,y,gold,3.3)+dot(x,y,7,gold)+
        txt(136,156,a+' cm',mint)+txt(23,82,b+' cm',mint)+
        txt(269,41,'Brace',ink)+txt(269,63,f(d)+' cm',gold)+txt(269,97,'Area')+txt(269,119,a*b+' cm²',mint)+
        txt(160,16,`Target ${goal} cm and ${area} cm²`),
        `Width ${a}, height ${b}, diagonal ${f(d)} cm, area ${a*b} cm². Target brace ${goal} cm, area ${area} cm².`,
        (px,py)=>{s.width=clamp(3,round((px-53)/11),15);s.height=clamp(2,round((136-py)/11),10)});
      u.slider('width','Width',3,15,1,' cm');u.slider('height','Height',2,10,1,' cm');
      u.buttons([[s.small?'Long brace':'Short brace',()=>{s.small=!s.small}]]);
      u.read(`The two side squares sum to ${a*a+b*b}. A ${goal} cm brace needs a sum of ${goal*goal}.`);
      u.note(ok?'The corners fit. Both the area and the sum of squares match.':
        a<=b?'Make the horizontal side the longer one.':a*b!==area?'Try factor pairs of '+area+' for the two sides.':'Area matches. Keep it fixed and try another factor pair.',ok?'ok':'try');
    }
  });

  D.add('hydraulics',{
    title:'Raise the model stage',
    goal:'An ideal lift gets a 15 N push. Deliver 45 N and raise the wide side exactly 3 cm. Run the lift to test both conditions.',
    init:()=>({area:6,stroke:5}),
    render(s,u){
      const a=s.area,d=s.stroke,run=trial(s,[a,d]),x=73,y=235,t=run.t;
      const rise=d*a/12,force=15*12/a,ok=t===1&&force===45&&rise===3;
      const chamber=(cx,area,top,c)=>box(cx-area*3,top,6*area,136-top,blue+'57',blue,0)+
        path(`M${cx-area*3} 27V136H${cx+area*3}V27`,ink,2)+box(cx-area*3,top-4,6*area,7,c)+
        line(cx,top-22,cx,top-5,c,4)+line(cx-22,top-22,cx+22,top-22,c,5);
      u.draw(line(x,131,y,131,blue,8)+chamber(x,a,51+d*t*5,mint)+chamber(y,12,111-rise*t*5,gold)+
        txt(x,17,'15 N in',mint)+txt(y,17,f(force)+' N out',gold)+txt(154,62,'Rise')+txt(154,84,f(rise*t)+' cm',gold)+
        txt(x,158,a+' cm²')+txt(y,158,'12 cm²'),
        `Input area ${a} cm² travels ${f(d*t)} cm. Output area 12 cm² rises ${f(rise*t)} cm and delivers ${f(force)} N.`);
      u.slider('area','Input area',2,8,1,' cm²');u.slider('stroke','Travel',2,12,1,' cm');
      u.animate('Run the lift',run.run,2.2);
      u.read(`Full stroke volume is ${a*d} mL. The output face must receive the same volume.`);
      u.note(ok?'Tripling the force divides the travel by three. Both targets are met.':
        !t?'Set a face area and a stroke, then run the lift.':t<1?'The blue liquid is moving between chambers.':
        force!==45?'Work on force first. Compare the two face areas.':'Force matches. Change the stroke to adjust travel.',ok?'ok':'try');
    }
  });

  D.add('motors',{
    title:'Shape a motor run',
    goal:'Start at rest, speed up evenly, then hold that speed. Find settings that make exactly 72 turns in 8 seconds. Run the motor to check.',
    init:()=>({rate:9,ramp:3}),
    render(s,u){
      const r=s.rate,d=s.ramp,run=trial(s,[r,d]),t=run.t*8,v=r*min(t/d,1);
      const turns=t<d?r*t*t/(2*d):r*(t-d/2),ok=t===8&&turns===72;
      const X=a=>23+22*a,Y=b=>131-5.5*b;
      u.draw(line(23,28,23,131,ink)+line(23,131,X(8),131,ink)+
        poly([[23,131],[X(d),Y(r)],[X(8),Y(r)],[X(8),131]],mint+'28',mint)+
        line(X(t),131,X(t),Y(v),gold,2)+dot(X(t),Y(v),5,gold)+
        txt(108,17,'Turns per second')+txt(23,151,'0')+txt(X(d),151,d+' s',mint)+txt(X(8),151,'8 s')+
        ring(260,69,32,blue,3)+line(260,69,260+27*cos(TAU*turns/12),69+27*sin(TAU*turns/12),gold,4)+
        txt(260,24,'Dial ÷ 12',blue)+txt(260,121,f(turns),gold)+txt(260,141,'turns'),
        `Ramp ${d} seconds to ${r} turns per second. At ${f(t)} seconds the motor has turned ${f(turns)} times.`);
      u.slider('ramp','Ramp time',2,6,1,' s');u.slider('rate','Top rate',6,16,1,' r/s');
      u.animate('Run the motor',run.run,4);
      u.read('The triangle and rectangle count the turns. The dial makes one rotation per twelve shaft turns.');
      u.note(ok?'The two areas add to 72. A longer ramp at the same final speed gives fewer turns.':
        t<8?'During the ramp the average rate is half the top rate.':
        turns<72?'Too few turns. Try a higher rate or shorten the ramp.':'Too many turns. Let the motor build speed more slowly.',ok?'ok':'try');
    }
  });

  const jobs=[2,3,4,7,8];
  D.add('assembly',{
    title:'Split the workbench',
    goal:'Two teams start together. Assign all five jobs so both teams can finish and then spend 3 minutes joining the parts by minute 15.',
    init:()=>({team:[0,0,0,0,0]}),
    render(s,u){
      const times=[0,0],change=i=>{s.team[i]=1-s.team[i]};
      const rows=jobs.map((duration,i)=>{
        const k=s.team[i],x=47+10*times[k],y=39+45*k;
        times[k]+=duration;
        return box(x,y,10*duration-1,31,k?gold:mint,dark,3)+txt(x+5*duration,y+21,duration,dark);
      }).join('');
      const end=max(...times)+3,ok=end<=15;
      u.draw(txt(160,18,'Minutes per job')+txt(19,60,'A',mint)+txt(19,105,'B',gold)+rows+
        line(167,28,167,126,ink,1.6,true)+txt(160,149,`Build ${max(...times)} + join 3 = ${end} min`,ok?mint:gold),
        `Team A takes ${times[0]} minutes. Team B takes ${times[1]}. Build and join finish at minute ${end}.`);
      u.buttons(jobs.map((d,i)=>[d+' min → '+(s.team[i]?'A':'B'),()=>change(i)]));
      u.read('Each button hands one job to the other team. The dotted line marks the latest time to start joining.');
      u.note(ok?'Both benches work for twelve minutes, so neither team waits.':'The longer row decides the finish. Move a job or trade two jobs to balance the rows.',ok?'ok':'try');
    }
  });

  // Instrument experiments
  D.add('solar',{
    title:'Size the science wings',
    goal:'Fit the fewest matched tile pairs that cover at least seven scans and the radio. Then run as many scans as those pairs can support.',
    init:()=>({pairs:3,scans:5,haze:50}),
    render(s,u){
      const light=3+2*s.haze/100,pair=6*light,gen=s.pairs*pair,load=15+s.scans*13;
      const needed=Math.ceil((7*13+15)/pair),ok=s.pairs===needed&&load<=gen&&gen-load<13;
      function wing(side){
        return many(8,i=>box(side<0?118-i*14:190+i*14,42,12,38,i<s.pairs?'#2c758c':dark,i<s.pairs?mint:grid,2));
      }
      u.draw(txt(160,18,`3 h full light + 2 h at ${s.haze}%`)+wing(-1)+wing(1)+box(136,36,48,52,gold)+
        dot(160,62,16,dark)+ring(160,62,10,blue,2.3)+
        txt(12,110,'Supply',mint,'start')+box(87,98,gen,14,mint)+
        txt(12,134,'Use',gold,'start')+box(87,122,15,14,violet)+box(102,122,13*s.scans,14,gold)+
        txt(160,159,`${gen} Wh in · ${load} Wh out`,gen>=load?mint:rose),
        `${s.pairs} pairs supply ${gen} Wh. ${s.scans} scans plus radio cost ${load} Wh. Each pair gives ${pair} Wh.`);
      u.slider('pairs','Tile pairs',1,8);u.slider('scans','Scans',1,14);
      u.buttons([25,50].map(p=>[p+'% haze light',()=>{s.haze=p},p===s.haze]));
      u.read(`One tile gives 3 W in full sun. The day equals ${light} full sun hours. The radio needs 15 Wh and each scan takes 13 Wh.`);
      u.note(ok?'You reached the science goal. The remaining energy cannot fund one more scan.':
        s.pairs<needed?'These tiles cannot support seven scans plus the radio.':
        s.pairs>needed?'Check whether fewer pairs could still support seven scans.':
        gen<load?'The scan count exceeds the energy available.':'There is enough energy for another full scan.',ok?'ok':'try');
    }
  });

  D.add('screens',{
    title:'Frame a film',
    goal:'Fill as much of a 128 by 80 screen as the film shape allows. Keep the entire film visible and make both horizontal borders equal.',
    init:()=>({width:96,top:16,wide:false}),
    render(s,u){
      const w=s.width,h=w*(s.wide?9/16:.5),a=s.top,b=80-a-h,p=1.44;
      const ok=w===128&&a===b,x=160-w*p/2,y=25+a*p;
      u.draw('<defs><clipPath id="workshop-mask">'+box(160-64*p,25,128*p,80*p,ink)+'</clipPath></defs>'+
        box(160-64*p,25,128*p,80*p,dark,blue)+'<g clip-path="url(#workshop-mask)">'+box(x,y,w*p,h*p,mint+'36',b<0||w>128?rose:mint)+
        line(x,y+6,x+w*p,y+6,mint,1.2,true)+line(x,y+h*p-6,x+w*p,y+h*p-6,mint,1.2,true)+
        poly([[150,y+h*p/2-9],[150,y+h*p/2+9],[171,y+h*p/2]],mint)+'</g>'+
        txt(160,16,`Film ${w} × ${h}`,mint)+txt(31,55,'Top')+txt(31,75,a,gold)+txt(288,87,'Below')+txt(288,107,b,b<0?rose:gold)+
        txt(160,160,w>128||b<0?'Frame clipped':'Screen 128 × 80',w>128||b<0?rose:blue),
        `Screen 128 by 80. Film ${w} by ${h} at offset ${a}. Space below ${b}.`,
        (_x,py)=>{s.top=clamp(0,round((py-25)/p-h/2),32)});
      u.slider('width','Film width',64,144,8);u.slider('top','Top border',0,32);
      u.buttons([['2 by 1',()=>{s.wide=false},!s.wide],['16 by 9',()=>{s.wide=true},s.wide]]);
      u.read('The blue outline is the display. Drag the film vertically. A negative lower gap means the film extends outside the screen.');
      u.note(ok?'The picture fills the width and sits exactly in the middle.':
        w>128?'The picture is too wide.':w<128?'Try increasing width before centering the picture.':
        b<a?'Move the film upward to add space below it.':'Move it downward to enlarge the top border.',ok?'ok':'try');
    }
  });

  D.add('optics',{
    title:'Bounce a beam',
    goal:'Slide the point of reflection along a mirror until the gold ray reaches the receiver. Switch the tower heights and try again.',
    init:()=>({run:25,swap:false}),
    render(s,u){
      const a=s.swap?10:20,b=30-a,k=s.run,X=40+4*k,Y=130-4*a,Z=130-4*b;
      const hit=(60-k)*a/k,ok=a*(60-k)===k*b;
      const endX=min(280,X+106*k/a),endY=130-(endX-X)*a/k;
      u.draw(line(40,130,280,130,mint,5)+line(40,Y,40,130,blue,3)+line(280,Z,280,130,blue,3)+
        line(X,130,X,29,ink,1.3,true)+line(40,Y,X,130,gold,3)+line(X,130,endX,endY,gold,3)+
        dot(40,Y,5.3,gold)+ring(280,Z,8.5,ok?mint:rose,3)+dot(X,130,6,mint)+dot(endX,endY,3.8,gold)+
        txt(45,Y-15,a+' cm')+txt(275,Z-15,b+' cm')+txt(160,15,'Span 60 cm')+
        txt(160,157,`First run ${k} cm · last run ${60-k} cm`),
        `Source ${a} cm above mirror. Receiver ${b} cm high. First run ${k} cm. Outgoing ray reaches height ${f(hit)} cm at the far tower.`,
        px=>{s.run=clamp(10,round((px-40)/4),50)});
      u.slider('run','First run',10,50,1,' cm');
      u.buttons([['Swap towers',()=>{s.swap=!s.swap}]]);
      u.read(`Equal angles give equal rise per unit of run. At the right tower the beam is ${f(hit)} cm high.`);
      u.note(ok?'Direct hit. The heights and the two horizontal runs have the same ratio.':
        hit>b?'The ray goes too high. Slide the bounce point toward the receiver.':'The ray is low. Shorten its first run.',ok?'ok':'try');
    }
  });

  D.add('signals',{
    title:'Repair two samples',
    goal:'Two gold readings are adjustable. Set the first three readings to average 8 and the last three to average 9. The middle reading affects both.',
    init:()=>({b:5,c:13}),
    render(s,u){
      const a=[3,s.b,s.c,12,6],x=i=>40+60*i,y=v=>125-v*4.7;
      const first=(3+s.b+s.c)/3,last=(s.c+18)/3,ok=first===8&&last===9;
      u.draw(box(23,30,154,100,mint+'14',mint)+box(143,30,154,100,violet+'14',violet)+
        txt(72,18,'Mean '+f(first),mint)+txt(248,18,'Mean '+f(last),violet)+
        many(4,i=>line(x(i),y(a[i]),x(i+1),y(a[i+1]),blue,2.8))+
        many(5,i=>dot(x(i),y(a[i]),i===1||i===2?7:4,i===1||i===2?gold:blue)+txt(x(i),153,a[i],i===1||i===2?gold:ink)),
        `Samples ${a.join(', ')}. Leading mean ${f(first)}, trailing mean ${f(last)}.`,
        (px,py)=>{s[px<130?'b':'c']=clamp(0,round((125-py)/4.7),18)});
      u.slider('b','Second reading',0,18);u.slider('c','Middle reading',0,18);
      u.read('Drag either gold point. The green and purple windows overlap at the middle one.');
      u.note(ok?'Both means match. The first window totals 24 and the second totals 27.':
        last!==9?'Start with the last three readings. Only the middle point can change their total.':
        'Keep the middle fixed. Use the second reading to finish the first window.',ok?'ok':'try');
    }
  });

  D.add('batteries',{
    title:'Transfer energy tokens',
    goal:'Give two rover packs the same level in at most three moves. Transfer exactly three or five tokens per move. Undo a move whenever you like.',
    init:()=>({gap:11,moves:[]}),
    render(s,u){
      const a=20+s.gap-s.moves.reduce((x,y)=>x+y,0),b=40-a,ok=a===b,done=ok||s.moves.length===3;
      function tank(x,n,c){
        return box(x,30,97,95,dark,c,7)+many(48,i=>box(x+6+(i%8)*11,108-Math.floor(i/8)*14,8,11,i<n?c:grid,'none',1))+
          txt(x+48,146,n+' tokens',c);
      }
      u.draw(tank(19,a,mint)+tank(204,b,gold)+txt(160,18,`Move count ${s.moves.length} of 3`)+
        line(126,77,194,77,blue,2,true)+txt(160,66,'Gap')+txt(160,102,Math.abs(a-b),ink),
        `Left pack ${a} tokens. Right pack ${b}. Moves used ${s.moves.length} of three.`);
      for(const sign of [1,-1])u.buttons([3,5].map(k=>[k+(sign===1?' to right':' to left'),()=>s.moves.push(sign*k),null,done||(sign===1?a:b)<k]));
      u.buttons([['Undo',()=>s.moves.pop(),null,!s.moves.length],['Change packs',()=>{s.gap=24-s.gap;s.moves=[]}]]);
      u.read('The two packs share 40 tokens. Each transferred token leaves one side and enters the other.');
      u.note(ok?'The packs are balanced. Each now holds twenty tokens.':
        done?'That used all three moves. Undo one and try a different transfer.':'Find the difference between the fuller pack and half the total.',ok?'ok':'try');
    }
  });

  // Transport experiments
  D.add('cycling',{
    title:'Tune the bicycle',
    goal:'Roll exactly 360 meters in a minute with a cadence from 55 to 65 pedal turns per minute. Pick sprockets, then ride the model.',
    init:()=>({front:40,rear:20,rpm:70}),
    render(s,u){
      const run=trial(s,[s.front,s.rear,s.rpm]),ratio=s.front/s.rear,d=2*s.rpm*ratio;
      const ok=d===360&&s.rpm>=55&&s.rpm<=65&&run.t===1;
      // Show three seconds of pedaling at true speed. The readout gives
      // the one minute distance at this rate.
      const turns=s.rpm*run.t/20,R=s.front*.83,r=s.rear*.83;
      const a=Math.asin((R-r)/157),edge=(cx,radius,side)=>[cx+radius*sin(a),82+side*radius*cos(a)];
      u.draw(line(...edge(78,R,1),...edge(235,r,1),ink,2)+line(...edge(78,R,-1),...edge(235,r,-1),ink,2)+
        cog(78,82,R,s.front,turns,mint)+cog(235,82,r,s.rear,turns*ratio,gold)+
        txt(78,18,'Front '+s.front,mint)+txt(235,18,'Rear '+s.rear,gold)+
        txt(160,151,f(d)+' m per minute',d===360?mint:gold),
        `Front ${s.front}, rear ${s.rear} teeth. Cadence ${s.rpm} rpm, travel ${f(d)} meters per minute.`);
      u.buttons([30,40,50].map(k=>['Front '+k,()=>{s.front=k},s.front===k]));
      u.buttons([10,20,25].map(k=>['Rear '+k,()=>{s.rear=k},s.rear===k]));
      u.slider('rpm','Cadence',40,90,5,' rpm');
      u.animate('Ride for three seconds',run.run,3);
      u.read('Each rear turn rolls the bicycle 2 m. The chain moves the same number of links past both wheels.');
      u.note(ok?'Right on pace. The rear wheel makes 180 turns per minute.':
        s.rpm<55||s.rpm>65?'Set cadence inside the target interval first.':
        d===360?'The pace looks right. Ride the model to check it.':
        d<360?'Try a larger front ring or a smaller rear sprocket.':'Try taking fewer wheel turns for each pedal turn.',ok?'ok':'try');
    }
  });

  D.add('metro',{
    title:'Connect the two lines',
    goal:'You reach the city line at minute 8. Ride 12 minutes, walk 4 minutes and catch a harbor train for an 8 minute ride. Arrive as early as possible.',
    init:()=>({city:17,port:30}),
    render(s,u){
      const {city:a,port:b}=s,end=b+8,ready=a+16;
      const run=trial(s,[a,b]),t=max(end,ready)*run.t,x=n=>25+4.35*n,valid=a>=8&&b>=ready,ok=valid&&end===38&&run.t===1;
      const row=(y,labelY,start,gap,sel,last,c)=>line(x(0),y,x(62),y,grid,2)+many(last+1,i=>{
        const n=start+gap*i;
        return dot(x(n),y,n===sel?6:3,c)+txt(x(n),labelY,n,n===sel?ink:c);
      });
      u.draw(txt(15,16,'City departures',mint,'start')+row(52,38,3,7,s.city,6,mint)+
        line(x(a),52,x(a+12),52,mint,5)+line(x(a+12),52,x(ready),88,ink,1.6,true)+
        txt(15,131,'Harbor departures',gold,'start')+row(88,110,6,8,s.port,6,gold)+
        line(x(b),88,x(end),88,gold,5)+line(x(t),43,x(t),97,ink,1.3)+
        txt(160,155,valid?'Arrival at minute '+end:a<8?'City train missed':'Connection missed',valid?mint:rose),
        `Chosen departures ${a} and ${b}. Ready to transfer at minute ${ready}. ${valid?'Arrival at minute '+end+'.':'Missed train.'}`,
        (px,py)=>{const n=(px-25)/4.35;if(py<70)s.city=3+7*clamp(0,round((n-3)/7),6);else s.port=6+8*clamp(0,round((n-6)/8),6)});
      u.slider('city','City departure',3,45,7,' min');u.slider('port','Harbor departure',6,54,8,' min');
      u.animate('Play timetable',run.run,3.4);
      u.read(`Drag along either row to select a train. City departure ${a}. Ready after walking at ${ready}. Harbor departure ${b}.`);
      u.note(ok?'You took the first reachable departure on both lines.':
        a<8?'Choose a city departure at or after minute 8.':!valid?'The second train leaves before the walk ends.':
        end>38?'The route works. See if you can catch an earlier connection.':'Your choices look promising. Play the timetable.',ok?'ok':'try');
    }
  });

  D.add('canals',{
    title:'Level a miniature lock',
    goal:'Bring the boat from level 2 to the upper canal at 10 using at most six pump moves. Match the levels before opening the model gate.',
    init:()=>({moves:[],opened:false}),
    render(s,u){
      const level=2+s.moves.reduce((a,b)=>a+b,0),y=a=>139-8.3*a;
      const full=s.moves.length>=6||s.opened,x=s.opened?257:150,z=y(level);
      const water=(a,b,h)=>box(a,y(h),b-a,139-y(h),blue+'44',blue,1);
      u.draw(water(9,77,2)+water(77,221,level)+water(221,311,10)+
        line(77,24,77,140,ink,5)+line(221,s.opened?113:24,221,140,gold,5)+
        line(78,y(10),309,y(10),mint,1.8,true)+
        poly([[x-24,z-7],[x-13,z+4],[x+13,z+4],[x+24,z-7]],gold)+box(x-8,z-16,16,9,ink)+
        txt(42,107,'2',blue)+txt(279,27,'10',mint)+txt(145,16,'Lock level '+level)+txt(160,161,s.moves.length+' moves used'),
        `Lock level ${level}, upper canal level 10. Pump moves ${s.moves.length} of six. Gate ${s.opened?'open':'closed'}.`);
      u.buttons([['Add 3',()=>s.moves.push(3),null,full||level>9],['Remove 2',()=>s.moves.push(-2),null,full||level<2]]);
      u.buttons([['Undo',()=>{if(s.opened)s.opened=false;else s.moves.pop()},null,!s.moves.length],
        ['Open gate',()=>{s.opened=true},null,s.opened||level!==10]]);
      u.read('The chamber ranges from 0 to 12. A full pump move adds 3 or removes 2. Opening the gate costs no moves.');
      u.note(s.opened?'The levels match and the little boat passes into the upper canal.':
        level===10?'The surfaces line up. Open the gate.':full?'Undo a move and change the balance of gains and losses.':
        'Four gains could overshoot. Try giving a little water back to the lower pond.',s.opened?'ok':'try');
    }
  });

  D.add('harbor',{
    title:'Schedule the visiting boat',
    goal:'The gold boat has a 14 minute visit. Overlap at least 5 minutes with the blue boat and at least 5 minutes with the green boat. Run the clock.',
    init:()=>({arrival:8}),
    render(s,u){
      const a=s.arrival,b=a+14,shared=(x,y)=>max(0,min(b,y)-max(a,x)),p=shared(9,17),q=shared(21,30);
      const run=trial(s,[a]),t=run.t*36,X=n=>18+7.8*n,ok=p>=5&&q>=5&&run.t===1;
      function visit(y,l,r,c){return box(X(l),y,7.8*(r-l),21,c,'none',4)+txt(X((l+r)/2),y+15,l+'–'+r,dark)}
      u.draw(many(7,i=>line(X(i*6),27,X(i*6),133,grid,1)+txt(X(i*6),18,i*6))+
        visit(33,9,17,blue)+visit(72,a,b,gold)+visit(111,21,30,mint)+
        (p?box(X(max(a,9)),54,p*7.8,18,blue+'66'): '')+(q?box(X(max(a,21)),93,q*7.8,18,mint+'66'):'')+
        line(X(t),26,X(t),139,ink,2)+txt(80,157,'Blue '+p+' min',blue)+txt(238,157,'Green '+q+' min',mint),
        `Blue boat 9 to 17, gold ${a} to ${b}, green 21 to 30. Shared minutes ${p} and ${q}.`,
        x=>{s.arrival=clamp(0,round((x-18)/7.8-7),22)});
      u.slider('arrival','Gold arrival',0,22,1,' min');
      u.animate('Run dock clock',run.run,3.6);
      u.read('Drag the middle visit. Shaded strips show when both boats are alongside.');
      u.note(ok?'The visiting boat meets both partners for five minutes each.':
        p<5?'Arrive earlier for more time with the blue boat.':q<5?'Arrive later to meet the green boat longer.':'Both overlaps fit. Run the clock to check.',ok?'ok':'try');
    }
  });

  const arrivals=[[5,20],[10,13],[21,7]],places=['Pier','Park','Plaza'];
  D.add('routes',{
    title:'Pick a meeting point',
    goal:'Choose a meeting point so both friends can get there as early as possible. Play the journeys, then give one traveler a later start.',
    init:()=>({site:0,delay:0}),
    render(s,u){
      const wait=[s.delay===1?12:0,s.delay===2?12:0],times=arrivals.map(pair=>max(pair[0]+wait[0],pair[1]+wait[1]));
      const run=trial(s,[s.site,s.delay]),end=times[s.site],ok=end===min(...times)&&run.t===1;
      const y=i=>35+i*45,X=i=>i?283:37;
      const roads=arrivals.map(([a,b],i)=>{
        const c=s.site===i?mint:grid;
        return line(37,80,127,y(i),c)+line(193,y(i),283,80,c)+
          box(127,y(i)-13,66,26,s.site===i?'#18505a':dark,c,8)+txt(160,y(i)+5,places[i])+
          txt(90,y(i)+(i===0?-6:i===2?9:-8),a,blue)+txt(230,y(i)+(i===0?-6:i===2?9:-8),b,gold);
      }).join('');
      u.draw(roads+txt(33,19,'Mira',blue)+txt(284,19,'Sol',gold)+
        many(2,i=>{
          const t=clamp(0,(run.t*end-wait[i])/arrivals[s.site][i],1);
          return dot(X(i)+(127+66*i-X(i))*t,80+t*(y(s.site)-80),6,i?gold:blue);
        })+txt(160,159,`Both at ${places[s.site]} in ${end} min`),
        `Travel times for Mira and Sol. Pier 5 and 20, Park 10 and 13, Plaza 21 and 7. Start delays ${wait.join(' and ')}. Both reach ${places[s.site]} at minute ${end}.`,
        (_x,py)=>{s.site=clamp(0,round((py-35)/45),2)},'tap');
      u.buttons(places.map((p,i)=>[p,()=>{s.site=i},s.site===i]));
      u.buttons(['Together','Mira later','Sol later'].map((p,i)=>[p,()=>{s.delay=i},s.delay===i]));
      u.animate('Play both journeys',run.run,2.7);
      u.read('Each road label gives minutes of travel. A later start adds 12 minutes for that traveler only.');
      u.note(ok?'This is the earliest shared arrival. Changing one start can change the best meeting point.':
        !run.t?'Compare the later arrival for each place, then play the journeys.':
        run.t<1?'The meeting waits for both markers.':'Check the two other places. Which has a smaller later arrival?',ok?'ok':'try');
    }
  });

})(window.MCDiscovery);
