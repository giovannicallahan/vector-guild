/* Seven experiments in the Science universe. Distances in the drawings
   use fixed scales within each experiment. Only numeric controls feed SVG. */
(function(D){
  'use strict';
  const mint='#86eadc',gold='#ffce87',blue='#a6ccff',red='#fb8499',lilac='#c3afff';
  const {sin,cos,PI,asin,round,abs}=Math;
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const label=(x,y,msg,c=blue)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'">'+msg+'</text>';
  const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const line=(x,y,a,b,c=blue,width=2)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+width+'"/>';
  const box=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="3"/>';
  const ring=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="1.4"/>';
  const choice=(s,key,labels)=>labels.map((label,i)=>[label,()=>{s[key]=i},s[key]===i]);

  D.add('mech',{
    title:'Rescue arc',goal:'The platform is 6 m high, 16 m away. With 8 m/s sideways and gravity 10 m/s², aim the pod. Mark its peak before launch.',
    init:()=>({up:8,height:2,peak:5,t:0}),
    render(s,u){
      const rise=s.up*s.up/20, top=s.height+rise, key=[s.height,s.up,s.peak].join();
      const t=s.key===key?s.t:0, time=2*t;
      const x=a=>22+134*a, y=h=>145-h*7;
      const h=a=>s.height+s.up*a-5*a*a;
      const hit=h(2)===6, accurate=abs(s.peak-top)<=.051;
      u.draw(many(4,i=>line(12,y(5*i),310,y(5*i),'#22384f',1))+
        box(8,y(s.height),28,s.height*7,blue)+box(276,y(6),34,42,mint)+label(289,96,'6 m',mint)+
        line(44,y(s.peak),264,y(s.peak),gold,1)+dot(x(s.up/10),y(s.peak),5,gold)+
        many(41,i=>i/20<=time&&h(i/20)>=0?dot(x(i/20),y(h(i/20)),2,lilac):'')+
        dot(x(Math.min(time,(s.up+Math.sqrt(s.up*s.up+20*s.height))/10)),y(Math.max(h(time),0)),7,mint)+
        label(155,162,'16 m across'), 'Predicted peak at '+s.peak+' m. Target height 6 m.');
      u.slider('height','Launch height',1,6,1,' m');
      u.slider('up','Upward speed',7,13,1,' m/s');
      u.slider('peak','Peak marker',0,15,.1,' m');
      u.animate('Launch pod',a=>{s.key=key;s.t=a},2);
      if(t===1)u.note((hit?'On target! ':h(2)<6?'Too low. ':'Too high. ')+'Rise = v² / (2g) = '+rise.toFixed(2)+' m. Peak = '+s.height+' + '+rise.toFixed(2)+' = '+top.toFixed(3)+' m. '+(accurate?'Marker aligned.':'Adjust your marker within 0.05 m.'),hit&&accurate?'ok':'try');
      else u.read('Flight to the platform takes 2 s. Height at time t is launch height + vt − 5t².');
    }
  });

  D.add('em',{
    title:'Field reversal',goal:'Drag the charge to either side of the probe. Predict the horizontal field at the probe, then reverse the charge.',
    init:()=>({x:-3,sign:1}),
    render(s,u){
      const x=160+30*s.x, dir=-Math.sign(s.x)*s.sign;
      const show=s.x===s.at, end=160+dir*68;
      u.draw(line(20,104,300,104,'#38536e')+many(9,i=>line(40+i*30,100,40+i*30,110)+label(40+i*30,130,i-4))+
        ring(160,74,9,mint)+label(160,156,'Probe · x = 0',mint)+dot(x,78,14,s.sign>0?red:blue)+label(x,83,s.sign>0?'+':'−','#0b1629')+
        (show&&dir?line(160,36,end,36,gold,4)+line(end,36,end-dir*12,28,gold,3)+line(end,36,end-dir*12,44,gold,3):''),
        'Charge at '+s.x+', probe at zero.'+(show&&dir?' Field points '+(dir>0?'right':'left')+'.':''),x=>{s.x=Math.min(4,Math.max(-4,round((x-160)/30)))});
      u.slider('x','Charge position',-4,4);
      u.buttons([['← Left',()=>{s.at=s.x;s.guess=-1},false,!s.x],['Right →',()=>{s.at=s.x;s.guess=1},false,!s.x]]);
      u.buttons([['Reverse sign',()=>{s.sign*=-1;s.guess=null;s.at=s.x}]]);
      if(!s.x)u.note('Move the point charge off the probe. Its field is undefined there.','try');
      else if(show)u.note((s.guess==null?'':s.guess===dir?'Correct. ':'Try again. ')+(s.sign>0?'A positive charge pushes a positive test charge away.':'A negative charge pulls a positive test charge closer.')+' The field points '+(dir>0?'right.':'left.'),s.guess==null?'':s.guess===dir?'ok':'try');
    }
  });

  D.add('waves',{
    title:'Break the sound barrier',goal:'Predict what happens to the shock cone above Mach 2. Increase the speed and measure the half-angle.',
    init:()=>({speed:2}),
    render(s,u){
      const a=asin(1/s.speed),x=290-76/Math.tan(a);
      u.draw(many(5,i=>ring(290-48*(i+1),84,48*(i+1)/s.speed,'#354c6c'))+
        line(290,84,24,84,blue,1)+line(290,84,x,8,mint)+line(290,84,x,160,mint)+
        '<path d="M230 84 A60 60 0 0 1 '+(290-60*cos(a))+' '+(84-60*sin(a))+'" fill="none" stroke="'+gold+'" stroke-width="3"/>'+
        '<path d="M302 84l-33 -9 7 9-7 9z" fill="'+gold+'"/>',
        'Shock cone of a drone at Mach '+s.speed);
      u.buttons(choice(s,'guess',['Narrows','Widens','Unchanged']));
      u.slider('speed','Mach number',1.1,3.5,.1);
      u.read('Half-angle = arcsin(1 / Mach) = '+(a*180/PI).toFixed(1)+'°. At Mach 2 it is 30°.');
      if(s.speed>2&&s.guess!=null)u.note('The wavefronts travel the same distance in a second. A faster drone travels farther, so the cone narrows.',s.guess===0?'ok':'try');
    }
  });

  D.add('chem',{
    title:'Water works',goal:'Each reaction uses two H₂ and one O₂ to make two H₂O. Predict the limiting tank and use as many molecules as possible.',
    init:()=>({h:7,o:4,n:0}),
    render(s,u){
      const h=s.h-2*s.n,o=s.o-s.n,done=h<2||!o;
      const group=(i,n,name,shape)=>label(46,36+54*i,name+' × '+n)+many(n,j=>shape(101+27*j,31+54*i));
      u.draw(group(0,h,'H₂',(x,y)=>dot(x,y,5,blue)+dot(x+9,y,5,blue))+
        group(1,o,'O₂',(x,y)=>dot(x,y,7,red)+dot(x+12,y,7,red))+
        group(2,s.n*2,'H₂O',(x,y)=>dot(x+5,y,7,red)+dot(x-2,y+6,4,blue)+dot(x+12,y+6,4,blue)),
        h+' hydrogen, '+o+' oxygen, '+(2*s.n)+' water molecules.');
      u.buttons(choice(s,'pick',['H₂ limits','O₂ limits']).map(b=>b.concat(s.n>0)));
      u.buttons([['React one batch',()=>s.n++,false,done||s.pick==null],['Swap supply',()=>{s.h=s.h===7?8:7;s.o=s.h===8?3:4;s.n=0;s.pick=null}]]);
      if(done){
        const answer=s.h<2*s.o?0:1;
        u.note((answer===s.pick?'Good prediction. ':'Check the ratio. ')+(answer?'O₂':'H₂')+' limits production. '+h+' H₂ and '+o+' O₂ left. Another batch needs a full 2 to 1 pair.',answer===s.pick?'ok':'try');
      }
    }
  });

  D.add('heat',{
    title:'The melting pause',goal:'Spend up to 50 kJ heating 100 g of ice at −20°C at normal pressure. Predict the temperature where the rise pauses.',
    init:()=>({energy:0}),
    render(s,u){
      const temp=e=>e<4.2?-20+e/.21:e<=37.6?0:(e-37.6)/.418;
      const f=Math.max(0,Math.min(1,(s.energy-4.2)/33.4)), x=e=>25+e*4, y=t=>100-2.2*t;
      u.draw(line(25,22,25,145)+line(25,145,225,145)+line(25,100,225,100,'#475775',1)+
        many(501,i=>i<=s.energy*10?dot(x(i/10),y(temp(i/10)),1.7,mint):'')+
        dot(x(s.energy),y(temp(s.energy)),5,gold)+label(74,18,'Temperature')+label(126,161,'Energy (kJ)')+
        box(250,26,48,119,'#d7f1ff')+box(250,145-f*119,48,f*119,'#4288c4')+label(274,161,round(f*100)+'%',mint),
        temp(s.energy).toFixed(1)+'°C. '+round(f*100)+'% melted.');
      u.buttons(choice(s,'pick',['−10°C','0°C','10°C']));
      u.slider('energy','Energy used',0,50,.1,' kJ');
      u.animate('Heat through all 50 kJ',t=>{s.energy=round(t*500)/10},5);
      u.read('Temperature '+temp(s.energy).toFixed(1)+'°C · melted '+(100*f).toFixed(1)+'%');
      if(s.energy>=4.2)u.note('From 4.2 to 37.6 kJ the temperature stays at 0°C. All 33.4 kJ go into melting the ice.',s.pick==null?'':s.pick===1?'ok':'try');
    }
  });

  D.add('fluid',{
    title:'Into the blue',goal:'Lower the probe. Switch pressure references at the same depth. What changes at the surface?',
    init:()=>({depth:4,mode:0}),
    render(s,u){
      const y=32+11*s.depth,p=9.81*s.depth+(s.mode?101.325:0);
      u.draw(many(11,i=>box(12,32+11*i,296,12,'hsl(205 60% '+(38-i*2)+'%)'))+
        many(6,i=>label(32,43+i*22,i*2,'#fff'))+line(14,32,306,32,mint)+line(137,8,137,y)+
        dot(137,y,9,gold)+box(155,y-13,137,26,'#0c213b')+label(223,y+5,p.toFixed(3)+' kPa',gold),
        'Probe '+s.depth+' m below surface, '+p.toFixed(3)+' kPa.',(_,y)=>{s.depth=Math.max(0,Math.min(10,round((y-32)/11)))});
      u.slider('depth','Depth',0,10,.5,' m');
      u.buttons(choice(s,'mode',['Gauge','Absolute']));
      u.read('Fresh water adds 9.81 kPa per metre. '+(s.mode?'Include 101.325 kPa of air pressure.':'Gauge pressure starts at zero.'));
      u.note((9.81*s.depth).toFixed(3)+' kPa from water + 101.325 kPa from air = '+(9.81*s.depth+101.325).toFixed(3)+' kPa absolute.');
    }
  });

  D.add('astro',{
    title:'Six months apart',goal:'Align the distant reference stars in two images. Mark the nearby star’s full shift, then its parallax from the midpoint.',
    init:()=>({shift:3,offset:0,mark:0,stage:0}),
    render(s,u){
      const dx=14*(s.offset-s.shift),aligned=dx===0,start=s.stage?160:104;
      const stars=[90,139,251,288];
      const strip=(y,x,star)=>stars.map((a,i)=>dot(a+x,y+(i%2?8:-7),3,blue)).join('')+dot(star+x,y,7,gold);
      u.draw(strip(28,0,104)+strip(76,dx,216)+line(104,43,104,119,blue,1)+line(216+dx,89,216+dx,119,blue,1)+
        line(160,95,160,122,lilac)+many(11,i=>line(20+28*i,122,20+28*i,129)+label(20+28*i,145,(i*.1).toFixed(1)))+
        line(start,112,start+280*s.mark,112,mint,4)+dot(start+280*s.mark,112,5,mint)+label(160,163,'Arcseconds'),
        'Two reference images. '+(aligned?'Stars aligned.':'Slide the lower image to align blue stars.'));
      u.slider('offset','Slide image B',-3,3);
      if(!aligned){u.note('Line up each pair of blue stars. The gold star will still move.');return}
      u.slider('mark',s.stage?'Parallax':'Full shift',0,.4,.05,'″');
      const correct=s.mark===(s.stage ? .2 : .4);
      if(!s.stage)u.buttons([['Mark full shift',()=>{s.stage=1;s.mark=0},false,!correct]]);
      u.note(s.stage&&correct?'Yes! The full shift spans two orbital radii. Parallax is half of 0.4″, or 0.2″.':s.stage?'Measure from the purple midpoint to the second gold star.':'Move the green marker from the first gold star to the second.',correct?'ok':'');
    }
  });
})(window.MCDiscovery);
