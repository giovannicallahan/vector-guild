/* Plant Reproduction · U05-P04. Finite examples use synthetic data. Every
   demonstration is a deterministic function of the controls and time. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 function Q(i,ask,key,b,c,why,clue){
   const answer=(i+ask.length)%3,options=i%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const work=(scene,...questions)=>({scene,questions});
 const ctrl=(id,label,...options)=>({id,label,options:options.map(String),initial:0});
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const round=x=>Number(x.toFixed(3));
 const T='#80f5df',A='#ffc572',V='#c7a6ff',B='#9bbbdf',W='#f4f8ff',D='#40678a',K='#0a162e';
 const escape=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const xy=p=>p.map(round).join(' ');
 const path=(d,color=T,width=4,fill='none',dash='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const seg=(a,b,c,d,e)=>path('M'+xy(a)+'L'+xy(b),c,d,'none',e);
 const disk=([x,y],r,fill='none',s=D,k=2)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+round(r)+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const pin=(p,c=T)=>disk(p,12,'none',c,1)+disk(p,7,c,K)+disk([p[0]-2,p[1]-2],2,W,'none');
 const diamond=([x,y],c=A)=>path('M'+xy([x-10,y])+'l10 -10 10 10 -10 10Z',K,1,c);
 const label=(x,y,s,c=W,sz=26)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+sz+'" font-weight="650">'+escape(s)+'</text>';
 const info=(x,items)=>items.map(([key,value],i)=>label(x,108+i*119,key,B,23)+label(x,152+i*119,value,i?A:T,31)).join('');
 const device=(title,graphic,reading,rows)=>({title,graphic,reading,rows});

 function install(code,title,goal,cues,predict,reason,u,v,note,task,visual,guide,transfer,advanced,sequence=[[0,0],[1,0],[1,1],[u.options.length===3?2:0,v.options.length===3?2:1]]){
   const id='U05-P04-C0'+String(code)[0]+'-'+(code%10===4?'CAP':'T0'+code%10);
   const controls=[u,v],lines=cues.split('|');
   const pairs=vals=>controls.map(c=>Number.isInteger(vals?.[c.id])&&c.options[vals[c.id]]!==undefined?vals[c.id]:0);
   const trials=sequence.slice(1).map(([a,b])=>({values:{[u.id]:a,[v.id]:b},label:u.label+' · '+u.options[a]+' / '+v.label+' · '+v.options[b]}));
   const base='bloom'+code;
   const panel='<defs><radialGradient id="'+base+'" cx="22%" cy="21%" r="92%"><stop stop-color="#433559"/><stop offset=".65" stop-color="#0f2438"/><stop offset="1" stop-color="#050e24"/></radialGradient></defs>'+

     path('M0 0H640V360H0Z',K,1,'url(#'+base+')')+
     '<g opacity=".44">'+repeat(29,i=>disk([5+(193*i)%624,60+(137*i)%231],i%5===0?2:1,B,'none'))+'</g>'+
     seg([23,53],[617,53],D,2)+seg([23,303],[617,303],D,2);
   const index=i=>Number.isSafeInteger(i)&&i>=0?i%180:0;
   bank[id]={id,city:id,title,goal,subject:'Plant Reproduction',lines,controls,trials,
    prediction:Q(code,...predict),reason:Q(code+1,...reason),guide,
    transfer:i=>transfer(index(i)),advanced:i=>advanced(index(i)),
    experiment(values){
      const [a,b]=pairs(values),d=visual(a,b,1);
      return {rows:d.rows,ready:true,task,note,model:{a,b}};
    },
    draw({mode='intro',values={},time=0,motion=true}={}){
      const intro=mode==='intro',t=Number.isFinite(time)?Math.min(15.999,Math.max(time,0)):0,j=Math.floor(t/4),p=intro&&motion?t%4/4:1;
      const [a,b]=intro?sequence[j]:pairs(values),d=visual(a,b,p);
      return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 640 360" font-family="system-ui,sans-serif">'+
        panel+label(320,37,d.title,W,28)+d.graphic+
        (intro?repeat(4,k=>seg([133+k*96,332],[203+k*96,332],k===j?T:D,6))+pin([133+j*96+70*p,332],W):label(320,340,d.reading,W,26))+'</svg>';
    }};
 }

 const range=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
 const sum=xs=>xs.reduce((a,b)=>a+b,0);
 const yes=x=>x?'Yes':'No';
 const rangeControl=(...args)=>({...ctrl(...args),type:'range'});

 const oval=(x,y,rx,ry,c,w=4)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';

 const format=x=>Math.abs(x)<1e-10?'0':String(+x.toPrecision(6)).replace('-','−');
 const rows=items=>items.map(([s,n])=>[s,typeof n==='number'?format(n):n]);



 function arrow(x,y,u,v,c=T,width=5){
   const norm=Math.hypot(u,v);
   if(norm<1)return disk([x,y],6,K,c,3);
   const dx=u/norm,dy=v/norm,h=Math.min(14,norm*.5),a=x+u,b=y+v;
   return seg([x,y],[a-h*dx,b-h*dy],c,width)+path('M'+xy([a,b])+'L'+xy([a-h*dx-h*dy*.55,b-h*dy+h*dx*.55])+'L'+xy([a-h*dx+h*dy*.55,b-h*dy-h*dx*.55])+'Z',c,1,c);
 }


 const cells=(ask,n,why,clue)=>N(ask,n,'cells',why,clue);
 const textValues=xs=>xs.map(format).join(', ');

 const green='#aeed88',marine='#224968',teal='#126879',purple='#513960',red='#ff9d89';
 const group=(x,y,body,scale=1,angle=0)=>'<g transform="translate('+xy([x,y])+') rotate('+round(angle)+') scale('+round(scale)+')">'+body+'</g>';
 const rect=(x,y,width,height,r,fill,stroke,widthLine=2)=>'<rect x="'+round(x)+'" y="'+round(y)+'" width="'+round(width)+'" height="'+round(height)+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+widthLine+'"/>';
 const ellipse=(x,y,rx,ry,fill,stroke,width=2)=>'<ellipse cx="'+round(x)+'" cy="'+round(y)+'" rx="'+round(rx)+'" ry="'+round(ry)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
 function beam(x,y,w,p,color=T){
   return seg([x,y],[x+w,y],D,3)+seg([x,y],[x+w*p,y],color,4)+
     seg([x,y-7],[x,y+7],color,3)+seg([x+w,y-7],[x+w,y+7],color,3)+
     disk([x+w*p,y],4,W,'none');
 }
 const records=(ask,n,why,clue)=>N(ask,n,'records',why,clue);


 const count=(ask,n,unit,why,clue='Use the annotations on the original page.')=>N(ask,n,unit,why,clue);

 const pick=(i,ask,choices,k,why,clue)=>Q(i,ask,choices[k],...choices.filter((_,j)=>j!==k),why,clue);
 const abc=i=>'ABC'[i];


 const moss='#396c43',deep='#103c3a',leafTone='#71d993';
 const sweep=(x,y,h,p)=>seg([x,y],[x,y+h],W,2,'4 6')+disk([x,y+h*p],4,A,K);
 const spot=(x,y,p)=>disk([x,y],12+5*p,'none',A,3)+diamond([x,y]);
 function leaf(x,y,size=1,angle=0,flip=1,lit=false,veins=4){
   const c=lit?A:green;
   const body=path('M0 0Q24 -54 95 0Q24 54 0 0Z',c,2.6,lit?'#7c6b3d':moss)+
    path('M0 0Q28 42 95 0L0 0Z','none',0,lit?'#66512c':'#1d5644')+
    seg([-18,0],[93,0],c,3)+repeat(veins,j=>{
      const a=9+54*j/veins,b=14-5*j/veins;
      return seg([a,0],[a+19,b],c,1.6)+seg([a,0],[a+19,-b],c,1.6);
    });
   return group(x,y,'<g transform="scale('+flip+' 1)">'+body+'</g>',size,angle*flip);
 }

 const album='The illustrated species, dates and observations are fictional. ';
 const chromosome=(ask,n,why)=>count(ask,n,'chromosomes',why,'Check whether this stage has one set or two.');
 const indexQ=(ask,n,why)=>count(ask,n,'frame number',why,'Follow the named stages in chronological order.');
 const fernNote=album+'This is a simplified cycle of a fern with one kind of spore. A leafy sporophyte has two chromosome sets per ordinary body cell. Meiosis produces spores with one set. Each spore can develop into a gametophyte, the generation that produces gametes by mitosis. A sperm and an egg can unite at fertilization. The resulting zygote develops into a new sporophyte. ';
 function frond(p,n=4,spots=false){
   let g=path('M0 103L0 -98',green,6)+leaf(0,-79,.26,-90);
   for(let j=0;j<n;j++){
     const y=79-140*j/(n-1),r=.95-.36*j/n;
     for(const k of [-1,1]){
       g+=leaf(13*k,y-4,r,-19+Math.sin(3*p+j)*3,k,false,3);
       if(spots){
         const x=k*(12+43*r),v=y-18*r;
         g+=disk([x,v],7,A,K)+disk([x-2,v-2],2,W,'none');
       }
     }
   }
   return g;
 }
 function thallus(p){
   return path('M0 83C-45 47 -96 17 -88 -38C-81 -86 -22 -75 0 -37C23 -76 83 -82 88 -35C95 20 46 52 0 83Z',green,4,moss)+
    repeat(9,j=>{
      const x=14*(j-4),y=-49+Math.abs(j-4)*5;
      return path('M0 60Q'+round(x*.44)+' 5 '+x+' '+y,leafTone,2);
    })+repeat(9,j=>path('M'+(j*5-20)+' 50q'+round(20*p-10)+' 38 '+(j*4-16)+' 52',A,2))+
    disk([0,12],11,moss,T);
 }
 function spore(p){
   return disk([0,0],65,'#7e4331',A,5)+disk([0,0],52,'#b66439','#eb965a',3)+
    repeat(15,j=>group(0,0,disk([0,-59],4,A,K,1),1,24*j))+
    repeat(3,j=>group(0,0,path('M0 0L0 -42',W,4),1,120*j))+disk([-30+5*p,21],7,A,K);
 }
 function gametes(p){
   return disk([34,9],54,teal,T,4)+disk([34,9],21,deep,green,3)+
    path('M-50 6Q-85 -42 -97 1T-93 36',V,4)+ellipse(-54+12*p,5,22,12,purple,V,3)+disk([-54+12*p,5],7,W,K);
 }
 function zygote(p){
   return disk([0,0],76,moss,T,4)+disk([0,0],62,deep,leafTone,3)+
    disk([0,0],34,marine,B,3)+seg([-12,-16],[-12,16],V,8)+seg([12,-16],[12,16],A,8)+
    repeat(10,j=>group(0,0,disk([0,-47],4,green,'none'),1,36*j+13*p));
 }
 const cycle=['Spore','Gametophyte','Gametes','Zygote','Sporophyte'];
 const body=(k,p)=>[spore,thallus,gametes,zygote,frond][k](p);
 const sporeQ=i=>Q(i,'What role does a fern spore have here?', 'It can give rise to a gametophyte.','It is a seed containing an embryo.','It must fuse with an egg as a sperm does.','A spore is a single cell that can develop into the gamete-producing generation.','Distinguish a spore from a gamete.');
 install(11,'Under the frond','Identify the spore-producing structures and distinguish fern spores from seeds and gametes.',
  'Turn the fern frond over.|Round clusters dot the lower surface.|One cell fills the enlarged view.|Where does this cell belong next?',
  ['What might the dots on the underside represent?', 'Clusters of spore-producing structures','Small flowers with petals','Seeds inside a fruit','In this fern the dots represent sori, clusters of sporangia.','Consider the life cycle of a fern.'],
  ['What is inside a single spore?', 'One cell, without a multicellular embryo','A fruit surrounding many seeds','An entire leafy frond','A spore differs from a seed, which can contain a multicellular embryo.','Distinguish a single cell from a young multicellular body.'],
  ctrl('pairs','Paired leaflets','3','4','5'),ctrl('view','View','Upper surface','Underside','One spore'),
  fernNote+'On the underside, each gold dot stands for one sorus, a cluster of spore-producing structures. The single spore in the inset has been enlarged independently. Its size and the number of spores in a cluster cannot be read from the drawing.',
  'Compare both faces. Locate a cluster on each illustrated leaflet, then switch from the frond to a single spore.',
  (a,b,p)=>{
    const n=a+3,g=group(175,179,b===2?spore(p):frond(p,n,b===1),b===2?1.35:.95);
    return device(['Upper frond','Lower frond','One spore enlarged'][b],g+info(486,[['Leaflet pairs',n],['Clusters shown',b===1?2*n:0]]),
      ['Frond overview','One cluster per leaflet','A single cell'][b],rows([['View',['Upper','Lower','Enlarged'][b]],['Leaflet pairs',n],['Underside cluster count',n*2],['Visible clusters',b===1?2*n:0]]));
  },
  [Q(1,'What is a single sorus on this frond?', 'A group of spore-producing structures','A single egg','An enclosed seed','The gold dot stands for a cluster.','Consider the change in scale.'),sporeQ(1)],
  i=>{
    const n=3+i,h=1+i%3;
    return work('A fern plate shows '+n+' paired leaflets, with one sorus per leaflet. An inset revisits '+h+' of those clusters.',
      count('Distinct sori on the frond?',2*n,'sori','The repeat view adds no clusters. Count both sides of each pair.'),sporeQ(i));
  },
  i=>{
    const n=5+i;
    return work('A fictional fern has '+2*n+' chromosomes per ordinary leafy sporophyte cell. Each spore gets one of its two complete sets.',
      chromosome('Chromosomes per spore?',n,'The leafy generation has two equal sets and the spore has one.'),
      Q(i,'Which claim about that spore follows?', 'It is a single cell with one set.','It is an embryo enclosed in a seed.','It is a sperm because both have one set.','Stages can share chromosome counts while playing different roles.','Compare development with fusion.'));
  },[[0,0],[0,1],[0,2],[1,2]]);

 const pairQ=i=>Q(i,'What distinguishes the egg and sperm from the zygote?', 'Each gamete contributes one set to the zygote.','Each gamete contains a zygote.','The egg alone is the sporophyte generation.','Fusion brings one chromosome set from each gamete into a common cell.','Compare the number of sets before and after fusion.');
 install(12,'One set from each','Read the two gamete symbols and explain why chromosome sets combine in a zygote.',
  'Two cell symbols appear together.|Each carries a set of marks.|The next frame shows one cell.|How should the marks be counted?',
  ['Which cells are gametes in this cycle?', 'An egg and a sperm','A spore and a fruit','Two leafy sporophytes','Egg and sperm are cells whose fusion can form a zygote.','Identify the two participating cell roles.'],
  ['What changes at fertilization?', 'Two single sets are joined.','One set becomes half a set.','Every chromosome disappears.','The zygote receives a set from each gamete.','Track the two origins separately.'],
  ctrl('size','Chromosomes per set','2','3','4'),ctrl('panel','Cell panel','Two gametes','Zygote'),
  fernNote+'The violet and amber bars show the contributions. One mark denotes one chromosome in this deliberately small fictional example. The panels show a conceptual change in cell identity at different scales.',
  'Compare the separate contributions with the number of chromosomes inside one zygote. Change the number of marks per set.',
  (a,b,p)=>{
    const n=a+2;
    let g=b?ellipse(181,177,134,86,deep,T,5):ellipse(100,177,71,74,purple,V,4)+ellipse(265,177,71,74,'#653948',A,4);
    g+=repeat(2,j=>{
      const x=181+(j?1:-1)*(b?59:82);
      return repeat(n,k=>seg([x+21*(k-(n-1)/2),152],[x+21*(k-(n-1)/2),152+50*p],j?A:V,10));
    });
    return device(b?'One zygote':'Two gametes',g+info(493,[['Cells shown',b?1:2],['Marks per cell',b?n*2:n]]),
      b?'Two sets in one cell':'One set per cell',rows([['Panel',b?'Zygote':'Gametes'],['Set size',n],['Cells',b?1:2],['Chromosomes per cell',b?2*n:n],['Total marks',2*n]]));
  },
  [chromosome('Each gamete carries three chromosomes. How many in the resulting zygote?',6,'The illustration combines two sets of three.'),pairQ(1)],
  i=>{
    const n=i+4;
    return work('The fern album assigns '+n+' chromosomes to each sperm and the same number to each egg. A picture shows a zygote from one of each.',
      chromosome('Chromosomes in the zygote?',n+n,'Each of the two contributions is the same size.'),pairQ(i));
  },
  i=>{
    const n=i+8;
    return work('A zygote has '+(n+n)+' chromosomes. The curator mistakenly calls the egg and a spore the same stage because each has a single set.',
      chromosome('Number of chromosomes in the egg?',n,'One set has half the two-set count.'),
      Q(i,'Why does the curator’s argument fail?', 'A spore can develop into a gametophyte. An egg can fuse with a sperm.','The egg has two sets.','All spores are embryos.','A shared chromosome count does not establish cell identity.','Consider each cell’s next developmental role.'));
  },[[0,0],[2,0],[2,1],[1,1]]);

 const generationQ=(i,k)=>pick(i,'Which generation does this panel represent?',['Gametophyte','Sporophyte','Neither of the two'],k,'The gametophyte makes gametes. The sporophyte makes spores. Both are multicellular.','Use the cells produced by the generation.');
 install(13,'Two living generations','Distinguish the two multicellular fern generations by their roles and chromosome sets.',
  'A leafy fern occupies one panel.|A smaller heart shape replaces it.|Compare what each generation produces.|Which generation carries two chromosome sets?',
  ['Are both generations multicellular?', 'Yes, they are two distinct bodies.','No, a gametophyte is one sperm.','No, a sporophyte is one spore.','Names refer to the generation and its products are separate cells.','Separate the body from the cells it produces.'],
  ['What evidence directly identifies the gametophyte?', 'The production of gametes','The size of the illustration','The number of leaflets alone','Its role in the cycle defines it.','The drawings can use different scales.'],
  ctrl('body','Illustrated form','Leafy','Heart-shaped'),ctrl('lens','Caption','Form','Product','Sets per cell'),
  fernNote+'The pictured forms are drawn at independent scales. The smaller heart-shaped body represents the gametophyte in this example. The leafy body is the sporophyte.',
  'Switch forms and compare their products. Then review the number of chromosome sets in each body cell.',
  (a,b,p)=>{
    const k=a?1:4,c=a?'Gametes':'Spores';
    return device('Two fern generations',group(179,176,body(k,p),.97)+info(486,[['Panel',a?'Heart':'Leafy'],[['Generation',a?'One set':'Two sets'],['Product',c],['Sets',2-a]][b]]),
      cycle[k],rows([['Body',cycle[k]],['Caption',['Form','Product','Sets'][b]],['Product',c],['Chromosome sets per cell',2-a]]));
  },
  [{...generationQ(1,0),ask:'A multicellular fern body produces eggs. Which generation?'},Q(1,'Are the relative sizes of the two bodies measurable in these panels?', 'No, the scales are independent.','Yes, the larger picture is always the larger body.','Yes, their actual widths are equal.','The zoom changes with each panel.','Look for a shared scale.')],
  i=>{
    const n=i+3,s=i%2;
    return work('The label describes a multicellular fern body producing '+(s?'spores':'gametes')+'. Its species has '+n+' chromosomes per single set.',
      generationQ(i,s),chromosome('Chromosomes in one ordinary cell of this body?',s?2*n:n,'Use two sets in the sporophyte and one in the gametophyte.'));
  },
  i=>{
    const n=4+i;
    return work('A curator reports '+2*n+' chromosomes per ordinary cell of a leafy fern and '+n+' in a small, multicellular partner that makes eggs. The drawing scales differ.',
      chromosome('Chromosomes in a spore from the leafy generation?',n,'Its spores have half the two-set count.'),
      Q(i,'What distinguishes the small body from a single spore?', 'The small body has many cells and produces gametes.','Its cells must have two sets.','Its apparent size proves a seed coat.','A spore and a gametophyte can share the one-set chromosome count.','Look at organization and reproductive role.'));
  },[[0,0],[1,0],[1,1],[0,2]]);

 const cycleNote='The album uses five frames per circuit in this order. Spore, gametophyte, gametes, zygote, sporophyte, then the next spore. Frames convey order only. ';
 const eventQ=(i,fuse)=>Q(i,'What event connects the two indicated stages?',fuse?'Fertilization':'Meiosis',fuse?'Meiosis':'Fertilization','Fruit formation',fuse?'Egg and sperm unite to form the zygote.':'The sporophyte makes single-set spores by meiosis.','Check whether the number of sets rises or falls.');
 install(14,'A circle of five frames','Reconstruct the fern life cycle across an arbitrary starting point and distinguish meiosis from fertilization.',
  'The first card shows one spore.|A heart shape follows that cell.|Trace the change across the next cards.|Can you return to the starting stage?',
  ['What follows the zygote in the simplified cycle?', 'A developing sporophyte','A mature fruit','Another gamete directly','The zygote develops into the two-set generation.','Which generation forms from the zygote?'],
  ['What makes this a cycle?', 'The next generation can produce spores again.','Only one organism is pictured repeatedly.','The five frames last exactly equal times.','Generations connect to the next circuit.','Locate the transition across the edge of the strip.'],
  ctrl('from','Starting stage',...cycle),rangeControl('steps','Frames forward','1','2','3','4'),
  fernNote+cycleNote+'The lower bar moves around the ordered strip and returns to the left after the last frame. Gold marks the destination and cyan marks the start.',
  'Start with the gametophyte, find the zygote, then use the last frame to cross the edge of the strip.',
  (a,b,p)=>{
    const k=(a+b+1)%5;
    let g=repeat(5,j=>{
      const x=80+120*j;
      return rect(x-52,95,104,126,16,K,j===a?T:j===k?A:D,j===a||j===k?5:2)+group(x,154,body(j,p),.43)+label(x,253,j+1,j===k?A:B,23);
    });
    g+=seg([80,273],[560,273],D,3)+pin([80+120*((a+Math.min(b+1,Math.floor(p*(b+2))))%5),273],W);
    return device(cycle[a]+'   →   '+cycle[k],g,(b+1)+(b?' frames':' frame')+' forward',rows([['Start',cycle[a]],['Frames forward',b+1],['End',cycle[k]],['Sets per cell at end',k<3?1:2]]));
  },
  [Q(1,'A single spore develops into a multicellular body. Which album stage is next?', 'Gametophyte','Gametes directly','Zygote','A gametophyte develops from the spore.','Read the first two cards.'),
   {...eventQ(1,true),ask:'Which event connects the gamete card with the zygote card?'}],
  i=>{
    const n=4+3*i,f=i%2===0;
    return work('An editor uses consecutive frame numbers for spore, gametophyte, gametes, zygote and sporophyte. The first spore is frame '+n+'. The highlighted transition is '+(f?'gametes to zygote':'sporophyte to next spore')+'.',
      indexQ('Frame number reached at the end of the highlighted transition?',n+(f?3:5),'The first cycle uses five frames. The next spore immediately follows the sporophyte.'),eventQ(i,f));
  },
  i=>{
    const n=i+7;
    return work('A continuous strip repeats spore, gametophyte, gametes, zygote, sporophyte. Frame '+n+' is a zygote. An annotation claims that the next spore is made by fertilization.',
      indexQ('Frame of the next spore?',n+2,'One frame leads to the sporophyte. One more leads to the spore.'),
      indexQ('Frame of the next gametophyte after that spore?',n+3,'The gametophyte follows the spore.'),
      Q(i,'How should the annotation be corrected?', 'Meiosis produces spores. Fertilization forms the zygote.','Fertilization forms a leaf and a seed.','Neither event changes the number of chromosome sets.','The move from two sets to one is distinct from the joining of sets.','Check the direction of the change in set number.'));
  },[[0,0],[1,0],[1,1],[4,0]]);


 const flowerNote=album+'The section shows one carpel. Its stigma receives pollen, its style connects down to the ovary, and its ovary contains ovules. Each stamen consists of a supporting filament and a pollen-producing anther. ';
 const pollenNote='In this flower a pollen grain reaching the stigma counts as pollination. That observation alone does not show fertilization. ';
 const parts=['Stigma','Style','Ovary'];
 const places=['on the exposed receiving surface','in the slender connecting region','inside the enclosure around the ovules'];
 const hues=['#e78591','#b55679','#682c57'];
 function pollen(x,y,s=1,lit=false){
   return group(x,y,repeat(8,i=>group(0,0,seg([0,-5],[0,-8],lit?T:A,2),1,i*45))+
      disk([0,0],5,lit?T:A,K,1)+disk([-1,-2],1.8,W,'none'),s);
 }
 function ovary(n,focus=-1,p=1){
   return ellipse(0,0,51,38,focus===2?'#72542c':moss,focus===2?A:green,4)+
     ellipse(0,0,40,30,deep,leafTone,2)+seg([0,-28],[0,28],leafTone,4)+repeat(n,j=>{
       const side=j%2?1:-1,h=j<2?-13:13;
       return seg([0,h],[side*18,h],leafTone,3)+ellipse(20*side,h,10,8,focus===3?A:V,K)+disk([20*side,h],2+1.3*p,W,K,1);
     });
 }
 function flower(p,focus=-1,n=2,count=4){
   let g=seg([0,65],[0,110],green,10)+
     repeat(2,j=>'<g transform="scale('+(j?1:-1)+' 1)">'+
       path('M0 80C38 52 57 -35 114 -71C153 -96 171 -51 145 -15C116 31 62 73 0 80Z',hues[0],3,hues[2])+
       path('M4 78Q58 54 143 -58M10 71Q36 48 112 -56',hues[1],3)+
       path('M0 80Q50 88 111 40Q80 95 0 92Z',leafTone,3,moss)+'</g>');
   const stamens=[[-97,97],[-112,-72,92],[-111,-74,74,111]][n-2];
   g+=stamens.map(x=>{
     const y=Math.abs(x)>102?-26:-52;
     return path('M'+round(x*.31)+' 70Q'+x+' 15 '+x+' '+y,focus===5?A:green,focus===5?7:4)+
      group(x,y,ellipse(-6,0,7,21,focus===4?A:'#dd9260',A,2)+ellipse(6,0,7,21,focus===4?A:'#dd9260',A,2)+
        repeat(3,j=>disk([0,-10+10*j],3,p>.5?W:K,'none')),1,x*.17);
   }).join('');
   return g+path('M-18 39Q-4 8 -11 -81H11Q4 8 18 39Z',focus===1?A:leafTone,3,focus===1?'#a2632c':teal)+
     ellipse(0,-81,29,11,focus===0?A:green,focus===0?W:T,4)+group(0,54,ovary(count,focus,p));
 }
 const stamenQ=(i,f)=>Q(i,'Which part of the stamen does the caption describe?',f?'Filament':'Anther',f?'Anther':'Filament','Stigma','An anther produces pollen and the filament holds the anther. The stigma belongs to the carpel.','Is the caption about support or pollen production?');
 install(21,'The pollen-bearing tips','Identify both parts of a stamen and separate their functions from the carpel.',
  'Find the slender supports beside the center.|Their tips have paired lobes.|A second view highlights each support.|Where do the pollen grains originate?',
  ['Which structure makes pollen in this flower?', 'Anther','Filament','Stigma','Pollen forms within anthers.','Look for the lobed tip on a stamen.'],
  ['Do the paired lobes mark two separate stamens?', 'No, both are on one anther here.','Yes, each lobe has its own filament.','Yes, each pollen grain is a stamen.','Follow the anther back to its single supporting filament.','Use the attachment, not the number of lobes.'],
  ctrl('count','Illustrated stamens','2','3','4'),ctrl('focus','Highlighted part','Anther','Filament'),
  flowerNote+'The two visible lobes at the top of each filament form one anther in this model. The paired shapes in the drawing do not count individual pollen grains.',
  'Use one filament per stamen to distinguish anther count from lobe count. Compare the highlighted tips with the supporting stalks.',
  (a,b,p)=>{
    const n=a+2;
    return device('A section through the flower',group(178,173,flower(p,b?5:4,n),.98)+info(494,[['Selected',b?'Filament':'Anther'],['Stamens',n]]),
       b?'Supporting stalks':'Paired lobes',rows([['Focus',b?'Filament':'Anther'],['Stamens',n],['Filaments',n],['Anthers',n],['Visible lobes',2*n]]));
  },
  [count('Four anthers with paired lobes each have one filament. How many stamens are represented?',4,'stamens','One pair of lobes belongs to one anther.'),
   {...stamenQ(1,true),ask:'Which structure supports an anther?'}],
  i=>{
    const n=i+5,f=i%2;
    return work('The gallery shows '+n*2+' visible lobes in pairs. Each paired anther is on its own filament. A label marks '+(f?'the support under the lobes':'the pollen-producing part')+'.',
      stamenQ(i,f),count('How many complete stamens?',n,'stamens','Each pair of lobes shares one support.'));
  },
  i=>{
    const n=2*i+7,h=2+i%4;
    return work('A group of illustrations contains '+n+' stamens. Every anther has a pair of lobes. A cropped copy hides '+h+' complete anthers but shows all supporting stalks.',
      count('Visible anther lobes?',2*(n-h),'lobes','Count only the remaining anthers and take two lobes per anther.'),
      Q(i,'Can the crop show which anthers made pollen?', 'No, a missing picture is no production record.','Yes, hidden anthers could not make pollen.','Yes, stalk count measures pollen output.','Image coverage and pollen production are different observations.','Identify what the editor changed.'));
  },[[0,0],[2,0],[2,1],[1,1]]);

 const partQ=(i,k)=>pick(i,'Which carpel region matches the caption?',parts,k,'The stigma receives pollen. The style bridges the upper and lower regions. The ovary surrounds the ovules.','Match the location with its specific role.');
 install(22,'Through the center','Locate the stigma, style and ovary from their positions and functions.',
  'The central structure has three regions.|Follow the narrow link downward.|Find the chamber at its base.|Where does pollen arrive from outside?',
  ['Which part of this carpel receives pollen?', 'Stigma','Anther','Filament','The stigma is the receptive surface.','Find the exposed end of the central structure.'],
  ['Is the entire carpel an ovary?', 'No, the ovary is one region.','Yes, its three regions are interchangeable.','Yes, it also includes all stamens.','In this drawing the ovary forms the lower part of a three-region carpel.','Distinguish a structure from one of its parts.'],
  ctrl('region','Region',...parts),ctrl('key','Caption','Position','Function'),
  flowerNote+'Only one illustrated flower form is shown. Many flowers have several carpels and other arrangements.',
  'Trace the central carpel down from its receiving surface. Match the three positions to their functions.',
  (a,b,p)=>{
    const g=group(178,173,flower(p,a),.98)+arrow(221,[94,151,228][a],-29*p,0,W,3);
    const text=(b?['Receives','Connects','Encloses']:['Upper','Middle','Lower'])[a];
    return device('One carpel in section',g+info(491,[['Region',parts[a]],['Caption',text]]),
      b?'Function in this flower':'Position in the carpel',rows([['Part',parts[a]],['Key',b?'Function':'Position'],['Caption',text],['Position from top',a+1]]));
  },
  [{...partQ(1,1),ask:'Which part links the stigma and ovary?'},{...partQ(1,2),ask:'Which part encloses ovules?'}],
  i=>{
    const n=3*i+4,k=i%3;
    return work('Three successive pins run from the top of one carpel to its base, beginning at pin '+n+'. The highlighted pin is '+places[k]+'.',
      partQ(i,k),count('Which pin number should be highlighted?',n+k,'pin number','Use the order stigma, style, ovary. The first pin is already at the top.'));
  },
  i=>{
    const n=i+8;
    return work('A caption places a pollen grain on a receptive surface at pin '+n+'. The style and ovary are the next two pins in order. The author calls the surface an anther because pollen is present.',
      count('Number of the ovary pin?',n+2,'pin number','The style is the intervening pin.'),
      Q(i,'Which correction fits this structure?', 'It is the stigma, which receives pollen.','It is the ovary, which makes pollen.','It is a filament that carries ovules.','Pollen can reach a different structure from the one where it formed.','Separate production from receipt.'));
  },[[0,0],[1,0],[2,1],[0,1]]);

 const ovuleQ=i=>Q(i,'What does an ovule count establish in this image?', 'How many ovules the ovary encloses','The exact future number of mature seeds','How many animal visits occurred','An ovule is a possible seed precursor. The picture has no later outcome.','Look at the stage pictured.');
 install(23,'Inside the chamber','Distinguish ovules within an ovary from a record of developed seeds.',
  'The highlighted chamber encloses smaller structures.|The same chamber now fills the frame.|Trace each outline inside the wall.|Do these shapes already represent seeds?',
  ['Where are the ovules in this diagram?', 'Inside the ovary','Along the outside of a petal','Inside a filament','The ovary is the enclosing part of the carpel.','Locate the chamber at the base.'],
  ['Does each ovule in a flower guarantee a mature seed?', 'No, later development is unrecorded.','Yes, any ovule is already a mature seed.','Yes, every pollen grain makes one seed.','Only some ovules may later develop into mature seeds.','Compare the stage of observation with the proposed outcome.'],
  ctrl('objects','Ovules shown','2','3','4'),ctrl('zoom','View','Whole flower','Ovary detail'),
  flowerNote+'A close view is an enlargement of the same structures. These records concern the flower stage only.',
  'Compare the small enclosed structures at both scales. Distinguish a count of chambers from a count of their contents.',
  (a,b,p)=>{
    const n=a+2,g=b?group(175,178,ovary(n,3,p),2.68):group(177,171,flower(p,3,2,n));
    return device(b?'One ovary enlarged':'Flower section',g+info(493,[['Ovaries',1],['Ovules',n]]),
      b?'The same chamber':'The base of the carpel',rows([['View',b?'Detail':'Whole'],['Ovaries',1],['Distinct ovules',n],['Mature seed count','Unknown']]));
  },
  [count('One flower shows four ovules. An enlarged view repeats two. How many distinct ovules?',4,'ovules','Count the same structures only once.'),ovuleQ(1)],
  i=>{
    const n=i+6,h=1+i%3;
    return work('A plate marks '+n+' different ovules. The enlarged annotation repeats '+h+' of them inside one ovary.',
      count('Distinct ovules represented on the page?',n,'ovules','An enlargement repeats an existing view.'),ovuleQ(i));
  },
  i=>{
    const n=i+5,h=2+i%4;
    return work('In a matched album each mature seed has one distinct ovule of origin. An early frame shows '+(n+h)+' ovules and the complete later record shows '+h+' mature seeds.',
      count('Ovules without a matching mature seed?',n,'ovules','Each recorded seed accounts for one original ovule.'),
      Q(i,'What cannot be reconstructed from this pair?', 'Why the other ovules lacked a mature seed','Which record came first','Whether the counts differ','There is no evidence pinpointing a cause.','Separate the number of outcomes from the explanation.'));
  },[[0,0],[0,1],[2,1],[2,0]]);

 const landingQ=(i,receipt)=>Q(i,'What does the landing record support?',receipt?'Pollination is recorded. Fertilization is unknown.':'No stigma landing is recorded.',receipt?'A mature seed is proven.':'A petal landing alone proves pollination.','Fertilization must already be complete.','For these flowers the receiving surface is the stigma. A landing elsewhere gives no evidence of pollen arrival on it.','Locate the endpoint before interpreting it.');
 install(24,'A grain in transit','Follow the recorded route from an anther and decide whether a landing shows pollination.',
  'A bright grain rests on an anther.|Trace its path across the flower.|Another path ends at a petal.|Which endpoint records pollen receipt?',
  ['Where did this pollen grain originate?', 'An anther','A stigma','An ovule','A stamen bears the pollen-producing anther.','Look for paired lobes on a stalk.'],
  ['What would a pollen grain on the stigma establish by itself?', 'Pollination in this record','A mature seed','The number of embryos','A transfer onto a receiving surface and later fertilization are separate events.','Consider the endpoint of the drawn path.'],
  ctrl('track','Archived path','Stigma','Petal'),ctrl('frame','Moment','Departure','In transit','Arrival'),
  flowerNote+pollenNote+'The line is an illustrative replay of an archived path. It makes no claim about forces, speed or the later fate of a grain.',
  'Trace the same departure to two different endpoints. Identify the route that reaches the receiving structure.',
  (a,b,p)=>{
    const x=a?292:178,y=a?146:88,t=[0,.5,1][b],m=t*(.65+.35*p);
    const point=v=>[81+(x-81)*v,121+(y-121)*v-(a?41:25)*Math.sin(Math.PI*v)];
    const g=group(178,173,flower(p))+repeat(17,j=>j/16<=m?disk(point(j/16),2,W,'none'):'')+pollen(...point(m),1.46,true);
    return device((a?'Petal':'Stigma')+' route   ·   one grain',g+info(490,[['From','Anther'],['Now at',b===0?'Anther':b===1?'In transit':a?'Petal':'Stigma']]),
      b===2?'Endpoint shown':'Track in progress',rows([['Track',a?'Petal':'Stigma'],['Frame',['Departure','Transit','Arrival'][b]],['Origin','Anther'],['Stigma contact shown',yes(!a&&b===2)],['Fertilization shown','No']]));
  },
  [{...partQ(1,0),ask:'Which region receives pollen in this flower?'},{...landingQ(1,false),ask:'A track ends on a petal. What is recorded?'}],
  i=>{
    const n=2*i+7,k=i%4+2;
    return work('A complete page has '+n+' tracked grains from anthers. Of those, '+k+' finish on petals and the others on stigmas. No later stages appear.',
      count('How many grains show pollination?',n-k,'grains','Only the stigma endpoints count here.'),
      Q(i,'Which structure produced the grains?', 'Anther','Style','Stigma','An anther is the production site.','Look for the source rather than the endpoint.'),landingQ(i,true));
  },
  i=>{
    const n=2*i+6,h=2+i%4;
    return work('An annotation lists '+n+' grains on a receiving carpel surface and '+h+' on petals. A zoom also depicts '+(h-1)+' of the first group. Each grain began in an anther.',
      count('Distinct grains on the stigma?',n,'grains','The enlargement adds no grains.'),
      count('Distinct grains across both endpoints?',n+h,'grains','Combine the two endpoint groups only once.'),
      Q(i,'Which link is missing from a claim of fertilization?', 'A record of gamete fusion','A second drawing of a petal','A count of anther lobes','Arrival at a stigma is a different observation from fusion.','Identify the biological event the claim names.'));
  },[[0,0],[0,1],[1,2],[0,2]]);

 const eventCount=(ask,n,why)=>count(ask,n,'visits',why,'Separate confirmed outcomes, confirmed absences and missing records.');
 const cannot=i=>Q(i,'Does this record establish how many ovules were fertilized?', 'No, it records pollen transfer only.','Yes, each landing proves one fertilization.','Yes, anther count establishes it.','The receiving surface and gamete fusion describe different stages.','Look for an observation of fusion.');
 const visits='The album labels a visit when a visitor lands on a flower. It labels transfer only when a grain from that flower species is confirmed on the stigma during the visit. A question mark means that the endpoint could not be seen. ';
 function visitor(x,y,p,s=1){
   return group(x,y,
     repeat(3,j=>path('M'+(-22+21*j)+' 14l-8 22 13 7',A,4))+
     group(-3,-18,ellipse(-13,-27,16,34,marine,T,3)+ellipse(14,-29,13,31,teal,T,3),1,-29+13*Math.sin(12*p))+
     ellipse(-9,0,51,27,'#f0ac49',K,4)+
     repeat(3,j=>path('M'+(-34+22*j)+' '+(j?-24:-19)+'q-13 23 1 '+(j?48:38),K,10))+
     disk([38,-4],21,'#8e543b',K,4)+ellipse(44,-10,7,10,K,T,2)+disk([47,-14],2,W,'none')+
     path('M47 -22q12 -23 23 -12M47 10l14 11',B,3),s);
 }
 function receipt(x,y,p,s=1,h=122){
   return group(x,y,path('M-15 '+h+'Q-3 59 -18 -5H18Q5 59 15 '+h+'Z',green,3,moss)+
     path('M-66 -6Q-55 -38 0 -20Q62 -38 66 -6Q47 11 0 8Q-42 11 -66 -6Z',T,4,teal)+
     repeat(15,j=>disk([-53+7.5*j,-10+3*Math.sin(j+p)],2.5,leafTone,'none')),s);
 }
 const windKey=['Crosswind','Low arc','High arc'];
 const outcome=['Stigma','Elsewhere','Unseen'];
 install(31,'Beyond the frame','Distinguish wind transport from confirmed arrival and identify a track with an unknown endpoint.',
  'Follow three grains carried by air.|One passes beyond the visible frame.|Replay another path to its end.|Which landing can the archive confirm?',
  ['Does every airborne grain reach a stigma?', 'No, some land elsewhere.','Yes, any movement proves pollination.','Yes, drift always ends at a flower.','Movement and arrival are separate observations.','Look at the last recorded position.'],
  ['Can a lost track count as a confirmed failure?', 'No, the missing endpoint is unknown.','Yes, every lost track missed the flower.','Yes, the frame is the entire landscape.','A gap in the recording does not determine the outcome.','Identify the limits of the frame.'],
  ctrl('track','Archived trajectory',...windKey),rangeControl('progress','Replay','Beginning','Middle','End'),
  album+pollenNote+'The drawings replay three fictional wind paths from a single archive. Curves are schematic. The low path ends on a rock and the high path is lost at the frame edge.',
  'Locate the grain on the high path at the end of the recording. Compare both visible landing sites and distinguish an unknown outcome.',
  (a,b,p)=>{
    const x=[252,165,350][a],y=[141,240,96][a],m=(.1+.45*b)*(.72+.28*p);
    const point=t=>[42+(x-42)*t,124+(y-124)*t-47*Math.sin(Math.PI*t)];
    const g=receipt(252,159,p,.78)+path('M87 262L111 240H180L212 268Z',B,2,marine)+seg([360,69],[360,281],B,2,'4 7')+
      repeat(3,j=>path('M42 '+(144+j*16)+'q22 -7 '+(50+14*j)+' 0',D,2))+
      repeat(18,j=>j/17<=m?disk(point(j/17),2,W,'none'):'')+pollen(...point(m),1.45);
    return device('Wind replay   ·   '+windKey[a],g+info(493,[['Track',abc(a)],['Endpoint',b===2?outcome[a]:'In transit']]),
      ['Beginning','Middle','End of recording'][b],rows([['Trajectory',windKey[a]],['Frame',b+1],['Status',b===2?outcome[a]:'Moving'],['Transfer',b<2||a===2?'Unknown':yes(!a)]]));
  },
  [Q(1,'A grain disappears above the flower. Which endpoint should be recorded?', 'Unknown','Stigma','Rock','A last airborne position is not a landing.','Check whether the endpoint is visible.'),
   {...landingQ(1,true),ask:'A visible grain of the same species lands on the stigma. What follows?'}],
  i=>{
    const n=i+3,h=i%4+2;
    return work('In a wind archive '+n+' grains reached stigmas, '+h+' landed elsewhere and two more left the frame.',
      count('Largest number that could have reached stigmas, including unseen endpoints?',n+2,'grains','Only the two unknown grains can add to the confirmed count.'),
      Q(i,'What kind of answer did you compute?', 'An upper bound','A confirmed count','The number of fertilized ovules','Missing outcomes can change the total.','Separate possible and recorded arrivals.'));
  },
  i=>{
    const n=2*i+9,k=2+i%3,h=1+i%4;
    return work('A film tracks '+(n+k+h)+' windborne grains. Exactly '+k+' finish on the ground. Another '+h+' '+(h===1?'disappears':'disappear')+' outside the frame. All remaining grains reach stigmas.',
      count('Minimum possible stigma landings?',n,'grains','Exclude both lost and confirmed ground tracks.'),
      count('Maximum possible stigma landings?',n+h,'grains','Exclude only the grains confirmed on the ground.'),cannot(i));
  },[[0,0],[2,2],[1,2],[0,2]]);

 const encounters=['Approach','Petal','Stigma'];
 const contactQ=i=>Q(i,'Why is a landing alone insufficient to establish pollination?', 'A visitor can miss the stigma or carry no suitable pollen.','Any leg contact forces fertilization.','Only wind can carry pollen.','The visit definition refers to a landing, whereas pollination requires pollen receipt.','Distinguish the visitor from its cargo.');
 install(32,'A visitor comes close','Distinguish an approach from a landing and a landing from confirmed pollen transfer.',
  'An insect crosses the upper frame.|Its feet touch a petal.|A different visit reaches the stigma.|What can the picture actually confirm?',
  ['What distinguishes a visit from an approach in this album?', 'A landing on the flower','A nearby insect in flight','A missing video frame','The archive explicitly uses landing as the criterion.','Look at the feet and their position.'],
  ['If the insect touches the stigma, is pollen delivery established?', 'No, pollen receipt needs evidence.','Yes, contact guarantees grains.','Yes, all visitors carry matching pollen.','Body contact alone does not reveal the cargo.','Check whether a grain is visible.'],
  ctrl('scene','Archived encounter',...encounters),ctrl('marker','Caption','Position','Visit status'),
  album+visits+'These inset views show the position of a visitor. They contain no pollen record. The position alone cannot identify individual insects across frames.',
  'Compare the hovering insect with both landings. Decide what the landing rule counts and what it leaves unknown.',
  (a,b,p)=>{
    const [x,y]=[[119,119],[112,199],[244,143]][a];
    const g=path('M38 229Q131 207 242 246Q162 293 38 229Z',hues[0],3,hues[2])+receipt(244,186,p,.8)+
      visitor(x,y+(!a?Math.sin(7*p)*7:0),p,.6)+(b?seg([x-30,y+33],[x+37,y+33],a?A:D,3,'6 5'):'');
    return device('A visitor on film',g+info(486,[['Encounter',abc(a)],[b?'Visit?':'Position',b?yes(a>0):encounters[a]]]),
      b?'A visit requires a landing':'Three archived positions',rows([['Encounter',encounters[a]],['Caption',b?'Visit status':'Position'],['Visit',yes(a>0)],['Stigma contact',yes(a===2)],['Transfer','Unrecorded']]));
  },
  [eventCount('A clip has four separate approaches and three additional landings. How many visits under the landing rule?',3,'Only landings count.'),contactQ(1)],
  i=>{
    const n=i+5,k=i%3+2;
    return work('The archive contains '+(n+k)+' insect encounters, of which '+k+' are flybys without a landing. The rest land on flowers. One landing counts as a visit.',
      eventCount('How many visits?',n,'Subtract the flybys.'),contactQ(i));
  },
  i=>{
    const n=i+3,k=2+i%3;
    return work('A log marks '+n+' petal-only landings and '+k+' further landings with stigma contact. No grain or visitor identities are recorded.',
      eventCount('Total visits under the landing rule?',n+k,'Both groups landed.'),
      eventCount('Visits with confirmed stigma contact?',k,'Only the second group has recorded contact.'),
      Q(i,'Does the visit total establish the number of insects?', 'No, a visitor may have returned.','Yes, each landing must be a different individual.','Yes, all visits came from one individual.','Repeated appearances are possible in an unmarked record.','Distinguish events from individuals.'));
  },[[0,0],[1,0],[2,0],[2,1]]);

 const status=['Delivered','No delivery','Unclear'];
 const statusQ=(i,k)=>pick(i,'How should the final visit be classified?',status,k,'Confirmed delivery requires a recorded grain on the stigma. A complete record showing none differs from a hidden endpoint.','Does the record establish a positive, a negative, or neither?');
 const evidence=['shows a new matching grain on the stigma','shows no new grain anywhere on the stigma with complete visibility','ends with the stigma hidden and no recorded outcome'];
 install(33,'Evidence on the stigma','Classify delivery using before and after views and keep missing records separate from confirmed negatives.',
  'The first view has one marked grain.|Watch for a new arrival.|Another ending disappears behind a shadow.|Which records can settle the question?',
  ['What would directly support a new transfer in this album?', 'A new matching grain on the stigma','An old grain seen twice','A petal changing color','An existing grain may predate the visit.','Look for a change between views.'],
  ['A shadow hides the last frame. How should the outcome be entered?', 'Unclear','Confirmed delivery','Confirmed absence','The ending is missing.','Do not silently fill in an unknown result.'],
  ctrl('visit','Visit','A','B','C'),ctrl('stage','Recorded view','Before','After'),
  album+visits+'The same marked grain is already present before each visit. Nothing removes a grain in this simplified record. A new gold grain is the only new arrival. In C a shadow covers the second view.',
  'Compare A before and after the visitor. Distinguish a fully visible view with no new arrival from a hidden view.',
  (a,b,p)=>{
    let g=receipt(181,172,p,1.81,64)+pollen(132,124,1.45,true);
    if(b&&a===0)g+=pollen(219,87+37*p,1.55);
    if(b&&a===2)g+=rect(45,89,275,108,14,K,B,3)+label(182,161,'?',A,48);
    g+=sweep(52+250*p,86,140,p);
    return device('Visit '+abc(a)+(b?'   ·   after':'   ·   before'),g+info(492,[['Old grains',1],['New arrival',b?['Yes','No','?'][a]:'Pending']]),
       b?status[a]:'Initial view',rows([['Visit',abc(a)],['View',b?'After':'Before'],['Initial grains',1],['Grains in view',b&&a===2?'Unknown':1+Number(b&&a===0)],['Endpoint',b?status[a]:'Pending']]));
  },
  [{...statusQ(1,2),ask:'Which label fits a visit whose endpoint is hidden?'},
   {...statusQ(1,1),ask:'A complete record shows only the old grain throughout. Which label fits?'}],
  i=>{
    const n=i+4,k=i%3;
    return work('A log already has '+n+' confirmed deliveries. The final additional visit '+evidence[k]+'.',
      statusQ(i,k),eventCount('Visits with confirmed delivery including the last record?',n+Number(k===0),'Count only visibly confirmed arrivals.'));
  },
  i=>{
    const n=i+4,h=i%4+2,k=2+i%3;
    return work('A page has '+n+' confirmed delivery visits, '+h+' confirmed visits without delivery and '+k+' visits with blocked endings.',
      eventCount('Visits with known outcomes?',n+h,'Include confirmed positives and confirmed negatives.'),
      eventCount('Largest possible number of deliveries, one per visit?',n+k,'Every unknown could be positive but known negatives cannot.'),cannot(i));
  },[[0,0],[0,1],[2,1],[1,1]]);

 const logs=[[0,1,0,1,2,0],[1,1,2,1,2,0],[0,0,0,1,1,0]];
 const boundsQ=i=>Q(i,'What limits a conclusion from the visit total alone?', 'Some visits can end without pollen delivery.','Each visit must produce one seed.','A landing makes the number of grains irrelevant.','A visit counts an encounter and the transfer record supplies separate evidence.','Look for visits with a known negative outcome.');
 install(34,'Six visits, different evidence','Compare delivery records with equal visit counts and report bounds without treating a visitor as proof of transfer.',
  'Each strip contains six flower visits.|Look for the marked receiving surfaces.|A question mark hides an outcome.|Which totals can we defend?',
  ['Can equal visit totals conceal different transfer counts?', 'Yes, visits can have different outcomes.','No, all visitors transfer pollen.','No, visits guarantee identical seed counts.','The visit count does not record where the insect touched or what it carried.','Compare the individual landing records.'],
  ['How should unseen visits enter a range of possible deliveries?', 'Allow either outcome for each unknown.','Count each unknown as confirmed transfer.','Discard them and claim completeness.','Bounds permit uncertainty without inventing observations.','Separate the evidence from the possible totals.'],
  ctrl('log','Record','A','B','C'),ctrl('lens','Show','Visits','Outcomes','Possible range'),
  album+visits+'The diagram shows six distinct visits in each record. A gold dot is a confirmed delivery, a dash is a confirmed negative and a question mark is unresolved. Each visit counts at most once.',
  'Reveal the endpoints for two records with equal visit totals. Compare the smallest and largest compatible delivery counts.',
  (a,b,p)=>{
    const list=logs[a],lo=list.filter(v=>v===0).length,hi=lo+list.filter(v=>v===2).length;
    let g=repeat(6,j=>{
      const x=76+113*(j%3),y=114+104*Math.floor(j/3),v=list[j];
      return group(x,y,receipt(0,12,p,.47)+(b?v===0?pollen(0,-5,1.38):label(0,-1,v===2?'?':'−',v===2?V:W,34):visitor(-10,-10,p,.28)));
    })+sweep(32+319*p,73,201,p);
    return device('Six visits   ·   log '+abc(a),g+info(493,[['Visits',6],[['View','Confirmed','Possible'][b],b===2?lo+' to '+hi:b?lo:'Visits']]),
      ['Six separate landings','Dot, dash or unknown','One result per visit'][b],rows([['Log',abc(a)],['Display',['Visits','Outcomes','Bounds'][b]],['Visits',6],['Delivery record',b?list.map(k=>['Yes','No','?'][k]).join(', '):'Hidden'],['Confirmed',b?lo:'Hidden'],['Possible maximum',b===2?hi:'Hidden']]));
  },
  [eventCount('Six visits include three confirmed deliveries, two confirmed negatives and one hidden endpoint. Maximum possible delivery visits?',4,'Only the hidden endpoint can add a delivery.'),boundsQ(1)],
  i=>{
    const n=2*i+5,h=i%4+2;
    return work('A visitor log has '+(n+h+2)+' landings. Of these, '+h+' touched petals only and delivered no pollen. Two endings are hidden. Each remaining visit shows a new grain on the stigma.',
      eventCount('Confirmed deliveries?',n,'Exclude both known negatives and unknowns.'),
      eventCount('Highest possible number of delivery visits?',n+2,'Both unseen outcomes might be positive.'),boundsQ(i));
  },
  i=>{
    const n=i+5,h=i%3+1,d=i%2?h:h+1;
    return work('Two logs each contain '+(n+7)+' visits. A has '+n+' confirmed deliveries and '+h+' unknown '+(h===1?'outcome':'outcomes')+'. B has '+(n+d)+' confirmed deliveries and no unknowns. All remaining visits are confirmed negatives.',
      eventCount('Largest possible delivery count for A?',n+h,'Include every unresolved outcome in the upper bound.'),
      Q(i,'Does B necessarily exceed A in delivery visits?',d>h?'Yes, B exceeds the upper bound for A.':'No, a tie is still possible.',d>h?'No, a tie is still possible.':'Yes, B exceeds the upper bound for A.','A necessarily has more deliveries.','B must exceed even the largest compatible count for A to guarantee a strict lead.','Test the case where every unknown delivered.'),cannot(i));
  },[[0,0],[0,1],[1,1],[1,2]]);

 const seedNote=album+'This flowering plant follows a common double-fertilization pattern. One sperm joins the egg to form a two-set zygote, which develops into the embryo. The other sperm joins the central cell with two one-set polar nuclei, giving rise to three-set endosperm. The ovule’s outer covering forms the seed coat. ';
 const fruitNote='In the matched example an ovule develops into a seed and the ovary wall becomes the fruit wall. The sections represent a simple fruit. Other fruits can include additional flower tissues or develop without seeds. ';
 function seed(x,y,p,focus=-1,scale=1){
   const g=path('M0 -90C58 -83 94 -3 59 62C34 103 -39 106 -69 41C-87 -7 -51 -86 0 -90Z',focus===2?A:'#d89461',11,'#743e36')+
     path('M-1 -78C47 -75 83 -4 47 56C24 93 -33 87 -59 35C-74 -9 -46 -77 -1 -78Z',W,2,focus===1?A:'#f1d998')+
     repeat(18,j=>{const a=j*2*Math.PI/18;return disk([48*Math.cos(a),59*Math.sin(a)],3,'#ae6f34','none');})+
     path('M-27 42Q-45 2 -18 -16Q4 -32 -11 -51Q15 -56 19 -33Q38 -54 42 -32Q34 -11 9 -15Q-15 -10 -15 40Z',focus===0?A:teal,5,focus===0?'#ffc572':moss)+
     disk([-22,36-6*p],5,leafTone,deep);
   return group(x,y,g,scale);
 }
 function fruit(x,y,n,p,focus=-1,scale=1){
   let g=seg([0,-70],[7,-107],leafTone,9)+
     path('M0 -70C69 -106 126 -34 95 38C83 70 44 110 0 91C-41 111 -84 70 -96 39C-127 -37 -70 -105 0 -70Z',focus===3?A:hues[0],8,focus===3?'#eeac54':hues[1])+
     ellipse(0,7,76,67,'#833647',hues[0],4)+path('M0 -69Q-36 -120 -65 -88Q-29 -79 0 -69Q37 -79 65 -88Q34 -120 0 -69Z',green,2,moss);
   g+=repeat(n,j=>seed((j%2?1:-1)*28,(j<2?-21:35),p,focus,.268));
   return group(x,y,g,scale);
 }
 const productQ=(i,k)=>pick(i,'Which product follows this fusion in the model?',['Zygote','First endosperm nucleus','Seed coat'],k,'The egg and one sperm form a zygote. The central cell and the other sperm give rise to endosperm. The seed coat is maternal tissue.','Identify which cell receives this sperm.');
 install(41,'Two fusions, two outcomes','Distinguish pollen arrival from gamete fusion and compare the chromosome contributions to zygote and endosperm.',
  'A pair of cells is marked.|A second diagram has another contribution.|Trace both origins into separate products.|Which one begins the embryo?',
  ['What begins embryo development in this model?', 'Fusion of an egg and sperm','A grain landing on a petal','Enlargement of a fruit wall alone','The egg and one sperm form a zygote.','Look for the origin of the new embryo.'],
  ['Does pollen arrival establish either fusion?', 'No, it records an earlier event.','Yes, both fusions happen at the stigma.','Yes, one landing guarantees a seed.','The record of landing covers a different stage.','Separate external arrival from events inside an ovule.'],
  ctrl('fusion','Fusion record','Egg','Central cell'),ctrl('view','View','Contributions','Product'),
  seedNote+'The circles represent chromosome sets. They do not indicate the number or size of cells. The amber set is contributed by one sperm in each record.',
  'Compare the contributions in the two records. Match the product of each fusion with its count of chromosome sets.',
  (a,b,p)=>{
    const n=2+a,dist=64*(b?1-.20*p:1.28);
    let g=b?ellipse(178,176,134,80,teal,T,4):'';
    g+=repeat(n,j=>{
      const x=178+dist*(j-(n-1)/2),c=j?V:A;
      return disk([x,176],21,j?purple:'#8c5529',c,3)+seg([x,163],[x,189],W,5);
    });
    return device(b?'After fusion':'Contributing sets',g+info(488,[['Record',a?'Central cell':'Egg'],['Sets',n]]),
      b?(a?'First endosperm nucleus':'Zygote'):'Amber marks one sperm contribution',rows([['Partner',a?'Central cell':'Egg'],['View',b?'Product':'Before'],['Maternal sets',n-1],['From sperm',1],['Combined sets',n]]));
  },
  [chromosome('Each set has four chromosomes. In the illustrated model, how many in a three-set endosperm nucleus?',12,'Count three contributions of four.'),
   {...productQ(1,0),ask:'Which product follows the fusion of the egg and one sperm?'}],
  i=>{
    const n=i+4,k=i%2;
    return work('An ovule diagram assigns '+n+' chromosomes to each single set. A sperm joins '+(k?'the central cell containing two single-set polar nuclei':'the egg with one set')+'.',
      productQ(i,k),chromosome('Chromosomes in the first resulting nucleus?',n*(2+k),'Include one set from the sperm with all indicated maternal sets.'));
  },
  i=>{
    const n=i+5;
    return work('A fictional species has '+(3*n)+' chromosomes in the first endosperm nucleus. The standard three-set endosperm and two-set embryo pattern applies.',
      chromosome('Chromosomes in the zygote?',2*n,'Find one set from the endosperm count. The zygote has two.'),
      Q(i,'Which event supplies the extra set in the endosperm comparison?', 'The central cell already contributes two sets.','Two sperm enter the egg together.','The stigma contributes an extra chromosome set to the zygote.','The maternal contributions of the egg and central cell differ.','Compare what is present before the sperm contribution.'));
  },[[0,0],[1,0],[1,1],[0,1]]);

 const seedParts=['Embryo','Endosperm','Seed coat'];
 const sources=['Zygote','Central-cell fusion','Ovule covering'];
 const seedQ=(i,k)=>pick(i,'Which seed region fits this history?',seedParts,k,'The embryo develops from the zygote. Endosperm develops from the other fusion. The coat forms from the ovule covering.','Connect the history with a seed region.');
 const parentQ=(i,k)=>pick(i,'Which origin matches the selected region?',sources,k,'The seed coat is derived from existing tissue. Embryo and endosperm follow different fusions.','Follow the selected region back in the album.');
 install(42,'The small plant inside','Locate embryo, endosperm and seed coat and distinguish tissue origins even when chromosome counts coincide.',
  'An enlarged seed appears in section.|Look beside the small curved embryo.|Follow the outer jacket around it.|Which parts have different beginnings?',
  ['What develops from the zygote?', 'Embryo','Seed coat','Fruit wall','The embryo is the developing new plant.','Distinguish the offspring from its covering.'],
  ['Does the seed coat develop from the same zygote?', 'No, it develops from the ovule covering.','Yes, all seed tissues share one origin.','Yes, all two-set cells are one tissue.','The coat is maternal in this example.','Separate the enclosing tissue from its contents.'],
  ctrl('part','Seed region',...seedParts),ctrl('key','Caption','Function','Origin'),
  seedNote+'This seed retains endosperm as a reserve. The sketch is a conceptual section and does not represent the relative dimensions of a particular species.',
  'Compare the curved embryo with its surrounding reserve and protective coat. Change the caption from function to origin.',
  (a,b,p)=>{
    const s=(b?['Zygote','Other fusion','Covering']:['New plant','Reserve','Protection'])[a];
    return device('Seed section   ·   '+seedParts[a],seed(177,172,p,a,1.12)+info(486,[[b?'Origin':'Role',s],['Sets per nucleus',a===1?3:2]]),
      ['Curved embryo','Stored reserve','Outer coat'][a],rows([['Region',seedParts[a]],['Caption',b?'Origin':'Role'],['Reading',b?sources[a]:s],['Sets per typical nucleus',a===1?3:2]]));
  },
  [{...parentQ(1,0),ask:'Which structure gives rise to the embryo?'},{...parentQ(1,2),ask:'Which structure gives rise to the seed coat?'}],
  i=>{
    const n=i+4,k=i%3;
    return work('The album gives '+n+' chromosomes per set. A tissue '+['descends from the zygote and has two sets','comes from the central-cell fusion and has three sets','develops from the maternal ovule covering and has two sets'][k]+'.',
      seedQ(i,k),chromosome('Chromosomes in one indicated nucleus?',n*(k===1?3:2),'Use the specified sets in the selected tissue.'));
  },
  i=>{
    const n=i+6;
    return work('An embryo nucleus and a living maternal covering nucleus each contain '+(n*2)+' chromosomes in the atlas. The endosperm nucleus contains '+(n*3)+'. The standard two-set and three-set pattern applies.',
      chromosome('Size of one chromosome set?',n,'Divide the first count by two and check against the third.'),
      Q(i,'Can matching counts identify both tissues as embryo?', 'No, different origins can give the same set count.','Yes, only an embryo can have two sets.','Yes, the coat and embryo must have identical origins.','The maternal covering and the new plant can both be diploid.','Compare their origins independently of their chromosome counts.'));
  },[[0,0],[1,0],[2,0],[2,1]]);

 const wallQ=i=>Q(i,'Which structure becomes the fruit wall in this simple fruit?', 'Ovary wall','Stigma','Seed coat','The pericarp in this example develops from the wall of the ovary.','Find the wall surrounding the entire group of ovules.');
 install(43,'A fruit takes shape','Compare the same ovary and fruit in a dated record and distinguish each enclosed seed from the surrounding fruit wall.',
  'The first picture shows an ovary.|The next shows a later stage.|Follow the outline around the seeds.|Which earlier boundary matches this wall?',
  ['Which early structure corresponds to an individual seed?', 'An ovule','The whole ovary','A stamen filament','An individual ovule can become a seed.','Look for the early structures enclosed inside the ovary.'],
  ['Does a single flower diagram establish final seed count?', 'No, later outcomes may differ.','Yes, every ovule always becomes a seed.','Yes, the number of petals fixes it.','A matched later frame is needed for this comparison.','Look for a recorded outcome.'],
  ctrl('series','Album','A','B','C'),ctrl('stage','Dated frame','Ovary','Fruit','Fruit wall'),
  fruitNote+seedNote+'These three fictional albums explicitly record one seed for each ovule pictured. A fruit-wall highlight changes the display of the same later frame.',
  'Match the number of interior structures across the two dated frames. Highlight the wall in the later frame and locate its precursor.',
  (a,b,p)=>{
    const n=a+2,g=b?fruit(178,179,n,p,b===2?3:-1,.9+.1*p):group(178,173,ovary(n,3,p),2.49);
    return device('Album '+abc(a)+(b?'   ·   later fruit':'   ·   earlier flower'),g+info(493,[['Boundary',b?'Fruit wall':'Ovary wall'],[b?'Seeds':'Ovules',n]]),
      b===2?'The outer wall is highlighted':'One chamber in section',rows([['Album',abc(a)],['View',['Ovary','Fruit','Fruit wall'][b]],['Enclosed',b?'Seeds':'Ovules'],['Count',n],['Outer wall',b?'Fruit':'Ovary']]));
  },
  [wallQ(1),Q(1,'How many fruit walls surround four seeds inside a single simple fruit?', 'One enclosing fruit wall','Four separate fruit walls','No fruit wall','Individual seeds have coats. The fruit surrounds the group.','Distinguish a coat from the shared wall.')],
  i=>{
    const n=i+3,k=i%3+2;
    return work('The album shows '+n+' simple fruits, each from one ovary and each containing '+k+' seeds. Every seed came from a separate ovule.',
      count('How many ovules are represented by the mature seeds?',n*k,'ovules','Each seed has its own origin in an ovule.'),wallQ(i));
  },
  i=>{
    const n=i+4,h=2+i%3;
    return work('One matched simple fruit record has '+(n+h)+' ovules at the flower stage but only '+h+' seeds later. Every mature seed has its own coat.',
      count('Difference between original ovule and final seed counts?',n,'ovules','Subtract the later seed count.'),
      count('Number of separate seed coats?',h,'coats','Each seed has one coat despite the shared fruit wall.'),
      Q(i,'Do these two counts show that every missing seed resulted from lack of pollen?', 'No, several later events are unrecorded.','Yes, every missing seed proves a missed landing.','Yes, fruit walls determine all landing counts.','The records do not locate when development differed.','Look for evidence linking the early and late stages.'));
  },[[0,0],[0,1],[2,1],[2,2]]);

 const destinations=['Embryo','Seed coat','Fruit wall'];
 const origins=['Zygote','Ovule covering','Ovary wall'];
 const originQ=(i,k)=>pick(i,'Which precursor matches the highlighted structure?',origins,k,'The embryo is the new plant. The two coverings come from the ovule and ovary respectively.','Identify whether a structure encloses one seed or the whole fruit.');
 install(44,'From arrival to fruit','Separate pollination and fertilization in the archive and trace a fruit wall, seed coat and embryo to their different origins.',
  'A grain lands on the stigma.|A later record shows a zygote.|Time passes before the fruit appears.|Trace its tissues to earlier structures.',
  ['Is a pollen arrival the same event as the egg and sperm joining?', 'No, they are distinct events.','Yes, both occur on a petal.','Yes, a grain is already an embryo.','The event at the stigma precedes the fusion that forms a zygote.','Locate both events.'],
  ['Do the embryo and the fruit wall share a single origin?', 'No, they arise from different structures.','Yes, both develop from the zygote.','Yes, both develop from an anther.','In this example the ovary wall surrounds the structures that give rise to seeds.','Compare the origin of the new plant with the enclosing fruit.'],
  rangeControl('scene','Archive frame','Arrival','Fusion','Later fruit'),ctrl('link','Tissue to trace',...destinations),
  album+pollenNote+fruitNote+'The frames are widely separated in time. The fusion image shows a single zygote after fertilization. In the final frame an inset enlarges the seed. The ovule covering becomes the coat around that seed.',
  'Revisit the grain and zygote before examining the fruit. Compare the precursor of the seed coat with the precursor of the shared wall.',
  (a,b,p)=>{
    let g;
    if(a===0)g=group(173,174,flower(p))+pollen(76+97*p,122-36*p-25*Math.sin(p*Math.PI),1.48,true);
    if(a===1)g=group(174,178,zygote(p),1.21);
    if(a===2)g=fruit(103,173,3,p,b===2?3:-1,.72)+seg([129,146],[217,107],B,2,'3 6')+seg([129,168],[217,234],B,2,'3 6')+seed(271,173,p,[0,2,-1][b],.8);
    return device(['Pollen arrival','After egg and sperm unite','Later fruit and seed inset'][a],g+info(500,[['Tracing',destinations[b]],['Origin',['Zygote','Covering','Ovary wall'][b]]]),
      ['Surface of the stigma','One zygote','A simple fruit'][a],rows([['Stage',['Pollination','Zygote','Fruit'][a]],['Tracing',destinations[b]],['Origin',origins[b]],['Fusion established',a?'Yes':'Unknown']]));
  },
  [{...originQ(1,1),ask:'Which precursor surrounds one future seed?'},{...originQ(1,2),ask:'Which precursor forms the fruit wall?'}],
  i=>{
    const n=i+3,k=i%3;
    return work('A simple fruit contains '+n+' seeds with one embryo and one coat per seed. The highlighted tissue is '+['the small plant within a seed','the outer coat around one seed','the wall surrounding all the seeds'][k]+'. The fruit began as one ovary.',
      originQ(i,k),count('Distinct ovules represented by the seeds?',n,'ovules','Each seed traces back to its own ovule.'),
      Q(i,'Which record would directly show pollination?', 'A pollen grain arriving on the stigma','A petal losing color','A drawing of a fruit wall only','Fertilization and fruit development are later events.','Look at the receiving surface.'));
  },
  i=>{
    const n=i+4,k=i%3+2;
    return work('A gallery has '+n+' simple fruits from '+n+' ovaries, each with '+k+' mature seeds. The archive contains only the later sections. Each seed has one embryo.',
      count('Number of zygotes represented by the embryos?',n*k,'zygotes','Each illustrated embryo traces back to one zygote.'),
      count('Number of ovary walls represented by the fruit walls?',n,'walls','Each simple fruit has one enclosing wall in this album.'),
      Q(i,'Can the sections establish whether wind or an animal delivered the pollen?', 'No, the transport record is absent.','Yes, more than one seed proves wind.','Yes, every fruit implies an animal visitor.','Several transport histories can precede the same later structures.','Look for the earlier transport stage.'));
  },[[0,0],[1,0],[2,1],[2,2]]);

 const cloneNote=album+'A runner is a horizontal stem. In this illustrated species new shoots can arise from it without gamete fusion. The archive treats those connected shoots as members of one clone and omits mutation. The pictures give no way to establish real genetic identity from appearance alone. ';
 const shoots=(x,y,p,m=1)=>group(x,y,seg([0,0],[0,-46],leafTone,5)+
   repeat(3,j=>leaf((j%2?-1:1)*7,-13-16*j,.41,-26+4*Math.sin(4*p+j),j%2?-1:1,false,2))+
   repeat(4,j=>path('M0 3q'+round(5*j-7.5)+' 9 '+(13*j-20)+' 24',A,2)),m);
 const familyQ=i=>Q(i,'What does the runner history support?', 'New shoots can belong to one clone.','Every shoot must be a distinct genetic lineage.','Each new shoot proves fertilization.','New shoots can arise as connected parts of a stem without gametes joining.','Separate the number of visible shoots from the history connecting them.');
 install(51,'A stem between shoots','Interpret a runner as a vegetative connection and distinguish visible shoots from separate founding lineages.',
  'Several shoots appear above the ground.|A low stem links nearby shoots.|Trace the highlighted connections across the picture.|How many histories might they represent?',
  ['What kind of structure connects these shoots?', 'A horizontal stem','A trail of pollen grains','A single seed coat','A runner is a horizontal stem with attached shoots.','Follow the connection near ground level.'],
  ['Does a second shoot always imply a second fertilization?', 'No, a shoot can arise vegetatively.','Yes, every shoot must come from seed.','Yes, an attached stem is a fruit.','This record explicitly shows a vegetative origin.','Identify the origin recorded for these shoots.'],
  ctrl('group','Recorded shoots','2','3','4'),ctrl('mark','Display','Shoots','Runner','Lineage'),
  cloneNote+'One drawing represents a single recorded founder and its connected shoots. Each line between two adjacent shoots represents one runner segment.',
  'Compare the count of visible shoots with the connecting segments. Change to the lineage view and identify how many founders the record supplies.',
  (a,b,p)=>{
    const n=a+2,w=241/(n-1);
    const g=path('M25 215H350L340 278H20Z',D,2,'#3c3237')+
      repeat(n-1,j=>path('M'+round(65+j*w)+' 213q'+round(w/2)+' -35 '+round(w)+' 0',b===1?A:moss,b===1?7:4))+
      repeat(n,j=>shoots(65+j*w,209,p,.85)+(b===2?label(65+j*w,120,'A',A,23):b===0?pin([65+j*w,215]):''))+
      (b===2?beam(65,86,241,p):'');
    return device('A connected group',g+info(489,[['Shoots',n],[['Marked','Links','Founders'][b],[n,n-1,1][b]]]),
       ['Shoot bases','Runner segments','One recorded lineage'][b],rows([['Shoots',n],['View',['Shoots','Runner','Lineage'][b]],['Links',n-1],['Founders',1]]));
  },
  [count('One runner links four successive shoots. How many segments between neighboring shoots?',3,'segments','Three gaps separate four successive shoot positions.'),familyQ(1)],
  i=>{
    const n=i+3;
    return work('A runner drawing has '+n+' successive shoots in one chain. The album attributes the entire chain to a single founder.',
      count('How many links join consecutive shoots?',n-1,'links','Each neighboring pair has one link.'),familyQ(i));
  },
  i=>{
    const n=i+6,k=2+i%3;
    return work('A page labels '+(n+k)+' shoots in '+k+' separate, unbranched runner chains. Each chain has its own founder. Every other shoot belongs to that chain’s clone in this model.',
      count('Total links across the chains?',n,'links','Each chain contributes one fewer link than its shoot count.'),
      Q(i,'Would a drawing of similar leaf shapes alone prove this history?', 'No, the history is supplied separately.','Yes, matching leaves prove that plants are one clone.','Yes, each shared color identifies a founder.','Appearance alone does not establish ancestry.','Distinguish a visible feature from a recorded connection.'));
  });

 const groups=[['A','A','A','A','A','A'],['A','B','A','B','B','A'],['A','B','C','D','A','B']];
 const diversityQ=i=>Q(i,'Can similar appearance alone establish identical inherited combinations?', 'No, distinct combinations can share the pictured appearance.','Yes, one silhouette proves a single combination.','Yes, a shared shape guarantees a shared clone.','The drawing shows only a few outward features. The labels carry additional information.','Distinguish what the picture shows from what the archive states.');
 install(52,'Similar outlines, different labels','Compare the number of recorded inherited combinations with the number of visible shoots.',
  'Six similar outlines fill the panel.|A letter appears above each shoot.|The next album has different letters.|Can appearance settle a question about inheritance?',
  ['Can sexual reproduction produce new inherited combinations?', 'Yes, contributions can combine in different ways.','No, all offspring always have identical combinations.','No, each shoot must be a clone.','Meiosis and fertilization can give rise to varied combinations.','Distinguish combining parental contributions from extending one stem.'],
  ['Does a distinct appearance count equal an inherited combination count?', 'Not necessarily, the two records describe different features.','Yes, a single shape always means one combination.','Yes, the picture shows every inherited difference.','Letters in this fictional album contribute information absent from the outline.','Compare the letter key with the silhouettes.'],
  ctrl('record','Archive','I','II','III'),ctrl('display','Layer','Outlines','Combination labels'),
  album+'Each letter denotes one inherited combination in a fictional, limited record. Repeated letters represent the same recorded combination. Sexual reproduction can yield varied combinations, but similar labels alone cannot establish a complete ancestry. The outlines have the same shape in all albums.',
  'Reveal the recorded combinations and compare the number of distinct letters with the six identical outlines.',
  (a,b,p)=>{
    const g=repeat(6,j=>{
      const x=78+109*(j%3),y=151+111*Math.floor(j/3),v=groups[a][j];
      return shoots(x,y,p,.78)+(b?label(x,y-64,v,[T,A,V,red]['ABCD'.indexOf(v)],24):'');
    }),n=new Set(groups[a]).size;
    return device('Archive '+['I','II','III'][a],g+info(489,[['Shoots',6],['Combinations',b?n:'Hidden']]),
      b?'Letters mark combinations':'Outlines alone',rows([['Album',a+1],['Shoots',6],['Labels',b?groups[a].join(' '):'Hidden'],['Distinct combinations',b?n:'Unknown']]));
  },
  [count('The labels are A, B, A, C, B, A. How many distinct recorded combinations?',3,'combinations','Repeated letters count once.'),diversityQ(1)],
  i=>{
    const n=i+5,k=2+i%4;
    return work('A plant album contains '+(n+k)+' labeled shoots. Exactly '+k+' repeat a previously recorded combination. All other labels are distinct first appearances.',
      count('How many distinct combinations are represented?',n,'combinations','Remove repeat entries from the total.'),diversityQ(i));
  },
  i=>{
    const n=2*i+5,k=2+i%4;
    return work('One page shows '+n+' distinct inherited combinations. A second shows '+(n+k)+' distinct combinations. Exactly '+k+' labels occur on both pages. The album uses one common key.',
      count('Distinct combinations in the combined record?',2*n,'combinations','Add the two counts then remove the shared group once.'),
      Q(i,'Does a repeated combination prove a vegetative connection?', 'No, the key is a limited description.','Yes, a common label proves a runner was present.','Yes, all matching labels prove one parent.','Shared recorded features can occur without a recorded connection.','Check whether any actual connection is shown.'));
  },[[0,0],[0,1],[1,1],[2,1]]);

 const arrivals='Each circle is a recorded seed arrival in a fictional map strip. A gold center links it to an established plant later in the same archive. Distance and establishment describe different features. ';
 const absentQ=i=>Q(i,'Why does travel distance alone fail to establish colonization?', 'An arrival may have no later established plant.','The farthest seed always establishes.','A distance unit counts established plants.','The arrival map and the later record answer different questions.','Check whether later persistence is documented.');
 const spread=[[[1,1],[2,1],[3,1],[4,0],[5,0]],[[1,1],[2,0],[4,1],[6,0],[9,0]],[[2,1],[4,1],[5,0],[8,0],[9,1]]];
 function strip(list,p,b){
   let g=seg([45,255],[348,255],D,3)+repeat(10,j=>seg([45+33*j,249],[45+33*j,261],B,2)+
      (j%3===0?label(45+33*j,289,j,B,23):''))+shoots(45,229,p,.5);
   return g+list.map(([d,h],j)=>{
     const x=45+d*33,y=109+(j%3)*44;
     return seg([x,y],[x,247],D,2,'3 6')+disk([x,y],12,deep,T,3)+(b&&h?disk([x,y],7,A,'none'):'');
   }).join('')+pin([45+p*297,255],W);
 }
 install(53,'Arrival is one record','Compare seed travel distances with records of later establishment and distinguish the two endpoints.',
  'A scale runs from the parent plant.|Each circle records one arrival.|A later record adds golden centers.|Which seeds have a documented outcome?',
  ['Does a faraway arrival always mark a new population?', 'No, later establishment is separate.','Yes, distance proves lasting presence.','Yes, every arrival is already a population.','An arrival mark is evidence of transport only.','Locate a later observation.'],
  ['What does the farthest mark describe?', 'The greatest recorded distance','The number of surviving plants','A guarantee of future persistence','The distance scale does not measure survival.','Use the units of the axis.'],
  ctrl('page','Map','A','B','C'),ctrl('over','Layer','Arrivals','Linked outcomes'),
  album+arrivals+'The horizontal scale gives map units from the parent. Vertical spacing keeps symbols apart. All five arrivals in each record have known later status. These records cannot establish a universal advantage.',
  'Compare where seeds arrived with where plants were recorded later. Check whether the farthest arrival always has a gold center.',
  (a,b,p)=>{
    const list=spread[a],n=list.filter(v=>v[1]).length;
    return device('Map '+abc(a)+'   ·   horizontal distance',strip(list,p,b)+info(493,[['Arrivals',5],['Established',b?n:'Hidden']]),
      b?'Gold centers mark later records':'Distance from origin',rows([['Map',abc(a)],['Distances',list.map(v=>v[0]).join(', ')],['Farthest',list.at(-1)[0]],['Established at',b?list.filter(v=>v[1]).map(v=>v[0]).join(', '):'Hidden'],['Later count',b?n:'Hidden']]));
  },
  [count('Seeds arrived 2, 6 and 9 map units away. Only the first two had an established plant later. Farthest established distance?',6,'map units','Compare distances only among linked outcomes.'),absentQ(1)],
  i=>{
    const n=i+6,h=i%4+1;
    return work('A strip shows arrivals at '+textValues([2,n,n+h])+' map units from a parent. Only the nearer two have confirmed later plants.',
      count('Farthest distance with a later established plant?',n,'map units','The middle distance is the larger of the nearer two.'),absentQ(i));
  },
  i=>{
    const n=i+4,h=2+i%4;
    return work('Archive A documents '+(n+h)+' seed arrivals and '+n+' later plants. Archive B records '+h+' more arrivals than A but one fewer later plant. Each established plant corresponds to one arrival.',
      count('Arrivals in B without an established plant in the later record?',2*h+1,'arrivals','Subtract the later B count from its arrival count.'),
      count('Number of documented later plants in B?',n-1,'plants','B has one fewer than A.'),
      Q(i,'What can this comparison support?', 'A larger arrival count can coexist with fewer later plants.','More arrivals always imply more later plants.','The archive establishes why each arrival failed.','Neither the record of arrival nor the count of later plants specifies a cause.','Compare the two outcomes separately.'));
  },[[0,0],[1,0],[1,1],[2,1]]);

 const landscapes=[
   [[1,1,1,1,0,0,0],[1,0,0,1,0,0,1]],
   [[1,1,1,0,0,0,0],[0,1,0,0,1,0,1]],
   [[0,1,1,1,1,0,0],[1,0,1,0,0,1,1]]
 ];
 const clans=['Reed','Star'];
 const greater=(i,a,b)=>pick(i,'Which species occupies more recorded patches?',['Reed','Star','Equal totals'],a>b?0:b>a?1:2,'Occupancy counts distinct patches with a later plant. A distant point adds one patch just as a nearby point does.','Read occupied patches independently of distance.');
 install(54,'Two colonization maps','Contrast occupancy with the distance reached in two fictional species and identify the limits of a strategy comparison.',
  'Two species share a map scale.|One record shows many nearby patches.|The other reaches a distant patch.|Which comparison depends on the question?',
  ['Can a species reach farther while occupying fewer patches?', 'Yes, extent and count are distinct.','No, a longer span fills every patch.','No, patch count gives exact distance.','Occupied locations can be scattered.','Imagine gaps between the farthest and nearest patches.'],
  ['Do these two species show which strategy is always superior?', 'No, species and conditions also differ.','Yes, one map settles all cases.','Yes, the farther species is always superior.','Comparisons of different species can reflect many differences.','Look for other differences between the records.'],
  ctrl('map','Landscape','A','B','C'),ctrl('reading','Highlight','Occupied','Farthest'),
  album+'Reed has a recorded runner history and Star a recorded seed history. Each row shows the same seven patches in order of distance from its own starting point. A leaf symbol marks an occupied patch in the later record. Intermediate locations are omitted between patches. Occupied patches do not count independent founders or genetic combinations.',
  'Compare total occupied patches with the farthest occupied patch in two landscapes. Look for a tie in one measure despite a difference in the other.',
  (a,b,p)=>{
    const lists=landscapes[a],width=lists.map(ns=>ns.lastIndexOf(1)+1),nums=lists.map(sum);
    let g=lists.map((ns,k)=>{
      const y=112+k*117;
      return label(73,y+10,clans[k],k?A:T,23)+ns.map((v,j)=>{
        const x=154+j*66,c=k?A:T;
        return rect(x-25,y-31,50,62,10,v?deep:K,v?c:D,2)+(v?leaf(x-12,y+5,.31,-23+4*p,1,!!k,2):'')+
          (b&&width[k]===j+1?disk([x,y],34,'none',W,2):'')+label(x,y+60,j+1,B,22);
      }).join('');
    }).join('');
    return device('Landscape '+abc(a)+'   ·   shared scale',g,b?'Farthest    '+width.join(' and '):'Patches    '+nums.join(' and '),rows([['Landscape',abc(a)],['Highlight',b?'Farthest':'Occupied'],['Reed patches',lists[0].flatMap((v,j)=>v?[j+1]:[]).join(', ')],['Star patches',lists[1].flatMap((v,j)=>v?[j+1]:[]).join(', ')],['Counts',nums.join(' and ')],['Farthest patches',width.join(' and ')]]));
  },
  [{...greater(1,4,3),ask:'Reed occupies patches 1 through 4. Star occupies 1, 4 and 7. Which occupies more patches?'},Q(1,'Reed occupies patches 1 through 4. Star occupies 1, 4 and 7. Which extends farther?', 'Star','Reed','The distances are equal.','The largest occupied index is seven for Star.','Look for the farthest occupied patch.')],
  i=>{
    const n=i+6,h=i%3+1,flip=i%2;
    const a=flip?n:n+h,b=flip?n+h:n;
    return work('Reed has runners in its history and occupies '+a+' patches. Star has a seed history and occupies '+b+' patches. Their farthest established patches lie at '+(n+h+1)+' and '+(n+h+7)+' map units respectively.',
      greater(i,a,b),count('Total species–patch records, counting each species separately?',a+b,'records','Add both occupancy counts even where the species may coincide.'),
      Q(i,'Which comparison is supported?', 'Star has the farther recorded extent.','Star must have more distinct founders.','Reed cannot occupy patches without a seed.','The largest recorded distances support only the extent comparison.','Use distance for extent and count for occupancy.'));
  },
  i=>{
    const n=2*i+5,k=i%4+2;
    return work('Reed occupies '+n+' patches and Star occupies '+(n+k)+'. They share exactly '+k+' patches. The album describes runners for Reed and seeds for Star, in different habitats.',
      count('Distinct patches occupied by at least one species?',2*n,'patches','Subtract the shared locations once from the two totals.'),
      Q(i,'Can the difference be attributed to the reproductive strategy alone?', 'No, both species and habitats differ.','Yes, the patch counts isolate one cause.','Yes, a runner and seed differ only in name.','The record contains several differences and cannot isolate their effects.','Look for other ways these two groups differ.'));
  },[[0,0],[0,1],[1,1],[1,0]]);

 const days=(ask,n,why)=>count(ask,n,'days',why,'Use the stated daily records, including both endpoints of a closed window.');
 const dayQ=(ask,n,why)=>count(ask,n,'day number',why,'Find the first and last dates consistent with the record.');
 const season='A calendar cell represents one whole day. Square-ended colored bars include the start and end date. The overlap is the number of days shared by both windows. A shared day is an opportunity for a visit, not evidence of pollen delivery. ';
 const hoursNote='Visits per recorded hour divide the visit count by the hours covered. No observation time means the rate is unknown. These descriptive rates cannot remove differences in weather, visibility or the times of day covered. ';
 const rate=(ask,n,why)=>N(ask,n,'visits per hour',why,'Match the numerator with the hours in the same record.');
 const startQ=i=>Q(i,'What limits the onset claim?', 'The first recorded flower may follow an unobserved opening.','An empty entry always means no flowers.','First recorded and true first dates must match.','A gap leaves several possible dates for onset.','Check for days without records.');
 function bloom(p,s=1){
   return group(0,0,repeat(6,j=>group(0,0,ellipse(0,-20,10,21,hues[1],hues[0]),1,60*j+5*p))+
      disk([0,0],14,A,K)+repeat(6,j=>group(0,0,disk([0,-8],2,W,'none'),1,60*j)),s);
 }
 function calendar(y,vals,p){
   return vals.map((v,d)=>{
     const x=58+58*d;
     let icon=v===0?seg([x-12,y],[x+12,y],B,4):v===1?group(x,y,bloom(p,.48)):label(x,y+10,'?',V,30);
     return rect(x-25,y-32,50,64,10,K,v===2?V:v?A:D,2)+icon+label(x,y+66,d+1,B,23);
   }).join('');
 }
 const daily=[[0,0,1,1,1,1,1,1,1,1],[0,0,2,2,1,1,1,1,1,1],[0,0,2,2,2,2,1,1,1,1]];
 install(61,'The first recorded flower','Distinguish phenology from a first sighting and bound an onset date when calendar entries are missing.',
  'Each square represents one recorded day.|A gap appears before the first flower.|Compare the earliest and latest possibilities.|Which dates could the gap conceal?',
  ['What is phenology concerned with?', 'Timing of recurring seasonal events','Number of chromosomes per cell','Anther size alone','Phenology describes when events such as flowering occur.','Find the variable on the calendar.'],
  ['Does a missing entry mean a flower was absent?', 'No, that day is unknown.','Yes, absence is always implied.','Yes, a gap confirms a later opening.','Missing records carry no definite observation.','Compare a dash with a question mark.'],
  ctrl('sheet','Calendar','A','B','C'),ctrl('lens','Reading','Recorded first','Possible range'),
  album+'The illustrated flowering period begins on one day and continues through the page. A dash is a confirmed absence, a question mark a missing day and a flower a confirmed presence. The earliest possible start follows the last confirmed absence.',
  'Compare a complete calendar with one containing gaps. Read the first confirmed presence, then find the widest compatible onset window.',
  (a,b,p)=>{
    const sheet=daily[a],k=sheet.indexOf(1)+1,lo=sheet.lastIndexOf(0)+2;
    const g=calendar(122,sheet,p)+beam(58+58*((b?lo:k)-1)-20,223,40+58*(b?k-lo:0),p,b?A:T)+
      label(320,278,b?'Days '+lo+' to '+k:'Day '+k,W,27);
    return device('Calendar '+abc(a)+'   ·   opening dates',g,b?'Possible first date':'First confirmed flower',rows([['Calendar',abc(a)],['Layer',b?'Possible range':'Confirmed'],['Daily key',sheet.map(v=>['−','Flower','?'][v]).join(' ')],['First recorded',k],['Earliest possible',b?lo:'Hidden'],['Latest possible',b?k:'Hidden']]));
  },
  [dayQ('A flower is absent through day 4. Day 5 is missing. Day 6 shows a flower. Earliest possible opening day?',5,'The gap begins the day after the last confirmed absence.'),startQ(1)],
  i=>{
    const n=i+20,k=i%4+2;
    return work('A calendar records no open flowers through day '+n+' and the first confirmed flower on day '+(n+k)+'. The intervening dates are missing. Once open, a flower persists through the page.',
      dayQ('Earliest compatible opening date?',n+1,'It could have opened on the first missing day.'),startQ(i));
  },
  i=>{
    const n=i+32,k=2+i%4,d=i%2?k+1:k;
    return work('A has no flowers through day '+n+' and a first confirmed open flower on day '+(n+k)+'. B has a fully documented opening on day '+(n+d)+'. A has no intermediate entries. Both displays persist once open.',
      dayQ('Latest possible opening date for A?',n+k,'A flower was already present at this confirmed date.'),
      Q(i,'Must A have opened strictly earlier than B?',d>k?'Yes, even the latest possible date for A is earlier.':'No, the true dates could coincide.',d>k?'No, the true dates could coincide.':'Yes, all possible A dates are earlier.','B must have opened before A.','A strict order is established only when there is no date shared by the possibilities.','Compare the latest date for A with B.'));
  },[[0,0],[1,0],[1,1],[2,1]]);

 const flowers=[[2,5],[3,7],[6,9]],insects=[[1,2],[5,8],[8,10]];
 const common=([a,b],[u,v])=>Math.max(0,Math.min(b,v)-Math.max(a,u)+1);
 function windows(f,v,p,marked=true){
   const n=common(f,v);
   let g=repeat(10,j=>{
     const x=131+j*50,h=j+1;
     return rect(x-22,94,44,149,6,marked&&h>=f[0]&&h<=f[1]&&h>=v[0]&&h<=v[1]?'#705936':K,D,1.5)+label(x,278,h,B,23);
   });
   [f,v].forEach(([a,b],j)=>{
      const x=131+50*(a-1),y=131+j*75,w=42+50*(b-a),c=j?T:A;
      g+=rect(x-21,y-13,w,26,4,j?teal:hues[1],c,3)+pin([x+p*(w-42),y],W);
   });
   return g+group(59,132,bloom(p,.72))+visitor(56,208,p,.52)+(n?seg([112+50*(Math.max(f[0],v[0])-1),75],[100+50*Math.min(f[1],v[1]),75],W,4):'');
 }
 const overlapQ=i=>Q(i,'What can an overlap day establish?', 'Both timing windows include that day.','A pollen grain definitely arrived.','A seed definitely matured.','Shared time is an opportunity. It gives no observation of the interaction itself.','Check what is actually dated.');
 install(62,'Two windows on one calendar','Count shared days using both endpoints and distinguish overlap from observed pollination.',
  'A flower marks the upper row.|An insect marks the lower row.|Compare their first and last days.|Does a shared day prove a visit?',
  ['Both intervals include the same final day. Does that day count?', 'Yes, both calendars include their endpoints.','No, all final dates are discarded.','No, one date can never overlap.','The intervals are inclusive on this calendar.','Look at which squares the bars cover.'],
  ['Does sharing a calendar guarantee contact?', 'No, timing gives an opportunity.','Yes, any shared day proves pollen deposition.','Yes, one day proves a seed formed.','Timing cannot establish shared location or interaction.','Check for a recorded visit.'],
  ctrl('flower','Flower window','2 to 5','3 to 7','6 to 9'),ctrl('insect','Visitor window','1 to 2','5 to 8','8 to 10'),
  album+season+'The upper row shows flowering and the lower shows insect activity. A gold background marks a common day.',
  'Compare windows that just touch with windows that do not overlap. Then find a pair sharing multiple days.',
  (a,b,p)=>{
    const f=flowers[a],v=insects[b],n=common(f,v);
    return device('Calendar   ·   shared days',windows(f,v,p),'Days in common    '+n,rows([['Flowers',f.join(' to ')],['Visitors',v.join(' to ')],['Shared days',n],['Interaction','Not recorded']]));
  },
  [days('Flowering is on days 3 through 7. Activity is on days 7 through 9. Days in common?',1,'Both include day seven.'),overlapQ(1)],
  i=>{
    const n=11+i,k=2+i%4;
    return work('Flowers are open on days '+n+' through '+(n+k+3)+'. Insect activity spans days '+(n+4)+' through '+(n+10)+'. Both endpoints count.',
      days('Number of days in common?',k,'Count from the later start through the earlier finish.'),dayQ('First shared day?',n+4,'The later start is the first common day.'),overlapQ(i));
  },
  i=>{
    const n=i+10,k=i%4;
    return work('Both seasons have flowers on days '+n+' to '+(n+6)+'. Visitors are active on days '+(n+3)+' to '+(n+8)+' in the earlier season and '+(n+5+k)+' to '+(n+10+k)+' in the later one. Endpoints count.',
      days('How many shared days in the later season?',Math.max(0,2-k),'Count from the later arrival through the last flower day, using zero if the arrival comes after it.'),
      dayQ('Last shared date in the earlier season?',n+6,'The earlier season has visitors after the last flower day.'),
      Q(i,'Does the change establish a decline in fertilization?', 'No, fertilization was not recorded.','Yes, the decline equals the lost overlap days.','Yes, each shared date guarantees a seed.','A timing comparison alone does not count fusions.','Look for the measured outcome.'));
  },[[0,0],[0,1],[0,2],[2,2]]);

 const effort=[[6,2],[9,3],[8,4],[0,0]];
 const effortQ=i=>Q(i,'Why can the visit total alone mislead?', 'The observation hours may differ.','More hours guarantee a higher hourly rate.','A visit total already measures visits per hour.','An unequal time denominator can change a count even at the same rate.','Compare the number of recorded hours.');
 function timecard(n,h,p){
   let g=repeat(4,j=>rect(34+j*81,111,71,121,8,j<h?deep:K,j<h?T:D,2)+label(69+j*81,264,j+1,j<h?W:B,22));
   if(h)g+=repeat(n,j=>visitor(68+81*(j%h),140+34*Math.floor(j/h),p,.28));
   return g+beam(35,84,Math.max(0,81*h-11),p);
 }
 install(63,'The missing hours','Compare visit totals at unequal observation effort and distinguish an unknown rate from zero visits per hour.',
  'Each column represents one recorded hour.|The second page has more visits.|Compare the hours behind both numbers.|What if no hours were recorded?',
  ['Can unequal observation time change the recorded total?', 'Yes, totals depend on coverage.','No, hours never affect what is seen.','No, every insect visits exactly once.','A longer record can contain more visits even at the same hourly rate.','Check the time covered.'],
  ['A blank recording covers no hours. What is its hourly rate?', 'Unknown','Zero visits per hour','Exactly one visit per hour','Without recorded time there is no denominator for a rate.','Distinguish no observations from an observed zero.'],
  ctrl('entry','Archive page','A','B','C','D'),ctrl('scale','Readout','Total','Hourly rate'),
  album+hoursNote+'Each lit column is an observed hour and each insect symbol a visit. Dark columns do not contribute observation time. The fictional visits are evenly distributed across the recorded hours.',
  'Compare totals on two pages with equal rates. Switch to the hourly readout and inspect the blank page separately.',
  (a,b,p)=>{
    const [n,h]=effort[a],r=h?n/h:'Unknown';
    return device('Page '+['A','B','C','D'][a]+'   ·   recorded hours',timecard(n,h,p)+info(487,[['Hours',h],[b?'Per hour':'Visits',b?r:n]]),
       b?'Visits per observed hour':'Visits in the archive',rows([['Page',['A','B','C','D'][a]],['Mode',b?'Rate':'Count'],['Recorded visits',n],['Hours covered',h],['Hourly rate',b?r:'Hidden']]));
  },
  [rate('A record has nine visits in three hours. Rate per hour?',3,'Divide the total by the time covered.'),
   Q(1,'A separate album shows zero visits in four monitored hours. How does its rate differ from no observation time?', 'The measured rate is zero. No time would mean unknown.','Both rates are unknown.','Both rates are measured zeros.','Four hours supply a valid denominator.','Compare an observed absence with a blank page.')],
  i=>{
    const n=i+2,k=2+i%4;
    return work('An archive contains '+n*k+' flower visits during '+n+' observed hours. A second page lists fewer hours.',
      rate('Recorded visits per hour on the first page?',k,'Divide the visit count by recorded hours.'),
      count('Hours contributing to that rate?',n,'hours','Use the first page only.'),effortQ(i));
  },
  i=>{
    const n=i+3,k=2+i%4,d=1+i%3;
    return work('A has '+(k*n)+' visits in '+n+' recorded hours. B has '+((k+d)*(n+1))+' visits in '+(n+1)+' recorded hours. Weather differs between pages.',
      rate('By how many visits per hour does B exceed A?',d,'Compute the rates independently before subtracting.'),
      count('Total observed hours across the two records?',n+n+1,'hours','Add the separate time denominators.'),
      Q(i,'Can these rates alone isolate the effect of weather?', 'No, the records may also differ in other ways.','Yes, division by hours removes every other difference.','Yes, any difference proves a weather effect.','A rate adjusts exposure time only.','Check which differences the division addressed.'));
  },[[0,0],[1,0],[1,1],[3,1]]);

 const seasons=[[[2,6],[3,7],8,4,'Calm'],[[2,6],[5,9],4,2,'Wet'],[[3,7],[7,10],3,1,'Windy']];
 const mismatchQ=i=>Q(i,'Which conclusion remains unsupported?', 'The timing change caused a decline in fertilization.','Visit totals are recorded separately from timing.','Hours of coverage can affect visit counts.','The archive has observational timing and visits, with no direct fertilization record or isolated cause.','Check whether the biological outcome was observed.');
 install(64,'A claim across three seasons','Evaluate a seasonal mismatch claim against overlap, exposure-adjusted visits, weather differences and missing reproductive evidence.',
  'Compare the calendars across three seasons.|The totals and weather both change.|Now account for the recorded hours.|Which claim goes beyond these observations?',
  ['Would fewer visits in a shorter record prove declining activity?', 'No, the time denominator matters.','Yes, any lower count is proof.','Yes, weather cannot affect activity.','The count alone does not separate time covered from activity.','Compare the hours before drawing a conclusion.'],
  ['Could less overlap accompany a higher observed visit rate?', 'Yes, those summaries describe different things.','No, each day has exactly one visit.','No, every overlap day guarantees fertilization.','A daily window and an hourly event rate measure different aspects of the record.','Read the units of both quantities.'],
  ctrl('season','Season','A','B','C'),ctrl('view','Evidence','Timing','Visits','Hourly rate'),
  album+season+hoursNote+'The archive contains no seed or fertilization measurements. A changing width of the shared window can indicate a timing difference, but cannot by itself identify the cause or biological consequence.',
  'Compare all three seasons. In the final season inspect the rate after accounting for hours and decide which claims also need evidence of pollen transfer.',
  (a,b,p)=>{
    const [f,v,n,h,weather]=seasons[a],d=common(f,v);
    const g=windows(f,v,p);
    const caption=[d+' shared '+(d===1?'day':'days'),n+' visits in '+h+(h===1?' hour':' hours'),n/h+' visits per hour'][b];
    return device('Season '+abc(a)+'   ·   '+weather+'   ·   '+['Timing','Visits','Rate'][b],g,caption,rows([['Season',abc(a)],['Reading',['Timing','Visits','Rate'][b]],['Weather',weather],['Flowers',f.join(' to ')],['Visitors',v.join(' to ')],['Days shared',d],['Visits',n],['Hours',h],['Visits per hour',b===2?n/h:'Hidden']]));
  },
  [rate('A has eight visits in four hours. B has four visits in two hours. What is B’s observed rate?',2,'The totals differ but the rates agree.'),
   {...mismatchQ(1),ask:'The record covers only timing and visits. Which conclusion remains unsupported?'}],
  i=>{
    const n=i+12,k=2+i%4,h=2+i%3,delay=3+i%4;
    return work('An earlier season had five days of overlap. In a later season, flowers are open on days '+n+' to '+(n+6)+' and visitors are active from day '+(n+delay)+' through '+(n+10)+'. Endpoints count. The later record shows '+(k*h)+' visits over '+h+' hours with different weather.',
      days('How many days of overlap in the later season?',7-delay,'Count from the first shared day through the final flower day.'),
      dayQ('First shared day in the later season?',n+delay,'Use the later of the two starts.'),
      rate('Later visit rate?',k,'Divide the later visits by the corresponding recorded hours.'),mismatchQ(i));
  },
  i=>{
    const n=i+3,k=2+i%4,m=k+(i%2),h=2+i%3;
    return work('A, B and C have '+(h+4)+', '+(h+2)+' and '+h+' shared days, in that order. Their visit counts are '+textValues([k*(n+4),k*(n+2),m*n])+' over '+textValues([n+4,n+2,n])+' recorded hours respectively. Weather differs and no fertilization data are available.',
      rate('Visit rate in C?',m,'Use the final count and final time.'),
      count('Total observation time across the three seasons?',3*n+6,'hours','Add the three time records.'),
      Q(i,'How does C compare with A after accounting for hours?',m===k?'Equal hourly rates despite reduced overlap':'Higher hourly rate in C despite reduced overlap',m===k?'Higher hourly rate in C despite reduced overlap':'Equal hourly rates despite reduced overlap','Lower hourly rate in C','Compute each rate separately. Shorter overlap need not imply a lower recorded rate.','Check each visit count against its own hours.'),mismatchQ(i));
  },[[0,0],[1,1],[2,2],[0,2]]);
})(typeof window==='undefined'?globalThis:window);
