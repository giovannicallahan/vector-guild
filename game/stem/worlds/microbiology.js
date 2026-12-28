/* Microbiology · U04-P04. Finite examples use synthetic data. Every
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
 const frame=[[0,0],[1,0],[1,1],[2,2]];
 function install(code,title,goal,cues,predict,reason,u,v,note,task,visual,guide,transfer,advanced,sequence=frame){
   const id='U04-P04-C0'+String(code)[0]+'-'+(code%10===4?'CAP':'T0'+code%10);
   const controls=[u,v],lines=cues.split('|');
   const pairs=vals=>controls.map(c=>Number.isInteger(vals?.[c.id])&&c.options[vals[c.id]]!==undefined?vals[c.id]:0);
   const trials=sequence.slice(1).map(([a,b])=>({values:{[u.id]:a,[v.id]:b},label:u.label+' · '+u.options[a]+' / '+v.label+' · '+v.options[b]}));
   const base='micro'+code;
   const panel='<defs><radialGradient id="'+base+'" cx="22%" cy="21%" r="92%"><stop stop-color="#113f49"/><stop offset=".65" stop-color="#111e37"/><stop offset="1" stop-color="#050e24"/></radialGradient></defs>'+
     path('M0 0H640V360H0Z',K,1,'url(#'+base+')')+
     '<g opacity=".44">'+repeat(29,i=>disk([5+(193*i)%624,60+(137*i)%231],i%5===0?2:1,B,'none'))+'</g>'+
     seg([23,53],[617,53],D,2)+seg([23,303],[617,303],D,2);
   const index=i=>Number.isSafeInteger(i)&&i>=0?i%180:0;
   bank[id]={id,city:id,title,goal,subject:'Microbiology',lines,controls,trials,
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
 const slab=(x,y,w,h,color=K,s=D)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="'+color+'" stroke="'+s+'" stroke-width="2"/>';
 const oval=(x,y,rx,ry,c,w=4)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';

 const format=x=>Math.abs(x)<1e-10?'0':String(+x.toPrecision(6)).replace('-','−');
 const rows=items=>items.map(([s,n])=>[s,typeof n==='number'?format(n):n]);
 const plot=(f,n,color,width=4,dash='')=>path('M'+xy(f(0))+repeat(n,j=>'L'+xy(f((j+1)/n))),color,width,'none',dash);

 const sign=n=>n>0?'+'+format(n):format(n);
 const transferSign=i=>(i%2?-1:1);
 function arrow(x,y,u,v,c=T,width=5){
   const norm=Math.hypot(u,v);
   if(norm<1)return disk([x,y],6,K,c,3);
   const dx=u/norm,dy=v/norm,h=Math.min(14,norm*.5),a=x+u,b=y+v;
   return seg([x,y],[a-h*dx,b-h*dy],c,width)+path('M'+xy([a,b])+'L'+xy([a-h*dx-h*dy*.55,b-h*dy+h*dx*.55])+'L'+xy([a-h*dx+h*dy*.55,b-h*dy-h*dx*.55])+'Z',c,1,c);
 }


 const binary=(i,ask,ok,why,clue)=>Q(i,ask,ok?'Yes':'No',ok?'No':'Yes','There is too little information.',why,clue);
 const lengthQ=(ask,n,why,clue)=>N(ask,n,'µm',why,clue);
 const cells=(ask,n,why,clue)=>N(ask,n,'cells',why,clue);
 const textValues=xs=>xs.map(format).join(', ');
 const mean=xs=>sum(xs)/xs.length;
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
 const marks=(ask,n,why,clue)=>N(ask,n,'marks',why,clue);
 const pct=(ask,n,why,clue)=>N(ask,n,'%',why,clue);
 const nm=(ask,n,why,clue)=>N(ask,n,'nm',why,clue);
 const illustrations='The atlas contains original illustrations. Its colors, shapes and tally marks are a visual key. They do not identify real organisms. ';
 const archive='The gallery uses fictional aggregate counts and supplied category labels. ';
 const sweep=(x,y,h,p)=>seg([x,y],[x,y+h],W,2,'4 6')+disk([x,y+h*p],4,A,K);
 function rose(x,y,r,p=1,detail=true){
   const polar=(a,q)=>[q*Math.cos(a),q*Math.sin(a)];
   return group(x,y,disk([0,0],80,'#164961',T,3)+disk([0,0],72,'#1f3557',B,2)+
     (detail?repeat(24,j=>{
       const angle=j*Math.PI/12;
       return seg(polar(angle,25),polar(angle,55),j%3?B:A,2)+disk(polar(angle,63),3,T,K,1);
     }):'')+disk([0,0],16,teal,T,3)+disk([-3,-4],6,W,K),r/80,p*13);
 }
 function tile(x,y,j,k=1){
   const g=[disk([0,0],17,teal,T,3)+disk([-3,-4],5,W,'none'),
    rect(-12,-12,24,24,5,purple,V,3)+seg([-7,0],[7,0],V,3),
    path('M0 -18L17 12H-17Z',A,3,'#584329')+disk([0,2],3,A,'none')][j];
   return group(x,y,g,k);
 }
 function ticket(x,y,col,words){
   return rect(x-75,y-27,150,54,10,'#132840',col)+label(x,y+8,words,col,23);
 }
 const fieldName=i=>'ABC'[i];

 // Invisible worlds. Display changes reveal or enlarge existing illustrations.
 install(11,'The tiny mural','Read calibrated length and express the same observation in micrometers or nanometers.',
  'A tiny world fills the gallery.|Find the ruler below the illustration.|Watch the whole picture grow together.|Which length stays the same?',
  ['An image and its scale bar both double. What happens to the inferred real width?', 'It stays fixed.','It doubles.','It halves.','The ratio of displayed widths stays the same.','Compare the object with its own ruler.'],
  ['A micrometer contains how many nanometers?', 'One thousand','One hundred','One million','A micrometer is a millionth of a meter. A nanometer is a billionth.','Compare the two prefixes.'],
  ctrl('plate','Mural','A','B','C'),rangeControl('scale','Display size','Original','One and a half times','Double'),
  illustrations+'The cyan bar represents one micrometer (µm), equal to 1,000 nanometers (nm). Width in micrometers equals the amber span divided by the cyan span. The decorative ribs have no individual scale claims.',
  'Enlarge one mural and compare its span with the bar. Switch murals and find a different real width.',
  (a,b,p)=>{
    const bar=26+13*b,span=bar*(a+1);
    const g=rose(181,175,span/2,p)+beam(181-span/2,82,span,p,A)+beam(181-bar/2,267,bar,p)+label(181,296,'1 µm',T,21);
    return device('Illustrated mural   '+fieldName(a),g+info(481,[['Mural span',span],['Bar span',bar]]),
      'Width   '+(a+1)+' µm    ·    '+(a+1)*1000+' nm',rows([['Mural',fieldName(a)],['Drawing span',span],['Bar span',bar],['Width (µm)',a+1],['Width (nm)',1000*(a+1)]]));
  },
  [nm('The picture spans twice the length of a 1 µm scale bar. Inferred width in nanometers?',2000,'Two micrometers contain two thousand nanometers.','First find the number of bar lengths.'),
   Q(1,'Can a full-screen picture establish a physical width on its own?', 'No, a physical scale is missing.','Yes, the screen width is the real width.','Yes, a sharp edge fixes the length.','A display can be resized freely.','Find the reference distance.')],
  i=>{
    const w=i+8,k=[10,20,25][i%3];
    return work('On one illustration a mark spans '+w+' grid units and its 1 µm bar spans '+k+' grid units.',
      nm('Width in nanometers?',1000*w/k,'Divide the measured spans and convert the micrometer result.','Use one thousand nanometers per micrometer.'),
      Q(i,'What remains valid if the image and bar enlarge together?', 'The inferred real width','The original pixel count','The original screen area','Only the common scale factor cancels in the ratio.','Compare both lengths in one view.'));
  },
  i=>{
    const n=2*i+25,y=2*n+i%3-1;
    return work('Picture A shows a '+n+' unit span beside a 20-unit bar labeled 2 µm. Picture B shows '+y+' units beside a 20-unit bar labeled 1 µm.',
      nm('Physical width of B?',50*y,'Each unit in B is one twentieth of a micrometer.','Use the bar on B.'),
      binary(i,'Are both inferred widths exactly equal?',y===2*n,'A grid unit in A represents double the length of one in B.','Calibrate each span separately.'));
  },[[0,0],[0,1],[0,2],[2,2]]);

 const decision=(i,ok)=>Q(i,'How should the gap be described under this rule?',ok?'Resolved in the source':'Unresolved in the source',ok?'Unresolved in the source':'Resolved in the source','Resolved solely because the image is enlarged','The stipulated source rule distinguishes gaps at or above the cutoff. Display size alone cannot restore absent information.','Compare the gap and the source cutoff in the same units.');
 install(12,'One glow or two','Distinguish enlargement of an image from the separation of details in its source.',
  'A drawing shows two neighboring lights.|Their shapes merge on one record.|A larger print fills the wall.|Does the print reveal another detail?',
  ['A source merged two marks into one spot. Enlarging that same record alone will…','enlarge the merged spot.','restore the two original positions exactly.','establish the distance between them.','Display scaling leaves missing source information unresolved.','Consider what the source actually recorded.'],
  ['Which term concerns distinguishing two close features?', 'Resolution','Magnification alone','Frame color','Resolution concerns separation of detail.','Ask whether one or two features are distinguishable.'],
  ctrl('panel','Source panel','A','B','C'),ctrl('zoom','Print size','Original','Larger','Largest'),
  illustrations+'The curator supplies three fictional records. Each represents two source marks. The display rule renders one joined glow below 200 nm separation and distinct outlines at or above it. This threshold is an illustration convention. It gives no specification for an actual instrument.',
  'Compare two print sizes of a merged record. Change the source panel and inspect a gap exactly at the stated boundary.',
  (a,b,p)=>{
    const d=100*(a+1),scale=1+.3*b,separate=d>=200;
    const glow=x=>disk([x,0],31,'#15475e',B)+disk([x,0],22,teal,T,3)+disk([x,0],13+2*p,T,W);
    const g=group(181,174,separate?glow(-d*.22)+glow(d*.22):ellipse(0,0,53,31,'#15475e',B)+ellipse(0,0,41,23,teal,T,3)+ellipse(0,0,28+3*p,14,T,W),scale)+
      beam(92,265,178,p,B);
    return device('Source   '+fieldName(a)+'    ·    Print   '+(b+1),g+info(487,[['Source gap',d+' nm'],['Outlines',separate?2:1]]),
      'Source cutoff   200 nm',rows([['Panel',fieldName(a)],['Print',b+1],['Gap (nm)',d],['Cutoff (nm)',200],['Distinct outlines',separate?2:1]]));
  },
  [nm('A record can distinguish gaps of 200 nm or more. How far below that boundary is a 140 nm gap?',60,'Subtract the gap from the boundary.','Keep the same unit.'),
   Q(1,'What does one unresolved spot establish?', 'The source does not separate the details.','Only one object could be present.','Any two objects must be identical.','Several objects can merge in projection.','Separate what is seen from what may exist.')],
  i=>{
    const n=i+100,g=n+(i%3-1)*10;
    return work('A booklet gives an inclusive cutoff of '+n+' nm. A labeled pair is separated by '+g+' nm. The poster enlarges the source fourfold.',
      nm('Signed margin above the cutoff?',g-n,'The poster preserves the source information. Subtract the cutoff from the gap.','Ignore the poster enlargement.'),decision(i,g>=n),nm('How wide would two such gaps be together in original distance units?',2*g,'Add two equal physical gaps.','Use the gap value twice.'));
  },
  i=>{
    const n=200+i,g=n+10*(i%3-1);
    return work('A fictional source separates gaps of at least '+n+' nm. The archive caption gives the gap as '+format(g/1000)+' µm.',
      nm('Signed margin, gap minus cutoff?',g-n,'Convert the caption to nanometers, then subtract the cutoff.','Multiply micrometers by a thousand.'),
      decision(i,g>=n),nm('Gap from the caption in nanometers?',g,'Length labels can be rewritten in either unit.','Use the micrometer conversion.'));
  });

 const windows=ctrl('view','Visible panels','West column','East column','All panels');
 const landscape=[1,2,4,2,3,3,1,3,4];
 function landscapeView(a,b,p){
   const counts=landscape.map((v,j)=>a===0?v:a===1?landscape[8-j]:j%3+1);
   const visible=range(9).filter(j=>b===2||j%3===2*b),n=sum(visible.map(j=>counts[j]));
   const g=repeat(9,j=>{
      const x=40+(j%3)*103,y=80+Math.floor(j/3)*71;
      return rect(x,y,95,65,9,visible.includes(j)?marine:K,D)+
       (visible.includes(j)?repeat(counts[j],k=>tile(x+26+40*(k%2),y+18+28*Math.floor(k/2),(j+k)%3,.58)):
          repeat(3,k=>seg([x+13+20*k,y+56],[x+36+20*k,y+9],D,3)));
   })+sweep(35+313*p,77,207,p);
   return {g,n,seen:visible.length,total:sum(counts)};
 }
 install(13,'The gallery shutters','Reveal different fields in one illustrated landscape and distinguish missing views from empty fields.',
  'Shutters cover part of a landscape.|One opening reveals only a few symbols.|Another opening tells a different story.|Can either view represent the entire mural?',
  ['A covered panel contains no visible symbols. How many must it actually contain?', 'Its count is unknown.','Exactly zero','Exactly the visible average','Covered panels provide no direct count.','Distinguish unseen from empty.'],
  ['One side of a drawing has more symbols per panel. What can this affect?', 'The impression given by a partial view','The size of the whole drawing','The actual symbol locations when the shutter opens','Different partial views can give different impressions.','Compare the shown regions.'],
  ctrl('wall','Mural','A','B','C'),windows,
  illustrations+'All nine fields have the same area. Shutters change which panels you see. A round, square or triangular symbol contributes one mark. Compare the mean count per visible panel with the complete illustrated record. This is a visibility exercise on a fixed picture.',
  'Reveal west and east separately before opening the whole picture. Compare the average counts under the three views.',
  (a,b,p)=>{
    const {g,n,seen}=landscapeView(a,b,p);
    return device('Mural   '+fieldName(a)+'    ·    '+windows.options[b],g+info(490,[['Visible marks',n],['Per panel',format(n/seen)]]),
      seen+' of 9 panels visible',rows([['Mural',fieldName(a)],['Window',windows.options[b]],['Panels visible',seen],['Visible marks',n],['Marks per visible panel',n/seen],['Covered panels',9-seen]]));
  },
  [marks('Three visible panels have 1, 2 and 3 marks. What is the visible count?',6,'Add only the marks that are shown.','Do not invent hidden counts.'),
   Q(1,'A partial view has more marks per field than the complete mural. Which claim is justified?', 'That view overstates the whole-mural average.','The mural gained new marks.','The hidden fields were all empty.','A fixed collection can have unequal local densities.','Compare the denominators as well as the totals.')],
  i=>{
    const n=i+5,k=i%4+2;
    return work('A gallery panel shows '+n+' marks. A neighboring panel shows '+(n+k)+'. A third equally sized panel is covered completely.',
      marks('How many marks are confirmed across the two visible panels?',2*n+k,'The visible total is the sum of the two stated counts.','Exclude the unknown panel.'),
      Q(i,'Can the complete three-panel count be recovered exactly?', 'No, the hidden count is unknown.','Yes, assign it the average.','Yes, a closed panel means zero.','Different hidden counts fit the same visible record.','Look for direct information about the third panel.'));
  },
  i=>{
    const n=i+4,h=2+i%4;
    return work('A full illustration has '+3*n+' marks in three equal panels. The one panel featured in a caption shows '+(n+h)+'.',
      marks('How far above the whole-picture mean is that panel?',h,'Divide the total by three and subtract from the featured count.','Compare per-panel values.'),
      marks('Total marks in both other panels?',2*n-h,'The complete total includes the highlighted panel.','Remove that panel once.'),
      Q(i,'Does the featured view establish the same density throughout?', 'No, the full average differs.','Yes, every panel has equal area.','Yes, illustrations cannot vary in space.','Equal area does not guarantee equal density.','Separate area from mark count.'));
  },[[0,2],[0,0],[0,1],[0,2]]);

 const supportQ=(i,k)=>Q(i,'Which claim is supported by the source record?',k?'Separate outlines are supported.':'The details cannot be separated in this record.',k?'Only an unresolved spot is supported.':'The added details prove two separate objects.','The artist’s colors are measured properties.','Use only supplied source information to evaluate what is resolved. Artistic additions cannot recover missing evidence.','Check the source gap and cutoff without relying on the decorative layer.');
 install(14,'What the artist added','Distinguish source evidence from a decorative reconstruction using the scale and resolution caption.',
  'A curator displays the original record.|An artist adds color and texture.|The caption keeps its original scale.|Which details does the source actually support?',
  ['A drawing gains green shading after publication. Does that establish a measured green color?', 'No, the shade was added by an artist.','Yes, every display color is measured.','Yes, if the image has a scale bar.','A physical scale does not establish color provenance.','Check who supplied the color.'],
  ['A scale bar and an illustrative texture coexist. Which can support a width calculation?', 'The calibrated bar','The artistic texture alone','The gallery lighting','A calibrated length links drawn spans with physical units.','Find an assigned distance.'],
  ctrl('sheet','Source record','A','B','C'),ctrl('layer','Gallery layer','Original','Tinted','Decorated'),
  'The source panel uses a fictional cutoff of 300 nm inclusive. White rings mark source outlines. A curator can switch on tint and decorative rays. The scale caption and the number of source outlines stay fixed across those layers. The artist adds no new measurements.',
  'Inspect an unresolved source through multiple layers. Compare it to a resolved source with the same artistic treatment.',
  (a,b,p)=>{
    const d=200+100*a,n=a?2:1;
    const g=repeat(n,j=>{
       const x=n===1?180:180+(j?1:-1)*(a===1?68:91),r=n===1?72:53;
       return disk([x,173],r,b?teal:marine,W,4)+(b===2?rose(x,173,r*.86,p):disk([x,173],r*.55,b?T:B,'none'));
    })+sweep(39+295*p,90,166,p);
    return device('Source   '+fieldName(a)+'    ·    '+['Original','Tinted','Decorated'][b],g+info(487,[['Gap label',d+' nm'],['Source outlines',n]]),
      b?'Artist layer active':'Source record',rows([['Record',fieldName(a)],['Gap (nm)',d],['Cutoff (nm)',300],['Source outlines',n],['Layer',['Original','Tinted','Decorated'][b]],['Measured color supplied?','No']]));
  },
  [nm('Captioned gap 0.25 µm. Express it in nanometers.',250,'One micrometer represents a thousand nanometers.','Use a common unit.'),
   Q(1,'A 250 nm gap is below a 300 nm cutoff. The artist drew two rays. What follows?', 'The rays do not establish two resolved outlines.','The cutoff changed to 250 nm.','The source now proves the presence of two particles.','Decoration does not change what the source separated.','Return to the original record.')],
  i=>{
    const w=i+12,b=10,h=100*w+(i%3-1)*20;
    return work('A source records a gap of '+w+' drawing units. A 1 µm bar spans '+b+' units. The inclusive cutoff is '+h+' nm. The colored ridges were added later.',
      nm('Real gap represented by the drawing?',100*w,'Convert one bar length to nanometers before scaling.','Use the given span ratio.'),supportQ(i,100*w>=h));
  },
  i=>{
    const n=i+35,h=n+(i%2?1:-1);
    return work('The same artist enlarged the cell and the scale bar. The gap now spans '+2*n+' units, the 1 µm bar spans 100 units, and the source requires at least '+20*h+' nm separation. The display also has an invented color overlay.',
      nm('Physical gap?',20*n,'Use the scaled bar in the same view.','Both displayed lengths have changed together.'),
      supportQ(i,n>=h),Q(i,'What claim must remain separate from the source measurement?','The overlay represents actual color.','The image includes a bar.','The source has a resolution convention.','The overlay was added for illustration.','Separate the caption from the artwork.'));
  },[[0,0],[0,1],[0,2],[2,2]]);


 // Diversity. These are supplied exhibit labels, not biological identifications.
 const domains=['Bacteria','Archaea','Eukarya'];
 const landscapes=['Ocean','Soil','Fresh water'];
 const plain='Many microbes are harmless. Microorganisms have diverse roles in ecosystems. A broad gallery category does not imply a harmful effect. ';
 function gallerySky(x,y,k,p){
   const colors=['#15517a','#6b5142','#166354'];
   const background=rect(x,y,315,196,13,'#13223d',D);
   const water=repeat(5,j=>path('M'+(x+8)+' '+(y+96+j*18)+'q40 -12 76 0t75 0t75 0t74 0',j%2?B:T,2));
   const hills=path('M'+(x+7)+' '+(y+87)+'l67 -38 35 13 64 -35 79 23 56 37Z',D,2,'#1d3d50');
   const soil=repeat(6,j=>path('M'+(x+8)+' '+(y+94+j*15)+'l52 3 64 -6 51 5 46 -3 85 2',j%2?A:B,2));
   return background+disk([x+230+12*p,y+44],23,k===1?A:V,K)+hills+rect(x+5,y+84,305,105,7,colors[k],D)+(k===1?soil:water);
 }
 const roles=['Recycling','Light use','Other roles'];
 const roleQ=(i,k)=>Q(i,'Which exhibit label describes this role?',roles[k],...roles.filter((_,j)=>j!==k),'In this gallery Recycling covers return of nutrients. Light use covers a contribution to photosynthesis. Other roles are explicitly outside both labels.','Read the stated contribution on the card.');
 const roleText=['return of nutrients from organic remains','photosynthesis using light energy','a role explicitly outside recycling and light use'];
 install(21,'Bacteria in the gallery','Read a role summary about bacteria without assigning the same function to every member.',
  'This wall groups cards labeled bacteria.|One set shows nutrients returning.|Another highlights energy from sunlight.|Can one job describe the entire gallery?',
  ['Does the label Bacteria by itself establish a harmful role?', 'No, many bacteria are harmless.','Yes, the category means harmful.','Yes, if the gallery shows many cards.','A broad group label alone does not specify an effect.','Distinguish a category from a role.'],
  ['Why show several roles within one category?', 'Members can contribute in different ways.','Every card must refer to the same individual.','The same role must cover every member.','Some bacteria contribute to photosynthesis and others participate in decomposition.','Look for different contributions under the same heading.'],
  ctrl('page','Gallery page','A','B','C'),ctrl('label','Role tag',...roles),
  archive+plain+'Each Bacteria card has one primary exhibit tag. Circles mean nutrient recycling, squares mean light use and triangles stand for various other roles. These exclusive tags simplify a much richer set of real contributions.',
  'Compare primary roles on one page. Keep a role highlighted while changing the page and check whether its share stays fixed.',
  (a,b,p)=>{
    const counts=[[6,4,2],[3,4,5],[4,6,2]][a];
    const g=repeat(12,j=>{
      const k=j<counts[0]?0:j<counts[0]+counts[1]?1:2,x=70+j%4*77,y=112+Math.floor(j/4)*66;
      return rect(x-31,y-27,62,54,9,k===b?marine:K,k===b?A:D)+tile(x,y,k,k===b?1+.15*p:.65);
    });
    return device('Bacteria   ·   page '+fieldName(a),g+info(495,[['Role',roles[b]],['Highlighted',counts[b]]]),
      'Twelve labeled gallery cards',rows([['Page',fieldName(a)],['Primary role',roles[b]],['Highlighted',counts[b]],['Other cards',12-counts[b]],['Total',12]]));
  },
  [Q(1,'Which statement can a page with multiple role tags support?', 'The represented roles differ.','Every bacterium performs every role.','All bacteria are harmful.','The tags describe the pictured examples only.','Limit the claim to what the cards show.'),
   records('Twelve Bacteria cards have one tag each. Five show recycling and two show light use. How many carry other tags?',5,'Five plus two accounts for seven.','Use each card once.')],
  i=>{
    const n=i+6,h=2+i%4,k=i%2;
    return work('A page has '+n+' Bacteria cards. Exactly '+h+' carry the tag for '+roleText[k]+'. Every card has one tag.',
      roleQ(i,k),records('How many cards lack this tag?',n-h,'Remove the tagged subset from the page total.','The question concerns this page only.'));
  },
  i=>{
    const n=i+5,h=i%4+2;
    return work('Two editions of a fictional Bacteria gallery each have '+n+' entries. Exactly '+h+' entries appear in both. The rest are unique to one edition.',
      records('How many distinct entries appear across the editions?',2*n-h,'Each shared entry was counted twice in the sum. Remove one copy.','Subtract the overlap once.'),
      Q(i,'Can the recurring entries establish the role of every bacterium?', 'No, editorial repetition does not establish a universal role.','Yes, a repeated card proves all members are alike.','Yes, any large gallery is complete.','A gallery is a curated selection.','Keep the scope of the evidence in view.'));
  });

 install(22,'Archaea beyond one scene','Explain why an exhibit about unusual environments cannot define an entire domain.',
  'An old poster shows one dramatic landscape.|The archive holds other scenes too.|Find the cards labeled archaea.|How wide is the gallery story?',
  ['A gallery shows Archaea in an ordinary soil illustration. What does it establish about the gallery?', 'It includes an example outside an extreme landscape.','It proves all archaea occupy soil.','It makes Archaea a kind of plant.','Members of this domain are also represented in ordinary environments.','A counterexample can challenge a universal claim.'],
  ['Are Bacteria and Archaea the same category in this gallery?', 'No, they are distinct domains.','Yes, the words are synonyms.','Yes, because either can appear in water.','Both have prokaryotic cell organization, but the domains are distinct.','Check the domain labels rather than the landscape.'],
  ctrl('scene','Landscape',...landscapes),ctrl('edition','Edition','Short','Full'),
  archive+'Archaea is a domain distinct from Bacteria. Archaea occur in ocean, soil and freshwater environments as well as some extreme settings. A violet square represents an already labeled Archaea card. The drawings and counts describe the exhibit alone.',
  'Compare two landscapes in the short edition. Open the full edition and find a landscape missing from the short one.',
  (a,b,p)=>{
    const n=[[2,0,1],[4,3,2]][b][a];
    const g=gallerySky(31,79,a,p)+repeat(n,j=>tile(78+73*j,209+9*Math.sin(j+6*p),1));
    return device('Archaea   ·   '+landscapes[a],g+info(485,[['Edition',b?'Full':'Short'],['Cards',n]]),
      'Included landscapes   '+(b?3:2),rows([['Landscape',landscapes[a]],['Edition',b?'Full':'Short'],['Archaea cards',n],['Landscapes shown',b?3:2]]));
  },
  [Q(1,'A short edition omits soil. Can this prove that Archaea never occur in soil?', 'No, an omitted page gives no such evidence.','Yes, the edition defines the natural world.','Yes, if the ocean page has many cards.','The omission concerns the exhibit.','Check what was counted.'),
   Q(1,'Which statement fits the domain labels?', 'Both groups have prokaryotic organization and belong to distinct domains.','Archaea are all microscopic plants.','Any ocean card must be Bacteria.','A shared broad cell organization does not erase separate domain names.','Read the labels provided.')],
  i=>{
    const n=i+3,m=i%3+2;
    return work('A curated archive has '+n+' Archaea cards from an ocean illustration and '+m+' different Archaea cards from an ordinary soil illustration. Both pages have explicit domain labels.',
      records('Total distinct cards represented?',n+m,'The pages contain different entries.','Count both groups.'),
      Q(i,'Which claim is contradicted by these records?', 'This archive places Archaea only in ocean scenes.','This archive includes ocean and soil scenes.','The two pages use the same domain name.','The soil records provide counterexamples to an ocean-only claim.','Look for one example that rules a statement out.'));
  },
  i=>{
    const n=i+6,h=i%3+1;
    return work('A printed gallery has '+n+' different Archaea entries. A revised page repeats '+(n-h)+' of those and adds '+(h+2)+' entries from a freshwater scene.',
      records('Distinct entries across both editions?',n+h+2,'Add new entries only to the original collection.','Ignore the repeats when counting unique records.'),
      Q(i,'What is the strongest claim supported by these totals?', 'The combined gallery covers more entries.','Natural populations rose by exactly this amount.','The label Archaea excludes freshwater settings.','A change in what is published is not a census of the environment.','Identify what changed in the record.'));
  },[[0,0],[1,0],[1,1],[2,1]]);

 const cards=['Algae','Fungi','Other'];
 install(23,'One cell can have a nucleus','Distinguish the organization of microbial eukaryotes from a claim about the number of cells.',
  'One illustrated cell carries a nucleus.|Nearby cards show other eukaryotic examples.|Look at the gallery labels together.|Must a eukaryote have many cells?',
  ['Can a eukaryotic organism consist of a single cell?', 'Yes, many eukaryotes are unicellular.','No, all are large multicellular organisms.','Only if it lacks any nucleus.','Eukaryotic cell organization and number of cells are different properties.','Read the two labels separately.'],
  ['What does the Eukarya label describe here?', 'The domain of the illustrated organisms','Their exact number of cells','Their exact physical size','The category covers organisms of very different sizes.','Distinguish membership from dimensions.'],
  ctrl('card','Eukarya group',...cards),ctrl('set','View','One entry','Selected group','Whole shelf'),
  archive+'All six entries on this shelf depict single-celled eukaryotes. They include three microbial algae, two microscopic fungi and one other example. A violet disk marks the nucleus in every drawing. Rim decorations encode the supplied group. Other members of Eukarya can be multicellular.',
  'Compare one entry with its whole group and the whole shelf. Look for the nucleus across groups without using the decorative rim to infer an identity.',
  (a,b,p)=>{
    const n=[1,3-a,6][b],items=[0,0,0,1,1,2];
    const g=repeat(n,j=>{
      const k=b===2?items[j]:a,x=n===1?180:87+98*(j%3),y=n===1?177:123+106*Math.floor(j/3);
      return group(x,y,ellipse(0,0,37,42,'#15465b',k===a?A:B,3)+disk([0,0],14,purple,V,3)+
        disk([-4,-3],4,W,K)+repeat(k+1,i=>disk([-10*(k)+20*i,-27],4,green,K)),n===1?1.95:.98,6*Math.sin(3*p));
    });
    return device('Eukarya   ·   '+cards[a],g+info(486,[['In view',n],['Highlighted',b===2?3-a:n]]),
      ['Single example','Selected group','Complete shelf'][b],rows([['Group',cards[a]],['View',['One','Group','Whole'][b]],['Entries shown',n],['Highlighted',b===2?3-a:n],['Nuclei in view',n]]));
  },
  [records('The shelf holds three algae, two fungi and one other example. All six are single-celled eukaryotes. How many belong to Eukarya?',6,'The domain includes all three groups here.','Include every example on this shelf.'),
   Q(1,'What can this shelf show about eukaryotes?', 'Some are single-celled.','All are algae.','All are single-celled.','A single example supports an existence claim. A selected shelf cannot prove a universal claim.','Check the words some and all.')],
  i=>{
    const n=2*i+7,h=2+i%4;
    return work('A gallery shelf contains '+n+' single-celled Eukarya cards. Exactly '+h+' are labeled microscopic fungi. The other entries carry different group labels.',
      records('How many of these eukaryotic entries are outside the fungal group?',n-h,'The domain is the whole shelf, and fungi form one subset.','Remove the stated subset.'),
      Q(i,'What does being single-celled establish about a drawing?', 'It can still be an example from Eukarya.','It must be assigned to Bacteria.','It cannot depict a nucleus.','Single-celled organization occurs in multiple domains.','Use the given domain separately from the cell count.'));
  },
  i=>{
    const n=i+4,m=2+i%4;
    return work('An exhibit lists '+n+' single-celled and '+m+' multicellular eukaryotic organisms. For this illustration the multicellular examples each show exactly four cells. Every depicted cell has one nucleus.',
      N('Nuclei visible across all examples?',n+4*m,'nuclei','Count cells rather than organisms in this drawing.','Each of the multicellular examples contributes four.'),
      Q(i,'Why avoid applying this count to all real eukaryotes?', 'The display fixes cell and nucleus counts by assumption.','All real eukaryotes have four cells.','A nucleus defines a separate organism.','This cartoon assigns one nucleus per cell for clarity.','Check the declared scope.'));
  });

 const archiveQ=(i,k)=>Q(i,'Where should the album entry be filed under the curator’s rule?',k?'With a supplied domain':'Unassigned',k?'Unassigned':'With a supplied domain','With every domain at once','The curator files only explicit domain labels. A drawing without a label remains unassigned.','Check whether the entry explicitly names a domain.');
 install(24,'The missing caption','Sort records by the domain labels already supplied and retain uncertainty when a caption is absent.',
  'Three shelves carry different domain names.|A loose picture has lost its caption.|Another card has an intact label.|Which entries can the curator file?',
  ['Two icons look alike but only one has a domain caption. Can the missing label be copied?', 'No, the icons are decorative.','Yes, similar icons always mean the same domain.','Yes, any two neighboring records must match.','Only a supplied domain caption is evidence for this filing task.','Check the source of the label.'],
  ['Does leaving a card unassigned mean that the organism belongs to no domain?', 'No, it records a gap in the catalog.','Yes, a missing caption erases all membership.','Yes, labels determine biology.','The state of an archive and the underlying world are different.','Distinguish missing evidence from evidence against membership.'],
  ctrl('drawer','Gallery drawer','A','B','C'),ctrl('caption','Caption layer','None','Partial','Full'),
  'Three domain captions appear in each complete drawer. B stands for Bacteria, A for Archaea and E for Eukarya. A question mark means the caption is unavailable. A small icon is independent decoration. The curator files records only by their supplied captions.',
  'Compare the same drawer with partial and full captions. Switch drawers and count how many entries still lack a supported destination.',
  (a,b,p)=>{
    const list=['BBAEAE','EBBAAB','AAEBEE'][a].split(''),visible=list.map((k,j)=>b===2||(b===1&&(j+a)%3!==0)?k:'?'),unknown=visible.filter(k=>k==='?').length;
    const g=repeat(6,j=>{
      const x=85+j%3*106,y=128+101*Math.floor(j/3);
      return rect(x-42,y-42,84,84,9,'#143250',B)+tile(x,y-13,j%3,.8)+label(x,y+30,visible[j],visible[j]==='?'?A:W,26);
    })+sweep(39+302*p,77,197,p);
    return device('Drawer   '+fieldName(a)+'    ·    '+['No captions','Partial','Complete'][b],g+info(491,[['File now',6-unknown],['Unassigned',unknown]]),
      'Use the supplied captions',rows([['Drawer',fieldName(a)],['Captions',visible.join(' ')],...domains.map((d,j)=>[d,visible.filter(x=>x==='BAE'[j]).length]),['Unassigned',unknown]]));
  },
  [records('Six cards have Bacteria labels, three have Archaea labels and two have Eukarya labels. Four others have no labels. How many can be filed now?',11,'Add only the explicit labels.','Keep the four uncertain entries separate.'),
   Q(1,'An illustration has the same border as a Bacteria card. The caption is missing. What should the curator do?', 'Retain the entry as unassigned.','File it by border alone.','Call it a newly discovered domain.','A decorative border is not a domain caption.','Use the filing rule.')],
  i=>{
    const n=i+4,h=2+i%3,k=i%2;
    return work('A drawer contains '+n+' Bacteria, '+h+' Archaea and three Eukarya labels, plus two unassigned entries. A separate incoming card '+(k?'has the explicit domain label Eukarya.':'has only a decorative border.')+' Only explicit captions may be filed.',
      records('How many can be filed before the incoming card?',n+h+3,'The two unassigned cards have no supported destination.','Add the three labeled groups.'),archiveQ(i,k));
  },
  i=>{
    const n=i+8,h=i%4+2;
    return work('A complete register lists '+n+' Eukarya and '+h+' Archaea captions. A partial copy retains '+(n-2)+' Eukarya captions and '+(h-1)+' Archaea caption'+(h===2?'':'s')+'. Every original card is present, but the unlabeled copies have no other distinguishing information.',
      records('Number of cards in the partial copy, including unassigned cards?',n+h,'The copy preserves every card.','Use the complete count.'),
      records('Missing Eukarya captions?',2,'Subtract the surviving Eukarya captions from the complete tally.','Compare the same group.'),
      Q(i,'Can the totals alone assign each individual missing label?', 'No, several allocations fit these counts.','Yes, put all missing entries in one domain.','Yes, choose the largest category for each.','Two Eukarya and one Archaea labels are missing. Totals do not tell which unlabeled copy gets which caption.','Separate group counts from individual labels.'));
  },[[0,0],[0,1],[0,2],[2,1]]);

 // Labels and definitions. No operational mechanism is simulated.
 const category=['Cell','Virus','Mineral'];
 const facts=[[1,1,1],[0,1,0],[0,0,0]];
 const properties=['Cellular','Has genetic material','Own metabolism'];
 const picture=ctrl('item','Exhibit',...category);
 function token(x,y,k,p,s=1){
   const symbol=k===0?rect(-47,-42,94,84,29,teal,T,4)+path('M-24 -8q11 -23 26 3t23 6M-25 9q14 18 27 0t19 -3',W,3):
     k===1?path('M0 -49L43 -24V24L0 49L-43 24V-24Z',V,4,purple)+path('M-19 -3q8 -22 20 0t19 -1',W,4):
     path('M0 -48L38 -9 12 47 -35 22 -41 -20Z M0 -48L-9 4 38 -9M-9 4L12 47M-9 4L-41 -20',A,4,'#5d4527');
   return group(x,y,symbol,s,(p-.5)*13);
 }
 const evidenceNote='The exhibit compares a representative cell, a virus particle and a mineral symbol. Their labels are supplied. The cell is a cellular system with its own metabolism and genetic material. The virus has genetic material and no cellular organization or independent metabolism. The mineral has none of these properties.';
 install(31,'A definition needs a rule','Evaluate cell organization, genetic material and metabolism as different properties.',
  'Three captions use three different words.|Look at the property being compared.|A shared feature crosses two labels.|Does that feature define a cell?',
  ['Does having genetic material alone imply cellular organization?', 'No, the virus category is a counterexample.','Yes, the properties are identical.','Only if the icon is large.','The two properties can differ on the same card.','Look for a counterexample in the exhibit.'],
  ['What does a definition need before we count examples?', 'An explicit membership rule','A decorative outline','A preferred total','The chosen criterion determines which cards count.','Name the property to count.'],
  picture,ctrl('fact','Property',...properties),
  evidenceNote+' The icons are abstract exhibit symbols. Only the captions supply evidence. This comparison does not resolve every philosophical definition of life.',
  'Compare cellular organization with genetic material on the same card. Use the other cards to find a shared property.',
  (a,b,p)=>{
    const g=token(169,161,a,p,1.46)+repeat(3,j=>disk([113+56*j,265],12,facts[a][j]?T:K,j===b?A:B,j===b?5:2));
    return device(category[a]+'   ·   '+properties[b],g+info(485,[['Property listed?',yes(facts[a][b])],['Total listed',sum(facts[a])]]),
      'Compare the supplied captions',rows([['Exhibit',category[a]],...properties.map((s,j)=>[s,yes(facts[a][j])]),['Selected property',properties[b]],['Result',yes(facts[a][b])]]));
  },
  [Q(1,'Which supplied caption belongs to a noncellular example with genetic material?', 'Virus','Mineral','Cell','The virus caption has one property without the other.','Read the two criteria separately.'),
   Q(1,'Do the three exhibit categories cover every possible real-world edge case?', 'No, these are three examples.','Yes, three categories settle every definition.','Yes, omitted examples have no properties.','This is a deliberately limited display.','Check the scope of the gallery.')],
  i=>{
    const n=i+4,h=i%3+2;
    return work('An archive contains '+n+' cell cards, '+h+' virus cards and three mineral cards. Both cell and virus cards list genetic material. Only the cell cards are cellular.',
      records('How many cards list genetic material?',n+h,'Include both groups with the property.','Check the two positive captions.'),
      Q(i,'Does the genetic-material rule count only cellular examples?', 'No, it includes the virus cards too.','Yes, it includes only cells.','No, it includes only minerals.','The two counts differ by the number of virus cards.','Compare memberships rather than labels.'));
  },
  i=>{
    const n=i+7,h=2+i%4;
    return work('The caption table marks '+(n+h)+' records as having genetic material. Exactly '+n+' are cellular, all within the first set. A third group of five mineral cards is outside both.',
      records('How many satisfy the first rule but fail the cellular rule?',h,'Remove the nested cellular group.','Subtract the subset.'),
      records('How many different records are represented?',n+h+5,'The cellular cards are already counted inside the first set.','Count the separate mineral cards only once.'),
      Q(i,'What would equating the two criteria hide?', 'The noncellular records with genetic material','The number of display panels only','The existence of written labels','The larger set includes a group absent from the smaller one.','Use the set difference.'));
  },[[0,0],[1,0],[1,1],[2,1]]);

 install(32,'The noncellular card','Describe what a virus concept card states and what a decorative icon cannot establish.',
  'A violet symbol appears on two pages.|The words beside it stay fixed.|One artist has changed the border.|Which claims come from the caption?',
  ['Is a virus a very small bacterial cell?', 'No, viruses are noncellular.','Yes, the words mean the same.','Yes, any small icon represents bacteria.','Bacteria are cells. Viruses are acellular.','Compare cellular organization.'],
  ['Can the color of a schematic icon establish a measured physical color?', 'No, the legend declares it decorative.','Yes, every violet symbol is measured.','Yes, color proves cellular organization.','The illustration is a convention.','Check the provenance of the display.'],
  ctrl('edition','Icon edition','A','B','C'),ctrl('line','Caption','Organization','Genetic material','Metabolism'),
  'The exhibit represents a virus with an arbitrary violet token. Its caption states that viruses are acellular, carry genetic material and lack an independent metabolism. These are broad conceptual statements. Icon size and decorative borders are graphic choices.',
  'Read the same statement across two icon editions. Switch caption lines without changing the category.',
  (a,b,p)=>{
    const g=token(172,175,1,p,1+a*.32)+repeat(a+1,j=>disk([172,175],84+8*j,'none',B,1.8));
    return device('Virus symbol   ·   edition '+fieldName(a),g+info(481,[['Caption line',b+1],['Statement',['Acellular','Present','No own system'][b]]]),
      ['Cell organization','Genetic material','Metabolism'][b],rows([['Edition',fieldName(a)],['Line',b+1],['Topic',['Organization','Genetic material','Metabolism'][b]],['Caption',['Acellular','Present','No independent metabolism'][b]],['Scale provided?','No']]));
  },
  [Q(1,'Which description agrees with the supplied virus caption?', 'Noncellular and carrying genetic material','A bacterial cell','A mineral with an independent metabolism','The supplied card separates cellularity from genetic material.','Check the two caption lines.'),
   Q(1,'Does a larger icon establish a larger physical object?', 'No, there is no physical scale.','Yes, the icon is the object.','Yes, the enlarged border measures diameter.','A printed symbol may be scaled for legibility.','Look for a calibrated label.')],
  i=>{
    const n=i+5,k=i%3+2;
    return work('A gallery shows '+n+' violet icons under a Virus caption and '+k+' other icons under a Bacteria caption. A reprint doubles the drawn width of every violet icon and preserves the entries.',
      records('How many entries are labeled noncellular after the reprint?',n,'Only the virus entries qualify in this comparison.','The number of entries stayed fixed.'),
      Q(i,'What did the reprint change?', 'Display width alone','Cellularity','The number of physical objects represented','The labels and entries were preserved.','Distinguish graphic changes from biological claims.'));
  },
  i=>{
    const n=i+8,h=2+i%4;
    return work('An exhibit includes '+n+' distinct virus cards. Exactly '+h+' are also shown in a separate gallery of noncellular examples. All remaining virus cards appear only once.',
      records('Total card appearances including duplicates?',n+h,'Add the extra appearances of the repeated cards.','Count appearances rather than unique entries.'),
      Q(i,'Does recurrence in another gallery imply a second biological category?', 'No, the same evidence can appear under two headings.','Yes, duplicates become cells.','Yes, repetition changes the underlying object.','One entry can meet more than one descriptive rule.','Separate category overlap from identity.'));
  });

 const depNote='Dependence can mean different things. All cells exchange matter and energy with their surroundings. Viruses depend on host cells for reproduction. The display distinguishes that statement from the simple observation that a cell needs resources. The labels do not describe any mechanism.';
 install(33,'What dependence means','Separate environmental dependence from the specific dependence described on a virus concept card.',
  'Two captions use the word dependent.|One describes resources from the surroundings.|Another names a different relationship.|What does each statement actually say?',
  ['Does needing environmental resources make an example noncellular?', 'No, cells need resources too.','Yes, all cells are independent of matter.','Yes, energy is optional for cells.','Dependence on surrounding resources is compatible with cellular life.','Read what kind of dependence is described.'],
  ['What dependence is associated with viruses in the exhibit?', 'Dependence on host cells for reproduction','Dependence on a particular poster color','No dependence of any kind','The caption is about a specific relationship with cells.','Identify the named relationship.'],
  ctrl('card','Exhibit card','Cell','Virus'),ctrl('word','Question','Cellular?','Own metabolism?','What dependence?'),
  depNote,
  'Compare the words on both cards. Decide which properties are explicitly given and which conclusion would require more information.',
  (a,b,p)=>{
    const g=token(121,165,a,p,1.14)+seg([182,165],[266,165],B,3,'5 5')+pin([190+p*68,165],A)+
      (a?token(307,165,0,p,.73):repeat(4,j=>tile(294+33*(j%2),147+37*Math.floor(j/2),j%3,.69)))+
      label(215,268,a?'Host dependence':'Environmental resources',B,22);
    const values=a?['No','No','Host cells']:['Yes','Yes','Resources'];
    return device(category[a]+'   ·   caption '+(b+1),g+info(493,[['Concept',category[a]],['Entry',values[b]]]),
      ['Cellular organization','Own metabolism','Dependence stated'][b],rows([['Card',category[a]],['Question',['Cellular?','Own metabolism?','Dependence stated'][b]],['Entry',values[b]],['Mechanism given?','No']]));
  },
  [Q(1,'A caption says an example needs environmental resources. Does that exclude cells?', 'No, this statement also applies to cells.','Yes, cells are isolated systems.','Yes, cells need no energy.','A general need for resources is not an exclusion rule.','Consider the scope of dependence.'),
   Q(1,'Which statement is specifically given on the virus card?', 'Reproduction depends on host cells.','It has its own independent metabolism.','It is a small bacterial cell.','A virus is acellular and dependent on a host for reproduction.','Look at the kind of dependence named.')],
  i=>{
    const n=i+7,h=2+i%4;
    return work('An illustrated index contains '+n+' resource-dependence captions and '+h+' separate captions about virus dependence on host cells. The index has no repeats.',
      records('How many captions use either kind of dependence?',n+h,'Both groups contain a dependence statement.','Combine only the distinct entries.'),
      Q(i,'Are the statements interchangeable?', 'No, they describe different relationships.','Yes, the same word proves the same meaning.','Yes, both imply a cell-free existence.','The named dependency matters.','Read the words after dependent.'));
  },
  i=>{
    const n=2*i+4,h=2+i%3;
    return work('A curator marks '+n+' different entries as dependent on some outside resource. '+h+' of those explicitly refer to a host cell. The wording on all others leaves the type unresolved.',
      records('How many do not specify the type?',n-h,'Subtract the subset with an explicit statement.','The named subset is already included.'),
      Q(i,'Does unspecified mean independent?', 'No, the record states dependence without naming the type.','Yes, missing a detail erases the broader claim.','Yes, dependence requires a named host.','A missing qualifier leaves uncertainty only about its specific meaning.','Separate what is stated from what is omitted.'));
  },[[0,0],[0,2],[1,2],[1,1]]);

 const ruleNames=['Cellular','Genetic material','Own metabolism'];
 install(34,'Two definitions at the door','Apply competing inclusion criteria to unchanged exhibit records and state what each conclusion depends on.',
  'The gallery opens several different doors.|Each door carries a written rule.|The cards themselves remain unchanged.|Why might the totals disagree?',
  ['One rule requires cells. Another requires genetic material. Must they admit the same cards?', 'No, a virus card can separate the rules.','Yes, they use identical properties.','Yes, both exclude all cells.','The virus example has genetic material without cellular organization.','Check the counterexample in the gallery.'],
  ['If a new definition changes a total, what has necessarily changed?', 'The membership rule','The physical objects','The underlying biological evidence','A changed rule can recategorize the same records.','Track the rule separately from the entries.'],
  ctrl('set','Exhibit collection','A','B','C'),ctrl('gate','Admit by',...ruleNames),
  evidenceNote+' Each collection has eight cards. The highlighted outer ring indicates admission by the selected property. The rules are proposed exhibit criteria, not a universal verdict on whether viruses are alive.',
  'Apply two definitions to the same cards. Find two criteria that give equal totals in this exhibit and check whether they use the same words.',
  (a,b,p)=>{
    const n=a+2,h=4-a,cards=range(8,j=>j<n?0:j<n+h?1:2),count=cards.filter(k=>facts[k][b]).length;
    const g=cards.map((k,j)=>{
      const x=77+80*(j%4),y=126+106*Math.floor(j/4);
      return token(x,y,k,p,.58)+(facts[k][b]?disk([x,y],36,'none',T,3):seg([x-22,y+33],[x+22,y+33],D,2));
    }).join('');
    return device('Collection   '+fieldName(a)+'    ·    Rule '+(b+1),g+info(491,[['Admitted',count],['Outside',8-count]]),
      ruleNames[b],rows([['Collection',fieldName(a)],['Cell cards',n],['Virus cards',h],['Mineral cards',2],['Admission rule',ruleNames[b]],['Admitted',count],['Outside',8-count]]));
  },
  [records('Six cells, four viruses, two minerals. A rule admits any card with genetic material. How many enter?',10,'Include the cell and virus groups only.','Which two captions carry the property?'),
   Q(1,'The cell-only rule admits fewer. Which group changed status?', 'Virus cards','Mineral cards','Cell cards','Minerals are outside both rules. Cells meet both.','Compare memberships for each group.')],
  i=>{
    const n=i+6,h=i%4+2;
    return work('A collection has '+n+' cell entries, '+h+' virus entries and five mineral entries. The first rule requires cellular organization. The second requires genetic material. Both cells and viruses have genetic material.',
      records('Count under the second rule?',n+h,'Include both positive groups.','Read the second criterion.'),
      records('How many change membership between rules?',h,'The virus cards switch from excluded to included.','Compare the sets.'),
      Q(i,'Does the larger count settle a universal definition of life?', 'No, it follows from the chosen criterion.','Yes, the largest total is always the right definition.','Yes, minerals have become cells.','The rules classify the unchanged evidence differently.','State which rule supports the count.'));
  },
  i=>{
    const n=i+7,h=i%5+1,m=2+i%4;
    return work('Only cells, viruses and minerals appear in this exhibit. The cellular rule admits '+n+' cards. The genetic-material rule additionally includes viruses and admits '+(n+h)+'. The complete collection has '+(n+h+m)+' cards.',
      records('How many entries satisfy neither rule?',m,'Remove every entry in the larger set from the total.','The first rule gives a subset.'),
      records('How many captions explicitly represent cells?',n,'The first criterion counts precisely that group.','Keep the two admission sets distinct.'),
      Q(i,'Do the results imply that evidence about the entries changed?', 'No, the rules use different properties.','Yes, changing a rule changes the physical system.','Yes, every category grew.','Changing an inclusion rule alone changes which objects are counted.','Separate observations from definitions.'));
  },[[0,0],[1,0],[1,1],[1,2]]);

 // Community diagrams. Every token stands for a conserved amount in the drawing.
 const matter=(ask,n,why,clue)=>N(ask,n,'matter units',why,clue);
 const phosphorus=(ask,n,why,clue)=>N(ask,n,'phosphorus units',why,clue);
 const tally=(x,y,n,color=T,cols=4)=>repeat(n,j=>disk([x+20*(j%cols),y+20*Math.floor(j/cols)],7,color,K,1.5));
 const matterNote='Some bacteria and fungi contribute to decomposition. The picture accounts for a conserved mineral nutrient in a closed fictional scene. Marks leave the remains and appear in other pools. Counts describe the illustrated record alone. ';
 install(41,'Matter in the fallen leaf','Recognize decomposition as a change in where matter occurs and trace a conserved nutrient.',
  'A fallen leaf enters the picture.|The drawing follows one mineral nutrient.|Some marks appear outside the leaf.|Has any of that matter vanished?',
  ['A drawing shows less nutrient in a fallen leaf. Must that matter have vanished?', 'No, it may be elsewhere in the scene.','Yes, decomposition destroys atoms.','Yes, matter is converted entirely to heat.','Decomposition can redistribute nutrients.','Look beyond the original leaf.'],
  ['Which broad groups include decomposers?', 'Bacteria and fungi','Only large trees','Only animals with backbones','Microbial decomposition helps return nutrients to ecosystems.','Consider the roles on the gallery cards.'],
  ctrl('record','Record','A','B','C'),ctrl('layer','Visible layer','Remains','Other pools','Both'),
  matterNote+'Gold circles in the leaf and blue squares in the other pools count the same nutrient. An obscured layer has an unknown visible count. The complete view has twelve units.',
  'Reveal each layer and then the whole record. Compare where the nutrient appears across two drawings.',
  (a,b,p)=>{
    const n=9-3*a;
    const leaf=path('M32 111Q106 33 194 165Q66 251 32 111Z',green,3,'#31543f')+seg([34,110],[190,166],green,2);
    const other=rect(193,186,153,88,18,'#143854',B,3);
    const g=leaf+other+arrow(149,183,45*p,43*p,T,3)+
      (b!==1?tally(73,110,n,A,3):label(111,148,'?',W,31))+
      (b!==0?repeat(12-n,j=>tile(230+j%3*38,203+26*Math.floor(j/3),1,.66)):label(267,241,'?',W,31));
    return device('Leaf record   '+fieldName(a),g+info(487,[['In remains',b===1?'?':n],['Other pools',b===0?'?':12-n]]),
      ['Remains layer','Other pools','Twelve accounted for'][b],rows([['Record',fieldName(a)],['Layer',['Remains','Other pools','Both'][b]],['In remains',b===1?'Hidden':n],['Other pools',b===0?'Hidden':12-n],['Closed total',12]]));
  },
  [matter('A page follows twelve nutrient units. Five remain in the leaf. How many are elsewhere?',7,'The total includes the remnants and the other pools.','Subtract the part still in the leaf.'),
   Q(1,'Which statement is supported by a conserved nutrient record?', 'The units changed location.','All matter became heat.','Every microbe has the same role.','A complete inventory accounts for the same nutrient in different places.','Compare locations and totals separately.')],
  i=>{
    const n=2*i+7,k=2+i%4;
    return work('A closed leaf illustration tracks '+n+' units of a nutrient. The later page shows '+k+' in the leaf and the rest in other pictured pools.',
      matter('Units in the other pools?',n-k,'Subtract the amount in the leaf from the closed total.','Keep the same nutrient in view.'),
      Q(i,'Does the smaller leaf inventory prove that the nutrient was destroyed?', 'No, the other pools account for the balance.','Yes, material outside the leaf is no longer matter.','Yes, every decomposer removes atoms from existence.','The nutrient can move between reservoirs.','Add the pools before drawing a conclusion.'));
  },
  i=>{
    const n=i+6,h=2+i%4;
    return work('An incomplete plate declares a closed total of '+(n+h+3)+' nutrient units. It shows '+h+' in leaf remains and three in the mineral pool. One labeled group, the decomposer pool, is covered.',
      matter('Amount accounted for by the covered pool?',n,'Subtract both visible groups from the closed total.','The diagram names exactly three groups.'),
      Q(i,'Which claim requires more evidence than the aggregate count?', 'How much each individual organism contributed','The declared closed total','The visible amount in leaf remains','The group amount does not determine an individual contribution.','Compare evidence about groups and individuals.'));
  },[[0,0],[0,1],[0,2],[2,2]]);

 const partners=['Mutualism','Commensalism','Parasitism'];
 const effects=['benefits','is unaffected','is harmed'];
 const partnership=(i,k)=>Q(i,'Which relationship fits the stipulated effects?',partners[k],...partners.filter((_,j)=>j!==k),'Both benefit in mutualism. In commensalism one benefits and the other is unaffected. In parasitism one benefits at the other’s expense.','Look at the effect on both partners.');
 install(42,'Two sides of a partnership','Read the stated effects on two partners in a simplified symbiosis diagram.',
  'A close association links two partners.|Read the effect on the first.|Now check the other partner separately.|Can one symbol describe both experiences?',
  ['One partner benefits. Is that enough to establish mutualism?', 'No, the other effect is needed.','Yes, one benefit is enough.','Yes, if the partners are close.','Mutualism requires a benefit to both partners.','Read the second entry.'],
  ['What does a question mark mean in an effect table?', 'The effect is unknown.','The effect is exactly zero.','The partner is harmed.','Missing information cannot be counted as a neutral effect.','Separate absence of a report from a reported absence of effect.'],
  ctrl('pair','Partnership','A','B','C'),ctrl('layer','Caption','First effect','Both effects'),
  'The fictional caption reports effects of a close association. Plus means benefit, zero means no effect, minus means harm. The ideal categories assume the reported effects are known over the same period. A missing caption leaves the relationship unresolved.',
  'Read the first effect alone. Reveal the second, then compare the labels in all three complete captions.',
  (a,b,p)=>{
    const signB=b?['+','0','−'][a]:'?';
    const g=tile(99,153,0,2.7)+tile(273,153,1,2.7)+seg([149,153],[235,153],V,3,'6 5')+pin([152+72*p,153],W)+
      label(99,254,'+',T,43)+label(273,254,signB,b?[T,W,A][a]:B,43);
    return device('Partnership   '+fieldName(a),g+info(484,[['First effect','+'],['Second effect',signB]]),
      b?partners[a]:'More information needed',rows([['Pair',fieldName(a)],['First partner','Benefits'],['Second partner',b?effects[a]:'Unknown'],['Relationship',b?partners[a]:'Unresolved']]));
  },
  [Q(1,'Both partners benefit in a close association. Which category fits?', 'Mutualism','Parasitism','Commensalism','Both effects are positive.','Read both signs.'),
   Q(1,'One partner benefits and the other effect is unknown. Can we call that commensalism?', 'No, the neutral effect is unconfirmed.','Yes, unknown and zero are identical.','Yes, every benefit implies a neutral partner.','No measurement of effect was supplied for the second partner.','Keep the question mark distinct from zero.')],
  i=>{
    const n=i+5,k=i%3;
    return work('An archive contains '+n+' different partnership records. In every record the first partner benefits and the second '+effects[k]+'.',
      partnership(i,k),N('Total partners represented, two per record?',2*n,'partners','Each record has two participants.','Count the partners as well as the relationships.'));
  },
  i=>{
    const n=2*i+6,h=i%4+2;
    return work('Of '+n+' partnership captions, each states that the first partner benefits. '+h+' omit the second effect. Every other caption explicitly reports no effect on the second partner.',
      records('How many captions support commensalism?',n-h,'Only the explicitly neutral second effects count.','Remove the unknown entries.'),
      Q(i,'Can the missing entries all be counted as neutral?', 'No, their effect could differ.','Yes, absent means exactly zero.','Yes, all partnerships have one unaffected member.','The omitted information leaves multiple possibilities.','Read what the caption actually establishes.'));
  },[[0,0],[0,1],[1,1],[2,1]]);

 const pools=['Plant','Remains','Mineral'];
 const poolQ=(i,j)=>Q(i,'Which pool receives the indicated transfer?',pools[j],...pools.filter((_,k)=>k!==j),'The simplified loop runs from plant to remains to mineral pool and back to plant.','Follow the named arrow in the declared loop.');
 const cycleNote='The fictional phosphorus loop has three pools. Plant material enters remains. Decomposition can return phosphorus to the mineral pool. Uptake can move phosphorus into plants. One illustrated transfer changes two pools by equal and opposite amounts. No rate or timing is implied.';
 const positions=[[187,102],[90,251],[285,251]];
 function loop(start,amounts,p){
   let g=repeat(3,j=>{
     const [x,y]=positions[j],[u,v]=positions[(j+1)%3],r=Math.hypot(u-x,v-y);
     const X=(u-x)/r,Y=(v-y)/r,port=r-98;
     return arrow(x+49*X,y+49*Y,port*X,port*Y,j===start?A:B,j===start?5:3)+
       (j===start?diamond([x+(49+p*port)*X,y+(49+p*port)*Y],A):'');
   });
   return g+repeat(3,j=>{
     const [x,y]=positions[j];
     return disk([x,y],39,[teal,purple,marine][j],j===start?A:T,3)+
       label(x,y-3,['Plant','Rem.','Min.'][j],W,20)+label(x,y+23,amounts[j],W,23);
   });
 }
 install(43,'One nutrient around a loop','Follow phosphorus in a simplified diagram and distinguish cycling matter from a new supply.',
  'One nutrient appears in three places.|Follow the arrow from fallen remains.|The next panel shows another destination.|What happens to the complete inventory?',
  ['Phosphorus moves from remains into the mineral pool. Which amount increases?', 'Mineral phosphorus','Phosphorus in remains','The complete closed inventory','The destination gains what the source loses.','Follow the arrowhead.'],
  ['Why does a nutrient cycle need no new matter on every arrow?', 'The same atoms can change location repeatedly.','Each arrow creates atoms.','All pools are identical.','A closed loop redistributes an inventory.','Check which quantities enter from outside.'],
  ctrl('from','Transfer from',...pools),ctrl('amount','Amount shown','1','2','3'),
  cycleNote+' The starting inventory is four units per pool. Labels show the result of one highlighted transfer. Rem. means remains and Min. means mineral.',
  'Compare transfers in two directions around the loop. Change the illustrated amount and verify the total across all reservoirs.',
  (a,b,p)=>{
    const n=b+1,v=[4,4,4],dest=(a+1)%3;
    v[a]-=n;v[dest]+=n;
    return device('One phosphorus transfer',loop(a,v,p)+info(493,[['To',pools[dest]],['Amount',n]]),
      'All pools   '+sum(v)+' units',rows([['Source',pools[a]],['Destination',pools[dest]],['Moved',n],...pools.map((name,j)=>[name,v[j]]),['Total',sum(v)]]));
  },
  [phosphorus('A pool holds four units, receives two and loses one. Final amount?',5,'Add the incoming and remove the outgoing amount.','Check the arrowheads.'),
   Q(1,'In this loop which process returns phosphorus from remains to the mineral pool?', 'Decomposition','Changing an illustration color','Reprinting the label','Microbial decomposition can return nutrients to inorganic forms.','Locate the arrow from remains.')],
  i=>{
    const n=i+5,k=i%3,h=2+i%3;
    return work('The loop is Plant → Remains → Mineral → Plant. The '+pools[k]+' pool holds '+n+' phosphorus units before an outgoing transfer of '+h+'. No other transfer is shown.',
      poolQ(i,(k+1)%3),phosphorus('Amount left in the source?',n-h,'Remove the amount moved to the next pool.','Check whether the arrow points out.'));
  },
  i=>{
    const n=i+7,h=2+i%4,r=1+i%3;
    return work('Mineral phosphorus begins at '+n+' units. The diagram shows '+h+' arriving from remains and '+r+' leaving for plants. No phosphorus crosses the outer boundary.',
      phosphorus('Final mineral amount?',n+h-r,'Add return from remains and subtract uptake.','Sort the two arrows by direction.'),
      phosphorus('Signed net change across the other pools combined?',r-h,'The other pools balance the mineral change in a closed system.','Reverse the sign of the mineral change.'),
      Q(i,'Does an unchanged overall total rule out internal transfers?', 'No, transfers can balance across pools.','Yes, conservation means nothing moved.','Yes, no atoms can change location.','A closed total constrains the sum of changes.','Compare the inventory with the movements.'));
  },[[0,0],[1,0],[2,0],[2,2]]);

 install(44,'Two arrows, three pools','Reconcile an aggregate community record and distinguish a nutrient transfer from the contribution of any individual.',
  'The remains feed a shared pool.|Plants draw from that same pool.|Two arrows point in different directions.|Which single number could hide both transfers?',
  ['Equal return and uptake occur at the same pool. What happens to its amount?', 'It stays fixed.','It doubles.','It must become empty.','Incoming and outgoing changes cancel.','Compare the two arrows.'],
  ['A group total is known. Does it specify every individual contribution?', 'No, different allocations can have the same sum.','Yes, all contributions must be equal.','Yes, the largest organism supplies all of it.','The record contains no individual allocation.','Identify the level at which the value was reported.'],
  ctrl('back','Return from remains','1','2','3'),ctrl('uptake','Taken into plants','1','2','3'),
  cycleNote+' Here two transfers are shown. Start with four in each pool. Gold records return from remains to the mineral pool. Cyan records uptake into plants. The table shows the resulting inventories. Both arrows can be positive while the mineral amount stays fixed.',
  'Find two different records with the same mineral amount. Compare the total amount moved and the net mineral change.',
  (a,b,p)=>{
    const h=a+1,u=b+1,g=repeat(3,j=>{
      const x=77+j*112,v=[4-h,4+h-u,4+u][j];
      return rect(x-50,109,100,145,16,[purple,marine,teal][j],D)+label(x,142,['Rem.','Min.','Plant'][j],W,22)+
       tally(x-30,178,v,j===0?A:j===1?W:T)+label(x,239,v,W,22);
    })+arrow(77,91,106*p,0,A,5)+arrow(190,91,106*p,0,T,5);
    return device('Return and uptake',g+info(495,[['Total moved',h+u],['Net mineral',sign(h-u)]]),
      'Return   '+h+'    ·    Uptake   '+u,rows([['Return',h],['Uptake',u],['Remains',4-h],['Mineral',4+h-u],['Plant',4+u],['Net mineral',h-u],['Total moved',h+u]]));
  },
  [phosphorus('Three units return to the mineral pool and two leave it. Signed change?',1,'An arrival increases the amount. A departure decreases it.','Subtract the outgoing amount from the incoming amount.'),
   Q(1,'The mineral amount stays unchanged. What could still have happened?', 'Two units entered and two left.','Only two entered.','Only two left.','An unchanged amount allows equal nonzero transfers.','Compare incoming and outgoing together.')],
  i=>{
    const n=i+9,h=i%4+2,r=i%3+2;
    return work('A closed phosphorus record starts with '+n+' units per pool. The only transfers are '+h+' from remains to minerals and '+r+' from minerals into plants. There are three pools.',
      phosphorus('Final mineral amount?',n+h-r,'Track both arrows at the mineral pool.','Add return and subtract uptake.'),
      phosphorus('Final combined inventory?',3*n,'Each transfer stays inside the same system.','Use the number of starting pools.'),
      Q(i,'Which named pool has an outgoing transfer but no incoming one?', 'Remains','Plants','Mineral','The remains pool only has an outgoing transfer.','Trace the source of return.'));
  },
  i=>{
    const n=i+6,h=i%4+2,r=2+i%3;
    return work('The initial mineral pool holds '+n+' units. It finishes at '+(n+h-r)+'. The plant pool gains '+r+' units entirely from the mineral pool. Return from remains is the only other transfer. No phosphorus leaves the three pools.',
      phosphorus('How much returned from remains?',h,'Restore the uptake to the final amount before comparing with the start.','Solve final equals start plus return minus uptake.'),
      phosphorus('Sum of the two transfers?',h+r,'Add the two positive flow amounts.','This asks about gross movement.'),
      phosphorus('How much is left in the remains if they started with the same amount as the mineral pool?',n-h,'Return reduces the remains inventory. No other transfer replenishes it.','Subtract the inferred return from the initial amount.'),
      Q(i,'Can that total prove one microbial group was solely responsible for the return?', 'No, the diagram lacks group-specific contributions.','Yes, the totals fix every contribution.','Yes, if uptake was large.','Different communities can have the same aggregate record.','Identify what the arrows actually name.'));
  },[[0,0],[1,0],[1,1],[2,2]]);

 // Survey reports are completed, synthetic exhibits. No collection method,
 // organism selection or protocol is specified.
 const percentNote='A share is the group count divided by the total count in the same report, expressed as a percentage. Each record appears once. These summaries describe only the pictured gallery. ';
 const countCompare=(i,a,b)=>Q(i,'How does the later absolute count compare with the earlier one?',b>a?'Larger':b<a?'Smaller':'Unchanged',b>a?'Smaller':'Larger',b===a?'Smaller':'Unchanged','Recover the two counts using each percentage and its own total. A higher percentage alone cannot rank the counts.','Compare whole numbers of records after conversion.');
 function bars(values,limit,p,names){
   return values.map((n,j)=>{
     const y=117+101*j;
     return label(80,y+8,names[j],W,21)+rect(136,y-20,216,40,11,K,D)+
       (n?rect(139,y-17,210*n*p/limit,34,9,j?'#6e4d33':teal,j?A:T):'')+
       disk([139+210*n*p/limit,y],6,W,K);
   }).join('');
 }
 install(51,'A share of the page','Interpret the fraction of a reported collection represented by one group.',
  'A page contains two kinds of symbols.|The round marks form one group.|Look at the denominator below them.|Can a share change without more circles?',
  ['Four out of ten compared with four out of twenty. Which share is higher?', 'Four out of ten','Four out of twenty','Both shares are equal.','The numerator stays fixed while the collection gets larger.','Compare the total sizes.'],
  ['What does a share of every record need as its denominator?', 'The entire stated collection','Only the highlighted group','Only the unmarked entries','The reference collection determines the fraction.','Read the words out of.'],
  ctrl('base','Reported total','10','15','20'),rangeControl('part','Round marks','2','4','6'),
  percentNote+'Round and square marks partition the complete page. The circles are the group of interest. The denominator includes both kinds of mark.',
  'Keep four circles fixed while the total changes. Then change the number of circles while the total stays fixed.',
  (a,b,p)=>{
    const n=10+5*a,k=2+2*b;
    const g=repeat(n,j=>tile(67+j%5*62,103+Math.floor(j/5)*50,j<k?0:1,j<k?.86+.16*p:.64))+
      beam(55,285,260,p,T);
    return device('Relative abundance',g+info(491,[['Count / total',k+' / '+n],['Share',format(100*k/n)+'%']]),
      'Every mark counted once',rows([['Total',n],['Round',k],['Square',n-k],['Round share (%)',100*k/n]]));
  },
  [pct('Four circles among twenty marks. Circle share?',20,'Divide four by twenty and convert the fraction to percent.','Include both shapes in the denominator.'),
   Q(1,'What can shrink this share without lowering the number of circles?', 'Adding square marks only','Removing square marks only','Keeping the complete page fixed','More other records increase the denominator.','Hold the numerator fixed.')],
  i=>{
    const n=i+4,k=1+i%4;
    return work('A synthetic gallery reports '+5*n+' entries. Exactly '+n*k+' have the amber label. All others are violet.',
      pct('Amber share of all entries?',20*k,'Divide the amber count by the total and multiply by a hundred.','Use the complete collection.'),
      records('Number of violet entries?',n*(5-k),'Remove the amber entries.','The labels partition the collection.'),
      Q(i,'Does this establish the amber share in an entire ocean?', 'No, this is a gallery summary.','Yes, a percentage always generalizes.','Yes, if the count is large enough.','The report scope is explicitly limited.','Name the collection represented.'));
  },
  i=>{
    const n=i+4,k=1+i%4;
    return work('A published-style synthetic chart gives a group share of '+20*k+' percent for '+5*n+' records. A second edition repeats every record exactly twice.',
      records('Group appearances in the second edition?',2*n*k,'Recover the count in the original and double its appearances.','Distinguish repeated records from new ones.'),
      pct('Group share in that second edition?',20*k,'The numerator and denominator doubled together.','The proportion stays fixed.'),
      Q(i,'Is this independent confirmation of the original proportion?', 'No, it repeats the original material.','Yes, every added page is new evidence.','Yes, repetition removes uncertainty.','Duplicate entries provide no new independent observations.','Check the source of the extra entries.'));
  },[[0,0],[0,1],[2,1],[2,2]]);

 install(52,'Recover the count','Distinguish a group’s absolute count from its share and from the size of the whole report.',
  'Two reports use the same fraction.|One covers a much larger collection.|Follow the ends of both bars.|How many entries does each share represent?',
  ['The share stays at one half as the total doubles. What happens to the count?', 'It doubles.','It halves.','It must stay fixed.','A fixed fraction of twice as many entries has twice the count.','Take half of each total.'],
  ['A chart shows only a share. Can the absolute count be recovered uniquely?', 'No, the total is missing.','Yes, a percentage always counts entries.','Yes, all charts describe a hundred entries.','The same proportion fits different totals.','Check whether the denominator is known.'],
  ctrl('total','Report B total','20','40','80'),ctrl('share','Share in both','25%','50%','75%'),
  percentNote+'Report A contains forty records. Only the whole size of report B changes at fixed share. Both horizontal bars encode counts on the same zero-to-sixty scale.',
  'Compare equal percentages for unequal totals. Match the totals and change the shared percentage.',
  (a,b,p)=>{
    const n=20*2**a,k=(b+1)/4,left=40*k,right=n*k;
    return device('Absolute counts   ·   '+100*k+'%',bars([left,right],60,p,['A','B'])+info(490,[['A count',left],['B count',right]]),
      'Totals   40 and '+n,rows([['A total',40],['B total',n],['Share (%)',100*k],['A count',left],['B count',right]]));
  },
  [records('Report B has 80 entries and 25 percent carry a mark. Absolute marked count?',20,'A quarter of eighty is twenty.','Convert the percentage into a fraction.'),
   Q(1,'What does equal share guarantee?', 'The same proportion within each report','The same number of group entries','Equal report sizes','A proportion compares each count to its own total.','Separate ratio from quantity.')],
  i=>{
    const n=i+3,h=1+i%3;
    return work('Two reports each give a group share of exactly '+25*h+' percent. The first covers '+4*n+' entries and the second covers '+8*n+'.',
      records('Group count in the second report?',2*n*h,'Multiply the second total by the common fraction.','Use the report named.'),
      records('Second group count minus first?',n*h,'Find both counts before subtracting.','Compare counts in the same unit.'),
      Q(i,'Do these different counts imply different proportions?', 'No, the totals also differ.','Yes, larger counts always imply larger proportions.','Yes, percentages are counts.','Both reports explicitly use the same percentage.','Compare each count with its own base.'));
  },
  i=>{
    const n=i+4,k=1+i%3;
    return work('A report contains '+k*n+' entries in one group, exactly '+25*k+' percent of a fully counted display. The others have no group mark.',
      records('Total records?',4*n,'Divide the group count by the group fraction.','The count is the part.'),
      records('Entries without the group mark?',(4-k)*n,'Subtract the group from the total.','Every record belongs to exactly one category.'),
      Q(i,'What would an approximate percentage change?', 'A unique total may no longer follow.','It always doubles the correct total.','It proves the group is absent.','Rounding can make different fractions display the same percentage.','Check the word exactly.'));
  });

 const coverage='A report describes an illustrated region divided into equally sized fields. Crosshatched fields have no record in this edition. A zero on a visible tile is a reported empty field. Coverage is the fraction of all fields with a report.';
 install(53,'Blank squares on the map','Distinguish missing fields from reported zeroes and bound what a partial summary can support.',
  'The report leaves some tiles blank.|Other tiles carry an explicit zero.|Read each kind of entry carefully.|How much of this picture is covered?',
  ['A map tile has no entry. Must it have zero marks?', 'No, no count was supplied.','Yes, blank always means empty.','Yes, missing tiles count as zero by definition.','An empty observed field has different evidence from an omitted field.','Use the map key.'],
  ['What does complete map coverage establish here?', 'Each field has a reported count.','All fields have identical counts.','Every field is empty.','Coverage addresses which fields appear.','Separate presence of a record from its value.'],
  ctrl('edition','Edition','Short','Extended','Complete'),ctrl('map','Map','A','B','C'),
  coverage+' A visible tile contains at most four marks, as does any hidden tile in this fictional puzzle. The complete count lies between the visible sum and that sum plus four per hidden field.',
  'Find a reported zero. Compare the possible totals in partial and complete editions of the same picture.',
  (a,b,p)=>{
    const count=4+2*a,data=range(8,j=>(j*2+b)%5),v=sum(data.slice(0,count)),max=v+4*(8-count);
    const g=repeat(8,j=>{
      const x=41+77*(j%4),y=91+90*Math.floor(j/4);
      return rect(x,y,69,82,10,j<count?marine:K,D)+(j<count?label(x+34,y+50,data[j],data[j]?T:A,28):
       repeat(3,k=>seg([x+8+12*k,y+60],[x+32+12*k,y+19],B,3)));
    })+sweep(36+312*p,82,190,p);
    return device('Coverage   ·   map '+fieldName(b),g+info(495,[['Fields shown',count+' / 8'],['Possible total',v+' to '+max]]),
      'Coverage   '+count*12.5+'%',rows([['Map',fieldName(b)],['Visible entries',textValues(data.slice(0,count))],['Covered fields',count],['Coverage (%)',count*12.5],['Minimum total',v],['Maximum total',max]]));
  },
  [pct('Six of eight map fields have a record. Coverage as a percentage?',75,'Six eighths equals three quarters.','Include every field in the denominator.'),
   Q(1,'How should a tile with a reported zero contribute?', 'It counts toward coverage and adds zero marks.','It counts as missing.','It contributes one mark.','This field has an explicit record.','Separate a field count from its mark count.')],
  i=>{
    const n=i+4,k=1+i%3;
    return work('An illustrated archive contains '+4*n+' equal fields. Counts are reported for '+n*k+' fields, including two with a reported zero. The rest are omitted.',
      pct('Coverage of the archive?',25*k,'Reported zeros are included in coverage.','Divide the reported field count by all fields.'),
      N('Number of unreported fields?',n*(4-k),'fields','Subtract the fields with a record.','Do not reclassify reported zeros.'),
      Q(i,'Would filling missing entries with zeros be justified by this caption?', 'No, missing fields have unknown counts.','Yes, all missing values prove absence.','Yes, reported zeroes fix the missing counts.','The caption gives no values for omitted fields.','Look for actual evidence about each group.'));
  },
  i=>{
    const n=i+9,h=2+i%5,c=2+i%4;
    return work('A partial illustrated record confirms '+n+' marks. Exactly '+h+' fields lack entries. Each unreported field contains anywhere from zero through '+c+' marks, inclusive.',
      marks('Largest possible total?',n+h*c,'Each missing field may reach the stated upper allowance.','Add the unreported capacity to the confirmed count.'),
      marks('Width of the range of possible totals?',h*c,'The low endpoint assumes no hidden marks. The high endpoint uses all allowed marks.','Subtract the lower bound from the upper bound.'),
      Q(i,'Is the midpoint guaranteed most likely?', 'No, the report gives no probability weights.','Yes, all ranges favor their center.','Yes, the midpoint is a measured count.','Logical possibilities alone do not give a probability distribution.','Read the nature of the bounds.'));
  });

 install(54,'The shrinking denominator','Explain how a higher reported percentage can accompany a smaller absolute count.',
  'The first page shows a modest share.|The next page highlights a larger percentage.|Check how many entries each page contains.|Did the group itself get bigger?',
  ['Could forty percent of a small report be fewer records than thirty percent of a large report?', 'Yes, the denominators can differ.','No, a higher share guarantees more records.','Only when percentages exceed one hundred.','A smaller base can more than offset a larger fraction.','Imagine changing the total while keeping the numerator fixed.'],
  ['Which quantities are required for the absolute comparison?', 'Each share and its matching total','Only the later percentage','Only the colors of the reports','Compute each part from its own whole.','Keep the pairings intact.'],
  ctrl('size','Later report size','40','50','80'),ctrl('part','Later percentage','20%','40%','60%'),
  percentNote+'The earlier report has thirty marked entries among one hundred. The bars compare marked counts on the same scale. Change the later denominator and percentage independently.',
  'Find a larger percentage with a smaller count. Then hold that percentage and change the total until the count reverses direction.',
  (a,b,p)=>{
    const n=[40,50,80][a],percent=20*(b+1),k=n*percent/100;
    return device('Marked counts   ·   before and after',bars([30,k],50,p,['Before','After'])+info(485,[['Earlier',30],['Later',k]]),
      'Share   30% → '+percent+'%    ·    Total   '+n,rows([['Earlier total',100],['Earlier share (%)',30],['Earlier marked',30],['Later total',n],['Later share (%)',percent],['Later marked',k],['Count change',k-30]]));
  },
  [records('Earlier 30 percent of 100. Later 40 percent of 50. Marked entries later?',20,'Two fifths of fifty is twenty.','Use the later denominator.'),
   Q(1,'How can the share rise as the count falls here?', 'The entire report shrank proportionally more than the marked group.','The marked group necessarily grew.','Both denominators stayed the same.','The whole fell by half while the marked count lost only a third.','Compare relative changes of both quantities.')],
  i=>{
    const n=i+3,p=30+10*(i%3);
    return work('An earlier album contained '+100*n+' symbols with a 20 percent marked share. The later one contains '+50*n+' symbols and a '+p+' percent marked share.',
      records('Marked entries in the later album?',n*p/2,'Apply the later percentage to the later total.','Check the second denominator.'),
      countCompare(i,20*n,n*p/2),
      Q(i,'What fact prevents the percentage alone from settling the comparison?', 'The total number of symbols changed.','The marked share cannot be computed.','Larger percentages always mean larger counts.','These are fractions of different totals.','Check the denominators.'));
  },
  i=>{
    const n=i+5,k=i%3-1;
    return work('A group represented 25 percent of '+4*n+' earlier entries. In the next report its share is 50 percent and its absolute count is '+(n+k)+'. Both reports use exact percentages.',
      records('Whole size of the later report?',2*(n+k),'The whole is twice the reported half.','Invert the later fraction.'),
      records('Signed change in the group count, later minus earlier?',k,'First recover the earlier quarter.','Subtract the earlier count from the later one.'),
      countCompare(i,n,n+k),
      Q(i,'Does the later report alone prove a change in the entire ecosystem?', 'No, its scope is the stated collection.','Yes, a precise fraction establishes a universal trend.','Yes, if the share doubles.','A complete tally of a display need not describe a larger population.','State the population to which this evidence applies.'));
  },[[0,0],[0,1],[2,1],[1,2]]);

 // Evidence review. Public summaries provide context. Every numerical case in
 // the interactive exhibits is a synthetic illustration.
 const points=(ask,n,why,clue)=>N(ask,n,'percentage points',why,clue);
 const oxygen=(ask,n,why,clue)=>N(ask,n,'oxygen units',why,clue);
 const signal=(ask,n,why,clue)=>N(ask,n,'index units',why,clue);
 const publicNote='NASA explains that pigments contribute to ocean color. Color-based summaries can indicate chlorophyll patterns without giving an exact count of individual organisms. ';
 install(61,'When faint symbols disappear','Recognize a visibility bias when a display systematically leaves out one kind of mark.',
  'The archive lists two symbol groups.|A faded copy loses some entries.|Compare each group with the original.|Which share would a reader overstate?',
  ['A copy omits only square symbols. What happens to the circle share when both types were present?', 'It rises.','It falls.','It must stay fixed.','The circle count is unchanged while the visible denominator shrinks.','Compare the numerator with the visible total.'],
  ['Why can visibility matter in an ecosystem report?', 'Some contributions may be represented more clearly than others.','An invisible contribution must be absent.','Every visible symbol has exactly the same role.','A record reflects what was visible and how it was represented.','Separate visibility from underlying presence.'],
  ctrl('page','Archive','A','B','C'),ctrl('copy','Copy','Original','First faded copy','Second faded copy'),
  publicNote+'This separate synthetic illustration is a gallery of twelve marks. The original is known. Faded copies lose only squares. Colored shapes are ledger symbols, unrelated to any organism identity. An empty space in the copy is a missing mark.',
  'Compare the circle share across copies of the same archive. Then check a second archive for the same direction of change.',
  (a,b,p)=>{
    const n=3+2*a,m=12-2*b,share=100*n/m;
    const g=repeat(12,j=>{
      const x=70+77*(j%4),y=113+68*Math.floor(j/4);
      return disk([x,y],28,'#102740',D,2)+(j<m?tile(x,y,j<n?0:1):'');
    })+sweep(32+306*p,75,208,p);
    return device('Visibility   ·   archive '+fieldName(a),g+info(489,[['Circle share',format(share)+'%'],['Visible marks',m]]),
      'Original   '+format(100*n/12)+'%    ·    Missing   '+2*b,rows([['Archive',fieldName(a)],['Circle count',n],['Original total',12],['Visible total',m],['Missing squares',2*b],['Original share (%)',100*n/12],['Visible share (%)',share]]));
  },
  [pct('Five circles and five squares appear originally. A copy loses all five squares. Circle share on the copy?',100,'Every visible mark is now a circle.','Use the visible denominator.'),
   Q(1,'What changed in this example?', 'Visibility of marks in the copy','The underlying group membership','The historical ecosystem itself','The original is unchanged.','Compare representations of one collection.')],
  i=>{
    const n=i+3,k=i%3+1;
    return work('A complete register shows '+n*k+' circle symbols among '+5*n+' marks. A faded edition omits '+n+' squares only. No circles disappear.',
      pct('Circle share on the faded page?',25*k,'Divide the original circle count by the remaining visible total.','Remove missing squares only.'),
      records('Visible records in the faded edition?',4*n,'Subtract omissions from the original register.','Only one category lost records.'),
      Q(i,'How does the faded circular share compare with the original?', 'Higher despite unchanged circle count','Lower because circles were removed','Exactly equal despite missing squares','Fewer squares leave the same circles with a larger share.','Check which category disappeared.'));
  },
  i=>{
    const n=i+2,k=i%3+1;
    return work('A copy shows '+k*n+' circles among '+4*n+' visible marks. The complete original had '+5*n+' marks. All missing marks were squares.',
      pct('Circle share on the original?',20*k,'Use the original denominator because the circles were retained.','Recover the complete share first.'),
      points('Visible percentage minus original percentage?',5*k,'Subtract two percentages using percentage points.','Use both denominators with the same numerator.'),
      records('Number of missing records?',n,'Subtract the copy size from the original.','Count the records lost in the display.'));
  });

 const cause=i=>Q(i,'What conclusion is justified by this association?', 'The records vary together, but the cause is unresolved.','The first index necessarily controls the second.','Shared variation proves direct interaction.','Two records can share a trend because both reflect another factor.','Separate co-occurrence from a causal explanation.');
 install(62,'Two curves on one page','Compare aggregate trends and separate association from a causal claim.',
  'A pair of summaries crosses the page.|Sometimes both curves rise together.|Sometimes the second turns away.|Which claim goes beyond the pattern?',
  ['Two aggregate series both rise. Does that prove the first caused the second?', 'No, both might follow another factor.','Yes, rising together proves causation.','Yes, if the lines use different colors.','Association is compatible with several explanations.','Look for an alternative explanation.'],
  ['What would a year label provide?', 'An order for the observations','A complete causal explanation','An exact count of every organism','Sequence is useful context without establishing cause.','Distinguish order from mechanism.'],
  ctrl('edition','Caption pair','A','B','C'),ctrl('index','Read entry','First','Middle','Last'),
  publicNote+'Here two fictional indices describe the same five annual summaries in arbitrary units. Circles mark a color index and diamonds a brightness index. This display supports comparisons of recorded changes. It does not attribute one change to the other.',
  'Follow a pair over its first and last entries. Compare an opposing trend with a pair that shares the same overall direction.',
  (a,b,p)=>{
    const x=[1,2,3,4,5],y=[[2,3,4,5,6],[6,5,4,3,2],[2,5,4,3,2]][a],j=2*b;
    const pt=(k,v)=>[54+70*k,264-26*v];
    const g=slab(32,81,326,200)+seg(pt(j,0),pt(j,6.6),W,2,'5 5')+[x,y].map((vs,k)=>
      repeat(4,h=>seg(pt(h,vs[h]),pt(h+1,vs[h+1]),k?A:T,4,k?'7 5':''))+
      repeat(5,h=>k?diamond(pt(h,vs[h]),A):pin(pt(h,vs[h]),T))).join('')+
      seg([54+280*p,92],[54+280*p,265],B,2,'3 6');
    return device('Annual summaries   ·   '+fieldName(a),g+info(488,[['Color index',x[j]],['Brightness',y[j]]]),
      'Entry   '+(j+1)+' of 5',rows([['Pair',fieldName(a)],['Entries','1, 2, 3, 4, 5'],['Color index',textValues(x)],['Brightness index',textValues(y)],['Selected',j+1],['Readout',x[j]+' / '+y[j]]]));
  },
  [signal('Two annual indices vary together. The first drops from 6 to 2. Signed change in the first index?',-4,'The final value is four lower.','Subtract the beginning from the end.'),cause(1)],
  i=>{
    const n=i+4,d=i%3+1;
    return work('Two illustrated summaries use the same three years. The color index takes values '+textValues([n,n+1,n+2])+'. Brightness takes values '+textValues([n+d,n+2*d,n+3*d])+'.',
      signal('Last brightness minus first brightness?',2*d,'Compare the endpoints of the same series.','Both intervals contribute.'),
      signal('Final brightness minus final color index?',3*d-2,'Use the last pair.','Compare two values at the same time.'),
      signal('Middle brightness reading?',n+2*d,'Take the center of the three entries in the second series.','Read the series label.'),cause(i));
  },
  i=>{
    const n=i+5,k=i%4+2;
    return work('A gallery combines two regions. One has low paired indices '+n+' and '+(n+1)+'. The other has high paired indices '+(n+k)+' and '+(n+1+k)+'. All entries inside a region are identical. Only the proportions represented differ among yearly summaries.',
      signal('Difference of the second index between high and low regions?',k,'Compare the second coordinate of each pair.','Use high minus low.'),
      signal('Second index mean with equal regional weights?',n+1+k/2,'Give each region half of the total weight.','Average the second coordinates.'),
      Q(i,'Why can both yearly means rise even though neither region changed?', 'A larger share of high-region records raises both means.','A changing mean always proves within-region change.','One regional index must cause the other.','Aggregation can move both means as the composition changes.','Check the mix of represented records.'));
  });

 const overlaps=(i,ok)=>binary(i,'Can a single value fall inside both stated intervals?',ok,'The larger lower endpoint must be no greater than the smaller upper endpoint. A shared endpoint is allowed.','Compare endpoints and allow equality.');
 install(63,'What the ranges allow','Use inclusive ranges to test compatibility and avoid turning overlap into proof of equality.',
  'Each report includes an allowed range.|One pair nearly touches at the edge.|Compare the two lower and upper ends.|Is there a value both allow?',
  ['Two inclusive ranges touch at one endpoint. Do they share a value?', 'Yes, the shared endpoint.','No, touching never counts.','Only if the midpoints are equal.','An inclusive range contains its endpoints.','Check the boundary convention.'],
  ['Does overlap prove that the underlying quantities must be equal?', 'No, the ranges allow other values too.','Yes, every overlap forces equality.','Yes, probability is always one.','A shared value is possible. Other pairs of allowed values may differ.','Separate possibility from certainty.'],
  ctrl('middle','Center of B','5','7','9'),ctrl('spread','Half-width of B','1','2','3'),
  'These are hard inclusive bounds on two published-style index entries. A spans 2 to 6. B has the specified midpoint and half-width. The common scale spans zero to twelve. These intervals are neither probability statements nor tests of statistical significance.',
  'Find overlapping intervals, a single common endpoint and a pair with no possible shared value.',
  (a,b,p)=>{
    const mid=5+2*a,h=b+1,l=mid-h,r=mid+h,common=l<=6;
    const g=repeat(2,j=>{
      const lo=j?l:2,hi=j?r:6,y=124+105*j;
      return seg([43,y],[343,y],D,3)+beam(43+25*lo,y,25*(hi-lo),p,j?A:T)+
       label(193,y-27,(j?'B   ':'A   ')+lo+' to '+hi,B,23);
    })+seg([193,111],[193,139],W,2,'4 6')+seg([193,216],[193,244],W,2,'4 6');
    return device('Inclusive bounds',g+info(488,[['Common value?',yes(common)],['B center',mid]]),
      common?'Overlap   '+Math.max(2,l)+' to '+Math.min(6,r):'Disjoint ranges',rows([['A interval','2 to 6'],['B center',mid],['B half-width',h],['B interval',l+' to '+r],['Common value?',yes(common)]]));
  },
  [signal('A center of seven with half-width two. Lowest allowed value?',5,'Move down by two units from the center.','Subtract the half-width.'),
   Q(1,'Do the inclusive intervals 2 to 6 and 6 to 9 have a common value?', 'Yes, six.','No, they are distinct.','Yes, five.','The common endpoint belongs to both.','Read the included endpoints.')],
  i=>{
    const n=i+5,k=i%3-1;
    return work('Two synthetic summaries use the same units and the same index. A permits '+n+' through '+(n+4)+'. B permits '+(n+4+k)+' through '+(n+8+k)+'. Endpoints are included.',
      signal('Larger of the two lower endpoints?',n+4+k,'Compare the starting values of both ranges.','A common value must reach both lower bounds.'),overlaps(i,k<=0));
  },
  i=>{
    const n=i+10,k=i%4;
    return work('A published-style range has center '+n+' and half-width 3. A second has center '+(n+4+k)+' and half-width 2. Both are inclusive bounds in the same units.',
      signal('Upper endpoint of the first range?',n+3,'Add its half-width to its center.','Use the first range only.'),
      overlaps(i,k<=1),
      Q(i,'What do these bounds alone tell us about statistical significance?', 'No significance test is specified.','Overlap always proves no difference.','Separation provides an exact probability.','No probability model or test was introduced.','Check what kind of interval was supplied.'));
  },[[0,0],[0,1],[1,0],[2,0]]);

 const grossNote='NASA describes ocean phytoplankton as major oxygen producers. NOAA estimates that about half of global oxygen production comes from the ocean and explains that marine life consumes roughly as much oxygen as the ocean produces. These accounts can coexist. Production, consumption and the accumulated atmosphere are different quantities. ';
 install(64,'Two headlines about ocean oxygen','Reconcile reports about oxygen production and use by checking the quantity, period and boundary.',
  'Two ocean headlines sound very different.|One describes the oxygen being produced.|Another describes how much is consumed.|Could both accounts describe the same ocean?',
  ['An ocean summary mentions large production and another mentions large consumption. Do these statements contradict?', 'No, both flows can be large.','Yes, production excludes consumption.','Yes, the atmospheric stock must double.','Production and consumption are different flows.','Compare what each statement measures.'],
  ['Which quantity is a stock rather than an amount transferred over a period?', 'Oxygen already in the atmosphere at one time','Oxygen produced during one year','Oxygen consumed during one year','A stock describes an inventory at a time.','Look for an inventory rather than a flow.'],
  ctrl('production','Illustrated production','40','50','60'),ctrl('consumption','Illustrated consumption','40','50','60'),
  grossNote+'The separate picture uses invented oxygen units over one common period. It illustrates gross production minus consumption inside one boundary. The balance omits other exchanges and cannot predict the atmospheric stock.',
  'Find two different pairs with zero balance. Keep production fixed and compare the signs of the balance as consumption changes.',
  (a,b,p)=>{
    const x=40+10*a,y=40+10*b;
    const g=gallerySky(29,81,0,p)+arrow(119,238,0,-x*2.1*p,T,9)+arrow(264,116,0,y*2.1*p,A,9)+
      label(119,274,'Made',T,22)+label(265,274,'Used',A,22);
    return device('Oxygen   ·   fictional period',g+info(488,[['Made / used',x+' / '+y],['Balance',sign(x-y)]]),
      'Same boundary and period',rows([['Oxygen produced',x],['Oxygen consumed',y],['Production minus consumption',x-y],['Atmospheric stock','Not supplied']]));
  },
  [oxygen('The fictional record shows sixty produced and fifty consumed in the same period. Balance?',10,'Subtract use from gross production.','Compare flows in one period.'),
   Q(1,'Which conclusion fits both public summaries?', 'Large production can coexist with large consumption.','Gross production alone determines atmospheric accumulation.','The ocean makes no oxygen when the balance is zero.','Similar opposing flows can nearly cancel.','Check what each headline counts.')],
  i=>{
    const n=i+31,k=i%3-1;
    return work('One fictional marine summary gives production of '+n+' oxygen units. Another reports consumption of '+(n+k)+' over the same period and area. No other flows are described.',
      oxygen('Production minus consumption?',-k,'The two reported flows enter with opposite signs.','Use production first.'),
      oxygen('Total of both gross flows?',2*n+k,'For total activity, add both nonnegative magnitudes.','Count both transfers.'),
      Q(i,'Do the two reports conflict merely because production and consumption differ?', 'No, the reports concern distinct flows.','Yes, both must measure production.','Yes, the balance must always equal zero.','A net change can coexist with both reported flows.','Identify what each source reports.'));
  },
  i=>{
    const n=i+22,k=i%3-1;
    return work('An illustrated global summary gives '+2*n+' gross oxygen units in one period. Exactly half come from its ocean panel. A second caption says the ocean consumes '+(n+k)+' units in that period. All figures here are synthetic.',
      oxygen('Gross ocean production?',n,'Apply the stated fraction to global gross production.','Use half of the reported total.'),
      oxygen('Ocean production minus ocean consumption?',-k,'Compare output and use for the same region and period.','Do not subtract regional consumption from the global total.'),
      Q(i,'Can we infer the atmospheric oxygen inventory from these data?', 'No, the starting stock and other exchanges are missing.','Yes, it equals ocean production.','Yes, every produced unit stays in the atmosphere.','The record supplies flows. The stock also reflects past accumulation and other exchanges.','Look for an initial inventory and a complete boundary.'));
  },[[1,0],[0,0],[1,1],[1,2]]);
})(typeof window==='undefined'?globalThis:window);
