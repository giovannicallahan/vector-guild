/* Independent experiments for the engineering, technology and field routes.
   All motion is user initiated through the shared reduced-motion-aware controls.
   Display and measurement use the same state. No mission or save data here. */
(function (D) {
  'use strict';
  const mint='#86eadc',gold='#ffce87',blue='#a6ccff',rose='#ff8ea5',violet='#c3afff',
    ink='#eaf6ff',grid='#34516d',dark='#0b1629';
  const TAU=2*Math.PI,{sin,cos,abs,round,min,max}=Math;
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
  function arrow(a,b,x,y,c,width=2.3){
    const t=Math.atan2(y-b,x-a),k=min(8,Math.hypot(x-a,y-b)*.5);
    return line(a,b,x,y,c,width)+poly([[x,y],[x-k*cos(t-.43),y-k*sin(t-.43)],[x-k*cos(t+.43),y-k*sin(t+.43)]],c);
  }
  const choice=(s,key,list)=>list.map((name,i)=>[name,()=>{s[key]=i},s[key]===i]);
  // Only display a previous run when its settings still match the controls.
  function trial(s,values) {
    const key=values.join(',');
    return {t:s.run===key?s.progress:0,run:t=>{s.run=key;s.progress=t}};
  }

  // Same pitch on both wheels. A tooth at the right of the driver meets
  // a gap at the left of the driven gear. Rotation reverses at the mesh.
  function wheel(x,y,n,r,theta,color,fill) {
    const point=(i,d)=>{const a=i*TAU/n+theta;return [f(x+d*cos(a)),f(y+d*sin(a))]};
    const rim=Array.from({length:n},(_,i)=>[point(i-.3,r-3),point(i-.17,r+2.6),point(i+.17,r+2.6),point(i+.3,r-3)]).flat();
    return poly(rim,fill,color,1.25)+ring(x,y,r*.5,color,1)+
      line(x,y,...point(-n/4,r-4),ink,2.5)+dot(...point(-n/4,r-4),3.4,ink)+dot(x,y,4.5,dark);
  }
  D.add('machines',{
    title:'Clockwork crane',
    goal:'The gold motor makes four clockwise turns. Get exactly two blue turns. Choose the direction you expect, then run the gears.',
    init:()=>({motor:16,drum:20}),
    render(s,u){
      const {t,run}=trial(s,[s.motor,s.drum,s.guess]),n=4*s.motor/s.drum;
      const a=1.52*s.motor,b=1.52*s.drum;
      u.draw(wheel(160-b,83,s.motor,a,t*TAU*4,gold,'#603e24')+
        wheel(160+a,83,s.drum,b,Math.PI/s.drum-t*TAU*n,blue,'#26466c')+
        txt(70,17,'Motor · '+s.motor,gold)+txt(242,17,'Drum · '+s.drum,blue)+
        txt(70,159,f(4*t)+' turns',gold)+txt(242,159,f(n*t)+' turns',blue),
        `Motor with ${s.motor} teeth, drum with ${s.drum} teeth. Motor ${f(t*4)} turns. Drum ${f(t*n)} turns.${t?' The drum turns counterclockwise.':''}`);
      u.slider('motor','Motor teeth',8,24,4);
      u.slider('drum','Drum teeth',12,36,4);
      u.buttons(choice(s,'guess',['Clockwise','Counterclockwise']));
      if(s.guess==null){u.read('Choose the drum direction. The number on each wheel is its tooth count.');return}
      u.animate('Run four turns',run,4);
      if(t===1){
        const math=`${s.motor*4} teeth pass the join. The drum makes ${s.motor*4} ÷ ${s.drum} = ${f(n)} turns. `;
        const ok=s.guess===1 && n===2;
        u.note(math+(ok?'The two turns are counterclockwise. The crane is ready.':s.guess===0?'The gears turn opposite ways.':n>2?'Try more drum teeth or fewer motor teeth.':'Try fewer drum teeth or more motor teeth.'),ok?'ok':'try');
      }
    }
  });

  D.add('structures',{
    title:'Bridge scales',
    goal:'Slide the crate along a weightless model bridge. Make the left support carry 6 N and the right support 18 N.',
    init:()=>({x:4,weight:24}),
    render(s,u){
      const x=28+22*s.x,r=s.weight*s.x/12,l=s.weight-r,balanced=l===6&&r===18;
      const force=(p,v,color)=>arrow(p,127,p,127-v*1.38,color,3)+txt(p,145,v+' N',color);
      u.draw(box(21,71,278,9,grid,blue)+many(13,i=>line(28+22*i,64,28+22*i,71,blue,1.5))+
        poly([[14,96],[42,96],[28,81]],grid,blue)+poly([[278,96],[306,96],[292,81]],grid,blue)+
        box(x-22,32,44,31,'#655030',gold)+txt(x,53,s.weight+' N',gold)+arrow(x,9,x,28,gold)+
        force(28,l,mint)+force(292,r,violet)+txt(160,113,s.x+' m from left')+txt(160,154,'12 m span',blue),
        `Crate at ${s.x} meters of 12. Left support ${l} N, right support ${r} N.`,
        x=>{s.x=clamp(0,round((x-28)/22),12)});
      u.slider('x','Crate position',0,12,1,' m');
      u.slider('weight','Crate weight',12,36,12,' N');
      u.read(`The scales add to ${l+r} N. The right scale takes ${s.x}/12 of that load.`);
      u.note(balanced?'Both readings match. Three quarters of the way across gives the right support three quarters of the weight.':
        s.weight!==24?'Check the total of the two target readings before moving the crate.':
        r<18?'Move the crate closer to the right support.':'Move the crate back toward the left support.',balanced?'ok':'try');
    }
  });

  D.add('materials',{
    title:'Which strip is stiffer?',
    goal:'Pull two strips with the same force. Predict which material is stiffer. Match their cross sections to test your prediction.',
    init:()=>({force:10,area:20}),
    render(s,u){
      // Both start at 100 mm. F / area is stress in MPa. Moduli are 20 and 30 MPa.
      const a=100*s.force/s.area/20,b=100*s.force/10/30,matched=s.area===10;
      const strip=(y,name,c,area,dx)=>{
        const end=42+184+1.84*dx,h=area;
        return txt(16,y+5,name,c)+box(42,y-h/2,184,h,'#294765',c,1)+
          box(226,y-h/2,1.84*dx,h,c,'none',0)+arrow(end+3,y,end+17,y,c)+
          txt(149,y+28,area+' mm²   ·   +'+f(dx)+' mm',c);
      };
      u.draw(line(42,21,42,141,blue,5)+line(226,20,226,135,grid,2,true)+txt(131,18,'100 mm at rest',blue)+
        strip(49,'A',gold,s.area,a)+strip(116,'B',mint,10,b),
        `Same force of ${s.force} N. A extends ${f(a)} mm with area ${s.area} square mm. B extends ${f(b)} mm with area 10 square mm.`);
      u.slider('force','Pull on each',5,30,5,' N');
      u.buttons(choice(s,'guess',['A stiffer','B stiffer','Same stiffness']));
      u.buttons([['Original strips',()=>{s.area=20},!matched],['Match sections',()=>{s.area=10},matched]]);
      if(!matched)u.read('The gold strip looks stiffer, but the force is spread over twice as much area. Test both at 10 mm².');
      else if(s.guess==null)u.read('Each strip now has the same starting length, force and end area. Which stretches less?');
      else u.note('Strip B stretches less at equal stress. Its elastic modulus is 30 MPa compared with 20 MPa for A.',s.guess===1?'ok':'try');
    }
  });

  D.add('robotics',{
    title:'Two-joint pickup',
    goal:'Rotate the shoulder and elbow of a two-link arm. Place the green tip on each gold target and collect both parcels.',
    init:()=>({base:45,elbow:0,picked:0}),
    render(s,u){
      const a=TAU*s.base/360,b=TAU*s.elbow/360+a;
      const joint=[3*cos(a),3*sin(a)],tip=[joint[0]+2*cos(b),joint[1]+2*sin(b)];
      const where=([x,y])=>[160+14*x,84-14*y],p=where(joint),q=where(tip),target=s.picked===0?[3,2]:[-2,3];
      const hit=Math.hypot(tip[0]-target[0],tip[1]-target[1])<1e-6,done=s.picked===2;
      u.draw(ring(160,84,70,grid,1)+ring(160,84,14,grid,1)+line(83,84,237,84)+line(160,10,160,158)+
        many(11,i=>line(90+14*i,81,90+14*i,87,blue,1)+line(157,14+14*i,163,14+14*i,blue,1))+
        (!done?ring(...where(target),9,gold,3):'')+line(160,84,...p,blue,7)+line(...p,...q,violet,6)+
        dot(160,84,6,ink)+dot(...p,5,ink)+dot(...q,5,mint)+
        txt(44,23,'Target',gold)+txt(44,43,done?'done':target.join(', '),gold)+
        txt(274,123,'Picked',mint)+txt(274,144,s.picked+' of 2',mint),
        `Tip at ${f(tip[0])}, ${f(tip[1])}. ${done?'Both parcels picked up.':'Target at '+target.join(', ')+'.'}`);
      u.slider('base','Shoulder',-180,180,15,'°');
      u.slider('elbow','Elbow bend',-180,180,15,'°');
      u.read(`Tip now (${f(tip[0])}, ${f(tip[1])}). The blue link is 3 units and the purple link 2. Zero points right. Positive angles turn left.`);
      u.buttons([['Pick up parcel',()=>{s.picked++},null,!hit||done]]);
      if(done)u.note('Delivered both. The elbow angle is measured from the moving blue link, so rotating the shoulder carries the whole arm.','ok');
      else if(hit)u.note('Tip aligned. Pick up the parcel.');
      else u.note('Both targets need a right-angle bend. Turn the shoulder to place the longer link first.');
    }
  });

  D.add('renewables',{
    title:'Sunset at the station',
    goal:'Daytime use is 10 kWh. The night shift needs 20 kWh. Find the fewest panels that power both shifts after storage losses.',
    init:()=>({panels:4}),
    render(s,u){
      const {t,run}=trial(s,[s.panels]),day=s.panels*5,spent=10,surplus=day-spent,night=surplus*.8;
      const charge=surplus*(t<.5?2*t:2-2*t),delivered=night*max(0,2*t-1);
      const visible=max(0,1-2*t);
      u.draw(line(10,110,308,110,grid,1)+dot(41,95-65*visible,15,visible?gold:blue)+
        many(s.panels,i=>box(16+18*(i%5),65+20*Math.floor(i/5),15,15,'#275273',blue,1))+
        arrow(110,82,141,82,visible?gold:grid)+box(148,26,59,80,dark,blue)+
        box(153,101-charge*1.68,49,charge*1.68,mint,'none',1)+arrow(215,82,241,82,t>.5?mint:grid)+
        box(248,27,57,79,dark,blue)+box(253,101-delivered*2,47,delivered*2,violet,'none',1)+
        line(245,61,308,61,gold,2,true)+txt(178,17,'Store',mint)+txt(276,17,'Night',violet)+
        txt(57,137,day+' kWh',gold)+txt(178,137,f(charge)+' kWh',mint)+txt(276,137,f(delivered)+' kWh',violet),
        `Panels generate ${day} kWh. Store holds ${f(charge)} kWh. Delivered at night ${f(delivered)} kWh.`);
      u.slider('panels','Panels',2,10);
      u.read('Each panel supplies 5 kWh by sunset. After daytime use the store returns 80% of the surplus at night.');
      u.animate('Run day and night',run,3);
      if(t===1)u.note(`${day} − 10 = ${surplus} kWh left at sunset. The store sends ${night} kWh back. `+
        (night<20?'Add panels to meet the night demand.':night>20?'Try removing a panel to find the minimum.':'Both shifts covered. One fewer panel would leave the night shift short.'),night===20?'ok':'try');
    }
  });

  D.add('sensors',{
    title:'Zero the meter',
    goal:'Calibrate the light meter. Darkness should read 0, and the reference lamp should read 80. Then test it at half brightness.',
    init:()=>({offset:0,gain:1,light:0}),
    render(s,u){
      const raw=4+16*s.light,read=x=>(x-s.offset)*s.gain,value=read(raw),calibrated=read(4)===0&&read(36)===80;
      const x=v=>86+v*1.5;
      u.draw(box(12,12,47,55,grid)+dot(35.5,39,16,[dark,'#a48747',gold][s.light])+
        txt(117,30,'Sensor',blue)+txt(117,52,raw+' mV')+arrow(160,40,194,40,mint)+
        txt(251,30,'Display',blue)+txt(251,52,value,mint)+
        line(x(-40),108,x(144),108,grid,6)+many(5,i=>{
          const v=40*i-40;
          return line(x(v),99,x(v),118,blue,1.5)+txt(x(v),138,v,blue);
        })+arrow(x(value),78,x(value),102,mint,3)+
        ring(x(40*s.light),108,7,gold,2),
        `Raw ${raw} millivolts. Corrected display ${value}. Reference target ${40*s.light}.`);
      u.buttons(choice(s,'light',['Dark','Half light','Full light']));
      u.slider('offset','Subtract offset',0,12,1,' mV');
      u.slider('gain','Gain',.5,4,.5,'×');
      u.read(`Display = (${raw} − ${s.offset}) × ${s.gain} = ${value}. The gold ring marks the target.`);
      if(calibrated && s.light===1)u.note('Half light gives 40. Removing the dark offset and then setting the gain matches all three references.','ok');
      else if(calibrated)u.note('Both endpoints match. Switch to half light to verify the middle.');
      else if(read(4)!==0)u.note('Start in the dark. Adjust the offset until the meter reads zero.');
      else u.note('The dark reading is right. Select full light and adjust only the gain.');
    }
  });

  D.add('imaging',{
    title:'Build a pinhole camera',
    goal:'Drag the screen to make a 12 mm image of a 40 mm arrow. Keep that size when the object moves farther away.',
    init:()=>({distance:120,screen:15}),
    render(s,u){
      const d=s.distance,h=40*s.screen/d,x0=216-d,x=216+s.screen;
      const hit=abs(h-12)<1e-7;
      u.draw(line(14,85,303,85,grid,1.5,true)+line(216,12,216,82,blue,5)+line(216,88,216,154,blue,5)+
        line(x,44,x,128,violet,6)+arrow(x0,85,x0,45,gold,4)+line(x0,45,x,85+h,gold,1.5)+
        arrow(x,85,x,85+h,mint,3)+line(227,97,302,97,grid,1.4,true)+
        txt(x0,29,'40 mm',gold)+txt(216,163,'Hole',blue)+txt(264,29,'Screen',violet)+
        txt(108,125,d+' mm',gold)+txt(266,148,f(h)+' mm',mint),
        `Object ${d} mm from hole, screen ${s.screen} mm behind. Image is inverted, height ${f(h)} mm.`,
        x=>{s.screen=clamp(6,3*round((x-216)/3),60)});
      u.slider('screen','Screen distance',6,60,3,' mm');
      u.read('The dashed marker below the axis is the 12 mm target. Image height = 40 × screen distance ÷ object distance.');
      if(s.distance===120)u.buttons([['Move object to 180 mm',()=>{s.distance=180},null,!hit]]);
      if(hit)u.note(s.distance===120?'Image aligned. Move the object away and see what changes.':'The object moved half as far again and so did the screen. The image has the original size.',s.distance===120?'':'ok');
      else u.note(h<12?'The image is too short. Move the screen farther from the hole.':'The image is too tall. Move the screen toward the hole.');
    }
  });

  D.add('audio',{
    title:'Cancel a test pulse',
    goal:'Line up the violet test pulse with the blue one. Make their sum flat by choosing the right sign and gain.',
    init:()=>({delay:2,gain:50,sign:0}),
    render(s,u){
      const sample=k=>[0,3,6,4,-3,-5,-1,0][k]||0;
      const a=i=>sample(i-4),b=i=>sample(i-4-s.delay)*s.gain/100*(s.sign?-1:1);
      const total=i=>a(i)+b(i),peak=Math.max(...Array.from({length:16},(_,i)=>abs(total(i))));
      const trace=(y,fn,c,scale)=>many(15,i=>line(30+i*18,y-scale*fn(i),48+i*18,y-scale*fn(i+1),c,2.4))+
        many(16,i=>dot(30+i*18,y-scale*fn(i),2.2,c));
      u.draw(txt(64,17,'A',blue)+txt(254,17,'B',violet)+line(20,49,310,49,grid,1)+
        trace(49,a,blue,3)+trace(49,b,violet,3)+line(20,119,310,119,grid,1)+trace(119,total,mint,2.2)+
        txt(160,161,'Largest mixed amplitude · '+peak,mint),
        `Pulse B is delayed by ${s.delay} samples, gain ${s.gain} percent, ${s.sign?'inverted':'original'} sign. Largest mixed amplitude ${peak}.`);
      u.slider('delay','Delay of B',-3,3,1,' samples');
      u.slider('gain','Gain of B',50,150,25,'%');
      u.buttons(choice(s,'sign',['Keep sign','Invert B']));
      u.note(!peak?'Every pair of samples has equal size and opposite signs. The sum is zero at every instant.':
        s.delay?'Align the pulses in time before changing sign or height.':
        !s.sign?'The pulses line up. Try reversing the sign of B.':'Now match the heights. One pulse still outweighs the other.',!peak?'ok':'');
    }
  });

  D.add('flight',{
    title:'Glide to the marker',
    goal:'A model sinks 1 m each second and moves through the air at 6 m/s. Land it on the 60 m marker in both wind tunnels.',
    init:()=>({height:6,tunnel:0}),
    render(s,u){
      const wind=s.tunnel?-1:4,speed=6+wind,d=speed*s.height;
      const {t,run}=trial(s,[s.tunnel,s.height]);
      const x=25+1.83*d*t,y=141-8*s.height*(1-t),goal=25+1.83*60;
      const start=141-8*s.height;
      u.draw(many(4,i=>line(25,141-i*32,302,141-i*32,grid,1)+txt(12,145-i*32,i*4,blue))+
        line(25,141,305,141,blue,2)+box(goal-5,137,10,9,gold)+txt(goal,162,'60 m',gold)+
        line(25,start,x,y,mint,2,true)+
        poly([[x+12,y],[x-7,y+5],[x-3,y],[x-8,y-7]],mint)+
        arrow(165,21,165+wind*17,21,gold,3)+txt(244,40,s.tunnel?'Headwind 1 m/s':'Tailwind 4 m/s',gold),
        `Launch ${s.height} m. Ground speed ${speed} m/s. Distance ${f(d*t)} m. Target 60 m.`);
      u.slider('height','Release height',4,14,1,' m');
      u.read(`Horizontal ground speed = 6 ${wind<0?'− 1':'+ 4'} = ${speed} m/s. The height scale is in meters.`);
      u.animate('Release glider',run,2.5);
      if(t===1){
        const hit=d===60;
        u.note(`Flight time ${s.height} s. Distance ${speed} × ${s.height} = ${d} m. `+
          (hit?s.tunnel?'Both landings on target. A headwind required more time aloft.':'Right on the marker. Try the headwind tunnel.':
          d<60?'Increase release height.':'Release from a lower point.'),hit&&s.tunnel?'ok':hit?'':'try');
        if(hit&&!s.tunnel)u.buttons([['Try the headwind',()=>{s.tunnel=1}]]);
      }
    }
  });

  D.add('fabrication',{
    title:'Slice the camera base',
    goal:'Build exactly 5 mm of height in at most 13 layers. The first layer is 0.2 mm thick. Choose the thickness and number of remaining layers.',
    init:()=>({thick:.3,layers:8}),
    render(s,u){
      const {t,run}=trial(s,[s.thick,s.layers]),n=round(t*(s.layers+1)),scale=8;
      const stack=n?f(.2+(n-1)*s.thick):0,hit=stack===5&&n<=13;
      const layer=(bottom,h,c)=>poly([[76,bottom],[194,bottom],[194,bottom-h],[76,bottom-h]],c,grid,.7)+
        poly([[194,bottom],[230,bottom-16],[230,bottom-h-16],[194,bottom-h]],'#417e99',grid,.7)+
        poly([[76,bottom-h],[194,bottom-h],[230,bottom-h-16],[112,bottom-h-16]],c,grid,.7);
      u.draw(poly([[42,144],[217,144],[259,121],[84,121]],grid,blue)+
        many(n,i=>i===0?layer(142,scale*.2,gold):layer(142-(.2+(i-1)*s.thick)*scale,scale*s.thick,i%2?'#459bad':mint))+
        line(20,102,297,102,gold,1.6,true)+txt(276,93,'5 mm',gold)+txt(61,21,'Layers · '+n,mint)+
        txt(245,21,stack+' mm',mint),
        `Stack contains ${n} layers and is ${stack} mm tall. Target 5 mm in at most 13 layers.`);
      u.slider('thick','Later thickness',.2,.8,.1,' mm');
      u.slider('layers','Later layers',4,16);
      u.animate('Print the stack',run,2.3);
      if(t===1)u.note(`0.2 + ${s.layers} × ${s.thick} = ${stack} mm in ${n} layers. `+
        (hit?'Both targets met. Try another combination.':stack===5?'Right height. Use thicker layers to finish in fewer passes.':stack<5?'The stack is short.':'The stack is too tall.'),hit?'ok':'try');
      else u.read('The count includes the single gold starting layer. The dashed line marks the front edge of the target height.');
    }
  });

  D.add('weather',{
    title:'Catch the first cloud',
    goal:'Mark the height where the rising air will reach its dew point. Launch a balloon, then repeat with drier air.',
    init:()=>({dry:0,mark:1}),
    render(s,u){
      const dew=s.dry?2:6,gap=18-dew,base=gap/8,hit=base===s.mark;
      const {t,run}=trial(s,[s.mark,s.dry]),h=base*t;
      const y=km=>146-53*km,temp=c=>163+6*c,air=18-10*h,wet=dew-2*h;
      u.draw(many(6,i=>line(42,y(i/2),297,y(i/2),grid,1)+txt(22,y(i/2)+4,i/2,blue))+
        line(45,y(s.mark),298,y(s.mark),gold,2,true)+
        line(temp(18),146,temp(air),y(h),rose,3)+line(temp(dew),146,temp(wet),y(h),mint,3)+
        dot(temp(air),y(h),4,rose)+dot(temp(wet),y(h),4,mint)+
        dot(83,y(h),9,violet)+line(83,y(h)+8,83,y(h)+15,violet,2)+
        (t===1?dot(65,y(h)-11,11,ink)+dot(80,y(h)-15,15,ink)+dot(96,y(h)-10,10,ink):'')+
        txt(228,164,'Air '+f(air)+'°C',rose)+txt(119,164,'Dew '+f(wet)+'°C',mint),
        `Height ${f(h)} km. Air ${f(air)}°C. Dew point ${f(wet)}°C. Prediction ${s.mark} km.`,
        (_,v)=>{s.mark=clamp(.25,round((146-v)/53*4)/4,2.5)});
      u.slider('mark','Cloud marker',.25,2.5,.25,' km');
      u.read(`Start at 18°C with a dew point of ${dew}°C. For every kilometer, air cools 10°C and dew point drops 2°C in this model.`);
      u.animate('Launch balloon',run,2.6);
      if(t===1){
        u.note(`The gap of ${gap}°C closes by 8°C per kilometer. Cloud forms at ${base} km. `+
          (hit?s.dry?'Both predictions matched. Drier air needs a longer ascent.':'Good mark. Now lower the initial dew point.':'Move your marker and test again.'),
          hit&&s.dry?'ok':hit?'':'try');
        if(hit&&!s.dry)u.buttons([['Try drier air',()=>{s.dry=1}]]);
      }
    }
  });

  D.add('geology',{
    title:'Time the tremor',
    goal:'Play the trace from a distant tremor. Mark the arrival gap, then infer how far the pulses traveled.',
    init:()=>({gap:4,dist:30,site:0}),
    render(s,u){
      const travel=s.site?14:9,start=s.site?3:5,p=travel+start,q=2*travel+start,distance=travel*6;
      const x=v=>18+v*7.8,t=s.time||0,stop=36*t,done=t===1;
      const trace=v=>{
        const pulse=(a,h)=>v>=a&&v<a+4?h*cos((v-a)*5)*Math.exp(-(v-a)*.43):0;
        return 87+pulse(p,29)+pulse(q,41);
      };
      u.draw(line(18,87,x(36),87,grid)+many(7,i=>line(x(6*i),127,x(6*i),135,blue)+txt(x(6*i),151,6*i,blue))+
        many(Math.floor(stop*10),i=>line(x(i/10),trace(i/10),x((i+1)/10),trace((i+1)/10),mint,1.7))+
        line(x(stop),34,x(stop),130,violet,1.5)+
        (stop>=p?txt(x(p),23,'P · '+p+' s',mint)+line(x(p),30,x(p),128,mint,1,true):'')+
        (stop>=q?txt(x(q),23,'S · '+q+' s',mint)+line(x(q),30,x(q),128,mint,1,true):'')+
        (done?line(x(p),42,x(p+s.gap),42,gold,3)+dot(x(p+s.gap),42,4,gold):''),
        `Trace to ${f(stop)} s.${stop>=p?' P arrives at '+p+' s.':''}${stop>=q?' S arrives at '+q+' s.':''}${done?' Marked gap '+s.gap+' s.':''}`);
      u.animate('Play the trace',v=>{s.time=v},3.2);
      u.read('Time runs in seconds. P travels 6 km each second, S travels 3 km. Every 6 km of rock adds one second to the delay.');
      if(!done)return;
      u.slider('gap','Arrival gap',1,17,1,' s');
      u.slider('dist','Path length',6,102,6,' km');
      const hit=s.gap===travel&&s.dist===distance;
      u.note(hit?`The gap is ${q} − ${p} = ${travel} s. Both pulses traveled ${distance} km.`:
        s.gap!==travel?'Slide the gold line from the first pulse to the start of the second.':'Your times match. Convert the delay to distance.',hit?'ok':'');
      if(hit)u.buttons([['Change station',()=>{s.site=1-s.site;s.time=0}]]);
    }
  });

  D.add('oceans',{
    title:'Map the hidden shelf',
    goal:'Send a sonar pulse at each of three buoys. Use the round-trip reading to draw a depth profile of the shelf.',
    init:()=>({site:0,guess:15,found:[0,0,0]}),
    render(s,u){
      const depth=[36,72,48],i=s.site,at=depth[i],x=j=>58+102*j,y=h=>38+1.3*h;
      const t=s.ping===i?s.time:0,done=t===1,complete=s.found.every(Boolean);
      const position=t<=.5?2*t:2*(1-t),ms=4*at/3;
      u.draw(box(6,38,308,126,'#102e4d')+line(6,38,314,38,blue)+
        many(3,j=>{
          const v=s.found[j],a=x(j);
          return txt(a,18,'Buoy '+'ABC'[j],i===j?gold:blue)+box(a-13,28,26,12,i===j?gold:blue)+
            (v?box(a-40,y(v),80,164-y(v),'#316579')+txt(a,y(v)-6,v+' m',mint):'');
        })+(t>0&&!done?dot(x(i),y(at*position),5,t<=.5?gold:mint):'')+
        (done&&!s.found[i]?line(x(i)-34,y(s.guess),x(i)+34,y(s.guess),gold,3):'')+
        (complete?line(x(0),y(depth[0]),x(1),y(depth[1]),mint,2)+line(x(1),y(depth[1]),x(2),y(depth[2]),mint,2):''),
        `Buoy ${'ABC'[i]}. ${done?'Return time '+ms+' ms.':'Waiting for an echo.'} Depths in meters ${s.found.map(h=>h||'unknown').join(', ')}.`);
      u.buttons(choice(s,'site',['Buoy A','Buoy B','Buoy C']));
      u.animate('Send a ping',v=>{s.ping=i;s.time=v},1.8);
      u.read(done?`Return time ${ms} ms. Sound travels 1.5 m each millisecond. The pulse went down and back.`:'Each buoy sends a pulse straight down from the surface. Send a ping to read the timer.');
      if(complete){u.note('The middle buoy has the longest return time. It sits over the deepest part of the profile.','ok');return}
      if(s.found[i]){u.note('That sounding is logged. Select an uncharted buoy.');return}
      if(!done)return;
      u.slider('guess','Depth marker',3,90,3,' m');
      u.buttons([['Log depth',()=>{if(s.guess===at)s.found[i]=at;s.tried=i;s.test=s.guess}]]);
      if(s.tried===i&&s.test===s.guess)u.note('Your depth would give a return time of '+(s.guess*4/3)+' ms. Compare that with the measured time.','try');
    }
  });

  D.add('navigation',{
    title:'A tilted compass',
    goal:'Aim the green needle at a beacon 60° clockwise from true north. This dial reads from the gold north arrow. Align both training dials.',
    init:()=>({reading:90,dial:0}),
    render(s,u){
      const shift=s.dial?30:15,truth=(s.reading+shift)%360,hit=truth===60;
      const at=(deg,r)=>[146+r*sin(deg*TAU/360),85-r*cos(deg*TAU/360)];
      u.draw(ring(146,85,65,grid,2)+many(24,i=>line(...at(i*15,57),...at(i*15,64),blue,1))+
        line(146,85,...at(0,67),ink,2,true)+txt(146,14,'N',ink)+
        arrow(146,85,...at(shift,68),gold,3)+arrow(146,85,...at(truth,54),mint,4)+dot(146,85,5,blue)+
        ring(...at(60,54),8,rose,2)+txt(42,65,'Offset',gold)+txt(42,85,shift+'° E',gold)+
        txt(264,100,'True',mint)+txt(264,121,truth+'°',mint),
        `North offset ${shift} degrees east. Compass ${s.reading} degrees, true ${truth} degrees. Beacon 60 degrees true.`,
        (x,y)=>{if(Math.hypot(x-146,y-85)>15)s.reading=(round((Math.atan2(x-146,85-y)*360/TAU-shift)/5)*5+360)%360});
      u.slider('reading','Compass bearing',0,355,5,'°');
      u.read('Rotate the needle or use the slider. The dial’s north is '+shift+'° clockwise from true north.');
      if(hit&&!s.dial)u.buttons([['Change the reference',()=>{s.dial=1}]]);
      u.note(hit?`${s.reading}° + ${shift}° = 60° true. `+(s.dial?'The second dial needs a smaller reading for the same target.':'The first dial is aligned. Switch to the next one.'):
        'The red ring marks the beacon. Count the angle from the gold arrow to that ring.',hit&&s.dial?'ok':'');
    }
  });

  D.add('planets',{
    title:'Race the local noon',
    goal:'Choose a spin rate and predict how many noon-to-noon days fit into one orbit. Watch the gold landmark face the sun.',
    init:()=>({spins:5,days:2}),
    render(s,u){
      const {t,run}=trial(s,[s.spins,s.days]),a=-TAU*t,b=Math.PI-s.spins*TAU*t;
      const x=158+105*cos(a),y=83+55*sin(a),count=Math.floor((s.spins-1)*t+1e-9);
      // A tilted circular orbit projects to an ellipse. Apply the same projection
      // to the surface marker so each solar noon really lines up with the sun.
      const dx=22*cos(b),dy=22*55/105*sin(b);
      const noon=abs((s.spins-1)*t-round((s.spins-1)*t))<.035;
      u.draw('<ellipse cx="158" cy="83" rx="105" ry="55" stroke="'+grid+'" fill="none" stroke-width="2"/>'+
        dot(158,83,17,gold)+line(158,83,x,y,noon?gold:blue,1.5,true)+dot(x,y,21,'#245584')+
        ring(x,y,21,blue)+line(x,y,x+dx,y+dy,mint,3)+dot(x+dx,y+dy,4.2,gold)+
        txt(49,20,'Spins '+f(s.spins*t),blue)+txt(265,158,'Days '+count,gold),
        `Spin turns since start ${f(s.spins*t)}. Completed solar days ${count}. ${noon?'Near local noon.':''}`);
      u.slider('spins','Spins per orbit',2,8);
      u.slider('days','Predicted days',1,8);
      u.animate('Follow one orbit',run,5);
      if(t===1)u.note(`The world spins ${s.spins} times. Facing the moving sun uses one turn, leaving ${count} complete solar days. `+
        (count===s.days?'Your count matches. Change the spin rate to test the pattern.':'Change your prediction and try the orbit again.'),count===s.days?'ok':'try');
      else u.read('Spin and orbit run the same way. The count starts at noon and adds one each time the landmark faces the sun again.');
    }
  });
})(window.MCDiscovery);
