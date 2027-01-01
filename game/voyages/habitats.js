/* Wild Earth. The observations are fictional records and scale models.
   A question remains complete when its diagram is hidden or used in Daily.
   All live draws use the player's seeded source. Examples have a separate stream. */
(function(w){
  'use strict';
  const routes=w.MCVoyages ||= {};
  const {PI,sin,cos,max,min,ceil,floor}=Math, tau=2*PI;
  const many=(count,f)=>Array.from({length:count},(_,i)=>f(i));
  const numbers=s=>(s.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
  function route(id,name,brief,goal,lessons){routes[id]={name,brief,goal,lessons}}
  function ask(prompt,label,answer,work,visual){
    const q={prompt,label,answer,solution:work+' = '+answer+'.'};
    if(visual.build)q.model=visual;
    else q.pic=visual;
    return q;
  }
  function lesson(title,tip,example,run,givens=''){
    const draw=(int,stage)=>({...run(int,stage),stage});
    function exampleFor(q){
      if(q.stage===0&&!numbers(example).includes(q.answer))return example;
      // Prefer the corresponding stage. A constant in its formula can match
      // a live answer, in which case a sibling stage may be a better example.
      for(let i=0;i<36;i++){
        const stage=(q.stage+floor(i/12))%3;
        const other=run(w.Gen.rng(131,title,i).int,stage);
        const worked=other.prompt+' '+other.solution;
        if(other.prompt!==q.prompt&&!numbers(worked).includes(q.answer))return worked;
      }
      return example;
    }
    return {title,tip,example,exampleFor,givens,draw};
  }

  // A drawing and its verbal description use only the question's givens.
  const art=(say,...items)=>({type:'draw',x:[0,324],y:[0,126],h:144,say,items:items.flat(Infinity)});
  const tone=(label,color)=>String(label).includes('?')?'lime':color;
  const txt=(x,y,label,color='ink')=>({text:[x,y],label:String(label),color:tone(label,color),size:14});
  const line=(x,y,a,b,color='muted',width=2,extra={})=>({seg:[x,y,a,b],color,width,...extra});
  const span=(x,y,a,b,color='cyan')=>line(x,y,a,b,color,1.8,{arrow:'both'});
  const arrow=(x,y,a,b,color='amber')=>line(x,y,a,b,color,2.2,{arrow:true});
  const dot=(x,y,r=4,color='amber')=>({pt:[x,y],color,r});
  const poly=(poly,color,fill=.26,width=1.5)=>({poly,color,fill,width});
  const rect=(x,y,a,b,color='cyan',fill=.28)=>poly([[x,y],[x+a,y],[x+a,y+b],[x,y+b]],color,fill);
  const circle=(x,y,r,color='cyan',fill=.23)=>({circle:[x,y,r],color,fill});
  const table=(say,head,...rows)=>({type:'table',head,say,rows:rows.map(row=>row.map(v=>
    String(v).includes('?')?{s:String(v),color:'lime',fill:'lime'}:String(v)))});
  const bars=(say,rows)=>({type:'cols',h:142,say,rows:rows.map(([name,value,unit],i)=>
    [name,value,['cyan','amber','violet','lime'][i],String(value)+unit])});
  function log(say,...points){
    return art(say,line(48,64,276,64,'muted',3),points.map(([name,num],i)=>{
      const x=48+228*i/(points.length-1),color=['cyan','amber','violet'][i];
      return [txt(x,98,name),dot(x,64,6,color),txt(x,29,num,color)];
    }));
  }
  function plan(say,a,b,opening='',inside=''){
    const ratio=(Number.isFinite(a)&&Number.isFinite(b))?min(3.5,max(1.2,a/b)):2.8;
    const h=min(68,204/ratio),width=ratio*h,x=151-width/2,y=64-h/2;
    return art(say,rect(x,y,width,h,'cyan',.17),span(x,22,x+width,22),
      txt(151,10,a+' m'),txt(x+width+33,64,b+' m'),
      opening?[line(x+width*.25,y+h,x+width*.62,y+h,'amber',5),txt(151,114,opening,'amber')]:[],
      inside?txt(151,64,inside):[]);
  }
  function crowns(total,left,right,shared,question){
    return art('Shared shade lies inside both crowns.',
      circle(122,55,46,'cyan',.22),circle(186,55,46,'amber',.23),
      txt(93,114,left,'cyan'),txt(215,114,right,'amber'),txt(154,54,shared,'ink'),
      txt(273,94,total),txt(275,35,question));
  }
  function splitBar(say,total,part,left,right){
    const fill=298*part/total;
    return art(say,rect(13,52,298,32,'violet',.21),rect(13,52,fill,32,'cyan',.63),
      txt(83,105,left,'cyan'),txt(240,105,right,'violet'),span(13,39,311,39),txt(162,15,total+' total'));
  }

  // The scene builder is stable across rerolls. Geometry uses plain data
  // instead of closures over a task or a saved answer.
  const scenes={};
  function build(scene){scenes[this.part](scene,...this.data)}
  function solid(part,title,say,data,pitch=.51,yaw=-1.22,radius=3.69){
    return {part,title,say,data,build,view:{center:[0,0,0],pitch,yaw,radius}};
  }
  const box=(s,a,b,color,alpha=1,bias=0)=>s.box(a,b,{color:s.colors[color],alpha,bias});
  // Keep flat map boards behind their symbols at any camera angle. Without
  // a depth offset a single wide board can hide all marks on its far half.
  const board=(s,a,b,color)=>box(s,a,b,color,1,-1.32);
  const edge=(s,a,b,color='ivory',width=2,segments=1)=>s.line(a,b,{color:s.colors[color],width,segments});
  const push=(s,a,b,color='amber')=>s.arrow(a,b,{color:s.colors[color],width:2.5,head:7});
  const note=(s,p,label,color='text')=>s.label(p,String(label),{color:s.colors[tone(label,color)],dx:0,dy:0});
  const face=(s,vertices,color,alpha=1,bias=0)=>s.polygon(vertices,{color:s.colors[color],alpha,bias});
  function path(s,f,color,width=2,n=36){
    for(let i=0;i<n;i++)edge(s,f(i/n),f((i+1)/n),color,width);
  }
  function pine(s,x,y,z,h){
    edge(s,[x,y,z],[x,y,z+.56*h],'amber',3);
    for(const [scale,r,color] of [[.23,.296,'teal'],[.49,.226,'sage']]){
      const p=t=>[x+h*r*cos(t),y+h*r*sin(t),z+h*scale];
      for(let i=0;i<7;i++)face(s,[p(i*tau/7),p((i+1)*tau/7),[x,y,z+(scale+.51)*h]],color);
    }
  }
  function water(s,z){
    s.surface((u,v)=>[5.6*u-2.8,3.23*v-1.62,z+.039*sin(6*PI*u+5*v)],
      {nu:24,nv:9,color:s.colors.blue,alpha:.72});
  }
  function trunk(s,r,z0,z1){
    s.surface((u,v)=>[r*cos(u),r*sin(u),v],{u:[0,tau],v:[z0,z1],nu:34,nv:5,color:s.colors.amber});
    face(s,many(36,i=>[r*cos(i*tau/36),r*sin(i*tau/36),z1]),'ivory');
  }
  scenes.grove=(s,rows,each,tag)=>{
    board(s,[-2.71,-1.78,-.69],[2.71,1.78,-.46],'slate');
    // Only an excerpt of the orchard is shown. No hidden row count is encoded.
    for(let j=0;j<3;j++)for(let i=0;i<4;i++)pine(s,i*1.29-1.935,j*1.12-1.1,-.46,1.16);
    note(s,[-2.58,.2,1.04],rows+' rows','cyan');
    note(s,[1.83,-1.79,-.41],each+' each','amber');
    note(s,[1.67,.8,1.08],tag);
  };
  scenes.shadows=(s,pole,poleShade,tree,treeShade)=>{
    board(s,[-2.85,-1.52,-1.33],[2.88,1.46,-1.18],'slate');
    const k=poleShade/pole,n=tree!=='?'?tree/pole:numbers(String(treeShade)).reduce((a,b)=>a+b)/poleShade;
    const h=min(2.51,4.42/k),reference=h/n;
    for(const [x,y,r] of [[-2.13,-.78,reference],[-2.08,.68,h]]){
      edge(s,[x,y,-1.15],[x+k*r,y,-1.15],'amber',4);
      edge(s,[x,y,r-1.15],[x+k*r,y,-1.15],'ivory',1.3);
    }
    edge(s,[-2.13,-.78,-1.15],[-2.13,-.78,reference-1.15],'cyan',3);
    pine(s,-2.08,.68,-1.15,h);
    note(s,[-2.28,.68,h-.89],tree+' m','sage');
    note(s,[-1.86+h*k,.68,-1.03],treeShade+' m','amber');
    note(s,[-2.55,-.78,reference-.98],pole+' m','cyan');
    note(s,[-2.08+k*reference,-1.41,-1.19],poleShade+' m','amber');
  };
  scenes.tape=(s,diameter,around)=>{
    trunk(s,1.33,-1.26,.98);
    for(let i=1;i<=4;i++)path(s,t=>[i*.26*cos(t*tau),i*.26*sin(t*tau),1],'slate',1);
    edge(s,[-1.33,0,1.04],[1.33,0,1.04],'teal',3);
    path(s,t=>[1.36*cos(t*tau),1.36*sin(t*tau),-.37],'cyan',5,64);
    for(let i=0;i<28;i++){
      const a=tau*i/28;
      edge(s,[1.39*cos(a),1.39*sin(a),-.43],[1.39*cos(a),1.39*sin(a),-.32],'slate',1);
    }
    note(s,[0,0,1.29],diameter,'ivory');
    note(s,[0,-1.56,-.63],around,'cyan');
  };

  route('forests','Forest survey',
    'Mira has an orchard map, a shadow photograph and a tape reading. Turn the records into a new map of the grove.',
    'Find how many hectares of clearing remain outside the meadow.',[
    lesson('Count the orchard rows',
      'Count a complete rectangle of planting spots. Each full row contributes the same number. If some spots are empty, subtract them from the full grid.',
      'Six rows of eight spots give 6 × 8 = 48. With three empty spots, the count is 48 − 3 = 45.',
      (int,j)=>{
        const a=int(4,16),b=int(5,18),empty=int(2,b-1);
        const view=(r,n,tag)=>solid('grove','Detail of an orchard','The model shows a small part of the orchard.',[r,n,tag],.64);
        if(!j)return ask(`An orchard has ${a} rows with ${b} trees in each row. How many trees are shown on the full map?`,
          'Trees',a*b,`Multiply the rows by the number in each. ${a} × ${b}`,view(a,b,'? trees'));
        if(j===1)return ask(`The map lists ${a*b} trees, with ${b} trees in each complete row. How many rows are there?`,
          'Rows',a,`Divide the total into equal rows. ${a*b} ÷ ${b}`,view('?',b,a*b+' trees'));
        return ask(`There are ${a} rows of ${b} planting spots. The survey shows ${empty} empty spots in all. How many spots contain a tree?`,
          'Trees',a*b-empty,`Count every spot first. ${a} × ${b} − ${empty}`,view(a,b,empty+' empty'));
      }),
    lesson('Map the canopy',
      'A canopy is the cover formed by the tree crowns. For its percentage, divide covered squares by all squares and multiply by a hundred. Count overlap just once.',
      'In a photo of 80 squares, 20 shaded squares cover a quarter. That gives 20 ÷ 80 = 0.25, or 25%.',
      (int,j)=>{
        const k=int(2,11),total=20*k,p=int(3,17),shaded=p*k,a=int(5,10)*k,b=int(4,9)*k,both=int(1,3)*k;
        if(!j)return ask(`A photo grid has ${total} squares. The canopy shades ${shaded} whole squares. What percentage is shaded?`,
          'Cover (%)',5*p,`Compare shade with the full grid. 100 × ${shaded} ÷ ${total}`,
          splitBar('The cyan share is the shaded area.',total,shaded,shaded+' shaded','?% cover'));
        if(j===1)return ask(`The canopy covers ${5*p}% of a ${total} square grid. How many squares does it cover?`,
          'Shaded squares',shaded,`Multiply by the percentage as a fraction. ${total} × ${5*p} ÷ 100`,
          splitBar('Use the marked percentage of the whole photo.',total,shaded,5*p+'% cover','? squares'));
        return ask(`On a ${total} square grid, pines shade ${a} squares and oaks shade ${b}. Both shade the same ${both} squares. What percentage has any shade?`,
          'Cover (%)',100*(a+b-both)/total,`Remove one copy of the overlap. 100 × (${a} + ${b} − ${both}) ÷ ${total}`,
          crowns(total+' cells',a+' pine',b+' oak',both,'?%'));
      }),
    lesson('Measure a tree with a shadow',
      'At the same moment on level ground, a vertical pole and a tree have the same ratio of height to shadow. A shadow twice as long belongs to something twice as tall.',
      'A pole 2 m tall casts a 3 m shadow. A 12 m shadow is four times as long, so the tree stands 2 × 4 = 8 m tall.',
      (int,j)=>{
        const h=int(1,3),s=int(2,6),n=int(3,10),a=int(2,n*s-2);
        const view=(tree,shadow)=>solid('shadows','Similar triangles','Both shadows form similar triangles with the ground.',[h,s,tree,shadow],.43,-1.24,3.8);
        if(!j)return ask(`A ${h} m pole casts a ${s} m shadow. A tree casts a ${n*s} m shadow. How tall is the tree?`,
          'Height (m)',n*h,`The shadows differ by a factor of ${n}. ${h} × (${n*s} ÷ ${s})`,view('?',n*s));
        if(j===1)return ask(`A ${h} m pole casts a ${s} m shadow. How long is the shadow of a ${n*h} m tree?`,
          'Shadow (m)',n*s,`Scale the shadow by the height ratio. ${s} × (${n*h} ÷ ${h})`,view(n*h,'?'));
        return ask(`A ${h} m pole casts a ${s} m shadow. A path splits the tree shadow into lengths of ${a} m and ${n*s-a} m. Find the tree height.`,
          'Height (m)',n*h,`Join the lengths before scaling. ${h} × (${a} + ${n*s-a}) ÷ ${s}`,view('?',a+' + '+(n*s-a)));
      },'Assume a level field, upright objects and shadows measured at the same time.'),
    lesson('Compare groves fairly',
      'Tree density means the number of trees per hectare. To combine two plots, divide their total count by their total area. Give a larger plot its full weight.',
      'A plot has 60 trees in 2 hectares. A second has 20 in 2 hectares. Together that gives (60 + 20) ÷ (2 + 2) = 20 trees per hectare.',
      (int,j)=>{
        const a=int(2,12),b=int(3,13),r=int(14,68),diff=int(2,13);
        const view=(count,area,density)=>table('Use the same area unit for every count.',['Trees','Hectares','Per ha'],[count,area,density]);
        if(!j)return ask(`A grove has ${a*r} trees across ${a} hectares. How many trees per hectare is that?`,
          'Trees per ha',r,`Divide count by area. ${a*r} ÷ ${a}`,view(a*r,a,'?'));
        if(j===1)return ask(`A plot averages ${r} trees per hectare. Its area is ${b} hectares. How many trees are there?`,
          'Trees',b*r,`Multiply density by area. ${r} × ${b}`,view('?',b,r));
        return ask(`One grove has ${a*r+diff} trees on ${a} hectares. Another has ${b*r-diff} on ${b} hectares. Find their combined density.`,
          'Trees per ha',r,`Pool the counts and areas. (${a*r+diff} + ${b*r-diff}) ÷ (${a} + ${b})`,
          table('Join the two groves before calculating density.',['Grove','Trees','Hectares'],['West',a*r+diff,a],['East',b*r-diff,b]));
      }),
    lesson('Read a trunk tape',
      'For a circular trunk, the distance around equals the diameter times pi. Divide the tape distance by pi to recover the diameter. A radius is half that width.',
      'A circle 20 cm across measures 3.14 × 20 = 62.8 cm around.',
      (int,j)=>{
        const diameter=2*int(5,39),cm=314*diameter/100,start=int(1,18),end=(100*start+314*diameter)/100;
        const view=(across,around)=>solid('tape','A circular trunk','The tape follows the outside of the trunk.',[across,around],.57,-1.23,2.76);
        if(!j)return ask(`The trunk is ${diameter} cm across its center. How far around is it?`,
          'Around (cm)',cm,`Multiply pi by the diameter. 3.14 × ${diameter}`,view(diameter+' cm','? around'));
        if(j===1)return ask(`A tape measures ${cm} cm around a trunk. Find its diameter.`,
          'Diameter (cm)',diameter,`Divide by pi. ${cm} ÷ 3.14`,view('? across',cm+' cm'));
        return ask(`The first tape mark is ${start} cm. One full wrap ends at ${end} cm. Find the trunk radius.`,
          'Radius (cm)',diameter/2,`Subtract the starting mark, then halve the diameter. (${end} − ${start}) ÷ 3.14 ÷ 2`,
          view('? radius',start+' to '+end));
      },'Treat the trunk as circular. Use 3.14 for pi.'),
    lesson('Survey a clearing',
      'A hectare is a square 100 m on each side. Multiply length by width in meters. To change square meters to hectares, move the decimal point four places left.',
      'A rectangle 150 m long and 40 m wide covers 6000 m². Dividing by 10000 gives 0.6 ha.',
      (int,j)=>{
        const a=int(12,29),b=int(5,12),k=int(1,b-2),x=10*a,y=10*b,area=a*b/100;
        if(!j)return ask(`A rectangular clearing measures ${x} m by ${y} m. How many hectares does it cover?`,
          'Area (ha)',area,`Convert after multiplying. ${x} × ${y} ÷ 10000`,
          plan('Multiply the two perpendicular sides.',x,y,'','? ha'));
        if(j===1)return ask(`A rectangular plot covers ${area} ha and is ${x} m long. Find its width in meters.`,
          'Width (m)',y,`First recover square meters. ${area} × 10000 ÷ ${x}`,
          plan('Use area divided by the known side.',x,'?','',area+' ha'));
        return ask(`A ${x} m by ${y} m clearing includes a meadow ${k*10} m wide along its full length. How many hectares remain outside the meadow?`,
          'Remaining (ha)',a*(b-k)/100,`Remove the strip from the width. ${x} × (${y} − ${10*k}) ÷ 10000`,
          art('The amber meadow runs along the full length.',rect(52,25,211,75),rect(52,25,211,75*k/b,'amber',.52),
            txt(157,115,x+' m'),txt(289,63,y+' m'),txt(157,12,k*10+' m strip','amber')));
      },'One hectare (ha) is 10000 square meters.')
  ]);

  scenes.trailcam=(s,files,burst,extra)=>{
    box(s,[-1.83,.43,-1.27],[-1.43,.84,1.5],'amber');
    box(s,[-2.21,-.53,-.59],[-.97,.43,.89],'sage');
    s.surface((a,d)=>[-1.59+.43*cos(a),-.54-d,.15+.43*sin(a)],
      {u:[0,tau],v:[0,.5],nu:22,nv:3,color:s.colors.slate});
    face(s,many(28,i=>[-1.59+.35*cos(i*tau/28),-1.05,.15+.35*sin(i*tau/28)]),'blue');
    s.point([-1.82,-1.09,.34],{color:s.colors.ivory,size:3.2});
    for(let i=0;i<burst;i++){
      const x=.06+i*.18,z=.01+i*.1;
      box(s,[x,-.35,z-.68],[x+1.33,-.29,z+.43],'ivory');
      face(s,[[x+.1,-.37,z-.5],[x+1.21,-.37,z-.5],[x+1.21,-.37,z+.33],[x+.1,-.37,z+.33]],'teal');
    }
    note(s,[1.49,-.54,1.24],burst+' per burst','amber');
    note(s,[-1.3,-.41,1.3],files+' files','cyan');
    note(s,[1,-.72,-1.15],extra);
  };
  scenes.track=(s,prints,length,gap)=>{
    board(s,[-2.88,-1.26,-.42],[2.88,1.26,-.15],'slate');
    const n=prints==='?'?2:prints;
    for(let i=0;i<n;i++){
      const x=-2.23+4.46*i/(n-1),r=min(.19,1.39/n);
      face(s,many(12,k=>[x+r*cos(k*tau/12),r*1.26*sin(k*tau/12),-.12]),'amber');
      for(const z of [-1,0,1]){
        const u=x+r*(1.49-.31*z*z),v=z*r*.99;
        face(s,many(10,k=>[u+.43*r*cos(k*tau/10),v+.43*r*sin(k*tau/10),-.11]),'ivory');
      }
    }
    edge(s,[-2.23,-.69,-.1],[2.23,-.69,-.1],'cyan');
    for(const x of [-2.23,2.23])edge(s,[x,-.79,-.1],[x,-.56,-.1]);
    note(s,[0,-1.27,-.12],length+' cm','cyan');
    note(s,[-1.44,.96,.4],prints+' prints');
    note(s,[1.3,.96,.4],gap+' stride','amber');
  };
  function flight(a,b,c){
    const bird=(x,y,s)=>[line(x-13*s,y+5*s,x,y,'ink',2.5),line(x,y,x+11*s,y+7*s,'ink',2.5)];
    return art('The cyan line measures ground distance between the two landmarks.',
      poly([[8,32],[57,59],[103,32]],'violet'),poly([[231,32],[273,75],[317,32]],'violet'),
      poly([[45,39],[48,84],[58,84],[61,39]],'ink',.78),rect(43,84,20,10,'amber',.75),
      arrow(85,77,237,77),bird(137,92,1.1),bird(161,105,1),bird(183,90,.82),
      span(53,24,273,24),txt(54,111,a,'amber'),txt(275,111,b,'amber'),txt(163,10,c,'cyan'));
  }
  function watches(count,positive){
    const cols=10,m=count/cols,size=min(19.5,89/m);
    return art('Each filled cell marks a watch with at least one sighting.',
      many(count,i=>rect(18+(i%cols)*size,106-(floor(i/cols)+1)*size,size-2,size-2,
         i<positive?'cyan':'muted',i<positive?.68:.08)),txt(262,88,positive+' seen','cyan'),txt(262,51,count+' total'),txt(262,19,'?%'));
  }
  route('wildlife','Wildlife watch',
    'An album of trail photos and lookout notes has arrived. Follow each observation without counting the same visitor twice.',
    'Compare two sets of watches and report the change in sighting frequency.',[
    lesson('Sort the camera bursts',
      'A burst is the set of pictures from one crossing. Set aside blank frames and test shots. Divide the remaining photos by the burst size to count crossing events.',
      'There are 29 files and 5 are tests. With 3 photos per crossing, (29 − 5) ÷ 3 = 8 crossings.',
      (int,j)=>{
        const n=int(5,38),g=int(2,7),blank=int(2,12),test=int(2,9);
        const view=(files,other)=>solid('trailcam','A burst of photographs','The fan shows one complete camera burst.',[files,g,other],.31,-1.16,3.45);
        if(!j)return ask(`A camera saved ${g*n} photos. Every crossing produced ${g} photos. How many crossings did it record?`,
          'Crossings',n,`Count complete bursts. ${g*n} ÷ ${g}`,view(g*n,'? crossings'));
        if(j===1)return ask(`Each of ${n} crossings produced ${g} photos. There are also ${blank} blank files. How many files are there in all?`,
          'Files',g*n+blank,`Add blanks after counting the bursts. ${n} × ${g} + ${blank}`,view('?',blank+' blanks'));
        return ask(`Of ${g*n+blank+test} files, ${blank} are blank and another ${test} are tests. Each crossing accounts for ${g} other files. How many crossings are recorded?`,
          'Crossings',n,`Set aside both kinds of extra file. (${g*n+blank+test} − ${blank} − ${test}) ÷ ${g}`,view(g*n+blank+test,'? crossings'));
      }),
    lesson('Time a passing flock',
      'Ground speed is distance divided by travel time. For a rate per hour, turn minutes into a fraction of an hour. Fifteen minutes is one quarter of an hour.',
      'In 30 minutes at 42 km per hour, a flock covers half of 42 km, or 21 km.',
      (int,j)=>{
        const rate=4*int(6,19),h=int(2,6),minutes=15*int(1,7),pause=int(3,19),km=rate*minutes/60;
        if(!j)return ask(`A flock travels ${h*rate} km in ${h} hours between lookouts. What is its average ground speed?`,
          'Speed (km/h)',rate,`Divide distance by hours. ${h*rate} ÷ ${h}`,flight(h+' h','? km/h',h*rate+' km'));
        if(j===1)return ask(`A flock flies at ${rate} km/h for ${minutes} minutes. How far does it travel?`,
          'Distance (km)',km,`Each hour contains 60 minutes. ${rate} × ${minutes} ÷ 60`,flight(minutes+' min',rate+' km/h','? km'));
        return ask(`A ${km} km trip lasts ${minutes+pause} minutes including a ${pause} minute stop. What is the average speed during flight in km/h?`,
          'Flying speed (km/h)',rate,`Use only the ${minutes} flying minutes. ${km} × 60 ÷ (${minutes+pause} − ${pause})`,
          flight(minutes+pause+' min',pause+' resting',km+' km'));
      }),
    lesson('Match the two lookouts',
      'Animals in both views have been counted twice when you add the two tallies. Subtract one copy of the shared group to count different animals.',
      'One lookout sees 11 animals and another sees 9. Four appear in both views, so 11 + 9 − 4 = 16 different animals.',
      (int,j)=>{
        const a=int(3,16),b=int(4,19),c=int(2,13),n=a+b+c;
        const seen=(west,east,both,all)=>art('The overlap represents animals in both views.',
          circle(122,54,46),circle(184,54,46,'amber'),txt(91,112,'West '+west,'cyan'),txt(214,112,'East '+east,'amber'),
          txt(153,54,both),txt(153,85,'both'),txt(277,88,all),txt(278,42,'unique'));
        if(!j)return ask(`The west lookout sees ${a+c} deer and the east sees ${b+c}. Both see the same ${c} deer. How many different deer appear?`,
          'Different deer',n,`Remove the double count. ${a+c} + ${b+c} − ${c}`,seen(a+c,b+c,c,'?'));
        if(j===1)return ask(`Two views contain ${n} different deer in total. West shows ${a+c} and east shows ${b+c}. How many appear in both views?`,
          'In both views',c,`Excess entries are the repeats. ${a+c} + ${b+c} − ${n}`,seen(a+c,b+c,'?',n));
        return ask(`Only west shows ${a} deer, only east shows ${b}, and both show ${c} more. If each view lists every deer it sees, how many entries are there before matching?`,
          'Entries',a+b+2*c,`The shared deer each contribute two entries. ${a} + ${b} + 2 × ${c}`,
          table('Each view lists the shared group once.',['West only','East only','Both'],[a,b,c]));
      }),
    lesson('Put the watches on one clock',
      'A fair comparison needs the same amount of observation time. For an hourly rate, divide the count by the number of hours. In a quarter hour, multiply the count by four to get the hourly pace.',
      'A watch with 9 sightings in 15 minutes gives 9 × 4 = 36 sightings per hour at that pace.',
      (int,j)=>{
        const n=int(2,12),r=4*int(2,13),d=int(2,16),h=int(1,7),k=int(2,8);
        const logRate=(count,time,speed)=>table('Compare counts over a common length of time.',['Sightings','Minutes','Per hour'],[count,time,speed]);
        if(!j)return ask(`A lookout records ${n*r/4} sightings in ${n*15} minutes. Find the rate per hour.`,
          'Sightings per hour',r,`Scale the count to 60 minutes. ${n*r/4} × 60 ÷ ${15*n}`,logRate(n*r/4,n*15,'?'));
        if(j===1)return ask(`At a steady rate of ${r} sightings per hour, how many sightings would a ${n*15} minute watch record?`,
          'Sightings',n*r/4,`Multiply by the fraction of an hour. ${r} × ${15*n} ÷ 60`,logRate('?',15*n,r));
        return ask(`West records ${h*(r+d)} sightings in ${h} hour${h===1?'':'s'}. East records ${k*r} in ${k} hour${k===1?'':'s'}. How many more sightings per hour does west record?`,
          'Rate gap per hour',d,`Compare rates. ${h*(r+d)} ÷ ${h} − ${k*r} ÷ ${k}`,
          table('Use each station’s own observation time.',['Lookout','Sightings','Hours'],['West',h*(r+d),h],['East',k*r,k]));
      }),
    lesson('Follow a trackway',
      'One stride is the gap between successive prints of the same foot. Count the gaps, which number one fewer than the prints. A total distance divided by that gap count gives the average stride.',
      'Five prints of the same foot mark four strides. Over 120 cm, the average stride is 120 ÷ 4 = 30 cm.',
      (int,j)=>{
        const steps=int(3,11),stride=int(22,81),distance=steps*stride,offset=int(4,23);
        const view=(count,d,g)=>solid('track','A line of tracks',count==='?'?'Only the first and last print are shown.':'Every mark belongs to the same foot.',[count,d,g],.85,-1.35);
        if(!j)return ask(`A photo shows ${steps+1} prints from the same foot over ${distance} cm. Find the average stride length.`,
          'Stride (cm)',stride,`Count the gaps. ${distance} ÷ (${steps+1} − 1)`,view(steps+1,distance,'?'));
        if(j===1)return ask(`The first and last prints are ${distance} cm apart. Strides are exactly ${stride} cm. How many prints of that foot are there, including both ends?`,
          'Prints',steps+1,`Restore the initial print. ${distance} ÷ ${stride} + 1`,view('?',distance,stride+' cm'));
        return ask(`The first print lies at ${offset} cm on a ruler. There are ${steps+1} prints of the same foot, spaced ${stride} cm apart. At which centimeter mark is the last one?`,
          'Last mark (cm)',offset+distance,`Add the full span to the start. ${offset} + (${steps+1} − 1) × ${stride}`,
          view(steps+1,'?',stride+' cm'));
      }),
    lesson('Mark the occupied watches',
      'Mark a watch once if any animal appears. The percentage of marked watches uses every watch in the denominator. Subtract percentages to find a change in percentage points.',
      'From 20 watches, 8 marked rows mean 40%. If the next set reaches 55%, the increase is 55 − 40 = 15 percentage points.',
      (int,j)=>{
        const m=int(1,3),n=20*m,p=int(2,11),r=int(2,9),k=int(2,9);
        if(!j)return ask(`Observers saw wildlife in ${p*m} of ${n} equal watches. What percentage of watches had a sighting?`,
          'Marked (%)',p*5,`Count watches with a sighting. 100 × ${p*m} ÷ ${n}`,watches(n,p*m));
        if(j===1)return ask(`If the sighting rate stays at ${5*p}% over ${20*k} similar watches, how many marked watches are expected?`,
          'Expected watches',p*k,`Multiply by the observed share. ${20*k} × ${5*p} ÷ 100`,
          table('This is an expected count across similar watches.',['Watches','Rate','Expected'],[20*k,5*p+'%','?']));
        return ask(`Spring has sightings on ${m*p} of ${n} watches. Summer has sightings on ${k*(p+r)} of ${k*20}. Find the increase in percentage points.`,
          'Percentage points',r*5,`Compare percentages. 100 × ${k*(p+r)} ÷ ${20*k} − 100 × ${m*p} ÷ ${n}`,
          table('Each season has its own set of watches.',['Season','Marked','All'],['Spring',m*p,n],['Summer',k*(p+r),20*k]));
      })
  ]);

  scenes.gauge=(s,start,end,change)=>{
    water(s,-.38);
    for(const [x,n] of [[-1.5,start],[1.5,end]]){
      box(s,[x-.18,-.16,-1.36],[x+.18,.16,1.32],'ivory');
      for(let i=0;i<13;i++){
        const z=-1.1+.18*i;
        edge(s,[x-.18,-.18,z],[x+(i%3?-.03:.13),-.18,z],'slate',1.4);
      }
      note(s,[x,.11,1.5],n+' cm','cyan');
    }
    push(s,[-.96,0,.43],[.96,0,.43]);
    note(s,[0,-1,-.78],change,'amber');
  };
  scenes.channels=(s,width,depth,speed)=>{
    box(s,[-2.63,-1.48,-1],[2.63,1.48,.39],'blue',.37);
    for(const x of [-2.67,2.67])box(s,[x-.19,-1.48,-1.18],[x+.19,1.48,.71],'sage');
    for(let i=-1;i<=1;i++)push(s,[i*1.32,1.23,.47],[i*1.32,-1.17,.47]);
    edge(s,[-2.46,-1.51,.34],[2.46,-1.51,.34],'ivory',2);
    edge(s,[-2.46,-1.51,.34],[-2.46,-1.51,-1],'ivory',2);
    note(s,[0,-1.56,-.05],width,'ivory');
    note(s,[-2.46,-1.59,-.74],depth,'cyan');
    note(s,[.22,1.31,.98],speed,'amber');
  };
  scenes.fork=(s,a,b,total)=>{
    board(s,[-2.89,-2.12,-.6],[2.89,2.13,-.39],'sage');
    const track=(x,y,a,b,c)=>{
      const dx=a-x,dy=b-y,len=Math.hypot(dx,dy),u=-.49*dy/len,v=.49*dx/len;
      face(s,[[x-u,y-v,-.34],[x+u,y+v,-.34],[a+u,b+v,-.34],[a-u,b-v,-.34]],'blue',1,-.58);
      push(s,[x,y,-.17],[a,b,-.17],c);
    };
    track(-2.28,1.61,0,0,'ivory');track(2.28,1.61,0,0,'ivory');track(0,.24,0,-1.92,'amber');
    for(const x of [-1.76,1.76])for(let i=0;i<2;i++)pine(s,x+.39*i,-1.33+.86*i,-.33,.91);
    note(s,[-2.08,1.49,.34],a,'ivory');note(s,[2.07,1.48,.32],b,'ivory');
    note(s,[.04,-1.62,.32],total,'amber');
  };
  function riverDepths(entries){
    const maxDepth=max(...entries.map(x=>Number(x)||0)),w=258/entries.length;
    return art('Each sounding measures from the surface down to the riverbed.',
      line(24,109,300,109,'cyan',3),entries.map((depth,i)=>{
        const x=33+w*i,k=Number(depth)?depth/maxDepth:0;
        return [k?rect(x,109-k*74,w-2,k*74,'cyan',.41):[],txt(x+w/2,14,depth+' cm')];
      }));
  }
  function drifting(a,b,c){
    return art('Follow the leaf downstream between the marked points.',
      poly([[10,53],[76,42],[159,56],[222,45],[314,56],[314,96],[222,84],[159,95],[76,80],[10,91]],'cyan',.23),
      arrow(35,67,284,69),poly([[117,68],[137,82],[162,69],[138,58]],'lime',.75),
      line(39,31,39,103,'muted',5),line(287,31,287,103,'muted',5),txt(159,109,a,'amber'),txt(81,16,b),txt(238,16,c));
  }
  function reservoir(left,right,detail){
    return art('Only the difference between inflow and outflow changes storage.',
      rect(102,25,120,76,'cyan',.22),arrow(8,60,111,60,'cyan'),arrow(209,60,316,60,'amber'),
      txt(58,86,left,'cyan'),txt(266,86,right,'amber'),txt(162,42,detail));
  }
  route('rivers','River survey',
    'Follow a river from a striped gauge to the reservoir. Work out what moves past a point and what stays behind.',
    'Balance incoming and outgoing water over a timed interval.',[
    lesson('Read the river gauge',
      'For a rise, subtract the earlier reading from the later one. For a fall, work in the opposite direction. If a gauge is reading high, take that extra amount off before comparing.',
      'A gauge rises from 58 cm to 83 cm. Count 2 to reach 60, then 23 more. The river rose 25 cm.',
      (int,j)=>{
        const start=int(58,181),change=int(4,46),bias=int(2,15);
        const view=(end,info)=>solid('gauge','Reading a gauge','The labels give the readings on this sample gauge.',[start,end,info],.3);
        if(!j)return ask(`The gauge reads ${start} cm at dawn and ${start+change} cm at noon. How far did the surface rise?`,
          'Rise (cm)',change,`Compare the same mark on the gauge. ${start+change} − ${start}`,view(start+change,'? rise'));
        if(j===1)return ask(`Starting at ${start} cm, the river falls ${change} cm. What does the gauge read now?`,
          'Reading (cm)',start-change,`Subtract the fall. ${start} − ${change}`,view('?',change+' cm fall'));
        return ask(`The old gauge read ${start} cm correctly. The replacement reads ${start+change+bias} cm but always reads ${bias} cm too high. Find the actual rise.`,
          'Actual rise (cm)',change,`Correct the new reading first. ${start+change+bias} − ${bias} − ${start}`,view(start+change+bias,bias+' high'));
      }),
    lesson('Average the depth readings',
      'For equal strips, add depths and divide by the number of strips. When widths differ, multiply each depth by its strip width and divide the total by the full width.',
      'A strip 2 m wide is 60 cm deep. A strip 1 m wide is 30 cm deep. The mean depth is (2 × 60 + 1 × 30) ÷ 3 = 50 cm.',
      (int,j)=>{
        const d=int(38,118),a=int(3,12),b=int(2,15),m=int(2,7),n=int(1,6),k=int(1,4);
        const x=d-a,y=d+a+b,z=d-b;
        if(!j)return ask(`Three equal strips have depths ${x}, ${y} and ${z} cm. Find the mean depth in centimeters.`,
          'Mean (cm)',d,`Share the summed depths equally. (${x} + ${y} + ${z}) ÷ 3`,riverDepths([x,y,z]));
        if(j===1)return ask(`The mean depth of three equal strips is ${d} cm. Two strips are ${x} and ${y} cm deep. Find the third depth.`,
          'Depth (cm)',z,`Recover the total before subtracting. 3 × ${d} − ${x} − ${y}`,riverDepths([x,y,'?']));
        return ask(`One strip is ${m} m wide and ${d-n*k} cm deep. The next is ${n} m wide and ${d+m*k} cm deep. Find the mean depth across their combined width.`,
          'Mean (cm)',d,`Weight each depth by its width. (${m} × ${d-n*k} + ${n} × ${d+m*k}) ÷ (${m} + ${n})`,
          table('Wider strips contribute more to the mean.',['Strip','Width (m)','Depth (cm)'],['West',m,d-n*k],['East',n,d+m*k]));
      }),
    lesson('Size a moving block of water',
      'Flow per second equals the open cross section times the average downstream speed. In a rectangular channel, multiply width by depth to get that area. Take out solid obstacles first.',
      'A channel 4 m wide and 2 m deep has 8 m² of open area. At 3 m/s it carries 8 × 3 = 24 m³ per second.',
      (int,j)=>{
        const width=int(5,19),d=int(2,6),v=int(2,14)/2,k=int(2,7),q=width*d*v;
        const view=(speed)=>solid('channels','River cross section','The arrows point downstream through the open area.',
          [width+' m wide',d+' m deep',speed+' m/s'],.47,-1.21,3.7);
        if(!j)return ask(`A rectangular channel is ${width} m wide and ${d} m deep. Mean flow speed is ${v} m/s. How many cubic meters pass each second?`,
          'Flow (m³/s)',q,`Multiply width, depth and speed. ${width} × ${d} × ${v}`,view(v));
        if(j===1)return ask(`A ${width} m wide, ${d} m deep rectangular channel carries ${q} m³/s. Find its mean flow speed.`,
          'Speed (m/s)',v,`Divide the flow by the cross section. ${q} ÷ (${width} × ${d})`,view('?'));
        return ask(`A bridge opening spans ${width*d} m². A pier blocks ${k} m². Water passes through the rest at ${v} m/s. Find the flow in cubic meters per second.`,
          'Flow (m³/s)',(width*d-k)*v,`Subtract blocked area. (${width*d} − ${k}) × ${v}`,
          art('The amber pier removes area from the opening.',rect(51,19,222,73),rect(162-111*k/(width*d),19,222*k/(width*d),73,'amber',.92),
            txt(74,111,width*d+' m²'),txt(164,111,k+' m² pier','amber'),txt(259,111,v+' m/s')));
      }),
    lesson('Track a drifting leaf',
      'For each stretch of steady flow, multiply speed by elapsed time. Use seconds with meters per second. A minute gives sixty such steps. Add the distances for successive stretches.',
      'A leaf drifts at 2 m/s for half a minute. That is 2 × 30 = 60 m.',
      (int,j)=>{
        const v=int(2,7)/2,n=int(12,69),m=int(3,15),d=int(1,5)/2;
        if(!j)return ask(`A leaf drifts at ${v} m/s for ${n} seconds. How far downstream does it travel?`,
          'Distance (m)',v*n,`Each second adds the same distance. ${v} × ${n}`,drifting(v+' m/s',n+' s','? m'));
        if(j===1)return ask(`The current carries a leaf at ${v} m/s for ${m} minutes. Find the distance in kilometers.`,
          'Distance (km)',v*m*6/100,`Convert minutes to seconds and meters to kilometers. ${v} × ${m} × 60 ÷ 1000`,drifting(v+' m/s',m+' min','? km'));
        return ask(`A leaf travels ${n} seconds at ${v} m/s and then ${m} seconds at ${v+d} m/s. How far does it drift in all?`,
          'Total (m)',n*v+m*(v+d),`Add the two stretches. ${n} × ${v} + ${m} × ${v+d}`,
          table('Distance comes from speed and time in the same row.',['Reach','Time (s)','Speed (m/s)'],['Upper',n,v],['Lower',m,v+d]));
      }),
    lesson('Join the streams',
      'At a steady junction, the total coming in equals the total going out. Trace the arrows. To find a missing stream, balance the totals on the two sides.',
      'Streams carrying 42 and 18 liters each second meet. A side channel takes 10 liters each second. The main channel gets 42 + 18 − 10 = 50 L/s.',
      (int,j)=>{
        const a=int(18,87),b=int(8,48),c=int(3,16);
        const view=(x,y,z)=>solid('fork','A river junction','Both upstream branches feed the channel below.',
          [x+' L/s',y+' L/s',z+' L/s'],.81,-1.54,3.72);
        if(!j)return ask(`Streams carrying ${a} L/s and ${b} L/s join. What is the flow downstream?`,
          'Flow (L/s)',a+b,`Add both incoming flows. ${a} + ${b}`,view(a,b,'?'));
        if(j===1)return ask(`The channel below a fork carries ${a+b} L/s. One incoming branch brings ${a} L/s. Find the other branch’s flow.`,
          'Branch (L/s)',b,`Remove the known contribution. ${a+b} − ${a}`,view(a,'?',a+b));
        return ask(`Streams carrying ${a} and ${b} L/s join. A side channel then takes ${c} L/s. What flow remains in the main channel?`,
          'Main flow (L/s)',a+b-c,`Add first, then subtract the diversion. ${a} + ${b} − ${c}`,
          art('Both incoming flows supply the main channel and the side channel.',
            arrow(72,98,155,66),arrow(72,28,155,60),arrow(167,62,277,62,'cyan'),arrow(168,68,227,96,'violet'),
            txt(43,109,a+' L/s','amber'),txt(43,19,b+' L/s','amber'),txt(255,105,c+' L/s','violet'),txt(264,42,'? L/s')));
      },'Treat the flows as steady. No water collects or is lost at the junction.'),
    lesson('Balance the reservoir',
      'Subtract outgoing liters per minute from incoming liters per minute. Multiply this net gain by the number of minutes. Keep the amount already stored in a separate column.',
      'A model pond starts with 40 L. Each minute 13 L enters and 8 L leaves. After 6 minutes it holds 40 + (13 − 8) × 6 = 70 L.',
      (int,j)=>{
        const out=int(4,26),gain=int(3,18),n=int(4,46),input=out+gain,now=int(42,214);
        const view=detail=>reservoir(input+' L/min',out+' L/min',detail);
        if(!j)return ask(`A model reservoir gains ${input} L/min from a pipe and releases ${out} L/min. How many liters stay behind each minute?`,
          'Net gain (L/min)',gain,`Subtract the outflow. ${input} − ${out}`,view('? L/min'));
        if(j===1)return ask(`Water enters at ${input} L/min and leaves at ${out} L/min. How many minutes does it take to add ${gain*n} L to storage?`,
          'Minutes',n,`Divide by the net rate. ${gain*n} ÷ (${input} − ${out})`,view('add '+gain*n+' L'));
        return ask(`Start with ${now} L in storage. For ${n} minutes, ${input} L/min enters and ${out} L/min leaves. Find the final volume.`,
          'Stored (L)',now+n*gain,`Add the net increase to the start. ${now} + ${n} × (${input} − ${out})`,view(now+' L start'));
      })
  ]);

  scenes.shuttle=(s,seats,load,extra)=>{
    box(s,[-2.52,-1.12,-.87],[2.43,1.14,-.36],'slate');
    for(let i=0;i<5;i++){
      const x=-2.43+i*.96;
      box(s,[x,-1.05,-.52],[x+.96,1.05,.78],'teal');
      for(const d of [-1,1])face(s,[[x+.11,d*1.09,.07],[x+.85,d*1.09,.07],
        [x+.85,d*1.09,.62],[x+.11,d*1.09,.62]],'blue',1,.045);
    }
    box(s,[-2.52,-1.13,.76],[2.44,1.14,.92],'ivory',1,.28);
    face(s,[[2.4,-.87,.04],[2.4,.87,.04],[2.4,.87,.62],[2.4,-.87,.62]],'blue');
    for(const d of [-.32,-.46,-.6])edge(s,[2.44,-.41,d],[2.44,.41,d],'ivory',1.45);
    for(const x of [-1.49,1.39])for(const d of [-1,1]){
      s.surface((a,u)=>[x+.446*cos(a),d*(.92+.24*u),-.78+.446*sin(a)],
        {u:[0,tau],nu:20,nv:2,color:s.colors.slate});
      face(s,many(20,i=>[x+.435*cos(tau*i/20),1.17*d,-.78+.435*sin(tau*i/20)]),'slate');
      s.point([x,d*1.18,-.78],{color:s.colors.ivory,size:4});
    }
    for(const y of [-.74,.74])s.point([2.42,y,-.38],{color:s.colors.amber,size:4});
    note(s,[0,0,1.42],seats+' seats','cyan');
    note(s,[-1.18,-1.69,-.34],load+' riders','ivory');
    note(s,[1.33,-1.69,-.34],extra,'amber');
  };
  scenes.picnic=(s,width,depth,cell,aisle)=>{
    const k=5.46/max(width,depth),x=k*width/2,y=k*depth/2;
    board(s,[-x,-y,-.36],[x,y,-.16],'teal');
    if(aisle)box(s,[-x,-y,-.15],[-x+k*aisle,y,-.09],'amber',1,-.39);
    // Show a single known cell in the corner. The player finds the count.
    const step=cell*k;
    box(s,[x-step,-y,-.13],[x,-y+step,-.064],'sage');
    const a=x-step/2,b=-y+step/2;
    box(s,[a-.056,b-.056,-.07],[a+.056,b+.056,.44],'slate');
    box(s,[a-step*.31,b-step*.23,.44],[a+step*.31,b+step*.23,.55],'ivory');
    note(s,[0,-y-.41,-.17],width+' m','cyan');
    note(s,[x+.29,.39,-.05],depth+' m','cyan');
    if(aisle)note(s,[-x,y,.2],aisle+' m aisle','amber');
    note(s,[a,b,.93],cell+' m','ivory');
  };
  function trail(a,b,c,total){
    return art('Trace all three sections to return to the gate.',
      circle(150,55,22,'cyan'),line(51,32,153,102,'lime',3),line(153,102,253,32,'amber',3),
      line(51,32,253,32,'cyan',3),dot(51,32),dot(153,102),dot(253,32),
      txt(77,84,a+' m','lime'),txt(224,84,b+' m','amber'),txt(151,14,c+' m','cyan'),txt(286,65,total));
  }
  function meadow(a,b,gate='',divider=false){
    return art('Trace the outside edge and any divider once.',
      rect(56,22,192,74,'cyan',.16),gate?line(80,96,121,96,'amber',6):[],
      divider?line(152,22,152,96,'amber',3):[],txt(152,10,a+' m'),txt(281,62,b+' m'),
      gate?txt(100,112,gate,'amber'):[],divider?txt(204,112,'divider','amber'):[]);
  }
  route('parks','National parks',
    'Lay out a day at Heron Lake. Compare loop trails, match a shuttle to the group and draw a picnic plan.',
    'Check the visitor desk’s total for a group outing.',[
    lesson('Trace the lake loop',
      'Add the sections of a trail to find its length. When two paths share an approach, cross that part off both lists before comparing the distances.',
      'Two walks share a 300 m approach. One adds 700 m and the other 450 m. The shorter option saves 700 − 450 = 250 m.',
      (int,j)=>{
        const a=25*int(6,28),b=25*int(7,31),c=25*int(4,21),short=25*int(2,5);
        if(!j)return ask(`The three sections of the lake loop measure ${a} m, ${b} m and ${c} m. How long is the full loop?`,
          'Loop (m)',a+b+c,`Add each section once. ${a} + ${b} + ${c}`,trail(a,b,c,'? m'));
        if(j===1)return ask(`A ${a+b+c} m loop starts with stretches of ${a} m and ${b} m. How long is the return leg?`,
          'Return (m)',c,`Remove the two known lengths. ${a+b+c} − ${a} − ${b}`,trail(a,b,'?',a+b+c+' m'));
        return ask(`Both walks share a ${c} m approach. The long way then uses ${a} m and ${b} m trails. A footbridge crosses instead in ${short} m. How much distance does it save?`,
          'Saved (m)',a+b-short,`Cancel the common approach. ${a} + ${b} − ${short}`,
          art('The shared approach adds the same distance to each route.',
            line(21,44,106,44),line(106,44,183,96,'cyan'),line(183,96,282,44,'cyan'),line(106,44,282,44,'amber',3),
            txt(57,27,c+' m'),txt(116,89,a+' m'),txt(258,89,b+' m'),txt(191,27,short+' m','amber')));
      }),
    lesson('Set a walking pace',
      'Minutes per kilometer tells you how long to budget for each kilometer. Multiply by distance for walking time. Subtract breaks before using elapsed time to calculate pace.',
      'Walking 4 km at 15 minutes per kilometer takes 60 minutes. One 12 minute break brings the trip to 72 minutes.',
      (int,j)=>{
        const a=int(2,12),b=int(2,8),pace=int(10,24),pause=int(3,25);
        const view=(minutes,km,speed)=>log('Count only walking minutes for the pace.',
          ['Distance',km+' km'],['Pace',speed+' min/km'],['Time',minutes+' min']);
        if(!j)return ask(`A trail is ${a} km long. At ${pace} minutes per kilometer, how many minutes will the walk take?`,
          'Minutes',a*pace,`Multiply distance by pace. ${a} × ${pace}`,view('?',a,pace));
        if(j===1)return ask(`A ${a} km trip takes ${a*pace+pause} minutes including a ${pause} minute break. Find the walking pace in minutes per kilometer.`,
          'Pace (min/km)',pace,`Use only time in motion. (${a*pace+pause} − ${pause}) ÷ ${a}`,
          table('Remove the break from the trip time.',['Distance','Total','Break'],[a+' km',a*pace+pause+' min',pause+' min']));
        return ask(`Walk ${a} km out and ${b} km back along another trail. Allow ${pace} minutes per kilometer and one ${pause} minute break. How many minutes altogether?`,
          'Total (min)',(a+b)*pace+pause,`Add both distances, then allow for the break. (${a} + ${b}) × ${pace} + ${pause}`,
          log('Both trails use the same walking pace.',['Out',a+' km'],['Pause',pause+' min'],['Back',b+' km']));
      }),
    lesson('Dispatch the park shuttle',
      'Fill complete shuttles first. Any people left over need one more trip. To find empty seats, multiply the number of trips by capacity and subtract the riders.',
      'With 27 visitors and 12 passenger seats, two loads carry 24. The last three visitors need a third trip.',
      (int,j)=>{
        const seats=int(9,24),full=int(2,10),extra=int(1,seats-1),total=seats*full+extra,first=int(4,8);
        const view=info=>solid('shuttle','Shuttle capacity','Each trip can carry up to the stated seat count.',
          [seats,total,info],.36,-1.14,3.63);
        if(!j)return ask(`${total} people are waiting. The shuttle has ${seats} passenger seats. What is the fewest trips that can carry everyone?`,
          'Trips',full+1,`${full} full loads leave ${extra} rider${extra===1?'':'s'}. Add one final trip. ${full} + 1`,view('? trips'));
        if(j===1)return ask(`The shuttle seats ${seats} passengers. It carries ${total} visitors in ${full+1} trips. How many passenger seats went unused across those trips?`,
          'Unused seats',seats-extra,`Subtract actual riders from available places. ${seats} × ${full+1} − ${total}`,view(full+1+' trips'));
        return ask(`A group has ${total+first} visitors. A van carries ${first} away on the first trip. A shuttle with ${seats} passenger seats takes the rest. How many trips in all, counting the van?`,
          'All trips',full+2,`After the van, ${total} remain. That takes ${full} full loads and one partial load. 1 + ${full} + 1`,
          table('Count the van once and group the remaining visitors.',['Group','Van','Shuttle'],[total+first,first+' riders',seats+' seats']));
      }),
    lesson('Lay out the picnic spaces',
      'Use whole square spaces in straight rows parallel to the pavilion walls. Round down on each side before multiplying the counts. Reserve a walking aisle first.',
      'A 13 m by 9 m floor fits four 3 m spaces along its length and three across its width. That gives 4 × 3 = 12 spaces.',
      (int,j)=>{
        const d=int(2,5),x=d*int(3,12)+int(1,d-1),y=d*int(3,8)+int(0,d-1),aisle=int(1,d+1);
        const view=(a,b,k)=>solid('picnic','A square picnic space','The corner square marks one picnic space.',
          [a,b,d,k],.83,-1.31,3.89);
        if(!j)return ask(`A wall is ${x} m long. Each marked picnic space needs ${d} m along the wall. How many full spaces fit in a single row?`,
          'Spaces',floor(x/d),`Only whole spaces count. ${x} ÷ ${d} rounded down`,
          art('Place full spaces end to end along the wall.',line(32,89,292,89,'cyan',4),
            rect(32,48,260*d/x,41,'amber'),span(32,31,292,31),txt(162,16,x+' m'),txt(68,109,d+' m each','amber')));
        if(j===1)return ask(`A pavilion is ${x} m by ${y} m. How many square spaces with side ${d} m fit in straight rows parallel to the walls?`,
          'Spaces',floor(x/d)*floor(y/d),`Count full spaces on each side. ${floor(x/d)} × ${floor(y/d)}`,view(x,y,0));
        return ask(`The floor measures ${x} m by ${y} m. An aisle takes ${aisle} m off the first dimension. In rows parallel to the walls, how many square spaces of side ${d} m fit?`,
          'Spaces',floor((x-aisle)/d)*floor(y/d),`That leaves ${x-aisle} m by ${y} m. Keep whole rows and columns. ${floor((x-aisle)/d)} × ${floor(y/d)}`,view(x,y,aisle));
      }),
    lesson('Mark the meadow boundary',
      'A rectangle has two equal pairs of sides. Add one length and one width and double. Leave out open gates and include each internal divider just once.',
      'A 30 m by 20 m meadow has 100 m around it. A 4 m gate leaves 96 m of rope.',
      (int,j)=>{
        const x=int(26,88),y=int(12,24),g=int(2,8),p=2*(x+y);
        if(!j)return ask(`A rectangular meadow is ${x} m long and ${y} m wide. How long is its complete boundary?`,
          'Perimeter (m)',p,`Double the sum of neighboring sides. 2 × (${x} + ${y})`,meadow(x,y));
        if(j===1)return ask(`The outside of a rectangle uses ${p-g} m of rope plus a ${g} m gate. Its length is ${x} m. Find its width.`,
          'Width (m)',y,`Restore the gate and halve the perimeter. (${p-g} + ${g}) ÷ 2 − ${x}`,meadow(x,'?',g+' m gate'));
        return ask(`A ${x} m by ${y} m meadow needs rope around its outside and one divider across the shorter width. Leave a ${g} m gate in the outside boundary. How much rope is needed?`,
          'Rope (m)',p+y-g,`Count three widths, two lengths and one opening. 3 × ${y} + 2 × ${x} − ${g}`,meadow(x,y,g+' m gate',true));
      }),
    lesson('Check the pass receipts',
      'Build a subtotal for each price. A family fee is added only once. To find a missing count, remove the known charges before dividing by the price of one pass.',
      'Three passes at $8 and two at $5 cost $34. One $2 fee gives $36 in all.',
      (int,j)=>{
        const x=int(3,16),y=int(2,11),a=int(8,18),b=int(2,7),total=x*a+y*b,fee=int(2,9);
        const view=(count,other)=>table('Multiply each count by the price on its own row.',
          ['Pass','Count','Price'],['Adult',x,'$'+a],['Youth',count,'$'+b],other);
        if(!j)return ask(`The park sells ${x} adult passes at $${a} each and ${y} youth passes at $${b} each. How many dollars does it take in?`,
          'Sales ($)',total,`Add both subtotals. ${x} × ${a} + ${y} × ${b}`,view(y,['Sales','','?']));
        if(j===1)return ask(`A $${total} receipt includes ${x} adult passes at $${a} each. The rest are youth passes at $${b} each. How many youth passes were sold?`,
          'Youth passes',y,`Set aside the adult sales. (${total} − ${x} × ${a}) ÷ ${b}`,view('?',['Sales','','$'+total]));
        return ask(`A group buys ${x} passes at $${a} and ${y} passes at $${b}. A single $${fee} booking fee applies. How many dollars are due?`,
          'Total ($)',total+fee,`Charge the fee once. ${x} × ${a} + ${y} × ${b} + ${fee}`,view(y,['Booking','once','$'+fee]));
      })
  ]);

  scenes.planet=(s,value,part)=>{
    const lit=part==='arc'?value/15:24-value,label=value+(part==='arc'?'° lit':' h dark');
    // Solstice model, light from negative x. For a latitude λ and tilt β,
    // daylight covers cos(hour angle) < tan(β)tan(λ) with this choice of axes.
    const tilt=.408*(lit<12?-1:1),lat=Math.atan(-cos(PI*lit/24)/Math.tan(tilt)),r=1.48;
    const n=sin(tilt),h=cos(tilt);
    for(const [x,color] of [[1,'slate'],[-1,'blue']]){
      s.surface((a,b)=>[x*r*cos(a)*cos(b),r*sin(a)*cos(b),r*sin(b)],
        {u:[-PI/2,PI/2],v:[-PI/2,PI/2],nu:20,nv:16,color:s.colors[color]});
    }
    const map=(t,lat,k)=>[k*(cos(lat)*cos(t)*h-sin(lat)*n),k*cos(lat)*sin(t),k*(cos(lat)*cos(t)*n+sin(lat)*h)];
    path(s,t=>map(t*tau,lat,r+.036),'amber',3.4,72);
    path(s,t=>map(t*tau,0,r+.023),'ivory',1,56);
    edge(s,[2*n,0,-2*h],[-2*n,0,2*h],'ivory',1.8,32);
    for(let k=-1;k<=1;k++)push(s,[-3.24,0,k*.64],[-1.74,0,k*.64],'amber');
    note(s,[-3.21,0,1.24],'Sun','amber');
    note(s,[1.86,0,.54],label,'text');
    note(s,[1.86,0,-.49],'? h lit','lime');
  };
  scenes.snowline=(s,start,finish,weeks)=>{
    const ridge=(t,u)=>{
      const r=(1-u)*(1+.17*sin(7*t)+.12*cos(3*t));
      return [2.33*r*cos(t)+.25*u,1.74*r*sin(t),-.96+2.88*u];
    };
    for(const [a,b,color] of [[0,.28,'teal'],[.28,.53,'slate'],[.53,.69,'blue'],[.69,1,'ivory']]){
      s.surface(ridge,{u:[0,tau],v:[a,b],nu:36,nv:4,color:s.colors[color]});
    }
    for(const [u,d,tag,color] of [[.53,-1,start,'cyan'],[.69,1,finish,'amber']]){
      path(s,t=>ridge(t*tau,u),color,2,36);
      const end=ridge(d>0?0:PI,u);
      edge(s,end,[d*2.55,0,end[2]],color,1.65);
      note(s,[d*2.25,-.08,end[2]+.3],tag+' m',color);
    }
    for(let i=0;i<3;i++)pine(s,1.28+.45*i,-.92+.21*i,-.96,.57+i*.09);
    note(s,[-.09,-1.77,-.91],weeks+' weeks');
  };
  function gain(early,late,total){
    return art('Both ends of the daylight interval move outward.',
      rect(83,40,158,29,'cyan'),rect(31,40,52,29,'amber'),rect(241,40,52,29,'amber'),
      arrow(82,78,30,78),arrow(242,78,294,78),txt(60,103,early+' earlier','amber'),
      txt(265,103,late+' later','amber'),txt(162,55,'old day','cyan'),txt(162,17,total+' min gained'));
  }
  function exposure(duration,setup,exp){
    const k=282/duration;
    return art('After setup, count only exposures that fit before dawn.',
      rect(19,45,282,25,'cyan',.18),setup?rect(19,45,k*setup,25,'violet',.72):[],
      rect(19+k*setup,45,k*exp,25,'amber',.83),span(19,33,301,33),
      txt(162,13,duration+' min'),txt(67,98,setup?setup+' min setup':'ready','violet'),txt(233,98,exp+' min each','amber'));
  }
  route('seasons','Changing seasons',
    'A year of sky notes waits in the observatory. Follow the sunlight around a tilted planet, then compare the rain and snow records.',
    'Choose how many complete exposures fit into one night of observing.',[
    lesson('Count the daylight hours',
      'The tilt gives the gold latitude circle a longer sunlit stretch in summer. One turn takes a day. Divide the lit arc by a full circle to find the fraction spent in daylight.',
      'If night takes 10 hours of a day, daylight lasts 24 − 10 = 14 hours.',
      (int,j)=>{
        const n=int(4,11),d=int(5,19),summer=int(14,20),winter=int(4,10);
        const view=(h,name)=>solid('planet','Light on a tilted planet','The gold circle shows one latitude in a full turn.',[h,name],.24,-1.42,3.54);
        if(!j)return ask(`The tilted planet turns once every 24 hours. A town on the gold circle spends ${n} hours in darkness. How many hours does it spend in daylight?`,
          'Daylight (h)',24-n,`Subtract the dark hours. 24 − ${n}`,view(n,'night'));
        if(j===1)return ask(`The gold circle has a sunlit arc of ${15*d} degrees. The full 360 degrees take 24 hours. How many hours are sunlit?`,
          'Sunlit (h)',d,`Use the lit fraction of a turn. 24 × ${d*15} ÷ 360`,view(15*d,'arc'));
        return ask(`There are ${summer} hours of daylight on a summer date and ${winter} on a winter date in the same town. How many more dark hours does the winter date have?`,
          'Extra dark hours',summer-winter,`Each hour lost from daylight adds an hour to darkness. ${summer} − ${winter}`,
          bars('The two days are equally long when darkness is included.',[['Summer',summer,' h lit'],['Winter',winter,' h lit']]));
      },'Use ideal days of equal length. Ignore twilight.'),
    lesson('Track the spring shift',
      'When sunrise moves earlier and sunset moves later, add both changes. If the shift repeats, multiply the daily gain by the number of days that pass.',
      'A sunrise 4 minutes earlier and a sunset 3 minutes later add 7 minutes of daylight.',
      (int,j)=>{
        const a=int(2,9),b=int(2,8),n=int(3,9);
        if(!j)return ask(`Sunrise is ${a} minutes earlier and sunset is ${b} minutes later than on the last visit. How many minutes of daylight have been added?`,
          'Gain (min)',a+b,`Both changes extend daylight. ${a} + ${b}`,gain(a,b,'?'));
        if(j===1)return ask(`Since the previous sky log, daylight has increased by ${a+b} minutes. Sunset comes ${b} minutes later. How many minutes earlier is sunrise?`,
          'Earlier (min)',a,`The morning accounts for the remaining change. ${a+b} − ${b}`,gain('?',b,a+b));
        return ask(`At a far northern station, sunrise advances ${a} minutes earlier and sunset moves ${b} minutes later per day. How many daylight minutes are gained over ${n} days?`,
          'Gain (min)',(a+b)*n,`Combine the daily shifts, then repeat. (${a} + ${b}) × ${n}`,
          table('Use both changes on every day.',['Earlier','Later','Days'],[a+' min',b+' min',n]));
      }),
    lesson('Find solar noon',
      'On our model clock, local solar noon falls halfway between sunrise and sunset. Add the two readings and halve. Correct a clock error on both readings or on their midpoint.',
      'Sunrise at minute 360 and sunset at minute 1080 give (360 + 1080) ÷ 2 = 720 minutes after midnight.',
      (int,j)=>{
        const noon=int(687,759),half=int(257,437),error=int(4,24),rise=noon-half,set=noon+half;
        const view=(start,middle,end)=>log('The two time intervals on either side of noon are equal.',
          ['Sunrise',start],['Noon',middle],['Sunset',end]);
        if(!j)return ask(`Sunrise is ${rise} minutes after midnight. Sunset is ${set} minutes after midnight. How many minutes after midnight is solar noon?`,
          'Noon (min)',noon,`Average both readings. (${rise} + ${set}) ÷ 2`,view(rise,'?',set));
        if(j===1)return ask(`The sky log shows sunrise at minute ${rise} and solar noon at minute ${noon}. At which minute after midnight does the sun set?`,
          'Sunset (min)',set,`Add the morning interval again. ${noon} + (${noon} − ${rise})`,view(rise,noon,'?'));
        return ask(`A camera shows sunrise at minute ${rise+error} and sunset at minute ${set+error}. Its clock is ${error} minutes fast. Find the true solar noon in minutes after midnight.`,
          'True noon (min)',noon,`Move the recorded midpoint back. (${rise+error} + ${set+error}) ÷ 2 − ${error}`,
          table('Both recorded times are ahead by the same amount.',['Sunrise','Sunset','Fast'],[rise+error,set+error,error+' min']));
      },'Use a model with equal daylight before and after solar noon. Count minutes from midnight.'),
    lesson('Read a week of rain',
      'Add daily readings for the weekly rainfall. Divide by seven for a daily mean, including every dry day. Multiply the mean by seven to recover a missing total.',
      'An average of 6 mm per day means 7 × 6 = 42 mm in the week. If 35 mm has fallen, that leaves 7 mm.',
      (int,j)=>{
        const a=int(2,28),b=int(3,21),c=int(4,19),d=int(2,14),dry=int(1,4),last=int(2,5*d);
        if(!j)return ask(`The three wet days this week bring ${a}, ${b} and ${c} mm of rain. All other days are dry. What is the weekly total?`,
          'Rain (mm)',a+b+c,`The dry days add zero. ${a} + ${b} + ${c}`,
          bars('The only rain fell on these three days.',[['Mon',a,' mm'],['Wed',b,' mm'],['Fri',c,' mm']]));
        if(j===1)return ask(`The weekly total is ${7*d} mm of rain, with ${dry} dry days. What is the daily mean over the entire week?`,
          'Daily mean (mm)',d,`Include every day. ${7*d} ÷ 7`,
          table('The mean includes the dry days.',['Weekly','Dry days','Daily'],[7*d+' mm',dry,'? mm']));
        return ask(`The daily mean for the week is ${d} mm. The first six days account for ${7*d-last} mm. How much rain fell on the last day?`,
          'Last day (mm)',last,`Recover the full week, then subtract. 7 × ${d} − ${7*d-last}`,
          table('The last day completes the weekly total.',['Mean','First six','Last day'],[d+' mm',7*d-last+' mm','? mm']));
      }),
    lesson('Follow the snowline',
      'The snowline marks the lower edge of a snowy cap. Compare elevations to find how far it rises. Under a steady rise, multiply a weekly change by weeks elapsed.',
      'In 4 weeks the edge climbs from 1600 m to 1720 m. The rate in this model is (1720 − 1600) ÷ 4 = 30 m per week.',
      (int,j)=>{
        const start=int(13,29)*100,r=int(2,14)*5,n=int(2,12),finish=start+n*r;
        const view=(a,b,k)=>solid('snowline','The edge of the snow','Blue marks the old edge and gold marks the new one.',[a,b,k],.33,-1.39,3.52);
        if(!j)return ask(`The snowline rises from ${start} m to ${finish} m in ${n} weeks. Find the rise in meters per week.`,
          'Rise (m/week)',r,`Divide the elevation gain by the elapsed weeks. (${finish} − ${start}) ÷ ${n}`,view(start,finish,n));
        if(j===1)return ask(`The snowline begins at ${start} m and climbs ${r} m each week. What is its elevation after ${n} weeks?`,
          'Elevation (m)',finish,`Add the whole rise to the starting level. ${start} + ${r} × ${n}`,view(start,'?',n));
        return ask(`The snowline starts at ${start} m. It climbs ${r} m each week. How many weeks until the edge reaches ${finish} m?`,
          'Weeks',n,`Divide by the weekly rise. (${finish} − ${start}) ÷ ${r}`,view(start,finish,'?'));
      },'Use a steady weekly rise in this mountain model.'),
    lesson('Plan an observatory night',
      'A camera needs uninterrupted time for an exposure. Subtract setup from darkness, divide by the time per exposure and keep only the whole number of exposures that finish.',
      'With 80 minutes of darkness and 12 minutes of setup, 68 minutes remain. Only three 20 minute exposures fit.',
      (int,j)=>{
        const e=int(9,38),pause=int(8,23),total=int(135,381),light=int(8,18);
        if(!j)return ask(`The observatory has ${total} minutes of darkness. Each exposure takes ${e} minutes. How many complete exposures fit?`,
          'Exposures',floor(total/e),`Keep the whole number of exposures. ${total} ÷ ${e} rounded down`,exposure(total,0,e));
        if(j===1)return ask(`There are ${total} dark minutes. Setup needs ${pause} minutes. Each exposure takes ${e} minutes. How many exposures can finish?`,
          'Exposures',floor((total-pause)/e),`Remove setup first. (${total} − ${pause}) ÷ ${e} rounded down`,exposure(total,pause,e));
        return ask(`A day of 24 hours has ${light} hours of daylight. Take ${pause} dark minutes for setup. How many complete ${e} minute exposures fit in the remaining darkness?`,
          'Exposures',floor(((24-light)*60-pause)/e),`Change dark hours to minutes first. ((24 − ${light}) × 60 − ${pause}) ÷ ${e} rounded down`,
          table('Each hour of darkness gives sixty minutes.',['Daylight','Setup','Exposure'],[light+' h',pause+' min',e+' min']));
      },'Assume a clear night and no gaps between exposures.')
  ]);
})(window);
