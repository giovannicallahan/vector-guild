/* Everyday math, applied statistics and computational thinking.
   Each question gives all the information needed even if pictures are off.
   The examples use a different problem, and the Discovery Labs use separate data. */
(function(root){
  'use strict';

  const routes=root.MCVoyages ||= {};
  const {ceil,floor,min,max,abs,sin,cos,PI}=Math, tau=2*PI;
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const pick=(int,items)=>items[int(0,items.length-1)];
  const sum=values=>values.reduce((a,b)=>a+b,0);
  const units=(n,name)=>n+' '+name+(n===1?'':'s');
  // Use integer counts or hundredths in the draw. Only exact, short decimals
  // reach the answer field. Every production has its own worked explanation.
  function ask(prompt,label,answer,work,visual){
    const q={prompt,label,answer,solution:`${work} = ${answer}.`};
    if(visual.build)q.model=visual;
    else q.pic=visual;
    return q;
  }
  // The last number of a worked example is its result. Two authored versions
  // keep even an accidental match with the live answer off the question card.
  function lesson(title,tip,worked,draw,givens=''){
    const example=worked(2),other=worked(3);
    const result=Number(example.match(/\d+(?:\.\d+)?/g).pop());
    return {title,tip,example,exampleFor:q=>q.answer===result?other:example,draw,givens};
  }

  // Diagrams use a 324 point sheet with y measured upwards. Numbers in a
  // picture come from the prompt. A blank slot or dashed line is a question.
  const art=(say,h,...items)=>({type:'draw',say,x:[0,324],y:[0,h],h:h+18,items:items.flat(Infinity)});
  const shade=(label,color='ink')=>String(label).includes('?')?'lime':color;
  const txt=(x,y,label,color='ink',size=14)=>({text:[x,y],label:String(label),color:shade(label,color),size});
  const line=(x,y,a,b,color='muted',width=2,more={})=>({seg:[x,y,a,b],color,width,...more});
  const arrow=(x,y,a,b,color='cyan',both=false)=>line(x,y,a,b,color,2.5,{arrow:both?'both':true});
  const dot=(x,y,r,color='cyan')=>({pt:[x,y],color,r});
  const rect=(x,y,w,h,color='cyan',fill=.18,more={})=>({poly:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],color,fill,width:1.5,...more});
  const ring=(x,y,r,color='cyan',fill=.08)=>({circle:[x,y,r],color,fill});
  const table=(say,head,...rows)=>({type:'table',say,head,rows:rows.map(row=>row.map(v=>
    String(v).includes('?')?{s:v,color:'lime',fill:'lime'}:v))});
  const columns=(say,names,values,unit='')=>({type:'cols',h:132,say,
    rows:names.map((name,i)=>[name,values[i],['cyan','amber','violet','lime','cyan'][i],values[i]+unit])});
  // Keep named stages distinct from amounts. Arrows always show order, never scale.
  function flow(say,...steps){
    const width=318/steps.length;
    return art(say,84,steps.map(([name,value],i)=>{
      const x=3+width*(i+.5),color=shade(value,['cyan','amber','violet','cyan'][i]);
      return [i?arrow(x-width/2-9,30,x-width/2+9,30,'muted'):[],
        rect(x-width/2+11,10,width-22,40,color),txt(x,68,name,'ink',13),txt(x,30,value,color,14)];
    }));
  }
  // A split strip is proportional only to the supplied amounts. Its labels
  // sit in separate lanes so even a narrow share gets room on small screens.
  function parts(say,whole,groups){
    let edge=12;
    const k=300/sum(groups.map(g=>g[0]));
    return art(say,108,groups.map(([weight,label,color],i)=>{
      const w=k*weight,mid=edge+w/2,slot=12+300*(i+.5)/groups.length;
      const chunk=rect(edge,43,w,25,color,.48);
      edge+=w;
      return [chunk,line(mid,69,slot,85,color,1.5),txt(slot,99,label,color,13)];
    }),arrow(12,33,312,33,shade(whole,'muted'),true),txt(162,14,whole));
  }
  function timeline(say,...stops){
    const step=238/(stops.length-1);
    return art(say,90,line(43,44,281,44),stops.map(([name,value],i)=>{
      const x=43+i*step,c=shade(value,i?'amber':'cyan');
      return [dot(x,44,6,c),txt(x,72,name,'ink',13),txt(x,18,value,c)];
    }));
  }

  // A stable build function plus plain arguments keeps the seeded draw
  // reproducible. The shared voyage viewer owns the camera and input controls.
  function solid(title,say,build,data,view={}){
    return {title,say,build,data,view:{yaw:-1.2,pitch:.45,...view}};
  }
  function note(s,at,value,color='text',dx=5,dy=-9){
    s.label(at,String(value),{color:s.colors[color],dx,dy});
  }
  function disc(s,x,y,z,r,h,color,alpha=1,caps=true){
    const face=(i,level)=>[x+r*cos(tau*i/24),y+r*sin(tau*i/24),level];
    const style={color:s.colors[color],alpha};
    for(let i=0;i<24;i++)s.polygon([face(i,z),face(i+1,z),face(i+1,z+h),face(i,z+h)],style);
    if(!caps)return;
    s.polygon(many(24,i=>face(i,z+h)),style);
    s.polygon(many(24,i=>face(i,z)),style);
  }
  function jar(s,x,fill,color,caption){
    const c=s.colors;
    if(fill)disc(s,x,0,0,.76,fill,color,.9);
    disc(s,x,0,0,.8,2.2,'blue',.12);
    for(const z of [0,2.2])for(let i=0;i<24;i++){
      const p=t=>[x+.8*cos(t),.8*sin(t),z];
      s.line(p(tau*i/24),p(tau*(i+1)/24),{color:c.ivory,segments:1,width:1});
    }
    note(s,[x,0,2.25],caption,color,-String(caption).length*3,-9);
  }


  // Kitchen. The jugs show the mix by parts, never the unknown volume.
  function breakfast(s){
    const [quantity,per,total]=this.data,c=s.colors;
    s.surface((u,v)=>[(.65+.74*v)*cos(u),(.65+.74*v)*sin(u),v],
      {u:[0,tau],nu:28,nv:5,color:c.cyan});
    disc(s,0,0,.02,.65,.05,'teal');
    s.surface((u,v)=>[1.24*v*cos(u),1.24*v*sin(u),.93-.1*v],
      {u:[0,tau],nu:28,nv:5,color:c.amber});
    for(const [x,y,tint] of [[-.4,.2,'pink'],[.22,-.25,'blue'],[.45,.45,'pink'],[-.6,-.4,'blue']]){
      s.surface((u,v)=>[x+.21*cos(u)*cos(v),y+.21*sin(u)*cos(v),.94+.19*sin(v)],
        {u:[0,tau],v:[-.55,PI/2],nu:10,nv:5,color:c[tint]});
    }
    note(s,[0,-1,.45],per,'text',-30,5);
    note(s,[-1.45,.26,1.3],quantity,'cyan',-24,-9);
    note(s,[1.52,.26,1.3],total,'amber',-10,-8);
  }
  function mix(s){
    const [a,b,total]=this.data,unit=2/max(a,b);
    jar(s,-1.6,a*unit,'amber',a+' juice');
    jar(s,1.6,b*unit,'cyan',b+' water');
    note(s,[0,-1,0],total,'text',-27,0);
  }
  function tray(s){
    const [across,down,label]=this.data,c=s.colors;
    s.surface((x,y)=>[x*across,y*down,0],{nu:across*3,nv:down*3,color:c.slate});
    for(const y of [0,down])s.line([0,y,0],[across,y,0],{color:c.blue,width:3});
    for(const x of [0,across])s.box([x-.09,0,0],[x+.09,down,.22],{color:c.blue});
    for(let x=0;x<across;x++)for(let y=0;y<down;y++){
      s.surface((a,t)=>[x+.5+.42*cos(a)*cos(t),y+.5+.42*sin(a)*cos(t),.48*sin(t)],
        {u:[0,tau],v:[0,PI/2],nu:8,nv:4,color:c.amber});
      s.line([x+.35,y+.4,.47],[x+.65,y+.6,.47],{color:c.ivory,width:2,segments:1});
    }
    note(s,[across/2,down,.5],label,'text',-30,-8);
  }
  function scaleReading(say,left,right,empty){
    const dial=(x,label,color)=>[
      rect(x-58,6,116,38,'muted'),rect(x-47,13,94,24,color,.08),
      txt(x,25,label,color),line(x-65,46,x+65,46,'ink',3),
      {poly:[[x-52,92],[x-33,48],[x+33,48],[x+52,92]],color:'cyan',fill:.15},
      x>162?{poly:[[x-42,75],[x-33,49],[x+33,49],[x+42,75]],color:'amber',fill:.55}:[]];
    return art(say,126,dial(78,left,'cyan'),dial(246,right,'amber'),
      txt(78,110,'Empty bowl'),txt(246,110,empty));
  }
  routes.kitchen={
    name:'Kitchen math',
    brief:'Run a café on a moon ferry. Share breakfast, mix starfruit punch and fit the last bun on a tray.',
    goal:'Adjust recipes for a crowd, measure portions and check what is left.',
    lessons:[
      lesson('Serve the crew',
        'Draw one equal share per bowl. Multiply to combine shares. Divide the total by the number of bowls to split it evenly.',
        k=>`Fill ${k} bowls with 45 g each. Together they need ${k} × 45 = ${k*45} g.`,
        (int,j)=>{
          const n=int(4,14),a=5*int(6,17),extra=5*int(2,6),total=n*a;
          if(!j)return ask(`Each of ${n} bowls gets ${a} g of oats. How many grams go into all the bowls?`,'Oats (g)',total,
            `Each bowl gets the same amount. ${n} × ${a}`,
            solid('Breakfast bowl','Every bowl gets the same scoop of oats.',breakfast,[n+' bowls',a+' g each','? g in all'],{pitch:.64}));
          if(j===1)return ask(`Split ${total} g of berries equally among ${n} bowls. How much goes in each bowl?`,'Per bowl (g)',a,
            `Equal shares mean division. ${total} ÷ ${n}`,
            solid('Berries at breakfast','Share the whole berry supply evenly among the bowls.',breakfast,[n+' bowls','? g each',total+' g in all'],{pitch:.64}));
          return ask(`The cook keeps ${extra} g from a bag of ${total+extra} g of cereal. Share the rest equally among ${n} guests. How much per guest?`,'Per guest (g)',a,
            `Set aside the cook’s share first. (${total+extra} − ${extra}) ÷ ${n}`,
            flow('Only the cereal left after the cook takes a share gets divided.',['Bag',`${total+extra} g`],['Keep',`${extra} g`],['Share',`÷ ${n}`]));
        }),
      lesson('Resize a recipe',
        'Divide the ingredient amount by the original servings to find one serving. Multiply by the number you need, even when the new batch is smaller.',
        k=>`A ${k*35} g batch of sauce serves ${k}. Each serving is ${k*35} ÷ ${k} = 35 g. For ${k+5} guests use 35 × ${k+5} = ${35*(k+5)} g.`,
        (int,j)=>{
          const n=int(4,10),a=5*int(3,14),extra=int(2,9),m=j===1?int(1,n-1):n+extra;
          const spec=table('The amount per serving stays the same across both batches.',['Batch','Servings','Sauce'],['Recipe',n,n*a+' g'],['New',m,'? g']);
          if(!j)return ask(`A recipe for ${n} people uses ${n*a} g of sauce. How much sauce serves ${m} people?`,'Sauce (g)',m*a,
            `Each person gets ${n*a} ÷ ${n} = ${a} g. Multiply by the new count. ${a} × ${m}`,spec);
          if(j===1)return ask(`A café recipe uses ${n*a} g of sauce for ${n} portions. How many full portions can you make from just ${m*a} g?`,'Portions',m,
            `Each portion needs ${n*a} ÷ ${n} = ${a} g. Divide the smaller batch by that amount. ${m*a} ÷ ${a}`,
            table('Keep the portion size the same in the smaller batch.',['Batch','Servings','Sauce'],['Recipe',n,n*a+' g'],['New','?',m*a+' g']));
          const pantry=extra*a-5*int(1,a/5-1);
          return ask(`The recipe needs ${n*a} g of rice for ${n} guests. We now expect ${m} guests and already have ${pantry} g. How much more rice do we need?`,'More rice (g)',m*a-pantry,
            `The new total is ${n*a} ÷ ${n} × ${m} = ${m*a} g. Take off the rice on hand. ${m*a} − ${pantry}`,
            table('Scale the recipe first, then use the rice already in the kitchen.',['Recipe','Now','On hand'],[`${n*a} g for ${n}`,m+' guests',pantry+' g']));
        }),
      lesson('Measure with small scoops',
        'Use the smallest scoop as your unit. One cup holds four quarter cups, and a half cup holds two quarter cups. Count equal units before you combine them.',
        k=>`To measure ${k}.5 cups with a quarter cup, use ${k} × 4 scoops plus two more. That makes ${4*k+2} scoops.`,
        (int,j)=>{
          const n=int(3,12),scoops=int(5,26),p=int(1,5);
          const view=(say,big,half,small)=>table(say,['Cups','Half scoops','Quarter scoops'],[big,half,small]);
          if(!j)return ask(`A stew needs ${n} cups of broth. How many full quarter-cup scoops will measure it?`,'Scoops',4*n,
            `Four scoops fill a cup. ${n} × 4`,
            view('Measure the same volume using only quarter cups.',n,'none','?'));
          if(j===1)return ask(`The baker adds ${scoops} full quarter-cup scoops of flour. How many cups is that? Give a decimal or whole number.`,'Cups',scoops/4,
            `Each group of four scoops makes one cup. ${scoops} ÷ 4`,
            view('Group the small scoops into full cups.','?','none',scoops));
          return ask(`You need ${n+.75} cups of oats. You poured ${p} full half-cup scoops. How many quarter-cup scoops finish the order?`,'Quarter scoops',4*n+3-2*p,
            `Count all amounts in quarter cups. ${n+.75} × 4 − ${p} × 2`,
            view('Both kinds of scoops contribute to the target amount.',n+.75,p,'?'));
        }),
      lesson('Keep the punch balanced',
        'A part means one equal measure. Add the juice and water parts to find the number of measures in the whole drink. Then find the volume of one part.',
        k=>`Mix one part juice and ${k} parts water. For ${(k+1)*60} mL, each part is 60 mL. Water takes ${k} × 60 = ${60*k} mL.`,
        (int,j)=>{
          const a=int(2,5),b=int(a+1,9),p=25*int(2,13),total=p*(a+b);
          const spec=solid('Punch recipe','The two jugs show equal-sized parts of the mix.',mix,[a,b,j===1?p*b+' mL water':total+' mL']);
          if(!j)return ask(`Mix ${a} parts juice with ${b} parts water to make ${total} mL of punch. How much juice goes in?`,'Juice (mL)',p*a,
            `A part is ${total} ÷ (${a} + ${b}) = ${p} mL. Juice takes ${a} × ${p}`,spec);
          if(j===1)return ask(`Punch uses ${a} parts juice to ${b} parts water. With ${p*b} mL of water, how much punch can you make if you have enough juice?`,'Punch (mL)',total,
            `Water gives the size of a part. ${p*b} ÷ ${b} = ${p} mL. Total volume is ${p} × (${a} + ${b})`,spec);
          const poured=25*int(1,p*b/25-1);
          return ask(`Make ${total} mL of punch with ${a} parts juice and ${b} parts water. The jug already holds ${poured} mL of water. How much more water goes in?`,'More water (mL)',p*b-poured,
            `The water share is ${total} ÷ (${a} + ${b}) × ${b} = ${p*b} mL. Add ${p*b} − ${poured}`,spec);
        }),
      lesson('Load the bun trays',
        'Divide the bun count by the tray capacity. A remainder needs another tray. To find empty spots, count all the spaces on the trays you use and subtract the buns.',
        k=>`${k*8+5} buns fill ${k} trays of eight with five buns left over. They need ${k} + 1 = ${k+1} trays.`,
        (int,j)=>{
          const a=int(3,7),b=int(2,4),cap=a*b,t=int(2,12),r=int(1,cap-1),n=t*cap+r;
          const spec=solid('Tray capacity','Turn one full tray to see the space each bun takes.',tray,[a,b,cap+' spaces']);
          if(!j)return ask(`One tray holds ${cap} buns. How many full trays can you load with ${n} buns?`,'Full trays',t,
            `${n} = ${t} × ${cap} + ${r}. The last ${r} cannot fill a tray. Full trays`,spec);
          if(j===1)return ask(`Each tray holds ${cap} buns. What is the fewest trays that can carry all ${n} buns?`,'Trays needed',t+1,
            `${t} trays carry ${t*cap}. The remaining ${r} need another. ${t} + 1`,spec);
          return ask(`Load ${n} buns using the fewest possible trays of ${cap}. How many spots stay empty?`,'Empty spots',cap-r,
            `You need ${t+1} trays since ${n} exceeds ${t*cap}. Empty spots are ${t+1} × ${cap} − ${n}`,spec);
        }),
      lesson('Weigh the dough',
        'A scale counts the bowl too. Subtract the empty bowl once. If you take dough out and use the same bowl again, the change in the reading is the dough removed.',
        k=>`The scale shows ${k*100+80} g. An empty bowl weighs 80 g, so the dough weighs ${k*100+80} − 80 = ${k*100} g.`,
        (int,j)=>{
          const empty=10*int(8,32),mass=25*int(12,40),total=empty+mass,piece=5*int(3,18);
          if(!j)return ask(`An empty bowl weighs ${empty} g. With dough it weighs ${total} g. How much does the dough weigh?`,'Dough (g)',mass,
            `Remove the weight of the bowl. ${total} − ${empty}`,
            scaleReading('The same bowl sits on both scales.',empty+' g',total+' g','With dough'));
          if(j===1)return ask(`Put ${mass} g of dough in an empty bowl weighing ${empty} g. What does the scale read with both on it?`,'Reading (g)',total,
            `The reading includes the bowl. ${empty} + ${mass}`,
            scaleReading('Add the dough to what the scale already reads.',empty+' g','? g',mass+' g of dough'));
          return ask(`A bowl and dough weigh ${total} g. The empty bowl weighs ${empty} g. Take out two pieces of ${piece} g each. How much dough remains?`,'Dough left (g)',mass-2*piece,
            `Remove the bowl weight and both pieces. ${total} − ${empty} − 2 × ${piece}`,
            scaleReading('The scale on the right shows the batch before you remove any dough.',empty+' g',total+' g','Full batch'));
        })
    ]
  };


  function mapPath(a,b,key,end){
    const k=min(196/a,77/max(b,1)),x=40,y=b?30:59,X=x+a*k,Y=y+b*k;
    return art('Each segment uses the same map key.',130,
      rect(6,5,312,120,'muted',.05),ring(263,94,19,'muted'),ring(263,94,11,'muted'),
      ring(68,95,11,'muted'),ring(104,78,16,'muted'),
      line(x,y,X,y,'cyan',4),b?line(X,y,X,Y,'amber',4):[],
      dot(x,y,5),dot(X,Y,6,'lime'),txt((x+X)/2,y+14,a+' cm','cyan'),
      b?txt(X-27,(y+Y)/2,b+' cm','amber'):[],
      txt(96,b?14:24,key),txt(249,15,end));
  }
  function miniature(s){
    const [measure,length,scale]=this.data,c=s.colors;
    s.box([-2,-1,-.15],[2,1,0],{color:c.slate});
    s.box([-1.8,-.8,0],[1.8,.8,1],{color:c.blue});
    disc(s,-.6,0,1,.72,.18,'amber');
    s.surface((u,v)=>[-.6+.72*cos(u)*cos(v),.72*sin(u)*cos(v),1.18+.72*sin(v)],
      {u:[0,tau],v:[0,PI/2],nu:18,nv:7,color:c.cyan,stroke:c.teal,strokeAlpha:.4});
    for(let i=0;i<5;i++)s.box([i*.62-1.55,-.85,.28],[i*.62-1.12,-.8,.7],{color:c.slate});
    s.line([-1.8,-1.3,0],[1.8,-1.3,0],{color:c.lime,width:2.5});
    for(const x of [-1.8,1.8])s.line([x,-1,0],[x,-1.6,0],{color:c.lime});
    note(s,[0,-1.3,0],length,'lime',-24,12);
    note(s,[-1.8,.6,1.7],measure,'cyan',-18,-6);
    note(s,[1.2,.7,1.4],scale,'amber',0,-10);
  }
  function poster(a,b,top,bottom){
    const scale=min(93/a,80/b),w=scale*a,h=scale*b;
    function sheet(x,y,r,c,[wLabel,hLabel]){
      const l=r*w,d=r*h;
      return [rect(x,y,l,d,c),ring(x+l*.39,y+d*.58,min(l,d)*.22,c,.4),
        line(x+l*.11,y+d*.43,x+l*.67,y+d*.73,c),dot(x+l*.78,y+d*.74,2,c),
        txt(x+l/2,y-16,wLabel),txt(x+l+25,y+d*.5,hLabel)];
    }
    return art('The posters are shown separately to compare their shapes.',118,
      sheet(9,24,.68,'cyan',top),arrow(127,56,159,56),sheet(173,24,1,'amber',bottom));
  }
  // A paired model uses the actual change in length in all directions.
  function enlarge(s){
    const [k,high,a,b]=this.data,c=s.colors;
    for(const [x,r,t,tone] of [[0,1,a,'cyan'],[1.75,k,b,'amber']]){
      const h=high?r:.08;
      s.box([x,0,0],[x+r,r,h],{color:c[tone],stroke:c.ivory});
      s.line([x,0,h],[x+r,0,h],{color:c.lime,width:3});
      if(high)s.line([x,0,0],[x,0,h],{color:c.lime,width:3});
      s.line([x,0,h],[x,r,h],{color:c.lime,width:3});
      note(s,[x+r/2,-.15,h],t,'text',-16,-8);
    }
    note(s,[1.25,0,-.25],'× '+k,'lime',-12,10);
  }
  routes.scale={
    name:'Scale models',
    brief:'Build a tabletop spaceport for the town fair. Fit the map, posters and buildings together without stretching a single moon.',
    goal:'Move between drawings and real objects, and predict how area and volume change.',
    lessons:[
      lesson('Follow the map key',
        'A map key tells you how much ground each centimeter represents. Multiply a map length by that rate. Divide a known ground distance by its map length to recover the rate.',
        k=>`Each centimeter stands for 35 m. A ${k} cm path covers ${k} × 35 = ${k*35} m.`,
        (int,j)=>{
          const n=int(4,13),rate=10*int(2,13),b=int(4,9);
          if(!j)return ask(`On the fair map, each centimeter stands for ${rate} m. How far is a ${n} cm path on the ground?`,'Distance (m)',n*rate,
            `Use the key once for every centimeter. ${n} × ${rate}`,
            mapPath(n,0,`Each cm → ${rate} m`,'? m'));
          if(j===1)return ask(`A ${n} cm path on a map is ${n*rate} m on the ground. How many meters does each centimeter stand for?`,'Meters per cm',rate,
            `Share the full distance between the centimeters. ${n*rate} ÷ ${n}`,
            mapPath(n,0,'Each cm → ? m',n*rate+' m'));
          return ask(`Your map route goes ${n} cm east and then ${b} cm north. Each centimeter means ${rate} m. How far do you walk along the route?`,'Walk (m)',(n+b)*rate,
            `You walk both legs. (${n} + ${b}) × ${rate}`,
            mapPath(n,b,`Each cm → ${rate} m`,'Walk ? m'));
        }),
      lesson('Build the spaceport',
        'At one to fifty scale, each model centimeter represents fifty real centimeters. Convert meters to centimeters before you divide. Reverse the operation to go back.',
        k=>`A building ${k} m long is ${100*k} cm long. At one to fifty scale its model is ${100*k} ÷ 50 = ${k*2} cm long.`,
        (int,j)=>{
          const k=25*int(2,12),model=4*int(2,13),real=model*k/100;
          const spec=solid('Spaceport model','The green line measures the length of the model.',miniature,
            [j===1?'real ? m':`real ${real} m`,j?'model '+model+' cm':'model ? cm',j===2?'scale ?':'1 to '+k]);
          if(!j)return ask(`A real hall is ${real} m long. At a scale of 1 to ${k}, how long is its model in centimeters?`,'Model (cm)',model,
            `Express the length in centimeters first. ${real} × 100 ÷ ${k}`,spec);
          if(j===1)return ask(`The model hall is ${model} cm long at a scale of 1 to ${k}. How long is the real hall in meters?`,'Real hall (m)',real,
            `Multiply to get real centimeters, then convert. ${model} × ${k} ÷ 100`,spec);
          return ask(`A hall ${real} m long has a model ${model} cm long. How many real centimeters does one model centimeter represent?`,'Real cm per model cm',k,
            `Compare lengths in the same unit. ${real} × 100 ÷ ${model}`,spec);
        },'One meter is 100 centimeters.'),
      lesson('Keep a poster in shape',
        'Use the same multiplier on both dimensions. Find it by dividing a new length by the matching old length. The width divided by the height stays constant.',
        k=>`A 6 cm by 4 cm card becomes ${6*k} cm wide. Multiply both sides by ${k}, so the new height is 4 × ${k} = ${4*k} cm.`,
        (int,j)=>{
          const a=int(8,16),b=int(5,a-1),k=int(2,8),margin=int(1,4);
          const spec=poster(a,b,[a+' cm',b+' cm'],[j===1?'? cm':a*k+' cm',j===1?b*k+' cm':'? cm']);
          if(!j)return ask(`A poster is ${a} cm wide and ${b} cm tall. Enlarge it evenly to ${a*k} cm wide. How tall is it now?`,'Height (cm)',b*k,
            `The width grew by a factor of ${a*k} ÷ ${a} = ${k}. New height is ${b} × ${k}`,spec);
          if(j===1)return ask(`A card measures ${a} cm across and ${b} cm high. A larger copy has height ${b*k} cm. What width keeps the same shape?`,'Width (cm)',a*k,
            `Use the height to find the multiplier. ${a} × (${b*k} ÷ ${b})`,spec);
          return ask(`A ${a} cm wide, ${b} cm tall poster grows evenly to ${a*k} cm wide. A border adds ${margin} cm outside each edge. What is the total height?`,'With border (cm)',b*k+2*margin,
            `The print is ${b} × (${a*k} ÷ ${a}) = ${b*k} cm tall. Include top and bottom. ${b*k} + 2 × ${margin}`,
            {...spec,say:'Scale the poster shown here, then add the border outside it.'});
        }),
      lesson('Stretch a roof',
        'Enlarging every length by the same factor changes both the row length and the number of rows. Multiply area by the factor twice. Divide twice to shrink back.',
        k=>`Stretch both sides of a roof with area 15 m² by ${k}. The new area is 15 × ${k} × ${k} = ${15*k*k} m².`,
        (int,j)=>{
          const a=int(4,18),k=int(2,7),big=a*k*k;
          const spec=solid('Two roof plans','Both green edges grow by the same factor.',enlarge,[k,false,j===1?'? m²':a+' m²',j===1?big+' m²':'? m²'],{pitch:.8});
          if(!j)return ask(`A square roof covers ${a} m². Every side becomes ${k} times as long. What area does the new roof cover?`,'Area (m²)',big,
            `Length and width both change. ${a} × ${k} × ${k}`,spec);
          if(j===1)return ask(`A new square roof covers ${big} m². Its sides are ${k} times as long as the old ones. What was the old area?`,'Old area (m²)',a,
            `Undo both stretches. ${big} ÷ ${k} ÷ ${k}`,spec);
          return ask(`A square roof covers ${a} m². A larger copy has sides ${k} times as long. How much extra area must we cover?`,'Extra area (m²)',big-a,
            `The enlarged roof covers ${a} × ${k} × ${k} = ${big} m². Extra area is ${big} − ${a}`,spec);
        }),
      lesson('Enlarge a solid',
        'Volume measures how much space a solid takes up. When all lengths grow by a factor, multiply by it once for each of the three directions.',
        k=>`A solid takes up 10 cm³. Scale all lengths by ${k}. The new volume is 10 × ${k} × ${k} × ${k} = ${10*k*k*k} cm³.`,
        (int,j)=>{
          const a=int(3,16),k=int(2,5),big=a*k*k*k;
          const spec=solid('Two solid models','The green edges trace all three directions of growth.',enlarge,[k,true,j===1?'? cm³':a+' cm³',j===1?big+' cm³':'? cm³']);
          if(!j)return ask(`A cube has volume ${a} cm³. The new cube has edges ${k} times as long. What is its volume?`,'Volume (cm³)',big,
            `Scale in all three directions. ${a} × ${k} × ${k} × ${k}`,spec);
          if(j===1)return ask(`A large cube takes up ${big} cm³. Its edges are ${k} times those of a smaller cube. What is the smaller volume?`,'Small volume (cm³)',a,
            `Divide for length, width and height. ${big} ÷ ${k} ÷ ${k} ÷ ${k}`,spec);
          const n=int(2,7);
          return ask(`A cube uses ${a} cm³ of clay. Each edge of a new cube is ${k} times as long. How much clay makes ${n} new solid cubes?`,'Clay (cm³)',n*big,
            `Each larger cube takes ${a} × ${k} × ${k} × ${k} = ${big} cm³. Multiply by the order size. ${big} × ${n}`,spec);
        }),
      lesson('Set the printer',
        'Divide the print percentage by a hundred to get a multiplier. Apply it to each length. A second print uses the first copy as its starting size.',
        k=>`At 150%, a ${k*8} cm line becomes ${k*8} × 1.5 = ${k*12} cm. A 50% copy of that line measures ${k*12} ÷ 2 = ${k*6} cm.`,
        (int,j)=>{
          const n=4*int(3,24),p=pick(int,[50,75,125,150,175,200]),q=pick(int,[50,75,125,150]),first=n*p/100;
          if(!j)return ask(`A map line is ${n} cm long. Print the map at ${p}%. How long is the printed line?`,'Print (cm)',first,
            `Use the percent as the share of the original length. ${n} × ${p} ÷ 100`,
            flow('The printer multiplies the original length by the selected percentage.',['Original',n+' cm'],['Print',p+'%'],['Copy','? cm']));
          if(j===1)return ask(`A line on a ${p}% copy is ${first} cm long. How long was the original line?`,'Original (cm)',n,
            `Undo the printer’s multiplier. ${first} × 100 ÷ ${p}`,
            flow('Work backward from the copy to the original.',['Original','? cm'],['Print',p+'%'],['Copy',first+' cm']));
          return ask(`Print a ${n} cm line at ${p}%. Print that copy again at ${q}%. What is the final length?`,'Final length (cm)',first*q/100,
            `The first copy is ${n} × ${p} ÷ 100 = ${first} cm. Scale it again. ${first} × ${q} ÷ 100`,
            flow('The second percentage acts on the first copy.',['Line',n+' cm'],['Print',p+'%'],['Reprint',q+'%'],['Line','? cm']));
        })
    ]
  };


  function hoops(s){
    const [left,right,label]=this.data,c=s.colors;
    s.surface((u,v)=>[6*u-3,3.2*v-1.6,0],{color:c.slate,nu:16,nv:9});
    for(const [x,color,t] of [[-2,'cyan',left],[2,'amber',right]]){
      const p=a=>[x+.66*cos(a),.66*sin(a),1.25];
      s.line([x,.67,0],[x,.67,1.25],{color:c.ivory,width:4});
      for(let i=0;i<24;i++){
        const a=tau*i/24,b=tau*(i+1)/24;
        s.line(p(a),p(b),{color:c[color],segments:1,width:4});
        if(i%3===0)s.line(p(a),[x+.45*cos(b),.45*sin(b),.55],{color:c.ivory,segments:1,width:1});
      }
      note(s,[x,0,1.75],t,color,-25,-5);
    }
    note(s,[0,-1,.1],label,'text',-18,6);
  }
  function runningTrack(s){
    const [laps,time,other]=this.data,c=s.colors;
    const at=(t,r,z)=>[2*r*cos(t),r*sin(t),z];
    s.surface((t,v)=>at(t,v,0),{u:[0,tau],v:[.85,1.4],nu:48,nv:3,color:c.teal});
    for(const r of [.85,1.125,1.4])for(let i=0;i<48;i++)
      s.line(at(tau*i/48,r,.01),at(tau*(i+1)/48,r,.01),{color:c.ivory,segments:1,width:1});
    s.line([0,-1.4,.02],[0,-.85,.02],{color:c.amber,width:5});
    s.line([0,-1.4,0],[0,-1.4,1.2],{color:c.amber,width:2.5});
    s.polygon([[0,-1.4,1.2],[.65,-1.4,1],[0,-1.4,.8]],{color:c.lime});
    note(s,[-1.9,.25,.35],laps,'cyan',-16,-10);
    note(s,[1.9,.25,.35],time,'amber',-16,-10);
    if(other)note(s,[0,-1.5,0],other,'text',-22,8);
  }
  routes.arena={
    name:'Sports',
    brief:'Coach the Comets through a moon league. Rebuild the score, set a lap pace and chase the tournament leaders.',
    goal:'Read scores, compare accuracy and pace, and plan a relay.',
    lessons:[
      lesson('Rebuild the scoreboard',
        'In moonball each hoop has a point value. Multiply the number of hits by that value. Add the points for both hoops. For missing hits, remove the known points first.',
        k=>`Score ${k} blue hits worth 2 each and 3 gold hits worth 4 each. Total points are ${k} × 2 + 3 × 4 = ${2*k+12}.`,
        (int,j)=>{
          const a=int(4,16),b=int(3,13),gold=j===1?int(3,11):3,total=a*2+b*gold;
          const spec=solid('Moonball hoops','Blue and gold hits earn different numbers of points.',hoops,
            [j===2?'? blue':a+' blue',b+' gold',j?total+' pts':'? pts']);
          if(!j)return ask(`You hit the blue hoop ${a} times for 2 points each and the gold hoop ${b} times for 3 each. What is your score?`,'Points',total,
            `Add the points from each hoop. ${a} × 2 + ${b} × 3`,spec);
          if(j===1)return ask(`A team earned ${total} points from ${a} blue hits worth 2 each and ${b} identical gold hits. How much was each gold hit worth?`,'Per gold hit',gold,
            `Take out the blue points, then split the rest. (${total} − ${a} × 2) ÷ ${b}`,spec);
          return ask(`The Comets scored ${total} points. They made ${b} gold hits at 3 points each. All other hits were blue at 2 each. How many blue hits?`,'Blue hits',a,
            `Remove the gold points and divide by the blue value. (${total} − ${b} × 3) ÷ 2`,spec);
        }),
      lesson('Take the lead',
        'Subtract the smaller score from the larger one to find the gap. To move ahead, score more than that gap. If every hit earns the same amount, count whole hits.',
        k=>`Trailing by ${k*3} points, we tie with ${k} three-point hits. To lead, we need ${k} + 1 = ${k+1} hits.`,
        (int,j)=>{
          const us=int(10,64),gap=int(4,30),them=us+gap,worth=int(2,5);
          const spec=columns('The taller column is the score to catch.',['Comets','Rockets'],[us,them]);
          if(!j)return ask(`The Comets have ${us} points. The Rockets have ${them}. How many points would tie the game if the Rockets score no more?`,'Points to tie',gap,
            `Match the higher score. ${them} − ${us}`,spec);
          if(j===1)return ask(`The Rockets lead ${them} to ${us}. With no more Rocket scores, what is the minimum number of extra whole points the Comets need to win?`,'Points to win',gap+1,
            `A tie takes ${them-us} points. Add one to win. ${them} − ${us} + 1`,spec);
          const n=floor(gap/worth);
          return ask(`The score is Comets ${us}, Rockets ${them}. Each Comet hit adds ${worth} points. If the Rockets stop scoring, what is the minimum number of hits needed to lead?`,'Hits to lead',n+1,
            `After ${units(n,'hit')} we have ${us+n*worth}, still short of a lead. The next hit puts us ahead. ${n} + 1`,spec);
        }),
      lesson('Set a lap pace',
        'Pace is time for one lap. Divide time by laps for pace, or multiply pace by laps for total time. Subtract any stops before finding running pace.',
        k=>`Run ${k} laps in ${k*68} seconds. One lap takes ${k*68} ÷ ${k} = 68 seconds. At that pace, ${k+2} laps take ${68*(k+2)} seconds.`,
        (int,j)=>{
          const n=int(3,12),a=int(32,85),rest=int(15,59);
          const spec=solid('The moon track','The runner crosses the gold stripe once per full lap.',runningTrack,
            [n+' laps',j===1?a+' s per lap':(n*a+(j?rest:0))+' s',j===2?rest+' s stop':j?'? s':'? s per lap'],{pitch:.72});
          if(!j)return ask(`A runner completes ${n} laps in ${n*a} seconds at a steady pace. How many seconds does one lap take?`,'Seconds per lap',a,
            `Split total time across the laps. ${n*a} ÷ ${n}`,spec);
          if(j===1)return ask(`Each lap takes ${a} seconds. How many seconds will ${n} laps take without stopping?`,'Total seconds',n*a,
            `Each lap adds the same time. ${a} × ${n}`,spec);
          return ask(`The clock shows ${n*a+rest} seconds after ${n} laps, including a ${rest} second stop. What was the average moving time per lap?`,'Seconds per lap',a,
            `Remove the stop, then share the moving time across laps. (${n*a+rest} − ${rest}) ÷ ${n}`,spec);
        }),
      lesson('Check shooting accuracy',
        'Accuracy is the share of all shots that hit. Divide hits by attempts, then multiply by a hundred for percent. Combine attempts before finding team accuracy.',
        k=>`From 10 attempts, ${k} hit. Accuracy is ${k} ÷ 10 × 100 = ${k*10}%.`,
        (int,j)=>{
          const n=20,a=int(3,17),b=int(3,17),p=5*a;
          if(!j)return ask(`A shooter hits ${a} of ${n} attempts. What percentage hit?`,'Accuracy (%)',p,
            `Divide hits by all shots. ${a} ÷ ${n} × 100`,
            table('Every attempt contributes to the total, whether it hits or misses.',['Hits','Attempts','Hit rate'],[a,n,'?%']));
          if(j===1)return ask(`The Comets made ${p}% of their ${n} shots. How many shots missed?`,'Misses',n-a,
            `The hits account for ${p} ÷ 100 × ${n} = ${a} shots. Misses are ${n} − ${a}`,
            parts('Hits and misses together account for every shot.',n+' shots',[[a,p+'% hit','cyan'],[n-a,'? missed','amber']]));
          return ask(`Rae hits ${a} of ${n} shots. Sol hits ${b} of ${n} shots. What percentage of their combined attempts hit?`,'Combined accuracy (%)',100*(a+b)/(2*n),
            `Pool hits and attempts separately. (${a} + ${b}) ÷ (${n} + ${n}) × 100`,
            table('Use both players’ attempts to get the team hit rate.',['Player','Hits','Shots'],['Rae',a,n],['Sol',b,n]));
        }),
      lesson('Pass the baton',
        'A relay has one fewer handoffs than runners. The baton starts with the first runner. Add the running times and the time spent on those handoffs.',
        k=>`${k} runners take 20 seconds each, plus 2 seconds between runners. Total time is ${k} × 20 + ${k-1} × 2 = ${k*20+(k-1)*2} seconds.`,
        (int,j)=>{
          const n=int(3,10),a=int(14,35),t=int(2,8),total=n*a+(n-1)*t;
          const spec=table('Count a handoff only between two consecutive runners.',['Runners','Each leg','Each pass','Clock'],
            [n,(j===2?'?':a)+' s',t+' s',(j===2?total:'?')+' s']);
          if(!j)return ask(`A relay has ${n} runners. Each baton pass takes ${t} seconds. How many seconds go to passing alone?`,'Passing time (s)',(n-1)*t,
            `A pass happens between runners. (${n} − 1) × ${t}`,
            table('The baton starts in the first runner’s hand.',['Runners','Per pass','Passing time'],[n,t+' s','? s']));
          if(j===1)return ask(`Each of ${n} runners takes ${a} seconds. Each handoff between them adds ${t} seconds. What is the full relay time?`,'Relay time (s)',total,
            `Add every leg and the gaps between them. ${n} × ${a} + (${n} − 1) × ${t}`,spec);
          return ask(`A relay lasts ${total} seconds with ${n} equal running legs. Each handoff adds ${t} seconds. How many seconds did each leg take?`,'Leg time (s)',a,
            `Remove all ${n-1} handoffs before dividing. (${total} − ${n-1} × ${t}) ÷ ${n}`,spec);
        }),
      lesson('Climb the league table',
        'Multiply wins and draws by their point values separately. A loss here earns nothing. To find a missing count, set aside the points you can already explain.',
        k=>`With 3 points for a win and 1 for a draw, ${k} wins and 4 draws earn ${k} × 3 + 4 = ${3*k+4} points.`,
        (int,j)=>{
          const a=int(4,15),b=int(2,12),lost=int(1,5),total=3*a+b;
          const spec=table('Wins and draws earn different amounts. Losses add no points.',['Wins','Draws','Losses','Points'],
            [j===1?'?':a,b,'—',j===1?total:'?']);
          if(!j)return ask(`The Comets finish with ${a} wins and ${b} draws. How many league points do they earn?`,'League points',total,
            `Wins earn three each, draws one. ${a} × 3 + ${b}`,spec);
          if(j===1)return ask(`The Rockets earned ${total} league points with ${b} draws. How many wins did they have?`,'Wins',a,
            `Remove the points for draws. (${total} − ${b}) ÷ 3`,spec);
          return ask(`The Comets played ${a+b+lost} matches, won ${a} and lost ${lost}. How many league points did they earn?`,'League points',total,
            `Draws are ${a+b+lost} − ${a} − ${lost} = ${b}. Total points are ${a} × 3 + ${b}`,
            table('Every match is a win, loss or draw.',['Matches','Wins','Losses','Draws'],[a+b+lost,a,lost,'?']));
        },'A win earns 3 points, a draw earns 1, and a loss earns 0.')
    ]
  };


  const time=(h,m=0)=>String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
  function clocks(s){
    const c=s.colors;
    for(const [i,[h,m,label]] of this.data.entries()){
      const x=i?1.7:-1.7;
      disc(s,x,0,0,1.35,.24,i?'amber':'cyan',1,false);
      s.surface((t,r)=>[x+r*cos(t),r*sin(t),.25],{u:[0,tau],v:[1.21,1.35],nu:36,nv:1,color:i?c.amber:c.cyan});
      s.surface((t,r)=>[x+r*cos(t),r*sin(t),.25],{u:[0,tau],v:[0,1.22],nu:36,nv:7,color:c.slate});
      const point=(turn,r,z)=>[x+r*sin(turn*tau),r*cos(turn*tau),z];
      for(let t=0;t<12;t++)s.line(point(t/12,1,.32),point(t/12,1.17,.32),{color:c.ivory,width:2,segments:1,bias:.18});
      s.line([x,0,.35],point((h+m/60)/12,.64,.35),{color:c.amber,width:4,bias:.18});
      s.line([x,0,.39],point(m/60,.96,.39),{color:c.cyan,width:2.5,bias:.2});
      s.point([x,0,.4],{color:c.ivory,size:3});
      note(s,[x,-1.4,.2],label,'text',-21,9);
    }
  }
  function timePair(a,b,differentDay=false){
    return solid('Station clocks',differentDay?'The second clock shows the next day.':'Read from the blue clock to the gold clock.',clocks,
      [[...a,time(...a)],[...b,time(...b)]],{yaw:-PI/2,pitch:1.13});
  }
  function parallel(a,b,delay,final){
    const w=212/max(a,b+delay);
    return art('Side by side, the bars show which job finishes later.',118,
      txt(41,94,'Lights'),rect(86,81,w*a,26,'cyan',.36),txt(86+w*a/2,94,a+' min'),
      txt(41,53,'Stage'),delay?line(86,53,86+w*delay,53,'muted',2,{dash:true}):[],
      rect(86+w*delay,40,w*b,26,'amber',.36),txt(86+w*(delay+b/2),53,b+' min'),txt(162,12,final));
  }
  routes.clocks={
    name:'Time',
    brief:'Keep a moon festival on schedule. Catch a midnight shuttle, call friends on another moon and open the show on time.',
    goal:'Calculate elapsed time, work backward from a deadline and coordinate schedules.',
    lessons:[
      lesson('Cross the hour',
        'A full hour is sixty minutes. Count from the start to the next hour, add any whole hours, then count the minutes after the final hour mark.',
        k=>`From 08:50 to 09:${k}0, count 10 minutes to the hour, then ${k}0 more. The trip lasts ${10*k+10} minutes.`,
        (int,j)=>{
          const h=int(7,17),m=int(5,24),b=int(30,58);
          if(!j)return ask(`The festival parade starts at ${time(h,m)} and ends at ${time(h,b)}. How many minutes does it last?`,'Minutes',b-m,
            `Both readings are in the same hour. ${b} − ${m}`,timePair([h,m],[h,b]));
          if(j===1)return ask(`A shuttle leaves at ${time(h,b)} and arrives at ${time(h+1,m)}. How many minutes does the ride take?`,'Minutes',60-b+m,
            `It takes ${60-b} minutes to reach the next hour. (60 − ${b}) + ${m}`,timePair([h,b],[h+1,m]));
          const pause=int(8,23);
          return ask(`A show runs from ${time(h,b)} to ${time(h+2,m)} with a ${pause} minute break. How many minutes are spent performing?`,'Performing minutes',120-b+m-pause,
            `There is one full hour between the two partial hours. (60 − ${b}) + 60 + ${m} − ${pause}`,timePair([h,b],[h+2,m]));
        }),
      lesson('Ride past midnight',
        'On a twenty-four-hour clock, midnight follows the last minute of the evening. Count up to midnight, then start at zero for the next day.',
        k=>`Leaving at 23:45 and arriving at 00:${k}0 takes 15 minutes before midnight and ${k}0 after it. Total time is ${15+k*10} minutes.`,
        (int,j)=>{
          const a=int(23,58),b=int(4,57),pause=int(5,18);
          if(!j)return ask(`A shuttle leaves at ${time(23,a)} and lands at ${time(0,b)} the next day. How many minutes is the trip?`,'Minutes',60-a+b,
            `Count to midnight and then to arrival. (60 − ${a}) + ${b}`,timePair([23,a],[0,b],true));
          if(j===1)return ask(`A concert starts at ${time(23,a)} and lasts ${60-a+b} minutes. How many minutes after midnight does it end?`,'Minutes past midnight',b,
            `The concert uses ${60-a} minutes before midnight. ${60-a+b} − (60 − ${a})`,
            timeline('The concert uses part of each day.',['Start',time(23,a)],['Length',`${60-a+b} min`],['Next day','? min past']));
          return ask(`The night ferry leaves at ${time(22,a)} and arrives at ${time(0,b)} the next day. It stops for ${pause} minutes. How many minutes is it moving?`,'Moving minutes',120-a+b-pause,
            `Count to midnight from the previous evening, then remove the stop. (60 − ${a}) + 60 + ${b} − ${pause}`,timePair([22,a],[0,b],true));
        }),
      lesson('Work back from showtime',
        'Start with the deadline and subtract the time for each step. To give the start as minutes past the previous hour, subtract the whole plan from sixty.',
        k=>`Doors open at 18:00. A ${k*10} minute walk starts ${60-k*10} minutes past 17:00, since 60 − ${k*10} = ${60-k*10}.`,
        (int,j)=>{
          const h=int(13,21),a=int(12,29),b=int(6,16),extra=int(3,10),end=time(h),prev=time(h-1);
          if(!j)return ask(`The show starts at ${end}. Walking takes ${a} minutes. How many minutes after ${prev} should you leave to arrive exactly on time?`,'Minutes past '+prev,60-a,
            `Subtract the walk from the full hour. 60 − ${a}`,
            timeline('Start at showtime and count back the length of the walk.',['Leave',prev+' + ?'],['Walk',a+' min'],['Show',end]));
          if(j===1)return ask(`You must arrive by ${end}. The walk takes ${a} minutes and the bus ride takes ${b} minutes. With no wait, how many minutes after ${prev} is the latest start?`,'Minutes past '+prev,60-a-b,
            `Reserve both travel times. 60 − ${a} − ${b}`,
            flow('The bus and walk happen in sequence.',['Leave','? min'],['Bus',b+' min'],['Walk',a+' min'],['Show',end]));
          return ask(`A gig starts at ${end}. Leave ${extra} minutes to settle in. A bus takes ${b} minutes and the walk takes ${a}. With no wait, how many minutes after ${prev} is the latest departure?`,'Minutes past '+prev,60-a-b-extra,
            `Reserve your settling time as well as travel. 60 − ${extra} − ${b} − ${a}`,
            flow('Keep the final minutes free before the show.',['Bus',b+' min'],['Walk',a+' min'],['Settle',extra+' min'],['Show',end]));
        }),
      lesson('Catch a shuttle',
        'Departures are separated by equal gaps. The first departure has zero gaps before it. For the next shuttle after you arrive, stop at the first departure you can catch.',
        k=>`Shuttles leave every 7 minutes. Departure number ${k+1} is ${k} gaps after the first. The time between them is ${k} × 7 = ${7*k} minutes.`,
        (int,j)=>{
          const gap=int(7,20),n=int(3,13),late=int(1,gap-1);
          if(!j)return ask(`A shuttle leaves every ${gap} minutes. How many minutes after the first departure is departure number ${n}?`,'Minutes',(n-1)*gap,
            `There are ${n-1} gaps. (${n} − 1) × ${gap}`,
            timeline('Count intervals from the first departure to the one you need.',['First','Start'],['Spacing',gap+' min'],['Trip '+n,'? min']));
          const now=gap*n+late;
          if(j===1)return ask(`Shuttles leave every ${gap} minutes. You reach the stop ${now} minutes after the first shuttle left. How many minutes until the next one?`,'Wait (min)',gap-late,
            `The first ${n} full gaps took ${n*gap} minutes. You missed a shuttle by ${units(late,'minute')}, so the wait is ${gap} − ${late}`,
            timeline('Find the first scheduled shuttle after your arrival.',['Spacing',gap+' min'],['Arrive',now+' min'],['Wait','? min']));
          return ask(`The first shuttle leaves now. They run every ${gap} minutes. Including the first, how many depart within the next ${now} minutes?`,'Departures',n+1,
            `After ${n} full gaps, the window has ${units(late,'minute')} left. Include the shuttle at the start. ${n} + 1`,
            table('Count the first departure as well as every completed gap.',['Window','Interval','Departures'],[now+' min',gap+' min','?']));
        }),
      lesson('Match the moon clocks',
        'The moon clocks use whole hours from zero to twenty-three. Add the time difference to reach a clock ahead. Subtract it to reach one behind. After twenty-three comes zero.',
        k=>`Luna is ${k} hours ahead of Cove. When Cove reads 11:00, Luna reads hour 11 + ${k} = ${11+k}.`,
        (int,j)=>{
          const ahead=int(2,10),h=int(1,12),late=int(24-ahead,23);
          if(!j)return ask(`Luna is ${ahead} hours ahead of Cove. Cove shows ${time(h)}. What hour does Luna show?`,'Hour on Luna',h+ahead,
            `Luna has the later clock. ${h} + ${ahead}`,
            flow('Move forward from Cove’s clock.',['Cove',time(h)],['Ahead',ahead+' h'],['Luna','?']));
          if(j===1)return ask(`Luna is ${ahead} hours ahead of Cove. A show starts at ${time(h+ahead)} on Luna. What hour is that on Cove?`,'Hour on Cove',h,
            `Undo the shift from Cove to Luna. ${h+ahead} − ${ahead}`,
            flow('Use the earlier clock for Cove.',['Cove','?'],['Ahead',ahead+' h'],['Luna',time(h+ahead)]));
          return ask(`Cove shows ${time(late)}. Luna is ${ahead} hours ahead and already on the next day. What hour does Luna show?`,'Hour on Luna',late+ahead-24,
            `Crossing midnight starts a new day. ${late} + ${ahead} − 24`,
            flow('Luna crosses midnight before Cove does.',['Cove',time(late)],['Ahead',ahead+' h'],['Luna','?']));
        },'Enter the hour only, from 0 to 23. Midnight is 0.'),
      lesson('Run two jobs at once',
        'Measure both finish times from the same starting point. A delayed job finishes after its delay plus its own duration. Choose the later finish before adding any shared final task.',
        k=>`One job takes 8 minutes. Another starts ${k} minutes late and takes 9 minutes. Both are done after ${k} + 9 = ${k+9} minutes.`,
        (int,j)=>{
          const a=int(18,42),b=int(12,32),d=int(4,14),last=int(6,19);
          if(!j)return ask(`Both crews meet for ${d} minutes, then start together. Lights take ${a} minutes and the stage takes ${b}. How long from the start of the meeting until both are ready?`,'Minutes',d+max(a,b),
            `The longer job takes ${max(a,b)} minutes. Add the meeting once. ${d} + ${max(a,b)}`,
            parallel(a,b,0,`After a ${d} minute meeting`));
          if(j===1)return ask(`Lights take ${a} minutes. Stage setup starts ${d} minutes later and takes ${b} minutes. How many minutes apart do the crews finish?`,'Minutes apart',abs(a-b-d),
            `Stage setup finishes at minute ${d} + ${b} = ${b+d}. Compare the two finish times. ${max(a,b+d)} − ${min(a,b+d)}`,
            parallel(a,b,d,`Stage starts ${d} min later`));
          return ask(`Lights take ${a} minutes. Stage setup starts ${d} minutes later and takes ${b}. Then both crews rehearse together for ${last} minutes. How long from the first start to the end?`,'Minutes',max(a,b+d)+last,
            `The crews finish at minutes ${a} and ${d+b}. Start rehearsal at the later time. ${max(a,b+d)} + ${last}`,
            parallel(a,b,d,`Stage delay ${d} min, then ${last} min rehearsal`));
        })
    ]
  };


  function stampPack(s){
    const [count,price,tag]=this.data,c=s.colors;
    for(let i=0;i<count;i++){
      const z=i*.095;
      s.box([-1.6,-1,z],[1.6,1,z+.08],{color:i%2?c.blue:c.teal,stroke:c.slate,strokeAlpha:.4});
    }
    const base=count*.095;
    disc(s,0,0,base,.7,.05,'amber');
    const ray=i=>{const r=i%2?.26:.57,t=PI/2+i*PI/5;return [r*cos(t),r*sin(t),base+.13]};
    for(let i=0;i<10;i++)s.polygon([[0,0,base+.13],ray(i),ray(i+1)],{color:c.ivory,bias:1,shade:false});
    note(s,[-1.3,-.8,base+.1],count+' cards','cyan',-34,9);
    note(s,[1.45,0,base],price,'amber',4,-6);
    note(s,[-.2,.75,base],tag,'lime',-20,-12);
  }
  const packView=(n,price,tag)=>solid('Souvenir cards','The price tag covers the whole stack of cards.',stampPack,[n,price,tag],{pitch:.58});
  routes.market={
    name:'Market math',
    brief:'Spend festival tokens at the moon market. Compare souvenir packs, spot the best offer and share the stall fee.',
    goal:'Compare prices fairly, combine discounts in order and choose packs or singles.',
    lessons:[
      lesson('Compare card packs',
        'The unit price is the cost of one item. Divide each pack’s price by its own item count. For a fair comparison, use the same number of items at both stalls.',
        k=>`A pack of ${k} costs ${5*k} tokens. That is ${5*k} ÷ ${k} = 5 each. For ${k+4} cards at that rate, pay 5 × ${k+4} = ${5*(k+4)} tokens.`,
        (int,j)=>{
          const n=int(4,12),a=int(3,14),d=int(2,11),m=n+int(1,7),target=n+int(1,9);
          if(!j)return ask(`A pack of ${n} space cards costs ${a*n} tokens. How much is that per card?`,'Tokens per card',a,
            `Share the cost equally across the cards. ${a*n} ÷ ${n}`,packView(n,`${a*n} tokens`,'? each'));
          if(j===1)return ask(`A stall sells ${n} cards for ${a*n} tokens. Another sells ${m} for ${(a+d)*m}. By how many tokens per card is the second more expensive?`,'Extra per card',d,
            `First stall is ${a*n} ÷ ${n} = ${a} each. Second is ${(a+d)*m} ÷ ${m} = ${a+d} each. Difference is ${a+d} − ${a}`,
            table('Find the cost of one card in each row.',['Stall','Cards','Tokens','Each'],['First',n,n*a,'?'],['Second',m,(a+d)*m,'?']));
          return ask(`At the same unit price as a pack of ${n} cards for ${a*n} tokens, how many tokens would ${target} extra cards cost?`,'Cost of extras',target*a,
            `Use the pack’s per-card rate for each extra. ${a*n} ÷ ${n} × ${target}`,packView(n,`${a*n} tokens`,target+' more'));
        }),
      lesson('Read the sale sign',
        'The discount is a share of the original price. Divide its percentage by a hundred and multiply by the original. The price you pay is what remains.',
        k=>`A ${20*k} token badge is 25% off. The saving is ${5*k} tokens. Pay ${20*k} − ${5*k} = ${15*k} tokens.`,
        (int,j)=>{
          const price=20*int(4,18),p=5*int(2,12),off=price*p/100;
          if(!j)return ask(`A print costs ${price} tokens before a ${p}% discount. How many tokens does the discount save?`,'Saving (tokens)',off,
            `Apply the percentage to the original. ${price} × ${p} ÷ 100`,
            parts('Only the discounted share is a saving.',price+' tokens',[[p,p+'% off','amber'],[100-p,'Pay','cyan']]));
          if(j===1)return ask(`A banner originally costs ${price} tokens. It is ${p}% off. How many tokens do you pay?`,'Tokens paid',price-off,
            `Save ${price} × ${p} ÷ 100 = ${off}. The new price is ${price} − ${off}`,
            parts('The two parts together give the original price.',price+' tokens',[[p,p+'% off','amber'],[100-p,'Pay ?','cyan']]));
          return ask(`A poster falls from ${price} tokens to ${price-off}. What percent of the original price did you save?`,'Discount (%)',p,
            `Compare the saving with the original price. (${price} − ${price-off}) ÷ ${price} × 100`,
            columns('Measure the saving against the taller original price.',['Original','Sale'],[price,price-off]));
        }),
      lesson('Count the free badges',
        'For a buy-some, get-one-free offer, include the free badge when counting the size of each group. Only complete groups earn a free badge. Extras cost full price.',
        k=>`Buy ${k}, get one free. With ${4*(k+1)+1} badges you get four full groups and one extra. You pay for ${4*k} + 1 = ${4*k+1} badges.`,
        (int,j)=>{
          const buy=int(2,6),groups=int(2,12),r=int(1,buy),n=(buy+1)*groups+r,c=int(2,9);
          const spec=art('The offer repeats for each whole group, including its free badge.',105,
            many(buy+1,i=>{
              const step=270/(buy+1),x=27+step*(i+.5),color=i===buy?'lime':'cyan';
              return [ring(x,58,min(18,step*.38),color,.32),txt(x,58,i===buy?'Free':'Pay',color,12)];
            }),txt(162,94,'One group'),txt(162,14,n+' badges in the order'));
          if(!j)return ask(`Buy ${buy} badges and get one free, as often as you like. Your order has ${n} badges including freebies. How many are free?`,'Free badges',groups,
            `Groups have ${buy+1} badges each. ${n} = ${groups} × ${buy+1} + ${r}. Complete groups`,spec);
          if(j===1)return ask(`Take home ${n} badges in a repeating buy ${buy}, get one free offer. Including all the free ones in that count, how many do you pay for?`,'Paid badges',n-groups,
            `There are ${groups} complete groups of ${buy+1}. Each includes one free badge. ${n} − ${groups}`,spec);
          return ask(`Badges cost ${c} tokens each. Buy ${buy} and get one free, repeated for every full group. What do ${n} badges cost in total, including the free ones?`,'Tokens paid',(n-groups)*c,
            `The order has ${groups} free badges from groups of ${buy+1}. Pay for the others. (${n} − ${groups}) × ${c}`,spec);
        }),
      lesson('Stack two offers',
        'Apply each offer to the price showing at that step. A voucher subtracts a fixed amount. A discount takes a share of the current price. Keep the order on the sign.',
        k=>`Start at ${k*40+20}. A 20 token voucher leaves ${k*40}. Then 25% off leaves three quarters of that, or ${k*30} tokens.`,
        (int,j)=>{
          const n=20*int(10,22),voucher=20*int(1,4),p=5*int(2,10),rate=100-p,first=(n-voucher)*rate/100,second=n*rate/100-voucher;
          if(!j)return ask(`A jacket costs ${n} tokens. Apply a ${voucher} token voucher first, then ${p}% off the rest. What do you pay?`,'Tokens paid',first,
            `The voucher leaves ${n-voucher}. Keep ${rate}% of that. ${n-voucher} × ${rate} ÷ 100`,
            flow('Calculate the percentage after subtracting the voucher.',['Start',n],['Voucher','− '+voucher],['Sale',p+'% off'],['Pay','?']));
          if(j===1)return ask(`A bag costs ${n} tokens. Take ${p}% off the price first, then subtract a ${voucher} token voucher. What do you pay?`,'Tokens paid',second,
            `Keep ${rate}% of the full price, then use the voucher. ${n} × ${rate} ÷ 100 − ${voucher}`,
            flow('Subtract the voucher after the sale price is set.',['Start',n],['Sale',p+'% off'],['Voucher','− '+voucher],['Pay','?']));
          return ask(`A lamp costs ${n} tokens. You have ${p}% off and a ${voucher} token voucher. How many tokens cheaper is it to take the percentage off first instead of using the voucher first?`,'Difference (tokens)',first-second,
            `Percentage first costs ${n} × ${rate} ÷ 100 − ${voucher} = ${second}. Voucher first costs (${n} − ${voucher}) × ${rate} ÷ 100 = ${first}. Difference is ${first} − ${second}`,
            table('Trace the two prices from the same starting point.',['Price','First','Second','Pay'],[n,p+'% off','− '+voucher,'?'],[n,'− '+voucher,p+'% off','?']));
        }),
      lesson('Share a stall fee',
        'Set aside private extras before sharing the group charge. Split the shared cost equally. Then add each person’s own extras to their share.',
        k=>`${k} makers share a ${k*18} token stall. Each pays 18. A maker with ${k+5} more for a sign pays 18 + ${k+5} = ${k+23} tokens.`,
        (int,j)=>{
          const n=int(3,11),fee=int(8,29),a=int(4,22),b=int(4,20),total=n*fee+a+b;
          if(!j)return ask(`${n} makers split a stall fee of ${n*fee} tokens equally. How much does each maker pay?`,'Tokens each',fee,
            `Divide the shared fee by the number of makers. ${n*fee} ÷ ${n}`,
            table('Every maker contributes an equal share.',['Fee','Makers','Each'],[n*fee,n,'?']));
          if(j===1)return ask(`${n} makers share a ${n*fee} token stall equally. Mira also orders her own sign for ${a} tokens. What does Mira pay in all?`,'Mira’s tokens',fee+a,
            `Add the sign only to Mira’s share. ${n*fee} ÷ ${n} + ${a}`,
            flow('Only the stall charge gets split.',['Stall',n*fee],['Share','÷ '+n],['Sign','+ '+a],['Mira','?']));
          return ask(`A bill of ${total} tokens includes Mira’s ${a} token sign and Sol’s ${b} token banner. Split the rest equally among ${n} makers, including Mira and Sol. What does Mira owe?`,'Mira’s tokens',fee+a,
            `Remove both extras, split the rest, then restore Mira’s sign. (${total} − ${a} − ${b}) ÷ ${n} + ${a}`,
            parts('Only the shared part gets divided among the makers.',total+' tokens',[[a,'Mira '+a,'amber'],[n*fee,'Shared','cyan'],[b,'Sol '+b,'violet']]));
        }),
      lesson('Packs or singles?',
        'When packs cost less per piece, fill as many whole packs as fit the order. Compare buying the leftovers as singles with buying one more pack. Check whether extras are allowed.',
        k=>`A pack of five costs 8 tokens, singles cost 2 each. For ${k*5+1} pieces, ${k} packs and one single cost ${k} × 8 + 2 = ${k*8+2} tokens.`,
        (int,j)=>{
          const cap=int(4,11),unit=int(3,9),cost=unit*(cap-2)+int(1,unit-1),packs=int(2,9),r=int(1,cap-1),n=packs*cap+r;
          const spec=table('Compare the pack and single prices for the pieces you need.',['Option','Pieces','Tokens'],['Pack',cap,cost],['Single','one',unit]);
          if(!j)return ask(`A pack of ${cap} patches costs ${cost} tokens. Singles cost ${unit} each. How many tokens do you save by buying a pack instead of the same number of singles?`,'Saving (tokens)',cap*unit-cost,
            `Compare costs for the same number of patches. ${cap} × ${unit} − ${cost}`,spec);
          if(j===1)return ask(`You need exactly ${n} patches. Packs of ${cap} cost ${cost} tokens, and singles cost ${unit} each. What is the lowest cost with no extras?`,'Lowest cost',packs*cost+r*unit,
            `Packs cost less per patch, so use ${packs} full packs and ${units(r,'single')}. ${packs} × ${cost} + ${r} × ${unit}`,spec);
          return ask(`Get at least ${n} patches. Packs of ${cap} cost ${cost} tokens and singles cost ${unit} each. Extras are fine. What is the minimum cost in tokens?`,'Lowest cost',packs*cost+min(r*unit,cost),
            `${packs} packs leave ${r} to buy. Singles for that gap cost ${r*unit}, another pack costs ${cost}. Choose the lower price. ${packs} × ${cost} + ${min(r*unit,cost)}`,spec);
        })
    ]
  };


  // A theatre row shows the starting seat and spacing. Only the first seat
  // is marked, so a sample count or a later seat cannot be read off the model.
  function seats(s){
    const [first,gap]=this.data,c=s.colors,n=first+gap+2;
    for(let i=1;i<=n;i++){
      const tone=i===first?c.lime:c.teal;
      s.box([i-.38,-.4,0],[i+.38,.4,.18],{color:tone});
      s.box([i-.38,.3,.18],[i+.38,.48,.85],{color:tone});
      s.box([i-.3,-.26,-.42],[i+.3,.28,0],{color:c.slate});
    }
    s.arrow([first,-.55,-.1],[first+gap,-.55,-.1],{color:c.amber,width:3});
    note(s,[first,.4,.9],'Seat '+first,'lime',-16,-12);
    note(s,[first+gap/2,-.6,-.15],'Jump '+gap,'amber',-16,14);
  }
  routes.samples={
    name:'Surveys',
    brief:'Help the night market choose a shuttle route. Reach a fair mix of riders and find out what the silent votes could change.',
    goal:'Check who was invited, choose a sample and use replies to estimate what a town wants.',
    lessons:[
      lesson('Check the guest list',
        'Count people once, even if their names appear twice. Remove extra entries before comparing the invitation list with the whole group you meant to reach.',
        k=>`A list has ${20*k+4} names. Four are second copies. It reaches ${20*k+4} − 4 = ${20*k} people.`,
        (int,j)=>{
          const whole=10*int(12,48),missing=int(6,47),copies=int(3,19),count=whole-missing;
          if(!j)return ask(`All ${whole} residents can vote. The list reaches ${count} different residents. How many residents were left out?`,'Left out',missing,
            `Subtract the people reached from everyone eligible. ${whole} − ${count}`,
            table('Compare the whole group with the people reached.',['Eligible','Reached','Missing'],[whole,count,'?']));
          if(j===1)return ask(`A list has ${count+copies} entries. Exactly ${copies} residents appear twice, and everyone else listed appears once. How many different people are listed?`,'Different people',count,
            `Remove one extra copy for each repeated resident. ${count+copies} − ${copies}`,
            flow('A second entry for the same person adds no new voter.',['Entries',count+copies],['Extras',copies],['People','?']));
          return ask(`The town has ${whole} residents. A resident list has ${count+copies} entries, including ${copies} extra copies of names already listed. How many residents are missing?`,'Missing residents',missing,
            `Unique residents listed are ${count+copies} − ${copies} = ${count}. Missing residents are ${whole} − ${count}`,
            table('Count different residents before checking for gaps.',['Residents','Entries','Extra copies'],[whole,count+copies,copies]));
        }),
      lesson('Track the replies',
        'The response rate counts replies as a share of invitations. Include everyone invited in the denominator, even people who stayed silent.',
        k=>`Send ${k*20} invitations. With ${k*8} replies the response rate is 40%. The number still missing is ${k*20} − ${k*8} = ${k*12}.`,
        (int,j)=>{
          const n=20*int(5,22),p=5*int(4,17),r=n*p/100;
          if(!j)return ask(`${r} of ${n} invited riders reply. What is the response rate as a percentage?`,'Response rate (%)',p,
            `Divide replies by invitations. ${r} ÷ ${n} × 100`,
            table('Every invited rider belongs in the total.',['Replies','Invited','Rate'],[r,n,'?%']));
          if(j===1)return ask(`${p}% of ${n} invited riders replied. How many riders did not reply?`,'No reply',n-r,
            `There were ${p} × ${n} ÷ 100 = ${r} replies. Left unanswered are ${n} − ${r}`,
            parts('Replies and silence together account for everyone invited.',n+' invited',[[r,p+'% replied','cyan'],[n-r,'No reply ?','amber']]));
          const late=int(4,min(26,r-5));
          return ask(`A survey gets ${r-late} replies at first and ${late} more later. Together these are ${p}% of the invitations. How many invitations went out?`,'Invitations',n,
            `The combined replies cover ${p}% of all invitations. (${r-late} + ${late}) × 100 ÷ ${p}`,
            table('Include the late replies when you reconstruct the invitation count.',['First','Later','Final rate'],[r-late,late,p+'%']));
        }),
      lesson('Sample the theatre',
        'Start at the chosen seat and keep adding the same gap. To reach a later pick, count one fewer jumps than picks. Stop before you leave the row.',
        k=>`Start at seat 3 and jump 5 seats each time. Pick ${k+1} is ${k} jumps away. Its seat is 3 + ${k} × 5 = ${3+k*5}.`,
        (int,j)=>{
          const gap=int(3,9),start=int(1,gap),n=int(4,13),end=start+(n-1)*gap,tail=int(0,gap-1);
          const spec=solid('Front of the row','The arrow marks one jump from the starting seat.',seats,[start,gap],{pitch:.58,yaw:-1.44});
          if(!j)return ask(`Begin at seat ${start}. Move ahead by ${gap} seat numbers each time. What seat number is pick ${n}, counting the start as the first pick?`,'Seat number',end,
            `Make ${n-1} jumps from the starting seat. ${start} + (${n} − 1) × ${gap}`,spec);
          if(j===1)return ask(`A survey starts at seat ${start} and jumps ${gap} seats each time. Seat ${end} is chosen. Which pick number is it, counting the start as first?`,'Pick number',n,
            `Count jumps and include the first pick. (${end} − ${start}) ÷ ${gap} + 1`,spec);
          return ask(`A row ends at seat ${end+tail}. Start at seat ${start} and advance by ${gap} numbers each time. How many seats can you pick without leaving the row?`,'Seats picked',n,
            `After ${n-1} jumps you reach ${end}. Another jump reaches ${end+gap}, past the end. Pick count is ${n-1} + 1`,spec);
        }),
      lesson('Represent each district',
        'A district’s share of a proportional sample matches its share of the town. Find its fraction of residents and apply that fraction to the sample size.',
        k=>`One district has a quarter of all riders. In a sample of ${k*40}, set aside ${k*40} ÷ 4 = ${k*10} places for that district.`,
        (int,j)=>{
          const p=5*int(3,16),n=20*int(3,15),t=100*int(10,36),a=p*t/100,b=n*p/100;
          if(!j)return ask(`The hill district has ${p}% of the town. In a proportional survey of ${n} people, how many should come from the hill?`,'Hill residents',b,
            `Give the hill the same percentage of the sample. ${p} × ${n} ÷ 100`,
            table('The hill’s percentage stays the same in town and sample.',['Group','Hill share','Hill places'],['Survey of '+n,p+'%','?']));
          if(j===1)return ask(`The docks have ${a} of the town’s ${t} residents. How many of ${n} survey places should go to the docks to match that share?`,'Dock residents',b,
            `Use the fraction of the town living at the docks. ${a} ÷ ${t} × ${n}`,
            table('The fraction at the docks should match in both rows.',['Group','Docks','Total'],['Town',a,t],['Survey','?',n]));
          return ask(`The hill has ${a} of ${t} residents. A proportional sample includes ${b} hill residents. How many people from outside the hill should it include?`,'Other residents',n-b,
            `The whole sample is ${b} × ${t} ÷ ${a} = ${n}. Set aside the hill. ${n} − ${b}`,
            table('Keep the number of other residents in proportion to the hill group.',['Group','Hill','All'],['Town',a,t],['Sample',b,'?']));
        }),
      lesson('Bound the silent votes',
        'For the smallest possible yes count, give every missing vote to no. For the largest, give them all to yes. Divide by everyone eligible to get the bounds as percentages.',
        k=>`Among 40 people, ${k*5} voted yes and 8 have not voted yet. The largest possible yes count is ${k*5} + 8 = ${k*5+8}.`,
        (int,j)=>{
          const n=20*int(4,16),yes=n*int(3,10)/20,absent=n*int(2,8)/20,no=n-yes-absent;
          if(!j)return ask(`${yes} people have voted yes, ${no} voted no and ${absent} still have one vote each. What is the largest possible final yes count?`,'Most yes votes',yes+absent,
            `Suppose every remaining voter chooses yes. ${yes} + ${absent}`,
            parts('The undecided group can still join either side.','All voters',[[yes,yes+' yes','cyan'],[no,no+' no','violet'],[absent,absent+' left','amber']]));
          if(j===1)return ask(`All ${n} riders will vote. There are ${yes} yes votes so far with ${absent} votes left. What is the smallest possible final yes percentage?`,'Minimum yes (%)',100*yes/n,
            `Assume no more yes votes. ${yes} ÷ ${n} × 100`,
            table('The yes count cannot fall below the votes already cast.',['Total voters','Yes now','Votes left'],[n,yes,absent]));
          return ask(`${n} riders will vote. Of the ${n-absent} votes in, ${yes} are yes. What is the largest possible final yes percentage?`,'Maximum yes (%)',100*(yes+absent)/n,
            `All ${absent} remaining votes could be yes. (${yes} + ${n} − ${n-absent}) ÷ ${n} × 100`,
            table('First work out how many votes are still available.',['All riders','Votes in','Yes so far'],[n,n-absent,yes]));
        }),
      lesson('Estimate shuttle demand',
        'Use a random sample’s yes fraction to estimate how many people in the whole group want a shuttle. For separate neighborhoods, make a separate estimate for each, then add.',
        k=>`In a sample, ${k} out of 10 want a late ride. For 700 riders the estimate is ${k} ÷ 10 × 700 = ${k*70}. A new sample could give a different result.`,
        (int,j)=>{
          const count=int(4,18),a=100*int(5,21),b=100*int(4,13),k=int(2,9);
          if(!j)return ask(`In a random sample, ${count} of 20 riders want a night shuttle. Estimate how many of ${a} riders want one.`,'Estimated riders',a*count/20,
            `Project the sample share to the whole group. ${count} ÷ 20 × ${a}`,
            table('Apply the share from the random sample to all riders.',['Group','Want one','Total'],['Sample',count,20],['All','?',a]));
          if(j===1)return ask(`Of 20 randomly chosen riders, ${count} do not want a night shuttle. Estimate how many of all ${a} riders do want one. Everyone answers yes or no.`,'Estimated yes',a*(20-count)/20,
            `Estimate the yes share using the other riders. (20 − ${count}) ÷ 20 × ${a}`,
            table('Use the riders who answered yes for the projection.',['No','Sample','All riders'],[count,20,a]));
          return ask(`In random samples, ${count} of 20 hill riders and ${k} of 10 dock riders want a shuttle. Estimate total demand among ${a} hill riders and ${b} dock riders.`,'Estimated riders',a*count/20+b*k/10,
            `Estimate each group separately. ${count} ÷ 20 × ${a} + ${k} ÷ 10 × ${b}`,
            table('Match each sample to its own neighborhood.',['District','Sample yes','Riders'],['Hill',count+' of 20',a],['Docks',k+' of 10',b]));
        })
    ]
  };


  function crowd(s){
    const [counts,keep]=this.data,c=s.colors;
    counts.forEach((a,i)=>{
      const x=(i-(counts.length-1)/2)*1.5,h=2.4*a/max(...counts),live=i>=counts.length-keep;
      s.box([x-.55,-.52,0],[x+.55,.52,h],{color:live?c.cyan:c.slate,stroke:c.ivory,strokeAlpha:.3});
      note(s,[x,0,h],a,live?'cyan':'text',-10,-12);
    });
    const x=(counts.length-1)/2*1.5;
    s.line([x-(keep-1)*1.5-.55,-.78,0],[x+.55,-.78,0],{color:c.lime,width:3});
  }
  function rangeBand(lo,mid,hi,margin){
    return art('The center is the same distance from both ends of the forecast.',103,
      rect(35,37,254,22,'cyan',.23),line(35,32,35,66,'cyan'),line(289,32,289,66,'cyan'),
      line(162,30,162,69,'amber',3),txt(35,14,lo),txt(162,14,mid,'amber'),txt(289,14,hi),
      txt(98,85,margin,'cyan'),txt(226,85,margin,'cyan'));
  }
  function trend(a,b,step,ahead){
    const left=24,right=56;
    return art('Carry the change per step forward from the latest count.',115,
      arrow(38,left,162,right,'cyan'),dot(38,left,5),dot(162,right,5),
      line(176,60,275,85,'muted',2,{dash:true}),ring(289,89,14,'lime'),txt(289,89,'?'),
      txt(38,left+24,a),txt(162,right+24,b),txt(96,10,step,'cyan'),txt(245,10,ahead,'amber'));
  }
  routes.forecast={
    name:'Forecasts',
    brief:'Predict attendance at the floating fair. Test your forecasts against the gate counts and decide which patterns to trust.',
    goal:'Build simple forecasts and check how often past predictions matched real events.',
    lessons:[
      lesson('Measure a prediction error',
        'An absolute error is the distance from a prediction to the actual count. Subtract the smaller count from the larger. For a mean absolute error, average these distances.',
        k=>`We expected 70 guests. ${70+8*k} arrived. The error is ${70+8*k} − 70 = ${8*k} guests.`,
        (int,j)=>{
          const a=int(50,125),b=int(5,36),c=int(5,42),d=int(50,140);
          if(!j)return ask(`We expected ${a} visitors. The gate recorded ${a+b}. What is the size of the prediction error?`,'Error (visitors)',b,
            `Measure how far the count lies above the forecast. ${a+b} − ${a}`,
            columns('The gap in height is the size of the error.',['Forecast','Actual'],[a,a+b]));
          if(j===1)return ask(`Forecasts for two days were ${a+b} and ${d}. Actual counts were ${a} and ${d+c}, in that order. What was the mean absolute error?`,'Mean absolute error',(b+c)/2,
            `Errors are ${a+b} − ${a} = ${b} and ${d+c} − ${d} = ${c}. Average both distances. (${b} + ${c}) ÷ 2`,
            table('Compare each prediction to the matching day, then average the gaps.',['Day','Forecast','Actual'],['Early',a+b,a],['Later',d,d+c]));
          return ask(`Two crews predict ${a-b} and ${a+c} guests. Exactly ${a} arrive. How far apart are the sizes of the two prediction errors?`,'Error gap',abs(b-c),
            `The misses are ${a} − ${a-b} = ${b} and ${a+c} − ${a} = ${c}. Subtract smaller from larger. ${max(b,c)} − ${min(b,c)}`,
            columns('Compare each crew with the actual count in the middle.',['Crew A','Actual','Crew B'],[a-b,a,a+c]));
        }),
      lesson('Slide the window',
        'A moving average uses only the latest few counts. Each time you add a new count, drop the oldest. Multiply an average by its window size to recover a missing total.',
        k=>`For the last two days, 30 and ${k*20} riders came. The next prediction is (30 + ${k*20}) ÷ 2 = ${15+10*k} riders.`,
        (int,j)=>{
          const a=3*int(8,38),b=3*int(8,38),c=3*int(8,38),old=3*int(8,36),avg=(a+b+c)/3;
          const view=values=>solid('Daily visitor counts','Average only the bars above the green mark.',crowd,[values,3],{yaw:-1.4,pitch:.38});
          if(!j)return ask(`The last three days had ${a}, ${b} and ${c} guests. Predict the next day using their mean.`,'Predicted guests',avg,
            `Add the three gate counts and share equally. (${a} + ${b} + ${c}) ÷ 3`,view([a,b,c]));
          if(j===1)return ask(`Daily counts from oldest to newest were ${old}, ${a}, ${b}, ${c}. Predict tomorrow using the latest three days only.`,'Predicted guests',avg,
            `Drop the oldest count, ${old}. Average the other three. (${a} + ${b} + ${c}) ÷ 3`,view([old,a,b,c]));
          return ask(`The three-day average predicts ${avg} visitors. The two newest counts were ${b} and ${c}. What was the oldest count used?`,'Oldest count',a,
            `Recover the total, then remove the known days. ${avg} × 3 − ${b} − ${c}`,
            table('A missing entry still contributes to the average.',['Oldest','Next','Latest','Mean'],['?',b,c,avg]));
        }),
      lesson('Follow a steady trend',
        'Find the change between readings and divide by the time between them. If that change continues, add or subtract it once per future step. This is an assumption about the pattern.',
        k=>`The line grows from 12 to 18 in an hour. If that pace continues for ${k} more hours, expect 18 + ${k} × 6 = ${18+k*6} people.`,
        (int,j)=>{
          const a=int(24,94),step=int(3,17),d=int(2,7),n=int(2,8);
          if(!j)return ask(`The line grows from ${a} people to ${a+step} in one hour. If that pace continues, how many people will be in line one hour later?`,'People',a+2*step,
            `The hourly change is ${a+step} − ${a} = ${step}. Add it once more. ${a+step} + ${step}`,
            trend(a,a+step,'One hour','Another hour'));
          if(j===1)return ask(`A line grows from ${a} to ${a+d*step} riders in ${d} hours. At the same steady rate, how many riders will be in line ${n} hours after the last count?`,'Riders',a+(d+n)*step,
            `Per hour the change is (${a+d*step} − ${a}) ÷ ${d} = ${step}. Continue from the last count. ${a+d*step} + ${n} × ${step}`,
            trend(a,a+d*step,d+' hours',n+' more hours'));
          const start=a+(d+n)*step,last=a+n*step;
          return ask(`A crowd shrinks from ${start} to ${last} in ${d} hours. At that steady pace, how many more hours until the crowd reaches ${a}?`,'More hours',n,
            `It shrinks by (${start} − ${last}) ÷ ${d} = ${step} per hour. The remaining gap takes (${last} − ${a}) ÷ ${step}`,
            table('Use the drop per hour to turn the remaining drop into time.',['Start','After '+d+' h','Target'],[start,last,a]));
        }),
      lesson('Read a forecast range',
        'A margin is a distance on either side of a prediction. Subtract it for the low end and add it for the high end. The entire range spans two margins.',
        k=>`A prediction of 80 with a margin of ${k*5} spans from ${80-k*5} to ${80+k*5}. Its width is 2 × ${k*5} = ${k*10}.`,
        (int,j)=>{
          const a=int(66,183),m=int(7,46),x=int(3,33);
          if(!j)return ask(`The forecast is ${a} visitors with a margin of ${m} either way. What is the low end of the range?`,'Low end',a-m,
            `Step down from the prediction. ${a} − ${m}`,rangeBand('?',a,'?',m));
          if(j===1)return ask(`A forecast range goes from ${a-m} to ${a+m} visitors. What is the margin on either side of the midpoint?`,'Margin',m,
            `Split the whole spread into two equal parts. (${a+m} − ${a-m}) ÷ 2`,rangeBand(a-m,'Middle',a+m,'?'));
          return ask(`The prediction is ${a} visitors with a margin of ${m} either way. If ${a+m+x} arrive, how many above the high end is that?`,'Above range',x,
            `The range reaches ${a} + ${m} = ${a+m}. Compare the actual count to that upper end. ${a+m+x} − ${a+m}`,
            rangeBand('Low',a,'High',m));
        }),
      lesson('Check the chances',
        'A well calibrated forecast should match the event rate over many similar predictions. Compare how often it happened with the stated chance. A small group can still differ by luck.',
        k=>`On 20 days rated 50%, the fair sold out ${k+10} times. The observed rate was ${(k+10)*5}%. Its gap above 50% was ${5*k} percentage points.`,
        (int,j)=>{
          const n=20*int(2,12),p=5*int(2,10),d=5*int(1,9),actual=(p+d)*n/100;
          if(!j)return ask(`On ${n} days with a ${p}% sellout forecast, the fair sold out ${actual} times. What percentage of those days actually sold out?`,'Observed rate (%)',p+d,
            `Use the events counted, regardless of the prediction. ${actual} ÷ ${n} × 100`,
            table('Check the recorded outcome across days with the same prediction.',['Forecast','Days','Sold out'],[p+'%',n,actual]));
          if(j===1)return ask(`A ${p}% sellout forecast was made on ${n} days. There were ${actual} sellouts. How many percentage points higher was the observed rate?`,'Percentage points',d,
            `Observed rate is ${actual} ÷ ${n} × 100 = ${p+d}%. Subtract the forecast. ${p+d} − ${p}`,
            table('The difference between two percentages is in percentage points.',['Expected','Observed','Gap'],[p+'%',actual+' of '+n,'?']));
          const add=20*int(1,5),target=p*(n+add)/100,had=p*n/100-int(1,min(4,p*n/100));
          return ask(`On ${n} days rated ${p}%, there were ${had} sellouts. In ${add} more days with that rating, how many sellouts would bring the combined rate to exactly ${p}%?`,'New sellouts',target-had,
            `To match the rating, the total needs (${n} + ${add}) × ${p} ÷ 100 = ${target} sellouts. Still needed are ${target} − ${had}`,
            table('Match the forecast across all the days in both groups.',['Period','Days','Sellouts'],['First',n,had],['Next',add,'?']));
        }),
      lesson('Blend predictions',
        'A weight tells you how many votes a prediction gets. Multiply each estimate by its weight and add. Divide by the total weight. The result lies between the two predictions.',
        k=>`A forecast of 60 gets one vote. A forecast of 90 gets ${k} votes. That gives (60 + ${k} × 90) ÷ ${k+1} = ${(60+k*90)/(k+1)}.`,
        (int,j)=>{
          const a=int(24,98),x=int(2,7),y=int(2,7),step=int(2,14),b=a+(x+y)*step;
          const spec=table('Multiply each forecast by the votes in its own row.',['Crew','Forecast','Votes'],['West',a,x],['East',j===2?'?':b,y]);
          if(!j)return ask(`Average two crowd forecasts, ${a} and ${a+2*step}, giving each one vote. How many guests do you predict?`,'Guests',a+step,
            `Equal weights give the ordinary mean. (${a} + ${a+2*step}) ÷ 2`,
            columns('Each crew has an equal say.',['West','East'],[a,a+2*step]));
          if(j===1)return ask(`West predicts ${a} guests with ${x} votes. East predicts ${b} with ${y} votes. What is the weighted average?`,'Guests',a+y*step,
            `Sum the votes’ predictions and divide by all votes. (${a} × ${x} + ${b} × ${y}) ÷ (${x} + ${y})`,spec);
          return ask(`The weighted average is ${a+y*step}. West predicts ${a} with ${x} votes. East has ${y} votes. What did East predict?`,'East forecast',b,
            `Rebuild the weighted total, remove West, then split East’s votes. (${a+y*step} × (${x} + ${y}) − ${a} × ${x}) ÷ ${y}`,spec);
        })
    ]
  };


  function prizeWheel(s){
    const [n,wins,target]=this.data,c=s.colors;
    disc(s,0,0,-.27,2,.27,'slate',1,false);
    for(let i=0;i<n;i++){
      const p=j=>[2*cos(tau*(i+j)/n),2*sin(tau*(i+j)/n),.05];
      const tone=wins==null?c.teal:i<wins?c.amber:c.blue;
      s.polygon([[0,0,.05],p(0),p(.5),p(1)],{color:tone,stroke:c.slate,strokeAlpha:.85});
      s.line([0,0,.08],p(0),{color:c.ivory,segments:1,width:1,bias:.26});
    }
    disc(s,0,0,.1,.28,.25,'ivory');
    note(s,[-1.68,-1,.22],n+' slots','text',-17,11);
    note(s,[1.35,.98,.18],(wins??'?')+' gold','amber',0,-11);
    if(target)note(s,[-1,.9,.22],target+'% goal','lime',-32,-5);
  }
  function paths(say,one,two,want){
    return art(say,124,
      dot(17,58,5,'cyan'),arrow(23,62,124,104,'cyan'),arrow(23,55,124,31,'amber'),
      txt(69,101,one,'cyan'),txt(66,26,'Miss','amber'),txt(169,105,'Win now','cyan'),txt(162,31,'Retry','amber'),
      arrow(194,36,269,76,'cyan'),arrow(194,28,269,11,'muted'),txt(223,77,two,'cyan'),txt(295,79,'Win'),txt(296,12,'Miss'),txt(255,111,want));
  }
  function streak(first,step,len,next){
    return art('A miss resets the next reward to its starting value.',99,
      rect(12,50,80,33),txt(52,66,first+' pts','cyan'),arrow(96,66,140,66,'amber'),
      txt(118,88,'+'+step,'amber',12),rect(146,50,72,33,'amber'),txt(182,66,'Next'),
      line(220,66,266,66,'muted',2,{dash:true}),ring(287,66,17,'lime'),txt(287,66,'?'),
      txt(162,19,next?`${len} hits, a miss, then ${next} hits`:`${len} hits in a row`));
  }
  routes.arcade={
    name:'Game design',
    brief:'Design the moon arcade. Tune a prize wheel, invent a second chance round and make each hit in a streak worth more.',
    goal:'Count equally likely outcomes, adjust chances after a draw and trace game rewards.',
    lessons:[
      lesson('Spin the prize wheel',
        'On a fair wheel with equal slices, divide the winning slices by all slices. Multiply by a hundred for a percentage. Repainting slices changes how many win while the total stays fixed.',
        k=>`A wheel with 10 equal slices has ${k} gold slices. A fair spin lands on gold with chance ${k} ÷ 10 × 100 = ${k*10}%.`,
        (int,j)=>{
          const n=20,a=int(3,14),b=int(1,n-a-1);
          const spec=solid('Prize wheel','Each equal slice gets the same chance on a fair spin.',prizeWheel,[n,j===1?null:a,j===1?5*a:null],{pitch:.9});
          if(!j)return ask(`A fair wheel has ${n} equal slices. Gold covers ${a} slices. What is the chance of gold in percent?`,'Gold chance (%)',5*a,
            `Count favorable slices over all slices. ${a} ÷ ${n} × 100`,spec);
          if(j===1)return ask(`A fair wheel has ${n} equal slices. How many should be gold for a ${5*a}% chance of gold?`,'Gold slices',a,
            `Take the target share of the wheel. ${n} × ${5*a} ÷ 100`,spec);
          return ask(`A fair wheel has ${a} gold slices among ${n} equal slices. Paint ${b} more gold. What is the new percentage chance of gold?`,'New chance (%)',5*(a+b),
            `The total slice count stays the same. (${a} + ${b}) ÷ ${n} × 100`,{...spec,say:'The wheel shows the colors before you repaint it.'});
        }),
      lesson('Print a prize batch',
        'The winning share is the number of winning tickets divided by the size of the batch. Changing an existing ticket keeps the batch size fixed. Printing extras changes it.',
        k=>`For a 20% winning share in ${k*50} tickets, make ${k*50} × 20 ÷ 100 = ${k*10} winning tickets.`,
        (int,j)=>{
          const n=20*int(5,24),p=5*int(2,13),need=n*p/100,have=int(2,need-1);
          if(!j)return ask(`A fair draw uses ${n} tickets. We want ${p}% to win. How many winning tickets should be in the batch?`,'Winning tickets',need,
            `Use the target fraction of the batch. ${n} × ${p} ÷ 100`,
            table('The target applies to every ticket in the batch.',['All tickets','Prize rate','Winners'],[n,p+'%','?']));
          if(j===1)return ask(`Our ${n} tickets already include ${have} winners. How many losing tickets must we mark as winners to reach ${p}% winners?`,'Tickets to change',need-have,
            `The batch needs ${n} × ${p} ÷ 100 = ${need} winners. Convert ${need} − ${have}`,
            flow('The total stays fixed when you change the marks.',['Tickets',n],['Win now',have],['Target',p+'%']));
          const extra=int(6,n-need-1);
          return ask(`There are ${need} winning tickets in a batch of ${n-extra}. We print only losing tickets until exactly ${p}% of the batch wins. How many do we print?`,'New losing tickets',extra,
            `Keep the winners fixed. The final total is ${need} × 100 ÷ ${p} = ${n}. Add ${n} − ${n-extra}`,
            table('The number of winners stays the same as you print more tickets.',['Batch','Winners','Total'],['Before',need,n-extra],['At '+p+'%',need,'?']));
        }),
      lesson('Draw without returning',
        'After a draw, subtract every token taken from the total. Subtract only the gold tokens taken from the gold count. Use the remaining counts for the next fair draw.',
        k=>`Of 11 tokens, ${k+1} are gold. Remove one gold. The next draw has ${k} gold among 10, so its chance is ${k*10}%.`,
        (int,j)=>{
          const a=int(3,17),removed=int(2,7),other=int(2,8),gold=a+removed,total=20+removed+other;
          if(!j)return ask(`A bag has 21 tokens including ${a+1} gold. You draw one gold and keep it. What is the percent chance the next random token is gold?`,'Gold chance (%)',5*a,
            `One gold and one token leave the counts. (${a+1} − 1) ÷ (21 − 1) × 100`,
            table('The gold token you drew leaves both counts.',['Bag','Gold','All'],['Before',a+1,21],['Taken','one','one']));
          if(j===1)return ask(`A bag has 21 tokens including ${a} gold. You draw one blue token and keep it. What is the percent chance of gold on the next random draw?`,'Gold chance (%)',5*a,
            `Gold stays in the bag, while the total shrinks. ${a} ÷ (21 − 1) × 100`,
            table('Drawing a blue token leaves every gold token inside.',['Bag','Gold','All'],['Before',a,21],['Taken','none','one']));
          return ask(`A bag has ${total} tokens including ${gold} gold. Remove ${removed} gold and ${other} blue tokens. What is the percent chance of gold on the next random draw?`,'Gold chance (%)',5*a,
            `Adjust the two counts separately. (${gold} − ${removed}) ÷ (${total} − ${removed} − ${other}) × 100`,
            table('Every removed token leaves the total. Only removed gold affects gold.',['Token','In bag','Removed'],['Gold',gold,removed],['Blue','—',other],['All',total,'?']));
        }),
      lesson('Pair two dice',
        'A red roll and a blue roll make an ordered pair. For each possible red value, subtract it from the target sum. Keep the pair if the blue value is on the die. Count the valid pairs.',
        k=>`On ordinary dice, a sum of ${k+2} allows red to show any value from 1 through ${k+1}. Each red value has one blue partner. That gives ${k+1} pairs.`,
        (int,j)=>{
          const n=int(5,12),low=int(3,n+1),high=int(n+2,2*n),p=int(3,10),u=int(13,19);
          const spec=(faces,want)=>flow('Pick a red face and check whether the required blue face exists.',['Red','1 to '+faces],['Blue','1 to '+faces],['Sum',want]);
          if(!j)return ask(`Red and blue dice each show numbers from 1 to ${n}. How many ordered pairs sum to ${low}?`,'Ordered pairs',low-1,
            `Red can run from 1 through ${low-1}. Each red value has exactly one blue partner. ${low} − 1`,spec(n,low));
          if(j===1)return ask(`Red and blue dice each show numbers from 1 to ${n}. How many ordered pairs reach the high sum ${high}?`,'Ordered pairs',2*n+1-high,
            `Blue cannot exceed ${n}, so red must be at least ${high} − ${n} = ${high-n}. Count through ${n}, including both ends. ${n} − ${high-n} + 1`,spec(n,high));
          return ask(`Two independent fair dice, red and blue, each show 1 through 10. What percent chance is there that the sum is ${p} or ${u}?`,'Chance (%)',p-1+21-u,
            `Red can show 1 through ${p-1} for one sum and ${u-10} through 10 for the other. With 100 equally likely pairs, the percentage is ${p-1} + ${21-u}`,
            spec(10,p+' or '+u));
        }),
      lesson('Offer another try',
        'Only players who miss at first can win on the retry. Multiply the first miss rate by the retry win rate, then add the first win rate. Use decimals for rates you multiply.',
        k=>`Of 100 players, 50 win right away. If the remaining 50 win ${k*10}% of their retries, that adds ${k*5} winners. Together that makes ${50+5*k} winners.`,
        (int,j)=>{
          const p=10*int(1,8),q=10*int(1,9),n=100*int(1,8),first=n*p/100,rest=n-first;
          if(!j)return ask(`${n} players enter. Exactly ${p}% win at once. Everyone else retries once. How many players retry?`,'Players retrying',rest,
            `Only the players who missed come back. ${n} − ${n} × ${p} ÷ 100`,
            table('A player who wins immediately leaves the game.',['Players','Win now','Retry'],[n,p+'%','?']));
          if(j===1)return ask(`${n} players enter. Exactly ${p}% win at once. Of the rest, ${q}% win on the retry. How many win on the retry alone?`,'Retry winners',rest*q/100,
            `There are ${n} − ${first} = ${rest} players left. Retry winners are ${rest} × ${q} ÷ 100`,
            paths('Only the branch after a miss leads to the retry.',p+'%',q+'%',n+' play'));
          return ask(`A player has a ${p}% chance to win at once. After a miss the player gets one retry with a ${q}% win chance. What is the percent chance of winning overall?`,'Overall chance (%)',p+(100-p)*q/100,
            `A first miss has chance ${100-p}%. Add the two routes to a win. ${p} + ${100-p} × ${q} ÷ 100`,
            paths('The two winning paths cannot both happen to the same player.',p+'%',q+'%','Both paths'));
        }),
      lesson('Score a streak',
        'Write the first reward, then add the bonus for each hit after it. To find all points, add the rewards. A miss earns nothing and resets the next hit to the first reward.',
        k=>`Start with ${k} points and add 2 per hit in a streak. Three hits earn ${k} + ${k+2} + ${k+4} = ${3*k+6} points.`,
        (int,j)=>{
          const a=int(3,14),step=int(2,7),n=int(3,7),m=int(2,5);
          const hits=k=>many(k,i=>a+i*step),points=hits(n);
          if(!j)return ask(`The first hit earns ${a} points. Each next hit in a streak earns ${step} more. How many points does hit number ${n} alone earn?`,'Points for that hit',points[n-1],
            `Only hits after the first add a bonus. ${a} + (${n} − 1) × ${step}`,
            streak(a,step,n));
          if(j===1)return ask(`The first hit earns ${a} points and each following hit earns ${step} more. How many points in total for ${n} hits in a row?`,'Streak total',sum(points),
            `Add the reward for every hit. ${points.join(' + ')}`,streak(a,step,n));
          return ask(`Start at ${a} points per hit and add ${step} more each hit. A miss scores zero and resets the reward. What do ${n} hits, a miss, then ${m} hits earn in all?`,'Total points',sum(points)+sum(hits(m)),
            `The second streak starts at ${a} again. (${points.join(' + ')}) + (${hits(m).join(' + ')})`,streak(a,step,n,m));
        })
    ]
  };


  function gauge(s){
    const [target,room,reading]=this.data,c=s.colors,w=4,h=.9,band=room/target*w;
    s.box([-.4,-.6,0],[w+.6,.6,.16],{color:c.slate});
    s.box([0,-.52,.16],[w,.52,h],{color:c.blue,stroke:c.ivory});
    for(const x of [w-band,w+band]){
      s.line([x,-.68,1],[x,.68,1],{color:c.amber,width:3});
      s.line([x,-.68,.2],[x,-.68,1],{color:c.amber,width:2});
    }
    s.line([0,-.8,.12],[w,-.8,.12],{color:c.lime,width:2.5});
    note(s,[2,-.8,0],target+' mm target','lime',-34,13);
    note(s,[4,.4,1.18],'± '+room+' mm','amber',-18,-8);
    if(reading)note(s,[1,.4,1.18],reading+' mm test','cyan',-28,-8);
  }
  function markers(say,a,b,c,d){
    const data=[a,b,c,d];
    return art(say,126,data.map((m,i)=>{
      const y=105-i*28,w=m*230/max(...data),tone=['cyan','violet','amber','cyan'][i];
      return [rect(16,y-8,w,16,tone,.45),line(16,y-10,16,y+10,'ink'),txt(284,y,m+' mm',tone)];
    }));
  }
  routes.quality={
    name:'Quality checks',
    brief:'Run a toy workshop with a fussy printer. Check parts, track flaws and catch a ruler that reads too high.',
    goal:'Use tolerances and spot checks to test whether a batch meets a target.',
    lessons:[
      lesson('Fit a model part',
        'A tolerance is the allowed distance from the target. The smallest and largest permitted sizes are the target minus and plus that amount. Both endpoints pass.',
        k=>`A tile should measure 45 mm, within ${k} mm either way. The largest accepted size is 45 + ${k} = ${45+k} mm.`,
        (int,j)=>{
          const n=int(50,95),a=int(3,7),over=int(2,13),test=n+a+over;
          const spec=solid('Allowed sizes','The gold lines mark the two limits for a target piece.',gauge,[n,a,j===2?test:null],{pitch:.6});
          if(!j)return ask(`A model part should be ${n} mm long, within ${a} mm of target. What is the shortest acceptable length?`,'Shortest (mm)',n-a,
            `Step down from the target by the tolerance. ${n} − ${a}`,spec);
          if(j===1)return ask(`The target is ${n} mm and the tolerance is ${a} mm either way. What is the longest acceptable part?`,'Longest (mm)',n+a,
            `Step up from the target by the tolerance. ${n} + ${a}`,spec);
          return ask(`A part should measure ${n} mm, with ${a} mm allowed either way. A test part measures ${test} mm. How many millimeters must we trim to reach the upper limit?`,'Trim (mm)',over,
            `The upper limit is ${n} + ${a} = ${n+a} mm. Trim the excess. ${test} − ${n+a}`,spec);
        }),
      lesson('Compare the spread',
        'The range measures the spread from smallest to largest. Find those extremes and subtract. Adding a value inside that range leaves the endpoints unchanged.',
        k=>`The narrowest strip is 12 mm and the widest is ${12+4*k} mm. Their range is ${12+4*k} − 12 = ${4*k} mm.`,
        (int,j)=>{
          const a=int(33,71),d=int(5,23),b=a+d,x=int(a+1,b-2),y=int(x+1,b-1),extra=int(2,17);
          const spec=markers('The left edges line up so you can compare lengths.',x,b,a,y);
          if(!j)return ask(`Printed strips measure ${x}, ${b}, ${a} and ${y} mm. What is the range of their lengths?`,'Range (mm)',d,
            `Use only the longest and shortest. ${b} − ${a}`,spec);
          if(j===1)return ask(`Strips measure ${x}, ${b}, ${a} and ${y} mm. A new strip may raise the range to at most ${d+extra} mm. How long can it be at most?`,'Maximum (mm)',b+extra,
            `Keep the shortest strip as the lower end. ${a} + ${d+extra}`,spec);
          return ask(`The first strips measure ${x}, ${b}, ${a} and ${y} mm. Add one measuring ${a-extra} mm. By how many millimeters does the range grow?`,'Increase (mm)',extra,
            `The largest stays at ${b}. Only the smallest changes, from ${a} to ${a-extra}. The range grows by ${a} − ${a-extra}`,spec);
        }),
      lesson('Pass both checks',
        'The first check reduces the batch. The second pass percentage applies to the pieces left over. Multiply by each pass fraction in order. To work backward, divide instead.',
        k=>`${k*50} stickers start. Half pass the first test, leaving ${k*25}. Four fifths of those pass again, giving ${k*20} finished stickers.`,
        (int,j)=>{
          const n=100*int(2,18),p=10*int(5,9),q=10*int(4,9),b=n*p/100,d=b*q/100;
          const spec=flow('Only stickers that pass the first desk reach the next desk.',['Start',j===2?'?':n],['Pass',p+'%'],['Pass',q+'%'],['Finish',j===2?d:'?']);
          if(!j)return ask(`Of ${n} stickers, ${p}% pass the print check. Of those, ${q}% pass the cut check. How many pass both?`,'Finished stickers',d,
            `The first check leaves ${n} × ${p} ÷ 100 = ${b}. The last check leaves ${b} × ${q} ÷ 100`,spec);
          if(j===1)return ask(`A batch of ${n} stickers has a ${p}% pass rate at the first desk. Of the survivors, ${q}% pass the second desk. How many fail at the second desk alone?`,'Second desk failures',b-d,
            `${b} stickers reach the second desk. There ${100-q}% fail. ${b} × ${100-q} ÷ 100`,spec);
          return ask(`Exactly ${p}% of a batch pass the first desk and ${q}% of those pass the next. If ${d} stickers pass both, how many started?`,'Starting batch',n,
            `Reverse the second test to get ${d} × 100 ÷ ${q} = ${b}. Reverse the first. ${b} × 100 ÷ ${p}`,spec);
        }),
      lesson('Spot-check a batch',
        'Divide the flaws in a random sample by the number checked. Multiply that share by the batch size to estimate the count with flaws. A random sample can miss some kinds of flaws.',
        k=>`A random check finds ${k} flaws among 50 cards. In a batch of 600, estimate ${k} ÷ 50 × 600 = ${k*12} flawed cards.`,
        (int,j)=>{
          const n=100*int(6,45),a=int(2,14),b=int(1,a-1);
          if(!j)return ask(`In a random check of 100 cards, ${a} have flaws. At that rate, about how many in a batch of ${n} have flaws?`,'Estimated flaws',n*a/100,
            `Project the flawed share to the full batch. ${a} ÷ 100 × ${n}`,
            table('The sampled flaw rate gives an estimate for the full batch.',['Group','Flawed','Total'],['Check',a,100],['Batch','?',n]));
          if(j===1)return ask(`A random check finds ${a} flawed cards among 100. Estimate the number of cards without flaws in the full batch of ${n}.`,'Estimated good cards',n*(100-a)/100,
            `Use the share without flaws. (100 − ${a}) ÷ 100 × ${n}`,
            table('Apply the share that passed to the whole batch.',['Group','Flawed','Good'],['Check of 100',a,'?'],['Batch of '+n,'—','?']));
          return ask(`Two printers each make ${n} cards. Random checks find ${a} flaws per 100 on A and ${b} per 100 on B. Estimate how many fewer flawed cards B made. Count at most one flaw per card.`,'Fewer flawed cards',n*(a-b)/100,
            `Use the difference in flaw rates and the common batch size. (${a} − ${b}) × ${n} ÷ 100`,
            table('Compare both printers over the same number of cards.',['Printer','Flaws per 100','Batch'],['A',a,n],['B',b,n]));
        }),
      lesson('Correct the scanner',
        'Check a reference length you know. If the scanner adds the same amount every time, subtract that amount from its readings. If it always reads low, add the missing amount back.',
        k=>`A 20 mm block reads ${20+k} mm, so the scanner adds ${k} mm. A reading of 40 mm means 40 − ${k} = ${40-k} mm.`,
        (int,j)=>{
          const n=int(25,62),a=int(2,14),b=int(70,140);
          const spec=table('The reference row tells you how the scanner shifts each reading.',['Part','True mm','Scan mm'],['Reference',n,j===1?n-a:n+a],['Test',j===2?b:'?',j===2?'?':b]);
          if(!j)return ask(`A ${n} mm reference reads ${n+a} mm. With that same fixed offset, a new part reads ${b} mm. What is its true length?`,'True length (mm)',b-a,
            `The scanner adds ${n+a} − ${n} = ${a} mm. Take that away. ${b} − ${a}`,spec);
          if(j===1)return ask(`A scanner reports ${n-a} mm for a ${n} mm standard. Its error stays fixed. If a strip reads ${b} mm, how long is it really?`,'True length (mm)',b+a,
            `The reading is short by ${n} − ${n-a} = ${a} mm. Restore the missing length. ${b} + ${a}`,spec);
          return ask(`The scanner reads ${n+a} mm for a ${n} mm block. It always has the same offset. What will it display for a true length of ${b} mm?`,'Display (mm)',b+a,
            `This time predict the displayed value. Add the scanner’s extra length. ${b} + (${n+a} − ${n})`,spec);
        }),
      lesson('Track printer drift',
        'Drift here means a steady change in the same direction. Divide the total shift by the number of intervals. A size right on the limit still passes. Check the next step too.',
        k=>`A print starts at 30 mm and grows 2 mm per run. After ${k} more runs its width is 30 + ${k} × 2 = ${30+2*k} mm.`,
        (int,j)=>{
          const a=int(31,82),d=int(2,10),n=int(3,13),m=int(2,9),mid=a+d*n,limit=mid+int(0,d-1);
          if(!j)return ask(`A print starts at ${a} mm wide. After ${n} more runs it reaches ${mid} mm. How many millimeters wider does it get each run if growth is steady?`,'Growth per run (mm)',d,
            `Divide the whole change by the number of steps. (${mid} − ${a}) ÷ ${n}`,
            timeline('The space between readings covers all the extra runs.',['Start',a+' mm'],['Runs',n],['Now',mid+' mm']));
          if(j===1)return ask(`A print grows from ${a} mm to ${mid} mm over ${n} runs. At that rate, how wide will it be after another ${m} runs?`,'Width (mm)',mid+d*m,
            `The growth is (${mid} − ${a}) ÷ ${n} = ${d} mm per run. Extend the pattern. ${mid} + ${d} × ${m}`,
            timeline('Use the increase per run from the first two measurements.',['Start',a+' mm'],['After '+n,mid+' mm'],[m+' later','? mm']));
          return ask(`A strip is ${a} mm wide now and grows ${d} mm on each new run. Sizes up to ${limit} mm pass. Which new run first fails, counting the next as the first?`,'First failed run',n+1,
            `After ${n} runs the width is ${mid} mm, still allowed. The next reaches ${mid+d} mm. First failed run is ${n} + 1`,
            table('Stop on the first run strictly above the limit.',['Now','Per run','Limit'],[a+' mm','+'+d+' mm',limit+' mm']));
        })
    ]
  };


  function pads(s){
    const [a,b,group]=this.data,c=s.colors;
    note(s,[0,-1.1,0],group,'text',-32,9);
    for(const [x,color,label] of [[-2,'cyan',a],[2,'amber',b]]){
      s.box([x-1.15,-.62,0],[x+1.15,.62,.45],{color:c[color],stroke:c.ivory});
      for(const side of [-1,1]){
        disc(s,x+.85*side,-.52,0,.42,.47,'slate');
        disc(s,x+.85*side,-.52,.5,.22,.1,color);
      }
      for(const [w,d] of [[.5,.15],[.15,.5]])s.box([x-.57-w/2,.2-d/2,.47],[x-.57+w/2,.2+d/2,.57],{color:c.slate});
      for(const [p,q] of [[.41,.12],[.76,.32]])disc(s,x+p,q,.5,.13,.12,'lime');
      note(s,[x,.64,.6],label,color,-32,-12);
    }
  }
  function controllers(a,b,group){
    return solid('Two controllers','Each player gets one controller for this test.',pads,
      ['Blue '+a,'Gold '+b,group],{pitch:.75,yaw:-1.43});
  }
  routes.trials={
    name:'Experiments',
    brief:'Test two game controllers with the racing club. Check who improved, who practised first and what happened on a second run.',
    goal:'Design fair comparisons, measure changes and pool results across test runs.',
    lessons:[
      lesson('Assign the racers',
        'Mix the player names at random before splitting them. For equal groups, divide the players who are actually testing by the number of groups. Set alternates aside first.',
        k=>`${k*10+4} racers volunteer. Four are alternates. Divide the other ${k*10} evenly between two controllers. Each gets ${k*5} racers.`,
        (int,j)=>{
          const n=int(6,32),reserve=int(3,12),extra=int(2,9);
          if(!j)return ask(`Shuffle ${2*n} player names at random. Split them equally between a blue controller and a gold one. How many players test blue?`,'Blue testers',n,
            `Both groups have the same size. ${2*n} ÷ 2`,controllers('?','?',2*n+' racers'));
          if(j===1)return ask(`From ${2*n+reserve} volunteers, keep ${reserve} as alternates. Randomly split the rest into two equal groups. How many play in each?`,'Players per group',n,
            `Leave the alternates out. (${2*n+reserve} − ${reserve}) ÷ 2`,controllers('?','?',2*n+reserve+' names'));
          return ask(`After dropouts, blue has ${n+extra} racers and gold has ${n}. You have ${2*reserve+extra} new racers. Assign them all to make the groups equal. How many new racers go to gold?`,'New gold racers',reserve+extra,
            `There will be ${(n+extra)+n+2*reserve+extra} racers in all, half on each side. Gold needs ${n+reserve+extra} − ${n}`,
            controllers(n+extra,n,2*reserve+extra+' new'));
        }),
      lesson('Pair each racer’s times',
        'A faster lap takes fewer seconds. Compare each player with themself. Subtract the new time from that player’s old time. Then average the changes if the question asks for a typical gain.',
        k=>`Rae’s lap falls from ${40+3*k} seconds to 40 seconds. Rae gets faster by ${40+3*k} − 40 = ${3*k} seconds.`,
        (int,j)=>{
          const a=int(28,61),b=int(35,65),x=int(2,14),y=int(2,15);
          if(!j)return ask(`Nia takes ${a+x} seconds on the old controller and ${a} on the new one. How many seconds faster is her new lap?`,'Seconds saved',x,
            `Compare Nia with Nia. ${a+x} − ${a}`,
            timeline('Less time for the same lap means a faster run.',['Old',a+x+' s'],['Change','? s'],['New',a+' s']));
          if(j===1)return ask(`Rae goes from ${a+x} to ${a} seconds. Sol goes from ${b+y} to ${b} seconds. What is the average time saved per player?`,'Mean saved (s)',(x+y)/2,
            `Rae saves ${x} seconds and Sol saves ${y}. Average the two savings. (${x} + ${y}) ÷ 2`,
            table('Read each row across to calculate the time that racer saved.',['Racer','Old','New'],['Rae',a+x,a],['Sol',b+y,b]));
          return ask(`Rae drops from ${a+x+y} to ${a} seconds. Sol slows from ${b} to ${b+y} seconds. What is the average saving in seconds, counting a slowdown as a loss?`,'Mean saved (s)',x/2,
            `Rae saves ${x+y} seconds. Sol loses ${y}, which counts against the saving. (${x+y} − ${y}) ÷ 2`,
            table('A longer lap counts as a loss of time.',['Racer','Old','New'],['Rae',a+x+y,a],['Sol',b,b+y]));
        }),
      lesson('Compare hit rates',
        'Divide each group’s hits by its own attempts and convert to a percentage. Subtract the two percentages to compare them in percentage points. A larger group can make more hits and still have a lower rate.',
        k=>`Blue hits ${k*2+10} of 20 for ${10*k+50}%. Gold hits 5 of 10 for 50%. The gap is ${10*k+50} − 50 = ${10*k} percentage points.`,
        (int,j)=>{
          const p=5*int(3,10),d=5*int(2,9),a=20*int(3,7),b=20*int(8,12),x=a*(p+d)/100,y=b*p/100;
          const spec=table('Each row has its own number of attempts.',['Pad','Hits','Attempts'],['Blue',x,a],['Gold',y,b]);
          if(!j)return ask(`Blue scored ${x} hits from ${a} attempts and gold scored ${y} from ${b}. What percentage of blue attempts hit?`,'Blue rate (%)',p+d,
            `Use only the blue row. ${x} ÷ ${a} × 100`,spec);
          if(j===1)return ask(`Blue scored ${x} hits in ${a} tries. Gold scored ${y} in ${b} tries. How many percentage points higher was blue’s hit rate?`,'Percentage points',d,
            `Blue had ${x} ÷ ${a} × 100 = ${p+d}%. Gold had ${y} ÷ ${b} × 100 = ${p}%. Gap is ${p+d} − ${p}`,spec);
          return ask(`Blue hit ${x} targets in ${a} attempts. To match that rate over ${b} attempts, how many hits would gold need?`,'Gold hits',b*(p+d)/100,
            `Apply the blue hit fraction to the gold attempts. ${x} ÷ ${a} × ${b}`,
            table('Matching rates can require different numbers of hits.',['Pad','Hits','Attempts'],['Blue',x,a],['Gold','?',b]));
        }),
      lesson('Allow for practice',
        'Both groups practise. Compare the new controller group’s change with the old controller group’s change. The extra gain describes this test. It does not prove what caused the improvement.',
        k=>`The new group gains ${k+5} points. The old group gains 5. The extra change is ${k+5} − 5 = ${k} points.`,
        (int,j)=>{
          const a=int(31,62),b=int(33,68),x=int(3,12),y=int(2,17);
          if(!j)return ask(`After practice, the new group gains ${x+y} points. The old group gains ${x}. How many extra points did the new group gain?`,'Extra gain',y,
            `Subtract the comparison group’s gain. ${x+y} − ${x}`,
            columns('Both groups made gains during practice.',['New gain','Old gain'],[x+y,x]));
          if(j===1)return ask(`Scores with the new pad rise from ${a} to ${a+x+y}. The old pad group goes from ${b} to ${b+x}. How much greater was the new group’s gain?`,'Extra gain',y,
            `Find each change first. (${a+x+y} − ${a}) − (${b+x} − ${b})`,
            table('The groups start at different scores. Compare their changes.',['Pad','Before','After'],['New',a,a+x+y],['Old',b,b+x]));
          return ask(`The old group rose from ${b} to ${b+x} points. The new group started at ${a} and gained ${y} points more than the old group did. Where did the new group finish?`,'Final score',a+x+y,
            `Add the usual gain and the extra improvement to the new group’s start. ${a} + (${b+x} − ${b}) + ${y}`,
            table('The new group adds its extra gain to the old group’s change.',['Pad','Before','After'],['Old',b,b+x],['New',a,'?']));
        }),
      lesson('Balance the order',
        'Every racer tries both controllers. To balance practice effects, have half use blue first and half use gold first. Fill the open places in each order before assigning any more.',
        k=>`Of ${k*20} players, ${k*10} should start with blue. If 6 already did, we need ${k*10} − 6 = ${k*10-6} more blue starts.`,
        (int,j)=>{
          const n=int(12,38),a=int(3,n-2),b=int(1,a-1);
          if(!j)return ask(`Each of ${2*n} racers tries both pads, with as many starting on blue as on gold. How many use gold second?`,'Gold second',n,
            `Gold comes second for every blue starter. ${2*n} ÷ 2`,
            table('Swap the second pad for every racer.',['Start','Then','Racers'],['Blue','Gold','?'],['Gold','Blue','?'],['Total','—',2*n]));
          if(j===1)return ask(`All ${2*n} racers will try both pads in balanced orders. Already ${a} have started with blue. How many more should start with blue?`,'More blue starts',n-a,
            `Half of all racers should start on blue. ${2*n} ÷ 2 − ${a}`,
            table('Use only the first pad to count each order.',['Racers','Blue first so far','More'],[2*n,a,'?']));
          return ask(`So far ${a} racers have tried blue first and ${b} gold first. Another ${2*n-a-b} racers will try both. How many of them should start with gold to balance the orders?`,'New gold starts',n-b,
            `The final count is ${a} + ${b} + ${2*n-a-b} = ${2*n}. Gold needs half, less those already assigned. ${2*n} ÷ 2 − ${b}`,
            table('Each new racer fills one of the two possible orders.',['Blue first','Gold first','Unassigned'],[a,b,2*n-a-b]));
        }),
      lesson('Repeat the test',
        'To pool runs, add successes across runs and divide by all attempts. For a missing count, multiply the combined rate by the total attempts, then subtract the successes you already know.',
        k=>`Run one has ${k} hits in 10 tries. Run two has 12 in 30. Together that gives (${k} + 12) ÷ 40 × 100 = ${(k+12)*2.5}%.`,
        (int,j)=>{
          const a=int(10,36),b=int(10,48),p=5*int(2,9),q=5*int(10,18);
          if(!j)return ask(`The first run has ${a} hits in 40 tries. The repeat has ${b} hits in 60. How many hits were there in both runs combined?`,'Combined hits',a+b,
            `Add just the successes. ${a} + ${b}`,
            solid('Two test runs','The towers show hits in the first and second runs.',crowd,[[a,b],2],{yaw:-1.33,pitch:.4}));
          if(j===1)return ask(`One run hits ${p}% of 40 targets. Another hits ${q}% of 60 targets. What percentage did the two runs hit overall?`,'Overall rate (%)',(p*40+q*60)/100,
            `Hits are ${p*40/100} and ${q*60/100}. Pool the hits before dividing. (${p*40/100} + ${q*60/100}) ÷ (40 + 60) × 100`,
            table('The longer run counts more toward the combined result.',['Run','Targets','Hit rate'],['First',40,p+'%'],['Repeat',60,q+'%']));
          return ask(`A first run scored ${a} hits in 40 tries. A second run used 60 tries. Together they hit ${a+b}%. How many hits were in the second run?`,'Second run hits',b,
            `Find the total hits, then remove the first run. (40 + 60) × ${a+b} ÷ 100 − ${a}`,
            table('Use the overall percentage and the two attempt counts.',['Run','Hits','Attempts'],['First',a,40],['Second','?',60]));
        })
    ]
  };


  // A toy rover points toward the positive y axis. The antenna and twin
  // treads make it possible to track the heading while turning the scene.
  function rover(s,x,y,r){
    const c=s.colors;
    const brick=(a,b,d,e,f,g,color)=>s.box([x+r*a,y+r*b,r*d],[x+r*e,y+r*f,r*g],{color:c[color]});
    for(const side of [-1,1]){
      brick(.54*side-.14,-.72,0,.54*side+.14,.72,.45,'slate');
      for(let j=0;j<4;j++)brick(.54*side-.15,-.66+j*.36,.04,.54*side+.15,-.54+j*.36,.48,'teal');
    }
    brick(-.46,-.53,.23,.46,.55,.69,'cyan');
    brick(-.35,-.24,.69,.35,.41,1.17,'blue');
    brick(-.31,.42,.78,.31,.5,1.1,'slate');
    for(const dx of [-.16,.16])s.point([x+dx*r,y+.51*r,.95*r],{size:2,color:c.lime});
    s.line([x,y,r],[x,y,1.55*r],{color:c.ivory});
    s.point([x,y,1.55*r],{color:c.amber,size:3});
  }
  function heading(s){
    const [turn1,turn2]=this.data,c=s.colors;
    s.surface((u,v)=>[4*u-2,3.4*v-1.7,0],{color:c.slate,nu:16,nv:12});
    rover(s,0,-.52,.88);
    s.arrow([0,.26,.1],[0,1.44,.1],{color:c.lime,width:3,bias:.18});
    note(s,[0,1.31,.1],'North','lime',14,0);
    note(s,[-1.6,-.3,.1],turn1,'amber',-28,1);
    note(s,[1.5,-.3,.1],turn2,'cyan',-12,1);
  }
  function staircase(s){
    const [dx,dy,repeat]=this.data,c=s.colors,f=3.4/max(dx,dy);
    rover(s,-.25,0,.62);
    s.arrow([0,0,.1],[dx*f,0,.1],{color:c.cyan,width:3});
    s.arrow([dx*f,0,.1],[dx*f,dy*f,.1],{color:c.amber,width:3});
    note(s,[dx*f/2,0,.1],dx+' right','cyan',-13,13);
    note(s,[dx*f,dy*f/2,.1],dy+' up','amber',10,0);
    note(s,[0,dy*f,.2],repeat,'text',-10,-9);
  }
  function bypass(s){
    const [dist,away]=this.data,c=s.colors;
    rover(s,-2.4,0,.65);
    s.box([-.22,-1,0],[.22,1.35,1.2],{color:c.blue,stroke:c.cyan});
    const points=[[-2.4,0,.1],[-2.4,1.98,.1],[2.4,1.98,.1],[2.4,0,.1]];
    for(let i=1;i<points.length;i++)s.arrow(points[i-1],points[i],{color:i===2?c.amber:c.lime,width:3});
    s.line([2.4,0,0],[2.4,0,1.2],{color:c.ivory});
    s.polygon([[2.4,0,1.2],[3,0,1],[2.4,0,.8]],{color:c.pink});
    note(s,[0,2,.3],dist+' across','amber',-29,-11);
    note(s,[-2.4,1,.2],away+' out','lime',-30,-5);
    note(s,[2.4,1,.2],away+' back','lime',0,-12);
  }
  routes.robots={
    name:'Robot paths',
    brief:'Program Pip, a toy rover, for the rooftop maze. Trace turns around a wall and bring Pip home before the points run out.',
    goal:'Follow instructions on a grid, repeat moves and find a short route home.',
    lessons:[
      lesson('Drive a number line',
        'The position is the number on Pip’s square. Moving right adds steps. Moving left subtracts steps. To recover a missing start, undo the moves in reverse order.',
        k=>`Pip starts at square ${k*5}, rolls right 6 and left 3. The new square is ${k*5} + 6 − 3 = ${k*5+3}.`,
        (int,j)=>{
          const n=int(12,42),right=int(4,19),left=int(2,11),end=n+right-left;
          if(!j)return ask(`Pip starts on square ${n} and moves ${right} steps right toward higher numbers. What square is Pip on now?`,'Square',n+right,
            `Add one for each step to the right. ${n} + ${right}`,
            timeline('Read the higher numbers to the right.',['Start',n],['Right',right],['End','?']));
          if(j===1)return ask(`From square ${n}, Pip moves ${left} steps left and ${right} steps right. What is the final square?`,'Final square',end,
            `Subtract for left and add for right. ${n} − ${left} + ${right}`,
            flow('Apply both moves in order.',['Start',n],['Left',left],['Right',right],['End','?']));
          return ask(`Pip goes ${right} steps right, then ${left} left, ending on square ${end}. What was the starting square?`,'Start square',n,
            `Undo the left move before undoing the right move. ${end} + ${left} − ${right}`,
            flow('Work backward from the final square.',['Start','?'],['Right',right],['Left',left],['End',end]));
        }),
      lesson('Turn before moving',
        'Columns increase to the east, rows to the north. Facing north, a right turn points east and a left turn points west. A quarter turn changes direction without changing squares.',
        k=>`Start in column 9 facing north. Turn left and move ${k} steps west. The new column is 9 − ${k} = ${9-k}.`,
        (int,j)=>{
          const n=int(14,36),a=int(3,12),b=int(3,14),d=int(1,8);
          const model=(west,east)=>solid('Pip’s compass','The green arrow shows Pip’s starting direction.',heading,[west,east],{yaw:-PI/2,pitch:.94});
          if(!j)return ask(`Pip faces north in column ${n}, turns right and moves ${a} steps. What column does Pip reach?`,'Column',n+a,
            `Turning right from north points east. Columns increase. ${n} + ${a}`,model('West',a+' east'));
          if(j===1)return ask(`Pip faces north in column ${n}. Move ${a} steps forward, turn left and move ${b} more. What column is Pip in?`,'Column',n-b,
            `North keeps the same column. The left turn sends Pip west. ${n} − ${b}`,model(b+' west','East'));
          return ask(`Pip faces north on row ${n}. Move ${a} steps, turn right, move ${b}, turn right again and move ${d}. What row does Pip reach?`,'Row',n+a-d,
            `North increases the row. East leaves it alone. After the second turn Pip heads south. ${n} + ${a} − ${d}`,
            flow('A right turn after moving east points south.',['Row',n],['North',a],['Right turn',b],['Right turn',d]));
        },'Rows rise northward. Columns rise eastward. Each turn is a quarter turn.'),
      lesson('Repeat a staircase',
        'Read one repeat first. Separate the horizontal steps from the vertical ones. Multiply each change by the number of repeats. Add both if you need the whole path length.',
        k=>`A repeat moves 4 right and 3 up. After ${k} repeats, Pip has moved ${k*4} right and ${k*3} up, taking ${k*7} steps.`,
        (int,j)=>{
          const a=int(2,9),b=int(2,9),n=int(3,12),row=int(5,24);
          const spec=solid('A single repeat','The arrows show one copy of the program.',staircase,[a,b,n+' repeats'],{yaw:-1.35,pitch:.81});
          if(!j)return ask(`One block tells Pip to move ${a} right and ${b} up. After ${n} blocks, how many squares to the right of the start is Pip?`,'Squares right',n*a,
            `Only horizontal steps contribute. ${n} × ${a}`,spec);
          if(j===1)return ask(`From row ${row}, Pip repeats a block of ${a} right and ${b} up a total of ${n} times. What is the final row?`,'Final row',row+n*b,
            `Each block adds ${b} rows. ${row} + ${n} × ${b}`,spec);
          return ask(`Repeat ${a} steps right and ${b} steps up for ${n} full blocks. How many steps does Pip take in all?`,'Total steps',n*(a+b),
            `Both directions count toward distance. ${n} × (${a} + ${b})`,spec);
        }),
      lesson('Go around the wall',
        'A detour goes away from your row, crosses, then comes back by the same amount. The two side trips add to the straight route. To find the size of one side trip, halve the extra distance.',
        k=>`The flag is 10 squares east. Go ${k} north, 10 east and ${k} south. Total steps are 10 + 2 × ${k} = ${10+k*2}.`,
        (int,j)=>{
          const n=int(12,29),d=int(2,12),total=n+2*d;
          const spec=solid('Wall detour','Follow the arrows to the flag. This is a sketch.',bypass,[n,j===2?'?':d],{yaw:-1.25,pitch:.74});
          if(!j)return ask(`The flag is ${n} steps east. To avoid a wall Pip goes ${d} north, all the way east, then the same distance south. How many steps in total?`,'Steps',total,
            `Count both sides of the detour. ${n} + ${d} + ${d}`,spec);
          if(j===1)return ask(`A flag is ${n} steps east. Pip goes ${d} steps north to pass a wall, then east and back south to the flag. How many extra steps does the wall add?`,'Extra steps',d*2,
            `The eastward distance is unchanged. The extra steps are ${d} + ${d}`,spec);
          return ask(`The flag is ${n} steps east. Pip goes north, due east, then south, taking ${total} steps. How many steps north did Pip take?`,'Steps north',d,
            `Remove the straight distance, then split the detour into equal parts. (${total} − ${n}) ÷ 2`,spec);
        }),
      lesson('Spend movement points',
        'Every action has a cost in the game. Multiply each cost by the number of times that action happens. Set aside the cost of turns before dividing the remaining points between moves.',
        k=>`Each step costs 2 and each turn costs 3. For ${k*4} steps and two turns, spend ${k*4} × 2 + 2 × 3 = ${8*k+6} points.`,
        (int,j)=>{
          const n=int(6,24),cost=int(2,6),t=int(2,6),turn=int(1,5),total=n*cost+t*turn,extra=int(3,29);
          const spec=table('Account for steps and turns separately.',['Action','Count','Cost each'],['Step',j===2?'?':n,cost],['Turn',t,turn]);
          if(!j)return ask(`${n} steps cost ${cost} points each. Pip also makes ${t} turns at ${units(turn,'point')} each. How many points are spent?`,'Points spent',total,
            `Add both action costs. ${n} × ${cost} + ${t} × ${turn}`,spec);
          if(j===1)return ask(`Pip starts with ${total+extra} points. After ${n} steps at ${cost} points each and ${t} turns at ${turn} each, how many points remain?`,'Points left',extra,
            `Subtract both charges. ${total+extra} − ${n} × ${cost} − ${t} × ${turn}`,spec);
          return ask(`Pip has ${total} points and must make ${t} turns at ${units(turn,'point')} each. Each step costs ${cost}. How many steps can Pip afford after reserving the turns?`,'Steps',n,
            `Pay for the turns first, then divide the rest. (${total} − ${t} × ${turn}) ÷ ${cost}`,spec);
        }),
      lesson('Find a short way home',
        'On an open grid with no diagonal moves, cancel opposite steps. Count the horizontal gap left and the vertical gap left, then add them. The route home can take them in either order.',
        k=>`Go 7 east, ${k} west and 4 north. The shortest path home has 7 − ${k} steps west and 4 south. That is ${11-k} steps.`,
        (int,j)=>{
          const a=int(6,22),b=int(4,17),c=int(1,a-1),d=int(1,b-1);
          if(!j)return ask(`Pip is ${a} squares east and ${b} squares north of home. How many steps does the shortest route home take?`,'Steps home',a+b,
            `Go west and south. ${a} + ${b}`,
            flow('Close each gap on its own axis.',['East',a],['North',b],['Home','? steps']));
          if(j===1)return ask(`From home, Pip goes ${a} east, ${b} north, then ${c} west. How many steps is the shortest way home?`,'Steps home',a-c+b,
            `The west steps undo part of the east trip. ${a} − ${c} + ${b}`,
            flow('The west move cancels some of the east move.',['East',a],['North',b],['West',c]));
          return ask(`Pip goes ${a} east, ${b} north, ${c} west and ${d} south. How many steps would a shortest return save compared with retracing every step?`,'Steps saved',2*(c+d),
            `Retracing takes ${a+b+c+d}. The short return takes (${a} − ${c}) + (${b} − ${d}) = ${a-c+b-d}. Save ${a+b+c+d} − ${a-c+b-d}`,
            table('Opposite steps cancel when finding the shortest route home.',['East','North','West','South'],[a,b,c,d]));
        },'The grid is open. Each step moves one square horizontally or vertically.')
    ]
  };


  function printer(s){
    const [rows,marks,pages]=this.data,c=s.colors;
    s.box([-2,-1.15,0],[2,1.15,.33],{color:c.slate});
    s.box([-1.6,-1.06,.36],[1.6,1,.4],{color:c.ivory});
    for(const x of [-1.92,1.66])s.box([x,-.2,.34],[x+.25,.13,1.73],{color:c.blue});
    s.box([-1.95,-.18,1.52],[1.95,.12,1.73],{color:c.teal});
    s.box([-.73,-.38,.97],[.04,.25,1.76],{color:c.amber});
    disc(s,-.35,-.14,.52,.13,.48,'slate');
    s.arrow([-.95,-.5,.49],[1.23,-.5,.49],{color:c.slate,width:2});
    note(s,[0,.15,1.84],marks+' per row','cyan',-28,-8);
    note(s,[-1.91,-.83,.2],rows+' rows','text',-22,13);
    if(pages)note(s,[1.83,-.83,.2],pages+' sheets','amber',-40,13);
  }
  function jumpLine(start,jump,end){
    return art('Whole jumps repeat until the counter reaches or passes the target.',97,
      line(35,42,288,42),dot(35,42,6),arrow(41,45,111,45),dot(112,42,4),
      line(126,45,267,45,'cyan',2,{dash:true}),line(286,21,286,70,'amber',3),
      txt(35,16,start),txt(76,74,'+'+jump,'cyan'),txt(206,70,'Repeat','cyan'),txt(286,11,end,'amber'));
  }
  routes.loops={
    name:'Algorithms',
    brief:'Help a festival printer draw badges. Trace a small program, repeat a pattern and find the extra mark at the edge.',
    goal:'Read ordered commands, conditions and loops, including where a loop stops.',
    lessons:[
      lesson('Trace the score',
        'A variable is a stored value that can change. Start with the first number and carry it through the commands in order. To find an earlier value, undo the last command first.',
        k=>`Start at ${k}. Add 4, then double the current value. The program finishes at (${k} + 4) × 2 = ${(k+4)*2}.`,
        (int,j)=>{
          const a=int(5,31),b=int(2,17),m=int(2,7);
          if(!j)return ask(`A score starts at ${a}. Add ${b}, then multiply the result by ${m}. What is the final score?`,'Score',(a+b)*m,
            `Finish the addition before multiplying. (${a} + ${b}) × ${m}`,
            flow('The multiplier acts on the entire updated score.',['Start',a],['Add',b],['Multiply',m],['End','?']));
          if(j===1)return ask(`Start at ${a}. Multiply by ${m}, then add ${b}. How much higher would the result be if you added first and multiplied last?`,'Extra points',b*(m-1),
            `Original order gives ${a*m+b}. Adding first gives ${(a+b)*m}. Difference is ${(a+b)*m} − ${a*m+b}`,
            table('Follow each row from left to right.',['Start','First','Second','End'],[a,'× '+m,'+ '+b,'?'],[a,'+ '+b,'× '+m,'?']));
          return ask(`Add ${b} to a hidden score, then multiply by ${m}. The output is ${(a+b)*m}. What was the hidden score?`,'Start score',a,
            `Undo the multiplication first. ${(a+b)*m} ÷ ${m} − ${b}`,
            flow('Read backward to undo the commands.',['Start','?'],['Add',b],['Multiply',m],['End',(a+b)*m]));
        }),
      lesson('Repeat a block',
        'A loop repeats the whole block. Find the net change in one pass. For equal additions, multiply by the repeat count. For doubling, keep multiplying the current value by two.',
        k=>`Start at 9. Each pass adds 5 and spends 2. After ${k} passes the score is 9 + ${k} × (5 − 2) = ${9+3*k}.`,
        (int,j)=>{
          const a=int(3,19),b=int(4,13),n=int(3,9),spend=int(1,b-1);
          if(!j)return ask(`A counter starts at ${a}. A loop adds ${b} on each of ${n} passes. What is the final count?`,'Count',a+b*n,
            `Count the starting value once. ${a} + ${b} × ${n}`,
            flow('Only the added amount repeats.',['Start',a],['Each pass','+ '+b],['Passes',n]));
          if(j===1)return ask(`A game starts with ${a} points. Repeat this block ${n} times. Gain ${b}, then spend ${spend}. How many points remain?`,'Points',a+(b-spend)*n,
            `Each pass gains ${b} − ${spend} = ${b-spend}. Finish at ${a} + ${n} × ${b-spend}`,
            table('Both actions happen on every pass.',['Start','Gain','Spend','Passes'],[a,b,spend,n]));
          const passes=int(2,6);
          return ask(`A display starts with ${a} dots. A loop doubles the current number of dots ${passes} times. How many dots are on the final display?`,'Dots',a*2**passes,
            `Each pass doubles what the last pass left. ${a}${' × 2'.repeat(passes)}`,
            flow('The current value is doubled every time.',['Start',a],['Rule','Double'],['Passes',passes]));
        }),
      lesson('Take the right branch',
        'A condition chooses which action to take. “At least” includes a value exactly on the boundary. “Above” leaves it out. Count the items taking each branch before adding their scores.',
        k=>`Badges need at least 9 points. ${k} scores are 9 and 4 are higher. They all qualify, so award ${k} + 4 = ${k+4} badges.`,
        (int,j)=>{
          const t=int(12,36),a=int(3,14),b=int(3,12),c=int(5,16),bonus=int(2,8);
          const spec=table('The middle group sits exactly on the boundary.',['Score',t-1,t,t+1],['Players',a,b,c]);
          if(!j)return ask(`${a} players scored ${t-1}, ${b} scored ${t} and ${c} scored ${t+1}. How many players scored at least ${t}?`,'Qualified players',b+c,
            `Include the group at ${t} as well as the one above. ${b} + ${c}`,spec);
          if(j===1)return ask(`${a} players scored ${t-1}, ${b} scored ${t} and ${c} scored ${t+1}. A prize goes only to scores above ${t}. How many players miss it?`,'Without prizes',a+b,
            `The boundary score misses a strict cutoff. Count both lower groups. ${a} + ${b}`,spec);
          return ask(`${a} players scored ${t-1}, ${b} scored ${t} and ${c} scored ${t+1}. Give ${bonus} stars to each score of at least ${t}, and one to each lower score. How many stars are needed?`,'Stars',a+bonus*(b+c),
            `Each qualifying player gets ${bonus}, each other player gets one. (${b} + ${c}) × ${bonus} + ${a}`,spec);
        }),
      lesson('Nest two loops',
        'The outer loop starts a row. Inside it a second loop makes the marks. Multiply the two repeat counts. A task outside the inner loop happens just once per row.',
        k=>`Draw ${k} rows of 7 marks. Put one extra star at the end of each row. The sheet gets ${k} × (7 + 1) = ${k*8} marks.`,
        (int,j)=>{
          const a=int(4,16),b=int(6,24),p=int(2,8),extra=int(2,7);
          const spec=solid('Loop printer','The head scans across one row before the next starts.',printer,[a,b,j===2?p:null]);
          if(!j)return ask(`A printer repeats ${a} rows. Its inner loop draws ${b} marks per row. How many marks in all?`,'Marks',a*b,
            `Each row runs the inner loop. ${a} × ${b}`,spec);
          if(j===1)return ask(`For each of ${a} rows, the printer draws ${b} stars and then ${extra} dots at the edge. How many marks appear altogether?`,'Marks',a*(b+extra),
            `Add the dots to each row once. ${a} × (${b} + ${extra})`,spec);
          return ask(`Print ${p} sheets. Each has ${a} rows of ${b} marks and ${extra} final marks once per sheet. How many marks are printed?`,'Marks',p*(a*b+extra),
            `The final marks happen once per sheet. ${p} × (${a} × ${b} + ${extra})`,spec);
        }),
      lesson('Stop at a target',
        'A loop that stops at or above a target can land past it. Divide the gap by the jump size. Count one last jump for any remainder. Multiply out the jumps to check where you landed.',
        k=>`Start at 0 and jump by 5 until you reach at least ${5*k+1}. After ${k} jumps you are one short. You need ${k} + 1 = ${k+1} jumps.`,
        (int,j)=>{
          const a=int(2,16),b=int(4,12),n=int(3,17),r=int(1,b-1),target=a+n*b+r;
          if(!j)return ask(`Start at 0. Add ${b} until the counter reaches at least ${n*b}. How many additions does that take?`,'Additions',n,
            `The jumps fit the gap exactly. ${n*b} ÷ ${b}`,jumpLine(0,b,n*b));
          if(j===1)return ask(`Start at ${a}. Add ${b} until the counter reaches or passes ${target}. How many jumps are made?`,'Jumps',n+1,
            `${n} jumps reach ${a+n*b}, still ${r} short. Take one more. ${n} + 1`,jumpLine(a,b,target));
          return ask(`A counter starts at ${a} and jumps by ${b} until it reaches at least ${target}. How far past the target does it land?`,'Overshoot',b-r,
            `After ${n} jumps the counter shows ${a+n*b}. The next lands at ${a+(n+1)*b}. Overshoot is ${a+(n+1)*b} − ${target}`,jumpLine(a,b,target));
        }),
      lesson('Find the extra step',
        'The difference between the endpoints counts gaps. Include both endpoints and you get one more visit than gaps. If you visit only every other value, count the jumps before adding the start.',
        k=>`From 5 through ${5+k*4}, a counter visits both ends. Count ${5+k*4} − 5 gaps plus the starting value, giving ${4*k+1} visits.`,
        (int,j)=>{
          const start=int(2,21),n=int(4,26),step=int(2,8);
          if(!j)return ask(`A loop prints every whole number from ${start} through ${start+n}, including both ends. How many numbers are printed?`,'Numbers printed',n+1,
            `Count the starting value too. ${start+n} − ${start} + 1`,
            timeline('Both the first value and last value are printed.',['Printed',start],['Rule','Every one'],['Printed',start+n]));
          if(j===1)return ask(`A loop starts at ${start}, prints the counter and adds one each time. It stops before printing ${start+n}. How many lines does it print?`,'Lines',n,
            `It ends on ${start+n-1}, one before the stop value. ${start+n-1} − ${start} + 1`,
            timeline('The stop value is the first value left out.',['Include',start],['Step','One'],['Exclude',start+n]));
          return ask(`Print ${start} first, then print every ${step} steps up to and including ${start+n*step}. How many numbers appear?`,'Numbers printed',n+1,
            `Count full gaps, then the first value. (${start+n*step} − ${start}) ÷ ${step} + 1`,
            timeline('One print happens before any jumps.',['First',start],['Spacing',step],['Last',start+n*step]));
        })
    ]
  };


  function queueLine(a,front){
    const w=min(21,272/(a+1)),x=162-a*w/2;
    const guest=(cx,cy,tone)=>[ring(cx,cy+11,w*.22,tone,.62),rect(cx-w*.3,cy-w*.45,w*.6,w*.85,tone,.4)];
    return art('Service starts at the left end. The gold marker is you.',102,
      many(a,i=>guest(x+w*i,45,'cyan')),guest(x+w*a,45,'amber'),
      arrow(90,15,12,15,'cyan'),txt(144,15,'Front','cyan'),txt(x+w*a,84,'You','amber'),
      txt(249,14,front));
  }
  function booths(s){
    const [n,rate,people]=this.data,c=s.colors;
    for(let i=0;i<n;i++){
      const x=1.65*(i-(n-1)/2);
      s.box([x-.69,-.65,0],[x+.69,.32,.74],{color:c.teal,stroke:c.slate});
      for(const side of [-1,1])s.box([x+side*.58-.05,-.15,.74],[x+side*.58+.05,.02,1.9],{color:c.ivory});
      s.box([x-.78,-.78,1.9],[x+.78,.5,2.1],{color:i%2?c.amber:c.cyan});
      s.box([x-.23,-.37,.74],[x+.28,.05,1.02],{color:c.slate});
    }
    note(s,[0,-.8,0],people+' visitors','text',-30,11);
    note(s,[0,.2,2.1],rate+' min each','lime',-35,-11);
  }
  routes.queues={
    name:'Queues',
    brief:'Work the gate at the moon fair. Keep the line moving, open extra booths and make a clear rule for who goes next.',
    goal:'Track a line, calculate waiting time and see what changes when more desks open.',
    lessons:[
      lesson('Find your place',
        'A queue serves the earliest arrival first. Your position is one more than the number ahead. People joining behind you do not affect your turn.',
        k=>`If ${k*5} people stand ahead of you, your position is ${k*5} + 1 = ${k*5+1}.`,
        (int,j)=>{
          const a=int(4,15),b=int(2,9),leave=int(1,a-1);
          if(!j)return ask(`You join a line behind ${a} people. The front person is first. What is your position?`,'Position',a+1,
            `Count yourself after those ahead. ${a} + 1`,
            queueLine(a,a+' ahead'));
          if(j===1)return ask(`You are in position ${a+1}. The booth serves ${units(leave,'visitor')} ahead of you and ${b} more join behind. What is your new position?`,'New position',a+1-leave,
            `Only those leaving from the front change your place. ${a+1} − ${leave}`,
            flow('The people who join behind you cannot change your turn.',['Position',a+1],['Leave',leave],['Join',b],['Now','?']));
          return ask(`There are ${a+b+1} people in line including you, and ${b} are behind you. After the booth serves ${units(leave,'visitor')} from the front, what is your position?`,'Position',a+1-leave,
            `Remove the people behind and those already served. ${a+b+1} − ${b} − ${leave}`,
            table('The total includes you, the people ahead and the people behind.',['Total','Behind you','Leave first'],[a+b+1,b,leave]));
        }),
      lesson('Wait for your turn',
        'At one booth, multiply the full turns ahead by the time per turn. Include any time left in a turn already underway. Add your own turn only for a finish time.',
        k=>`With ${k} people ahead and 6 minutes per turn, your wait to start is ${6*k} minutes. You finish after ${6*k} + 6 = ${6*k+6} minutes.`,
        (int,j)=>{
          const a=int(3,14),t=int(3,12),r=int(1,t-1);
          if(!j)return ask(`A booth just opened. There are ${a} people ahead of you and each takes ${t} minutes. How many minutes until your turn begins?`,'Wait (min)',a*t,
            `Your own turn is outside the wait. ${a} × ${t}`,
            queueLine(a,t+' min each'));
          if(j===1)return ask(`With ${a} people ahead, a booth opens. Each turn takes ${t} minutes, including yours. How long from opening until your turn ends?`,'Until finished (min)',(a+1)*t,
            `Include one more turn for you. (${a} + 1) × ${t}`,
            table('This time you need the end of your own turn.',['Ahead','Per turn','Include'],[a,t+' min','Your turn']));
          return ask(`One visitor is at the booth with ${units(r,'minute')} left. Another ${a} people wait ahead of you for ${t} minutes each. How long until you start?`,'Wait (min)',r+a*t,
            `Add only the remaining part of the current turn. ${r} + ${a} × ${t}`,
            flow('Finish the current turn before counting the full turns ahead.',['In progress',r+' min'],['Waiting',a],['Per turn',t+' min']));
        }),
      lesson('Trace the gate',
        'A round changes the queue by arrivals minus visitors served. Check the order. The desk can serve only people who are already there, even when it has spare time.',
        k=>`Start with 12 waiting. In each round five join and three leave. After ${k} rounds, 12 + ${k} × (5 − 3) = ${12+2*k} wait.`,
        (int,j)=>{
          const a=int(4,25),served=int(5,15),join=served+int(2,9),n=int(3,9),early=int(1,served-1);
          if(!j)return ask(`A queue has ${a} people. Another ${join} join, then ${served} are served. How many wait now?`,'Waiting',a+join-served,
            `Follow the order of events. ${a} + ${join} − ${served}`,
            flow('The arrivals join before the desk serves anyone.',['Start',a],['Join',join],['Served',served],['Left','?']));
          if(j===1)return ask(`Begin with ${a} waiting. For ${n} rounds, ${join} visitors join and then ${served} are served each round. How many wait at the end?`,'Waiting',a+n*(join-served),
            `The queue grows by ${join-served} per round. ${a} + ${n} × (${join} − ${served})`,
            table('Use the change per round for every round.',['Start','Rounds','Join each','Leave each'],[a,n,join,served]));
          return ask(`Start with ${early} waiting. Each round the booth serves up to ${served} people, then ${join} join. How many are waiting after two rounds?`,'Waiting',2*join-served,
            `The first service clears the line, leaving ${join} after arrivals. The next round leaves ${join} − ${served} + ${join}`,
            flow('Service happens before the arrivals on each round.',['Start',early],['Serve up to',served],['Then join',join]));
        }),
      lesson('Check room capacity',
        'Subtract the number inside from the room limit to find empty places. Fill those first. Only the rest wait outside. Update the free space after anyone leaves.',
        k=>`A room holds 30 with ${k*5} already inside. Free places are 30 − ${k*5} = ${30-k*5}.`,
        (int,j)=>{
          const cap=int(34,86),free=int(5,27),inside=cap-free,leave=int(2,6),extra=int(3,24);
          if(!j)return ask(`A waiting room holds ${cap} visitors. There are ${inside} inside now. How many free places remain?`,'Free places',free,
            `Subtract the occupied places. ${cap} − ${inside}`,
            table('The room has a fixed number of places.',['Limit','Inside','Free'],[cap,inside,'?']));
          if(j===1)return ask(`The limit is ${cap}. Already ${inside} people are inside. A group of ${free+extra} arrives. If every space fills, how many wait outside?`,'Outside',extra,
            `There are ${free} free places. The rest wait outside. ${free+extra} − ${free}`,
            table('Use the free space before counting the people outside.',['Limit','Inside','New group'],[cap,inside,free+extra]));
          return ask(`A room holds ${cap} people. Starting with ${inside} inside, ${leave} leave before ${free+leave+extra} arrive. Fill the room. How many newcomers must wait outside?`,'Outside',extra,
            `The exits open extra places. New capacity is ${cap} − ${inside} + ${leave} = ${free+leave}. Outside wait ${free+leave+extra} − ${free+leave}`,
            flow('Exits free up places before the new group arrives.',['Inside',inside],['Leave',leave],['Arrive',free+leave+extra],['Limit',cap]));
        }),
      lesson('Open more booths',
        'Each free booth can start one person in a wave. Divide the visitor count by the number of booths. A partial wave still takes a whole turn. For a start time, count only completed waves before that turn.',
        k=>`With 4 booths and ${k*4+1} guests, use ${k+1} waves. At 3 minutes each the group finishes in ${3*(k+1)} minutes.`,
        (int,j)=>{
          const n=int(2,6),m=int(2,12),r=int(1,n-1),time=int(2,8),people=n*m+r;
          const spec=solid('Ticket booths','Each open booth serves one person per wave.',booths,[n,time,j===0?m*n:people],{yaw:-1.31,pitch:.37});
          if(!j)return ask(`${n} booths start together. Each serves one visitor in ${time} minutes. How long to finish ${m*n} visitors if all booths stay busy?`,'Minutes',m*time,
            `Divide visitors into full waves. ${m*n} ÷ ${n} × ${time}`,spec);
          if(j===1)return ask(`${n} booths open together. Each visitor takes ${time} minutes at one booth. With ${people} in line and no gaps, how long until all finish?`,'Minutes',(m+1)*time,
            `There are ${m} full waves and ${units(r,'visitor')} left. Count the last wave too. (${m} + 1) × ${time}`,spec);
          return ask(`You are last among ${people} visitors. All ${n} booths open together and each turn takes ${time} minutes with no gaps. How many minutes until your turn starts?`,'Minutes to start',m*time,
            `The first ${m*n} visitors fill ${m} waves. You start as soon as those waves finish. ${m} × ${time}`,spec);
        }),
      lesson('Choose who goes next',
        'Here the booth chooses a performer first whenever one is waiting. Within each line people go in arrival order. A performer cannot interrupt a turn already in progress.',
        k=>`When the booth opens, ${k} performers and 4 regular visitors are ahead of you. Each takes 2 minutes. You wait (${k} + 4) × 2 = ${2*(k+4)} minutes.`,
        (int,j)=>{
          const a=int(3,14),b=int(2,10),late=int(2,8),t=int(2,9),left=int(1,t-1);
          if(!j)return ask(`The booth opens to ${a} performers. You have ${b} regular visitors ahead of you in the regular line. How many people go before you?`,'People ahead',a+b,
            `Count both the priority line and your own line ahead. ${a} + ${b}`,
            table('Performers go first. Both groups stand between you and your turn.',['Performers','Regulars ahead','Before you'],[a,b,'?']));
          if(j===1)return ask(`You are a regular visitor. Before opening, ${a} performers and ${b} regulars are ahead of you. Then ${late} more performers join before opening. How many people go first?`,'Ahead of you',a+b+late,
            `All performers come first, even the later ones. ${a} + ${late} + ${b}`,
            table('New performers join their own line before service starts.',['Performers','New performers','Regulars ahead'],[a,late,b]));
          return ask(`A turn has ${units(left,'minute')} left. You wait behind ${b} other regulars. Now ${a} performers join. Each full turn takes ${t} minutes. With no more arrivals, how long until you start?`,'Wait (min)',left+(a+b)*t,
            `Wait for the rest of this turn, all performers, then regulars ahead. ${left} + (${a} + ${b}) × ${t}`,
            table('The current turn finishes before any waiting performer starts.',['Time left','Performers','Regulars ahead'],[left+' min',a,b]));
        },'One booth. Performers go first whenever it is free. Keep arrival order within each line.')
    ]
  };


  function display(s){
    const [w,h,label]=this.data,c=s.colors;
    const f=4.4/max(w,h),a=f*w/2,b=f*h/2;
    for(const sign of [-1,1]){
      s.box([sign*a,-.14,-b-.12],[sign*(a+.14),.14,b+.12],{color:c.slate});
      s.box([-a,-.14,sign*b],[a,.14,sign*(b+.12)],{color:c.slate});
    }
    s.polygon([[-a,-.11,-b],[a,-.11,-b],[a,-.11,b],[-a,-.11,b]],{color:c.teal,bias:-1});
    // A single pixel on the corner gives a unit without drawing the answer.
    s.box([-a,-.2,b-f],[-a+f,-.15,b],{color:c.lime,bias:.35,shade:false});
    s.line([-a,-.16,-b],[a,-.16,-b],{color:c.cyan,width:3,bias:.2,segments:10});
    s.line([a,-.16,-b],[a,-.16,b],{color:c.amber,width:3,bias:.2,segments:10});
    note(s,[0,-.18,-b],w+' across','cyan',-26,13);
    note(s,[a,-.18,0],h+' high','amber',6,3);
    note(s,[0,-.18,0],label,'text',-20,-12);
  }
  function layers(s){
    const [back,front,percent]=this.data,c=s.colors;
    for(const [z,color,value,alpha] of [[0,c.blue,back,1],[1.6,c.amber,front,percent/100]]){
      s.box([-1.45,-1.45,z],[1.45,1.45,z+.08],{color,alpha,stroke:c.ivory,strokeAlpha:.75});
      note(s,[1.46,-.8,z+.1],value,'text',6,-4);
    }
    for(const x of [-1.45,1.45])s.line([x,1.45,.1],[x,1.45,1.6],{color:c.cyan,dash:[3,4]});
    note(s,[-1.22,-1,1.74],percent+'% front','amber',-31,-12);
  }
  function runRow(data){
    let left=12;
    const width=300/sum(data);
    return art('A new run starts whenever the color changes.',86,data.map((count,i)=>{
      const tone=['cyan','amber','violet','cyan','amber'][i],x=left;
      left+=count*width;
      return [many(count,k=>rect(x+width*k,29,width,24,tone,.6,{width:1})),
        txt((x+left)/2,70,count,tone),line(x,19,left,19,tone,3)];
    }));
  }
  routes.pixels={
    name:'Pixel art',
    brief:'Build a tiny gallery of glowing space badges. Resize a picture, reflect a star and pack a row of colors into a short record.',
    goal:'Use coordinates, image size, layers and repeated colors to understand a digital picture.',
    lessons:[
      lesson('Count the pixels',
        'A pixel is one little square of a digital picture. Each row has the same number of pixels. Multiply the row width by the number of rows, or divide the total by one dimension to find the other.',
        k=>`A ${k} pixel wide, 6 pixel tall image has ${k} pixels in each of 6 rows. That makes ${k} × 6 = ${k*6} pixels.`,
        (int,j)=>{
          const x=int(8,24),y=int(6,19),n=int(2,8);
          const spec=solid('Pixel display','The bright corner marks a single pixel.',display,[x,y,j===2?n+' frames':'? pixels'],{yaw:-1.2,pitch:.23});
          if(!j)return ask(`An icon is ${x} pixels across and ${y} pixels high. How many pixels does it contain?`,'Pixels',x*y,
            `Count every row. ${x} × ${y}`,spec);
          if(j===1)return ask(`An icon holds ${x*y} pixels arranged in ${y} equal rows. How many pixels are in each row?`,'Pixels across',x,
            `Split the total pixels across the rows. ${x*y} ÷ ${y}`,
            table('Every row has the same width.',['Total','Rows','Width'],[x*y,y,'?']));
          return ask(`An animation uses ${n} frames, each ${x} pixels across and ${y} pixels high. How many pixels are there across all frames, counting repeats?`,'All pixels',n*x*y,
            `Each frame contains ${x} × ${y} = ${x*y}. Across the frames, count ${n} × ${x*y}`,spec);
        }),
      lesson('Zoom and crop',
        'A square zoom multiplies both dimensions by the zoom factor. A crop removes rows or columns. A border on both sides takes space twice. Apply the changes in their stated order.',
        k=>`Make an 8 pixel row ${k} times as wide, then trim one pixel from each end. The final width is 8 × ${k} − 2 = ${k*8-2} pixels.`,
        (int,j)=>{
          const a=int(9,22),b=int(8,19),k=int(2,6),trim=int(1,3);
          if(!j)return ask(`At ${k} times zoom, each original pixel becomes a square ${k} pixels wide. A badge started ${a} pixels across. How wide is it now?`,'New width',a*k,
            `Each original column expands into ${k} columns. ${a} × ${k}`,
            flow('Zoom changes the width of every original column.',['Width',a],['Zoom','× '+k],['New width','?']));
          if(j===1)return ask(`Crop a badge ${a} pixels wide and ${b} high by trimming ${units(trim,'column')} from each side. Keep all rows. How many pixels remain?`,'Pixels',b*(a-2*trim),
            `Remove columns at both edges. (${a} − 2 × ${trim}) × ${b}`,
            parts('The outer strips are trimmed while all rows stay in place.',a+' across',[[trim,'Cut '+trim,'red'],[a-2*trim,'Keep','cyan'],[trim,'Cut '+trim,'red']]));
          return ask(`Zoom a ${a} by ${b} pixel image by a factor of ${k} in both directions. Then trim ${units(trim,'pixel')} from every edge. How many pixels remain?`,'Pixels',(a*k-2*trim)*(b*k-2*trim),
            `After the zoom, trim twice in each direction. (${a} × ${k} − 2 × ${trim}) × (${b} × ${k} − 2 × ${trim})`,
            flow('Zoom before you trim the outer border.',['Pixels',a+' × '+b],['Zoom','× '+k],['Cut',trim+' per edge']));
        }),
      lesson('Mirror a star',
        'Count from the opposite edge after a reflection. With columns starting at zero, the last column is the width minus one. With columns starting at one, the first and last add to the width plus one.',
        k=>`A row has 10 pixels numbered from 0. The final index is 9. The mirror partner of column ${k} is 9 − ${k} = ${9-k}.`,
        (int,j)=>{
          const w=2*int(8,22),column=int(1,w/2-2),h=2*int(7,19),row=int(1,h/2-1);
          if(!j)return ask(`A row has ${w} pixels numbered from 0. A star sits in column ${column}. After a left-right flip, which column holds it?`,'Column',w-column-1,
            `The right edge has index ${w-1}. Count in from there. ${w} − 1 − ${column}`,
            timeline('The same gap from the left becomes a gap from the right.',['First index',0],['Star',column],['Width',w]));
          if(j===1)return ask(`A picture has ${w} columns numbered from 1. Mirror a star in column ${column} from left to right. What is its new column?`,'Column',w+1-column,
            `The star is ${units(column-1,'place')} in from the first column. ${w} − (${column} − 1)`,
            table('With one-based numbering, the final column is the width.',['Width','First index','Star'],[w,1,column]));
          return ask(`A badge is ${w} pixels wide and ${h} high. Both axes start at 0. A dot is at column ${column}, row ${row}. Flip top to bottom, then left to right. What is its new row?`,'Row',h-row-1,
            `Only the top-to-bottom flip changes the row. The last row index is ${h-1}. ${h} − 1 − ${row}`,
            table('A vertical reflection changes the row. A horizontal one keeps it.',['Axis','Size','Dot'],['Columns',w,column],['Rows',h,row]));
        }),
      lesson('Store the badge',
        'Multiply the number of pixels by the bytes used per pixel. In a picture with a palette, a list of colors, the list itself takes up space once. Count only the data described.',
        k=>`Each of ${k*12} pixels uses 2 bytes. With 6 extra bytes for the color list, the picture takes ${k*12} × 2 + 6 = ${24*k+6} bytes.`,
        (int,j)=>{
          const x=int(8,24),y=int(5,18),b=int(2,4),p=int(4,14);
          if(!j)return ask(`A badge has ${x*y} pixels. Storing each takes ${b} bytes. How many bytes do the pixels use?`,'Pixel bytes',x*y*b,
            `Use the byte cost once per pixel. ${x*y} × ${b}`,
            flow('Each pixel gets the same amount of storage.',['Pixels',x*y],['Bytes each',b],['Bytes','?']));
          if(j===1)return ask(`A badge is ${x} by ${y} pixels. Each pixel uses ${b} bytes. How many bytes do the pixels use in all?`,'Pixel bytes',x*y*b,
            `Find the pixel count, then count the bytes. ${x} × ${y} × ${b}`,
            solid('Badge dimensions','Count rows and columns before multiplying by bytes.',display,[x,y,b+' B each'],{yaw:-1.14,pitch:.23}));
          return ask(`A ${x} by ${y} picture uses one byte per pixel. Its separate palette has ${p} colors taking ${b} bytes each. What is the total size in bytes?`,'Total bytes',x*y+p*b,
            `Store the pixel numbers and one copy of the palette. ${x} × ${y} + ${p} × ${b}`,
            table('The badge needs pixel numbers and a single list of colors.',['Data','Count','Bytes each'],['Pixels',x+' × '+y,'one'],['Colors',p,b]));
        }),
      lesson('Layer a glow',
        'In this simple editor, opacity is the share of a pixel’s brightness that comes from the front layer. The rest comes from the back. Multiply each brightness by its share and add.',
        k=>`With a half-opaque glow at ${k*20} over a background of 10, brightness is (${20*k} + 10) ÷ 2 = ${k*10+5}.`,
        (int,j)=>{
          const a=10*int(1,4),b=5*int(10,20),p=10*int(1,9),out=a+(b-a)*p/100;
          const spec=solid('Two brightness layers','The top sheet gives the front layer’s share.',layers,[a,j===2?'?':b,j===0?50:p],{pitch:.55,yaw:-1.17});
          if(!j)return ask(`A front pixel at brightness ${b} has 50% opacity above a background at ${a}. What is the blended brightness?`,'Brightness',(a+b)/2,
            `Each layer contributes half. (${b} + ${a}) ÷ 2`,spec);
          if(j===1)return ask(`A glow at brightness ${b} has ${p}% opacity. The background has brightness ${a}. What is the mixed brightness?`,'Brightness',out,
            `The background supplies ${100-p}%. (${b} × ${p} + ${a} × ${100-p}) ÷ 100`,spec);
          return ask(`A ${p}% opaque glow over brightness ${a} gives a final brightness of ${out}. What brightness does the front glow have?`,'Front brightness',b,
            `Remove the background share, then undo the front weighting. (${out} × 100 − ${a} × ${100-p}) ÷ ${p}`,spec);
        }),
      lesson('Pack a row of colors',
        'A run is an unbroken stretch of the same color. Store a color and a count once per run. Two stretches of the same color separated by other colors need different records.',
        k=>`A row has ${k} color runs. Each run uses a color byte and a count byte. The row takes ${k} × 2 = ${k*2} bytes.`,
        (int,j)=>{
          const a=int(3,10),b=int(3,10),c=int(3,10),n=int(3,16),per=int(2,5),data=[a,b,c,a];
          if(!j)return ask(`A row record says ${a} blue, ${b} gold and ${c} purple pixels in that order. How many pixels in total?`,'Pixels',a+b+c,
            `Add the lengths in the record. ${a} + ${b} + ${c}`,
            table('Each record stores the length of a single color run.',['Blue','Gold','Purple'],[a,b,c]));
          if(j===1)return ask(`A picture has ${n} separate runs. Each stores one color byte and ${per} count bytes. How many bytes do the records occupy?`,'Bytes',n*(per+1),
            `Every run needs both fields. ${n} × (1 + ${per})`,
            table('Pay for both fields in every run record.',['Runs','Color bytes','Count bytes'],[n,'one each',per+' each']));
          return ask(`A row has ${a} blue, ${b} gold, ${c} purple, then ${a} blue pixels. Storing runs costs 2 bytes per run. How many bytes does this save over one byte per pixel?`,'Bytes saved',sum(data)-8,
            `The two blue stretches are separate, so there are four runs. ${a} + ${b} + ${c} + ${a} − 4 × 2`,runRow(data));
        })
    ]
  };


  function stock(s){
    const [a,b,d,labels]=this.data,c=s.colors;
    s.box([-3.1,-.84,0],[3.1,.84,.16],{color:c.slate});
    [a,b,d].forEach((n,i)=>{
      const x=(i-1)*2,color=labels[i]==='Pier'?'cyan':'amber';
      s.box([x-.76,-.71,.17],[x+.76,.71,1.51],{color:c[color],stroke:c.ivory});
      s.box([x-.14,-.73,.19],[x+.14,.73,1.54],{color:c.slate});
      note(s,[x,-.74,.78],n,'text',-7,5);
      note(s,[x,0,1.6],labels[i],color,-14,-10);
    });
  }
  routes.tables={
    name:'Data tables',
    brief:'Run the festival desk. Sort the leaderboard, match orders to kits and recover a count from a flickering display.',
    goal:'Filter rows, count distinct people and combine information from two tables.',
    lessons:[
      lesson('Filter the bookings',
        'A filter keeps only rows that meet the rule. If two conditions must hold, check both on the same row. A row can stand for several bookings or several people.',
        k=>`Keep the morning bookings. One row has ${k*4} people and another has 5. Together the morning rows contain ${k*4} + 5 = ${k*4+5} people.`,
        (int,j)=>{
          const a=int(4,26),b=int(3,21),c=int(4,33),d=int(2,19);
          if(!j)return ask(`Morning groups have ${a} and ${b} people. The evening group has ${c}. How many people are booked for the morning?`,'Morning visitors',a+b,
            `Keep the two morning rows. ${a} + ${b}`,
            table('Read the time before including a group.',['Session','People'],['Morning',a],['Evening',c],['Morning',b]));
          if(j===1)return ask(`At dawn the pier has ${a} visitors and the park ${b}. At dusk the pier has ${c} and the park ${d}. How many visitors at the pier across both sessions?`,'Pier visitors',a+c,
            `Filter by place, then combine both sessions. ${a} + ${c}`,
            table('Stay in the pier column as you move through the sessions.',['Session','Pier','Park'],['Dawn',a,b],['Dusk',c,d]));
          return ask(`At dawn the pier has ${a} pairs and ${b} singles. The park has ${c} singles. At dusk the pier has ${d} pairs. How many people are at the pier at dawn?`,'People',2*a+b,
            `Use only pier bookings at dawn. Each pair counts twice. 2 × ${a} + ${b}`,
            table('Filter by place and time, then count people in each booking.',['Place','Time','Pairs','Singles'],['Pier','Dawn',a,b],['Park','Dawn','—',c],['Pier','Dusk',d,'—']));
        }),
      lesson('Count different visitors',
        'Each visit makes a row. A badge identifies one visitor. Keep just one count for each visitor by removing all repeat visits after their first.',
        k=>`A visitor scans a badge ${k+1} times. Of those scans, ${k} are repeats. For ${k*10} scans overall with no other repeats, there are ${k*9} people.`,
        (int,j)=>{
          const a=int(12,54),b=int(3,15),c=int(2,9);
          if(!j)return ask(`The gate records ${a+b} visits. Exactly ${b} are repeat visits after someone’s first. How many different visitors came?`,'Visitors',a,
            `Remove only the visits after the first. ${a+b} − ${b}`,
            table('Keep one visit per person.',['Visits','Repeats','People'],[a+b,b,'?']));
          if(j===1)return ask(`${a} people visited once, ${b} visited twice and ${c} visited three times. How many visit rows did the desk record?`,'Visit rows',a+2*b+3*c,
            `This time count every visit. ${a} + 2 × ${b} + 3 × ${c}`,
            table('Each person adds one row for every visit.',['Visits each','People'],['Once',a],['Twice',b],['Three times',c]));
          return ask(`There are ${a+2*b+3*c} gate scans. Exactly ${b} people scanned twice, ${c} scanned three times and all others scanned once. How many people visited?`,'Different people',a+b+c,
            `Remove one extra for each double and two for each triple. ${a+2*b+3*c} − ${b} − 2 × ${c}`,
            table('A triple visitor has two scans beyond their first.',['Scans','Twice','Three times'],[a+2*b+3*c,b+' people',c+' people']));
        }),
      lesson('Sort a leaderboard',
        'Here a player’s rank is one plus the number of players with strictly higher scores. Tied players share a rank. The next rank counts everyone ahead, including all the tied players.',
        k=>`If ${k} players beat Rae and anyone else ties Rae, Rae’s rank is still ${k} + 1 = ${k+1}.`,
        (int,j)=>{
          const a=int(3,16),b=int(2,13),c=int(2,19),s=int(34,73);
          if(!j)return ask(`On a high-score board, ${a} players scored more than Mira and ${b} scored less. There are no ties. What is Mira’s rank?`,'Rank',a+1,
            `Count everyone ahead, then include Mira’s place. ${a} + 1`,
            table('Higher scores appear before Mira.',['Above','Below','Mira rank'],[a,b,'?']));
          if(j===1)return ask(`Scores are ${s+7} for ${a} players, ${s} for ${b} players including Rae, and ${s-3} for ${c} others. What rank does Rae share?`,'Rae’s rank',a+1,
            `Only the ${a} players above Rae count toward the rank. ${a} + 1`,
            table('Ties share the place after all higher scores.',['Score','Players'],[s+7,a],[s,b+' with Rae'],[s-3,c]));
          return ask(`${b} players have ${s} points, ${a} have ${s+7}, and ${c} have ${s-3}. Sol is in the lowest group. What rank does Sol have?`,'Sol’s rank',a+b+1,
            `Both higher groups rank ahead of Sol. ${a} + ${b} + 1`,
            table('Sort by points before counting who stands ahead of Sol.',['Points','Players'],[s,b],[s+7,a],[s-3,c+' with Sol']));
        },'Rank is one plus the number of players with a higher score.'),
      lesson('Group stall deliveries',
        'Read the stall name on each delivery. Add quantities that share the same name even if their rows are apart. Multiply boxes by items per box before combining individual items.',
        k=>`The pier gets ${k} boxes of 6 and another 4 singles. Even with a park order in between, the pier gets ${k} × 6 + 4 = ${6*k+4} items.`,
        (int,j)=>{
          const a=int(3,25),b=int(3,22),c=int(4,29),k=int(3,9);
          const spec=solid('Delivery labels','Read the stall names above the boxes and counts on front.',stock,[a,b,c,['Pier','Park','Pier']],{pitch:.4,yaw:-1.35});
          if(!j)return ask(`Deliveries list ${a} hats for the pier, ${b} for the park and ${c} more for the pier. How many hats go to the pier?`,'Pier hats',a+c,
            `Combine both pier entries. ${a} + ${c}`,spec);
          if(j===1)return ask(`Orders show ${a} packs for the pier, ${b} for the park and ${c} for the pier. Each pack holds ${k} badges. How many badges go to the pier?`,'Pier badges',(a+c)*k,
            `Group the pier packs before multiplying. (${a} + ${c}) × ${k}`,spec);
          return ask(`The pier receives ${a} boxes of ${k} badges, then ${c} singles. The park receives ${b} boxes of ${k} badges. How many badges go to both stalls combined?`,'Total badges',(a+b)*k+c,
            `Count the full boxes at both stalls and add the loose badges once. (${a} + ${b}) × ${k} + ${c}`,
            table('Separate loose badges from the full boxes at each stall.',['Stall','Boxes','Per box','Singles'],['Pier',a,k,c],['Park',b,k,'none']));
        }),
      lesson('Match two tables',
        'A shared kit name lets you match an order in one table to its contents in another. Find the matching name first. Then multiply the number of kits by the pieces in that kit.',
        k=>`One list orders ${k} Sun kits. The supply table says each Sun kit contains 8 pieces, so the order needs ${k} × 8 = ${k*8} pieces.`,
        (int,j)=>{
          const n=int(3,16),m=int(3,15),a=int(4,12),b=int(2,9),all=n*a+m*b;
          const spec={say:'Match rows by kit name, even when the order changes.',stack:[
            {type:'table',head:['Order','Kits'],rows:[['Sun',n],['Rain',j===2?'?':m]]},
            {type:'table',head:['Supply','Pieces each'],rows:[['Rain',b],['Sun',a]]}
          ]};
          if(!j)return ask(`Orders list ${n} Sun and ${m} Rain kits. The supply table says ${b} pieces per Rain kit and ${a} per Sun kit. How many pieces fill just the Sun order?`,'Sun pieces',n*a,
            `Match Sun in each table. ${n} × ${a}`,spec);
          if(j===1)return ask(`Pack ${n} Sun kits and ${m} Rain kits. A Rain kit needs ${b} pieces and a Sun kit needs ${a}. How many pieces for the full order?`,'All pieces',all,
            `Multiply within each name, then add. ${n} × ${a} + ${m} × ${b}`,spec);
          return ask(`An order contains ${n} Sun kits and some Rain kits. Rain takes ${b} pieces per kit, Sun takes ${a}. The total is ${all} pieces. How many Rain kits?`,'Rain kits',m,
            `Subtract the known Sun order, then divide by the Rain kit size. (${all} − ${n} × ${a}) ÷ ${b}`,spec);
        }),
      lesson('Recover a missing count',
        'A blank means unknown. A zero means none. Use a known row or column total, subtract the visible entries and check that the completed table adds back to the total.',
        k=>`In a row totaling ${k*10}, one cell is 4 and one is blank. The hidden entry is ${k*10} − 4 = ${k*10-4}.`,
        (int,j)=>{
          const a=int(9,42),b=int(6,30),c=int(8,38),d=int(4,36),total=a+b+c+d;
          if(!j)return ask(`Of ${a+b} bookings, ${a} are for dawn and the rest for dusk. The dusk cell is blank. How many bookings go there?`,'Dusk',b,
            `Subtract the visible count. ${a+b} − ${a}`,
            table('The two sessions add to the total.',['Dawn','Dusk','All'],[a,'?',a+b]));
          if(j===1)return ask(`One column totals ${a+b+c} visitors. Its entries are ${a}, zero, a blank and ${b}. What is the missing count?`,'Missing visitors',c,
            `Zero is known and adds nothing. ${a+b+c} − ${a} − ${b}`,
            table('Only one entry is missing. The zero is a recorded value.',['Stop','Visitors'],['Pier',a],['Lake','Zero'],['Park','?'],['Hill',b]));
          return ask(`A festival has ${total} visitors. Each visitor chooses one place and one time slot. The pier gets ${a} at dawn and ${b} at dusk. The park gets ${c} at dawn. Everyone else goes to the park at dusk. How many is that?`,'Park at dusk',d,
            `Remove both pier sessions and the known park count. ${total} − (${a} + ${b}) − ${c}`,
            table('All four visitor groups together make the grand total.',['Place','Dawn','Dusk'],['Pier',a,b],['Park',c,'?']));
        })
    ]
  };

})(window);
