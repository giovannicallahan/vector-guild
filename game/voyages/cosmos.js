/* Deep space and quantum missions. Each instrument has three tasks using
   different givens. Short decimals are exact on a phone's number pad. */
(function(w){
  'use strict';
  const routes=w.MCVoyages ||= {};
  const tau=2*Math.PI, {sin,cos}=Math;
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  function task(prompt,label,answer,work,visual){
    const q={prompt,label,answer,solution:work+' = '+answer+'.'};
    if(visual.build)q.model=visual;else q.pic=visual;
    return q;
  }
  // Run a worked flight with independent, small numbers. Showing a partner
  // example with the same final answer would give away the challenge.
  function lesson(title,tip,run,givens=''){
    function draw(int,stage){
      const result=run(int(3,12),int(2,8),int(2,5),int(1,4))[stage];
      result.stage=stage;
      return result;
    }
    const practice=[run(2,3,2,1),run(7,5,4,3),run(5,6,3,2),run(9,7,5,4)];
    function exampleFor(q){
      const ex=practice.map(p=>p[q.stage]).find(x=>x.prompt!==q.prompt&&x.answer!==q.answer);
      if(!ex)return tip;
      return ex.prompt+' '+ex.solution;
    }
    return {title,tip,draw,givens,exampleFor,example:exampleFor({stage:0})};
  }
  function route(id,name,brief,goal,lessons){routes[id]={name,brief,goal,lessons}}
  const table=(say,cols,...rows)=>({type:'table',say,head:cols.split('|'),
    rows:rows.map(row=>row.map(s=>s==='?'?{s,color:'lime',fill:'lime'}:String(s)))});
  const art=(say,...items)=>({type:'draw',x:[0,20],y:[0,8],say,items:items.flat(Infinity)});
  const line=(x,y,x2,y2,color='muted',width=2,more={})=>({seg:[x,y,x2,y2],color,width,...more});
  const txt=(x,y,t,color='ink')=>({text:[x,y],label:String(t),color});
  const dot=(x,y,color='amber',r=4)=>({pt:[x,y],color,r});
  function timeline(left,right,caption){
    return art(caption,line(3,4,17,4,'cyan',2,{arrow:true}),
      dot(3,4),dot(17,4),txt(3,2.3,left),txt(17,2.3,right),txt(10,5.4,'?','lime'));
  }
  const columns=(say,title,a,b,unit)=>({type:'cols',h:132,say,
    rows:[[title[0],a,'cyan',a+unit],[title[1],b,'amber',b+unit]]});
  function dip(before,during){
    return art('The dip marks missing light. Its depth is exaggerated.',
      line(1,5,5,5,'amber'),line(5,5,6.6,2,'amber'),line(6.6,2,13.4,2,'amber'),
      line(13.4,2,15,5,'amber'),line(15,5,19,5,'amber'),txt(3,6.4,before),
      txt(10,1,during,'cyan'),line(10,5,10,2,'lime',1.5,{arrow:'both'}),txt(11,3.5,'?','lime'));
  }
  const model=(title,say,build,radius=3.3,pitch=.42)=>({
    title,say,view:{yaw:.57,pitch,center:[0,0,0],radius},build
  });
  function ball(s,x,y,z,r,color,alpha=1){
    s.surface((u,v)=>[x+r*sin(v)*cos(u),y+r*sin(v)*sin(u),z+r*cos(v)],
      {u:[0,tau],v:[0,Math.PI],nu:16,nv:11,color,alpha,strokeAlpha:0});
  }
  const ring=(s,r,h,color,tilt=0)=>many(48,i=>{
    const point=t=>[r*cos(t),r*sin(t)*cos(tilt),h+r*sin(t)*sin(tilt)];
    s.line(point(i*tau/48),point((i+1)*tau/48),{color,width:1.6,segments:1});
  });
  function mirrors(scale){
    return model('Mirror pair','Collecting area grows in two directions.',s=>{
      for(const k of [-1,1]){
        const r=k===1?1.46:1.46/scale, x=k===1?.96:-1.51;
        s.surface((u,t)=>[x+r*t*cos(u),r*t*sin(u),.3*t*t-.24],
          {color:k===1?'cyan':'amber',u:[0,tau],nu:30,nv:6,strokeAlpha:.15});
        s.line([x-r,0,.1],[x+r,0,.1],{color:'ivory',width:2.5});
        for(const i of [-.69,0,.69]){
          s.arrow([x+i*r,0,1.52],[x+i*r,0,.3*i*i-.22],{color:'amber',head:6,width:1.4});
        }
      }
    },3,.82);
  }
  function scope(focus){
    return model('Reflecting telescope','The primary mirror brings parallel light together.',s=>{
      const x=1.94,f=focus?2.65:2.12;
      s.surface((u,v)=>[x-v*v/(4*f),v*cos(u),v*sin(u)],{u:[0,tau],v:[0,1.31],nu:28,nv:6,color:'cyan'});
      for(const a of [-1,1])for(const b of [-.42,.42]){
        const edge=[x-(1+b*b)/(4*f),b,a];
        s.line([-2.4,b,a],edge,{color:'amber'}).line(edge,[x-f,0,0],{color:'lime'});
      }
      s.point([x-f,0,0],{color:'ivory',size:4.5});
    },2.95);
  }
  function orbit(count,tilt=0){
    return model('Orbital track','Markers show equal steps on a circular path.',s=>{
      ball(s,0,0,0,.85,'blue');ring(s,2.25,0,'cyan',tilt);
      for(let i=0;i<count;i++){
        const a=tau*i/count;
        s.point([2.25*cos(a),2.25*sin(a)*cos(tilt),2.25*sin(a)*sin(tilt)],{size:4,color:i?'amber':'lime'});
      }
    },2.85,.68);
  }
  function starPair(k,color='amber'){
    return model('A pair of stars','Compare radii along the line joining the centers.',s=>{
      ball(s,-1.45,0,0,1.42/k,'ivory');ball(s,.9,0,0,1.42,color);
      s.line([-1.45,0,0],[.9,0,0],{dash:[3,3],color:'muted'});
    },2.81);
  }
  function sensor(count){
    return model('Imaging station','The solar wings feed the central instrument.',s=>{
      s.box([-.52,-.45,-.55],[.52,.45,.55],{color:'amber'});
      s.line([-2.65,0,0],[2.65,0,0],{color:'ivory',width:3});
      for(const side of [-1,1])for(let i=0;i<count;i++)
        s.box([side*(.62+2*i/count),-.68,-.04],[side*(.62+2*(i+.92)/count),.68,.04],{color:'blue',stroke:'cyan'});
      s.surface((u,v)=>[v*cos(u),v*sin(u),.66+.48*v*v],{u:[0,tau],v:[0,.6],nu:22,nv:4,color:'ivory'});
    },3.1,.68);
  }
  function skyField(n){
    return model('Deep field','Several stars can share the same line of sight.',s=>{
      for(let i=0;i<n;i++){
        const x=2.05*sin(2.4*i), y=1.52*cos(2.76*i), z=1.21*sin(.8*i);
        s.point([x,y,z],{color:['cyan','amber','ivory'][i%3],size:2.5+(i%5)*.6});
      }
      s.box([-2.4,-1.8,-1.45],[2.4,1.8,1.45],{color:'blue',alpha:.06,stroke:'cyan'});
    },3.7);
  }
  function craft(k){
    return model('Survey vehicle','The plume points opposite the push on the craft.',s=>{
      s.surface((u,v)=>[v,cos(u)*.48,sin(u)*.48],{u:[0,tau],v:[-1,1],nu:22,nv:5,color:'ivory'});
      s.surface((u,v)=>[1+v*.79,(1-v)*cos(u)*.48,(1-v)*sin(u)*.48],{u:[0,tau],nu:22,nv:6,color:'cyan'});
      s.surface((u,v)=>[-1-v*.36,cos(u)*(.18+.18*v),sin(u)*(.18+.18*v)],{u:[0,tau],nu:22,nv:3,color:'slate'});
      s.surface((u,v)=>[-1.36-v*(.61+.071*k),cos(u)*.26*(1-v),sin(u)*.26*(1-v)],
        {u:[0,tau],nu:16,nv:5,color:'amber',alpha:.85});
      s.arrow([-.28,0,1],[1.79,0,1],{color:'lime'});
    },3.05);
  }
  function pulse(n){
    return art('One peak marks each flash in the sample.',
      line(.7,1.4,19.3,1.4,'muted'),many(n,i=>{
        const x=1+18*(i+.5)/n;
        return [line(x-.42,1.4,x,6.4,'cyan'),line(x,6.4,x+.42,1.4,'cyan')];
      }));
  }
  function energy(n){
    return model('Energy ladder','The glowing arrow spans an energy gap.',s=>{
      for(let i=0;i<n;i++){
        const z=3*i/(n-1)-1.5;
        s.polygon([[-1.6,-1,z],[1.6,-1,z],[1.6,1,z],[-1.6,1,z]],{color:'blue',alpha:.26,stroke:'cyan'});
      }
      s.arrow([0,-1.2,-1.48],[0,-1.2,1.5],{color:'amber'});
    },2.9,.24);
  }
  function galaxy(n){
    return model('Spiral arms','The flat arms wrap around a bright core.',s=>{
      ball(s,0,0,0,.42,'amber');
      for(let i=0;i<n;i++)for(let j=0;j<36;j++){
        const t=tau*i/n+4.8*Math.log(1+j/23),d=.48+.053*j;
        s.point([d*cos(t),d*sin(t),.12*sin(11*j)],{size:2.5-j/27,color:j<12?'ivory':'cyan'});
      }
    },3,.77);
  }
  function cone(k){
    return model('Pulsar beams','Rotating beams can sweep across our line of sight.',s=>{
      const a=.31+k*.064;
      ball(s,0,0,0,.62,'blue');
      s.line([0,0,-2],[0,0,2],{color:'muted',dash:[4,4]});
      for(const sign of [-1,1])s.surface((u,v)=>{
        const x=v*.23*cos(u);
        return [x*cos(a)+v*sin(a),v*.23*sin(u),sign*(v*cos(a)-x*sin(a))].map((z,i)=>i===0?z*sign:z)
      },{u:[0,tau],v:[.57,2.52],nu:18,nv:4,color:'cyan',alpha:.31});
    },3);
  }
  function spectrum(a,b){
    return art('Compare the two line positions. Spacing is schematic.',
      txt(2,6,'Lab'),txt(2,2,'Sky'),line(4,5.4,14,5.4),line(4,1.4,14,1.4),
      [0,1].map(i=>[6,8.5,11].map((x,k)=>line(x+i*1.24,4.4-4*i,x+i*1.24,6.4-4*i,['violet','cyan','amber'][k],3))),
      txt(17,5.4,a),txt(17,1.4,b,'cyan'));
  }
  function pair(n,opposite=false){
    return model('Paired measurements','Read each linked pair in the same basis.',s=>{
      for(let i=0;i<n;i++){
        const h=2.8*i/(n-1)-1.4,d=i%2?-.5:.5;
        s.line([-1.1,h,0],[1.1,h,0],{color:'muted',dash:[3,3]});
        for(const k of [-1,1]){
          const z=k===1&&opposite?-d:d;
          s.arrow([1.16*k,h,-z],[1.16*k,h,z],{color:z>0?'amber':'cyan',head:6});
        }
      }
    },2.8,.64);
  }
  function barrier(k){
    return model('Barrier','The incoming wave fades inside the barrier.',s=>{
      const width=.3+.13*k;
      s.box([-.45,-.86,-1],[width-.45,.86,1],{color:'amber',alpha:.22,stroke:'amber'});
      const point=x=>[x,0,.56*sin(10*(x+.45)+1.57)*Math.exp(-2.3*Math.min(width,Math.max(0,x+.45)))];
      for(let i=-48;i<48;i++)s.line(point(i/20),point((i+1)/20),{color:'cyan',width:2,segments:1});
    },2.85,.32);
  }

  const Q=task,L=lesson,T=table;
  route('telescopes','Telescopes','Night falls on the ridge. Tune the mirrors and bring a faint star into focus.',
    'Match an instrument to a target, then budget an observing run.',[
    L('Open the mirror dome','Light collection follows mirror area. Divide the diameters and square that ratio. Ignore obstructions and losses.',
      (a,b,c,d)=>[
        Q(`Our ${a*10*c} cm mirror replaces one ${a*10} cm across. How many times as much light can it collect?`,'Light factor',c*c,
          `(${a*10*c} ÷ ${a*10}) × (${a*10*c} ÷ ${a*10})`,mirrors(c)),
        Q(`The reference mirror is ${a} cm across. We want ${b*b} times as much light. What diameter do we need?`,'Diameter (cm)',a*b,
          `√${b*b} × ${a}`,T('Take the square root to get the width factor.','Mirror|Width|Light',['Old',a+' cm','1×'],['New','?',b*b+'×'])),
        Q(`A ${a} cm mirror counts ${b} photons per second. How many in ${d+2} seconds with a ${a*c} cm mirror under the same sky?`,'Photons',b*c*c*(d+2),
          `${b} × (${a*c} ÷ ${a})² × ${d+2}`,mirrors(c))
      ]),
    L('Swap an eyepiece','Divide the focal length of the main mirror by the focal length of the eyepiece. Use the same units for both.',
      (a,b,c,d)=>[
        Q(`The main focal length is ${a*b*10} mm. The eyepiece is ${b} mm. What is the magnification factor?`,'Magnification',a*10,
          `${a*b*10} ÷ ${b}`,scope(true)),
        Q(`We want ${b*10} times magnification on a scope with a focal length of ${b*10*a} mm. What eyepiece length in mm works?`,'Eyepiece (mm)',a,
          `${b*10*a} ÷ ${b*10}`,scope(false)),
        Q(`A telescope has a focal length of ${a*b*c*10} mm. We swap from a ${b*c} mm eyepiece to a ${b} mm one. How much does the magnification factor increase?`,'Increase',10*a*(c-1),
          `${a*b*c*10} ÷ ${b} − ${a*b*c*10} ÷ ${b*c}`,T('The telescope stays put. Only the eyepiece changes.','Lens|Length',['Old',b*c+' mm'],['New',b+' mm']))
      ]),
    L('Frame the nebula','For this estimate, true field in degrees equals apparent field divided by magnification. A wider true field fits more sky.',
      (a,b,c,d)=>[
        Q(`A ${a*b}° eyepiece gives ${a}× magnification. Estimate the true field in degrees.`,'Field (°)',b,
          `${a*b} ÷ ${a}`,T('The apparent view is magnified.','Apparent|Power|Sky',[a*b+'°',a+'×','?'])),
        Q(`The true field is ${c}° and the apparent field is ${a*c}°. Estimate the magnification.`,'Magnification',a,
          `${a*c} ÷ ${c}`,T('Compare the view through the lens with the actual sky.','Sky|Apparent|Power',[c+'°',a*c+'°','?'])),
        Q(`The eyepiece shows ${a*(b+d)}° at ${a}×. A nebula is ${b}° across. How many degrees of spare width remain in total?`,'Spare width (°)',d,
          `${a*(b+d)} ÷ ${a} − ${b}`,T('Take the nebula width from the true field.','Apparent|Power|Nebula',[a*(b+d)+'°',a+'×',b+'°']))
      ]),
    L('Calibrate a camera','The image scale tells you the angle in each pixel. Multiply pixel count by scale to recover angular size.',
      (a,b,c,d)=>[
        Q(`A star pair is ${a} pixels apart. Each pixel spans ${b} arcseconds. What is their angular separation?`,'Arcseconds',a*b,
          `${a} × ${b}`,T('Neighboring detector pixels cover equal angles.','Pixels|Each|Angle',[a,b+'″','?'])),
        Q(`A crater spans ${a*b} arcseconds on ${b} pixels. What angle does one pixel cover?`,'Arcseconds per pixel',a,
          `${a*b} ÷ ${b}`,T('Calibrate against a known angular size.','Span|Pixels|Each',[a*b+'″',b,'?'])),
        Q(`A ring stretches from column ${a} to column ${a+3*b}, measured center to center. At ${c} arcseconds per pixel, what is its angular width?`,'Arcseconds',3*b*c,
          `(${a+3*b} − ${a}) × ${c}`,timeline('col '+a,'col '+(a+3*b),'Count the gaps between pixel centers.'))
      ]),
    L('Remove the sky glow','The detector catches both starlight and background light. Measure a blank patch of equal area and subtract its count.',
      (a,b,c,d)=>[
        Q(`The star patch records ${a*10+b} counts. An equal blank patch records ${b}. How many counts came from the star?`,'Net counts',a*10,
          `${a*10+b} − ${b}`,columns('The blank field estimates sky glow.',['Target','Sky'],a*10+b,b,'')),
        Q(`A star contributes ${a*b} counts above a sky level of ${a} counts. What total does the sensor see?`,'Total counts',a*b+a,
          `${a*b} + ${a}`,T('Both sources reach the sensor.','Star|Sky|Total',[a*b,a,'?'])),
        Q(`A patch of ${b} pixels records ${a*10+b*c} counts. The background adds ${c} per pixel. What is the corrected total?`,'Net counts',a*10,
          `${a*10+b*c} − ${b} × ${c}`,T('First estimate the background in the whole patch.','Pixels|Sky each|Total',[b,c,a*10+b*c]))
      ]),
    L('Stack the exposures','With independent noise and equal exposures, the signal-to-noise ratio improves by the square root of the number of frames.',
      (a,b,c,d)=>[
        Q(`We combine ${a*a} frames. By what factor does the signal-to-noise ratio improve?`,'Factor',a,`√${a*a}`,skyField(a*a)),
        Q(`How many identical exposures with independent noise give a factor of ${b} improvement?`,'Exposures',b*b,`${b}²`,
          T('Square the target improvement.','Gain|Frames',[b+'×','?'])),
        Q(`We need ${c} times the signal-to-noise ratio of one ${a} second frame. How long must the shutter be open in total?`,'Seconds',c*c*a,
          `${c}² × ${a}`,T('Each frame needs a full exposure.','Gain|Per frame|Time',[c+'×',a+' s','?']))
      ])
  ]);

  route('exoplanets','Exoplanets','A distant sun keeps blinking. Is a planet crossing its face? Turn the light curve into a prediction.',
    'Find the depth, rhythm and reliability of a transit signal.',[
    L('Catch a dip','Compare the lost light with the light before transit. Divide the drop by the starting brightness and multiply by one hundred.',
      (a,b,c,d)=>[
        Q(`Brightness falls from 100% to ${100-a}%. What percent of the original light is blocked?`,'Blocked (%)',a,`100 − ${100-a}`,dip('100%',100-a+'%')),
        Q(`The star goes from ${b*100} counts to ${b*(100-a)}. What percentage of its light is missing?`,'Blocked (%)',a,
          `100 × (${b*100} − ${b*(100-a)}) ÷ ${b*100}`,dip(b*100,b*(100-a))),
        Q(`The sensor records ${100*c+d} counts before transit and ${c*(100-b)+d} during. Each includes ${d} count${d===1?'':'s'} of stray light. What percent of starlight was blocked?`,'Blocked (%)',b,
          `100 × (${100*c+d} − ${c*(100-b)+d}) ÷ (${100*c+d} − ${d})`,dip(100*c+d,c*(100-b)+d))
      ]),
    L('Time the next transit','Consecutive dips are one orbital period apart. Subtract their dates, then add that interval to predict another.',
      (a,b,c,d)=>[
        Q(`Consecutive dips fall on days ${a} and ${a+3*b}. How long is the orbit?`,'Days',3*b,`${a+3*b} − ${a}`,
          timeline('day '+a,'day '+(a+3*b),'The gap between consecutive dips is one orbit.')),
        Q(`A transit falls on day ${a}. The period is ${b} days. What day is ${c} orbits later?`,'Day number',a+c*b,`${a} + ${c} × ${b}`,
          orbit(c)),
        Q(`We see dips on days ${a} and ${a+c*b}. Exactly ${c===2?'1 other dip':(c-1)+' other dips'} fell between them. How many days make one orbit?`,'Days',b,
          `(${a+c*b} − ${a}) ÷ (${c-1} + 1)`,timeline('day '+a,'day '+(a+c*b),'An unseen dip adds another interval.'))
      ]),
    L('Plan the cadence','One cadence is the interval between readings. Count complete intervals first. If both endpoints get a reading, add one.',
      (a,b,c,d)=>[
        Q(`The dip lasts ${a*b} minutes. We read every ${b} minutes. How many complete intervals fit?`,'Intervals',a,
          `${a*b} ÷ ${b}`,T('Count the gaps between samples.','Duration|Gap|Gaps',[a*b+' min',b+' min','?'])),
        Q(`We need ${a+1} readings, including both ends of a ${a*c} minute transit. How many minutes apart?`,'Minutes',c,
          `${a*c} ÷ (${a+1} − 1)`,T('Every pair of neighbors defines a gap.','Readings|Time|Gap',[a+1,a*c+' min','?'])),
        Q(`Log every ${c} minutes from the start through the end of a ${a*c} minute dip. We lose ${d>2?'2 readings':'1 reading'}. How many survive?`,'Readings',a+1-(d>2?2:1),
          `${a*c} ÷ ${c} + 1 − ${d>2?2:1}`,timeline('start','end','Include a reading at each end before counting losses.'))
      ]),
    L('Cross the stellar disk','At constant projected speed, distance across the bright disk equals speed times transit duration. Use the supplied track length.',
      (a,b,c,d)=>[
        Q(`A planet moves ${a} km each second for ${b*100} seconds in front of its star. How far does it move?`,'Distance (km)',a*b*100,
          `${a} × ${b*100}`,timeline('entry','exit','The track runs between the two contacts.')),
        Q(`Our track is ${a*b*100} km. Crossing it takes ${b*100} s. What is the average speed?`,'Speed (km/s)',a,
          `${a*b*100} ÷ ${b*100}`,T('Use the distance projected across the star.','Track|Time|Speed',[a*b*100+' km',b*100+' s','?'])),
        Q(`At ${b} km/s the planet spends ${a} minutes between the contacts. How long is the track in km?`,'Distance (km)',a*60*b,
          `${b} × ${a} × 60`,T('Convert minutes before multiplying by a speed per second.','Speed|Time|Track',[b+' km/s',a+' min','?']))
      ]),
    L('Measure stellar wobble','A star moves toward and away from us. Its velocity amplitude is half the range between the two extremes.',
      (a,b,c,d)=>[
        Q(`The highest and lowest radial velocities differ by ${2*a} m/s. What is the amplitude?`,'Amplitude (m/s)',a,`${2*a} ÷ 2`,
          T('The full swing spans two amplitudes.','Range|Amplitude',[2*a+' m/s','?'])),
        Q(`The star’s velocity ranges from ${b} to ${b+2*a} m/s. What is its amplitude?`,'Amplitude (m/s)',a,
          `(${b+2*a} − ${b}) ÷ 2`,columns('The midpoint is the average motion of the system.',['Low','High'],b,b+2*a,' m/s')),
        Q(`A wobbling star reaches ${2*a+b} m/s at its peak. Its amplitude is ${a} m/s. Find the lowest velocity.`,'Minimum (m/s)',b,
          `${2*a+b} − 2 × ${a}`,T('Go down two amplitudes from the peak.','High|Amplitude|Low',[2*a+b,a,'?']))
      ]),
    L('Confirm the signal','Count only dips that pass your quality test. Divide valid events by all expected events for the coverage fraction.',
      (a,b,c,d)=>[
        Q(`We expected ${a+b} transits and missed ${b}. All the rest are clear. How many clear dips remain?`,'Clear dips',a,`${a+b} − ${b}`,
          T('A gap in the data can hide a real planet.','Expected|Lost|Clear',[a+b,b,'?'])),
        Q(`We observed ${10*b} of 100 predicted transits. What percentage did we miss?`,'Missed (%)',100-10*b,`100 − ${10*b}`,
          T('Observed and missed transits make the full count.','Observed|Expected|Missed',[10*b,100,'?'])),
        Q(`There were ${10*c} expected dips. We recorded ${a+c*b}, but ${a} were noisy. What percentage of expected dips were recorded clearly?`,'Clear (%)',10*b,
          `100 × (${a+c*b} − ${a}) ÷ ${10*c}`,T('Use every expected dip in the denominator.','Expected|Seen|Noisy',[10*c,a+c*b,a]))
      ])
  ]);

  route('moon','Moon base','Our lander has one lunar day to explore the crater rim, radio its findings and return to base.',
    'Use a repeating phase cycle, shadows and rover logs to plan a moon survey.',[
    L('Read the moon clock','Our fictional moon has an even cycle. One quarter of a cycle takes a quarter of the period. The real Moon’s phase cycle is about twenty-nine and a half days.',
      (a,b,c)=>[
        Q(`New moon to new moon takes ${4*a} days here. How long does one quarter cycle last?`,'Days',a,
          `${4*a} ÷ 4`,orbit(4)),
        Q(`A quarter cycle lasts ${b} days. How many days from new moon to full moon, half a cycle?`,'Days',2*b,`2 × ${b}`,orbit(4)),
        Q(`Today is day ${a}, a new moon. The cycle lasts ${4*b} days. On what day will the next last quarter occur, three quarters through the cycle?`,'Day number',a+3*b,
          `${a} + 3 × ${4*b} ÷ 4`,orbit(4))
      ]),
    L('Chase the terminator','The terminator separates the bright and dark sides. In our uniform model, it crosses three hundred and sixty degrees in one solar day.',
      (a,b,c,d)=>{
        const step=[5,6,8,10][d-1];
        return [
          Q(`A full sunrise cycle takes ${360/step} hours. The day line travels 360°. How far does it move per hour?`,'Degrees per hour',step,`360 ÷ ${360/step}`,orbit(4,.22)),
          Q(`Dawn advances ${step}° each hour. The next site is ${a*step}° ahead. How long until the light reaches it?`,'Hours',a,`${a*step} ÷ ${step}`,
            timeline('dawn','camp','Dawn sweeps over the camp at a constant rate.')),
          Q(`Dawn moves ${step}° per hour. Our two outposts are ${step*(a+b)}° apart. We wait ${b} hours after dawn at the first. How many hours until dawn at the second?`,'Hours',a,
            `${step*(a+b)} ÷ ${step} − ${b}`,T('Take the waiting time out of the full delay.','Gap|Rate|Wait',[step*(a+b)+'°',step+'°/h',b+' h']))
        ];
      }),
    L('Measure a crater wall','Shadows on the same flat ground under the same sunlight scale with height. Compare a known mast with the wall.',
      (a,b,c)=>[
        Q(`A 1 m pole casts a ${c} m shadow. How far does the shadow of a ${a} m pole reach?`,'Meters',a*c,`${a} × ${c}`,
          T('Both poles stand upright in the same light.','Height|Shadow',['1 m',c+' m'],[a+' m','?'])),
        Q(`Our ${b} m mast casts a ${b*c} m shadow. The wall casts a ${a*c} m shadow. Find the wall height.`,'Height (m)',a,`${a*c} × ${b} ÷ ${b*c}`,
          T('The height to shadow ratio is constant.','Object|Height|Shadow',['Mast',b,b*c],['Wall','?',a*c])),
        Q(`A 1 m pole casts a ${c} m shadow. Two ridges cast shadows ${c*(a+b)} m and ${c*b} m long. How much taller is the first ridge?`,'Difference (m)',a,
          `(${c*(a+b)} − ${c*b}) ÷ ${c}`,columns('The longer shadow belongs to the taller ridge.',['East','West'],c*(a+b),c*b,' m'))
      ]),
    L('Read a rover wheel','One wheel turn advances the rover by its circumference without slip. Use the measured travel per turn when it slips.',
      (a,b,c)=>[
        Q(`The wheel moves the rover ${b*10} cm per turn. How far in ${a} turns?`,'Centimeters',10*b*a,`${b*10} × ${a}`,
          T('Each complete turn adds the same distance.','Per turn|Turns|Path',[b*10+' cm',a,'?'])),
        Q(`A wheel rolls ${a*b*10} cm in ${b} turns. What is the travel per turn?`,'Centimeters per turn',a*10,
          `${a*b*10} ÷ ${b}`,timeline('start',a*b*10+' cm','Divide the full track into equal turns.')),
        Q(`Each turn would move us ${a*10} cm on rock. Dust takes away ${c} cm per turn. How far do we go in ${b} turns?`,'Centimeters',(10*a-c)*b,
          `(${a*10} − ${c}) × ${b}`,T('Correct each turn for slip before adding up.','Rock|Loss|Turns',[a*10+' cm',c+' cm',b]))
      ]),
    L('Allow for radio delay','Signals need time to travel in both directions. Add any decision time on board to the two one-way delays.',
      (a,b,c)=>[
        Q(`One radio crossing takes ${a} seconds. With instant replies, how long until the echo reaches us?`,'Seconds',2*a,`2 × ${a}`,
          timeline('send','echo','The message crosses the gap twice.')),
        Q(`The echo takes ${b*2+c} seconds, including a ${c} second pause at base. What is the one-way travel time?`,'Seconds',b,
          `(${b*2+c} − ${c}) ÷ 2`,T('Remove the pause. Split the remaining delay equally.','Round trip|Pause|One way',[b*2+c,c,'?'])),
        Q(`A command takes ${b} seconds to reach the rover. It waits ${c} seconds before replying. Each reply takes the same time to travel back. We send ${a} commands, sending the next as soon as we get a reply. How many seconds pass from sending the first command until we receive the last reply?`,'Seconds',(2*b+c)*a,
          `(2 × ${b} + ${c}) × ${a}`,T('Each full exchange has two trips and one pause.','One way|Pause|Rounds',[b,c,a]))
      ]),
    L('Save power for the return','Account for the return leg before sending the rover farther away. Distance times energy per kilometer gives the energy bill.',
      (a,b,c)=>[
        Q(`The rover spends ${c} watt-hours per km. The one-way trip is ${a} km. How much energy to go there and back?`,'Watt-hours',2*a*c,
          `2 × ${a} × ${c}`,timeline('base','rim','The return leg is as long as the outward leg.')),
        Q(`We can spend ${2*a*b} watt-hours at ${b} watt-hours per km. How far from base can we go if we must drive back?`,'One-way distance (km)',a,
          `${2*a*b} ÷ (2 × ${b})`,T('Budget for both legs of equal length.','Energy|Per km|Outward',[2*a*b,b,'?'])),
        Q(`Our pack holds ${2*a*b+c*5} watt-hours. We reserve ${c*5} for the radio. Driving costs ${b} watt-hours per km. What is the longest one-way range with a return trip?`,'Range (km)',a,
          `(${2*a*b+c*5} − ${c*5}) ÷ (2 × ${b})`,T('The radio reserve stays untouched.','Pack|Radio|Per km',[2*a*b+c*5,c*5,b]))
      ])
  ]);

  route('rockets','Spaceflight','Guide a survey craft through a simulated vacuum. Every short push changes the story of its flight.',
    'Predict what happens during a push, a coast and a gentle rendezvous.',[
    L('A push in space','Net force divided by mass is acceleration. In this simulator the mass stays fixed during a short push.',
      (a,b,c)=>[
        Q(`A ${10*b} kg probe feels a net push of ${10*b*a} N. What is its acceleration in meters per second squared?`,'Acceleration (m/s²)',a,`${10*b*a} ÷ ${10*b}`,craft(a)),
        Q(`A ${a*10} kg ship needs an acceleration of ${c} m/s². What net force supplies it?`,'Force (N)',a*10*c,`${a*10} × ${c}`,craft(c)),
        Q(`A ${b*10} kg tug pushes right with ${(a+c)*10*b} N while a cable pulls left with ${10*b*c} N. Find the acceleration to the right.`,'Acceleration (m/s²)',a,
          `(${(a+c)*10*b} − ${10*b*c}) ÷ ${b*10}`,columns('Opposing forces subtract.',['Right','Left'],(a+c)*10*b,10*b*c,' N'))
      ]),
    L('Change speed','A steady acceleration adds the same amount of speed every second. A braking acceleration subtracts speed.',
      (a,b,c)=>[
        Q(`From rest we accelerate at ${b} m/s² for ${a} seconds. Find our speed.`,'Speed (m/s)',a*b,`${a} × ${b}`,craft(b)),
        Q(`At ${c} m/s² we speed up from ${b} to ${a*c+b} m/s. How many seconds does the push last?`,'Seconds',a,
          `(${a*c+b} − ${b}) ÷ ${c}`,timeline(b+' m/s',a*c+b+' m/s','Find the speed change before dividing by acceleration.')),
        Q(`We move at ${a+b*c} m/s. The brake takes off ${b} m/s each second for ${c} seconds. What speed remains?`,'Speed (m/s)',a,
          `${a+b*c} − ${b} × ${c}`,T('The brake acts opposite to motion.','Start|Rate|Time',[a+b*c+' m/s',b+' m/s²',c+' s']))
      ]),
    L('Engines off','With no net force the velocity stays constant. The ship keeps moving while its engine rests.',
      (a,b,c)=>[
        Q(`We drift at ${a} m/s for ${b} seconds without a net force. How far do we go?`,'Meters',a*b,`${a} × ${b}`,
          timeline('engine off','finish','Equal times cover equal distances.')),
        Q(`The coasting probe covers ${a*b} m in ${a} seconds. How fast is it moving?`,'Speed (m/s)',b,`${a*b} ÷ ${a}`,
          T('No thrust is required to keep coasting.','Distance|Time|Speed',[a*b+' m',a+' s','?'])),
        Q(`A probe coasts at ${a} m/s for ${c} s. An instant nudge adds ${b} m/s. It coasts for ${c} s more. Total distance?`,'Meters',(2*a+b)*c,
          `${a} × ${c} + (${a} + ${b}) × ${c}`,T('Add the distances of the two coasts.','Leg|Speed|Time',['First',a,c],['Next',a+b,c]))
      ]),
    L('Cross the launch rail','With constant acceleration along a straight path, average speed is the mean of start and finish speeds, provided we never reverse.',
      (a,b,c)=>[
        Q(`We speed up steadily from ${a} to ${a+2*b} m/s in a straight line. What is our average speed?`,'Average (m/s)',a+b,
          `(${a} + ${a+2*b}) ÷ 2`,columns('The average is halfway between the two speeds.',['Start','End'],a,a+2*b,' m/s')),
        Q(`We accelerate uniformly from rest to ${2*a} m/s in ${b} seconds. Find the distance.`,'Meters',a*b,`${2*a} ÷ 2 × ${b}`,craft(b)),
        Q(`We slow uniformly from ${a+2*b} to ${a} m/s in ${c} seconds. How far did we travel?`,'Meters',(a+b)*c,
          `(${a+2*b} + ${a}) ÷ 2 × ${c}`,columns('Use average speed for the entire interval.',['Start','End'],a+2*b,a,' m/s'))
      ]),
    L('Pass momentum','Momentum is mass times velocity. When two craft latch together with no outside force, their total momentum stays the same.',
      (a,b,c)=>[
        Q(`The cargo pod has mass ${b} kg and speed ${a} m/s. Find the size of its momentum.`,'Momentum (kg·m/s)',a*b,`${b} × ${a}`,craft(a)),
        Q(`Our ${a} kg tug has momentum ${a*b} kg·m/s. What is its speed?`,'Speed (m/s)',b,`${a*b} ÷ ${a}`,craft(b)),
        Q(`A ${a} kg tug at ${b*c} m/s latches to a stationary ${a*(c-1)} kg pod. No outside forces act. What is their shared speed?`,'Speed (m/s)',b,
          `${a} × ${b*c} ÷ (${a} + ${a*(c-1)})`,T('The total momentum belongs to the combined mass.','Craft|Mass|Speed',['Tug',a,b*c],['Pod',a*(c-1),0]))
      ]),
    L('Close the gap','In a straight chase, subtract the leader’s speed from the pursuer’s speed. That difference is the closing speed.',
      (a,b,c)=>[
        Q(`The station moves at ${a} m/s and we follow at ${a+b} m/s in the same direction. How fast does the gap shrink?`,'Closing speed (m/s)',b,
          `${a+b} − ${a}`,columns('Both craft move in the same direction.',['Station','Us'],a,a+b,' m/s')),
        Q(`A beacon is ${a*b} m ahead. We close the gap at ${b} m/s. How long to reach it?`,'Seconds',a,`${a*b} ÷ ${b}`,
          timeline('tug',a*b+' m','Measure the gap in the beacon’s frame.')),
        Q(`Our tug goes ${c+b} m/s after a pod moving at ${c} m/s in the same direction. We start ${a*b+b} m behind. After how many seconds will the gap be ${b} m?`,'Seconds',a,
          `(${a*b+b} − ${b}) ÷ (${c+b} − ${c})`,T('Close only the part of the gap above the target.','Start|Target|Gap rate',[a*b+b+' m',b+' m','?']))
      ])
  ]);

  route('satellites','Satellites','A camera in orbit has one pass over a coastal station. Plan its pictures, power and downlink.',
    'Schedule observations around repeat passes and the limits of a spacecraft.',[
    L('Space a constellation','For equally spaced satellites, divide the full circle by their number. The gap from last to first counts too.',
      (a,b,c,d)=>{
        const n=[4,6,8,12][d-1],step=360/n;
        return [
          Q(`There are ${n} satellites spaced evenly around a 360° orbit. What angle separates neighbors?`,'Degrees',step,`360 ÷ ${n}`,orbit(n)),
          Q(`Neighbors in an evenly spaced constellation sit ${step}° apart. How many satellites fill 360°?`,'Satellites',n,`360 ÷ ${step}`,
            T('Equal angles fill a full turn.','Gap|Circle|Count',[step+'°','360°','?'])),
          Q(`We double our constellation from ${n} to ${2*n} satellites around a 360° circle. By how many degrees does the neighbor gap shrink?`,'Degrees',step/2,
            `360 ÷ ${n} − 360 ÷ ${2*n}`,orbit(n))
        ];
      }),
    L('Forecast a pass','On our simplified planet, the same ground station comes into view at a fixed interval. Count the intervals after the first pass.',
      (a,b,c)=>[
        Q(`A pass repeats every ${a*10} minutes. How many minutes span ${b} complete intervals?`,'Minutes',a*10*b,`${a*10} × ${b}`,
          orbit(b)),
        Q(`The first pass opens at minute ${a}. The next opens ${10*b} minutes later. When does the third open?`,'Minute number',a+20*b,
          `${a} + 2 × ${10*b}`,timeline(a,a+10*b,'Advance one more equal interval.')),
        Q(`The first pass is at minute ${a}. Pass number ${b+1} is at minute ${a+b*c*20}. How long is one interval?`,'Minutes',20*c,
          `(${a+b*c*20} − ${a}) ÷ (${b+1} − 1)`,timeline(a,a+b*c*20,'Count intervals between the first and last observations.'))
      ]),
    L('Tile a coastline','A strip covers its full width on the first pass. Each additional strip contributes only its width minus the overlap.',
      (a,b,c)=>[
        Q(`One image covers ${a} km across the coast. How wide are ${b} adjacent images without overlap?`,'Width (km)',a*b,`${a} × ${b}`,
          T('No shared edge area is counted twice.','Width|Images|Total',[a,b,'?'])),
        Q(`Two strips are ${a+b} km wide each. They overlap by ${b} km. How much coastline is covered?`,'Width (km)',2*a+b,`2 × ${a+b} − ${b}`,
          T('Remove the shared strip once.','Strip A|Strip B|Shared',[a+b,a+b,b])),
        Q(`We take ${c} strips each ${a+b} km wide, overlapping the previous one by ${b} km. What is the total width?`,'Width (km)',a*c+b,
          `${a+b} + (${c} − 1) × (${a+b} − ${b})`,T('Only the first strip adds its entire width.','Strips|Width|Overlap',[c,a+b,b]))
      ]),
    L('Buffer the pictures','Count how much storage the incoming pictures use before subtracting what was already sent to Earth.',
      (a,b,c)=>[
        Q(`We save ${a} photos at ${b} MB each. How many megabytes do they use?`,'Megabytes',a*b,`${a} × ${b}`,
          T('One file per picture.','Files|Each|Used',[a,b+' MB','?'])),
        Q(`We have ${a*b+c} MB free. Each image uses ${b} MB. After ${a} images how much is free?`,'Megabytes',c,
          `${a*b+c} − ${a} × ${b}`,T('Used space comes out of free space.','Free|Images|Size',[a*b+c,a,b])),
        Q(`The buffer starts at ${a} MB used. We add ${b} images of ${c} MB each and send away ${b} MB. How much is still queued?`,'Megabytes',a+b*c-b,
          `${a} + ${b} × ${c} − ${b}`,T('Combine the initial load and new images before the transfer.','Start|New|Sent',[a,b+' × '+c,b]))
      ]),
    L('Meet the downlink window','A transfer rate gives data per second. Use the time the station can actually listen and exclude setup delays.',
      (a,b,c)=>[
        Q(`We get ${a} seconds at ${b} megabits per second. How many megabits arrive?`,'Megabits',a*b,`${a} × ${b}`,sensor(b)),
        Q(`The queue holds ${a*b} megabits. At ${b} megabits per second, how many seconds does it take?`,'Seconds',a,
          `${a*b} ÷ ${b}`,T('Divide the queue by the rate.','Queue|Per second|Time',[a*b,b,'?'])),
        Q(`We have ${a+c} seconds in sight, but setup takes ${c}. At ${b} megabits per second, how many megabits get through?`,'Megabits',a*b,
          `(${a+c} − ${c}) × ${b}`,timeline('setup','loss of signal','Only part of this window carries data.'))
      ]),
    L('Store sunlight','Energy in watt-hours equals power in watts times time in hours. Use the power left after running the instruments.',
      (a,b,c)=>[
        Q(`A solar wing makes ${a*10} W for ${b} hours. How much energy does it deliver?`,'Watt-hours',10*a*b,`${a*10} × ${b}`,sensor(b)),
        Q(`A ${a*b} watt-hour store powers a ${b} W sensor alone. With no losses, how many hours can it run?`,'Hours',a,
          `${a*b} ÷ ${b}`,sensor(c)),
        Q(`An array delivers ${10*a+b} W, but the camera consumes ${b} W. How many watt-hours reach an ideal battery in ${c} hours?`,'Watt-hours',10*a*c,
          `(${10*a+b} − ${b}) × ${c}`,columns('Subtract the camera load before storing energy.',['Array','Camera'],10*a+b,b,' W'))
      ])
  ]);

  route('stars','Stars','A red star and a blue star light the same valley. Find out what their light can tell you about each one.',
    'Separate a star’s radius, temperature, luminosity and apparent brightness.',[
    L('Compare glowing area','If two stars have the same surface temperature, the total light power scales with surface area and therefore with the square of radius.',
      (a,b,c,d)=>[
        Q(`Star B has ${b} times the radius of A at the same temperature. What is B’s luminosity divided by A’s?`,'Luminosity ratio',b*b,`${b}²`,starPair(b)),
        Q(`At the same temperature a star shines ${a*a} times as brightly in total. What is its radius factor?`,'Radius factor',a,
          `√${a*a}`,T('A larger sphere exposes more surface.','Power|Temperature|Radius',[a*a+'×','same','?'])),
        Q(`Two stars have equal surface temperatures. The smaller emits ${a} power units. The larger has ${c} times its radius. How many more power units does the larger emit?`,'Extra power',a*(c*c-1),
          `${a} × (${c}² − 1)`,starPair(c))
      ]),
    L('Turn up the heat','For a blackbody at fixed size, power scales with absolute temperature to the fourth power. Square the temperature ratio twice.',
      (a,b,c,d)=>[
        Q(`A model star’s temperature in kelvin rises from ${1000*a} to ${1000*a*c}. What power factor follows at fixed radius?`,'Power factor',c**4,`(${1000*a*c} ÷ ${1000*a})⁴`,
          columns('Compare absolute temperatures before taking the fourth power.',['Cool','Hot'],a*1000,a*1000*c,' K')),
        Q(`A model star at fixed radius emits ${c**4} times its earlier power. By what factor did its temperature in kelvin increase?`,'Temperature factor',c,
          `√(√${c**4})`,T('Take two square roots to undo a fourth power.','Radius|Power|Temp.',['same',c**4+'×','?'])),
        Q(`Two model stars have the same radius. The first emits ${a} units. The second has ${c} times its absolute temperature. Find the second power in those units.`,'Power units',a*c**4,
          `${a} × ${c}⁴`,T('Keep the size fixed while comparing temperatures.','Star|Temp.|Power',['A','1×',a],['B',c+'×','?']))
      ]),
    L('Locate the brightest wavelength','For blackbody power per unit wavelength, the peak wavelength is inversely proportional to kelvin temperature. A hotter surface peaks at shorter wavelengths.',
      (a,b,c)=>[
        Q(`Our model spectrum peaks at ${100*a*c} nm. We multiply temperature in kelvin by ${c}. Where is the new peak?`,'Wavelength (nm)',100*a,`${100*a*c} ÷ ${c}`,
          T('The peak moves toward shorter wavelengths.','Peak|Heat factor|New',[100*a*c+' nm',c,'?'])),
        Q(`A spectrum’s peak moves from ${a*b*50} nm to ${b*50} nm. By what factor did the absolute temperature rise?`,'Factor',a,
          `${a*b*50} ÷ ${b*50}`,columns('Divide the former wavelength by the new one.',['Old','New'],a*b*50,b*50,' nm')),
        Q(`A ${300*c} nm peak shifts to 300 nm after heating. If the final temperature is ${c*b} thousand kelvin, what was it initially in thousands of kelvin?`,'Thousands of K',b,
          `${c*b} × 300 ÷ ${300*c}`,T('The wavelength and temperature change in opposite directions.','Stage|Peak|Temp.',['Old',300*c,'?'],['New',300,c*b]))
      ]),
    L('Compare the light we see','Across clear space a star’s apparent brightness scales with its luminosity divided by distance squared. Separate the two factors.',
      (a,b,c)=>[
        Q(`At the same distance, a lamp star gives ${b} times the light power of one reading ${a} units. What reading do we get?`,'Reading',a*b,
          `${b} × ${a}`,T('At equal distance the luminosity ratio is the brightness ratio.','Reference|Factor|Reading',[a,b,'?'])),
        Q(`A twin star is ${b} times as far away. The closer star reads ${b*b*a} units. What will the distant twin read?`,'Reading',a,`${b*b*a} ÷ ${b}²`,
          T('Identical stars can have different apparent brightness.','Close|Distance|Far',[b*b*a,b+'×','?'])),
        Q(`A reference star reads ${a*c*c} units. Its neighbor emits ${b} times the total power and is ${c} times as far away. Find the new reading.`,'Reading',a*b,
          `${a*c*c} × ${b} ÷ ${c}²`,T('Apply the power gain and the distance loss.','Reference|Power|Distance',[a*c*c,b+'×',c+'×']))
      ]),
    L('Resolve a double star','Unresolved stars look like a single dot. The detector adds their light. Use one brightness unit for all of them.',
      (a,b,c)=>[
        Q(`Two stars give ${a} and ${b} units of light at our telescope. What does the combined spot read?`,'Light units',a+b,
          `${a} + ${b}`,columns('An unresolved spot includes light from both stars.',['A','B'],a,b,'')),
        Q(`The pair reads ${a+b} units. One star supplies ${b}. How much does the companion supply?`,'Light units',a,
          `${a+b} − ${b}`,T('Remove the known source.','Both|A|B',[a+b,b,'?'])),
        Q(`Two equally bright stars and a third giving ${c} units make a spot of ${2*a+c} units. How much does each twin provide?`,'Units per twin',a,
          `(${2*a+c} − ${c}) ÷ 2`,T('The twins share the remaining light equally.','Combined|Third|Each twin',[2*a+c,c,'?']))
      ]),
    L('Run a stellar clock','In a simplified model, lifetime equals available fuel divided by the rate of use. A large fuel supply can disappear quickly at high power.',
      (a,b,c)=>[
        Q(`Our star model has ${a*b} fuel tokens and spends ${b} each tick. How many ticks until it runs out?`,'Ticks',a,
          `${a*b} ÷ ${b}`,T('This is a constant-rate model.','Fuel|Per tick|Ticks',[a*b,b,'?'])),
        Q(`We want the model to last ${a} ticks at ${c} tokens per tick. How many fuel tokens must we load?`,'Tokens',a*c,
          `${a} × ${c}`,T('Supply enough for every tick.','Time|Rate|Fuel',[a,c,'?'])),
        Q(`A reference star lasts ${a*c} ticks. Our model has ${b} times the fuel and uses it ${c} times as quickly. How long does it last?`,'Ticks',a*b,
          `${a*c} × ${b} ÷ ${c}`,T('Scale fuel and rate independently.','Ticks|Fuel|Rate',[a*c,b+'×',c+'×']))
      ])
  ]);

  route('galaxies','Galaxies','Chart a spiral city of stars. Measure its disk, follow a cloud around the core and search through the dust.',
    'Turn images and observations into a map of a galaxy.',[
    L('Set the map scale','Multiply a measured width in pixels by the light-years per pixel. Divide a known width by the pixel count to calibrate the image.',
      (a,b,c)=>[
        Q(`A galaxy spans ${a*10} pixels. Each pixel covers ${b*100} light-years. What is the width in light-years?`,'Light-years',a*b*1000,`${a*10} × ${b*100}`,galaxy(c)),
        Q(`A disk ${a*b*1000} light-years across spans ${a*10} pixels. How many light-years per pixel?`,'Light-years per pixel',b*100,`${a*b*1000} ÷ ${a*10}`,
          T('Use the full diameter to set the scale.','Diameter|Pixels|Each',[a*b*1000,a*10,'?'])),
        Q(`A reference bar of ${a} pixels means ${a*b*100} light-years. What distance does a ${c*10} pixel dust lane represent?`,'Light-years',b*c*1000,
          `${a*b*100} ÷ ${a} × ${c*10}`,T('One scale applies to both features.','Feature|Pixels|Light-yr',['Bar',a,a*b*100],['Lane',c*10,'?']))
      ]),
    L('Follow a spiral arm','For equally spaced arms in our model, divide a full circle by the arm count. A cloud moving relative to the arms meets each in turn.',
      (a,b,c,d)=>{
        const n=[2,3,4,6][d-1];
        return [
          Q(`A disk has ${n} equally spaced arms. What angle separates neighbors around a 360° circle?`,'Degrees',360/n,`360 ÷ ${n}`,galaxy(n)),
          Q(`The angle between arms is ${360/n}°. How many equally spaced arms fill 360°?`,'Arms',n,
            `360 ÷ ${360/n}`,T('Each gap repeats once per arm.','Gap|Whole|Arms',[360/n+'°','360°','?'])),
          Q(`A cloud takes ${n*a*10} million years to lap a pattern of ${n} equally spaced arms. How long between crossings in millions of years?`,'Million years',a*10,
            `${n*a*10} ÷ ${n}`,galaxy(n))
        ];
      }),
    L('Turn a disk on edge','A tilted circular disk looks like an ellipse. Its apparent flattening here is the short width divided by the long width, as a percent.',
      (a,b,c)=>[
        Q(`The disk image measures 100 pixels across and ${10*b} along its short axis. What percent is the short width of the long one?`,'Axis ratio (%)',10*b,
          `100 × ${10*b} ÷ 100`,columns('The long axis is the reference.',['Long','Short'],100,10*b,' px')),
        Q(`An ellipse is ${a*10} pixels wide. Its short axis is ${b*10}% of this. How many pixels high?`,'Pixels',a*b,
          `${a*10} × ${b*10} ÷ 100`,T('Use the axis ratio to recover the height.','Width|Ratio|Height',[a*10,b*10+'%','?'])),
        Q(`The short axis measures ${a*b} pixels, ${10*b}% of the long axis. How many pixels longer is the long axis?`,'Difference (px)',10*a-a*b,
          `${a*b} × 100 ÷ ${10*b} − ${a*b}`,T('Recover the long axis before comparing.','Short|Ratio|Long',[a*b,10*b+'%','?']))
      ]),
    L('Count a crowded field','Surface density is the number seen divided by the area surveyed. Sample areas should represent the whole field.',
      (a,b,c)=>[
        Q(`We resolve ${a*b} stars over ${b} square patches. What is the mean count per patch?`,'Stars per patch',a,`${a*b} ÷ ${b}`,skyField(a*b)),
        Q(`Each patch has ${a} stars on average. What count do we expect across ${b*c} comparable patches?`,'Expected stars',a*b*c,
          `${a} × ${b*c}`,T('A typical patch gives an estimate.','Average|Patches|Count',[a,b*c,'?'])),
        Q(`One region has ${a*b+c} stars in ${b} patches. Another has ${(a-1)*c} in ${c} patches. What is the overall mean per patch?`,'Stars per patch',a,
          `(${a*b+c} + ${(a-1)*c}) ÷ (${b} + ${c})`,T('Add areas as well as counts.','Region|Count|Area',['A',a*b+c,b],['B',(a-1)*c,c]))
      ]),
    L('Pierce a dust lane','Transmission is the fraction of light that gets through. For layers in sequence, apply each fraction to what reached that layer.',
      (a,b,c)=>[
        Q(`Dust lets ${b*10}% of ${a*10} light units through. What reading survives?`,'Light units',a*b,
          `${a*10} × ${b*10} ÷ 100`,T('Transmission acts on the incoming light.','In|Passed|Out',[a*10,b*10+'%','?'])),
        Q(`Dust lets ${b*10}% through. We receive ${a*b} units. How much light reached the dust?`,'Light units',10*a,
          `${a*b} × 100 ÷ ${b*10}`,T('Work backward from the received light.','In|Passed|Out',['?',b*10+'%',a*b])),
        Q(`A beam of ${100*a} units crosses a layer passing ${10*b}% and then a layer passing ${10*c}%. How many units emerge?`,'Light units',a*b*c,
          `${100*a} × ${10*b} ÷ 100 × ${10*c} ÷ 100`,T('The second layer receives the first layer’s output.','Start|First|Next',[100*a,10*b+'%',10*c+'%']))
      ]),
    L('Read an old message','A light-year is the distance light covers in a year. Ignore cosmic expansion in these nearby examples. Distant views show earlier events.',
      (a,b,c)=>[
        Q(`Light crosses ${a*10} thousand light-years. How many thousands of years did it travel?`,'Thousand years',a*10,
          `${a*10} ÷ 1`,timeline('source','us','Light travels one light-year each year.')),
        Q(`Two bursts reach us together from ${a+b} and ${b} thousand light-years away. How many thousands of years earlier did the farther one happen?`,'Thousand years',a,
          `${a+b} − ${b}`,columns('The more distant burst traveled for longer.',['Far','Near'],a+b,b,' kly')),
        Q(`An echo travels to a cloud ${a} light-years away and then back. The cloud holds the signal for ${c} years. How long until it returns?`,'Years',2*a+c,
          `2 × ${a} + ${c}`,timeline('send','receive','Add the time in the cloud to both light paths.'))
      ])
  ]);

  route('pulsars','Pulsars','A beam sweeps past our antenna like a cosmic lighthouse. Set a clock by its rhythm and look for a missing beat.',
    'Distinguish spin period, pulse frequency and the duration of each flash.',[
    L('Follow the lighthouse','Here one beam sweeps past us once per turn. Multiply rotations per second by time to count the flashes.',
      (a,b,c)=>[
        Q(`The star spins ${a} times per second. We see one pulse per spin. How many pulses in ${b} seconds?`,'Pulses',a*b,
          `${a} × ${b}`,cone(a)),
        Q(`Our beam sweeps past once per spin. We count ${a*b} flashes in ${b} seconds. What is the spin rate per second?`,'Spins per second',a,
          `${a*b} ÷ ${b}`,cone(b)),
        Q(`We see one flash per turn at ${b} spins per second. A ${a+c} second observation loses ${c} seconds of data. How many flashes remain?`,'Pulses',a*b,
          `(${a+c} − ${c}) × ${b}`,T('Only recorded seconds count.','Run|Lost|Rate',[a+c+' s',c+' s',b+'/s']))
      ]),
    L('Measure the period','The period is time per pulse. Divide elapsed time by the number of complete pulse intervals.',
      (a,b,c,d)=>[
        Q(`There are ${b} full intervals in ${a*b*10} ms. How many milliseconds per interval?`,'Period (ms)',a*10,`${a*b*10} ÷ ${b}`,pulse(b+1)),
        Q(`The first pulse arrives at ${a} ms and the next at ${a+b*10} ms. What period do we measure?`,'Period (ms)',b*10,
          `${a+b*10} − ${a}`,timeline(a+' ms',a+b*10+' ms','Use the gap from one peak to the next.')),
        Q(`From the first peak to peak number ${b+1} takes ${a*b} ms. What is the pulse period?`,'Period (ms)',a,
          `${a*b} ÷ (${b+1} − 1)`,pulse(b+1))
      ]),
    L('Change the time unit','A second holds one thousand milliseconds. Divide that by the period in milliseconds for pulses per second.',
      (a,b,c,d)=>{
        const p=[10,20,25,50][d-1], f=1000/p;
        return [
          Q(`A pulse comes every ${p} ms. How many arrive per second (1000 ms)?`,'Hertz',f,`1000 ÷ ${p}`,
            T('Count complete periods within a second.','Second|Period|Rate',['1000 ms',p+' ms','?'])),
          Q(`The frequency is ${f} pulses per second. How many milliseconds is one period? Use 1000 ms per second.`,'Period (ms)',p,`1000 ÷ ${f}`,
            T('Divide the second into equal time intervals.','Time|Pulses|Period',['1000 ms',f,'?'])),
          Q(`Our detector receives one flash every ${p} ms. How many flashes over ${a} seconds (1000 ms each)?`,'Flashes',a*f,
            `1000 × ${a} ÷ ${p}`,cone(a))
        ];
      }),
    L('Find the duty cycle','Pulse width is the time each beam is visible. Divide width by period and multiply by one hundred to find the visible percentage.',
      (a,b,c)=>[
        Q(`A beam shines for ${a*b} ms of every ${a*10} ms cycle. What percent of the cycle is bright?`,'Duty cycle (%)',10*b,
          `100 × ${a*b} ÷ ${a*10}`,columns('The bright interval is part of the full cycle.',['Bright','Cycle'],a*b,10*a,' ms')),
        Q(`A ${a*10} ms cycle is bright ${b*10}% of the time. How long is the pulse?`,'Width (ms)',a*b,`${a*10} × ${b*10} ÷ 100`,
          T('Apply the percentage to a single period.','Period|Duty|Bright',[a*10+' ms',b*10+'%','?'])),
        Q(`We see ${c} full cycles of ${a*10} ms. Each is bright for ${a*b} ms. What is the total dark time?`,'Dark time (ms)',c*(10*a-a*b),
          `${c} × (${10*a} − ${a*b})`,T('Find dark time in a single cycle first.','Cycles|Period|Bright',[c,10*a,a*b]))
      ]),
    L('Rescue missing pulses','Use the known cadence to infer gaps. Count which expected pulses went missing during a recording outage.',
      (a,b,c)=>[
        Q(`The antenna expected ${a+b} flashes but saved ${b}. How many were missed?`,'Missed',a,`${a+b} − ${b}`,
          columns('Use the full expected count as the reference.',['Expected','Kept'],a+b,b,'')),
        Q(`Pulses are ${a} ms apart. The gap between two detected peaks was ${a*b} ms. How many peaks were missed between them?`,'Missed',b-1,
          `${a*b} ÷ ${a} − 1`,timeline('peak','peak','Both endpoints were seen. Count only the missing peaks inside.')),
        Q(`We expect ${a} pulses per second for ${b} seconds. The detector saved ${a*b-c}. How many recordings are missing?`,'Missing',c,
          `${a} × ${b} − ${a*b-c}`,T('Compare the prediction with the recorded total.','Rate|Seconds|Kept',[a,b,a*b-c]))
      ]),
    L('Spot a timing drift','If each interval is slightly longer than our clock expects, the delay adds up. These simulated offsets use microseconds.',
      (a,b,c)=>[
        Q(`Each interval is ${b} microseconds longer than predicted. How late after ${a} intervals?`,'Microseconds',a*b,
          `${b} × ${a}`,T('Small errors accumulate.','Per gap|Gaps|Late',[b,a,'?'])),
        Q(`After ${b} intervals the pulse train runs ${a*b} microseconds late. How much drift per interval?`,'Microseconds',a,
          `${a*b} ÷ ${b}`,timeline('aligned',a*b+' µs','Spread the accumulated delay evenly among the intervals.')),
        Q(`The first flash is already ${c} microseconds late. Every gap adds ${a} microseconds. What delay after ${b} more gaps?`,'Microseconds',c+a*b,
          `${c} + ${a} × ${b}`,T('Include the starting delay exactly once.','Start|Per gap|Gaps',[c,a,b]))
      ])
  ]);

  function ellipse(k){
    const e=Math.min(.82,.25+k*.05),r=2.37,pt=t=>[r*cos(t),r*Math.sqrt(1-e*e)*sin(t),0];
    return model('Comet orbit','The Sun is at one focus. Distances are schematic.',s=>{
      ball(s,-e*r,0,0,.27,'amber');
      for(let i=0;i<60;i++)s.line(pt(i*tau/60),pt((i+1)*tau/60),{color:'cyan',segments:1});
      s.point(pt(0),{color:'ivory',size:4}).point(pt(Math.PI),{color:'ivory',size:4});
      s.line(pt(0),pt(Math.PI),{dash:[4,4],color:'muted'});
    },2.81,.84);
  }
  route('comets','Comets','A visitor from the outer system is approaching. Reconstruct its path and catch it before it fades.',
    'Reason about ellipses, equal swept areas and particles leaving a comet.',[
    L('Trace the long axis','The Sun sits at a focus. Add the nearest and farthest distances from it to get the long axis of the ellipse. Half of that is the semimajor axis.',
      (a,b,c)=>[
        Q(`Our comet is ${b} units from the Sun at its nearest and ${b+2*a} at its farthest. Find its semimajor axis.`,'Length (units)',a+b,
          `(${b} + ${b+2*a}) ÷ 2`,ellipse(a)),
        Q(`The semimajor axis is ${a+b} units. The closest point is ${b} units from the Sun. How far away is the farthest point?`,'Distance (units)',2*a+b,
          `2 × ${a+b} − ${b}`,ellipse(a)),
        Q(`A perihelion of ${b} units and an aphelion of ${b+2*a} units mark the near and far ends. How far is the Sun from the center of the orbit?`,'Offset (units)',a,
          `(${b+2*a} − ${b}) ÷ 2`,ellipse(a))
      ]),
    L('Measure the stretch','For an ellipse, eccentricity equals the focus offset divided by the semimajor axis. Give the ratio as a percentage.',
      (a,b,c)=>[
        Q(`The focus lies ${a*b} units off center. The semimajor axis is ${10*a}. What is the eccentricity as a percent?`,'Eccentricity (%)',10*b,
          `100 × ${a*b} ÷ ${10*a}`,T('Compare lengths from the center.','Offset|Half-axis|Ratio',[a*b,10*a,'?'])),
        Q(`The eccentricity is ${10*b}%. The semimajor axis is ${10*a} units. Find the focus offset.`,'Offset (units)',a*b,
          `${10*b} × ${10*a} ÷ 100`,T('The offset is a fraction of the semimajor axis.','Ratio|Half-axis|Offset',[10*b+'%',10*a,'?'])),
        Q(`The near distance is ${(10-b)*c} units and the far one is ${(10+b)*c}. Divide their difference by their sum. What is the eccentricity as a percent?`,'Eccentricity (%)',10*b,
          `100 × (${(10+b)*c} − ${(10-b)*c}) ÷ (${(10+b)*c} + ${(10-b)*c})`,ellipse(b))
      ]),
    L('Sweep equal areas','A line from the Sun to an orbiting comet sweeps out equal areas in equal times. That area rate stays constant along the orbit.',
      (a,b,c)=>[
        Q(`The comet sweeps ${a} square units per day. How much area in ${b} days?`,'Square units',a*b,`${a} × ${b}`,ellipse(b)),
        Q(`The comet swept ${a*b} square units in ${b} days near the Sun. How much will it sweep in one day farther away?`,'Square units',a,
          `${a*b} ÷ ${b}`,ellipse(c)),
        Q(`A near arc sweeps ${a*c} square units in ${a} days. How many days does an outer arc need for ${b*c} square units?`,'Days',b,
          `${b*c} × ${a} ÷ ${a*c}`,T('The same area per day applies in both places.','Arc|Area|Days',['Near',a*c,a],['Far',b*c,'?']))
      ]),
    L('Compare endpoint speeds','At the nearest and farthest points the velocity is sideways to the radius. Distance times speed is the same at these two points.',
      (a,b,c)=>[
        Q(`At the near end the comet is ${a} units out and moves at ${b} units per day. What is distance times speed?`,'Square units per day',a*b,`${a} × ${b}`,ellipse(c)),
        Q(`The endpoint product is ${a*b} square units per day. At distance ${a}, what is the speed?`,'Units per day',b,
          `${a*b} ÷ ${a}`,T('Divide the product by the endpoint distance.','Product|Distance|Speed',[a*b,a,'?'])),
        Q(`At distance ${c}, the near speed is ${a*b}. The far distance is ${c*b}. Find the far speed in the same units.`,'Far speed',a,
          `${c} × ${a*b} ÷ ${c*b}`,T('The two products match.','Point|Distance|Speed',['Near',c,a*b],['Far',c*b,'?']))
      ]),
    L('Time an ion tail','Sunlight and solar wind affect comet tails. Here we model an ion packet moving straight away from the Sun at a stated constant speed.',
      (a,b,c)=>[
        Q(`Ions move ${a*10} km/s relative to the nucleus for ${b} seconds. Find their travel distance.`,'Kilometers',10*a*b,
          `${a*10} × ${b}`,timeline('nucleus','ion packet','The marker follows one outward-moving group.')),
        Q(`A packet travels ${a*b*10} km in ${b} s. Find the average speed.`,'Speed (km/s)',10*a,
          `${a*b*10} ÷ ${b}`,T('Average speed uses the full trip.','Trip|Time|Speed',[10*a*b,b,'?'])),
        Q(`At ${b} km/s the ions begin ${a} km from the nucleus. How far out after ${c} minutes?`,'Kilometers',a+60*c*b,
          `${a} + 60 × ${c} × ${b}`,timeline(a+' km','later','Count the starting distance and the extra flight.'))
      ]),
    L('Count a meteor shower','Compare observing runs using meteors per hour. Exclude periods when cloud blocked the camera.',
      (a,b,c)=>[
        Q(`A camera counts ${a*b} meteors in ${b} clear hours. What is the hourly rate?`,'Meteors per hour',a,`${a*b} ÷ ${b}`,skyField(a*b)),
        Q(`We saw ${a} meteors in 15 minutes. What is the equivalent hourly rate?`,'Meteors per hour',4*a,`${a} × 60 ÷ 15`,skyField(a)),
        Q(`The camera ran for ${b+c} hours. Clouds blocked ${c}. It saw ${a*b} meteors during the rest. Find the clear-hour rate.`,'Meteors per hour',a,
          `${a*b} ÷ (${b+c} − ${c})`,T('Use only clear-sky time for this rate.','Total h|Lost h|Count',[b+c,c,a*b]))
      ])
  ]);

  route('cosmology','Cosmology','Read the stretched fingerprints of ancient light and use a miniature expanding universe to trace their journey.',
    'Distinguish a wavelength shift from a distance or a velocity.',[
    L('Measure a redshift','Redshift compares the extra wavelength with the original lab wavelength. Multiply the ratio by a hundred for percent redshift.',
      (a,b,c)=>[
        Q(`A 500 nm line arrives at ${500+5*a} nm. By how many nanometers has it shifted?`,'Shift (nm)',5*a,`${500+5*a} − 500`,spectrum('500 nm',500+5*a+' nm')),
        Q(`A 400 nm line arrives at ${400+4*a} nm. What is the percent redshift?`,'Redshift (%)',a,
          `100 × (${400+4*a} − 400) ÷ 400`,spectrum('400 nm',400+4*a+' nm')),
        Q(`Light at ${100*c} nm stretches by ${a}%. Find the wavelength at our detector.`,'Wavelength (nm)',c*(100+a),
          `${100*c} × (100 + ${a}) ÷ 100`,spectrum(100*c+' nm','?'))
      ]),
    L('Stretch a cosmic ruler','Between two points moving with a uniform expansion, the distance scales with the universe’s scale factor. These are model distances.',
      (a,b,c)=>[
        Q(`The model expands by a factor of ${b}. Two markers were ${a} units apart. What is their new separation?`,'New separation',a*b,`${a} × ${b}`,
          T('The space between every pair grows by the same factor.','Before|Factor|After',[a,b,'?'])),
        Q(`Markers now sit ${a*b} units apart after a ${b}× expansion. How far apart were they?`,'Original separation',a,`${a*b} ÷ ${b}`,
          T('Undo the stretch to look back.','Before|Factor|After',['?',b,a*b])),
        Q(`A separation grows from ${b} to ${a*b} units. During the same expansion, what happens to a separation of ${c} units? Give its final size.`,'New separation',a*c,
          `${a*b} ÷ ${b} × ${c}`,T('Infer the factor from the first pair.','Pair|Before|After',['A',b,a*b],['B',c,'?']))
      ]),
    L('Fit a local expansion law','In this nearby-galaxy model, recession speed equals distance times a fixed rate. Ignore local motions and use the given rate.',
      (a,b,c)=>[
        Q(`Use 70 km/s per megaparsec. What is the recession speed at ${a} megaparsecs?`,'Speed (km/s)',70*a,`70 × ${a}`,galaxy(c)),
        Q(`A galaxy recedes at ${70*a} km/s. Our model uses 70 km/s per megaparsec. Find its distance.`,'Megaparsecs',a,
          `${70*a} ÷ 70`,T('Speed divided by rate gives distance.','Speed|Rate|Distance',[70*a,70,'?'])),
        Q(`A galaxy at ${a} megaparsecs recedes at ${a*(60+b)} km/s. Use the same linear law to predict the speed at ${a+c} megaparsecs.`,'Speed (km/s)',(60+b)*(a+c),
          `${a*(60+b)} ÷ ${a} × ${a+c}`,T('Calibrate the rate from the first galaxy.','Galaxy|Distance|Speed',['A',a,a*(60+b)],['B',a+c,'?']))
      ]),
    L('Compare arrival times','Use lookback time, the elapsed time between emission and today. Subtract it from today’s age in this idealized history.',
      (a,b,c)=>[
        Q(`Our simulation is 15 billion years old. We look back ${a} billion years. What was its age then in billions of years?`,'Billion years',15-a,
          `15 − ${a}`,timeline('then','today','Subtract the time in transit from the current age.')),
        Q(`A flash happened at age ${a} billion years in a model now ${a+b} billion years old. What is the lookback time?`,'Billion years',b,
          `${a+b} − ${a}`,timeline(a+' Gyr',a+b+' Gyr','A billion years is one gigayear.')),
        Q(`Two signals arrive together. Their lookback times are ${a+b} and ${a} billion years. By how many billion years did the earlier emission precede the later one?`,'Billion years',b,
          `${a+b} − ${a}`,columns('The longer journey began earlier.',['A','B'],a+b,a,' Gyr'))
      ]),
    L('Dilute the markers','When a cube grows uniformly, volume changes with the cube of its side factor. If the marker count is fixed, density falls by that same factor.',
      (a,b,c)=>[
        Q(`Each edge of a model cube grows by a factor of ${c}. By what factor does the volume grow?`,'Volume factor',c**3,`${c}³`,skyField(a)),
        Q(`A cube holding a fixed set of markers expands ${c} times along each side. Density was ${a*c**3} markers per unit volume. What is it now?`,'New density',a,
          `${a*c**3} ÷ ${c}³`,T('The same markers occupy more space.','Old|Side gain|New',[a*c**3,c,'?'])),
        Q(`A box starts with volume ${b} and holds ${a*b*c**3} markers. All lengths increase by a factor of ${c}. Find the new number per unit volume.`,'New density',a,
          `${a*b*c**3} ÷ (${b} × ${c}³)`,T('Find the expanded volume before dividing.','Volume|Count|Factor',[b,a*b*c**3,c]))
      ]),
    L('Cool the background','As a model universe expands, the temperature of freely traveling thermal radiation in kelvin falls in inverse proportion to the scale factor.',
      (a,b,c)=>[
        Q(`Radiation starts at ${a*b} K. Distances grow by a factor of ${b}. Find the new temperature.`,'Temperature (K)',a,
          `${a*b} ÷ ${b}`,T('The expansion stretches the light and cools the radiation.','Before|Factor|After',[a*b,b,'?'])),
        Q(`Light now at ${a} K has stretched by a factor of ${c}. What temperature did it start at?`,'Temperature (K)',a*c,
          `${a} × ${c}`,T('Undo the cooling.','Before|Factor|After',['?',c,a])),
        Q(`In two successive steps the scale grows by factors ${b} and ${c}. The radiation starts at ${a*b*c} K. What is its final temperature?`,'Temperature (K)',a,
          `${a*b*c} ÷ (${b} × ${c})`,T('Divide by each factor in turn.','Start|First|Second',[a*b*c,b,c]))
      ])
  ]);

  function atom(shells){
    return model('Layered atom','The shells show energy levels, not electron paths.',s=>{
      ball(s,0,0,0,.36,'amber');
      for(let i=1;i<=shells;i++)ball(s,0,0,0,.46+1.61*i/shells,'cyan',.045);
    },2.7);
  }
  function levels(lo,hi,up){
    return art('An arrow links the two levels involved in this transition.',
      line(3,1.5,13,1.5,'cyan'),line(3,6.5,13,6.5,'cyan'),
      line(8,up?1.5:6.5,8,up?6.5:1.5,'amber',2.5,{arrow:true}),
      txt(16,1.5,lo),txt(16,6.5,hi),txt(10,4,'?','lime'));
  }
  function spinAxis(angle){
    return model('Spin filter','Gold is the prepared axis. Cyan is the test axis.',s=>{
      ball(s,0,0,0,1.4,'blue',.11);
      for(const k of [0,1,2])ring(s,1.4,0,'slate',k*Math.PI/4);
      s.arrow([0,0,0],[0,0,2],{color:'amber'});
      const t=angle*Math.PI/180;
      s.arrow([0,0,0],[2*sin(t),0,2*cos(t)],{color:'cyan'});
    },2.54,.22);
  }
  const split=(left,right)=>art('The beam reaches one of the two output ports.',
    line(1.1,4,9,4,'ink',2,{arrow:true}),dot(9,4),
    line(9,4,14,6.3,'cyan',2,{arrow:true}),line(9,4,14,1.7,'amber',2,{arrow:true}),
    txt(5,5,'in'),txt(16.5,6.3,left,'cyan'),txt(16.5,1.7,right,'amber'));
  route('atoms','Atoms','Read the identification tags on a box of virtual atoms. Match charges and predict the light each atom can emit.',
    'Balance counts of particles and follow discrete changes in energy.',[
    L('Build a neutral atom','Protons carry positive charge and electrons negative charge. A neutral atom has equal numbers. Neutrons carry no charge.',
      (a,b,c)=>[
        Q(`A neutral atom has ${a} protons. How many electrons?`,'Electrons',a,`${a} − 0`,
          T('The positive and negative charges cancel.','Protons|Net|Electrons',[a,0,'?'])),
        Q(`An atom starts neutral with ${a} protons, then loses ${c>2?'2 electrons':'1 electron'}. How many electrons remain?`,'Electrons',a-(c>2?2:1),
          `${a} − ${c>2?2:1}`,atom(c)),
        Q(`Our positive ion has ${a} electrons and a charge of +${b} in elementary units. How many protons?`,'Protons',a+b,
          `${a} + ${b}`,T('A positive ion has more protons than electrons.','Electrons|Charge|Protons',[a,'+'+b,'?']))
      ]),
    L('Read an isotope tag','The mass number counts the protons and neutrons in the nucleus. Atoms of the same element can have different neutron counts.',
      (a,b,c)=>[
        Q(`A model nucleus has ${a} protons and ${a+c} neutrons. What mass number goes on its tag?`,'Mass number',2*a+c,
          `${a} + ${a+c}`,T('Both groups contribute to the mass number.','Protons|Neutrons|Tag',[a,a+c,'?'])),
        Q(`The tag reads ${2*a+c}. We count ${a} protons. How many neutrons?`,'Neutrons',a+c,
          `${2*a+c} − ${a}`,T('Take the protons out of the total.','Tag|Protons|Neutrons',[2*a+c,a,'?'])),
        Q(`Two isotopes have ${a} protons each. Their mass numbers are ${2*a} and ${2*a+b}. How many extra neutrons does the heavier one have?`,'Extra neutrons',b,
          `(${2*a+b} − ${a}) − (${2*a} − ${a})`,columns('Same proton count. The difference is in neutrons.',['Light','Heavy'],2*a,2*a+b,''))
      ]),
    L('Climb an energy ladder','Our model atom can take only certain energies. For a single transition it must absorb just the difference between the upper and lower levels.',
      (a,b,c)=>[
        Q(`An atom rises from ${a} to ${a+b} energy units. What energy does it absorb?`,'Energy units',b,
          `${a+b} − ${a}`,levels(a,a+b,true)),
        Q(`An atom starts at ${b} energy units and absorbs a photon of ${a} units. Which energy does it reach?`,'Energy units',a+b,
          `${b} + ${a}`,levels(b,'?',true)),
        Q(`A model atom absorbs ${c} identical photons in succession, one per step, to climb from ${b} to ${b+a*c}. How much energy per photon?`,'Energy units',a,
          `(${b+a*c} − ${b}) ÷ ${c}`,energy(c+1))
      ]),
    L('Count emitted light','A downward transition releases energy. For a sequence of steps, the losses add up to the difference between the endpoints.',
      (a,b,c)=>[
        Q(`A jump from ${a+b} units down to ${b} produces one photon. How much energy does it carry?`,'Energy units',a,
          `${a+b} − ${b}`,levels(b,a+b,false)),
        Q(`An atom starts at ${a+b} and emits a photon carrying ${a} units. Find its final energy.`,'Energy units',b,
          `${a+b} − ${a}`,levels('?',a+b,false)),
        Q(`An atom falls from ${a+b+c} to ${c} units through an extra level. Its first photon carries ${a}. How much does the second carry?`,'Energy units',b,
          `${a+b+c} − ${c} − ${a}`,T('The photons share the full drop.','Start|End|First',[a+b+c,c,a]))
      ]),
    L('Make a spectral fingerprint','Suppose every upper level can emit to every lower one and each gap has a different energy. Count each pair once.',
      (a,b,c)=>{
        const n=b+1;
        return [
          Q(`A model has ${n} levels. How many different lower destinations can the highest level reach directly?`,'Destinations',n-1,
            `${n} − 1`,energy(n)),
          Q(`With ${n} levels and all downward transitions allowed, how many different pairs are there? Use levels × (levels − 1) ÷ 2.`,'Pairs',n*(n-1)/2,
            `${n} × (${n} − 1) ÷ 2`,energy(n)),
          Q(`We add a new upper level to ${a} existing levels. It can reach all except ${c>2?2:1} of them. How many new emission lines can it add?`,'New lines',a-(c>2?2:1),
            `${a} − ${c>2?2:1}`,T('Only transitions out of the new level are added.','Old levels|Forbidden|New lines',[a,c>2?2:1,'?']))
        ];
      }),
    L('Average a mixed sample','Count how many atoms occupy each energy level. Multiply counts by energies, add those contributions and divide by the total number of atoms.',
      (a,b,c)=>[
        Q(`Each of ${a} atoms holds ${b} energy units. What is the total?`,'Energy units',a*b,
          `${a} × ${b}`,T('Each atom contributes the same amount.','Count|Each|Total',[a,b,'?'])),
        Q(`Equal groups hold ${a} and ${a+2*b} units per atom. Find the mean energy of one atom.`,'Energy units',a+b,
          `(${a} + ${a+2*b}) ÷ 2`,columns('Both groups contribute equally to the mean.',['Low','High'],a,a+2*b,'')),
        Q(`We have ${c} atoms at ${a+3*b} units and ${2*c} at ${a}. What is the average energy per atom?`,'Energy units',a+b,
          `(${c} × ${a+3*b} + ${2*c} × ${a}) ÷ (${c} + ${2*c})`,T('The lower level contains twice as many atoms.','Level|Atoms|Energy',['High',c,a+3*b],['Low',2*c,a]))
      ])
  ]);

  route('spin','Spin lab','Rotate an ideal spin filter. A beam that once went entirely one way now splits between two detectors.',
    'Distinguish an expected count from an individual spin measurement.',[
    L('Read the two ports','Each detected spin lands at exactly one port. In this ideal lab none are lost. Both counts together equal the incoming count.',
      (a,b,c)=>[
        Q(`The upper port counts ${a} spins and the lower counts ${b}. How many came in?`,'Spins',a+b,`${a} + ${b}`,split(a,b)),
        Q(`Of ${a+b} spins, ${b} went up. How many went down?`,'Down',a,`${a+b} − ${b}`,split(b,'?')),
        Q(`In ${a*10} trials the up port gets ${b*10}%. How many go down?`,'Down',a*(10-b),
          `${a*10} × (100 − ${b*10}) ÷ 100`,split(b*10+'%','?'))
      ]),
    L('Turn the analyzer','For a spin-half particle prepared up, testing along a perpendicular axis gives equal chances at both ports. This predicts an average over many shots.',
      (a,b,c)=>[
        Q(`A perpendicular test gives equal chances. In ${2*a} shots, how many up results do we expect?`,'Expected up',a,
          `${2*a} ÷ 2`,spinAxis(90)),
        Q(`A perpendicular analyzer predicts ${b*10} up results on average. With equal chances, how many particles enter?`,'Particles',b*20,
          `2 × ${b*10}`,spinAxis(90)),
        Q(`We send ${4*a} up spins through a perpendicular test, keep only up, then test on the original axis and keep up again. Expected survivors?`,'Expected survivors',a,
          `${4*a} ÷ 2 ÷ 2`,spinAxis(90))
      ]),
    L('Set a tilted filter','For an up preparation, the chance of up along a tilted axis is the square of the cosine of half the angle. Use the supplied probabilities.',
      (a,b,c,d)=>{
        const angle=d%2?60:120,p=angle===60?75:25;
        return [
          Q(`At ${angle}° the up chance is ${p}%. How many up results are expected from ${4*a} shots?`,'Expected up',a*p/25,
            `${4*a} × ${p} ÷ 100`,spinAxis(angle)),
          Q(`The up chance is ${p}% at ${angle}°. How many down results are expected from ${4*b} shots?`,'Expected down',b*(100-p)/25,
            `${4*b} × (100 − ${p}) ÷ 100`,spinAxis(angle)),
          Q(`A filter at ${angle}° keeps ${p}% on average. A second filter keeps half of those. Starting with ${8*a} shots, how many should reach the end on average?`,'Expected count',a*p/25,
            `${8*a} × ${p} ÷ 100 ÷ 2`,spinAxis(angle))
        ];
      }),
    L('Read a signed score','We score up as plus one and down as minus one. Add one point for each up result and subtract one for each down result.',
      (a,b,c)=>[
        Q(`We get ${a+b} up and ${b} down results. Score +1 for up and −1 for down. What is the total?`,'Score',a,`${a+b} − ${b}`,split(a+b,b)),
        Q(`Up scores +1, down scores −1. There are ${b} up and ${a+b} down. What is the signed total?`,'Score',-a,
          `${b} − ${a+b}`,split(b,a+b)),
        Q(`In 20 trials we count ${10+c} up and ${10-c} down. With scores +1 and −1, what is the mean score?`,'Mean score',c/10,
          `(${10+c} − ${10-c}) ÷ 20`,split(10+c,10-c))
      ]),
    L('Select a sub-beam','A filter discards one output. When the next filter tests the selected particles, its input is only the count that survived.',
      (a,b,c)=>[
        Q(`Select up after ${a} up and ${b} down detections. How many particles are discarded?`,'Discarded',b,
          `${a} + ${b} − ${a}`,split(a,b)),
        Q(`Of ${a+b} spins, ${b} went down. We keep only up and test along the identical axis again without disturbance. How many up results now?`,'Up results',a,
          `${a+b} − ${b}`,spinAxis(0)),
        Q(`A filter passes ${c*10}% of ${a*10} trials. A second test passes all but ${b>4?4:b} of those. How many survive?`,'Survivors',a*c-Math.min(b,4),
          `${a*10} × ${c*10} ÷ 100 − ${Math.min(b,4)}`,T('The second test receives the selected group.','Input|Pass|Then lose',[a*10,c*10+'%',Math.min(b,4)]))
      ]),
    L('Compare with a prediction','Subtract the expected count from the actual one. Random samples can differ from the expected count, even with a well-aligned analyzer.',
      (a,b,c)=>[
        Q(`We expect ${a} up but record ${a+b}. By how many did the count exceed expectation?`,'Excess',b,`${a+b} − ${a}`,
          columns('The bright bar is the observed count.',['Expected','Actual'],a,a+b,'')),
        Q(`The test is evenly split in theory. In ${a*20} shots we see ${a*10-b} up. How many fewer than expected?`,'Shortfall',b,
          `${a*20} ÷ 2 − ${a*10-b}`,T('An equal chance means half on average.','Shots|Seen up|Gap',[a*20,a*10-b,'?'])),
        Q(`We expect 25% up in ${4*a} shots and observe ${a+c} up. What is observed minus expected?`,'Difference',c,
          `${a+c} − ${4*a} × 25 ÷ 100`,T('Find the predicted number before comparing.','Shots|Rate|Seen',[4*a,'25%',a+c]))
      ])
  ]);

  route('tunnel','Tunneling','Mira has a detector beyond a tiny barrier. Even with too little energy to cross classically, some particles reach the other side.',
    'Use counts to estimate transmission and explore a simplified decay model.',[
    L('See beyond the barrier','Transmission is the fraction of incoming particles detected beyond the barrier in an ideal experiment. Individual outcomes are uncertain.',
      (a,b,c)=>[
        Q(`Out of 100 particles, ${b} reach the far side. Estimate the transmission percentage.`,'Transmission (%)',b,
          `100 × ${b} ÷ 100`,barrier(c)),
        Q(`Of ${100*a} particles we count ${a*b} beyond the barrier. Estimate transmission as a percent.`,'Transmission (%)',b,
          `100 × ${a*b} ÷ ${100*a}`,barrier(a/2)),
        Q(`Transmission is ${c}% on average. How many crossings do we expect over ${b} batches of ${100*a} particles?`,'Expected crossings',a*b*c,
          `${b} × ${100*a} × ${c} ÷ 100`,T('Apply the chance to every incoming particle.','Batches|Size|Pass',[b,a*100,c+'%']))
      ]),
    L('Account for reflection','Use a lossless barrier with only transmission and reflection. Their probabilities add to one, and their counts add to the incident count.',
      (a,b,c)=>[
        Q(`A barrier transmits ${a}% of the beam. What percentage reflects if none is absorbed?`,'Reflected (%)',100-a,
          `100 − ${a}`,split(a+'%','?')),
        Q(`We count ${a*10} reflected particles and ${b} transmitted particles. How many arrived at the barrier?`,'Incident count',a*10+b,
          `${a*10} + ${b}`,split(a*10,b)),
        Q(`In a lossless test, ${a*100} particles arrive. We expect ${b}% to cross. How many reflections do we expect?`,'Expected reflections',a*(100-b),
          `${a*100} × (100 − ${b}) ÷ 100`,barrier(c))
      ]),
    L('Widen the barrier','For these virtual samples, adding one thickness step halves the transmission rate. This is a simplified example of exponential decay.',
      (a,b,c)=>[
        Q(`Transmission is ${2*a}%. One extra thickness step halves it. What is the new percent?`,'Transmission (%)',a,
          `${2*a} ÷ 2`,barrier(c)),
        Q(`Transmission after adding two equal thickness steps is ${b}%. Each step halves it. What was the starting percent?`,'Original (%)',4*b,
          `${b} × 2 × 2`,T('Work backward by doubling twice.','Before|Steps|After',['?',2,b+'%'])),
        Q(`A beam would give ${a*2**c} expected crossings. Each of ${c} extra steps halves the expectation. How many crossings now?`,'Expected crossings',a,
          `${a*2**c} ÷ 2^${c}`,barrier(c))
      ]),
    L('Correct the counter','A detector can miss arrivals. Multiply the actual crossings by detection efficiency to predict the recorded count.',
      (a,b,c)=>[
        Q(`Of ${a*10} arrivals, ${b*10}% are registered. How many readings?`,'Readings',a*b,
          `${a*10} × ${b*10} ÷ 100`,T('The detector records only part of the transmitted beam.','Across|Capture|Seen',[10*a,10*b+'%','?'])),
        Q(`Our counter registers ${a*b} events, exactly ${b*10}% of arrivals. How many crossed?`,'Arrivals',a*10,
          `${a*b} × 100 ÷ ${b*10}`,T('Undo the detection fraction.','Across|Capture|Seen',['?',10*b+'%',a*b])),
        Q(`Of ${100*a} launched, ${b}% cross and half of those register. What is the expected number of readings?`,'Expected readings',a*b/2,
          `${100*a} × ${b} ÷ 100 ÷ 2`,T('Apply transmission first and efficiency second.','Sent|Pass|Detect',[a*100,b+'%','50%']))
      ]),
    L('Scan a surface','In our simulated microscope a closer tip gives more current. Compare each reading with a reference, using the supplied scale.',
      (a,b,c)=>[
        Q(`The tip draws ${a*b} current units over a bump. The flat reference gives ${a}. How many times as high is the bump reading?`,'Current ratio',b,`${a*b} ÷ ${a}`,
          columns('The current ratio compares two positions of the tip.',['Bump','Flat'],a*b,a,'')),
        Q(`The tip starts at ${a*4} units. Each step away halves the current. After two steps, what does it read?`,'Current units',a,`${a*4} ÷ 2 ÷ 2`,barrier(3)),
        Q(`Starting at ${b} units, move one step closer to double the current. Then subtract ${c>2?'2 units':'1 unit'} of instrument offset. What remains?`,'Corrected units',2*b-(c>2?2:1),
          `2 × ${b} − ${c>2?2:1}`,T('Apply the instrument correction after moving.','Start|Factor|Offset',[b,'2×',c>2?2:1]))
      ]),
    L('Run parallel beams','Independent groups can see different barriers. Add expected crossing counts from the groups, even when the two transmission rates differ.',
      (a,b,c)=>[
        Q(`The first beam gives ${a} expected crossings and the second gives ${b}. What is the expected total?`,'Expected crossings',a+b,
          `${a} + ${b}`,columns('Each bar shows an expected count.',['Beam A','Beam B'],a,b,'')),
        Q(`We expect ${a+b} crossings. Beam A supplies ${b}. How many should beam B supply?`,'Beam B',a,`${a+b} − ${b}`,
          T('Both expected counts add to the total.','Total|Beam A|Beam B',[a+b,b,'?'])),
        Q(`Two beams of ${a*100} particles each see different barriers. Transmission rates are ${b}% and ${b+c}%. Find the total expected crossings.`,'Expected crossings',a*(2*b+c),
          `${a*100} × (${b} + ${b+c}) ÷ 100`,T('Both beams start with the same number of particles.','Beam|Count|Chance',['A',100*a,b+'%'],['B',100*a,b+c+'%']))
      ])
  ]);

  route('pairs','Quantum pairs','The left and right labs keep separate logs. Bring them together to see a pattern no single detector could reveal.',
    'Compare joint and individual counts without mistaking correlation for communication.',[
    L('Match a pair','Compare two entries from the same trial. Equal bits are matches. Different bits are mismatches. This count alone cannot prove entanglement.',
      (a,b,c)=>[
        Q(`We log ${a} pairs with two zeros and ${b} with two ones. How many matching pairs is that?`,'Matches',a+b,`${a} + ${b}`,pair(c)),
        Q(`Among ${a+b} pairs, ${b} disagree. How many match?`,'Matches',a,
          `${a+b} − ${b}`,T('Each pair either matches or differs.','Pairs|Different|Same',[a+b,b,'?'])),
        Q(`We record ${a*b} pairs of zeros and ${a*(10-b)} pairs of ones among ${a*20} trials. The rest disagree. How many disagree?`,'Mismatches',a*10,
          `${a*20} − ${a*b} − ${a*(10-b)}`,T('Subtract both matching categories.','All|Both zero|Both one',[20*a,a*b,a*(10-b)]))
      ]),
    L('Read one side','A marginal count ignores the partner’s result. Add every row in which the detector of interest reports the chosen bit.',
      (a,b,c)=>[
        Q(`The left detector reads zero with a right zero ${a} times and with a right one ${b} times. How many left zeros?`,'Left zeros',a+b,`${a} + ${b}`,
          T('The right-hand result can be either bit.','Left|Right|Count',[0,0,a],[0,1,b])),
        Q(`Of ${a+b} pairs the right side records zero ${a} times. How often did it record one?`,'Right ones',b,`${a+b} − ${a}`,
          split(a,'?')),
        Q(`The counts for left-right outcomes 00, 01, 10, 11 are ${a}, ${b}, ${c} and ${a+b}. How many right ones?`,'Right ones',a+2*b,
          `${b} + ${a+b}`,T('The second digit is the right side.','Left|Right 0|Right 1',[0,a,b],[1,c,a+b]))
      ]),
    L('Test perfect agreement','Our chosen entangled state gives equal random bits when both sides use the same standard basis. Each side alone is evenly split on average.',
      (a,b,c)=>[
        Q(`An ideal pair always agrees in this test. We collect ${a*10} pairs. How many matches?`,'Matches',10*a,
          `${10*a} × 1`,pair(c)),
        Q(`In an ideal matched state both bits are random and equal. In ${2*a} pairs, how many double ones are expected?`,'Expected double ones',a,
          `${2*a} ÷ 2`,pair(c)),
        Q(`Our ideal state gives matching fair bits. From ${4*a} pairs we keep the double zeros and use half of those for calibration. How many remain on average?`,'Expected remainder',a,
          `${4*a} ÷ 2 ÷ 2`,T('First select one outcome, then reserve half of it.','Pairs|Double zero|Use',[4*a,'50%','50%']))
      ]),
    L('Swap the coding','If one detector swaps the labels zero and one, a match becomes a mismatch and a mismatch becomes a match.',
      (a,b,c)=>[
        Q(`A test gives ${a} pairs with opposite bits. We flip every right bit. How many of those pairs now match?`,'Matches',a,`${a} × 1`,pair(c,true)),
        Q(`Out of ${a+b} pairs, ${a} matched before a right-side flip. How many match afterward?`,'Matches',b,
          `${a+b} − ${a}`,T('Swap just one side to reverse agreement.','Pairs|Matched|After',[a+b,a,'?'])),
        Q(`We log ${a+b} pairs, including ${b} disagreements. Both detectors swap their labels. How many pairs agree after both swaps?`,'Matches',a,
          `${a+b} − ${b}`,T('Flipping both labels preserves agreement.','Pairs|Different|Match',[a+b,b,'?']))
      ]),
    L('Select the comparison group','For a conditional percentage, divide by the number passing the condition. The original sample can be larger.',
      (a,b,c)=>[
        Q(`We keep the ${10*a} pairs with left zero. Of those, ${a*b} also show right zero. What percent of the kept pairs match?`,'Matches (%)',10*b,
          `100 × ${a*b} ÷ ${10*a}`,T('Only pairs with a left zero are in this group.','Kept|Match|Percent',[10*a,a*b,'?'])),
        Q(`There are ${a*10} left ones. In ${10*b}% of these the right side is zero. How many left-one right-zero pairs?`,'Pairs',a*b,
          `${10*a} × ${10*b} ÷ 100`,T('Apply the rate within the selected group.','Left one|Rate|Count',[10*a,10*b+'%','?'])),
        Q(`From ${a*10+c} pairs, ${c} have left one. The rest have left zero. Among the left zeros we see ${a*b} matches. Find the match percentage among left zeros.`,'Matches (%)',10*b,
          `100 × ${a*b} ÷ (${a*10+c} − ${c})`,T('Build the denominator by removing the other group.','All|Left one|Both zero',[10*a+c,c,a*b]))
      ]),
    L('Score a correlation','Score an agreeing pair as plus one and a disagreeing pair as minus one. The mean score ranges from minus one to plus one.',
      (a,b,c)=>[
        Q(`Score +1 for a match and −1 for a mismatch. We get ${a+b} matches and ${b} mismatches. Find the total.`,'Score',a,
          `${a+b} − ${b}`,columns('Subtract the count of mismatches.',['Same','Different'],a+b,b,'')),
        Q(`We see ${10-b} matches and ${10+b} mismatches. Use +1 and −1. What is the mean score over 20 pairs?`,'Mean',-b/10,
          `(${10-b} − ${10+b}) ÷ 20`,columns('A negative average means disagreements dominate.',['Same','Different'],10-b,10+b,'')),
        Q(`Our 20 pairs have mean agreement score ${b/10}, with +1 for same and −1 for different. How many matches?`,'Matches',10+b,
          `(20 + 20 × ${b/10}) ÷ 2`,T('Add the total score to the pair count, then halve.','Pairs|Mean|Same',[20,b/10,'?']))
      ])
  ]);

  function ripple(count){
    return model('Wavelength','Shorter waves fit more cycles into a fixed length.',s=>{
      const at=i=>[i/24-2.4,0,.66*sin(i*tau*count/116)];
      s.line([-2.4,0,0],[2.43,0,0],{color:'muted'});
      for(let i=0;i<116;i++)s.line(at(i),at(i+1),{color:'cyan',width:2,segments:1});
    },2.89,.23);
  }
  route('spectra','Light spectra','Pass starlight through a spectrograph. Work out what the gaps and spikes in a rainbow can reveal.',
    'Compare wavelengths, line spacing and the resolution of a spectrograph.',[
    L('Compare two colors','Visible red light has a longer wavelength than blue. Subtract the shorter wavelength from the longer one to compare them.',
      (a,b,c)=>[
        Q(`A blue line is at ${445+b} nm. A red one is at ${650+a} nm. How much longer is the red wavelength?`,'Difference (nm)',205+a-b,
          `${650+a} − ${445+b}`,columns('The longer wavelength lies toward red.',['Blue','Red'],445+b,650+a,' nm')),
        Q(`A red line is at ${640+a} nm. A blue line is ${190+b} nm shorter. Where is the blue line?`,'Wavelength (nm)',450+a-b,`${640+a} − ${190+b}`,ripple(b)),
        Q(`Two lines are at ${450+a} and ${650+a} nm. A third lies exactly midway in wavelength. Where is it?`,'Wavelength (nm)',550+a,
          `(${450+a} + ${650+a}) ÷ 2`,timeline(450+a+' nm',650+a+' nm','An equal wavelength step separates each pair.'))
      ]),
    L('Calibrate a rainbow','Use the difference between two known wavelengths and divide by their pixel separation. This detector has a uniform scale.',
      (a,b,c)=>[
        Q(`Two lines separated by ${a} pixels differ by ${a*b} nm. Find the scale in nm per pixel.`,'nm per pixel',b,
          `${a*b} ÷ ${a}`,T('Calibrate with the distance between known lines.','Gap|Pixels|Scale',[a*b+' nm',a,'?'])),
        Q(`Wavelength increases rightward by ${b} nm per pixel. A reference line is at 500 nm. Where is a line ${a} pixels to the right?`,'Wavelength (nm)',500+a*b,
          `500 + ${a} × ${b}`,timeline('500 nm','next line','Count pixel steps from the reference mark.')),
        Q(`Pixel ${c} reads 400 nm and pixel ${c+a} reads ${400+a*b} nm. How far above 400 nm is the reading at pixel ${c+2*a}?`,'Increase (nm)',2*a*b,
          `(${400+a*b} − 400) × (${c+2*a} − ${c}) ÷ (${c+a} − ${c})`,
          T('The third mark is two calibration gaps from the first.','Pixel|Wavelength',[c,400],[c+a,400+a*b],[c+2*a,'?']))
      ]),
    L('Read a dark line','Compare the light within the line with the nearby baseline. Subtract first to find how much of the beam was absorbed.',
      (a,b,c)=>[
        Q(`The baseline is ${10*a} units but the line gives ${10*a-b}. How many units were absorbed?`,'Units absorbed',b,
          `${10*a} − ${10*a-b}`,dip(10*a,10*a-b)),
        Q(`Of ${10*a} light units, a line absorbs ${10*b}%. How many units pass?`,'Light units',a*(10-b),
          `${10*a} × (100 − ${10*b}) ÷ 100`,dip(10*a,'?')),
        Q(`The line reads ${a*b} units against a baseline of ${10*a}. What percent of the original light is absorbed?`,'Absorbed (%)',100-10*b,
          `100 × (${10*a} − ${a*b}) ÷ ${10*a}`,dip(10*a,a*b))
      ]),
    L('Resolve paired lines','This mock instrument can separate peaks at least one resolution interval apart. Divide the spacing by the interval to count resolution elements.',
      (a,b,c)=>[
        Q(`Lines are ${a*b} nm apart and the detector resolves ${b} nm. How many resolution intervals span the gap?`,'Intervals',a,
          `${a*b} ÷ ${b}`,T('Each interval is the smallest separation in this model.','Gap|Interval|Steps',[a*b,b,'?'])),
        Q(`Two peaks lie at 600 and ${600+a*b} nm. The gap contains ${b} resolution intervals. What is one interval?`,'Interval (nm)',a,
          `(${600+a*b} − 600) ÷ ${b}`,timeline('600 nm',600+a*b+' nm','Divide the gap equally.')),
        Q(`A gap of ${a*b*c} nm spans ${a} old resolution intervals. The new interval is ${b} times smaller. How many new intervals span the same gap?`,'New intervals',a*b,
          `${a} × ${b}`,T('Narrower intervals fit more times.','Gap|Old count|Factor',[a*b*c,a,b]))
      ]),
    L('Match a line pattern','On a uniformly calibrated detector, adding the same offset to every line preserves the spacing between lines. This is an instrument shift.',
      (a,b,c)=>[
        Q(`A reference at 500 nm reads ${500+a} nm. Find the positive calibration offset.`,'Offset (nm)',a,
          `${500+a} − 500`,spectrum('500 nm',500+a+' nm')),
        Q(`The sensor reads ${600+a+b} nm. Each reading is ${b} nm too high. What is the corrected line position?`,'Wavelength (nm)',600+a,
          `${600+a+b} − ${b}`,spectrum('?',600+a+b+' nm')),
        Q(`A 400 nm reference reads ${400+b} nm. A second line reads ${500+a+b} nm. Correct it using the same added offset.`,'Wavelength (nm)',500+a,
          `${500+a+b} − (${400+b} − 400)`,T('Both wavelengths have the same measurement offset.','Line|True|Read',['A',400,400+b],['B','?',500+a+b]))
      ]),
    L('Rebuild a rainbow','A spectrograph separates a beam into wavelength bins. Add nonoverlapping bin counts to recover the number detected in the full band.',
      (a,b,c)=>[
        Q(`The blue band contains ${a} photons and the red band ${b}. No other photons arrived. How many in all?`,'Photons',a+b,
          `${a} + ${b}`,columns('Each photon falls in exactly one band.',['Blue','Red'],a,b,'')),
        Q(`Of ${a+b+c} photons, ${a} were blue and ${b} green. The rest were red. How many red photons?`,'Red photons',c,
          `${a+b+c} − ${a} − ${b}`,T('Subtract the known bands from the full count.','Total|Blue|Green',[a+b+c,a,b])),
        Q(`A sample contains ${a*b} blue photons and ${a*(10-b)} red photons. What percent are blue?`,'Blue (%)',10*b,
          `100 × ${a*b} ÷ (${a*b} + ${a*(10-b)})`,columns('The denominator includes both colors.',['Blue','Red'],a*b,a*(10-b),''))
      ])
  ]);
})(window);
