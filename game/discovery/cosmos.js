/* Self-contained experiments with editable parameters, visible goals and
   time controls. Their values are independent of scored missions. */
(function(D){
  'use strict';
  const ice='#73dcff',mint='#86f9ca',gold='#ffd894',pink='#ff95ae',lilac='#cdacff',
    steel='#48617c',white='#eff6ff',night='#0b1629';
  const {PI,sin,cos,round,abs,sqrt,acos,max,min}=Math,tau=2*PI;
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
  const smooth=t=>t*t*(3-2*t);
  const number=x=>+x.toFixed(2);
  lab('telescopes','Catch the guide star','Use a mirror to collect nine times as much light as a 20 cm instrument. Then bring the rays to a focus at the detector.',
    {d:30,f:80},(s,u)=>{
      const hit=s.f===120,power=(s.d/20)**2,r=s.d*.61,focus=277-1.38*s.f;
      u.draw(field+rect(107,44,7,80,hit?mint:steel)+label(111,23,'detector',mint)+
        path(`M264,${84-r} Q290,84 264,${84+r}`,ice,5)+
        many(7,i=>{
          const y=r*(i/3-1),a=277-13*(y/r)**2;
          return line(12,84+y,a,84+y,gold,1)+line(a,84+y,focus,84,ice,1.4);
        })+dot(focus,84,4,white)+label(158,156,power+'× light',gold),
        'The mirror reflects the incoming rays to a point '+(hit?'on':s.f>120?'in front of':'behind')+' the detector.');
      u.slider('d','Mirror diameter',20,80,10,' cm');
      u.slider('f','Focal length',60,180,10,' cm');
      result(u,hit&&power===9,'Locked on. A mirror three times as wide has nine times the area. The rays converge at the 120 cm detector.',
        'Light factor = (diameter ÷ 20)². '+(hit?'Perfect focus.':s.f>120?'Move the focus back toward the mirror.':'Move the focus away from the mirror.'));
    });

  // Overlap of two circles, including first and last contact. Constant
  // surface brightness makes covered area equal to lost light.
  function covered(r,x){
    const d=abs(x);
    if(d>=1+r)return 0;
    if(d<=1-r)return r*r;
    const angle=z=>acos(min(1,max(-1,z)));
    return (angle((d*d+1-r*r)/(2*d))+r*r*angle((d*d+r*r-1)/(2*d*r))
      -.5*sqrt(max(0,(1+r-d)*(d+1-r)*(d-1+r)*(d+1+r))))/PI;
  }
  lab('exoplanets','Find the hidden world','Set the planet’s radius so this evenly lit star loses 4% of its light during a full transit. Run the crossing.',
    {r:10,t:.5},(s,u)=>{
      const r=s.r/100,x=t=>3*(t-.5),light=t=>100*(1-covered(r,x(t))),n=light(s.t);
      const trace='M'+many(101,i=>`${20+i*2.8},${113+4*(100-light(i/100))} `);
      u.draw(field+sun(160,52,41)+dot(160+x(s.t)*41,52,41*r,'#081127',ice)+label(266,32,number(n)+'%',gold)
        +line(20,129,300,129,mint,1)+path(trace,ice,2)+dot(20+280*s.t,113+4*(100-n),4,white),
        'Star brightness '+number(n)+' percent. The green line marks 96 percent.');
      u.slider('r','Radius relative to star',5,30,1,'%');
      u.animate('Run transit',t=>{s.t=t},4);
      result(u,s.r===20,'A radius of one fifth covers one twenty-fifth of the disk. The dip reaches 4%.',
        'Maximum dip = '+number(100*r*r)+'%. The area fraction is the radius fraction squared.');
    });
  lab('moon','Shadow survey','A 2 m mast and a crater wall share the same sunlight. Set the height of a second mast until its shadow reaches the blue marker.',
    {scale:2,height:4},(s,u)=>{
      const length=s.height*s.scale,x=99+length*6,goal=99+18*6;
      const mast=(start,h)=>line(start,128,start,128-6*h,white,4)+line(start,128,start+6*h*s.scale,128,lilac,4)
        +line(start,128-6*h,start+6*h*s.scale,128,gold);
      u.draw(field+sun(31,28,14)+rect(5,131,310,16,steel)+mast(25,2)+mast(99,s.height)+
        line(goal,105,goal,143,mint,3)+label(goal,98,'18 m',mint)+label(43,161,2*s.scale+' m')+
        label(150,161,length+' m',x===goal?mint:gold),
        'A 2 m mast casts a '+2*s.scale+' m shadow. Your shadow measures '+length+' m.');
      u.slider('scale','Meters of shadow per meter',2,3);
      u.slider('height','Second mast height',2,11,1,' m');
      result(u,length===18,'Aligned. Shadow divided by height is the same for both masts.',
        'The target is '+abs(length-18)+' m '+(length<18?'farther away.':'closer. Try a shorter mast.'));
    });
  lab('rockets','Rendezvous','A beacon coasts at 3 m/s. Your probe starts 24 m behind. Choose a speed to meet it after exactly 6 seconds.',
    {speed:5,t:0},(s,u)=>{
      const t=s.t*6,probe=s.speed*t,goal=24+3*t,x=n=>24+n*4,done=t===6;
      u.draw(field+many(11,i=>line(x(6*i),133,x(6*i),139))+line(24,133,270,133)+
        many(6,i=>label(x(i*12),157,i*12+' m'))+line(x(goal),31,x(goal),132,gold,1)+
        line(x(probe),86,x(probe),132,ice,1)+sun(x(goal),49,9,gold)+
        path(`M${x(probe)-12},88 l18,6 -18,6 3,-6 Z`,ice,1.5,white)+
        label(160,21,number(t)+' s · gap '+number(abs(goal-probe))+' m'),
        'The probe has traveled '+number(probe)+' m. The beacon is at '+number(goal)+' m.');
      u.slider('speed','Probe speed',3,10,1,' m/s');
      u.animate('Fly six seconds',t=>{s.t=t},3);
      if(done)result(u,goal===probe,'Contact. You gained 4 meters every second and closed the 24 meter gap.',
        probe>goal?'You flew past the beacon. Try a slower speed.':'The beacon is still ahead. Increase your speed.');
      else u.read('Both craft keep coasting. Watch how far you close the gap each second.');
    });
  lab('satellites','Fill the orbit','Place equally spaced relays around a planet. Ground stations need a new relay every 45 degrees.',
    {n:5,t:0},(s,u)=>{
      const a=tau/s.n;
      u.draw(field+dot(160,84,60,'none',steel)+sun(160,84,26,'#4b84ca')
        +many(8,i=>dot(160+60*cos(tau*i/8),84+60*sin(tau*i/8),7,'none',mint))
        +many(s.n,i=>{const x=160+60*cos((i+s.t)*a),y=84+60*sin((i+s.t)*a);return rect(x-9,y-2,18,4,ice)+dot(x,y,4,gold)})
        +label(160,89,number(360/s.n)+'°'),s.n+' satellites. Neighbor gap '+number(360/s.n)+' degrees.');
      u.slider('n','Relays',2,12);u.animate('Advance one gap',t=>{s.t=smooth(t)});
      result(u,s.n===8,'All eight markers are covered at the same time. Each step hands the signal to a neighbor.',
        'Green rings are handoff points. '+(s.n<8?'The gaps are still too wide.':'Some relays are too close together.'));
    });
  lab('stars','Twin suns','Make the coral star emit the same total power as its neighbor. Give it a different radius and temperature.',
    {radius:2,heat:1},(s,u)=>{
      const gain=s.radius**2*s.heat**4;
      u.draw(field+sun(77,72,13,white)+sun(229,72,s.radius*13,s.heat<1?pink:s.heat===1?white:ice)+
        label(77,146,'1× power')+label(229,146,number(gain)+'× power',gold),
        'Power ratio '+number(gain)+'. Bluer means hotter.');
      u.slider('radius','Radius factor',1,4,.5,'×');u.slider('heat','Temperature factor',.5,2,.25,'×');
      result(u,gain===1&&s.radius!==1,'You found a giant twin. Four times the radius gives sixteen times the area. Half the temperature cancels the gain.',
        'Power factor = radius factor² × temperature factor⁴. Try a larger, cooler star.');
    });
  lab('galaxies','Tilt the disk','Turn a spiral galaxy until its short diameter looks half as long as its wide one.',
    {angle:28,t:0},(s,u)=>{
      const k=cos(s.angle*PI/180);
      u.draw(field+`<g transform="translate(160,79) scale(1 ${k}) rotate(${s.t*120})">`+
        many(360,i=>{const d=6+58*(i%120)/120,theta=Math.floor(i/120)*tau/3+d*.074+.09*sin(i*11);
          return dot(d*cos(theta),d*sin(theta),.85+(i%4)*.25,i%5?ice:gold)})+'</g>'+sun(160,79,8)+
        line(96,79,224,79,steel,1)+line(160,79-64*k,160,79+64*k,mint,2)+label(160,159,number(k*100)+'% of width'),
        'The ratio of short to long diameter is '+number(k*100)+' percent.');
      u.slider('angle','Tilt from face-on',0,90,1,'°');u.animate('Spin the stars',t=>{s.t=t},3);
      result(u,s.angle===60,'A 60° tilt halves the apparent short diameter. The real disk is still round.',
        'Turning around the disk’s axis keeps this ratio fixed. Change the tilt to alter it.');
    });
  lab('pulsars','Catch the beam','A single beam makes one pulse per turn. Tune it so exactly six flashes reach the station in a two-second sweep.',
    {frequency:2,t:0},(s,u)=>{
      const turns=2*s.frequency*s.t,angle=tau*turns-PI/2,flashes=Math.floor(turns);
      u.draw(field+`<g transform="translate(70 83) rotate(${angle*180/PI})">`+
        path('M0,0L63,-11L63,11Z',ice,1,'#73dcff73')+'</g>'+sun(70,83,17,ice)+
        rect(58,12,24,8,cos(tau*turns)>.97?white:steel)+
        line(147,112,306,112)+many(flashes,i=>{const x=148+(i+1)*149/(2*s.frequency);
          return path(`M${x-5},112L${x},49L${x+5},112`,mint,2)})+
        label(225,135,flashes+' pulses')+label(70,154,number(2*s.t)+' s'),
        flashes+' full sweeps in '+number(2*s.t)+' seconds.');
      u.slider('frequency','Rotations per second',1,5);u.animate('Watch two seconds',t=>{s.t=t},4);
      if(s.t===1)result(u,flashes===6,'Six turns, six pulses. The period is one third of a second.',
        flashes>6?'Too many pulses. Slow the rotation.':'The beam misses the target count. Speed up the rotation.');
      else u.read('We start at the first sighting and count each return. The display runs at half speed.');
    });
  lab('comets','Follow the comet','Move the Sun to a focus. Keep the semimajor axis at 10 units and bring the nearest point to 4 units.',
    {e:.25,t:0},(s,u)=>{
      const a=108,b=63*sqrt(1-s.e*s.e),focus=160-a*s.e;
      // Solve Kepler’s equation at fixed mean-motion increments.
      let phase=tau*s.t;
      for(let i=0;i<8;i++)phase-=(phase-s.e*sin(phase)-tau*s.t)/(1-s.e*cos(phase));
      const x=160-a*cos(phase),y=79+b*sin(phase);
      u.draw(field+`<ellipse cx="160" cy="79" rx="${a}" ry="${b}" fill="none" stroke="${steel}" stroke-width="2"/>`+
        line(52,79,268,79)+sun(focus,79,7)+line(focus,79,x,y,gold,1)+dot(x,y,5,ice)+
        label(160,159,'Near '+number(10*(1-s.e))+'  ·  Far '+number(10*(1+s.e))),
        'Near distance '+number(10*(1-s.e))+', far distance '+number(10*(1+s.e))+'. View tilted for display.');
      u.slider('e','Eccentricity',0,.8,.05);
      u.animate('Run one orbit',t=>{s.t=t},5);
      result(u,abs(s.e-.6)<1e-5,'Near 4, far 16. Notice how fast the comet moves around the Sun at the near end.',
        'Each 0.1 increase moves the focus one unit toward the near end. The orbital path is shown at a tilt.');
    });
  lab('cosmology','Stretch a light wave','Stretch a wave from 400 nm into the red, at 650 nm. Compare its length to an expanding grid.',
    {scale:1.15},(s,u)=>{
      const width=64*s.scale,lambda=400*s.scale;
      const wave=(y,w,c)=>path('M'+many(280,i=>`${20+i},${y+19*sin(i*tau/w)} `),c,2.4);
      u.draw(many(8,i=>line(20+i*64,20,20+i*64,73))+wave(45,64,lilac)+label(160,16,'400 nm',lilac)+
        many(6,i=>line(20+i*width,83,20+i*width,137))+wave(110,width,lambda>620?pink:ice)+label(160,157,number(lambda)+' nm'),
        'Observed wavelength '+number(lambda)+' nanometers.');
      u.slider('scale','Stretch factor',1,2,.025,'×');
      result(u,lambda===650,'A stretch by 1.625 moves the line from 400 to 650 nm. That is a redshift of 62.5%.',
        'Compare the wavelength change with the starting wavelength. Redshift = '+number(100*(s.scale-1))+'%.');
    });

  lab('atoms','Match the flash','Drop an electron between two allowed levels in a model atom. Send a 3 eV photon to the detector.',
    {from:7,to:2,t:0},(s,u)=>{
      const levels=[0,2,4,7],y=n=>134-n*15,energy=s.from-s.to,glow=energy===3?mint:gold;
      const p=min(1,2.5*s.t),q=max(0,(s.t-.4)/.6);
      u.draw(field+many(levels.length,i=>line(49,y(levels[i]),143,y(levels[i]),lilac,2)+label(25,y(levels[i])+5,levels[i]+' eV'))+
        line(91,y(s.from),91,y(s.to),ice,1)+sun(91,y(s.from)+smooth(p)*(y(s.to)-y(s.from)),5,ice)+
        rect(276,32,14,106,energy===3&&q===1?mint:steel)+label(230,22,'Detector · 3 eV',mint)+
        (q?path('M'+many(32,i=>`${107+137*q+i},${y(s.to)+(82-y(s.to))*q+7*sin(i*.26*energy)} `),glow,2):'')+
        label(161,159,'Photon energy · '+energy+' eV',glow),
        'A drop from '+s.from+' to '+s.to+' electron volts emits '+energy+' electron volts.');
      u.read('Starting level');
      u.buttons(levels.slice(1).map(n=>[n+' eV',()=>{s.from=n;if(s.to>=n)s.to=0;s.t=0},s.from===n]));
      u.read('Ending level');
      u.buttons(levels.slice(0,-1).map(n=>[n+' eV',()=>{s.to=n;s.t=0},s.to===n,n>=s.from]));
      u.animate('Release the photon',t=>{s.t=t},2.4);
      result(u,energy===3,'Matched. The 7 to 4 eV jump releases the 3 eV difference as a photon.',
        'A photon carries away the energy lost by the atom. Try a '+(energy>3?'smaller':'larger')+' gap.');
    });
  lab('spin','Steer the split','Send identically prepared spin-½ particles through an ideal analyzer. Find the angle that sends 75% to the plus detector on average.',
    {a:90},(s,u)=>{
      const angle=s.a*PI/180,prob=cos(.5*angle)**2,gain=number(100*prob);
      u.draw(field+dot(74,80,51,night,steel)+line(74,80,74,29,lilac,2)+
        label(74,18,'Prepared +',lilac)+
        `<g transform="translate(74 80) rotate(${s.a})">`+line(0,0,0,-40,mint,3)+
        path('M-6,-33L0,-43L6,-33',mint,3)+'</g>'+dot(74,80,4,white)+label(74,153,s.a+'°',mint)+
        rect(167,25,134,18,steel)+rect(167,25,134*prob,18,mint)+
        label(234,63,'Plus · '+gain+'%',mint)+
        rect(167,94,134,18,steel)+rect(167,94,134*(1-prob),18,gold)+
        label(234,132,'Minus · '+number(100-gain)+'%',gold),
        'Expected plus '+gain+' percent. Minus '+number(100-gain)+' percent.',
        (x,y)=>{if(x<147)s.a=round(Math.atan2(abs(x-74),80-y)*180/PI)});
      u.slider('a','Axis rotation',0,180,1,'°');
      result(u,s.a===60,'At 60° the half-angle is 30°. The cosine squared is 0.75. A single result is still unpredictable.',
        'Drag the green arrow. The chance of plus is the square of the cosine of half the rotation angle.');
    });
  lab('tunnel','Behind the barrier','In this simplified tunneling model each unit of extra width halves the chance of transmission. Aim for 8 expected detections per 128 arrivals.',
    {width:2},(s,u)=>{
      const t=2**(-s.width),wall=26*s.width,edge=78+wall;
      const amp=x=>32*(x<=78?1:sqrt(2**(-min(s.width,(x-78)/26))));
      const curve='M'+many(288,i=>`${16+i},${77-amp(16+i)*sin(.33*i)} `);
      u.draw(field+rect(78,22,wall,111,'#4b427977')+many(s.width+1,i=>line(78+26*i,22,78+26*i,133,lilac,1))+
        path(curve,ice,1.9)+line(16,77,303,77,steel,1)+
        line(78,17,edge,17,gold,2)+label(46,152,'128 in')+label(261,152,128*t+' expected',mint),
        'Transmission '+number(100*t)+' percent. '+128*t+' expected detections in 128 trials.');
      u.slider('width','Barrier width',1,7,1,' units');
      result(u,s.width===4,'Four halvings give one sixteenth. The wave amplitude beyond the wall is one quarter because probability uses its square.',
        'Try doubling the width. Each added unit multiplies the previous expected count by one half. Individual runs vary.');
    });
  lab('pairs','Compare the logs','Two stations record a sample of 12 pairs. Each gets six ones. Line up their timestamps to see how often the two results agree.',
    {offset:2,both:0},(s,u)=>{
      const left='110100010110',right='110001010110';
      const read=i=>right[(i+s.offset)%12],same=i=>left[i]===read(i);
      const matches=Array.from(left,(_,i)=>same(i)).filter(Boolean).length;
      u.draw(label(160,19,'Station A · 6 ones',ice)+many(12,i=>{
        const x=28+i*24;
        return rect(x-10,28,20,26,'#20455f')+label(x,46,left[i],ice)+
          (s.both?line(x,57,x,87,same(i)?mint:pink,2)+dot(x,72,4,same(i)?mint:pink)+
            rect(x-10,90,20,26,'#4c3b58')+label(x,108,read(i),gold):'');
      })+label(160,137,s.both?'Station B · 6 ones':'Second log still sealed',gold)+
        label(160,158,s.both?matches+' matches · '+(12-matches)+' mismatches':'Can one log reveal the match rate?',mint),
        s.both?matches+' matching positions. Clock offset '+s.offset+'.':'One log shows six ones and six zeros.');
      u.buttons([['A only',()=>{s.both=0},!s.both],['Compare A and B',()=>{s.both=1},!!s.both]]);
      if(s.both)u.slider('offset','Clock offset',-5,5,1,' ticks');
      if(!s.both)u.read('A single count cannot tell you a correlation. Compare the two lists for the same set of pairs.');
      else result(u,s.offset===0,'Clocks aligned. Ten of the twelve pairs match. These counts alone cannot establish entanglement.',
        'The records wrap around as you slide. Bring the clock offset to zero to compare the same pairs.');
    });
  lab('spectra','Crack the light code','An instrument has shifted every reading by the same number of nanometers. Calibrate all three lines against the reference.',
    {offset:20},(s,u)=>{
      const marks=[440,530,615],color=['#998aff',mint,'#ff9965'];
      const bar=(y,d)=>rect(16,y,288,39,'#050a16')+
        many(3,i=>{const x=24+(marks[i]+d-380)*.8;
          return rect(x-5,y,10,39,color[i]+'29')+line(x,y+2,x,y+37,color[i],2)+label(x,y+55,marks[i]+d,color[i])});
      u.draw(label(160,15,'Reference · nm',white)+bar(21,0)+label(160,99,'Instrument · nm',gold)+bar(104,30+s.offset),
        'The instrument lines are '+marks.map(n=>n+30+s.offset).join(', ')+' nanometers.');
      u.slider('offset','Calibration adjustment',-60,40,5,' nm');
      result(u,s.offset===-30,'The instrument was reading 30 nm high. Subtracting 30 nm restores all three wavelengths.',
        'Line spacing is unchanged. The first line differs by '+abs(30+s.offset)+' nm. Shift the readings '+(30+s.offset>0?'left.':'right.'));
    });
})(window.MCDiscovery);
