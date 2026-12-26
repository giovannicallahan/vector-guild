/* Art, sound and puzzles. Ten generator sets for the short voyage engine.
   The visual is a view of the givens. The calculation stays in the solution.
   Sound lessons are silent explorations of generic counts and frequency ratios. */
(function(root){
  'use strict';

  const routes=root.MCVoyages ||= {};
  const {min,max,floor,sin,cos,PI}=Math,tau=2*PI;
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const pick=(int,values)=>values[int(0,values.length-1)];
  const repeat=(n,x)=>Array(n).fill(x).join(' × ');
  const result=(prompt,label,answer,work,view)=>({
    prompt,label,answer,solution:`${work} = ${answer}.`,[view.build?'model':'pic']:view
  });
  function lesson(title,tip,exampleAt,draw,givens=''){
    const example=exampleAt(2),other=exampleAt(3);
    // If the example would finish on this same number, use its companion.
    const last=Number(example.match(/\d+(?:\.\d+)?/g).pop());
    return {title,tip,draw,givens,example,exampleFor:q=>last===q.answer?other:example};
  }

  const board=(say,h,...items)=>({type:'draw',say,x:[0,324],y:[0,h],h:h+18,items:items.flat(Infinity)});
  const ink=(t,color)=>String(t).includes('?')?'lime':color;
  const text=(x,y,t,color='ink',size=14)=>({text:[x,y],label:String(t),color:ink(t,color),size});
  const seg=(x,y,a,b,color='muted',width=2,extras={})=>({seg:[x,y,a,b],color,width,...extras});
  const arrow=(x,y,a,b,color='cyan')=>seg(x,y,a,b,color,2.5,{arrow:true});
  const poly=(p,c='cyan',fill=.24,extra={})=>({poly:p,color:c,fill,width:1.6,...extra});
  const rect=(x,y,w,h,c='cyan',fill=.18,extra={})=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,fill,extra);
  const ring=(x,y,r,color='cyan',fill=.22)=>({circle:[x,y,r],color,fill});
  const mark=(x,y,c='cyan',r=4)=>({pt:[x,y],color:c,r});
  const star=(x,y,r,c='amber')=>poly(seq(10,i=>{
    const l=i%2?.42*r:r;return [x+l*sin(PI*i/5),y+l*cos(PI*i/5)];
  }),c,.82);
  const table=(say,head,...rows)=>({say,type:'table',head,
    rows:rows.map(row=>row.map(v=>String(v).includes('?')?{s:v,color:'lime',fill:'lime'}:v))});
  function sequence(say,...items){
    const spacing=316/items.length;
    return board(say,82,items.map(([title,value],i)=>{
      const x=4+spacing*(i+.5),c=ink(value,['cyan','amber','violet','cyan'][i]);
      return [i?arrow(x-spacing/2-12,30,x-spacing/2+12,30,'muted'):[],
        rect(x-spacing/2+14,12,spacing-28,36,c),text(x,30,value,c),text(x,67,title,'ink',13)];
    }));
  }
  const solid=(title,say,build,data,view={})=>({title,say,build,data,view:{yaw:-1.29,pitch:.56,...view}});
  const label=(s,at,t,tone='text',dx=-15,dy=-12)=>s.label(at,String(t),{
    color:s.colors[ink(t,tone)],dx,dy
  });
  const line=(s,p,q,c='ivory',width=2,bias=.04)=>s.line(p,q,{color:s.colors[c],width,bias,segments:3});
  // Segmented boards keep the objects on their far edges visible to the
  // mean-depth canvas renderer, including at the small phone camera angle.
  const panel=(s,x,y,z,w,d,c='slate')=>s.surface((u,v)=>[x+w*u,y+d*v,z],{nu:14,nv:9,color:s.colors[c]});
  function disk(s,x,y,z,r,h,c,sides=20){
    const at=(i,top)=>[x+r*cos(tau*i/sides),y+r*sin(tau*i/sides),top];
    const upper={color:s.colors[c]},outer={color:s.colors[c],stroke:s.colors.slate,strokeAlpha:.2};
    for(let i=0;i<sides;i++){
      s.polygon([at(i,z),at(i+1,z),at(i+1,z+h),at(i,z+h)],outer);
      s.polygon([[x,y,z+h],at(i,z+h),at(i+1,z+h)],upper);
      s.polygon([[x,y,z],at(i,z),at(i+1,z)],upper);
    }
  }


  // A single moving leaf illustrates the operation, regardless of how many
  // folds the problem asks for. Never render a stack of the answer size.
  function fold(s){
    const [fixed,moving,caption]=this.data,c=s.colors;
    const hinge=[0,-1.4,0],end=[0,1.4,0];
    s.polygon([hinge,[2.1,-1.4,0],[2.1,1.4,0],end],{color:c.teal,stroke:c.ivory});
    s.polygon([hinge,[-1.28,-1.4,1.66],[-1.28,1.4,1.66],end],{color:c.blue,stroke:c.ivory});
    line(s,hinge,end,'amber',3);
    const p=t=>[1.65*cos(t),0,1.65*sin(t)];
    for(let i=0;i<10;i++)line(s,p(1.94-.14*i),p(1.8-.14*i),'lime',2);
    s.arrow(p(.54),p(.2),{color:c.lime,head:8});
    label(s,[-1.3,0,1.78],fixed,'cyan',-25,-8);
    label(s,[1.55,-.55,.2],moving,'text',-13,-8);
    label(s,[0,-1.55,0],caption,'amber',-27,8);
  }
  function foldView(a,b,c){
    return solid('A fold in progress','The blue half swings over the green half.',fold,[a,b,c],{yaw:-1.09,pitch:.49});
  }
  function punch(s){
    const [strikes,layers]=this.data,c=s.colors;
    for(let i=0;i<layers;i++){
      const z=.41*i/layers;
      s.box([-1.8,-1.2,z],[1.8,1.2,z+.36/layers],{color:i%2?c.cyan:c.blue});
    }
    disk(s,.24,-.3,1.12,.27,.73,'amber');
    disk(s,.24,-.3,1.8,.46,.26,'slate');
    s.arrow([.24,-.3,1.04],[.24,-.3,.45],{color:c.lime,head:7});
    label(s,[-1.4,.4,1.35],strikes,'amber',-20,-12);
    label(s,[.45,-1.26,.1],layers+' layers','text',-15,12);
  }
  function creaseView(left,right,at){
    return board('The two dots lie the same distance from their shared fold.',109,
      rect(16,17,146,81,'cyan'),rect(162,17,146,81,'amber'),
      seg(162,12,162,99,'lime',2,{dash:true}),mark(75,55,'cyan',6),mark(249,55,'amber',6),
      seg(83,55,159,55),seg(165,55,241,55),text(75,76,left),text(249,76,right),text(162,16,at));
  }
  function book(s){
    const [sheets,pages]=this.data,c=s.colors;
    for(const sign of [-1,1])for(let k=0;k<3;k++){
      s.surface((u,v)=>[sign*2.2*u,3*v-1.5,.3*sin(PI*u)+u*(.1+k*.18)],
        {color:k===0?c.teal:k===1?c.blue:c.ivory,nu:10,nv:4});
    }
    line(s,[0,-1.5,.03],[0,1.5,.03],'amber',3,.18);
    for(let i=0;i<5;i++)line(s,[.44,1-i*.42,.37],[1.83,1-i*.42,.65],'slate',1.2,.32);
    label(s,[-1.55,-.36,.69],sheets,'cyan',-30,-7);
    label(s,[1.01,-1.27,.63],pages,'text',-22,8);
  }
  routes.folds={
    name:'Paper folding',
    brief:'Fold a paper moon for the lantern parade. Predict where a hole will appear and bind the drawings into a pocket book.',
    goal:'Explore doubling, halving, mirror symmetry and the order of pages in a folded book.',
    lessons:[
      lesson('Double the layers',
        'Each fold puts one half of the whole stack on the other. Start with the number of sheets and double once per fold. To work backward, halve the layers until you reach the start.',
        k=>`One sheet folded ${k+1} times has ${repeat(k+1,2)} = ${2**(k+1)} layers.`,
        (int,j)=>{
          const n=int(4,12),count=2**n,m=int(2,7);
          if(!j)return result(`Start with one sheet. Fold the entire stack in half ${n} times. How many layers are there now?`,'Layers',count,
            `Double the layer count at each fold. ${repeat(n,2)}`,foldView('One sheet','? layers',n+' folds'));
          if(j===1)return result(`One sheet has become ${count} layers by folding the whole stack in half each time. How many folds did that take?`,'Folds',n,
            `Halve until one sheet remains. ${seq(n+1,i=>count/2**i).join(' → ')}. Number of halvings`,foldView('One sheet',count+' layers','? folds'));
          return result(`Stack ${m} sheets. Fold the entire stack in half ${n} times. How many layers does the folded packet contain?`,'Layers',m*count,
            `Each starting sheet contributes ${count} layers. Stack total is ${m} × ${count}`,foldView(m+' sheets','? layers',n+' folds'));
        },'Use ideal thin paper. Every fold halves the entire packet.'),
      lesson('Track the width',
        'Bringing left to right halves the width. Bringing top to bottom halves the height. Follow only the dimension you need. Double it to undo a fold along that direction.',
        k=>`Fold a ${k*24} cm wide sheet left to right twice. Its width becomes ${k*24} ÷ 2 ÷ 2 = ${6*k} cm.`,
        (int,j)=>{
          const w=int(5,22),h=int(9,31),n=int(2,5);
          if(!j)return result(`A sheet measures ${2*w} cm across. Bring its left edge to its right edge. What is the new width?`,'Width (cm)',w,
            `Two equal halves overlap. ${2*w} ÷ 2`,foldView(2*w+' cm wide','? cm','Fold across'));
          if(j===1)return result(`Paper is ${4*w} cm wide and ${2*h} cm tall. Fold left to right, then top to bottom, then left to right again. What is the final width?`,'Width (cm)',w,
            `Only two folds affect the width. ${4*w} ÷ 2 ÷ 2`,
            sequence('Only the left-to-right folds change the width.',['Width',4*w+' cm'],['Across','Halve'],['Down','Keep'],['Across','Halve']));
          return result(`After ${n} folds bringing the left edge to the right edge, the packet is ${w} cm wide. How wide was the original sheet?`,'Original width (cm)',w*2**n,
            `Undo each fold by doubling. ${w} × ${repeat(n,2)}`,foldView('? cm wide',w+' cm',n+' folds'));
        }),
      lesson('Find the crease count',
        'A strip with one panel has no internal crease. Each additional panel needs one more crease between panels. The outside edges are already there.',
        k=>`A row of ${k*6} equal panels needs ${k*6} − 1 = ${k*6-1} internal creases.`,
        (int,j)=>{
          const n=int(7,27),k=int(3,9);
          if(!j)return result(`A paper fan opens into ${n} panels in one row. How many creases separate them?`,'Creases',n-1,
            `There is a crease only between neighbors. ${n} − 1`,
            table('The outside edges do not separate neighboring panels.',['Panels','Creases'],[n,'?']));
          if(j===1)return result(`A strip has ${n} straight parallel creases from edge to edge. How many panels are there between the two outer edges in all?`,'Panels',n+1,
            `Start with the first panel, then add one for each crease. ${n} + 1`,
            table('A new crease divides one panel into two.',['Creases','Panels'],[n,'?']));
          return result(`Make ${k} separate paper fans. Each fan has ${n} panels in one row. How many creases do all the fans need?`,'Creases',k*(n-1),
            `Each fan has its own first panel. ${k} × (${n} − 1)`,
            table('Count the gaps separately on each fan.',['Fans','Panels each','All creases'],[k,n,'?']));
        }),
      lesson('Punch a constellation',
        'A punch through a folded packet makes a hole in each layer. Count the layers at the time of each punch. A later fold does not make extra copies of holes already cut.',
        k=>`${k} punches through 4 layers leave ${k} × 4 = ${k*4} holes after unfolding.`,
        (int,j)=>{
          const p=int(2,11),l=2**int(2,6),q=int(2,9);
          const spec=solid('A punch through the stack','The tool will pass through every sheet in the stack.',punch,[j===1?'? punches':p+' punches',l]);
          if(!j)return result(`A folded packet has ${l} layers. Make ${p} punches through the packet. How many holes will you see when you unfold it?`,'Holes',l*p,
            `Each punch goes through every layer. ${l} × ${p}`,spec);
          if(j===1)return result(`A packet had ${l} layers when punched. Unfolding reveals ${p*l} holes. How many punches went through the stack?`,'Punches',p,
            `Each punch accounts for ${l} holes. ${p*l} ÷ ${l}`,spec);
          return result(`Make ${p} punches through ${l} layers. Fold the packet in half once more, then make ${q} new punches. How many holes appear when it opens?`,'Holes',l*(p+2*q),
            `Only the new punches go through twice as many layers. ${p} × ${l} + ${q} × ${2*l}`,
            sequence('The second set of punches goes through a thicker stack.',['First',p+' cuts'],['Layers',l],['Fold','Double'],['New',q+' cuts']));
        },'Each punch is away from the creases. None of the holes overlap.'),
      lesson('Transfer a dot',
        'A fold is a mirror line. Travel from the dot to the crease, then travel the same distance again. When both dots are known, their halfway point locates the crease.',
        k=>`Fold at the 10 cm mark. A dot at ${k} cm travels ${10-k} cm to the crease and ${10-k} cm beyond it, landing at ${20-k} cm.`,
        (int,j)=>{
          const crease=int(14,35),d=int(3,13),a=crease-d,b=crease+d;
          if(!j)return result(`On a ruler strip, a dot at ${a} cm folds across a crease at ${crease} cm. At what centimeter mark does it land?`,'Mark (cm)',b,
            `The first gap is ${crease} − ${a} = ${d}. Continue by the same gap. ${crease} + ${d}`,
            creaseView(a+' cm','? cm',crease+' cm'));
          if(j===1)return result(`A dot at ${b} cm folds to the left across the ${crease} cm mark. Where does it land?`,'Mark (cm)',a,
            `The dot starts ${b-crease} cm to the right. Go that far left. ${crease} − ${d}`,
            creaseView('? cm',b+' cm',crease+' cm'));
          return result(`One fold transfers a dot from ${a} cm to ${b} cm on a strip. At which centimeter mark was the crease?`,'Crease (cm)',crease,
            `The crease lies halfway between the marks. (${a} + ${b}) ÷ 2`,
            creaseView(a+' cm',b+' cm','? cm'));
        }),
      lesson('Bind a pocket book',
        'Folding one sheet once gives two leaves with two faces each. Allow four pages per sheet. If the story leaves part of a sheet unused, that sheet still belongs in the book.',
        k=>`A booklet using ${k+3} folded sheets has room for ${k+3} × 4 = ${4*(k+3)} pages.`,
        (int,j)=>{
          const n=int(4,22),pages=4*n,story=pages-int(1,3),a=int(2,2*n);
          const spec=solid('A folded booklet','Each leaf has a front and a back. This is a sketch.',book,[j===1?'? sheets':n+' sheets',j===1?story+' needed':'? pages']);
          if(!j)return result(`A booklet uses ${n} sheets, each folded once. Counting both sides of each leaf, how many pages fit?`,'Pages',pages,
            `Each sheet gives four faces. ${n} × 4`,spec);
          if(j===1)return result(`A story needs ${story} pages. Each sheet folds once to give four page faces. How many whole sheets do you need at minimum?`,'Sheets',n,
            `${n-1} sheets hold ${pages-4} pages, too few. Add one last sheet. ${n-1} + 1`,spec);
          return result(`A booklet uses ${n} sheets folded once. On each side of a flat sheet the page numbers sum to one more than the book’s page count. Which page pairs with ${a}?`,'Partner page',pages+1-a,
            `The booklet has ${pages} pages. The pair must sum to ${pages+1}. ${pages} + 1 − ${a}`,
            board('These two page numbers share a side of one sheet before folding.',100,
              rect(59,11,103,78),rect(162,11,103,78,'amber'),seg(162,11,162,89,'ink',1.5,{dash:true}),
              text(110,50,a,'cyan',19),text(214,50,'?','lime',19)));
        })
    ]
  };


  function beads(period,summary){
    const step=244/period;
    return board('This is one repeat. Its gold bead marks the beginning.',101,
      seg(17,57,307,57,'muted',3),seq(period,i=>i?ring(40+step*(i+.5),57,9,i%2?'cyan':'violet',.53):
        star(40+step*.5,57,13)),text(162,13,summary),text(162,89,period+' beads per repeat'));
  }
  function bloom(s){
    const [petals,step]=this.data,c=s.colors,t=tau/petals;
    for(let i=0;i<petals;i++){
      const a=i*t;
      const at=(r,w,h)=>[r*cos(a+w*t),r*sin(a+w*t),h];
      const base=at(.4,0,.12),edge=at(1.25,.44,.23),far=at(1.25,-.44,.23),tip=at(2.1,0,.48),ridge=at(1.35,0,.69);
      for(const [p,q] of [[base,edge],[edge,tip],[tip,far],[far,base]])
        s.polygon([p,q,ridge],{color:c.cyan,stroke:c.teal});
    }
    disk(s,0,0,.16,.58,.39,'amber');
    line(s,[0,0,.72],[2.25,0,.72],'lime',2.5,.18);
    line(s,[0,0,.72],[2.25*cos(t),2.25*sin(t),.72],'lime',2.5,.18);
    label(s,[-1.2,-.7,.72],petals+' petals','cyan',-30,12);
    label(s,[1.5*cos(t/2),1.5*sin(t/2),.88],step,'lime',-5,-7);
  }
  function frame(s){
    const [w,h,r]=this.data,c=s.colors;
    s.box([-w/2,-h/2,0],[w/2,h/2,.25],{color:c.teal});
    for(const side of [-1,1]){
      s.box([-w/2-r,side*h/2,.25],[w/2+r,side*(h/2+r),.66],{color:c.amber,stroke:c.ivory});
      s.box([side*w/2,-h/2,.25],[side*(w/2+r),h/2,.66],{color:c.amber,stroke:c.ivory});
    }
    for(const sign of [-1,1])line(s,[-w/2,sign*h/2,.7],[w/2,sign*h/2,.7],'cyan',2);
    label(s,[0,-h/2,.73],w+' wide','cyan',-16,9);
    label(s,[w/2,.15,.73],h+' tall','cyan',-4,-8);
    label(s,[-w/2,h/2,1],r+' border','amber',-14,-9);
  }
  const turns=[4,5,6,8,9,10,12,15,18,20];
  routes.patterns={
    name:'Patterns',
    brief:'Decorate the lantern parade with beads, paper flowers and star garlands. Find the shortest rule that repeats each design.',
    goal:'Count repeats, use symmetry and turn growing designs into simple number patterns.',
    lessons:[
      lesson('Find the next gold bead',
        'A repeat is a block that appears over and over. Remove full blocks to locate a bead. If there is no remainder, the bead is last in its block. A partial block can already contain its first gold bead.',
        k=>`A gold bead begins each group of 5. After ${k} complete groups the next gold bead sits at position ${k} × 5 + 1 = ${k*5+1}.`,
        (int,j)=>{
          const n=int(4,12),blocks=int(3,13),r=int(1,n),end=n*blocks+r;
          if(!j)return result(`A pattern of ${n} beads repeats ${blocks} times. How many beads fill the whole string?`,'Beads',n*blocks,
            `Every block has ${n} beads. ${blocks} × ${n}`,beads(n,blocks+' full repeats'));
          if(j===1)return result(`A block of ${n} beads repeats. Counting the first bead as position one, where in its block is bead number ${end}?`,'Position in block',r,
            r===n?`The bead finishes a complete block. Its position is the block length`:
              `Remove ${blocks} full repeats. ${end} − ${blocks} × ${n}`,beads(n,'Find bead '+end));
          return result(`A repeating pattern has ${n} beads. Only the first in each block is gold. How many gold beads appear among the first ${end} beads?`,'Gold beads',blocks+1,
            `Each block starts with gold. After ${blocks} full blocks there is another first bead. ${blocks} + 1`,beads(n,end+' beads in all'));
        }),
      lesson('Slide a stamp',
        'A translation slides a shape without changing its orientation. The gap between stamp centers stays constant. With both ends included, there is one less gap than there are stamps.',
        k=>`Start a stamp at 7 cm. After ${k} jumps of 6 cm the next center is at 7 + ${k} × 6 = ${7+6*k} cm.`,
        (int,j)=>{
          const a=int(2,12),d=int(3,13),n=int(4,16),end=a+(n-1)*d;
          const spec=board('The first and last stamp centers are separated by equal jumps.',99,
            star(35,53,20,'cyan'),star(288,53,20),seg(62,53,260,53,'muted',2,{dash:true}),
            text(35,14,a+' cm'),text(288,14,j===0?'? cm':end+' cm'),text(162,80,j===2?'? stamps':n+' stamps'),text(162,26,j===1?'? cm gap':d+' cm gap'));
          if(!j)return result(`Place the first stamp at ${a} cm and move ${d} cm right for each new one. Where is the center of stamp number ${n}?`,'Mark (cm)',end,
            `The first stamp uses no jump. ${a} + (${n} − 1) × ${d}`,spec);
          if(j===1)return result(`${n} stamps are equally spaced from ${a} cm to ${end} cm, including both ends. How far apart are neighboring centers?`,'Gap (cm)',d,
            `Split the span among the gaps. (${end} − ${a}) ÷ (${n} − 1)`,spec);
          return result(`Stamp at ${a} cm, then every ${d} cm to the right through ${end} cm. How many stamps land, including both ends?`,'Stamps',n,
            `Count gaps and restore the first stamp. (${end} − ${a}) ÷ ${d} + 1`,spec);
        }),
      lesson('Turn the flower',
        'A full turn is 360 degrees. Equal petals divide the turn into matching steps. Divide by the number of petals for a single step. Multiply that step by the number of gaps you turn.',
        k=>`A flower has six matching petals. One step is 360 ÷ 6 = 60°. Turn ${k} steps for ${k} × 60 = ${60*k}°.`,
        (int,j)=>{
          const n=pick(int,turns),step=360/n,k=int(2,n-1);
          const spec=solid('Folded paper flower','The bright spokes bound one step between petals.',bloom,[n,'?°'],{yaw:-1.47,pitch:1.05});
          if(!j)return result(`A flower has ${n} identical evenly spaced petals. What is the smallest positive rotation in degrees that lines it up again?`,'Degrees',step,
            `Split one complete turn equally. 360 ÷ ${n}`,spec);
          if(j===1)return result(`A flower’s identical, evenly spaced petals line up again every ${step} degrees. This is its smallest positive turn. How many petals does it have?`,'Petals',n,
            `Count the steps in a complete turn. 360 ÷ ${step}`,
            sequence('One step moves the pattern onto the next matching petal.',['One step',step+'°'],['Circle','One turn'],['Petals','?']));
          return result(`A flower has ${n} identical evenly spaced petals. How many degrees do you turn through ${k} gaps between petals?`,'Degrees',k*step,
            `Each gap is ${step}°. For all gaps, multiply. ${k} × ${step}`,spec);
        }),
      lesson('Mirror the dots',
        'A dot off the mirror line needs a partner. A dot on the line is already its own reflection. With two perpendicular mirror lines, an off-axis dot in one corner appears in all four corners.',
        k=>`Draw ${k} dots to the left of a mirror and 3 on it. After reflection the picture has 2 × ${k} + 3 = ${2*k+3} dots.`,
        (int,j)=>{
          const a=int(5,24),c=int(2,11),all=2*a+c;
          const spec=board('The mirror keeps marks on the line in place.',114,
            rect(12,6,150,100,'cyan'),rect(162,6,150,100,'violet'),seg(162,3,162,110,'amber',3),
            text(80,67,'Left'),text(243,67,'Right'),text(80,41,j===1?'?':a,'cyan'),text(243,41,'?'),
            text(162,88,c+' on line','amber'));
          if(!j)return result(`A design has ${a} dots left of its mirror line and ${c} on the line. Reflect the left side to the right. How many dots in all?`,'Total dots',all,
            `Double only the dots off the mirror. 2 × ${a} + ${c}`,spec);
          if(j===1)return result(`A symmetric design contains ${all} dots. Exactly ${c} lie on its vertical mirror line. How many are strictly on the left?`,'Left dots',a,
            `Set the middle dots aside. (${all} − ${c}) ÷ 2`,spec);
          return result(`Put ${a} stars inside the top left quarter of a poster. Reflect across both center lines to fill all quarters. Add ${c} dots on the lines afterward. How many marks in all?`,'Marks',4*a+c,
            `The stars repeat in four quarters. Count the extra dots once. 4 × ${a} + ${c}`,
            board('Both mirror lines copy the same group into the other quarters.',110,
              rect(56,7,212,96),seg(162,7,162,103,'amber'),seg(56,55,268,55,'amber'),
              text(109,79,a+' stars','cyan'),text(215,79,'?'),text(109,31,'?'),text(215,31,'?')));
        }),
      lesson('Border a mosaic',
        'A border around all four sides adds its width twice to each dimension. Find the area with the border and take away the center. This counts the corners only once.',
        k=>`A square ${k+3} tiles across gains one tile on each side. Its border takes ${k+5} × ${k+5} − ${k+3} × ${k+3} = ${(k+5)**2-(k+3)**2} tiles.`,
        (int,j)=>{
          const w=int(7,19),h=j?int(5,14):w,r=j===2?int(2,4):1;
          const border=(w+2*r)*(h+2*r)-w*h;
          const spec=solid('Mosaic border','The gold border surrounds the original green center.',frame,[w,h,r],{pitch:.99,yaw:-1.35});
          if(!j)return result(`A square picture is ${w} tiles wide. Frame it outside with a border one tile thick. How many tiles are in just the border?`,'Border tiles',border,
            `The new side is ${w+2}. Subtract the center. ${w+2} × ${w+2} − ${w} × ${w}`,spec);
          if(j===1)return result(`A mosaic measuring ${w} by ${h} tiles gets a border one tile thick on every side. How many tiles are needed for the border alone?`,'Border tiles',border,
            `Both dimensions increase by two. ${w+2} × ${h+2} − ${w} × ${h}`,spec);
          return result(`A picture ${w} tiles wide and ${h} high gets an outside border ${r} tiles thick. How many tiles does that border take?`,'Border tiles',border,
            `Add ${2*r} to each dimension. Outer area minus picture area is ${w+2*r} × ${h+2*r} − ${w} × ${h}`,spec);
        }),
      lesson('Hang a triangle of stars',
        'Start with one star and add one to each new row. Two matching triangles fit together as a rectangle with one more column than rows. Multiply the sides and halve to count one triangle.',
        k=>`A triangle with ${k+3} rows uses ${k+3} × ${k+4} ÷ 2 = ${(k+3)*(k+4)/2} stars.`,
        (int,j)=>{
          const a=int(5,17),b=int(2,6),m=int(2,8),count=a*(a+1)/2;
          const spec=board('Two copies fit a rectangle with one extra column.',116,
            seq(a,i=>{
              const h=86/a,y=105-(i+1)*h,w=127*(i+1)/(a+1);
              return [rect(91,y,w,h,'cyan',.3,{width:.65}),rect(91+w,y,127-w,h,'amber',.3,{width:.65})];
            }),
            text(53,58,a+' rows'),text(154,8,'Rows + one'),text(127,42,'A','cyan'),text(183,79,'B','amber'));
          if(!j)return result(`The top row has one star. Each lower row adds one more star than the previous row. How many stars in ${a} rows?`,'Stars',count,
            `Pair the triangle with its twin, then halve the rectangle. ${a} × ${a+1} ÷ 2`,spec);
          if(j===1)return result(`Make ${m} identical star triangles. Each grows from one star in the top row to ${a} in the last, adding one per row. How many stars altogether?`,'Stars',count*m,
            `One triangle holds ${a} × ${a+1} ÷ 2 = ${count}. Repeat for all the triangles. ${m} × ${count}`,spec);
          return result(`A triangle has rows of one through ${a} stars. Extend it to ${a+b} rows, adding one star per row. How many extra stars go into the new rows?`,'Extra stars',(a+b)*(a+b+1)/2-count,
            `Subtract the old triangle from the new one. ${a+b} × ${a+b+1} ÷ 2 − ${a} × ${a+1} ÷ 2`,spec);
        })
    ]
  };


  function depthPosts(s){
    const [k,near,far]=this.data,c=s.colors;
    panel(s,-.3,-1.7,0,k+1,3.4);
    for(const [x,y,t,cName] of [[1,-.88,near,'cyan'],[k,.88,far,'amber']]){
      s.box([x-.17,y-.17,0],[x+.17,y+.17,1.75],{color:c[cName],stroke:c.ivory});
      s.polygon([[x,y,1.8],[x+.82,y,1.55],[x,y,1.26]],{color:c[cName],shade:false});
      label(s,[x,y,1.9],t,cName,-21,-10);
    }
    s.point([0,0,.6],{color:c.lime,size:5});
    line(s,[0,0,.6],[k,.88,1.75],'amber',1.3);
    line(s,[0,0,.6],[1,-.88,1.75],'cyan',1.3);
    label(s,[0,0,.6],'Eye','lime',-14,14);
  }
  function skyline(s){
    const [a,b,t,u]=this.data,c=s.colors;
    panel(s,-2.4,-1.1,0,4.8,2.2);
    for(const [x,h,color,caption] of [[-1.25,a,c.blue,t],[1.25,b,c.amber,u]]){
      const size=3*h/max(a,b);
      s.box([x-.62,-.6,0],[x+.62,.6,size],{color,stroke:c.ivory});
      for(const dx of [-.24,.24]){
        line(s,[x+dx,-.64,.09],[x+dx,-.64,size-.1],'slate',2,.21);
      }
      label(s,[x,0,size+.12],caption,'text',-24,-11);
    }
  }
  function vanishing(left,mid,right){
    return board('In a centered view, the path points halfway between matching edges.',126,
      poly([[44,30],[280,30],[162,87]],'cyan'),seg(9,87,315,87,'amber',1.5),
      [0,.25,.45,.61,.74].map(p=>seg(44+118*p,30+57*p,280-118*p,30+57*p,'cyan',1.6)),
      mark(162,87,'lime',5),text(162,111,mid,'lime'),text(44,13,left),text(280,13,right));
  }
  function post(eye,post,below){
    return board('The horizon crosses the pole at eye height.',132,
      seg(30,8,300,8),seg(61,11,61,43,'cyan',5),ring(61,57,13,'cyan'),mark(69,58,'cyan',2),
      seg(4,58,310,58,'amber',2,{dash:true}),seg(211,11,211,119,'cyan',6),
      text(146,78,'Horizon','amber',13),text(131,31,eye),text(258,32,below,'cyan'),text(267,109,post));
  }
  function slideLayers(s){
    const [front,back,duration]=this.data,c=s.colors;
    for(const [x,h] of [[-1.8,1.6],[.2,2.2],[2,1.5]]){
      const l=[x-1.22,.9,0],r=[x+1.22,.9,0],f=[x,.15,0],p=[x,.9,h];
      s.polygon([l,p,f],{color:c.blue});s.polygon([r,p,f],{color:c.teal});
    }
    for(const x of [-1.85,-.45,1.3]){
      s.box([x-.08,-1.18,0],[x+.08,-1.02,.6],{color:c.amber});
      for(const z of [.33,.67])s.surface((u,v)=>[x+.51*(1-v)*cos(u),-1.1+.49*(1-v)*sin(u),z+.82*v],
        {nu:8,nv:2,u:[0,tau],color:c.lime});
    }
    s.arrow([2.6,.94,2.36],[-.14,.94,2.36],{color:c.blue});
    s.arrow([2.6,-1.34,.17],[-2.48,-1.34,.17],{color:c.lime});
    label(s,[1.86,.94,2.34],back,'cyan',-16,-10);
    label(s,[.06,-1.34,.15],front,'lime',-15,10);
    label(s,[-2.58,.9,1.97],duration,'text',-11,-3);
  }
  routes.perspective={
    name:'Perspective',
    brief:'Paint a city for a puppet theatre. Place its skyline, draw a road into the distance and make the scenery slide past.',
    goal:'Use depth, proportions and overlapping shapes to build the illusion of space.',
    lessons:[
      lesson('Move a flag into the distance',
        'For upright objects that face the viewer, drawn height is inversely proportional to depth. Multiply the distance by a factor and divide the drawn height by that factor.',
        k=>`A flag drawn 24 cm tall moves ${k} times as far from the viewer. Its new drawn height is 24 ÷ ${k} = ${24/k} cm.`,
        (int,j)=>{
          const k=int(2,6),h=int(3,17),d=int(3,16);
          const spec=solid('Sight lines','The poles are equally tall at different depths.',depthPosts,[k,j===1?'? cm':k*h+' cm',j===0?'? cm':h+' cm'],{yaw:-1.11,pitch:.39});
          if(!j)return result(`A pole looks ${k*h} cm tall in a drawing. Put an identical pole ${k} times as far away. How tall should it look?`,'Drawing height (cm)',h,
            `Greater depth reduces the drawn height. ${k*h} ÷ ${k}`,spec);
          if(j===1)return result(`A distant flag looks ${h} cm tall. It is ${k} times as far away as an equally tall flag in front. How tall should the nearer flag look?`,'Near height (cm)',k*h,
            `Undo the reduction for distance. ${h} × ${k}`,spec);
          return result(`A flag ${d} m away looks ${k*h} cm tall. An identical one looks ${h} cm tall. How many meters away is the second flag?`,'Depth (m)',k*d,
            `The closer flag looks ${k} times as tall. Scale the known depth. ${d} × (${k*h} ÷ ${h})`,spec);
        },'Depth is measured straight ahead in a level perspective view.'),
      lesson('Use a reference building',
        'When buildings are side by side at the same depth, their drawn heights share a scale. Divide one real height by its drawing to find how many meters a centimeter represents.',
        k=>`An 8 m wall drawn 4 cm tall gives 2 m per centimeter. Its neighbor drawn ${k+5} cm tall represents ${2*(k+5)} m.`,
        (int,j)=>{
          const a=int(3,10),b=int(a+2,a+14),scale=int(2,8);
          const spec=solid('Side by side','Both buildings stand at the same depth.',skyline,[a,b,j===2?'? cm':a+' cm',j===1?'? cm':b+' cm']);
          if(!j)return result(`At the same depth a wall ${a*scale} m high is drawn ${a} cm high and a tower is drawn ${b} cm high. How tall is the tower in meters?`,'Tower height (m)',b*scale,
            `The scale is ${a*scale} ÷ ${a} = ${scale} m per cm. The tower is ${b} × ${scale}`,spec);
          if(j===1)return result(`A wall ${a*scale} m high is drawn ${a} cm high. A tower beside it is ${b*scale} m tall. How tall should you draw the tower in centimeters?`,'On paper (cm)',b,
            `Divide the tower height by the meters per drawing centimeter. ${b*scale} ÷ (${a*scale} ÷ ${a})`,spec);
          return result(`A tower ${b*scale} m high appears ${b} cm tall. A wall beside it is ${(b-a)*scale} m shorter. How tall should you draw the wall?`,'Wall on paper (cm)',a,
            `The real wall is ${a*scale} m. At the tower’s scale, draw ${a*scale} × ${b} ÷ ${b*scale}`,spec);
        }),
      lesson('Find the vanishing point',
        'A straight path seems to narrow toward a point on the horizon. When you look straight down its middle, the horizontal position of that point is halfway between matching left and right edges.',
        k=>`Edges lie at marks 4 and ${8*k} on a drawing. The centered path meets the horizon at (4 + ${8*k}) ÷ 2 = ${(4+8*k)/2}.`,
        (int,j)=>{
          const x=int(23,85),d=int(5,22),left=x-d,right=x+d,shift=int(2,15);
          if(!j)return result(`In a centered view the path edges cross a ruler at ${left} and ${right} cm. What horizontal mark lines up with the vanishing point?`,'Mark (cm)',x,
            `Take the midpoint of the edges. (${left} + ${right}) ÷ 2`,vanishing(left+' cm','? cm',right+' cm'));
          if(j===1)return result(`The vanishing point is at horizontal mark ${x} cm and the left edge at ${left} cm. In a centered view, where is the matching right edge?`,'Right edge (cm)',right,
            `Repeat the gap on the other side. ${x} + (${x} − ${left})`,vanishing(left+' cm',x+' cm','? cm'));
          return result(`A centered road spans marks ${left} and ${right} cm. Slide the whole drawing ${shift} cm right on a fixed ruler. Where does the vanishing point land?`,'New mark (cm)',x+shift,
            `Move the midpoint by the same shift. (${left} + ${right}) ÷ 2 + ${shift}`,
            vanishing(left+' cm','Shift '+shift+' cm',right+' cm'));
        }),
      lesson('Set the eye line',
        'On level ground, the horizon cuts a vertical pole at the viewer’s eye height. The portion below the horizon is the same fraction of the full pole on the page and in real life.',
        k=>`Eye height is 2 m. A pole ${k*2} m tall has ${k} times that height. If 3 cm are below the horizon, the full drawing is ${3*k} cm tall.`,
        (int,j)=>{
          const e=int(12,20),k=int(2,8),b=int(3,14);
          if(!j)return result(`On level ground the viewer’s eyes are ${e*10} cm high. A pole is ${e*k*10} cm tall. How much of the real pole is above eye level?`,'Above eye level (cm)',e*10*(k-1),
            `Remove the lower part up to the horizon. ${e*k*10} − ${e*10}`,
            post(e*10+' cm',e*k*10+' cm','Below'));
          if(j===1)return result(`Eye height is ${e*10} cm. A pole ${e*k*10} cm high on level ground has ${b} cm drawn below the horizon. How tall is the full drawing?`,'Full drawing (cm)',k*b,
            `The pole is ${k} times eye height. Multiply the part below the horizon. ${b} × ${k}`,
            post(e*10+' cm','? drawn',b+' cm'));
          return result(`A pole ${e*k*10} cm high is drawn ${k*b} cm tall, with ${b} cm below the horizon. On level ground, what is the viewer’s eye height in real centimeters?`,'Eye height (cm)',e*10,
            `The lower part is ${b} out of ${k*b} on paper. Apply that fraction to the real pole. ${e*k*10} × ${b} ÷ ${k*b}`,
            post('? cm',k*b+' drawn',b+' cm'));
        },'The sketch shows where the horizon cuts a pole. It is not to scale.'),
      lesson('Overlap the scenery',
        'For two partly overlapping cutouts, add their widths and subtract their shared strip once. If you know their combined span, the overlap is what the separate widths count twice.',
        k=>`Cutouts ${k+7} cm and 8 cm wide overlap by 3 cm. Their combined span is ${k+7} + 8 − 3 = ${k+12} cm.`,
        (int,j)=>{
          const a=int(10,24),b=int(12,26),d=int(2,min(a,b)-1),span=a+b-d;
          const k=274/span,p=25+k*(a-d);
          const spec=board('Count the shared strip only once when measuring the whole skyline.',126,
            rect(25,30,a*k,82,'cyan',.33),rect(p,30,b*k,52,'amber',.4),rect(p,30,d*k,52,'violet',.6),
            text(25+a*k/2,99,a+' cm','cyan'),text(p+b*k/2,55,b+' cm','amber'),text(162,12,j===1?span+' cm across':d+' cm overlap'));
          if(!j)return result(`A foreground building hides ${d} cm of a backdrop ${a} cm wide. How much of the backdrop’s width stays visible?`,'Visible width (cm)',a-d,
            `Take off the hidden width. ${a} − ${d}`,
            board('The amber cutout covers the right side of the blue backdrop.',106,rect(18,24,282,66),rect(300-282*d/a,24,282*d/a,66,'amber',.55),text(162,10,a+' cm total'),text(162,57,d+' cm hidden','amber')));
          if(j===1)return result(`Two overlapping cutouts are ${a} cm and ${b} cm wide. Together they span ${span} cm. What is their overlap?`,'Overlap (cm)',d,
            `Separate widths count the shared strip twice. ${a} + ${b} − ${span}`,spec);
          const margin=int(2,8);
          return result(`Cutouts ${a} and ${b} cm wide overlap by ${d} cm. How wide must the canvas be to leave ${margin} cm clear at each outside edge?`,'Canvas width (cm)',span+2*margin,
            `Measure the skyline, then add both margins. ${a} + ${b} − ${d} + 2 × ${margin}`,spec);
        }),
      lesson('Slide the layers',
        'In a moving backdrop, each layer travels at its own speed. Multiply each rate by the time. When both layers travel in the same direction, subtract their distances to find the relative shift.',
        k=>`Trees slide 9 cm per second and hills slide 4 in the same direction. After ${k} seconds, the difference is (9 − 4) × ${k} = ${5*k} cm.`,
        (int,j)=>{
          const slow=int(2,9),gap=int(2,14),fast=slow+gap,t=int(3,15);
          const spec=solid('Puppet scenery','The near trees and the far hills both move left.',slideLayers,
            [fast+' cm/s',slow+' cm/s',j===2?'? s':t+' s'],{yaw:-1.04,pitch:.37});
          if(!j)return result(`Trees slide left at ${fast} cm per second and hills at ${slow} cm per second. How far do just the trees move in ${t} seconds?`,'Tree movement (cm)',fast*t,
            `Use the foreground rate. ${fast} × ${t}`,spec);
          if(j===1)return result(`Trees move left at ${fast} cm per second and hills move left at ${slow}. How much farther do the trees move in ${t} seconds?`,'Extra shift (cm)',t*gap,
            `Subtract the speeds, then multiply by time. (${fast} − ${slow}) × ${t}`,spec);
          return result(`Trees move left at ${fast} cm per second and hills at ${slow}. How many seconds until the trees have moved ${t*gap} cm farther than the hills?`,'Seconds',t,
            `Each second adds ${gap} cm to the difference. ${t*gap} ÷ (${fast} − ${slow})`,spec);
        })
    ]
  };


  // Silent diagrams of equal time units. One rotating ring or strip labels
  // only the counts supplied by the prompt, never a tune or a recording.
  function beatRing(s){
    const [n,group,topic]=this.data;
    disk(s,0,0,-.16,1.94,.16,'slate',32);
    for(let i=0;i<n;i++){
      const t=tau*i/n;
      disk(s,1.47*sin(t),1.47*cos(t),.05,.19,.24,i?'cyan':'amber',10);
    }
    label(s,[0,0,.36],group,'text',-25,0);
    label(s,[0,-1.86,.3],topic,'lime',-29,8);
  }
  function oneBar(n,group,topic){
    return solid('Beat counter','Gold marks the start of a single group of beats.',beatRing,[n,group,topic],{pitch:.97,yaw:-1.47});
  }
  function divideBeat(parts,top,end){
    return board('The same beat is split into smaller time slots.',117,
      rect(20,59,284,30,'cyan'),text(162,74,'One beat','cyan'),
      seq(parts,i=>rect(20+284*i/parts,23,284/parts,28,'amber',.25)),text(162,104,top),text(162,9,end));
  }
  function tempoDial(s){
    const [pace,beats,duration]=this.data,c=s.colors;
    disk(s,0,0,0,2,.2,'slate',36);
    const p=(t,r,z)=>[r*sin(t),r*cos(t),z];
    for(let i=0;i<60;i++){
      const t=tau*i/60;
      line(s,p(t,i%5?1.72:1.58,.28),p(t,1.94,.28),i%5?'teal':'ivory',i%5?1:2,.68);
    }
    s.arrow([0,0,.38],[0,1.52,.38],{color:c.amber,width:4,bias:.52});
    label(s,[-1,.3,.35],pace,'cyan',-28,3);
    label(s,[1.1,.02,.35],beats,'text',-20,-3);
    label(s,[0,-1.16,.35],duration,'amber',-18,2);
  }
  const periods=[[2,3],[3,4],[4,5],[5,6],[3,8],[4,10],[5,7],[6,8],[7,9],[8,10],[4,9],[5,8],[8,12],[9,12]];
  const rate=(pace,beats,seconds)=>solid('Minute dial','The dial marks the seconds in one minute.',tempoDial,[pace+' bpm',beats+' beats',seconds+' s'],{pitch:1.13,yaw:-1.58});
  routes.rhythm={
    name:'Rhythm',
    brief:'Program the lanterns for a silent light show. Split a beat, leave a pause and make the lights meet again.',
    goal:'Relate bars, beats, subdivisions and real time using a steady pulse.',
    lessons:[
      lesson('Group the beats',
        'A bar is one group of beats. Multiply complete bars by beats per bar. Count any extra beats outside those bars separately. Divide by the group size to recover the number of full bars.',
        k=>`In ${k+3} bars of 4 beats there are ${k+3} × 4 = ${4*(k+3)} beats.`,
        (int,j)=>{
          const per=int(3,9),bars=int(4,16),extra=int(2,per-1),beats=bars*per;
          if(!j)return result(`A lantern sequence runs for ${bars} bars with ${per} beats in every bar. How many beats in all?`,'Beats',beats,
            `Each group holds ${per} beats. ${bars} × ${per}`,oneBar(per,bars+' bars','? beats'));
          if(j===1)return result(`Split ${beats} beats into bars of ${per} beats each. How many full bars are there?`,'Bars',bars,
            `Group all the beats. ${beats} ÷ ${per}`,oneBar(per,beats+' beats','? bars'));
          return result(`A show starts with ${extra} extra beats before ${bars} full bars of ${per} beats each. How many beats does the whole show use?`,'Total beats',extra+beats,
            `Include the opening beats only once. ${extra} + ${bars} × ${per}`,oneBar(per,bars+' bars','+ '+extra+' beats'));
        }),
      lesson('Subdivide a beat',
        'To subdivide is to split a beat into equal steps. The beat still lasts the same time. Multiply beats by steps per beat. Divide total steps by this same number to recover beats.',
        k=>`A light has ${k} equal steps per beat. Over 8 beats it uses 8 × ${k} = ${8*k} steps.`,
        (int,j)=>{
          const n=int(4,22),k=int(2,8),m=int(2,7);
          if(!j)return result(`Each beat has ${k} equal steps. How many steps fit in ${n} beats?`,'Steps',k*n,
            `A fresh set of ${k} steps starts every beat. ${k} × ${n}`,divideBeat(k,n+' beats in all',k+' steps per beat'));
          if(j===1)return result(`A strip has ${n*k} equal light slots with ${k} slots per beat. How many beats does it span?`,'Beats',n,
            `Join each group of slots into one beat. ${n*k} ÷ ${k}`,divideBeat(k,n*k+' slots in all',k+' per beat'));
          return result(`A display has ${m} bars of ${n} beats, with ${k} equal steps in every beat. How many steps across all bars?`,'Steps',m*n*k,
            `First count beats, then split them. ${m} × ${n} × ${k}`,divideBeat(k,m+' bars of '+n+' beats',k+' steps per beat'));
        }),
      lesson('Leave room for rests',
        'A rest is a silent time slot. The clock keeps going through it. Add lit slots and rests to find the full length. Subtract the rests to find the slots that light up.',
        k=>`Of 12 slots, ${k} are rests. The lantern lights up in 12 − ${k} = ${12-k} slots.`,
        (int,j)=>{
          const n=int(8,18),r=int(2,n-2),bars=int(2,12),lit=n-r;
          if(!j)return result(`A lantern has ${n} slots in one bar. Exactly ${r} are rests. How many slots light up?`,'Lit slots',lit,
            `Take away the silent slots. ${n} − ${r}`,
            table('Both lit slots and rests take time.',['Slots','Rests','Lit'],[n,r,'?']));
          if(j===1)return result(`Each bar contains ${lit} lit slots and ${r} rests. How many slots pass in ${bars} bars, including all rests?`,'Elapsed slots',bars*n,
            `Count both types in each bar. (${lit} + ${r}) × ${bars}`,
            sequence('The clock counts every slot before the next bar.',['Lit',lit],['Rests',r],['Bars',bars]));
          return result(`A sequence has ${bars} bars of ${n} slots. The lamp lights up in ${bars*lit} slots total. If every bar has the same number of rests, how many rests per bar?`,'Rests per bar',r,
            `First divide lit slots equally across the bars. ${n} − ${bars*lit} ÷ ${bars}`,
            table('Find the lit slots per bar before counting the rests.',['Bars','Slots per bar','Total lit'],[bars,n,bars*lit]));
        }),
      lesson('Set a tempo',
        'Tempo is the beat count per minute. For a shorter span, multiply the tempo by the fraction of a minute. A duration counts full beat lengths, including the final one.',
        k=>`At 120 beats per minute there are 2 beats per second. A span of ${k*6} seconds holds ${k*6} × 2 = ${12*k} beats.`,
        (int,j)=>{
          const bpm=12*int(5,16),t=5*int(3,18),beats=bpm*t/60;
          if(!j)return result(`A lamp runs at ${bpm} beats per minute. How many whole beats fit in ${t} seconds?`,'Beats',beats,
            `Use ${t} out of sixty seconds. ${bpm} × ${t} ÷ 60`,rate(bpm,'?',t));
          if(j===1)return result(`A steady pulse completes ${beats} beats in ${t} seconds. What is its tempo in beats per minute?`,'Beats per minute',bpm,
            `Scale the observed rate to one minute. ${beats} × 60 ÷ ${t}`,rate('?',beats,t));
          return result(`A full display of ${beats} beats runs at ${bpm} beats per minute. How many seconds does the display last?`,'Seconds',t,
            `Convert the fraction of a minute to seconds. ${beats} ÷ ${bpm} × 60`,rate(bpm,beats,'?'));
        },'One minute has 60 seconds. The dial uses bpm for beats per minute.'),
      lesson('Meet on the next flash',
        'Starting together, the lamps meet on step numbers that are multiples of both periods. Count by one period until you reach a positive multiple of the other. The same gap then repeats.',
        k=>`One lamp flashes every 4 steps and the other every ${k*3}. They first meet again after ${k===2?12:36} steps.`,
        (int,j)=>{
          const [a,b]=pick(int,periods),k=int(2,7),start=int(2,18);
          let meet=a;
          while(meet%b)meet+=a;
          const spec=board('Two lamps share a starting flash and then follow separate periods.',94,
            ring(40,69,16,'cyan',.48),ring(40,25,16,'amber',.52),
            text(125,69,'Every '+a+' steps','cyan'),text(125,25,'Every '+b+' steps','amber'),
            seg(188,69,263,47,'cyan'),seg(188,25,263,47,'amber'),star(268,47,12,'lime'),text(302,47,'?'));
          const check=`${meet} is ${meet/a} groups of ${a} and ${meet/b} groups of ${b}.`;
          if(!j)return result(`Two lamps flash together at step zero. One repeats every ${a} steps, the other every ${b}. How many steps until they flash together again?`,'Steps',meet,
            `Count by ${b}. The first number also divisible by ${a} is ${meet}. ${check} First shared step`,spec);
          if(j===1)return result(`Both lamps start at step ${start}. Their periods are ${a} and ${b} steps. At which step number do they next flash together?`,'Step number',start+meet,
            `${check} Add that gap to the start. ${start} + ${meet}`,spec);
          return result(`Lamps repeat every ${a} and ${b} steps from a shared start at zero. What step marks shared flash number ${k}, including that starting flash?`,'Step number',(k-1)*meet,
            `${check} The starting flash counts, so use one fewer gap. (${k} − 1) × ${meet}`,spec);
        }),
      lesson('Change speed between acts',
        'Work out each section’s length in seconds from its own tempo. Add the times, including pauses. If the total time is fixed, reserve the finished sections before planning the next.',
        k=>`At 60 beats per minute a ${k*10} beat act takes ${k*10} seconds. Add a 5 second pause and a 10 second finale for ${k*10+15} seconds.`,
        (int,j)=>{
          const a=int(9,32),b=int(8,26),pause=int(3,12),n=2*b;
          const spec=table('Each act uses its own clock rate.',['Act','Beats','Per minute'],['Opening',a,60],['Finale',j===2?'?':n,120]);
          if(!j)return result(`An opening has ${a} beats at 60 beats per minute. The finale has ${n} beats at 120 per minute. How many seconds for both?`,'Seconds',a+b,
            `The first act runs one beat per second, the second runs two. ${a} + ${n} ÷ 2`,spec);
          if(j===1)return result(`Start with ${a} beats at 60 per minute, pause for ${pause} seconds, then run ${n} beats at 120 per minute. What is the total time in seconds?`,'Seconds',a+pause+b,
            `Keep the pause in seconds. ${a} + ${pause} + ${n} ÷ 2`,spec);
          return result(`A show lasts ${a+pause+b} seconds. Its first ${a} beats run at 60 per minute. After a ${pause} second pause, the finale runs at 120 per minute. How many beats in the finale?`,'Finale beats',n,
            `The finale has ${b} seconds at two beats per second. (${a+pause+b} − ${a} − ${pause}) × 2`,spec);
        },'One minute has 60 seconds. Count the full length of every beat.')
    ]
  };


  function cycleCutaway(s){
    const [cycles,time,rate]=this.data,c=s.colors;
    for(let k=0;k<2;k++){
      const y=.35-k*.7;
      s.surface((u,v)=>[-2.2+4.4*u,y+.35*v,.62*sin(2*tau*u)],{nu:64,nv:2,color:k?c.blue:c.cyan});
    }
    line(s,[-2.2,-.66,-1.04],[2.2,-.66,-1.04]);
    for(const x of [-2.2,0,2.2])line(s,[x,-.66,-.95],[x,-.66,-1.14],'amber',3);
    label(s,[-1.34,-.1,.92],cycles,'cyan',-26,-10);
    label(s,[1.07,-.1,.92],time,'text',-9,-10);
    label(s,[0,-.66,-1.04],rate,'amber',-21,14);
  }
  const wave=(cycles,seconds,hz)=>solid('Cycle viewer','A model of a repeating wave with full cycles marked.',cycleCutaway,
    [cycles+' cycles',seconds+' s',hz+' Hz'],{pitch:.23,yaw:-1.54});
  function pair(lo,hi,lower,upper){
    const band=(n,y,c,t)=>[
      seg(94,y,307,y,'grid',1),
      seq(n,i=>rect(94+213*i/n,y-17,213/n,34,c,.09)),
      seq(24*n,i=>{
        const p=j=>[94+213*j/(24*n),y+12*sin(j*tau/24)];
        return seg(...p(i),...p(i+1),c,2.2);
      }),
      text(46,y,t+' Hz',c)
    ];
    return board('Equal spans show how many cycles go together in this tuning.',116,
      band(hi,85,'amber',upper),band(lo,31,'cyan',lower));
  }
  const interval=(a,b,c,d)=>table('Each interval starts where the previous one ends.',
    ['Start','First ratio','Next ratio','End'],[a+' Hz',b,c,d+' Hz']);
  routes.harmony={
    name:'Harmony',
    brief:'Use a silent wave viewer to compare vibrations, stack pure intervals and discover why two nearby frequencies pulse together.',
    goal:'Read frequency as cycles per second. Connect a pure interval to its frequency ratio.',
    lessons:[
      lesson('Count the cycles',
        'A cycle is one complete vibration. Frequency in hertz, written Hz, counts cycles per second. Multiply by seconds to get cycles. Divide the cycle count by either factor to recover the other.',
        k=>`In ${k} seconds a speaker makes 600 cycles. Its frequency is 600 ÷ ${k} = ${600/k} Hz.`,
        (int,j)=>{
          const t=int(2,15),hz=int(10,54)*10,n=t*hz;
          if(!j)return result(`A speaker makes ${n} full cycles in ${t} seconds. What is its frequency in hertz?`,'Hertz',hz,
            `Find one second’s share. ${n} ÷ ${t}`,wave(n,t,'?'));
          if(j===1)return result(`At ${hz} Hz, how many complete cycles does a cone make in ${t} seconds?`,'Cycles',n,
            `Every second adds ${hz} cycles. ${hz} × ${t}`,wave('?',t,hz));
          return result(`A cone completes ${n} cycles at ${hz} Hz. How many seconds did that take?`,'Seconds',t,
            `Count groups of ${hz} cycles. ${n} ÷ ${hz}`,wave(n,'?',hz));
        },'The viewer magnifies two sample cycles of a steady vibration.'),
      lesson('Climb an octave',
        'Frequency measures how fast the vibration repeats. Each octave up doubles the frequency. Each octave down halves it. Start a fresh calculation after every octave.',
        k=>`Go up ${k} octaves from 80 Hz. 80 × ${repeat(k,2)} = ${80*2**k} Hz.`,
        (int,j)=>{
          const base=int(9,40)*10,n=int(2,4),high=base*2**n;
          if(!j)return result(`Start at ${base} Hz. What frequency in hertz is one octave higher?`,'Upper frequency in Hz',base*2,
            `Two upper cycles fit in a single lower cycle. ${base} × 2`,pair(1,2,base,'?'));
          if(j===1)return result(`A tone is ${n} octaves above ${base} Hz. What is its frequency in hertz?`,'Upper frequency in Hz',high,
            `Double at each step. ${base} × ${repeat(n,2)}`,
            sequence('Each arrow doubles the frequency.',['Hz',base],...seq(n,()=>['Up','?'])));
          return result(`The higher frequency is ${high} Hz. What frequency in hertz lies ${n} octaves below it?`,'Lower frequency in Hz',base,
            `Reverse the doublings. ${high} ÷ (${repeat(n,2)})`,
            sequence('Each arrow halves the frequency.',['Hz',high],...seq(n,()=>['Down','?'])));
        }),
      lesson('Find a pure fifth',
        'A pure fifth has three upper cycles for every two lower cycles. Split the lower frequency into two equal parts. Take three for the upper frequency. Their difference is one part.',
        k=>`Start at ${120*k} Hz. Each of two parts has ${60*k} Hz. Three such parts give ${60*k} × 3 = ${180*k} Hz.`,
        (int,j)=>{
          const part=int(8,48)*5,lo=part*2,hi=part*3;
          if(!j)return result(`The lower tone of a pure fifth is ${lo} Hz. How many hertz for the upper tone?`,'Upper frequency in Hz',hi,
            `Find one part, then take three. ${lo} ÷ 2 × 3`,pair(2,3,lo,'?'));
          if(j===1)return result(`The upper tone of a pure fifth is ${hi} Hz. How many hertz for the lower tone?`,'Lower frequency in Hz',lo,
            `Use two of the three upper parts. ${hi} ÷ 3 × 2`,pair(2,3,'?',hi));
          return result(`The two frequencies of a pure fifth differ by ${part} Hz. What is the higher frequency in hertz?`,'Upper frequency in Hz',hi,
            `Three parts minus two leaves one. The upper tone needs three of those differences. ${part} × 3`,
            table('Three equal parts sit above two equal parts.',['Lower','Upper','Difference'],['2 parts','3 parts',part+' Hz']));
        },'The upper frequency divided by the lower is 3/2.'),
      lesson('A fourth meets a fifth',
        'A pure fourth up uses four parts for every three. Follow with a pure fifth up, three parts for every two. The threes cancel, leaving four over two. Together they make one octave.',
        k=>`A pure fourth up from ${90*k} Hz gives ${120*k} Hz. A pure fifth up from there gives ${120*k} ÷ 2 × 3 = ${180*k} Hz.`,
        (int,j)=>{
          const p=int(7,35)*5,start=p*3,middle=p*4,top=p*6;
          if(!j)return result(`A pure fourth starts at ${start} Hz. How many hertz at its upper end?`,'Upper frequency in Hz',middle,
            `Trade three parts for four. ${start} ÷ 3 × 4`,pair(3,4,start,'?'));
          if(j===1)return result(`Start at ${start} Hz and go up a pure fourth, then a pure fifth. What is the final frequency in hertz?`,'Final frequency in Hz',top,
            `The fourth reaches ${middle} Hz. The fifth starts there. ${middle} ÷ 2 × 3`,interval(start,'4/3','3/2','?'));
          return result(`After a pure fourth up followed by a pure fifth up, the result is ${top} Hz. What was the starting frequency in hertz?`,'Start in Hz',start,
            `Together these jumps double the starting frequency. Undo the octave. ${top} ÷ 2`,interval('?','4/3','3/2',top));
        },'Use the ratios 4/3 for the fourth and 3/2 for the fifth.'),
      lesson('Two kinds of third',
        'A pure major third up multiplies a frequency by five fourths. A pure minor third up multiplies it by six fifths. For both together, take the second ratio of the new frequency.',
        k=>`Go above ${80*k} Hz by a pure major third to ${100*k} Hz. Then go up a pure minor third to ${100*k} ÷ 5 × 6 = ${120*k} Hz.`,
        (int,j)=>{
          const p=int(16,64)*2,start=p*4,middle=p*5,top=p*6;
          if(!j)return result(`What frequency in hertz is a pure major third above ${start} Hz?`,'Upper frequency in Hz',middle,
            `Split into four parts and take five. ${start} ÷ 4 × 5`,pair(4,5,start,'?'));
          if(j===1)return result(`A pure minor third ends at ${top} Hz. How many hertz at its lower end?`,'Lower frequency in Hz',middle,
            `Take five of the six upper parts. ${top} ÷ 6 × 5`,pair(5,6,'?',top));
          return result(`From ${start} Hz, rise by a pure major third and then a pure minor third. How many hertz above the starting frequency do you finish?`,'Increase in Hz',top-start,
            `The two jumps reach ${middle} Hz and then ${top} Hz. Take away the starting frequency. ${top} − ${start}`,interval(start,'5/4','6/5','?'));
        },'Use 5/4 for a pure major third and 6/5 for a pure minor third.'),
      lesson('Find the slow pulse',
        'Two close, steady tones drift into step and out again. Each extra cycle of the faster wave creates one loudness pulse called a beat. Beats per second equal the difference in hertz.',
        k=>`A ${300+k} Hz wave gains ${k} cycles per second on a 300 Hz wave. Over 4 seconds that makes ${4*k} full beats.`,
        (int,j)=>{
          const lo=int(25,79)*10,gap=int(1,10),hi=lo+gap,t=int(3,12);
          const view=table('Compare the two cycle counts over the same length of time.',
            ['Lower Hz','Upper Hz','Seconds','Beats'],[lo,j===2?'?':hi,j?t:'one',j===2?t*gap:'?']);
          if(!j)return result(`Steady tones of ${lo} Hz and ${hi} Hz sound together. How many beats of loudness per second?`,'Beats per second',gap,
            `Count extra cycles in a second. ${hi} − ${lo}`,view);
          if(j===1)return result(`How many full beats of loudness occur in ${t} seconds with steady tones of ${lo} Hz and ${hi} Hz?`,'Full beats',gap*t,
            `Use the frequency difference for every second. (${hi} − ${lo}) × ${t}`,view);
          return result(`A tone at ${lo} Hz and a slightly higher tone give ${gap*t} full beats in ${t} seconds. How many hertz is the higher tone?`,'Upper frequency in Hz',hi,
            `Find the extra cycles per second and add them. ${lo} + ${gap*t} ÷ ${t}`,view);
        },'Count full cycles of the loudness pulse.')
    ]
  };


  // Domino coloring gives a necessary condition only. Shapes with the
  // correct totals could still be impossible to cover.
  function strip(size,n){
    return board('The gold piece needs a pair of adjacent spaces.',97,
      seq(size,i=>rect(16+292*i/size,12,292/size,28,'cyan',.1)),
      rect(16,59,66,28,'amber',.4),ring(32,73,4,'amber'),ring(65,73,4,'amber'),
      text(137,73,n+' pieces','amber'),text(247,73,size+' spaces','cyan'));
  }
  function colorCounts(a,b,left,right){
    return table('A domino uses one square of each color.',['Color','At start','Removed'],
      ['Light',a,left],['Dark',b,right]);
  }
  function tilePlan(w,h,tw,th){
    const unit=min(214/w,111/h),x=12+(214-unit*w)/2,y=17+(111-unit*h)/2;
    return board('Place tiles with the gold arrow pointing up on this grid.',148,
      rect(x,y,unit*w,unit*h,'cyan',.09),
      seq(w-1,i=>seg(x+unit*(i+1),y,x+unit*(i+1),y+unit*h,'grid',1)),
      seq(h-1,i=>seg(x,y+unit*(i+1),x+unit*w,y+unit*(i+1),'grid',1)),
      text(119,139,w+' wide', 'cyan'),text(119,6,h+' high','cyan'),
      rect(269-tw*unit/2,77-th*unit/2,tw*unit,th*unit,'amber',.6),
      arrow(269,118,269,136,'amber'),
      text(269,26,tw+' wide','amber'),text(269,8,th+' high','amber'));
  }
  function slideModel(s){
    const [h,w,y,x,b,a]=this.data,c=s.colors;
    panel(s,-w/2,-h/2,-.35,w,h);
    for(let j=1;j<=h;j++)for(let i=1;i<=w;i++){
      const X=i-(w+1)/2,Y=(h+1)/2-j;
      if(i===x&&j===y){
        for(let k=0;k<4;k++){
          const p=t=>[X+.4*(cos(t*PI/2)-sin(t*PI/2)),Y+.4*(sin(t*PI/2)+cos(t*PI/2)),-.26];
          line(s,p(k),p(k+1),'cyan',3,.78);
        }
      }else{
        const last=i===a&&j===b;
        s.box([X-.47,Y-.47,-.32],[X+.47,Y+.47,.18],{color:last?c.amber:(i+j)%2?c.blue:c.teal});
        if(last)disk(s,X,Y,.21,.23,.12,'ivory',12);
      }
    }
    label(s,[x-(w+1)/2,(h+1)/2-y,0],'Gap','cyan',-10,-2);
    label(s,[a-(w+1)/2,(h+1)/2-b,.39],'Goal','amber',-11,-12);
  }
  const slider=(h,w,y,x,b,a)=>solid('Sliding board','Slide the gap to the gold goal square.',slideModel,[h,w,y,x,b,a],{pitch:1.14,yaw:-1.46});
  routes.tiles={
    name:'Tile puzzles',
    brief:'Repair the mosaic in the puzzle hall. Cover long strips, spot impossible color counts and guide the gap across a sliding board.',
    goal:'Use area, coloring and a repeatable rule to explain what can fit.',
    lessons:[
      lesson('Pair the spaces',
        'A domino lies across two neighboring squares. Divide a strip’s length by two to count whole dominoes. If one space remains, it cannot fit another domino.',
        k=>`Set aside the single square at the end of a strip of ${8*k+1}. That leaves ${8*k} spaces for ${8*k} ÷ 2 = ${4*k} dominoes.`,
        (int,j)=>{
          const n=int(4,18),m=int(2,n-2),extras=int(2,9);
          if(!j)return result(`A strip is ${2*n} squares long. How many dominoes cover it exactly?`,'Dominoes',n,
            `Pair the squares from the left end. ${2*n} ÷ 2`,strip(n*2,'?'));
          if(j===1)return result(`With ${2*n+1} squares in a strip, how many whole dominoes fit at most?`,'Whole dominoes',n,
            `One square must remain single. (${2*n+1} − 1) ÷ 2`,strip(2*n+1,'?'));
          return result(`A row has ${n} dominoes end to end and ${extras} empty squares. Remove ${m} dominoes. How many squares are empty now?`,'Empty squares',extras+2*m,
            `Each removed domino opens two spaces. ${extras} + 2 × ${m}`,
            table('Count both the original gaps and the new gaps.',['Dominoes','Open','Remove'],[n,extras,m]));
        },'One domino covers two adjacent squares.'),
      lesson('Fit two sizes',
        'A double covers two squares, a triple covers three. Multiply each piece count by its length. For a missing count, take away the known length first. Each swap from double to triple adds one square.',
        k=>`${k} triples fill ${3*k} squares. Four doubles fill 8 squares. End to end they fill ${3*k} + 8 = ${3*k+8} squares.`,
        (int,j)=>{
          const a=int(3,15),b=int(2,14),n=a*2+b*3;
          const view=table('Each triple covers one more square than a double.',['Doubles','Triples','Squares'],
            [j===0?a:'?',j===2?'?':b,j?n:'?']);
          if(!j)return result(`A strip uses ${a} doubles and ${b} triples with no gaps. How many squares does it cover?`,'Squares',n,
            `Combine both lengths. 2 × ${a} + 3 × ${b}`,view);
          if(j===1)return result(`A strip of ${n} squares uses exactly ${b} triples. How many doubles cover the rest?`,'Doubles',a,
            `Leave room for the triples first. (${n} − 3 × ${b}) ÷ 2`,view);
          return result(`A mix of ${a+b} doubles and triples covers ${n} squares exactly. How many of the pieces are triples?`,'Triples',b,
            `Using only doubles would cover ${2*(a+b)} squares. Each upgrade adds one. ${n} − 2 × ${a+b}`,
            table('Imagine starting with only doubles.',['All pieces','Squares','Triples'],[a+b,n,'?']));
        },'A double spans two squares. A triple spans three.'),
      lesson('Check the colors',
        'On a checkerboard, every domino uses one light and one dark square. A short supply of either color sets a limit. Equal totals pass this color test, but isolated squares could still prevent a tiling.',
        k=>`With ${20-k} light and 20 dark squares, at most ${20-k} dominoes can fit. At least ${k} dark squares must stay open.`,
        (int,j)=>{
          const n=4*int(5,20),b=int(2,6),gap=int(2,12),a=b+gap;
          if(!j)return result(`A checkerboard has ${n} light and ${n} dark squares. Remove ${a} light squares. Based on colors alone, what is the upper limit on dominoes?`,'Domino limit',n-a,
            `Light squares run out first. ${n} − ${a}`,colorCounts(n,n,a,0));
          if(j===1)return result(`Start with ${n} light and ${n} dark squares. Remove ${a} light and ${b} dark squares. How many more dark squares must go to equalize the counts?`,'Extra dark squares',gap,
            `Match the light removals. ${a} − ${b}`,colorCounts(n,n,a,b));
          return result(`Start with ${n} of each color. Remove ${a} light and ${b} dark squares. Based on colors alone, at most how many squares could dominoes cover?`,'Covered square limit',2*(n-a),
            `Light squares limit us to ${n-a} dominoes. Each covers two squares. 2 × (${n} − ${a})`,colorCounts(n,n,a,b));
        },'Each domino covers one light and one dark square. Ignore the positions of missing squares.'),
      lesson('Keep every arrow upright',
        'Place whole tiles on the grid with no overlap or rotation. Divide board width by tile width, keeping only whole tiles. Do the same for height. Multiply those counts, then compare covered area with board area.',
        k=>`Tiles ${k} wide and 2 high fit across a 12 by 5 board in ${12/k} columns and 2 rows. That fits ${24/k} tiles.`,
        (int,j)=>{
          const tw=int(2,5),th=int(2,4),a=int(2,6),b=int(2,5),w=a*tw+int(0,tw-1),h=b*th+int(1,th-1);
          const prompt=`A board is ${w} wide and ${h} high. Upright tiles are ${tw} wide and ${th} high. `;
          const view=tilePlan(w,h,tw,th);
          if(!j)return result(prompt+'How many whole tiles fit at most?','Tiles',a*b,
            `Keep the whole parts of ${w} ÷ ${tw} and ${h} ÷ ${th}. ${a} × ${b}`,view);
          if(j===1)return result(prompt+'How many unit squares do the most whole tiles cover?','Covered squares',a*b*tw*th,
            `${a} columns and ${b} rows fit. Each tile covers ${tw*th} squares. ${a} × ${b} × ${tw*th}`,view);
          return result(prompt+'What is the smallest possible number of uncovered unit squares?','Uncovered squares',w*h-a*b*tw*th,
            `Fit ${a} columns and ${b} rows. Subtract their area from the whole board. ${w} × ${h} − ${a*b} × ${tw*th}`,view);
        },'Use only whole upright tiles. Their edges must follow the grid. No overlaps.'),
      lesson('Slide the gap',
        'Swap the gap with one neighboring tile per move. The shortest route uses every needed horizontal and vertical step once. Subtract the smaller row from the larger and repeat for columns. Add the distances.',
        k=>`Going from row 2, column 1 to row ${k+2}, column 5 takes ${k} vertical and 4 horizontal steps, for ${k+4} slides.`,
        (int,j)=>{
          const w=int(7,12),h=int(6,10),x=int(1,3),y=int(1,3),a=int(4,w),b=int(4,h),d=a-x+b-y;
          if(!j)return result(`The gap starts at column ${x} and heads to column ${a} of the same row. How few slides can you use?`,'Slides',a-x,
            `Each horizontal slide changes the column by one. ${a} − ${x}`,slider(h,w,y,x,y,a));
          if(j===1)return result(`Slide the gap from row ${y}, column ${a} to row ${b}, column ${x}. How few slides can you use?`,'Slides',d,
            `Count down and left. (${b} − ${y}) + (${a} − ${x})`,slider(h,w,y,a,b,x));
          return result(`The gap moves from row ${b}, column ${a} to row ${y}, column ${x}, then back to its start. What is the shortest round trip in slides?`,'Slides',2*d,
            `Go up and left, then retrace the path. 2 × ((${b} − ${y}) + (${a} − ${x}))`,slider(h,w,b,a,y,x));
        },'A slide swaps the gap with a tile one space up, down, left or right. All cells are open for slides.'),
      lesson('Count the coverings',
        'Cover a strip with single squares and dominoes. If the first piece is a single, the rest is one square shorter. If it is a domino, the rest is two shorter. Add both counts. Every cover starts exactly one of those ways.',
        k=>`The counts for lengths ${k+1} and ${k+2} are ${k===2?3:5} and ${k===2?5:8}. Their sum gives the count for length ${k+3}, which is ${k===2?8:13}.`,
        (int,j)=>{
          const n=int(5,15);
          let a=1,b=1;
          for(let size=2;size<n;size++)[a,b]=[b,a+b];
          const c=a+b,view=table('Add two neighboring counts to get the next.',['Length','Covers'],
            [n-2,a],[n-1,j===1?'?':b],[n,j===1?c:'?'],...(j===2?[[n+1,'?']]:[]));
          if(!j)return result(`Strips of lengths ${n-2} and ${n-1} have ${a} and ${b} covers respectively. How many covers for length ${n}?`,'Covers',c,
            `Start with a domino or a single. Add the two counts. ${a} + ${b}`,view);
          if(j===1)return result(`Length ${n} has ${c} covers. Length ${n-2} has ${a}. How many covers for length ${n-1}?`,'Covers',b,
            `Subtract covers that start with a domino. ${c} − ${a}`,view);
          return result(`Lengths ${n-2} and ${n-1} have ${a} and ${b} covers respectively. How many covers for length ${n+1}?`,'Covers',b+c,
            `First length ${n} has ${a} + ${b} = ${c} covers. Use the last two counts again. ${b} + ${c}`,view);
        },'Cover a strip exactly with single squares and dominoes. Count different left-to-right orders.')
    ]
  };


  function pansModel(s){
    const [blocks,loose,known,leftover]=this.data,c=s.colors;
    disk(s,0,0,-1.39,.63,.19,'teal');
    s.box([-.13,-.14,-1.22],[.13,.14,.58],{color:c.amber});
    s.box([-2.23,-.11,.4],[2.23,.11,.54],{color:c.ivory});
    for(const sign of [-1,1]){
      const x=1.85*sign,n=sign===-1?blocks:leftover;
      for(const side of [-1,1]){
        line(s,[x,.02,.42],[x+.8*side,.06,-.61],'amber',1.5);
      }
      disk(s,x,0,-.7,.83,.1,'slate',24);
      for(let i=0;i<n;i++){
        const a=x-.52+(i%3)*.38,b=-.53+(floor(i/3)%2)*.38,z=-.55+floor(i/6)*.36;
        s.box([a,b,z],[a+.34,b+.34,z+.34],{color:c.cyan,stroke:c.teal});
      }
      const mass=sign===-1?loose:known;
      if(mass)disk(s,x,.38,-.56,.34,.39,'amber',16);
      const what=[n?n+' × ?':'',mass?mass+' g':''].filter(Boolean).join(' + ');
      label(s,[x,0,.67],what,'text',-what.length*3,-8);
    }
  }
  const pan=(blocks,loose,known,leftover=0)=>solid('Twin pans','Cyan blocks all have the same unknown mass.',pansModel,[blocks,loose,known,leftover],{pitch:.34,yaw:-1.52});
  function leverModel(s){
    const [left,a,right,b]=this.data,c=s.colors;
    const width=max(a||0,b||0)+.55;
    s.box([-width,-.24,-.14],[width,.24,.02],{color:c.sage});
    for(let i=1;i<width;i++)for(const sign of [1,-1])line(s,[sign*i,-.26,.08],[sign*i,.24,.08],'ivory',2,1);
    const triangle=y=>[[0,y,-.14],[-.64,y,-1.2],[.64,y,-1.2]];
    for(const y of [-.58,.58])s.polygon(triangle(y),{color:c.amber});
    for(let i=0;i<3;i++){
      const j=(i+1)%3;
      s.polygon([triangle(-.58)[i],triangle(.58)[i],triangle(.58)[j],triangle(-.58)[j]],{color:c.amber});
    }
    // The unknown position is indicated off the beam, never drawn at the solution.
    for(const [mass,arm,k] of [[left,a,-1],[right,b,1]]){
      const x=k*(arm||width*.68),z=arm?.08:1.58;
      disk(s,x,0,z,.55,.78,k<0?'cyan':'blue');
      label(s,[x,0,z+.84],mass+' g',mass==='?'?'lime':'text',-14,-11);
      label(s,[k*width*.65,0,-.68],(arm||'?')+' spaces','amber',-26,11);
    }
  }
  const beam=(m,a,n,b)=>solid('Distance from the pivot','The beam balances when both turning effects match.',leverModel,[m,a,n,b],{pitch:.36,yaw:-1.61});
  function stones(total,rounds){
    return board('Compare equal groups and keep a third group in reserve.',132,
      text(162,118,total+' stones','ink'),
      seq(3,i=>{
        const x=67+95*i,c=['cyan','amber','violet'][i];
        return [seg(162,103,x,83,'muted'),ring(x,66,17,c,.43),text(x,66,'?',c),
          text(x,36,['Left','Right','Aside'][i],c)];
      }),text(162,11,rounds+(rounds==='One'?' weighing':' weighings'),'ink',12));
  }
  routes.balance={
    name:'Balance puzzles',
    brief:'The puzzle hall has a set of scales, a collection of identical blocks and one suspiciously heavy stone. Can you find it?',
    goal:'Keep both sides equal while you take away, share out or trade objects.',
    lessons:[
      lesson('A block and a weight',
        'Equal arms and level pans mean equal total mass. Add the masses you know on each side. To find the missing block, subtract everything else on its pan from the other pan’s total.',
        k=>`A mystery block and ${7*k} g balance 50 g. Lift ${7*k} g from both sides in your mind. The block has mass 50 − ${7*k} = ${50-7*k} g.`,
        (int,j)=>{
          const m=int(6,35),a=int(4,25),b=int(2,16),total=m+a;
          if(!j)return result(`A block and ${a} g balance ${total} g. What is the block’s mass in grams?`,'Grams',m,
            `Remove the known mass. ${total} − ${a}`,pan(1,a,total));
          if(j===1)return result(`A block shares a pan with ${a} g and ${b} g. They balance ${total+b} g. How many grams is the block?`,'Grams',m,
            `Take away both known weights. ${total+b} − ${a} − ${b}`,
            table('Combine the known weights before finding the missing mass.',['Block','Extra weights','Other pan'],['?',a+' g + '+b+' g',total+b+' g']));
          return result(`A block plus ${a} g balances ${total} g. How many grams would balance the same block plus ${a+b} g instead?`,'Grams',total+b,
            `The new loose weight adds ${b} g. Add the same amount opposite it. ${total} + (${a+b} − ${a})`,
            table('Changes on one side need equal changes on the other.',['Pan','Loose weight','Opposite'],['Now',a+' g',total+' g'],['Next',a+b+' g','?']));
        }),
      lesson('Identical blocks',
        'First subtract the known loose weight from the total. Divide the mass of the blocks by their count to weigh one. Multiply that unit mass to weigh a different set.',
        k=>`Three identical blocks plus 5 g balance ${30*k+5} g. The blocks alone weigh ${30*k} g. Each weighs ${30*k} ÷ 3 = ${10*k} g.`,
        (int,j)=>{
          const m=int(4,31),n=int(2,8),a=int(3,25),b=n+int(1,5),total=m*n+a;
          if(!j)return result(`${n} identical blocks balance ${n*m} g. How many grams is one block?`,'Grams',m,
            `Divide the mass equally. ${n*m} ÷ ${n}`,pan(n,0,n*m));
          if(j===1)return result(`${n} identical blocks and ${a} g balance ${total} g. How many grams is each block?`,'Grams',m,
            `Only the blocks get divided. (${total} − ${a}) ÷ ${n}`,pan(n,a,total));
          return result(`${n} identical blocks and ${a} g balance ${total} g. What is the mass in grams of ${b} such blocks alone?`,'Grams',m*b,
            `Each block weighs ${m} g. (${total} − ${a}) ÷ ${n} × ${b}`,pan(n,a,total));
        }),
      lesson('Cancel matching pieces',
        'Take matching blocks off both sides. The balance stays level. Compare the extra mass on one side with the extra blocks on the other. Divide to find one block.',
        k=>`Five blocks balance three identical blocks and ${10*k} g. Cancel three blocks from both sides. One block weighs ${10*k} ÷ 2 = ${5*k} g.`,
        (int,j)=>{
          const m=int(4,28),left=int(4,8),right=int(2,left-2),a=int(3,20),d=left-right,b=m*d+a;
          if(!j)return result(`${left} identical blocks balance ${right} of those blocks plus ${m*d} g. How many grams is one block?`,'Grams',m,
            `Cancel ${right} blocks on each pan. ${m*d} ÷ (${left} − ${right})`,pan(left,0,m*d,right));
          if(j===1)return result(`${left} blocks plus ${a} g balance ${right} identical blocks plus ${b} g. How many grams is one block?`,'Grams',m,
            `Remove ${right} blocks and ${a} g on both sides. (${b} − ${a}) ÷ (${left} − ${right})`,pan(left,a,b,right));
          return result(`${left} blocks plus ${a} g balance ${right} identical blocks plus ${b} g. What is the total mass in grams on the left pan?`,'Grams on left',m*left+a,
            `Cancel equal terms. (${b} − ${a}) ÷ (${left} − ${right}) = ${m} g per block. Restore the full left side. ${left} × ${m} + ${a}`,pan(left,a,b,right));
        },'All the blocks are identical.'),
      lesson('Trade cubes for stars',
        'One balance tells you how many stars can replace one cube. Use that trade to express the other balance entirely in stars. If you know its mass, divide by the star count to weigh one.',
        k=>`A cube weighs as much as ${k} stars. Four cubes and one star match 4 × ${k} + 1 = ${4*k+1} stars.`,
        (int,j)=>{
          const rate=int(2,6),cubes=int(2,8),stars=int(2,9),m=int(4,21),parts=cubes*rate+stars;
          const view=table('Use the first row to rewrite the cubes in the second row.',['Cubes','Loose stars','Equal to'],
            [1,0,rate+' stars'],[cubes,stars,j?parts*m+' g':'? stars']);
          const q=`A cube balances ${rate} stars. `;
          if(!j)return result(q+`How many stars would balance ${cubes} cubes and ${stars} extra stars?`,'Stars',parts,
            `Replace each cube. ${cubes} × ${rate} + ${stars}`,view);
          if(j===1)return result(q+`${cubes} cubes and ${stars} stars balance ${parts*m} g. How many grams is one star?`,'Grams per star',m,
            `Together they match ${parts} stars. ${parts*m} ÷ (${cubes} × ${rate} + ${stars})`,view);
          return result(q+`${cubes} cubes and ${stars} stars balance ${parts*m} g. What is one cube’s mass in grams?`,'Grams per cube',m*rate,
            `The pan matches ${parts} stars at ${m} g each. One cube matches ${rate} stars. ${parts*m} ÷ ${parts} × ${rate}`,view);
        },'All cubes have the same mass and all stars have the same mass.'),
      lesson('Slide the weights',
        'On a balanced beam, each mass times its distance from the pivot gives the same product. To replace a weight, keep its old product. Divide by the new distance or mass to find the missing value.',
        k=>`A mass of ${k*10} g at 6 spaces matches this mass at 3 spaces. ${k*10} × 6 ÷ 3 = ${k*20} g.`,
        (int,j)=>{
          const a=int(2,7),b=a+int(1,6),k=int(3,18),m=b*k,n=a*k;
          if(!j)return result(`On the left, ${m} g hangs ${a} spaces from the pivot. How many grams at ${b} spaces on the right will balance it?`,'Grams',n,
            `Use the left product at the new distance. ${m} × ${a} ÷ ${b}`,beam(m,a,'?',b));
          if(j===1)return result(`A mass of ${m} g hangs ${a} spaces left of the pivot. How many spaces to the right should a mass of ${n} g hang for balance?`,'Spaces',b,
            `Divide the left product by the right mass. ${m} × ${a} ÷ ${n}`,beam(m,a,n,null));
          return result(`A mass of ${m} g sits ${a} spaces from the pivot. Slide it out to ${b} spaces. How many grams must you remove there to keep its turning effect unchanged?`,'Grams to remove',m-n,
            `The mass needed farther out is ${m} × ${a} ÷ ${b} = ${n} g. Remove the difference. ${m} − ${n}`,
            table('Keep the product of mass and distance unchanged.',['Position','Mass','Distance'],['Before',m+' g',a],['After','? g',b]));
        },'The empty beam balances on its pivot. Treat the weights as points on the marked spaces.'),
      lesson('Find the heavy stone',
        'Split the candidates into three equal groups. Weigh two. A tip selects the heavier group. A tie selects the group set aside. Each weighing cuts the search to a third, so one extra weighing triples the starting capacity.',
        k=>`With ${k} weighings, begin with ${repeat(k,3)} = ${3**k} stones. Each result selects a third until just one remains.`,
        (int,j)=>{
          const a=int(3,25),b=int(2,14),rounds=int(2,10);
          if(!j)return result(`One of ${a*3} stones is heavy. After weighing two of three equal groups once, how many stones remain possible?`,'Candidates',a,
            `Exactly one of the three groups survives. ${a*3} ÷ 3`,stones(a*3,'One'));
          if(j===1)return result(`One of ${b*9} stones is heavy. Split the suspects into equal thirds at each weighing. How many suspects remain after two weighings?`,'Candidates',b,
            `Select one third and then one third again. ${b*9} ÷ 3 ÷ 3`,stones(b*9,'Two'));
          return result(`Each weighing has three outcomes. With ${rounds} weighings, what is the largest group in which you can always identify the single heavy stone?`,'Stones',3**rounds,
            `Work backward from one stone, tripling for each weighing. ${repeat(rounds,3)}`,stones('?',rounds));
        },'One stone is heavier. All the rest weigh the same. Use a two-pan balance with equal arms.')
    ]
  };


  // A positive affine change of this square preserves every line sum.
  const loShu=[8,1,6,3,5,7,4,9,2];
  function magicGrid(values,row,gold,say){
    return board(say,138,
      values.map((value,i)=>{
        const x=40+42*(i%3),y=112-42*floor(i/3),c=gold.includes(i)?'amber':row.includes(i)?'cyan':'grid';
        return [rect(x-19,y-19,38,38,c,c==='grid'?.08:.21),value?text(x,y,value,c==='grid'?'muted':c):[]];
      }),text(232,105,'One line','cyan'),text(232,75,'Same total','ink'),text(232,45,'Every way','amber'));
  }
  function squareSlab(s){
    const [n,each,total]=this.data,c=s.colors;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const x=i-n/2,y=n/2-j;
      s.box([x+.05,y-.95,0],[x+.95,y-.05,.29],{color:j?(j%2?c.teal:c.blue):c.amber});
    }
    label(s,[0,n/2,.33],'Row '+each,'amber',-21,-11);
    label(s,[0,-n/2,0],'All '+total,'text',-19,11);
  }
  const squarePlan=(n,each,total)=>solid('Equal rows','Every row has the same sum as the gold row.',squareSlab,[n,each,total],{yaw:-1.28,pitch:.87});
  const changed=(step,what,old,now)=>table('Apply the change to every cell in one line.',
    ['Line sum','Each cell','New sum'],[old,what+' '+step,now]);
  routes.squares={
    name:'Magic squares',
    brief:'Crack the number mosaics around a palace courtyard. A hidden rule links every row, column and long diagonal.',
    goal:'Use equal sums to recover missing entries, check totals and build new magic squares.',
    lessons:[
      lesson('Read a magic line',
        'A magic square gives every row, column and long diagonal the same sum. A full line tells you the target. For an incomplete line, take away the numbers you can already see.',
        k=>`The row ${8*k}, ${k}, ${6*k} sets a target of ${15*k}. A second row has ${3*k}, a gap and ${7*k}. Its gap is ${15*k} − ${3*k} − ${7*k} = ${5*k}.`,
        (int,j)=>{
          const scale=int(1,8),offset=int(1,16),v=loShu.map(x=>x*scale+offset),[a,b,c,d,e,f]=v,sum=a+b+c;
          const grid=(list,row,gold)=>magicGrid([...list,null,null,null],row,gold,'Complete lines share one target sum.');
          if(!j)return result(`A full row in a magic square reads ${a}, ${b}, ${c}. What sum must every column reach?`,'Line sum',sum,
            `Add the full row. ${a} + ${b} + ${c}`,grid([a,b,c,null,null,null],[0,1,2],[]));
          if(j===1)return result(`A magic square has line sum ${sum}. One row contains ${d}, a gap and ${f}. What fills the gap?`,'Missing entry',e,
            `Subtract both known entries from the target. ${sum} − ${d} − ${f}`,grid([null,null,null,d,'?',f],[],[3,4,5]));
          return result(`A complete row reads ${a}, ${b}, ${c}. The next row has ${d}, ${e} and one blank. What fills the blank?`,'Missing entry',f,
            `The first row gives ${sum}. Finish the second. ${a} + ${b} + ${c} − ${d} − ${e}`,grid([a,b,c,d,e,'?'],[0,1,2],[3,4,5]));
        }),
      lesson('One line to all cells',
        'Rows divide the square into equal totals, with every cell counted exactly once. Multiply one line total by the number of rows. If you know the full sum, divide to get one line.',
        k=>`A three-row magic square has a line total of ${15*k}. The whole square totals 3 × ${15*k} = ${45*k}.`,
        (int,j)=>{
          const n=int(3,7),sum=n*(n*n+1)/2+n*int(1,15),all=n*sum;
          if(!j)return result(`A magic square has ${n} rows. Each row sums to ${sum}. What is the sum of all the cells?`,'Whole square',all,
            `Use one copy of the row total per row. ${n} × ${sum}`,squarePlan(n,sum,'?'));
          if(j===1)return result(`The entries of a magic square with ${n} rows total ${all}. What does one long diagonal sum to?`,'Line sum',sum,
            `Find one row. Every long diagonal has that same sum. ${all} ÷ ${n}`,squarePlan(n,'?',all));
          return result(`A magic square has ${n} rows. A long diagonal totals ${sum}. What do all the cells outside that diagonal sum to?`,'Off the diagonal',all-sum,
            `The full board totals ${all}. Take away the chosen diagonal once. ${n} × ${sum} − ${sum}`,squarePlan(n,sum,'?'));
        }),
      lesson('Opposite partners',
        'In a three-row magic square, opposite cells lie on a straight line through the center. Their sum is the line total minus the center. Subtract one partner to find the other.',
        k=>`If the line target is ${15*k} and the center is ${5*k}, the opposite pairs total ${10*k}. A corner of ${2*k} needs ${10*k} − ${2*k} = ${8*k} opposite it.`,
        (int,j)=>{
          const a=int(1,7),b=int(1,19),v=loShu.map(x=>a*x+b),[p,x,,,c,,,q,r]=v,sum=3*c;
          const view=magicGrid([j?p:'?',null,null,null,c,null,null,null,'?'],[],[0,4,8],
            'A straight line through the center links opposite partners.');
          if(!j)return result(`A three-row magic square has center ${c} and line total ${sum}. What do two opposite corners add up to?`,'Sum of the pair',sum-c,
            `The center fills the rest of the diagonal. ${sum} − ${c}`,view);
          if(j===1)return result(`A three-row magic square has line total ${sum}, center ${c} and a corner of ${p}. What number is in the opposite corner?`,'Opposite corner',r,
            `Complete that diagonal. ${sum} − ${c} − ${p}`,view);
          return result(`In a three-row magic square, ${x} and ${q} sit opposite each other. What number sits opposite a corner of ${p}?`,'Opposite corner',r,
            `Removing the same center from each line leaves equal pairs. ${x} + ${q} − ${p}`,
            magicGrid([p,x,null,null,null,null,null,q,'?'],[1,7],[0,8],'Both pairs pass through the same center cell.'));
        }),
      lesson('Trace the diagonal cross',
        'The long diagonals of a three-row square form a cross with a shared center. Adding both totals counts that cell twice. Subtract it once for the whole cross, or twice for just the four corners.',
        k=>`Two diagonals of ${15*k} share a center of ${5*k}. Together their five cells add up to ${15*k} + ${15*k} − ${5*k} = ${25*k}.`,
        (int,j)=>{
          const c=int(7,42),line=3*c,cross=5*c;
          const view=magicGrid([null,null,null,null,c,null,null,null,null],[0,4,8],[2,4,6],
            'Only the center belongs to both long diagonals.');
          const extra=table('Compare the two line totals with the five distinct cells.',
            ['One line','Cross','Center'],[line,cross,'?']);
          if(!j)return result(`In a three-row magic square, each long diagonal totals ${line}. The center is ${c}. What do the five cells on the two diagonals sum to?`,'Cross sum',cross,
            `Count the center once. 2 × ${line} − ${c}`,view);
          if(j===1)return result(`In a three-row magic square, each long diagonal totals ${line}. The center is ${c}. Find the sum of just the four corner entries.`,'Corner sum',4*c,
            `Remove the center from each diagonal. 2 × (${line} − ${c})`,view);
          return result(`Each long diagonal of a three-row magic square totals ${line}. The five cells on the two diagonals total ${cross}. What is the center?`,'Center',c,
            `Adding the diagonals counts the center one time too many. 2 × ${line} − ${cross}`,extra);
        }),
      lesson('Remix the square',
        'Multiplying every entry by the same number scales each line total by that number. Adding to every cell adds one copy per place in the line. Do the changes in the stated order.',
        k=>`A row totals 15. Multiply each entry by ${k}, then add 2 to each of three entries. The row now totals 15 × ${k} + 3 × 2 = ${15*k+6}.`,
        (int,j)=>{
          const line=3*int(5,35),add=int(2,14),scale=int(2,8);
          if(!j)return result(`A three-row magic square has line sum ${line}. Add ${add} to every entry. What is the new line sum?`,'New sum',line+add*3,
            `Each line gains three copies of the addition. ${line} + 3 × ${add}`,changed(add,'+',line,'?'));
          if(j===1)return result(`Multiply every entry of a magic square by ${scale}. Its new line sum is ${line*scale}. What was the old line sum?`,'Old sum',line,
            `Undo the common factor. ${line*scale} ÷ ${scale}`,changed(scale,'×','?',line*scale));
          return result(`A three-row magic square has line sum ${line}. Multiply each entry by ${scale}, then add ${add} to each result. What is the new line sum?`,'New sum',line*scale+add*3,
            `Scale first, then add three copies. ${line} × ${scale} + 3 × ${add}`,
            sequence('The addition applies after the multiplication.',['Line',line],['Every cell','× '+scale],['Every cell','+ '+add],['New line','?']));
        }),
      lesson('Predict a line before building',
        'For evenly spaced numbers, pair the smallest with the largest. Every pair has that same total, and the average is halfway between the endpoints. Equal row sums mean each row has this same average.',
        k=>`Nine evenly spaced numbers run from ${k} to ${9*k}. Their average is ${5*k}. Three numbers per row give a magic total of 3 × ${5*k} = ${15*k}.`,
        (int,j)=>{
          const n=int(3,7),a=int(2,22),b=a+2*(n*n-1)*int(1,4),mean=(a+b)/2,line=n*mean;
          const view=table('The endpoints fix the average of an evenly spaced set.',
            ['First','Last','Rows','Line sum'],[a,j===2?'?':b,n,j===2?line:'?']);
          if(!j)return result(`A magic square uses ${n*n} evenly spaced numbers from ${a} to ${b}. What is the average entry?`,'Average',mean,
            `Each matched pair has the same center. (${a} + ${b}) ÷ 2`,view);
          if(j===1)return result(`A magic square with ${n} rows uses evenly spaced numbers from ${a} to ${b}, once each. What is the line sum?`,'Line sum',line,
            `The mean is ${mean}. Multiply by the entries per row. ${n} × ((${a} + ${b}) ÷ 2)`,view);
          return result(`A magic square with ${n} rows uses evenly spaced numbers once each. Its smallest entry is ${a}. Each line sums to ${line}. What is the largest entry?`,'Largest entry',b,
            `The average entry is ${line} ÷ ${n} = ${mean}. Pair the endpoints. 2 × ${mean} − ${a}`,view);
        })
    ]
  };


  // The illustrated setup always contains exactly the stated number of disks.
  const minimum=n=>2**n-1;
  function towersModel(s){
    const [n,fixed,goal,highlight]=this.data,c=s.colors;
    const h=.2,levels=n*h+.48;
    panel(s,-3.35,-1.08,-.04,6.7,2.16);
    for(const x of [-2.18,0,2.18]){
      const start=x<0?n*h:0;
      disk(s,x,0,start,.074,levels-start,'ivory',10);
      disk(s,x,0,levels,.111,.1,x>0?'amber':'blue',12);
    }
    for(let i=0;i<n;i++){
      const selected=highlight==='small'?i===n-1:highlight==='large'&&i===0;
      const color=i<fixed?'slate':selected?'amber':['cyan','blue','pink','teal'][i%4];
      disk(s,-2.18,0,i*h,1-.64*i/n,h*.94,color,20);
    }
    label(s,[-2.18,0,levels+.08],n+' disks','cyan',-21,-10);
    label(s,[2.18,0,levels+.08],goal,'amber',-23,-9);
    if(fixed)label(s,[-2.18,-1,.02],fixed+' fixed','text',-23,12);
  }
  const hanoi=(n,goal='Goal',highlight='',fixed=0)=>solid('Towers of Hanoi',
    fixed?'Leave the dark base disks in place.':'Move the stack from left to right using the middle peg.',
    towersModel,[n,fixed,goal,highlight],{yaw:-1.34,pitch:.33});
  const transfer='Use three pegs. Move one top disk at a time. A larger disk may never sit on a smaller one.';
  const split=(left,mid,right)=>sequence('The largest disk moves between two equal transfers.',
    ['Clear top',left],['Move base',mid],['Rebuild',right]);
  routes.towers={
    name:'Towers of Hanoi',
    brief:'Three pegs, a stack of bright disks and one tiny disk that never seems to rest. Explore a move pattern that grows surprisingly fast.',
    goal:'Explain how a smaller tower solves a larger one and use that pattern to count moves.',
    lessons:[
      lesson('Move a tower',
        'Shift every disk above the base to the spare peg. Move the base once, then put the smaller tower back on top. Start with one move for one disk. Double and add one for each extra disk.',
        k=>`With ${k+1} disks the smaller tower takes ${minimum(k)} moves. Clear it, move the base, then rebuild. ${minimum(k)} + 1 + ${minimum(k)} = ${minimum(k+1)} moves.`,
        (int,j)=>{
          const n=int(4,12),m=minimum(n),small=minimum(n-1),pause=int(2,min(9,small));
          if(!j)return result(`A tower has ${n} disks. What is the minimum number of moves to transfer it to another empty peg?`,'Moves',m,
            `Build the counts for smaller towers. ${seq(n-1,i=>minimum(i+1)).join(', ')}. Double the last and add one. 2 × ${small} + 1`,hanoi(n));
          if(j===1)return result(`Transfer all ${n} disks to the right peg, then back to their starting peg. What is the minimum number of moves for both trips?`,'Moves',2*m,
            `One transfer takes 2 × ${small} + 1 = ${m} moves. Count the return. 2 × ${m}`,hanoi(n,'And back'));
          return result(`On a shortest transfer of ${n} disks, you pause after ${pause} moves. How many moves are left?`,'Moves left',m-pause,
            `The minimum is 2 × ${small} + 1 = ${m}. Take away the finished moves. ${m} − ${pause}`,hanoi(n,'Start view'));
        },transfer),
      lesson('When the base moves',
        'The largest disk moves only once in a shortest transfer. Clear the smaller tower, move the largest, then rebuild. Remove that one move from the total and halve the rest to count each stretch.',
        k=>`A full transfer takes ${minimum(k+2)} moves. The first ${minimum(k+1)} clear the top. The base moves on turn ${minimum(k+1)+1}.`,
        (int,j)=>{
          const n=int(4,12),m=minimum(n),k=minimum(n-1);
          if(!j)return result(`A shortest solution with ${n} disks lasts ${m} moves. How many moves happen before the largest disk moves?`,'Moves before',k,
            `Set aside the single base move and split the rest. (${m} − 1) ÷ 2`,hanoi(n,'Goal','large'));
          if(j===1)return result(`The shortest transfer takes ${m} moves. On what move number does the largest disk move? Count from one.`,'Move number',k+1,
            `It moves after the first ${k} turns. (${m} − 1) ÷ 2 + 1`,
            sequence('The base turn is exactly in the middle.',['Total',m],['Before','?'],['Base turn','?']));
          return result(`The largest disk moves on turn ${k+1} in a shortest transfer. How many moves are in that full transfer?`,'Moves',m,
            `Before and after are equal stretches of ${k} moves. 2 × (${k+1} − 1) + 1`,
            split('?', 'Turn '+(k+1),'?'));
        },transfer),
      lesson('Follow the smallest disk',
        'The smallest disk takes turns one, three, five and every later odd turn in a shortest transfer. Count pairs of turns. A final unpaired turn also belongs to the smallest disk.',
        k=>`In ${minimum(k+2)} moves the smallest disk takes ${minimum(k+1)} odd turns paired with even turns, then one extra turn for ${2**(k+1)} in all.`,
        (int,j)=>{
          const n=int(4,12),m=minimum(n),t=int(5,m),k=int(3,(m+1)/2);
          if(!j)return result(`A shortest transfer of ${n} disks takes ${m} moves. How many of them move the smallest disk?`,'Smallest disk moves',(m+1)/2,
            `Include the final odd turn. (${m} + 1) ÷ 2`,hanoi(n,'Goal','small'));
          if(j===1)return result(`During the first ${t} turns of a shortest transfer, how many moves are by disks other than the smallest?`,'Other moves',floor(t/2),
            `Only the even turns qualify. Count complete pairs in ${t}. Whole part of ${t} ÷ 2`,
            sequence('Each complete pair includes one turn for a larger disk.',['Odd','Small'],['Even','Other'],['Turns',t]));
          return result(`On which turn does the smallest disk make its move number ${k} during a shortest transfer? Count turns from one.`,'Turn number',2*k-1,
            `Begin at turn one. Each later move of that disk comes two turns later. 1 + 2 × (${k} − 1)`,
            sequence('The smallest disk moves on the odd turns.',['First','Start'],['Move',k],['Turn','?']));
        },transfer),
      lesson('Resize the puzzle',
        'When a disk joins the base, the old tower must move twice, around one new base move. Double and add one to grow. To shrink, subtract one and halve. Change one disk at a time.',
        k=>`A tower takes ${minimum(k+2)} moves. Remove its base. The remaining tower needs (${minimum(k+2)} − 1) ÷ 2 = ${minimum(k+1)} moves.`,
        (int,j)=>{
          const n=int(3,11),m=minimum(n),more=2*m+1;
          if(!j)return result(`A tower needs ${m} moves at best. Add one larger disk below it. How many moves does the new tower need at best?`,'New minimum',more,
            `Clear the old tower, move the new disk and rebuild. ${m} + 1 + ${m}`,split(m,'Once',m));
          if(j===1)return result(`A tower needs ${more} moves at best. Remove the bottom disk before starting. What is the new minimum?`,'New minimum',m,
            `Undo one growth step. (${more} − 1) ÷ 2`,
            sequence('Take out the base turn before sharing the other turns.',['Total',more],['Remove','Base'],['Top','?']));
          return result(`A tower takes ${m} moves at best. Fit two new larger disks below it. What is the new minimum?`,'New minimum',2*more+1,
            `After one new disk the count is ${more}. Grow again. 2 × ${more} + 1`,
            sequence('Apply the same change for each new disk.',['Old',m],['Add one','?'],['Add one','?']));
        },transfer),
      lesson('Leave the base alone',
        'Ignore the disks that must stay put. Every moving disk is smaller, so it can visit the original peg. Count only the moving disks. Start at one move for one disk and use double plus one.',
        k=>`A tower has ${k+4} disks. Keep the bottom two in place. The top ${k+2} move as a tower by themselves, taking 2 × ${minimum(k+1)} + 1 = ${minimum(k+2)} moves.`,
        (int,j)=>{
          const n=int(3,10),fixed=int(2,j===1?9:5),t=n+fixed,m=minimum(n),all=minimum(t);
          if(!j)return result(`In a tower of ${t} disks, keep the bottom ${fixed} fixed. What is the minimum number of moves to transfer all the others?`,'Moves',m,
            `Move only ${t} − ${fixed} = ${n} disks. For that smaller tower, 2 × ${minimum(n-1)} + 1`,hanoi(t,'Goal','',fixed));
          if(j===1)return result(`A tower has ${t} disks. Move a top stack to another peg in exactly its minimum of ${m} moves. How many disks stay fixed at the bottom?`,'Fixed disks',fixed,
            `The counts ${seq(n,i=>minimum(i+1)).join(', ')} reach ${m} at ${n} moving disks. ${t} − ${n}`,
            table('Use the move count to identify the size of the moving stack.',['All disks','Minimum moves','Fixed'],[t,m,'?']));
          return result(`A tower has ${t} disks. How many moves do you save by leaving the bottom ${fixed} fixed and moving only the rest? Compare shortest transfers.`,'Moves saved',all-m,
            `Moving all ${t} takes ${all} moves. Moving only ${n} takes ${m}. ${all} − ${m}`,hanoi(t,'Goal','',fixed));
        },transfer),
      lesson('Race the clock',
        'Each move needs time. Multiply the shortest move count by the ordinary time per move. If the largest disk is slower, add just the extra time for that one turn.',
        k=>`A ${minimum(k+1)} move solution takes 2 seconds per turn, plus 5 extra seconds for the biggest disk. Total time is ${minimum(k+1)} × 2 + 5 = ${2*minimum(k+1)+5} seconds.`,
        (int,j)=>{
          const n=int(3,9),m=minimum(n),t=int(2,8),extra=int(2,19);
          const view=table('The base has one turn and every other move is ordinary.',
            ['Moves','Ordinary','Base'],[m,t+' s',j===2?'?':t+extra+' s']);
          if(!j)return result(`A tower needs ${m} moves. Each move takes ${t} seconds. How many seconds for the whole solution?`,'Seconds',m*t,
            `Count the time for all the moves. ${m} × ${t}`,table('Every move lasts the same time.',['Moves','Per move','Total'],[m,t+' s','?']));
          if(j===1)return result(`A solution takes ${m} moves. Ordinary moves take ${t} seconds each. The single largest-disk move takes ${t+extra} seconds. How many seconds in all?`,'Seconds',m*t+extra,
            `Charge the ordinary rate, then the extra once. ${m} × ${t} + (${t+extra} − ${t})`,view);
          return result(`A solution takes ${m*t+extra} seconds for ${m} moves. All but one move take ${t} seconds each. How many seconds does the largest disk’s single move take?`,'Base move in seconds',t+extra,
            `Remove the time for the ${m-1} ordinary moves. ${m*t+extra} − (${m} − 1) × ${t}`,view);
        },transfer)
    ]
  };


  function edgeGrid(s){
    const [w,h,question]=this.data,c=s.colors;
    panel(s,-w/2-.21,-h/2-.2,-.06,w+.42,h+.4);
    for(let y=0;y<=h;y++)for(let x=0;x<=w;x++){
      const a=x-w/2,b=y-h/2;
      if(x<w)s.box([a+.07,b-.06,0],[a+.93,b+.06,.14],{color:c.cyan});
      if(y<h)s.box([a-.06,b+.07,0],[a+.06,b+.93,.14],{color:c.amber});
      s.box([a-.08,b-.08,0],[a+.08,b+.08,.16],{color:c.ivory});
    }
    label(s,[0,h/2,.15],w+' across','cyan',-24,-11);
    label(s,[-w/2,0,.11],h+' high','amber',-38,0);
    label(s,[.3,-h/2,.16],question,'lime',-32,13);
  }
  const sticks=(w,h,q)=>solid('Stick lattice','Horizontal and vertical sticks meet at white pins.',edgeGrid,[w,h,q],
    {yaw:-1.31,pitch:.98});
  function chain(kind,n,goal){
    const square=kind==='Squares',span=square?48:55;
    return board('Gold sides belong to two neighbors in this sample.',109,
      seq(3,i=>{
        const x=17+i*span;
        return square?rect(x,36,span,span,'cyan',.13):poly([[x,36],[x+span,36],[x+span/2,83]],'cyan',.13);
      }),
      seq(2,i=>{
        const x=17+(i+1)*span;
        return square?seg(x,36,x,36+span,'amber',4):[
          seg(x-span/2,83,x,36,'amber',3),seg(x,36,x+span/2,83,'amber',3),seg(x-span/2,83,x+span/2,83,'cyan')];
      }),
      text(252,70,kind,'cyan'),text(252,46,n,'amber'),
      text(162,12,goal,'ink',13));
  }
  function pileView(n,cap,loses){
    return board(loses?'Plan to leave the last stick to your opponent.':'Plan to take the last stick yourself.',105,
      text(67,89,n+' sticks','cyan'),text(246,89,'Take up to '+cap,'amber'),
      seq(cap,i=>{
        const x=121+15*i;
        return [seg(x,28,x,65,'amber',4),mark(x,65,'red',3.7)];
      }),
      text(59,52,'One turn','ink'),text(163,10,loses?'Last stick loses':'Last stick wins','violet',13));
  }
  routes.matches={
    name:'Matchsticks',
    brief:'Build a tiny bridge of sticks, take it apart and face the puzzle keeper in a game where a single rule can turn the ending upside down.',
    goal:'Count shared edges once and use equal groups to plan a take-away game.',
    lessons:[
      lesson('A chain of squares',
        'One square takes four sticks. A new neighbor shares one side and needs three new sticks. Another way to count is three sticks per square plus the end stick.',
        k=>`A row of ${k+2} squares needs 4 sticks and ${k+1} groups of 3. That makes 4 + ${k+1} × 3 = ${7+3*k} sticks.`,
        (int,j)=>{
          const n=int(4,23),m=int(3,15),q=3*n+1;
          if(!j)return result(`A straight row of ${n} unit squares shares sides between neighbors. How many sticks do you need?`,'Sticks',q,
            `Use four to start, then three for each neighbor. 4 + (${n} − 1) × 3`,chain('Squares',n,'Find the full stick count'));
          if(j===1)return result(`A straight row of joined unit squares uses exactly ${q} sticks. How many squares are in the row?`,'Squares',n,
            `Set the end stick aside and count triples. (${q} − 1) ÷ 3`,chain('Squares','?',q+' sticks in the full row'));
          return result(`Two separate rows have ${n} and ${m} joined squares. How many sticks are needed for the two rows together?`,'Sticks',3*(n+m)+2,
            `Each row needs an end stick. 3 × (${n} + ${m}) + 2`,
            table('Each new row needs its own starting square.',['Row','Squares','Sticks'],['A',n,'?'],['B',m,'?']));
        },'Use one stick per unit side. Neighbors in a row share one side.'),
      lesson('Turn triangles into a chain',
        'The first triangle takes three sticks. Each new triangle shares exactly one side with the previous triangle and adds two sticks. Count the joints to find the saving over separate triangles.',
        k=>`A chain of ${k+4} triangles uses 3 + 2 × ${k+3} = ${9+2*k} sticks.`,
        (int,j)=>{
          const n=int(4,25),m=int(2,12),q=2*n+1;
          if(!j)return result(`A zigzag chain contains ${n} triangles. How many sticks does it use?`,'Sticks',q,
            `The first triangle needs three. Every later one adds two. 3 + 2 × (${n} − 1)`,chain('Triangles',n,'Find the stick count'));
          if(j===1)return result(`A chain of ${n} triangles grows by ${m} triangles at one end. How many sticks are in the longer chain?`,'Sticks',q+2*m,
            `The old chain uses ${q}. Each addition needs two sticks. ${q} + 2 × ${m}`,chain('Triangles',n,'Add '+m+' more triangles'));
          return result(`You have sticks for ${n} separate triangles. Rebuild them as a single chain of ${n} triangles. How many sticks are left over?`,'Spare sticks',n-1,
            `Save one stick at each join. ${n} triangles make ${n} − 1 joins. Spare sticks`,chain('Triangles',n,'Compare with separate triangles'));
        },'Each triangle takes one stick per side. Each new triangle shares exactly one side with the chain.'),
      lesson('Build a square grid',
        'A grid needs a horizontal boundary above and below every row. Shared boundaries count once, so the number of horizontal lines is one more than the rows. Reverse the roles for vertical lines.',
        k=>`A grid ${k} across and 3 high has 4 horizontal lines and ${k+1} vertical lines. It uses 4 × ${k} + ${k+1} × 3 = ${7*k+3} sticks.`,
        (int,j)=>{
          const w=int(2,7),h=int(2,6),across=w*(h+1),up=h*(w+1);
          if(!j)return result(`A grid is ${w} squares wide and ${h} high. How many horizontal unit sticks are needed, including the outside edges?`,'Horizontal sticks',across,
            `Each horizontal boundary has width ${w}. ${w} × (${h} + 1)`,sticks(w,h,'Across ?'));
          if(j===1)return result(`A grid has ${w} columns and ${h} rows of unit squares. How many sticks form every edge, counting shared edges once?`,'Sticks',across+up,
            `Count ${across} horizontal sticks and ${up} vertical sticks. ${w} × (${h} + 1) + ${h} × (${w} + 1)`,sticks(w,h,'All edges ?'));
          return result(`Start with ${w} columns and ${h} rows of unit squares. How many extra sticks extend this grid by one row and one column?`,'Extra sticks',2*(w+h)+4,
            `The old grid uses ${across+up}. The larger one uses ${(w+1)*(h+2)+(h+1)*(w+2)}. Subtract. (${w+1} × ${h+2} + ${h+1} × ${w+2}) − ${across+up}`,sticks(w,h,'Add edges ?'));
        },'Use one stick per unit edge. Keep all interior and exterior edges.'),
      lesson('Rebuild the shapes',
        'Separate shapes share no sticks. Count the sticks in the old shapes by multiplying. Divide by the sides of each new shape. The whole part gives the complete shapes and the remainder gives spare sticks.',
        k=>`${k+3} separate triangles use ${3*(k+3)} sticks. A square needs four, so we can build ${floor(3*(k+3)/4)} whole squares.`,
        (int,j)=>{
          const a=int(3,5),b=int(6,11),n=int(7,34),extra=int(2,11),count=a*n;
          const view=table('All old sticks go back into the same pile.',
            ['Shapes','Sides each','Count'],['Old',a,n],['New',b,'?']);
          if(!j)return result(`Dismantle ${n} separate shapes of ${a} sticks each. How many complete shapes of ${b} sticks each can you build at most?`,'Complete shapes',floor(count/b),
            `Pool ${count} sticks and take full groups of ${b}. Whole part of ${count} ÷ ${b}`,view);
          if(j===1)return result(`Take apart ${n} separate shapes of ${a} sticks each. Build as many ${b}-stick shapes as possible. How many sticks are left?`,'Left over',count%b,
            `Build ${floor(count/b)} complete shapes. ${count} − ${floor(count/b)} × ${b}`,view);
          return result(`Break up ${n} shapes of ${a} sticks each and add ${extra} loose sticks. How many complete shapes of ${b} sticks can you now make at most?`,'Complete shapes',floor((count+extra)/b),
            `Start with ${n} × ${a} + ${extra} = ${count+extra} sticks. Whole part of ${count+extra} ÷ ${b}`,view);
        },'All shapes are separate. Each stick is used once.'),
      lesson('Take the last stick',
        'If the limit is four, leave groups of five. Whatever your opponent takes, you can finish the group. In general, make groups one larger than the limit. Take the remainder first, then complete groups.',
        k=>`Take one to four sticks, last stick wins. From ${20+k} leave four groups of five. Take ${20+k} − 20 = ${k} sticks.`,
        (int,j)=>{
          const cap=int(4,12),group=cap+1,k=int(2,8),take=int(1,cap),n=group*k+take;
          const rule=`Take one to ${cap} sticks. Last stick wins. `;
          if(!j)return result(rule+`From ${n} sticks, how many should you take first to force a win?`,'Take first',take,
            `Leave ${k} groups of ${group}. ${n} − ${k} × ${group}`,pileView(n,cap,false));
          if(j===1)return result(rule+`From ${n} sticks, how many should you leave for the other player to force a win?`,'Leave behind',n-take,
            `Remove the remainder of ${n} divided by ${group}. ${n} − ${take}`,pileView(n,cap,false));
          return result(rule+`You left ${group*k} sticks. Your opponent took ${take}. How many should you take in reply to force a win?`,'Reply',group-take,
            `Complete one group of ${group} between you. ${group} − ${take}`,
            table('Together the two moves should clear one group.',['Left','They took','You take'],[group*k,take,'?']));
        },'Two players alternate. Each must take a legal number of sticks.'),
      lesson('Leave the last stick',
        'Now taking the last stick loses. Reserve one stick for your opponent. Group the rest in sets one larger than the limit. Take the remainder first, then complete one group with each reply.',
        k=>`Take one to four, last stick loses. From ${21+k} reserve one stick. The rest give four groups of five and ${k} extras, so take ${k}.`,
        (int,j)=>{
          const cap=int(4,12),group=cap+1,k=int(2,8),take=int(1,cap),n=group*k+take+1;
          const rule=`Take one to ${cap} sticks. Last stick loses. `;
          if(!j)return result(rule+`From ${n} sticks, how many should you take first to force a win?`,'Take first',take,
            `Keep one plus ${k} groups of ${group}. ${n} − 1 − ${k} × ${group}`,pileView(n,cap,true));
          if(j===1)return result(rule+`From ${n} sticks, how many should you leave for the other player to force a win?`,'Leave behind',n-take,
            `Reserve one and keep the complete groups. 1 + ${k} × ${group}`,pileView(n,cap,true));
          return result(rule+`After your first move, you want to leave ${k} complete groups plus one last stick. If you take ${take}, how many were in the starting pile?`,'Starting pile',n,
            `Restore your first move. ${k} × (${cap} + 1) + 1 + ${take}`,
            table('Add the reserved stick and the opening move to the full groups.',
              ['Limit','Groups','First move'],[cap,k,take]));
        },'Two players alternate. Each must take a legal number of sticks. Use groups one larger than the limit.')
    ]
  };

})(window);
