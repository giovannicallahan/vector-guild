/* Pocket experiments at the end of a star trail. Only the three completion
   bits enter this module. Moving a dial never awards a star or writes a save.
   Each mounted copy owns its controls, gradient IDs and optional replay. */
(function(w){
  'use strict';

  const stories=new Map();
  let serial=0;
  function story(id,title,leads,clues,goal,dials,paint,replay){
    stories.set(id,{title,leads,clues,goal,dials,paint,replay});
  }
  function dial(key,name,min,max,start,unit='',step=1){
    return {key,name,min,max,start,step,show:typeof unit==='function'?unit:n=>n+unit};
  }
  function element(tag,cls,copy){
    const node=document.createElement(tag);
    node.className='mcts-'+cls;
    if(copy)node.textContent=copy;
    return node;
  }
  function button(name,glyph,run){
    const b=element('button','button',glyph);
    b.type='button';
    b.setAttribute('aria-label',name);
    b.title=name;
    b.addEventListener('click',run);
    return b;
  }
  function create(trail,state){
    const id=typeof trail==='string'?trail:trail?.id, spec=stories.get(id);
    if(!spec||state?.steps?.length!==3)return null;
    const done=state.steps.map(s=>!!s?.done),open=done.every(Boolean);
    const {title,clues,goal,dials,paint,replay}=spec;
    const uid='mcts'+(++serial)+'-',values={},fields=[];
    const root=element('section','box'),top=element('div','top'),heading=element('h4','title',title);
    const plate=element('div','art'),read=element('div','read');
    root.dataset.trailScene=id;
    root.dataset.open=String(open);
    heading.id=uid+'name';
    root.setAttribute('aria-labelledby',heading.id);
    top.append(heading);
    root.append(top);
    if(open)root.append(element('div','goal',goal));
    root.append(plate,read);
    // Most pictures repeat the numbers in the goal, controls and readout.
    // These need an additional description of their fixed reference data.
    const details={
      codes:'Rows read blank, 1, 6. Then 3, 5, 7. Then 4, 9, blank.',
      deep:'The original lines are at 400 and 500 nanometers.',
      shipyard:'The arm starts horizontal, pointing right. The larger gear turns counterclockwise.',
      rover:'Start at column 5, row 5. Heading north decreases the row number.',
      drawing:'The light on the closer building moves faster than the light on the distant building.',
      eclipse:'The disk has a uniform glow. At mid-crossing the planet hides a full circle of light.',
      fair:'Six of the 36 equally likely pairs total seven.'
    };
    if(open&&details[id]){
      plate.setAttribute('role','img');
      plate.setAttribute('aria-label',details[id]);
    }else plate.setAttribute('aria-hidden','true');
    const reduced=()=>w.VGRadio?.display?.()?.reduced||w.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    let frame=null,play=null;
    function paintView(){
      const {art,result,win}=paint(values,done);
      // Artwork uses only authored strings and clamped numbers, never save data.
      plate.innerHTML=`<svg viewBox="0 0 320 136" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${art}</svg>`.replaceAll('SCOPE-',uid);
      if(!open){
        read.textContent=clues.filter((_,i)=>done[i]).join(' ')||'Finish the three stops to try this experiment.';
        return;
      }
      root.dataset.solved=String(win);
      read.textContent=(win?'✓ ':'')+result;
      for(const {d,input,output,minus,plus} of fields){
        const n=values[d.key],label=d.show(n);
        input.value=String(n);
        input.setAttribute('aria-valuetext',label);
        output.textContent=label;
        minus.setAttribute('aria-disabled',String(n<=d.min));
        plus.setAttribute('aria-disabled',String(n>=d.max));
      }
    }
    function playState(running){
      if(!play)return;
      play.textContent=running?'Ⅱ':'▶';
      play.title=running?'Pause motion':'Play from the start';
      play.setAttribute('aria-label',play.title);
      read.setAttribute('aria-live',running?'off':'polite');
    }
    function stop(){
      if(frame===null)return;
      w.cancelAnimationFrame(frame);
      frame=null;
      playState(false);
    }
    function animate(){
      if(frame!==null){stop();return}
      if(reduced()){play.hidden=true;return}
      const d=dials.find(item=>item.key===replay);
      let start;
      function advance(now){
        if(!root.isConnected||document.hidden||reduced()){stop();return}
        start??=now;
        const t=clamp((now-start)/5400,0,1);
        const n=t===1?d.max:d.min+Math.floor(t*(d.max-d.min)/d.step)*d.step;
        if(t===1)stop();
        else frame=w.requestAnimationFrame(advance);
        if(values[replay]!==n){values[replay]=n;paintView()}
      }
      playState(true);
      frame=w.requestAnimationFrame(advance);
    }
    function reset(){
      stop();
      for(const d of dials)values[d.key]=d.start;
      paintView();
    }
    if(open){
      read.setAttribute('aria-live','polite');
      read.setAttribute('aria-atomic','true');
      if(replay&&!reduced()&&w.requestAnimationFrame){
        play=button('Play from the start','▶',animate);
        top.append(play);
      }
      top.append(button('Reset experiment','Reset',reset));
      for(const d of dials){
        const row=element('div','dial'),label=element('label','label',d.name);
        const input=element('input','slider'),output=element('span','value');
        input.type='range';
        input.id=uid+d.key;
        input.min=String(d.min);
        input.max=String(d.max);
        input.step=String(d.step);
        input.dataset.dial=d.key;
        label.htmlFor=input.id;
        output.setAttribute('aria-hidden','true');
        label.append(output);
        const change=n=>{
          stop();
          const next=d.min+Math.round((n-d.min)/d.step)*d.step;
          values[d.key]=Number.isFinite(next)?clamp(next,d.min,d.max):d.start;
          paintView();
        };
        input.addEventListener('input',()=>change(Number(input.value)));
        const minus=button('Decrease '+d.name,'−',()=>change(values[d.key]-d.step));
        const plus=button('Increase '+d.name,'+',()=>change(values[d.key]+d.step));
        row.append(label,minus,input,plus);
        root.append(row);
        fields.push({d,input,output,minus,plus});
      }
    }
    reset();
    return root;
  }
  function lead(trail,index){
    return stories.get(typeof trail==='string'?trail:trail?.id)?.leads[index]??null;
  }

  // SVG sketches have a shared 320 × 136 coordinate system, with positive y down.
  const ice='#83e7ff',gold='#ffcf77',mint='#85f5bf',pink='#ff97af',lilac='#c4afff';
  const white='#f1f8ff',mist='#bad3e9',rail='#355171',ink='#071328';
  const {PI,sin,cos,tan,sqrt,abs,hypot,min,max,round,floor}=Math,rad=PI/180;
  const clamp=(x,a,b)=>max(a,min(b,x));
  const fmt=(n,d=1)=>Number(n.toFixed(d));
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const group=(s,a)=>`<g ${a}>${s}</g>`;
  const move=(s,x,y,r=0)=>group(s,`transform="translate(${x} ${y}) rotate(${r})"`);
  const fade=(s,n)=>group(s,`opacity="${n}"`);
  const layer=(on,s)=>on?s:fade(s,.21);
  const dot=(x,y,r,c,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${a}/>`;
  const oval=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
  const ring=(x,y,r,c,w=1)=>dot(x,y,r,'none',`stroke="${c}" stroke-width="${w}"`);
  const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
  const path=(d,c,fill='none',w=1,attr='')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${attr}/>`;
  const shape=(d,c)=>path(d,'none',c);
  const line=(a,b,x,y,c,w=1,dash='')=>path(`M${a} ${b} L${x} ${y}`,c,'none',w,dash?`stroke-dasharray="${dash}"`:'');
  const label=(x,y,text,c=white,size=14,anchor='middle')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}" font-family="system-ui,sans-serif" font-size="${size}" font-weight="650">${text}</text>`;
  const fill=id=>`url(#SCOPE-${id})`;
  const grad=(id,a,b)=>`<defs><linearGradient id="SCOPE-${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const sky=(a,b)=>grad('sky',a,b)+rect(0,0,320,136,fill('sky'));
  const stars=()=>sky('#081227','#1a2953')+many(53,i=>dot((77*i+26)%319,(i*i*11+7*i+13)%131,.45+(i%5)*.16,i%4?mist:gold));
  const halo=(x,y,r,c)=>fade(dot(x,y,r*1.7,c),.065)+fade(dot(x,y,r*1.24,c),.13)+dot(x,y,r,c);
  const flag=(x,y,c)=>line(x,y,x,y-24,white,1.6)+shape(`M${x} ${y-24}l13 4 -13 5Z`,c);
  const curve=(n,at)=>many(n+1,i=>(i?'L':'M')+at(i/n).map(x=>fmt(x,2)).join(' '));
  const pin=(x,y,c)=>dot(x,y,5,ink)+ring(x,y,6,c,1.5)+dot(x,y,2.7,c);
  function hull(x,y,c){
    return move(shape('M-18 -7H18L10 2H-11Z',c)+line(-15,-5,13,-5,white,1.3)+line(0,-7,0,-34,mist,1.6)+shape('M2 -33V-9H16Z',white)+shape('M-2 -29V-9H-15Z',c),x,y);
  }
  function water(y){
    return grad('sea','#1b7798','#0e2f59')+rect(0,y,320,136-y,fill('sea'))+
      fade(many(42,i=>{const x=(i*47)%319,h=y+4+(i*23)%(134-y);return line(x,h,x+6+i%8,h,ice,1)}),.32);
  }
  function hills(){
    return shape('M0 94V60L38 35 61 50 108 24 172 65 230 34 248 47 275 22 320 54V94Z','#3f6180')+
      shape('M0 94V51L75 75 120 48 163 73 222 53 265 67 320 44V94Z','#23456a');
  }
  function pine(x,y,h){
    const leaves=many(3,i=>{
      const r=18-i*3,t=-12-i*16;
      return shape(`M-${r} ${t}H${r}L0 ${t-31}Z`,['#07635c','#0c8570','#32b580'][i])+shape(`M0 ${t}H${r}L0 ${t-31}Z`,'#0a5a56');
    });
    return group(rect(-2,-53,4,53,'#77442b')+leaves,`transform="translate(${x} ${y}) scale(${h/75})"`);
  }

  // Uniform stellar disk. Partial ingress and egress use the two circular
  // segments of the actual overlap rather than a stylized trapezoid.
  function dip(r,t){
    const d=abs(t-50)*.028;
    if(d>=1+r)return 0;
    if(d<=1-r)return 100*r*r;
    const a=Math.acos(clamp((d*d+1-r*r)/(2*d),-1,1));
    const b=Math.acos(clamp((d*d+r*r-1)/(2*d*r),-1,1));
    return 100*(a+b*r*r-d*sin(a))/PI;
  }
  story('eclipse','Find the planet’s size',
    ['Gather more light','Measure the dip','Confirm the transit'],
    ['The star has a uniform glow.','The planet hides a patch of light.','The second telescope saw a 4% dip.'],
    'Match a 4% dip at mid-crossing. Radius is a percentage of the star’s radius.',
    [dial('radius','Radius',10,30,15,'%',5),dial('time','Crossing',0,100,50,'%')],
    ({radius,time},[a,b,c])=>{
      const r=radius/100,x=70+(time-50)*1.26;
      const y=t=>34+dip(r,t)*8.8,win=radius===20;
      const art=stars()+layer(a,halo(70,68,45,'#ffdc8c'))+
        line(6,68,134,68,'#976051',1,'3 5')+
        dot(x,68,r*45,'#061226')+ring(x,68,r*45,'#627a97',.8)+
        rect(141,10,173,116,ink,10)+label(153,27,'100%',mist,13,'start')+
        many(4,i=>line(151,34+i*26.4,303,34+i*26.4,rail,.8))+
        layer(c,line(151,69.2,303,69.2,gold,1.8,'4 4')+label(303,27,'4% dip',gold,13,'end'))+
        layer(b,path(curve(100,t=>[151+152*t,y(t*100)]),ice,'none',2.4))+
        line(151+1.52*time,34,151+1.52*time,114,mint,1.4)+pin(151+1.52*time,y(time),mint);
      return {art,win,result:`${win?'Matched · ':''}${fmt(100-dip(r,time),2)}% light now · ${fmt(r*r*100,2)}% max dip`};
    },'time');

  story('forest','Shade the bench',
    ['Count the daylight','Measure the pine','Time the walk'],
    ['A low Sun casts long shadows.','The pine stands 8 m tall.','The bench is 8 m from the trunk.'],
    'Move the Sun until the shadow of an 8 m pine just reaches the bench 8 m away.',
    [dial('sun','Sun angle',25,65,32,'°')],
    ({sun},[a,b,c])=>{
      const h=67,x=116,y=110,dx=h/tan(sun*rad),tip=x+dx,win=sun===45;
      const sx=x-31*cos(sun*rad),sy=y-h-31*sin(sun*rad);
      const art=sky('#12346a','#fbb887')+hills()+rect(0,81,320,55,'#316d61')+
        many(13,i=>pine(i*27-5,87+(i%4),24+(i*7)%24))+
        shape('M0 99Q175 79 320 100V136H0Z','#64986c')+
        layer(a,halo(sx,sy,10,'#fff2b0')+line(sx,sy,tip,y,gold,1.8,'5 3'))+
        shape(`M${x} ${y}L${x+dx*.19} 104L${tip} ${y}L${x+dx*.19} 116Z`,'#123949')+
        layer(b,pine(x,y,h)+rect(46,64,49,21,ink,6)+label(70,79,'8 m',mint,14))+
        layer(c,rect(170,88,26,8,'#97542e',2)+rect(167,96,32,5,gold,1)+rect(171,101,3,9,'#734538')+rect(192,101,3,9,'#734538')+
          line(x,122,x+h,122,white,1.4)+line(x,118,x,126,white,1.4)+line(x+h,118,x+h,126,white,1.4)+
          rect(132,113,35,20,ink,5)+label(149.5,128,'8 m',white,13))+
        pin(tip,y,win?mint:gold);
      return {art,win,result:`Shadow ${fmt(8*dx/h,2)} m · ${win?'Just reaches':sun<45?'Past the bench':'Falls short'}`};
    },'sun');

  const elapsed=t=>`${floor(t/60)} h ${round(t%60)} min`;
  story('coast','Time a photo finish',
    ['Read the water','Plot the crossing','Check the engine'],
    ['The water is still.','The sailboat covers 8 km each hour.','The motorboat starts one hour later.'],
    'Sail 24 km at 8 km/h. Start the motorboat an hour later. Can they arrive together?',
    [dial('speed','Motorboat',8,16,10,' km/h'),dial('time','Elapsed',0,240,120,elapsed,5)],
    ({speed,time},[a,b,c])=>{
      const boat=min(24,8*time/60),motor=min(24,speed*max(0,time-60)/60);
      const x=24+10.7*motor,delta=24/speed*60-120,win=speed===12;
      const art=sky('#234576','#ffc688')+halo(249,22,10,gold)+
        shape('M0 39V22L39 11 54 22 79 14 94 24 110 19 162 39Z','#31517a')+water(33)+
        many(5,i=>line(24+64.2*i,43,24+64.2*i,124,'#71badc',.9,'2 5'))+
        layer(a,flag(281,37,gold)+rect(276,35,10,91,'#765146',2)+many(9,i=>rect(276,36+10*i,10,5,white)))+
        rect(125,6,70,21,ink,7)+label(160,21,'24 km',white,14)+
        layer(b,line(24,69,24+10.7*boat,69,ice,2.2)+hull(24+10.7*boat,67,ice))+
        layer(c,line(24,116,x,116,gold,2.2)+move(shape('M-19 -9H19L9 1H-13Z',gold)+
          path('M-12 -9V-20H2L10 -9Z',white,'#295b7a',2)+rect(-18,-8,6,10,'#23314b',2)+line(-6,-21,-6,-27,white,1.6),x,114));
      return {art,win,result:`Sail ${fmt(boat)} · Motor ${fmt(motor)} km · ${win?'Tied':round(abs(delta))+' min '+(delta>0?'late':'early')}`};
    },'time');

  function robot(x,y,c){
    return move(rect(-17,-7,34,15,'#203753',5)+rect(-15,-11,30,20,c,5)+rect(-11,-8,22,11,ink,4)+
      dot(-5,-2,2,white)+dot(5,-2,2,white)+line(0,-11,0,-16,mist,2)+dot(0,-18,2.7,gold)+
      many(3,i=>dot(-10+10*i,10,5,ink)+dot(-10+10*i,10,2,mist)),x,y);
  }
  story('rover','Send the rescue scout',
    ['Restore power','Turn the wheels','Set the stop rule'],
    ['The scout starts at the center.','The rover is due east.','Stop when both vehicles share a square.'],
    'Reach the rover at column 8, row 5. Start at the center. North points up.',
    [dial('turn','Heading',0,3,0,i=>['North','East','South','West'][i]),dial('steps','Steps',1,4,2)],
    ({turn,steps},[a,b,c])=>{
      const col=5+steps*[0,1,0,-1][turn],row=5+steps*[-1,0,1,0][turn];
      const x=83+(col-5)*13,y=68+(row-5)*13,win=col===8&&row===5;
      const art=sky('#171c37','#7c3f4b')+shape('M144 87L205 54 241 80 288 57 320 71V136H144Z','#a25d4b')+
        oval(229,112,61,7,'#623647')+rect(20,5,126,126,'#181f35',10)+
        many(10,i=>line(24.5+i*13,9.5,24.5+i*13,126.5,rail)+line(24.5,9.5+i*13,141.5,9.5+i*13,rail))+
        label(232,28,'N ↑',white,16)+layer(a,robot(230,86,gold)+line(200,58,207,65,gold,2)+line(260,58,253,65,gold,2))+
        layer(c,rect(116,62,12,12,gold,3)+rect(119,65,6,6,ink,1))+
        layer(b,ring(83,68,4,ice,1.5)+line(83,68,x,y,ice,2,'2 3')+
          move(path('M0 -7L6 6 0 3 -6 6Z',ink,win?mint:ice,1.3),x,y,turn*90));
      return {art,win,result:`Column ${col} · Row ${row}${win?' · Scout arrived':''}`};
    });

  story('art','Light four windows',
    ['Fold the sheet','Tile each panel','Repeat the pattern'],
    ['Each fold doubles the layers.','One layer makes one window.','Gold repeats at a regular interval.'],
    'Fold a strip into 16 layers. Unfold it and light four equally spaced windows in gold.',
    [dial('folds','Folds',1,4,3),dial('gap','Gold every',2,6,3,n=>n+' windows')],
    ({folds,gap},[a,b,c])=>{
      const n=2**folds,lit=floor(n/gap),win=n===16&&lit===4;
      const art=stars()+grad('paper','#ffdf79','#fa786d')+grad('blue','#a8edff','#616cca')+
        layer(a,rect(16,23,49,23,'#263762',6)+label(40,40,`2${['','¹','²','³','⁴'][folds]}`,white,17)+
          many(n,i=>rect(17+2*(i%2),105-3.2*i,45,2.6,i%2?gold:mist,1)))+
        line(202,0,202,25,gold,2)+oval(202,66,92,61,'#423353')+oval(202,67,83,49,'#753750')+
        rect(124,18,156,100,ink,20)+layer(b,many(n,i=>{
          const width=137/n,x=133.5+i*width,on=c&&(i+1)%gap===0;
          return rect(x+.8,30,width-1.6,74,on?fill('paper'):fill('blue'),3)+
            (on?dot(x+width/2,67,2.5,white):'');
        }))+
        rect(122,20,160,9,'#aa4853',4)+rect(122,104,160,9,'#aa4853',4)+
        line(126,23,278,23,gold,1.4)+line(126,107,278,107,gold,1.4)+
        many(5,i=>line(197+2.5*i,114,194+4*i,130,gold,1.7));
      return {art,win,result:`${n} windows · ${lit} gold${n%gap?' · uneven ends':win?' · evenly spaced':''}`};
    });

  story('studio','Tune the stage lights',
    ['Set the beat','Find the octave','Protect the peaks'],
    ['One beat fills the screen.','An octave doubles the cycles.','Anything over four bars clips.'],
    'The top tone makes two cycles per beat. Set the lower trace one octave higher, as loud as possible without clipping.',
    [dial('cycles','Cycles',1,6,3),dial('level','Level',1,6,5)],
    ({cycles,level},[a,b,c])=>{
      const y=(t,l=level)=>l*5.1*sin(2*PI*t*cycles),clipped=level>4,win=cycles===4&&level===4;
      const art=sky('#0c1d37','#202251')+rect(10,8,300,120,ink,12)+
        layer(a,many(17,i=>line(24+17*i,16,24+17*i,120,i%4?'#18314a':rail))+
          many(5,i=>line(24,17+i*25.5,296,17+i*25.5,'#213a57')))+
        layer(b,path(curve(120,t=>[24+t*272,39+17*sin(4*PI*t)]),ice,'none',2.6))+
        layer(c,line(24,71.6,296,71.6,gold,1.5,'3 4')+line(24,112.4,296,112.4,gold,1.5,'3 4'))+
        (clipped?path(curve(144,t=>[24+t*272,92+y(t)]),pink,'none',1,'stroke-dasharray="2 3"'):'')+
        path(curve(144,t=>[24+t*272,92+clamp(y(t),-20.4,20.4)]),clipped?pink:mint,'none',2.5);
      return {art,win,result:`${cycles/2}× frequency · ${clipped?'Peaks clipped':level===4?'Max clean level':'Room to turn up'}`};
    });

  story('crater','Trace a contour',
    ['Survey the craters','Line up the stripe','Place a contour'],
    ['The survey crosses a crater wall.','A stripe marks the slope.','The slope rises evenly from 60 to 100 m.'],
    'The wall rises evenly from 60 m to 100 m. Slide a marker to the 84 m contour.',
    [dial('distance','Along wall',0,100,25,'%',5)],
    ({distance},[a,b,c])=>{
      const x=56+2*distance,y=106-.76*distance,h=60+.4*distance,win=distance===60;
      const art=stars()+halo(36,28,14,'#f4b29b')+oval(38,22,16,2,'#ac6276')+
        layer(a,shape('M0 52L40 91H83L160 40 207 66 246 26 287 16 320 43V136H0Z','#614365'))+
        shape('M0 90L28 106H56L256 30 320 27V136H0Z','#9d5950')+
        shape('M0 115L47 126 256 51 320 41V136H0Z','#65324a')+
        layer(b,path('M0 104L34 116H56L256 40 320 36',gold,'none',4))+
        line(56,106,256,30,'#ffc4a0',2)+
        layer(c,line(56,106,256,106,mist,1,'3 4')+line(256,30,256,106,mist,1,'3 4')+
          label(47,129,'60 m')+label(266,20,'100 m')+line(27,60.4,295,60.4,ice,1.5,'5 4'))+
        flag(x,y,mint)+pin(x,y,win?mint:gold);
      return {art,win,result:`Elevation ${round(h)} m · ${win?'Contour found':round(abs(h-84))+' m '+(h>84?'above':'below')}`};
    },'distance');

  story('bridges','Bridge the gap',
    ['Join the spans','Count shared posts','Fit a brace'],
    ['Each bay shares a post.','The gap is 20 m across.','Each bay is 3 m tall.'],
    'Cross exactly 20 m with equal bays. Each bay is 3 m tall and needs a 5 m diagonal.',
    [dial('width','Bay width',3,6,5,' m'),dial('count','Bays',2,6,3)],
    ({width,count},[a,b,c])=>{
      const span=width*count,brace=hypot(width,3),x=24,k=7.5,win=span===20&&brace===5;
      const art=sky('#30518b','#f2c09d')+hills()+water(93)+
        shape('M0 63H24L17 111 4 136H0ZM174 63H320V136H197L186 98Z','#543e51')+
        path('M0 62H24M174 62H320',mint,'none',5)+
        many(5,i=>pine(206+i*25,60,27+(i*13)%32))+
        line(24,110,174,110,white,1.5)+line(24,105,24,115,white,1.5)+line(174,105,174,115,white,1.5)+
        rect(73,99,52,21,ink,5)+label(99,114,'20 m')+
        layer(a,line(x,59,x+k*span,59,ice,5)+line(x,36.5,x+k*span,36.5,ice,3))+
        layer(c,many(count,i=>line(x+i*k*width,i%2?36.5:59,x+(i+1)*k*width,i%2?59:36.5,gold,3)))+
        layer(b,many(count+1,i=>{const u=x+i*k*width;return line(u,59,u,36.5,'#b2d9ea',2.8)+dot(u,36.5,2.2,white)+dot(u,59,2.2,white)}));
      return {art,win,result:`Span ${span} m · Brace ${fmt(brace,2)} m${win?' · Fits':''}`};
    });

  story('lunar','Meet the relay',
    ['Launch from the rail','Predict the pass','Allow for radio delay'],
    ['The shuttle flies for 5 s.','The relay passes at 10 s.','The signal takes 1.3 s from Earth.'],
    'Meet the relay at 10 s. Allow 1.3 s for the signal from Earth, then 5 s for the flight.',
    [dial('signal','Send at',0,50,25,n=>`${n/10} s`),dial('clock','Clock',0,120,75,n=>`${n/10} s`)],
    ({signal,clock},[a,b,c])=>{
      const launch=signal+13,u=clamp((clock-launch)/50,0,1),x=51+131*u,y=104-69*u;
      const delta=launch+50-100,win=delta===0;
      const art=stars()+dot(271,101,60,'#3f90c8')+shape('M243 54L264 62 272 84 253 101 257 118 226 95 221 72Z','#78d1a2')+
        shape('M0 116Q82 70 202 136H0Z','#9a95ad')+oval(75,124,24,6,'#5f5b79')+
        layer(a,line(42,114,72,98,gold,6)+line(51,104,182,35,white,1.3,'3 5'))+
        layer(b,line(14,35,301,35,'#809acd',1,'4 6')+ring(182,35,14,gold,1.6)+
          move(rect(-21,-6,42,12,ice,2)+rect(-7,-8,14,16,'#6e668e',2)+ring(0,0,3,white),32+1.5*clock,35))+
        layer(c,line(241,94,51,104,'#8ae3cb',1,'4 4')+pin(241,94,mint)+
          (clock>=signal&&clock<=launch?halo(241-190*(clock-signal)/13,94+10*(clock-signal)/13,4,mint):''))+
        move((u>0&&u<1?shape('M-9 -4L-23 0 -9 4Z',gold):'')+shape('M-10 -5H7L15 0 7 5H-10Z',white)+dot(5,0,2.7,'#305f96'),x,y,-28);
      return {art,win,result:`Arrival ${(launch+50)/10} s · ${win?'Perfect timing':abs(delta)/10+' s '+(delta>0?'late':'early')}`};
    },'clock');

  story('festival','Open the bun stall',
    ['Count the packs','Load the trays','Open the booths'],
    ['24 guests each have a ticket.','Each tray holds six buns.','A booth serves two guests per minute.'],
    'Bake one bun each for 24 guests. Open the fewest booths to serve them in 4 min at two guests per booth per minute.',
    [dial('trays','Trays',1,6,3),dial('booths','Booths',1,5,2)],
    ({trays,booths},[a,b,c])=>{
      const total=6*trays,minutes=12/booths,win=total===24&&booths===3;
      const art=stars()+layer(a,path('M0 9Q160 44 320 9',mist)+
        many(13,i=>halo(10+i*25,12+15*sin(i*PI/12),2.6,[gold,pink,mint][i%3])))+
        layer(b,many(trays,i=>move(rect(0,0,45,39,'#604053',5)+rect(2,2,41,35,'#935d4d',5)+
          many(6,j=>dot(10+j%3*12,11+floor(j/3)*16,5.4,gold)+oval(9+j%3*12,9+floor(j/3)*16,2.6,1.3,'#fff1bb')),8+i%3*49,41+floor(i/3)*44)))+
        layer(c,many(booths,i=>move(rect(0,0,25,54,'#345176',3)+rect(3,5,19,23,ink,3)+
          dot(12,14,5,gold)+rect(6,20,12,7,mint,2)+rect(-1,27,27,5,gold,1)+label(12.5,48,i+1,white,13)+
          many(3,j=>rect(-1+j*9,-8,9,12,j%2?white:pink,3)),167+i*29,69)));
      return {art,win,result:`${total} buns · ${fmt(minutes)} min to serve 24${win?' · Ready':''}`};
    });

  function gear(x,y,teeth,turn,c){
    const r=teeth*1.46;
    return move(many(teeth,i=>move(rect(-2.1,-r-2.9,4.2,5.7,c,.7),0,0,i*360/teeth))+
      ring(0,0,r-4,c,5)+many(4,i=>move(rect(-2,-r+3,4,r-3,c,1.5),0,0,i*90))+
      dot(0,0,5,mist)+dot(0,0,2,ink)+dot(0,5-r,2.5,ink),x,y,turn);
  }
  story('shipyard','Reach the panel',
    ['Weigh the sheet','Mesh the gears','Check the reach'],
    ['The panel is 6 m above the pivot.','12 teeth drive 24 teeth.','The arm starts horizontal.'],
    'Reach a panel 6 m above the pivot. Turn the 12-tooth driver clockwise to lift a 24-tooth arm gear.',
    [dial('turn','Driver',0,360,90,'°',15),dial('length','Arm',3,8,4,' m')],
    ({turn,length},[a,b,c])=>{
      const angle=turn/2*rad,px=222,py=104,x=px+11*length*cos(angle),y=py-11*length*sin(angle);
      const win=turn===180&&length===6;
      const art=sky('#132640','#214461')+many(10,i=>line(i*34,0,i*34,136,'#2b5372'))+many(5,i=>line(0,i*34,320,i*34,'#2b5372'))+
        layer(b,gear(31,66,12,turn,ice)+gear(83.56,66,24,-turn/2+7.5,gold)+
          label(31,122,'12',ice)+label(84,122,'24',gold))+
        rect(195,107,54,16,'#476483',4)+shape('M207 111L217 95 228 95 237 111Z',mist)+
        layer(a,rect(px-18,29,36,15,'#2f837e',3)+rect(px-17,30,34,4,mint,1)+line(px,38,px,104,mist,1,'4 3'))+
        layer(c,line(px,py,x,y,'#10192c',15)+line(px,py,x,y,gold,10)+line(px,py,x,y,'#98642b',2)+pin(px,py,white)+pin(x,y,win?mint:ice));
      return {art,win,result:`Turn ${turn/2}° · ${win?'Panel reached':fmt(hypot(x-px,y-38)/11,2)+' m from panel'}`};
    });

  story('water','Find the seafloor',
    ['Trace the streams','Sound the depths','Time the flock'],
    ['The boat is over a shelf.','Sound goes down and back.','The shelf is 30 m deep.'],
    'Sound travels 1.5 m each millisecond. Set the round trip time for a shelf 30 m down.',
    [dial('echo','Round trip',10,54,24,' ms',2)],
    ({echo},[a,b,c])=>{
      const depth=echo*.75,y=30+2.4*depth,win=depth===30;
      const art=sky('#375485','#9edabf')+hills()+water(30)+
        layer(a,shape('M0 65Q47 57 78 84L104 92 117 102H219L236 87 270 73 320 60V136H0Z','#504765')+
          path('M0 65Q47 57 78 84L104 92 117 102H219L236 87 270 73 320 60',gold,'none',2.6))+
        move(group(hull(0,0,white),'transform="scale(.78)"'),169,29)+layer(c,many(4,i=>move(path('M-7 0Q-4 -4 0 1Q4 -4 7 0',white,'none',1.5),27+i*25,16+3*(i%2))))+
        layer(b,fade(shape(`M169 30L129 ${y}H209Z`,ice),.14)+line(161,30,161,y,ice,2)+line(177,y,177,30,mint,2)+
          move(shape('M-5 -6L0 2 5 -6Z',ice),161,y-3)+shape('M172 43L177 35 182 43Z',mint)+line(129,y,209,y,white,2))+
        rect(225,96,69,24,ink,7)+label(260,113,'30 m',gold);
      return {art,win,result:`${depth*2} m round trip · ${depth} m deep${win?' · Match':''}`};
    });

  story('codes','Open the square lock',
    ['Balance the blocks','Read the magic line','Move the tower'],
    ['Both dials take digits 1 to 9.','Every row must total 15.','Every column and diagonal must also total 15.'],
    'Set the two corner numbers so every row, column and diagonal totals 15.',
    [dial('top','Top left',1,9,6),dial('low','Bottom right',1,9,4)],
    ({top,low},[a,b,c])=>{
      const digits=[top,1,6,3,5,7,4,9,low];
      const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      const matches=lines.filter(row=>row.reduce((s,i)=>s+digits[i],0)===15).length,win=matches===8;
      const art=sky('#0d1f39','#332859')+
        layer(b,many(9,i=>move(rect(0,0,34,34,[0,8].includes(i)?'#a85b35':'#263c5d',8)+
          label(17,24,digits[i],white,19),41+i%3*38,13+floor(i/3)*38)))+
        layer(a,ring(236,68,40,'#446084',12)+ring(236,68,32,mist)+
          many(8,i=>move(dot(0,-40,4,i<matches?mint:ink),236,68,i*45)))+
        layer(c,move(path(win?'M-11 0V-9A11 11 0 0 1 11 -9':'M-11 0V-9A11 11 0 0 1 11 -9V0',mist,'none',5)+
          rect(-17,-2,34,24,win?mint:gold,5)+dot(0,7,4,ink)+rect(-2,8,4,9,ink,1),236,win?64:67));
      return {art,win,result:`${matches} of 8 lines total 15${win?' · Lock open':''}`};
    });

  function spectrumLines(waves,y,c){
    return rect(18,y,284,28,ink,5)+waves.map(n=>rect(18+(n-350)*.7,y+4,4,20,c,1.5)).join('');
  }
  story('deep','Line up the old light',
    ['Identify the light','Map the galaxy','Measure the stretch'],
    ['The original lines were at 400 and 500 nm.','Both came from one galaxy.','We see them at 500 and 625 nm.'],
    'Stretch the original pair until both lines match the distant galaxy at 500 and 625 nm.',
    [dial('stretch','Stretch',0,45,10,'%',5)],
    ({stretch},[a,b,c])=>{
      const waves=[400+4*stretch,500+5*stretch],win=stretch===25;
      const art=stars()+layer(b,move(oval(0,0,37,9,'#506899')+oval(0,0,25,6,lilac)+halo(0,0,4,white),271,20,-19))+
        layer(c,label(20,22,'Galaxy',gold,14,'start')+spectrumLines([500,625],30,gold))+
        layer(a,label(20,83,'Model',ice,14,'start')+spectrumLines(waves,92,win?mint:ice))+
        [500,625].map(n=>line(20+(n-350)*.7,53,20+(n-350)*.7,102,gold,1.3,'3 4')).join('');
      return {art,win,result:`${waves[0]} nm and ${waves[1]} nm${win?' · Same stretch':''}`};
    });

  story('printing','Fit the spacer',
    ['Slice the tower','Check the fit','Pack the cargo'],
    ['The printer makes 20 equal layers.','The slot is 5.0 mm tall.','A gap or overhang stops the shipment.'],
    'Fill a 5 mm slot with 20 equal layers. One millimeter is 1,000 micrometers.',
    [dial('microns','Layer',100,350,175,' µm',25)],
    ({microns},[a,b,c])=>{
      const mm=microns/50,dh=mm*14/20,win=microns===250;
      const art=sky('#15223d','#28335a')+line(26,117,288,117,'#7492b0',5)+
        layer(b,path('M92 45H32V115H92','#9daec6','none',7)+rect(8,68,57,22,ink,6)+label(37,84,'5 mm'))+
        layer(a,many(20,i=>rect(97,115-(i+1)*dh,125,dh-.34,i%2?ice:'#50b5da',1)))+
        line(67,45,253,45,gold,1.8,'5 4')+
        layer(c,rect(252,21,34,94,'#4a6580',5)+many(4,i=>rect(261,31+i*21,16,10,win?mint:gold,3)));
      return {art,win,result:`Height ${mm} mm · ${win?'Snug fit':fmt(abs(mm-5),2)+' mm '+(mm<5?'gap':'too tall')}`};
    });

  story('track','Tie the fastest pair',
    ['Restore the scores','Pair both runs','Rank the racers'],
    ['The leader ran in 12.0 and 12.5 s.','Your first run took 12.3 s.','Rank by the sum of both times.'],
    'The leader ran 12.0 s and 12.5 s. Your first run took 12.3 s. Set a second time to share first place.',
    [dial('run','Run two',106,140,130,n=>(n/10).toFixed(1)+' s')],
    ({run},[a,b,c])=>{
      const rivals=[['Fox',120,125,gold],['Jay',132,118,lilac],['You',123,run,ice]];
      const total=123+run,win=total===245;
      const art=sky('#172642','#13284a')+layer(a,many(4,i=>line(7,10+i*39,313,10+i*39,rail)))+
        layer(b,rivals.map(([name,p,q,color],i)=>{
          const y=19+39*i;
          return label(12,y+16,name,white,14,'start')+rect(51,y,210,22,ink,6)+
            rect(51,y,.78*p,22,color,5)+fade(rect(52+.78*p,y,.78*q,22,color,5),.62)+
            label(286,y+16,((p+q)/10).toFixed(1),color,15);
        }).join(''))+layer(c,line(51+245*.78,10,51+245*.78,127,white,2,'3 4'));
      return {art,win,result:`Total ${total/10} s · ${win?'Joint first':fmt(abs(total-245)/10)+' s '+(total<245?'faster':'slower')}`};
    });

  story('relay','Find record 86',
    ['Size the archive','Send the record','Halve the search'],
    ['There are 15 records.','The catalog is in increasing order.','The middle record divides the search.'],
    'Find 86 in a sorted catalog. Start in the middle, then test the middle of the remaining records.',
    [dial('index','Position',1,15,8)],
    ({index},[a,b,c])=>{
      const records=[4,12,18,29,37,39,44,53,57,62,76,81,86,90,98];
      const value=records[index-1],win=value===86,x=13+(index-1)*21;
      const art=sky('#132440','#143a4a')+layer(a,many(15,i=>{
        const selected=i===index-1;
        return rect(4+i*21,69,18,50,selected?(win?mint:gold):'#417096',4)+
          line(8+i*21,77,18+i*21,77,ink,1.8)+dot(13+i*21,110,2,selected?ink:ice);
      }))+layer(b,line(17,128,303,128,mist,1.5)+shape('M300 123L308 128 300 133Z',mist))+
        layer(c,line(x,64,160,42,gold,1.5)+rect(125,8,70,38,ink,10)+label(160,35,value,win?mint:gold,23));
      return {art,win,result:`Record ${value} · ${win?'Found 86':value<86?'Look farther right':'Look farther left'}`};
    });

  story('weather','Fit the largest rotor',
    ['Read the wind','Plan the glide','Size the blades'],
    ['Longer blades sweep more air.','The glider needs room above 31 m.','Keep blade tips at least 3 m up.'],
    'Fit the largest rotor between heights of 3 m and 31 m. The hub sits at its center.',
    [dial('hub','Hub height',11,20,15,' m'),dial('radius','Radius',6,16,10,' m')],
    ({hub,radius},[a,b,c])=>{
      const r=radius*3.05,y=123-hub*3.05,low=hub-radius,high=hub+radius,win=low===3&&high===31;
      const art=sky('#294778','#a1cef0')+hills()+shape('M0 90Q135 80 320 111V136H0Z','#275650')+
        layer(a,many(3,i=>line(20,43+i*15,78-i*6,43+i*15,white,2)+move(shape('M-6 -4L3 0 -6 4Z',white),78-i*6,43+i*15)))+
        layer(b,move(shape('M-42 0L30 -7 6 0 4 6 -3 6 -6 1Z',white),264,15))+
        shape(`M140 123L147 ${y}H153L160 123Z`,'#a7bfd3')+
        layer(c,fade(dot(150,y,r,ice),.21)+ring(150,y,r,mint,1.5)+
          many(3,i=>move(shape(`M-4 -6L0 -${r} 4 -6 2 0H-2Z`,white),150,y,i*120))+pin(150,y,gold))+
        [3,31].map(h=>line(8,123-3.05*h,248,123-3.05*h,gold,1.8,'4 5')+
          rect(249,114-3.05*h,60,20,ink,5)+label(279,129-3.05*h,h+' m',gold,13)).join('');
      return {art,win,result:`${low} to ${high} m · ${win?'Largest fit':low<3||high>31?'Over the limit':'Room to grow'}`};
    });

  story('starwatch','Sync the lighthouse',
    ['Resolve two stars','Time each pulse','Measure the orbit'],
    ['A spinning star sends a beam.','The beam crosses us once per turn.','We timed pulses at 0, 3, 6, 9 and 12 s.'],
    'Match every pulse at 0, 3, 6, 9 and 12 s with one sweep per rotation.',
    [dial('period','Period',1,6,5,' s'),dial('time','Clock',0,120,40,n=>n/10+' s')],
    ({period,time},[a,b,c])=>{
      const angle=36*time/period,win=period===3;
      const art=stars()+layer(a,ring(62,68,42,rail,1.6)+dot(43,108,4,gold)+
        move(fade(shape('M0 0L53 -9V9Z',ice),.62)+line(0,0,52,0,white,1.6),62,68,angle)+halo(62,68,12,ice))+
        rect(126,13,184,110,ink,10)+line(137,67,299,67,rail)+
        layer(b,many(5,i=>line(137+i*40.5,29,137+i*40.5,54,gold,4)+label(137+i*40.5,112,i*3,mist,13)))+
        layer(c,many(floor(12/period)+1,i=>line(137+i*13.5*period,78,137+i*13.5*period,94,win?mint:ice,4)))+
        line(137+1.35*time,20,137+1.35*time,97,white,1.5);
      return {art,win,result:`${floor(12/period)+1} pulses in the window · ${win?'In sync':period<3?'Too fast':'Too slow'}`};
    },'time');

  story('echo','Calibrate the detector',
    ['Subtract the dark count','Check the barrier','Compare the logs'],
    ['A covered detector still registers clicks.','The barrier stays in place for every run.','The reference log reads 8, 12, 4 and 16.'],
    'Subtract one background count from each raw reading of 13, 17, 9 and 21. Match the reference of 8, 12, 4 and 16.',
    [dial('noise','Subtract',0,9,2)],
    ({noise},[a,b,c])=>{
      const raw=[13,17,9,21],counts=raw.map(n=>n-noise),win=noise===5;
      const art=sky('#182444','#23355d')+layer(b,rect(17,12,286,110,ink,9)+
        many(5,i=>line(28,23+i*22,292,23+i*22,rail,.8)))+
        layer(a,counts.map((n,i)=>rect(45+65*i,111-4*n,31,4*n,win?mint:ice,3)+
          rect(45+65*i,111-4*raw[i],31,4*noise,'#46597a',2)).join(''))+
        layer(c,raw.map((n,i)=>line(39+65*i,111-4*(n-5),82+65*i,111-4*(n-5),gold,2.4)).join(''));
      return {art,win,result:`${counts.join(' · ')} · ${win?'Counts agree':noise<5?'Still high':'Too low'}`};
    });

  const skyline=(x,y,width,height,c,windows=true)=>rect(x,y-height,width,height,c,1.5)+
    (windows?many(max(0,floor((height-4)/9)),i=>rect(x+width*.25,y-height+4+i*9,width*.5,3,i%2?gold:mist,1)):'');
  story('pixels','Save a tiny skyline',
    ['Join the views','Crop the image','Shrink the file'],
    ['The two towers span pixels 40 to 120.','Crop away any unused side margins.','Each column costs 120 bytes.'],
    'Frame both towers from x = 40 to x = 120 with the smallest file. Each column takes 120 bytes.',
    [dial('start','Left edge',0,60,20,' px',10),dial('width','Width',40,100,70,' px',10)],
    ({start,width},[a,b,c])=>{
      const end=start+width,win=start===40&&end===120,full=start<=40&&end>=120;
      const art=sky('#3d3f88','#ec9c75')+halo(212,37,15,gold)+water(101)+
        layer(a,many(20,i=>skyline(i*16,101,15,13+(17*i)%42,'#26335e',i%3===0))+
          skyline(80,101,20,78,'#22647a')+skyline(220,101,20,68,'#22647a')+
          rect(80,21,20,5,mint,1)+rect(220,31,20,5,mint,1))+
        layer(c,fade(rect(0,0,2*start,136,ink)+rect(2*end,0,320-2*end,136,ink),.77))+
        layer(b,path(`M${2*start} 9h${2*width}v111h-${2*width}Z`,win?mint:white,'none',2)+
          many(2,i=>rect(2*(i?end:start)-3,53,6,23,white,2)));
      return {art,win,result:`${width*120} bytes · ${win?'Tight fit':full?'Extra space':'Tower cut off'}`};
    });

  story('spectrum','Match the cargo glow',
    ['Read the sample','Predict emission','Match the lines'],
    ['The cargo contains two materials.','Each material adds two bright lines.','The target lines are 400, 450, 600 and 700 nm.'],
    'Pick two samples whose lines combine at 400, 450, 600 and 700 nm.',
    [dial('one','Sample A',1,3,1),dial('two','Sample B',1,3,2)],
    ({one,two},[a,b,c])=>{
      const A=[[400,550],[400,600],[450,650]][one-1],B=[[500,600],[500,700],[450,700]][two-1];
      const target=[400,450,600,700],known=new Set([...A,...B]),match=target.filter(n=>known.has(n)).length,win=match===4;
      const art=sky('#132044','#312858')+layer(a,label(21,21,'Cargo',gold,14,'start')+spectrumLines(target,28,gold))+
        layer(b,label(21,83,'A',ice,14,'start')+label(45,83,'+',mist)+label(68,83,'B',lilac)+spectrumLines([],92,ice)+
          A.map(n=>rect(18+(n-350)*.7,96,4,20,ice,1.5)).join('')+
          B.map(n=>rect(18+(n-350)*.7,96,4,20,lilac,1.5)).join(''))+
        layer(c,target.map(n=>line(20+(n-350)*.7,52,20+(n-350)*.7,95,known.has(n)?mint:rail,1.7,'3 4')).join(''));
      return {art,win,result:`A ${A.join('/')} · B ${B.join('/')} nm · ${match}/4`};
    });

  const clock=minutes=>[floor(minutes/60)%24,minutes%60].map(n=>String(n).padStart(2,'0')).join(':');
  story('transit','Catch the last shuttle',
    ['Include each stop','Cross midnight','Join the queue'],
    ['The train moves for 18 min.','A stop adds 4 min.','The queue takes 6 min before the 00:12 shuttle.'],
    'Leave as late as possible for the 00:12 shuttle. Allow 18 min moving, 4 min stopped and 6 min in line.',
    [dial('leave','Leave at',30,59,49,n=>clock(1380+n))],
    ({leave},[a,b,c])=>{
      const x=13+4.8*(leave-30),win=leave===44,ready=1380+leave+28;
      const art=stars()+many(15,i=>skyline(i*23,136,20,17+(i*17)%22,'#15213e',true))+
        layer(a,rect(x,61,9*4.8,15,ice,4)+rect(x+13*4.8,61,9*4.8,15,ice,4)+rect(x+9*4.8,61,4*4.8,15,lilac,3))+
        layer(b,line(157,26,157,103,mist,1.5,'4 5')+label(157,19,'00:00'))+
        layer(c,rect(x+22*4.8,61,6*4.8,15,gold,3)+line(214.6,43,214.6,93,mint,2)+label(215,36,'00:12',mint))+
        line(13,81,305,81,rail,3)+pin(x+28*4.8,68.5,win?mint:white)+label(13,96,'23:30',mist,13,'start');
      return {art,win,result:`Ready ${clock(ready)} · ${win?'Last possible train':abs(44-leave)+' min '+(leave>44?'late':'early')}`};
    });

  story('drawing','Line up the city lights',
    ['Mark the lot','Shift the view','Budget each frame'],
    ['Two tower lights mark the shot.','The near light moves faster.','Each frame takes 20 milliseconds to draw.'],
    'Line up the two tower lights vertically. Fit as many frames as possible into one second at 20 ms each.',
    [dial('pan','Camera',0,80,20,' px',5),dial('fps','Frames',25,65,40,'/s',5)],
    ({pan,fps},[a,b,c])=>{
      const left=156-.6*pan,right=212-2*pan,win=pan===40&&fps===50;
      const art=stars()+layer(a,many(21,i=>skyline(-12+i*18-.6*pan,117,16,20+(7*i)%58,'#314578',false))+
        skyline(left-8,117,16,91,'#4974a2')+halo(left,23,4,ice))+
        layer(b,many(23,i=>skyline(i*23-2*pan,117,22,17+(i*19)%21,'#171f42',true))+
          skyline(right-17,117,34,54,'#582f59')+halo(right,60,4,gold)+line(left,29,right,54,white,1.7,'3 4'))+
        layer(c,rect(8,120,304,10,ink,4)+rect(8,120,304*fps/65,10,fps>50?pink:mint,4)+line(8+304*50/65,116,8+304*50/65,133,white,2));
      return {art,win,result:`Offset ${round(abs(left-right))} px · ${fps*20} ms${win?' · Framed':fps>50?' · Over time':''}`};
    });

  story('fair','Balance the arcade',
    ['Pair two dice','Count the hits','Set the prize'],
    ['Two fair dice have 36 equally likely pairs.','Six pairs total seven.','The ticket costs two coins.'],
    'A ticket costs 2 coins. A total of 7 on two fair dice pays the whole prize. Every other roll pays zero. Set a fair prize.',
    [dial('pay','Prize',3,18,8,' coins')],
    ({pay},[a,b,c])=>{
      const win=pay===12;
      const art=sky('#142340','#35244e')+
        layer(a,many(6,i=>label(37+17*i,18,i+1,mist,13)+label(17,37+17*i,i+1,mist,13)))+
        many(36,i=>{
          const x=30+(i%6)*17,y=25+floor(i/6)*17,on=c&&(i%6+floor(i/6)===5);
          return rect(x,y,14,14,on?gold:'#3c5278',3)+(on?dot(x+7,y+7,3,ink):'');
        })+
        layer(b,line(179,109,292,109,rail,2)+rect(194,49,32,60,ice,3)+
          rect(245,109-pay*5,32,pay*5,gold,3)+line(177,49,292,49,mist,1.4,'3 4')+
          label(210,125,'Cost',ice,13)+label(262,125,'Mean',gold,13));
      return {art,win,result:`Mean prize ${fmt(pay/6,2)} coins · ${win?'Fair':pay>12?'Too high':'Too low'}`};
    });

  story('forecast','Forecast the crowd',
    ['Count replies','Compare like days','Choose a window'],
    ['The last three counts were 25, 34 and 19.','Each day carries the same weight.','Average the three most recent days.'],
    'Daily counts were 18, 20, 23, 25, 34 and 19. Match your forecast to the mean of the last three days.',
    [dial('days','Window',1,6,5,n=>n+(n===1?' day':' days')),dial('guess','Forecast',16,35,21)],
    ({days,guess},[a,b,c])=>{
      const counts=[18,20,23,25,34,19],avg=counts.slice(-days).reduce((x,y)=>x+y)/days,win=days===3&&guess===26;
      const y=n=>120-2.6*n;
      const art=sky('#152745','#26335a')+
        layer(a,counts.map((n,i)=>rect(14+i*43,y(n),25,120-y(n),i>=6-days?ice:'#4e6381',4)+label(26+i*43,111,n,i>=6-days?ink:white,14)).join(''))+
        layer(b,line(9,120,309,120,rail,2)+rect(273,y(guess),29,120-y(guess),win?mint:lilac,4)+label(287,111,guess,ink,14))+
        layer(c,line(12+43*(6-days),y(avg),307,y(avg),ink,4)+line(12+43*(6-days),y(avg),307,y(avg),gold,2,'5 4'));
      return {art,win,result:`${days}-day mean ${fmt(avg,2)} · ${win?'Forecast set':days===3?'Match the mean':'Choose 3 days'}`};
    });

  story('compass','Aim for the festival',
    ['Decode the scale','Take a bearing','Trace the lake'],
    ['Each ring marks 1 km.','Bearings run clockwise from north.','The gate lies 5 km northeast of camp.'],
    'Aim for the gate 5 km northeast. Measure clockwise from north, with 1 km per ring.',
    [dial('angle','Bearing',0,315,90,'°',45),dial('range','Distance',1,6,3,' km')],
    ({angle,range},[a,b,c])=>{
      const dx=range*10*sin(angle*rad),dy=-range*10*cos(angle*rad),t=50/sqrt(2),win=angle===45&&range===5;
      const art=sky('#246367','#194048')+layer(c,path('M12 37Q58 4 98 53Q120 83 80 107Q27 136 12 111Q-3 81 12 37Z',ice,'#174674',2)+
        many(8,i=>pine(12+11*i,35+(i*5)%12,19+i%4*3))+flag(160+t,68-t,gold)+pin(160+t,68-t,gold))+
        layer(a,many(6,i=>ring(160,68,10+i*10,'#6fa6a1',.9))+
          line(160,8,160,128,mist,1,'2 4')+line(100,68,220,68,mist,1,'2 4'))+
        layer(b,ring(269,69,27,mist)+label(269,33,'N')+label(269,116,'S')+label(231,74,'W')+label(306,74,'E')+
          move(shape('M0 -24L7 0H-7Z',gold)+shape('M0 24L7 0H-7Z',white),269,69,angle))+
        line(160,68,160+dx,68+dy,white,2.5)+dot(160,68,4,ink)+pin(160+dx,68+dy,win?mint:ice);
      return {art,win,result:win?'Gate reached':`${fmt(hypot(dx-t,dy+t)/10,2)} km from gate`};
    });

  story('quanta','Reverse the message',
    ['Count detector clicks','Turn the analyzer','Flip the bit'],
    ['An aligned spin sends every count to A.','Turning the analyzer changes the odds.','A bit flip swaps A and B.'],
    'Send every result to A before the flip, then switch the flip on so all results reach B.',
    [dial('angle','Analyzer',0,180,90,'°',30),dial('flip','Bit flip',0,1,0,n=>n?'On':'Off')],
    ({angle,flip},[a,b,c])=>{
      const raw=100*cos(angle*rad/2)**2,p=flip?100-raw:raw,win=angle===0&&flip===1;
      const art=stars()+layer(a,halo(30,68,7,gold)+line(42,68,74,68,gold,2,'3 4'))+
        layer(b,dot(96,68,24,ink)+ring(96,68,24,ice,2)+
          move(line(0,16,0,-16,white,2)+shape('M0 -20L-5 -12H5Z',white),96,68,angle))+
        line(119,61,149,34,ice,1+4*raw/100)+line(119,75,149,102,lilac,1+4*(100-raw)/100)+
        layer(c,line(149,34,187,flip?102:34,ice,1+4*raw/100)+line(149,102,187,flip?34:102,lilac,1+4*(100-raw)/100))+
        [p,100-p].map((n,i)=>rect(197,23+i*68,106,22,ink,6)+rect(200,26+i*68,n,16,i?lilac:ice,4)+
          label(250,61+i*68,(i?'B ':'A ')+fmt(n)+'%',white,14)).join('');
      return {art,win,result:`A before ${fmt(raw)}% · B after ${fmt(100-p)}%`};
    });

  // Workshop and travel stories.
  story('pedals','Turn the light wheel',
    ['Set the cadence','Trace the gear train','Time the motor'],
    ['The pedals drive the first wheel.','Two meshes turn the output clockwise again.','The light wheel needs nine turns in six seconds.'],
    'Make the light wheel turn 9 times in 6 seconds. The pedals drive three equal gears in a row.',
    [dial('rpm','Cadence',30,120,60,' rpm',10),dial('time','Elapsed',0,60,25,n=>n/10+' s')],
    ({rpm,time},[a,b,c])=>{
      const turns=rpm*time/600,angle=turns*360,win=rpm===90;
      const art=sky('#112541','#27234b')+many(7,i=>line(15+46*i,105,36+46*i,131,'#352d5a',8))+
        layer(a,gear(40,67,16,angle,ice)+move(line(0,-35,0,35,white,3)+rect(-9,-37,18,5,white,2)+rect(-9,32,18,5,white,2),40,67,angle))+
        layer(b,gear(86.72,67,16,-angle+11.25,lilac)+gear(133.44,67,16,angle,gold)+
          move(line(0,0,0,-17,ink,3)+dot(0,-17,3,mint),133.44,67,angle))+
        layer(c,path('M162 61H191V28H299V91H191V74H162',mist,'none',2)+
          many(9,i=>halo(212+33*(i%3),42+18*floor(i/3),5.5,i<floor(turns)?gold:rail))+
          rect(195,101,100,25,ink,7)+label(245,118,fmt(turns,2)+' turns',gold,14));
      return {art,win,result:`${fmt(turns,2)} turns now · ${rpm/10} in 6 s`};
    },'time');

  story('crane','Lift the skywalk',
    ['Count the parts','Brace each span','Raise the piston'],
    ['There are nine rods.','Each extra triangle shares one edge.','The piston face measures 6 cm².'],
    'Use 9 rods for triangles that share edges. Lift them 6 cm with a 6 cm² piston. Each mL is 1 cm³.',
    [dial('units','Triangles',2,6,3),dial('volume','Liquid',0,72,12,' mL',6)],
    ({units,volume},[a,b,c])=>{
      const h=volume/6,y=96-h*5,rods=2*units+1,win=units===4&&h===6;
      const vertex=i=>[28+36*i,y-(i%2)*28];
      const art=sky('#17365e','#96587a')+many(11,i=>skyline(30*i,136,27,16+(13*i)%43,'#243453',false))+
        layer(a,line(8,66,310,66,mint,1.6,'4 5')+label(274,58,'6 cm',mint))+
        layer(c,rect(89,y,22,118-y,white,3)+rect(75,91,50,42,ink,6)+rect(81,127-h*2.5,38,3+h*2.5,ice,2)+rect(80,121-h*2.5,40,7,mist,1))+
        layer(b,many(units+1,i=>line(...vertex(i),...vertex(i+1),gold,4))+
          many(units,i=>line(...vertex(i),...vertex(i+2),gold,4))+
          many(units+2,i=>dot(...vertex(i),3.2,white)));
      return {art,win,result:`${rods} rods · Lift ${h} cm${win?' · Aligned':''}`};
    });

  story('daylight','Keep a night reserve',
    ['Read the sky wheel','Time the scans','Check the charge'],
    ['Each clear eighth earns 4 Wh.','One scan runs at 12 W for 5 min.','Save 8 Wh for the night.'],
    'Each clear eighth earns 4 Wh. Run as many 5 min scans at 12 W as possible, saving 8 Wh for night.',
    [dial('cloud','Cloudy',1,5,3,' of 8'),dial('scans','Scans',0,24,8)],
    ({cloud,scans},[a,b,c])=>{
      const source=4*(8-cloud),left=source-scans,win=left===8;
      const pt=i=>[66+49*cos(i*PI/4),68+49*sin(i*PI/4)];
      const art=sky('#1d365b','#141f3c')+
        layer(a,many(8,i=>path(`M66 68L${pt(i).join(' ')}A49 49 0 0 1 ${pt(i+1).join(' ')}Z`,ink,i<cloud?'#6f869f':gold,2))+
          dot(66,68,23,ink)+label(66,73,source+' Wh',white,13))+
        layer(b,line(114,68,165,68,mist,2,'2 4')+rect(154,19,21,12,lilac,3)+rect(132,24,68,47,'#385073',8)+
          dot(168,47,17,ink)+ring(168,47,14,mist,2)+dot(163,42,4,ice))+
        layer(c,rect(150,87,150,30,ink,6)+rect(298,94,7,16,mist,2)+
          many(14,i=>rect(154+10.2*i,91,8.5,22,'#374565',1)+rect(154+10.2*i,91,8.5*clamp((left-i*2)/2,0,1),22,i<4?gold:mint,1))+
          line(194,81,194,123,white,1.6)+label(257,71,'Reserve',gold,13));
      return {art,win,result:left<0?`Short by ${-left} Wh`:`${source} Wh earned · ${left} Wh left`};
    });

  story('marquee','Light the sign',
    ['Space the pixels','Aim the mirror','Mix the beams'],
    ['The target sits at the center pixel.','Rotate the mirror to steer the reflected beam.','The three channels must total 470 units.'],
    'Hit the center pixel and match the gold. The red, green and blue values together must total 470. Red is 255 and blue is 50.',
    [dial('angle','Mirror',4,16,6,'°'),dial('green','Green',65,245,125,'',10)],
    ({angle,green},[a,b,c])=>{
      const y=110-160*tan(2*angle*rad),goal=110-160*tan(20*rad);
      const hit=angle===10,win=hit&&green===165,beam=`rgb(255,${green},50)`;
      const art=stars()+layer(a,rect(230,goal-44,72,88,ink,8)+many(35,i=>rect(235+i%5*12.5,goal-39+floor(i/5)*11.5,10,9,hit?beam:'#374968',2)))+
        layer(c,rect(4,100,30,20,'#637b9d',4)+line(31,110,105,110,beam,3.3))+
        layer(b,line(105,110,265,y,beam,2.8)+move(rect(-26,0,52,6,mist,2)+line(-25,0,25,0,white,2),105,110,-angle)+
          ring(265,goal,9,white,2)+pin(265,y,win?mint:beam))+
        rect(15,15,43,26,'#ffa532',7)+rect(63,15,43,26,beam,7)+label(36,57,'Goal',white,13)+label(84,57,'Beam',white,13);
      return {art,win,result:`${hit?'On target':angle<10?'Aim higher':'Aim lower'} · ${green===165?'Color matched':305+green+' total'}`};
    });

  story('beacon','Catch the echo',
    ['Count the signal gaps','Listen for the echo','Compare with light'],
    ['Five marks span four equal gaps.','Sound travels 340 m each second here.','A light flash marks the start.'],
    'An echo returns from a cliff 1020 m away. Fit four equal time gaps to the round trip at 340 m/s.',
    [dial('gap','Each gap',5,25,10,n=>n/10+' s'),dial('clock','Clock',0,80,25,n=>n/10+' s')],
    ({gap,clock},[a,b,c])=>{
      const x=34+242*(1-abs(1-min(clock,60)/30)),win=gap===15;
      const art=sky('#123463','#a27085')+hills()+water(81)+
        shape('M276 88L268 31 282 8 320 1V90Z','#554766')+
        layer(c,rect(26,34,16,53,white,3)+rect(22,33,24,9,pink,2)+halo(34,29,6,gold))+
        layer(b,line(34,57,276,57,white,1.6,'3 4')+line(34,73,276,73,white,1.6,'3 4')+pin(x,clock<30?57:73,ice)+
          rect(111,15,90,24,ink,6)+label(156,32,'1020 m'))+
        layer(a,line(34,111,304,111,mist,1.2)+many(5,i=>dot(34+2.7*i*gap,111,4.1,ice))+
          line(196,91,196,129,gold,2)+pin(34+2.7*clock,111,mint)+label(25,130,'0 s',white,13));
      return {art,win,result:`${fmt(.4*gap)} s sampled · ${win?'Echo aligned':gap<15?'Too short':'Too long'}`};
    },'clock');

  story('excursion','Fill the last train',
    ['Count passengers','Link the stations','Budget the transfer'],
    ['29 riders arrive and seven get off.','Five links take three minutes each.','The whole trip must take 22 minutes.'],
    '29 riders arrive and 7 leave. Fill 40 seats. Allow the longest transfer that fits five 3 min rides into 22 min.',
    [dial('board','Boarding',10,24,12),dial('wait','Transfer',1,12,4,' min')],
    ({board,wait},[a,b,c])=>{
      const seats=22+board,time=15+wait,win=seats===40&&time===22;
      const art=sky('#151c39','#303157')+
        layer(b,line(30,93,30,26,ice,5)+line(30,26,108,26,ice,5)+line(108,26,108,100,gold,5)+
          [[30,93],[30,26],[69,26],[108,26],[108,63],[108,100]].map(([x,y])=>dot(x,y,5,ink)+ring(x,y,6,white,2)).join('')+
          ring(108,26,11,gold,2))+
        layer(a,rect(141,16,166,85,ink,10)+many(40,i=>rect(148+i%8*19,23+floor(i/8)*15,13,10,
          i>=seats?'#3f4f70':i<22?ice:gold,3)))+
        layer(c,rect(17,116,289,9,ink,3)+rect(17,116,time*10.7,9,time<=22?mint:pink,3)+line(252.4,108,252.4,130,white,2));
      return {art,win,result:`${seats} riders · ${time} min${win?' · Full and on time':seats>40?' · No seats':''}`};
    });

  story('marina','Fill the marina',
    ['Read the shore','Lift the boat','Measure the berths'],
    ['The lower channel is at 2 m.','The marina is at 8 m.','Neighbors need 2 m between boats.'],
    'Lift a boat from 2 m to the 8 m channel. Fit as many 8 m boats as possible on a 38 m dock with 2 m between neighbors.',
    [dial('lift','Lift',0,9,3,' m'),dial('boats','Boats',1,6,3)],
    ({lift,boats},[a,b,c])=>{
      const y=96-5*lift,length=8*boats+2*(boats-1),win=lift===6&&boats===4;
      const art=sky('#24427b','#f4b98d')+hills()+water(66)+
        layer(a,rect(0,66,103,30,'#335075')+rect(0,96,103,40,'#13587e')+
          rect(107,33,58,20,ink,6)+label(136,48,'8 m',white,13))+
        layer(b,rect(25,42,76,94,'#17344f')+rect(30,y,65,136-y,'#247e9f')+
          line(30,y,95,y,ice,2)+hull(62,y-1,gold)+line(96,66,127,66,mint,2,'4 3'))+
        layer(c,rect(112,84,125.4,9,'#ba845b',2)+many(boats,i=>move(group(hull(0,0,i%2?ice:white),'transform="scale(.733)"'),125.2+i*33,80))+
          line(112,108,237.4,108,gold,1.6)+line(112,102,112,114,gold,2)+line(237.4,102,237.4,114,gold,2)+
          label(174.7,126,'38 m',white));
      return {art,win,result:`Level ${2+lift} m · ${length} m used${length>38?' · Too long':win?' · Full':''}`};
    });

  story('flyway','Land on the wet day',
    ['Find the wet spell','Count the rest days','Check the sun patch'],
    ['The wet spell begins on day 12.','The flock spends five days in flight.','The morning clearing is bright at 6 am.'],
    'Leave at 6 am on day 4 and fly for five full days. Add rest days to arrive at 6 am on day 12.',
    [dial('rest','Rest days',0,6,1),dial('day','Day',4,16,8)],
    ({rest,day},[a,b,c])=>{
      const arrival=9+rest,moveDay=day>6?max(2,day-4-rest):day-4;
      const x=32+50*min(5,moveDay),y=46-18*sin(min(5,moveDay)*PI/5);
      const art=sky('#3b6299','#fcaf7f')+layer(c,halo(274,18,10,gold))+hills()+water(67)+
        shape('M0 71L0 50 28 47 55 67 96 77 146 65 178 77 226 82 271 63 320 56V91H0Z','#215b56')+
        layer(b,many(3,i=>move(path('M-8 -4Q-3 -5 0 1Q3 -5 8 -4',white,'none',2.5),x-(i?12:0),y+(i-1)*9)))+
        rect(0,89,320,47,ink)+layer(a,many(13,i=>rect(9+i*23.5,101,20,24,i>=8?'#27766c':i>=2&&i<2+rest?'#94613f':'#334b71',4)+
          label(19+i*23.5,118,i+4,white,12)))+
        line(19+23.5*(day-4),93,19+23.5*(day-4),99,ice,4)+
        move(shape('M0 0L-6 7H6Z',gold),19+23.5*(arrival-4),126);
      return {art,win:arrival===12,result:`Arrival day ${arrival} · ${arrival===12?'First wet morning':arrival<12?'Too early':'Too late'}`};
    },'day');

  story('coral','Check the reef scanner',
    ['Read the photo grid','Spot-check the labels','Choose the right total'],
    ['The frame is 60 cm square.','Each cell is 10 cm square.','27 cells were labeled correctly.'],
    'Divide each 60 cm edge into 10 cm cells. If 27 cells are correctly labeled, what percent of all cells is right?',
    [dial('side','Per edge',4,9,5),dial('accuracy','Accuracy',40,100,60,'%',5)],
    ({side,accuracy},[a,b,c])=>{
      const n=side**2,d=104/side,win=side===6&&accuracy===75;
      const art=sky('#13647a','#092745')+many(15,i=>oval((i*59)%318,(i*17)%137,9+i%10,4+i%5,i%2?'#275267':'#296c75'))+
        layer(a,rect(23,11,114,114,ink,7)+many(n,i=>{
          const x=28+i%side*d,y=16+floor(i/side)*d;
          return rect(x+1,y+1,d-2,d-2,i<27?'#4c9e8d':'#83475e',1)+
            (i<27?dot(x+d/2,y+d/2,d*.18,mint):line(x+.32*d,y+.32*d,x+.68*d,y+.68*d,pink,1.8));
        }))+
        layer(b,rect(152,22,150,34,ink,8)+label(227,44,n+' cells',white,15))+
        layer(c,rect(152,73,150,18,ink,6)+rect(155,76,144*accuracy/100,12,gold,4)+
          line(155+144*min(1,27/n),68,155+144*min(1,27/n),96,mint,2.6)+label(227,117,'27 correct',mint,14));
      return {art,win,result:n<27?`${n} cells · Need at least 27`:`${n} cells · ${fmt(n*accuracy/100,2)} at ${accuracy}%`};
    });

  story('icefield','Align the maps',
    ['Read the contours','Follow the crest','Track the ice front'],
    ['Both maps share a distance scale.','The crest moves 6 m east per year.','The ice front retreats 4 m west per year.'],
    'Compare two maps. A dune at 20 m moves east 6 m per year. An ice front at 140 m retreats west 4 m per year. Align the marks.',
    [dial('year','Year',0,18,4)],
    ({year},[a,b,c])=>{
      const d=20+year*6,i=140-year*4,x=16+2*d,y=16+2*i,win=d===i;
      const art=sky('#1c305e','#e09673')+rect(0,60,320,76,'#224968')+
        layer(b,shape(`M0 60Q${max(0,x-58)} 58 ${x} 20L${x+30} 51 320 59V65H0Z`,'#e4a257')+
          line(x,20,x,57,gold,2)+pin(x,20,gold))+
        layer(c,shape(`M0 79L${y} 95V123H0Z`,'#69b9e0')+shape(`M0 71L${y} 89V100L0 81Z`,'#bcf1ff')+
          line(y,89,y,123,white,2)+pin(y,89,white))+
        layer(a,many(8,j=>line(16+40*j,46,16+40*j,130,'#c8e7fc',.9,'2 5')))+
        line(x,26,x,67,white,1.6)+line(y,67,y,82,white,1.6)+line(x,67,y,67,win?mint:pink,3.5);
      return {art,win,result:`Dune ${d} m · Ice ${i} m${win?' · Aligned':''}`};
    },'year');

  story('station','Correct the archive',
    ['Check the sensors','Compare with the mean','Count warm years'],
    ['Both meters sat in the same room.','The annual baseline is 14°C.','Years exactly at the baseline stay out.'],
    'A meter reads 12°C beside a 10°C reference. Subtract the bias from all eight readings. Count years strictly above 14°C.',
    [dial('bias','Subtract',0,5,1,'°C'),dial('count','Warm years',0,8,5)],
    ({bias,count},[a,b,c])=>{
      const data=[13,17,16,20,14,15,19,21].map(n=>n-bias);
      const above=data.filter(n=>n>14).length,win=bias===2&&count===above;
      const art=sky('#15243d','#233451')+
        layer(a,data.map((n,i)=>rect(16+i*36,111-4.5*n,26,4.5*n,n>14?'#c97453':'#326c9a',4)+
          label(29+i*36,101,n,white,14)).join(''))+
        layer(b,line(10,48,307,48,white,1.6,'5 3')+label(158,128,'14°C baseline',mist,13))+
        layer(c,many(count,i=>dot(29+i*36,10,3.4,gold)));
      return {art,win,result:`Corrected °C · ${data.join(' ')}`};
    });

  story('harvest','Pack the hampers',
    ['Plan the rows','Match the baskets','Serve the crew'],
    ['The stall holds 24 pears.','The pantry holds 40 plums.','One basket needs three pears and four plums.'],
    'Pack the most equal baskets from 24 pears and 40 plums. Each needs 3 pears and 4 plums. How many plums stay behind?',
    [dial('baskets','Baskets',1,10,5),dial('left','Plums left',0,36,12,'',2)],
    ({baskets,left},[a,b,c])=>{
      const pears=24-3*baskets,plums=40-4*baskets,win=baskets===8&&left===plums;
      const art=sky('#17294a','#483455')+
        layer(a,rect(10,9,190,52,ink,9)+many(24,i=>{
          const x=24+i%12*14.5,y=23+24*floor(i/12);
          return fade(oval(x,y+2,5,6,gold)+dot(x,y-3,3.3,gold)+line(x,y-5,x+3,y-8,mint,1.7),i<3*baskets?.32:1);
        }))+
        layer(b,rect(10,66,190,61,ink,9)+many(40,i=>{
          const x=26+i%10*17.4,y=75+14*floor(i/10);
          return fade(dot(x,y,5.5,lilac)+dot(x-2,y-2,1.7,white),i<4*baskets?.32:1);
        }))+
        layer(c,many(baskets,i=>move(path('M-18 -5Q0 -19 18 -5',gold,'none',1.4)+shape('M-19 -6H19L14 6H-14Z','#cd865b')+
          line(-14,-1,14,-1,gold,1.8),231+47*(i%2),23+23*floor(i/2))));
      return {art,win,result:pears<0?`Need ${-pears} more pears`:`${pears} pears left · ${left===plums?'Plums match':left>plums?'Guess lower':'Guess higher'}`};
    });

  story('quilt','Stitch the border',
    ['Allow for seams','Place the stencil','Pair the triangles'],
    ['Two triangles make one square.','Each cut square is 10 cm wide.','Seams take the same width from opposite edges.'],
    'Use 32 triangles to make a square quilt 32 cm wide. Each pair makes a 10 cm tile before equal seams on all four sides.',
    [dial('across','Per side',2,6,3),dial('seam','Each seam',0,3,2,' cm')],
    ({across,seam},[a,b,c])=>{
      const n=across**2,width=(10-2*seam)*across,d=108/across,win=n===16&&width===32;
      const art=sky('#121f3d','#37285c')+
        layer(a,rect(12,12,112,112,ink,6)+rect(18,18,100,100,lilac,3)+rect(18+10*seam,18+10*seam,100-20*seam,100-20*seam,'#205567',3)+
          line(68,19,68,117,white,1.3,'3 4')+rect(35,57,66,23,ink,6)+label(68,73,10-2*seam+' cm',white))+
        layer(b,line(137,68,170,68,mist,2)+shape('M162 62L172 68 162 74Z',mist))+
        layer(c,many(n,i=>{
          const row=floor(i/across),col=i%across;
          return move(rect(0,0,d,d,(col+row)%2?'#47659f':'#574075')+
            move(shape(`M0 0L${d/2} ${d/2}H${-d/2}L${-d/2} ${-d/2}Z`,(row+col)%2?gold:mint),d/2,d/2,
              (col%2-row%2)*90),190+col*d,14+row*d);
        }))+
        path('M188 12H300V124H188Z',white,'none',1.5,'stroke-dasharray="3 4"');
      return {art,win,result:`${2*n} triangles · ${width} cm wide${win?' · Fits':''}`};
    });

  function block(x,y,c){
    return move(path('M-16 0L0 7V22L-16 15Z',ink,c,1.2)+path('M0 7L16 0V15L0 22Z',ink,'#4877a5',1.2)+
      path('M-16 0L0 -7 16 0 0 7Z',ink,white,1.2),x,y);
  }
  story('gallery','Center the sculpture',
    ['Center the rug','Count the cubes','Convert to liters'],
    ['The gallery spans 14 m.','Four equal stacks stand on an 8 m rug.','A cube 10 cm on each side holds one liter.'],
    'Center an 8 m rug in a 14 m room. Build a 20 L sculpture on it using four equal stacks of cubes with 10 cm sides.',
    [dial('margin','Left gap',0,6,1,' m'),dial('height','Stack',1,6,3,n=>n+(n===1?' cube':' cubes'))],
    ({margin,height},[a,b,c])=>{
      const x=20+margin*20,win=margin===3&&height===5;
      const art=sky('#132844','#51354a')+
        layer(a,rect(18,93,284,35,ink,6)+rect(x,96,160,28,'#a24a53',4)+
          line(x+5,118,x+155,118,gold,2,'4 3'))+
        layer(b,many(4,i=>many(height,k=>block(x+26+36*i,91-k*15,i%2?lilac:ice))))+
        layer(c,line(160,7,160,126,mint,1.5,'4 4'));
      return {art,win,result:`Gaps ${margin} m and ${6-margin} m · ${4*height} L`};
    });

  function pup(x,y){
    return move(oval(0,11,15,11,'#c2845d')+rect(-8,4,16,6,ice,3)+dot(0,6,3,gold)+
      dot(0,-6,13,'#ebac77')+oval(-12,-7,5,9,'#8a5145')+oval(12,-7,5,9,'#8a5145')+
      dot(-5,-8,2,ink)+dot(5,-8,2,ink)+oval(0,-2,7,5,white)+oval(0,-4,3,2,ink),x,y);
  }
  story('puppy','Follow the paw prints',
    ['Find the missing tag','Back out of the maze','Follow the last steps'],
    ['The tags run from one to six.','The pup doubled back four steps.','The final trail adds five steps toward the gate.'],
    'Tags 1, 2, 3, 5 and 6 are home. Pick the missing tag and find the pup’s position after 7 steps forward, 4 back and 5 forward.',
    [dial('tag','Tag',1,6,2),dial('steps','Position',0,10,5)],
    ({tag,steps},[a,b,c])=>{
      const win=tag===4&&steps===8;
      const art=sky('#223e5e','#254c4e')+
        layer(a,many(6,i=>move(rect(-14,-11,28,22,i===3?ink:'#8e604a',6)+label(0,5,i===3?'?':i+1,gold,14),32+i*37,20)))+
        layer(b,path('M21 45H217V60H105V75H245',gold,'none',2.2)+shape('M240 70L249 75 240 80Z',gold)+
          line(21,45,21,101,mist,1.5,'3 4')+line(245,75,245,101,mist,1.5,'3 4'))+
        layer(c,line(21,102,301,102,mist,2)+many(11,i=>dot(21+i*28,102,3.1,white)+label(21+i*28,124,i,mist,12)))+
        pin(21+28*steps,102,win?mint:ice)+pup(278,34)+rect(256,57,46,21,ink,5)+label(279,72,'#'+tag,ice);
      return {art,win,result:`Tag ${tag===4?'found':'still missing'} · ${steps===8?'Pup reached':steps<8?'Keep going':'Back up'}`};
    });

  story('neon','Wake the neon dial',
    ['Move the token','Toggle each lamp','Trace the dial'],
    ['Start at zero with every lamp off.','Landing on a lamp flips its state.','Each jump goes three marks clockwise.'],
    'Start at 0. Jump 3 marks clockwise each time. Landing toggles a lamp. Stop on 4 with four lamps lit, using the fewest jumps.',
    [dial('moves','Jumps',0,16,2)],
    ({moves},[a,b,c])=>{
      const lamps=Array(8).fill(false),pos=moves*3%8;
      for(let i=1;i<=moves;i++)lamps[i*3%8]=!lamps[i*3%8];
      const on=lamps.filter(Boolean).length,win=moves===4;
      const at=(i,r)=>[93+r*sin(i*PI/4),68-r*cos(i*PI/4)];
      const art=sky('#121d39','#372253')+
        layer(a,ring(93,68,46,rail,5)+line(93,68,...at(pos,38),gold,3)+pin(93,68,gold))+
        layer(b,many(8,i=>{
          const [x,y]=at(i,48);
          return dot(x,y,14,lamps[i]?mint:ink)+label(x,y+5,i,lamps[i]?ink:mist,14)+(i===pos?ring(x,y,16,gold,2.5):'');
        }))+
        layer(c,rect(177,20,126,96,ink,10)+line(202,47,277,47,rail,2)+
          many(4,i=>dot(202+i*25,47,5,i===3?gold:mist))+
          many(8,i=>rect(190+13*i,73,9,18,i<on?mint:rail,2)));
      return {art,win,result:`Mark ${pos} · ${on} lit${moves===12?' · Use fewer jumps':win?' · Shortest route':''}`};
    },'moves');

  function branch(x,y,h,n,angle=0){
    const u=x+h*sin(angle),v=y-h*cos(angle);
    return line(x,y,u,v,n?mist:mint,1+.42*n)+(n?
      branch(u,v,h*.74,n-1,angle-.58)+branch(u,v,h*.74,n-1,angle+.58):dot(u,v,2.4,gold));
  }
  story('pattern','Grow the opening shot',
    ['Build a number pyramid','Double the tips','Set the frame rate'],
    ['The first stem has one tip.','Each round splits every tip in two.','The film uses one frame per final tip.'],
    'Double a single tip each round until there are 16. Set one frame per tip and make the movie last 2 seconds.',
    [dial('rounds','Rounds',1,5,3),dial('rate','Frames',4,16,6,'/s')],
    ({rounds,rate},[a,b,c])=>{
      const tips=2**rounds,win=tips===16&&rate===8;
      const art=stars()+layer(a,oval(85,119,45,6,'#294565')+dot(85,117,5,mint))+
        layer(b,branch(85,117,32,rounds))+
        layer(c,rect(164,19,147,98,ink,8)+
          many(tips,i=>rect(171+i%8*17,29+floor(i/8)*20,13,16,i<2*rate?lilac:gold,2))+
          many(13,i=>rect(171+10.5*i,22,6,3,mist,.8)+rect(171+10.5*i,110,6,3,mist,.8)));
      return {art,win,result:`${tips} tips · ${fmt(tips/rate,2)} seconds at ${rate} fps`};
    });

  story('freight','Balance the cargo',
    ['Sort the tags','Unload from the top','Fit the cargo bay'],
    ['The top crate comes off first.','A crate underneath stays put until exposed.','The bay accepts at most 42 kg.'],
    'Crates weigh 15, 8, 9, 20 and 25 kg from bottom to top. Remove as few as possible for a 42 kg limit. Pick the new top weight.',
    [dial('removed','Unloaded',0,4,1),dial('top','Top crate',0,4,2,n=>[8,9,15,20,25][n]+' kg')],
    ({removed,top},[a,b,c])=>{
      const stack=[15,8,9,20,25],retained=stack.slice(0,5-removed);
      const kg=retained.reduce((x,y)=>x+y,0),guess=[8,9,15,20,25][top],right=guess===retained[retained.length-1];
      const win=removed===2&&right;
      const art=sky('#132340','#29495e')+layer(a,line(13,119,155,119,ice,4)+line(171,119,306,119,mist,4))+
        layer(b,stack.map((v,i)=>{
          const out=i>=5-removed,x=out?189:34,y=96-(out?4-i:i)*22;
          return rect(x,y,99,20,out?'#675272':'#995942',3)+line(x+7,y+4,x+17,y+16,mist,2)+
            line(x+82,y+16,x+92,y+4,mist,2)+label(x+49,y+15,v+' kg',white,13);
        }).join(''))+layer(c,rect(175,7,126,22,ink,6)+label(238,23,'Unloaded',mist,13));
      return {art,win,result:`${kg} kg left · ${kg>42?'Over limit':removed>2?'Keep more':right?'Top matched':'Check top crate'}`};
    });
  w.MCTrailScenes={create,lead};
})(window);
