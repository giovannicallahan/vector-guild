/* Mathematics activities. Every experiment starts with a disposable state and
   uses only the discovery controls, independent of missions and save data. */
(function (D) {
  'use strict';
  const mint='#86eadc', gold='#ffce87', violet='#c3afff', blue='#a6ccff', rose='#fb8499';
  const paper='#edf6ff', ink='#0b1629', grid='#30455f', panel='#132942';
  const {PI,sin,cos,round,abs}=Math;
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const fmt=(x,d=2)=>String(Number(x.toFixed(d))).replace('-','−');
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const text=(x,y,label,fill=paper,size=12,anchor='middle')=>
    `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="600" text-anchor="${anchor}">${label}</text>`;
  const rect=(x,y,w,h,fill,stroke='none',r=0)=>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const dot=(x,y,r,fill,stroke='none',width=1)=>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const path=(d,stroke,width=1,fill='none',dash='')=>
    `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
  const line=(x,y,X,Y,color=grid,width=1,dash='')=>path(`M${x} ${y}L${X} ${Y}`,color,width,'none',dash);
  const trace=(n,point)=>'M'+Array.from({length:n+1},(_,i)=>point(i/n).map(x=>+x.toFixed(2)).join(' ')).join('L');
  const target=(x,y,c=gold)=>dot(x,y,8,ink,c,1.5)+dot(x,y,4,c);
  const ticks=(x,y,w,h,cols,rows)=>many(cols+1,i=>line(x+i*w/cols,y,x+i*w/cols,y+h))+
    many(rows+1,i=>line(x,y+i*h/rows,x+w,y+i*h/rows));
  const rotate=(angle,x,y)=>[x*cos(angle)-y*sin(angle),x*sin(angle)+y*cos(angle)];

  D.add('found',{
    title:'The rivet exchange',
    goal:'Pack 1,432 rivets using the fewest containers. Then trade one crate for ten boxes.',
    init:()=>({loads:[],traded:false}),
    render(s,ui) {
      const values=[1000,100,10,1], names=['Crates','Boxes','Bags','Loose'], colors=[violet,blue,mint,gold];
      const counts=values.map(v=>s.loads.filter(x=>x===v).length);
      if(s.traded){counts[0]--;counts[1]+=10}
      const total=counts.reduce((sum,n,i)=>sum+n*values[i],0),left=1432-total;
      const bays=many(4,i=>{
        const x=46+76*i, c=colors[i], n=counts[i];
        const item=i<2
          ? path('M-16 -9L0 -17L16 -9V10L0 18L-16 10Z',c,1.5,panel)+
            path('M-16 -9L0 -1L16 -9M0 -1V18',c,1.5)+
            (i===0?path('M-8 -13L8 -5V14M8 -13L-8 -5V14',c,2):'')
          : i===2?path('M-8 -16H8L4 -10Q25 15 8 16H-8Q-25 15 -4 -10Z',c,1.5,panel)+line(-6,-10,6,-10,c,3)+dot(0,4,4,c)
            : dot(0,0,13,panel,c,1.5)+dot(0,0,7,c)+dot(-2,-2,2,paper);
        return rect(x-34,10,68,112,panel,n?c:grid,9)+text(x,28,names[i],c)+
          `<g transform="translate(${x} 54)" opacity="${n?1:0.7}">${item}</g>`+
          text(x,92,n,paper,19)+text(x,112,'× '+values[i],c);
      });
      const status=`${counts[0]} ${counts[0]?'crate':'crates'}, ${counts[1]} ${counts[1]===1?'box':'boxes'}, ${counts[2]} ${counts[2]===1?'bag':'bags'} and ${counts[3]} loose rivets. ${left} left.`;
      ui.draw(bays+rect(13,131,294,6,grid,'none',3)+rect(13,131,294*total/1432,6,mint,'none',3)+
        text(160,157,`${total} packed · ${left} left`,mint,13),status);
      if(left>0)ui.buttons(values.map((v,i)=>['+'+(i===0?'1,000':v),()=>s.loads.push(v),false,v>left||counts[i]===9]));
      if(s.traded)ui.buttons([['Seal crate again',()=>{s.traded=false}]]);
      else ui.buttons([['Undo',()=>s.loads.pop(),false,!s.loads.length],['Trade crate',()=>{s.traded=true},false,left!==0]]);
      ui.read(`${counts[0]} × 1,000 + ${counts[1]} × 100 + ${counts[2]} × 10 + ${counts[3]} = ${total}`);
      if(s.traded)ui.note('Cargo balanced! Fourteen boxes carry 1,400 rivets. The total stayed at 1,432.','ok');
      else if(!left)ui.note('Ready to trade. How many boxes will you have when the crate opens?');
      else if(counts.some((n,i)=>n>[1,4,3,2][i]))ui.note('Undo some loads to make room. Fill the largest containers first.','try');
      else ui.note('Use one digit per bay to pack. Start with the largest load that fits.');
    }
  });

  D.add('geometry',{
    title:'Fence the launch pad',
    goal:'Drag the gold corner to make the largest rectangle using 40 m of fence.',
    init:()=>({width:5}),
    render(s,ui) {
      const w=s.width,h=20-w,a=w*h,side=6.5,X=24+w*side,Y=139-h*side;
      const plotX=v=>179+6.5*v,plotY=v=>133-v*0.93;
      const info=`${w} m × ${h} m = ${a} m²`;
      ui.draw(rect(24,Y,w*side,h*side,'#123a45')+ticks(24,Y,w*side,h*side,w,h)+
        rect(24,Y,w*side,h*side,'none',mint)+target(X,Y)+
        text((X+24)/2,157,w+' m',mint)+text(X+13,Math.max(20,Y+h*side/2+4),h+' m',mint,12,'start')+
        text(244,22,'Area (m²)',blue)+line(179,133,309,133,blue)+line(179,133,179,30,blue)+
        path(trace(40,t=>[plotX(20*t),plotY(400*t*(1-t))]),violet,2)+
        line(plotX(w),plotY(a),plotX(w),133,gold,1,'3 3')+dot(plotX(w),plotY(a),5,gold)+
        text(244,155,'Width (m)',blue),info,
        (x,y)=>{if(x<173)s.width=clamp(round(((x-24)+(y-139))/side/2+10),2,18)});
      ui.slider('width','Width',2,18,1,' m');
      ui.read(`2 × (${w} + ${h}) = 40 m. ${info}.`);
      if(w===h)ui.note('Maximum reached! The square encloses 100 m². Moving either side by 1 m costs 1 m².','ok');
      else ui.note('Move the corner along the diagonal. Each metre added to the width comes off the length.');
    }
  });

  D.add('la',{
    title:'Two ways to dock',
    goal:'Fly both routes from (2, 1). Does turning before a shear land you at the same port?',
    init:()=>({turnFirst:false,t:0,flown:0}),
    render(s,ui) {
      const u=Math.min(1,2*s.t),v=Math.max(0,2*s.t-1),a=s.turnFirst;
      const map=(x,y)=>{
        if(a){const [X,Y]=rotate(u*PI/2,x,y);return [X+v*Y,Y]}
        return rotate(v*PI/2,x+u*y,y);
      };
      const point=([x,y])=>[84+12*x,84-12*y], pixel=(x,y)=>point(map(x,y));
      const mesh=many(7,i=>line(...pixel(i-3,-3),...pixel(i-3,3),mint)+line(...pixel(-3,i-3),...pixel(3,i-3),mint));
      const [x,y]=map(2,1), [X,Y]=point([x,y]),position=`(${fmt(x,1)}, ${fmt(y,1)})`;
      const endA=point([-1,3]),endB=point([1,2]);
      const route=a?'Turn → shear':'Shear → turn';
      ui.draw(ticks(12,12,144,144,12,12)+mesh+line(84,84,X,Y,gold,2)+
        (s.flown&1?target(...endA,blue):'')+(s.flown&2?target(...endB,violet):'')+
        `<g transform="translate(${X} ${Y}) rotate(${-180*Math.atan2(y,x)/PI})">`+
        path('M8 0L-6 -6L-3 0L-6 6Z',ink,1,gold)+dot(2,0,1.5,ink)+'</g>'+
        text(238,25,route,gold,13)+text(238,50,position,paper,17)+
        line(179,63,298,63)+text(238,85,'Shear first',blue)+text(238,104,s.flown&1?'(−1, 3)':'Awaiting flight')+
        text(238,130,'Turn first',violet)+text(238,149,s.flown&2?'(1, 2)':'Awaiting flight'),
        `${route}. Ship at ${position}. ${s.flown&1?'Shear first ends at (−1, 3).':''} ${s.flown&2?'Turn first ends at (1, 2).':''}`);
      ui.buttons([['Swap order',()=>{s.turnFirst=!a;s.t=0}]]);
      ui.animate('Fly route',t=>{s.t=t;if(t===1)s.flown|=a?2:1},2);
      ui.read('Shear sends (x, y) to (x + y, y). A quarter turn left sends it to (−y, x).');
      if(s.flown===3)ui.note('Different ports! The order changes the intermediate point, so the final landing shifts too.','ok');
      else ui.note(s.flown?'Swap the order and fly the other route. The first landing stays marked.':'Watch the gold ship as the grid moves.');
    }
  });

  D.add('calc1',{
    title:'Burn to the gate',
    goal:'Set the rocket sled’s cutoff time. Coast through the 60 m gate at exactly 12 m/s.',
    init:()=>({cut:2,t:0,launch:null}),
    render(s,ui) {
      // Constant acceleration until cutoff. The coast is exactly the tangent
      // to the distance curve, so distance and speed are continuous.
      const c=s.cut, d=2*c*c, speed=4*c, finish=c+(60-d)/speed;
      const t=s.launch===c?s.t*finish:0, complete=s.launch===c&&s.t===1;
      const distance=u=>u<c?2*u*u:d+speed*(u-c);
      const x=u=>27+266*u/finish,y=v=>137-1.16*v;
      const track=v=>32+4.3*v, pos=track(distance(t));
      const sled=`<g transform="translate(${pos} 32)">`+
        (t<c&&t>0?path('M-10 -3L-26 0L-10 3Z',gold,1,gold):'')+
        path('M-12 -5H4L14 0L4 5H-12Z',blue,1.4,paper)+path('M-5 2H3L0 6H-10Z',violet,1,violet)+
        dot(3,-1,2,ink)+'</g>';
      const current=`${fmt(Math.min(t,c)*4,1)} m/s`;
      ui.draw(text(16,16,current,mint,13,'start')+text(304,16,'Gate · 60 m',gold,12,'end')+
        line(14,40,306,40,blue,2)+many(11,i=>line(track(6*i),41,track(6*i),46))+
        line(track(d),24,track(d),46,violet,2,'3 3')+path('M285 40V23H295V40',gold,2)+sled+
        ticks(27,67,266,70,6,3)+text(18,69,'60',blue,11)+text(26,157,'0',blue)+
        text(160,157,'Time (s)',blue)+text(293,157,fmt(finish),blue)+text(27,60,'Distance (m)',blue,11,'start')+
        text(293,60,`Cut at ${fmt(d)} m`,violet,11,'end')+
        path(trace(30,v=>[x(c*v),y(distance(c*v))]),mint,2.5)+
        line(x(c/2),y(0),x(finish),y(60),gold,1.4,'4 3')+line(x(c),y(d),x(finish),y(60),gold,2.5)+
        dot(x(c),y(d),4,violet,ink)+dot(x(t),y(distance(t)),4,paper,ink),
        `Sled at ${fmt(distance(t))} m, going ${current}. Cutoff at ${fmt(d)} m. Gold tangent shows the coast.`);
      ui.slider('cut','Cutoff',1,5,0.5,' s');
      ui.animate(complete?'Replay run':'Launch sled',u=>{s.launch=c;s.t=u},2.4);
      ui.read('Under thrust, distance = 2t². The slope is 4t m/s. After cutoff the slope stays constant.');
      if(!complete)ui.note('The purple mark shows cutoff. The gold line follows the tangent from there to the gate.');
      else if(speed===12)ui.note('Perfect pass! At 3 s you cut thrust 18 m along the track and coast the last 42 m at 12 m/s.','ok');
      else ui.note(`${speed} m/s at the gate. Cut thrust ${speed>12?'earlier to reduce':'later to increase'} your final speed.`,'try');
    }
  });

  D.add('calc2',{
    title:'Fuel by the slice',
    goal:'Fill the tank for six seconds. Estimate the fuel within half a litre using rectangles.',
    init:()=>({width:2,side:0,t:0}),
    render(s,ui) {
      const h=s.width, n=round(6/h), rate=t=>2+t*t/2;
      const x=t=>26+30*t,y=q=>135-5*q;
      let estimate=0;
      const bars=many(n,i=>{
        const q=rate((i+s.side)*h);
        estimate+=h*q;
        return rect(x(i*h),y(q),30*h,5*q,'#40385c',violet);
      });
      const t=6*s.t, volume=2*t+t*t*t/6, err=estimate-48;
      const actual=`${fmt(volume,1)} L`, approx=`${fmt(estimate,3)} L`;
      ui.draw(text(26,18,'Flow (L/s)',mint,12,'start')+text(116,155,'Time (s)',blue)+
        ticks(26,35,180,100,6,4)+bars+path(trace(40,u=>[x(6*u),y(rate(6*u))]),mint,2.5)+
        dot(x(t),y(rate(t)),4,gold,ink)+text(14,39,'20',blue,11)+text(25,153,'0',blue)+text(206,153,'6',blue)+
        text(266,18,'Tank',blue)+rect(236,30,60,106,panel,blue,8)+
        rect(240,132-volume*1.19,52,volume*1.19,mint,'none',3)+
        many(5,i=>line(243,132-i*23.8,251,132-i*23.8,ink,2))+
        line(230,132-estimate*1.19,302,132-estimate*1.19,gold,2.5,'5 3')+
        text(266,155,actual,mint,14),`${n} rectangles of width ${h} s. Gold line predicts ${approx}. Tank holds ${actual}.`);
      ui.buttons([3,2,1,0.5,0.25].map(width=>[width+' s',()=>{s.width=width},s.width===width]));
      ui.buttons(['Left','Middle','Right'].map((name,i)=>[name,()=>{s.side=i/2},s.side===i/2]));
      ui.animate(s.t===1?'Refill tank':'Fill tank',u=>{s.t=u},2.4);
      ui.read(`Flow = 2 + t²/2 L/s. Each rectangle adds its sampled rate × ${h} s. Estimate ${approx}.`);
      if(s.t<1)ui.note('Choose a slice width and where to sample. Compare the gold estimate with the measured fill.');
      else if(abs(err)<=0.5)ui.note(`Within half a litre! The measured volume is 48 L. Your error is ${fmt(abs(err),3)} L.`,'ok');
      else ui.note(`${fmt(abs(err),3)} L too ${err>0?'high':'low'}. Try thinner slices or sample each slice in the middle.`,'try');
    }
  });

  D.add('calc3',{
    title:'The heat shield',
    goal:'Unroll a funnel and choose the area of its curved wall to the nearest square metre. Leave the base open.',
    init:()=>({radius:3,t:0,pick:null}),
    render(s,ui) {
      // A cone of slant length 5 unrolls to a radius-5 sector whose arc is
      // exactly the rim length. The answers contrast base, wall and full disc.
      const r=s.radius, l=5, angle=2*PI*r/l, spread=angle*s.t;
      const w=r*14, h=14*Math.sqrt(l*l-r*r),cy=112-h;
      const cone=path(`M${67-w} ${cy}L67 112L${67+w} ${cy}`,mint,2,'#15414d')+
        many(5,i=>line(67+(i-2)*w/3,cy,67,112,'#318b8d'))+
        `<ellipse cx="67" cy="${cy}" rx="${w}" ry="10" fill="${panel}" stroke="${mint}" stroke-width="2"/>`+
        line(67,cy,67+w,cy,gold,2)+dot(67,cy,3,gold)+
        text(67,20,'Radius '+r+' m',gold)+text(67,141,'Slant 5 m',mint);
      const rim=u=>[228+60*sin(u),91-60*cos(u)];
      const sector=spread===0?line(228,91,228,31,violet,2):
        path('M228 91L'+trace(72,f=>rim((f-0.5)*spread)).slice(1)+'Z',violet,2,'#393055')+
        many(6,i=>line(228,91,...rim((i/5-0.5)*spread),violet,0.7))+
        path(trace(72,f=>rim((f-0.5)*spread)),mint,3);
      const area=round(PI*l*r),full=s.t===1;
      ui.draw(cone+path('M134 81H153M147 75L153 81L147 87',blue,2)+sector+
        text(228,19,`${round(180*spread/PI)}°`,violet,14)+text(228,155,full?'Arc = '+(2*r)+'π m':'Unroll the rim',mint),
        `Cone of radius ${r} m and slant length 5 m. Sector opens to ${round(spread*180/PI)} degrees.`);
      ui.buttons([2,3,4].map(radius=>['r = '+radius+' m',()=>{s.radius=radius;s.pick=null;s.t=0},r===radius]));
      ui.animate(full?'Unroll again':'Unroll funnel',t=>{s.t=t;s.pick=null},1.6);
      const options=[round(PI*r*r),area,round(PI*l*l)];
      ui.buttons(options.map((_,i)=>{const value=options[(i+r)%3];return [value+' m²',()=>{s.pick=value},s.pick===value,!full]}));
      ui.read(`The rim is ${2*r}π m. A full disc of radius 5 m has circumference 10π m and area 25π m².`);
      if(s.pick===area)ui.note(`Shield fitted! The sector covers ${r}/5 of the disc. Its area is ${5*r}π ≈ ${area} m².`,'ok');
      else if(s.pick!==null)ui.note(s.pick===options[0]?'That covers only the opening. Compare the arc lengths.':'That covers a full disc. Use the fraction inside the sector.','try');
      else ui.note(full?'What fraction of 360° does the sector cover?':'Watch the circular rim turn into the sector’s outer arc.');
    }
  });

  D.add('ode',{
    title:'Settle the lander',
    goal:'Predict the first rebound within 1 cm.',
    init:()=>({damping:0.5,guess:32,t:0,run:null}),
    render(s,ui) {
      // x'' + 2b x' + π²x = 0. Start at peak compression, x(0)=-40 cm
      // and x'(0)=0. The next stationary point occurs at π/ω.
      const b=s.damping, omega=Math.sqrt(PI*PI-b*b), peakTime=PI/omega;
      const displacement=t=>-40*Math.exp(-b*t)*(cos(omega*t)+b*sin(omega*t)/omega);
      const peak=displacement(peakTime), key=b+'/'+s.guess, progress=s.run===key?s.t:0;
      const t=progress*peakTime*2, at=76-displacement(t)*0.8;
      const x=u=>106+199*u/2, y=v=>85-1.18*v;
      const spring='M50 '+(at+8)+'L'+many(8,i=>`${i%2?61:39} ${at+8+(i+1)*(138-at)/9} ` )+'L50 146';
      const shown=progress>=0.5;
      ui.draw(text(50,18,'Strut',blue)+line(9,76,91,76,blue,1,'3 3')+rect(20,146,60,7,blue,grid,3)+
        path(spring,gold,2.5)+rect(24,at-8,52,16,mint,blue,3)+rect(38,at-19,24,11,panel,mint,3)+
        text(205,17,'Displacement (cm)',blue)+ticks(106,32,199,106,4,4)+line(106,85,305,85,blue)+
        line(106,y(s.guess),305,y(s.guess),gold,2,'4 4')+
        path(trace(70,u=>[x(2*progress*u),y(displacement(t*u))]),mint,2.5)+
        dot(x(progress*2),y(displacement(t)),4,paper,ink)+
        (shown?dot(x(1),y(peak),5,mint,ink):'')+
        text(106,155,'0 s',blue,11,'start')+text(206,155,fmt(peakTime)+' s',blue)+text(305,155,fmt(2*peakTime)+' s',blue,11,'end'),
        `Start 40 cm below equilibrium. Gold prediction ${s.guess} cm. ${shown?'First rebound '+fmt(peak,1)+' cm.':''}`);
      ui.slider('damping','Damping b',0,1.5,0.25,' /s');
      ui.slider('guess','Predicted rebound',0,40,1,' cm');
      ui.animate('Land',u=>{s.run=key;s.t=u},2.5);
      ui.read(`Start 40 cm below equilibrium. Peak ≈ 40 × e^(−b × ${fmt(peakTime,3)} s) cm.`);
      if(!shown)ui.note('Gold marks your guess. More damping means less bounce.');
      else if(abs(s.guess-peak)<=1)ui.note(`Touchdown! Predicted ${s.guess} cm. Measured ${fmt(peak,1)} cm.`,'ok');
      else ui.note(`The first rebound reached ${fmt(peak,1)} cm. Your prediction was ${s.guess>peak?'high':'low'}. Adjust it and relaunch.`,'try');
    }
  });

  D.add('real',{
    title:'Lock the final digits',
    goal:'Add terms. Stop at the first sum whose bounds guarantee two decimal places.',
    init:()=>({terms:2,locked:false}),
    render(s,ui) {
      // Alternating terms decrease in magnitude to zero. Adjacent sums
      // bracket the limit. Check the actual rounding boundary on both ends.
      const sum=k=>(1-(-0.5)**k)/1.5;
      const stable=k=>sum(k).toFixed(2)===sum(k+1).toFixed(2);
      const n=s.terms,a=sum(n),b=sum(n+1),lo=Math.min(a,b),hi=Math.max(a,b);
      const first=stable(n)&&!stable(n-1);
      const x=k=>24+24*k, y=value=>134-(value-0.45)*190;
      const low=lo.toFixed(2), high=hi.toFixed(2);
      const series=many(n,i=>dot(x(i+1),y(sum(i+1)),3,mint,ink))+
        line(x(n),y(a),x(n+1),y(b),gold,2,'3 3')+dot(x(n),y(a),5,mint,ink)+dot(x(n+1),y(b),5,ink,gold,2);
      ui.draw(text(12,20,'1 − ½ + ¼ − ⅛ + …',mint,13,'start')+text(308,20,`n = ${n}`,blue,13,'end')+
        ticks(48,29,240,105,10,4)+text(26,37,'1.0',blue,11)+text(26,127,'0.5',blue,11)+
        path(trace(Math.max(1,n-1),t=>{const k=1+round((n-1)*t);return [x(k),y(sum(k))]}),mint,1.8)+series+
        text(160,155,`Rounded bounds   ${low}   ↔   ${high}`,gold,13),
        `Sum after ${n} terms is ${fmt(a,6)}. The next sum is ${fmt(b,6)}. Rounded bounds ${low} and ${high}.`);
      const move=delta=>{s.terms+=delta;s.locked=false};
      ui.buttons([['− Term',()=>move(-1),false,n<=1],['+ Term',()=>move(1),false,n>=10],['Lock digits',()=>{s.locked=true}]]);
      ui.read(`The terms shrink and alternate. The total lies between consecutive sums, about ${fmt(lo,6)} and ${fmt(hi,6)}. The error is at most 1/${2**n}.`);
      if(s.locked&&first)ui.note('Locked at 9 terms! Both bounds round to 0.67, so every value between them does too.','ok');
      else if(s.locked)ui.note(stable(n)?'Both ends agree, but could you stop one term earlier?':'The bounds round to different hundredths. Add another term.','try');
      else ui.note('The filled point is your sum. The ring marks the next one. Lock as soon as the rounded bounds agree.');
    }
  });

  D.add('complex',{
    title:'Cross the phase seam',
    goal:'Drag the signal across the left axis to −135°. Stay on the circle of radius 5.',
    init:()=>({turn:135}),
    render(s,ui) {
      // Principal values lie in (−π, π]. At the cut itself, display +π.
      const deg=s.turn>180?s.turn-360:s.turn,theta=deg*PI/180;
      const x=5*cos(theta),y=5*sin(theta);
      const p=a=>[82+61*cos(a),84-61*sin(a)];
      const label=`Angle ${fmt(deg,0)}° · radius 5`;
      const chartX=d=>183+d/3,chartY=d=>85-42*d/180;
      ui.draw(dot(82,84,61,panel,blue)+line(12,84,153,84,blue)+line(82,13,82,155,blue)+
        line(13,84,82,84,rose,2.5,'4 3')+text(26,73,'π',rose,14)+
        path(trace(36,u=>[82+23*cos(u*theta),84-23*sin(u*theta)]),gold,2)+
        line(82,84,...p(theta),mint,2.5)+dot(82,84,3,paper)+
        dot(...p(-3*PI/4),11,'none',gold,2)+target(...p(theta),mint)+
        text(243,21,fmt(deg,0)+'°',mint,18)+
        ticks(183,43,120,84,4,2)+line(243,43,243,127,rose,1.3,'3 4')+
        path('M183 85L243 43M243 127L303 85',violet,2)+
        dot(243,43,3.5,violet)+dot(243,127,3.5,ink,violet,1.5)+
        dot(chartX(s.turn),chartY(deg),5,mint,ink)+text(174,47,'π',blue,12,'end')+
        text(174,131,'−π',blue,12,'end')+text(243,151,'Principal angle',blue),
        label+'. Gold target at −135°. The principal angle wraps at the left axis.',
        (X,Y)=>{
          if(X<160&&Math.hypot(X-82,Y-84)>4)s.turn=(round(Math.atan2(84-Y,X-82)*180/PI)+360)%360;
        });
      ui.slider('turn','Turn from +x',0,360,1,'°');
      ui.read(`z ≈ ${fmt(x)} ${y< -0.00001?'−':'+'} ${fmt(abs(y))}i. |z| = 5. Arg z ≈ ${fmt(theta,3)} rad.`);
      if(abs(deg+135)<=2)ui.note('Signal locked within 2°! A 225° turn and a −135° turn reach the same spot.','ok');
      else ui.note('At the red seam the angle reaches +180°. One more degree gives −179°. The signal stays the same length.');
    }
  });

  const letters=['A','B','C','D'], trayColors=[mint,blue,gold,violet];
  const cargoOrder=roundIndex=>roundIndex?[1,2,0,3]:[2,0,3,1];
  D.add('abstract',{
    title:'Cargo shuffle',
    goal:'Predict the parity of the swaps needed to restore A B C D. Then tap two trays per move.',
    init:()=>({order:cargoOrder(0),puzzle:0,guess:null,first:null,swaps:0}),
    render(s,ui) {
      const done=s.order.every((v,i)=>v===i),right=s.guess===s.swaps%2;
      const row=(order,y,active)=>order.map((v,i)=>{
        const x=14+i*75,c=trayColors[v],lift=active&&i===s.first?6:0;
        return rect(x,y-lift,65,38,panel,c,7)+
          path(`M${x+5} ${y+6-lift}h8m39 0h8M${x+5} ${y+32-lift}h8m39 0h8`,c,2)+
          text(x+32.5,y+26-lift,letters[v],c,20);
      }).join('');
      const trayNames=s.order.map(v=>letters[v]);
      ui.draw(text(14,18,'Target',blue,12,'start')+row([0,1,2,3],26,false)+
        text(14,86,'Cargo',blue,12,'start')+text(305,86,`Swaps · ${s.swaps}`,gold,12,'end')+
        row(s.order,101,true)+many(4,i=>line(16+75*i,145,76+75*i,s.order[i]===i?mint:grid,3))+
        text(160,162,'Green rail = in place',mint,11),`Cargo ${trayNames.join(' ')}. Goal A B C D. ${s.swaps} swaps.`);
      if(s.guess===null)ui.buttons([['Predict odd',()=>{s.guess=1}],['Predict even',()=>{s.guess=0}]]);
      else if(!done){
        ui.buttons(trayNames.map((name,i)=>['Tray '+name,()=>{
          if(s.first===null){s.first=i;return}
          const j=s.first;
          s.first=null;
          if(j===i)return;
          [s.order[j],s.order[i]]=[s.order[i],s.order[j]];
          s.swaps++;
        },s.first===i]));
      }else{
        ui.buttons([['Next shuffle',()=>{
          s.puzzle=1-s.puzzle;
          s.order=cargoOrder(s.puzzle);s.first=null;s.guess=null;s.swaps=0;
        }]]);
      }
      const parity=n=>n%2?'odd':'even';
      if(s.guess!==null)ui.read(`Prediction · ${parity(s.guess)}. Moves so far · ${parity(s.swaps)}.`);
      if(done)ui.note(`${right?'Good prediction!':'Cargo secured.'} You used ${s.swaps} swaps. Every swap flips parity, so every solution for this order takes an ${parity(s.swaps)} number of swaps.`,right?'ok':'try');
      else if(s.guess===null)ui.note('Count pairs that are out of alphabetical order. An odd number of such pairs needs an odd number of swaps.');
      else ui.note(s.first===null?'Choose two trays to exchange. You can swap any pair.':`Tray ${trayNames[s.first]} selected. Pick a partner or tap it again to cancel.`);
    }
  });

  D.add('topo',{
    title:'Patch the hull',
    goal:'Stretch a repair patch, then cut a hole. Decide which changes you can undo by stretching alone.',
    init:()=>({stretch:0,stage:0,miss:false}),
    render(s,ui) {
      const cut=s.stage>=2,done=s.stage===3;
      const width=78*(1+s.stretch/100),height=78*78/width;
      const x=219-width/2,y=85-height/2;
      const patch=rect(x,y,width,height,'#144046',mint,6)+ticks(x+3,y+3,width-6,height-6,8,6);
      const hole=cut?`<ellipse cx="219" cy="85" rx="${width*0.19}" ry="${height*0.19}" fill="${ink}" stroke="${gold}" stroke-width="2"/>`:'';
      ui.draw(text(60,21,'Original',blue)+rect(21,46,78,78,panel,blue,6)+ticks(24,49,72,72,8,6)+
        path('M115 85H131M126 80L131 85L126 90',gold,2)+
        text(219,21,cut?'After the cut':'Stretch test',mint)+patch+hole+
        text(60,154,'1 boundary',blue)+text(219,154,cut?'2 boundaries':'1 boundary',cut?gold:mint),
        `Original patch has one outer edge. Current patch stretched by ${s.stretch} percent. ${cut?'A hole adds an inner edge.':'The boundary stays connected.'}`);
      ui.slider('stretch','Stretch',0,100,5,'%');
      const answer=yes=>{
        if(yes===!cut){s.stage++;s.miss=false}
        else s.miss=true;
      };
      if(s.stage===1)ui.buttons([['Cut a hole',()=>{s.stage=2;s.miss=false}]]);
      else if(done)ui.buttons([['Seal with new material',()=>{s.stage=0;s.stretch=0;s.miss=false}]]);
      else if(s.stretch||cut){
        ui.read('Can stretching alone restore the original patch? No tearing, gluing or filling.');
        ui.buttons([['Yes',()=>answer(true)],['No',()=>answer(false)]]);
      }
      if(done)ui.note('Correct! You can shorten or widen a patch. Stretching cannot remove the extra boundary around a hole.','ok');
      else if(s.stage===1)ui.note('Yes. Sliding back to 0% restores the square. Now cut a hole and try again.');
      else if(!s.stretch&&!cut)ui.note('Pull the slider to stretch the square. Watch the grid deform.');
      else if(s.miss)ui.note(cut?'Follow the gold edge. Does it ever disappear as you stretch?':'Try sliding back to 0%. Is the square whole again?','try');
      else ui.note(cut?'Slide between the two extremes and watch the gold edge.':'Check how many separate edges the stretched patch has.');
    }
  });

  const residues=m=>Array.from({length:m},(_,i)=>i);
  const partner=(a,m)=>residues(m).find(b=>a*b%m===1)??-1;
  D.add('number',{
    title:'The residue wheel',
    goal:'Find partners whose product leaves remainder 1. Clear the wheel for prime 7 and composite 10.',
    init:()=>({mod:7,marked:{7:[],10:[]},pick:null,report:''}),
    render(s,ui) {
      const m=s.mod,marks=s.marked[m],order=m===7?[2,3,1,6,4,5,0]:[3,2,1,4,5,6,7,8,9,0];
      const a=order.find(v=>!marks.includes(v)),done=a===undefined;
      const both=s.marked[7].length===7&&s.marked[10].length===10;
      const pos=v=>[83+61*sin(2*PI*v/m),84-61*cos(2*PI*v/m)];
      const chords=marks.map(v=>{const b=partner(v,m);return b>v?line(...pos(v),...pos(b),mint,2):''}).join('');
      const nodes=many(m,v=>{
        const [x,y]=pos(v),locked=marks.includes(v),b=partner(v,m);
        const c=locked?(b===-1?rose:mint):v===a?gold:blue;
        return dot(x,y,12.5,v===a?gold:panel,c,1.5)+text(x,y+4,v,v===a?ink:c,13)+
          (locked&&b===v?dot(x,y,15.5,'none',mint):'')+
          (locked&&b===-1?line(x-9,y+9,x+9,y-9,rose,1.6):'');
      });
      const challenge=done?'Wheel clear':`${a} × ?`;
      ui.draw(dot(83,84,61,ink,grid,2)+chords+nodes+text(241,31,`Modulo ${m}`,blue,13)+
        text(241,69,challenge,gold,done?17:27)+text(241,94,done?'All classified':'Remainder 1',mint)+
        rect(182,114,118,6,grid,'none',3)+rect(182,114,118*marks.length/m,6,mint,'none',3)+
        text(241,142,`${marks.length} / ${m} checked`,blue),
        `Modulo ${m}. ${done?'Done.':'Find a partner for '+a+'.'} Checked ${marks.length} of ${m}.`);
      ui.buttons([7,10].map(mod=>['Mod '+mod,()=>{s.mod=mod;s.pick=null;s.report=''},m===mod]));
      const choose=b=>{
        const correct=partner(a,m);
        s.pick=b;
        s.report=b<0?(correct<0?`${a} has no inverse modulo ${m}.`:'A partner exists. Try a product one above a multiple of '+m+'.')
          :`${a} × ${b} = ${a*b}. Remainder ${a*b%m}.`;
        if(b!==correct)return;
        marks.push(a);
        if(b>=0&&b!==a)marks.push(b);
        s.pick=null;
      };
      if(!done){
        const options=residues(m).filter(v=>!marks.includes(v)).map(v=>[String(v),()=>choose(v)]);
        const split=options.length>5?Math.ceil(options.length/2):options.length;
        ui.buttons(options.slice(0,split));
        if(options.length>split)ui.buttons(options.slice(split));
        ui.buttons([['No partner',()=>choose(-1)]]);
      }
      if(s.report)ui.read(s.report);
      if(both)ui.note('Both wheels cleared! A number has an inverse exactly when it shares no factor greater than 1 with the modulus.','ok');
      else if(done)ui.note('Wheel cleared! A double ring means a number is its own partner. Try the other wheel.');
      else if(s.pick!==null)ui.note('Try another match. A shared factor greater than 1 rules out a partner.','try');
      else ui.note(`Find a partner for ${a}. A number can pair with itself. Choose No partner if none works.`);
    }
  });
})(window.MCDiscovery);
