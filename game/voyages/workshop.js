/* Workshop, instrument and transport voyages. Each stage works independently in Daily review.
   Visuals and demonstrations carry the stated givens only. */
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
        for (let r=0;r<48;r++) {
          const stage=((task.stage||0)+Math.floor(r/16))%3;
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
  const {ceil,floor,min,max,abs,cos,sin}=Math, TAU=2*Math.PI;
  /* Models use the voyage canvas. Every draw keeps a stable build reference
     and only the visible givens in its arguments. */
  const parts = {};
  function build(s) { parts[this.part](s,...this.args); }
  const model = (part,title,say,args,pitch=.38,yaw=-1.25,radius=4.2) => ({
    model:{part,title,say,args,view:{yaw,pitch,radius,center:[0,0,0]},build}
  });
  const pigment=(s,c)=>c==='violet'?'#c3afff':s.colors[c];
  const note = (s,p,text,color='text') => {
    if(text)s.label(p,text,{color:pigment(s,tone(text,color)),dx:0,dy:0,priority:2});
  };
  const edge = (s,a,b,color='ivory',width=2,extra) => s.line(a,b,{color:pigment(s,color),width,...extra});
  const push = (s,a,b,color='amber',width=3) => s.arrow(a,b,{color:pigment(s,color),width,head:10});
  const slab = (s,a,b,color='cyan',alpha=1) => s.box(a,b,{color:pigment(s,color),alpha});
  const face = (s,points,color,alpha=1) => s.polygon(points,{color:pigment(s,color),alpha});
  const path = (s,at,color,width=2,n=48,extra) => {
    for(let i=0;i<n;i++)edge(s,at(i/n),at((i+1)/n),color,width,{segments:1,...extra});
  };


  const table=(say,head,...rows)=>({pic:{type:'table',say,head,
    rows:rows.map(row=>row.map(value=>String(value).includes('?')?{s:value,color:'lime',fill:'lime'}:String(value)))
  }});
  const flow=(say,...groups)=>sheet(say,groups.map(([name,value],i)=>{
    const step=316/groups.length,x=4+step*(i+.5),color=tone(value,['cyan','amber','violet','cyan'][i]);
    return [i?arrow(x-step/2-10,57,x-step/2+10,57,'muted'):[],rect(x-step/2+13,34,step-26,46,color,.24),
      txt(x,57,value),txt(x,102,name,color)];
  }));
  const strip=(say,a,b,left,right,total)=>sheet(say,
    rect(18,51,288*a/(a+b),27,'cyan',.4),rect(18+288*a/(a+b),51,288*b/(a+b),27,'amber',.38),
    line(18+144*a/(a+b),78,83,99,'cyan',1.6),line(306-144*b/(a+b),78,241,99,'amber',1.6),
    txt(83,114,left,'cyan'),txt(241,114,right,'amber'),span(18,35,306,35,'muted'),txt(162,15,total));

  const question=(j,visual,...tasks)=>ask(...tasks[j],visual);
  const blank=(j,index,x)=>j===index?'?':x;
  const wheel=(s,x,y,r,c,n=10,flat=false)=>{
    const point=(a,z,k)=>flat?[x+k*cos(a),y+k*sin(a),z]:[x+k*cos(a),z,y+k*sin(a)];
    const p=(a,z)=>point(a,z,r);
    s.surface(p,{u:[0,TAU],v:[-.15,.15],nu:24,nv:1,color:s.colors.slate});
    for(const z of [-.15,.15]){
      for(const k of [r,.3*r])path(s,t=>point(t*TAU,z,k),c,3,44);
      for(let i=0;i<n;i++)edge(s,point(0,z,0),p(TAU*i/n,z),c,2);
    }
    edge(s,point(0,-.45,0),point(0,.45,0),'ivory',5);
  };
  const repeat=(a,b)=>{
    let x=a,y=b;
    while(y)[x,y]=[y,x%y];
    return a*b/x;
  };

  // Engineering · transmission geometry and timing
  parts.pitch=(s,a,b,label)=>{
    const r=2.6*a/(a+b),q=2.6-r;
    wheel(s,-q,0,r,'cyan',10,true);wheel(s,r,0,q,'amber',10,true);
    edge(s,[-q,0,.5],[r,0,.5],'lime',2.6);
    note(s,[-q-r*.6,0,1.12],a+' mm','cyan');note(s,[r+q*.6,0,1.12],b+' mm','amber');note(s,[0,0,-1.08],label);
  };
  parts.rack=(s,teeth,pitch,travel)=>{
    wheel(s,-.7,0,1.06,'cyan',8);
    for(let i=0;i<16;i++){
      const x=-2.85+i*.38;
      slab(s,[x,-.26,-1.3],[x+.18,.26,-1.03],'amber');
    }
    slab(s,[-3,-.3,-1.53],[3,.3,-1.31],'slate');
    push(s,[.6,0,.1],[2.83,0,.1],'amber');
    note(s,[-.7,0,1.5],teeth);note(s,[-1.83,0,-1.8],pitch,'amber');note(s,[1.72,0,.56],travel);
  };
  const spinTrain=(n,input,output)=>sheet('Every contact reverses the direction of rotation.',
    seq(n,i=>{const r=137/n,x=25+r*(2*i+1);return [disc(x,66,r,i%2?'amber':'cyan'),disc(x,66,2,'ink')]}),
    txt(75,116,input,'cyan'),txt(235,16,output),txt(234,116,n+' wheels'));
  routes.gears={
    name:'Gear trains',
    brief:'A miniature theater needs moving scenery. Space its shafts, drive a rack and bring two marks back together.',
    goal:'Trace rotation through a train and design a synchronized drive.',
    lessons:[
      lesson('Track the sign of a spin',
        'Use positive for clockwise and negative for counterclockwise. Equal external gears reverse the sign at every contact. An unbroken row has one fewer contact than wheels.',
        'Four equal gears have three contacts. Starting at 12 rpm clockwise gives −12, then 12, then −12 rpm.',
        (int,j)=>{
          const n=int(3,9),v=int(8,57),end=n%2?v:-v;
          return question(j,spinTrain(n,j===1?'? rpm':v+(j===2?' rpm CCW':' rpm CW'),j===1?v+' rpm':'? rpm'),
            [`A row of ${n} equal gears starts at ${v} rpm clockwise. Find the signed speed of the last gear.`,'Last (rpm)',end,`Flip the sign at ${n-1} contacts. ${v} × (${n%2?1:'−1'})`],
            [`The last of ${n} equal gears runs clockwise at ${v} rpm. Find the signed input speed.`,'First (rpm)',end,`Trace the ${n-1} reversals backward. ${v} × (${n%2?1:'−1'})`],
            [`A row of ${n} equal gears starts at ${v} rpm counterclockwise. Find the signed speed at the far end.`,'Last (rpm)',-end,`Start negative and reverse ${n-1} times. −${v} × (${n%2?1:'−1'})`]);
        },'All meshes are external. Clockwise is positive. rpm means turns per minute.'),
      lesson('Follow an idler gear',
        'An idler is one gear between the driver and the output. The same number of teeth pass both contacts. Divide that count by the teeth on the wheel you need.',
        'A 15 tooth driver makes 8 turns. Through any single idler it passes 120 teeth. A 30 tooth wheel at the end makes 4 turns.',
        (int,j)=>{
          const a=int(9,23),b=int(10,28),c=int(12,30),k=int(2,7),n=k*c;
          const view=table('The idler passes every tooth it receives.',['Wheel','Teeth','Turns'],
            ['Drive',a,j===1?'?':j===2?k*b:n],['Idler',b,j===2?'?':'—'],['Last',c,j===1?k*a:j===0?'?':'—']);
          return question(j,view,
            [`A ${a} tooth gear makes ${n} turns. It drives a ${b} tooth idler, then a ${c} tooth gear. How many turns does the last gear make?`,'Last turns',k*a,`Cancel the idler. ${a} × ${n} ÷ ${c}`],
            [`A ${a} tooth driver, a ${b} tooth idler and a ${c} tooth output mesh in a row. How many driver turns produce ${k*a} output turns?`,'Drive turns',n,`Read the tooth count backward. ${c} × ${k*a} ÷ ${a}`],
            [`A ${a} tooth driver turns ${k*b} times. A ${b} tooth idler drives a final ${c} tooth gear. How many turns does the idler itself make?`,'Idler turns',k*a,`Use the first contact alone. ${a} × ${k*b} ÷ ${b}`]);
        }),
      lesson('Set the shaft spacing',
        'Pitch circles are the ideal rolling circles inside a pair of gears. For external gears their radii add to the gap between centers. A radius is half a diameter.',
        'With pitch diameters of 20 mm and 34 mm, the shaft centers are 10 + 17 = 27 mm apart.',
        (int,j)=>{
          const a=int(16,30),b=int(18,36),d=a+b,extra=int(3,11);
          const view=j===1?flow('The two radii meet exactly between the shafts.',['Near radius',a+' mm'],['Far radius','? mm'],['Gap',d+' mm']):
            model('pitch','Pitch circles','The line joins two centers at contact.',[2*a,2*(j===2?b+extra:b),j===2?'? increase':'? spacing'],.87);
          return question(j,view,
            [`Two external gears have pitch diameters ${2*a} mm and ${2*b} mm. Find the shaft spacing.`,'Spacing (mm)',d,`Halve the sum of both diameters. (${2*a} + ${2*b}) ÷ 2`],
            [`Shafts are ${d} mm apart. One pitch radius is ${a} mm. What is the other pitch radius?`,'Radius (mm)',b,`Subtract the known radius. ${d} − ${a}`],
            [`A ${2*a} mm gear keeps its pitch diameter. Its partner grows from ${2*b} mm to ${2*(b+extra)} mm in pitch diameter. By how much must shaft spacing grow?`,'Increase (mm)',extra,`Only the second radius changes. (${2*(b+extra)} − ${2*b}) ÷ 2`]);
        }),
      lesson('Drive a straight rack',
        'A rack is a straight bar of teeth. Every tooth on its driving wheel advances the rack one pitch, the distance between neighboring teeth. Multiply by the number of turns.',
        'A wheel with 12 teeth and a 3 mm rack pitch advances 36 mm per turn. Five turns move the rack 180 mm.',
        (int,j)=>{
          const a=int(10,28),b=int(2,9),n=int(3,14),r=int(1,n-1),d=a*b*n;
          return question(j,model('rack','Pinion and rack','The drive wheel feeds the straight rack.',[a+' teeth',b+' mm pitch',j===1?d+' mm':'? mm']),
            [`A wheel has ${a} teeth. Rack pitch is ${b} mm. How far does the rack move in ${n} turns?`,'Travel (mm)',d,`Each turn advances ${a*b} mm. ${a*b} × ${n}`],
            [`A ${a} tooth wheel drives a rack of pitch ${b} mm through ${d} mm. How many turns does it make?`,'Turns',n,`Divide travel by advance per turn. ${d} ÷ (${a} × ${b})`],
            [`A wheel with ${a} teeth moves a rack of pitch ${b} mm. It turns forward ${n} times and back ${r} time${r===1?'':'s'}. Find net forward travel.`,'Net (mm)',a*b*(n-r),`Only ${n-r} ${n-r===1?'turn remains':'turns remain'}. (${n} − ${r}) × ${a*b}`]);
        }),
      lesson('Reunite two marked teeth',
        'Two marked teeth start together at the contact point. For both to meet there again, each gear must complete whole turns. Find the least common multiple of their tooth counts.',
        'For 12 and 18 teeth, multiples of 12 start at 12, 24, 36. The first one divisible by 18 is 36. The smaller gear makes 3 turns.',
        (int,j)=>{
          const k=int(3,8),p=int(3,12),a=k*p,b=k*(p+1),v=repeat(a,b),t=int(2,9);
          return question(j,table('Seek the first positive tooth count shared by both wheels.',['Gear','Teeth','Return'],['A',a,j===1?'? turns':'whole turns'],['B',b,'whole turns']),
            [`Marked teeth on wheels with ${a} and ${b} teeth start together. How many tooth pitches pass before they first meet again?`,'Pitches',v,`The first common count is ${a} × ${v/a}`],
            [`Wheel A has ${a} teeth and wheel B has ${b}. Their marks start together. How many turns does A make before the marks meet again?`,'Turns of A',v/a,`Both divide ${v} pitches. ${v} ÷ ${a}`],
            [`The teeth of wheels with ${a} and ${b} teeth are marked at their initial contact. How many tooth pitches pass in ${t} full return cycles?`,'Pitches',t*v,`The first common count is ${v}. Repeat that interval. ${v} × ${t}`]);
        }),
      lesson('Choose a compound gear',
        'A drives B. B and C share a shaft, and C drives D. Multiply the input speed by the teeth on A divided by B, then by the teeth on C divided by D. Undo a factor to design a wheel.',
        'With 10, 20, 15 and 45 teeth, the speed becomes one half and then one third of that. A 60 rpm drive gives 10 rpm.',
        (int,j)=>{
          const a=int(10,24),c=int(12,26),u=int(2,4),v=int(2,5),n=int(12,45),b=a*u,d=c*v,inlet=n*u*v;
          return question(j,table('B and C share one shaft. Each pair shares a tooth rate.',['Pair','Driving teeth','Driven teeth'],['A to B',a,blank(j,2,b)],['C to D',c,blank(j,1,d)]),
            [`A ${a} tooth wheel at ${inlet} rpm drives ${b} teeth. On that shaft ${c} teeth drive ${d} teeth. Find the final speed.`,'Output (rpm)',n,`The middle shaft runs at ${n*v} rpm. ${n*v} × ${c} ÷ ${d}`],
            [`A ${a} tooth driver at ${inlet} rpm drives ${b} teeth. That shaft carries ${c} driving teeth. How many teeth on D give ${n} rpm?`,'Teeth on D',d,`The middle shaft runs at ${n*v} rpm. ${n*v} × ${c} ÷ ${n}`],
            [`Wheel A has ${a} teeth at ${inlet} rpm. B shares a shaft with C, whose ${c} teeth drive D with ${d} teeth at ${n} rpm. Find B’s teeth.`,'Teeth on B',b,`C and B must turn at ${n*v} rpm. ${a} × ${inlet} ÷ ${n*v}`]);
        },'rpm means revolutions per minute. The gears mesh without slip.')
    ]
  };


  // Triangulated frames on a tabletop. No real structural dimensions.
  parts.bays=(s,style,count,task)=>{
    const bay=(x,y,z)=>[x*1.65-2.475,y,z];
    const sides=style==='double'?[-.8,.8]:[0];
    for(const y of sides){
      for(let i=0;i<3;i++){
        edge(s,bay(i,y,-1),bay(i+1,y,-1),'cyan',4);
        edge(s,bay(i,y,1),bay(i+1,y,1),'cyan',4);
        edge(s,bay(i,y,-1),bay(i+1,y,1),'amber',3);
      }
      for(let i=0;i<=3;i++){
        edge(s,bay(i,y,-1),bay(i,y,1),'teal',3);
        if(style==='double'&&y<0)for(const z of [-1,1])edge(s,bay(i,y,z),bay(i,-y,z),'violet',3);
      }
    }
    note(s,[-1.5,0,1.45],count);note(s,[1.52,0,-1.41],task);
  };
  parts.roof=(s,a,b,ask)=>{
    const x=-2.6;
    for(const y of [-1,1]){
      edge(s,[x,y,-1],[-x,y,-1],'cyan',4);
      edge(s,[x,y,-1],[0,y,1.4],'amber',4);
      edge(s,[0,y,1.4],[-x,y,-1],'amber',4);
      edge(s,[0,y,-1],[0,y,1.4],'cyan',3);
    }
    face(s,[[x,-1,-1],[0,-1,1.4],[0,1,1.4],[x,1,-1]],'teal',.35);
    for(const [u,z] of [[x,-1],[0,1.4],[-x,-1]])edge(s,[u,-1,z],[u,1,z],'ivory',3);
    note(s,[-1.94,-1,-1.26],a);note(s,[1,0,.55],b);note(s,[1.92,-1,-1.26],ask);
  };
  const brace=(a,b,c)=>sheet('The diagonal forms a right triangle with the two sides.',
    rect(85,29,128,96,'cyan',.08),line(85,29,213,125,'amber',4),
    line(198,29,198,44),line(198,44,213,44),txt(149,11,a+' cm','cyan'),txt(249,75,b+' cm','cyan'),txt(105,96,c+' cm','amber'));
  const frame=(n,value)=>sheet('Each new triangle borrows one side from the previous triangle.',
    seq(6,i=>poly([[25+39*i,i%2?99:42],[64+39*i,i%2?42:99],[103+39*i,i%2?99:42]],i%2?'cyan':'amber')),
    txt(162,119,'Shared edges'),txt(85,17,n),txt(241,17,value));
  routes.trusses={
    name:'Trusses',
    brief:'Build model pavilions from rods and thin panels. Find out how one shared edge changes the materials list.',
    goal:'Count members and joints, size a diagonal and link the side frames.',
    lessons:[
      lesson('Add a shared triangle',
        'Start with three rods and three joints. Add triangles in a chain. Each new triangle shares one edge, so it adds just two rods and one new joint.',
        'Four triangles use 3 + 3 × 2 = 9 rods and 3 + 3 = 6 joints.',
        (int,j)=>{
          const n=int(8,28),r=n*2+1;
          return question(j,frame(j===2?r+' rods':n+' triangles',j===1?'? rods':'? joints'),
            [`A model has ${n} triangles in a chain, each new triangle sharing one edge. Count the joints.`,'Joints',n+2,`Add one joint after the first triangle. 3 + (${n} − 1)`],
            [`Build a chain of ${n} triangles sharing one edge at each join. How many distinct rods are needed?`,'Rods',r,`Keep the existing edge. 3 + 2 × (${n} − 1)`],
            [`A chain of triangles sharing one edge at each join has ${r} rods. How many joints does it have?`,'Joints',n+2,`After the first three rods, each pair adds one joint. 3 + (${r} − 3) ÷ 2`]);
        },'The diagram shows a short section of the frame.'),
      lesson('Count bay boundaries',
        'Each rectangular bay adds a top and a bottom rail. Its neighbors share the uprights. A row of bays needs one more upright than bays. Then allow one diagonal in every bay.',
        'Five bays use 10 rails, 6 uprights and 5 diagonals. That makes 21 rods.',
        (int,j)=>{
          const n=int(5,25),k=int(2,n-1);
          return question(j,model('bays','Repeated bay detail','Neighbors share the upright in the middle.',
            ['single',j===2?4*n+1+' rods':n+' bays',j===0?'? uprights':j===1?k+' braced':'? bays']),
            [`A row of ${n} rectangular bays shares uprights between neighbors. Count all the uprights.`,'Uprights',n+1,`Include the two outer ends. (${n} − 1) + 2`],
            [`A row of ${n} bays has two rails per bay and shared uprights. Only ${k} bays also have a diagonal. How many rods in all?`,'Rods',3*n+k+1,`Count rails, uprights and diagonals. 2 × ${n} + ${n+1} + ${k}`],
            [`A frame has ${4*n+1} rods with shared uprights, two rails and one diagonal per bay. How many bays are there?`,'Bays',n,`Set one end upright aside. Four rods remain per bay. (${4*n+1} − 1) ÷ 4`]);
        }),
      lesson('Cut the diagonal',
        'The square of the diagonal equals the sum of the squared width and height. For a missing shorter side, subtract the other side’s square from the diagonal’s square, then take the square root.',
        'In a 6 cm by 8 cm bay, the diagonal is √(36 + 64) = 10 cm.',
        (int,j)=>{
          const k=int(3,14),a=4*k,b=3*k,c=5*k,n=int(3,10);
          return question(j,brace(a,blank(j,1,b),j===1?c:'?'),
            [`A rectangular bay is ${a} cm wide and ${b} cm tall. How long is its diagonal?`,'Length (cm)',c,`Use both perpendicular sides. √(${a}² + ${b}²)`],
            [`A rectangle is ${a} cm wide. A diagonal of ${c} cm reaches the opposite corner. Find its height.`,'Height (cm)',b,`Subtract squares before taking the root. √(${c}² − ${a}²)`],
            [`Each of ${n} bays is ${a} cm wide and ${b} cm tall. Each gets a pair of crossing diagonals. Find their combined length.`,'Length (cm)',2*n*c,`One diagonal measures √(${a}² + ${b}²) = ${c} cm. 2 × ${n} × ${c}`]);
        }),
      lesson('Climb the roof profile',
        'On a straight sloping side of a symmetric roof, the rise is proportional to the horizontal run. Measure from the eave at the bottom. The full roof is twice as wide as the run to its peak.',
        'The peak rises 12 cm in 20 cm of horizontal run. At 5 cm from the eave, the rise is 12 × 5 ÷ 20 = 3 cm.',
        (int,j)=>{
          const u=int(8,18),v=int(4,13),x=int(2,u-1),a=u*3,b=u*2;
          return question(j,model('roof','Two sloping sides','The center post divides the roof into equal runs.',
            [j===2?2*a+' span':a+' run',b+' rise',j===1?'? run':'? rise']),
            [`A straight roof rises ${b} cm over a horizontal run of ${a} cm. How high above the eave is it after ${3*x} cm of run?`,'Rise (cm)',2*x,`Apply the same fraction to the rise. ${b} × ${3*x} ÷ ${a}`],
            [`The peak is ${b} cm above an eave after ${a} cm of horizontal run. What horizontal run gives a rise of ${2*x} cm?`,'Run (cm)',3*x,`Use the rise fraction. ${a} × ${2*x} ÷ ${b}`],
            [`A symmetric roof spans ${2*a} cm with a rise of ${b} cm. Its eaves are ${v} cm above the floor. Find the floor height of the roof at a horizontal distance of ${3*x} cm in from one eave.`,'Height (cm)',v+2*x,`Use half the span, then add the eave height. ${b} × ${3*x} ÷ ${a} + ${v}`]);
        },'The model shows a symmetric roof with straight sides. All labels are in centimeters.'),
      lesson('Cover triangular panels',
        'A triangular panel fills half a rectangle of the same base and perpendicular height. Multiply the base by the height and halve the result. A frame may need skins on both faces.',
        'A 14 cm base and 5 cm perpendicular height give an area of 14 × 5 ÷ 2 = 35 cm² per face.',
        (int,j)=>{
          const a=int(5,19)*2,b=int(4,18),n=int(3,12),area=a*b/2;
          const view=sheet('The dotted line is perpendicular to the base.',
            poly([[45,39],[244,39],[107,118]],'cyan'),line(107,39,107,117,'amber',2,true),
            txt(145,16,a+' cm'),txt(57,88,blank(j,1,b)+' cm','amber'),txt(260,106,j===1?area+' cm²':'? cm²'),
            j===2?txt(260,73,n+' panels'):[]);
          return question(j,view,
            [`A triangular panel has a base of ${a} cm and perpendicular height ${b} cm. Find its area.`,'Area (cm²)',area,`Take half the matching rectangle. ${a} × ${b} ÷ 2`],
            [`A triangular skin covers ${area} cm² on a base of ${a} cm. Find its perpendicular height.`,'Height (cm)',b,`Double the area and divide by the base. 2 × ${area} ÷ ${a}`],
            [`Cover both sides of ${n} triangles, each with base ${a} cm and perpendicular height ${b} cm. How much skin is needed?`,'Area (cm²)',n*a*b,`Both skins together make one rectangle per panel. ${n} × ${a} × ${b}`]);
        }),
      lesson('Join parallel trusses',
        'Two identical side frames stand apart. Each tie joins a joint on one side to its partner on the other. Count the side rods twice and the ties just once.',
        'Two frames with 17 rods each and 9 matching pairs need 2 × 17 + 9 = 43 pieces altogether.',
        (int,j)=>{
          const n=int(4,22),r=4*n+1,p=2*n+2,m=int(3,12);
          return question(j,model('bays','Twin frame detail','Violet ties span the space between matching joints.',
            ['double',j===1?2*r+p+' total':r+' per side',j===1?'? ties':p+' ties']),
            [`Two identical trusses each have ${r} side rods and ${p} joints. One tie connects each matching pair of joints. Count all rods and ties.`,'Pieces',2*r+p,`Count two sides and one set of ties. 2 × ${r} + ${p}`],
            [`A double frame has ${2*r+p} pieces. Each side uses ${r} rods and the rest are matching ties. How many ties?`,'Ties',p,`Remove both side frames. ${2*r+p} − 2 × ${r}`],
            [`A double model uses ${r} rods per side and ${p} ties across the gap. How many pieces go into ${m} models?`,'Pieces',m*(2*r+p),`One model uses ${2*r+p} pieces. ${m} × ${2*r+p}`]);
        })
    ]
  };


  // Tiny hydraulic models, with equal-height ports and incompressible fluid.
  function piston(s,x,width,z){
    const r=width*.5;
    slab(s,[x-r,-r,-1.23],[x+r,r,z-.1],'blue',.54);
    slab(s,[x-r,-r,z-.1],[x+r,r,z+.1],'amber');
    slab(s,[x-.14,-.14,z+.1],[x+.14,.14,z+1.08],'slate');
    slab(s,[x-r,-r,z+1.08],[x+r,r,z+1.18],'teal');
    for(const a of [-1,1])for(const b of [-1,1])
      edge(s,[x+a*r,b*r,-1.23],[x+a*r,b*r,.94],'ivory',1.4);
  }
  parts.press=(s,area,amount,pushLabel,dual)=>{
    piston(s,dual?-1.68:0,dual?1.15:2,.01);
    if(dual){piston(s,1.68,2.12,.01);edge(s,[-1.6,0,-1],[1.5,0,-1],'blue',10)}
    push(s,[dual?-1.68:0,0,2.09],[dual?-1.68:0,0,1.24]);
    if(dual)push(s,[1.68,0,1.23],[1.68,0,2.09],'cyan');
    note(s,[-2,.15,-1.47],area);note(s,[1.72,.35,-1.47],amount);note(s,[dual?-2.42:.67,0,1.78],pushLabel,'amber');
  };
  const press=(a,b,c,dual=false)=>model('press',dual?'Connected pistons':'A square piston',
    dual?'A narrow input moves a wider output.':'The gold face slides along the four guides.',[a,b,c,dual]);
  const split=(total,a,b)=>sheet('The flow entering the fork leaves through two branches.',
    arrow(21,63,153,63,'cyan',5),arrow(153,63,262,101,'amber',4),arrow(153,63,262,25,'violet',4),
    txt(77,87,total,'cyan'),txt(237,121,a,'amber'),txt(237,11,b,'violet'));
  routes.hydraulics={
    name:'Hydraulics',
    brief:'Explore a virtual liquid pump. Move a piston and watch a broad platform respond at the other end.',
    goal:'Connect force, area, swept volume and the motion of a pair of pistons.',
    lessons:[
      lesson('Sweep out a volume',
        'A piston moving inside a straight cylinder sweeps a volume equal to its face area times its travel. One cubic centimeter is one milliliter.',
        'A face of 8 cm² traveling 3 cm displaces 8 × 3 = 24 cm³, equal to 24 mL.',
        (int,j)=>{
          const a=int(6,28),d=int(3,16),n=int(2,12),v=a*d;
          return question(j,press(a+' cm²',j===1?v+' mL':'? mL',blank(j,1,d)+' cm'),
            [`A piston face of ${a} cm² moves ${d} cm. How much liquid does it displace in milliliters?`,'Volume (mL)',v,`Multiply area by travel. ${a} × ${d}`],
            [`The piston displaces ${v} mL with a face of ${a} cm². How far does it travel?`,'Travel (cm)',d,`Divide the swept volume by area. ${v} ÷ ${a}`],
            [`A pump has a ${a} cm² face and a ${d} cm stroke. It refills between strokes. How many milliliters does it deliver in ${n} strokes?`,'Total (mL)',v*n,`Each stroke sweeps ${v} mL. ${n} × ${a} × ${d}`]);
        },'One cubic centimeter equals one milliliter.'),
      lesson('Spread the push',
        'Pressure is force divided by area. On the virtual bench, a force in newtons divided by a face area in square centimeters gives pressure in newtons per square centimeter.',
        'A 36 N push across 9 cm² gives 36 ÷ 9 = 4 N/cm². Twice the area would halve that pressure.',
        (int,j)=>{
          const a=int(5,24),p=int(3,19),q=int(2,10),v=a*p;
          return question(j,press(a+' cm²',j===1?p+' N/cm²':'? N/cm²',j===1?'? N':v+' N'),
            [`Spread a ${v} N force across ${a} cm². Find the added pressure.`,'Pressure (N/cm²)',p,`Share the force over the face. ${v} ÷ ${a}`],
            [`A piston has area ${a} cm². What force gives an added pressure of ${p} N/cm²?`,'Force (N)',v,`Each square centimeter carries ${p} N. ${a} × ${p}`],
            [`A force of ${v} N acts on ${a} cm². Increase the force by ${q*a} N without changing area. What is the new added pressure?`,'Pressure (N/cm²)',p+q,`Divide the combined force by the same area. (${v} + ${q*a}) ÷ ${a}`]);
        }),
      lesson('Compare two piston forces',
        'In this ideal model, connected pistons at the same height have equal added pressure. Divide the input force by its area and multiply by the output area.',
        'A 12 N push on 4 cm² adds 3 N/cm². A connected face of 20 cm² then experiences 3 × 20 = 60 N.',
        (int,j)=>{
          const a=int(3,13),p=int(3,15),b=a*int(2,6),x=a*p,y=b*p;
          return question(j,press(a+' cm²',blank(j,2,b)+' cm²',j===1?'? N in':x+' N in',true),
            [`A ${x} N push acts on ${a} cm². A connected face has area ${b} cm². Find its output force.`,'Output (N)',y,`The added pressure is ${p} N/cm². ${p} × ${b}`],
            [`A face of ${b} cm² gives ${y} N. What input force acts on the connected ${a} cm² face?`,'Input (N)',x,`Recover the shared pressure. ${y} ÷ ${b} × ${a}`],
            [`An input of ${x} N acts on ${a} cm². The output force is ${y} N. Find the area of the output face.`,'Area (cm²)',b,`Output force divided by shared pressure. ${y} ÷ (${x} ÷ ${a})`]);
        },'Virtual pistons at equal height, no losses or other forces.'),
      lesson('Trade travel for area',
        'The liquid pushed out of one cylinder must enter the other. The product of area and travel stays the same on both sides. Increasing area shortens travel.',
        'A 6 cm² piston moves 10 cm. The other side receives 60 cm³, so a 20 cm² face moves only 3 cm.',
        (int,j)=>{
          const a=int(3,16),k=int(2,6),b=k*a,d=int(3,14),v=d*k;
          const view=sheet('The same volume travels between the two chambers.',
            rect(41,36,49,49,'cyan'),rect(170,36,121,49,'cyan'),line(90,44,170,44,'cyan',7),
            line(41,85,90,85,'amber',5),line(170,85,291,85,'amber',5),
            arrow(65,118,65,90),arrow(230,90,230,118),txt(65,15,a+' cm²'),txt(231,15,b+' cm²'),
            txt(103,108,blank(j,1,v)+' cm'),txt(272,108,j===1?d+' cm':'? cm'));
          return question(j,view,
            [`The ${a} cm² input moves down ${v} cm. How far does the connected ${b} cm² output rise?`,'Rise (cm)',d,`Share ${a*v} cm³ over the output area. ${a*v} ÷ ${b}`],
            [`Raise a ${b} cm² piston by ${d} cm. How far must the connected ${a} cm² piston descend?`,'Travel (cm)',v,`Divide the required volume by the input area. ${b} × ${d} ÷ ${a}`],
            [`An input of area ${a} cm² moves ${v} cm and an output of area ${b} cm² receives all that liquid. How much farther does the input move?`,'Difference (cm)',v-d,`The output rises ${a*v} ÷ ${b} = ${d} cm. ${v} − ${d}`]);
        },'No leaks. The liquid keeps the same volume.'),
      lesson('Balance a junction',
        'At a fork with no leaks, the incoming flow equals the sum of the outgoing rates. A missing branch is the total minus the other branch. Multiply a rate by time to get volume.',
        'A 25 mL/s stream sends 9 mL/s left. The right branch gets 16 mL/s, or 48 mL over 3 seconds.',
        (int,j)=>{
          const a=int(4,26),b=int(6,32),t=int(3,16);
          return question(j,split(j===1?'? mL/s':a+b+' mL/s',a+' mL/s',j===1?b+' mL/s':'? mL/s'),
            [`A stream of ${a+b} mL/s splits in two. One branch takes ${a} mL/s. What rate enters the other?`,'Rate (mL/s)',b,`Subtract the known branch. ${a+b} − ${a}`],
            [`One inlet feeds two branches at ${a} and ${b} mL/s. Find the incoming rate.`,'Inlet (mL/s)',a+b,`Add the outgoing rates. ${a} + ${b}`],
            [`A pump supplies ${a+b} mL/s. The upper branch gets ${a} mL/s. How much reaches the lower branch in ${t} seconds?`,'Volume (mL)',t*b,`The lower rate is ${b} mL/s. (${a+b} − ${a}) × ${t}`]);
        }),
      lesson('Prime the lift',
        'The pump first fills an empty passage. Add this volume to what the piston needs. Divide by the volume per stroke and round up if the pump must complete whole strokes.',
        'A 7 mL passage and a 26 mL lift require 33 mL. With 8 mL per stroke it takes 5 whole strokes to supply at least that much.',
        (int,j)=>{
          const r=int(6,21),n=int(6,22),a=int(2,8),extra=int(1,r-1),b=n*r-a+extra;
          return question(j,flow('The empty passage takes liquid before any reaches the lift.',
            ['Pump',r+' mL'],['Passage',a+' mL'],['Lift',j===1?'? mL':b+' mL']),
            [`An empty passage takes ${a} mL and a lift needs at least ${b} mL. At ${r} mL per stroke, how many whole strokes suffice at minimum?`,'Strokes',n+1,`Total demand is ${a+b} mL. Round up (${a+b} ÷ ${r})`],
            [`A pump sends ${n} strokes of ${r} mL into an empty passage of ${a} mL. How much passes on to the lift?`,'Lift (mL)',n*r-a,`Fill the passage first. ${n} × ${r} − ${a}`],
            [`A passage holds ${a} mL before a lift takes ${b} mL. Each full stroke sends ${r} mL. After the fewest whole strokes, how much liquid is left over?`,'Excess (mL)',r-extra,`Use ${n+1} strokes and subtract both needs. ${n+1} × ${r} − ${a+b}`]);
        })
    ]
  };


  // Motor test stand
  parts.motor=(s,rate,clock,total,load)=>{
    const cylinder=(v,r,x0,x1,c)=>s.surface((u,y)=>[x0+(x1-x0)*u,r*cos(y),r*sin(y)],
      {u:[0,1],v:[0,TAU],nu:v,nv:20,color:s.colors[c]});
    cylinder(3,1,-2.7,.1,'teal');cylinder(1,1.06,-2.69,-2.42,'slate');cylinder(1,1.06,-.18,.15,'blue');
    for(let i=0;i<20;i++)face(s,[[.15,0,0],[.15,cos(i*TAU/20),sin(i*TAU/20)],[.15,cos((i+1)*TAU/20),sin((i+1)*TAU/20)]],'slate');
    cylinder(1,.19,.16,2.68,'amber');
    if(load)slab(s,[1.82,-.69,-.68],[2.5,.68,.69],'violet');
    else edge(s,[2.33,0,0],[2.33,0,1.15],'amber',5);
    note(s,[-1.58,0,1.49],rate,'cyan');note(s,[-1.52,0,-1.53],clock);note(s,[1.89,0,-1.13],total,'amber');
  };
  const motor=(a,b,c,load=false)=>model('motor','Shaft and speed meter',
    load?'The violet load changes the turning rate.':'One sweep of the gold pointer marks a turn.',[a,b,c,load],.46,-1.01);
  const ramp=(a,b,start,end,period)=>sheet('The height of the line represents the motor speed.',
    line(56,32,56,112),line(56,32,302,32),
    poly([[56,32],[56,32+59*a/b],[262,91],[262,32]],'cyan',.17,1),line(56,32+59*a/b,262,91,'cyan',3),
    txt(62,72+40*a/b,start),txt(242,112,end),txt(161,13,period,'amber'));
  parts.arm=(s,d,p,t)=>{
    wheel(s,-1.4,0,1.21,'blue',10,true);
    slab(s,[-1.46,-.13,.37],[2.31,.13,.56],'teal');
    push(s,[2.2,-1.35,.52],[2.2,-.19,.52],'amber',4);
    edge(s,[2.2,0,.52],[2.2,1.4,.52],'ivory',1.3,{dash:[3,4]});
    note(s,[.48,0,1.21],d);note(s,[2.2,-1,-.25],p,'amber');note(s,[-1.4,0,-1.62],t);
  };
  routes.motors={
    name:'Motors',
    brief:'Take a virtual motor from rest to full speed, then change its load and the length of its running pulses.',
    goal:'Read a speed curve, measure turning effects and compare running cycles.',
    lessons:[
      lesson('Read a spinning shaft',
        'A minute has sixty seconds. Divide revolutions per minute by sixty to get turns per second. Multiply by the seconds spent running to count turns.',
        'At 720 rpm the shaft makes 12 turns each second. In 4 seconds it makes 12 × 4 = 48 turns.',
        (int,j)=>{
          const n=int(5,38),t=int(4,18),rest=int(2,12);
          return question(j,motor(j===1?'? rpm':60*n+' rpm',j===2?rest+' s off':j?t+' s':'per second',j===1?n*t+' turns':'? turns'),
            [`The shaft runs steadily at ${60*n} rpm. How many turns does it make per second?`,'Turns/s',n,`Split the minute evenly. ${60*n} ÷ 60`],
            [`The motor makes ${t*n} turns in ${t} seconds at steady speed. Find the rate in rpm.`,'Rate (rpm)',60*n,`Convert the per second rate to a minute. ${t*n} ÷ ${t} × 60`],
            [`In a ${t+rest} second test, the motor rests for ${rest} seconds and runs at ${60*n} rpm for the rest. Count the turns.`,'Turns',t*n,`It runs for ${t} seconds at ${n} turns per second. ${t} × ${n}`]);
        },'rpm means revolutions per minute.'),
      lesson('Measure the startup slope',
        'On a straight speed ramp, the change per second is the final rate minus the initial rate, divided by the time. A falling ramp gives a negative change.',
        'Rising from 6 to 18 turns per second in 4 seconds gives (18 − 6) ÷ 4 = 3 extra turns per second each second.',
        (int,j)=>{
          const a=int(3,16),k=int(2,13),t=int(3,10),b=a+t*k;
          const view=j===2?flow('The sign records a drop or a rise.',['Start',b+' r/s'],['Time',t+' s'],['End',a+' r/s']):
            ramp(a,b,a+' r/s',blank(j,1,b)+' r/s',t+' s');
          return question(j,view,
            [`A motor rises from ${a} to ${b} turns per second over ${t} seconds. Find the change in rate per second.`,'Change (r/s²)',k,`Divide the increase by time. (${b} − ${a}) ÷ ${t}`],
            [`A motor starts at ${a} turns per second. Its rate grows by ${k} turns per second each second. Find its rate after ${t} seconds.`,'Rate (r/s)',b,`Add the accumulated rise. ${a} + ${k} × ${t}`],
            [`A motor slows from ${b} to ${a} turns per second in ${t} seconds. What is the signed rate change per second?`,'Change (r/s²)',-k,`End minus start gives a negative change. (${a} − ${b}) ÷ ${t}`]);
        },'r/s means turns per second. The speed changes evenly.'),
      lesson('Count turns during a ramp',
        'When speed changes evenly, average the starting and ending rates. Multiplying this mean by elapsed time gives the area under the speed graph, measured in turns.',
        'A ramp from 4 to 10 turns per second has mean rate 7. Over 5 seconds the motor makes 35 turns.',
        (int,j)=>{
          const a=int(2,12),k=int(3,18),b=a+2*k,t=int(3,16),turns=(a+k)*t,r=int(2,9);
          return question(j,ramp(a,b,a+' r/s',b+' r/s',j===1?'? s':t+' s'),
            [`A motor accelerates evenly from ${a} to ${b} turns per second over ${t} seconds. How many turns during this ramp?`,'Turns',turns,`The mean speed is ${a+k} turns per second. (${a} + ${b}) ÷ 2 × ${t}`],
            [`An even ramp from ${a} to ${b} turns per second covers ${turns} turns. How many seconds does the ramp take?`,'Time (s)',t,`Divide by the mean rate. ${turns} ÷ ${a+k}`],
            [`A ramp from ${a} to ${b} turns per second lasts ${t} seconds. Then the final rate holds for ${r} seconds. Count all turns.`,'Turns',turns+b*r,`Add the ramp area to the steady rectangle. ${turns} + ${b} × ${r}`]);
        },'r/s means turns per second. The speed graph is a straight line during a ramp.'),
      lesson('Read the load curve',
        'This test motor loses the same number of revolutions per minute for every weight clipped on. Multiply the loss per weight by the count. Subtract that loss from the unloaded speed.',
        'A motor running at 500 rpm with no load loses 30 rpm per weight. Four weights give 500 − 4 × 30 = 380 rpm.',
        (int,j)=>{
          const n=int(3,15),drop=int(3,18)*5,open=drop*(n+int(4,13)),v=open-drop*n;
          return question(j,motor(open+' rpm',j===1?'? weights':n+' weights',j===0?'? rpm':v+' rpm',true),
            [`An unloaded motor runs at ${open} rpm. Each weight removes ${drop} rpm. Find the speed with ${n} weights.`,'Rate (rpm)',v,`Subtract the full loss. ${open} − ${drop} × ${n}`],
            [`The speed falls from ${open} to ${v} rpm at ${drop} rpm lost per weight. How many weights were added?`,'Weights',n,`Share the drop into equal steps. (${open} − ${v}) ÷ ${drop}`],
            [`An unloaded rate of ${open} rpm falls to ${v} rpm with ${n} weights. Find the reduction per weight.`,'Loss (rpm)',drop,`Divide the total reduction by the load count. (${open} − ${v}) ÷ ${n}`]);
        },'Our model uses a straight line. rpm means turns per minute.'),
      lesson('Turn an arm with torque',
        'A perpendicular force produces torque equal to force times arm length. With force in newtons and length in centimeters the torque is in newton centimeters. Opposite turning effects subtract.',
        'A 5 N force acting at right angles 7 cm from the shaft produces 5 × 7 = 35 N·cm.',
        (int,j)=>{
          const d=int(4,22),p=int(5,18),q=int(2,p-1),v=p*d;
          return question(j,model('arm','Perpendicular turning force','The gold push acts across the arm, at right angles.',[d+' cm',blank(j,1,p)+' N',j===1?v+' N·cm':'? torque'],.81,-1.25),
            [`A force of ${p} N acts at right angles on an arm ${d} cm long. Find the torque.`,'Torque (N·cm)',v,`Multiply force by radius. ${p} × ${d}`],
            [`A torque of ${v} N·cm acts through an arm ${d} cm long. What perpendicular force would give this torque?`,'Force (N)',p,`Divide torque by radius. ${v} ÷ ${d}`],
            [`Opposing perpendicular pushes of ${p} N and ${q} N act on the same tip ${d} cm from a shaft. Find the magnitude of the net torque.`,'Torque (N·cm)',d*(p-q),`The two torques oppose each other. (${p} − ${q}) × ${d}`]);
        },'One N·cm is the torque of a perpendicular one newton push at one centimeter.'),
      lesson('Average a pulsed output',
        'One watt delivers one joule each second. Only running time contributes in this test cycle. For average power divide the delivered energy by the full time, including the pauses.',
        'A 15 W motor runs for 4 seconds then stops for 6. It delivers 60 J in 10 seconds, averaging 6 W.',
        (int,j)=>{
          const on=int(2,10),off=int(2,9),t=on+off,p=int(3,16)*t,n=int(4,16);
          return question(j,strip('One repeating cycle includes both colored sections.',on,off,on+' s running',off+' s resting',p+' W while on'),
            [`A motor delivers ${p} W for ${on} seconds, then rests ${off} seconds. How many joules in one cycle?`,'Work (J)',p*on,`Only running seconds count. ${p} × ${on}`],
            [`A motor delivers ${p} W for ${on} seconds, then rests ${off} seconds. What is its average power over the cycle?`,'Mean (W)',p*on/t,`Divide work by the full interval. ${p*on} ÷ (${on} + ${off})`],
            [`A ${p} W motor runs for ${on} seconds and rests ${off} seconds each cycle. How many joules does it deliver in ${n} complete cycles?`,'Work (J)',p*on*n,`Total active time is ${n*on} seconds. ${p} × ${n*on}`]);
        },'The motor delivers no work while resting.')
    ]
  };


  // Assembly planning
  parts.hub=(s,count,part,bolts)=>{
    for(const x of [-1.95,1.95]){
      slab(s,[x-.61,-.96,-.64],[x+.61,.96,.42],'teal');
      slab(s,[x-.71,-1.06,.43],[x+.71,1.06,.6],'cyan');
      for(const y of [-.65,.65])edge(s,[x,y,.61],[x,y,1.02],'amber',5);
    }
    slab(s,[-.95,-.65,-.3],[.95,.65,.3],'slate');
    for(const x of [-1,1])edge(s,[.6*x,0,0],[1.6*x,0,0],'amber',5);
    note(s,[-1.9,0,1.44],count,'cyan');note(s,[1.8,0,1.44],part,'amber');note(s,[0,0,-1.14],bolts);
  };
  parts.stations=(s,first,second,third)=>{
    slab(s,[-3.2,-.71,-.72],[3.2,.71,-.56],'slate');
    for(let i=0;i<3;i++){
      const x=2.11*(i-1),c=['teal','blue','amber'][i];
      for(const y of [-.65,.65])slab(s,[x-.64,y-.06,-1.16],[x-.47,y+.06,.53],c);
      slab(s,[x-.64,-.71,.53],[x+.38,.71,.79],c);
      slab(s,[x-.29,-.43,-.54],[x+.29,.43,-.09],'ivory');
      note(s,[x,0,1.34],[first,second,third][i]+' s');
    }
    push(s,[-2.5,-1,-.96],[2.5,-1,-.96],'cyan');
  };
  parts.layers=(s,n,a,b)=>{
    for(let i=0;i<4;i++){
      const z=-1.28+i*.67;
      slab(s,[-1.78,-.83,z],[1.78,.83,z+.38],i%2?'blue':'teal');
    }
    edge(s,[2.1,0,-1.3],[2.1,0,1.13],'amber',3);
    note(s,[2.05,0,1.53],n);note(s,[-1.87,0,1.24],a);note(s,[-1.87,0,-1.6],b);
  };
  const parallel=(a,b,c)=>sheet('Both branches start together. The join waits for the slower one.',
    rect(28,79,124,38,'cyan'),rect(28,19,124,38,'violet'),rect(217,48,84,38,'amber'),
    arrow(152,98,216,71),arrow(152,38,216,63),txt(90,98,a+' min'),txt(90,38,b+' min'),txt(259,67,c+' min'));
  routes.assembly={
    name:'Assembly',
    brief:'An exhibit line builds tiny rovers. Make a parts list, arrange the work and check the finished models.',
    goal:'Analyze parallel work, batches, repairs and the largest possible stack.',
    lessons:[
      lesson('Expand a parts list',
        'Multiply the number of modules by the parts inside each module. Then add any pieces fitted directly to the central body. Repeat the whole calculation for every model.',
        'Three pods with 5 screws each and a central plate with 4 screws need 3 × 5 + 4 = 19 screws.',
        (int,j)=>{
          const n=int(3,12),a=int(3,16),b=int(2,13),k=int(4,23),v=n*a+b;
          return question(j,model('hub','Pod assembly detail','The center has fasteners of its own.',[n+' pods',blank(j,1,a)+' each',b+' on base']),
            [`A rover has ${n} pods with ${a} screws each and ${b} screws on the base. Count its screws.`,'Screws',v,`Add the base once. ${n} × ${a} + ${b}`],
            [`A rover uses ${v} screws. The base takes ${b}. The rest are split equally across ${n} pods. How many per pod?`,'Per pod',a,`Remove the base share. (${v} − ${b}) ÷ ${n}`],
            [`Each rover has ${n} pods using ${a} screws each and a base using ${b}. How many screws for ${k} rovers?`,'Screws',v*k,`Each rover needs ${v} screws. ${k} × ${v}`]);
        }),
      lesson('Wait for parallel work',
        'When two teams start at the same time, only the longer task determines when both are ready. Add any work that must happen after the teams finish.',
        'A 7 minute frame and an 11 minute shell start together. Both are ready after 11 minutes. A final 3 minute join makes 14 minutes.',
        (int,j)=>{
          const a=int(4,18),b=int(7,23),c=int(3,16),t=max(a,b)+c;
          return question(j,parallel(a,b,blank(j,2,c)),
            [`The frame takes ${a} minutes and the shell takes ${b} minutes. They start together. Then joining takes ${c} minutes. Find total time.`,'Time (min)',t,`Wait for the slower team. ${max(a,b)} + ${c}`],
            [`Two jobs take ${a} and ${b} minutes, followed by a ${c} minute join. How much time is saved by doing the jobs in parallel instead of in sequence?`,'Saved (min)',min(a,b),`Compare full times including the same join. ${a+b+c} − ${t}`],
            [`Two teams work together from the start for ${a} and ${b} minutes respectively. A join follows both tasks. The whole build takes ${t} minutes. How long is the join?`,'Join (min)',c,`Remove the parallel portion. ${t} − ${max(a,b)}`]);
        }),
      lesson('Pace the assembly line',
        'Each station handles one model at a time. With a steady supply and room to wait, the first model visits all the stations. After that, the slowest station sets the interval between finishes.',
        'Times of 4, 7 and 5 seconds give the first model after 16 seconds. Then a model finishes every 7 seconds. The third finishes at 30 seconds.',
        (int,j)=>{
          const a=int(3,19),b=int(5,20),c=int(4,18),t=max(a,b,c),n=int(3,15),first=a+b+c;
          return question(j,model('stations','Three workstations','The slowest station limits a full line.',[a,b,c]),
            [`Stations take ${a}, ${b} and ${c} seconds per rover. Once the line is full, how many seconds separate finishes?`,'Interval (s)',t,`Take the longest time. max(${a}, ${b}, ${c})`],
            [`Three stations need ${a}, ${b} and ${c} seconds per model. From an empty line, when does model number ${n} finish?`,'Time (s)',first+(n-1)*t,`The first takes ${first} seconds. Add ${n-1} gaps. ${first} + ${n-1} × ${t}`],
            [`A full line with station times of ${a}, ${b} and ${c} seconds has just finished a rover. How many more finish in the next ${t*n+2} seconds?`,'Rovers',n,`Count full gaps of ${t} seconds. Round down (${t*n+2} ÷ ${t})`]);
        },'Separate stations start as soon as possible. Ignore travel time.'),
      lesson('Recover rejected parts',
        'Separate immediate passes from rejected parts. The repair bench sees only the rejects. Add repaired parts to the original passes to count usable pieces.',
        'Of 80 parts, 68 pass at once. The bench rescues half of the other 12. Now 68 + 6 = 74 parts can be used.',
        (int,j)=>{
          const a=int(28,88),reject=10*int(2,14),p=10*int(1,9),ok=reject*p/100;
          return question(j,strip('Only the second group goes to the repair bench.',a,reject,a+' pass','? rejected',a+reject+' made'),
            [`An order makes ${a+reject} pieces. Only ${a} pass at once. How many reach the repair bench?`,'Rejects',reject,`Remove the first passes. ${a+reject} − ${a}`],
            [`Of ${a+reject} pieces, ${a} pass immediately. Repairs recover ${p}% of the rejects. How many pieces are usable now?`,'Usable',a+ok,`The bench sees ${reject} pieces. ${a} + ${reject} × ${p} ÷ 100`],
            [`Out of ${a+reject} pieces, ${a} pass initially. After repair, ${a+ok} are usable. What percentage of the rejected pieces were recovered?`,'Recovered (%)',p,`Compare ${ok} recovered to ${reject} rejected. ${ok} ÷ ${reject} × 100`]);
        }),
      lesson('Pay for each setup',
        'Split an order into batches no larger than the machine limit. A partial last batch still needs a setup. Multiply setup time by the number of batches, then add time per piece.',
        'At most 8 parts fit a batch, so 19 pieces need 3 setups. Each setup takes 4 minutes and each part takes 2. Total time is 12 + 38 = 50 minutes.',
        (int,j)=>{
          const size=int(5,15),n=int(3,14),parts=(n-1)*size+int(1,size),u=int(2,9),v=int(2,11),t=n*u+parts*v;
          return question(j,flow('Each batch begins with setup, even the last one.',
            ['Order',parts],['Batch',size],['Setup',j===0?'? runs':blank(j,2,u)+' min']),
            [`An order needs ${parts} pieces. Each batch holds at most ${size}. Find the fewest setups.`,'Setups',n,`One setup per batch. Round up (${parts} ÷ ${size})`],
            [`Make ${parts} pieces in batches of up to ${size}. Each batch needs ${u} minutes to set up and each piece takes ${v} more minutes. Find the shortest total time.`,'Time (min)',t,`Use ${n} batches. ${n} × ${u} + ${parts} × ${v}`],
            [`An order of ${parts} pieces uses the fewest batches of size at most ${size}. Each piece takes ${v} minutes. Total time including setups is ${t} minutes. Find minutes per setup.`,'Setup (min)',u,`Remove production time, then divide by ${n} batches. (${t} − ${parts} × ${v}) ÷ ${n}`]);
        }),
      lesson('Bound a stack thickness',
        'Each spacer lies between its minimum and maximum thickness. The shortest possible stack uses all minima, the tallest all maxima. Subtract these extreme totals to find the range width.',
        'Five spacers each between 8 and 10 mm produce a stack between 40 and 50 mm. The range is 10 mm wide.',
        (int,j)=>{
          const n=int(6,27),a=int(3,17),b=a+int(1,6),base=int(4,28);
          return question(j,model('layers','A section of the stack','Each layer can vary inside the stated bounds.',[n+' layers',a+' mm min',b+' mm max']),
            [`Each of ${n} spacers is between ${a} and ${b} mm thick. Find the smallest possible total thickness.`,'Minimum (mm)',a*n,`Use the low end every time. ${n} × ${a}`],
            [`A fixed base ${base} mm thick holds ${n} spacers, each from ${a} to ${b} mm. How tall could the full stack be at most?`,'Maximum (mm)',b*n+base,`Use the thickest spacers and add the base. ${n} × ${b} + ${base}`],
            [`For ${n} spacers each between ${a} and ${b} mm thick, what is the difference between the largest and smallest possible totals?`,'Range (mm)',(b-a)*n,`Each layer can add ${b-a} mm. ${n} × (${b} − ${a})`]);
        })
    ]
  };


  // Technology · size an instrument package for a light budget
  parts.scanner=(s,a,b,c)=>{
    slab(s,[-.78,-.58,-.46],[.78,.58,.47],'slate');
    slab(s,[-.46,-.73,-.25],[.46,-.58,.27],'teal');
    edge(s,[0,0,.4],[0,0,1.42],'amber',4);
    for(const side of [-1,1]){
      edge(s,[side*.6,0,0],[side*3,0,0],'ivory',4);
      for(let i=0;i<3;i++)for(let j=0;j<2;j++){
        const x=side*(1.28+i*.72),z=.78*j-.76;
        slab(s,[x-.32,-.12,z],[x+.32,.1,z+.71],(i+j)%2?'teal':'blue');
        edge(s,[x,-.13,z],[x,-.13,z+.71],'cyan',1);
      }
    }
    note(s,[-2.02,0,1.25],a);note(s,[2,0,1.25],b);note(s,[0,0,-1.4],c);
  };
  parts.tiles=(s,a,b,c,shade)=>{
    for(let i=0;i<5;i++){
      const x=-2.94+i*1.2;
      for(let j=0;j<2;j++){
        slab(s,[x,.02,j*1.11-1.06],[x+1.09,.22,j*1.11-.06],shade&&i>2?'slate':j?'blue':'teal');
        edge(s,[x,.01,j*1.11-.56],[x+1.09,.01,j*1.11-.56],'ivory',1);
      }
    }
    for(const x of [-2.25,-1.05,.15])push(s,[x-.4,-1.31,1.42],[x,-.23,.82],'amber');
    note(s,[-1.7,0,-1.51],a);note(s,[1.75,0,-1.51],b);note(s,[1.83,0,1.51],c);
  };
  const scanner=(a,b,c)=>model('scanner','Science package','The wings power a scanner and its instrument clock.',[a,b,c]);
  const panel=(a,b,c,shade=false)=>model('tiles','Array detail','Equal tiles contribute energy independently.',[a,b,c,shade],.46,-1.39);
  routes.solar={
    name:'Solar instruments',
    brief:'Fly a camera on a solar observatory. Plan bursts of activity between dark intervals and reserve energy for its radio.',
    goal:'Determine the fewest tiles and the most scans possible on a flight.',
    lessons:[
      lesson('Budget brief scans',
        'Add up the active minutes across all scans. Divide by sixty to get hours. Power in watts times active hours gives energy in watt hours.',
        'A 12 W camera runs for 5 scans of 3 minutes each. Its 15 active minutes cost 12 × 15 ÷ 60 = 3 Wh.',
        (int,j)=>{
          const p=6*int(2,11),m=int(2,9),n=int(4,19),v=p*m*n/60;
          return question(j,scanner(p+' W',m+' min each',j===2?'? scans':n+' scans'),
            [`A ${p} W camera scans ${n} times for ${m} minutes each. Count its active minutes.`,'Time (min)',n*m,`Count every exposure. ${n} × ${m}`],
            [`A ${p} W camera takes ${n} scans of ${m} minutes each. How many watt hours go into scanning?`,'Energy (Wh)',v,`The camera runs for ${n*m} minutes. ${p} × ${n*m} ÷ 60`],
            [`A ${p} W scanner uses ${v} Wh. Its scans last ${m} minutes each. How many complete scans did it make?`,'Scans',n,`Convert watt hours to watt minutes. ${v} × 60 ÷ (${p} × ${m})`]);
        },'Ignore idle use in this model. Wh means watt hours.'),
      lesson('Allow for sleep mode',
        'Split the operating window into awake and sleeping hours. Each mode has its own power draw. Add their energies. Comparing with continuous use shows what sleep mode saves.',
        'A sensor runs at 8 W for 3 hours and sleeps at 2 W for 5 hours. The budget is 8 × 3 + 2 × 5 = 34 Wh.',
        (int,j)=>{
          const a=int(3,10),b=int(4,14),u=int(3,12),p=u+int(6,35),sum=p*a+u*b;
          return question(j,strip('The scanner draws power throughout both intervals.',a,b,p+' W awake',blank(j,2,u)+' W asleep',a+' h awake · '+(a+b)+' h total'),
            [`A sensor spends ${a} of ${a+b} hours awake at ${p} W. It sleeps at ${u} W for the rest. What is its total energy use?`,'Energy (Wh)',sum,`Sleep lasts ${b} hours. ${a} × ${p} + ${b} × ${u}`],
            [`A ${p} W scanner stays awake ${a} of ${a+b} hours and sleeps at ${u} W otherwise. How much energy does it save compared with staying awake?`,'Saved (Wh)',(p-u)*b,`It saves ${p-u} W during ${b} sleeping hours. (${p} − ${u}) × ${b}`],
            [`A sensor runs for ${a+b} hours using ${sum} Wh. It is awake at ${p} W for ${a} hours. What power does it draw while asleep?`,'Sleep (W)',u,`Sleep uses ${b*u} Wh over ${b} hours. (${sum} − ${p} × ${a}) ÷ ${b}`]);
        },'Wh means watt hours.'),
      lesson('Convert hazy hours',
        'At half brightness, one hour gives the energy of half an hour in full sun. Multiply each period by its brightness fraction and add the results to get equivalent full sun hours.',
        'Two clear hours and 6 hours at 25% brightness equal 2 + 6 × 0.25 = 3.5 full sun hours.',
        (int,j)=>{
          const a=int(1,7),b=int(2,12),p=10*int(2,9),v=(100*a+p*b)/100,r=int(2,16)*10;
          return question(j,table('Treat the dim interval as a fraction of full output.',['Interval','Time','Light'],['Clear',a+' h','Full'],['Hazy',blank(j,1,b)+' h',p+'%']),
            [`The camera gets ${a} hour${a===1?'':'s'} of full sunlight then ${b} hour${b===1?'':'s'} at ${p}%. Find equivalent full sun hours.`,'Equivalent (h)',v,`Count only the effective share of hazy hours. ${a} + ${b} × ${p} ÷ 100`],
            [`There are ${a} clear hours. The rest run at ${p}% brightness. The day gives ${v} equivalent full sun hours. How many hazy hours?`,'Hazy (h)',b,`Undo the brightness fraction. (${v} − ${a}) × 100 ÷ ${p}`],
            [`An array delivers ${r} W in full light. It gets ${a} clear hours and ${b} hours at ${p}% light. How many watt hours result?`,'Energy (Wh)',r*(100*a+p*b)/100,`This gives ${v} full sun hours. ${r} × ${v}`]);
        },'Output is proportional to brightness.'),
      lesson('Size a tiled wing',
        'A wing is built from whole identical tiles. Divide the energy demand by output per tile. Round up to cover a partial final tile. A requirement for matched pairs can change that minimum.',
        'At 7 Wh per tile, 30 Wh needs 5 tiles. With matching pairs on two wings, the smallest balanced set is 6.',
        (int,j)=>{
          const k=int(5,19),n=int(4,21),need=k*(2*n-2)+int(1,2*k);
          return question(j,panel(k+' Wh each',need+' Wh',j===2?'? pairs':'? tiles'),
            [`An instrument needs ${need} Wh. Each tile gives ${k} Wh. Find the fewest whole tiles.`,'Tiles',ceil(need/k),`Cover the full target. Round up (${need} ÷ ${k})`],
            [`A wing must supply ${need} Wh with tiles giving ${k} Wh each. With the fewest whole tiles, how much energy is spare?`,'Spare (Wh)',ceil(need/k)*k-need,`Use ${ceil(need/k)} tiles and remove demand. ${ceil(need/k)} × ${k} − ${need}`],
            [`Two matching wings must supply ${need} Wh together. Each tile gives ${k} Wh. Each wing must carry the same count. Find the least per wing.`,'Per wing',n,`One pair gives ${2*k} Wh. Round up (${need} ÷ ${2*k})`]);
        },'Wh means watt hours. Each tile works independently.'),
      lesson('Track a moving shadow',
        'When a patch falls into complete shadow, only the remaining lit tiles contribute. Multiply each interval by the number of lit tiles. Add the resulting tile hours before multiplying by watts per tile.',
        'A wing has 8 tiles. All work for 2 hours, then just 5 for 3 hours. Together the tiles give 16 + 15 = 31 tile hours.',
        (int,j)=>{
          const n=int(9,21),a=int(2,7),b=int(3,10),d=int(1,n-2),w=int(3,12),value=w*(n*a+(n-d)*b);
          return question(j,panel(n+' tiles',blank(j,2,d)+' dark',w+' W each',true),
            [`A wing with ${n} tiles loses ${d} tile${d===1?'':'s'} to shade. Each lit tile gives ${w} W. Find the power during shade.`,'Power (W)',w*(n-d),`Use only lit tiles. (${n} − ${d}) × ${w}`],
            [`There are ${n} tiles giving ${w} W each. All are lit for ${a} hours. Then ${d} ${d===1?'is':'are'} dark for ${b} hours. Find total energy.`,'Energy (Wh)',value,`Count lit tile hours. ${w} × (${n} × ${a} + ${n-d} × ${b})`],
            [`All ${n} tiles give ${w} W each for ${a} hours. A shadow then covers some for ${b} hours. The total is ${value} Wh. How many tiles were dark then?`,'Dark tiles',d,`Without shade the wing gives ${n*w*(a+b)} Wh. Divide the lost energy by one tile’s loss. (${n*w*(a+b)} − ${value}) ÷ (${b} × ${w})`]);
        },'Shaded tiles contribute nothing. The sketch shows a typical patch.'),
      lesson('Reserve time for science',
        'Set aside the radio and clock budgets before counting experiments. Divide the energy left by the cost of a scan. Round down because an incomplete scan gives no usable result.',
        'From 57 Wh, the radio and clock take 14 Wh together. At 5 Wh per scan, 43 Wh gives 8 scans with 3 Wh unused.',
        (int,j)=>{
          const a=int(4,18),b=int(2,9),k=int(6,18),n=int(3,24),v=a+b+k*n+int(1,k-1);
          return question(j,scanner(a+' Wh radio',b+' Wh clock',v+' Wh total'),
            [`The array supplies ${v} Wh. The radio takes ${a} Wh and the clock ${b} Wh. What remains for science?`,'Left (Wh)',v-a-b,`Protect both services. ${v} − ${a} − ${b}`],
            [`A flight collects ${v} Wh. Radio and clock use ${a} and ${b} Wh. Each scan costs ${k} Wh. Find the most complete scans.`,'Scans',n,`After reserving both budgets, round down (${v-a-b} ÷ ${k})`],
            [`Of ${v} Wh, reserve ${a} Wh for radio and ${b} Wh for the clock. Each scan costs ${k} Wh. After as many scans as possible, how much energy is unused?`,'Unused (Wh)',(v-a-b)%k,`Fund ${n} full scans. ${v-a-b} − ${n} × ${k}`]);
        },'Wh means watt hours.')
    ]
  };


  parts.display=(s,a,b,c,mode,[width=1,ratio=1,height,border=0]=[])=>{
    const film=width/ratio,screen=height??film+2*border;
    const aspect=mode==='diagonal'?4/3:mode==='film'?width/screen:2.46/1.14;
    const w=min(2.46,1.14*aspect),h=min(1.14,2.46/aspect);
    for(const z of [-h-.08,h+.08])slab(s,[-w-.16,-.14,z-.08],[w+.16,.17,z+.08],'slate');
    for(const x of [-w-.08,w+.08])slab(s,[x-.08,-.14,-h],[x+.08,.17,h],'slate');
    if(mode==='diagonal'){
      s.surface((u,v)=>[u,-.08,v],{u:[-w,w],v:[-h,h],nu:12,nv:6,color:s.colors.blue});
      edge(s,[-w,-.2,-h],[w,-.2,h],'amber',3);
    }
    if(mode==='film'){
      const f=h*film/screen;
      slab(s,[-w,-.13,-f],[w,.03,f],'teal');
      for(const [lo,hi] of [[-h,-f],[f,h]])slab(s,[-w,-.13,lo],[w,.03,hi],'slate');
    }
    if(mode==='scan')for(let i=0;i<12;i++){
      const z=1.139-i*.19;
      slab(s,[-2.46,-.13,z-.16],[2.46,.03,z],i===6?'amber':i<6?'cyan':'slate');
    }
    if(mode==='light')for(let i=0;i<8;i++)slab(s,[-2.44+i*.61,-.12,-1.14],[-1.85+i*.61,.03,1.14],'ivory',.1+i*.12);
    note(s,[-1.41,-.2,-1.69],a);note(s,[-1.48,-.2,1.64],b);note(s,[1.7,-.2,1.64],c,'amber');
  };
  const display=(mode,a,b,c,dimensions=[])=>model('display','Display panel',
    {diagonal:'The diagonal runs corner to corner.',film:'Two equal borders sit above and below the film.',
      scan:'The highlighted row follows those above it.',light:'Brightness rises evenly across a test strip.'}[mode],[a,b,c,mode,dimensions],.29,-1.24);
  const pixelSpacing=(a,b,c)=>sheet('Count intervals from the center of one pixel to the next.',
    seq(7,i=>[rect(28+i*39,50,33,34,'cyan',.27),disc(44.5+39*i,67,2.4,'ink',.8)]),
    span(44.5,95,83.5,95,'amber'),span(44.5,34,278.5,34),txt(66,116,a),txt(221,113,b),txt(161,15,c));
  routes.screens={
    name:'Screens',
    brief:'Fit the expedition film onto a display wall. Inspect the pixel centers, repeated frames and bright test strips.',
    goal:'Relate display measurements to the size, timing and brightness of an image.',
    lessons:[
      lesson('Measure pixel pitch',
        'Pitch measures the gap between neighboring centers. The distance from the first center to the last is the pitch times one fewer than the count. Include both ends when going back.',
        'A line of 11 centers spaced 2 mm apart spans 10 gaps, or 20 mm from first center to last.',
        (int,j)=>{
          const n=int(9,35),d=int(2,14),v=(n-1)*d;
          return question(j,pixelSpacing(blank(j,1,d)+' mm',blank(j,2,n)+' centers',blank(j,0,v)+' mm span'),
            [`A sign has ${n} pixel centers in a row with ${d} mm pitch. Find the span from first to last center.`,'Span (mm)',v,`There are ${n-1} intervals. (${n} − 1) × ${d}`],
            [`The first and last of ${n} pixel centers are ${v} mm apart. Find the pitch.`,'Pitch (mm)',d,`Divide by the gap count. ${v} ÷ (${n} − 1)`],
            [`A row spans ${v} mm from first to last pixel center. Pitch is ${d} mm. How many centers?`,'Centers',n,`Add the starting center. ${v} ÷ ${d} + 1`]);
        },'The sketch shows a sample strip with equally spaced centers.'),
      lesson('Scale the diagonal',
        'A display four units wide and three high has a diagonal of five units by the right triangle rule. The same multiplier scales all three lengths.',
        'A 40 cm diagonal gives 8 cm per unit. This makes a 32 cm width and a 24 cm height.',
        (int,j)=>{
          const k=int(4,23),v=int(2,9),a=k*4,b=k*3,c=k*5;
          return question(j,display('diagonal',j===1?a+' cm':j===2?'? tall':'? wide',j===2?v+' screens':'same shape',j===1?'? diag':c+' cm'),
            [`A screen in the given shape has a ${c} cm diagonal. Find its width.`,'Width (cm)',a,`Width is four fifths of the diagonal. ${c} × 4 ÷ 5`],
            [`A screen of this shape is ${a} cm wide. What is its diagonal?`,'Diagonal (cm)',c,`Convert four units to five. ${a} ÷ 4 × 5`],
            [`Each screen of this shape has a ${c} cm diagonal. Stack ${v} in a column with no gaps. Find the total height.`,'Height (cm)',b*v,`Each is ${c} × 3 ÷ 5 = ${b} cm tall. ${b} × ${v}`]);
        },'Every screen is 4 units wide by 3 units high.'),
      lesson('Share the letterbox bars',
        'A wide film fits the full width of this display. Divide its width by the width to height ratio to find picture height. Split the unused height equally above and below.',
        'A film twice as wide as high fills a 120 cm width. On an 80 cm tall display, the picture takes 60 cm. Each border gets 10 cm.',
        (int,j)=>{
          const k=int(18,57),r=int(2,4),gap=int(4,16),h=k+2*gap,a=k*r;
          return question(j,display('film',a+' cm width',j===2?'? total':h+' cm',j===2?gap+' border':j===1?'? area':'? border',
            j===2?[a,r,null,gap]:[a,r,h]),
            [`A frame is ${r} times as wide as high. It spans the ${a} cm width of a display ${h} cm tall. Find the height of one equal border.`,'Border (cm)',gap,`Picture height is ${k} cm. (${h} − ${k}) ÷ 2`],
            [`A film is ${r} times as wide as high and spans the full ${a} cm width of a ${h} cm high screen. Find the combined area of its top and bottom borders.`,'Area (cm²)',2*gap*a,`The unused height is ${h} − ${a} ÷ ${r} = ${2*gap} cm. ${a} × ${2*gap}`],
            [`A picture ${r} times as wide as high fills a width of ${a} cm. Each horizontal border is ${gap} cm high. Find the full display height.`,'Height (cm)',h,`Add both borders to the picture. ${a} ÷ ${r} + 2 × ${gap}`]);
        }),
      lesson('Repeat a film frame',
        'The refresh rate counts display updates every second. Divide by the number of new film frames per second to find updates per image. One update shows a new image and the others repeat it.',
        'At 90 refreshes and 30 new frames per second, each frame appears in 3 updates. Two of these are repeats.',
        (int,j)=>{
          const n=int(12,32),p=int(2,11),r=n*p,t=int(2,13);
          return question(j,flow('Every new image occupies a group of refreshes.',
            ['Frames/s',n],['Each',j===1?p:'?'],['Hertz',j===1?'?':r]),
            [`A display updates ${r} times each second. The film supplies ${n} new frames per second. How many updates show each frame?`,'Updates',p,`Divide the two rates. ${r} ÷ ${n}`],
            [`A film supplies ${n} frames per second. Each appears on ${p} updates. Find the refresh rate in hertz.`,'Rate (Hz)',r,`Multiply frames by updates per frame. ${n} × ${p}`],
            [`A ${r} Hz screen shows ${n} new images per second. In ${t} seconds, how many updates repeat an image beyond its first appearance?`,'Repeats',(r-n)*t,`Remove one update per new image. (${r} − ${n}) × ${t}`]);
        },'Each image gets the same number of updates. The interval starts with a new frame.'),
      lesson('Watch the scan reach a row',
        'A display visits rows from top to bottom, spending equal time on each. The first row begins immediately. To find when a row starts, count only the rows before it.',
        'At 12 microseconds per row, row 6 begins after 5 × 12 = 60 microseconds and ends at 72.',
        (int,j)=>{
          const r=int(6,25),a=int(18,65),b=a+int(8,34);
          return question(j,display('scan',r+' µs each',j===1?'? row':'row '+a,j===2?'row '+b:'start'),
            [`Scanning takes ${r} microseconds per row. How many microseconds after the frame starts does row ${a} begin?`,'Start (µs)',r*(a-1),`Finish the previous rows first. (${a} − 1) × ${r}`],
            [`Each row takes ${r} microseconds. Which row begins ${(a-1)*r} microseconds after scanning starts?`,'Row',a,`Count finished rows, then advance one. ${(a-1)*r} ÷ ${r} + 1`],
            [`A row takes ${r} microseconds. How many microseconds pass from the start of row ${a} through the end of row ${b}?`,'Duration (µs)',(b-a+1)*r,`Include both rows. (${b} − ${a} + 1) × ${r}`]);
        },'Rows start at 1 with no gaps. µs means microseconds.'),
      lesson('Calibrate the bright steps',
        'A nit is a unit of display brightness. Our test uses equal increments. Subtract two measured brightnesses and divide by the difference in their settings to find the gain per step.',
        'Settings 2 and 6 read 30 and 70 nits. Four steps bring 40 more nits. The gain is 10 nits per step.',
        (int,j)=>{
          const k=int(4,18),a=int(2,9),n=int(8,17),m=int(2,n-1),v=k*a+int(10,30),w=v+n*k;
          return question(j,display('light',v+' nits',j===1?k+' gain':w+' nits',j===0?'? gain':j===1?'? nits':'? step'),
            [`Settings ${a} and ${a+n} give ${v} and ${w} nits respectively. Find the brightness gained per step.`,'Gain (nits)',k,`Divide brightness change by setting change. (${w} − ${v}) ÷ (${a+n} − ${a})`],
            [`At setting ${a}, brightness is ${v} nits. Each step adds ${k} nits. What is the reading at setting ${a+m}?`,'Nits',v+k*m,`Count the steps from the starting setting. ${v} + ${m} × ${k}`],
            [`Setting ${a} gives ${v} nits and setting ${a+n} gives ${w} nits. Which setting gives ${v+m*k} nits?`,'Setting',a+m,`The gain is ${k} nits per step. ${a} + (${v+m*k} − ${v}) ÷ ${k}`]);
        },'The test display has equal changes in brightness per step.')
    ]
  };


  // Ray diagrams on a virtual optical bench.
  function bounce(angle,a,b){
    const r=angle*TAU/360,x=88*sin(r),y=88*cos(r);
    return sheet('The dotted normal meets the mirror at right angles.',
      line(32,24,292,24,'cyan',5),line(162,27,162,120,'muted',2,true),
      arrow(162-x,27+y,162,27),arrow(162,27,162+x,27+y,'violet'),
      txt(59,109,a,'amber'),txt(267,109,b,'violet'),txt(161,9,'mirror'));
  }
  parts.mirror=(s,object,eye,span)=>{
    slab(s,[-.08,-1.6,-1.32],[.08,1.6,1.32],'cyan',.45);
    push(s,[-1.7,0,-.76],[-1.7,0,.76],'amber');
    push(s,[1.7,0,-.76],[1.7,0,.76],'violet');
    edge(s,[-1.7,0,-.76],[1.7,0,-.76],'ivory',1.6,{dash:[3,3]});
    note(s,[-1.94,0,1.36],object,'amber');note(s,[1.94,0,1.36],eye,'violet');note(s,[0,0,-1.57],span);
  };
  parts.scope=(s,a,b,c)=>{
    const mirror=z=>face(s,[[-.52,-.62,z+.52],[.52,-.62,z-.52],[.52,.62,z-.52],[-.52,.62,z+.52]],'cyan',.6);
    mirror(1);mirror(-1);
    push(s,[-2.82,0,1],[0,0,1]);push(s,[0,0,1],[0,0,-1]);push(s,[0,0,-1],[2.82,0,-1]);
    note(s,[-1.9,0,1.5],a);note(s,[-.98,0,-.09],b);note(s,[1.94,0,-1.59],c);
  };
  parts.reflector=(s,a,b,c)=>{
    s.surface((u,v)=>[2.42-.22*(u*u+v*v),u,v],
      {u:[-1.35,1.35],v:[-1.42,1.42],nu:12,nv:12,color:s.colors.blue,alpha:.7});
    edge(s,[-2.98,0,0],[2.38,0,0],'ivory',1.3,{dash:[4,3]});
    push(s,[-2.5,0,0],[-2.5,0,1.18],'amber');push(s,[-.33,0,0],[-.33,0,-.7],'cyan');
    note(s,[-2.23,0,1.64],a);note(s,[-.15,0,-1.42],b);note(s,[1.88,0,1.75],c);
  };
  routes.optics={
    name:'Mirrors',
    brief:'Design a virtual hall of mirrors. Predict where a ray goes and how far behind a mirror an image seems to stand.',
    goal:'Use reflected angles, folded paths and image ratios to shape a beam.',
    lessons:[
      lesson('Choose the reference line',
        'A normal is perpendicular to the mirror. A ray arrives and leaves at equal angles to that normal. The angle to the flat surface is the complement, so the two measures add to ninety degrees.',
        'A ray arriving 35° from the surface is 55° from the normal. It leaves 55° from the normal.',
        (int,j)=>{
          const a=int(14,74),b=90-a;
          return question(j,bounce(a,j===1?b+'° surface':a+'° normal',j===2?'? surface':'? normal'),
            [`An incoming ray makes ${a}° with the normal. Find the reflected angle measured from the normal.`,'Angle (°)',a,`Use equal angles to the same line. Reflected angle`],
            [`A ray arrives ${b}° from the mirror surface. How many degrees from the normal is the outgoing ray?`,'Angle (°)',a,`Measure from the perpendicular. 90 − ${b}`],
            [`A ray arrives ${a}° from the normal. What angle separates the outgoing ray and the mirror surface?`,'Angle (°)',b,`It leaves at ${a}° from the normal. 90 − ${a}`]);
        }),
      lesson('Steer a reflection',
        'When a plane mirror turns through a small angle and the incoming beam stays fixed, the outgoing direction turns through twice that angle in the same sense. Opposite turns subtract.',
        'Rotate the mirror 7° clockwise. The outgoing beam shifts 14° clockwise. Turning the mirror back 2° reverses 4° of that shift.',
        (int,j)=>{
          const a=int(12,29),b=int(2,a-2);
          return question(j,flow('The incoming ray stays fixed as the mirror rotates.',
            ['Input','fixed'],['Mirror',j===1?'?°':a+'°'],['Ray',j===1?2*a+'°':'?°']),
            [`A mirror rotates ${a}° clockwise under a fixed beam. How many degrees clockwise does the reflection turn?`,'Ray shift (°)',2*a,`The reflection turns twice as far. 2 × ${a}`],
            [`A fixed input ray reflects from a turning mirror. The output shifts ${2*a}°. Through what angle did the mirror turn?`,'Mirror (°)',a,`Undo the doubling. ${2*a} ÷ 2`],
            [`A mirror turns ${a}° clockwise and returns ${b}° counterclockwise. With the beam fixed, find the net clockwise shift of the reflection.`,'Net shift (°)',2*(a-b),`First find the mirror’s remaining turn. 2 × (${a} − ${b})`]);
        }),
      lesson('Find the virtual image',
        'A plane mirror places the virtual image as far behind the glass as the object stands in front of it. The full gap from object to image is twice the perpendicular object distance.',
        'A badge 18 cm in front of a mirror has an image 18 cm behind it. They are 36 cm apart.',
        (int,j)=>{
          const a=int(18,62),m=int(3,15);
          return question(j,model('mirror','Reflection across a plane','Object and virtual image lie on opposite sides.',
            [j===1?'? cm':a+' cm','image',j===1?2*a+' cm':'? gap']),
            [`A marker stands ${a} cm from a flat mirror. How far is it from its own virtual image?`,'Gap (cm)',2*a,`Include both sides of the mirror. 2 × ${a}`],
            [`The gap between an object and its plane mirror image is ${2*a} cm. How far is the object from the glass?`,'Distance (cm)',a,`Each side contributes half. ${2*a} ÷ 2`],
            [`A badge begins ${a} cm from a mirror and moves ${m} cm straight toward it. What is its new distance from its image?`,'New gap (cm)',2*(a-m),`The image moves too. 2 × (${a} − ${m})`]);
        }),
      lesson('Locate the bounce point',
        'A ray from a source to a receiver reflects once on a flat floor. The horizontal runs before and after the bounce are proportional to the two heights because the angles match.',
        'Heights of 3 and 5 cm split a 40 cm floor span into 8 shares. The first run gets 3 shares, or 15 cm.',
        (int,j)=>{
          const a=int(3,11),b=int(5,15),k=int(3,14),d=(a+b)*k,x=31+262*a/(a+b);
          const view=sheet('The two heights divide the horizontal run in the same ratio.',
            line(24,29,299,29,'cyan',4),line(31,29,31,29+4.9*a),line(293,29,293,29+4.9*b),
            arrow(31,29+4.9*a,x,29),arrow(x,29,293,29+4.9*b,'violet'),
            txt(45,112,a+' cm'),txt(277,116,b+' cm'),txt(160,12,j===2?'? cm':d+' cm'));
          return question(j,view,
            [`Source and receiver stand ${a} and ${b} cm above a mirror floor, ${d} cm apart horizontally. Find the horizontal run from source to bounce.`,'First run (cm)',k*a,`Use the source share. ${d} × ${a} ÷ (${a} + ${b})`],
            [`A ray goes from height ${a} cm to height ${b} cm by reflecting on a floor. The horizontal span is ${d} cm. Find the run after reflection.`,'Last run (cm)',k*b,`Use the receiver share. ${d} × ${b} ÷ (${a} + ${b})`],
            [`The source and receiver sit ${a} and ${b} cm above the same mirror floor. The first horizontal run is ${a*k} cm. What is the total horizontal span?`,'Span (cm)',d,`Each height unit gives ${k} cm of run. ${k} × (${a} + ${b})`]);
        }),
      lesson('Fold a periscope path',
        'Two parallel sloping mirrors turn a horizontal ray downward and then horizontal again. The light travels along every segment. Count the vertical link once for one passage and twice on a return.',
        'A ray travels 6 cm in, 15 cm down and 4 cm out. The one way path is 25 cm. A return along the same path gives 50 cm total.',
        (int,j)=>{
          const a=int(5,22),b=int(13,48),c=int(4,20),v=a+b+c;
          return question(j,model('scope','Two mirror periscope','The ray turns twice between entry and exit.',
            [a+' cm',blank(j,1,b)+' cm',c+' cm']),
            [`A ray goes ${a} cm in, ${b} cm down and ${c} cm out. How far does it travel?`,'Path (cm)',v,`Count all sections. ${a} + ${b} + ${c}`],
            [`A folded light path is ${v} cm long. The horizontal runs are ${a} and ${c} cm. Find the vertical run.`,'Drop (cm)',b,`Remove both horizontal runs. ${v} − ${a} − ${c}`],
            [`A periscope path goes ${a} cm in, ${b} cm down and ${c} cm out. A return mirror sends the ray back along the same path. Find the total distance.`,'Round trip (cm)',v*2,`The return repeats each length. 2 × (${a} + ${b} + ${c})`]);
        }),
      lesson('Size an inverted image',
        'For this concave mirror, the ratio of real image height to object height equals the ratio of their distances from the mirror. Use positive lengths. The upside down image still has a positive height.',
        'A 12 cm arrow at 60 cm forms an image at 20 cm. Its image height is 12 × 20 ÷ 60 = 4 cm.',
        (int,j)=>{
          const d=int(10,23),p=int(2,6),h=int(3,14);
          return question(j,model('reflector','Concave mirror bench','The smaller real image points down.',[h*p+' cm tall',j===1?'? distance':d+' cm away',j===2?'? object':d*p+' cm away']),
            [`A ${h*p} cm arrow stands ${d*p} cm from the mirror. Its real image forms ${d} cm from the mirror. Find the image height.`,'Height (cm)',h,`Apply the distance ratio. ${h*p} × ${d} ÷ ${d*p}`],
            [`An arrow ${h*p} cm tall stands ${d*p} cm from the mirror and gives an inverted image ${h} cm tall. How far is the image from the mirror?`,'Distance (cm)',d,`Scale object distance by height ratio. ${d*p} × ${h} ÷ ${h*p}`],
            [`An arrow ${h*p} cm tall forms an image ${h} cm tall at ${d} cm from a mirror. How far from the mirror is the arrow?`,'Distance (cm)',d*p,`Reverse the height ratio. ${d} × ${h*p} ÷ ${h}`]);
        },'A virtual bench with a concave mirror and a real inverted image.')
    ]
  };


  const trace=(say,data,names,foot,highlight=-1)=>{
    const low=min(...data,0),high=max(...data,0),x=i=>35+i*254/(data.length-1),y=v=>37+58*(v-low)/(high-low||1);
    return sheet(say,line(23,32,23,104),line(23,y(0),302,y(0)),
      seq(data.length-1,i=>line(x(i),y(data[i]),x(i+1),y(data[i+1]),'cyan',2.5)),
      data.map((v,i)=>[disc(x(i),y(v),3.7,i===highlight?'amber':'cyan',.85),names[i]?txt(x(i),117,names[i]):[]]),
      txt(162,13,foot,'amber'));
  };
  const peaks=(say,shift,first,last)=>{
    const wave=(x,y,dx,n,c)=>seq(n,i=>line(x+i*dx/n,y+13*sin(i*TAU*3/n),x+(i+1)*dx/n,y+13*sin((i+1)*TAU*3/n),c,2.4));
    return sheet(say,wave(22,85,228,72,'cyan'),wave(22+shift,42,228,72,'amber'),
      line(41,102,41,23,'muted',1.5,true),line(41+shift,102,41+shift,23,'muted',1.5,true),
      txt(82,119,first,'cyan'),txt(227,13,last,'amber'));
  };
  routes.signals={
    name:'Signals',
    brief:'Read the dots on the console trace. Recover a missing sample, locate a crossing and compare delayed signals.',
    goal:'Measure slope, lag and cycle time from evenly spaced samples.',
    lessons:[
      lesson('Locate a sample in time',
        'The first dot records the start time. To reach a later dot, count the intervals before it. Multiply those gaps by the sampling interval, then add the start time.',
        'The first reading is at 12 ms. With 4 ms gaps, the sixth reading is at 12 + 5 × 4 = 32 ms.',
        (int,j)=>{
          const d=int(2,15),n=int(8,27),a=int(3,22),end=a+d*(n-1);
          return question(j,trace('Each dot marks a reading. The trace shows a short section.',
            [3,8,5,11,7,4],[a+' ms','','','','','…'],j===1?'? ms gaps':d+' ms gaps'),
            [`A trace starts at ${a} ms with gaps of ${d} ms. At what time is reading number ${n}?`,'Time (ms)',end,`Pass ${n-1} gaps. ${a} + (${n} − 1) × ${d}`],
            [`The first reading is at ${a} ms and reading number ${n} is at ${end} ms. Find the interval between successive readings.`,'Gap (ms)',d,`Spread the elapsed time across ${n-1} gaps. (${end} − ${a}) ÷ ${n-1}`],
            [`The first reading is at ${a} ms, the last at ${end} ms and the interval is ${d} ms. Count all readings including both ends.`,'Readings',n,`Include the starting reading. (${end} − ${a}) ÷ ${d} + 1`]);
        },'ms means milliseconds. The first reading is number 1.'),
      lesson('Read a signed slope',
        'Compute the change in the reading by subtracting the earlier value from the later one. Divide by elapsed time. A negative result means the line falls toward the right.',
        'A signal falls from 19 to 7 units in 4 seconds. Its slope is (7 − 19) ÷ 4 = −3 units per second.',
        (int,j)=>{
          const v=int(4,25),t=int(2,12),k=int(2,13),a=int(3,20),b=v+k*t;
          const data=j===1?[b,v]:[v,b];
          return question(j,trace('Follow the line from earlier on the left to later on the right.',data,[data[0],j===2?'?':data[1]],t+' seconds'),
            [`A trace rises from ${v} to ${b} units in ${t} seconds. Find its slope.`,'Units/s',k,`Use the rise per second. (${b} − ${v}) ÷ ${t}`],
            [`A reading is ${b} units at ${a} seconds and ${v} units at ${a+t} seconds. Find the signed slope.`,'Units/s',-k,`Later minus earlier. (${v} − ${b}) ÷ (${a+t} − ${a})`],
            [`A reading starts at ${v} units and rises at ${k} units per second for ${t} seconds. Find the final reading.`,'Reading',b,`Add slope times duration. ${v} + ${k} × ${t}`]);
        }),
      lesson('Find a zero crossing',
        'A straight segment rises from a negative reading to a positive one. Divide the climb needed to reach zero by the total climb. Multiply that fraction by the time gap.',
        'From −3 to 9 over 8 seconds, zero comes after 3 of the 12 rise units. That is 3 × 8 ÷ 12 = 2 seconds after the first reading.',
        (int,j)=>{
          const a=int(3,14),b=int(3,15),p=int(2,9),t=int(2,18),d=p*(a+b);
          return question(j,trace('The crossing divides this straight segment into two time intervals.',[-a,b],[fmt(-a),b],j===1?t+' to '+(t+d)+' ms':d+' ms total'),
            [`A straight trace rises from −${a} to ${b} in ${d} ms. How many milliseconds after the start does it cross zero?`,'Delay (ms)',a*p,`Rise ${a} units out of ${a+b}. ${d} × ${a} ÷ ${a+b}`],
            [`At ${t} ms the signal reads −${a}. At ${t+d} ms it reads ${b}. Find the time when the straight segment crosses zero.`,'Time (ms)',t+a*p,`Measure from the first time. ${t} + ${d} × ${a} ÷ ${a+b}`],
            [`The signal rises evenly from −${a} to ${b} in ${d} ms. How many milliseconds of this interval does it spend above zero?`,'Time (ms)',b*p,`Use the positive part of the total rise. ${d} × ${b} ÷ ${a+b}`]);
        },'ms means milliseconds. Connect adjacent readings by straight lines.'),
      lesson('Slide a smoothing window',
        'A centered three point average uses the reading and one neighbor on each side. Add those three and divide by three. Slide the window one sample and only the two end terms change.',
        'For 4, 8, 6 and 13, the first window averages 6. Slide one place. The next readings total 8 + 6 + 13 = 27. Their mean is 9.',
        (int,j)=>{
          const a=int(2,14)*3,b=int(5,17)*3,c=int(3,19)*3,d=a+3*int(2,13),m=(a+b+c)/3;
          return question(j,trace('A centered window includes the samples immediately to either side.',
            j===2?[a,b,c,d]:[a,b,c],j===2?[a,b,c,d]:[a,blank(j,1,b),c],j===1?'mean '+m:'three point mean',1),
            [`Average the three neighboring samples ${a}, ${b} and ${c}. What is the smoothed middle value?`,'Mean',m,`Include all three terms. (${a} + ${b} + ${c}) ÷ 3`],
            [`A three point window has mean ${m}. The outside readings are ${a} and ${c}. Find the missing middle reading.`,'Reading',b,`Recover the total, then remove both ends. 3 × ${m} − ${a} − ${c}`],
            [`Four readings are ${a}, ${b}, ${c}, ${d}. How much does the three point average increase from the first window to the second?`,'Increase',(d-a)/3,`The two middle terms cancel. (${d} − ${a}) ÷ 3`]);
        }),
      lesson('Match delayed peaks',
        'Compare the same feature in an original trace and a delayed copy. Subtract their sample positions to get the lag in intervals. Multiply by the interval for a time delay.',
        'A peak moves from sample 7 to sample 12. At 3 ms per gap, the delay is (12 − 7) × 3 = 15 ms.',
        (int,j)=>{
          const a=int(3,14),k=int(2,14),d=int(2,17);
          return question(j,peaks('The gold trace repeats the same shape a little later.',k*3,'peak '+a,'peak '+blank(j,2,a+k)),
            [`A peak at sample ${a} reappears at sample ${a+k}. Find the lag in sample intervals.`,'Lag',k,`Subtract sample positions. ${a+k} − ${a}`],
            [`Matching peaks appear at samples ${a} and ${a+k}. Each interval lasts ${d} ms. Find the delay in time.`,'Delay (ms)',k*d,`There are ${k} intervals between peaks. (${a+k} − ${a}) × ${d}`],
            [`The original peak is at sample ${a}. Its copy is delayed by ${k*d} ms. At ${d} ms per sample interval, which sample contains the new peak?`,'Sample',a+k,`Convert time to gaps. ${a} + ${k*d} ÷ ${d}`]);
        },'The dotted guides mark corresponding peaks. ms means milliseconds.'),
      lesson('Measure a period',
        'One complete repeat runs between neighboring peaks. The number of periods between the first and last peak is one less than the peak count. Divide elapsed time by that count.',
        'Four successive peaks span 24 ms from first to last. There are 3 periods, each lasting 24 ÷ 3 = 8 ms.',
        (int,j)=>{
          const n=int(3,11),t=int(4,25),a=int(2,16),v=(n-1)*t;
          const view=trace('Measure peak to peak. A full repeat includes one dip.',
            [1,3,1,-1,1,3,1,-1,1,3,1],['','peak','','','','peak','','','','peak',''],j===2?t+' ms per period':n+' peaks overall');
          return question(j,view,
            [`A trace has ${n} successive peaks spanning ${v} ms from first to last. Find the period.`,'Period (ms)',t,`Divide by the number of complete repeats. ${v} ÷ (${n} − 1)`],
            [`The first peak is at ${a} ms and peak number ${n} is at ${a+v} ms. Find the period.`,'Period (ms)',t,`Remove the start offset. (${a+v} − ${a}) ÷ (${n} − 1)`],
            [`The period is ${t} ms. The time from the first to last peak is ${v} ms. Count the peaks including both ends.`,'Peaks',n,`Add the first peak. ${v} ÷ ${t} + 1`]);
        },'The trace shows part of a repeating signal. ms means milliseconds.')
    ]
  };


  parts.pack=(s,left,right,caption,levels)=>{
    const double=levels.length===2;
    for(const x of double?[-1.43,1.43]:[0]){
      for(const side of [-1,1]){
        const u=side*.68,z=side*1.02;
        slab(s,[x+u-.09,-.58,-1.07],[x+u+.09,.57,1.07],'slate');
        slab(s,[x-.69,-.58,z-.08],[x+.69,.57,z+.08],'slate');
      }
      slab(s,[x-.35,-.26,1.11],[x+.35,.26,1.36],'ivory');
      const top=-.94+1.88*levels[x>0?1:0];
      slab(s,[x-.59,-.57,top],[x+.59,.55,.94],'slate',.37);
      slab(s,[x-.59,-.57,-.94],[x+.59,.55,top],x>0?'amber':'cyan');
    }
    if(double)push(s,[-.55,-.26,.2],[.55,-.26,.2]);
    note(s,[-2.13,0,1.55],left);note(s,[2.13,0,1.55],right);note(s,[0,0,-1.61],caption);
  };
  const pack=(a,b,c,levels)=>model('pack','Rover energy tokens',
    levels.length===2?'A transfer moves tokens from left to right.':'The rover keeps its energy tokens in this pack.',[a,b,c,levels]);
  const gauge=(a,b,c)=>sheet('The spare units sit above a protected return reserve.',
    rect(28,49,265,39,'cyan'),rect(28,49,74,39,'amber',.55),line(102,36,102,99,'amber',2,true),
    txt(65,111,a,'amber'),txt(201,111,b,'cyan'),txt(161,17,c));
  routes.batteries={
    name:'Energy packs',
    brief:'Your game rover spends energy tokens to collect postcards. Make sure it has enough tokens to get back to its dock.',
    goal:'Read the gauge and plan a route with reserves, refills and capacity limits.',
    lessons:[
      lesson('Read the rover gauge',
        'A gauge shows what fraction of the energy pack is filled. Divide the stored units by the full capacity and multiply by a hundred. To recover units, apply the percentage to capacity.',
        'A pack with 18 of its 30 units is 60% full. When full it could hold 12 more units.',
        (int,j)=>{
          const n=int(3,19),p=int(2,9)*10,v=n*p/10,m=n*10;
          return question(j,pack(blank(j,1,v)+' stored',blank(j,2,m)+' max',blank(j,0,p)+'%',[p/100]),
            [`A game pack contains ${v} units out of ${m}. What percentage is full?`,'Full (%)',p,`Compare stored to full. ${v} ÷ ${m} × 100`],
            [`A pack holds ${m} units when full. The gauge says ${p}% full. How many units are stored?`,'Units',v,`Apply the fraction of capacity. ${m} × ${p} ÷ 100`],
            [`A gauge reads ${p}% with ${v} units inside. Find the full capacity.`,'Capacity',m,`Divide the part by its fraction. ${v} × 100 ÷ ${p}`]);
        },'A game pack stores abstract energy units.'),
      lesson('Keep a return reserve',
        'Reserve enough energy to get back to the dock. Divide only the remainder by the cost of an exploration move. Round down to count complete moves.',
        'With 42 units and a 10 unit return cost, 32 units are free. At 5 units per move the rover can explore for 6 moves.',
        (int,j)=>{
          const r=int(8,24),k=int(6,18),n=int(4,19),e=int(1,k-1),v=r+k*n+e;
          return question(j,gauge(r+' home',j===0?'? available':k+' per move',v+' units at start'),
            [`A rover holds ${v} units. Set aside ${r} to reach the dock. How many are available to explore?`,'Available',v-r,`Protect the reserve. ${v} − ${r}`],
            [`A rover has ${v} units and needs ${r} for home. Each new move costs ${k}. How many moves can it make before heading home?`,'Moves',n,`Only complete moves fit. Round down ((${v} − ${r}) ÷ ${k})`],
            [`A rover starts with ${v} units, needs ${r} to return and spends ${k} per exploration move. After as many moves as possible and returning, how many units remain?`,'Left',e,`It can make ${n} moves. ${v} − ${n} × ${k} − ${r}`]);
        }),
      lesson('Stop at full',
        'The dock offers a fixed refill each turn. The pack accepts only as much as its remaining space allows. Find the missing units before deciding how many turns it needs or how much spills over.',
        'From 13 units toward a maximum of 30, the rover needs 17. Three offers of 7 fill it with 4 units unused.',
        (int,j)=>{
          const a=int(6,23),n=int(3,13),k=int(5,19),loss=int(1,k-1),cap=a+n*k-loss,t=n+int(-2,2);
          return question(j,pack(a+' now',cap+' max',k+' per turn',[a/cap]),
            [`The pack holds ${a} units out of ${cap}. After ${t} turns gaining up to ${k} per turn, how many units are stored?`,'Stored',min(cap,a+t*k),`Without a cap the gauge reaches ${a+t*k}. Keep the smaller value. min(${cap}, ${a+t*k})`],
            [`A ${cap} unit pack starts at ${a}. A dock offers ${k} units per turn. How many turns until full?`,'Turns',n,`Round up the turns needed. Round up ((${cap} − ${a}) ÷ ${k})`],
            [`The rover starts at ${a} of ${cap} units. Every turn the dock offers ${k}. How much of its final offer goes unused on first reaching full?`,'Unused',loss,`It fills on turn ${n}. ${a} + ${n} × ${k} − ${cap}`]);
        }),
      lesson('Balance gain and drain',
        'When a rover collects and spends tokens on the same turn, subtract the cost from the gain. This signed change applies every turn. A negative change drains the pack.',
        'A collector gains 5 and spends 8 each turn. Its net change is −3. After 4 turns the gauge falls by 12.',
        (int,j)=>{
          const x=int(3,16),d=int(2,12),n=int(3,14),a=int(9,35),y=x+d;
          return question(j,flow('One turn adds a gain and subtracts a cost.',
            ['Gain',j===1?y:x],['Spend',j===1?x:y],['Change','?']),
            [`Each turn earns ${x} units and spends ${y}. Find the signed change per turn.`,'Change',-d,`Gain minus cost. ${x} − ${y}`],
            [`Start with ${a} units. Every turn gains ${y} and spends ${x}. How many units after ${n} turns?`,'Units',a+n*d,`Each turn adds ${d}. ${a} + ${n} × (${y} − ${x})`],
            [`The rover drops from ${a+n*d} to ${a} units. Every turn it gains ${x} and spends ${y}. How many turns elapsed?`,'Turns',n,`Divide the drop by net cost. (${a+n*d} − ${a}) ÷ (${y} − ${x})`]);
        },'Both changes apply at once. There is enough space for all gains.'),
      lesson('Equalize two packs',
        'The game moves tokens from a fuller pack to a smaller one without losing any. With equal targets, each ends at the average. Every token transferred shrinks the gap by two.',
        'Packs start at 32 and 12. Their total is 44. Each needs 22, so transfer 10 from the fuller one.',
        (int,j)=>{
          const a=int(6,25),d=int(4,16),b=a+2*d,r=int(1,d-1);
          return question(j,pack(b+' units',a+' units',j===2?2*r+' gap':'equalize',[b/(a+b),a/(a+b)]),
            [`Packs hold ${b} and ${a} tokens. Redistribute them equally. How many tokens will each have?`,'Each',a+d,`Share the unchanged total. (${b} + ${a}) ÷ 2`],
            [`Two packs start at ${b} and ${a} units. How many units must move from the fuller pack for equal levels?`,'Transfer',d,`Each transfer closes two units of gap. (${b} − ${a}) ÷ 2`],
            [`The left pack has ${b} and the right has ${a} units. How many should move to the right so the left still has ${2*r} more?`,'Transfer',d-r,`Close only the unwanted gap. (${b} − ${a} − ${2*r}) ÷ 2`]);
        },'The game allows any whole token transfer and has no capacity limit for this task.'),
      lesson('Track a changing ceiling',
        'In this game the maximum capacity falls by a fixed amount after each expedition. The remaining capacity is the starting ceiling minus all losses. Compare it with the next expedition’s requirement.',
        'A ceiling of 75 falls by 4 per trip. After 6 trips the rover can store at most 75 − 24 = 51 units.',
        (int,j)=>{
          const k=int(2,12),n=int(4,22),v=int(10,33),r=int(1,k-1),a=n*k+v;
          return question(j,table('Capacity is the most the gauge can hold after a trip.',['Start','Loss each','Trips'],[a,k,j===0?n:'?']),
            [`A pack starts with maximum capacity ${a} and loses ${k} capacity units per trip. Find its ceiling after ${n} trips.`,'Ceiling',v,`Subtract all losses. ${a} − ${k} × ${n}`],
            [`Maximum capacity falls from ${a} to ${v} as the pack loses ${k} per expedition. How many expeditions happened?`,'Trips',n,`Divide the lost capacity by one loss. (${a} − ${v}) ÷ ${k}`],
            [`A game pack starts at capacity ${a} and loses ${k} per trip. How many trips can finish while leaving capacity at least ${v-r}?`,'Trips',n,`The allowed drop is ${a-v+r}. Round down (${a-v+r} ÷ ${k})`]);
        })
    ]
  };


  // Transport · bicycles and moving maps
  parts.bike=(s,a,b,c)=>{
    wheel(s,-1.8,0,1.08,'cyan',12);wheel(s,1.8,0,1.08,'cyan',12);
    const hub=[-.18,0,-.33],rear=[-1.8,0,0],fork=[1.29,0,1.03],seat=[-.68,0,1.02];
    for(const [u,v] of [[hub,rear],[hub,seat],[seat,rear],[seat,fork],[fork,hub],[fork,[1.8,0,0]]])edge(s,u,v,'amber',3);
    edge(s,[-1.04,0,1.08],[-.28,0,1.08],'slate',6);
    edge(s,[1.29,-.54,1.07],[1.29,.54,1.07],'ivory',3);
    edge(s,[-.18,0,-.33],[-.51,-.22,-.63],'ivory',3);
    edge(s,[-.51,-.22,-.63],[-.51,-.48,-.63],'amber',4);
    note(s,[-1.95,0,1.55],a);note(s,[1.88,0,1.55],b);note(s,[0,0,-1.46],c);
  };
  const bike=(a,b,c)=>model('bike','Pedals and wheels','A turn of the pedals sets the rear wheel in motion.',[a,b,c],.32,-1.32,4.38);
  parts.chain=(s,a,b,c)=>{
    wheel(s,-1.57,0,1.27,'amber');wheel(s,1.61,0,.72,'cyan');
    edge(s,[-1.36,0,1.26],[1.73,0,.72],'ivory',2.8);
    edge(s,[-1.36,0,-1.26],[1.73,0,-.72],'ivory',2.8);
    note(s,[-1.79,0,1.73],a,'amber');note(s,[1.9,0,1.22],b,'cyan');note(s,[1.22,0,-1.29],c);
  };
  const climb=(rise,run,grade)=>sheet('Measure the horizontal distance beneath the climb.',
    poly([[22,36],[241,36],[241,106]],'cyan',.13),line(22,36,241,106,'amber',4),
    line(226,36,226,51),line(226,51,241,51),txt(135,15,run+' m'),txt(282,68,rise+' m'),txt(110,95,grade+'%'));
  routes.cycling={
    name:'Cycling',
    brief:'Explore a model cycle course. Compare pedal strokes, changing gears, hill profiles and checkpoint times.',
    goal:'Connect pedal cadence to wheel travel, then compare whole trips and individual splits.',
    lessons:[
      lesson('Count pedal turns',
        'Cadence is the number of full pedal revolutions per minute. Change seconds to minutes by dividing by sixty. Exclude any time spent rolling without pedaling.',
        'A rider pedals at 88 turns per minute for 45 seconds, or three quarters of a minute. The cranks make 88 × 0.75 = 66 turns.',
        (int,j)=>{
          const r=int(9,21)*5,t=int(2,12)*12,rest=int(4,23),v=r*t/60;
          return question(j,bike(j===1?'? rpm':r+' rpm',j===2?t+rest+' s':t+' s',j===1?v+' turns':'? turns'),
            [`A rider pedals at ${r} rpm for ${t} seconds. Count the crank revolutions.`,'Turns',v,`Convert seconds to minutes. ${r} × ${t} ÷ 60`],
            [`The pedals turn ${v} times in ${t} seconds. Find the rider’s cadence in rpm.`,'Cadence (rpm)',r,`Scale the turn count to one minute. ${v} × 60 ÷ ${t}`],
            [`A stretch lasts ${t+rest} seconds including ${rest} seconds without pedaling. The rider pedals at ${r} rpm otherwise. Count the turns.`,'Turns',v,`Only ${t} seconds count. ${r} × ${t} ÷ 60`]);
        },'rpm means revolutions per minute.'),
      lesson('Follow the chain',
        'The front ring turns with the pedals. Every tooth moves one link past the rear sprocket. Divide links moved by the teeth on the rear sprocket to get rear wheel turns while pedaling.',
        'A front ring with 36 teeth moves 36 links per turn. With 12 rear teeth, the wheel turns 36 ÷ 12 = 3 times.',
        (int,j)=>{
          const a=int(13,24),b=int(6,12),n=int(2,12)*b,d=2*a*n/(2*b);
          return question(j,model('chain','Chain drive','A loop passes over the two toothed wheels.',
            [2*a+' front',blank(j,2,2*b)+' rear',j===0?'? links':n+' pedals']),
            [`The front ring has ${2*a} teeth and the rear has ${2*b}. How many links pass the rear during ${n} pedal turns?`,'Links',2*a*n,`The front ring pulls the chain. ${2*a} × ${n}`],
            [`A ${2*a} tooth front ring drives a ${2*b} tooth rear sprocket. How many wheel turns occur in ${n} pedal turns?`,'Wheel turns',d,`Divide the link count by the rear tooth count. ${2*a} × ${n} ÷ ${2*b}`],
            [`A front ring with ${2*a} teeth turns ${n} times. The rear wheel turns ${d} times. Find the rear tooth count.`,'Rear teeth',2*b,`Links per rear turn give the tooth count. ${2*a} × ${n} ÷ ${d}`]);
        },'The rear sprocket and wheel turn together with no slipping.'),
      lesson('Measure rollout distance',
        'Rollout is distance traveled for one pedal turn. Multiply wheel circumference by the number of wheel turns per pedal turn. For several pedal turns, multiply by the turn count again.',
        'A 210 cm wheel circumference and 3 wheel turns per crank turn give 630 cm per crank turn. Ten crank turns cover 63 m.',
        (int,j)=>{
          const c=5*int(31,46),r=int(2,5),n=int(4,19),total=c*r*n;
          return question(j,bike(c+' cm rim',r+' rolls',j===2?'? pedals':j===0?'one pedal':n+' pedals'),
            [`Wheel circumference is ${c} cm. The wheel rolls ${r} times per pedal turn. Find the rollout in centimeters.`,'Rollout (cm)',c*r,`Count full circumferences. ${c} × ${r}`],
            [`A wheel of circumference ${c} cm makes ${r} rolls per pedal turn. How many meters do ${n} pedal turns cover?`,'Travel (m)',total/100,`Convert ${total} cm to meters. ${c} × ${r} × ${n} ÷ 100`],
            [`Each wheel turn covers ${c} cm. There are ${r} wheel turns per pedal turn. How many pedal turns cover ${total/100} m?`,'Pedal turns',n,`Match the distance units. ${total/100} × 100 ÷ (${c} × ${r})`]);
        },'Ride straight without slipping.'),
      lesson('Include a rest in the average',
        'Whole trip speed equals total distance divided by total time. Convert every minute, including rest stops, into hours. Moving speed alone leaves out the pauses.',
        'Travel 12 km in 40 minutes, then rest for 20 minutes. The whole hour averages 12 km/h though the moving speed was 18 km/h.',
        (int,j)=>{
          const k=int(2,8),rate=int(2,8)*4,d=rate*k/4,x=int(2,d-2),y=d-x,pause=int(6,23),t=15*k-pause;
          const view=table('Keep the clock running at rest.',['Leg','Motion'],['First',x+' km'],['Pause','stationary'],['Last',y+' km']);
          return question(j,view,
            [`A rider covers ${x} km then ${y} km. Riding time is ${t} minutes plus a ${pause} minute pause. How many minutes count for whole trip speed?`,'Elapsed (min)',15*k,`Include the pause on the clock. ${t} + ${pause}`],
            [`Ride ${x} km, pause ${pause} minutes and ride ${y} km. Riding time totals ${t} minutes. Find average speed for the whole trip in km/h.`,'Speed (km/h)',rate,`Use all ${t+pause} minutes. (${x} + ${y}) × 60 ÷ (${t} + ${pause})`],
            [`Two legs of ${x} and ${y} km take ${t} minutes of riding. Whole trip speed including a rest is ${rate} km/h. Find minutes spent resting.`,'Rest (min)',pause,`The trip took ${d} ÷ ${rate} hours. ${d} × 60 ÷ ${rate} − ${t}`]);
        }),
      lesson('Measure trail grade',
        'Grade is rise divided by horizontal run, expressed as a percentage. Use the same distance units. For a combined climb add the rises and the runs separately before dividing.',
        'A trail rises 8 m over a 200 m horizontal run. Its grade is 8 ÷ 200 × 100 = 4%.',
        (int,j)=>{
          const a=int(2,12)*100,p=int(3,12),h=p*a/100,d=int(1,p-1);
          return question(j,climb(blank(j,1,h),a,blank(j,0,p)),
            [`A model path climbs ${h} m over a horizontal run of ${a} m. Find its grade as a percentage.`,'Grade (%)',p,`Compare the rise with the horizontal run. ${h} ÷ ${a} × 100`],
            [`A model trail has a ${p}% grade for a horizontal run of ${a} m. How high does it climb?`,'Rise (m)',h,`Apply the percentage to the run. ${p} × ${a} ÷ 100`],
            [`Two model slopes have equal horizontal runs of ${a} m. The first rises ${h} m at ${p}%. The second rises at ${d}%. Find the overall grade.`,'Grade (%)',(p+d)/2,`Equal runs give the mean of the grades. (${p} + ${d}) ÷ 2`]);
        }),
      lesson('Read checkpoint splits',
        'A checkpoint reading includes the entire ride up to that point. Subtract consecutive readings to isolate the time on one section. Compare section times to find a gain or loss.',
        'Mira reaches two posts at 115 and 156 seconds. Her section takes 41 seconds. A rider who takes 47 loses 6 seconds there.',
        (int,j)=>{
          const a=int(90,210),b=int(34,82),c=int(24,49),d=int(3,24);
          return question(j,table('Subtract the two readings in a single row.',['Rider','Into zone','Out of zone'],['A',a,j===1?'?':a+b],...(j===2?[['B',a+c,a+c+b+d]]:[])),
            [`Checkpoint clocks read ${a} then ${a+b} seconds. How long did the rider spend between checkpoints?`,'Split (s)',b,`Remove all earlier time. ${a+b} − ${a}`],
            [`A rider reaches the first checkpoint after ${a} seconds. The next section takes ${b} seconds. What will the second checkpoint read?`,'Clock (s)',a+b,`Add the new section to the running clock. ${a} + ${b}`],
            [`A enters and leaves a section at ${a} and ${a+b} seconds. B does so at ${a+c} and ${a+c+b+d} seconds. How many seconds faster was A on this section?`,'Gain (s)',d,`A took ${b} seconds and B took ${b+d}. ${b+d} − ${b}`]);
        },'The table gives cumulative times in seconds from each rider’s own start.')
    ]
  };


  parts.platform=(s,on,off,out)=>{
    slab(s,[-3,-1.82,-.82],[3,-.59,-.61],'slate');
    for(let i=0;i<6;i++){
      const x=i-2.9;
      slab(s,[x-.09,-.35,-.58],[x+.89,.98,.65],'teal');
      slab(s,[x,-.56,i===2?-.57:-.09],[x+.79,-.37,.5],i===2?'amber':'blue');
    }
    push(s,[-.52,-.44,-.3],[-1.35,-1.55,-.3],'amber');
    push(s,[1.11,-1.48,-.3],[.08,-.44,-.3],'cyan');
    note(s,[-1.91,-1.42,-1.14],off,'amber');note(s,[1.73,-1.42,-1.14],on,'cyan');
    note(s,[0,.16,1.5],out);
  };
  const train=(a,b,c,capacity=false)=>model('platform','Platform exchange',capacity?'Only empty places can take new riders.':'Gold points out. Cyan points in.',[a,b,c],.6,-1.25);
  const stationMap=(n,k,label)=>{
    const pos=i=>[105+52*cos(i*TAU/n),65+52*sin(i*TAU/n)];
    return sheet('Follow the colored links forward or the remaining links backward.',
      seq(n,i=>line(...pos(i),...pos(i+1),i<k?'amber':'cyan',3.3)),
      seq(n,i=>disc(...pos(i),i===0||i===k?5:2.4,i===0||i===k?'lime':'ink',.9)),txt(238,78,n+' links'),txt(237,51,label));
  };
  routes.metro={
    name:'Metro',
    brief:'Take the city loop to the fair. Follow station crowds, compare a limited stop train and catch a transfer.',
    goal:'Use schedules, capacity and fares to choose between rail journeys.',
    lessons:[
      lesson('Update the passenger count',
        'Start with the riders on board. Subtract the people leaving, then add the people entering. If the final count is known, undo the steps in reverse order.',
        'With 52 on board, 13 leaving and 18 entering, the train leaves with 52 − 13 + 18 = 57 people.',
        (int,j)=>{
          const a=int(49,146),x=int(6,35),y=int(11,48),n=a-x+y;
          return question(j,train(blank(j,1,y)+' on',x+' off',j===2?'? initially':a+' aboard'),
            [`There are ${a} passengers. At the next stop ${x} leave and ${y} board. How many depart on the train?`,'Riders',n,`Remove exits before adding entrants. ${a} − ${x} + ${y}`],
            [`A train arrives with ${a} passengers. Then ${x} leave. It departs with ${n}. How many boarded?`,'Boarded',y,`Remove the riders who stayed. ${n} − (${a} − ${x})`],
            [`At a stop ${x} passengers leave and ${y} board. The train departs with ${n}. How many arrived on it?`,'Arrivals',a,`Undo boarding and then restore exits. ${n} − ${y} + ${x}`]);
        }),
      lesson('Skip a station',
        'In the timetable model each stop adds a pause plus extra time to slow down and speed up. An express saves both parts at every skipped stop. The running time elsewhere stays the same.',
        'A 25 second pause and 15 seconds of slowing and starting cost 40 seconds. Skipping 3 stops saves 120 seconds.',
        (int,j)=>{
          const p=int(13,43),x=int(6,22),n=int(2,12),v=(p+x)*n,r=int(6,22)*60;
          return question(j,flow('Skipping a stop removes both extra times.',['Pause',p+' s'],['Speed change',x+' s'],['Skip',j===2?'?':n]),
            [`Each stop adds ${p} seconds waiting and ${x} seconds for speed changes. How many seconds does skipping ${n} stops save?`,'Saved (s)',v,`Combine both savings. (${p} + ${x}) × ${n}`],
            [`A local takes ${r+v} seconds. The express skips ${n} stops, each costing ${p} seconds of waiting and ${x} seconds for speed changes. Find the express time.`,'Express (s)',r,`Remove ${n} delays. ${r+v} − ${v}`],
            [`The express saves ${v} seconds. Each skipped station avoids ${p} seconds waiting and ${x} seconds for speed changes. How many does it skip?`,'Skipped',n,`Divide the saving by one stop. ${v} ÷ (${p} + ${x})`]);
        }),
      lesson('Catch a connection',
        'Add the station walk to the arrival time. A departure at that exact minute is reachable on our game map. Waiting time starts when the walk ends.',
        'The first train arrives at minute 12. Walking takes 4 minutes. A departure at minute 15 has gone. One at minute 22 leaves a 6 minute wait.',
        (int,j)=>{
          const a=int(9,23),k=int(4,11),r=a+k,b=r+int(1-k,4),c=max(r,b)+int(1,12),t=int(8,24),dep=b>=r?b:c;
          const view=table('Start with arrival and include the walk to the next line.',['Arrival','Walk','Departures'],[a,k,b+' or '+c]);
          return question(j,view,
            [`Arrive at minute ${a} and walk ${k} minutes. Trains leave at minutes ${b} and ${c}. Which departure minute is reachable first?`,'Minute',dep,`You reach the platform at minute ${r}. The first departure at or after that time`],
            [`You arrive at minute ${a} and walk ${k} minutes. Trains leave at minutes ${b} and ${c}. How long do you wait on the new platform?`,'Wait (min)',dep-r,`The first reachable train leaves at minute ${dep}. ${dep} − (${a} + ${k})`],
            [`Reach a station at minute ${a}. Walk ${k} minutes. Departures are at minutes ${b} and ${c}. The next ride lasts ${t} minutes. Find elapsed time from first arrival to trip end.`,'Elapsed (min)',dep+t-a,`Depart at minute ${dep} and subtract the original arrival. ${dep} + ${t} − ${a}`]);
        },'Time is in minutes from the start of the game clock.'),
      lesson('Clear the platform',
        'Subtract the passengers staying on a train from its capacity. Divide the queue by those empty places and round up. A partly loaded final train can still clear the queue.',
        'A train has 140 places and 90 riders staying. It takes 50 from the queue. A group of 120 needs three trains.',
        (int,j)=>{
          const a=int(44,87),v=int(15,48),n=int(3,14),b=int(1,v-1),p=(n-1)*v+b;
          return question(j,train('? board','staying '+a,(a+v)+' capacity',true),
            [`A train has ${a+v} places. There are ${a} riders staying on board. How many more passengers can board?`,'Places',v,`Remove occupied places. ${a+v} − ${a}`],
            [`A queue of ${p} waits. Each train holds ${a+v} people, with ${a} already staying aboard. How many trains are needed?`,'Trains',n,`Each takes ${v}. Round up (${p} ÷ ${v})`],
            [`There are ${p} people waiting. Each train holds ${a+v} people and already has ${a} staying aboard. How many from the queue get onto the last train needed?`,'Last group',b,`The first ${n-1} trains take ${v} each. ${p} − ${n-1} × ${v}`]);
        },'Everyone boards as soon as there is room. No one else joins the queue.'),
      lesson('Compare a pass with fares',
        'Paying each time multiplies the ride count by the fare. The pass price is fixed. If the two costs tie, it takes one more trip for the pass to be strictly cheaper.',
        'At 3 tokens per ride, a 15 token pass ties at 5 rides. The first saving comes on ride 6.',
        (int,j)=>{
          const a=int(2,12),n=int(4,23),p=a*n,r=n+int(2,12);
          return question(j,table('A pass stays the same price when the ride count changes.',['Choice','Tokens'],['Single',a+' each'],['Pass',p+' total']),
            [`Single fares cost ${a} tokens. A pass costs ${p}. At how many rides do the totals match?`,'Rides',n,`Divide pass cost by fare. ${p} ÷ ${a}`],
            [`Each ride costs ${a} tokens and an unlimited pass costs ${p}. What is the smallest number of rides for which the pass costs less?`,'Rides',n+1,`Go one ride past the tie. ${p} ÷ ${a} + 1`],
            [`Mira takes ${r} rides at ${a} tokens each or uses a pass costing ${p} tokens. How many tokens does the pass save?`,'Saved',r*a-p,`Remove the pass cost from single fares. ${r} × ${a} − ${p}`]);
        }),
      lesson('Choose a direction on the ring',
        'A ring has as many links as stations. The two paths between distinct stations together cover the whole ring. Subtract one path from the total, then compare the link counts.',
        'On a ring of 16 stations a clockwise ride of 11 links leaves 5 the other way. The shorter ride avoids 6 links.',
        (int,j)=>{
          const n=int(15,24),k=int(2,n-2),t=int(2,6),b=n-k;
          return question(j,stationMap(n,k,k+' gold'),
            [`A loop has ${n} links. The gold path uses ${k}. How many links are on the other path?`,'Other links',b,`Subtract from a full loop. ${n} − ${k}`],
            [`A loop has ${n} links. One path uses ${k}. Find the number of links on a shortest route between the stations.`,'Links',min(k,b),`Compare both counts. min(${k}, ${b})`],
            [`The ring has ${n} links, with ${k} in the gold path. Each link takes ${t} minutes. How many minutes separate the two travel times?`,'Difference (min)',abs(k-b)*t,`Find the gap of ${abs(k-b)} link${abs(k-b)===1?'':'s'}. ${abs(k-b)} × ${t}`]);
        },'All links take equal time in both directions.')
    ]
  };


  // Tabletop waterways
  parts.lock=(s,x,y,z)=>{
    slab(s,[-2.64,-1.22,-1.13],[2.64,1.22,-.97],'slate');
    for(const side of [-1,1]){
      const v=1.17*side;
      slab(s,[-2.69,v-.07,-1],[2.69,v+.07,.87],'teal',side<0?.28:.9);
      slab(s,[side*2.49-.12,-1.14,-1],[side*2.49+.12,1.14,.88],'amber',.71);
    }
    slab(s,[-2.37,-1.09,-.96],[2.37,1.09,.09],'blue',.6);
    push(s,[.18,0,.1],[.18,0,1.27],'cyan');
    note(s,[-1.4,-1.08,-1.42],x);note(s,[1.73,1,1.22],y);note(s,[-1.64,0,1.25],z);
  };
  const lock=(x,y,z)=>model('lock','Clear sided model lock','The blue layer rises between the end gates.',[x,y,z],.6,-1.1);
  parts.stairs=(s,n,a,b)=>{
    for(let i=0;i<3;i++){
      const x=1.83*i-2.75,z=i*.53-.52;
      slab(s,[x,-.94,-1.13],[x+1.8,.94,z],'blue',.75);
      for(const y of [-1,1])slab(s,[x,y-.08,-1.15],[x+1.8,y+.08,z+.26],'teal');
    }
    for(let i=0;i<4;i++){
      const x=1.83*i-2.75;
      slab(s,[x-.07,-1,-1.18],[x+.07,1,.35+i*.39],'amber',.84);
    }
    note(s,[-1.97,0,1.29],n);note(s,[.44,0,-1.64],a);note(s,[2.08,0,1.79],b);
  };
  const pond=(v,p,n)=>sheet('One share returns from the pond each cycle.',
    rect(16,47,117,58,'cyan'),rect(201,47,107,58,'violet'),arrow(133,66,201,66),arrow(201,88,133,88,'violet'),
    txt(74,83,'Lock'),txt(74,61,v+' L'),txt(254,83,'Pond'),txt(254,61,p+'%'),txt(162,18,n));
  const bend=(a,c,n)=>sheet('Each turn around a basin uses a semicircle.',
    line(27,97,163,97,'cyan',4),line(27,35,163,35,'cyan',4),
    seq(20,i=>line(163+31*sin(i*TAU/40),66+31*cos(i*TAU/40),163+31*sin((i+1)*TAU/40),66+31*cos((i+1)*TAU/40),'amber',4)),
    txt(84,118,a+' m'),txt(241,78,c+' m circle'),txt(236,52,n),txt(92,14,'straight run'));
  routes.canals={
    name:'Canals',
    brief:'Build a miniature canal through a hillside. Follow the water through a lock and trace a winding towpath.',
    goal:'Measure height, water volume, gate counts and a path around a semicircle.',
    lessons:[
      lesson('Follow the lock levels',
        'Use a single height reference for the whole route. Every upward lock adds height and every downward lock removes height. Net change compares the final level with the initial level.',
        'A boat starts at 14 m, climbs 9 m and drops 4 m. Its level is 19 m and its net climb is 5 m.',
        (int,j)=>{
          const a=int(8,24),k=int(2,11),v=int(2,16),s=int(7,35),b=k*a-v;
          return question(j,flow('Trace the model from the start through its changes of level.',
            ['Start',s+' m'],['Lift',j===0?a+' m':k+' lifts'],['Drop',v+' m']),
            [`Start at a level of ${s} m. One lock lifts ${a} m. Another drops ${v} m. Find the final level.`,'Level (m)',s+a-v,`Add the lift and subtract the drop. ${s} + ${a} − ${v}`],
            [`A boat starts at ${s} m, climbs ${k} locks of ${a} m each and drops ${v} m at one lock. What is its net change?`,'Net climb (m)',b,`Compare changes only. ${k} × ${a} − ${v}`],
            [`Starting at ${s} m, a boat climbs ${k} equal locks then drops ${v} m. It finishes at ${s+b} m. How high is each upward lift?`,'Each lift (m)',a,`Undo the descent first. (${s+b} + ${v} − ${s}) ÷ ${k}`]);
        }),
      lesson('Fill a rectangular chamber',
        'A level change adds a thin rectangular block of water. Its volume is the area of the horizontal base times the change in depth. Existing water does not count as new volume.',
        'A chamber measuring 12 m by 4 m gains 2 m of depth. The extra volume is 12 × 4 × 2 = 96 m³.',
        (int,j)=>{
          const a=int(12,36),b=int(3,10),h=int(2,11),v=a*b*h,d=int(2,13);
          return question(j,lock(a+' m long',b+' m wide',j===1?'? rise':j===2?'level change':h+' m rise'),
            [`A model chamber is ${a} m long and ${b} m wide. Water rises ${h} m. Find added volume.`,'Volume (m³)',v,`Base area is ${a*b} m². ${a} × ${b} × ${h}`],
            [`A chamber is ${a} m by ${b} m. An added ${v} m³ spreads evenly. How far does the surface rise?`,'Rise (m)',h,`Divide by base area. ${v} ÷ (${a} × ${b})`],
            [`Water depth changes from ${d} to ${d+h} m in a rectangular chamber ${a} m by ${b} m. Find the added volume.`,'Volume (m³)',v,`Use only the rise. (${d+h} − ${d}) × ${a} × ${b}`]);
        },'Use the scaled model dimensions. Vertical sides and no boat in the chamber.'),
      lesson('Time the filling stream',
        'Water enters and leaves simultaneously. The fill rate is input minus output. Multiply the net rate by time for added volume or divide required volume by that rate for time.',
        'A stream brings 25 liters per minute and a drain removes 7. The net rate is 18 liters per minute, so 72 liters takes 4 minutes.',
        (int,j)=>{
          const a=int(18,43),b=int(3,15),n=int(5,23),v=(a-b)*n;
          return question(j,lock(a+' L/min in',blank(j,2,b)+' L/min out',j===0?'? rate':v+' L'),
            [`A model lock gains ${a} L/min and drains ${b} L/min. Find the net fill rate.`,'Rate (L/min)',a-b,`Subtract the simultaneous drain. ${a} − ${b}`],
            [`A lock needs ${v} L more. Inflow is ${a} L/min and outflow ${b} L/min. Find the fill time.`,'Time (min)',n,`Net rate is ${a-b} L/min. ${v} ÷ (${a} − ${b})`],
            [`An inlet delivers ${a} L/min for ${n} minutes. The lock gains ${v} L. Find the steady drain rate.`,'Drain (L/min)',b,`Subtract the measured gain rate. ${a} − ${v} ÷ ${n}`]);
        }),
      lesson('Share the lock gates',
        'Each lock needs an entrance and an exit. In a connected staircase the exit of one is the entrance of the next. Count one entrance plus one exit for every chamber.',
        'A run of 6 chambers has 7 gate positions. Two separate runs of 3 chambers need 4 + 4 = 8 gate positions.',
        (int,j)=>{
          const n=int(4,19),d=int(3,15),p=int(2,9);
          return question(j,model('stairs','Lock staircase detail','The middle gates serve neighboring chambers.',
            [j===1?'? locks':n+' locks',j===1?n+1+' gates':'? gates',j===2?d+' more':'']),
            [`A connected staircase has ${n} locks sharing all internal gate positions. How many gate positions in total?`,'Gates',n+1,`One entrance plus one exit per lock. 1 + ${n}`],
            [`A single staircase has ${n+1} shared and outer gate positions altogether. How many locks does it contain?`,'Locks',n,`Each lock is the space between neighbors. ${n+1} − 1`],
            [`Two separate staircases have ${n} and ${d} chambers. Each gate position needs ${p} model pieces. Count all gate pieces.`,'Pieces',(n+d+2)*p,`Allow both entrances. (${n} + 1 + ${d} + 1) × ${p}`]);
        }),
      lesson('Reuse water from a side pond',
        'A side pond returns a fraction of the volume required for each filling. Fresh water makes up the rest. Count the returned share separately so it is used only once per cycle.',
        'A 120 liter cycle gets 25% back from the pond. That leaves 90 fresh liters per cycle and 270 for three cycles.',
        (int,j)=>{
          const n=int(3,18),p=10*int(1,9),v=int(8,29)*10,r=v*p/100;
          return question(j,pond(v,blank(j,2,p),j===0?'one cycle':n+' cycles'),
            [`A lock needs ${v} L each cycle. A pond supplies ${p}%. How many fresh liters are needed each time?`,'Fresh (L)',v-r,`Remove the recovered ${r} L. ${v} − ${r}`],
            [`A model fills ${n} times at ${v} L per cycle. It gets ${p}% back from a pond every time. How many liters of fresh water are saved in total?`,'Saved (L)',n*r,`Each return saves ${r} L. ${n} × ${r}`],
            [`There are ${n} cycles of ${v} L each. A pond returns a total of ${n*r} L. What percentage of each cycle comes from the pond?`,'Reuse (%)',p,`Compare reused water to total volume. ${n*r} × 100 ÷ (${n} × ${v})`]);
        },'The pond supplies the same share each time, including the first cycle.'),
      lesson('Trace a curved towpath',
        'A semicircle is half a complete circle. Take half the given circumference for each bend. Add the straight sections separately, using the same distance units.',
        'Two straight sections of 30 m each and a half circle of circumference 80 m make a path of 60 + 40 = 100 m.',
        (int,j)=>{
          const a=int(16,64),b=int(14,37),n=int(2,9),k=int(3,12);
          return question(j,bend(a,blank(j,2,2*b),j===1?n+' bends':'one bend'),
            [`A path has two straight runs of ${a} m each joined by a semicircle. The complete circle measures ${2*b} m around. Find path length.`,'Length (m)',2*a+b,`Add both straight runs and half the circumference. 2 × ${a} + ${2*b} ÷ 2`],
            [`A path has ${k} straight stretches of ${a} m each plus ${n} semicircular bends. Each complete circle would measure ${2*b} m. Find the full distance.`,'Distance (m)',k*a+n*b,`Each bend covers ${b} m. ${k} × ${a} + ${n} × ${b}`],
            [`A path of ${2*a+b} m has two ${a} m straight runs and one semicircular bend. Find the circumference of the matching full circle.`,'Around (m)',b*2,`Double the bend length. 2 × (${2*a+b} − 2 × ${a})`]);
        })
    ]
  };


  // The harbor is a tabletop exhibit, with an invented water-level chart.
  parts.pier=(s,a,b,c)=>{
    slab(s,[-3,-1.43,-.82],[3,1.45,-.67],'blue',.34);
    slab(s,[-3,.47,-.68],[3,1.42,.28],'slate');
    for(const x of [-1.49,1.49]){
      slab(s,[x-.99,-1.27,-.52],[x+.99,.23,.03],x<0?'teal':'blue');
      slab(s,[x-.58,-.96,.04],[x+.36,-.08,.52],'ivory');
      slab(s,[x-.64,-1,.53],[x+.42,-.03,.64],'amber');
      edge(s,[x+.6,-.36,.07],[x+.6,-.36,.95],'ivory',2.5);
    }
    edge(s,[-.47,-1.34,.06],[.47,-1.34,.06],'amber',3);
    note(s,[-1.7,0,1.35],a);note(s,[1.7,0,1.35],b);note(s,[0,0,-1.39],c);
  };
  parts.float=(s,mass,area,depth)=>{
    slab(s,[-2.8,-1.82,-1.5],[2.8,1.82,.03],'blue',.25);
    slab(s,[-1.69,-1.14,-.86],[1.69,1.14,.02],'teal',.95);
    slab(s,[-1.69,-1.14,.03],[1.69,1.14,.83],'amber');
    note(s,[-1.68,-.05,1.42],mass);note(s,[1.69,-.05,1.42],area);note(s,[.24,-.28,-1.52],depth);
  };
  parts.crane=(s,count,load,time)=>{
    slab(s,[-3,-1,-1.32],[3,1,-1.09],'slate');
    slab(s,[-2.47,-.24,-1.06],[-2.16,.24,1.39],'amber');
    slab(s,[-2.59,-.19,1.23],[2.22,.19,1.41],'amber');
    edge(s,[-2.32,0,.36],[-.9,0,1.29],'amber',4);
    edge(s,[.68,0,1.23],[.68,0,.19],'ivory',2);
    slab(s,[-.03,-.48,-.64],[1.41,.48,.19],'teal');
    for(let i=0;i<4;i++)edge(s,[.18+i*.32,-.5,-.56],[.18+i*.32,-.5,.1],'cyan',1.8);
    note(s,[-1.74,0,1.84],count);note(s,[1.62,0,.62],load);note(s,[0,0,-1.72],time);
  };
  const berth=(a,b,c,d)=>{
    const x=t=>31+263*(t-a)/(max(b,d)-a);
    return sheet('The shaded middle interval is common to both boats.',
      rect(x(c),33,x(min(b,d))-x(c),69,'violet',.18),
      line(31,86,x(b),86,'cyan',6),line(x(c),49,x(d),49,'amber',6),
      txt(31,111,a),txt(x(b),111,b),txt(x(c),23,c),txt(x(d),23,d));
  };
  const loops=(a,b)=>sheet('The first shared return takes a whole number of both laps.',
    disc(102,70,46,'cyan',.08),disc(200,70,52,'amber',.08),rect(140,63,16,14,'violet',.8),
    txt(97,70,a+' min'),txt(207,70,b+' min'),txt(150,12,'shared dock'));
  routes.harbor={
    name:'Harbor',
    brief:'Arrange a miniature boat exhibit. Match dock times, track an invented tide and move cargo with a model crane.',
    goal:'Measure shared intervals, floating depth and repeating voyages on the harbor model.',
    lessons:[
      lesson('Fit boats along the quay',
        'Place models end to end. Each neighboring pair needs one gap, so there is one fewer gap than boats. Add any extra space at the two outer ends separately.',
        'Four model boats of 12 cm with gaps of 2 cm use 4 × 12 + 3 × 2 = 54 cm before end margins.',
        (int,j)=>{
          const a=int(8,23),n=int(4,14),gap=int(2,10),m=int(2,8),v=n*a+(n-1)*gap;
          return question(j,model('pier','Dock detail','Leave one space between each neighboring pair.',
            [a+' cm boat',blank(j,2,gap)+' cm gap',n+' boats']),
            [`Line up ${n} boats, each ${a} cm long, with ${gap} cm between neighbors. How long is the row with no end margins?`,'Length (cm)',v,`There are ${n-1} gaps. ${n} × ${a} + ${n-1} × ${gap}`],
            [`A row of ${n} boats has ${a} cm per boat and ${gap} cm between neighbors. Add ${m} cm at each outer end. How long a quay is used?`,'Length (cm)',v+2*m,`The row takes ${v} cm. Add both margins. ${v} + 2 × ${m}`],
            [`A row of ${n} boats of length ${a} cm uses ${v} cm. There are equal gaps between boats and no outer margins. Find each gap.`,'Gap (cm)',gap,`Divide spare length among ${n-1} gaps. (${v} − ${n} × ${a}) ÷ ${n-1}`]);
        }),
      lesson('Match two dock visits',
        'A shared interval starts at the later arrival and ends at the earlier departure. Subtract those times to find its duration. For a work window, subtract time spent setting up.',
        'One boat is present from minute 3 to 19. Another stays from 12 to 24. Together they have 19 − 12 = 7 minutes.',
        (int,j)=>{
          const a=int(1,9),c=a+int(6,18),b=c+int(11,24),d=c+int(10,25),u=int(1,7),v=min(b,d)-c;
          return question(j,berth(a,b,c,d),
            [`A boat docks from minute ${a} to ${b}. Another stays from minute ${c} to ${d}. For how many minutes are both present?`,'Overlap (min)',v,`The shared visit ends at minute ${min(b,d)}. ${min(b,d)} − ${c}`],
            [`Boat A stays from minute ${a} to ${b} and B from ${c} to ${d}. Both must be there for ${u} minute${u===1?'':'s'} of setup. How much shared time is left after setup?`,'Work (min)',v-u,`Their overlap is ${v} minutes. ${v} − ${u}`],
            [`A model uses a dock from minute ${a} to ${b} and another from ${c} to ${d}. How long is at least one present?`,'Occupied (min)',max(b,d)-a,`There is no gap. Use first arrival to last departure. ${max(b,d)} − ${a}`]);
        },'The timetable uses minutes on a shared clock.'),
      lesson('Read a model tide',
        'The model connects two water level readings by a straight segment. Divide the level change by elapsed hours to find the hourly change. Multiply by elapsed time from the first reading.',
        'At hour 2 the model reads 10 cm. At hour 6 it reads 30 cm. Each hour adds 5 cm, so hour 5 reads 25 cm.',
        (int,j)=>{
          const a=int(6,24),t=int(5,13),h=int(1,t-1),k=int(2,14),b=a+t*k;
          return question(j,trace('The exhibit uses a straight segment between the two readings.',
            j===1?[b,a]:[a,b],j===1?[b+' cm',a+' cm']:[a+' cm',b+' cm'],t+' hours'),
            [`The model tide rises from ${a} to ${b} cm over ${t} hours. How many centimeters per hour does it rise?`,'Rise (cm/h)',k,`Spread the change evenly. (${b} − ${a}) ÷ ${t}`],
            [`The model falls from ${b} to ${a} cm in ${t} hours. What is the level after ${h} hour${h===1?'':'s'}?`,'Level (cm)',b-h*k,`Each hour loses ${k} cm. ${b} − ${h} × ${k}`],
            [`The model tide rises from ${a} to ${b} cm over ${t} hours. How many hours after the start is it at ${a+h*k} cm?`,'Hours',h,`Divide the required rise by ${k} cm per hour. (${a+h*k} − ${a}) ÷ ${k}`]);
        },'A toy chart with uniform change between readings.'),
      lesson('Float a block',
        'A floating block displaces its own mass of liquid. In this model each cubic centimeter of water has mass one gram. Divide the displaced volume by the block’s constant base area for the depth below water.',
        'A 150 g block displaces 150 cm³ of this water. A base of 50 cm² then sits 150 ÷ 50 = 3 cm below the surface.',
        (int,j)=>{
          const a=int(11,48),d=int(2,12),m=a*d,k=int(2,9);
          return question(j,model('float','Floating pontoon','The dark portion lies below the waterline.',[blank(j,1,m)+' g',a+' cm²',j===1?d+' cm':'? depth']),
            [`A floating block has mass ${m} g and base area ${a} cm². How deep below water is its bottom?`,'Depth (cm)',d,`The block displaces ${m} cm³. ${m} ÷ ${a}`],
            [`A floating upright block has a base of ${a} cm² and extends ${d} cm below water. Find its mass in grams.`,'Mass (g)',m,`Mass in grams matches displaced volume. ${a} × ${d}`],
            [`A floating block of mass ${m} g has base area ${a} cm². Add ${k*a} g of cargo. How deep is its bottom now?`,'Depth (cm)',d+k,`Use combined mass for displaced volume. (${m} + ${k*a}) ÷ ${a}`]);
        },'Straight sides. The block stays upright and floating. Each cm³ of model water has mass 1 g.'),
      lesson('Return the model crane',
        'Divide crates by the maximum per lift and round up. If the crane starts over the crates and stops after the final delivery, count one fewer return trip than loaded trips.',
        'With 17 crates and room for 4 at a time, make 5 loaded trips. Only 4 returns are needed.',
        (int,j)=>{
          const cap=int(3,12),n=int(4,18),p=cap*n-int(0,cap-1),a=int(6,17),b=int(3,11);
          return question(j,model('crane','A traveling crane','A loaded trip ends above the receiving dock.',
            [p+' crates',cap+' per trip',j===0?'? trips':a+' s loaded']),
            [`A model crane moves ${p} crates in loads of up to ${cap}. Find the fewest loaded trips.`,'Trips',n,`A partial load still needs a trip. Round up (${p} ÷ ${cap})`],
            [`Move ${p} crates, up to ${cap} per trip. Loaded trips take ${a} seconds, returns take ${b}. With the fewest trips and no final return, find total time.`,'Time (s)',n*a+(n-1)*b,`There are ${n} loaded trips and ${n-1} returns. ${n} × ${a} + ${n-1} × ${b}`],
            [`The crane moves ${p} crates, up to ${cap} per trip, in the fewest trips. Each loaded trip takes ${a} seconds. It finishes the final delivery at ${n*a+(n-1)*b} seconds. Find seconds per return.`,'Return (s)',b,`Remove the ${n} deliveries. Divide by ${n-1} returns. (${n*a+(n-1)*b} − ${n*a}) ÷ ${n-1}`]);
        },'Start over the crates. All trips of the same type take equal time.'),
      lesson('Meet at the same dock',
        'A boat returns at every multiple of its lap time. Find the smallest positive time appearing on both lists to predict a joint return. Divide a longer show by that interval to count meetings.',
        'Boats taking 6 and 8 minutes per lap return together after 24 minutes, then at 48. The start is not counted as a return.',
        (int,j)=>{
          const p=int(2,10),q=int(1,5),a=p*q,b=(p+1)*q,t=repeat(a,b),n=int(3,12);
          return question(j,loops(a,b),
            [`Two model boats leave together. One takes ${a} minutes per lap, the other ${b}. How long until their first joint return?`,'Time (min)',t,`The first shared multiple of ${a} and ${b} is ${a} × ${t/a}`],
            [`Boats take ${a} and ${b} minutes per lap. How many laps does the faster boat finish by the first joint return?`,'Laps',t/a,`Their first joint return is minute ${t}. ${t} ÷ ${a}`],
            [`Boats take ${a} and ${b} minutes per lap. How many joint returns occur in a ${n*t+a} minute show after they leave together?`,'Returns',n,`They meet every ${t} minutes. Round down (${n*t+a} ÷ ${t})`]);
        },'Depart together at the start. Ignore time alongside.')
    ]
  };


  const junction=(a,b,all)=>sheet('The two colored lines count their transfer hub in common.',
    line(23,65,157,65,'cyan',6),line(157,65,300,65,'amber',6),
    seq(7,i=>disc(25+45*i,65,i===3?9:4,i===3?'lime':'ink')),
    txt(79,99,a),txt(235,99,b),txt(160,25,all));
  const choices=(a,b,c,d)=>sheet('Trace the upper or lower path from one end to the other.',
    line(26,66,162,102,'cyan',3),line(162,102,298,66,'cyan',3),
    line(26,66,162,30,'amber',3),line(162,30,298,66,'amber',3),
    [[26,66],[162,102],[162,30],[298,66]].map(([x,y])=>disc(x,y,5,'ink',.86)),
    txt(81,112,a,'cyan'),txt(241,112,b,'cyan'),txt(81,17,c,'amber'),txt(241,17,d,'amber'));
  const hubLines=(a,b,caption)=>{
    const links=(n,side,c)=>seq(n,i=>{
      const x=side<0?22:302,y=32+72*i/(n-1);
      return [line(x,y,162,68,c,1.8),disc(x,y,2.6,c)];
    });
    return sheet('Pick one line in and one line out at the central hub.',
      links(a,-1,'cyan'),links(b,1,'amber'),disc(162,68,8,'violet',.84),txt(64,119,a+' in'),txt(261,119,b+' out'),txt(159,15,caption));
  };
  routes.routes={
    name:'Route maps',
    brief:'Connect two busy stations across a network. Count possible journeys and arrange a meeting that works for both friends.',
    goal:'Compare complete paths, include transfer penalties and minimize the later arrival.',
    lessons:[
      lesson('Count a transfer stop once',
        'A line with no repeated stops has one fewer link than stops. If two lines share just the transfer hub, subtract one duplicate hub from their combined stop count.',
        'One line has 7 stops and the next has 5. With only the hub in common the route visits 7 + 5 − 1 = 11 stops over 10 links.',
        (int,j)=>{
          const a=int(5,19),b=int(4,14),n=a+b-1;
          return question(j,junction(a+' stops',blank(j,2,b)+' stops',j===2?n+' total':j===1?'? links':'? stops'),
            [`Two lines with ${a} and ${b} stops share only their transfer hub. How many distinct stops are on the joined route?`,'Stops',n,`The hub was counted twice. ${a} + ${b} − 1`],
            [`A rider covers all of two lines with ${a} and ${b} stops. They share only one endpoint. Count the links traveled.`,'Links',n-1,`Count links on each. (${a} − 1) + (${b} − 1)`],
            [`A route with ${n} stops joins two lines sharing only an endpoint. The first has ${a} stops. How many are on the second, including the hub?`,'Stops',b,`Add back the duplicated endpoint. ${n} + 1 − ${a}`]);
        },'The sketch shows a transfer. No stop repeats on either line.'),
      lesson('Recover a missing leg',
        'The length of a route is the sum of its legs. Subtract every known leg to leave the missing distance. Two equal missing parts share that remainder equally.',
        'A 39 km trip starts with 7 km and ends with 12 km. The missing middle stretch is 39 − 7 − 12 = 20 km.',
        (int,j)=>{
          const a=int(4,23),b=int(6,19),c=int(3,20),t=a+b+c;
          return question(j,flow('Follow the legs in travel order.',['First',a+' km'],['Middle',j===2?'two equal':j===0?b+' km':'? km'],['Last',c+' km']),
            [`The three legs of a route measure ${a}, ${b} and ${c} km. Find the total length.`,'Total (km)',t,`Join the three distances. ${a} + ${b} + ${c}`],
            [`A route is ${t} km long. The first leg covers ${a} km and the last ${c} km. Find the missing middle length.`,'Middle (km)',b,`Remove both known legs. ${t} − ${a} − ${c}`],
            [`A ${t+b} km route starts with ${a} km and ends with ${c} km. Two equal middle legs join them. How long is each middle leg?`,'Each (km)',b,`Split the missing distance. (${t+b} − ${a} − ${c}) ÷ 2`]);
        }),
      lesson('Pair lines at a hub',
        'Each incoming line can connect to each outgoing line. Multiply the counts to get possible pairs. A canceled line removes all pairs using it. A banned connection removes just one pair.',
        'With 4 lines in and 5 out there are 20 pairs. Removing one incoming line leaves 15. Removing a single connection instead leaves 19.',
        (int,j)=>{
          const a=int(3,10),b=int(3,11),n=int(2,a+b-2),r=int(1,a-2);
          return question(j,hubLines(a,b,j===0?'? pairs':j===1?n+' pairs closed':r+' lines closed'),
            [`The hub has ${a} incoming lines and ${b} outgoing lines. Any pairing works. How many routes?`,'Pairs',a*b,`Each arrival has all departure choices. ${a} × ${b}`],
            [`With ${a} lines in and ${b} out, all pairs work except ${n} blocked connections. How many routes remain?`,'Pairs',a*b-n,`Remove only blocked pairs. ${a} × ${b} − ${n}`],
            [`A hub has ${a} lines in and ${b} out. It closes ${r} incoming lines. All remaining connections work. How many routes are possible?`,'Pairs',(a-r)*b,`Count the usable arrivals first. (${a} − ${r}) × ${b}`]);
        }),
      lesson('Compare whole paths',
        'Add the times along each complete path. Compare totals to find the shortest time. For a delay on just one path, update only that total and compare again.',
        'The upper route takes 5 + 12 = 17 minutes. The lower takes 8 + 6 = 14. Starting with the shorter leg would have cost 3 extra minutes.',
        (int,j)=>{
          const a=int(3,19),b=int(6,21),c=int(3,21),d=int(4,17),u=a+b,l=c+d,h=int(3,12);
          return question(j,choices(a+' min',b+' min',c+' min',d+' min'),
            [`Upper legs take ${a} and ${b} minutes. Lower legs take ${c} and ${d} minutes. Find the shortest time.`,'Time (min)',min(u,l),`Compare full paths. min(${u}, ${l})`],
            [`One path takes ${a} then ${b} minutes. The other takes ${c} then ${d} minutes. What is the absolute gap between travel times?`,'Gap (min)',abs(u-l),`Subtract the smaller total. ${max(u,l)} − ${min(u,l)}`],
            [`Upper legs take ${a} and ${b} minutes. Lower legs take ${c} and ${d} minutes. A delay adds ${h} minutes to the upper route. Find the new shortest time.`,'Best (min)',min(u+h,l),`Increase only the upper total. min(${u+h}, ${l})`]);
        },'Each colored path is a complete choice. No switching between them.'),
      lesson('Charge for changes',
        'The planner adds a fixed allowance for every change of vehicle. A sequence of rides has one fewer change than rides. Add the total allowance to riding time to get the route score.',
        'Three rides totaling 21 minutes mean two changes. A 4 minute allowance per change gives a score of 21 + 8 = 29 minutes.',
        (int,j)=>{
          const t=int(13,45),p=int(2,12),n=int(2,8),v=t+p*(n-1),b=t+int(3,24);
          const view=table('Score each transfer once in addition to time aboard.',
            ['Ride time','Rides','Each change'],[t+' min',n,j===1?'? min':p+' min'],...(j===2?[[b+' min','direct','none']]:[]));
          return question(j,view,
            [`A journey takes ${n} rides totaling ${t} minutes. Each change adds ${p} minutes to the score. Find its score.`,'Score (min)',v,`${n===2?'There is 1 change':'There are '+(n-1)+' changes'}. ${t} + (${n} − 1) × ${p}`],
            [`A route with ${n} rides and ${t} minutes aboard scores ${v} minutes. Find the allowance per change.`,'Each (min)',p,`Divide the extra score by transfers. (${v} − ${t}) ÷ ${n-1}`],
            [`A direct ride takes ${b} minutes. The other route has ${n} rides totaling ${t} minutes. Changes score ${p} minutes each. What is the lower score?`,'Best (min)',min(b,v),`The changing route scores ${v}. Compare min(${b}, ${v})`]);
        }),
      lesson('Meet as early as possible',
        'When two travelers leave together, a meeting starts when the later one arrives. For each place take the larger travel time. Among these times choose the smallest.',
        'At the pier the two trips take 8 and 19 minutes. At the park they take 12 and 15. Meeting at the park works after 15 minutes.',
        (int,j)=>{
          const a=int(5,25),b=int(8,30),c=int(8,27),d=int(5,26),r=int(3,13);
          const view=table('A meeting must wait for both travelers.',['Place','Mira','Sol'],['Pier',a,b],...(j?[['Park',c,d]]:[]));
          return question(j,view,
            [`Mira and Sol leave together. They need ${a} and ${b} minutes to reach the pier. How many minutes until they can meet there?`,'Minutes',max(a,b),`Wait for both arrivals. max(${a}, ${b})`],
            [`Travel times to the pier are ${a} and ${b} minutes. To the park they are ${c} and ${d}. With a common start, how soon can the friends meet at either place?`,'Minutes',min(max(a,b),max(c,d)),`Compare later arrivals. min(${max(a,b)}, ${max(c,d)})`],
            [`Mira needs ${a} minutes to the pier or ${c} to the park. Sol needs ${b} or ${d} minutes respectively but starts ${r} minutes later. How soon after Mira starts can they meet?`,'Minutes',min(max(a,b+r),max(c,d+r)),`Add the delay to Sol only. Compare the later arrivals. min(${max(a,b+r)}, ${max(c,d+r)})`]);
        },'Table entries are travel times in minutes.')
    ]
  };


})(window);
