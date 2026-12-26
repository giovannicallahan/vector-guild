/* Fieldwork. All measurements in these field notebooks are invented.
   Each SVG is drawn from the same state as the accessible controls. */
(function(D){
  'use strict';
  const {PI,cos,sin,round,min,max,hypot,abs}=Math,tau=2*PI;
  const mint='#82edcf',gold='#ffd487',cream='#fff1dc',blue='#95ccff',pink='#ff99a7',
    violet='#c3afff',dark='#0b1629',ink='#eaf6ff',slate='#506785';
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const fmt=x=>+x.toFixed(2),clamp=(x,a,b)=>max(a,min(x,b));
  const text=(x,y,t,c=ink,align='middle')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${align}">${t}</text>`;
  const path=(d,c,w=1.5,fill='none',dash='')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
  const shape=(d,c)=>path(d,'none',0,c);
  const line=(x,y,a,b,c,w=2,dash='')=>path(`M${x} ${y}L${a} ${b}`,c,w,'none',dash);
  const rect=(x,y,w,h,c,r=0,border='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}" stroke="${border}"/>`;
  const dot=(x,y,r,c,stroke='none',width=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${width}"/>`;
  const oval=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
  const grad=(id,a,b)=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const row=(s,key,names)=>names.map((name,i)=>[name,()=>{s[key]=i},s[key]===i]);
  function run(s,...args){
    // A playback belongs to a specific combination of the controls.
    const key=args.join('/');
    return {t:s.run===key?s.elapsed:0,advance:t=>{s.run=key;s.elapsed=t}};
  }

  const scene=(a,b)=>grad('field-horizon',a,b)+rect(0,0,320,168,'url(#field-horizon)');
  const caption=(x,y,w,t,c=ink)=>rect(x-w/2,y-15,w,20,dark,5)+text(x,y,t,c);
  const opacity=(markup,alpha)=>`<g opacity="${alpha}">${markup}</g>`;
  const group=(markup,x,y,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle})">${markup}</g>`;
  const pin=(x,y,c)=>dot(x,y,6,dark,c,1.7)+dot(x,y,2.6,c);
  const sun=(x,y,r)=>dot(x,y,r*1.73,'#ffeca820')+dot(x,y,r*1.27,'#ffeca843')+dot(x,y,r,'#fff0bd');
  const marker=(x,y,c)=>line(x,y,x,y-24,ink,1.5)+shape(`M${x} ${y-24}l14 4 -14 6Z`,c);
  const peaks=(y,c)=>group(shape('M0 50V23L45 7 72 24 97 14 142 27 192 5 230 20 272 0 320 26V50Z',c),0,y);
  function sail(x,y,c){
    return group(shape('M-16 -5H16L10 2H-10Z',c)+line(0,-5,0,-29,ink,1.6)+shape('M2 -28V-7H14Z',cream)+shape('M-2 -24V-7H-13Z',c),x,y);
  }
  D.add('wetlands',{
    title:'Two pools, one level',
    goal:'Set a pump to make both pools reach the same depth after 10 seconds.',
    init:()=>({rate:500}),
    render(s,u){
      const {t,advance}=run(s,s.rate),liters=s.rate*t*10,left=80-liters/200,right=20+liters/400;
      const pool=(x,w,h,name)=>{
        const level=136-h;
        return rect(x,45,w,91,'#152c48',4)+rect(x+2,level,w-4,h,'#207baa',3)+
          line(x+3,level,x+w-3,level,mint,2.5)+many(7,i=>line(x+3,126-i*10,x+10,126-i*10,blue,1))+
          caption(x+w/2,28,86,name)+text(x+w/2,155,fmt(h)+' cm',mint);
      };
      const art=scene('#263d62','#bfac9e')+peaks(27,'#405a67')+
        shape('M0 59Q118 43 320 68V168H0Z','#25524e')+
        pool(14,86,left,'20 m²')+pool(144,162,right,'40 m²')+
        line(79,129,166,129,'#102238',9)+line(79,129,166,129,blue,3)+
        dot(122,129,14,'#345371',gold,1.4)+group(many(4,i=>group(shape('M0 -1Q-7 -8 0 -11L3 -1Z',gold),0,0,i*90)),122,129,t*900)+
        line(12,96,306,96,gold,1.5,'4 5');
      u.draw(art,`Small pool ${fmt(left)} cm, wide pool ${fmt(right)} cm. The dashed level is 40 cm.`);
      u.slider('rate','Pump flow',400,1200,50,' L/s');
      u.animate('Run the pump',advance,2.9);
      u.read('A 1 cm rise takes 200 L on the left and 400 L on the right. Aim for 40 cm.');
      if(t<1)u.note('Start with depths of 80 cm and 20 cm. Each liter leaving the small pool goes into the wide one.','try');
      else if(left!==right)u.note(left>right?'The small pool is still deeper. Increase the flow.':'Water passed the level mark. Reduce the flow.','try');
      else u.note('Moving 8000 L brings both pools to 40 cm. One falls 40 cm and the other rises 20 cm.','ok');
    }
  });

  D.add('reefs',{
    title:'Unbend the reef photo',
    goal:'A 16 cm square looks 12 cm tall. Correct its tilt and find the true area of a patch seen as 10 cm by 9 cm.',
    init:()=>({scale:0,area:90}),
    render(s,u){
      const factor=[1,.75,.5][s.scale],side=12/factor,h=9/factor;
      function tile(x,y,width,height,c){
        const w=width*4.7,r=height*4.7;
        return rect(x-w/2,y-r/2,w,r,'#18334a',3,c)+
          many(5,i=>line(x-w/2+i*w/4,y-r/2,x-w/2+i*w/4,y+r/2,c,1)+line(x-w/2,y-r/2+i*r/4,x+w/2,y-r/2+i*r/4,c,1))+
          caption(x,y+4,81,width+' × '+height,c);
      }
      const art=scene('#146877','#102448')+
        many(25,i=>oval((107*i)%311,(31*i)%163,6+i%12,4+i%5,['#20616b','#245474','#28495a'][i%3]))+
        many(12,i=>dot(29*i,20+(i*47)%129,2+(i%3),'none','#93bdd5',1))+
        rect(41,44,76,76,'none',2,cream)+tile(79,82,16,side,gold)+tile(235,82,10,h,mint)+
        text(79,158,'Reference',gold)+text(235,158,'Patch',mint);
      u.draw(art,`With this correction the reference measures 16 by ${side} cm and the patch measures 10 by ${h} cm.`);
      u.buttons(row(s,'scale',['100%','75%','50%']));
      u.slider('area','Patch area',60,180,10,' cm²');
      u.read(`Height kept the chosen share. Width stayed fixed.`);
      if(side!==16)u.note(side<16?'The reference still looks short. Try a smaller visible fraction.':'Now the reference is too tall. Try a larger visible fraction.','try');
      else if(s.area!==120)u.note('The frame is square again. Multiply the corrected patch height by its unchanged width.','try');
      else u.note('The photograph kept three quarters of each height. Restoring the patch to 10 cm by 12 cm gives 120 cm².','ok');
    }
  });

  D.add('dunes',{
    title:'Catch the sand drift',
    goal:'A 12 cm layer blows off a strip 6 m wide. Spread all of it across a second strip of the same length until the new depth is 4 cm.',
    init:()=>({width:9}),
    render(s,u){
      const {t,advance}=run(s,s.width),depth=72/s.width;
      const h=12*(1-t),b=depth*t,w=7*s.width;
      const grains=many(34,i=>{
        const v=(t*2+(i*53%73)/73)%1;
        return dot(31+(107+(i*23%80)/80*w)*v,108-54*sin(v*PI)-i%10*3,i%3*.42+.8,cream);
      });
      const art=scene('#303760','#f89c76')+sun(269,33,15)+
        shape('M0 89Q98 32 185 78Q250 109 320 72V168H0Z','#a2585b')+
        shape('M0 114Q56 85 135 114Q205 132 320 81V168H0Z','#733f56')+
        rect(0,132,320,36,'#372e48')+rect(10,132-h*4,42,h*4,gold)+rect(129,132-b*4,w,b*4,'#f8b66a')+
        many(3,i=>line(14,20+9*i,65+i*13,20+9*i,cream,1.5)+shape(`M${62+i*13} ${16+i*9}l8 4 -8 4Z`,cream))+
        line(121,116,306,116,mint,1.8,'4 4')+
        opacity(grains,clamp(8*min(t,1-t),0,1))+pin(129+w,132,mint)+
        text(32,154,'6 m',gold)+text(129+w/2,154,s.width+' m',mint)+caption(62,72,82,fmt(h)+' cm')+caption(211,75,89,fmt(b)+' cm');
      u.draw(art,`Source depth ${fmt(h)} cm. Deposit depth ${fmt(b)} cm over a width of ${s.width} m.`,
        x=>{s.width=clamp(round((x-129)/7),6,24)});
      u.slider('width','Receiving width',6,24,1,' m');
      u.animate('Blow the sand across',advance,2.6);
      u.read('The destination width changes, but the total volume of sand stays fixed.');
      if(t<1)u.note('Drag the width marker or use the controls. Run the wind and compare the sand with the dashed line.','try');
      else if(s.width!==18)u.note(depth>4?'The layer is too deep. Widen the receiving strip.':'The sand lies below the mark. Try a narrower strip.','try');
      else u.note('The receiving strip is three times as wide. Its layer is one third as deep, just 4 cm.','ok');
    }
  });

  function flock(x,y,c){
    const wing=(dx,dy)=>group(path('M-7 -4Q-1 -3 0 2Q2 -3 7 -4',c,2.5),x+dx,y+dy);
    return wing(0,0)+wing(-13,9)+wing(-13,-9);
  }
  D.add('migration',{
    title:'Meet over Blue Island',
    goal:'A flock starts 40 km ahead and flies 20 km/h. Set the rear flock’s speed so both cross the island at 120 km together.',
    init:()=>({speed:28}),
    render(s,u){
      const {t,advance}=run(s,s.speed),hours=t*4,a=40+20*hours,b=s.speed*hours;
      const art=scene('#203f70','#edab7e')+sun(257,30,15)+peaks(54,'#43628c')+rect(0,94,320,74,'#154a6c')+
        many(22,i=>line((i*23)%306,97+i*13%60,(i*23)%306+9,97+i*13%60,'#286889',1.5))+
        shape('M174 139Q211 85 250 139Z','#368177')+marker(212,120,gold)+
        line(32,110,296,110,ink,1.3,'3 6')+line(212,16,212,115,cream,1.6,'4 4')+
        line(92,34,92+30*hours,34,mint,1.6)+line(32,74,32+1.5*b,74,gold,1.6)+
        flock(32+1.5*a,34,mint)+flock(32+1.5*b,74,gold)+caption(212,153,92,'120 km',gold)+
        caption(50,150,71,fmt(hours)+' h',mint);
      u.draw(art,`At ${fmt(hours)} hours the front flock is at ${fmt(a)} km and the rear flock is at ${fmt(b)} km. Blue Island is at 120 km.`);
      u.slider('speed','Rear speed',24,44,1,' km/h');
      u.animate('Fly to the island',advance,3.2);
      u.read(`The first flock has 80 km left. Its trip takes 4 hours. The second covers ${s.speed*4} km in that time.`);
      if(t<1)u.note('Watch the flocks as the first one reaches the island. The gold flock needs to gain exactly 40 km.','try');
      else if(b!==120)u.note(b<120?'The gold flock still trails. Try a faster speed.':'The gold flock crossed early. Try a slower speed.','try');
      else u.note('At 30 km/h the rear flock gains 10 km each hour. It closes the 40 km gap in 4 hours.','ok');
    }
  });

  D.add('canopy',{
    title:'Light through the leaves',
    goal:'Send 200 units of light through two filters. Get 120 units below the first filter and 48 below the second.',
    init:()=>({upper:80,lower:60}),
    render(s,u){
      const a=2*s.upper,b=fmt(a*s.lower/100);
      const filter=(y,x,t)=>rect(20,y,191,10,'#276859',5)+many(9,i=>oval(30+i*21,y+4,12,7,i%2?'#45a878':'#2c8969'))+
        line(21,y+5,212,y+5,'#0b443d',2)+pin(21+x*1.91,y+5,mint)+caption(261,y+9,69,t,gold);
      const beam=(y,h,x)=>opacity(rect(49,y,133,h,'#ffe89a')+many(7,i=>line(58+i*19,y,58+i*19,y+h,cream,1.5)),.075+.72*x/200);
      const art=scene('#1f4e54','#102b37')+sun(115,10,16)+beam(11,36,200)+beam(51,45,a)+beam(101,50,b)+
        filter(42,s.upper,s.upper+'%')+filter(95,s.lower,s.lower+'%')+
        text(260,23,'200 units')+text(260,79,a+' units',mint)+text(260,151,b+' units',mint)+
        rect(19,151,192,11,'#1e7657',5);
      u.draw(art,`First filter transmits ${s.upper} percent, leaving ${a} units. Second transmits ${s.lower} percent of those, leaving ${b}.`,
        (x,y)=>{s[y<75?'upper':'lower']=clamp(5*round((x-21)/9.55),10,95)});
      u.slider('upper','First filter',10,95,5,'%');
      u.slider('lower','Second filter',10,95,5,'%');
      u.read(`Move the dots. Readings are ${a} and ${b} units.`);
      if(a!==120)u.note(a>120?'The first filter is too bright. Let a smaller share through.':'The first filter is too dim. Let more through.','try');
      else if(b!==48)u.note('The first reading matches. What percentage of those 120 units reaches the second target?','try');
      else u.note('60% and then 40% gets 24% of the original light through.','ok');
    }
  });

  D.add('clouds',{
    title:'Repair the sky wheel',
    goal:'Mark sectors cloudy on either chart. The high layer covered A, B and C. The low layer covered C, D and F.',
    init:()=>({marked:[]}),
    render(s,u){
      const letters='ABCDEFGH'.split(''),target=['A','B','C','D','F'];
      const toggle=id=>{s.marked=s.marked.includes(id)?s.marked.filter(k=>k!==id):[...s.marked,id]};
      const point=(i,r)=>[86+r*cos((i-2)*PI/4),84+r*sin((i-2)*PI/4)];
      const art=scene('#112744','#193960')+
        letters.map((id,i)=>{
          const a=point(i,75),b=point(i+1,75),p=point(i+.5,55),on=s.marked.includes(id);
          return path(`M86 84L${a.join(' ')}A75 75 0 0 1 ${b.join(' ')}Z`,blue,1.4,on?'#235f59':'#0f2441')+
            text(p[0],p[1]+4,id,on?mint:ink)+(on?dot(...point(i+.5,35),3.4,mint):'');
        }).join('')+dot(86,84,21,dark,blue)+text(86,89,s.marked.length+'/8',gold)+
        text(239,28,'High chart',gold)+caption(239,52,96,'A  B  C')+
        text(239,87,'Low chart',mint)+caption(239,111,96,'C  D  F')+
        text(239,147,s.marked.length*12.5+'%',ink);
      u.draw(art,'High layer A, B and C. Low layer C, D and F. Selected sectors '+(s.marked.join(', ')||'none')+'.',
        (x,y)=>{
          if(hypot(x-86,y-84)>77||hypot(x-86,y-84)<20)return;
          const sector=Math.floor((Math.atan2(y-84,x-86)+PI/2+tau)%(tau)/(PI/4));
          toggle(letters[sector]);
        },'tap');
      u.buttons(letters.slice(0,4).map(id=>[id,()=>toggle(id),s.marked.includes(id)]));
      u.buttons(letters.slice(4).map(id=>[id,()=>toggle(id),s.marked.includes(id)]));
      u.read(`${s.marked.length} of 8 sectors chosen. They cover ${s.marked.length*12.5}% of the sky.`);
      if(s.marked.some(k=>!target.includes(k)))u.note('One marked sector was clear in both charts. Tap it again to unmark it.','try');
      else if(s.marked.length!==target.length)u.note('Read both charts. A sector that appears twice only needs one mark.','try');
      else u.note('Sector C appears twice but covers just one patch. Five of eight sectors make 62.5% cloud cover.','ok');
    }
  });

  D.add('glaciers',{
    title:'Moving ice, shrinking front',
    goal:'In 5 years, move a rock from 30 to 70 m as the ice front retreats from 130 to 100 m.',
    init:()=>({speed:4,retreat:3}),
    render(s,u){
      const {t,advance}=run(s,s.speed,s.retreat),rock=30+5*t*s.speed,end=130-5*t*s.retreat,x=20+2*rock,edge=20+2*end;
      const art=scene('#143962','#91c2e7')+peaks(14,'#6b8aa1')+peaks(23,'#325977')+
        shape('M0 46L320 113V168H0Z','#38445c')+
        shape(`M0 43L${edge} 87V124H0Z`,'#6dbbe3')+shape(`M0 43L${edge} 87L${edge-11} 100 0 61Z`,'#c1ebff')+
        line(160,36,160,126,gold,1.5,'4 4')+line(220,36,220,126,mint,1.5,'4 4')+
        many(8,i=>{const q=i*edge/9;return line(q,67+q*39/edge,q+9,120,'#4286af',1.7)})+
        group(shape('M-11 4L-9 -5 0 -10 7 -6 12 5Z','#49364b')+dot(0,-4,3,gold),x,38+44*x/edge)+
        line(edge,88,edge,125,mint,3)+line(20,132,280,132,ink,1.7)+pin(x,132,gold)+pin(edge,132,mint)+
        caption(44,22,65,fmt(5*t)+' y')+caption(160,22,58,'70 m',gold)+caption(220,22,60,'100 m',mint)+
        text(71,155,'Rock '+fmt(rock)+' m',gold)+text(236,155,'Front '+fmt(end)+' m',mint);
      u.draw(art,`After ${fmt(5*t)} years the rock is at ${fmt(rock)} m and the ice front at ${fmt(end)} m from the head of the valley.`);
      u.slider('speed','Rock moves',2,12,1,' m/y');
      u.slider('retreat','Front retreats',2,8,1,' m/y');
      u.animate('Run five years',advance,3);
      u.read('Both distances start at the valley head.');
      if(t<1)u.note('Watch the gold rock and the green edge approach their separate marks.','try');
      else if(rock!==70)u.note(rock>70?'The rock passed its mark. Try a slower speed.':'The rock did not travel far enough. Increase its speed.','try');
      else if(end!==100)u.note(end>100?'The front needs to retreat farther.':'The front retreated too far. Reduce its rate.','try');
      else u.note('The rock advanced 40 m as the ice front retreated 30 m.','ok');
    }
  });

  D.add('climate',{
    title:'The missing years',
    goal:'In a fictional archive, the first 10 years averaged 12°C and the next block averaged 18°C. How long must that later block be for a combined mean of 16°C?',
    init:()=>({years:10}),
    render(s,u){
      const y=v=>142-6*v,mean=(120+18*s.years)/(10+s.years),w=2560/(10+s.years);
      const art=scene('#182942','#14314c')+many(7,i=>line(16,y(3*i),299,y(3*i),slate,.75))+
        rect(20,y(12),w,72,'#29769a',3)+rect(20+w,y(18),256-w,108,'#8d5a45',3)+
        many(10+s.years,i=>line(20+(i+.5)*w/10,135,20+(i+.5)*w/10,142,cream,1))+
        text(20+w/2,102,'12°C')+text(148+w/2,102,'18°C')+
        text(20+w/2,158,'10 y',blue)+text(148+w/2,158,s.years+' y',gold)+
        line(12,y(16),305,y(16),mint,2,'5 5')+line(12,y(mean),293,y(mean),cream,1.7)+pin(292,y(mean),cream)+
        caption(62,21,98,'Goal 16°C',mint)+caption(222,21,142,'Mean '+fmt(mean)+'°C',cream);
      u.draw(art,`The cooler block spans 10 years. The warmer spans ${s.years} years. The combined mean is ${fmt(mean)}°C.`,
        x=>{s.years=clamp(round(2560/max(1,x-20)-10),5,30)});
      u.slider('years','Later block',5,30,1,' years');
      u.read('Each tick represents one year. Drag the divider to change the later block. A longer block has more weight.');
      if(s.years===20)u.note('Twenty warmer years count twice as much as ten cooler years. The weighted mean is 16°C.','ok');
      else u.note(mean<16?'The mean is too low. Include more years from the warmer block.':'The mean is too high. Shorten the warmer block.','try');
    }
  });

  D.add('maps',{
    title:'Keep the island area',
    goal:'Drag the corner to keep 72 cm² and make the tile twice as wide as it is tall.',
    init:()=>({width:9,height:8}),
    render(s,u){
      const w=14*s.width,h=14*s.height,area=s.width*s.height,x=40+w,y=145-h;
      const art=scene('#0e2842','#18385b')+
        rect(40,y,w,h,'#256478',3)+
        `<g transform="translate(40 ${y}) scale(${w/100} ${h/100})">`+
          shape('M9 40L26 15 55 24 62 12 73 25 92 31 83 61 60 67 58 85 32 80 28 63 15 61Z','#77c496')+
          shape('M30 48L42 26 58 44 66 34 79 53 66 58 52 50 42 68Z','#327861')+
          oval(83,80,6,4,gold)+'</g>'+
        opacity(many(s.width+1,i=>line(40+i*14,y,40+i*14,145,cream,1))+many(s.height+1,i=>line(40,y+i*14,x,y+i*14,cream,1)),.46)+
        pin(x,y,gold)+text(40+w/2,162,s.width+' cm',gold)+text(19,149-h/2,s.height+' cm',mint)+
        caption(40+w/2,149-h/2,74,area+' cm²');
      u.draw(art,`The tile measures ${s.width} by ${s.height} cm. Its area is ${area} square centimeters.`,
        (a,b)=>{s.width=clamp(round((a-40)/14),8,17);s.height=clamp(round((145-b)/14),4,9)});
      u.slider('width','Width',8,17,1,' cm');
      u.slider('height','Height',4,9,1,' cm');
      u.read(`Area is ${area} cm². A width twice this height would be ${s.height*2} cm.`);
      if(area!==72)u.note(area>72?'The island tile is too large. Shrink one side.':'The tile has lost area. Grow one side.','try');
      else if(s.width!==s.height*2)u.note('The area is right. Try a longer, thinner rectangle made with those same 72 squares.','try');
      else u.note('A 12 cm by 6 cm tile covers 72 cm² and is twice as wide as it is tall.','ok');
    }
  });

  D.add('coasts',{
    title:'Echo across the harbor',
    goal:'Slide the boat along the pier. Bounce a wave ray off the marked spot on the wall and send it to the striped buoy at 240 m.',
    init:()=>({source:125}),
    render(s,u){
      const a=s.source,b=320-a,theta=fmt(Math.atan2(160-a,106)*180/PI);
      const art=scene('#194c6b','#103253')+
        many(39,i=>line(i*23%319,39+i*19%93,i*23%319+8,39+i*19%93,'#336886',1.3))+
        rect(0,14,320,17,'#7f8fa4')+many(13,i=>line(25*i,14,25*i,31,'#425878',1.8))+
        line(160,31,160,141,cream,1.6,'3 4')+line(20,137,145,137,'#987359',7)+
        line(a,137,160,31,gold,2.4)+line(160,31,b,137,mint,2.4)+pin(160,31,cream)+
        sail(a,137,gold)+rect(234,116,12,24,pink,4)+rect(234,123,12,6,cream)+
        pin(b,137,mint)+text(68,160,a+' m',gold)+text(244,160,'240 m',pink)+caption(160,22,78,'160 m');
      u.draw(art,`The boat is at ${a} m. The ray bounces at 160 m and returns to the pier line at ${b} m. The buoy is at 240 m.`,
        x=>{s.source=clamp(5*round(x/5),40,140)});
      u.slider('source','Boat mark',40,140,5,' m');
      u.read(`Both rays make about ${theta}° with the perpendicular. The return reaches the ${b} m mark.`);
      if(b===240)u.note('Both endpoints lie 80 m from the perpendicular. The angles agree, so the ray reaches the buoy.','ok');
      else u.note(b<240?'The echo lands left of the buoy. Move the boat farther from the perpendicular.':'The echo travels too far right. Bring the boat closer to the perpendicular.','try');
    }
  });
})(window.MCDiscovery);
