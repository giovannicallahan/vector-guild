/* Fifteen workshop and field voyages. All simulation rules and measured
   constants needed for an isolated Daily review are in the question or givens.
   Keep each diagram independent of the answer, including its geometry. */
(function (w) {
  'use strict';
  const routes = w.MCVoyages ||= {};
  const pick = (int,options) => options[int(0,options.length-1)];
  const seq = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
  const fmt = n => typeof n === 'number' ? String(n).replace('-', '−') : n;
  const ask = (prompt,label,answer,work,visual) => ({
    prompt,label,answer,solution:work+' = '+fmt(answer)+'.',...visual
  });
  function lesson(title,tip,example,draw,givens='') {
    const readings = text => (text.match(/−?\d+(?:\.\d+)?/g)||[]).map(x=>Number(x.replace('−','-')));
    const figures = readings(example);
    return {title,tip,example,givens,
      draw(int,stage) { return {...draw(int,stage),stage}; },
      // If the practice problem happens to match Mira's worked numbers,
      // model the same concept on a different draw. No change to the save seed.
      exampleFor(task) {
        if (!task.stage && !figures.includes(task.answer)) return example;
        for (let r=0;r<24;r++) {
          const stage=((task.stage||0)+Math.floor(r/8))%3;
          const alt=draw(w.Gen.rng(43,title,r).int,stage);
          if (task.answer!==alt.answer && task.prompt!==alt.prompt) {
            const text=alt.prompt+' '+alt.solution;
            if (!readings(text).includes(task.answer)) return text;
          }
        }
        return example;
      }
    };
  }

  /* Flat figures share a 324 by 132 drawing surface. The positive y axis points up. */
  const sheet = (say,...items) => ({pic:{type:'draw',x:[0,324],y:[0,132],items:items.flat(Infinity),say}});
  const tone = (s,color='ink') => String(s).includes('?')?'lime':color;
  const txt = (x,y,label,color='ink') => ({text:[x,y],label,color:tone(label,color),size:14});
  const line = (a,b,x,y,color='muted',width=2,dash=false) => ({seg:[a,b,x,y],color,width,dash});
  const arrow = (a,b,x,y,color='amber',width=2.5) => ({...line(a,b,x,y,color,width),arrow:true});
  const span = (a,b,x,y,color='cyan') => ({...line(a,b,x,y,color,1.6),arrow:'both'});
  const poly = (points,color,fill=.24,width=2) => ({poly:points,color,fill,width});
  const rect = (x,y,width,height,color='cyan',fill=.22) => poly([[x,y],[x+width,y],[x+width,y+height],[x,y+height]],color,fill);
  const disc = (x,y,r,color='cyan',fill=.25) => ({circle:[x,y,r],color,fill});
  const TAU=2*Math.PI, {sin,cos}=Math;
  function arc(x,y,r,from,to,color,head=false) {
    return seq(24,i=>{
      const a=from+(to-from)*i/24,b=from+(to-from)*(i+1)/24;
      return (head&&i===23?arrow:line)(x+r*cos(a),y+r*sin(a),x+r*cos(b),y+r*sin(b),color,2);
    });
  }
  // Two values bracketing a calibrated instrument, component or transfer step.
  const transfer = (say,left,middle,right,detail,icon) => sheet(say,
    arrow(28,65,103,65,tone(left,'cyan'),3),arrow(221,65,296,65,tone(right,'amber'),3),
    txt(53,86,left,'cyan'),txt(271,86,right,'amber'),
    rect(108,35,108,62,tone(middle,'violet'),.15),icon,txt(162,117,middle,'violet'),txt(162,12,detail));

  /* Models use the voyage canvas. Every draw keeps a stable build reference
     and only the visible givens in its arguments. */
  const parts = {};
  function build(s) { parts[this.part](s,...this.args); }
  const model = (part,title,say,args,pitch=.38,yaw=-1.25,radius=4.2) => ({
    model:{part,title,say,args,view:{yaw,pitch,radius,center:[0,0,0]},build}
  });
  const note = (s,p,text,color='text') => {
    if(text)s.label(p,text,{color:s.colors[tone(text,color)],dx:0,dy:0,priority:2});
  };
  const edge = (s,a,b,color='ivory',width=2,extra) => s.line(a,b,{color:s.colors[color],width,...extra});
  const push = (s,a,b,color='amber',width=3) => s.arrow(a,b,{color:s.colors[color],width,head:10});
  const slab = (s,a,b,color='cyan',alpha=1) => s.box(a,b,{color:s.colors[color],alpha});
  const face = (s,points,color,alpha=1) => s.polygon(points,{color:s.colors[color],alpha});
  const path = (s,at,color,width=2,n=48,extra) => {
    for(let i=0;i<n;i++)edge(s,at(i/n),at((i+1)/n),color,width,{segments:1,...extra});
  };
  const globe = (s,x,y,z,r,color='blue') => s.surface(
    (a,b)=>[x+r*cos(a)*cos(b),y+r*sin(a)*cos(b),z+r*sin(b)],
    {u:[0,TAU],v:[-TAU/4,TAU/4],nu:24,nv:14,color:s.colors[color]});
  // An axle, a pulley or a reel. The long axis is y.
  const drum = (s,x,y,z,r,depth,color) => {
    const ring=(t,k)=>[x+r*cos(t*TAU),y+(k-.5)*depth,z+r*sin(t*TAU)];
    s.surface(ring,{nu:24,nv:2,color:s.colors[color]});
    for(const k of [0,1])for(let i=0;i<24;i++)face(s,[[x,y+(k-.5)*depth,z],ring(i/24,k),ring((i+1)/24,k)],color);
  };

  /* Engineering · the cargo workshop */
  function gear(s,x,y,r,teeth,color,offset=0) {
    const at=(a,d,h)=>[x+d*cos((a+offset)*TAU/teeth),y+d*sin((a+offset)*TAU/teeth),h];
    const h=.24,m=r/teeth,inner=r-1.1*m,outer=r+.9*m;
    for(let i=0;i<teeth;i++){
      const points=z=>[at(i-.5,inner,z),at(i-.29,inner,z),at(i-.18,outer,z),at(i+.18,outer,z),at(i+.29,inner,z),at(i+.5,inner,z)];
      const top=points(h),bottom=points(-h);
      face(s,[[x,y,h],...top],color);
      face(s,[[x,y,-h],...bottom],color);
      for(let j=0;j<5;j++)face(s,[top[j],top[j+1],bottom[j+1],bottom[j]],color);
    }
    edge(s,[x,y,-.7],[x,y,.72],'slate',7);
    for(const z of [-h-.03,h+.03]) {
      path(s,a=>at(teeth*a,r*.55,z),'slate',2,24);
      edge(s,[x,y,z],at(teeth*.3,r*.82,z),'ivory',3);
    }
  }
  parts.gears=(s,a,b,input,output)=>{
    const scale=4.7/(a+b),r=a*scale,R=b*scale;
    gear(s,-R,0,r,a,'cyan');
    gear(s,r,0,R,b,'amber',.5);
    note(s,[-R,-r,.4],a+' teeth','cyan');note(s,[r,-R,.4],b+' teeth','amber');
    note(s,[-R,r,.4],input);note(s,[r,R,.4],output);
  };
  parts.reel=(s,wrap,turns,length)=>{
    drum(s,-1,0,0,1.25,2.6,'teal');
    for(const y of [-1.4,1.4])drum(s,-1,y,0,1.52,.2,'blue');
    edge(s,[-1,-2,0],[-1,2,0],'ivory',6);
    path(s,t=>[-1+1.3*sin(t*TAU),0,1.3*cos(t*TAU)],'amber',4);
    push(s,[-1,0,1.3],[3.5,0,1.3],'amber');
    note(s,[-2.4,0,1.2],wrap,'amber');note(s,[-1,-1.7,-.7],turns);note(s,[2.2,0,.9],length);
  };
  const tackle=(strands,pull,load,extra='')=>sheet('Only the ropes pulling up on the moving block share its weight.',
    line(30,110,194,110,'muted',6),rect(30,33,164,18,'cyan',.38),
    seq(strands,i=>arrow(30+164*(i+.5)/strands,51,30+164*(i+.5)/strands,104,'amber',2.5)),
    txt(112,125,strands+' strands'),txt(112,14,load,'cyan'),txt(255,94,'Each pull','amber'),txt(255,70,pull,'amber'),txt(255,24,extra));
  function lever(a,b,left,right) {
    const x=35+254*a/(a+b);
    return sheet('Measure both arms from the pivot under the beam.',
      poly([[x-20,24],[x+20,24],[x,58]],'violet',.6),rect(18,58,288,8,'cyan',.6),
      arrow(35,104,35,68),arrow(289,104,289,68),txt(45,120,left,'amber'),txt(279,120,right,'amber'),
      span(35,45,x,45),span(x,45,289,45),txt((x+35)/2,27,a+' cm'),txt((x+289)/2,27,b+' cm'));
  }
  parts.screw=(s,lead,turns,distance)=>{
    s.surface((u,v)=>[u,.42*cos(v),.42*sin(v)],{u:[-3.2,3.2],v:[0,TAU],nu:10,nv:16,color:s.colors.slate});
    path(s,t=>[6*t-3,.48*cos(8*TAU*t),.48*sin(8*TAU*t)],'cyan',3,240);
    slab(s,[-1.6,-.76,-.8],[-.65,.76,.8],'amber',.84);
    push(s,[-.65,-.05,1],[2.9,-.05,1]);
    note(s,[-2.9,0,1.3],lead);note(s,[1.1,0,1.3],distance);note(s,[-1.7,-.5,-1.4],turns,'cyan');
  };
  const transmission=(a,b,input,output)=>sheet('The two violet gears turn together on the same shaft.',
    line(64,44,64,93,'muted',7),line(162,44,162,93,'ink',6),line(260,44,260,93,'muted',7),
    disc(97,90,18,'cyan',.42),disc(133,90,18,'violet',.42),line(64,90,97,90,'cyan',4),line(133,90,162,90,'violet',4),
    disc(191,45,18,'violet',.42),disc(227,45,18,'amber',.42),line(162,45,191,45,'violet',4),line(227,45,260,45,'amber',4),
    txt(44,119,input,'cyan'),txt(281,14,output,'amber'),txt(115,122,'÷ '+a,'cyan'),txt(209,14,'÷ '+b,'amber'));
  routes.machines={
    name:'Machines',
    brief:'A cargo lift needs a new drive. Trace each turn from the motor to the hook.',
    goal:'Match the speed of a gearbox to a load.',
    lessons:[
      lesson('Mesh two gears',
        'Count teeth passing the join. Input turns × input teeth equals output turns × output teeth. The two gears turn in opposite directions.',
        'A 12-tooth gear makes 2 turns against a 24-tooth gear. Its partner makes 12 × 2 ÷ 24 = 1 turn.',
        (int,j)=>{
          const a=2*int(6,12),k=int(2,4),b=a*k,n=int(3,19),extra=int(2,8);
          const pair=(input,output)=>model('gears','Two meshing gears','Each passing tooth meets one gap on the other gear.',[a,b,input,output],1.06,-1.36);
          if(!j)return ask(`A ${a}-tooth gear turns ${k*n} times, driving a ${b}-tooth gear. How many turns does the larger gear make?`,
            'Output turns',n,`Match teeth at the join. ${a} × ${k*n} ÷ ${b}`,pair(k*n+' turns','? turns'));
          if(j===1)return ask(`A ${a}-tooth motor gear drives a ${b}-tooth drum gear. How many motor turns give ${n} drum turns?`,
            'Motor turns',n*k,`Work back from the drum. ${b} × ${n} ÷ ${a}`,pair('? turns',n+' turns'));
          return ask(`A ${a}-tooth gear makes ${(n+extra)*k} turns forward and ${extra*k} back. How many net turns does its ${b}-tooth partner make in its original direction?`,
            'Net turns',n,`Subtract the return trip. (${(n+extra)*k} − ${extra*k}) × ${a} ÷ ${b}`,pair(`${(n+extra)*k} ↩ ${extra*k}`,'? net'));
        }),
      lesson('Wind a cable',
        'A full turn takes up one drum circumference of cable. Assume the cable stays in a single layer, with no slipping or change of radius.',
        'A drum takes up 45 cm per turn. Three turns wrap 3 × 45 = 135 cm.',
        (int,j)=>{
          const c=5*int(6,16),n=int(4,24),back=int(2,8);
          const reel=(turns,length)=>model('reel','Winch drum','The amber loop marks one wrap of the cable.',[c+' cm/turn',turns,length],.36,-.95);
          if(!j)return ask(`Our winch takes up ${c} cm per turn. How much cable does it wind in ${n} turns?`,
            'Cable (cm)',n*c,`Multiply by the number of wraps. ${c} × ${n}`,reel(n+' turns','? cm'));
          if(j===1)return ask(`A drum wraps ${c} cm per turn. How many turns take up ${c*n} cm of cable?`,
            'Drum turns',n,`Divide the cable into full wraps. ${c*n} ÷ ${c}`,reel('? turns',n*c+' cm'));
          return ask(`A winch takes in ${c} cm per turn. It winds ${n+back} turns, then unwinds ${back} turns. How many meters of cable stay wound?`,
            'Cable (m)',c*n/100,`Subtract unwound turns, then convert centimeters. (${n+back} − ${back}) × ${c} ÷ 100`,reel('wind, unwind','? m'));
        }),
      lesson('Share the lift',
        'In an ideal hoist each supporting strand has the same tension. The upward pulls add to the weight of the moving block and its cargo. A newton (N) measures force.',
        'With 5 supporting strands and 95 N total weight, each strand pulls up with 95 ÷ 5 = 19 N.',
        (int,j)=>{
          const a=int(2,8),n=int(12,48),b=int(3,15);
          if(!j)return ask(`An ideal hoist holds ${a*n} N at rest on ${a} supporting strands. What is the tension in one strand?`,
            'Tension (N)',n,`Each strand carries an equal share. ${a*n} ÷ ${a}`,tackle(a,'? N',a*n+' N total'));
          if(j===1)return ask(`Each of ${a} strands in a balanced hoist pulls up with ${n} N. What is the total hanging weight?`,
            'Total weight (N)',a*n,`Add the equal pulls. ${a} × ${n}`,tackle(a,n+' N','? N total'));
          return ask(`In a balanced hoist, ${a} strands each pull with ${n} N. The moving block weighs ${b} N. What does the cargo alone weigh?`,
            'Cargo (N)',a*n-b,`Remove the block’s own weight. ${a} × ${n} − ${b}`,tackle(a,n+' N','? N cargo','Block '+b+' N'));
        }),
      lesson('Balance the handle',
        'For two downward pushes on opposite sides of a level lever, match force × distance on each side. Use the distance from the pivot to each push.',
        'A 6 N push at 20 cm balances 6 × 20 ÷ 10 = 12 N at 10 cm.',
        (int,j)=>{
          const a=int(3,12),k=int(2,4),b=k*a,n=int(7,25),cart=int(2,9);
          if(!j)return ask(`A ${k*n} N load hangs ${a} cm left of the pivot. What downward force ${b} cm right balances it?`,
            'Push (N)',n,`Match the two turning effects. ${k*n} × ${a} ÷ ${b}`,lever(a,b,n*k+' N','? N'));
          if(j===1)return ask(`A downward push of ${n} N at ${b} cm balances a load on the other side ${a} cm from the pivot. How heavy is the load?`,
            'Load (N)',n*k,`The short arm carries more force. ${n} × ${b} ÷ ${a}`,lever(a,b,'? N',n+' N'));
          return ask(`A ${cart} N tray holds ${k*n-cart} N of cargo ${a} cm left of the pivot. What downward force ${b} cm right balances both?`,
            'Push (N)',n,`The tray and cargo pull together. (${cart} + ${k*n-cart}) × ${a} ÷ ${b}`,lever(a,b,'tray + cargo','? N'));
        },'The horizontal lever has negligible weight.'),
      lesson('Advance a screw',
        'The lead is the distance the collar travels per full turn. Multiply by turns for travel. Reverse turns undo the same amount.',
        'With a lead of 1.5 mm, four turns move the collar 1.5 × 4 = 6 mm.',
        (int,j)=>{
          const lead=int(3,17)/2,n=int(5,23),start=int(3,20);
          const view=(motion,turns)=>model('screw','Lead screw','The collar slides along the screw as it turns.',[lead+' mm/turn',turns,motion]);
          if(!j)return ask(`A screw advances ${lead} mm per turn. How far does its collar travel in ${n} turns?`,
            'Travel (mm)',lead*n,`Use the lead for each turn. ${lead} × ${n}`,view('? mm',n+' turns'));
          if(j===1)return ask(`A collar must travel ${lead*n} mm on a screw with lead ${lead} mm. How many turns does it take?`,
            'Turns',n,`Divide travel by lead. ${lead*n} ÷ ${lead}`,view(lead*n+' mm','? turns'));
          return ask(`A collar starts at ${start} mm and must reach ${start+lead*n} mm. The screw advances ${lead} mm per turn. How many turns are needed?`,
            'Turns',n,`Find the change in position first. (${start+lead*n} − ${start}) ÷ ${lead}`,view('to '+(start+lead*n)+' mm','? turns'));
        }),
      lesson('Trace a gearbox',
        'A reduction factor tells you how many input turns make one output turn. Divide by each factor in order. Gears fixed to the same shaft share a speed.',
        'A motor at 90 revolutions per minute goes through reductions of 3 then 2. The output turns at 90 ÷ 3 ÷ 2 = 15 rpm.',
        (int,j)=>{
          const a=int(2,5),b=int(2,6),n=int(8,32),m=int(2,9),input=n*a*b;
          if(!j)return ask(`The motor runs at ${input} rpm. The gearbox divides its speed by ${a} and then by ${b}. Find the output speed.`,
            'Output (rpm)',n,`The middle shaft runs at ${input/a} rpm. ${input/a} ÷ ${b}`,transmission(a,b,input+' rpm','? rpm'));
          if(j===1)return ask(`The gearbox divides speed by ${a} and then by ${b}. What motor speed delivers ${n} rpm at the drum?`,
            'Motor (rpm)',input,`Undo both reductions. ${n} × ${b} × ${a}`,transmission(a,b,'? rpm',n+' rpm'));
          return ask(`A ${input} rpm motor drives reductions of ${a} then ${b}. How many turns does the output make in ${m} minutes?`,
            'Output turns',n*m,`Divide twice for turns per minute, then multiply by time. ${input} ÷ ${a} ÷ ${b} × ${m}`,transmission(a,b,input+' rpm','? turns'));
        },'rpm means revolutions per minute.')
    ]
  };

  /* Structures · all loads belong to ideal static tabletop models. */
  parts.truss=(s,count,posts,extra)=>{
    // Show two adjacent bays as a detail, never the missing post count.
    for(const y of [-.85,.85]){
      for(const x of [-3,0,3])edge(s,[x,y,-1],[x,y,1],x?'cyan':'amber',5);
      for(const z of [-1,1])edge(s,[-3,y,z],[3,y,z],'cyan',3);
      edge(s,[-3,y,-1],[0,y,1],'ivory',3);edge(s,[0,y,1],[3,y,-1],'ivory',3);
    }
    slab(s,[-3,-1,-1.18],[3,1,-1],'slate');
    note(s,[-3,0,1.5],count);note(s,[1.5,0,1.55],posts);note(s,[0,-.8,-1.7],extra,'amber');
  };
  const deck=(weight,length,result,active=1)=>sheet('The amber arrows show the stretch of deck carrying the extra weight.',
    rect(28,56,268,9,'cyan',.6),rect(33,24,16,31,'muted'),rect(275,24,16,31,'muted'),
    seq(8,i=>arrow(28+268*active*(i+.5)/8,99,28+268*active*(i+.5)/8,68,'amber',2)),
    span(28,37,28+268*active,37,'amber'),txt(162,119,weight,'amber'),txt(162,15,length),txt(162,81,result));
  const bridge=(load,left,right,fraction=.5,distance='',center='')=>{
    const x=42+fraction*240;
    return sheet('The deck is at rest, with the two supports pushing upward.',
      rect(24,56,276,8,'cyan',.52),rect(x-21,65,42,28,'amber',.45),arrow(x,112,x,82),
      arrow(42,29,42,54,'cyan',4),arrow(282,29,282,54,'cyan',4),
      txt(51,14,left,'cyan'),txt(273,14,right,'cyan'),txt(x,124,load,'amber'),
      center?[arrow(162,96,162,64,'violet'),txt(x<162?220:104,91,center,'violet')]:[],
      distance?[span(42,45,x,45),txt(162,29,distance)]:[]);
  };
  parts.brace=(s,n,pull,up,amount)=>{
    const a=n?Math.min(3.8,n*.16):2.8;
    for(const y of [-.9,.9]){
      edge(s,[-2,y,-1.5],[2,y,-1.5],'slate',7);
      edge(s,[-2,y,-1.5],[-2,y,1.5],'cyan',4);
      edge(s,[-2,y,1.5],[2,y,-1.5],'amber',4);
      edge(s,[-2,-.9,1.5],[-2,.9,1.5],'cyan',4);
    }
    slab(s,[-2,-1,-1.75],[2,1,-1.5],'slate');
    push(s,[2,-.9,-1.5],[2-.8*a,-.9,-1.5+.6*a],'amber',4);
    push(s,[2,-.9,-1.5],[2,-.9,-1.5+.6*a],'lime');
    note(s,[-2.65,-.8,0],'rise 3','cyan');note(s,[0,-1,1.1],pull,'amber');
    note(s,[2.3,-1,.8],up,'lime');note(s,[-.3,-1,-2],amount);
  };
  const bracket=(f,d,g,e)=>sheet('Both weights turn this arm about the wall on the left.',
    rect(16,15,15,105,'violet',.6),rect(31,64,267,9,'cyan',.6),arrow(283,119,283,76),
    txt(263,112,f,'amber'),span(32,35,283,35),txt(159,15,d),
    g?[arrow(142,113,142,76),txt(110,108,g,'amber'),span(32,51,142,51),txt(87,82,e)]:[]);
  routes.structures={
    name:'Structures',
    brief:'Our miniature bridge sits on a pair of scales. Move a load and watch which support takes more weight.',
    goal:'Predict how posts, braces and fixed joints carry a load.',
    lessons:[
      lesson('Share a bridge post',
        'A bay is the space between neighboring posts. A straight row starts with one post, then each bay adds one more. The two sides of this bridge have separate rows.',
        'Four bays need 4 + 1 = 5 posts along one side, or 2 × 5 = 10 across both sides.',
        (int,j)=>{
          const n=int(6,24),extra=int(2,5);
          const frame=(bays,posts,part)=>model('truss','A pair of adjacent bays','The amber post belongs to both neighboring bays.',[bays,posts,part]);
          if(!j)return ask(`A straight bridge has ${n} bays in a row. How many posts run along one side, including both ends?`,
            'Posts',n+1,`Start with the first post and add one per bay. 1 + ${n}`,frame(n+' bays','? posts','one side'));
          if(j===1)return ask(`One side of a straight bridge has ${n+1} posts, one at each end and each join. How many bays are there?`,
            'Bays',n,`Count the spaces between posts. ${n+1} − 1`,frame('? bays',n+1+' posts','one side'));
          return ask(`Extend a ${n}-bay bridge by ${extra} bays. Each side has its own row of shared posts. How many posts in all after the extension?`,
            'Both sides',2*(n+extra+1),`Each side has ${n+extra} bays and one extra post. 2 × (${n+extra} + 1)`,frame(n+' bays','+'+extra+' bays','? posts on both sides'));
        }),
      lesson('Spread a deck load',
        'A uniform load gives the same force per meter along a deck. Multiply newtons per meter by the loaded length to find the force. Leave uncovered sections out.',
        'A strip carrying 8 N per meter for 3 m has a total load of 8 × 3 = 24 N.',
        (int,j)=>{
          const n=int(3,16),r=int(4,22),gap=int(2,6);
          if(!j)return ask(`A model deck carries ${r} N per meter over ${n} m. What is the total added force?`,
            'Load (N)',n*r,`Add one share for every meter. ${r} × ${n}`,deck(r+' N/m',n+' m','? N'));
          if(j===1)return ask(`A load of ${n*r} N is spread evenly along ${n} m of deck. How many newtons does each meter carry?`,
            'Load (N/m)',r,`Divide force by loaded length. ${n*r} ÷ ${n}`,deck('? N/m',n+' m',n*r+' N'));
          return ask(`A ${n+gap} m deck carries ${r} N per meter except for an empty ${gap} m at one end. Find the added force.`,
            'Load (N)',n*r,`Only the covered part contributes. (${n+gap} − ${gap}) × ${r}`,deck(r+' N/m',n+gap+' m with '+gap+' m clear','? N',n/(n+gap)));
        }),
      lesson('Read both scales',
        'At rest the upward forces add to the whole weight. A centered load on a uniform deck splits equally between the end supports. Include the deck’s own weight.',
        'A 16 N deck holds 30 N at its center. Each scale reads (16 + 30) ÷ 2 = 23 N.',
        (int,j)=>{
          const a=int(12,44),b=int(3,11),c=int(2,15);
          if(!j)return ask(`A total weight of ${2*a} N is centered between two supports. What does each support carry?`,
            'Each side (N)',a,`Share the centered weight equally. ${2*a} ÷ 2`,bridge(2*a+' N total','? N','? N'));
          if(j===1)return ask(`A platform weighs ${a+b} N including cargo. The left support carries ${b} N. How much does the right support carry?`,
            'Right side (N)',a,`Together they support the total. ${a+b} − ${b}`,bridge(a+b+' N total',b+' N','? N',a/(a+b)));
          return ask(`Two scales read ${a} N and ${a+c} N under a loaded deck. The empty deck weighs ${b} N. What does the cargo weigh?`,
            'Cargo (N)',2*a+c-b,`Add both readings and remove the deck. ${a} + ${a+c} − ${b}`,bridge('? N cargo',a+' N',a+c+' N',(a+c-b/2)/(2*a+c-b)));
        },'Each scale supports one end of a stationary model.'),
      lesson('Slide the crate',
        'A point load splits according to position. The right support takes the fraction of the span the crate has traveled from the left. The left support takes the rest.',
        'A 50 N load sits 2 m from the left on a 5 m span. The right end carries 50 × 2 ÷ 5 = 20 N.',
        (int,j)=>{
          const span=int(7,15),x=int(2,span-2),r=int(5,26),weight=span*r;
          const pos=(left,right)=>bridge(weight+' N',left,right,x/span,x+' m from left');
          if(!j)return ask(`A ${weight} N crate rests ${x} m from the left on a ${span} m span. Find the load on the right support.`,
            'Right (N)',x*r,`Scale the load by its fraction of the span. ${weight} × ${x} ÷ ${span}`,pos('left','? N'));
          if(j===1)return ask(`A ${weight} N crate sits ${x} m from the left end of a ${span} m span. How much rests on the left support?`,
            'Left (N)',(span-x)*r,`Use the distance from the other end. ${weight} × (${span} − ${x}) ÷ ${span}`,pos('? N','right'));
          const extra=int(2,12);
          return ask(`A ${weight} N crate is ${x} m from the left on a ${span} m span. Another ${2*extra} N hangs at the center. What does the right support carry?`,
            'Right (N)',x*r+extra,`The centered weight splits in half. ${weight} × ${x} ÷ ${span} + ${2*extra} ÷ 2`,bridge(weight+' N','left','? N',x/span,x+' m from left',2*extra+' N center'));
        },'Supports are at the ends. Ignore the beam’s weight.'),
      lesson('Resolve a brace force',
        'A diagonal cable pulls along its length. Its vertical share is the rise divided by the cable length. If two equal cables lift the joint, add their vertical pulls.',
        'A cable rising 3 m along a 5 m slope lifts with 3/5 of its tension. For 10 N that is 10 × 3 ÷ 5 = 6 N.',
        (int,j)=>{
          const n=int(4,21),a=int(2,9);
          const view=(force,up,amount)=>model('brace','Vertical part of a cable pull','The green arrow shows the upward part of one pull.',[force==='?'?0:n*5,force+' N along',up+' N up',amount]);
          if(!j)return ask(`A diagonal cable pulls with ${5*n} N. What is its vertical lift?`,
            'Lift (N)',3*n,`Take the vertical share. ${5*n} × 3 ÷ 5`,view(5*n,'?','one cable'));
          if(j===1)return ask(`One cable must provide ${3*n} N of upward force. How much tension does that require?`,
            'Tension (N)',5*n,`Divide the lift by the vertical fraction. ${3*n} × 5 ÷ 3`,view('?',3*n,'one cable'));
          return ask(`Two matching cables pull with ${5*n} N each. The platform weighs ${a} N. How much extra cargo weight can the pair balance?`,
            'Cargo (N)',6*n-a,`Use two vertical shares and subtract the platform. 2 × ${5*n} × 3 ÷ 5 − ${a}`,view(5*n,'?','pair, deck '+a+' N'));
        },'Each cable rises 3 units in a length of 5.'),
      lesson('Load the balcony',
        'A cantilever is fixed at one end. Multiply a downward load by its horizontal distance from that end. This turning effect, or moment, is measured in newton meters (N·m).',
        'A 12 N load at 2 m and a 5 N load at 1 m produce 12 × 2 + 5 × 1 = 29 N·m.',
        (int,j)=>{
          const n=int(6,34),d=2*int(2,6),b=int(3,18);
          if(!j)return ask(`A ${n} N weight hangs ${d} m from the wall. Find its turning effect about the fixed end.`,
            'Moment (N·m)',n*d,`Multiply force by its distance from the wall. ${n} × ${d}`,bracket(n+' N',d+' m'));
          if(j===1)return ask(`A single load creates a moment of ${n*d} N·m at the wall. It hangs ${d} m out. How heavy is it?`,
            'Weight (N)',n,`Divide the moment by the distance. ${n*d} ÷ ${d}`,bracket('? N',d+' m'));
          return ask(`A balcony carries ${n} N at ${d} m and ${b} N at ${d/2} m from the wall. Find the combined moment there.`,
            'Moment (N·m)',n*d+b*d/2,`Both loads turn the same way. ${n} × ${d} + ${b} × ${d/2}`,bracket(n+' N',d+' m',b+' N',d/2+' m'));
        },'Use a horizontal model arm of negligible weight.')
    ]
  };

  /* Materials · compare like samples by area, volume and starting length. */
  parts.sheet=(s,area,rate,mass)=>{
    slab(s,[-3,-1.9,-.12],[3,1.9,.12],'teal');
    const side=Math.sqrt(6*3.8/parseFloat(area));
    // Subdivide the face so its own depth cannot hide the highlighted patch.
    s.surface((u,v)=>[u,v,.15],{u:[-3,-3+side],v:[-1.9,-1.9+side],nu:5,nv:5,color:s.colors.amber,bias:.04});
    for(const [a,b] of [[[-3,-1.9],[-3+side,-1.9]],[[-3+side,-1.9],[-3+side,-1.9+side]],[[-3+side,-1.9+side],[-3,-1.9+side]]])
      edge(s,[...a,.2],[...b,.2],'amber',2,{bias:.1});
    note(s,[-2.7,-2.2,0],rate,'amber');note(s,[0,1.9,.35],area);note(s,[2,-2,.25],mass);
  };
  parts.layers=(s,skin,core,total)=>{
    for(const z of [-1.3,1.3])slab(s,[-2.6,-1.4,z-.1],[2.6,1.4,z+.1],'amber',.85);
    slab(s,[-2.6,-1.4,-.55],[2.6,1.4,.55],'cyan',.73);
    for(let i=0;i<7;i++)edge(s,[-2.4+i*.7,-1.45,-.45],[-2.05+i*.7,-1.45,.45],'teal',3);
    note(s,[-2.8,-1,1.35],skin,'amber');note(s,[-2.75,-1,-.2],core,'cyan');note(s,[2.8,-.6,-1.33],total);
  };
  const foam=(whole,air,rest)=>sheet('The outer volume includes both the solid and its empty pores.',
    rect(18,23,138,88,'cyan',.38),seq(15,i=>disc(31+(i%5)*27,38+Math.floor(i/5)*28,6+(i*5)%7,'ink',.19)),
    txt(87,125,'Foam sample'),txt(87,8,whole),txt(239,93,air,'amber'),txt(239,45,rest,'cyan'),
    line(109,91,176,93,'amber',1.4),line(148,46,176,45,'cyan',1.4));
  parts.strip=(s,force,area,stress)=>{
    for(const sign of [-1,1]){
      slab(s,[sign*.76,-1,-.74],[sign*2.35,1,.74],'teal',.7);
      push(s,[sign*2.42,0,0],[sign*4,0,0]);
    }
    s.surface((u,v)=>[-.72,u,v],{u:[-1,1],v:[-.74,.74],nu:5,nv:5,color:s.colors.pink,bias:.08});
    note(s,[-.58,0,1.4],area,'pink');note(s,[-3,0,-.8],force,'amber');note(s,[2,0,-1.2],stress);
  };
  const stretch=(length,change,ratio,p)=>sheet('Compare the amber extension with the original strip.',
    rect(18,76,235,23,'cyan',.3),rect(18,31,235,23,'cyan',.3),rect(253,31,235*p/100,23,'amber',.4),
    line(253,25,253,109,'ink',1.4,true),txt(127,116,length,'cyan'),txt(282,69,change,'amber'),txt(162,11,ratio));
  const stiffness=(stress,strain,slope)=>sheet('In the elastic range, the slope measures stiffness.',
    arrow(40,27,40,117,'muted'),arrow(40,27,300,27,'muted'),line(40,27,206,110,'cyan',3),
    line(182,27,182,98,'violet',2,true),line(40,98,182,98,'amber',2,true),disc(182,98,4,'cyan',1),
    txt(94,117,stress,'amber'),txt(185,10,strain,'violet'),txt(255,75,slope));
  routes.materials={
    name:'Materials',
    brief:'The observation dome needs light panels. Bring a sample to the bench and see what its shape changes.',
    goal:'Compare a mass per area, a void fraction and the stiffness of a strip.',
    lessons:[
      lesson('Weigh a sheet',
        'Areal mass gives the mass of one square meter. Two sheets of the same material and thickness have the same mass per area even if their sizes differ.',
        'A 5 m² sail at 60 g per square meter has a mass of 5 × 60 = 300 g.',
        (int,j)=>{
          const r=10*int(8,32),a=int(4,18),b=int(2,6);
          const panel=(area,rate,mass)=>model('sheet','A unit patch of the sheet','The amber patch stands for one square meter.',[area,rate,mass],.74);
          if(!j)return ask(`A ${a} m² sheet has a mass of ${r} g per square meter. What does the whole sheet weigh in grams?`,
            'Mass (g)',r*a,`Each square meter contributes the same mass. ${a} × ${r}`,panel(a+' m²',r+' g/m²','? g'));
          if(j===1)return ask(`A uniform ${a} m² sheet has mass ${r*a} g. Find its mass per square meter.`,
            'Mass (g/m²)',r,`Spread the mass over the sheet. ${r*a} ÷ ${a}`,panel(a+' m²','? g/m²',r*a+' g'));
          return ask(`Cut a ${b} m² opening from a ${a+b} m² sheet rated ${r} g per square meter. How many grams remain?`,
            'Mass (g)',r*a,`Only the area left contributes. (${a+b} − ${b}) × ${r}`,panel(a+b+' m² before',r+' g/m²','? g left'));
        }),
      lesson('Stack a panel',
        'One core lies between two identical skins. Add all three thicknesses. If only the total and the core are known, split the remaining thickness equally between the skins.',
        'Two 0.5 mm skins around a 6 mm core make a panel 0.5 + 6 + 0.5 = 7 mm thick.',
        (int,j)=>{
          const t=int(3,22),h=t/10,c=int(5,22),count=int(2,8),total=(10*c+2*t)/10;
          const view=(skin,core,total)=>model('layers','Panel layers separated','Both gold skins are the same thickness.',[skin+' mm each',core+' mm core',total],.23);
          if(!j)return ask(`Two skins ${h} mm thick surround a ${c} mm core. Find the panel thickness.`,
            'Panel (mm)',total,`Include both skins. ${c} + 2 × ${h}`,view(h,c,'? mm total'));
          if(j===1)return ask(`A ${total} mm panel contains a ${c} mm core and two identical skins. How thick is one skin?`,
            'One skin (mm)',h,`The skins share the rest. (${total} − ${c}) ÷ 2`,view('?',c,total+' mm total'));
          return ask(`Stack ${count} panels without gaps. Each has a ${c} mm core and two ${h} mm skins. How tall is the stack?`,
            'Stack (mm)',count*(10*c+2*t)/10,`Each panel is ${c} + 2 × ${h} = ${total} mm. ${count} × ${total}`,view(h,c,count+' panels'));
        }),
      lesson('Measure empty space',
        'The outer volume of a porous block includes solid and empty space. Porosity is the percentage occupied by pores. Subtract empty volume to find the solid portion.',
        'A 40 cm³ block with 6 cm³ of pores has a pore fraction of 6 ÷ 40 = 0.15, or 15% porosity.',
        (int,j)=>{
          const v=int(3,24)*20,p=int(3,16)*5,h=v*p/100;
          if(!j)return ask(`A ${v} cm³ block contains ${h} cm³ of empty pores. What percentage of the block is empty?`,
            'Porosity (%)',p,`Compare empty space with the outside volume. 100 × ${h} ÷ ${v}`,foam(v+' cm³ total',h+' cm³ empty','?% empty'));
          if(j===1)return ask(`A foam tile has outer volume ${v} cm³ and porosity ${p}%. Find its empty volume.`,
            'Pores (cm³)',h,`Use the porosity as a fraction. ${v} × ${p} ÷ 100`,foam(v+' cm³ total','? cm³ empty',p+'% empty'));
          return ask(`A foam block has ${v-h} cm³ of solid material and ${h} cm³ of pores. Find its porosity as a percentage.`,
            'Porosity (%)',p,`First reconstruct the whole volume. 100 × ${h} ÷ (${v-h} + ${h})`,foam('?% empty',h+' cm³ empty',v-h+' cm³ solid'));
        }),
      lesson('Pull a strip',
        'Average tensile stress is the pull divided by the area of a cut across the strip. Use one end’s force. Equal pulls at the two ends keep the strip still.',
        'Pull a strip with 50 N across a 10 mm² end. Average stress is 50 ÷ 10 = 5 N/mm².',
        (int,j)=>{
          const n=int(4,24),width=int(3,12),thick=int(2,6),area=width*thick;
          const view=(force,end,stress)=>model('strip','Cross section of a strip','The pull acts across the pink end face.',[force+' N',end,stress+' N/mm²'],.36,-.82);
          if(!j)return ask(`A strip carries ${n*area} N of tension across ${area} mm². What is its average tensile stress?`,
            'Stress (N/mm²)',n,`Divide the pull by the end area. ${n*area} ÷ ${area}`,view(n*area,area+' mm²','?'));
          if(j===1)return ask(`A strip has a cross section of ${area} mm². What pull produces an average stress of ${n} N/mm²?`,
            'Pull (N)',n*area,`Each square millimeter carries the same share. ${area} × ${n}`,view('?',area+' mm²',n));
          return ask(`A rectangular strip is ${width} mm wide and ${thick} mm thick. Find its average stress under ${n*area} N of tension.`,
            'Stress (N/mm²)',n,`The end area is ${width} × ${thick} = ${area} mm². ${n*area} ÷ ${area}`,view(n*area,`${width} × ${thick} mm`,'?'));
        }),
      lesson('Compare stretches',
        'Strain measures the change in length relative to the starting length. Divide the extension by the original length, then multiply by 100 to express a percentage.',
        'A 50 mm strip grows to 51 mm. Its 1 mm extension gives 100 × 1 ÷ 50 = 2% strain.',
        (int,j)=>{
          const a=20*int(3,15),p=int(2,18),b=a*p/100;
          if(!j)return ask(`A strip starts at ${a} mm and stretches by ${b} mm. What is its strain as a percentage?`,
            'Strain (%)',p,`Divide extension by original length. 100 × ${b} ÷ ${a}`,stretch(a+' mm',b+' mm extra','?% strain',p));
          if(j===1)return ask(`A strip starts at ${a} mm and reaches ${p}% strain. How much length does it gain?`,
            'Extension (mm)',b,`Take the percentage of the starting length. ${a} × ${p} ÷ 100`,stretch(a+' mm','? mm extra',p+'% strain',p));
          return ask(`A test strip lengthens from ${a} mm to ${a+b} mm. Find the percentage strain.`,
            'Strain (%)',p,`The length gain is ${b} mm. 100 × ${b} ÷ ${a}`,stretch(a+' mm','? increase',a+b+' mm stretched',p));
        }),
      lesson('Read the elastic slope',
        'In the straight part of a stress versus strain graph through zero, Young’s modulus is stress divided by fractional strain. Larger modulus means stiffer material.',
        'At 2% strain the stress is 6 MPa. Divide by 0.02 to get a modulus of 6 ÷ 0.02 = 300 MPa.',
        (int,j)=>{
          const p=int(1,8),r=int(5,45),step=int(2,6);
          if(!j)return ask(`Stress reaches ${p*r} MPa at ${p}% strain. Find the elastic modulus.`,
            'Modulus (MPa)',100*r,`Convert ${p}% to ${p/100}. ${p*r} ÷ ${p/100}`,stiffness(p*r+' MPa',p+'% strain','? MPa'));
          if(j===1)return ask(`A strip has modulus ${r*100} MPa. What stress gives ${p}% strain?`,
            'Stress (MPa)',p*r,`Multiply modulus by fractional strain. ${r*100} × ${p} ÷ 100`,stiffness('? MPa',p+'% strain',r*100+' MPa'));
          return ask(`At ${p}% strain a strip carries ${p*r} MPa. What stress does it carry at ${p+step}% strain?`,
            'Stress (MPa)',r*(p+step),`Each percentage point adds ${p*r} ÷ ${p} = ${r} MPa. ${r} × ${p+step}`,stiffness(p*r+' MPa',p+'% strain','at '+(p+step)+'% ?'));
        },'Use a straight line through zero. MPa means megapascals.')
    ]
  };

  /* Robotics · instrumented joints of a sorting arm, no path planning. */
  const encoder=(marks,ticks,turns)=>sheet('Each stripe passing the sensor sends one tick to the counter.',
    disc(78,66,52,'cyan',.16),seq(marks,i=>{
      const t=TAU*i/marks;
      return line(78+38*cos(t),66+38*sin(t),78+49*cos(t),66+49*sin(t),'cyan',2.4);
    }),disc(78,66,14,'muted',.55),rect(135,56,16,20,'amber',.7),
    arrow(154,66,186,66,'amber'),rect(192,43,119,46,'amber',.15),
    txt(251,66,ticks),txt(236,114,marks+' marks','cyan'),txt(236,19,turns));
  const motor=(step,angle,turns)=>sheet('Equal steps split a complete revolution of the shaft.',
    disc(73,66,51,'cyan',.12),line(73,66,121,66,'muted',1.7,true),
    arc(73,66,37,.04,TAU-.09,'violet',true),txt(73,66,'360°','amber'),
    txt(229,107,step,'cyan'),txt(229,66,turns,'violet'),txt(229,25,angle,'amber'));
  parts.gripper=(s,gap,each,after)=>{
    slab(s,[-3,-.7,.45],[3,.7,1.03],'slate');
    for(const sign of [-1,1]){
      slab(s,[sign*1.82,-.66,-1.15],[sign*2.39,.66,.72],'cyan');
      slab(s,[sign*1.63,-.57,-1.13],[sign*1.82,.57,-.3],'ivory');
      push(s,[sign*1.5,0,-.6],[sign*.32,0,-.6]);
    }
    note(s,[-2.4,-.6,1.35],gap);note(s,[.45,-1,.2],each,'amber');note(s,[-.8,-.65,-1.65],after);
  };
  parts.arm=(s,a,b,target)=>{
    const k=5.7/(a+b),p=[-2.65,0,-.44],q=[p[0]+a*k*.85,a*k*Math.sqrt(1-.85**2),-.44];
    const r=[q[0]+b*k*.8,q[1]-b*k*.6,-.44];
    slab(s,[-3.2,-.7,-1.3],[-2.1,.7,-.7],'slate');
    edge(s,p,q,'cyan',10);edge(s,q,r,'amber',10);
    for(const joint of [p,q,r])s.point(joint,{size:6,color:s.colors.ivory});
    push(s,r,[r[0],r[1],r[2]-.64],'lime',2.6);
    note(s,[p[0]+a*k*.4,q[1]*.5,.1],a+' cm','cyan');note(s,[q[0]+b*k*.4,q[1]-b*k*.3,.1],b+' cm','amber');
    note(s,[.5,-1.6,-1],target);
  };
  const control=(start,end,step,goal)=>sheet('Use the remaining gap for each new correction.',
    rect(24,46,276,16,'muted'),line(45,38,45,79,'cyan',3),line(279,31,279,107,'amber',2,true),
    rect(32,42,26,27,'cyan',.55),span(45,94,279,94,'violet'),
    txt(45,18,start,'cyan'),txt(279,18,end,'amber'),txt(162,115,step,'violet'),txt(162,54,goal));
  function jobs(a,b,c,result) {
    const scale=154/Math.max(a,b),x=38+scale*Math.max(a,b);
    return sheet('The finishing step must wait for both parallel jobs.',
      rect(38,84,a*scale,22,'cyan',.4),rect(38,43,b*scale,22,'violet',.4),
      txt(38+a*scale/2,95,a+' s'),txt(38+b*scale/2,54,b+' s'),
      line(x,32,x,120,'muted',2,true),rect(x,63,c*scale,22,'amber',.45),txt(x+c*scale/2,74,c+' s'),
      arrow(25,23,300,23,'muted'),txt(163,9,result));
  }
  routes.robotics={
    name:'Robotics',
    brief:'Wake the parcel sorter, one joint at a time. Its fingers need to grip a box without stopping the line.',
    goal:'Read the sensors, move the arm and time a complete sorting cycle.',
    lessons:[
      lesson('Count encoder ticks',
        'An encoder measures motion using a ring of equally spaced marks. Each mark gives one tick. Multiply ticks per turn by completed turns, or divide ticks by marks to go back.',
        'With 20 marks per turn, 50 ticks represent 50 ÷ 20 = 2.5 turns.',
        (int,j)=>{
          const marks=2*int(6,17),n=int(3,22),start=int(40,150);
          if(!j)return ask(`An encoder has ${marks} marks. It makes ${n} turns. How many ticks arrive?`,
            'Ticks',n*marks,`Each mark passes once per turn. ${marks} × ${n}`,encoder(marks,'? ticks',n+' turns'));
          if(j===1)return ask(`A wheel with ${marks} marks gives ${marks*n/2} ticks. How many turns did it make?`,
            'Wheel turns',n/2,`Divide the count by the marks per turn. ${marks*n/2} ÷ ${marks}`,encoder(marks,marks*n/2+' ticks','? turns'));
          return ask(`An encoder counter starts at ${start} and ends at ${start+marks*n} without resetting. With ${marks} marks per turn, how many turns took place?`,
            'Wheel turns',n,`Only new ticks count. (${start+marks*n} − ${start}) ÷ ${marks}`,encoder(marks,start+' → '+(start+marks*n),'? turns'));
        },'One tick per mark. The wheel turns in one direction.'),
      lesson('Turn the motor',
        'A stepper motor advances through equal angles. Divide 360° by the steps per full revolution, then multiply by the number of steps sent.',
        'With 200 steps per turn, each step covers 360 ÷ 200 = 1.8°. Ten steps cover 18°.',
        (int,j)=>{
          const size=pick(int,[36,40,45,60,72,80,90,100,120,144,180,200]),n=int(3,22),rev=int(2,10);
          const angle=360*n/size,per=360/size;
          if(!j)return ask(`A motor makes ${size} equal steps per turn. How many degrees does it turn in ${n} steps?`,
            'Angle (°)',angle,`One step is ${per}°. Multiply by the count. ${per} × ${n}`,motor(size+' steps/turn','?°',n+' steps'));
          if(j===1)return ask(`A motor has ${size} steps per full turn. How many steps produce a rotation of ${angle}°?`,
            'Steps',n,`Find the angle of one step, then divide. ${angle} ÷ ${per}`,motor(size+' steps/turn',angle+'°','? steps'));
          return ask(`A shaft makes ${rev} full turns and a further ${n} steps on a ${size}-step motor. How many degrees does it rotate in all?`,
            'Total angle (°)',Number((360*rev+angle).toFixed(2)),`Whole turns contribute ${360*rev}°. ${360*rev} + ${n} × ${per}`,motor(size+' steps/turn','?° total',rev+' turns + '+n+' steps'));
        },'One full turn is 360°.'),
      lesson('Close the gripper',
        'The two fingers move equally from opposite sides. Closing each by the same distance shrinks the gap by twice that distance. Measure clearance at both faces of the box.',
        'A gap shrinks from 70 mm to 54 mm. Each finger travels half the 16 mm change, or 8 mm.',
        (int,j)=>{
          const a=int(3,20),b=int(22,72),gap=b+2*a,c=int(1,a-1);
          const jaws=(move,end)=>model('gripper','A pair of sliding fingers','Both jaws travel the same distance toward the box.',[gap+' mm open',move+' mm each',end]);
          if(!j)return ask(`The gripper starts ${gap} mm open. Each finger moves in ${a} mm. What gap remains?`,
            'Gap (mm)',b,`Subtract both motions. ${gap} − 2 × ${a}`,jaws(a,'? mm left'));
          if(j===1)return ask(`A ${gap} mm gap must close around a ${b} mm box. How far does each finger move to just touch it?`,
            'Per finger (mm)',a,`Split the reduction equally. (${gap} − ${b}) ÷ 2`,jaws('?',b+' mm box'));
          return ask(`The gripper opens to ${gap} mm around a centered ${b} mm box. Leave ${c} mm clear on each side. How far should each finger close?`,
            'Per finger (mm)',a-c,`Subtract the clearance from each side’s travel. (${gap} − ${b}) ÷ 2 − ${c}`,jaws('?',c+' mm clear per side'));
        }),
      lesson('Find the arm’s reach',
        'Measure from the shoulder to the tip. Two links reach farthest in a straight line. Fold them fully back for the minimum distance. The difference between those limits is the width of the reachable band.',
        'Links of 15 cm and 9 cm reach from 15 − 9 = 6 cm out to 15 + 9 = 24 cm.',
        (int,j)=>{
          const b=int(5,26),a=b+int(3,18);
          const view=target=>model('arm','Two hinged links','The joint lets the second link swing around the first.',[a,b,target],.85);
          if(!j)return ask(`The arm links measure ${a} cm and ${b} cm. How far can the tip reach from the shoulder?`,
            'Farthest (cm)',a+b,`Point both links the same way. ${a} + ${b}`,view('farthest ?'));
          if(j===1)return ask(`Two links measure ${a} cm and ${b} cm. How close can the tip come to the shoulder?`,
            'Nearest (cm)',a-b,`Fold the short link back. ${a} − ${b}`,view('nearest ?'));
          return ask(`An arm has links of ${a} cm and ${b} cm. Find the difference between its farthest and nearest reach.`,
            'Reach range (cm)',2*b,`The limits are ${a+b} cm and ${a-b} cm. ${a+b} − ${a-b}`,view('width of reach ?'));
        },'Assume free rotation and no joint limits.'),
      lesson('Correct the position',
        'Feedback means measuring again after each move. For a target ahead, subtract the measured position from the target. A half correction moves halfway across this gap.',
        'From 8 mm toward 28 mm, the first half correction moves 10 mm. From 18 mm the next move is only 5 mm.',
        (int,j)=>{
          const x=int(3,40),d=4*int(3,25),target=x+d;
          const track=(text,goal)=>control(x+' mm',target+' mm',text,goal);
          if(!j)return ask(`A slider reads ${x} mm. Its target is ${target} mm. What distance remains?`,
            'Gap (mm)',d,`Subtract the current reading. ${target} − ${x}`,track('gap ?',''));
          if(j===1)return ask(`A slider at ${x} mm moves halfway toward ${target} mm. What is its new position?`,
            'Position (mm)',x+d/2,`The move is (${target} − ${x}) ÷ 2 = ${d/2} mm. ${x} + ${d/2}`,track('half correction','new position ?'));
          return ask(`Starting at ${x} mm, the slider moves halfway toward ${target} mm twice. What gap remains after both corrections?`,
            'Gap (mm)',d/4,`Halve the remaining gap each time. (${target} − ${x}) ÷ 2 ÷ 2`,track('two half corrections','final gap ?'));
        }),
      lesson('Time the sorter',
        'Simultaneous tasks can overlap. If both start together, the longer one sets the wait. Steps that start only after both finish add their full duration.',
        'A 6 s scan runs beside a 4 s fetch. A 3 s handoff follows both. Each cycle needs 6 + 3 = 9 s.',
        (int,j)=>{
          const a=int(7,17),b=int(5,14),c=int(2,5),n=int(3,12),slow=Math.max(a,b);
          if(!j)return ask(`A ${a} s scan and a ${b} s fetch start together. A ${c} s handoff follows both. How long does one cycle take?`,
            'Cycle (s)',slow+c,`The longer job takes ${slow} s. Add the handoff. ${slow} + ${c}`,jobs(a,b,c,'? s in all'));
          if(j===1)return ask(`A ${a} s scan and a ${b} s fetch now start together before a ${c} s handoff. How many seconds does this save over doing all three in sequence?`,
            'Time saved (s)',Math.min(a,b),`Sequential time is ${a+b+c} s. The new time is ${slow+c} s. ${a+b+c} − ${slow+c}`,jobs(a,b,c,'? s saved'));
          return ask(`Each cycle starts a ${a} s scan and a ${b} s fetch together, then a ${c} s handoff after both. How long do ${n} cycles take without overlap between cycles?`,
            'Total time (s)',n*(slow+c),`One cycle needs ${slow} + ${c} = ${slow+c} s. ${n} × ${slow+c}`,jobs(a,b,c,n+' cycles in sequence'));
        })
    ]
  };

  /* Renewable energy · use kW for power and kWh for energy. */
  parts.array=(s,light,area,power)=>{
    for(const x of [-1.8,1.8])slab(s,[x-.1,-.1,-1.02],[x+.1,.1,-.08],'slate');
    const at=(x,y)=>[x,y,.25*y];
    for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      const a=i-3,b=j-1.5;
      face(s,[at(a,b),at(a+.94,b),at(a+.94,b+.94),at(a,b+.94)],j%2?'blue':'teal');
    }
    for(const x of [-2,0,2])push(s,[x+.55,-.4,2.1],[x,0,.1]);
    note(s,[-2.7,.4,1.75],light,'amber');note(s,[-2,-1.6,-.9],area,'cyan');note(s,[1.6,-1.2,-.75],power);
  };
  parts.rotor=(s,reach,area)=>{
    slab(s,[-.14,-.14,-2.75],[.14,.14,.55],'slate');
    const p=(a,d)=>[d*cos(a),-.35,.35+d*sin(a)];
    path(s,t=>p(t*TAU,2.4),'blue',1.5,64);
    for(let i=0;i<3;i++){
      const a=TAU*i/3+.3;
      face(s,[p(a,.1),p(a+.27,.74),p(a+.035,2.4),p(a-.03,2.4),p(a-.13,.55)],i?'ivory':'amber');
    }
    drum(s,0,-.38,.35,.25,.36,'cyan');
    note(s,[1.8,-.6,1.65],reach,'amber');note(s,[1.8,0,-1.65],area);
  };
  const capacity=(rating,time,actual,factor,full=false)=>sheet('The outline represents a full interval at rated power.',
    rect(24,30,276,67,'muted',.12),line(24,97,300,97,'amber',2,true),
    full?rect(24,30,276,67,'cyan',.25):poly([[24,30],[24,52],[84,76],[135,55],[198,86],[257,45],[300,65],[300,30]],'cyan',.38),
    txt(85,115,rating,'amber'),txt(251,115,factor,'violet'),txt(162,61,actual,'cyan'),txt(162,10,time));
  const cell=(input,store,loss,recovered)=>sheet('Only energy that reaches storage is available to send back.',
    rect(113,38,98,53,'cyan',.3),rect(211,51,8,27,'cyan',.6),rect(122,47,14,35,'cyan',.5),
    rect(146,47,14,35,'cyan',.5),rect(170,47,14,35,'cyan',.5),
    arrow(13,65,103,65,'amber'),arrow(230,65,309,65,'violet'),
    txt(54,92,input,'amber'),txt(266,92,recovered,'violet'),txt(162,116,store),txt(162,14,loss));
  routes.renewables={
    name:'Renewable energy',
    brief:'The ridge station has panels, a wind turbine and a battery. Keep the observatory running through sunset.',
    goal:'Account for power, time and losses from sunlight to the night shift.',
    lessons:[
      lesson('Catch the sunlight',
        'The light meter gives incoming power per square meter on the panel face. Multiply by the exposed area. A shaded area contributes nothing in this model.',
        'At 700 W/m², a lit patch of 3 m² receives 700 × 3 = 2100 W of light.',
        (int,j)=>{
          const p=50*int(6,20),a=int(4,21),shade=int(2,6);
          const panel=(light,area,total)=>model('array','Incoming sunlight','Gold arrows mark sunlight reaching the panel face.',[light+' W/m²',area,total+' W'],.65);
          if(!j)return ask(`The light meter reads ${p} W/m² across ${a} m² of panel. How much incoming light power reaches it?`,
            'Light power (W)',p*a,`Multiply the rate per area by the lit face. ${p} × ${a}`,panel(p,a+' m²','?'));
          if(j===1)return ask(`An array receives ${p*a} W of sunlight over ${a} m². What does the light meter read per square meter?`,
            'Light (W/m²)',p,`Divide power by the exposed area. ${p*a} ÷ ${a}`,panel('?',a+' m²',p*a));
          return ask(`Of a ${a+shade} m² array, ${shade} m² is completely dark. The rest receives ${p} W/m². What light power reaches the array?`,
            'Light power (W)',p*a,`Remove the shaded area. (${a+shade} − ${shade}) × ${p}`,panel(p,shade+' m² dark','?'));
        }),
      lesson('Convert light to power',
        'Efficiency compares useful electrical output with the incoming light power. Divide output by input for a fraction. Multiply by 100 to express a percentage.',
        'A panel receiving 500 W of light delivers 90 W of electricity. The converted fraction is 90 ÷ 500 = 0.18, so the efficiency is 18%.',
        (int,j)=>{
          const light=int(3,24)*100,p=int(12,26),output=light*p/100,n=int(2,7);
          const panel=(light,eff,out)=>model('array','Panel conversion','Only part of the light becomes electrical power.',[light+' W light',eff+'% efficient',out+' W out'],.66);
          if(!j)return ask(`A panel receives ${light} W of light and supplies ${output} W electrically. What is its efficiency as a percentage?`,
            'Efficiency (%)',p,`Compare output with input. 100 × ${output} ÷ ${light}`,panel(light,'?',output));
          if(j===1)return ask(`A panel receives ${light} W of light and converts ${p}% to electricity. Find the electrical output.`,
            'Output (W)',output,`Use the converted fraction. ${light} × ${p} ÷ 100`,panel(light,p,'?'));
          return ask(`Each of ${n} panels receives ${light} W of light. All convert ${p}% to electricity. What is the array’s total electrical output?`,
            'Output (W)',output*n,`One panel delivers ${light} × ${p} ÷ 100 = ${output} W. ${n} × ${output}`,panel(light,p,'?'));
        }),
      lesson('Trace the rotor disk',
        'The blade tip sweeps a circle of area π × radius². The radius is half the full diameter. Changing the radius by a factor multiplies the area by that factor squared.',
        'A blade reaching 3 m from the hub sweeps 3.14 × 3 × 3 = 28.26 m².',
        (int,j)=>{
          const r=int(4,24),a=314*r*r,k=int(2,4);
          const rotor=text=>model('rotor','The swept disk','The outer ring follows a blade tip through one turn.',[text,'? m²'],.15,-1.28);
          if(!j)return ask(`A turbine blade tip is ${r} m from the hub. What disk area does it sweep?`,
            'Area (m²)',a/100,`Use the tip distance as the radius. 3.14 × ${r} × ${r}`,rotor(r+' m radius'));
          if(j===1)return ask(`A turbine rotor measures ${2*r} m across from edge to edge of its disk. Find the swept area.`,
            'Area (m²)',a/100,`Halve the diameter for radius ${r} m. 3.14 × ${r} × ${r}`,rotor(2*r+' m across'));
          return ask(`The original disk has radius ${r} m. A new rotor has ${k} times that radius. How much extra area does it sweep?`,
            'Extra area (m²)',a*(k*k-1)/100,`The old area is ${a/100} m². Remove it from the larger disk. ${a/100} × (${k}² − 1)`,rotor(r+' m before'));
        },'Use π = 3.14.'),
      lesson('Compare with full power',
        'Energy in kilowatt-hours (kWh) equals power in kilowatts (kW) times hours. Capacity factor is actual energy divided by the energy possible at full rated power.',
        'A 10 kW turbine could supply 40 kWh in 4 hours. If it gives 12 kWh, its capacity factor is 100 × 12 ÷ 40 = 30%.',
        (int,j)=>{
          const rate=5*int(4,32),t=4*int(2,6),p=5*int(3,15),energy=t*rate*p/100;
          if(!j)return ask(`A turbine runs at its full rating of ${rate} kW for ${t} hours. How much energy does it supply?`,
            'Energy (kWh)',rate*t,`Each hour adds ${rate} kWh. ${rate} × ${t}`,capacity(rate+' kW rated',t+' hours','? kWh at full power','full interval',true));
          if(j===1)return ask(`A ${rate} kW turbine has a capacity factor of ${p}% over ${t} hours. Find the energy it produces.`,
            'Energy (kWh)',energy,`Full operation gives ${rate*t} kWh. ${rate*t} × ${p} ÷ 100`,capacity(rate+' kW rated',t+' hours','? kWh',p+'%'));
          return ask(`A turbine rated ${rate} kW supplies ${energy} kWh over ${t} hours. What is its capacity factor as a percentage?`,
            'Capacity (%)',p,`Compare with the full ${rate} × ${t} = ${rate*t} kWh. 100 × ${energy} ÷ ${rate*t}`,capacity(rate+' kW rated',t+' hours',energy+' kWh','?%'));
        }),
      lesson('Follow a stored charge',
        'Each stage passes on just a share of the energy it receives. Apply charging efficiency to input and discharge efficiency to what is actually stored.',
        'Charging keeps 80% of 10 kWh, or 8 kWh. Discharging returns 90% of that, so 8 × 0.9 = 7.2 kWh reaches the load.',
        (int,j)=>{
          const energy=4*int(3,25),p=5*int(12,19),q=5*int(12,19),saved=energy*p/100;
          if(!j)return ask(`A charger keeps ${p}% of an incoming ${energy} kWh. How much energy reaches storage?`,
            'Stored (kWh)',saved,`Multiply by the fraction kept. ${energy} × ${p} ÷ 100`,cell(energy+' kWh','? kWh stored',p+'% in',''));
          if(j===1)return ask(`Storage receives ${energy} kWh and returns ${q}% of that to the lab. How much energy is lost on discharge?`,
            'Lost (kWh)',energy*(100-q)/100,`The missing share is ${100-q}%. ${energy} × ${100-q} ÷ 100`,cell('',energy+' kWh stored','? kWh lost',q+'% out'));
          return ask(`Charging keeps ${p}% of ${energy} kWh. Discharging delivers ${q}% of the stored amount. How much reaches the lab?`,
            'Delivered (kWh)',energy*p*q/10000,`The charge stores ${saved} kWh. Discharging delivers ${saved} × ${q} ÷ 100`,cell(energy+' kWh','charge '+p+'%','discharge '+q+'%','? kWh'));
        }),
      lesson('Run the night shift',
        'First subtract daytime use from generation. Only the surplus is available at night. Apply any storage losses to that surplus and compare what comes back with the night’s demand.',
        'Generate 50 kWh, use 30 kWh by day and recover 75% of the rest. That leaves 15 kWh for a 17 kWh night, a shortfall of 2 kWh.',
        (int,j)=>{
          const use=int(13,48),surplus=5*int(3,15),gen=use+surplus,p=5*int(12,19),back=surplus*p/100,extra=int(2,18);
          if(!j)return ask(`The array supplies ${gen} kWh and daytime equipment consumes ${use} kWh. How much surplus can go into storage?`,
            'Surplus (kWh)',surplus,`Serve the day first. ${gen} − ${use}`,cell(gen+' kWh','? kWh surplus','day uses '+use+' kWh','night'));
          if(j===1)return ask(`Generation is ${gen} kWh and daytime use is ${use} kWh. Storage returns ${p}% of the surplus. How much is available at night?`,
            'Night (kWh)',back,`Apply the return rate only to the surplus. (${gen} − ${use}) × ${p} ÷ 100`,cell(gen+' kWh',p+'% returned','day uses '+use+' kWh','? kWh'));
          return ask(`Out of ${gen} kWh, the station uses ${use} kWh by day. Storage returns ${p}% of the rest. Night demand is ${back+extra} kWh. Find the shortfall.`,
            'Shortfall (kWh)',extra,`Storage delivers (${gen} − ${use}) × ${p} ÷ 100 = ${back} kWh. ${back+extra} − ${back}`,cell(gen+' kWh',p+'% returned','day uses '+use+' kWh',back+extra+' needed'));
        },'The store starts empty and can hold the whole surplus.')
    ]
  };

  /* Technology · electronic instruments */
  const offset=(base,raw,signal)=>sheet('The amber baseline stays on the meter even in darkness.',
    rect(29,33,68,22,'amber',.5),rect(145,33,68,22,'amber',.5),rect(145,55,68,47,'cyan',.35),
    line(16,55,286,55,'amber',1,true),txt(61,77,base,'amber'),txt(179,119,raw),txt(264,81,signal,'cyan'),
    txt(61,15,'covered'),txt(179,15,'in light'));
  parts.slide=(s,gap,signal,rate)=>{
    slab(s,[-3.1,-.64,-.28],[3.1,.64,.28],'slate');
    edge(s,[-2.9,0,.33],[2.9,0,.33],'cyan',4);
    for(const x of [-2.4,1.7])slab(s,[x-.2,-.68,.07],[x+.2,.68,.68],x<0?'teal':'amber');
    push(s,[-2.4,0,1.1],[1.7,0,1.1]);
    note(s,[-.5,0,1.5],gap,'amber');note(s,[-2.3,-.7,-.84],signal);note(s,[1.35,-.7,-.84],rate);
  };
  const amp=(input,gain,out,more)=>transfer('Each amplifier multiplies the voltage reaching its input.',
    input,gain,out,more,poly([[133,44],[133,88],[190,66]],'violet',.5));
  const divider=(total,top,low,out)=>sheet('The meter measures the share across the lower resistor.',
    line(44,115,166,115),line(44,17,166,17),line(44,17,44,32),line(44,100,44,115),disc(44,66,34,'cyan',.13),
    txt(44,66,total,'cyan'),rect(148,74,36,30,'amber',.4),rect(148,28,36,30,'violet',.4),
    line(166,104,166,115,'ink'),line(166,74,166,58,'ink'),line(166,17,166,28,'ink'),
    line(166,66,253,66,'violet'),line(166,17,253,17,'violet'),span(253,17,253,66,'violet'),
    txt(111,89,top,'amber'),txt(111,43,low,'violet'),txt(293,42,out));
  const pulse=(high,period,fraction,width,low='')=>sheet('A cycle contains all the high time and all the low time.',
    seq(2,i=>{const x=16+146*i,mid=x+146*width;return [
      line(x,40,x,88,'cyan'),line(x,88,mid,88,'amber',3),line(mid,88,mid,40,'cyan'),line(mid,40,x+146,40,'cyan',3)
    ];}),line(308,40,308,88,'cyan'),span(16,25,162,25),
    txt(86,111,high,'amber'),txt(89,9,period,'cyan'),txt(236,112,fraction),txt(245,9,low,'cyan'));
  const converter=(size,input,code)=>sheet('Codes change at the lower edge of each new voltage band.',
    seq(5,i=>[rect(20+35*i,23,35,14*(i+1),'cyan',.18),line(20+35*i,37+i*14,55+35*i,37+i*14,'amber',3)]),
    txt(100,114,size,'amber'),txt(254,81,input),txt(254,53,code),txt(112,9,'lowest bands'));
  routes.sensors={
    name:'Electronics',
    brief:'A light meter reads a signal even in the dark. Trace it through a virtual instrument from the sensor to the display.',
    goal:'Calibrate a sensor and turn a voltage into a digital reading.',
    lessons:[
      lesson('Remove the dark reading',
        'An offset is a constant added to every reading. Cover the sensor to measure this baseline. Subtract the same baseline from each raw reading to recover the light signal.',
        'With the cover on, the meter shows 3 mV. An uncovered reading of 40 mV means a light signal of 40 − 3 = 37 mV.',
        (int,j)=>{
          const a=int(4,17),n=int(20,90),m=int(16,58);
          if(!j)return ask(`A covered sensor reads ${a} mV. In light it reads ${a+n} mV. Find the signal from light alone.`,
            'Signal (mV)',n,`Remove the dark reading. ${a+n} − ${a}`,offset(a+' mV',a+n+' mV','? mV'));
          if(j===1)return ask(`The light signal is ${n} mV and the positive offset is ${a} mV. What raw reading appears?`,
            'Raw (mV)',a+n,`The baseline is added to the signal. ${n} + ${a}`,offset(a+' mV','? mV',n+' mV'));
          return ask(`Two sensors each add an offset of ${a} mV. Their raw readings are ${n+a} mV and ${m+a} mV. Find the sum of the corrected signals.`,
            'Sum (mV)',n+m,`Correct both readings. (${n+a} − ${a}) + (${m+a} − ${a})`,offset(a+' mV','each sensor','? sum'));
        },'mV means millivolts.'),
      lesson('Calibrate a slider',
        'Sensitivity is the change in output voltage for each millimeter traveled. Find the voltage difference before dividing by the distance. The starting voltage may be nonzero.',
        'A move of 6 mm raises the reading from 12 to 42 mV. Sensitivity is (42 − 12) ÷ 6 = 5 mV/mm.',
        (int,j)=>{
          const d=int(4,26),r=int(3,18),a=int(6,32),b=int(3,12);
          const view=(distance,volts,rate)=>model('slide','A sliding sensor','The gold arrow marks motion along the sensing track.',[distance+' mm',volts+' mV',rate+' mV/mm']);
          if(!j)return ask(`A ${d} mm move raises the output by ${r*d} mV. How sensitive is the slider?`,
            'Rate (mV/mm)',r,`Divide the rise by the distance. ${r*d} ÷ ${d}`,view(d,'+'+r*d,'?'));
          if(j===1)return ask(`A slider gains ${r} mV per millimeter and starts at ${a} mV. What reading follows a ${d} mm move forward?`,
            'Output (mV)',a+r*d,`Add the voltage change to the start. ${a} + ${r} × ${d}`,view(d,'from '+a,r));
          return ask(`A move of ${d} mm raises a reading from ${a} to ${a+r*d} mV. At the same sensitivity, how many more millivolts would another ${b} mm add?`,
            'Extra (mV)',r*b,`The rate is (${a+r*d} − ${a}) ÷ ${d} = ${r} mV/mm. ${r} × ${b}`,view(d,a+' → '+(a+r*d),'?'));
        },'Assume constant sensitivity.'),
      lesson('Amplify a reading',
        'Voltage gain is output voltage divided by input voltage. Multiply the input by gain to find the output. Two amplifiers in sequence multiply their gains.',
        'An 8 mV signal passes through gains of 3 and 4. It first becomes 24 mV, then 24 × 4 = 96 mV.',
        (int,j)=>{
          const v=int(4,33),a=int(2,12),b=int(2,7);
          if(!j)return ask(`A ${v} mV signal enters an amplifier with gain ${a}. What is the output?`,
            'Output (mV)',v*a,`Multiply the input by the gain. ${v} × ${a}`,amp(v+' mV','gain '+a,'? mV','one stage'));
          if(j===1)return ask(`An amplifier gives ${v*a} mV from an input of ${v} mV. What is its voltage gain?`,
            'Gain',a,`Compare output with input. ${v*a} ÷ ${v}`,amp(v+' mV','gain ?',a*v+' mV','one stage'));
          return ask(`A signal passes through gains of ${a} then ${b}. The final output is ${v*a*b} mV. What was the original input?`,
            'Input (mV)',v,`Undo the later gain first. ${v*a*b} ÷ ${b} ÷ ${a}`,amp('? mV','gain '+a,v*a*b+' mV','then gain '+b));
        },'Use ideal linear amplifiers.'),
      lesson('Divide a voltage',
        'Two resistors in series share voltage in proportion to their resistances. The lower share is lower resistance divided by their sum. Use the same resistance unit for both.',
        'For 2 kΩ above and 3 kΩ below, the lower share is 3/5. A 10 V input gives 10 × 3 ÷ 5 = 6 V.',
        (int,j)=>{
          const a=int(2,11),b=int(2,10),v=int(2,12),total=(a+b)*v;
          const view=(src,out)=>divider(src==='input'?total+' mV':src+' mV',a+' kΩ',b+' kΩ',out+' mV');
          if(!j)return ask(`A ${total} mV input spans a ${a} kΩ upper resistor and a ${b} kΩ lower resistor. What voltage is across the lower one?`,
            'Lower (mV)',b*v,`Use the lower resistor’s fraction. ${total} × ${b} ÷ (${a} + ${b})`,view(total,'?'));
          if(j===1)return ask(`The lower ${b} kΩ resistor reads ${v*b} mV. The upper one is ${a} kΩ. Find the input voltage across both.`,
            'Input (mV)',total,`Scale from the lower part to the whole. ${v*b} × (${a} + ${b}) ÷ ${b}`,view('?',v*b));
          return ask(`Across a ${a} kΩ upper and ${b} kΩ lower pair the input rises from ${total} mV to ${2*total} mV. How much does the lower voltage rise?`,
            'Rise (mV)',v*b,`The same fraction applies to the change. (${2*total} − ${total}) × ${b} ÷ (${a} + ${b})`,view('input','Δ ?'));
        },'Ideal virtual meter. kΩ means kilohms.'),
      lesson('Time a pulse',
        'The duty cycle is the share of one period spent high. A pulse train switching between zero and a high voltage has average voltage equal to the high voltage times that share.',
        'High for 3 ms in every 12 ms gives 3 ÷ 12 = 0.25 or 25%. Switching between 0 and 8 V gives an average of 2 V.',
        (int,j)=>{
          const p=5*int(3,17),t=20*int(1,6),h=t*p/100,v=int(3,18);
          if(!j)return ask(`A signal stays high for ${h} ms in every ${t} ms cycle. What is its duty cycle as a percentage?`,
            'Duty (%)',p,`Compare high time with cycle time. 100 × ${h} ÷ ${t}`,pulse(h+' ms high',t+' ms cycle','?% high',p/100));
          if(j===1)return ask(`A pulse train has a ${p}% duty cycle and a period of ${t} ms. How many milliseconds per period are high?`,
            'High time (ms)',h,`Take the high fraction of one period. ${t} × ${p} ÷ 100`,pulse('? ms high',t+' ms cycle',p+'% high',p/100));
          return ask(`The signal is ${v} V for ${h} ms and zero for ${t-h} ms each cycle. What is its average voltage?`,
            'Average (V)',p*v/100,`The cycle lasts ${t} ms. Only the high interval contributes. ${v} × ${h} ÷ ${t}`,pulse(h+' ms high','one cycle','? V mean',p/100,t-h+' ms low'));
        },'ms means milliseconds.'),
      lesson('Digitize the signal',
        'A digital converter groups voltages into equal bands starting at zero. Divide by the band width and discard the remainder. An exact boundary belongs to the higher band.',
        'With 5 mV bands, 19 mV contains three complete widths and 4 mV left over. The code is 3. At 20 mV it becomes 4.',
        (int,j)=>{
          const size=int(4,18),n=int(6,24),r=int(1,size-1),value=size*n+r;
          const view=(input,code)=>converter(size+' mV per band',input+' mV','code '+code);
          if(!j)return ask(`A converter uses ${size} mV bands. What code does it give an input of ${value} mV?`,
            'Code',n,`There are ${n} whole bands and ${r} mV left. The band number`,view(value,'?'));
          if(j===1)return ask(`A converter uses ${size} mV bands. What is the smallest input in millivolts that gives code ${n}?`,
            'Minimum (mV)',n*size,`The lower boundary is included. ${size} × ${n}`,view('?',n));
          return ask(`A converter uses ${size} mV bands. Its input is ${value} mV. How many more millivolts reach the next code?`,
            'Extra (mV)',size-r,`The next band starts at ${(n+1)*size} mV. ${(n+1)*size} − ${value}`,view(value,'?'));
        },'Bands start at 0 mV with code 0. Each lower edge is included.')
    ]
  };

  /* Cameras · imaging geometry, exposure and coverage */
  const pixels=(width,count,pitch)=>sheet('Pixel pitch is the spacing from one center to the next.',
    rect(28,44,268,42,'cyan',.12),[28,222].map(x=>seq(2,i=>[rect(x+i*37,44,37,42,'cyan',.33),disc(x+i*37+18.5,65,2.6,'ink',1)])),
    span(28,103,296,103,'cyan'),span(46.5,28,83.5,28,'amber'),txt(162,122,width,'cyan'),txt(162,65,count),txt(74,10,pitch,'amber'));
  parts.camera=(s,h,d,f,image)=>{
    // A schematic section of the camera. Only given lengths are labelled.
    const lens=[.82,0,0],object=[-3.2,0,1.82],screen=[2.83,0,-.91];
    slab(s,[.79,-1.4,-1.48],[.85,1.4,1.48],'teal',.28);
    slab(s,[2.82,-1.38,-1.35],[2.85,1.38,1.35],'blue',.4);
    s.point(lens,{color:s.colors.amber,size:4});
    for(const sign of [-1,1]){
      const a=[object[0],0,object[2]*sign],b=[screen[0],0,screen[2]*sign];
      edge(s,a,lens,'amber',1.6);edge(s,lens,b,'amber',1.6);
    }
    push(s,[-3.2,0,-1.82],object,'cyan',5);push(s,[2.83,0,.91],screen,'lime',5);
    note(s,[-3.4,0,.24],h+' cm','cyan');note(s,[-1.4,-.5,-1.7],d+' cm');
    note(s,[1.55,-1.1,-1.5],f+' cm');note(s,[2.85,0,1.68],image+' cm','lime');
  };
  parts.view=(s,wide,count,area)=>{
    const eye=[0,0,2.2],z=-1.15;
    slab(s,[-.42,-.42,2.15],[.42,.42,2.6],'amber');
    for(const x of [-3,3])for(const y of [-1.7,1.7])edge(s,eye,[x,y,z],'amber',1.4);
    s.surface((a,b)=>[a,b,z],{u:[-3,3],v:[-1.7,1.7],nu:10,nv:6,color:s.colors.teal,alpha:.7});
    for(const x of [-.35,.35])edge(s,[x,-1.68,z+.02],[x,1.68,z+.02],'cyan');
    note(s,[-2,-1.75,z-.3],wide);note(s,[0,0,2.75],count);note(s,[1.65,-1.75,z-.3],area);
  };
  const shutter=(time,rate,total)=>transfer('Count only light collected while the shutter is open.',rate,time,total,'light collected',
    [disc(162,66,25,'cyan'),seq(6,i=>line(162+24*cos(i*TAU/6),66+24*sin(i*TAU/6),162+11*cos((i+1)*TAU/6),66+11*sin((i+1)*TAU/6),'cyan',1.5))]);
  const blur=(speed,time,streak)=>sheet('The image moves from left to right while the shutter is open.',
    seq(7,i=>disc(66+i*31,65,22,'cyan',.05+.08*i)),arrow(60,102,252,102,'amber'),
    span(66,28,252,28),txt(162,122,speed,'amber'),txt(162,65,time),txt(162,8,streak));
  const panorama=(frame,overlap,total)=>sheet('The photos share a strip of scenery at each join.',
    rect(20,38,165,57,'cyan',.18),rect(139,38,165,57,'violet',.18),rect(139,38,46,57,'amber',.28),
    poly([[26,42],[82,79],[125,51],[175,81],[210,61],[245,69],[300,42]],'muted',.4),
    span(20,107,185,107),span(20,24,304,24,'lime'),txt(101,123,frame,'cyan'),txt(162,68,overlap,'amber'),txt(162,6,total));
  routes.imaging={
    name:'Cameras',
    brief:'The survey camera needs a sharp view of the valley. Follow a ray into the camera and a moving image across its sensor.',
    goal:'Choose the right exposure and stitch overlapping photographs.',
    lessons:[
      lesson('Measure a pixel',
        'Pixel pitch is the center spacing in a row of equal pixels. The active width equals pitch times pixel count. Convert millimeters to micrometers before dividing.',
        'A 6 mm row covers 6000 µm. With 1500 pixels its pitch is 6000 ÷ 1500 = 4 µm.',
        (int,j)=>{
          const p=int(3,12),n=100*int(8,32),mm=n*p/1000;
          if(!j)return ask(`A sensor row is ${mm} mm wide and contains ${n} pixels. Find its pitch in micrometers.`,
            'Pitch (µm)',p,`First change millimeters to micrometers. ${mm} × 1000 ÷ ${n}`,pixels(mm+' mm',n+' pixels','? µm'));
          if(j===1)return ask(`A row contains ${n} pixels with pitch ${p} µm. How many millimeters wide is the row?`,
            'Width (mm)',mm,`Multiply pitch by count and change units. ${n} × ${p} ÷ 1000`,pixels('? mm',n+' pixels',p+' µm'));
          return ask(`A ${mm} mm wide sensor uses pixels of pitch ${p} µm. A crop keeps only the central half of the width. How many pixels across remain?`,
            'Pixels across',n/2,`A full row has ${mm} × 1000 ÷ ${p} = ${n} pixels. ${n} ÷ 2`,pixels(mm+' mm','half row ?',p+' µm'));
        },'1 mm = 1000 µm. Count the full active width.'),
      lesson('Form a pinhole image',
        'A ray through the pinhole makes two similar triangles. Image height divided by object height equals screen distance divided by object distance. Use a positive size for the inverted image.',
        'A 20 cm marker sits 100 cm from the hole. A screen 5 cm behind the hole shows an image 20 × 5 ÷ 100 = 1 cm high.',
        (int,j)=>{
          const f=int(3,12),k=int(6,20),a=int(2,16),d=k*f,h=k*a;
          const view=(obj,dist,img)=>model('camera','A pinhole in a screen','The rays cross at the pinhole, flipping the image.',[obj,dist,f,img],.22,-1.22);
          if(!j)return ask(`A ${h} cm object stands ${d} cm from a pinhole. The screen is ${f} cm behind it. How tall is the image?`,
            'Image (cm)',a,`Multiply object height by the distance ratio. ${h} × ${f} ÷ ${d}`,view(h,d,'?'));
          if(j===1)return ask(`An image is ${a} cm tall on a screen ${f} cm from a pinhole. The object is ${d} cm in front of the hole. How tall is the object?`,
            'Object (cm)',h,`Reverse the scale. ${a} × ${d} ÷ ${f}`,view('?',d,a));
          return ask(`A ${h} cm object forms an image ${a} cm tall. The screen is ${f} cm behind the hole. What is the full distance from object to screen?`,
            'Separation (cm)',d+f,`Object to pinhole is ${h} × ${f} ÷ ${a} = ${d} cm. Include the screen gap. ${d} + ${f}`,view(h,'?',a));
        },'The object and screen are parallel.'),
      lesson('Map the ground',
        'A camera looking straight down over level ground gives equal ground widths to neighboring pixels. Divide the width of the scene by the number of pixels across.',
        'A 200 m view spans 1000 pixels. A detail 25 pixels across spans 25 × 0.2 = 5 m.',
        (int,j)=>{
          const p=int(2,15),n=100*int(8,42),w=n*p/10,a=int(5,50);
          const view=(wide,count,detail)=>model('view','A survey camera above the valley','The sensor row looks across the width of the valley.',[wide+' m',count+' pixels',detail],.51);
          if(!j)return ask(`The view is ${w} m wide across ${n} pixels. How many meters does each pixel cover across the ground?`,
            'Meters per pixel',p/10,`Divide scene width by row count. ${w} ÷ ${n}`,view(w,n,'? m/pixel'));
          if(j===1)return ask(`Each pixel spans ${p/10} m across the ground. How wide is a valley filling ${n} pixels?`,
            'Width (m)',w,`Join equal strips of ground. ${p/10} × ${n}`,view('?',n,p/10+' m/pixel'));
          return ask(`An image ${n} pixels across covers ${w} m. A ridge spans ${a} pixels. How wide is the ridge?`,
            'Ridge (m)',p*a/10,`Each pixel spans ${w} ÷ ${n} = ${p/10} m. ${a} × ${p/10}`,view(w,n,a+' px ridge'));
        },'Look straight down at level ground.'),
      lesson('Set an exposure',
        'For steady light, the amount collected equals the arrival rate times the time the shutter stays open. If a filter halves the rate, double the time for the same exposure.',
        'An arrival rate of 8 light units per millisecond for 4 ms gives 32 units. At half that rate, 32 ÷ 4 = 8 ms is needed.',
        (int,j)=>{
          const r=int(3,22)*2,t=int(3,20),n=int(2,6);
          if(!j)return ask(`Light arrives at ${r} units per millisecond for ${t} ms. How much light is collected?`,
            'Light units',r*t,`Add one share for each millisecond. ${r} × ${t}`,shutter(t+' ms',r+' units/ms','? units'));
          if(j===1)return ask(`A detector needs ${r*t} light units. Its rate is ${r} units per millisecond. How long must the shutter stay open?`,
            'Time (ms)',t,`Divide total light by rate. ${r*t} ÷ ${r}`,shutter('? ms',r+' units/ms',r*t+' units'));
          return ask(`At ${r*n} units per millisecond the shutter opens for ${t} ms. A filter cuts the rate to ${r}. What time gives the same total light?`,
            'Time (ms)',t*n,`The first exposure collects ${r*n*t} units. ${r*n*t} ÷ ${r}`,shutter('? ms',r+' units/ms','same light'));
        },'Use a steady rate. ms means milliseconds.'),
      lesson('Freeze a moving rover',
        'Motion blur is the distance an image travels during the exposure. Match the time unit to the speed. A tracking camera reduces drift if it follows the moving image.',
        'A spot slides at 3 pixels per millisecond. In 4 ms it draws a 3 × 4 = 12 pixel streak.',
        (int,j)=>{
          const r=int(3,15),t=int(2,18),k=int(2,9);
          if(!j)return ask(`The rover’s image slides ${r} pixels per millisecond. The exposure lasts ${t} ms. How long is the streak?`,
            'Blur (pixels)',r*t,`Multiply drift speed by open time. ${r} × ${t}`,blur(r+' pixels/ms',t+' ms','? pixels'));
          if(j===1)return ask(`An image slides ${r} pixels per millisecond. What exposure time gives a streak ${r*t} pixels long?`,
            'Time (ms)',t,`Divide streak length by drift speed. ${r*t} ÷ ${r}`,blur(r+' pixels/ms','? ms',r*t+' pixels'));
          return ask(`An image moves ${r+k} pixels per millisecond. Tracking cancels ${k} pixels per millisecond of that motion. How long is the streak in ${t} ms?`,
            'Blur (pixels)',r*t,`Subtract the canceled drift first. (${r+k} − ${k}) × ${t}`,blur(r+k+' before tracking',t+' ms','? pixels'));
        }),
      lesson('Stitch a panorama',
        'Count the first picture in full. Each additional picture contributes its width minus the overlap at one join. A row of pictures has one fewer join than pictures.',
        'Three pictures each 90 pixels wide overlap by 15 pixels per join. The panorama is 90 + 2 × 75 = 240 pixels wide.',
        (int,j)=>{
          const width=50*int(10,40),share=10*int(6,22),n=int(3,8),total=n*width-(n-1)*share;
          if(!j)return ask(`Two photos are each ${width} pixels wide and overlap by ${share} pixels. How wide is their panorama?`,
            'Width (pixels)',2*width-share,`Count the shared strip once. 2 × ${width} − ${share}`,panorama(width+' px',share+' px','? px'));
          if(j===1)return ask(`Two photos each ${width} pixels wide make a panorama ${2*width-share} pixels wide. How much overlap is there?`,
            'Overlap (pixels)',share,`Find the width lost at the join. 2 × ${width} − ${2*width-share}`,panorama(width+' px','? px',2*width-share+' px'));
          return ask(`Stitch ${n} photos each ${width} pixels wide. Every join overlaps by ${share} pixels. Find the final width.`,
            'Width (pixels)',total,`Only ${n-1} joins lose width. ${n} × ${width} − ${n-1} × ${share}`,panorama(width+' px',share+' px',n+' photos in all'));
        },'All photos align in one horizontal row.')
    ]
  };

  /* Audio · sample values and timing, no recordings or playback. */
  const osc=(x,y,w,mag,color)=>seq(32,i=>{
    const point=k=>[x+w*k/32,y+mag*sin(TAU*1.5*k/32)];
    return line(...point(i),...point(i+1),color,2);
  });
  const sampling=(rate,time,count)=>sheet('The dots mark regularly spaced readings of the signal.',
    line(19,67,305,67,'muted',1),osc(27,67,270,30,'cyan'),
    seq(13,i=>{const x=27+22.5*i,y=67+30*sin(TAU*1.5*i/12);return [line(x,67,x,y,'amber',1),disc(x,y,2.8,'amber',1)]}),
    txt(86,117,rate,'cyan'),txt(247,117,time),txt(162,14,count,'amber'));
  parts.samples=(s,channels,value,frames,total)=>{
    // An enlarged fragment of the queue, one frame highlighted across channels.
    for(let i=0;i<6;i++)for(let j=0;j<channels;j++){
      const x=i*.92-2.7,y=(j-channels/2)*.64;
      slab(s,[x,y,-.32],[x+.81,y+.56,.32],i===2?'amber':j%2?'blue':'teal',.86);
    }
    note(s,[-2.8,0,.96],channels+' channels');note(s,[.84,0,1.24],value);
    note(s,[-2,-1.3,-.8],frames);note(s,[1.55,-1.3,-.8],total);
  };
  const scaled=(input,gain,out)=>transfer('Gain changes sample height while the sample times stay fixed.',
    input,gain,out,'sample amplitude',osc(121,66,82,18,'cyan'));
  const mix=(a,b,c,result)=>sheet('Combine samples from the same instant, keeping their signs.',
    rect(20,88,92,27,'cyan',.35),rect(20,17,92,27,'violet',.35),txt(66,102,a),txt(66,30,b),
    arrow(114,101,166,73,'cyan'),arrow(114,30,166,59,'violet'),
    disc(187,66,19,'amber'),txt(187,66,'+','amber'),arrow(208,66,251,66,'amber'),
    txt(280,66,result),txt(218,16,c,'amber'));
  const clipping=(peak,limit,loss)=>sheet('The dashed line marks the highest sample the recorder can store.',
    line(12,27,306,27,'muted',1),line(12,81,306,81,'red',2,true),
    line(18,29,80,111,'cyan',3),line(80,111,142,29,'cyan',3),line(57,81,103,81,'red',4),
    txt(80,126,peak,'cyan'),txt(224,100,limit,'red'),txt(223,49,loss));
  const queue=(rate,block,delay)=>sheet('Frames arrive in order until the buffer is full.',
    seq(7,i=>rect(100+28*i,46,24,38,i===0?'amber':'cyan',i===0?.5:.15)),
    arrow(17,65,91,65,'amber',3),txt(80,107,rate,'amber'),txt(239,107,block,'cyan'),txt(194,21,delay));
  routes.audio={
    name:'Audio',
    brief:'The station recorder drops syllables and cuts off loud peaks. Follow one sample through its digital mixer.',
    goal:'Keep samples in range and measure the delay of each buffer.',
    lessons:[
      lesson('Sample a signal',
        'Each channel receives a regular stream of measurements called samples. Multiply samples per second by seconds recorded. Convert milliseconds to seconds first.',
        'At 8000 samples per second, a quarter of a second gives 8000 × 0.25 = 2000 samples on one channel.',
        (int,j)=>{
          const r=1000*pick(int,[8,12,16,24,32,48]),t=int(2,18),ms=int(4,46),start=int(1,10);
          if(!j)return ask(`A recorder takes ${r} samples per second for ${t} seconds on one channel. How many samples does it save?`,
            'Samples',r*t,`Count a full second’s samples for each second. ${r} × ${t}`,sampling(r+' per second',t+' s','? samples'));
          if(j===1)return ask(`A channel has ${r*t} samples recorded at ${r} samples per second. How many seconds does it last?`,
            'Time (s)',t,`Divide the sample count by the rate. ${r*t} ÷ ${r}`,sampling(r+' per second','? seconds',r*t+' samples'));
          return ask(`At ${r} samples per second, one channel runs from ${start} ms to just before ${start+ms} ms. How many samples fit?`,
            'Samples',r*ms/1000,`The interval lasts ${ms} ms. ${r} × ${ms} ÷ 1000`,sampling(r+' per second',start+' to '+(start+ms)+' ms','? samples'));
        },'1000 ms = 1 s. The first sample is taken at the start.'),
      lesson('Pack the channels',
        'A frame contains one sample from every channel at a single instant. Bytes per frame equal channel count times bytes per sample. Multiply by frames for the total size.',
        'Two channels at 3 bytes per sample need 6 bytes per frame. Forty frames need 40 × 6 = 240 bytes.',
        (int,j)=>{
          const a=int(2,6),b=int(1,4),n=10*int(4,48),extra=int(8,56),size=a*b*n;
          const view=(frames,total)=>model('samples','A short section of audio data','Gold marks one frame across the channels.',[a,b+' B/sample',frames+' frames',total+' B'],.69);
          if(!j)return ask(`A stream has ${a} channels with ${b} byte${b===1?'':'s'} per sample. How many bytes are in ${n} frames?`,
            'Bytes',size,`Each frame takes ${a*b} bytes. ${a*b} × ${n}`,view(n,'?'));
          if(j===1)return ask(`A buffer stores ${size} bytes for ${a} channels at ${b} byte${b===1?'':'s'} per sample. How many full frames fit?`,
            'Frames',n,`Divide by the bytes in one frame. ${size} ÷ (${a} × ${b})`,view('?',size));
          return ask(`A file holds ${n} frames of ${a} channels at ${b} byte${b===1?'':'s'} per sample. Its header adds ${extra} bytes. What is the complete file size?`,
            'File (bytes)',size+extra,`Add the header once. ${n} × ${a} × ${b} + ${extra}`,view(n,'?'));
        },'Uncompressed samples. B means bytes.'),
      lesson('Scale the amplitude',
        'A gain slider at 100% leaves the sample unchanged. At 50% it halves the amplitude. For two stages, scale the first result by the second gain.',
        'A sample of 80 at 75% gain becomes 60. A second gain of 50% brings that to 30.',
        (int,j)=>{
          const sample=int(5,32)*20,p=int(3,19)*5,q=int(4,9)*10;
          if(!j)return ask(`A sample has value ${sample}. The gain is ${p}%. Find the output sample.`,
            'Output',sample*p/100,`Scale by the gain fraction. ${sample} × ${p} ÷ 100`,scaled(sample,p+'% gain','?'));
          if(j===1)return ask(`A gain of ${p}% produces a sample of ${sample*p/100}. What was the input value?`,
            'Input',sample,`Undo multiplication by the gain. ${sample*p/100} × 100 ÷ ${p}`,scaled('?',p+'% gain',sample*p/100));
          return ask(`A sample starts at ${sample}. The first gain is ${p}% and the next is ${q}%. Find its final value.`,
            'Output',sample*p*q/10000,`The first stage gives ${sample*p/100}. ${sample*p/100} × ${q} ÷ 100`,scaled(sample,p+'% then '+q+'%','?'));
        },'Use exact sample values with no rounding or clipping.'),
      lesson('Mix signed samples',
        'A mixer adds sample values from the same instant. Signals on opposite sides of zero cancel in part. If a channel has a gain control, apply it before adding.',
        'One channel is 36 and the other is −20. The mixer adds 36 + (−20) = 16.',
        (int,j)=>{
          const a=int(32,84),b=int(5,29),c=int(4,38);
          if(!j)return ask(`Two channels read ${a} and −${b} at one instant. What is their mixed sample?`,
            'Mixed value',a-b,`The negative channel subtracts. ${a} − ${b}`,mix(a,'−'+b,'','?'));
          if(j===1)return ask(`One channel reads −${b}. Their mixed sample is ${c}. What was the other channel’s sample?`,
            'Other sample',b+c,`Undo the negative contribution. ${c} + ${b}`,mix('?','−'+b,'',c));
          return ask(`A sample of ${2*a} passes through a half gain and mixes with an unchanged sample of −${b}. Find the result.`,
            'Mixed value',a-b,`Scale the first channel only. ${2*a} ÷ 2 − ${b}`,mix(2*a,'−'+b,'halve upper first','?'));
        }),
      lesson('Spot clipped peaks',
        'Hard clipping replaces every sample above the ceiling with that ceiling. The lost height is the unclipped peak minus the limit. Apply gain and mix inputs before testing the limit.',
        'A peak of 120 enters a recorder capped at 100. It stores 100 and loses 120 − 100 = 20 units.',
        (int,j)=>{
          const max=int(7,20)*10,lost=int(4,42),peak=max+lost,a=int(13,40),b=peak-a;
          if(!j)return ask(`A peak reaches ${peak} but the recorder clips at ${max}. How many units are cut off?`,
            'Lost height',lost,`Measure the excess above the limit. ${peak} − ${max}`,clipping(peak,max+' ceiling','? cut off'));
          if(j===1)return ask(`The recorder clips at ${max}. A meter reports ${lost} units cut off the top. What was the original peak?`,
            'Original peak',peak,`Restore the missing part. ${max} + ${lost}`,clipping('?',max+' ceiling',lost+' cut off'));
          return ask(`Samples of ${a} and ${b} are added before clipping at ${max}. How much of the mixed sample is lost?`,
            'Lost height',lost,`The two inputs sum to ${peak}. ${peak} − ${max}`,clipping(a+' + '+b,max+' ceiling','? cut off'));
        }),
      lesson('Measure buffer delay',
        'Buffer duration is frame count divided by frames per second. Multiply seconds by 1000 for milliseconds. If blocks queue one after another, their durations add.',
        'At 48000 frames per second, one millisecond holds 48 frames. A block of 192 frames lasts 192 ÷ 48 = 4 ms.',
        (int,j)=>{
          const f=pick(int,[8,16,24,32,48]),t=int(3,23),extra=int(2,14),r=1000*f;
          const view=(frames,delay)=>queue(r+' frames/s',frames+' frames',delay+' ms');
          if(!j)return ask(`How many milliseconds of audio fit in ${f*t} frames at ${r} frames per second?`,
            'Duration (ms)',t,`The rate is ${f} frames per millisecond. ${f*t} ÷ ${f}`,view(f*t,'?'));
          if(j===1)return ask(`A buffer must hold ${t} ms at ${r} frames per second. How many frames fit in that time?`,
            'Frames',f*t,`Convert milliseconds to seconds. ${t} × ${r} ÷ 1000`,view('?',t));
          return ask(`Two queued blocks hold ${f*t} and ${f*extra} frames. At ${r} frames per second, how many milliseconds do both blocks cover?`,
            'Duration (ms)',t+extra,`Add frame counts, then divide by frames per millisecond. (${f*t} + ${f*extra}) ÷ ${f}`,view(f*t+' + '+f*extra,'?'));
        },'1000 ms = 1 s.')
    ]
  };

  /* Flight · ideal model gliders in a virtual tunnel */
  parts.wing=(s,root,tip,span,area,ratio)=>{
    const b=3.15,a=root>0?Math.min(2.5,root*.6):1.8,t=tip>0&&root>0?a*tip/root:a;
    for(const sign of [-1,1]){
      const x=sign*b;
      face(s,[[0,-a/2,0],[x,-t/2,.3],[x,t/2,.3],[0,a/2,0]],'blue');
      edge(s,[x,-t/2,.3],[x,t/2,.3],'amber',3);
      edge(s,[x,-t/2,.3],[0,-a/2,0],'ivory',1.5);
    }
    edge(s,[0,-a/2,.03],[0,a/2,.03],'cyan',4);
    note(s,[-2.2,-1.4,.3],span,'ivory');note(s,[1.5,-1.5,.1],area,'ivory');
    if(root)note(s,[0,1.5,.16],root+' cm','cyan');
    if(tip)note(s,[3.07,1,.3],tip+' cm','amber');
    note(s,[0,1.2,.15],ratio);
  };
  parts.glider=(s,lift,drag,ratio)=>{
    slab(s,[-2.1,-.14,-.19],[1.9,.14,.14],'slate');
    for(const sign of [-1,1]){
      face(s,[[-1,0,.1],[-1.6,2.45*sign,.3],[-.72,2.45*sign,.3],[.83,0,.1]],'blue');
      face(s,[[-2,0,.12],[-2.2,.95*sign,.15],[-1.75,.95*sign,.15],[-1.23,0,.12]],'cyan');
    }
    face(s,[[-2,0,.19],[-2,0,1.13],[-1.18,0,.19]],'cyan');
    push(s,[0,0,.17],[0,0,2.16],'lime',4);
    push(s,[0,-.24,0],[-3.25,-.24,0],'amber',4);
    note(s,[.2,0,2.16],lift,'lime');note(s,[-3.2,-.3,-.53],drag,'amber');note(s,[1.2,-1.65,-.45],ratio);
  };
  const glide=(drop,run,ratio)=>sheet('Glide ratio compares the horizontal distance with the vertical drop.',
    line(54,25,304,25,'muted',2),line(54,25,54,109,'cyan',2,true),arrow(54,109,304,25,'cyan',3),
    poly([[54,25],[54,37],[66,37],[66,25]],'ink',.1),
    txt(32,71,drop,'cyan'),txt(181,10,run),txt(224,94,ratio,'amber'));
  const descent=(high,low,rate,time)=>sheet('The model descends steadily between the two marked heights.',
    line(31,107,192,107,'cyan'),line(31,28,192,28,'violet'),arrow(92,100,92,35),
    txt(112,125,high,'cyan'),txt(112,10,low,'violet'),txt(228,80,rate,'amber'),txt(226,50,time));
  const wind=(air,flow,tail,ground)=>sheet('Combine the model’s airspeed with the motion of the air.',
    arrow(38,112,238,112,'cyan',3),arrow(tail?128:238,65,tail?238:128,65,'amber',3),
    arrow(38,19,tail?292:139,19,'lime',3),txt(141,128,air,'cyan'),txt(181,81,flow,'amber'),txt(174,35,ground));
  routes.flight={
    name:'Flight',
    brief:'A model glider is ready for the wind tunnel. Measure its wings and predict its quiet trip across the test hall.',
    goal:'Connect a wing’s shape with the forces and speeds of a glide.',
    lessons:[
      lesson('Measure a tapered wing',
        'The chord runs from the front edge of a wing to the rear edge. On a straight taper its average is the mean of root and tip chords. Wing area equals full span times average chord.',
        'A wing 40 cm across tapers from 8 cm to 4 cm. Its average chord is 6 cm and area is 40 × 6 = 240 cm².',
        (int,j)=>{
          const tip=int(3,12),root=tip+2*int(1,6),span=10*int(4,16),chord=(root+tip)/2;
          const wing=(a,total)=>model('wing','A tapered model wing','The center chord is cyan and the tip chord is gold.',[root,tip,a,total,''],.98);
          if(!j)return ask(`A straight taper runs from ${root} cm at the root to ${tip} cm at the tip. What is its average chord?`,
            'Mean chord (cm)',chord,`Average the end widths. (${root} + ${tip}) ÷ 2`,wing('','? cm mean'));
          if(j===1)return ask(`A symmetric wing spans ${span} cm overall. Its chord tapers from ${root} cm to ${tip} cm. Find the plan area.`,
            'Area (cm²)',span*chord,`The mean chord is ${chord} cm. ${span} × ${chord}`,wing(span+' cm','? cm²'));
          return ask(`Each half of a symmetric wing spans ${span/2} cm. Its chord tapers from ${root} cm to ${tip} cm. Find the area of both halves together.`,
            'Area (cm²)',span*chord,`Double the half span. Multiply by the average chord. 2 × ${span/2} × (${root} + ${tip}) ÷ 2`,wing(span/2+' cm half','? cm²'));
        },'Straight edges. Measure all lengths in the top view.'),
      lesson('Compare wing shapes',
        'Aspect ratio describes how slender a wing is. Square the full span and divide by total wing area. For a rectangular wing this simplifies to span divided by chord.',
        'A 60 cm wing has area 450 cm². Its aspect ratio is 60 × 60 ÷ 450 = 8.',
        (int,j)=>{
          const r=int(4,16),c=int(5,15),b=c*r,a=b*c;
          const wing=(span,total,ratio,half='')=>model('wing','Wing dimensions from above','Use the whole span from one tip to the other.',[0,0,span+' cm'+half,total+' cm²'+half,'ratio '+ratio],1.14);
          if(!j)return ask(`A wing spans ${b} cm and covers ${a} cm². What is its aspect ratio?`,
            'Aspect ratio',r,`Divide squared span by area. ${b} × ${b} ÷ ${a}`,wing(b,a,'?'));
          if(j===1)return ask(`A model wing has span ${b} cm and aspect ratio ${r}. What is its total area?`,
            'Area (cm²)',a,`Divide squared span by aspect ratio. ${b} × ${b} ÷ ${r}`,wing(b,'?',r));
          return ask(`A symmetric wing measures ${b/2} cm from center to tip. Each half has area ${a/2} cm². Find the full wing’s aspect ratio.`,
            'Aspect ratio',r,`Use span ${b} cm and area ${a} cm². ${b} × ${b} ÷ ${a}`,wing(b/2,a/2,'?',' half'));
        }),
      lesson('Compare lift and drag',
        'Lift acts perpendicular to the airflow. Drag acts along it. The lift-to-drag ratio says how many units of lift accompany one unit of drag. Both forces use the same unit.',
        'At 24 N lift and 3 N drag, the ratio is 24 ÷ 3 = 8.',
        (int,j)=>{
          const ratio=int(5,21),d=int(3,18),lift=ratio*d,old=int(2,8);
          const view=(l,r,k)=>model('glider','Air forces on the model','Green shows lift and gold shows drag.',[l+' N',r+' N',k],.29,-1.01);
          if(!j)return ask(`A test wing gives ${lift} N of lift and ${d} N of drag. Find the lift-to-drag ratio.`,
            'Ratio',ratio,`Divide lift by drag. ${lift} ÷ ${d}`,view(lift,d,'ratio ?'));
          if(j===1)return ask(`A test wing produces ${lift} N of lift. Its lift-to-drag ratio is ${ratio}. Find drag.`,
            'Drag (N)',d,`Divide lift by the ratio. ${lift} ÷ ${ratio}`,view(lift,'?','ratio '+ratio));
          return ask(`A wing keeps ${lift} N of lift while drag falls from ${d+old} N by ${old} N. Find its new lift-to-drag ratio.`,
            'New ratio',ratio,`New drag is ${d+old} − ${old} = ${d} N. ${lift} ÷ ${d}`,view(lift,'?','ratio ?'));
        }),
      lesson('Predict a glide',
        'In a steady glide through still air, the glide ratio is horizontal distance divided by height lost. The height lost is the difference between start and finish heights.',
        'At a glide ratio of 7, dropping 4 m carries the model 7 × 4 = 28 m forward.',
        (int,j)=>{
          const r=int(4,18),h=int(3,19),low=int(2,9);
          if(!j)return ask(`A model glides with ratio ${r} and loses ${h} m of height. How far forward does it travel?`,
            'Forward (m)',r*h,`Multiply drop by glide ratio. ${h} × ${r}`,glide(h+' m','? m','ratio '+r));
          if(j===1)return ask(`A model moves forward ${r*h} m at a glide ratio of ${r}. How much height does it lose?`,
            'Drop (m)',h,`Divide horizontal distance by ratio. ${r*h} ÷ ${r}`,glide('? m',r*h+' m','ratio '+r));
          return ask(`A glider descends from ${low+h} m to ${low} m at a glide ratio of ${r}. What horizontal distance does it cover?`,
            'Forward (m)',r*h,`Subtract the ending height first. (${low+h} − ${low}) × ${r}`,glide('? m','? m','ratio '+r));
        },'Assume still air and a steady glide.'),
      lesson('Time the descent',
        'Sink rate is height lost per second. Use the positive drop between two levels. Divide by the sink rate for elapsed time, or multiply rate by time for height lost.',
        'A model falls from 15 m to 9 m while sinking at 0.5 m/s. It takes (15 − 9) ÷ 0.5 = 12 s.',
        (int,j)=>{
          const k=int(2,12),speed=k/5,t=5*int(2,15),low=int(2,10),h=k*t/5;
          if(!j)return ask(`A glider sinks at ${speed} m/s for ${t} seconds. How much height does it lose?`,
            'Drop (m)',h,`Multiply the sink rate by time. ${speed} × ${t}`,descent('start','? m lower',speed+' m/s',t+' s'));
          if(j===1)return ask(`A model loses ${h} m in ${t} seconds. Find its steady sink rate.`,
            'Sink rate (m/s)',speed,`Divide height lost by time. ${h} ÷ ${t}`,descent('start',h+' m lower','? m/s',t+' s'));
          return ask(`A model starts at ${low+h} m and sinks at ${speed} m/s. How many seconds until it reaches ${low} m?`,
            'Time (s)',t,`Spend only the height above the target. (${low+h} − ${low}) ÷ ${speed}`,descent(low+h+' m',low+' m',speed+' m/s','? seconds'));
        }),
      lesson('Ride a tailwind',
        'The model’s horizontal speed over the ground combines its own horizontal airspeed and wind. Add a tailwind and subtract a headwind. Multiply the result by time for distance.',
        'At an airspeed of 8 m/s into a 3 m/s headwind, the ground speed is 5 m/s. In 6 s it travels 30 m.',
        (int,j)=>{
          const a=int(11,25),v=int(2,9),t=int(3,24);
          if(!j)return ask(`A model moves ${a} m/s through the air with a ${v} m/s tailwind. What is its ground speed?`,
            'Speed (m/s)',a+v,`The air carries the model forward. ${a} + ${v}`,wind(a+' m/s air',v+' m/s tailwind',true,'? m/s ground'));
          if(j===1)return ask(`At an airspeed of ${a} m/s the model faces a ${v} m/s headwind. How far over the ground does it move in ${t} s?`,
            'Distance (m)',(a-v)*t,`Subtract the opposing wind. (${a} − ${v}) × ${t}`,wind(a+' m/s air',v+' m/s headwind',false,'? m in '+t+' s'));
          return ask(`A model travels ${t*(a+v)} m over the ground in ${t} s with a tailwind. Its airspeed is ${a} m/s. Find the wind speed.`,
            'Wind (m/s)',v,`Ground speed is ${t*(a+v)} ÷ ${t} = ${a+v} m/s. ${a+v} − ${a}`,wind(a+' m/s air','? tailwind',true,t*(a+v)+' m in '+t+' s'));
        },'Use constant horizontal speeds along the same straight line.')
    ]
  };

  /* 3D printing · a geometric simulator, ignoring travel and waste unless given. */
  parts.print=(s,thickness,count,height)=>{
    slab(s,[-3,-2.1,-1.43],[3,2.1,-1.28],'slate');
    for(let i=0;i<6;i++)slab(s,[-2.45,-1.35,-1.25+i*.31],[2.45,1.35,-1+i*.31],i===5?'amber':'teal',.83);
    slab(s,[.9,-.9,1.13],[1.7,-.1,1.73],'slate');
    edge(s,[1.3,-.5,.65],[1.3,-.5,1.18],'ivory',5);
    note(s,[-2.5,-1.4,1.05],thickness,'amber');note(s,[-2,-2.25,-1.5],count);note(s,[2.25,-1.1,-.46],height);
  };
  const raster=(width,length,rows)=>sheet('Each long pass deposits one row across the layer.',
    rect(49,27,208,82,'muted',.1),seq(6,i=>arrow(i%2?248:58,34+i*13,i%2?58:248,34+i*13,i%2?'cyan':'amber',2)),
    span(49,13,257,13),span(269,27,269,109),txt(160,9,length),txt(297,67,width),txt(154,124,rows,'cyan'));
  parts.sleeve=(s,width,wall,gap)=>{
    const w=2.4,b=1.8,t=wall>0&&width>0?w*2*wall/width:.46;
    slab(s,[-w,-b,-.8],[-w+t,b,.8],'cyan');
    slab(s,[w-t,-b,-.8],[w,b,.8],'cyan');
    slab(s,[-w+t,-b,-.8],[w-t,-b+t,.8],'blue');
    slab(s,[-w+t,b-t,-.8],[w-t,b,.8],'blue');
    edge(s,[-w,-b,.85],[-w+t,-b,.85],'amber',5);
    edge(s,[-w+t,0,.85],[w-t,0,.85],'lime',2);
    note(s,[-2.5,-1.98,.9],wall?wall+' mm':'? wall','amber');note(s,[0,0,1.1],gap,'lime');
    note(s,[.2,-2,-1.04],width?width+' mm outside':'? mm outside');
  };
  const infill=(core,fill,total)=>sheet('Only part of the inner region is filled with material.',
    rect(21,20,150,91,'amber',.25),rect(32,31,128,69,'cyan',.09),
    seq(6,i=>line(32+i*20,31,60+i*20,100,'cyan',2)),
    txt(96,65,fill,'cyan'),txt(240,89,core,'cyan'),txt(240,43,total,'amber'));
  parts.track=(s,a,b,c)=>{
    drum(s,-2.3,0,.35,.82,2.7,'amber');
    slab(s,[.2,-.45,-.92],[3.8,.45,-.52],'teal');
    face(s,[[.2,-.46,-.92],[.2,.46,-.92],[.2,.46,-.52],[.2,-.46,-.52]],'cyan');
    push(s,[-1.36,0,.42],[1,0,.42]);
    note(s,[-2.23,-1.6,-.72],a,'amber');note(s,[1.85,.4,1.03],b);note(s,[1.6,-.7,-1.2],c,'cyan');
  };
  const moves=(distance,speed,move,total)=>sheet('Solid paths deposit material and dashed paths cross gaps.',
    line(19,87,167,87,'cyan',5),line(167,87,226,55,'amber',2,true),line(226,55,304,55,'cyan',5),
    disc(19,87,4,'cyan',1),disc(304,55,4,'cyan',1),txt(92,111,distance,'cyan'),
    txt(90,65,speed),txt(250,105,move,'amber'),txt(160,19,total));
  routes.fabrication={
    name:'3D printing',
    brief:'A cracked camera sleeve needs a replacement. Slice its digital model into layers and trace each pass of the print head.',
    goal:'Budget the material and time for a simulated print.',
    lessons:[
      lesson('Slice a solid',
        'The height of a stack is the sum of its layer thicknesses. For equal layers divide total height by one thickness. If the first layer differs, account for it separately.',
        'A first layer of 0.3 mm and 20 more at 0.2 mm give a total height of 0.3 + 20 × 0.2 = 4.3 mm.',
        (int,j)=>{
          const k=int(1,4),h=k/10,n=5*int(4,32),height=k*n/10;
          const view=(count,total)=>model('print','A short sample stack','Gold marks the last layer of this sample stack.',[h+' mm/layer',count+' layers',total+' mm']);
          if(!j)return ask(`A part needs ${n} equal layers of ${h} mm each. How tall will it be?`,
            'Height (mm)',height,`Add the equal thicknesses. ${n} × ${h}`,view(n,'?'));
          if(j===1)return ask(`A part must be ${height} mm high. Its layers are ${h} mm thick. How many layers are needed?`,
            'Layers',n,`Divide height by layer thickness. ${height} ÷ ${h}`,view('?',height));
          return ask(`A part must reach ${height+.5} mm. Its first layer is 0.5 mm. All later layers are ${h} mm. How many layers in all?`,
            'Total layers',n+1,`The rest of the stack is ${height} mm. Add the first layer back to the count. ${height} ÷ ${h} + 1`,view('?',height+.5));
        }),
      lesson('Trace parallel rows',
        'An uninterrupted row fills one track width. Divide the layer width by track width to count rows. Multiply by the length of each straight pass to find the deposited path.',
        'Across 8 mm, tracks 0.4 mm wide give 20 rows. At 15 mm per row, that is 20 × 15 = 300 mm of material path.',
        (int,j)=>{
          const n=int(8,38),k=int(3,8),w=n*k/10,a=5*int(7,22),layers=int(2,8);
          if(!j)return ask(`A layer is ${w} mm wide. How many parallel tracks ${k/10} mm wide fill it without gaps?`,
            'Tracks',n,`Divide width by the width of one track. ${w} ÷ ${k/10}`,raster(w+' mm','one pass','? tracks'));
          if(j===1)return ask(`A layer contains ${n} straight tracks, each ${a} mm long. How far does the nozzle deposit material?`,
            'Path (mm)',n*a,`Count each pass once. ${n} × ${a}`,raster('',a+' mm',n+' tracks'));
          return ask(`Each of ${layers} layers is ${w} mm wide. Tracks are ${k/10} mm wide and ${a} mm long. Find the total deposited path.`,
            'Path (mm)',n*a*layers,`Each layer has ${w} ÷ ${k/10} = ${n} tracks. ${n} × ${a} × ${layers}`,raster(w+' mm',a+' mm',layers+' layers'));
        },'Ignore turns and gaps between passes.'),
      lesson('Leave a square opening',
        'A square sleeve has a wall on each side. Subtract two wall thicknesses from the outside width. The area of material in a cross section is outer square minus inner square.',
        'A 25 mm sleeve with 3 mm walls has an opening 25 − 6 = 19 mm across. The wall area is 25² − 19² = 264 mm².',
        (int,j)=>{
          const w=int(2,11),gap=int(16,42),a=gap+2*w;
          const view=(wall,out,text)=>model('sleeve','An open square sleeve','The opening loses a wall thickness at either end.',[out,wall,text],.89);
          if(!j)return ask(`A square sleeve is ${a} mm wide outside. Each wall is ${w} mm thick. How wide is the opening?`,
            'Opening (mm)',gap,`Remove both walls. ${a} − 2 × ${w}`,view(w,a,'? mm'));
          if(j===1)return ask(`A square sleeve is ${a} mm wide outside and ${gap} mm wide inside. What is one wall’s thickness?`,
            'Wall (mm)',w,`Share the difference equally. (${a} − ${gap}) ÷ 2`,view(0,a,gap+' mm'));
          return ask(`A square sleeve measures ${a} mm across outside with ${w} mm walls. What cross-sectional area is solid material?`,
            'Area (mm²)',a*a-gap*gap,`The opening is ${a} − 2 × ${w} = ${gap} mm across. ${a}² − ${gap}²`,view(w,a,'? opening'));
        },'The inner and outer squares have the same center.'),
      lesson('Fill the core',
        'Infill specifies the share of the interior printed solid. The shell is solid regardless of the chosen percentage. Remove the shell volume before applying the infill fraction.',
        'A shell takes 8 cm³. The core fills 25% of a 40 cm³ space. That uses 8 + 10 = 18 cm³ of material.',
        (int,j)=>{
          const core=20*int(2,18),p=5*int(3,17),shell=int(6,32),used=core*p/100;
          if(!j)return ask(`A part has a ${core} cm³ interior at ${p}% infill. How much solid material goes into the interior alone?`,
            'Infill (cm³)',used,`Use the interior fraction. ${core} × ${p} ÷ 100`,infill(core+' cm³ core',p+'%','? cm³ inside'));
          if(j===1)return ask(`A solid shell takes ${shell} cm³. The interior has volume ${core} cm³ at ${p}% infill. What volume of material is used in all?`,
            'Material (cm³)',shell+used,`Add the shell to ${used} cm³ of infill. ${shell} + ${used}`,infill(core+' cm³ core',p+'%',shell+' cm³ shell'));
          return ask(`A solid model would take ${core+shell} cm³. Keep a ${shell} cm³ solid shell but print the rest at ${p}% infill. How much material is saved?`,
            'Saved (cm³)',core-used,`Only the core saves material. (${core+shell} − ${shell}) × (${100-p} ÷ 100)`,infill('? core',p+'%',shell+' cm³ shell'));
        }),
      lesson('Match the volume',
        'A uniform strand’s volume is cross-sectional area times length. Reshaping it into a thinner track preserves volume in this model, so divide the volume by the new area.',
        'A 10 mm strand of area 2 mm² holds 20 mm³. An area of 0.25 mm² turns it into a track 20 ÷ 0.25 = 80 mm long.',
        (int,j)=>{
          const area=int(3,10)/2,n=2*int(5,35),v=area*n,d=pick(int,[.1,.2,.25,.5]);
          const view=(feed,total,track)=>model('track','The same volume in a thin track','A short strand can supply a much longer thin track.',[feed,total,track],.42,-.98);
          if(!j)return ask(`A ${n} mm length of filament has cross-sectional area ${area} mm². Find its volume.`,
            'Volume (mm³)',v,`Use the area along the strand. ${n} × ${area}`,view(n+' mm',area+' mm²','? mm³'));
          if(j===1)return ask(`The nozzle turns ${v} mm³ into a uniform track of area ${d} mm². How long is the track?`,
            'Track (mm)',v/d,`Divide available volume by track area. ${v} ÷ ${d}`,view(v+' mm³',d+' mm²','? mm'));
          return ask(`The printer feeds ${n} mm of filament with area ${area} mm². The track has area ${d} mm². Find the deposited length.`,
            'Length (mm)',v/d,`The filament contains ${n} × ${area} = ${v} mm³. ${v} ÷ ${d}`,view(n+' mm',d+' mm² track','? mm'));
        },'Assume constant volume and no waste.'),
      lesson('Time the build',
        'For each type of motion divide distance by its own speed. Add the times. If the printer pauses between layers, count the joins between layers.',
        'A 2 s print pass and a 1 s move take 3 s per layer. Four layers take 12 s plus three pauses of 1 s, or 15 s.',
        (int,j)=>{
          const t=int(4,28),r=5*int(4,14),u=int(2,9),n=int(3,12),p=int(2,6);
          const path=(move,total)=>moves(t*r+' mm',r+' mm/s',move,total);
          if(!j)return ask(`A nozzle lays ${t*r} mm at ${r} mm/s. How long does this pass last?`,
            'Time (s)',t,`Divide path length by speed. ${t*r} ÷ ${r}`,path('one pass','? seconds'));
          if(j===1)return ask(`The nozzle prints ${t*r} mm at ${r} mm/s and moves across ${2*u*r} mm of gaps at ${2*r} mm/s. Find the total time.`,
            'Total (s)',t+u,`Print time is ${t} s and travel takes ${u} s. ${t} + ${u}`,path(2*u*r+' mm travel','? seconds'));
          return ask(`Each of ${n} layers needs ${t*r} mm at ${r} mm/s. The printer pauses ${p} s between layers. How many seconds in all?`,
            'Build (s)',n*t+(n-1)*p,`Each layer takes ${t} s. Include ${n-1} pauses. ${n} × ${t} + ${n-1} × ${p}`,path(p+' s pauses',n+' layers'));
        },'Count only the stated motions and pauses.')
    ]
  };

  /* Earth and sky · observations from the field stations */
  parts.gauge=(s,tip,count,total)=>{
    // Cutaway with the funnel and the two alternating buckets.
    s.surface((a,t)=>[(.2+1.55*t)*cos(a),(.2+1.55*t)*sin(a),.5+t],{u:[0,TAU],nu:24,nv:5,color:s.colors.blue,alpha:.4});
    for(const k of [-1,0,1])push(s,[k,0,2.32],[k,0,1.38],'cyan',2.4);
    slab(s,[-2.1,-.77,-1.66],[2.1,.77,-1.5],'slate');
    for(const sign of [-1,1]){
      const x=1.87*sign,z=sign*.34;
      face(s,[[0,-.67,-.91],[0,-.67,.04],[x,-.67,z]],sign>0?'cyan':'amber',.62);
      face(s,[[0,-.67,-.91],[x,-.67,z],[x,.67,z],[0,.67,-.91]],sign>0?'cyan':'amber');
    }
    drum(s,0,0,-.98,.26,1.5,'slate');
    note(s,[-2.1,0,.41],tip,'amber');note(s,[1.82,0,.65],count);note(s,[.4,-.8,-1.98],total);
  };
  const anomaly=(normal,today,diff)=>sheet('An anomaly is the signed distance from the local baseline.',
    rect(13,51,102,31,'violet',.25),rect(209,51,102,31,'cyan',.28),arrow(119,66,205,66),
    txt(64,105,'usual','violet'),txt(260,105,'today','cyan'),txt(64,66,normal),txt(260,66,today),txt(162,27,diff,'amber'));
  const humidity=(actual,sat,percent,fraction)=>sheet('Compare the vapor reading with saturation at this temperature.',
    rect(26,52,272,30,'muted',.15),rect(26,52,272*fraction,30,'cyan',.4),span(26,99,298,99,'amber'),
    txt(98,67,actual,'cyan'),txt(162,118,sat,'amber'),txt(162,25,percent));
  const cloud=(t,d,step,height)=>sheet('The cloud begins where air temperature reaches the dew point.',
    line(55,24,143,99,'amber',3),line(188,24,143,99,'cyan',3),
    [115,143,171].map((x,i)=>disc(x,i===1?111:104,i===1?17:13,'ink',.4)),
    span(224,24,224,99,'violet'),txt(51,10,t,'amber'),txt(181,10,d,'cyan'),txt(277,61,height,'violet'),txt(118,64,step));
  parts.wind=(s,n,t,v)=>{
    const center=[0,0,.7];edge(s,[0,0,-2.1],center,'slate',7);
    for(let i=0;i<3;i++){
      const a=i*TAU/3,p=[1.94*cos(a),1.94*sin(a),.7];
      edge(s,center,p,'ivory',3);
      s.surface((b,h)=>{
        const radial=.58*cos(h)*cos(b),tangent=.58*sin(h);
        return [p[0]+radial*cos(a)-tangent*sin(a),p[1]+radial*sin(a)+tangent*cos(a),p[2]+.58*cos(h)*sin(b)];
      },{u:[0,TAU],v:[0,TAU/4],nu:14,nv:6,color:i?'#7bbec7':s.colors.amber});
    }
    push(s,[-3,-1.54,-.42],[-.62,-1.54,-.42],'cyan');
    note(s,[-2,0,1.63],n+' turns','amber');note(s,[1.25,1.1,-.36],t+' s');note(s,[.2,-.5,-1.8],v);
  };
  const isobars=(left,right,step,info,gaps)=>sheet('Pressure is constant along each curve and falls toward the right.',
    seq(gaps+1,i=>seq(12,k=>{
      const x=t=>38+246*i/gaps+15*cos((t/12-.5)*Math.PI);
      return line(x(k),24+k*7,x(k+1),31+k*7,i?'cyan':'amber',2);
    })),txt(48,121,left,'amber'),txt(279,121,right,'cyan'),txt(160,67,step),txt(159,8,info));
  routes.weather={
    name:'Weather',
    brief:'A cloud crosses the ridge. Read a rain gauge, inspect an instrument tower and map the air over the valley.',
    goal:'Turn instrument readings into a picture of the atmosphere.',
    lessons:[
      lesson('Read a rain gauge',
        'A tipping bucket records the same rainfall depth at every tip. If the counter starts above zero, use only the increase during the interval.',
        'Each tip means 0.2 mm. If the count rises from 9 to 24, rainfall is (24 − 9) × 0.2 = 3 mm.',
        (int,j)=>{
          const t=pick(int,[1,2,5]),n=int(6,80),start=int(5,100),depth=n*t/10;
          const gauge=(count,total)=>model('gauge','A tipping rain gauge','Each bucket tip advances the counter once.',[t/10+' mm/tip',count,total+' mm'],.25);
          if(!j)return ask(`A rain gauge records ${n} tips of ${t/10} mm each. How much rain fell?`,
            'Rain (mm)',depth,`Multiply tips by depth per tip. ${n} × ${t/10}`,gauge(n+' tips','?'));
          if(j===1)return ask(`A gauge logs ${depth} mm of rain at ${t/10} mm per tip. How many times did the bucket tip?`,
            'Tips',n,`Divide recorded depth by one bucket’s depth. ${depth} ÷ ${t/10}`,gauge('? tips',depth));
          return ask(`A gauge counter rises from ${start} to ${start+n} with no reset. Each tip records ${t/10} mm. What rainfall was logged in that interval?`,
            'Rain (mm)',depth,`Only the new tips count. (${start+n} − ${start}) × ${t/10}`,gauge(start+' → '+(start+n),'?'));
        }),
      lesson('Compare local temperatures',
        'A temperature anomaly compares a reading with the usual value for that place and date. Subtract the usual value. Positive means warmer and negative means cooler.',
        'A station usually reads 14°C. Today it reads 10°C. The anomaly is 10 − 14 = −4°C.',
        (int,j)=>{
          const a=int(12,23),b=int(10,18),d=int(1,10),e=int(1,9);
          if(!j)return ask(`The valley usually reads ${a}°C today. Its sensor shows ${a+d}°C. Find the temperature anomaly.`,
            'Anomaly (°C)',d,`Subtract the usual reading. ${a+d} − ${a}`,anomaly(a+'°C',a+d+'°C','?°C anomaly'));
          if(j===1)return ask(`The ridge normally reads ${b}°C. Its anomaly today is −${e}°C. What temperature does the sensor show?`,
            'Reading (°C)',b-e,`A negative anomaly lowers the reading. ${b} − ${e}`,anomaly(b+'°C','?°C','−'+e+'°C anomaly'));
          return ask(`The valley reads ${a+d}°C against its usual ${a}°C. The ridge reads ${b-e}°C against ${b}°C. How much higher is the valley anomaly?`,
            'Difference (°C)',d+e,`The valley is ${d}°C warmer than usual and the ridge ${e}°C cooler. ${d} + ${e}`,sheet('Compare each station with its own usual temperature.',
              txt(67,106,'station','muted'),txt(166,106,'usual','violet'),txt(262,106,'today','cyan'),
              line(24,91,304,91),txt(67,71,'valley'),txt(166,71,a+'°C','violet'),txt(262,71,a+d+'°C','cyan'),
              txt(67,35,'ridge'),txt(166,35,b+'°C','violet'),txt(262,35,b-e+'°C','cyan')));
        }),
      lesson('Check the humidity',
        'Relative humidity compares the actual water vapor pressure to the saturation vapor pressure at the same temperature. Divide and multiply by 100. Both pressures must use the same unit.',
        'Actual vapor pressure of 12 hPa against saturation at 20 hPa gives 12 ÷ 20 = 0.6, or 60% relative humidity.',
        (int,j)=>{
          const p=int(4,18)*5,sat=4*int(3,11),a=p*sat/100;
          if(!j)return ask(`Actual vapor pressure is ${a} hPa. Saturation at this temperature is ${sat} hPa. What is the relative humidity?`,
            'Humidity (%)',p,`Compare actual pressure with saturation. 100 × ${a} ÷ ${sat}`,humidity(a+' hPa',sat+' hPa saturation','?%',p/100));
          if(j===1)return ask(`Humidity is ${p}% and saturation vapor pressure is ${sat} hPa. Find the actual vapor pressure.`,
            'Actual (hPa)',a,`Take the humidity fraction of saturation. ${p} × ${sat} ÷ 100`,humidity('? hPa',sat+' hPa saturation',p+'%',p/100));
          return ask(`At ${p}% relative humidity, saturation vapor pressure is ${sat} hPa. With temperature fixed, how much more vapor pressure would reach saturation?`,
            'Increase (hPa)',(100-p)*sat/100,`The unused share is ${100-p}%. ${sat} × ${100-p} ÷ 100`,humidity('vapor',sat+' hPa saturation',p+'% · ? hPa more',p/100));
        },'hPa means hectopascals.'),
      lesson('Locate a cloud base',
        'Dew point is the temperature where saturation begins. In this model, rising air cools faster than its dew point falls. Divide their starting temperature gap by the rate at which that gap closes.',
        'A gap of 12°C closing at 8°C per kilometer vanishes after 12 ÷ 8 = 1.5 km.',
        (int,j)=>{
          const n=int(2,13),d=int(1,10),t=d+2*n,alt=int(2,15)*100;
          if(!j)return ask(`The temperature gap starts at ${2*n}°C and closes at 8°C per kilometer. How far must the air rise to reach saturation?`,
            'Rise (km)',n/4,`Divide starting gap by closure per kilometer. ${2*n} ÷ 8`,cloud('air','dew point',2*n+'°C gap','? km'));
          if(j===1)return ask(`Air begins at ${t}°C and its dew point at ${d}°C. The gap closes at 8°C per kilometer. Find the rise to cloud base.`,
            'Rise (km)',n/4,`Find the starting gap first. (${t} − ${d}) ÷ 8`,cloud(t+'°C',d+'°C','gap ?','? km'));
          return ask(`A station lies ${alt} m above sea level. Air starts ${2*n}°C above its dew point. Each kilometer up, air cools 10°C and dew point falls 2°C. Find the cloud base above sea level in meters.`,
            'Altitude (m)',alt+250*n,`The gap closes at 10 − 2 = 8°C/km. Add the station elevation. ${alt} + ${2*n} ÷ 8 × 1000`,cloud('air','dew point',2*n+'°C gap','? m rise'));
        },'Use a constant change with height until the two temperatures meet.'),
      lesson('Read a spinning gauge',
        'A cup anemometer records turns. Divide by elapsed seconds for turns per second. Multiply by this instrument’s calibration factor to obtain wind speed.',
        'For 18 turns in 6 seconds the wheel makes 3 turns per second. A factor of 2 m per turn gives 6 m/s.',
        (int,j)=>{
          const r=int(2,16),t=int(3,19),k=int(3,15)/4;
          const rotor=(n,v)=>model('wind','A cup anemometer','The wind turns the cups around the vertical shaft.',[n,t,v],.49);
          if(!j)return ask(`A wind gauge turns ${r*t} times in ${t} seconds. How many turns does it average each second?`,
            'Turns per second',r,`Divide turns by elapsed time. ${r*t} ÷ ${t}`,rotor(r*t,'? turns/s'));
          if(j===1)return ask(`Each turn represents ${k} m of wind travel. The gauge makes ${r*t} turns in ${t} s. Find the average wind speed.`,
            'Speed (m/s)',k*r,`The cups make ${r} turns per second. ${k} × ${r}`,rotor(r*t,'? m/s'));
          return ask(`A wind gauge records ${r*t} turns in ${t} seconds while a reference reads ${r*k} m/s. Find the calibration in meters per turn.`,
            'Meters per turn',k,`The air travels ${r*k*t} m. Divide by the number of turns. ${r*k*t} ÷ ${r*t}`,rotor(r*t,r*k+' m/s'));
        },'Use a linear calibration with zero offset.'),
      lesson('Trace the isobars',
        'An isobar joins points of equal air pressure. The contour interval is the pressure change across one gap. A pressure gradient compares the total change with the distance across it.',
        'From 1010 hPa to 998 hPa across three gaps, each interval is 4 hPa. Across 60 km the gradient magnitude is 12 ÷ 60 = 0.2 hPa/km.',
        (int,j)=>{
          const step=int(2,9),g=int(3,8),high=1000+int(3,24),low=high-step*g,km=g*10;
          if(!j)return ask(`A track crosses ${g} gaps between isobars. Pressure falls ${step} hPa per gap. What is the total drop?`,
            'Drop (hPa)',step*g,`Count one pressure change per gap. ${g} × ${step}`,isobars('high','low',step+' hPa/gap',g+' gaps in all',g));
          if(j===1)return ask(`A map falls from ${high} hPa to ${low} hPa across ${g} equal contour intervals. Find the pressure drop per interval.`,
            'Interval (hPa)',step,`Divide the full drop by the number of gaps. (${high} − ${low}) ÷ ${g}`,isobars(high+' hPa',low+' hPa','? hPa/gap',g+' gaps in all',g));
          return ask(`Pressure falls from ${high} hPa to ${low} hPa over ${km} km. What is the magnitude of the average pressure change per kilometer?`,
            'Rate (hPa/km)',step/10,`Use the positive drop per distance. (${high} − ${low}) ÷ ${km}`,isobars(high+' hPa',low+' hPa','? hPa/km',km+' km',g));
        })
    ]
  };

  /* Geology · imaginary outcrops and idealized wave records. */
  parts.strata=(s,top,bottom,thickness)=>{
    const heights=[-1.7,-.67,.5,1.62],colors=['slate','amber','teal'];
    for(let i=0;i<3;i++)slab(s,[-2.25,-1.48,heights[i]],[2.25,1.48,heights[i+1]-.045],colors[i]);
    edge(s,[-2.36,-1.57,1.59],[-2.36,-1.57,-1.7],'ivory',1.5);
    for(const z of heights)edge(s,[-2.68,-1.56,z],[-2.15,-1.56,z],'ivory',2);
    note(s,[-2.72,-1.5,.62],top);note(s,[-2.72,-1.5,-.8],bottom);note(s,[1.4,-1.57,-.12],thickness,'amber');
  };
  const settle=(rate,t,depth)=>sheet('New sediment settles on top of older layers.',
    seq(5,i=>rect(27,17+i*14,131,13,i%2?'amber':'cyan',.19+.07*i)),
    seq(6,i=>disc(35+23*i,94+(i*17)%27,2.6,'amber',.85)),span(175,17,175,87),
    txt(246,103,rate,'amber'),txt(246,67,depth,'cyan'),txt(246,31,t));
  parts.ridge=(s,left,right,total)=>{
    for(const sign of [-1,1]){
      slab(s,[sign*.06,-1.4,-1.19],[sign*3.1,1.4,-.19],sign===-1?'teal':'blue');
      face(s,[[sign*.08,-1.4,.48],[sign*1.1,-1.4,-.19],[sign*1.1,1.4,-.19],[sign*.08,1.4,.48]],'sage');
      push(s,[sign*.42,0,.74],[sign*2.7,0,.74],sign<0?'cyan':'amber',4);
    }
    edge(s,[0,-1.42,.45],[0,1.42,.45],'pink',3);
    note(s,[-2.1,0,1.35],left,'cyan');note(s,[2.1,0,1.35],right,'amber');note(s,[.4,-1.55,-1.48],total);
  };
  parts.fault=(s,a,b,difference)=>{
    for(const sign of [-1,1]){
      const x=.08*sign,z=sign*.62;
      slab(s,[x,-1.3,-1.8],[2.62*sign,1.3,z-.24],'slate');
      slab(s,[x,-1.3,z-.23],[2.62*sign,1.3,z+.08],'amber');
      slab(s,[x,-1.3,z+.09],[2.62*sign,1.3,z+.96],'teal',.82);
    }
    edge(s,[-.14,-1.55,-.58],[.14,-1.55,.62],'lime',2.3);
    note(s,[-2.37,-1.35,-.72],a,'amber');note(s,[1.75,-1.35,.58],b,'amber');note(s,[0,-1.5,1.5],difference,'lime');
  };
  const erode=(up,down,net)=>sheet('Rock rises from below while erosion removes material at the surface.',
    poly([[17,24],[52,46],[109,53],[161,106],[281,38],[305,24]],'cyan',.26),
    arrow(116,28,116,70,'cyan',4),arrow(198,113,245,79,'amber',4),
    txt(69,93,up,'cyan'),txt(261,115,down,'amber'),txt(162,10,net));
  const seismogram=(first,last,info)=>sheet('The same event sends a fast pulse and a slower one.',
    line(14,67,310,67,'muted',1),osc(44,67,53,14,'cyan'),osc(205,67,89,28,'amber'),
    line(44,44,44,94,'cyan',1,true),line(205,18,205,113,'amber',1,true),span(44,32,205,32,'violet'),
    txt(64,117,first,'cyan'),txt(248,117,last,'amber'),txt(155,11,info,'violet'));
  routes.geology={
    name:'Geology',
    brief:'Trace a gold stripe through a rock sample and across a fault. Read the history written into the changing landscape.',
    goal:'Use layers, plate motion and pulse timing to reconstruct a landscape.',
    lessons:[
      lesson('Read a rock core',
        'Depth increases downward from the same surface. The thickness of a horizontal layer equals the depth at its bottom minus the depth at its top.',
        'A band extends from 7 m down to 13 m down. It is 13 − 7 = 6 m thick.',
        (int,j)=>{
          const h=int(3,22),a=int(3,28),b=int(2,14);
          const rock=(top,bottom,diff)=>model('strata','Cutaway through rock layers','Depth is measured down from the top of the block.',[top,bottom,diff],.36,-1.17);
          if(!j)return ask(`The top of a gold band is ${a} m deep and its base is ${a+h} m deep. How thick is the band?`,
            'Thickness (m)',h,`Subtract the depth of the top. ${a+h} − ${a}`,rock(a+' m',a+h+' m','? m thick'));
          if(j===1)return ask(`A band begins ${a} m down and is ${h} m thick. How deep is its base?`,
            'Depth (m)',a+h,`Go deeper by the thickness. ${a} + ${h}`,rock(a+' m','? m',h+' m thick'));
          return ask(`A core is ${a+h+b} m long. The top ${a} m and bottom ${b} m are dark rock. How thick is the single gold layer between them?`,
            'Thickness (m)',h,`Remove the two dark sections. ${a+h+b} − ${a} − ${b}`,rock(a+' m above',b+' m below','? m'));
        }),
      lesson('Date a sediment layer',
        'With steady deposition, thickness equals the annual rate times elapsed years. Convert both lengths to the same unit. The model leaves out erosion and compaction.',
        'At 0.5 mm each year, a layer 3 cm or 30 mm thick took 30 ÷ 0.5 = 60 years to form.',
        (int,j)=>{
          const k=int(2,16),years=10*int(4,40),mm=years*k/10;
          if(!j)return ask(`Sediment builds up by ${k/10} mm per year for ${years} years. How thick is the layer?`,
            'Thickness (mm)',mm,`Multiply rate by elapsed time. ${k/10} × ${years}`,settle(k/10+' mm/year',years+' years','? mm'));
          if(j===1)return ask(`A ${mm} mm layer forms at ${k/10} mm per year. How many years does it record?`,
            'Years',years,`Divide thickness by annual buildup. ${mm} ÷ ${k/10}`,settle(k/10+' mm/year','? years',mm+' mm'));
          return ask(`A core contains ${mm/10} cm of sediment from ${years} years. What was the average buildup in millimeters per year?`,
            'Rate (mm/year)',k/10,`The layer is ${mm} mm thick. ${mm} ÷ ${years}`,settle('? mm/year',years+' years',mm/10+' cm'));
        },'Assume steady accumulation with no loss or compaction. 1 cm = 10 mm.'),
      lesson('Open an ocean basin',
        'When two plates move away from the ridge in opposite directions, the opening speed is the sum of their speeds. A rate of 1 mm per year opens 1 km in a million years.',
        'The left plate moves 6 mm per year and the right 9. In 2 million years the gap grows (6 + 9) × 2 = 30 km.',
        (int,j)=>{
          const a=int(6,35),b=int(4,26),t=int(2,14);
          const view=(left,right,total)=>model('ridge','Two retreating plates','Both sides move away from the ridge in the middle.',[left+' mm/yr',right+' mm/yr',total],.42);
          if(!j)return ask(`Two plates move apart at ${a} and ${b} mm per year relative to the ridge. What is their combined opening speed?`,
            'Rate (mm/year)',a+b,`The two sides move in opposite directions. ${a} + ${b}`,view(a,b,'? mm/yr'));
          if(j===1)return ask(`A basin opens ${a+b} mm per year. One side moves ${a} mm per year away from the ridge. How fast does the other side move outward?`,
            'Rate (mm/year)',b,`Subtract the known side’s rate. ${a+b} − ${a}`,view(a,'?',a+b+' mm/yr'));
          return ask(`Two plates move away from a ridge at ${a} and ${b} mm per year. How much wider is the basin after ${t} million years?`,
            'Growth (km)',(a+b)*t,`Each million years adds ${a+b} km. (${a} + ${b}) × ${t}`,view(a,b,'? km wider'));
        },'Motions are opposite and steady. 1 mm/year for a million years gives 1 km.'),
      lesson('Match a broken stripe',
        'A fault splits a layer that used to be level. Compare the elevation of the same edge of the stripe on both sides. Their difference is the vertical offset.',
        'The top of one stripe lies at 18 m and its partner at 25 m. Their vertical offset is 25 − 18 = 7 m.',
        (int,j)=>{
          const low=int(12,54),step=int(4,26),extra=int(2,12);
          const view=(left,right,offset)=>model('fault','Matching layers at a fault','Trace the gold layer to the other side of the break.',[left+' m',right+' m',offset+' m apart'],.29);
          if(!j)return ask(`A once-level stripe now lies at elevations ${low} m and ${low+step} m. Find its vertical offset.`,
            'Offset (m)',step,`Use the higher elevation minus the lower. ${low+step} − ${low}`,view(low,low+step,'?'));
          if(j===1)return ask(`The lower stripe is at ${low} m. Its match is ${step} m higher. What is the elevation on the higher side?`,
            'Elevation (m)',low+step,`Add the offset to the lower position. ${low} + ${step}`,view(low,'?',step));
          return ask(`A stripe starts level at ${low} m. One side rises ${step} m while the other falls ${extra} m. Find the new vertical offset.`,
            'Offset (m)',step+extra,`The two final elevations are ${low+step} m and ${low-extra} m. ${low+step} − ${low-extra}`,view('−'+extra,'+'+step,'?'));
        }),
      lesson('Watch a ridge change',
        'Uplift brings rock upward. Erosion removes material from the top. Subtract erosion from uplift for the net change in surface height, then multiply by elapsed time.',
        'A rise of 4 mm per year and loss of 1 mm per year give a net gain of 3 mm per year or 30 mm per decade.',
        (int,j)=>{
          const u=int(4,16),e=int(2,11),t=10*int(2,14);
          if(!j)return ask(`A ridge rises ${u+e} mm while erosion removes ${e} mm in the same year. What height does it gain?`,
            'Net gain (mm)',u,`Subtract the removed thickness. ${u+e} − ${e}`,erode(u+e+' mm up',e+' mm lost','? mm gain'));
          if(j===1)return ask(`Uplift adds ${u+e} mm in a year, but the surface gains only ${u} mm. How much did erosion remove?`,
            'Erosion (mm)',e,`Measure the difference. ${u+e} − ${u}`,erode(u+e+' mm up','? mm lost',u+' mm gain'));
          return ask(`Uplift adds ${u+e} mm per year and erosion takes ${e} mm per year. How many centimeters does the ridge gain in ${t} years?`,
            'Gain (cm)',u*t/10,`The net rate is ${u} mm/year. Change millimeters to centimeters. ${u} × ${t} ÷ 10`,erode(u+e+' mm/year',e+' mm/year','? cm in '+t+' years'));
        },'Ignore other changes in height. 1 cm = 10 mm.'),
      lesson('Separate two pulses',
        'The faster P wave arrives before the slower S wave. In this uniform model, both cover 6 km in different times. Count the extra second of delay per 6 km to infer distance.',
        'Over 30 km, the P wave takes 5 s and the S wave takes 10 s. Their arrival gap is 10 − 5 = 5 s.',
        (int,j)=>{
          const t=int(6,48),start=int(12,58);
          if(!j)return ask(`Two pulses travel ${6*t} km from the same event. How many seconds pass between their arrivals?`,
            'Gap (s)',t,`The S wave takes ${2*t} s and the P wave takes ${t} s. ${2*t} − ${t}`,seismogram('P wave','S wave',6*t+' km path · ? s apart'));
          if(j===1)return ask(`The S wave arrives ${t} s after the P wave. How far did the two waves travel?`,
            'Distance (km)',6*t,`Each 6 km adds 1 s of delay. ${t} × 6`,seismogram('P wave','S wave',t+' s apart'));
          return ask(`A clock records a P wave at ${start+t} s and an S wave at ${start+2*t} s. At what clock time did the event occur?`,
            'Clock time (s)',start,`The S wave takes twice as long. The gap ${t} s equals the P travel time. ${start+t} − ${t}`,seismogram('P at '+(start+t)+' s','S at '+(start+2*t)+' s','arrival gap'));
        },'Both start together on the same path. Use 6 km/s for P and 3 km/s for S.')
    ]
  };

  /* Oceans · tide logs, drift and a sounding line */
  const tide=(low,high,change)=>sheet('The tidal range is the vertical gap between high and low water.',
    rect(25,20,194,83,'cyan',.13),rect(25,20,194,18,'cyan',.37),
    line(25,38,224,38,'violet',2.4),line(25,103,224,103,'cyan',2.4),
    rect(62,15,10,110,'muted',.6),span(238,38,238,103,'amber'),
    txt(145,118,high,'cyan'),txt(146,23,low,'violet'),txt(282,70,change,'amber'));
  const train=(count,dist,period,say)=>{
    const x=18,dx=288/(count-1),n=18*(count-1);
    const wave=k=>[x+288*k/n,68+26*cos(TAU*k/18)];
    return sheet(say,seq(n,i=>line(...wave(i),...wave(i+1),'cyan',2.4)),
      seq(count,i=>disc(x+dx*i,94,3,'amber',1)),span(x,24,306,24),
      txt(162,120,period,'amber'),txt(162,8,dist));
  };
  parts.buoy=(s,v,t,d)=>{
    s.surface((x,y)=>[x,y,.1*sin(4*x+y)],{u:[-3.2,3.2],v:[-1.8,1.8],nu:24,nv:7,color:s.colors.blue,alpha:.6});
    s.surface((a,h)=>[-1.8+.53*(1-h)*cos(a),.53*(1-h)*sin(a),.91*h],{u:[0,TAU],nu:18,nv:4,color:s.colors.amber});
    edge(s,[-1.8,0,.7],[-1.8,0,1.58],'ivory',2);
    face(s,[[-1.8,0,1.57],[-.99,0,1.37],[-1.8,0,1.13]],'pink');
    for(const y of [-1.2,0,1.2])push(s,[-.76,y,.2],[2.6,y,.2],'cyan',2.8);
    note(s,[-2.3,-1.5,-.5],t);note(s,[1.35,0,1.03],v,'cyan');note(s,[1.5,-1.5,-.64],d);
  };
  parts.sounder=(s,time,speed,depth)=>{
    s.surface((x,y)=>[x,y,-1.86+.12*sin(x*2+y)],{u:[-2.9,2.9],v:[-1.5,1.5],nu:18,nv:8,color:s.colors.teal});
    slab(s,[-2.9,-1.5,1.2],[2.9,1.5,1.26],'blue',.22);
    slab(s,[-.93,-.57,1.1],[.93,.57,1.72],'ivory');
    slab(s,[-.27,-.39,1.72],[.43,.39,2.13],'blue');
    push(s,[-.21,0,1.1],[-.21,0,-1.82],'amber',3.5);
    push(s,[.21,0,-1.82],[.21,0,1.1],'cyan',3.5);
    note(s,[-2,-.4,1.06],time);note(s,[1.64,.6,-.09],depth);note(s,[-2.42,-.57,-1.27],speed);
  };
  const mixwater=(upper,lower,total,share=.5)=>sheet('Thicker layers contribute more water to the final temperature.',
    rect(20,23,104,83,'cyan',.32),rect(20,106-83*share,104,83*share,'amber',.54),arrow(135,65,185,65,'ink'),
    rect(199,23,104,83,'violet',.4),txt(72,106-41.5*share,upper),txt(72,64.5-41.5*share,lower),txt(251,66,total),
    txt(72,123,'before'),txt(251,123,'mixed'));
  routes.oceans={
    name:'Oceans',
    brief:'A buoy has drifted over a shelf. Read the surface record, then sound the seabed beneath it.',
    goal:'Connect tide heights, wave spacing, currents and depth.',
    lessons:[
      lesson('Read a tide gauge',
        'Tidal range is high water minus low water using the same reference level. Low water can fall below zero. Subtracting a negative reading adds its distance below zero.',
        'High water is at 4 m and low water at −1 m. The range is 4 − (−1) = 5 m.',
        (int,j)=>{
          const a=int(4,38),b=int(3,39),high=(a+b)/10;
          if(!j)return ask(`High water reaches ${high} m and low water ${a/10} m above the same mark. What is the tidal range?`,
            'Range (m)',b/10,`Subtract the lower level. ${high} − ${a/10}`,tide(a/10+' m',high+' m','? m'));
          if(j===1)return ask(`Low water is ${a/10} m above the mark. The tidal range is ${b/10} m. Find high water above that mark.`,
            'High (m)',high,`Add the range to low water. ${a/10} + ${b/10}`,tide(a/10+' m','? m',b/10+' m'));
          return ask(`The tide falls from ${b/10} m to −${a/10} m on the same gauge. How far does it fall?`,
            'Fall (m)',high,`The fall crosses zero. Add both distances. ${b/10} + ${a/10}`,tide('−'+a/10+' m',b/10+' m','? m'));
        }),
      lesson('Time the high tides',
        'A period runs from one high tide to the next. A record including both end peaks has one fewer period than peaks. Use equal periods in this model.',
        'A 36 hour record from the first to the fourth high tide has three periods. Each takes 36 ÷ 3 = 12 hours.',
        (int,j)=>{
          const k=int(44,54),g=int(2,8),t=g*k/4;
          const peaks=(dist,period)=>train(g+1,dist,period,'Count one time interval between each pair of neighboring high tides.');
          if(!j)return ask(`A survey spans ${g} complete tidal periods lasting ${k/4} hours each. How many hours pass?`,
            'Time (h)',t,`Add the periods. ${g} × ${k/4}`,peaks('? hours in all',k/4+' h per period'));
          if(j===1)return ask(`From the first of ${g+1} high tides to the last takes ${t} hours. What is the period in hours?`,
            'Period (h)',k/4,`The peaks enclose ${g} intervals. ${t} ÷ ${g}`,peaks(t+' hours in all','? hours per period'));
          const first=int(1,14);
          return ask(`The first observed high tide is ${first} hour${first===1?'':'s'} after logging starts. Highs repeat every ${k/4} hours. At what elapsed hour does high tide number ${g+1} arrive?`,
            'Elapsed (h)',first+t,`Wait ${g} intervals after the first high. ${first} + ${g} × ${k/4}`,peaks('time from start ?',k/4+' h per period'));
        },'Assume one high tide per cycle with constant period.'),
      lesson('Track a drifter',
        'A freely floating buoy moves with the current. Multiply speed by time for each stretch. Subtract a return trip if the current reverses.',
        'An eastward drift of 14 km followed by 6 km west leaves the buoy 14 − 6 = 8 km east of its start.',
        (int,j)=>{
          const k=int(3,20),t=int(4,16),back=int(1,t-2);
          const view=(speed,time,dist)=>model('buoy','A drifting buoy','The arrows show the initial current carrying the buoy.',[speed+' km/h',time,dist],.41);
          if(!j)return ask(`A current carries a buoy east at ${k/10} km/h for ${t} hours. How far does it drift?`,
            'Drift (km)',t*k/10,`Use the current speed for every hour. ${k/10} × ${t}`,view(k/10,t+' h','? km'));
          if(j===1)return ask(`A buoy drifts ${t*k/10} km in ${t} hours along a straight current. Find the average current speed.`,
            'Speed (km/h)',k/10,`Divide drift distance by time. ${t*k/10} ÷ ${t}`,view('?',t+' h',t*k/10+' km'));
          return ask(`A buoy drifts east for ${t} hours at ${k/10} km/h. Then the current reverses for ${back} hour${back===1?'':'s'} at the same speed. How far east does it finish?`,
            'East (km)',k*(t-back)/10,`The return cancels ${back} hour${back===1?'':'s'} of forward travel. (${t} − ${back}) × ${k/10}`,view(k/10,t+' h east','? km net'));
        }),
      lesson('Measure a wave train',
        'In a snapshot, one wavelength runs from a crest to the next crest. Divide the distance from first to last by the number of spaces. One wavelength passes a fixed point each period.',
        'Six crests enclose five spaces. If the first and last are 40 m apart, the wavelength is 40 ÷ 5 = 8 m.',
        (int,j)=>{
          const t=int(2,8),v=int(3,15),g=int(2,8),l=t*v;
          const waves=(dist,period)=>train(g+1,dist,period,'The gold crests mark the ends of each full wavelength.');
          if(!j)return ask(`A photo shows ${g} complete wavelengths of ${l} m each. How far is it from the first crest to the last?`,
            'Distance (m)',l*g,`Join the wavelengths end to end. ${g} × ${l}`,waves('? m across',l+' m per wavelength'));
          if(j===1)return ask(`In a line of ${g+1} crests, the first and last lie ${l*g} m apart. Find the wavelength.`,
            'Wavelength (m)',l,`There are ${g} spaces. ${l*g} ÷ ${g}`,waves(l*g+' m across','? wavelength'));
          return ask(`A train of ${g+1} crests spans ${l*g} m from first to last. One crest passes every ${t} seconds. Find the speed of the crests.`,
            'Speed (m/s)',v,`One wavelength is ${l*g} ÷ ${g} = ${l} m. ${l} ÷ ${t}`,waves(l*g+' m across',t+' s per period'));
        },'Use equally spaced crests on a steady wave train.'),
      lesson('Read the echo sounder',
        'An echo travels from the instrument to the bottom and back. For this model the water carries sound at 1500 m/s, or 1.5 m per millisecond. Halve the full path to get depth below the instrument.',
        'A 20 ms echo travels 20 × 1.5 = 30 m in total. The bottom is 30 ÷ 2 = 15 m below the sensor.',
        (int,j)=>{
          const t=4*int(6,95),h=t*3/4,offset=int(2,8);
          const view=(time,depth)=>model('sounder','The outgoing ping and its echo','Sound travels the water column twice.',[time+' ms','1500 m/s',depth+' m'],.26);
          if(!j)return ask(`A vertical echo returns after ${t} ms. How far is the bottom below the instrument?`,
            'Depth (m)',h,`Use half the return time. ${t} ÷ 2 × 1.5`,view(t,'?'));
          if(j===1)return ask(`The seabed is ${h} m below the sounder. How many milliseconds does a vertical echo take to return?`,
            'Return (ms)',t,`Allow for both legs of the path. 2 × ${h} ÷ 1.5`,view('?',h));
          return ask(`A sounder sits ${offset} m below the surface. Its vertical echo returns in ${t} ms. Find the full surface-to-bottom depth.`,
            'Full depth (m)',h+offset,`The bottom lies ${h} m below the instrument. Add the instrument’s depth. ${h} + ${offset}`,view(t,'?'));
        },'Use constant sound speed 1500 m/s = 1.5 m/ms.'),
      lesson('Mix ocean layers',
        'In this simplified water column, mass is proportional to layer thickness. Multiply each temperature by its thickness, add those products and divide by the combined thickness.',
        'Mixing 1 m at 20°C with 3 m at 12°C gives (20 × 1 + 12 × 3) ÷ 4 = 14°C.',
        (int,j)=>{
          const a=int(2,10),b=int(3,9),cool=int(3,12),diff=int(1,2),warm=cool+diff*(a+b),avg=cool+diff*a;
          if(!j)return ask(`Two equally thick layers are at ${warm}°C and ${cool}°C. What is their temperature after complete mixing?`,
            'Mixed (°C)',(warm+cool)/2,`Equal amounts contribute equally. (${warm} + ${cool}) ÷ 2`,mixwater(warm+'°C',cool+'°C','?°C'));
          if(j===1)return ask(`Mix an upper ${a} m of water at ${warm}°C with ${b} m below it at ${cool}°C. Find the final temperature.`,
            'Mixed (°C)',avg,`Weight each layer by thickness. (${a} × ${warm} + ${b} × ${cool}) ÷ ${a+b}`,mixwater(a+' m · '+warm+'°C',b+' m · '+cool+'°C','?°C',a/(a+b)));
          return ask(`A ${a} m upper layer mixes with a ${b} m layer at ${cool}°C. The result is ${avg}°C. What was the upper layer’s temperature?`,
            'Upper (°C)',warm,`Remove the lower layer’s contribution. (${a+b} × ${avg} − ${b} × ${cool}) ÷ ${a}`,mixwater(a+' m · ?°C',b+' m · '+cool+'°C',avg+'°C',a/(a+b)));
        },'Use equal density and heat capacity. No heat enters or leaves.')
    ]
  };

  /* Navigation · the simulator uses a spherical map and local solar time. */
  const route=(scale,first,next,total)=>sheet('Measure the route along its segments at the same map scale.',
    seq(6,i=>line(26+52*i,29,26+52*i,108,'grid',1)),seq(4,i=>line(26,29+26*i,286,29+26*i,'grid',1)),
    line(33,39,143,94,'cyan',4),line(143,94,281,54,'cyan',4),disc(33,39,4,'amber',1),disc(281,54,4,'amber',1),
    txt(73,99,first),txt(242,100,next),txt(90,10,scale,'amber'),txt(236,10,total));
  const compass=(heading,change,end,correction=false)=>{
    // Show the given starting bearing only. No dial or needle for the answer.
    const angle=(90-heading)*TAU/360;
    return sheet('Read the bearing clockwise from the north reference.',
      disc(82,66,49,'cyan',.1),seq(12,i=>line(82+45*cos(TAU*i/12),66+45*sin(TAU*i/12),82+49*cos(TAU*i/12),66+49*sin(TAU*i/12),'cyan')),
      arrow(82,66,82+39*cos(angle),66+39*sin(angle),'amber',3),disc(82,66,3,'ink',1),
      txt(82,125,correction?'true N':'N'),txt(82,8,'S'),txt(18,66,'W'),txt(146,66,'E'),
      txt(237,108,correction?heading+'° east':heading+'° start','amber'),txt(237,65,change,'cyan'),txt(237,22,end));
  };
  parts.coordinates=(s,mode,first,last,result)=>{
    const r=2.15,geo=(lon,lat)=>[r*cos(lat)*sin(lon),-r*cos(lat)*cos(lon),r*sin(lat)];
    globe(s,0,0,0,r-.03,'teal');
    for(let i=0;i<12;i++)path(s,t=>geo(i*TAU/12,(t-.5)*Math.PI),'ivory',1,32,{alpha:.51});
    for(let i=-2;i<=2;i++)path(s,t=>geo(t*TAU,i*TAU/12),i?'ivory':'cyan',i?1:2,40,{alpha:i?.4:.8});
    if(mode==='latitude'){
      const from=(first==='equator'?0:parseFloat(first)*(first.endsWith('S')?-1:1))*TAU/360,to=parseFloat(last)*TAU/360;
      const point=t=>geo(.35,from+(to-from)*t);
      path(s,point,'amber',4,32);
      for(const t of [0,1])s.point(point(t),{size:4,color:s.colors.amber});
      note(s,[-2.65,-.65,-.66],first,'amber');note(s,[2.24,-.8,1.1],last,'amber');
    } else {
      const degrees=result.endsWith('apart')?parseFloat(result):parseFloat(first)+parseFloat(last);
      for(const sign of [-1,1])path(s,t=>geo(sign*degrees*TAU/720,(t-.5)*Math.PI),'amber',3,36);
      note(s,[-2.66,-.7,.88],first,'amber');note(s,[2.28,-.8,.31],last,'cyan');
    }
    note(s,[-1.2,-1,-2],result);
  };
  const beacons=(whole,diff,target)=>sheet('The two beacon distances fill the track from end to end.',
    line(32,49,292,49,'cyan',5),span(32,27,292,27,'cyan'),
    [32,292].map(x=>[line(x,51,x,101,'amber',3),disc(x,102,6,'amber',.9),arc(x,102,13,0,Math.PI,'amber')]),
    txt(32,72,'A'),txt(292,72,'B'),txt(162,10,whole),txt(162,83,diff,'amber'),txt(162,113,target));
  routes.navigation={
    name:'Navigation',
    brief:'Unroll a survey map in the training dome. Set the model compass, compare solar clocks and locate a rover between beacons.',
    goal:'Move between map distance, direction and position on a model world.',
    lessons:[
      lesson('Measure a route',
        'A map scale converts each centimeter on paper to a fixed distance on the ground. Add the lengths of a bent path before converting. The straight distance may be shorter.',
        'At 4 km per centimeter, a route of 3 cm plus 2 cm covers (3 + 2) × 4 = 20 km.',
        (int,j)=>{
          const rate=int(2,14),a=int(4,24),b=int(3,12);
          const view=(first,next,total)=>route(rate+' km per cm',first,next,total);
          if(!j)return ask(`On a map each centimeter represents ${rate} km. A curved trail measures ${a} cm along its bends. How long is it on the ground?`,
            'Length (km)',rate*a,`Use the full trail length. ${rate} × ${a}`,view(a+' cm total','', '? km'));
          if(j===1)return ask(`A trail is ${a*rate} km long. On a map with ${rate} km per centimeter, how many centimeters should it measure?`,
            'Map (cm)',a,`Divide ground length by scale. ${a*rate} ÷ ${rate}`,view('? cm','',a*rate+' km'));
          return ask(`A map shows two trail segments of ${a} cm and ${b} cm. The scale is ${rate} km per centimeter. How many kilometers is the round trip on the same trail?`,
            'Trip (km)',2*(a+b)*rate,`Combine both legs and double for the return. 2 × (${a} + ${b}) × ${rate}`,view(a+' cm',b+' cm','? km both ways'));
        }),
      lesson('Turn a bearing',
        'A bearing is an angle measured clockwise from north. Add a right turn or subtract a left turn. If you pass north, add or subtract a full 360° to return to the dial.',
        'Starting at 340° and turning 50° right gives 390°. Remove one turn for a bearing of 30°.',
        (int,j)=>{
          const a=5*int(3,28),b=5*int(4,27),c=5*int(3,16);
          if(!j)return ask(`The model points along bearing ${a}°. Turn it ${b}° right. What is the new bearing?`,
            'Bearing (°)',a+b,`Clockwise motion adds. ${a} + ${b}`,compass(a,b+'° right','?° final'));
          if(j===1)return ask(`The dial starts at ${a+b}°. Turn it ${b}° left. Find the new bearing.`,
            'Bearing (°)',a,`Counterclockwise motion subtracts. ${a+b} − ${b}`,compass(a+b,b+'° left','?° final'));
          return ask(`The dial starts at ${360-c}°. Turn it ${b+c}° right through north. Find the final bearing.`,
            'Bearing (°)',b,`Subtract a full revolution. ${360-c} + ${b+c} − 360`,compass(360-c,b+c+'° right','?° final'));
        },'Bearings run clockwise from 0° up to but excluding 360°.'),
      lesson('Change the north reference',
        'The training compass uses a north arrow east of true north. A clockwise bearing from the compass arrow therefore needs that eastward offset added to get a true bearing.',
        'The model’s north arrow is 7° east of true north. A reading of 60° is a true bearing of 60 + 7 = 67°.',
        (int,j)=>{
          const a=int(2,25),b=int(34,289),c=(a+int(1,20))%26+2;
          const view=(read,goal)=>compass(a,read+'° compass',goal+'° true',true);
          if(!j)return ask(`The model’s north arrow is ${a}° east of true north. Its compass reads ${b}°. Find the true bearing.`,
            'True (°)',a+b,`Start at true north and include the offset. ${a} + ${b}`,view(b,'?'));
          if(j===1)return ask(`A model heading is ${a+b}° true. The compass north arrow sits ${a}° east of true north. What does this compass read?`,
            'Compass (°)',b,`Remove the eastward offset. ${a+b} − ${a}`,view('?',a+b));
          return ask(`A model compass reads ${b}° with its north arrow ${a}° east of true north. A second dial uses an arrow ${c}° east of true north. What does the second dial read?`,
            'Second dial (°)',a+b-c,`The true bearing is ${a+b}°. Subtract the new offset. ${a+b} − ${c}`,view(b,'?'));
        },'Both reference arrows and bearings are on a flat training dial.'),
      lesson('Travel a meridian',
        'Along one meridian, latitude changes at a constant rate on a sphere. Subtract latitudes on the same side of the equator. Add their distances from zero when crossing the equator.',
        'On a model where each degree covers 90 km, a trip from 4° south to 3° north spans 7° or 630 km.',
        (int,j)=>{
          const a=int(4,36),b=int(4,32),k=10*int(7,15);
          const view=(x,y,r)=>model('coordinates','A line of longitude','The gold meridian crosses the cyan equator.', ['latitude',x,y,r],.29,-1.14);
          if(!j)return ask(`On a spherical map, a degree of latitude spans ${k} km. How far is it from the equator to ${a}° north along a meridian?`,
            'Distance (km)',k*a,`Count one arc length per degree. ${k} × ${a}`,view('equator',a+'° N','? km'));
          if(j===1)return ask(`A meridian route runs from ${a}° north to ${a+b}° north on a globe with ${k} km per degree of latitude. Find its length.`,
            'Distance (km)',k*b,`Subtract latitudes on the same side. (${a+b} − ${a}) × ${k}`,view(a+'° N',a+b+'° N','? km'));
          return ask(`A meridian route runs from ${a}° south to ${b}° north. At ${k} km per degree, how far is a round trip?`,
            'Round trip (km)',2*(a+b)*k,`Add both arcs across zero and double. 2 × (${a} + ${b}) × ${k}`,view(a+'° S',b+'° N','? km return'));
        }),
      lesson('Compare solar clocks',
        'A model with a 24 hour solar day turns 15° per hour relative to its sun. Local solar time is later to the east. Use the longitude difference, crossing zero when necessary.',
        'Two solar clocks 45° apart show a time difference of 45 ÷ 15 = 3 hours.',
        (int,j)=>{
          const n=int(1,9),m=int(1,Math.min(5,10-n)),hour=int(4,11);
          const view=(x,y,r)=>model('coordinates','Two local solar clocks','The two gold meridians mark different local noons.',['longitude',x,y,r],.22,-1.52);
          if(!j)return ask(`Two model stations differ by ${15*n}° in longitude. How many hours apart are their local solar clocks?`,
            'Difference (h)',n,`Each hour accounts for 15°. ${15*n} ÷ 15`,view('west','east',15*n+'° apart'));
          if(j===1)return ask(`The western station’s solar clock reads hour ${hour}. A second station lies ${15*n}° farther east. What hour does its solar clock show?`,
            'Hour',hour+n,`The eastern clock is ${n} hour${n===1?'':'s'} ahead. ${hour} + ${n}`,view('hour '+hour,'hour ?',15*n+'° apart'));
          return ask(`Two solar clocks lie at ${15*m}° west and ${15*n}° east. Moving east through zero longitude, how many hours ahead is the eastern clock?`,
            'Ahead (h)',m+n,`Add degrees across zero. (${15*m} + ${15*n}) ÷ 15`,view(15*m+'° W',15*n+'° E','? hours'));
        },'Use a 24 hour solar day and 15° of longitude per hour. Ignore civil time zones.'),
      lesson('Locate a rover',
        'Between two beacons on a straight track, the two distances add to the track length. Remove their difference to leave two copies of the shorter distance.',
        'On a 30 km track the rover is 6 km closer to A than B. The distance from A is (30 − 6) ÷ 2 = 12 km.',
        (int,j)=>{
          const a=int(6,36),d=int(3,15),track=2*a+d,move=int(2,9);
          const view=(diff,target)=>beacons(track+' km in all',diff,target);
          if(!j)return ask(`A and B stand ${track} km apart. The rover is ${a} km from A on the line between them. How far is it from B?`,
            'From B (km)',a+d,`The distances add to the track length. ${track} − ${a}`,view(a+' km from A','? km to B'));
          if(j===1)return ask(`On a ${track} km track between A and B, the rover is ${d} km closer to A than to B. How far is it from A?`,
            'From A (km)',a,`Remove the extra distance to B and share the rest. (${track} − ${d}) ÷ 2`,view(d+' km closer to A','? km from A'));
          return ask(`A track between A and B is ${track} km long. The rover starts ${d} km closer to A than to B, then moves ${move} km toward B. How far is it now from A?`,
            'From A (km)',a+move,`It started (${track} − ${d}) ÷ 2 = ${a} km from A. Add the motion. ${a} + ${move}`,view(d+' km closer to A','then '+move+' km toward B'));
        })
    ]
  };

  /* Planetary science · comparisons among fictional spherical worlds. */
  parts.spin=(s,time,turns,elapsed)=>{
    globe(s,0,0,0,1.8,'blue');
    path(s,t=>[1.82*cos(t*TAU),1.82*sin(t*TAU),0],'cyan',1.8,54);
    path(s,t=>[2.4*cos(t*4-3.3),2.4*sin(t*4-3.3),0],'amber',2.6,38);
    push(s,[2.4*cos(.7),2.4*sin(.7),0],[2.4*cos(1.04),2.4*sin(1.04),0]);
    s.point([0,-1.84,0],{size:5,color:s.colors.pink});
    edge(s,[0,0,-2.35],[0,0,2.35],'ivory');
    note(s,[-2.52,0,1.2],time,'amber');note(s,[1.7,0,1.67],turns);note(s,[.42,-1,-2.15],elapsed);
  };
  parts.sun=(s,spins,days,info)=>{
    globe(s,-1.8,0,0,.66,'amber');
    for(const a of [-1,1]){
      globe(s,1.1,1.56*a,0,.68,'blue');
      const v=[1.1,1.56*a,0];
      push(s,v,[1.1+1.26,1.56*a,0],'cyan',2);
      edge(s,v,[-1.8,0,0],'amber',2,{dash:[4,4]});
    }
    path(s,t=>[-1.8+Math.hypot(2.9,1.56)*cos(1.28*t-.64),Math.hypot(2.9,1.56)*sin(1.28*t-.64),0],'ivory',1.8);
    note(s,[1.22,1.84,.9],spins,'cyan');note(s,[1.1,-1.74,-.86],days);note(s,[-2.3,-1,0],info,'amber');
  };
  parts.season=(s,angle,year,time,from,to)=>{
    globe(s,0,0,0,.62,'amber');
    const orbit=t=>[2.84*cos(t),2.84*sin(t),0];
    path(s,u=>orbit(u*TAU),'teal',1.7,72);
    if(angle){
      const a=angle*TAU/360;
      path(s,u=>orbit(-a*.5+u*a),'cyan',4);
      for(const t of [-.5*a,.5*a]){
        edge(s,[0,0,0],orbit(t),'ivory',1.45,{dash:[4,4]});
        s.point(orbit(t),{size:5,color:s.colors.lime});
      }
    }
    if(from){
      const start=from*TAU/360,end=to*TAU/360;
      path(s,t=>orbit(start+t*(TAU+end-start)),'cyan',4);
      for(const t of [start,end])s.point(orbit(t),{size:5,color:s.colors.lime});
      s.point(orbit(0),{size:3,color:s.colors.amber});
      note(s,[.8,0,1],from+'° → '+to+'°','cyan');
    } else note(s,[.8,0,1],(angle||'?')+'°','cyan');
    note(s,[-2.8,0,.9],year+' d year');note(s,[2.48,0,-1.1],time+' d');
  };
  parts.craters=(s,count,size,rate)=>{
    const pits=[[-1.9,-.68,.64],[-.38,.7,.96],[1.67,-.2,.73],[1.8,1.22,.38],[-2.1,1.26,.45],[.17,-1.2,.48]];
    s.surface((x,y)=>{
      let z=.07*cos(3*x+y)*sin(y*x);
      for(const [a,b,r] of pits) {
        const d=Math.hypot(a-x,b-y)/r;
        z+=.13*Math.exp(-90*(d-.93)**2)-.59*Math.exp(-4*d*d);
      }
      return [x,y,z];
    },{u:[-3,3],v:[-1.9,1.9],nu:40,nv:26,color:s.colors.sage});
    note(s,[-2,1.7,.48],count+' craters');note(s,[1.48,1.7,.5],size+' km²');note(s,[0,-1.75,-.72],rate);
  };
  const lightShare=(incoming,reflect,absorb)=>sheet('Incoming light splits into a reflected part and an absorbed part.',
    line(25,51,284,51,'cyan',4),rect(26,13,257,36,'cyan',.15),
    arrow(51,104,151,54,'amber',4),arrow(157,54,249,102,'violet',3),arrow(154,50,154,20,'cyan',3),
    txt(70,119,incoming,'amber'),txt(242,119,reflect,'violet'),txt(225,31,absorb,'cyan'));
  parts.gravity=(s,ratio,mass,base,unknown)=>{
    const r=1.67;
    globe(s,-2.42,0,0,r/ratio,'teal');globe(s,1.27,0,0,r,'blue');
    edge(s,[1.27,0,r+.17],[1.27+r,0,r+.17],'ivory',1.8);
    note(s,[-2.65,0,1.42],base);note(s,[1.2,0,1.98],mass+'× mass','amber');
    note(s,[1.4,0,-1.86],ratio+'× radius','cyan');note(s,[1.3,-.3,-.15],unknown,'lime');
  };
  routes.planets={
    name:'Planetary science',
    brief:'A newly charted world has unfamiliar days and seasons. Use observations from orbit to build its profile.',
    goal:'Measure the spin, surface and gravity of a distant planet.',
    lessons:[
      lesson('Watch a full rotation',
        'A sidereal rotation ends when a landmark faces the same distant star again. Count the time intervals between alignments. Include the starting alignment only as a time marker.',
        'A landmark aligns five times in 80 hours, from first to last. Four turns took place. Each lasts 80 ÷ 4 = 20 hours.',
        (int,j)=>{
          const n=int(3,14),t=int(8,42);
          const view=(time,count,all)=>model('spin','A landmark on a spinning world','The pink landmark travels with the planet.',[time+' h/turn',count,all+' h total'],.48);
          if(!j)return ask(`A world takes ${t} hours per rotation relative to the stars. How long do ${n} rotations take?`,
            'Time (h)',n*t,`Multiply rotation period by turn count. ${t} × ${n}`,view(t,n+' turns','?'));
          if(j===1)return ask(`A world completes ${n} rotations relative to the stars in ${n*t} hours. Find the length of one rotation.`,
            'Period (h)',t,`Share the elapsed time among rotations. ${n*t} ÷ ${n}`,view('?',n+' turns',n*t));
          return ask(`Observers record ${n+1} consecutive alignments of one landmark with a distant star. The first and last are ${n*t} hours apart. Find the rotation period.`,
            'Period (h)',t,`Count gaps between observations. ${n*t} ÷ (${n+1} − 1)`,view('?',n+1+' sights',n*t));
        }),
      lesson('Count solar days',
        'A solar day runs from noon to noon. On a planet spinning faster than it orbits and in the same direction, one full orbit uses up one turn relative to the sun.',
        'A world spins 13 times per orbit relative to the stars. It has 13 − 1 = 12 solar days per orbit.',
        (int,j)=>{
          const n=int(8,46),t=int(8,28);
          const view=(turns,days,extra)=>model('sun','Star direction and local noon','Blue arrows point toward the same distant stars.',[turns+' turns',days+' days',extra],.83,-1.29);
          if(!j)return ask(`A world makes ${n+1} rotations relative to the stars during one orbit. How many solar days pass?`,
            'Solar days',n,`Subtract one turn for the orbit. ${n+1} − 1`,view(n+1,'?','one orbit'));
          if(j===1)return ask(`A planet counts ${n} solar days in one orbit. How many rotations does it complete relative to the stars?`,
            'Rotations',n+1,`Restore the rotation used by its orbit. ${n} + 1`,view('?',n,'one orbit'));
          return ask(`One orbit takes ${n*t} hours. During that orbit the planet spins ${n+1} times relative to the stars. Find its mean solar day in hours.`,
            'Day (h)',t,`There are ${n+1} − 1 = ${n} solar days. ${n*t} ÷ ${n}`,view(n+1,'?',n*t+' h'));
        },'Spin and orbit have the same direction. The planet spins faster than it orbits.'),
      lesson('Mark a season',
        'For a circular orbit at constant speed, each fraction of a full turn takes that same fraction of a year. A full orbit spans 360°.',
        'In a 200 day year, a 90° arc takes a quarter of a year, or 200 ÷ 4 = 50 days.',
        (int,j)=>{
          const y=12*int(14,46),k=int(1,8),angle=k*30,d=y*k/12,a=int(1,11-k);
          const view=(arc,time,...ends)=>model('season','A circular orbit','The planet moves through equal angles in equal times.',[arc,y,time,...ends],.92);
          if(!j)return ask(`A planet takes ${y} days to orbit. How many days does a ${angle}° arc take?`,
            'Days',d,`Use the fraction of a full turn. ${y} × ${angle} ÷ 360`,view(angle,'?'));
          if(j===1)return ask(`The planet completes an orbit in ${y} days. How many degrees does it sweep in ${d} days?`,
            'Angle (°)',angle,`Use the elapsed fraction of the year. 360 × ${d} ÷ ${y}`,view(0,d));
          return ask(`A season starts at orbital angle ${360-30*a}° and ends at ${angle}° after passing zero. A year lasts ${y} days. How many days does this season last?`,
            'Season (days)',(a+k)*y/12,`The arc spans 360 − ${360-30*a} + ${angle} = ${(a+k)*30}°. ${y} × ${(a+k)*30} ÷ 360`,view(0,'?',360-30*a,angle));
        },'Use a circular orbit, increasing angles and constant speed.'),
      lesson('Survey the crater field',
        'A crater count depends on the area surveyed. Divide count by area for density. For two patches together, add both counts and both areas before dividing.',
        'A survey finds 30 craters across 5 km². Its density is 30 ÷ 5 = 6 craters per square kilometer.',
        (int,j)=>{
          const a=int(4,17),b=int(5,14),r=int(3,18),shift=int(1,5);
          const view=(count,size,rate)=>model('craters','Detail of the surveyed terrain','This detail shows only part of the crater field.',[count,size,rate],.81);
          if(!j)return ask(`An orbital survey counts ${a*r} craters in ${a} km². Find the density in craters per square kilometer.`,
            'Craters/km²',r,`Use the entire surveyed area. ${a*r} ÷ ${a}`,view(a*r,a,'? per km²'));
          if(j===1)return ask(`A survey counted ${a*r} craters at a density of ${r} per square kilometer. How large was the surveyed area?`,
            'Area (km²)',a,`Divide count by density. ${a*r} ÷ ${r}`,view(a*r,'?',r+' per km²'));
          return ask(`One area has ${a*r+shift} craters in ${a} km². A separate area has ${b*r-shift} in ${b} km². Find their combined density per square kilometer.`,
            'Craters/km²',r,`Pool counts and areas. (${a*r+shift} + ${b*r-shift}) ÷ (${a} + ${b})`,view(a*r+shift,a,'first area'));
        },'Count only craters larger than the same size cutoff.'),
      lesson('Read a planet’s albedo',
        'Albedo is the fraction of incoming light reflected back to space. The rest is absorbed in this model. Report a percentage when requested.',
        'A surface reflects 30 of 120 incoming units. Its albedo is 30 ÷ 120 = 0.25, or 25%. The other 90 units are absorbed.',
        (int,j)=>{
          const total=20*int(5,38),p=5*int(2,15),bounce=total*p/100,k=int(1,4)*5;
          if(!j)return ask(`A world reflects ${bounce} of ${total} incoming light units. Express its albedo as a percentage.`,
            'Albedo (%)',p,`Compare reflected with incoming light. 100 × ${bounce} ÷ ${total}`,lightShare(total+' in',bounce+' reflected · ?%','absorbed'));
          if(j===1)return ask(`A planet receives ${total} light units with albedo ${p}%. How many units are absorbed?`,
            'Absorbed units',total-bounce,`The planet absorbs ${100-p}%. ${total} × ${100-p} ÷ 100`,lightShare(total+' in',p+'% reflected','? absorbed'));
          return ask(`Incoming light stays at ${total} units. Albedo rises from ${p}% to ${p+k}%. How many fewer light units get absorbed?`,
            'Drop in units',total*k/100,`Reflection rises by ${k} percentage points. ${total} × ${k} ÷ 100`,lightShare(total+' in',p+'% → '+(p+k)+'%','? drop'));
        }),
      lesson('Compare surface gravity',
        'For spherical worlds, gravitational acceleration at the surface scales with mass divided by radius squared. Compare with one reference planet. Ignore rotation and air.',
        'At 6 times the mass and twice the radius, the gravity ratio is 6 ÷ (2 × 2) = 1.5. Objects weigh one and a half times as much.',
        (int,j)=>{
          const r=int(2,4),k=int(2,15),mass=r*r*k/2,g=int(3,15);
          const view=(m,base,goal)=>model('gravity','Two spherical planets','Compare each sphere at its own surface.',[r,m,base,goal],.19,-1.41);
          if(!j)return ask(`A world has ${mass} times the reference mass and ${r} times the reference radius. How many times as strong is its surface gravity?`,
            'Gravity ratio',k/2,`Divide by the square of the radius ratio. ${mass} ÷ (${r} × ${r})`,view(mass,'reference','? ratio'));
          if(j===1)return ask(`A planet has ${r} times the reference radius and ${k/2} times the surface gravity. What is its mass as a multiple of the reference mass?`,
            'Mass ratio',mass,`Undo the radius effect. ${k/2} × ${r} × ${r}`,view('?','reference',k/2+'× gravity'));
          return ask(`Surface gravity on the reference planet is ${g} m/s². A new world has ${mass} times its mass and ${r} times its radius. Find surface gravity on the new world.`,
            'Gravity (m/s²)',g*k/2,`The gravity ratio is ${mass} ÷ ${r}² = ${k/2}. ${g} × ${k/2}`,view(mass,g+' m/s²','? m/s²'));
        })
    ]
  };

})(window);
