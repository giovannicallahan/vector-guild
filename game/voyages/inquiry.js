/* Probability, measurement, relativity and computational thinking.
   Questions are self-contained for rematches and mixed review. Generated
   examples have independent inputs and never return the live answer. */
(function(w){
  'use strict';
  const routes=w.MCVoyages ||= {};
  function route(id,name,brief,goal,lessons){routes[id]={name,brief,goal,lessons}}
  const many=(n,f)=>Array.from({length:n},(_,k)=>f(k));
  const pretty=x=>+x.toFixed(6);
  function Q(prompt,label,answer,work,graphic){
    const q={prompt,label,answer:pretty(answer),solution:work+' = '+pretty(answer)+'.'};
    if(graphic.build)q.model=graphic;else q.pic=graphic;
    return q;
  }
  function L(title,tip,questions,givens=''){
    const make=(a,b,c,d,stage)=>({...questions(a,b,c,d)[stage],stage});
    const draw=(int,i)=>make(int(3,10),int(2,6),int(2,4),int(1,3),i);
    function exampleFor(task){
      for(let j=0;j<8;j++){
        const e=make(3+(j*3)%8,2+(j*2)%5,2+(j+1)%3,1+j%3,task.stage);
        if(e.prompt!==task.prompt&&e.answer!==task.answer)return e.prompt+' '+e.solution;
      }
      return tip;
    }
    return {title,tip,givens,draw,exampleFor,example:exampleFor({stage:0})};
  }
  const T=(say,cols,...rows)=>({type:'table',say,head:cols.split('|'),
    rows:rows.map(r=>r.map(x=>x==='?'?{s:'?',color:'lime',fill:'lime'}:String(x)))});
  const link=(from,to,title='Track the change from left to right.')=>({
    type:'draw',say:title,x:[0,20],y:[0,8],items:[
      {seg:[3,4,17,4],arrow:true,color:'cyan',width:2.4},
      {pt:[3,4],color:'amber',r:5},{pt:[17,4],color:'cyan',r:5},
      {text:[3,2.25],label:String(from),color:'ink'},{text:[17,2.25],label:String(to),color:'ink'},
      {text:[10,5.5],label:'?',color:'lime'}]});
  const model=(title,say,build,radius=3.15,pitch=.47,yaw=.51)=>({title,say,view:{yaw,pitch,center:[0,0,0],radius},build});
  const beam=(s,a,b,color='cyan',width=2)=>s.line(a,b,{color,width,segments:1});
  function steps(right,left){
    return model('Footprints','The two colours mark opposing steps.',s=>{
      for(const [j,n] of [right,left].entries()){
        const k=j?-1:1,col=j?'amber':'cyan';
        const y=j?-.62:.62;
        for(let i=0;i<n;i++){
          const x=k*((i+.5)*4.1/Math.max(right,left)-2.05),d=1.55/Math.max(right,left);
          s.box([x-d,y-.24,-.12],[x+d,y+.24,.12],{color:col,alpha:.82});
        }
        s.arrow([-k*1.7,y,.54],[k*1.7,y,.54],{color:col,head:6,width:2});
      }
    });
  }
  function tree(levels,copies=2,say='Each level repeats the same branching rule.'){
    return model('Choice tree',say,s=>{
      // Keep siblings in separate columns at the home angle. The depth
      // stagger shows the forks when the player turns the model sideways.
      function stem(parent,index,level){
        const count=copies**level,span=5.7/count;
        for(let j=0;j<copies;j++){
          const k=index*copies+j,x=span*(k+.5-count/2);
          const y=.3*parent[1]+(j/(copies-1)-.5)*Math.min(1.35,span*1.7);
          const end=[x,y,-1.6+level*3.2/levels];
          beam(s,parent,end,level===levels?'amber':'cyan',count>32?1.2:1.8);
          if(count<=32)s.point(end,{size:count>16?1.5:2.6,color:'ivory'});
          if(level<levels)stem(end,k,level+1);
        }
      }
      const root=[0,0,-1.6];
      s.point(root,{size:4,color:'lime'});
      stem(root,0,1);
    },3.3,.15,-Math.PI/2);
  }
  function choices(n,r){
    let count=1;
    for(let i=1;i<=r;i++)count=count*(n-i+1)/i;
    return count;
  }
  route('walks','Random walks','Our survey rover takes one step at each flash. Left or right? Find its position, then predict a whole fleet.',
    'Tell one path apart from the many ways to reach its endpoint.',[
    L('Count a net movement','Call right positive. Opposite steps cancel, but both still add to distance.',(a,b,c)=>[
      Q(`From zero the rover steps right ${a+b} times and left ${b} times. Where does it finish?`,'Position',a,`${a+b} − ${b}`,steps(a+b,b)),
      Q(`The rover starts at ${a}. It steps left ${b} places and right ${c} places. What is its final position?`,'Position',a-b+c,`${a} − ${b} + ${c}`,steps(c,b)),
      Q(`Take ${a} steps right and ${b} left. Each step is ${c} m. How far did you travel in total, including the backtracking?`,'Total m',(a+b)*c,`(${a} + ${b}) × ${c}`,steps(a,b))
    ]),
    L('Count paths and places','Each new left or right choice doubles the paths. Endpoints are spaced two apart, from all left to all right.',(a,b,c)=>[
      Q(`There are ${b} left-or-right decisions. How many different ordered paths are possible?`,'Paths',2**b,`2 raised to ${b}`,tree(b)),
      Q(`Take exactly ${a} unit steps left or right from zero. How many different final positions are possible?`,'Positions',a+1,`From −${a} to ${a} by twos gives ${a} + 1`,link('left','right','Count reachable marks, including both extremes.')),
      Q(`Start with ${a} possible routes. Each can continue through ${c} more left-or-right decisions. How many full routes?`,'Paths',a*2**c,`${a} × ${2**c}`,tree(c,2,'Each starting route grows a tree like this one.'))
    ]),
    L('Recover the turns','Position = right steps − left steps. Add the total number of steps to get twice the number that went right.',(a,b,c)=>[
      Q(`Start at zero. Of ${a+b} unit steps, ${b} go right. Where do you finish?`,'Position',b-a,`2 × ${b} − ${a+b}`,T('The two counts add to the total.','Total|Right|Left',[a+b,b,'?'])),
      Q(`From zero, ${2*a+b} unit steps end at +${b}. How many went right?`,'Right steps',a+b,`(${2*a+b} + ${b}) ÷ 2`,link(0,'+'+b)),
      Q(`Start at ${c}. In ${a+2*b} unit steps finish at ${a+c}. How many went left?`,'Left steps',b,`(${a+2*b} − (${a+c} − ${c})) ÷ 2`,link(c,a+c))
    ]),
    L('Return to the beacon','To return to the start, pair each right with a left. After an odd number of steps at least one step is unpaired.',(a,b,c)=>[
      Q(`The rover returns to its start in ${2*a} unit steps. How many went left?`,'Left steps',a,`${2*a} ÷ 2`,link('start','start')),
      Q(`A rover went right ${a+b} times and left ${b} times. What is the fewest number of extra steps to return to its start?`,'Extra steps',a,`${a+b} − ${b}`,steps(a+b,b)),
      Q(`For return trips choose any positive whole step count up to ${2*a+1}. How many of those counts allow a return to zero?`,'Counts',a,`Only even counts. Round ${2*a+1} ÷ 2 down`,link('start','start','A returning route has no unpaired steps.'))
    ]),
    L('Count the ways back','Choose which slots go right. For two right steps among n, there are n × (n − 1) ordered picks. Divide by two to forget pick order.',(a,b,c)=>[
      Q(`Among ${a} steps exactly one is right. How many different paths have that tally?`,'Paths',a,`One choice per slot. 1 × ${a}`,link('start','end','The lone right step can be placed anywhere.')),
      Q(`Exactly two of ${a+c} steps go right. How many different paths have that tally?`,'Paths',choices(a+c,2),`${a+c} × ${a+c-1} ÷ 2`,T('The two picked slots have no order.','Slots|Right|Ways',[a+c,'two','?'])),
      Q(`A fair coin at each of ${b} steps chooses left or right. Each path is equally likely. How many paths have exactly two left steps?`,'Paths',choices(b,2),`${b} × ${b-1} ÷ 2`,tree(b))
    ]),
    L('Predict a drift','Each right step contributes +1, each left step −1. Average the signed motion using the two chances, then multiply by the step count.',(a,b,c)=>{
      const p=50+5*b;
      return [
        Q(`Each step goes right with ${p}% chance and left with ${100-p}%. What is the expected position after 100 unit steps starting at zero?`,'Mean position',2*p-100,`${p} − ${100-p}`,T('Weight the signed steps by these chances.','Right %|Left %',[p,100-p])),
        Q(`Each of ${a*10} steps has ${p}% chance right and the rest left. From zero, what is the mean final position?`,'Mean position',a*b,`${a*10} × (${p} − ${100-p}) ÷ 100`,T('A route can finish on either side of its mean.','Steps|Right %',[a*10,p])),
        Q(`The expected drift is ${b/10} m right per step. Our rover starts ${c} m right of the beacon. After ${a*10} steps, how many metres right of it on average?`,'Mean m',a*b+c,`${c} + ${a*10} × ${b/10}`,link(c+' m','?'))
      ];
    })
  ]);
  function clock(gamma=1){
    // The diagonal and mirror gap must stay in the ratio γ, even when a
    // high-speed clock has to be scaled down to fit the phone display.
    const ratio=Math.sqrt(gamma*gamma-1),gap=2.4/Math.max(1,ratio),dx=gap*ratio;
    const say=dx?'Moving mirrors at launch, reflection and return.':
      'The flash returns along the same path.';
    return model('Light clock',say,s=>{
      const z=gap/2,half=dx ? .55 : 1.08;
      const mirror=(x,side)=>{
        const h=z*side;
        const back=h+.12*side;
        s.box([x-half,-.38,Math.min(h,back)],[x+half,.38,Math.max(h,back)],{color:'blue',alpha:.72});
        beam(s,[x-half,-.38,h],[x+half,-.38,h],'ivory',1.5);
      };
      // Show each mirror at the instant the pulse reaches it.
      mirror(-dx,-1);
      mirror(0,1);
      if(dx){
        mirror(dx,-1);
        s.line([0,0,z],[0,0,-z],{color:'muted',dash:[3,3],segments:1});
        beam(s,[-dx,0,-z],[dx,0,-z],'muted',1);
      }
      const a=[-dx,0,-z],b=[0,0,z],c=[dx,0,-z];
      const pulse=(start,finish,color)=>{
        const mid=start.map((v,i)=>v+.65*(finish[i]-v));
        s.arrow(start,mid,{color,head:7,width:2.4});
        beam(s,mid,finish,color,2.4);
      };
      pulse(a,b,'amber');
      pulse(b,c,dx?'cyan':'amber');
    },3.05,.14,-Math.PI/2);
  }
  function train(f){
    return model('Same craft','Compare lengths along the line of motion.',s=>{
      for(const [i,k] of [1,1/f].entries()){
        const y=i?.73:-.73,x=1.83*k;
        s.box([-x,y-.28,-.28],[x,y+.28,.28],{color:i?'cyan':'amber',alpha:.78});
        const point=(v,u)=>[x+k*.52*v,y+.32*(1-v)*Math.cos(u),.32*(1-v)*Math.sin(u)];
        s.surface(point,{u:[0,1],v:[0,2*Math.PI],nu:5,nv:14,color:'ivory',strokeAlpha:.22});
      }
    });
  }
  route('relativity','Special relativity','Our shuttle passes a chain of synchronized station clocks. Compare their observations with the crew’s own clock.',
    'Keep distances and times in the correct frame on a constant-speed flight.',[
    L('Use a light-second','A light-second is the distance light travels in vacuum in one second. In those units light travels one unit per second.',(a,b,c)=>[
      Q(`A light pulse travels in vacuum for ${a} seconds. How many light-seconds does it cover?`,'Light-seconds',a,`${a} × 1`,link('send','receive')),
      Q(`Two stations are ${a*b} light-seconds apart at rest. What is the round trip time for light with an instant reflection?`,'Seconds',2*a*b,`2 × ${a*b}`,link('send','reflect')),
      Q(`For this estimate use 300,000 km per light-second. How many million km are ${10*b} light-seconds?`,'Million km',3*b,`${10*b} × 0.3`,T('Change the distance unit, keeping the same path.','Light-sec|Million km',[10*b,'?']))
    ]),
    L('Build a light clock','In the clock’s own frame a tick is the round trip between its mirrors. A light-microsecond is a distance. Ignore any delay at a mirror.',(a,b,c)=>[
      Q(`Mirrors are ${a} light-microseconds apart. How many microseconds does one full tick take in their rest frame?`,'Microseconds',2*a,`2 × ${a}`,clock()),
      Q(`One round trip takes ${b*2} microseconds in the clock’s rest frame. How many light-microseconds apart are its mirrors?`,'Mirror gap',b,`${b*2} ÷ 2`,clock()),
      Q(`The mirrors are ${a} light-microseconds apart. In the clock’s rest frame, how many microseconds do ${c} round trips take?`,'Microseconds',2*a*c,`${c} × 2 × ${a}`,clock())
    ]),
    L('Read two clocks','The ship’s proper time is read at one place on board. Synchronized station clocks measure a longer interval equal to the Lorentz factor γ times the ship time.',(a,b,c)=>[
      Q(`The crew times ${a} s aboard. The Lorentz factor is ${c}. How many station seconds pass?`,'Station s',a*c,`${a} × ${c}`,clock(c)),
      Q(`Station clocks measure ${a*b} s. The Lorentz factor is ${b}. How many seconds pass on board?`,'Ship s',a,`${a*b} ÷ ${b}`,clock(b)),
      Q(`The station measures ${a*c} s for a ship interval of ${a} s. Find the Lorentz factor. Assume steady motion.`,'Factor',c,`${a*c} ÷ ${a}`,T('Divide the longer interval by the proper time.','Station s|Ship s',[a*c,a]))
    ]),
    L('Measure a moving ship','Measure both ends at the same station time. The length along motion equals the rest length divided by the Lorentz factor. Width across it stays the same.',(a,b,c)=>[
      Q(`A ship is ${a*c} m long at rest. With a Lorentz factor of ${c}, how long is it in the station frame along its flight?`,'Length m',a,`${a*c} ÷ ${c}`,train(c)),
      Q(`The station measures a passing ship as ${a} m long. Its Lorentz factor is ${b}. How long is the ship in its rest frame?`,'Rest length m',a*b,`${a} × ${b}`,train(b)),
      Q(`A ship is ${a} m wide across its motion at rest. With a Lorentz factor of ${c}, what width does the station measure?`,'Width m',a,`Only the direction along motion contracts. Width in m`,train(c))
    ]),
    L('Plan a fast passage','In the stations’ frame, divide their separation by the speed. Then divide by γ to obtain the time aboard. For a speed of 0.6 c, γ is 1.25.',(a,b,c)=>[
      Q(`Two fixed stations are ${3*a} light-seconds apart. A ship travels at 0.6 light-seconds per second. How many station seconds does the trip take?`,'Station s',5*a,`${3*a} ÷ 0.6`,link('A','B')),
      Q(`A cruise at 0.6 c takes ${5*b} station seconds. With γ = 1.25, how many seconds does the crew age on this leg?`,'Ship s',4*b,`${5*b} ÷ 1.25`,clock(1.25)),
      Q(`Stations at rest are ${3*a} light-seconds apart. A ship crosses at 0.6 c with γ = 1.25. How many seconds pass on board?`,'Ship s',4*a,`${3*a} ÷ 0.6 ÷ 1.25`,train(1.25))
    ]),
    L('Catch a receding signal','For a steadily receding light source the ratio of received to emitted wavelength also stretches the pulse interval. Divide the emitted frequency by the ratio.',(a,b,c)=>[
      Q(`For a receding beacon, the wavelength ratio is ${c}. It sends one pulse every ${a} s on its clock. How many seconds between arrivals?`,'Seconds',a*c,`${a} × ${c}`,link('emit','receive')),
      Q(`A beacon emits light at ${a*b} MHz. The received wavelength is ${b} times as long. What frequency arrives in MHz?`,'MHz',a,`${a*b} ÷ ${b}`,link('short','long','A longer wavelength means fewer cycles per second.')),
      Q(`Pulse spacing at the receiver is ${a*c} s. The transmitter sends pulses ${a} s apart. If the emitted wavelength is ${b} m, find the received wavelength in metres.`,'Metres',c*b,`(${a*c} ÷ ${a}) × ${b}`,T('Time and wavelength share a stretch factor.','Received s|Sent s',[a*c,a]))
    ])
  ]);
  function crest(){
    return model('Traveling wave','A crest travels one wavelength in one cycle.',s=>{
      const point=t=>[4.4*t-2.2,0,.76*Math.sin(4*Math.PI*t)];
      beam(s,[-2.2,0,0],[2.2,0,0],'muted',1);
      for(let i=0;i<80;i++)beam(s,point(i/80),point((i+1)/80));
      for(const t of [.125,.625]){
        const p=point(t);
        s.point(p,{color:'amber',size:4});
        beam(s,p,[p[0],0,1.2],'amber',1);
      }
      s.arrow([-1.65,0,1.2],[.55,0,1.2],{color:'amber',head:6});
    },2.9,.28,-1.28);
  }
  function wave(lobes,closed=false,say='Each bulge on the string spans half a wavelength.'){
    const caption=closed?'Air moves freely at the open end.':say;
    return model(closed?'Air in a stopped pipe':'Fixed string',caption,s=>{
      const left=-2.14;
      if(closed){
        for(const z of [-.95,.95])beam(s,[left,0,z],[-left,0,z],'blue',2);
        s.box([left-.05,-.26,-.97],[left+.04,.26,.97],{color:'amber'});
      }else for(const x of [left,-left]){
        s.box([x-.08,-.14,-.34],[x+.08,.14,.34],{color:'blue'});
      }
      beam(s,[left,0,0],[-left,0,0],'muted',1);
      for(const sign of [1,-1]){
        const point=k=>[left+4.28*k,0,sign*.76*Math.sin(Math.PI*lobes*k)];
        for(let i=0;i<80;i++)beam(s,point(i/80),point((i+1)/80),sign>0?'cyan':'amber');
      }
      for(let i=0;i<=lobes;i++)s.point([left+4.28*i/lobes,0,0],{size:3,color:'ivory'});
    },2.95,.24,-1.28);
  }
  function echo(){
    return model('Round trip','Sound travels out to the wall and back.',s=>{
      s.box([1.61,-1.37,-1.26],[1.86,1.37,1.26],{color:'blue',alpha:.62});
      s.box([-1.88,-.59,-.62],[-1.46,.59,.62],{color:'amber'});
      s.arrow([-1.46,-.2,.43],[1.6,0,0],{color:'cyan'});
      s.arrow([1.6,0,0],[-1.46,-.2,-.43],{color:'ivory'});
    });
  }
  route('acoustics','Acoustics','Build a quiet observatory, measure a cavern and find the air columns that resonate in a wind tunnel.',
    'Trace the path of sound and predict which patterns fit a resonator.',[
    L('Listen for the return','In still air, an echo travels twice the distance to a stationary wall. Multiply speed by round trip time, then halve it.',(a,b,c)=>[
      Q(`A sharp clap echoes after ${a} s. Sound travels at 340 m/s. How far away is the wall?`,'Wall distance m',170*a,`340 × ${a} ÷ 2`,echo()),
      Q(`A wall is ${170*b} m away. At 340 m/s, how many seconds until the echo returns?`,'Seconds',b,`2 × ${170*b} ÷ 340`,echo()),
      Q(`An echo from a wall ${5*a*(31+c)} m away returns after ${a} s. What speed of sound in m/s does that imply?`,'Speed m/s',10*(31+c),`2 × ${5*a*(31+c)} ÷ ${a}`,echo())
    ]),
    L('Follow a crest','A wave travels one wavelength per cycle. Speed in metres per second equals frequency in hertz times wavelength in metres.',(a,b,c)=>[
      Q(`A wave has frequency ${10*a} Hz and wavelength ${c} m. What is its speed in m/s?`,'Speed m/s',10*a*c,`${10*a} × ${c}`,crest()),
      Q(`At ${20*a*b} m/s, a tone has frequency ${20*a} Hz. Find its wavelength in metres.`,'Wavelength m',b,`${20*a*b} ÷ ${20*a}`,crest()),
      Q(`A wave covers ${a*b*c} m in ${c} s. Its wavelength is ${b} m. How many cycles pass a point each second?`,'Frequency Hz',a,`${a*b*c} ÷ ${c} ÷ ${b}`,crest())
    ]),
    L('Match two tones','The beat rate is the absolute difference of two nearby frequencies. It counts swells of loudness each second.',(a,b,c)=>{
      const pitch=360+10*b;
      return [
        Q(`Two simultaneous tones have frequencies ${pitch} Hz and ${pitch+a} Hz. How many beats per second?`,'Beats/s',a,`${pitch+a} − ${pitch}`,link(pitch,pitch+a,'The pitch gap sets the beat rate.')),
        Q(`A higher tone beats ${b} times per second against ${pitch} Hz. What is the higher frequency?`,'Frequency Hz',pitch+b,`${pitch} + ${b}`,link(pitch,'?','Look above the reference pitch.')),
        Q(`Tones of ${pitch} Hz and ${pitch-a} Hz sound together for ${c} s. How many complete beat cycles?`,'Cycles',a*c,`(${pitch} − ${pitch-a}) × ${c}`,link(pitch,pitch-a))
      ];
    }),
    L('Count half waves','A string fixed at both ends contains a whole number of half wavelengths. Each bulge adds half a wavelength.',(a,b,c)=>[
      Q(`There are ${c} bulges on a string ${a*c} cm long. Find the wavelength in centimetres.`,'Wavelength cm',2*a,`2 × ${a*c} ÷ ${c}`,wave(c)),
      Q(`A string shows ${b} bulges. The wavelength is ${2*a} cm. How long is the string in centimetres?`,'String cm',a*b,`${b} × ${2*a} ÷ 2`,wave(b)),
      Q(`A fixed string is ${a*b} cm long. The standing wave has wavelength ${2*b} cm. How many bulges fit?`,'Bulges',a,`2 × ${a*b} ÷ ${2*b}`,wave(2,false,'This sample shows one wavelength on a string.'))
    ]),
    L('Tune an open pipe','In an ideal pipe open at both ends, the fundamental wavelength is twice the pipe length. Its harmonics are whole multiples of the fundamental frequency.',(a,b,c)=>[
      Q(`An ideal pipe open at both ends measures ${a} m. How long is the fundamental wavelength in metres?`,'Metres',2*a,`2 × ${a}`,link('open','open','Both ends allow the air to move freely.')),
      Q(`Sound travels at ${2*a*b*5} m/s in an ideal pipe of length ${b} m, open at both ends. What is its lowest resonance in Hz?`,'Frequency Hz',5*a,`${2*a*b*5} ÷ (2 × ${b})`,link('open','open')),
      Q(`An ideal pipe open at both ends has fundamental frequency ${a*10} Hz. What is harmonic number ${c} in Hz?`,'Frequency Hz',a*c*10,`${a*10} × ${c}`,link('base','mode','The overtone is a whole multiple of the base tone.'))
    ]),
    L('Close one end','In an ideal pipe closed at one end and open at the other, the first mode spans a quarter wave. Its allowed harmonic numbers are odd.',(a,b,c)=>[
      Q(`A pipe closed at one end is ${a} m long. In the ideal model what is its longest resonant wavelength in metres?`,'Metres',4*a,`4 × ${a}`,wave(.5,true)),
      Q(`A pipe closed at one end has a fundamental of ${b*20} Hz. Its next allowed harmonic is three times that. Find the frequency in Hz.`,'Frequency Hz',b*60,`3 × ${b*20}`,wave(1.5,true)),
      Q(`A pipe closed at one end has a fundamental of ${a*10} Hz. Counting that as the first resonance, what is resonance number ${c} in Hz?`,'Frequency Hz',10*a*(2*c-1),`(2 × ${c} − 1) × ${a*10}`,wave(c-.5,true))
    ])
  ]);
  function blocks(n,depth,say){
    const caption=depth?'This sample shows cubes repeating in three directions.':
      'This sample shows tiles repeating in two directions.';
    return model(depth?'Cube units':'Square units',say||caption,s=>{
      const size=2.78/n;
      for(let z=0;z<(depth?n:1);z++)for(let x=0;x<n;x++)for(let y=0;y<n;y++){
        const p=[x*size-1.39,y*size-1.39,depth?z*size-1.39:0];
        s.box(p,p.map((a,i)=>a+(i===2&&!depth?.12:size*.93)),{color:(x+y+z)%2?'cyan':'blue',alpha:.8});
      }
    },3);
  }
  route('units','Measurement','A supply ship’s manifest mixes metres, litres and boxes of every size. Convert the labels before the cargo leaves.',
    'Carry units all the way through a calculation and check the final label.',[
    L('Change the ruler','One metre equals one hundred centimetres or one thousand millimetres. A smaller unit needs a larger count for the same length.',(a,b,c)=>[
      Q(`A cable is ${a} m long. How many centimetres is that?`,'cm',a*100,`${a} × 100`,link(a+' m','? cm')),
      Q(`A groove is ${b*10} mm wide. How many centimetres is that?`,'cm',b,`${b*10} ÷ 10`,link(b*10+' mm','? cm')),
      Q(`A rod is ${a} m and ${b} cm long. How many millimetres is that altogether?`,'mm',a*1000+b*10,`${a} × 1,000 + ${b} × 10`,link('m + cm','mm'))
    ]),
    L('Convert a surface','A square metre has one hundred centimetres along each of two directions. The area factor is a hundred squared.',(a,b,c)=>[
      Q(`Convert ${a} square metres to square centimetres.`,'cm²',a*10000,`${a} × 100 × 100`,blocks(3,false)),
      Q(`A rectangle measures ${b} m by ${c} cm. Find its area in square centimetres.`,'cm²',100*b*c,`${b} × 100 × ${c}`,blocks(c,false)),
      Q(`A patch has area ${a*b*100} square centimetres. How many square decimetres? A decimetre is 10 cm.`,'dm²',a*b,`${a*b*100} ÷ (10 × 10)`,blocks(2,false))
    ]),
    L('Fill a volume','One litre fills a cube ten centimetres on each side. It is one thousand cubic centimetres. One cubic metre holds one thousand litres.',(a,b,c)=>[
      Q(`A crate has a volume of ${a} cubic metres. How many litres is that?`,'Litres',1000*a,`${a} × 1,000`,blocks(3,true)),
      Q(`A tank holds ${b*1000} cubic centimetres. How many litres is that?`,'Litres',b,`${b*1000} ÷ 1,000`,blocks(3,true)),
      Q(`Fill a cube with side ${c*10} cm. How many litres does it hold?`,'Litres',c**3,`${10*c} × ${10*c} × ${10*c} ÷ 1,000`,blocks(c,true,'Each small cube holds one litre.'))
    ]),
    L('Convert a speed','There are a thousand metres in a kilometre and thirty-six hundred seconds in an hour. Multiply metres per second by 3.6 for kilometres per hour.',(a,b,c)=>[
      Q(`A cart goes ${5*a} m/s. Find its speed in km/h.`,'km/h',18*a,`${5*a} × 3.6`,link('m/s','km/h')),
      Q(`A train moves at ${b*18} km/h. Find its speed in m/s.`,'m/s',5*b,`${b*18} ÷ 3.6`,link('km/h','m/s')),
      Q(`A shuttle moves at ${18*a} km/h for ${c} s. How far does it go in metres?`,'Metres',5*a*c,`${18*a} ÷ 3.6 × ${c}`,link('km/h','m','Convert speed before multiplying by seconds.'))
    ]),
    L('Weigh a block','Density means mass per volume. Since a kilogram is a thousand grams and a litre is a thousand cubic centimetres, g/cm³ and kg/L have the same numeric value.',(a,b,c)=>[
      Q(`An alloy block has mass ${a*b} g and volume ${a} cm³. Find its density in g/cm³.`,'g/cm³',b,`${a*b} ÷ ${a}`,T('Divide the mass by the volume.','Mass g|cm³',[a*b,a])),
      Q(`A block has density ${b} g/cm³ and volume ${a} cm³. Find its mass in grams.`,'Grams',a*b,`${b} × ${a}`,T('Each cubic centimetre holds the same mass.','g/cm³|cm³',[b,a])),
      Q(`A model block has density ${b} g/cm³ and a mass of ${b*c} kg. What is its volume in litres?`,'Litres',c,`${b} g/cm³ is ${b} kg/L. ${b*c} ÷ ${b}`,T('Match kilograms to litres.','g/cm³|kg',[b,b*c]))
    ]),
    L('Follow the units','Write the wanted unit at the end. Then line up the factors so unwanted labels occur once above and once below the fraction bar.',(a,b,c)=>[
      Q(`Each pallet has ${a} crates, each containing ${b} bottles. How many bottles per pallet?`,'Bottles',a*b,`${a} crates × ${b} bottles per crate`,link('pallet','bottles')),
      Q(`A printer makes ${a} labels each minute for ${b} hours. How many labels?`,'Labels',60*a*b,`${a} × 60 × ${b}`,link('hours','labels')),
      Q(`Each of ${c} haulers carries ${a} crates with ${b} kg per crate. Find the total cargo in grams.`,'Grams',a*b*c*1000,`${c} × ${a} × ${b} × 1,000`,link('haulers','grams'))
    ])
  ]);
  function wheel(n,start=0,say='After the last mark the dial wraps back to its start.'){
    return model('State wheel',say,s=>{
      const p=i=>[1.91*Math.sin(2*Math.PI*i/n),1.91*Math.cos(2*Math.PI*i/n),0];
      // Even two alternating states live on a full dial.
      const segments=n*Math.ceil(48/n);
      for(let i=0;i<segments;i++)beam(s,p(n*i/segments),p(n*(i+1)/segments),'blue',2);
      for(let i=0;i<n;i++){
        s.point(p(i),{size:i===start?7:4,color:i===start?'amber':'cyan'});
      }
      s.arrow([0,0,.04],p(start),{color:'ivory',head:6,width:2.4});
    },2.9,.69);
  }
  const mod=(a,b)=>(a%b+b)%b;
  route('automata','State machines','A beacon listens for a stream of taps. Rebuild the rules behind its lights and test the controller.',
    'Predict a machine by following its state, one input at a time.',[
    L('Trace a dial','A dial with n marks numbered from zero wraps after n taps. Drop complete laps and keep the remainder.',(a,b,c)=>[
      Q(`A dial with ${b+2} marks numbered from zero starts at zero. Advance ${a} taps. What number shows?`,'Final state',a%(b+2),`Remainder of ${a} ÷ ${b+2}`,wheel(b+2)),
      Q(`A dial has ${c+2} marks numbered from zero. From state ${c} advance ${a} taps. Where does it stop?`,'Final state',(a+c)%(c+2),`Remainder of (${c} + ${a}) ÷ ${c+2}`,wheel(c+2,c)),
      Q(`From zero take ${a*b+c} forward taps on a dial with ${b} marks numbered from zero. How many full laps?`,'Full laps',Math.floor((a*b+c)/b),`Round ${a*b+c} ÷ ${b} down`,wheel(b))
    ]),
    L('Reverse a transition','Count a reverse turn as a negative step. Add the number of marks until the result is on the dial again.',(a,b,c)=>[
      Q(`From state zero retreat ${b} taps on a dial of ${b+c} marks numbered from zero. Where do you land?`,'State',c,`${b+c} − ${b}`,wheel(b+c)),
      Q(`From zero on a dial of ${b+3} marks numbered from zero, advance ${a} times and retreat ${c} times. What state shows?`,'State',mod(a-c,b+3),`Wrap ${a} − ${c} around ${b+3} marks`,wheel(b+3)),
      Q(`A dial of ${a+c} marks numbered from zero ends at state ${c}. It just moved back ${b} taps. Which state was it in?`,'Earlier state',(b+c)%(a+c),`Remainder of (${c} + ${b}) ÷ ${a+c}`,wheel(a+c,c))
    ]),
    L('Switch a bank of lamps','A pulse toggles every lamp in its selected group. An even number of toggles restores the starting state. Odd toggles reverse it.',(a,b,c)=>[
      Q(`All lamps start off. Give a bank of ${a} lamps three pulses and another bank of ${b} lamps two. How many are on?`,'On',a,`Only the first group changes. 1 × ${a}`,T('Odd pulses change the lamp.','Lamps|Pulses',[a,'three'],[b,'two'])),
      Q(`All lamps start on. Give ${a} lamps four pulses each and another ${c} lamps five each. How many are off?`,'Off',c,`Only the odd group switches. 1 × ${c}`,T('Each pulse toggles every lamp in its row.','Lamps|Pulses',[a,'four'],[c,'five'])),
      Q(`A bank has ${a} lit lamps and ${b} dark ones. Every lamp receives ${2*c+1} pulses. How many are lit now?`,'On',b,`An odd number swaps light and dark. New lit count`,T('All lamps receive the same pulses.','Lit|Dark|Taps',[a,b,2*c+1]))
    ]),
    L('Trace the last reset','A reset overrides every earlier command. Start from the reset value and read only the remaining signals.',(a,b,c)=>[
      Q(`A counter starts at ${a}, resets to zero, then receives ${b} taps worth ${c} each. What does it display?`,'Total',b*c,`0 + ${b} × ${c}`,link('reset','taps')),
      Q(`Advance ${b} steps. Reset to ${c}. Then advance ${a} steps. What is the final value?`,'Value',a+c,`${c} + ${a}`,link(c,'+ '+a)),
      Q(`A counter resets to ${a}, doubles, resets again to ${b}, then adds ${c} and doubles. What shows?`,'Value',2*(b+c),`(${b} + ${c}) × 2`,link('reset','double'))
    ]),
    L('Respect the stops','A limited counter sticks at its cap or floor. Clamp the value after every command before applying the next.',(a,b,c)=>{
      const cap=a+b;
      return [
        Q(`A counter stops at ${cap}. From ${a}, add ${b+c}. What number shows?`,'Reading',cap,`The sum is ${a+b+c}, so take the limit`,link(a,cap,'The dial cannot pass the end stop.')),
        Q(`A counter stops at zero. Start at ${b}, subtract ${b+c}, then add ${a}. What number shows?`,'Reading',a,`The first move stops at zero. 0 + ${a}`,link('start','floor')),
        Q(`A counter caps at ${cap}. From ${a}, add ${b+2}, subtract ${c}, then add one. Find the final value.`,'Reading',cap-c+1,`After the cap, ${cap} − ${c} + 1`,link('start','cap'))
      ];
    }),
    L('Meet at the start','Both wheels move one mark per tap. Their first return together takes the least common multiple of their sizes.',(a,b,c)=>[
      Q(`Dials of ${a} and ${a*c} marks start at zero and move together. When do both first show zero again?`,'Taps',a*c,`The larger size is a multiple of the smaller. ${a} × ${c}`,wheel(a,0,'The first dial is shown at its starting mark.')),
      Q(`Dials have ${b} and ${b+1} marks. Consecutive numbers share no factor above one. How many taps from zero to the first joint return?`,'Taps',b*(b+1),`${b} × ${b+1}`,wheel(b,0,'The first dial is shown at its starting mark.')),
      Q(`One dial wraps every ${2*c} taps, another every ${3*c}. Starting together at zero, how many taps until they next return together?`,'Taps',6*c,`The common factor is ${c}. ${c} × 2 × 3`,wheel(2*c,0,'The first dial is shown at its starting mark.'))
    ])
  ]);
  function carpet(rounds){
    // Beyond two rounds the small tiles are too fine to count on a phone.
    const caption=rounds===1?'One starting square with its centre removed.':
      rounds===2?'The centre of each kept square disappears in round two.':
      'Only the first two rounds are shown here.';
    return model('Nested tiles',caption,s=>{
      function rec(x,y,k,n){
        if(!n){s.box([x-k*.46,y-k*.46,-.12],[x+k*.46,y+k*.46,.12],{color:'cyan',alpha:.8});return}
        for(const i of [-1,0,1])for(const j of [-1,0,1])if(i||j)rec(x+i*k/3,y+j*k/3,k/3,n-1);
      }
      rec(0,0,3.7,Math.min(rounds,2));
    },3.22,.66);
  }
  function edge(){
    return model('Replacement edge','Four shorter edges replace one straight side.',s=>{
      let a=[-2,0,0];
      for(const b of [[-2/3,0,0],[0,0,2/Math.sqrt(3)],[2/3,0,0],[2,0,0]]){
        beam(s,a,b,'cyan',3.1);s.point(a,{color:'amber',size:4});a=b;
      }
      beam(s,[-2,.1,-.55],[2,.1,-.55],'muted',1.4);
    },2.68);
  }
  route('fractals','Fractals','Build an antenna by repeating one small rule. Watch its length and the number of tips change at different rates.',
    'Distinguish the scale of a piece from the size of the whole design.',[
    L('Grow the tips','Every new level replaces each tip with the same number of children. Multiply the tip count once per level.',(a,b,c)=>[
      Q(`Begin with one tip and double the tip count ${b} times. How many final tips?`,'Tips',2**b,`2 raised to ${b}`,tree(b)),
      Q(`Each of ${a} tips splits into ${c} new tips. How many tips are there after that split?`,'Tips',a*c,`${a} × ${c}`,tree(1,c,'This is the split for one starting tip.')),
      Q(`Each of ${a} starting tips triples on every round. How many tips after ${c} rounds?`,'Tips',a*3**c,`${a} × 3 raised to ${c}`,tree(c,3,'Each starting tip grows a tree like this one.'))
    ]),
    L('Shrink a piece','A reduction by a factor k divides the length of a single piece by k. The number of pieces is a separate question.',(a,b,c)=>[
      Q(`A ${a*b} cm edge splits into ${b} equal lengths. Find one length in cm.`,'cm',a,`${a*b} ÷ ${b}`,link(a*b+' cm','piece')),
      Q(`Start with a segment of ${a*2**c} mm. Halve its length ${c} times. What is its final length in mm?`,'mm',a,`${a*2**c} ÷ ${2**c}`,link('start','piece')),
      Q(`After two reductions by a factor of ${c}, one segment is ${b} mm long. What length did it start with in mm?`,'mm',b*c*c,`${b} × ${c} × ${c}`,link('piece','start'))
    ]),
    L('Lengthen an edge','Replace each edge by four segments, each one third as long. The total boundary is multiplied by four thirds each round.',(a,b,c)=>[
      Q(`Replace a ${3*a} cm edge by four pieces, each a third as long. Find the new total length in cm.`,'Length cm',4*a,`${3*a} ÷ 3 × 4`,edge()),
      Q(`Replace every one of ${a} segments with four smaller segments, twice. How many final segments?`,'Segments',a*16,`${a} × 4 × 4`,edge()),
      Q(`Start with a boundary of ${9*b} cm. Twice replace each segment with four, each a third as long. Find the final boundary in cm.`,'Length cm',16*b,`${9*b} × (4 ÷ 3) × (4 ÷ 3)`,edge())
    ]),
    L('Make a lace square','Divide each kept square into nine equal tiles and remove just the centre tile. Each parent keeps eight children. Track the missing tiles in units of the last grid.',(a,b,c)=>[
      Q(`Apply the nine-tile rule to ${a} squares. Remove the middle tile of each. How many small tiles remain?`,'Kept tiles',8*a,`${a} × 8`,carpet(1)),
      Q(`One square produces eight kept squares each round. After ${c} rounds, how many smallest squares remain?`,'Kept tiles',8**c,`8 raised to ${c}`,carpet(c)),
      Q(`Nine tiles replace each square, but only eight survive each round. After ${c} rounds from one square, how many final tile positions are empty?`,'Empty tiles',9**c-8**c,`${9**c} positions − ${8**c} kept`,carpet(c))
    ]),
    L('Keep the earlier levels','The root counts as the first object. Add each level to the previous total. For a binary tree, one more than that total is a power of two.',(a,b,c)=>[
      Q(`One root makes ${c} branches. Each makes ${c} twigs. Counting the root, branches and twigs, how many parts?`,'Parts',1+c+c*c,`1 + ${c} + ${c*c}`,tree(2,c)),
      Q(`A full binary tree starts with one root. After ${c} rounds of splitting every tip in two, how many nodes including the root?`,'Nodes',2**(c+1)-1,`${many(c+1,i=>2**i).join(' + ')}`,tree(c)),
      Q(`Each of ${a} trees has one root, two branches and four twigs. How many parts across all trees?`,'Parts',7*a,`${a} × (1 + 2 + 4)`,tree(2,2,'This is one tree, with its root in green.'))
    ]),
    L('Read the growth backwards','Divide the final count by the growth factor until the starting count reappears. Count the divisions, not the number of entries in the chain.',(a,b,c)=>[
      Q(`One tip doubles until there are ${2**b} tips. How many doublings?`,'Rounds',b,`Halve until one remains. The number of halvings`,link(1,2**b)),
      Q(`There are ${a*3**c} tips after ${c} rounds of tripling. How many tips did we start with?`,'Tips',a,`${a*3**c} ÷ ${3**c}`,link('?',a*3**c)),
      Q(`From ${a} starting tips two rounds of the same whole-number split yield ${a*b*b} tips. How many children per tip?`,'Factor',b,`Square root of (${a*b*b} ÷ ${a})`,link(a,a*b*b))
    ])
  ]);
  function pile(n){
    return model('Last in, first out','The next removal comes from the top.',s=>{
      const h=3/Math.max(1,n);
      for(let i=0;i<n;i++)s.box([-.94,-.75,i*h-1.5],[.94,.75,(i+.88)*h-1.5],
        {color:i===n-1?'amber':i%2?'blue':'cyan',alpha:.82});
      s.arrow([0,0,1.6],[0,0,2.5],{color:'lime',head:6});
    });
  }
  route('stacks','Stacks','A loading robot can only reach the top of a pile. Use that same rule to repair an editor and a calculator.',
    'Trace pushes and pops through an ordered stack.',[
    L('Load and remove','A push adds one to the top. A pop removes the top object. The number stored equals the previous count plus pushes minus pops.',(a,b,c)=>[
      Q(`A stack holds ${a} panels. Push ${b} more. How many are stored?`,'Panels',a+b,`${a} + ${b}`,pile(a)),
      Q(`Pop ${b} panels from a stack of ${a+b}. How many remain?`,'Panels',a,`${a+b} − ${b}`,pile(a+b)),
      Q(`Start with ${a} items, push ${b}, then pop ${c}. What is the new count?`,'Items',a+b-c,`${a} + ${b} − ${c}`,pile(a))
    ]),
    L('Read the top label','The last object put in comes out first. With consecutive labels increasing upward, each pop moves down one label.',(a,b,c)=>[
      Q(`From bottom to top the labels run from ${a} through ${a+b} by ones. Which label pops first?`,'Label',a+b,`The top label`,link(a,a+b,'Read the top at the right.')),
      Q(`A stack is labelled from 1 at the bottom through ${a+b} at the top. Pop ${b} objects. Which label is now on top?`,'Label',a,`${a+b} − ${b}`,pile(a+b)),
      Q(`Start with labels 1 through ${a+b} increasing upward. Pop ${b}, push one new item, then pop two. Which label is now on top?`,'Label',a-1,`The new item cancels one pop. ${a+b} − ${b} − 1`,pile(a+b))
    ]),
    L('Walk an undo history','Each edit pushes the old page. Undo restores one earlier page. Redo restores one undone edit until a new edit replaces that branch.',(a,b,c)=>{
      const n=a+b+c;
      return [
        Q(`From a blank page make ${n} edits. Undo the last ${b}. How many edits are still applied?`,'Edits',n-b,`${n} − ${b}`,link('page','undo')),
        Q(`Make ${n} edits, undo ${b+c}, then redo ${c}. How many edits are applied now?`,'Edits',n-b,`${n} − ${b+c} + ${c}`,link('undo','redo')),
        Q(`Make ${n} edits and undo ${b+c} of them. Redo ${c}, then make a new edit. How many old redo entries does the new edit clear?`,'Entries',b,`${b+c} − ${c}`,link('redo','branch'))
      ];
    }),
    L('Balance open jobs','An opening bracket pushes one unfinished job. A closing bracket pops one. The unfinished count may never go below zero.',(a,b,c)=>[
      Q(`Type ${a+b} opening brackets and then ${b} closing brackets. How many jobs are unfinished?`,'Open jobs',a,`${a+b} − ${b}`,pile(a+b)),
      Q(`Open ${a+b} jobs. Close ${b}, then open ${c} more. How many closing brackets are needed to finish?`,'Closings',a+c,`${a+b} − ${b} + ${c}`,pile(a+b)),
      Q(`An empty stack sees ${a} opening brackets and then ${a+b} closing brackets. How many opening brackets must be inserted first to avoid a pop from empty?`,'Extra opens',b,`${a+b} − ${a}`,pile(a))
    ]),
    L('Size the buffer','A stack needs enough room for the largest count during the operation. Looking only at the final count may hide an overflow.',(a,b,c)=>[
      Q(`Starting at ${a} items, push ${b} more and then pop ${c} items. How many slots are needed at peak?`,'Slots',a+b,`The peak before removals is ${a} + ${b}`,pile(a)),
      Q(`There are ${a+b} slots and ${b} are full. How many further pushes fit before an overflow?`,'Pushes',a,`${a+b} − ${b}`,pile(b)),
      Q(`Start with ${a} items. Push ${b} items, pop ${c}, then push ${c+2}. What is the largest stack size reached?`,'Peak',a+b+2,`The second peak is ${a} + ${b} − ${c} + ${c+2}`,pile(a))
    ]),
    L('Calculate with a stack','Read from left to right. A number pushes itself. An operator pops the two newest entries and pushes their result. The older entry goes on the left.',(a,b,c)=>[
      Q(`The stack is empty. Read ${a}, then ${b}, then +. What number remains?`,'Result',a+b,`${a} + ${b}`,link(a,b,'Push both values before adding them.')),
      Q(`The empty calculator reads ${a}, ${b}, ${c}, ×, then +. What number remains?`,'Result',a+b*c,`Multiply the newest two. ${a} + ${b} × ${c}`,link('push','× then +')),
      Q(`The empty calculator reads ${a+b}, ${b}, −, ${c}, then ×. What number remains?`,'Result',a*c,`(${a+b} − ${b}) × ${c}`,link('push','− then ×'))
    ])
  ]);
  function crates(numbers){
    return model('Cargo tags','Each height represents the value on a crate.',s=>{
      const n=numbers.length,step=4.24/n,hi=Math.max(...numbers);
      for(let i=0;i<n;i++){
        const x=(i-n/2)*step,top=-.86+numbers[i]/hi*2.16;
        s.box([x+.04,-.39,-.86],[x+step-.04,.39,top],{color:i%2?'amber':'cyan',alpha:.74});
        s.label([x+step*.5,0,top+.24],String(numbers[i]),{color:'ivory',size:11});
      }
    },3.35,.58);
  }
  const seq=arr=>arr.join(', ');
  route('sorting','Sorting','A cargo robot has one free arm. Find the lightest package, move the fewest crates and merge two deliveries.',
    'Read a trace and decide what one step of a sorting algorithm does.',[
    L('Find a rank','Positions start at one. With no ties, the rank in increasing order is one plus the number of smaller tags.',(a,b,c)=>{
      const start=a*2,idx=b-2,values=[start+4,start,start+2,start+8,start+6];
      return [
        Q(`Tags are ${seq(values)}. In ascending order, what position does ${values[idx]} occupy, counting from one?`,'Position',values.filter(v=>v<values[idx]).length+1,`Count smaller tags and add one. ${(values[idx]-start)/2} + 1`,crates(values)),
        Q(`Of ${a+b+1} distinct tags, ${b} are lighter than mine. When the heaviest comes first, what is my position counting from one?`,'Position',a+1,`${a+b+1} − ${b}`,link('heavy','light')),
        Q(`My tag ranks ${a} from the light end. There are ${c} heavier tags. All tags are different. How many are there altogether?`,'Tags',a+c,`${a} up to mine, then ${c} above. ${a} + ${c}`,link('light','heavy'))
      ];
    }),
    L('Select the minimum','Selection sort scans the unsorted row. Treat its first crate as the candidate and compare each remaining crate to it. Then shrink the unsorted row by one.',(a,b,c)=>{
      const v=[a+b+4,a+3,a,a+b+1];
      return [
        Q(`In the unsorted row ${seq(v)}, what tag moves to the front after one selection of the minimum?`,'Tag',a,`The smallest of ${seq(v)}`,crates(v)),
        Q(`There are ${a+b} unsorted crates. Use the first as the candidate. How many comparisons find the minimum?`,'Comparisons',a+b-1,`${a+b} − 1`,link('first','last')),
        Q(`Selection sort starts with ${a+b} tags. How many comparisons are made in total in its first two minimum scans?`,'Comparisons',2*(a+b)-3,`${a+b-1} + ${a+b-2}`,link('scan','repeat'))
      ];
    }),
    L('Insert in order','To insert an item, shift every larger sorted item one position to the right. Count the shifted items separately from placing the new item.',(a,b,c)=>{
      const v=[a,a+2,a+4,a+6],key=a+2*c-3;
      return [
        Q(`Insert ${key} into ${seq(v)} in ascending order. How many tags must shift right?`,'Shifts',v.filter(n=>n>key).length,`Larger tags are ${seq(v.filter(n=>n>key))}. Count`,crates(v)),
        Q(`Insert a new smallest tag in front of ${a} sorted tags. Including placement of the new tag, how many writes?`,'Writes',a+1,`${a} shifts + 1`,link('new','row')),
        Q(`Insert a tag in an ascending row of ${a+b} tags. Exactly ${a} are smaller and none equal. How many existing tags move?`,'Shifts',b,`${a+b} − ${a}`,link('stays','moves'))
      ];
    }),
    L('Bubble to the end','Compare neighbors from left to right. Swap if the left tag is larger. A large tag can move again in the same pass.',(a,b,c)=>{
      const v=[a+6,a,a+4,a+2];
      return [
        Q(`One left-to-right ascending bubble pass compares neighbors in ${seq(v)}. Which tag finishes last?`,'Last tag',a+6,`The largest travels to the right end. Maximum`,crates(v)),
        Q(`An out-of-place largest tag starts first in a row of ${a} distinct tags. How many adjacent swaps move it to the last position?`,'Swaps',a-1,`${a} − 1`,link('first','last')),
        Q(`All ${a+b} distinct tags are in decreasing order. In two ascending bubble passes, excluding the settled end each time, how many swaps occur?`,'Swaps',2*(a+b)-3,`Every comparison swaps. ${a+b-1} + ${a+b-2}`,link('pass','pass'))
      ];
    }),
    L('Merge two lanes','The smaller tag at the head of either sorted lane goes next. When one lane is empty, append every remaining tag without more comparisons.',(a,b,c)=>{
      const v=[a,a+3,a+1,a+2];
      const visual=T('Choose between the first unused tags.','Lane|First|Last',['A',v[0],v[1]],['B',v[2],v[3]]);
      return [
        Q(`Merge lanes [${v[0]}, ${v[1]}] and [${v[2]}, ${v[3]}]. Which tag comes second in the ascending result?`,'Tag',a+1,`After ${a}, compare ${a+3} with ${a+1}. Choose the smaller`,visual),
        Q(`Two sorted lanes hold ${a} and ${b} crates. The first lane is entirely lighter. Compare the two heads until one lane empties. How many comparisons?`,'Comparisons',a,`One comparison for each crate from the first lane. Count`,link('A','B')),
        Q(`Sorted lanes have ${a} and ${b} crates. In the worst case both stay nonempty until only one crate remains. What is the maximum number of head comparisons?`,'Comparisons',a+b-1,`${a} + ${b} − 1`,link('lanes','merge'))
      ];
    }),
    L('Count reversed pairs','An inversion is a pair with the larger number earlier in the line. Each adjacent swap of an inverted pair fixes exactly one inversion.',(a,b,c)=>[
      Q(`The first crate is heavier than all ${a} crates behind it. Those others are sorted from light to heavy. How many reversed pairs?`,'Inversions',a,`One per crate behind the first. Count`,link('large','small')),
      Q(`An increasing list of ${b} large tags sits before an increasing list of ${c} smaller tags. Every cross-pair is reversed. How many reversed pairs?`,'Inversions',b*c,`${b} × ${c}`,link('large','small')),
      Q(`All ${a} distinct tags are in reverse order. What is the fewest adjacent swaps to put them in ascending order?`,'Swaps',a*(a-1)/2,`All pairs are reversed. ${a} × ${a-1} ÷ 2`,link('reverse','sorted'))
    ])
  ]);
  route('learning','Machine learning','Train a small classifier for the observatory. Compare predictions, catch a misleading score and protect the final test.',
    'Use data to make a prediction and choose a fair way to evaluate it.',[
    L('Make a prediction','A linear model multiplies its input by a weight and then adds an offset. Reverse those two steps to recover an input.',(a,b,c)=>[
      Q(`The input is ${a}, weight ${b}, and offset ${c}. What does input × weight + offset predict?`,'Prediction',a*b+c,`${a} × ${b} + ${c}`,T('First multiply, then add the offset.','Input|Weight|Offset',[a,b,c])),
      Q(`A model outputs ${a*b+c} with weight ${b} and offset ${c}. Which input produced it?`,'Input',a,`(${a*b+c} − ${c}) ÷ ${b}`,T('Remove the offset before dividing.','Output|Weight|Offset',[a*b+c,b,c])),
      Q(`With weight ${b} and fixed offset ${c}, the input increases by ${a}. How much higher is the prediction?`,'Increase',a*b,`The unchanged offset cancels. ${b} × ${a}`,link('input','output'))
    ]),
    L('Find a nearby example','On a number line, distance is the positive gap between two coordinates. A nearest-neighbor rule copies the label of the closest example.',(a,b,c)=>{
      const p=a+b,v=[a,a+2*b+c];
      return [
        Q(`A reading is ${p}. The reference is ${a}. Find their distance on a number line.`,'Distance',b,`${p} − ${a}`,link(p,a)),
        Q(`A reading is ${p}. The examples are at ${v[0]} and ${v[1]}. Which coordinate is nearer?`,'Coordinate',a,`The gaps are ${b} and ${b+c}. The closer coordinate`,link(v[0],v[1],'Compare the reading with each endpoint.')),
        Q(`A reading is ${p}. Examples at ${v[0]} and ${v[1]} have labels ${2*c} and ${2*c+1} respectively. What label does the nearest example predict?`,'Label',2*c,`The smaller gap is ${b} at ${a}. Its label`,T('Use the label in the closer row.','Location|Label',[v[0],2*c],[v[1],2*c+1]))
      ];
    }),
    L('Take a neighborhood vote','Consider only the requested nearest examples. With two classes and an odd number of votes, the first count above half wins outright.',(a,b,c)=>[
      Q(`How many votes are needed for a strict majority of ${2*a+1} neighbors?`,'Votes',a+1,`Half rounded up is ${a} + 1`,link('votes','majority')),
      Q(`Among ${2*a+1} neighbors, ${a+1} vote for class ${b} and the rest for class ${b+c}. Which class number wins?`,'Class',b,`The votes split ${a+1} to ${a}. The winning class`,T('Find the class with more votes.','Class|Votes',[b,a+1],[b+c,'?'])),
      Q(`Of ${2*a+1} nearest neighbors, ${a+c} vote blue and the rest gold. By how many votes does blue win?`,'Margin',2*c-1,`${a+c} − (${2*a+1} − ${a+c})`,link('blue','gold','The winning margin is the gap between counts.'))
    ]),
    L('Compare squared errors','Subtract the observed value from the prediction, then square. The mean squared error is the sum of squared misses divided by the number of examples.',(a,b,c)=>[
      Q(`We predicted ${a+b}, but observed ${a}. What is the squared error?`,'Squared error',b*b,`(${a+b} − ${a}) squared`,link(a+b,a)),
      Q(`Two absolute errors are ${a} and ${b}. Find the mean squared error.`,'Mean square',(a*a+b*b)/2,`(${a*a} + ${b*b}) ÷ 2`,T('Square each miss before averaging.','First|Second',[a,b])),
      Q(`Over ${a} examples the mean squared error is ${b}. The next model has a mean squared error of ${c-2}. What is the reduction in total squared error?`,'Reduction',a*(b-c+2),`${a} × (${b} − ${c-2})`,T('Compare the totals on the same examples.','N|Old|New',[a,b,c-2]))
    ]),
    L('Choose the denominator','Precision asks what fraction of flagged items really belong. Recall asks what fraction of all real targets were found. The numerator is the same.',(a,b,c)=>[
      Q(`The detector flags 20 pictures. ${a} flags are genuine. What is precision as a percent?`,'Precision %',a*5,`100 × ${a} ÷ 20`,T('Use all flags as the denominator.','Flags|True',[20,a])),
      Q(`There are 25 real targets. We found ${a+b}. What is recall as a percent?`,'Recall %',4*(a+b),`100 × ${a+b} ÷ 25`,T('Use all targets as the denominator.','Targets|Found',[25,a+b])),
      Q(`The camera flags ${10*b} images at ${a*10}% precision. There are ${10*b+c} real targets. How many did it miss?`,'Misses',10*b+c-a*b,`${10*b+c} − ${10*b} × ${a*10} ÷ 100`,T('First infer how many flags were correct.','Flags|True %|Targets',[10*b,10*a,10*b+c]))
    ]),
    L('Reserve a test set','Keep training, tuning and final testing separate. Repeatedly choosing a model by its test results spoils the independence of that test.',(a,b,c)=>[
      Q(`Of ${a*100} pictures, ${b*10} go to validation and ${c*10} to the test. How many remain for training?`,'Pictures',a*100-10*(b+c),`${a*100} − ${b*10} − ${c*10}`,T('Every picture goes in exactly one set.','Total|Tune|Test',[a*100,b*10,c*10])),
      Q(`A team sets aside ${b*5}% of ${a*100} records for one final test. How many are held out?`,'Records',5*a*b,`${b*5} × ${a*100} ÷ 100`,link('data','test')),
      Q(`We meant to keep ${a*10} test images untouched. The team used ${b} of them to select a model, then used ${c} other test images for tuning. How many stayed untouched?`,'Untouched',a*10-b-c,`${a*10} − ${b} − ${c}`,link('test','unused'))
    ])
  ]);
  route('spreadsheets','Spreadsheets','A cargo clerk has a long manifest and one hour. Write one reusable rule, copy it down and catch an inflated total.',
    'Read a range, follow a formula and check whether a reference moves.',[
    L('Count occupied rows','Count both ends of a filled range. The last row number minus the first gives the number of gaps. Add one for the number of rows.',(a,b,c)=>[
      Q(`The cargo list fills rows ${a} through ${a+b}, inclusive. How many rows are filled?`,'Rows',b+1,`${a+b} − ${a} + 1`,link(a,a+b)),
      Q(`A list starts on row ${a}. It fills ${b} consecutive rows. Where does it end?`,'Last row',a+b-1,`${a} + ${b} − 1`,link(a,'last')),
      Q(`A filled rectangle spans rows ${b} through ${a+b}, inclusive, across ${c} columns. How many filled cells?`,'Cells',(a+1)*c,`(${a+b} − ${b} + 1) × ${c}`,T('Total cells equal rows times columns.','Start|End|Cols',[b,a+b,c]))
    ]),
    L('Calculate each shipment','Multiply the crate count by the pieces in each crate. Calculate each row before adding. A column total alone may hide different pack sizes.',(a,b,c)=>{
      const t=T('Read across a row before totaling.','Crates|Pieces each',[a,b],[c,b+1]);
      return [
        Q(`One line has ${a} crates of ${b} parts. How many parts does this line contain?`,'Parts',a*b,`${a} × ${b}`,T('Multiply the two cells.','Crates|Per crate',[a,b])),
        Q(`One line has ${a} crates of ${b} parts. A second has ${c} crates of ${b+1}. How many parts overall?`,'Parts',a*b+c*(b+1),`${a} × ${b} + ${c} × ${b+1}`,t),
        Q(`We entered ${a} crates of ${b} and ${c} crates of ${b+1}. The first line actually has ${a+2} crates. How many extra parts does the correction add?`,'Extra parts',2*b,`(${a+2} − ${a}) × ${b}`,t)
      ];
    }),
    L('Copy a relative reference','A relative reference moves the same distance as the formula cell. Its offset stays fixed.',(a,b,c)=>[
      Q(`The formula refers to row ${a} with no locks. Copy it down ${b} rows. Which row does the new formula refer to?`,'Row',a+b,`${a} + ${b}`,link(a,'down')),
      Q(`A relative row reference changes from ${a+b} to ${a}. How many rows upward was the formula copied?`,'Rows up',b,`${a+b} − ${a}`,link(a+b,a)),
      Q(`A formula in row ${a} refers to row ${a+c}. Copy that formula to row ${a+b}. What is the new referenced row?`,'Row',a+b+c,`${a+b} + (${a+c} − ${a})`,T('Keep the same row offset.','Formula|Reads',[a,a+c],[a+b,'?']))
    ]),
    L('Lock the rate','A dollar sign before a row number fixes that row. A dollar sign before the column alone leaves the row free to move.',(a,b,c)=>[
      Q(`A formula reads A$${a}. Move a copy down ${b} rows. Which row does that reference still read?`,'Row',a,`The dollar sign locks the row. Its number`,link('locked','copy')),
      Q(`A formula reads $A${a}. Copy it down ${b} rows. Which row is read now?`,'Row',a+b,`Only the column was locked. ${a} + ${b}`,link('free','down')),
      Q(`A locked rate of ${c} credits per crate multiplies a relative quantity. Copy the formula from a line of ${a} crates to one of ${b} crates. What is the new cost in credits?`,'Credits',c*b,`${c} × ${b}`,T('Only the quantity changes.','Rate|Old|New',[c,a,b]))
    ]),
    L('Count by condition','Greater than excludes the cutoff. At least includes it. Group matching records before you add their counts.',(a,b,c)=>{
      const tab=T('The middle group sits exactly on the cutoff.','Below|Equal|Above',[a,b,c]);
      return [
        Q(`There are ${a} readings below the mark, ${b} exactly on it, and ${c} above. How many are at least the mark?`,'Readings',b+c,`${b} + ${c}`,tab),
        Q(`There are ${a} readings below the mark, ${b} exactly on it and ${c} above. How many are strictly below?`,'Readings',a,`Exclude equality. The lower group has`,tab),
        Q(`Of ${a+b+c} readings, ${a} are low and ${c} high. Every other one equals the mark. How many equal it?`,'Readings',b,`${a+b+c} − ${a} − ${c}`,T('Subtract both outer groups.','Low|Equal|High',[a,'?',c]))
      ];
    }),
    L('Subtract running totals','To count an interval, take the total at the end and subtract the total immediately before the interval started.',(a,b,c)=>[
      Q(`The running total was ${a} crates before this row. It adds ${b}. What total goes in the new row?`,'Crates',a+b,`${a} + ${b}`,link(a,'next')),
      Q(`Immediately before a shift the total was ${a} crates. At the end it was ${a+b+c}. How many arrived during that shift?`,'Crates',b+c,`${a+b+c} − ${a}`,link(a,a+b+c)),
      Q(`The running total before two shifts was ${a} crates. It finished at ${a+b+c}. The second shift added ${b}. What did the first shift add?`,'Crates',c,`${a+b+c} − ${a} − ${b}`,link(a,a+b+c))
    ])
  ]);
})(window);
